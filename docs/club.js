// บ้านสี ล่าตัวอักษร วงล้อผู้โชคดี รางวัลพิเศษท้ายเกม และรายการข้อที่พลาด
import { place } from "./land.js?v=6b35ba3ba1";
import { randomInt } from "./crypto.js?v=6b35ba3ba1";
import { NPCS, has } from "./npc.js?v=6b35ba3ba1";
import { LIMIT, GOODIES } from "./limit.js?v=6b35ba3ba1";
// ลำดับต้องตรงกับ HOUSE ใน public/clubfx.js
const HOUSE = ["บ้านเพลิง", "บ้านคลื่น", "บ้านใบไผ่", "บ้านดารา"];
const MAPS = ["forest", "cave", "sea", "sky", "candy", "castle"];
export const HUNT = 100e3, SPIN = 6200, WHEEL = 24, GIFT_GOLD = [100, 100, 150, 150, 200, 300], GIFT_XP = 50, WORD_GOLD = 30, FIND_GOLD = 5;
const SPARE = [["friend", "เพื่อน"], ["school", "โรงเรียน"], ["brave", "กล้าหาญ"], ["dream", "ความฝัน"], ["planet", "ดาวเคราะห์"], ["bamboo", "ไผ่"], ["dragon", "มังกร"], ["garden", "สวน"], ["island", "เกาะ"], ["market", "ตลาด"], ["bridge", "สะพาน"], ["winter", "ฤดูหนาว"], ["castle", "ปราสาท"], ["reader", "นักอ่าน"], ["travel", "เดินทาง"], ["future", "อนาคต"]];
const ONE = /^[a-z]{4,9}$/i, cut = (t, n) => (t.length > n ? t.slice(0, n - 1) + "…" : t);
// คำจากชุดคำถาม: คำตอบเป็นคำอังกฤษคำเดียว (คำใบ้คือโจทย์) หรือโจทย์มีคำอังกฤษคำเดียว (คำใบ้คือคำตอบ)
export function wordsOf(qs) {
  const L = []; for (const q of qs) { const a = String(q.choices[q.correct[0]] ?? "").trim(), t = String(q.text).trim(), w = t.match(/[A-Za-z]+/g) ?? [];
    if (ONE.test(a) && !w.some((x) => x.toLowerCase() === a.toLowerCase())) L.push([a.toLowerCase(), cut(t, 110)]); else if (w.length === 1 && ONE.test(w[0]) && /[ก-๙]/.test(a)) L.push([w[0].toLowerCase(), cut(a, 110)]); }
  return L;
}
const least = (a) => a.reduce((b, v, i) => (v < a[b] ? i : b), 0);
// รางวัลพิเศษ: [คีย์, ค่าที่วัด, ต่ำสุดที่ให้] ชื่อและไอคอนอยู่ใน public/clubfx.js
const pct = (a) => Math.round(a.reduce((x, y) => x + y, 0) / a.length);
const AWARD = [["sharp", (p) => (p.tries >= 5 ? Math.round((p.right / p.tries) * 100) : 0), 60], ["back", (p) => p.back ?? 0, 2], ["busy", (p) => p.tries ?? 0, 5], ["combo", (p) => p.best ?? 0, 3], ["spell", (p) => p.lets ?? 0, 2], ["voice", (p) => (p.said && Object.keys(p.said).length ? pct(Object.values(p.said)) : 0), 60], ["fight", (p) => p.kn ?? 0, 3], ["duel", (p) => p.won ?? 0, 1]];

export const Club = {
  // ---------- บ้านสี ----------
  homeN() { const n = this.list().length; return n < 6 ? 2 : n < 9 ? 3 : 4; },
  homes() { const s = this.s, P = this.list(); s.homes ??= this.homeN(); const l = P.filter((p) => p.house == null); for (let i = l.length - 1; i > 0; i--) { const j = randomInt(i + 1); [l[i], l[j]] = [l[j], l[i]]; } for (const p of l) this.homeFor(p); },
  homeFor(p) { const s = this.s; if (p.house != null) return; s.homes = Math.max(s.homes ?? 0, this.homeN()); /* คนเข้ามาเพิ่มทีหลัง เปิดบ้านใหม่ให้ */ const n = Array(s.homes).fill(0); for (const o of this.list()) if (o.house != null && o.house < s.homes) n[o.house]++; p.house = least(n); },
  // แต้มบ้านเป็นค่าเฉลี่ยต่อคน บ้านคนน้อยไม่เสียเปรียบ คนที่ไม่ได้เล่นไม่ถ่วงบ้าน
  houses() { const s = this.s; if (!s.homes) return []; return Array.from({ length: s.homes }, (_, i) => { const m = this.list().filter((p) => p.house === i && this.counts(p) && (p.on || p.tries > 0)); return { i, n: m.length, pts: m.length ? Math.round(m.reduce((a, p) => a + p.right * 10 + (p.lets ?? 0) * 5, 0) / m.length) : 0 }; }); },
  houseLead() { const h = this.houses().sort((a, b) => b.pts - a.pts); if (!h.length || !h[0].pts || h[0].pts === h[1]?.pts || h[0].i === this.lead) return; const old = this.lead; this.lead = h[0].i; if (old != null) this.feed(`${HOUSE[h[0].i]}ขึ้นนำแล้ว`, "crown"); },

  // จดผลทุกครั้งที่ตอบ ใช้ทำรายการแก้มือและรางวัลสู้ไม่ถอย
  mark(p, qi, ok) { p.bad ??= {}; if (ok) delete p.bad[qi]; else p.bad[qi] = 1; if (ok && p.lastOk === false) p.back = (p.back ?? 0) + 1; p.lastOk = ok; },
  redo(p) { return Object.keys(p.bad ?? {}).map((i) => this.s.qs[i]).filter((q) => q && !q.image).slice(0, 15).map((q) => ({ q: q.text, c: q.choices, a: q.correct, ...(q.explain ? { e: q.explain } : {}) })); },
  mine(p) { const f = this.s.phase === "final", a = f && this.s.awards?.find((x) => x.id === p.id); return { house: p.house ?? null, ...(f ? { redo: this.redo(p), award: a ? { k: a.k, v: a.v } : null } : {}) }; },

  // ---------- รางวัลพิเศษ ----------
  // คนละหนึ่งรางวัล ให้คนที่ไม่ติดสามอันดับแรกก่อน จะได้มีคนขึ้นจอมากขึ้น
  awardAll() {
    const top = new Set(this.ranks().slice(0, 3)), used = new Set(), out = []; for (const [k, f, min] of AWARD) { const l = this.list().map((p) => [p, f(p)]).filter(([p, v]) => v >= min && !used.has(p)).sort((a, b) => top.has(a[0]) - top.has(b[0]) || b[1] - a[1] || b[0].right - a[0].right); if (!l.length) continue; used.add(l[0][0]); out.push({ k, id: l[0][0].id, name: l[0][0].name, hero: l[0][0].hero, v: l[0][1] }); }
    return out;
  },

  // ---------- ล่าตัวอักษร ----------
  wordStart() {
    if (this.s.hold) return; if (this.word) return this.hostsSend({ t: "camperr", text: "กำลังล่าตัวอักษรอยู่ รอให้จบก่อน" }); const s = this.s, now = Date.now(), all = wordsOf(s.qs), old = (s.words ??= []), pool = all.length ? all : SPARE; let l = pool.filter((x) => !old.includes(x[0])); if (!l.length) { s.words = []; l = pool; }
    const [w, clue] = l[randomInt(l.length)]; s.words.push(w); const on = this.list().filter((p) => p.on).length, need = Math.min(5, Math.max(1, Math.ceil(on / w.length))), order = [...MAPS]; let at = randomInt(6);
    this.word = { w, clue, need, n: Array(w.length).fill(0), who: {}, until: now + HUNT };
    for (let k = 0; k < need; k++) for (let i = 0; i < w.length; i++) { const id = "w" + (this.letN = (this.letN || 0) + 1), e = { id, let: w[i].toUpperCase(), at: i, map: order[at++ % 6], ...(([x, y]) => ({ x, y }))(place(order[(at - 1) % 6], randomInt(3) === 0)), t0: now, sp: 0, until: now + HUNT + 2000 }; e.tx = e.x; e.ty = e.y; this.ents.set(id, e); (this.fresh ??= new Set()).add(e); this.dirty.add(e); }
    this.all(this.wordMsg("start")); this.feed("เริ่มล่าตัวอักษร ช่วยกันสะกดคำ", "star");
  },
  wordMsg(k) { const W = this.word; return { t: "word", k, got: W.n.map((n, i) => (n ? W.w[i].toUpperCase() : "")), fill: W.n.map((n) => n / W.need), clue: W.clue, left: Math.max(0, W.until - Date.now()) }; },
  wordTake(e, o) { const W = this.word, p = this.s.players[e.pid]; this.ents.delete(o.id); this.gone.push([o.id, o.map]); if (!W || !p) return; W.n[o.at]++; W.who[e.pid] = (W.who[e.pid] ?? 0) + 1; p.lets = (p.lets ?? 0) + 1; p.gold += FIND_GOLD; this.fx(e.pid, "win", FIND_GOLD); this.tell(e.pid, { t: "letter", c: o.let }); this.me(e.pid); if (W.n.every((n) => n >= W.need)) return this.wordEnd(true); this.all(this.wordMsg("got")); },
  wordTick(now) { if (this.word && now > this.word.until) this.wordEnd(false); },
  wordEnd(win) {
    const W = this.word; if (!W) return; this.word = null; for (const e of [...this.ents.values()]) if (e.let) { this.ents.delete(e.id); this.gone.push([e.id, e.map]); }
    if (win) for (const [pid, p] of Object.entries(this.s.players)) if (p.on) { p.gold += WORD_GOLD; this.me(pid); }
    const best = Object.entries(W.who).sort((a, b) => b[1] - a[1])[0], P = best && this.s.players[best[0]]; this.all({ t: "word", k: "end", win, word: W.w, clue: W.clue, gold: win ? WORD_GOLD : 0, top: P ? { name: P.name, hero: P.hero, n: best[1] } : null }); this.feed(win ? `ทั้งห้องสะกดคำว่า ${W.w} สำเร็จ` : `หมดเวลา คำนี้คือ ${W.w}`, "star");
  },

  // ---------- วงล้อผู้โชคดี ----------
  // วนครบทุกคนก่อนถึงซ้ำ
  wheel() {
    const h = this.s.hold; if (h && !(h.k === "wheel" && h.step !== "spin")) return; const on = Object.entries(this.s.players).filter(([, p]) => p.on && this.counts(p)); if (!on.length) return this.hostsSend({ t: "camperr", text: "ยังไม่มีนักเรียนในห้อง" }); if (!h && !this.hold("wheel")) return;
    const s = this.s, S = (s.spun ??= []); let l = on.filter(([, p]) => !S.includes(p.id)); if (!l.length) { s.spun = [s.spun.at(-1)]; l = on.length > 1 ? on.filter(([, p]) => !s.spun.includes(p.id)) : on; }
    const [pid, p] = l[randomInt(l.length)]; if (!s.spun.includes(p.id)) s.spun.push(p.id); const rest = on.filter(([i]) => i !== pid).map(([, o]) => o); for (let i = rest.length - 1; i > 0; i--) { const j = randomInt(i + 1); [rest[i], rest[j]] = [rest[j], rest[i]]; }
    const names = rest.slice(0, WHEEL - 1), win = randomInt(names.length + 1); names.splice(win, 0, p); Object.assign(s.hold, { step: "spin", pid, win, gift: null, names: names.map((o) => ({ name: o.name, hero: o.hero })), on: on.length, until: Date.now() + SPIN }); this.castHold(); clearTimeout(this.raidT); this.raidT = setTimeout(() => this.wheelStop(), SPIN);
  },
  wheelStop() { const h = this.s.hold, p = h?.k === "wheel" && h.step === "spin" && this.s.players[h.pid]; if (h?.k !== "wheel" || h.step !== "spin") return; h.step = "done"; if (p) { h.gift = this.wheelGift(p); this.me(h.pid); this.feed(`${p.name} โชคดี ได้${h.gift.say}`, "gift"); } this.castHold(); },
  // รางวัลเข้าตัวทันที: แต้ม สกิลที่ยังไม่มี หรือไอเทม ไม่ซ้ำแบบกับคนก่อนหน้า ถ้าแบบไหนให้ไม่ได้แล้ว (สกิลครบ กระเป๋าเต็ม) ไม่อยู่ในการสุ่ม
  wheelGift(p) {
    const s = this.s, bag = (p.bag ??= []), can = ["gold", "skill", ...(bag.length < 3 ? ["item"] : [])].filter((k) => k !== s.gifted), k = (s.gifted = can[randomInt(can.length)]);
    if (k === "gold") { const n = GIFT_GOLD[randomInt(GIFT_GOLD.length)]; p.gold += n; p.xp += GIFT_XP; return { k, n, xp: GIFT_XP, say: ` ${n} เหรียญ` }; }
    if (k === "item") { const items = []; while (items.length < 2 && bag.length < 3) { const l = GOODIES.filter((x) => !items.includes(x)), x = l[randomInt(l.length)]; items.push(x); bag.push(x); } return { k, items, say: `ไอเทม ${items.length} ชิ้น` }; }
    const l = Object.values(NPCS).filter((c) => !has(p, c.id) && p.job?.id !== c.id), c = l[randomInt(l.length + 1)]; if (c) { (p.perks ??= []).push(c.id); return { k, name: c.perk, text: c.gives, icon: c.icon, say: `สกิล ${c.perk}` }; }
    p.lb = LIMIT; p.mana = 3; return { k, name: "พลังเต็มเกจ", text: "ใช้ท่าไม้ตายและร่ายเวทได้ทันที", icon: "star", say: "พลังเต็มเกจ" };
  },
  wheelFor(pid, left) { const h = this.s.hold, p = this.s.players[h.pid], done = h.step === "done", b = { t: "hold", k: "wheel", left, step: h.step, ms: Math.max(0, h.until - Date.now()), gift: (done && h.gift) || null }; if (pid) return { ...b, you: done && pid === h.pid, ...(done && p ? { who: { name: p.name, hero: p.hero } } : {}) }; return { ...b, names: h.names, win: h.win, on: h.on }; },
};
