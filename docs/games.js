// กติกา 8 เกม แต่ละเกมมี start / tick (คืน true เมื่อจอต้องเปลี่ยน) / msg / view (นักเรียน) / host (จอครู) / score
import { randomInt } from "./crypto.js?v=ef4a91e8ab";
import { shuffle, one, clamp } from "./day.js?v=ef4a91e8ab";
const pub = (r, pid) => { const p = r.s.players[pid]; return { id: p.id, name: p.name, hero: p.hero, team: p.team }; };
// ให้ทุกคนที่อยู่ในห้องมีข้อมูลในเกม รวมคนที่เข้ามาทีหลัง
const seat = (r, g, make) => { let n = 0; for (const [pid] of r.online()) if (!g.p[pid]) { g.p[pid] = make(pid); n++; } return n > 0; };
const here = (r, g) => Object.entries(g.p).filter(([pid]) => r.s.players[pid]);
const live = (r, g) => here(r, g).filter(([pid]) => r.s.players[pid].on);
const teamsOf = (r, val) => Array.from({ length: r.s.teams }, (_, t) => ({ t, v: Math.round(val(t)) })).filter((x) => r.list().some(([, p]) => p.team === x.t)).sort((a, b) => b.v - a.v);
const secs = (q, lo, hi) => clamp(q.time || 20, lo, hi) * 1000;

// ---------- เกมที่ตอบพร้อมกันทั้งห้อง ----------
const sync = ({ make, ask, settle, show = 6500, accept }) => ({
  start(r, g, now) { g.n = 0; g.total = g.len; seat(r, g, make); this.next(r, g, now); },
  next(r, g, now) { if (g.n >= g.total) { g.over = true; return; } g.n++; g.ans = {}; r.rush(g.total > 1 && g.n === g.total); g.step = "ask"; seat(r, g, make); const q = r.draw(live(r, g).map(([pid]) => pid)); g.end = now + ask(r, g, q); g.beg = now; },
  tick(r, g, now) {
    const add = seat(r, g, make); if (g.step === "ask") { const L = live(r, g), all = L.length && L.every(([pid]) => g.ans[pid]); if (all && !g.hurry) g.hurry = now + 700; if (now > g.end + 400 || (g.hurry && now > g.hurry)) { g.hurry = 0; g.step = "show"; g.showEnd = now + show; settle(r, g, now); for (const [pid, P] of L) if (!g.ans[pid]) { P.cb = 0; P.gain = 0; } return true; } }
    else if (now > g.showEnd) { this.next(r, g, now); return true; } return add;
  },
  msg(r, g, pid, P, m, now) { if (m.t !== "a" || g.step !== "ask" || g.ans[pid] || now > g.end + 400) return false; const a = accept(r, g, pid, P, m); if (!a) return false; g.ans[pid] = { ...a, at: now }; },
});
const pickC = (g, m) => (Number.isInteger(m.c) && m.c >= 0 && m.c < g.q.choices.length ? { c: m.c } : null);
const syncView = (r, g, pid) => { const a = g.ans[pid], sh = g.step === "show"; return { step: g.step, n: g.n, total: g.total, beg: g.beg, end: g.end, q: r.qv(g.q), mine: a?.c ?? null, fb: sh ? r.fb(g.q, a?.c ?? null, !!a && g.q.c.includes(a.c)) : null }; };
const syncHost = (r, g) => ({ step: g.step, n: g.n, total: g.total, beg: g.beg, end: g.end, q: r.qv(g.q), done: live(r, g).filter(([pid]) => g.ans[pid]).length, on: live(r, g).length, fb: g.step === "show" ? { ...r.fb(g.q, null, false), count: g.q.choices.map((_, i) => Object.values(g.ans).filter((a) => a.c === i).length) } : null });

// 1) สะพานกระจก: เลือกแผ่นซ้ายหรือขวา ผิดแล้วตก ตอบถูกในข้อถัดไปปีนกลับขึ้นมาได้
const bridge = { ...sync({ make: () => ({ up: true, pt: 0, fell: 0 }), accept: (r, g, pid, P, m) => pickC(g, m), show: 6500,
  ask(r, g, q) { g.q = r.deal(q, true); return secs(q, 10, 25); },
  settle(r, g) { for (const [pid, P] of live(r, g)) { const a = g.ans[pid], ok = !!a && g.q.c.includes(a.c); if (a) r.mark(pid, g.q.k, ok); P.was = P.up; P.sv = false; if (ok) { P.pt += P.up ? 15 : 8; P.up = true; } else if (P.up && P.um) { P.um = 0; P.sv = true; r.event({ t: "umb", id: r.s.players[pid].id }); } else { if (P.up) P.fell++; P.up = false; } } } }),
  per: 15, perk: (r, g, pid, P) => !P.um && (P.um = 1), held: (P) => P.um || 0,
  view: (r, g, pid, P) => ({ ...syncView(r, g, pid), up: P.up, was: P.was ?? true, sv: !!P.sv, pt: P.pt }),
  host: (r, g) => ({ ...syncHost(r, g), w: here(r, g).filter(([pid]) => r.s.players[pid].on).map(([pid, P]) => ({ ...pub(r, pid), up: P.up, was: P.was ?? true, um: P.um || 0, sv: !!P.sv, side: g.step === "show" ? g.ans[pid]?.c ?? -1 : g.ans[pid] ? -2 : -3 })) }),
  score: (r, g) => Object.fromEntries(here(r, g).map(([pid, P]) => [pid, P.pt + (P.up ? 20 : 0) + (P.fell ? 0 : 30)])), unit: "แต้มสะพาน" };

// 2) ระเบิดส่งต่อ: ถือระเบิดอยู่ต้องตอบถูกจึงส่งต่อได้
const KIND = ["", "", "gold", "", "twin", "gold"];
const bomb = {
  per: 10, perk: (r, g, pid, P) => !P.shd && P.hp > 0 && (P.sh = P.shd = 1), held: (P) => P.sh || (P.shd ? -1 : 0), // โล่ได้คนละอันต่อเกม ไม่งั้นระเบิดแทบไม่มีผล
  timed: true, unit: "แต้ม", start(r, g, now) { g.end = now + g.len * 6e4; g.b = []; seat(r, g, () => ({ hp: 3, back: 0, pass: 0 })); },
  tick(r, g, now) {
    let ch = seat(r, g, () => ({ hp: 3, back: 0, pass: 0 })); for (const [pid, P] of live(r, g)) ch = r.feedSelf(pid, P, now) || ch; const alive = live(r, g).filter(([, P]) => P.hp > 0).map(([pid]) => pid), want = Math.max(1, Math.ceil(alive.length / 6));
    const free = () => alive.filter((i) => !g.b.some((b) => b.pid === i)); g.b = g.b.filter((b) => { if (alive.includes(b.pid)) return true; ch = true; return false; });
    for (const b of [...g.b]) if (now > b.boom) { const P = g.p[b.pid]; if (P.sh) { P.sh = 0; r.event({ t: "guard", id: r.s.players[b.pid].id }); } else { P.hp--; P.hit = now; P.back = 0; r.event({ t: "boom", id: r.s.players[b.pid].id, hp: P.hp }); } g.b.splice(g.b.indexOf(b), 1); g.wait = now + 1600; ch = true; }
    while (g.b.length < want && now > (g.wait || 0) && free().length) { g.b.push({ pid: one(free()), boom: now + 13000 + randomInt(11000), n: (g.bn = (g.bn || 0) + 1), k: KIND[g.bn % KIND.length] }); ch = true; }
    if (now > g.end || (here(r, g).length > 1 && alive.length < 2)) g.over = true; return ch || g.over;
  },
  msg(r, g, pid, P, m, now) {
    if (m.t !== "a") return false; const ok = r.answerSelf(pid, P, m.c, now); if (ok === null) return false; if (!ok) return; if (P.hp <= 0) { if (++P.back >= 3) { P.hp = 1; P.back = 0; r.event({ t: "revive", id: r.s.players[pid].id }); } return; }
    const b = g.b.find((x) => x.pid === pid); if (!b) return; const to = live(r, g).filter(([i, Q]) => Q.hp > 0 && i !== pid && !g.b.some((x) => x.pid === i)).map(([i]) => i); if (!to.length) return; b.pid = one(to); b.boom = Math.max(b.boom, now + 4000); P.pass++; r.event({ t: "pass", k: b.k, from: r.s.players[pid].id, id: r.s.players[b.pid].id });
    if (b.k === "gold") P.x = (P.x || 0) + 25; // ระเบิดทอง: ส่งต่อได้รับโบนัส
    if (b.k === "twin" && to.length > 3) { b.k = ""; const two = one(to.filter((i) => i !== b.pid)); g.b.push({ pid: two, boom: now + 8000 + randomInt(6000), n: (g.bn = (g.bn || 0) + 1), k: "" }); r.event({ t: "twin", from: r.s.players[pid].id, id: r.s.players[two].id }); } // ระเบิดแฝด: แตกเป็นสองลูก
  },
  view: (r, g, pid, P) => ({ end: g.end, q: P.q && r.qv(P.q), fb: P.fb, hp: P.hp, back: P.back, pass: P.pass, hot: g.b.some((b) => b.pid === pid), kind: g.b.find((b) => b.pid === pid)?.k || "", ok: P.ok || 0 }),
  host: (r, g) => ({ end: g.end, w: live(r, g).map(([pid, P]) => ({ ...pub(r, pid), hp: P.hp, hot: g.b.find((b) => b.pid === pid)?.n || 0, kind: g.b.find((b) => b.pid === pid)?.k || "", sh: P.sh || 0, ok: P.ok || 0 })) }),
  score: (r, g) => Object.fromEntries(here(r, g).map(([pid, P]) => [pid, (P.ok || 0) * 10 + P.hp * 30 + P.pass * 5])),
};

// 3) ห้องลับ: ตอบถูกได้คำใบ้ภาษาอังกฤษคนละชิ้น ต้องคุยกันในทีมจึงจะได้รหัสครบ
const NUM = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"], ORD = ["first", "second", "third", "fourth"], DOORS = 5;
const hint = (i, v, d) => { const a = [`The ${ORD[i]} number is ${NUM[v]}.`]; if (d > 1) { if (v > 1) a.push(`The ${ORD[i]} number is one more than ${NUM[v - 1]}.`); if (v < 9) a.push(`The ${ORD[i]} number is one less than ${NUM[v + 1]}.`); a.shift(); } if (d > 3) { const x = randomInt(1, Math.max(2, v)); if (v > 1) a.push(`The ${ORD[i]} number is the sum of ${NUM[x]} and ${NUM[v - x]}.`); } return one(a); };
const door = (T) => { T.door = (T.door || 0) + 1; T.code = Array.from({ length: 4 }, () => randomInt(1, 10)); T.cl = shuffle([0, 1, 2, 3]).map((i) => ({ i, text: hint(i, T.code[i], T.door), pid: null })); T.lock = 0; T.key = 0; T.show = []; };
// คำตอบที่ถูกหลังได้คำใบ้แล้วไม่เสียเปล่า: สะสมเป็นกุญแจทอง เต็มแล้วเผยเลขหนึ่งหลัก (ประตูละไม่เกิน 2)
const need = (r, t) => clamp(mates(r, t).length, 2, 6) + 1;
const charge = (r, T, t, n = 1) => { if (T.door > DOORS || (T.show ??= []).length > 1) return; T.key = (T.key || 0) + n; if (T.key < need(r, t)) return; T.key = 0; const i = one([0, 1, 2, 3].filter((i) => !T.show.includes(i))); T.show.push(i); r.event({ t: "gkey", team: t }); };
const mates = (r, t) => r.online().filter(([, p]) => p.team === t).map(([pid]) => pid);
const escape = {
  per: 6, perk: (r, g, pid) => { const t = r.s.players[pid].team; if (!g.T[t]) return false; charge(r, g.T[t], t, 2); return true; },
  timed: true, unit: "แต้มทีม", start(r, g, now) { g.end = now + g.len * 6e4; g.T = Array.from({ length: r.s.teams }, () => { const T = { bad: 0, got: 0 }; door(T); return T; }); seat(r, g, () => ({})); },
  tick(r, g, now) {
    let ch = seat(r, g, () => ({})); for (const [pid, P] of live(r, g)) ch = r.feedSelf(pid, P, now) || ch;
    g.T.forEach((T, t) => { const on = mates(r, t); for (const c of T.cl) if (c.pid && !on.includes(c.pid) && on.length) { c.pid = null; ch = true; } if (T.lock && now > T.lock) { T.lock = 0; ch = true; } }); // เจ้าของคำใบ้หลุด ให้คนอื่นหาใหม่ได้
    if (now > g.end || g.T.every((T, t) => T.door > DOORS || !mates(r, t).length)) g.over = true; return ch || g.over;
  },
  msg(r, g, pid, P, m, now) {
    const t = r.s.players[pid].team, T = g.T[t]; if (!T || T.door > DOORS) return false;
    if (m.t === "code") { if (T.lock > now || typeof m.v !== "string" || !/^\d{4}$/.test(m.v)) return false; if (m.v === T.code.join("")) { r.event({ t: "door", team: t, n: T.door }); if (T.door === DOORS) { T.door++; T.out = now; T.bonus = Math.round((g.end - now) / 1000 / 3); } else door(T); } else { T.lock = now + 6000; T.bad++; r.event({ t: "wrong", team: t }); } return; }
    if (m.t !== "a") return false; const ok = r.answerSelf(pid, P, m.c, now); if (ok === null) return false; P.note = ""; if (!ok) return; const cap = Math.ceil(4 / Math.max(1, mates(r, t).length)), mine = T.cl.filter((c) => c.pid === pid).length, c = T.cl.find((c) => !c.pid);
    if (!c || mine >= cap) { charge(r, T, t); P.note = T.show?.length > 1 ? "คำใบ้ออกครบแล้ว ช่วยกันไขรหัส" : "เติมกุญแจทองให้ทีมแล้ว!"; } else { c.pid = pid; T.got++; P.note = "ได้คำใบ้ใหม่!"; r.event({ t: "clue", team: t }); }
  },
  view(r, g, pid, P) { const t = r.s.players[pid].team, T = g.T[t]; if (!T) return null; return { end: g.end, q: P.q && r.qv(P.q), fb: P.fb, note: P.fb ? P.note : "", door: T.door, doors: DOORS, out: T.door > DOORS, lock: T.lock, clues: T.cl.filter((c) => c.pid === pid).map((c) => c.text), have: T.cl.filter((c) => c.pid && c.pid !== pid).map((c) => r.s.players[c.pid]?.name), left: T.cl.filter((c) => !c.pid).length, mates: mates(r, t).length, key: T.key || 0, need: need(r, t), show: T.door > DOORS ? [] : (T.show ?? []).map((i) => [i, T.code[i]]) }; },
  host: (r, g) => ({ end: g.end, doors: DOORS, T: g.T.map((T, t) => ({ t, door: T.door, clue: T.cl.filter((c) => c.pid).length, lock: T.lock, key: T.key || 0, need: need(r, t), show: (T.show ?? []).length, w: live(r, g).filter(([pid]) => r.s.players[pid].team === t).map(([pid]) => pub(r, pid)) })).filter((T) => T.w.length) }),
  pts: (g, t) => { const T = g.T[t]; return T ? (T.door - 1) * 100 + T.cl.filter((c) => c.pid && T.door <= DOORS).length * 10 + (T.bonus || 0) : 0; },
  score(r, g) { return Object.fromEntries(here(r, g).map(([pid, P]) => [pid, this.pts(g, r.s.players[pid].team) + (P.ok || 0) * 6])); }, team(r, g) { return teamsOf(r, (t) => this.pts(g, t)); },
};

// 4) นักสืบแพนด้า: ตอบถูกได้เบาะแสภาษาอังกฤษ ตัดผู้ต้องสงสัยทีละตัวแล้วชี้ตัวคนร้าย
const TRAIT = [
  { k: "hat", v: [["👑", "a crown"], ["🎩", "a top hat"], ["🧢", "a blue cap"]], yes: (x) => `The thief was wearing ${x}.`, no: (x) => `The thief was not wearing ${x}.` },
  { k: "food", v: [["🍕", "pizza"], ["🍜", "noodles"], ["🍦", "ice cream"]], yes: (x) => `The thief loves eating ${x}.`, no: (x) => `The thief never eats ${x}.` },
  { k: "pet", v: [["🐶", "a dog"], ["🐱", "a cat"], ["🐢", "a turtle"]], yes: (x) => `The thief has ${x} at home.`, no: (x) => `The thief does not have ${x}.` },
  { k: "go", v: [["🚲", "by bike"], ["🚌", "by bus"], ["⛵", "by boat"]], yes: (x) => `The thief escaped ${x}.`, no: (x) => `The thief did not escape ${x}.` },
];
const FACES = ["knight", "mage", "archer", "healer", "hunter", "alchemist", "tamer", "bard", "ninja", "pirate", "inventor", "fairy", "samurai", "chrono", "chef", "frost"];
export function mystery() {
  const all = []; for (let i = 0; i < 81; i++) all.push([i % 3, ((i / 3) | 0) % 3, ((i / 9) | 0) % 3, (i / 27) | 0]); const who = shuffle(all).slice(0, 9), face = shuffle([...FACES]), bad = randomInt(9), B = who[bad], cl = []; let left = who.map((_, i) => i); const pool = shuffle(TRAIT.flatMap((T, a) => T.v.map((_, v) => ({ a, v, yes: B[a] === v }))));
  while (left.length > 1) { const cut = (c) => left.filter((i) => (who[i][c.a] === c.v) === c.yes), good = pool.filter((c) => !cl.includes(c) && cut(c).length < left.length), soft = good.filter((c) => cut(c).length > 1), c = (cl.length < 3 && soft.length ? soft.sort((x, y) => cut(y).length - cut(x).length) : good)[0]; cl.push(c); left = cut(c); }
  return { who: who.map((w, i) => ({ hero: face[i], tr: w.map((v, a) => TRAIT[a].v[v][0]) })), bad, cl: cl.map((c) => TRAIT[c.a][c.yes ? "yes" : "no"](TRAIT[c.a].v[c.v][1])), open: 1 };
}
const detect = {
  per: 6, perk: (r, g, pid, P) => (P.lens || 0) < 2 && (P.lens = (P.lens || 0) + 1), held: (P) => P.lens || 0,
  timed: true, unit: "แต้มนักสืบ", start(r, g, now) { g.end = now + g.len * 6e4; seat(r, g, () => ({ pt: 0, won: 0, m: mystery() })); },
  tick(r, g, now) { let ch = seat(r, g, () => ({ pt: 0, won: 0, m: mystery() })); for (const [pid, P] of live(r, g)) { ch = r.feedSelf(pid, P, now) || ch; if (P.m.done && now > P.m.done) { P.m = mystery(); P.m.big = P.won % 3 === 2; ch = true; } if (P.jail && now > P.jail) { P.jail = 0; ch = true; } } if (now > g.end) g.over = true; return ch || g.over; },
  msg(r, g, pid, P, m, now) {
    if (m.t === "lens") { const free = P.m.who.map((w, i) => i).filter((i) => i !== P.m.bad && !P.m.who[i].no); if (!P.lens || P.m.done || free.length < 2) return false; P.lens--; for (const i of shuffle(free).slice(0, Math.min(2, free.length - 1))) P.m.who[i].no = true; return; }
    if (m.t === "who") { if (P.m.done || P.jail || !Number.isInteger(m.i) || !P.m.who[m.i]) return false; if (m.i === P.m.bad) { P.pt += (60 + Math.max(0, P.m.cl.length - P.m.open) * 12) * (P.m.big ? 2 : 1); P.won++; P.m.done = now + 2600; r.event({ t: "caught", big: !!P.m.big, id: r.s.players[pid].id, name: r.s.players[pid].name, hero: P.m.who[m.i].hero }); } else { P.jail = now + 7000; P.pt = Math.max(0, P.pt - 10); P.m.who[m.i].no = true; } return; }
    if (m.t !== "a") return false; const ok = r.answerSelf(pid, P, m.c, now); if (ok === null) return false; if (ok) { P.pt += 6; if (P.m.open < P.m.cl.length && !P.m.done) P.m.open++; }
  },
  view: (r, g, pid, P) => ({ end: g.end, q: P.q && r.qv(P.q), fb: P.fb, who: P.m.who, clues: P.m.cl.slice(0, P.m.open), more: P.m.cl.length - P.m.open, won: P.won, pt: P.pt, jail: P.jail || 0, big: !!P.m.big, lens: P.lens || 0, bad: P.m.done ? P.m.bad : null }),
  host: (r, g) => ({ end: g.end, total: here(r, g).reduce((a, [, P]) => a + P.won, 0), w: live(r, g).map(([pid, P]) => ({ ...pub(r, pid), won: P.won, pt: P.pt, open: P.m.open, need: P.m.cl.length, big: !!P.m.big })).sort((a, b) => b.pt - a.pt) }),
  score: (r, g) => Object.fromEntries(here(r, g).map(([pid, P]) => [pid, P.pt])),
};

// 5) ยึดเกาะ: ตอบถูกได้เลือกช่องหกเหลี่ยม ขยาย เสริมกำลัง หรือบุก
export const COLS = 8, ROWS = 7;
export const around = (i) => { const x = i % COLS, y = (i / COLS) | 0, o = y % 2 ? 1 : 0; return [[x - 1, y], [x + 1, y], [x - 1 + o, y - 1], [x + o, y - 1], [x - 1 + o, y + 1], [x + o, y + 1]].filter(([a, b]) => a >= 0 && a < COLS && b >= 0 && b < ROWS).map(([a, b]) => b * COLS + a); };
const START = [0, 55, 7, 48, 27, 31];
export const canTake = (b, t, i) => { if (!b[i]) return false; const own = b.some((c) => c[0] === t); if (b[i][0] === t) return b[i][1] < 3; if (!own) return b[i][0] < 0 || b[i][1] === 1; return around(i).some((j) => b[j][0] === t); };
const spread = (g, t, i, n) => { const got = shuffle(around(i).filter((j) => g.b[j][0] < 0)).slice(0, n); for (const j of got) g.b[j] = [t, 1]; g.tr = (g.tr ?? []).filter((j) => !got.includes(j)); return got; };
const land = {
  per: 6, perk: (r, g, pid, P) => !P.sup && (P.sup = 1), held: (P) => P.sup || 0,
  timed: true, unit: "แต้มทีม", start(r, g, now) { g.end = now + g.len * 6e4; g.b = Array.from({ length: COLS * ROWS }, () => [-1, 0]); for (const { t } of teamsOf(r, () => 0)) g.b[START[t]] = [t, 2]; g.tr = shuffle(g.b.map((_, i) => i).filter((i) => !START.includes(i))).slice(0, 6); seat(r, g, () => ({ mv: 0 })); },
  tick(r, g, now) { let ch = seat(r, g, () => ({ mv: 0 })); for (const [pid, P] of live(r, g)) if (!P.mv) ch = r.feedSelf(pid, P, now) || ch; if (now > g.end) g.over = true; return ch || g.over; },
  msg(r, g, pid, P, m, now) {
    const t = r.s.players[pid].team; if (m.t === "tile") { if (!P.mv || !Number.isInteger(m.i) || !canTake(g.b, t, m.i)) return false; const c = g.b[m.i]; let k = "take", more = []; const sup = P.sup && c[0] !== t; if (sup) { P.sup = 0; k = "super"; g.b[m.i] = [t, 2]; more = spread(g, t, m.i, 2); } else if (c[0] === t) { c[1]++; k = "wall"; } else if (c[0] < 0) g.b[m.i] = [t, 1]; else if (--c[1] <= 0) { g.b[m.i] = [t, 1]; k = "win"; } else k = "hit"; if (g.b[m.i][0] === t && g.tr?.includes(m.i)) { g.tr = g.tr.filter((i) => i !== m.i); more = [...more, ...spread(g, t, m.i, 6)]; P.x = (P.x || 0) + 20; k = "chest"; } P.mv = 0; P.put = (P.put || 0) + 1; r.event({ t: k, team: t, i: m.i, more }); r.feedSelf(pid, P, now + 1e6); return; }
    if (m.t !== "a" || P.mv) return false; const ok = r.answerSelf(pid, P, m.c, now); if (ok === null) return false; if (ok) P.mv = 1;
  },
  cnt: (g, t) => g.b.reduce((a, c) => a + (c[0] === t ? 1 : 0), 0),
  view: (r, g, pid, P) => ({ end: g.end, q: P.q && r.qv(P.q), fb: P.fb, mv: P.mv, team: r.s.players[pid].team, sup: P.sup || 0, tr: P.mv ? g.tr ?? [] : null, b: P.mv ? g.b : null }),
  host(r, g) { return { end: g.end, b: g.b, tr: g.tr ?? [], T: teamsOf(r, (t) => this.cnt(g, t)), n: live(r, g).length }; },
  score(r, g) { return Object.fromEntries(here(r, g).map(([pid, P]) => [pid, this.cnt(g, r.s.players[pid].team) * 10 + (P.ok || 0) * 6])); }, team(r, g) { return teamsOf(r, (t) => this.cnt(g, t) * 10); },
};

// 6) แข่งเรือมังกร: ทั้งทีมตอบพร้อมกัน เลือกพายปกติหรือทุ่มสุดตัว
const boat = { ...sync({ make: () => ({}), show: 7000, accept: (r, g, pid, P, m) => { const a = pickC(g, m); return a && { ...a, risk: m.risk === true }; },
  ask(r, g, q) { g.q = r.deal(q); g.d ??= Array(r.s.teams).fill(0); g.wv = g.n < 2 ? "" : one(["wind", "wave", "gold", "wind", "wave", "gold", ""].filter((k) => !k || k !== g.wv)); return secs(q, 12, 40); },
  settle(r, g) { const top = Math.max(...g.d), rate = g.d.map((_, t) => { const L = live(r, g).filter(([pid]) => r.s.players[pid].team === t); return L.length ? L.filter(([pid]) => g.ans[pid] && g.q.c.includes(g.ans[pid].c)).length / L.length : 0; }), best = Math.max(...rate); g.boost = rate.map((x) => x === 1); g.gain = g.d.map((d, t) => { const L = live(r, g).filter(([pid]) => r.s.players[pid].team === t); if (!L.length) return 0; const drum = Math.min(3, L.reduce((a, [, P]) => a + (P.drum || 0), 0)); for (const [, P] of L) P.drum = 0; const v = L.reduce((a, [pid]) => { const x = g.ans[pid], ok = !!x && g.q.c.includes(x.c); if (x) r.mark(pid, g.q.k, ok); return a + (ok ? (x.risk ? 2 : 1) : x?.risk ? -1 : 0); }, 0) / L.length; let m = v * 10 * (top - d > 15 ? 1.25 : 1); if (m > 0) m = (m + drum * 2) * (g.wv === "wind" ? 1.5 : 1); if (g.wv === "wave" && rate[t] < 0.5) m -= 5; if (g.wv === "gold" && best > 0 && rate[t] === best) m += 6; if (g.boost[t]) m += 3; if (g.fv && m > 0) m *= 2;
    return Math.round(clamp(m, -d, 60)); }); g.d = g.d.map((d, t) => d + g.gain[t]); } }),
  view: (r, g, pid) => { const t = r.s.players[pid].team; return { ...syncView(r, g, pid), wv: g.wv || "", boost: g.step === "show" && !!g.boost?.[t], risk: !!g.ans[pid]?.risk, team: t, d: g.d[t], gain: g.step === "show" ? g.gain[t] : 0, place: [...g.d].sort((a, b) => b - a).indexOf(g.d[t]) + 1 }; },
  host: (r, g) => ({ ...syncHost(r, g), wv: g.wv || "", goal: g.total * 17, T: teamsOf(r, () => 0).sort((a, b) => a.t - b.t).map(({ t }) => ({ t, d: g.d[t], gain: g.step === "show" ? g.gain[t] : 0, boost: g.step === "show" && !!g.boost?.[t], w: live(r, g).filter(([pid]) => r.s.players[pid].team === t).map(([pid]) => pub(r, pid)) })) }),
  score: (r, g) => Object.fromEntries(here(r, g).map(([pid, P]) => [pid, g.d[r.s.players[pid].team] * 3 + (P.ok || 0) * 10])), team: (r, g) => teamsOf(r, (t) => g.d[t]), unit: "แต้มเรือ",
  perk: (r, g, pid, P) => !P.drum && (P.drum = 1), held: (P) => P.drum || 0 };

// 7) รถไฟประโยค: เรียงคำให้เป็นประโยค ใช้ประโยคที่เติมช่องว่างแล้ว หรือตัวเลือกที่เป็นประโยคเต็ม
export function sentence(q) {
  const a = q.choices[q.correct[0]] ?? ""; let s = /_{2,}/.test(q.text) && q.text.match(/_{2,}/g).length === 1 ? q.text.replace(/_{2,}/, a) : a.split(/\s+/).length >= 4 ? a : ""; s = s.replace(/\s+/g, " ").trim(); if (!s || /[\u0e00-\u0e7f]/.test(s) || /\bA:|\bB:/.test(s)) return null; const w = s.split(" "); if (w.length < 4 || w.length > 22) return null;
  if (w.length <= 9) return w; const n = 8, out = []; for (let i = 0; i < n; i++) out.push(w.slice(Math.round((i * w.length) / n), Math.round(((i + 1) * w.length) / n)).join(" ")); return out;
}
const newTrain = (r, pid, P) => { const q = r.draw([pid]), w = sentence(q); let o = w.map((_, i) => i); do shuffle(o); while (o.length > 1 && o.every((v, i) => w[v] === w[i])); P.k = q.k; P.w = w; P.o = o; P.bad = 0; P.good = 0; P.h = 0; P.fb = null; P.lock = 0; };
const train = {
  per: 12, perk: (r, g, pid, P) => (P.tip || 0) < 2 && (P.tip = (P.tip || 0) + 1), held: (P) => P.tip || 0,
  timed: true, unit: "แต้มรถไฟ", min: 5, fit: (q) => !!sentence(q), start(r, g, now) { g.end = now + g.len * 6e4; seat(r, g, () => ({ pt: 0, car: 0 })); },
  tick(r, g, now) { let ch = seat(r, g, () => ({ pt: 0, car: 0 })); for (const [pid, P] of live(r, g)) if (!P.w || (P.fb && now > P.lock)) { newTrain(r, pid, P); ch = true; } if (now > g.end) g.over = true; return ch || g.over; },
  msg(r, g, pid, P, m, now) {
    if (!P.w || P.fb) return false; const full = P.w.join(" "), ex = r.raw(P.k).explain || ""; if (m.t === "skip") { r.mark(pid, P.k, false); P.fb = { ok: false, full, explain: ex }; P.lock = now + 5000; return; }
    if (m.t === "tip") { if ((P.h || 0) >= Math.min(3, P.w.length - 2)) return false; if (P.tip) P.tip--; else P.pt = Math.max(0, P.pt - 5); P.h = (P.h || 0) + 1; return; }
    if (m.t !== "order" || !Array.isArray(m.o) || m.o.length !== P.w.length || new Set(m.o).size !== m.o.length || !m.o.every((i) => Number.isInteger(i) && i >= 0 && i < P.w.length)) return false;
    const got = m.o.map((i) => P.w[P.o[i]]); if (got.join(" ") === full) { r.mark(pid, P.k, true); const gold = !P.bad && !P.h, v = 12 + P.w.length * 2 - P.bad * 3; P.pt += Math.round(v * (gold ? 1.5 : 1)); P.car++; P.cs = ((P.cs || "") + (gold ? "g" : "n")).slice(-12); P.fb = { ok: true, gold, full, explain: ex }; P.lock = now + 2200; r.event({ t: "car", gold, id: r.s.players[pid].id }); return; }
    P.bad++; let n = 0; while (got[n] === P.w[n]) n++; P.good = n; if (P.bad >= 4) { r.mark(pid, P.k, false); P.fb = { ok: false, full, explain: ex }; P.lock = now + 5500; }
  },
  view: (r, g, pid, P) => ({ end: g.end, k: P.k + ":" + (P.n || 0), tiles: P.w ? P.o.map((i) => P.w[i]) : [], bad: P.bad, good: P.good, tip: P.tip || 0, more: P.w ? (P.h || 0) < Math.min(3, P.w.length - 2) : false, pre: P.w ? Array.from({ length: P.h || 0 }, (_, j) => P.o.indexOf(j)) : [], fb: P.fb, pt: P.pt, car: P.car }),
  host: (r, g) => ({ end: g.end, w: live(r, g).map(([pid, P]) => ({ ...pub(r, pid), car: P.car, cs: P.cs || "", cb: P.cb || 0, pt: P.pt })).sort((a, b) => b.pt - a.pt), n: here(r, g).reduce((a, [, P]) => a + P.car, 0) }),
  score: (r, g) => Object.fromEntries(here(r, g).map(([pid, P]) => [pid, P.pt])),
};

// 8) ตลาดประมูลประโยค: ประโยคนี้ถูกหรือผิด วางเดิมพันเหรียญ
const BETS = [20, 50, 100];
const auction = { ...sync({ make: () => ({ gold: 200, ins: 1 }), show: 8000, accept: (r, g, pid, P, m) => (typeof m.v === "boolean" && [...BETS, 0].includes(m.bet) ? { c: m.v ? 1 : 0, ins: m.ins === true && P.ins > 0, bet: m.bet === 0 ? P.gold : Math.min(P.gold, m.bet) } : null),
  ask(r, g, q) { g.q = r.deal(q); const real = randomInt(2) === 1, bad = g.q.choices.map((_, i) => i).filter((i) => !g.q.c.includes(i)), i = real || !bad.length ? g.q.c[0] : one(bad); g.real = g.q.c.includes(i); g.say = g.q.choices[i]; g.lot = g.fv || (g.n > 1 && g.n % 3 === 0) ? "gold" : ""; return secs(q, 15, 40); },
  settle(r, g) { for (const [pid, P] of live(r, g)) { const a = g.ans[pid], ok = !!a && (a.c === 1) === g.real; if (a) r.mark(pid, g.q.k, ok); const safe = a?.ins && !ok; if (safe) P.ins--; P.safe = !!safe; P.d = a ? (ok ? a.bet * (g.lot ? 2 : 1) : safe ? 0 : -a.bet) : -10; P.gold = Math.max(20, P.gold + P.d); } } }),
  st(r, g) { const q = r.raw(g.q.k), blank = /_{2,}/.test(q.text); return { text: q.text, say: g.say, blank, img: q.image ? q.k : "" }; },
  view(r, g, pid, P) { const a = g.ans[pid], sh = g.step === "show"; return { step: g.step, n: g.n, total: g.total, beg: g.beg, end: g.end, st: this.st(r, g), lot: g.lot || "", ins: P.ins || 0, gold: P.gold, mine: a ? { v: a.c === 1, bet: a.bet, ins: !!a.ins } : null, res: sh ? { d: P.d ?? 0, safe: !!P.safe, real: g.real, ok: !!a && (a.c === 1) === g.real, right: g.q.c.map((i) => g.q.choices[i]).join(" / "), explain: r.raw(g.q.k).explain || "" } : null }; },
  host(r, g) { const L = live(r, g), sh = g.step === "show"; return { step: g.step, n: g.n, total: g.total, beg: g.beg, end: g.end, st: this.st(r, g), lot: g.lot || "", done: L.filter(([pid]) => g.ans[pid]).length, on: L.length, pot: Object.values(g.ans).reduce((a, x) => a + x.bet, 0), res: sh ? { real: g.real, right: g.q.c.map((i) => g.q.choices[i]).join(" / "), explain: r.raw(g.q.k).explain || "", yes: Object.values(g.ans).filter((a) => a.c === 1).length, no: Object.values(g.ans).filter((a) => a.c === 0).length } : null, w: L.map(([pid, P]) => ({ ...pub(r, pid), gold: P.gold, d: sh ? P.d : 0 })).sort((a, b) => b.gold - a.gold).slice(0, 8) }; },
  score: (r, g) => Object.fromEntries(here(r, g).map(([pid, P]) => [pid, P.gold])), unit: "เหรียญ", even: true,
  per: 10, perk: (r, g, pid, P) => (P.ins || 0) < 2 && (P.ins = (P.ins || 0) + 1), held: (P) => P.ins || 0 };

export const GAMES = { bridge, bomb, escape, detect, land, boat, train, auction };
