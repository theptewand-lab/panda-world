// บอท: ผู้เล่นจำลองที่ครูกดเพิ่มเอง คิดและตอบอยู่ในเครื่องครู ใช้ช่องทางเดียวกับนักเรียนทุกอย่าง (answer, msg, pick)
// จบเกมแล้วบอทออกจากห้อง ถ้ามีนักเรียนจริงอยู่ อันดับ รางวัล และไฟล์คะแนนจึงเป็นของนักเรียนล้วน
import { place } from "./land.js?v=83ff6e9e11";
import { randomInt } from "./crypto.js?v=83ff6e9e11";
import { HEROES } from "./game.js?v=83ff6e9e11";
import { canTake } from "./games.js?v=83ff6e9e11";
export const BOT_MAX = 40, SKILL = { easy: 0.45, mid: 0.65, hard: 0.85 };
const NAMES = "มะลิ,ข้าวปั้น,โมจิ,ถั่วแดง,ปุยฝ้าย,ชาเขียว,ส้มโอ,กะทิ,ทองหยอด,วุ้นเส้น,ขนมปัง,น้ำผึ้ง,ฟักทอง,ลูกชุบ,เฉาก๊วย,บัวลอย,มะม่วง,แตงโม,โกโก้,คุกกี้,วาฟเฟิล,พุดดิ้ง,ซาลาเปา,เกี๊ยวซ่า,ราเมง,ซูชิ,ทาโร่,งาดำ,ลิ้นจี่,มังคุด,ลำไย,เงาะ,สับปะรด,มะพร้าว,เผือก,ข้าวโพด,ถั่วเขียว,ชมพู่,ฝรั่ง,มะยม".split(",");
const TICK = 500, one = (a) => a[randomInt(a.length)], rnd = (a, b) => a + Math.random() * (b - a), hit = (p) => Math.random() < p;
// เลือกข้อ: ตอบถูกตามความเก่ง ถ้าผิดเลือกจากข้อที่ผิดจริง
const choose = (n, right, skill, cut = []) => { const L = Array.from({ length: n }, (_, i) => i).filter((i) => !cut.includes(i)), bad = L.filter((i) => !right.includes(i)); return hit(skill) || !bad.length ? right[0] : one(bad); };
const sock = () => ({ readyState: 0, bot: true, send() {}, close() {} }); // readyState 0 = ไม่มีใครส่งข้อมูลมาให้ ประหยัดแรงเครื่องครู

export const Bots = {
  botList() { return Object.entries(this.s.players).filter(([, p]) => p.bot); },
  people() { return this.list().some((p) => !p.bot); },
  // นับสถิติเฉพาะนักเรียนจริง ถ้ามีแต่บอทให้นับบอทแทน
  counts(p) { return !p.bot || !this.people(); },
  bots(m) {
    const s = this.s; if (s.phase === "final") return; if (SKILL[m.skill]) s.botSkill = m.skill;
    if (m.clear) { for (const [, p] of this.botList()) this.kick(p.id); this.botStop(); return this.push(); }
    const n = Math.min(Number.isInteger(m.n) ? m.n : 0, BOT_MAX - this.botList().length); if (n > 0) { const lock = s.locked; s.locked = false; for (let i = 0; i < n; i++) this.botAdd(); s.locked = lock; } this.botRun(); this.push();
  },
  botAdd() {
    const used = new Set(this.list().map((p) => p.name)), free = NAMES.filter((x) => !used.has("🤖" + x)), heroes = this.list().map((p) => p.hero), few = Math.min(...HEROES.map((h) => heroes.filter((x) => x === h).length));
    const j = this.join(sock(), { name: "🤖" + one(free.length ? free : NAMES), hero: one(HEROES.filter((h) => heroes.filter((x) => x === h).length === few)), ...(hit(0.6) ? { look: [1 + randomInt(6), hit(0.5) ? 1 + randomInt(8) : 0, 0, 0, 0, 1] } : {}) }); if (j.error) return; const p = this.s.players[j.pid]; p.bot = true; p.wit = rnd(-0.12, 0.12);
  },
  // ครูรีเฟรชหน้าจอ: บอทเดิมกลับเข้าห้องเอง
  botsBack() { for (const [pid] of this.botList()) this.join(sock(), { pid }); this.botRun(); },
  botRun() { if (!this.botT && this.botList().length && this.s.phase !== "final") this.botT = setInterval(() => { try { this.botTick(); } catch (e) { console.error("bot", e); } }, TICK); },
  botStop() { clearInterval(this.botT); this.botT = null; this.minds = null; },
  botsOut() {
    this.botStop(); const s = this.s, L = this.botList(); if (!L.length || !this.people()) return; for (const [pid] of L) { this.socks.delete(pid); delete s.players[pid]; }
    if (s.mode === "roam") { s.asked = this.list().reduce((a, p) => a + (p.tries ?? 0), 0); s.correct = this.list().reduce((a, p) => a + p.right, 0); } // ช่วงที่มีแต่บอทก่อนนักเรียนเข้า ไม่นับในสรุป
  },

  // ---------- คิด ----------
  botTick(now = Date.now()) {
    const L = this.botList(); if (!L.length || this.s.phase === "final") return this.botStop(); this.minds ??= new Map(); for (const pid of this.minds.keys()) if (!this.s.players[pid]) this.minds.delete(pid);
    for (const [pid, p] of L) { let b = this.minds.get(pid); if (!b) this.minds.set(pid, (b = {})); b.skill = Math.min(0.95, Math.max(0.2, SKILL[this.s.botSkill ?? "mid"] + (p.wit ?? 0))); b.now = now; this.playing ? this.botRoam(pid, p, b) : this.botParty(pid, p, b); }
  },
  // เจอเรื่องใหม่ (key เปลี่ยน) ให้ใช้เวลาคิดก่อน คืน true เมื่อถึงเวลาทำ แล้วรอรอบใหม่
  think(b, key, lo, hi) { if (b.key !== key) { b.key = key; b.due = b.now + rnd(lo, hi); return false; } if (b.now < b.due) return false; b.due = b.now + rnd(lo, hi); return true; },
  // ปาร์ตี้ปราบบอส
  botParty(pid, p, b) {
    const s = this.s; if (s.phase === "question" && !p.ans && this.think(b, "q" + s.qi, 4500, 4000 + Math.min(12000, this.q.time * 600))) this.answer(pid, choose(this.q.choices.length, this.q.correct, b.skill));
    if (s.phase === "loot" && p.loot && p.loot.pick == null && this.think(b, "l" + s.qi, 1000, 4000)) this.pick(pid, randomInt(3));
  },
  botRoam(pid, p, b) {
    const h = this.s.hold; if (h) return this.botHold(pid, p, b, h); const q = this.quests.get(pid), c = this.chests.get(pid), t = this.talks.get(pid), T = this.tales.get(pid);
    if (q) { if (!q.ans[pid] && this.think(b, "q" + q.start, 2500 + Math.max(0, q.start - b.now), Math.min(9000, q.span * 0.7) + 1500)) this.answer(pid, choose(q.x.choices.length, q.x.correct, b.skill, q.cut)); return; }
    if (c) { if (!this.think(b, "c" + (c.need ?? "") + (c.round ?? "") + c.gold, 1500, 3500)) return; if (!c.need) return this.openChest(pid, randomInt(3)); if (c.need === "guess") return this.guess(pid, hit(0.4) ? null : randomInt(2)); const mate = c.foes.filter((f) => this.botList().some(([, o]) => o.id === f.id)); return this.target(pid, one(mate.length ? mate : c.foes).id); } // แกล้งบอทด้วยกันก่อน
    if (t) { if (this.think(b, "t" + t.id, 1500, 5000)) this.reply(pid, true); return; }
    if (T) { if (T.res) { if (this.think(b, "r" + T.id + T.i, 1500, 3000)) this.taleMsg(pid, { next: true }); return; } if (this.think(b, "a" + T.id + T.i, 4000, 11000)) this.taleMsg(pid, { a: this.botTale(T.qs[T.i], b.skill) }); return; }
    if (!this.busy(pid)) this.botWalk(pid, p, b);
  },
  botTale(q, skill) { const ok = hit(Math.min(0.95, skill + 0.15)); if (q.type === "pick") return ok ? { ...q.want } : {}; if (q.type === "walk") return ok ? [...q.to] : [-1, -1]; if (q.type === "order") return ok ? [...q.ord] : [...q.ord].reverse(); return ok ? q.ok : (q.ok + 1) % q.choices.length; },
  botWalk(pid, p, b) {
    const e = this.ent(pid); if (!e) return; const [x, y] = this.at(e, b.now), go = (a, c) => this.msg(pid, { t: "go", x: a, y: c }), far = (o) => { const [a, c] = this.at(o, b.now); return Math.hypot(a - x, c - y); };
    if (b.fight > b.now) { const m = this.ents.get(b.foe); if (m && !m.hide && m.map === e.map) { if (far(m) > 200) { const [a, c] = this.at(m, b.now); go(a + (a > x ? -150 : 150), c); } else this.strike(pid); return; } b.fight = 0; } // เริ่มสู้แล้วตีให้จบ
    if (b.now < (b.step ?? 0)) return; b.step = b.now + rnd(1200, 3600); const all = [...this.ents.values()].filter((o) => o.map === e.map && !o.hide && o !== e), mons = all.filter((o) => o.mon && this.beats(pid, o)).sort((a, c) => far(a) - far(c)), r = Math.random();
    if (p.lb >= 12 && mons.length && hit(0.5)) return this.limit(pid); if (p.mana >= 3 && hit(0.3)) return this.cast(pid, hit(0.5) ? "atk" : "def"); if (p.bag?.length && hit(0.12)) return this.useBag(pid, randomInt(p.bag.length));
    const near = all.filter((o) => (o.let && hit(0.3)) || (o.box && b.now > o.land)).sort((a, c) => far(a) - far(c))[0]; if (near) return go(near.x, near.y);
    if (r < 0.06) return this.msg(pid, { t: "emo", i: randomInt(6) }); if (r < 0.16) { b.step = b.now + 8000; return go(hit(0.5) ? 0 : 1600, y); }
    if (r < 0.22) { const f = all.filter((o) => o.pid && this.s.players[o.pid]?.bot && far(o) < 240)[0]; if (f) return this.duel(pid, f.id); } // บอทท้าดวลเฉพาะบอท นักเรียนท้าบอทได้
    if (r < 0.62 && mons.length) { const m = mons[randomInt(Math.min(3, mons.length))]; if (hit(0.6)) { b.foe = m.id; b.fight = b.now + 9000; } const [a, c] = this.at(m, b.now); return go(a, c); } go(...place(e.map, hit(0.35)));
  },

  // ---------- ตอนครูสั่งเกม ----------
  botHold(pid, p, b, h) {
    if (h.k === "boss" && h.step === "ask") { const a = h.ans[pid]; if (a) return this.bossTap(pid, (a.tap || 0) + randomInt(5)); if (this.think(b, "b" + h.round + h.at, 2500, Math.min(11000, h.span * 0.75))) this.bossAnswer(pid, choose(h.x.choices.length, h.x.correct, b.skill)); return; }
    if (h.k === "speak") { const r = h.res[pid]; if (!h.mic[pid]) this.micState(pid, "on"); if ((h.solo && h.solo !== pid) || r?.ok || r?.n >= 3) { if (h.solo && h.solo !== pid && this.think(b, "k" + h.n + h.solo, 3000, 9000)) this.clap(); return; } if (this.think(b, "s" + h.n + (h.solo ?? ""), 3000, 8000)) { const w = h.text.split(/\s+/); this.spoke(pid, [w.filter(() => hit(0.55 + b.skill * 0.45)).join(" ") || w[0]]); } return; }
    if (h.k === "run") return this.botRunner(pid, b, h); if (h.k === "camp") return this.botCamp(pid, b);
  },
  // เลือกวงที่ยังมีที่ ถ้าคนเกินบอทเป็นฝ่ายย้ายออก นักเรียนจะได้ไม่โดนบอทแย่งที่
  botRunner(pid, b, h) {
    const e = this.ent(pid); if (h.step !== "run" || !e || h.out[pid]) { b.z = null; return; } const key = "z" + h.round + h.at, left = h.until - b.now, n = h.zones.map(() => 0); for (const o of this.alive()) { const i = o.in?.i ?? this.minds?.get(o.pid)?.z; if (i != null) n[i]++; }
    if (b.z == null) { if (!this.think(b, key, 400, 3000)) return; } else if (n[b.z] <= h.zones[b.z].cap || left < 1500 || !hit(0.45)) return; else n[b.z]--;
    const [x, y] = this.at(e, b.now), ok = h.zones.map((z, i) => ({ z, i })).filter(({ z, i }) => i !== b.z && n[i] < z.cap && (!z.bad || hit((1 - b.skill) * 0.25))).sort((a, c) => Math.hypot(a.z.x - x, a.z.y - y) - Math.hypot(c.z.x - x, c.z.y - y)); if (!ok.length) return; const { z, i } = ok[randomInt(Math.min(b.z == null ? ok.length : 2, ok.length))]; b.z = i; this.msg(pid, { t: "go", x: z.x + rnd(-0.55, 0.55) * z.rx, y: z.y + rnd(-0.5, 0.5) * z.ry });
  },
  botCamp(pid, b) {
    const c = this.camp, s = c?.s, g = s?.g, P = g?.p[pid]; if (!P || s.phase !== "game") return; const send = (m) => c.msg(pid, m), t = s.players[pid]?.team, id = g.id + g.at;
    if (["bridge", "boat", "auction"].includes(g.id)) { if (g.step !== "ask" || g.ans[pid] || !this.think(b, id + g.n, 2500, Math.min(10000, (g.end - g.beg) * 0.7))) return; if (g.id === "auction") return send({ t: "a", v: hit(b.skill) === g.real, bet: one([20, 50, 100]) }); return send({ t: "a", c: choose(g.q.choices.length, g.q.c, b.skill), risk: g.id === "boat" && hit(0.35) }); }
    if (g.id === "train") { if (!P.w || P.fb || !this.think(b, id + P.k + P.bad, 7000, 16000)) return; const o = P.w.map((_, i) => P.o.indexOf(i)); if (!hit(b.skill)) { const i = randomInt(o.length - 1); [o[i], o[i + 1]] = [o[i + 1], o[i]]; } return send({ t: "order", o }); }
    if (g.id === "land" && P.mv) { if (!this.think(b, id + "m" + (P.put ?? 0), 1000, 3500)) return; const L = g.b.map((_, i) => i).filter((i) => canTake(g.b, t, i)), out = L.filter((i) => g.b[i][0] !== t); if (L.length) send({ t: "tile", i: one(out.length ? out : L) }); return; }
    if (g.id === "detect" && !P.m.done && !P.jail && P.m.open >= P.m.cl.length) { if (this.think(b, id + "w" + P.won, 2500, 6000)) send({ t: "who", i: hit(b.skill + 0.1) ? P.m.bad : randomInt(P.m.who.length) }); return; }
    if (g.id === "escape") { const T = g.T[t]; if (T && !T.lock && T.cl.every((x) => x.pid)) { if (T.bot?.d !== T.door) T.bot = { d: T.door, at: b.now + (c.online().some(([i, x]) => x.team === t && !this.s.players[i]?.bot) ? 25000 : 7000) }; if (b.now > T.bot.at) { T.bot = null; return send({ t: "code", v: T.code.join("") }); } } } // ทีมที่มีนักเรียน บอทรอให้นักเรียนไขรหัสก่อน
    if (P.q && !P.fb && this.think(b, id + (P.n ?? 0), 3000, 9000)) send({ t: "a", c: choose(P.q.choices.length, P.q.c, b.skill) });
  },
};
