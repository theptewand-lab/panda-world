// โหมดโลกเปิด: เดินในแมพ เจอมอนสเตอร์ ท้าดวล ไอเทม และการขโมย ทุกอย่างตัดสินที่เซิร์ฟเวอร์
import { randomInt } from "./crypto.js?v=83ff6e9e11";
import { Room } from "./game.js?v=83ff6e9e11";
import { Powers } from "./powers.js?v=83ff6e9e11";
import { Speak } from "./speak.js?v=83ff6e9e11";
import { Chase, FX0, FX1, FY0, FY1 } from "./chase.js?v=83ff6e9e11";
import { Magic, rankOf, lvOf, CURE } from "./magic.js?v=83ff6e9e11";
import { Npc, NPCS, has } from "./npc.js?v=83ff6e9e11";
import { Camp } from "./camp.js?v=83ff6e9e11";
import { Tale, BIG } from "./tale.js?v=83ff6e9e11";
import { Strike, BONUS } from "./strike.js?v=83ff6e9e11";
import { Pets, cleanLook, EGG } from "./pets.js?v=83ff6e9e11";
import { Club } from "./club.js?v=83ff6e9e11";
import { snap, route, place, upstairs, LAND, RANK, MORE, GAP, canBeat } from "./land.js?v=83ff6e9e11";
import { Limit, LB_GOLD, LIMIT } from "./limit.js?v=83ff6e9e11";
const MAPS = ["forest", "cave", "sea", "sky", "candy", "castle"], W = 1600, X0 = 24, X1 = W - 24, Y0 = 520, Y1 = 850, TICK = 200;
const rnd = (a, b) => a + randomInt(Math.max(1, Math.round(b - a))), clamp = (v, a, b) => Math.min(b, Math.max(a, v)), pickOne = (a) => a[randomInt(a.length)];
const score = (p) => p.xp + p.gold;
const GOOD = ["boots", "sword", "potion", "shield", "lens", "mirror", "key", "peace"], BAD = ["snail", "ice", "wind", "thief", "banana", "wand", "drain"], PRANK = { dark: 8000, slide: 8000, blur: 8000, flip: 8000, snow: 9000, ink: 8000 };
const NAME = { boots: "รองเท้าติดปีก", sword: "ดาบวิเศษ", potion: "ยาโชคดี", snail: "ทากหนืด", ice: "น้ำแข็ง", wind: "พายุหมุน", thief: "ถุงจอมโจร", dark: "จอดับ", slide: "จอเลื่อน", blur: "จอเบลอ", flip: "จอกลับหัว", snow: "หิมะถล่ม", ink: "หมึกเลอะจอ", banana: "เปลือกกล้วย", wand: "คทาแปลงร่าง", drain: "คำสาปลดเลเวล" };

export class Roam extends Room {
  constructor(code, quiz, opts, save) {
    super(code, quiz, opts, save); this.ents = new Map(); this.dirty = new Set(); this.gone = []; this.quests = new Map(); this.chests = new Map(); this.shops = new Map(); this.pairs = new Map(); this.casts = new Map(); this.talks = new Map(); this.tales = new Map(); this.kos = new Map();
    if (quiz) Object.assign(this.s, { mode: "roam", mix: opts.shuffleC !== false, stages: [], mins: [5, 8, 10, 15, 30, 35, 40, 60, 90].includes(opts.mins) ? opts.mins : 8, steal: opts.steal !== false, prank: opts.prank !== false, event: null, asked: 0, correct: 0, duels: 0, stolen: 0 });
  }
  static restore(code, s, save) { const r = new Roam(code, null, null, save); r.s = s; if (s.hold) { const dt = Date.now() - s.hold.at; s.end += dt; s.nextEvent += dt; if (s.nextTale) s.nextTale += dt; s.hold = null; } if (s.camp) { s.camp.phase = "hub"; s.camp.g = s.camp.res = null; } for (const p of Object.values(s.players)) { p.on = false; } if (s.phase === "roam") r.startWorld(); return r; }
  busy(pid) { return !!this.s.hold || this.quests.has(pid) || this.chests.has(pid) || this.shops.has(pid) || this.casts.has(pid) || this.talks.has(pid) || this.tales.has(pid) || this.kos.has(pid); }
  get playing() { return this.s.phase === "roam"; }
  base() { const s = this.s; return { t: "state", mode: "roam", code: this.code, title: s.title, phase: s.phase, qi: -1, si: 0, total: s.qs.length, stages: [], left: s.end ? this.remain() : 0, mins: s.mins, steal: s.steal, stats: { asked: s.asked, correct: s.correct, duels: s.duels, stolen: s.stolen }, ...(s.phase === "final" ? { houses: s.homeEnd ?? [], awards: s.awards ?? [] } : {}) }; }
  arm() { clearTimeout(this.timer); if (this.playing && !this.s.hold) this.timer = setTimeout(() => this.finish(), Math.max(0, this.s.end - Date.now())); }
  next() { this.touched = Date.now(); if (this.s.phase === "lobby" && this.list().length) { for (const p of this.list()) this.outfit(p); this.homes(); this.s.phase = "roam"; this.s.start = Date.now(); this.s.end = Date.now() + this.s.mins * 6e4; this.s.nextEvent = Date.now() + 75e3; this.taleReset(); this.startWorld(); this.push(); this.save?.(this); } }
  more() { if (this.playing) { this.s.end += 6e4; if (this.s.fever && this.remain() > this.feverMs()) { this.s.fever = false; this.all({ t: "fever", on: false }); } this.arm(); this.push(); } }
  finish() { if (!this.playing) return; this.eggsAll(); if (this.s.hold) { clearTimeout(this.raidT); this.s.hold = null; } for (const q of [...new Set(this.quests.values())]) this.settle(q, true); this.stopWorld(); this.set("final"); }
  set(phase) { if (phase === "final") { if (this.playing) this.stopWorld(); this.botsOut(); this.s.awards ??= this.awardAll(); this.s.homeEnd ??= this.houses(); } super.set(phase); }
  close() { this.stopWorld(); super.close(); }
  outfit(p) { p.bag ??= p.hero === "alchemist" ? ["potion"] : p.hero === "inventor" ? [pickOne(GOOD.filter((k) => k !== "shield"))] : []; p.shield = Math.max(p.shield, p.hero === "knight" ? 1 : 0); p.map ??= pickOne(MAPS); p.x ??= rnd(200, 1400); p.y ??= rnd(Y0, Y1); p.tries ??= 0; p.deck ??= []; p.luck ??= 0; p.edge ??= false; p.won ??= 0; p.mana ??= 0; p.lb ??= 0; }

  // ---------- โลก ----------
  startWorld() {
    this.arm(); clearInterval(this.ticker); this.ents.clear(); this.monN = 0;
    for (const [pid, p] of Object.entries(this.s.players)) if (p.on) this.spawn(pid, p);
    this.herd(true); this.npcs();
    this.ticker = setInterval(() => { try { this.tick(); } catch (e) { console.error("tick", e); } }, TICK); this.lastSave = this.lastRank = Date.now();
  }
  // จำนวนมอนสเตอร์ปรับตามคนในแมพนั้น: อย่างน้อย 7 ตัว ห้อง 40 คนอย่างน้อย 10 ตัว แมพแน่นได้ถึง 14 ตัว
  spot(map, up) { const o = [...this.ents.values()].filter((e) => e.mon && !e.hide && e.map === map); let best, far = -1; for (let i = 0; i < 6; i++) { const [x, y] = place(map, up), d = Math.min(9999, ...o.map((e) => Math.hypot(e.x - x, (e.y - y) * 1.6))); if (d > far) { far = d; best = [x, y]; } } return best; }
  // สุ่มระดับและเลเวลของมอนสเตอร์ ตัวเก่งมักเฝ้าชั้นบน จ่าฝูงมีแมพละตัวเดียว
  born(e) { const pack = [...this.ents.values()].filter((o) => o.mon && o !== e && o.map === e.map), boss = pack.some((o) => o.r === 3), few = pack.filter((o) => !o.hide && o.r === 0).length < Math.max(3, Math.ceil(pack.length * 0.35)), k = few ? 0 : randomInt(100); /* ตัวจิ๋วต้องมีพอให้คนเลเวลหนึ่งเก็บ EXP ทุกแมพ */ e.r = k < 38 ? 0 : k < 70 ? 1 : k < 90 || boss ? 2 : 3; const R = RANK[e.r]; e.lv = R.lv[0] + randomInt(R.lv[1] - R.lv[0] + 1) + (e.r ? MORE[e.map] : 0); e.hits = null; const [x, y] = this.spot(e.map, randomInt(100) < [15, 25, 60, 75][e.r]); e.x = e.tx = x; e.y = e.ty = y; e.path = null; e.t0 = Date.now(); e.sp = R.sp; }
  // เลเวลไม่ถึงสู้ไม่ได้ บอกว่าต้องเลเวลเท่าไร (ไม่บอกถี่กว่า 5 วินาที)
  beats(pid, m, gap) { return canBeat(lvOf(this.s.players[pid]), m.lv, gap); }
  tooStrong(pid, m) { const e = this.ent(pid), now = Date.now(); if (now < (e.warn || 0)) return; e.warn = now + 5000; this.tell(pid, { t: "say", k: "shield", text: `${RANK[m.r ?? 1].th} Lv.${m.lv} แรงเกินไป! ต้องเลเวล ${m.lv - GAP} ก่อน ไปเก็บ EXP จากตัวที่ไม่มีแม่กุญแจนะ` }); }
  prize(m) { return Math.min(4, (m.map === "castle" ? 2 : 1) * RANK[m.r ?? 1].mult); }
  herd(all) {
    const N = Object.fromEntries(MAPS.map((m) => [m, [0, 0]])); for (const e of this.ents.values()) if (e.pid) N[e.map][0]++; else if (e.mon) N[e.map][1]++;
    const room = Math.min(12, Math.ceil(Object.values(N).reduce((a, v) => a + v[0], 0) / 4)); // 40 คน = แมพละ 10
    for (const map of MAPS) { const want = clamp(Math.max(room, Math.ceil(6 + N[map][0] * 0.5)), 7, 14); let more = all ? want : Math.min(2, want - N[map][1]);
      for (; more > 0; more--) { const id = "m" + ++this.monN, e = { id, mon: true, map, think: 0, hide: 0 }; this.born(e); this.ents.set(id, e); if (!all) { (this.fresh ??= new Set()).add(e); this.dirty.add(e); } }
      if (N[map][1] > want + 2) for (const e of this.ents.values()) if (e.mon && e.hide && e.map === map) { this.ents.delete(e.id); break; } }
  }
  stopWorld() { this.word = null; this.campReset(); clearInterval(this.ticker); clearTimeout(this.raidT); this.quests.clear(); this.chests.clear(); this.shops.clear(); this.casts.clear(); this.talks.clear(); this.tales.clear(); this.kos.clear(); }
  spawn(pid, p) { this.outfit(p); const e = { id: "p" + p.id, pid, map: p.map, x: p.x, y: p.y, tx: p.x, ty: p.y, t0: Date.now(), sp: 0, calm: Date.now() + 2500, duelAt: 0, robbed: 0 }; e.sp = this.speed(e); this.ents.set(e.id, e); this.dirty.add(e); return e; }
  ent(pid) { const p = this.s.players[pid]; return p && this.ents.get("p" + p.id); }
  speed(e, now = Date.now()) { if (this.s.hold) return this.chaseSpeed(e); if (e.mon) return RANK[e.r ?? 1].sp; if (e.box || e.trap || e.npc || e.let || this.busy(e.pid)) return 0; if (e.ice > now || e.slip > now || e.nap > now) return 0; return 230 * (has(this.s.players[e.pid], "tao") ? 1.15 : 1) * (this.s.players[e.pid]?.hero === "ninja" ? 1.2 : 1) * (e.boots > now ? 1.65 : 1) * (e.snail > now ? 0.4 : 1); }
  // เดินตามจุดเลี้ยวใน e.path ทีละช่วง
  at(e, now = Date.now()) {
    for (;;) { const dx = e.tx - e.x, dy = e.ty - e.y, d = Math.hypot(dx, dy), need = e.sp > 0 ? (d / e.sp) * 1000 : d ? 1e15 : 0, dt = now - e.t0; if (dt < need || !e.path?.length || !(e.sp > 0)) { const k = d ? Math.min(1, dt / need) : 1; return [e.x + dx * k, e.y + dy * k]; } e.x = e.tx; e.y = e.ty; e.t0 += need; [e.tx, e.ty] = e.path.shift(); }
  }
  // ไม่ส่งปลายทาง = แค่ปรับความเร็ว เดินทางเดิมต่อ
  rebase(e, tx, ty) {
    const now = Date.now(); [e.x, e.y] = this.at(e, now); e.t0 = now;
    if (tx !== undefined) { if (e.map === "run") { e.tx = clamp(tx, FX0, FX1); e.ty = clamp(ty, FY0, FY1); e.path = null; } else { const l = route(e.map, e.x, e.y, clamp(tx, X0, X1), ty); [e.tx, e.ty] = l.shift(); e.path = l.length ? l : null; } } else if (e.map === "run") { e.tx = clamp(e.tx, FX0, FX1); e.ty = clamp(e.ty, FY0, FY1); e.path = null; }
    e.sp = this.speed(e, now); this.dirty.add(e);
  }
  flags(e) { const n = Date.now(); if (this.chasing) return this.chaseFlags(e); return (this.busy(e.pid) ? 1 : 0) | (e.ice > n ? 2 : 0) | (e.snail > n ? 4 : 0) | (e.boots > n ? 8 : 0) | (this.s.players[e.pid]?.shield ? 16 : 0) | (e.slip > n ? 32 : 0) | (e.wand > n ? 64 : 0) | (this.quests.get(e.pid)?.kind === "duel" ? 128 : 0) | (e.peace > n ? 256 : 0) | (this.s.players[e.pid]?.streak >= 3 ? 512 : 0) | (e.nap > n ? 1024 : 0) | ((rankOf(this.s.players[e.pid]) - 1) << 11) | (this.s.players[e.pid]?.curse ? 16384 : 0) | (this.s.players[e.pid]?.badges?.length >= 5 ? 131072 : 0) | (e.ward > n ? 65536 : 0) | (this.s.players[e.pid]?.lb >= LIMIT ? 262144 : 0); }
  pack(e) { const [x, y] = this.at(e); return [e.id, Math.round(x), Math.round(y), Math.round(e.tx), Math.round(e.ty), Math.round(e.sp), e.pid ? this.flags(e) : 0, ...(e.path?.length ? [e.path.flat().map(Math.round)] : [])]; }
  card(e) { const p = this.s.players[e.pid]; return e.npc ? { id: e.id, map: e.map, q: e.npc } : e.let ? { id: e.id, map: e.map, w: e.let } : e.trap ? { id: e.id, map: e.map, b: 1 } : e.box ? { id: e.id, map: e.map, c: 1, d: Math.max(0, e.land - Date.now()) } : e.mon ? { id: e.id, map: e.map, m: 1, r: e.r ?? 1, lv: e.lv ?? 1 } : { id: e.id, map: e.map, n: p.name, h: p.hero, ...(p.house != null ? { o: p.house } : {}), ...(p.look ? { l: p.look } : {}) }; }
  shown(map) { return [...this.ents.values()].filter((e) => (!map || e.map === map) && !e.hide); }
  world(ws, map, pid) { if (ws?.readyState !== 1) return; const es = this.shown(map); ws.send(JSON.stringify({ t: "world", map, you: pid ? "p" + this.s.players[pid].id : null, left: this.remain(), cards: es.map((e) => this.card(e)), mv: es.map((e) => this.pack(e)), crown: this.crown ?? null, fever: !!this.s.fever, event: this.s.event && { k: this.s.event.k, left: this.s.event.end - Date.now() } })); }
  move(e, map, x, y) { const from = e.map; this.gone.push([e.id, from]); this.rebase(e); e.map = map; [x, y] = snap(map, x, y); e.path = null; e.x = e.tx = x; e.y = e.ty = y; e.t0 = Date.now(); this.dirty.add(e); (this.fresh ??= new Set()).add(e); this.world(this.socks.get(e.pid), map, e.pid); }
  // แผนที่โลก: เลือกแมพแล้วเดินทางทันที
  where(pid) { const n = Object.fromEntries(MAPS.map((m) => [m, 0])); for (const e of this.ents.values()) if (e.pid) n[e.map]++; const w = {}; for (const e of this.ents.values()) if (e.let) w[e.map] = (w[e.map] ?? 0) + 1; this.tell(pid, { t: "where", n, w, houses: this.houses(), home: this.s.players[pid]?.house ?? null, npc: Object.values(NPCS).map((c) => ({ id: c.id, perk: c.perk, th: c.th, map: c.map, got: has(this.s.players[pid], c.id) })), big: Object.values(BIG).map((c) => ({ id: c.id, title: c.title, map: c.map, got: !!this.s.players[pid]?.badges?.includes(c.id) })) }); }
  tick() {
    if (this.s.hold) { if (this.chasing) { this.runTick(Date.now()); if ((this.beatN = (this.beatN || 0) + 1) % 2) return; } this.flush(); if (Date.now() - this.lastRank > 1500) { this.lastRank = Date.now(); this.ranking(); } return; }
    for (const [pid, c] of this.shops) if (Date.now() > c.until) { this.shopClose(pid); this.tell(pid, { t: "shopshut" }); }
    for (const [pid, c] of this.talks) if (Date.now() > c.until) { if (c.must) { this.talks.delete(pid); this.taleStart(pid, c.id); continue; } this.talkEnd(pid); this.tell(pid, { t: "npcshut" }); }
    this.taleTick(Date.now());
    const now = Date.now(), s = this.s, free = [], mons = {}, drops = [], lets = [], traps = [...this.ents.values()].filter((e) => e.trap && now <= e.until);
    for (const e of this.ents.values()) {
      if (e.npc) continue; if (e.let) { lets.push(e); continue; }
      if (e.box) { if (now > e.until) { this.ents.delete(e.id); this.gone.push([e.id, e.map]); } else drops.push(e); continue; }
      if (e.trap) { if (now > e.until) { this.ents.delete(e.id); this.gone.push([e.id, e.map]); } continue; }
      if (e.mon) {
        if (e.hide) { if (now > e.hide) { e.hide = 0; this.born(e); (this.fresh ??= new Set()).add(e); this.dirty.add(e); } continue; }
        if (now > e.think) { e.think = now + rnd(3000, 7000); const [x, y] = this.at(e, now), hi = upstairs(e.map, y); if (hi && e.r > 1) { const b = LAND[e.map].up.find((b) => x >= b[0] && x <= b[2] && y >= b[1] - 2 && y <= b[3] + 2); if (b) this.rebase(e, clamp(x + rnd(-220, 220), b[0] + 40, b[2] - 40), rnd(b[1] + 14, b[3] - 8)); } else this.rebase(e, clamp(x + rnd(-260, 260), 120, 1480), hi ? y + rnd(-60, 60) : clamp(y + rnd(-120, 120), Y0, Y1)); }
        (mons[e.map] ??= []).push(e); continue;
      }
      const sp = this.speed(e, now), f = this.flags(e); if (Math.abs(sp - e.sp) > 1 || f !== e.f) { e.f = f; this.rebase(e); }
      if (this.busy(e.pid)) continue;
      const [x] = this.at(e, now), i = MAPS.indexOf(e.map), N = MAPS.length, y = this.at(e, now)[1];
      if (x <= X0 + 45 && e.tx < x + 1) { this.move(e, MAPS[(i + N - 1) % N], X1 - 90, y); this.job(e.pid, "visit", e.map); continue; }
      if (x >= X1 - 45 && e.tx > x - 1) { this.move(e, MAPS[(i + 1) % N], X0 + 90, y); this.job(e.pid, "visit", e.map); continue; }
      if (this.gateTry(e, x, y, now)) continue;
      const tr = traps.find((t) => !t.used && t.map === e.map && t.owner !== e.pid && now > t.t0 + 900 && Math.abs(t.x - x) < 46 && Math.abs(t.y - y) < 30); if (tr) { tr.used = true; this.ents.delete(tr.id); this.gone.push([tr.id, tr.map]); this.slip(e, tr); continue; }
      if (now > e.calm) free.push(e);
    }
    this.castTick(now); this.koTick(now); this.wordTick(now);
    for (const e of free) { if (this.busy(e.pid)) continue; const [x, y] = this.at(e, now), d = drops.find((d) => !d.taken && now >= d.land && d.map === e.map && Math.abs(d.x - x) < 70 && Math.abs(d.y - y) < 48); if (d) { d.taken = true; this.ents.delete(d.id); this.gone.push([d.id, d.map]); this.tell(e.pid, { t: "chest", gold: this.giveChest(e.pid, false, 1), sky: true }); this.rebase(e); continue; }
      const lt = this.word && lets.find((o) => !o.used && o.map === e.map && Math.abs(o.x - x) < 70 && Math.abs(o.y - y) < 50); if (lt) { lt.used = true; this.wordTake(e, lt); }
      const by = (mons[e.map] || []).filter((m) => { if (m.hide) return false; const [a, b] = this.at(m, now); return Math.abs(a - x) < 75 && Math.abs(b - y) < 48; }), m = by.find((m) => this.beats(e.pid, m)); if (!m && by.length) this.tooStrong(e.pid, by[0]); if (m) { m.hide = now + rnd(900, 2200); this.gone.push([m.id, m.map]); this.quest([e.pid], "mon", m.map === "castle" ? 2 : 1, { foe: { r: m.r, lv: m.lv }, bump: true }); } }
    for (const q of new Set(this.quests.values())) if (now > q.end + 900) this.settle(q);
    for (const [pid, c] of this.chests) if (now > c.until) c.need ? this.target(pid, null) : this.openChest(pid, randomInt(3));
    for (const e of this.ents.values()) if (e.pid) { const p = s.players[e.pid]; [p.x, p.y] = this.at(e, now); p.map = e.map; }
    if (!s.fever && s.end - now <= this.feverMs()) { s.fever = true; this.all({ t: "fever", on: true, ms: s.end - now }); }
    // เหตุการณ์สุ่มทั้งโลก
    if (s.event && now > s.event.end) { s.event = null; this.all({ t: "event", k: null }); }
    if (!s.event && now > s.nextEvent && s.end - now > 25e3) { const k = pickOne(["drop", "rain", ...(s.steal ? ["steal"] : [])].filter((x) => x !== s.lastEvent)); s.lastEvent = k; if (k === "drop") this.dropChests(); s.event = { k, end: now + 25e3 }; s.nextEvent = now + 25e3 + rnd(55e3, 80e3); this.all({ t: "event", k, left: 25e3 }); if (k !== "steal") this.all({ t: "pow", k }); }
    this.flush();
    if (now - this.lastRank > 1000) { this.lastRank = now; this.ranking(); this.herd(); }
    if (now - this.lastSave > 15000) { this.lastSave = now; this.save?.(this); }
  }
  // ประตูมิติ: เหยียบแล้วโผล่อีกฝั่งในแมพเดียวกัน ต้องเดินออกจากวงก่อนถึงใช้ได้อีก จะได้ไม่เด้งไปกลับ
  gateTry(e, x, y, now) {
    const g = LAND[e.map]?.gate, i = g ? g.findIndex(([a, b]) => Math.abs(a - x) < 48 && Math.abs(b - y) < 22) : -1; if (i < 0) { e.gated = false; return false; } if (e.gated) return false;
    const [a, b] = g[1 - i]; e.gated = true; this.near2(e.map, { t: "warp", id: e.id, a: g[i], b: g[1 - i] }); e.path = null; e.x = e.tx = a; e.y = e.ty = b; e.t0 = now; this.dirty.add(e); return true;
  }
  flush() {
    if (!this.dirty.size && !this.gone.length) return; const by = {}; const at = (m) => (by[m] ??= { t: "mv", map: m, add: [], mv: [], gone: [] });
    for (const [id, m] of this.gone) at(m).gone.push(id);
    for (const e of this.dirty) { if (e.hide || !this.ents.has(e.id)) continue; const b = at(e.map); if (this.fresh?.has(e)) b.add.push(this.card(e)); b.mv.push(this.pack(e)); }
    this.dirty.clear(); this.gone = []; this.fresh = null; const out = {}; for (const m in by) out[m] = JSON.stringify(by[m]);
    for (const [pid, ws] of this.socks) { const m = this.ent(pid)?.map; if (out[m] && ws.readyState === 1) ws.send(out[m]); }
    for (const h of this.hosts) if (h.readyState === 1) for (const m in out) h.send(out[m]);
  }
  tell(pid, m) { const ws = this.socks.get(pid); if (ws?.readyState === 1) ws.send(JSON.stringify(m)); }
  // ข้อความที่คนในแมพเดียวกันและจอครูเห็น
  near2(map, m) { const x = JSON.stringify(m); for (const [pid, w] of this.socks) if (w.readyState === 1 && this.ent(pid)?.map === map) w.send(x); for (const h of this.hosts) if (h.readyState === 1) h.send(x); }
  fx(pid, k, v) { const e = this.ent(pid); if (e) this.near2(e.map, { t: "fx", id: e.id, k, v }); }
  shout(p, text, k = "crown") { this.hostsSend({ t: "shout", name: p.name, hero: p.hero, text, k }); }
  get hot() { return 1 + (this.s.event?.k === "rain" ? 1 : 0) + (this.s.fever ? 1 : 0); }
  feverMs() { return Math.min(180e3, this.s.mins * 6e4 * 0.3); }
  hostsSend(m) { const x = JSON.stringify(m); for (const h of this.hosts) if (h.readyState === 1) h.send(x); }
  all(m) { const x = JSON.stringify(m); for (const w of [...this.socks.values(), ...this.hosts]) if (w.readyState === 1) w.send(x); }
  // จอครูโดนเอฟเฟกต์แกล้งด้วย id = คนที่โดนจริง
  jamShow(k, p, v, back) { this.hostsSend({ t: "prank", k, by: p.name, hero: p.hero, to: v.name, id: "p" + (back ? p : v).id, back: !!back }); }
  feed(text, k) { this.hostsSend({ t: "feed", text, k }); }
  ranking() { this.eggsAll(); this.houseLead(); const r = this.ranks(), hide = this.remain() < 60e3; this.hostsSend({ t: "rank", left: this.remain(), n: r.filter((p) => p.on).length, hide, top: hide ? [] : r.slice(0, 8).map((p) => ({ id: "p" + p.id, name: p.name, hero: p.hero, score: score(p), lv: lvOf(p) })), houses: hide ? [] : this.houses(), stats: this.base().stats }); const top = !hide && r[0] && score(r[0]) > 0 ? "p" + r[0].id : null; if (top !== this.crown) { const now = Date.now(); if (top && this.crown && now > (this.shoutAt || 0)) { this.shoutAt = now + 18e3; this.shout(r[0], "ขึ้นนำเป็นที่ 1!"); } this.crown = top; this.all({ t: "crown", id: top }); } r.forEach((p, i) => { if (p.rank !== i + 1) { p.rank = i + 1; const pid = Object.keys(this.s.players).find((k) => this.s.players[k] === p); this.tell(pid, { t: "rk", rank: i + 1, of: r.length }); } }); }
  me(pid) { const p = this.s.players[pid], e = this.ent(pid), n = Date.now(); if (!p) return; this.levelCheck(pid, p); this.tell(pid, { t: "me", house: p.house ?? null, sr: rankOf(p), curse: p.curse ?? null, gold: p.gold, xp: p.xp, lv: lvOf(p), score: score(p), rank: p.rank ?? this.ranks().indexOf(p) + 1, of: this.list().length, shield: p.shield, edge: p.edge, luck: p.luck, bag: p.bag ?? [], streak: p.streak, mana: p.mana || 0, lb: p.lb || 0, lens: !!p.lens, mirror: !!p.mirror, key: !!p.key, npc: this.jobFor(p), fx: e ? { boots: Math.max(0, (e.boots || 0) - n), snail: Math.max(0, (e.snail || 0) - n), ice: Math.max(0, (e.ice || 0) - n), peace: Math.max(0, (e.peace || 0) - n), ward: Math.max(0, (e.ward || 0) - n) } : {} }); }

  // ---------- คำถามและดวล ----------
  // สลับตัวเลือกใหม่ทุกครั้งที่ถาม คู่ดวลเห็นลำดับเดียวกัน
  deal(qi) { const x = this.s.qs[qi]; if (this.s.mix === false) return x; const o = x.choices.map((_, i) => i); for (let i = o.length - 1; i > 0; i--) { const j = randomInt(i + 1); [o[i], o[j]] = [o[j], o[i]]; } return { ...x, choices: o.map((i) => x.choices[i]), correct: x.correct.map((c) => o.indexOf(c)) }; }
  card4(q, pid) { const x = q.x; return { t: "quest", kind: q.kind, intro: Math.max(0, q.start - Date.now()), first: q.pids[0] === pid, foe: q.kind === "duel" ? this.s.players[q.pids.find((i) => i !== pid)]?.name : null, foeHero: q.kind === "duel" ? this.s.players[q.pids.find((i) => i !== pid)]?.hero : null, map: this.ent(pid)?.map, boss: q.mult > 1, mult: q.mult, foeLv: q.foe, bump: !!q.bump, text: x.text, choices: x.choices, image: x.image, time: q.span / 1000, left: q.end - Date.now(), cut: q.cut, ans: q.ans[pid]?.c ?? null }; }
  draw(p) { if (!p.deck.length) { p.deck = this.s.qs.map((_, i) => i); for (let i = p.deck.length - 1; i > 0; i--) { const j = randomInt(i + 1); [p.deck[i], p.deck[j]] = [p.deck[j], p.deck[i]]; } if (p.deck.length > 1 && p.deck[0] === p.lastQ) p.deck.push(p.deck.shift()); } return p.deck.shift(); }
  quest(pids, kind, mult, more) {
    const qi = this.draw(this.s.players[pids[0]]), intro = kind === "duel" ? 1500 : 0, q = { kind, mult, pids, qi, x: this.deal(qi), start: Date.now() + intro, ans: {}, ...more }; q.span = this.s.qs[qi].time * (kind === "mon" && has(this.s.players[pids[0]], "luna") ? 1200 : 1000); q.end = q.start + q.span + 500;
    for (const pid of pids) { this.s.players[pid].lastQ = qi; const e = this.ent(pid), p = this.s.players[pid];[e.x, e.y] = this.at(e); e.tx = e.x; e.ty = e.y; e.path = null; this.quests.set(pid, q); if (kind === "mon" && p.lens) { const x = q.x, bad = x.choices.map((_, i) => i).filter((i) => !x.correct.includes(i)); if (bad.length > 1) { p.lens = false; q.cut = bad.sort(() => randomInt(3) - 1).slice(0, Math.min(2, bad.length - 1)); this.me(pid); } } this.rebase(e); this.tell(pid, this.card4(q, pid)); }
  }
  answer(pid, c) {
    const q = this.quests.get(pid); if (!q || q.done || q.ans[pid] || !Number.isInteger(c) || c < 0 || c >= q.x.choices.length || q.cut?.includes(c)) return;
    const now = Date.now(); q.ans[pid] = { c, at: now, left: clamp((q.end - now) / (q.end - q.start), 0, 1) };
    if (q.pids.every((i) => q.ans[i] || !this.s.players[i]?.on)) this.settle(q); else this.tell(pid, { t: "sent" });
  }
  settle(q, ending) {
    if (q.done) return; q.done = true; const s = this.s, x = q.x, now = Date.now(), res = {};
    for (const pid of q.pids) {
      const p = s.players[pid]; if (!p) continue; const a = q.ans[pid], ok = !!a && x.correct.includes(a.c), r = (res[pid] = { t: "result", kind: q.kind, ok, none: !a, correct: x.correct.map((i) => x.choices[i]), explain: x.explain, xp: 0, gold: 0, notes: [] });
      if (ending && !a) { r.skip = true; continue; }
      const real = this.counts(p); if (real) { const ms = ((s.miss ??= {})[q.qi] ??= [0, 0]); ms[0]++; if (!ok) ms[1]++; s.asked++; }
      p.tries++; this.mark(p, q.qi, ok); if (!(x.n in p.log)) p.log[x.n] = ok ? 1 : a ? 0 : -1;
      if (ok) {
        if (real) s.correct++; p.right++; p.streak++; this.gain(p); if (this.cure(p)) r.notes.push(`แก้คำสาปแล้ว กลับมาเลเวล ${lvOf(p)}`); p.best = Math.max(p.best, p.streak); r.streak = p.streak; if ([5, 8, 12, 16, 20].includes(p.streak)) this.shout(p, `ตอบถูกติดกัน ${p.streak} ข้อ!`, "star");
        let d = 50 * x.points * (0.6 + 0.4 * (p.hero === "chrono" ? 1 : a.left)) * (p.hero === "samurai" ? 1.08 : 1) * (1 + Math.min(5, p.streak - 1) * (p.hero === "archer" ? 0.12 : 0.06)); if (p.hero === "mage" && a.left > 0.66) d *= 1.3; if (p.hero === "tamer" && randomInt(4) === 0) { d *= 1.8; r.notes.push("มังกรน้อยช่วยเพิ่มพลัง"); }
        if (has(p, "leo")) d *= 1.15; r.xp = Math.round(d); p.xp += r.xp; let g = rnd(10, 21) * q.mult * (p.hero === "hunter" ? 1.5 : 1), lucky = 1; if (p.hero === "chef") g += 6; if (q.lb) { r.lb = q.lb; g += LB_GOLD + q.lb * 5; r.notes.push(`Limit Break กวาด ${q.lb} ตัว`); } else if (q.ko) { g += BONUS; r.notes.push(q.foe ? `ปราบ${RANK[q.foe.r].th} Lv.${q.foe.lv}` : "โบนัสน็อกมอนสเตอร์"); const x2 = q.foe ? RANK[q.foe.r].xp : 0; r.xp += x2; p.xp += x2; } if (has(p, "mimi")) g += 8; if (p.luck > 0) { p.luck--; g *= 2; lucky = 2; r.notes.push("ยาโชคดี เหรียญสองเท่า"); } if (this.hot > 1) { g *= this.hot; r.notes.push(`${s.fever ? "ช่วงเดือด" : "ฝนเหรียญ"} เหรียญ ×${this.hot}`); }
        r.gold = Math.round(g); p.gold += r.gold; if (has(p, "ribbit") && p.right % 4 === 0 && p.shield < 3) { p.shield++; r.notes.push("โล่ราชวงศ์ ได้โล่ 1 อัน"); }
        if (q.kind === "mon") { if (!q.lb) this.charge(pid); r.chest = this.giveChest(pid, !!q.lb || p.streak % 3 === 0 || (q.ko && q.foe?.r === 3), lucky * q.mult * (q.lb && p.hero === "hunter" ? 2 : 1)) ? "gold" : "normal"; if (q.lb) r.notes.push(this.blessing(pid)); r.three = p.streak % 3 === 0; r.big = !!q.ko && q.foe?.r === 3; if (s.event?.k === "steal") { const t = this.steal(pid); if (t) r.notes.push(`ขโมยได้ ${t.v} เหรียญจาก ${t.name}`); } }
        if (q.bump && q.foe?.r > 1) r.notes.push("ครั้งหน้าตีให้น็อกก่อน ได้รางวัลมากกว่านี้"); if (p.hero === "healer") { const t = this.list().filter((o) => o !== p).sort((a, b) => score(a) - score(b))[0]; if (t) { t.gold += 10; p.gold += 10; r.notes.push(`แบ่งพลังให้ ${t.name}`); const id = this.pidOf(t); if (id) this.me(id); } }
      } else {
        p.streak = p.hero === "bard" ? Math.floor(p.streak / 2) : 0; if (p.deck.length) p.deck.splice(Math.min(3, p.deck.length), 0, q.qi);
        if (q.kind === "mon" && p.gold >= 10 && p.hero !== "frost") { p.gold -= 10; r.gold = -10; }
      }
      if (ok) { this.job(pid, "right"); this.job(pid, "here"); } this.job(pid, "streak", ok);
    }
    if (q.kind === "duel" && !ending) this.duelEnd(q, res);
    for (const pid of q.pids) { this.quests.delete(pid); const e = this.ent(pid); if (e) { e.calm = now + (res[pid]?.ok ? 3500 : 5500); e.t0 = now; e.sp = 0; this.rebase(e); } if (res[pid] && !res[pid].skip) { const z = res[pid]; if (z.duel === "win") this.fx(pid, "win", z.gold); else if (z.ok) this.fx(pid, "ok", z.xp); this.tell(pid, res[pid]); this.me(pid); } }
  }
  duelEnd(q, res) {
    const [a, b] = q.pids, A = this.s.players[a], B = this.s.players[b]; if ([A, B].some((p) => p && this.counts(p))) this.s.duels++; this.job(a, "duel"); this.job(b, "duel"); if (!A || !B) return; const ra = res[a], rb = res[b];
    const win = ra.ok && (!rb.ok || q.ans[a].at <= q.ans[b].at) ? a : rb.ok ? b : null;
    if (!win) { ra.duel = rb.duel = "draw"; return this.feed(`${A.name} กับ ${B.name} ดวลเสมอ`, "duel"); }
    const lose = win === a ? b : a, P = this.s.players[win], L = this.s.players[lose]; let v = Math.min(40, Math.round(L.gold * 0.2)), bonus = (P.hero === "samurai" ? 50 : 30) + (has(P, "crab") ? 25 : 0);
    if (this.crown === "p" + L.id) { bonus += 50; this.shout(P, `ล้มแชมป์ ${L.name} ได้สำเร็จ!`, "duel"); res[win].notes.push("ล้มแชมป์ ได้เพิ่ม 50 เหรียญ"); }
    if (P.edge) { P.edge = false; bonus *= 2; v = Math.min(80, v * 2, L.gold); res[win].notes.push("ดาบวิเศษ รางวัลสองเท่า"); }
    if (L.shield > 0 && v) { L.shield--; v = 0; res[lose].notes.push("โล่กันเหรียญไว้ได้"); res[win].notes.push("อีกฝ่ายมีโล่"); }
    L.gold -= v; P.gold += v + bonus; P.won++; res[win].duel = "win"; res[win].gold += v + bonus; res[lose].duel = "lose"; res[lose].gold -= v; this.feed(`${P.name} ดวลชนะ ${L.name}`, "duel");
  }
  duel(pid, id) {
    const e = this.ent(pid), f = this.ents.get(id), now = Date.now(); if (!e || !f?.pid || f === e || e.map !== f.map || this.busy(pid)) return;
    const say = (text) => this.tell(pid, { t: "say", text }), key = [pid, f.pid].sort().join(), [x, y] = this.at(e), [a, b] = this.at(f);
    if (Math.hypot(a - x, b - y) > 260) return say("ไกลเกินไป เดินเข้าไปใกล้อีกนิด"); if (this.busy(f.pid)) return say("เพื่อนกำลังตอบคำถามหรือเปิดหีบอยู่");
    if (f.peace > now) return say(`${this.s.players[f.pid].name} อยู่ในบับเบิลสันติ ท้าดวลไม่ได้`);
    if (now < f.duelAt) return say("เพื่อนเพิ่งดวลเสร็จ ให้พักก่อน"); if (now < e.duelAt) return say("เพิ่งดวลเสร็จ พักสักครู่"); if (now < (this.pairs.get(key) || 0)) return say("เพิ่งดวลกับคนนี้ ลองท้าคนอื่น");
    if (e.peace > now) { e.peace = 0; this.rebase(e); this.me(pid); say("ท้าดวลแล้ว บับเบิลสันติแตก"); } this.pairs.set(key, now + 75e3); e.duelAt = now + 15e3; f.duelAt = now + 30e3; this.quest([pid, f.pid], "duel", 1);
  }

  // ---------- หีบสมบัติ ----------
  dropChests() { for (const map of MAPS) for (let i = 0; i < 3; i++) { const id = "c" + Date.now().toString(36) + (this.boxN = (this.boxN || 0) + 1), e = { id, box: true, map, ...(([x, y]) => ({ x, y }))(place(map, i === 2)), t0: Date.now(), sp: 0, until: Date.now() + 27e3, land: Date.now() + 1500 + i * 650 + rnd(0, 350) }; e.tx = e.x; e.ty = e.y; this.ents.set(id, e); (this.fresh ??= new Set()).add(e); this.dirty.add(e); } }
  rollBox(gold, again = true, luck = false) {
    const steal = this.s.steal, jam = this.s.prank !== false ? [["prank", 13]] : [], T = gold ? [["coin", 26], ["big", 14], ["double", 12], ["item", 16], ["xp", 9], ["share", 6], ["guess", 9], ...(again ? [["again", 6]] : []), ...jam, ...(steal ? [["steal", 13], ["swap", 13], ["tax", 7]] : [])] : [["coin", 27], ["big", 6], ["double", 7], ["item", 21], ["xp", 7], ["share", 6], ["guess", 8], ...(again ? [["again", 5]] : []), ...(luck ? [] : [["lose", 7], ["empty", 6]]), ...jam, ...(steal ? [["steal", 9], ["swap", 12], ["tax", 5]] : [])];
    let r = randomInt(T.reduce((a, t) => a + t[1], 0)); const k = T.find((t) => (r -= t[1]) < 0)[0];
    return k === "coin" ? { k, v: gold ? rnd(80, 141) : rnd(30, 61) } : k === "big" ? { k, v: gold ? 200 : 100 } : k === "item" ? { k, item: pickOne(randomInt(2) ? GOOD : jam.length && randomInt(2) ? Object.keys(PRANK) : BAD.filter((x) => x !== "thief" || steal)) } : k === "prank" ? { k, item: pickOne(Object.keys(PRANK)) } : { k };
  }
  giveChest(pid, gold, mult, again = true) { const p = this.s.players[pid]; if (!gold && p.key) { p.key = false; gold = true; this.me(pid); } this.chests.set(pid, { gold, mult, box: [0, 1, 2].map(() => this.rollBox(gold, again, p.hero === "fairy")), until: Date.now() + 25e3 }); return gold; }
  // โล่กันหนึ่งครั้ง กระจกสะท้อนกลับ
  guard(vid) { const v = this.s.players[vid]; if (this.ent(vid)?.ward > Date.now() || (has(v, "cotton") && randomInt(4) === 0)) { this.fx(vid, "ward", 0); return "shield"; } if (v.mirror) { v.mirror = false; this.me(vid); return "mirror"; } if (v.shield > 0) { v.shield--; this.me(vid); return "shield"; } return null; }
  bounce(pid, vid) { const p = this.s.players[pid], v = this.s.players[vid], n = Math.min(60, Math.round(p.gold * 0.15)); p.gold -= n; v.gold += n; this.me(vid); this.tell(vid, { t: "say", k: "mirror", text: `กระจกสะท้อน ${p.name} กลับ ได้ ${n} เหรียญ` }); this.feed(`${v.name} ใช้กระจกสะท้อน ${p.name}`, "mirror"); return n; }
  near(pid) { const m = this.ent(pid)?.map; return [...this.ents.values()].filter((e) => e.pid && e.pid !== pid && e.map === m).map((e) => e.pid); }
  foes(pid) { const now = Date.now(), c = Object.entries(this.s.players).filter(([i, p]) => i !== pid && p.on && p.gold > 0 && (this.ent(i)?.robbed || 0) < now); for (let i = c.length - 1; i > 0; i--) { const j = randomInt(i + 1); [c[i], c[j]] = [c[j], c[i]]; } return c.slice(0, 6).map(([, p]) => ({ id: p.id, name: p.name, hero: p.hero, gold: p.gold })).sort((a, b) => b.gold - a.gold); }
  // เหยื่อก่อกวนจอ: เลือกได้ทั้งโลก คนที่เดินอยู่มาก่อน จะได้เห็นผลทันที ไม่เกี่ยวกับเหรียญ
  marks(pid) { const now = Date.now(), c = Object.entries(this.s.players).filter(([i, p]) => i !== pid && p.on && this.ent(i) && !((this.ent(i).hexed || 0) > now)).map(([i, p]) => [this.busy(i) ? 1 : 0, randomInt(1e6), p]).sort((a, b) => a[0] - b[0] || a[1] - b[1]); return c.slice(0, 6).map(([, , p]) => ({ id: p.id, name: p.name, hero: p.hero })); }
  openChest(pid, i, quiet) {
    const c = this.chests.get(pid), p = this.s.players[pid]; if (!c || c.need || !p) return; let b = c.box[i], text, foes = null;
    if (["steal", "swap", "prank"].includes(b.k)) { foes = b.k === "prank" ? this.marks(pid) : this.foes(pid); if (!foes.length) { b = c.box[i] = { k: "coin", v: 40 }; foes = null; } }
    const boost = c.mult * (p.hero === "hunter" || p.hero === "pirate" ? 1.5 : 1) * (has(p, "mole") ? 1.3 : 1) * this.hot; if (!quiet) this.job(pid, "chest");
    if (b.k === "coin" || b.k === "big") { b.v = Math.min(500, Math.round(b.v * boost)); p.gold += b.v; text = `ได้ ${b.v} เหรียญ`; if (b.v >= 200) this.feed(`${p.name} เปิดหีบได้ ${b.v} เหรียญ`, "gold"); if (b.v >= 300) this.shout(p, `เปิดหีบแจ็กพอต ${b.v} เหรียญ!`, "gold"); this.fx(pid, "coin", b.v); }
    if (b.k === "double") { const v = clamp(p.gold, 30, 250); p.gold += v; b.v = v; text = `เหรียญคูณสอง ได้เพิ่ม ${v}`; this.feed(`${p.name} ได้เหรียญคูณสอง`, "gold"); }
    if (b.k === "lose") { const v = Math.min(60, Math.round(p.gold * 0.2)); p.gold -= v; b.v = v; text = v ? `หีบจอมซนงับไป ${v} เหรียญ` : "หีบจอมซน แต่ไม่มีเหรียญให้งับ"; }
    if (b.k === "xp") { b.v = c.gold ? 90 : 50; p.xp += b.v; text = `ได้ ${b.v} พลัง ไม่มีใครขโมยได้`; }
    if (b.k === "share") { const o = this.near(pid), v = c.gold ? 30 : 20; p.gold += v * 2; b.v = v * 2; for (const id of o) { this.s.players[id].gold += v; this.me(id); this.tell(id, { t: "say", k: "gift", text: `${p.name} แจกคนละ ${v} เหรียญ` }); } text = `ได้ ${v * 2} เหรียญ และแจกเพื่อนในแมพ ${o.length} คน คนละ ${v}`; this.feed(`${p.name} แจกเหรียญทั้งแมพ`, "gift"); }
    if (b.k === "tax") { let v = 0, n = 0; for (const id of this.near(pid).slice(0, 15)) { const o = this.s.players[id]; if (o.shield > 0 || o.mirror || o.gold < 10) continue; o.gold -= 10; v += 10; n++; this.me(id); this.tell(id, { t: "say", k: "thief", text: `${p.name} เก็บภาษี 10 เหรียญ` }); } if (!v) v = 30; p.gold += v; b.v = v; this.s.stolen += n * 10; text = n ? `เก็บภาษีเพื่อนในแมพ ${n} คน ได้ ${v} เหรียญ` : `ไม่มีใครให้เก็บภาษี ได้ ${v} เหรียญแทน`; if (n) this.feed(`${p.name} เก็บภาษีทั้งแมพ`, "thief"); }
    if (b.k === "again") text = "ได้เปิดหีบทองอีกหนึ่งใบ";
    if (b.k === "guess") text = "เหรียญอยู่ในมือข้างไหน ทายถูกได้คูณสอง";
    if (b.k === "empty") text = "หีบเปล่า ครั้งหน้าเอาใหม่";
    if (b.k === "item") { if (b.item === "shield") { if (p.shield < 3) p.shield++; else b.full = true; } else if (p.bag.length < 3) p.bag.push(b.item); else b.full = true; text = b.full ? "กระเป๋าเต็ม เก็บไม่ได้" : "ได้ไอเทมใหม่"; }
    if (foes) text = b.k === "steal" ? "เลือกคนที่จะขโมย" : b.k === "prank" ? `เลือกคนที่จะโดน${NAME[b.item]}` : `เลือกคนที่จะสลับเหรียญด้วย ตอนนี้เรามี ${p.gold} เหรียญ`;
    c.shown = { box: c.box, pick: i, text }; this.me(pid);
    if (b.k === "guess") { c.need = "guess"; c.pot = Math.min(200, Math.round(40 * boost)); c.round = 0; c.until = Date.now() + 25e3; c.shown.pot = c.pot; return this.tell(pid, { t: "opened", ...c.shown }); }
    if (b.k === "again") { this.tell(pid, { t: "opened", ...c.shown }); this.giveChest(pid, true, c.mult, false); return; }
    if (foes) { c.need = b.k; c.jam = b.item; c.foes = foes; c.until = Date.now() + 15e3; } else this.endChest(pid);
    this.tell(pid, { t: "opened", ...c.shown, foes });
  }
  // ทายมือแพนด้า: ทายถูกคูณสอง สูงสุด 3 ครั้ง หยุดเมื่อไรก็ได้
  guess(pid, side) {
    const c = this.chests.get(pid), p = this.s.players[pid]; if (c?.need !== "guess" || !p) return; const hid = randomInt(2); let win = null;
    if (side !== null) { win = side === hid; c.round++; c.pot = win ? c.pot * 2 : 0; } const done = side === null || !win || c.round >= 3; c.until = Date.now() + 25e3; c.shown.pot = c.pot;
    if (done) { p.gold += c.pot; if (c.pot >= 200) this.feed(`${p.name} ทายมือแพนด้าได้ ${c.pot} เหรียญ`, "gold"); this.endChest(pid); this.me(pid); } this.tell(pid, { t: "guess", win, hid, pot: c.pot, done });
  }
  target(pid, id) {
    const c = this.chests.get(pid), p = this.s.players[pid]; if (!c?.need || !p) return; if (c.need === "guess") return id === null && this.guess(pid, null); if (id != null && !c.foes.some((f) => f.id === id)) return;
    const pick = id ?? pickOne(c.foes).id, vid = Object.keys(this.s.players).find((k) => this.s.players[k].id === pick), v = this.s.players[vid], ve = this.ent(vid); let text, k = "thief"; const g = v && this.guard(vid);
    if (c.need === "prank" && v && ve) {
      const n = NAME[c.jam], back = g === "mirror", hit = back ? pid : vid; k = c.jam; if (g === "shield") { k = "shield"; text = `${v.name} มีโล่กันไว้`; this.tell(vid, { t: "say", k, text: `โล่กัน${n}จาก ${p.name} ไว้ได้` }); }
      else { text = back ? `${v.name} มีกระจก! ${n}สะท้อนกลับมาหาเรา` : `${v.name} โดน${n}แล้ว!`; this.tell(hit, { t: "prank", k, ms: PRANK[k] }); this.jamShow(k, p, v, back); this.ent(hit).hexed = Date.now() + 15e3; this.fx(hit, "ouch", 0); this.tell(vid, { t: "say", k: back ? "mirror" : k, text: back ? `กระจกสะท้อน${n}กลับไปหา ${p.name}` : `${p.name} แกล้งเรา: ${n}!` }); this.feed(back ? `${n}สะท้อนกลับไปหา ${p.name}` : `${p.name} แกล้ง ${v.name}: ${n}`, k); }
      this.me(vid); this.endChest(pid); this.me(pid); return this.tell(pid, { t: "stolen", k, text });
    }
    if (!v) { p.gold += 40; text = "เพื่อนออกไปแล้ว ได้ 40 เหรียญแทน"; k = "gold"; }
    else if (g === "mirror") { k = "mirror"; text = `${v.name} มีกระจก สะท้อนกลับ เสียไป ${this.bounce(pid, vid)} เหรียญ`; }
    else if (g) { text = `${v.name} มีโล่กันไว้`; k = "shield"; this.tell(vid, { t: "say", k, text: `โล่กัน${c.need === "steal" ? "การขโมย" : "การสลับเหรียญ"}จาก ${p.name} ไว้ได้` }); }
    else if (c.need === "steal") { const n = Math.min(c.gold ? 200 : 120, v.gold, Math.max(10, Math.round(v.gold * (c.gold ? 0.3 : 0.2)))); v.gold -= n; p.gold += n; this.s.stolen += n; if (n >= 80) this.shout(p, `ขโมย ${n} เหรียญจาก ${v.name}!`, "thief"); this.fx(vid, "ouch", -n); text = `ขโมยได้ ${n} เหรียญจาก ${v.name}`; this.tell(vid, { t: "say", k, text: `${p.name} ขโมยไป ${n} เหรียญ` }); this.feed(`${p.name} ขโมย ${n} เหรียญจาก ${v.name}`, k); }
    else { const d = clamp(v.gold - p.gold, -300, 300); v.gold -= d; p.gold += d; k = "gift"; text = d >= 0 ? `สลับกับ ${v.name} ได้เพิ่ม ${d} เหรียญ` : `สลับกับ ${v.name} เสียไป ${-d} เหรียญ`; this.tell(vid, { t: "say", k, text: `${p.name} สลับเหรียญด้วย ${d >= 0 ? "เสีย" : "ได้เพิ่ม"} ${Math.abs(d)}` }); this.fx(pid, d >= 0 ? "coin" : "ouch", d); this.fx(vid, d >= 0 ? "ouch" : "coin", -d); if (Math.abs(d) >= 60) this.shout(p, `SWAP! สลับเหรียญกับ ${v.name}`, "gift"); this.feed(`${p.name} สลับเหรียญกับ ${v.name}`, k); }
    if (ve) ve.robbed = Date.now() + 20e3; if (v) this.me(vid); this.endChest(pid); this.me(pid); this.tell(pid, { t: "stolen", k, text });
  }
  endChest(pid) { this.chests.delete(pid); const e = this.ent(pid); if (e) { e.calm = Date.now() + 5000; e.t0 = Date.now(); e.sp = 0; this.rebase(e); } }

  // ---------- ไอเทมและการขโมย ----------
  pidOf(p) { return Object.keys(this.s.players).find((k) => this.s.players[k] === p); }
  steal(pid) {
    const me = this.s.players[pid], now = Date.now(), c = Object.entries(this.s.players).filter(([i, p]) => i !== pid && p.on && p.gold >= 30 && (this.ent(i)?.robbed || 0) < now).sort((a, b) => b[1].gold - a[1].gold);
    if (!c.length) return null; const [vid, v] = c[randomInt(Math.max(1, Math.ceil(c.length * 0.6)))]; const ve = this.ent(vid); ve.robbed = now + 20e3; const g = this.guard(vid); if (g === "mirror") { this.bounce(pid, vid); this.me(pid); return { name: v.name, v: 0, block: true }; }
    if (g) { this.tell(vid, { t: "say", k: "shield", text: `โล่กัน ${me.name} ไม่ให้ขโมยเหรียญไว้ได้` }); return { name: v.name, v: 0, block: true }; }
    const n = clamp(Math.round(v.gold * rnd(12, 26) / 100), 5, 80); v.gold -= n; me.gold += n; this.s.stolen += n; this.me(vid); this.tell(vid, { t: "say", k: "thief", text: `${me.name} ขโมยไป ${n} เหรียญ` }); this.feed(`${me.name} ขโมย ${n} เหรียญจาก ${v.name}`, "thief"); return { name: v.name, v: n };
  }
  slip(e, tr) {
    const now = Date.now(), v = this.s.players[e.pid], o = this.s.players[tr.owner], g = this.guard(e.pid); if (g) return this.tell(e.pid, { t: "say", k: g, text: `${g === "mirror" ? "กระจก" : "โล่"}กันเปลือกกล้วยไว้ได้` });
    const n = Math.min(15, v.gold); v.gold -= n; if (o) o.gold += n; e.slip = now + 2500; this.rebase(e); this.me(e.pid); this.tell(e.pid, { t: "say", k: "banana", text: `ลื่นเปลือกกล้วยของ ${o?.name ?? "ใครไม่รู้"}${n ? ` เสีย ${n} เหรียญ` : ""}` }); if (o) { this.me(tr.owner); this.tell(tr.owner, { t: "say", k: "banana", text: `${v.name} ลื่นเปลือกกล้วยของเรา${n ? ` ได้ ${n} เหรียญ` : ""}` }); this.feed(`${v.name} ลื่นเปลือกกล้วยของ ${o.name}`, "banana"); }
  }
  use(pid, i) {
    const p = this.s.players[pid], e = this.ent(pid), k = p?.bag?.[i], now = Date.now(); if (!k || !e || this.busy(pid)) return; const say = (text, kk = k) => this.tell(pid, { t: "say", k: kk, text });
    const spend = () => { p.bag.splice(i, 1); this.me(pid); };
    if (k === "boots") { e.boots = now + 25e3; this.rebase(e); spend(); return say("วิ่งเร็วขึ้น 25 วินาที"); }
    if (k === "sword") { if (p.edge) return say("ถือดาบอยู่แล้ว ไปท้าดวลก่อน"); p.edge = true; spend(); return say("ชนะดวลครั้งหน้า ได้รางวัลสองเท่า"); }
    if (k === "potion") { p.luck += p.hero === "alchemist" ? 3 : 2; spend(); return say(`ตอบถูก ${p.luck} ข้อถัดไป ได้เหรียญสองเท่า`); }
    if (k === "peace") { if (e.peace > now) return say("อยู่ในบับเบิลสันติอยู่แล้ว"); e.peace = now + 60e3; this.rebase(e); spend(); return say("ไม่มีใครท้าดวลเราได้ 60 วินาที"); }
    if (k === "lens") { if (p.lens) return say("ใช้แว่นอยู่แล้ว ไปหามอนสเตอร์ก่อน"); p.lens = true; spend(); return say("ข้อถัดไป ตัดตัวเลือกผิดให้"); }
    if (k === "mirror") { if (p.mirror) return say("ถือกระจกอยู่แล้ว"); p.mirror = true; spend(); return say("ใครขโมยหรือแกล้ง จะสะท้อนกลับ"); }
    if (k === "key") { if (p.key) return say("มีกุญแจพร้อมใช้อยู่แล้ว"); p.key = true; spend(); return say("หีบใบถัดไปเป็นหีบทอง"); }
    if (k === "banana") { const [x, y] = this.at(e), id = "b" + now.toString(36) + randomInt(999), t = { id, trap: true, map: e.map, x, y, tx: x, ty: y, t0: now, sp: 0, owner: pid, until: now + 60e3 }; this.ents.set(id, t); (this.fresh ??= new Set()).add(t); this.dirty.add(t); spend(); return say("วางเปลือกกล้วยแล้ว รอคนมาเหยียบ"); }
    if (k === "thief") { const r = this.steal(pid); if (!r) return say("ยังไม่มีใครมีเหรียญให้ขโมย"); spend(); return say(r.block ? `${r.name} ป้องกันไว้ ขโมยไม่สำเร็จ` : `สุ่มขโมยได้ ${r.v} เหรียญจาก ${r.name}`); }
    const [x, y] = this.at(e), t = [...this.ents.values()].filter((o) => o.pid && o !== e && o.map === e.map && !this.busy(o.pid) && !((o.hexed || 0) > now) && (k !== "drain" || lvOf(this.s.players[o.pid]) > 1)).map((o) => { const [a, b] = this.at(o); return [Math.hypot(a - x, b - y), o]; }).sort((a, b) => a[0] - b[0])[0]?.[1];
    if (!t) return say(k === "drain" ? "ไม่มีเพื่อนเลเวล 2 ขึ้นไปในแมพนี้" : "ไม่มีเพื่อนที่ใช้ไอเทมนี้ใส่ได้ในแมพนี้"); p.bag.splice(i, 1); const v = this.s.players[t.pid], g = this.guard(t.pid);
    if (g === "shield") { this.me(pid); this.tell(t.pid, { t: "say", k: "shield", text: `โล่กัน${NAME[k]}จาก ${p.name} ไว้ได้` }); return say(`${v.name} มีโล่กันไว้`, "shield"); }
    const back = g === "mirror", hit = back ? e : t, from = back ? v : p; if (back) this.tell(t.pid, { t: "say", k: "mirror", text: `กระจกสะท้อน${NAME[k]}กลับไปหา ${p.name}` });
    hit.hexed = now + 15e3;
    if (PRANK[k]) { this.tell(hit.pid, { t: "prank", k, ms: PRANK[k] }); this.jamShow(k, p, v, back); } if (k === "snail") hit.snail = now + 12e3; if (k === "ice") hit.ice = now + 5e3; if (k === "wand") hit.wand = now + 14e3; const down = k === "drain" ? this.drain(hit.pid, 2) : 0; if (k === "drain" && !down) { this.me(pid); return say("เลเวลต่ำสุดอยู่แล้ว คำสาปไม่ทำงาน"); }
    if (k === "wind") this.move(hit, pickOne(MAPS.filter((m) => m !== hit.map)), rnd(300, 1300), rnd(Y0, Y1)); else this.rebase(hit);
    this.me(pid); this.me(hit.pid); this.tell(hit.pid, { t: "say", k, text: back ? `${v.name} มีกระจก! ${NAME[k]}สะท้อนกลับมาหาเรา` : { snail: `${p.name} ปล่อยทากหนืด เดินช้าลง`, ice: `${p.name} แช่แข็งเราไว้ครู่หนึ่ง`, wind: `${p.name} ส่งพายุพัดเรามาที่ใหม่`, wand: `${p.name} เสกเราเป็นเยลลี่หัวเห็ด`, drain: `${p.name} สาปเราลด ${down} เลเวล ตอบถูก ${CURE} ข้อเพื่อแก้`, dark: `${p.name} ทำจอเราดับ`, blur: `${p.name} ทำจอเราเบลอ`, flip: `${p.name} พลิกจอเรากลับหัว`, slide: `${p.name} ทำจอเราโคลงเคลง`, snow: `${p.name} ส่งหิมะถล่มจอเรา`, ink: `${p.name} สาดหมึกใส่จอเรา` }[k] });
    if (!back) say(`ใช้${NAME[k]}ใส่ ${v.name}`); this.feed(back ? `${NAME[k]}สะท้อนกลับไปหา ${p.name}` : `${p.name} ใช้${NAME[k]}ใส่ ${v.name}`, k);
  }

  useBag(pid, i) { const p = this.s.players[pid], k = p?.bag?.[i], n = p?.bag?.length; this.use(pid, i); if (!k || p.bag.length >= n) return; if (has(p, "poppy") && randomInt(100) < 35) { p.bag.splice(i, 0, k); this.me(pid); this.tell(pid, { t: "say", k: "gift", text: `กระเป๋าวิเศษ! ${NAME[k]}ยังอยู่` }); } this.job(pid, "item"); }
  // ---------- เชื่อมต่อกับห้อง ----------
  msg(pid, m) {
    if (m.t === "look") return this.dress(pid, m.l); if (!this.playing) return; const e = this.ent(pid);
    if (m.t === "boss") return this.bossAnswer(pid, m.c); if (m.t === "camp") { if (this.s.hold?.k === "camp") this.camp.msg(pid, m.m); return; } if (m.t === "tap") return this.bossTap(pid, m.n); if (m.t === "cast") return this.cast(pid, m.k); if (m.t === "clap") return this.clap(); if (m.t === "hit") return this.strike(pid); if (m.t === "limit") return this.limit(pid); if (m.t === "mic") return this.micState(pid, m.v); if (m.t === "spoke") return this.spoke(pid, m.alts);
    if (m.t === "emo" && e && !this.s.hold && Number.isInteger(m.i) && m.i >= 0 && m.i < 6 && Date.now() > (e.emoAt || 0)) { e.emoAt = Date.now() + 1500; this.near2(e.map, { t: "emo", id: e.id, i: m.i }); if (this.near(pid).length || this.socks.size < 2) this.job(pid, "wave"); }
    if (m.t === "tale") return this.taleMsg(pid, m);
    if (m.t === "shop") this.shopOpen(pid); if (m.t === "buy" && typeof m.k === "string") this.shopPick(pid, m.k); if (m.t === "say") this.shopSay(pid, m.i); if (m.t === "leave") this.shopClose(pid);
    if (m.t === "go" && e && Number.isFinite(m.x) && Number.isFinite(m.y) && (!this.busy(pid) || this.chaseSpeed(e))) this.rebase(e, m.x, m.y);
    if (m.t === "use" && Number.isInteger(m.i)) this.useBag(pid, m.i); if (m.t === "talk" && typeof m.id === "string") this.talk(pid, m.id); if (m.t === "npc") this.reply(pid, m.yes === true); if (m.t === "where") this.where(pid); if (m.t === "duel" && typeof m.id === "string") this.duel(pid, m.id);
    if (m.t === "pick" && [0, 1, 2].includes(m.i)) this.openChest(pid, m.i); if (m.t === "target" && typeof m.id === "string") this.target(pid, m.id); if (m.t === "guess" && [0, 1, null].includes(m.side)) this.guess(pid, m.side);
  }
  join(ws, m) {
    const j = super.join(ws, m); if (j.error) return j; const p = this.s.players[j.pid]; p.look = cleanLook(m.look) ?? p.look; p.egg0 ??= Number.isInteger(m.egg) && m.egg > 0 && m.egg < EGG ? m.egg : 0; this.eggs(j.pid, true); if (!this.playing) return j; this.outfit(p); this.homeFor(p); { const t = this.talks.get(j.pid); if (t?.must) { p.due = t.id; p.must = true; } } this.talks.delete(j.pid); const old = this.ent(j.pid);
    const e = old || this.spawn(j.pid, p); if (!old) (this.fresh ??= new Set()).add(e); if (this.chasing && e.map !== "run") this.toArena(e); this.toPlayer(j.pid); if (!this.s.hold) this.tell(j.pid, { t: "resume", left: this.remain() }); this.world(ws, e.map, j.pid); this.me(j.pid); this.tell(j.pid, this.word ? this.wordMsg("got") : { t: "word", k: "off" }); const q = this.quests.get(j.pid); if (q) this.tell(j.pid, this.card4(q, j.pid)); const c = this.chests.get(j.pid); if (c) this.tell(j.pid, c.need ? { t: "opened", ...c.shown, foes: c.foes } : { t: "chest", gold: c.gold }); if (!this.s.hold) this.taleCard(j.pid); if (this.s.hold) { this.tell(j.pid, this.holdFor(j.pid)); if (this.s.hold.k === "camp") this.campSeat(j.pid); } return j;
  }
  addHost(ws) { super.addHost(ws); if (this.playing) { this.world(ws, null); if (this.word && ws.readyState === 1) ws.send(JSON.stringify(this.wordMsg("got"))); if (this.s.hold && ws.readyState === 1) { ws.send(JSON.stringify(this.holdFor(null))); if (this.s.hold.k === "camp") this.campHost(ws); } } }
  leave(ws) { let gone; for (const [pid, w] of this.socks) if (w === ws) gone = pid; const e = gone && this.ent(gone); if (gone) this.limitBack(gone); super.leave(ws); if (gone) this.campGone(gone); if (e && this.playing) { this.gone.push([e.id, e.map]); this.ents.delete(e.id); this.casts.delete(gone); this.kos.delete(gone); { const t = this.talks.get(gone), p = this.s.players[gone]; if (t?.must && p) { p.due = t.id; p.must = true; } } this.talks.delete(gone); this.chests.delete(gone); this.shops.delete(gone); const q = this.quests.get(gone); if (q && q.pids.every((i) => q.ans[i] || !this.s.players[i]?.on)) this.settle(q); } }
  kick(id) { const who = Object.keys(this.s.players).find((k) => this.s.players[k].id === id); if (who) this.campGone(who, true); const e = this.ents.get("p" + id); if (e) { this.gone.push([e.id, e.map]); this.ents.delete(e.id); this.casts.delete(e.pid); this.kos.delete(e.pid); this.talks.delete(e.pid); this.tales.delete(e.pid); this.chests.delete(e.pid); const q = this.quests.get(e.pid); if (q) { q.pids = q.pids.filter((x) => x !== e.pid); q.kind = "mon"; this.quests.delete(e.pid); } } super.kick(id); }
  checkDone() {}
  push() { if (this.playing) { this.pushHosts(); if (!this.began || this.endSeen !== this.s.end) { this.endSeen = this.s.end; for (const pid of this.socks.keys()) this.toPlayer(pid); } if (!this.began) { this.began = true; for (const [pid, ws] of this.socks) { const e = this.ent(pid); if (e) { this.world(ws, e.map, pid); this.me(pid); } } for (const h of this.hosts) this.world(h, null); } } else super.push(); }
}
Object.assign(Roam.prototype, Powers, Magic, Speak, Npc, Camp, Tale, Strike, Limit, Pets, Club); Object.defineProperties(Roam.prototype, Object.getOwnPropertyDescriptors(Chase));
export const makeRoom = (code, quiz, opts, save) => new (opts?.mode === "roam" ? Roam : Room)(code, quiz, opts || {}, save);
export const restoreRoom = (code, s, save) => { const r = (s.mode === "roam" ? Roam : Room).restore(code, s, save); r.botsBack(); return r; };
