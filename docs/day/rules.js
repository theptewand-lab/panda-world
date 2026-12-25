// แคมป์แพนด้า (ติวทั้งวัน): ห้องเดียวเปิดทั้งวัน ครูเลือกเกมทีละช่วง คะแนนสะสมข้ามเกม
// สถานะทั้งหมดเป็นข้อมูลล้วนใน this.s เพื่อให้บันทึกและเปิดต่อได้ เฉลยส่งถึงนักเรียนหลังตอบเท่านั้น
import { randomInt, randomBytes } from "./crypto.js?v=d40a91f3c3";
import { GAMES } from "./games.js?v=d40a91f3c3";
export const HEROES = ["knight", "mage", "archer", "healer", "hunter", "alchemist", "tamer", "bard", "ninja", "pirate", "inventor", "fairy", "samurai", "chrono", "chef", "frost"];
export const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = randomInt(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const one = (a) => a[randomInt(a.length)];
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const TICK = 250;

export class Day {
  constructor(code, s, save) {
    this.code = code; this.save = save; this.socks = new Map(); this.hosts = new Set(); this.last = new Map(); this.imgs = new Map(); this.dirty = true;
    this.s = s ?? { at: Date.now(), players: {}, teams: 4, phase: "hub", g: null, log: [], miss: {}, locked: false }; for (const p of Object.values(this.s.players)) p.on = false;
    this.ticker = setInterval(() => { try { this.tick(); } catch (e) { console.error("tick", e); } }, TICK); this.saved = Date.now();
  }
  close() { clearInterval(this.ticker); for (const w of this.socks.values()) w.close(4003); }
  get game() { return GAMES[this.s.g?.id]; }
  list() { return Object.entries(this.s.players); }
  online() { return this.list().filter(([, p]) => p.on); }

  // ---------- เข้าออกห้อง ----------
  addHost(ws) { this.hosts.add(ws); this.last.delete(ws); this.push(); }
  join(ws, { name, hero, pid }) {
    let p = pid && this.s.players[pid];
    if (!p) {
      if (this.s.locked) return { error: "ครูปิดรับคนใหม่แล้ว" }; if (this.list().length >= 200) return { error: "ห้องเต็มแล้ว" };
      name = String(name ?? "").replace(/[\p{C}]/gu, "").trim().slice(0, 18); if (!name) return { error: "ใส่ชื่อก่อนเข้าห้อง" };
      const used = new Set(this.list().map(([, x]) => x.name)), base = name; for (let i = 2; used.has(name); i++) name = `${base} ${i}`;
      pid = randomBytes(12).toString("hex"); p = this.s.players[pid] = { id: "p" + randomInt(1e9).toString(36), name, hero: HEROES.includes(hero) ? hero : HEROES[0], team: this.small(), total: 0, pts: {}, right: 0, tries: 0, seen: {} };
    }
    const old = this.socks.get(pid); if (old && old !== ws) old.close(4001); p.on = true; this.socks.set(pid, ws); this.last.delete(pid); this.imgs.delete(pid); this.dirty = true; return { pid };
  }
  leave(ws) { this.hosts.delete(ws); for (const [pid, w] of this.socks) if (w === ws) { this.socks.delete(pid); if (this.s.players[pid]) this.s.players[pid].on = false; } this.dirty = true; }
  kick(id) { for (const [pid, p] of this.list()) if (p.id === id) { this.socks.get(pid)?.close(4002); this.socks.delete(pid); delete this.s.players[pid]; if (this.s.g?.p) delete this.s.g.p[pid]; } this.dirty = true; }
  small() { const n = Array(this.s.teams).fill(0); for (const [, p] of this.list()) if (p.team < n.length) n[p.team]++; return n.indexOf(Math.min(...n)); }
  setTeams(n, mix) { if (this.s.phase === "game") return; this.s.teams = clamp(n | 0, 2, 6); const L = this.list(); if (mix) shuffle(L); L.forEach(([, p], i) => (p.team = i % this.s.teams)); }

  // ---------- คำถาม: ข้อที่คนนั้นยังไม่เคยเจอมาก่อนเสมอ ข้ามเกมก็ไม่ซ้ำจนกว่าจะหมด ----------
  draw(pids) {
    const qs = this.s.g.qs, n = (q) => pids.reduce((a, i) => a + (this.s.players[i]?.seen[q.k] || 0), 0), c = qs.map((q) => [n(q), q]), low = Math.min(...c.map((x) => x[0])), last = pids.length === 1 ? this.s.players[pids[0]]?.lastK : this.s.g.lastK;
    let pool = c.filter((x) => x[0] === low && x[1].k !== last); if (!pool.length) pool = c.filter((x) => x[1].k !== last); if (!pool.length) pool = c; const q = one(pool)[1];
    for (const i of pids) { const p = this.s.players[i]; if (p) { p.seen[q.k] = (p.seen[q.k] || 0) + 1; p.lastK = q.k; } } if (pids.length !== 1) this.s.g.lastK = q.k; return q;
  }
  deal(q, two) {
    let o = shuffle(q.choices.map((_, i) => i)); if (two) { const good = one(q.correct), bad = one(o.filter((i) => !q.correct.includes(i))); o = shuffle([good, bad]); }
    return { k: q.k, choices: o.map((i) => q.choices[i]), c: o.map((i, j) => (q.correct.includes(i) ? j : -1)).filter((j) => j >= 0) };
  }
  raw(k) { return this.s.g.qs.find((q) => q.k === k); }
  // คำถามแบบไม่มีเฉลย
  qv(d) { const q = this.raw(d.k); return { k: d.k, text: q.text, img: q.image ? d.k : "", choices: d.choices }; }
  fb(d, c, ok) { const q = this.raw(d.k); return { ok, c, right: d.c, explain: q.explain || "" }; }
  mark(pid, k, ok) { const p = this.s.players[pid], m = (this.s.miss[k] ??= { n: 0, bad: 0, text: this.raw(k).text, ans: this.raw(k).correct.map((i) => this.raw(k).choices[i]).join(" / "), explain: this.raw(k).explain }); m.n++; if (!ok) m.bad++; if (p) { p.tries++; if (ok) p.right++; } const P = this.s.g.p[pid]; if (P) { P.n = (P.n || 0) + 1; if (ok) P.ok = (P.ok || 0) + 1; } }
  // เกมที่แต่ละคนตอบตามจังหวะตัวเอง: แจกข้อใหม่เมื่ออ่านเฉลยเสร็จ
  feedSelf(pid, P, now) { if (P.q && !(P.fb && now > P.lock)) return false; P.q = this.deal(this.draw([pid])); P.fb = null; P.lock = 0; return true; }
  answerSelf(pid, P, c, now) { if (!P?.q || P.fb || now < (P.lock || 0) || !Number.isInteger(c) || c < 0 || c >= P.q.choices.length) return null; const ok = P.q.c.includes(c); P.fb = this.fb(P.q, c, ok); P.lock = now + (ok ? 1100 : P.fb.explain ? 5000 : 3500); this.mark(pid, P.q.k, ok); return ok; }

  // ---------- เกม ----------
  play(id, qs, len) {
    const G = GAMES[id]; if (!G || this.s.phase === "game" || !this.online().length) return "ยังไม่มีนักเรียนในห้อง"; const L = qs.filter((q) => !G.fit || G.fit(q)); if (L.length < (G.min || 1)) return `เกมนี้ต้องมีคำถามที่ใช้ได้อย่างน้อย ${G.min || 1} ข้อ`;
    this.s.g = { id, qs: L, p: {}, len, at: Date.now(), ev: [], go: Date.now() + 4000 }; this.s.phase = "intro"; this.dirty = true; return null;
  }
  // เหตุการณ์ให้จอครูเล่นเอฟเฟกต์ เก็บเฉพาะ 12 อันล่าสุด
  event(e) { const g = this.s.g; g.en = (g.en || 0) + 1; g.ev.push({ n: g.en, ...e }); if (g.ev.length > 12) g.ev.shift(); }
  finish() {
    const s = this.s, g = s.g; if (!["game", "intro"].includes(s.phase)) return; if (s.phase === "intro") { s.phase = "hub"; s.g = null; this.dirty = true; return; }
    const G = this.game, sc = G.score(this, g), L = Object.entries(sc).filter(([pid]) => s.players[pid] && (g.p[pid]?.n || 0) > 0), f = G.even ? Math.sqrt : (x) => x, max = Math.max(1, ...L.map((x) => f(Math.max(0, x[1])))), no = s.log.length, pts = {};
    for (const [pid, v] of L) { const p = s.players[pid], n = 20 + Math.round((80 * f(Math.max(0, v))) / max); pts[pid] = n; p.pts[no] = n; p.total += n; }
    const row = ([pid, v]) => ({ name: s.players[pid].name, hero: s.players[pid].hero, team: s.players[pid].team, v: Math.round(v), pts: pts[pid] });
    const top = L.sort((a, b) => b[1] - a[1]).map(row); s.log.push({ id: g.id, at: Date.now(), n: L.length, best: top[0]?.name ?? "-", q: Object.values(g.p).reduce((a, P) => a + (P.n || 0), 0), ok: Object.values(g.p).reduce((a, P) => a + (P.ok || 0), 0) });
    s.res = { id: g.id, top: top.slice(0, 5), pts, teams: G.team ? G.team(this, g) : null, unit: G.unit }; s.g = null; s.phase = "result"; this.dirty = true; this.keep();
  }
  tick() {
    const s = this.s, now = Date.now(); if (s.phase === "intro" && now >= s.g.go) { s.phase = "game"; this.game.start(this, s.g, now); this.dirty = true; }
    if (s.phase === "game" && this.game.tick(this, s.g, now)) this.dirty = true; if (s.phase === "game" && s.g.over) this.finish();
    if (this.dirty) this.push(); if (now - this.saved > 8000) this.keep();
  }
  keep() { this.saved = Date.now(); this.save?.(this); }
  msg(pid, m) { const s = this.s; if (s.phase !== "game" || !s.players[pid] || typeof m?.t !== "string") return; const P = s.g.p[pid]; if (!P) return; if (this.game.msg(this, s.g, pid, P, m, Date.now()) !== false) this.push(); }
  cmd(m) {
    const s = this.s; if (m.t === "teams") this.setTeams(m.n, m.mix); if (m.t === "stop") this.finish(); if (m.t === "hub" && s.phase === "result") { s.phase = "hub"; s.res = null; } if (m.t === "lock") s.locked = !!m.on; if (m.t === "kick") this.kick(m.id);
    if (m.t === "more" && s.phase === "game" && s.g.end && this.game.timed) s.g.end += 6e4; this.dirty = true; this.push();
  }

  // ---------- ส่งภาพรวมให้แต่ละจอ ส่งเฉพาะเมื่อเปลี่ยน ----------
  rank() { return this.list().map(([pid, p]) => ({ pid, p })).sort((a, b) => b.p.total - a.p.total); }
  teamTotals() { return Array.from({ length: this.s.teams }, (_, t) => { const L = this.list().filter(([, p]) => p.team === t && Object.keys(p.pts).length); return { t, n: this.list().filter(([, p]) => p.team === t).length, v: L.length ? Math.round(L.reduce((a, [, p]) => a + p.total, 0) / L.length) : 0 }; }); }
  viewFor(pid, rank) {
    const s = this.s, p = s.players[pid], me = { name: p.name, hero: p.hero, team: p.team, total: p.total, rank: rank.findIndex((x) => x.pid === pid) + 1, of: rank.length }, b = { phase: s.phase, me, games: s.log.length };
    if (s.phase === "intro") return { ...b, id: s.g.id, go: s.g.go }; if (s.phase === "game") { const P = s.g.p[pid]; return { ...b, id: s.g.id, v: P ? this.game.view(this, s.g, pid, P) : null }; }
    if (s.phase === "result") return { ...b, id: s.res.id, pts: s.res.pts[pid] ?? 0, place: s.res.top.findIndex((t) => t.name === p.name) + 1, teams: s.res.teams }; return b;
  }
  hostView(rank) {
    const s = this.s, b = { phase: s.phase, code: this.code, locked: s.locked, teams: s.teams, log: s.log, players: rank.map(({ p }) => ({ id: p.id, name: p.name, hero: p.hero, team: p.team, total: p.total, on: p.on })), tt: this.teamTotals() };
    if (s.phase === "intro") return { ...b, id: s.g.id, go: s.g.go }; if (s.phase === "game") return { ...b, id: s.g.id, ev: s.g.ev, timed: !!this.game.timed, v: this.game.host(this, s.g) }; if (s.phase === "result") return { ...b, res: { ...s.res, pts: undefined } }; return b;
  }
  push() {
    this.dirty = false; const rank = this.rank(), now = Date.now();
    const send = (key, ws, v) => { if (ws.readyState !== 1) return; const k = v.v?.q?.img ?? v.v?.st?.img; if (k) { const got = this.imgs.get(key) ?? new Set(); if (!got.has(k)) { got.add(k); this.imgs.set(key, got); ws.send(JSON.stringify({ t: "img", k, src: this.raw(k).image })); } } const x = JSON.stringify(v); if (this.last.get(key) === x) return; this.last.set(key, x); ws.send(`{"t":"v","now":${now},"v":${x}}`); };
    for (const [pid, ws] of this.socks) if (this.s.players[pid]) send(pid, ws, this.viewFor(pid, rank)); if (this.hosts.size) { const v = this.hostView(rank); for (const h of this.hosts) send(h, h, v); }
  }
  // สรุปทั้งวันสำหรับครู
  report() { return { log: this.s.log, rows: this.rank().map(({ p }) => ({ name: p.name, team: p.team, pts: this.s.log.map((_, i) => p.pts[i] ?? null), total: p.total, right: p.right, tries: p.tries })), miss: Object.values(this.s.miss).filter((m) => m.bad).sort((a, b) => b.bad / b.n - a.bad / a.n || b.bad - a.bad).slice(0, 20) }; }
}
