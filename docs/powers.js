// พลังครู: หยุดเวลา บอสบุก ภารกิจพูด ร้านค้า ทุกแบบหยุดนาฬิกาโลกไว้ก่อน (ยกเว้นร้านค้า)
import { randomInt } from "./crypto.js?v=8fc4655198";
import { GOODS, order } from "./shop.js?v=8fc4655198";
import { has } from "./npc.js?v=8fc4655198";
// บอสห้าข้อ: [สัดส่วนเวลา, ตัวคูณพลังโจมตี] ข้อหลังเวลาน้อยลงแต่ตีแรงขึ้น
const HARD = [[1, 1], [0.9, 1.15], [0.8, 1.3], [0.7, 1.45], [0.6, 1.6]];
// ลูกเล่นประจำข้อ: weak = จุดอ่อน คริติคอลได้หลายคน, guard = โล่ ตอบถูกครึ่งห้องโล่แตก, rage = ชาร์จท่าไม้ตาย ตอบถูกครึ่งห้องขัดจังหวะได้, last = ท่ารวมพลัง
const TRICK = ["", "weak", "guard", "rage", "last"];
const ROUNDS = 5, WARN = 4500, SHOW = 6000, TAPS = 30, HP = 290, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const Powers = {
  // ---------- หยุดโลก ----------
  hold(k, extra = {}) {
    if (!this.playing || this.s.hold) return false; const now = Date.now();
    for (const pid of [...this.kos.keys(), ...this.quests.keys()]) this.limitBack(pid); for (const q of new Set(this.quests.values())) { q.done = true; } this.quests.clear(); this.shops.clear(); for (const [pid, c] of this.talks) if (c.k === "tale" && this.s.players[pid]) { this.s.players[pid].due = c.id; this.s.players[pid].must = !!c.must; } this.talks.clear();
    for (const [pid, c] of [...this.chests]) { if (!c.need) this.openChest(pid, randomInt(3), true); for (let i = 0; i < 3 && this.chests.has(pid); i++) { const d = this.chests.get(pid); d.need ? this.target(pid, null) : this.openChest(pid, randomInt(3), true); } }
    this.chests.clear(); this.kos.clear(); this.castStop(); this.s.hold = { k, at: now, ...extra }; clearTimeout(this.timer); for (const e of this.ents.values()) this.rebase(e); this.flush(); return true;
  },
  resume() {
    const h = this.s.hold; if (!h) return; const now = Date.now(), dt = now - h.at, s = this.s; clearTimeout(this.raidT); const home = h.k === "run"; s.hold = null; if (home) this.runHome(); s.end += dt; s.nextEvent += dt; if (s.nextTale) s.nextTale += dt; if (s.event) s.event.end += dt; if (this.word) this.word.until += dt;
    for (const e of this.ents.values()) { e.t0 = now; for (const k of ["ice", "snail", "boots", "slip", "wand", "nap", "peace", "ward", "hide", "until", "land", "think", "duelAt", "hexed", "robbed"]) if (e[k]) e[k] += dt; if (e.pid) e.calm = now + 3000; this.rebase(e); }
    this.arm(); this.all({ t: "resume", left: this.remain() }); for (const pid of this.socks.keys()) this.me(pid); for (const [pid, T] of this.tales) { T.until += dt; this.taleCard(pid); } if (this.word) this.all(this.wordMsg("got")); this.ranking(); this.save?.(this);
  },
  remain() { return this.s.end - (this.s.hold?.at ?? Date.now()); },
  holdFor(pid) { // ข้อความสำหรับแต่ละคน pid = null คือจอครู
    const h = this.s.hold; if (!h) return null; const left = this.remain(); if (h.k === "run") return this.chaseFor(pid, left);
    if (h.k === "pause") return { t: "hold", k: "pause", left, ...(pid ? {} : { list: this.hard() }) };
    if (h.k === "speak") return this.speakFor(pid, left); if (h.k === "wheel") return this.wheelFor(pid, left); if (h.k === "camp") return { t: "hold", k: "camp", left };
    const x = h.x, a = pid && h.ans?.[pid], show = h.step === "show" || h.step === "end";
    return { t: "hold", k: "boss", left, step: h.step, hp: h.hp, max: h.max, round: h.round, rounds: ROUNDS, ms: Math.max(0, h.until - Date.now()), win: h.win, hue: !!h.hue, q: x && h.step !== "warn" && h.step !== "end" ? { text: x.text, choices: pid && h.hue && !show ? x.choices.map(() => "") : x.choices, image: x.image, time: h.span / 1000, ...(show ? { correct: x.correct, explain: x.explain } : {}) } : null, trick: h.trick, before: h.before, ...(h.step === "show" ? { fx: h.fx } : {}), ...(h.step === "end" ? { top: h.top } : {}), mine: a ? { c: a.c, ...(show ? { ok: a.ok, dmg: a.dmg, crit: a.crit, chain: a.chain, tap: a.tap || 0 } : {}) } : null, right: pid ? h.right?.[pid] || 0 : 0,
      ...(pid ? {} : { done: Object.keys(h.ans || {}).length, on: this.list().filter((p) => p.on).length, count: show && x ? x.choices.map((_, i) => Object.values(h.ans).filter((v) => v.c === i).length) : null, best: show ? Object.entries(h.ans || {}).filter(([, v]) => v.dmg).sort((p, q) => q[1].dmg - p[1].dmg).slice(0, 14).map(([i, v]) => ({ name: this.s.players[i]?.name, hero: this.s.players[i]?.hero, dmg: v.dmg, crit: v.crit })) : null }) };
  },
  castHold() { for (const pid of this.socks.keys()) this.tell(pid, this.holdFor(pid)); this.hostsSend(this.holdFor(null)); },
  hard() { return this.s.qs.map((q, i) => ({ q, i, n: this.s.miss?.[i]?.[0] || 0, bad: this.s.miss?.[i]?.[1] || 0 })).filter((x) => x.n && x.bad).sort((a, b) => b.bad / b.n - a.bad / a.n || b.bad - a.bad).slice(0, 5).map((x) => ({ text: x.q.text, choices: x.q.choices, correct: x.q.correct, explain: x.q.explain, image: x.q.image, n: x.n, bad: x.bad })); },

  // ---------- บอสบุกโลก ----------
  boss(hue) {
    if (!this.hold("boss", { hue: hue === true, step: "warn", round: 0, right: {}, sum: {}, chain: {}, ans: {}, until: Date.now() + WARN })) return; const h = this.s.hold, n = Math.max(1, this.list().filter((p) => p.on).length); h.hp = h.max = n * HP; h.deck = this.bossDeck(); this.castHold(); this.raidT = setTimeout(() => this.bossAsk(), WARN);
  },
  // ห้าข้อเรียงง่ายไปยาก: ดูจากสัดส่วนที่ห้องนี้ตอบผิด ถ้ายังไม่มีข้อมูลดูจากความยาวโจทย์และเวลาที่ครูตั้ง
  bossDeck() { const M = this.s.miss ?? {}, L = this.s.qs.map((q, i) => { const [n, bad] = M[i] ?? [0, 0]; return { i, v: (bad + 0.8) / (n + 2) + Math.min(0.12, (q.text.length + q.choices.join("").length) / 2500) + Math.min(60, q.time) / 1000 }; }).sort((a, b) => a.v - b.v), N = L.length, old = this.s.bossed ?? []; const deck = N < ROUNDS ? Array.from({ length: ROUNDS }, (_, k) => L[Math.min(N - 1, Math.floor((k * N) / ROUNDS))].i) : Array.from({ length: ROUNDS }, (_, k) => { const g = L.slice(Math.floor((k * N) / ROUNDS), Math.floor(((k + 1) * N) / ROUNDS)), f = g.filter((x) => !old.includes(x.i)), p = f.length ? f : g; return p[randomInt(p.length)].i; }); this.s.bossed = deck; return deck; },
  bossAsk() { const h = this.s.hold; if (h?.k !== "boss") return; h.step = "ask"; h.qi = h.deck[h.round % h.deck.length]; h.x = this.deal(h.qi); h.round++; h.trick = TRICK[h.round - 1]; h.ans = {}; const ms = clamp(Math.round(this.s.qs[h.qi].time * HARD[h.round - 1][0]), 10, 45) * 1000; h.began = Date.now(); h.until = h.began + ms; h.span = ms; this.castHold(); this.raidT = setTimeout(() => this.bossShow(), ms + 700); },
  bossAnswer(pid, c) {
    const h = this.s.hold, x = h?.x; if (h?.k !== "boss" || h.step !== "ask" || h.ans[pid] || !Number.isInteger(c) || c < 0 || c >= x.choices.length) return; h.ans[pid] = { c, left: clamp((h.until - Date.now()) / h.span, 0, 1), at: Date.now() }; this.tell(pid, this.holdFor(pid));
    const on = Object.entries(this.s.players).filter(([, p]) => p.on); this.bossCount(); if (on.every(([i]) => h.ans[i])) { clearTimeout(this.raidT); this.raidT = setTimeout(() => this.bossShow(), clamp(h.until - Date.now(), 500, 2500)); } // ตอบครบแล้วเหลือเวลาให้คนสุดท้ายได้แตะชาร์จ
  },
  bossCount() { this.bossT ??= setTimeout(() => { this.bossT = null; const h = this.s.hold; if (h?.k !== "boss" || h.step !== "ask") return; const on = this.list().filter((p) => p.on).length, A = Object.values(h.ans); this.hostsSend({ t: "bossn", done: A.length, on, tap: A.reduce((s, a) => s + (a.tap || 0), 0) / (TAPS * Math.max(1, on)) }); }, 200); },
  // แตะรัวหลังตอบ เครื่องนักเรียนส่งจำนวนสะสมมา เซิร์ฟเวอร์จำกัดไม่เกิน 12 ครั้งต่อวินาที
  bossTap(pid, n) { const h = this.s.hold, a = h?.ans?.[pid]; if (h?.k !== "boss" || h.step !== "ask" || !a || !Number.isInteger(n)) return; a.tap = clamp(n, a.tap || 0, Math.max(a.tap || 0, Math.min(TAPS, Math.ceil(((Date.now() - a.at) / 1000) * 12)))); this.bossCount(); },
  bossShow() {
    const h = this.s.hold; if (h?.k !== "boss" || h.step !== "ask") return; const x = h.x; h.before = h.hp; let sum = 0, n = 0;
    const on = Math.max(1, Object.entries(this.s.players).filter(([i, p]) => p.on || h.ans[i]).length), fast = Object.entries(h.ans).filter(([, a]) => x.correct.includes(a.c)).sort((a, b) => b[1].left - a[1].left), crit = new Set(fast.slice(0, Math.max(1, Math.ceil(on * (h.trick === "weak" ? 0.3 : 0.1)))).map(([i]) => i));
    for (const [pid, p] of Object.entries(this.s.players)) { const a = h.ans[pid]; if (!p.on && !a) continue; const ok = !!a && x.correct.includes(a.c); this.tally(p, h.qi, ok, !!a); if (!ok) h.chain[pid] = 0; if (!a) continue; a.ok = ok; a.dmg = 0; if (ok) { a.crit = crit.has(pid); a.chain = h.chain[pid] = (h.chain[pid] || 0) + 1; a.dmg = Math.round((60 + 60 * a.left) * HARD[h.round - 1][1] * (a.crit ? 1.5 : 1) * (1 + 0.05 * (a.chain - 1)) * (1 + (0.2 * (a.tap || 0)) / TAPS)); n++; sum += a.dmg; h.sum[pid] = (h.sum[pid] || 0) + a.dmg; p.xp += Math.round(a.dmg / 2); p.gold += 10; h.right[pid] = (h.right[pid] || 0) + 1; } }
    // ผลของทั้งห้อง: คะแนนส่วนตัวไม่เปลี่ยน เปลี่ยนเฉพาะพลังบอส
    const half = n * 2 >= on, ult = h.trick === "last" ? half : n / on >= 0.7, guard = h.trick === "guard" ? (half ? "broke" : "held") : null, rage = h.trick === "rage" ? (half ? "stun" : "storm") : null;
    const low = h.round < ROUNDS ? Math.ceil(h.max * 0.05 * (ROUNDS - h.round)) : 0, put = (v) => clamp(Math.round(v), low, h.max); // บอสล้มได้ข้อสุดท้ายเท่านั้น จะได้เล่นครบห้าข้อ
    if (guard === "held") sum = Math.round(sum / 2); const bonus = Math.round(sum * ((ult ? (h.trick === "last" ? 0.5 : 0.25) : 0) + (rage === "stun" ? 0.3 : 0))), heal = rage === "storm" ? Math.round(h.max * 0.05) : 0, mid = put(h.hp - sum); h.hp = put(h.hp - sum - bonus + heal);
    const scene = n ? 5400 : 3200; h.fx = { n, on, sum, bonus, heal, mid, ult, guard, rage, scene };
    h.step = "show"; h.until = Date.now() + scene + SHOW; this.castHold(); this.raidT = setTimeout(() => (h.round >= ROUNDS ? this.bossEnd() : this.bossAsk()), scene + SHOW);
  },
  bossEnd() {
    const h = this.s.hold; if (h?.k !== "boss") return; h.win = h.hp <= 0; h.step = "end"; h.ans = {}; h.until = Date.now() + 8000; h.top = Object.entries(h.sum).filter(([i]) => this.s.players[i]).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([i, dmg]) => ({ name: this.s.players[i].name, hero: this.s.players[i].hero, dmg })); for (const [pid, p] of Object.entries(this.s.players)) { if (!p.on) continue; if (h.win) p.gold += 100; else if (!h.right[pid]) p.gold -= Math.min(30, Math.round(p.gold * 0.1)); }
    const win = h.win, fought = { ...h.right }; this.castHold(); this.raidT = setTimeout(() => { this.resume(); if (win) for (const pid of Object.keys(fought)) if (this.ent(pid) && !this.busy(pid)) { this.giveChest(pid, true, 1); this.tell(pid, { t: "chest", gold: true, boss: true }); this.rebase(this.ent(pid)); } }, 8000); this.feed(win ? "ทั้งห้องปราบบอสบุกโลกสำเร็จ" : "บอสหนีไปได้ คราวหน้าเอาใหม่", "sword");
  },
  tally(p, qi, ok, answered) { const s = this.s, x = s.qs[qi], real = this.counts(p); if (real) { const m = ((s.miss ??= {})[qi] ??= [0, 0]); m[0]++; if (!ok) m[1]++; s.asked++; } p.tries++; this.mark(p, qi, ok); if (ok) { if (real) s.correct++; p.right++; p.streak++; this.gain(p); this.cure(p); p.best = Math.max(p.best, p.streak); } else p.streak = 0; if (!(x.n in p.log)) p.log[x.n] = ok ? 1 : answered ? 0 : -1; },

  // ---------- ร้านค้า ----------
  shopOpen(pid) { const p = this.s.players[pid], now = Date.now(), e = this.ent(pid); if (!p || !e || this.busy(pid)) return; if (now < (p.shopAt || 0)) return this.tell(pid, { t: "say", k: "stall", text: `ร้านกำลังจัดของ อีก ${Math.ceil((p.shopAt - now) / 1000)} วินาทีค่อยมาใหม่` }); this.shops.set(pid, { until: now + 60e3 }); this.rebase(e); this.tell(pid, { t: "shop", gold: p.gold, full: p.bag.length >= 3, shield: p.shield, goods: Object.entries(GOODS).filter(([k]) => this.s.prank !== false || !["dark", "slide", "blur", "flip", "snow", "ink"].includes(k)).map(([k, v]) => ({ k, price: v[0], en: v[1] })) }); },
  shopPick(pid, k) { const p = this.s.players[pid], c = this.shops.get(pid); if (!c || c.k || !Object.hasOwn(GOODS, k)) return; if (p.gold < GOODS[k][0] || (k === "shield" ? p.shield >= 3 : p.bag.length >= 3)) return; const o = order(k, p.lastLine); p.lastLine = o.i; Object.assign(c, { k, ...o, until: Date.now() + 45e3 }); this.tell(pid, { t: "order", k, price: GOODS[k][0], en: GOODS[k][1], choices: o.choices }); },
  shopSay(pid, i) { const p = this.s.players[pid], c = this.shops.get(pid); if (!c?.k || ![0, 1, 2].includes(i)) return; const ok = i === c.ok, price = ok ? Math.round(GOODS[c.k][0] * (has(p, "biscuit") ? 0.5 : 0.8)) : 0; if (ok) { this.job(pid, "buy"); p.gold = Math.max(0, p.gold - price); p.xp += 20; if (c.k === "shield") p.shield++; else p.bag.push(c.k); } this.shopClose(pid, ok ? 12e3 : 20e3); this.me(pid); this.tell(pid, { t: "bought", ok, k: c.k, price, right: c.right, why: c.why }); },
  shopClose(pid, wait = 5000) { if (!this.shops.delete(pid)) return; const p = this.s.players[pid], e = this.ent(pid); if (p) p.shopAt = Date.now() + wait; if (e) { e.calm = Date.now() + 4000; e.t0 = Date.now(); e.sp = 0; this.rebase(e); } },

  // ---------- คำสั่งจากจอครู ----------
  power(m) {
    if (!this.playing) return; const s = this.s, h = s.hold, now = Date.now(); this.touched = now;
    if (m.k === "pause" && this.hold("pause")) this.castHold(); if (m.k === "resume" && h && !["boss", "run", "camp"].includes(h.k)) this.resume(); if (m.k === "runstop" && h?.k === "run") this.resume(); if (m.k === "run") this.chase(); if (m.k === "bossstop" && h?.k === "boss") this.resume();
    if (m.k === "wheel") this.wheel(); if (m.k === "wheelok") this.wheelPay(); if (m.k === "word") this.wordStart();
    if (m.k === "taleinfo") this.taleInfo(); if (m.k === "tale") this.taleAll(m.id);
    if (m.k === "campinfo") this.campInfo(); if (m.k === "camp") this.campStart(m); if (m.k === "campcmd") this.campCmd(m.m); if (m.k === "boss") this.boss(m.hue); if (m.k === "speak") this.speak(); if (m.k === "who") this.speakWho(false); if (m.k === "all") this.speakWho(true); if (m.k === "line") this.nextLine(m.text); if (m.k === "pass" && typeof m.id === "string") this.speakPass(m.id);
    if (h || !["rain", "drop", "help"].includes(m.k) || now < (this.powAt || 0)) return; this.powAt = now + 600; let k = 0; // กันกดเบิ้ล
    // กดซ้ำได้เรื่อย ๆ: ต่อเวลาเหตุการณ์เดิม หีบชุดใหม่ตกเพิ่มแม้มีเหตุการณ์อื่นอยู่
    if (m.k === "drop") this.dropChests(); if (m.k === "rain" || (m.k === "drop" && (!s.event || s.event.k === "drop"))) { s.event = { k: m.k, end: now + 25e3 }; s.lastEvent = m.k; s.nextEvent = Math.max(s.nextEvent, now + 80e3); this.all({ t: "event", k: m.k, left: 25e3 }); }
    if (m.k === "help") { const r = this.ranks().filter((p) => p.on && this.counts(p)), n = clamp(Math.ceil(r.length / 5), 1, 8); for (const p of r.slice(-n)) { const pid = this.pidOf(p); this.fx(pid, "gift", 0); if (this.busy(pid)) { p.key = true; this.me(pid); this.tell(pid, { t: "say", k: "key", text: "ครูส่งกุญแจทองให้ หีบใบถัดไปเป็นหีบทอง" }); } else { this.giveChest(pid, true, 1); this.tell(pid, { t: "chest", gold: true, help: true }); this.rebase(this.ent(pid)); } k++; } this.feed(`ครูส่งหีบทองให้กำลังใจ ${k} คน`, "chest"); }
    this.all({ t: "pow", k: m.k, n: k });
  },
};
