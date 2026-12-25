// โหมดหนีหุ่นยนต์: อ่านคำสั่งอังกฤษแล้ววิ่งเข้า safe zone ก่อนนับถึงศูนย์ ใครไม่ทันโดนช็อต และดูเพื่อนจนจบ ไม่มีคำถามในโหมดนี้
import { randomInt } from "./crypto.js?v=5f8d0c7666";
const ROUNDS = 5, READY = 3400, SHOCK = 4600, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), pick = (a) => a[randomInt(a.length)];
export const COLORS = ["blue", "red", "yellow", "purple", "green", "orange", "pink", "brown", "black", "white"];
// จำนวนวงทั้งหมดตามคนที่ยังรอด: คนน้อย 3 วง ห้อง 28 คนขึ้นไปครบ 10 วง
export const ringsFor = (n) => (n < 4 ? 3 : clamp(3 + Math.ceil(n / 4), 4, 10));
// สนามแนวตั้ง กว้าง 2200 ลึก 3000 (y น้อย = ไกล): เริ่มด้านล่าง วิ่งขึ้นไปหาวง แต่ละวงเว้นห่างกันอย่างน้อยราวหนึ่งวง
export const FX0 = 60, FX1 = 2140, FY0 = 60, FY1 = 2940;
const row = (y, ...xs) => xs.map((x) => [x, y]);
const SPOTS = { 2: [...row(500, 600), ...row(1200, 1600)], 3: [...row(420, 1100), ...row(1250, 450, 1750)], 4: [...row(420, 550, 1650), ...row(1350, 550, 1650)],
  5: [...row(420, 380, 1100, 1820), ...row(1350, 740, 1460)], 6: [...row(420, 380, 1100, 1820), ...row(1350, 380, 1100, 1820)], 7: [...row(270, 640, 1560), ...row(960, 330, 1100, 1870), ...row(1650, 640, 1560)],
  8: [...row(270, 330, 1100, 1870), ...row(960, 715, 1485), ...row(1650, 330, 1100, 1870)], 9: [...row(270, 300, 1000, 1700), ...row(960, 500, 1200, 1900), ...row(1650, 300, 1000, 1700)], 10: [...row(270, 550, 1100, 1650), ...row(960, 275, 825, 1375, 1925), ...row(1650, 550, 1100, 1650)] };
const SIZE = (k) => (k < 5 ? 200 : k < 7 ? 175 : 145); // วงเยอะ วงเล็กลง
// ห้ารอบ ยากขึ้นทุกรอบ: เวลาอ่าน เวลาวิ่ง สัดส่วนที่นั่ง และจำนวนวงอันตราย (รอบ 5 บอกเฉพาะวงที่ปลอดภัย)
// ที่รวมต้องไม่น้อยกว่าคนเสมอ เพราะวงที่คนเกินโดนช็อตทั้งวง ถ้าแบ่งกันดี ๆ ต้องรอดได้ทุกคน
// ช่องท้าย: เหลือกี่มิลลิวินาทีแล้วสลับจำนวนที่ในวง วงที่คนเกินต้องมีคนยอมย้าย (วงข้าง ๆ วิ่งถึงใน 2 วินาที)
const HARD = [[READY, 14000, 1.5, 0, [7000]], [READY, 13500, 1.35, 1, [7000]], [4000, 13000, 1.25, 1, [8500, 5000]], [4600, 12500, 1.15, 2, [8000, 4800]], [5200, 12000, 1.05, -1, [8000, 4800]]];
// แบ่งที่ไม่เท่ากันตั้งใจ: มีวงใหญ่ วงกลาง และวงจิ๋ว รวมแล้วเท่ากับ seats
export function split(seats, k) { const W = Array.from({ length: k }, (_, i) => (i + 1) ** 1.7), sum = W.reduce((a, b) => a + b, 0), rest = seats - k, caps = W.map((w) => 1 + Math.floor((rest * w) / sum)); for (let d = seats - caps.reduce((a, b) => a + b, 0), i = k - 1; d > 0; d--, i = i ? i - 1 : k - 1) caps[i]++; return shuffle(caps); }

const list = (a) => (a.length < 2 ? a[0] : a.slice(0, -1).join(", ") + " and " + a.at(-1)), Z = (a) => `the ${list(a)} zone${a.length > 1 ? "s" : ""}`;
const LINES = { 2: [([c]) => `Stay away from the ${c} zone!`, ([c]) => `Don't go into the ${c} zone!`, ([c]) => `The ${c} zone is dangerous. Run somewhere else!`],
  3: [([c]) => `If you go into the ${c} zone, you will get shocked!`, ([c]) => `You can go anywhere except the ${c} zone!`, ([c]) => `The ${c} zone has just been broken. Find another one!`],
  4: [([a, b]) => `Neither the ${a} zone nor the ${b} zone is safe!`, ([a, b]) => `Both the ${a} zone and the ${b} zone are dangerous!`, ([a, b]) => `Don't go into the ${a} zone or the ${b} zone!`],
  5: [(_, ok) => `Only ${Z(ok)} ${ok.length > 1 ? "are" : "is"} safe!`, (_, ok) => `Every zone is dangerous except ${Z(ok)}!`] };
const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = randomInt(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const Chase = {
  get chasing() { return this.s.hold?.k === "run" ? this.s.hold : null; },
  runners() { return [...this.ents.values()].filter((e) => e.pid); },
  chase() {
    if (!this.hold("run", { step: "ready", round: 0, out: {}, got: {}, until: Date.now() + READY })) return; const h = this.s.hold;
    this.runners().forEach((e, i) => this.toArena(e, i)); for (const e of this.runners()) this.world(this.socks.get(e.pid), "run", e.pid); this.runReady();
  },
  toArena(e, i = randomInt(24)) { e.back ??= [e.map, ...this.at(e)]; this.gone.push([e.id, e.map]); e.map = "run"; this.toLine(e, i); (this.fresh ??= new Set()).add(e); },
  toLine(e, i) { e.x = e.tx = 620 + (i % 13) * 104 + randomInt(30); e.y = e.ty = 2640 + (Math.floor(i / 13) % 4) * 76 + randomInt(20); e.t0 = Date.now(); e.sp = 0; this.dirty.add(e); },
  runHome() { for (const e of this.runners()) if (e.back) { this.gone.push([e.id, "run"]); [e.map, e.x, e.y] = e.back; e.tx = e.x; e.ty = e.y; e.t0 = Date.now(); e.back = null; (this.fresh ??= new Set()).add(e); this.dirty.add(e); } for (const e of this.runners()) this.world(this.socks.get(e.pid), e.map, e.pid); },
  chaseSpeed(e) { const h = this.chasing; return h?.step === "run" && e.pid && e.map === "run" && !h.out[e.pid] ? 430 : 0; },
  chaseFlags(e) { const h = this.chasing; return h.out[e.pid] ? 32768 : 0; },
  step(k, ms, next) { const h = this.chasing; if (!h) return; clearTimeout(this.raidT); h.step = k; h.until = Date.now() + ms; for (const e of this.runners()) this.rebase(e); this.flush(); this.castHold(); this.raidT = setTimeout(() => this.chasing === h && next(), ms); },
  alive() { const h = this.chasing; return this.runners().filter((e) => !h.out[e.pid]); },
  runReady() {
    const h = this.chasing; if (!h) return; const n = this.alive().length; if (!n) return this.runEnd(); h.round++; this.runners().forEach((e, i) => this.toLine(e, i)); const [ready, run, room, nb, swaps] = HARD[h.round - 1], total = ringsFor(n), use = nb < 0 ? clamp(Math.round(total * 0.4), 1, 4) : total - nb;
    const seats = Math.max(use, Math.ceil(n * room)), caps = split(seats, use);
    const all = caps.map((cap) => ({ cap })); while (all.length < total) all.push({ cap: pick(caps), bad: true }); shuffle(all); const cs = shuffle([...COLORS]), rx = SIZE(all.length), ry = rx; SPOTS[all.length].forEach(([x, y], i) => Object.assign(all[i], { x, y, rx, ry, c: cs[i] })); h.zones = all; h.swaps = [...swaps]; const by = (v) => all.filter((z) => !!z.bad === v).map((z) => z.c);
    h.say = h.round > 1 ? pick(LINES[h.round])(by(true), by(false)) : "Run to a safe zone!"; h.zn = ""; for (const e of this.runners()) e.in = null; this.step("ready", ready, () => this.step("run", run, () => this.runShock()));
  },
  // สลับจำนวนที่กลางทาง: วงใหญ่สุดกลายเป็นวงเล็ก วงเล็กสุดกลายเป็นวงใหญ่ ที่นั่งรวมเท่าเดิม วงหลอกเปลี่ยนด้วยจะได้ไม่เผยเฉลย
  runSwap() {
    const h = this.chasing, ok = h.zones.filter((z) => !z.bad).sort((a, b) => a.cap - b.cap), old = h.zones.map((z) => z.cap), C = ok.map((z) => z.cap), k = C.length; ok.forEach((z, i) => (z.cap = C[k - 1 - i])); if (k > 3) { const m = 1 + randomInt(k - 2); [ok[0].cap, ok[m].cap] = [ok[m].cap, ok[0].cap]; if (ok[0].cap === C[0]) [ok[0].cap, ok[m].cap] = [ok[m].cap, ok[0].cap]; }
    for (const z of h.zones) if (z.bad) { const p = [...new Set(C)].filter((c) => c !== z.cap); if (p.length) z.cap = pick(p); } const caps = h.zones.map((z) => z.cap); if (caps.some((c, i) => c !== old[i])) this.all({ t: "caps", caps, d: caps.map((c, i) => c - old[i]) });
  },
  // คนในวงเกินจำนวน = ไม่ปลอดภัยทั้งวง ไม่ว่าใครมาก่อน
  runTick(now) {
    const h = this.chasing; if (h?.step !== "run") return; const left = h.until - now; if (h.swaps?.length && left <= h.swaps[0]) { h.swaps.shift(); if (left > 2500) this.runSwap(); } const Z = h.zones.map(() => []);
    for (const e of this.alive()) { const [x, y] = this.at(e, now), i = h.zones.findIndex((z) => ((x - z.x) / z.rx) ** 2 + ((y - z.y) / z.ry) ** 2 <= 1); if (i < 0) e.in = null; else { if (e.in?.i !== i) e.in = { i }; Z[i].push(e); } }
    Z.forEach((l, i) => l.forEach((e) => (e.in.ok = l.length <= h.zones[i].cap))); const n = Z.map((l) => l.length), key = n.join();
    for (const e of this.alive()) { const v = !e.in ? 0 : e.in.ok ? 1 : 2; if (v !== e.zv) { e.zv = v; this.tell(e.pid, { t: "zn", n, me: v }); } } if (key !== h.zn) { h.zn = key; this.all({ t: "zn", n }); }
  },
  runShock() {
    const h = this.chasing; if (h?.step !== "run") return; const now = Date.now(); this.runTick(now); h.hit = []; const dead = [];
    for (const e of this.alive()) { const p = this.s.players[e.pid], z = e.in && h.zones[e.in.i]; if (z && e.in.ok && !z.bad) { p.gold += 25; p.xp += 20; h.got[e.pid] = (h.got[e.pid] || 0) + 1; e.saved = null; } else if (p.shield > 0) { p.shield--; e.saved = h.round; } else { dead.push(e.pid); h.hit.push(e.id); } e.zv = 0; }
    h.why = Object.fromEntries(dead.map((pid) => { const e = this.ent(pid), z = e.in && h.zones[e.in.i]; return [pid, z?.bad ? "bad" : e.in ? "full" : "late"]; }));
    this.step("shock", SHOCK, () => this.runNext()); setTimeout(() => { if (this.chasing !== h) return; for (const pid of dead) h.out[pid] = true; for (const e of this.runners()) this.rebase(e); this.flush(); }, 1300);
  },
  // เล่นให้ครบห้ารอบเสมอ ถ้าโดนช็อตหมดทั้งห้อง ทุกคนฟื้นมาวิ่งรอบต่อไป
  runNext() { const h = this.chasing; if (!h) return; if (h.round >= ROUNDS) return this.runEnd(); h.back = !this.alive().length; if (h.back) { h.out = {}; for (const e of this.runners()) this.rebase(e); } this.runReady(); },
  runEnd() {
    const h = this.chasing; if (!h) return; const win = this.alive().map((e) => e.pid); h.win = win; for (const { pid } of this.runners()) { this.s.players[pid].gold += win.includes(pid) ? 100 : 20; }
    this.feed(`รอดจากหุ่นยนต์ ${win.length} คน`, "star"); this.step("end", 5000, () => { this.resume(); for (const pid of win) if (this.ent(pid) && !this.busy(pid)) { this.giveChest(pid, true, 1); this.tell(pid, { t: "chest", gold: true, run: true }); this.rebase(this.ent(pid)); } });
  },
  chaseFor(pid, left) {
    const h = this.chasing, e = pid && this.ent(pid);
    return { t: "hold", k: "run", left, step: h.step, round: h.round, rounds: ROUNDS, ms: Math.max(0, h.until - Date.now()), alive: this.alive().length, on: this.runners().length, 
      zones: ["ready", "run", "shock"].includes(h.step) ? h.zones.map(({ x, y, rx, ry, c, cap, bad }) => ({ x, y, rx, ry, c, cap, ...(h.step === "shock" ? { bad: !!bad } : {}) })) : null, say: h.say, back: !!h.back && h.step === "ready", hit: h.step === "shock" ? h.hit : null,
      ...(pid ? { out: !!h.out[pid], why: h.step === "shock" ? h.why[pid] ?? null : null, saved: h.step === "shock" && e?.saved === h.round, win: h.step === "end" && h.win.includes(pid), got: h.got[pid] || 0 }
        : { win: h.step === "end" ? h.win.map((i) => ({ name: this.s.players[i].name, hero: this.s.players[i].hero })) : null }) };
  },
};
