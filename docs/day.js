// ตัวคุมมินิเกม 8 เกม ใช้ผ่าน camp.mjs เท่านั้น จำทีมและข้อที่แต่ละคนเจอแล้วไว้ข้ามเกม
// สถานะทั้งหมดเป็นข้อมูลล้วนใน this.s เพื่อให้บันทึกและเปิดต่อได้ เฉลยส่งถึงนักเรียนหลังตอบเท่านั้น
import { randomInt } from "./crypto.js?v=6b35ba3ba1";
import { GAMES } from "./games.js?v=6b35ba3ba1";
export const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = randomInt(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const one = (a) => a[randomInt(a.length)];
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const TICK = 250, BACK = 24000, RUSH = 30000;

export class Day {
  constructor(code, s, save) {
    this.code = code; this.save = save; this.socks = new Map(); this.hosts = new Set(); this.last = new Map(); this.imgs = new Map(); this.dirty = true;
    this.s = s ?? { at: Date.now(), players: {}, teams: 4, phase: "hub", g: null, log: [], miss: {}, locked: false }; for (const p of Object.values(this.s.players)) p.on = false;
    this.saved = Date.now();
  }
  run() { this.halt(); this.ticker = setInterval(() => { try { this.tick(); } catch (e) { console.error("tick", e); } }, TICK); this.push(); }
  halt() { clearInterval(this.ticker); }
  get game() { return GAMES[this.s.g?.id]; }
  list() { return Object.entries(this.s.players); }
  online() { return this.list().filter(([, p]) => p.on); }

  // ---------- เข้าออกห้อง ----------
  addHost(ws) { this.hosts.add(ws); this.last.delete(ws); this.push(); }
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
  mark(pid, k, ok) { const p = this.s.players[pid], m = (this.s.miss[k] ??= { n: 0, bad: 0, text: this.raw(k).text, ans: this.raw(k).correct.map((i) => this.raw(k).choices[i]).join(" / "), explain: this.raw(k).explain }); m.n++; if (!ok) m.bad++; if (p) { p.tries++; if (ok) p.right++; } const P = this.s.g.p[pid]; if (P) { P.n = (P.n || 0) + 1; if (ok) P.ok = (P.ok || 0) + 1; this.combo(pid, P, ok); } this.onMark?.(pid, k, ok); }
  // ตอบถูกติดกัน: 3 ข้อขึ้นไปได้โบนัสครึ่งเท่า 5 ข้อขึ้นไปได้เต็มเท่า ทุก 3 ข้อได้ของวิเศษของเกมนั้น ช่วง fv ได้เพิ่มอีกเท่า
  combo(pid, P, ok) {
    const G = this.game, g = this.s.g, p = this.s.players[pid]; P.gain = 0; if (!ok) { P.cb = 0; return; } P.cb = (P.cb || 0) + 1; P.top = Math.max(P.top || 0, P.cb);
    const v = Math.round((G.per ?? 10) * ((P.cb >= 5 ? 1 : P.cb >= 3 ? 0.5 : 0) + (g.fv && !G.even ? 1 : 0))); if (v) { P.gain = v; if (G.even) P.gold += v; else P.x = (P.x || 0) + v; }
    if (P.cb % 3 === 0 && G.perk?.(this, g, pid, P)) P.pn = (P.pn || 0) + 1; if (P.cb % 5 === 0) this.event({ t: "combo", id: p.id, name: p.name, hero: p.hero, v: P.cb });
  }
  rush(on) { const g = this.s.g; if (!!g.fv === on) return false; g.fv = on; if (on) this.event({ t: "rush", last: !this.game.timed }); return true; }
  // เกมที่แต่ละคนตอบตามจังหวะตัวเอง: แจกข้อใหม่เมื่ออ่านเฉลยเสร็จ
  feedSelf(pid, P, now) { if (P.q && !(P.fb && now > P.lock)) return false; P.q = this.deal(this.draw([pid])); P.fb = null; P.lock = 0; return true; }
  answerSelf(pid, P, c, now) { if (!P?.q || P.fb || now < (P.lock || 0) || !Number.isInteger(c) || c < 0 || c >= P.q.choices.length) return null; const ok = P.q.c.includes(c); P.fb = this.fb(P.q, c, ok); P.lock = now + (ok ? 1100 : P.fb.explain ? 5000 : 3500); this.mark(pid, P.q.k, ok); return ok; }

  // ---------- เกม ----------
  play(id, qs, len) {
    const G = GAMES[id]; if (!G || this.s.phase === "game" || !this.online().length) return "ยังไม่มีนักเรียนในห้อง"; const L = qs.filter((q) => !G.fit || G.fit(q)); if (L.length < (G.min || 1)) return `เกมนี้ต้องมีคำถามที่ใช้ได้อย่างน้อย ${G.min || 1} ข้อ`;
    this.s.g = { id, qs: L, p: {}, len, at: Date.now(), ev: [], go: Date.now() + 4000 }; this.s.phase = "intro"; this.dirty = true; return null;
  }
  // เหตุการณ์ให้จอครูเล่นเอฟเฟกต์ เก็บเฉพาะ 30 อันล่าสุด
  event(e) { const g = this.s.g; g.en = (g.en || 0) + 1; g.ev.push({ n: g.en, ...e }); if (g.ev.length > 30) g.ev.shift(); }
  finish() {
    const s = this.s, g = s.g; if (!["game", "intro"].includes(s.phase)) return; if (s.phase === "intro") { return this.done(); }
    const G = this.game, sc = G.score(this, g); for (const pid in sc) sc[pid] += g.p[pid]?.x || 0; const L = Object.entries(sc).filter(([pid]) => s.players[pid] && (g.p[pid]?.n || 0) > 0), f = G.even ? Math.sqrt : (x) => x, max = Math.max(1, ...L.map((x) => f(Math.max(0, x[1])))), no = s.log.length, pts = {};
    for (const [pid, v] of L) { const p = s.players[pid], n = 20 + Math.round((80 * f(Math.max(0, v))) / max); pts[pid] = n; p.pts[no] = n; this.onPay?.(pid, n); }
    const row = ([pid, v]) => ({ name: s.players[pid].name, hero: s.players[pid].hero, team: s.players[pid].team, v: Math.round(v), pts: pts[pid] });
    const top = L.sort((a, b) => b[1] - a[1]).map(row); s.log.push({ id: g.id, at: Date.now(), n: L.length, best: top[0]?.name ?? "-", q: Object.values(g.p).reduce((a, P) => a + (P.n || 0), 0), ok: Object.values(g.p).reduce((a, P) => a + (P.ok || 0), 0) });
    const best = Object.entries(g.p).filter(([pid, P]) => s.players[pid] && P.top > 2).sort((a, b) => b[1].top - a[1].top)[0];
    s.res = { id: g.id, star: best ? { name: s.players[best[0]].name, hero: s.players[best[0]].hero, v: best[1].top } : null, top: top.slice(0, 5), pts, teams: G.team ? G.team(this, g) : null, unit: G.unit, back: Date.now() + BACK }; s.g = null; s.phase = "result"; this.dirty = true; this.keep();
  }
  done() { this.s.phase = "hub"; this.s.g = this.s.res = null; this.onDone?.(); }
  tick() {
    const s = this.s, now = Date.now(); if (s.phase === "intro" && now >= s.g.go) { s.phase = "game"; this.game.start(this, s.g, now); this.dirty = true; }
    if (s.phase === "game" && this.game.timed && !s.g.over && this.rush(s.g.end - now < RUSH)) this.dirty = true; if (s.phase === "game" && this.game.tick(this, s.g, now)) this.dirty = true; if (s.phase === "game" && s.g.over) this.finish();
    if (s.phase === "result" && now > s.res.back) return this.done(); if (this.dirty) this.push(); if (now - this.saved > 8000) this.keep();
  }
  keep() { this.saved = Date.now(); this.save?.(this); }
  msg(pid, m) { const s = this.s; if (s.phase !== "game" || !s.players[pid] || typeof m?.t !== "string") return; const P = s.g.p[pid]; if (!P) return; if (this.game.msg(this, s.g, pid, P, m, Date.now()) !== false) this.push(); }
  cmd(m) {
    const s = this.s; if (m.t === "stop") this.finish(); if (m.t === "hub" && s.phase === "result") this.done(); if (s.phase === "hub") return;
    if (m.t === "more" && s.phase === "game" && s.g.end && this.game.timed) s.g.end += 6e4; this.dirty = true; this.push();
  }

  // ---------- ส่งภาพรวมให้แต่ละจอ ส่งเฉพาะเมื่อเปลี่ยน ----------
  rank() { return this.list().map(([pid, p]) => ({ pid, p })).sort((a, b) => b.p.total - a.p.total); }
  teamTotals() { return Array.from({ length: this.s.teams }, (_, t) => { const L = this.list().filter(([, p]) => p.team === t && Object.keys(p.pts).length); return { t, n: this.list().filter(([, p]) => p.team === t).length, v: L.length ? Math.round(L.reduce((a, [, p]) => a + p.total, 0) / L.length) : 0 }; }); }
  viewFor(pid, rank) {
    const s = this.s, p = s.players[pid], me = { name: p.name, hero: p.hero, team: p.team, total: p.total, rank: rank.findIndex((x) => x.pid === pid) + 1, of: rank.length }, b = { phase: s.phase, me, games: s.log.length };
    if (s.phase === "intro") return { ...b, id: s.g.id, go: s.g.go }; if (s.phase === "game") { const P = s.g.p[pid]; return { ...b, id: s.g.id, fv: !!s.g.fv, cx: P ? { cb: P.cb || 0, x: P.x || 0, gain: P.gain || 0, pk: this.game.held?.(P) || 0, pn: P.pn || 0 } : null, v: P ? this.game.view(this, s.g, pid, P) : null }; }
    if (s.phase === "result") return { ...b, id: s.res.id, pts: s.res.pts[pid] ?? 0, place: s.res.top.findIndex((t) => t.name === p.name) + 1, teams: s.res.teams, back: s.res.back }; return b;
  }
  hostView(rank) {
    const s = this.s, b = { phase: s.phase, code: this.code, locked: s.locked, teams: s.teams, log: s.log, players: rank.map(({ p }) => ({ id: p.id, name: p.name, hero: p.hero, team: p.team, total: p.total, on: p.on })), tt: this.teamTotals() };
    if (s.phase === "intro") return { ...b, id: s.g.id, go: s.g.go }; if (s.phase === "game") return { ...b, id: s.g.id, ev: s.g.ev, fv: !!s.g.fv, timed: !!this.game.timed, v: this.game.host(this, s.g) }; if (s.phase === "result") return { ...b, res: { ...s.res, pts: undefined } }; return b;
  }
  push() {
    this.dirty = false; this.onRank?.(); const rank = this.rank(), now = Date.now();
    const send = (key, ws, v) => { if (ws.readyState !== 1) return; const k = v.v?.q?.img ?? v.v?.st?.img; if (k) { const got = this.imgs.get(key) ?? new Set(); if (!got.has(k)) { got.add(k); this.imgs.set(key, got); ws.send(JSON.stringify({ t: "img", k, src: this.raw(k).image })); } } const x = JSON.stringify(v); if (this.last.get(key) === x) return; this.last.set(key, x); ws.send(`{"t":"v","now":${now},"v":${x}}`); };
    for (const [pid, ws] of this.socks) if (this.s.players[pid]) send(pid, ws, this.viewFor(pid, rank)); if (this.hosts.size) { const v = this.hostView(rank); for (const h of this.hosts) send(h, h, v); }
  }
}
