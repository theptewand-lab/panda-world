// พลังครู: หยุดเวลา บอสบุก ภารกิจพูด ร้านค้า ทุกแบบหยุดนาฬิกาโลกไว้ก่อน (ยกเว้นร้านค้า)
import { randomInt } from "./crypto.js?v=62adc2c15c";
import { GOODS, order, talk } from "./shop.js?v=62adc2c15c";
const ROUNDS = 5, WARN = 4500, SHOW = 6000, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const Powers = {
  // ---------- หยุดโลก ----------
  hold(k, extra = {}) {
    if (!this.playing || this.s.hold) return false; const now = Date.now();
    for (const q of new Set(this.quests.values())) { q.done = true; } this.quests.clear(); this.shops.clear();
    for (const [pid, c] of [...this.chests]) { if (!c.need) this.openChest(pid, randomInt(3), true); for (let i = 0; i < 3 && this.chests.has(pid); i++) { const d = this.chests.get(pid); d.need ? this.target(pid, null) : this.openChest(pid, randomInt(3), true); } }
    this.chests.clear(); this.castStop(); this.s.hold = { k, at: now, ...extra }; clearTimeout(this.timer); for (const e of this.ents.values()) this.rebase(e); this.flush(); return true;
  },
  resume() {
    const h = this.s.hold; if (!h) return; const now = Date.now(), dt = now - h.at, s = this.s; clearTimeout(this.raidT); const home = h.k === "run"; s.hold = null; if (home) this.runHome(); s.end += dt; s.nextEvent += dt; if (s.event) s.event.end += dt;
    for (const e of this.ents.values()) { e.t0 = now; for (const k of ["ice", "snail", "boots", "slip", "wand", "nap", "peace", "hide", "until", "think", "duelAt", "hexed", "robbed"]) if (e[k]) e[k] += dt; if (e.pid) e.calm = now + 3000; this.rebase(e); }
    this.arm(); this.all({ t: "resume", left: this.remain() }); for (const pid of this.socks.keys()) this.me(pid); this.ranking(); this.save?.(this);
  },
  remain() { return this.s.end - (this.s.hold?.at ?? Date.now()); },
  holdFor(pid) { // ข้อความสำหรับแต่ละคน pid = null คือจอครู
    const h = this.s.hold; if (!h) return null; const left = this.remain(); if (h.k === "run") return this.chaseFor(pid, left);
    if (h.k === "pause") return { t: "hold", k: "pause", left, ...(pid ? {} : { list: this.hard() }) };
    if (h.k === "speak") return { t: "hold", k: "speak", left, name: h.name, hero: h.hero, text: h.text, kind: h.kind, you: pid != null && this.s.players[pid]?.id === h.id, claps: h.claps, done: h.done ?? null };
    const x = this.s.qs[h.qi], a = pid && h.ans?.[pid], show = h.step === "show" || h.step === "end";
    return { t: "hold", k: "boss", left, step: h.step, hp: h.hp, max: h.max, round: h.round, rounds: ROUNDS, ms: Math.max(0, h.until - Date.now()), win: h.win, q: x && h.step !== "warn" && h.step !== "end" ? { text: x.text, choices: x.choices, image: x.image, time: x.time, ...(show ? { correct: x.correct, explain: x.explain } : {}) } : null, before: h.before, mine: a ? { c: a.c, ...(show ? { ok: a.ok, dmg: a.dmg } : {}) } : null, right: pid ? h.right?.[pid] || 0 : 0,
      ...(pid ? {} : { done: Object.keys(h.ans || {}).length, on: this.list().filter((p) => p.on).length, count: show && x ? x.choices.map((_, i) => Object.values(h.ans).filter((v) => v.c === i).length) : null, best: show ? Object.entries(h.ans || {}).filter(([, v]) => v.dmg).sort((p, q) => q[1].dmg - p[1].dmg).slice(0, 4).map(([i, v]) => ({ name: this.s.players[i]?.name, hero: this.s.players[i]?.hero, dmg: v.dmg })) : null }) };
  },
  castHold() { for (const pid of this.socks.keys()) this.tell(pid, this.holdFor(pid)); this.hostsSend(this.holdFor(null)); },
  hard() { return this.s.qs.map((q, i) => ({ q, i, n: this.s.miss?.[i]?.[0] || 0, bad: this.s.miss?.[i]?.[1] || 0 })).filter((x) => x.n && x.bad).sort((a, b) => b.bad / b.n - a.bad / a.n || b.bad - a.bad).slice(0, 5).map((x) => ({ text: x.q.text, choices: x.q.choices, correct: x.q.correct, explain: x.q.explain, image: x.q.image, n: x.n, bad: x.bad })); },

  // ---------- บอสบุกโลก ----------
  boss() {
    if (!this.hold("boss", { step: "warn", round: 0, right: {}, ans: {}, until: Date.now() + WARN })) return; const h = this.s.hold, n = Math.max(1, this.list().filter((p) => p.on).length); h.hp = h.max = n * 185; h.deck = this.s.qs.map((_, i) => i).sort((a, b) => ((this.s.miss?.[b]?.[1] || 0) - (this.s.miss?.[a]?.[1] || 0)) || randomInt(3) - 1); this.castHold(); this.raidT = setTimeout(() => this.bossAsk(), WARN);
  },
  bossAsk() { const h = this.s.hold; if (h?.k !== "boss") return; h.step = "ask"; h.qi = h.deck[h.round % h.deck.length]; h.round++; h.ans = {}; const ms = clamp(this.s.qs[h.qi].time, 10, 45) * 1000; h.began = Date.now(); h.until = h.began + ms; h.span = ms; this.castHold(); this.raidT = setTimeout(() => this.bossShow(), ms + 700); },
  bossAnswer(pid, c) {
    const h = this.s.hold, x = this.s.qs[h?.qi]; if (h?.k !== "boss" || h.step !== "ask" || h.ans[pid] || !Number.isInteger(c) || c < 0 || c >= x.choices.length) return; h.ans[pid] = { c, left: clamp((h.until - Date.now()) / h.span, 0, 1) }; this.tell(pid, this.holdFor(pid));
    const on = Object.entries(this.s.players).filter(([, p]) => p.on); this.bossT ??= setTimeout(() => { this.bossT = null; if (this.s.hold?.k === "boss" && this.s.hold.step === "ask") this.hostsSend({ t: "bossn", done: Object.keys(this.s.hold.ans).length, on: this.list().filter((p) => p.on).length }); }, 200); if (on.every(([i]) => h.ans[i])) { clearTimeout(this.raidT); this.raidT = setTimeout(() => this.bossShow(), 500); }
  },
  bossShow() {
    const h = this.s.hold; if (h?.k !== "boss" || h.step !== "ask") return; const x = this.s.qs[h.qi]; h.before = h.hp;
    for (const [pid, p] of Object.entries(this.s.players)) { const a = h.ans[pid]; if (!p.on && !a) continue; const ok = !!a && x.correct.includes(a.c); this.tally(p, h.qi, ok, !!a); if (!a) continue; a.ok = ok; a.dmg = 0; if (ok) { a.dmg = Math.round(60 + 60 * a.left); p.xp += Math.round(a.dmg / 2); p.gold += 10; h.right[pid] = (h.right[pid] || 0) + 1; h.hp = Math.max(0, h.hp - a.dmg); } }
    h.step = "show"; h.until = Date.now() + SHOW; this.castHold(); this.raidT = setTimeout(() => (h.hp <= 0 || h.round >= ROUNDS ? this.bossEnd() : this.bossAsk()), SHOW);
  },
  bossEnd() {
    const h = this.s.hold; if (h?.k !== "boss") return; h.win = h.hp <= 0; h.step = "end"; h.ans = {}; h.until = Date.now() + 6000; for (const [pid, p] of Object.entries(this.s.players)) { if (!p.on) continue; if (h.win) p.gold += 100; else if (!h.right[pid]) p.gold -= Math.min(30, Math.round(p.gold * 0.1)); }
    const win = h.win, fought = { ...h.right }; this.castHold(); this.raidT = setTimeout(() => { this.resume(); if (win) for (const pid of Object.keys(fought)) if (this.ent(pid) && !this.busy(pid)) { this.giveChest(pid, true, 1); this.tell(pid, { t: "chest", gold: true, boss: true }); this.rebase(this.ent(pid)); } }, 6000); this.feed(win ? "ทั้งห้องปราบบอสบุกโลกสำเร็จ" : "บอสหนีไปได้ คราวหน้าเอาใหม่", "sword");
  },
  tally(p, qi, ok, answered) { const s = this.s, x = s.qs[qi], m = ((s.miss ??= {})[qi] ??= [0, 0]); m[0]++; if (!ok) m[1]++; p.tries++; s.asked++; if (ok) { s.correct++; p.right++; p.streak++; this.gain(p); this.cure(p); p.best = Math.max(p.best, p.streak); } else p.streak = 0; if (!(x.n in p.log)) p.log[x.n] = ok ? 1 : answered ? 0 : -1; },

  // ---------- ภารกิจพูด ----------
  speak() { if (this.s.hold?.k !== "speak" && !this.hold("speak", { claps: 0 })) return; this.nextSpeaker(); },
  nextSpeaker(keep) { const h = this.s.hold; if (h?.k !== "speak") return; const on = Object.values(this.s.players).filter((p) => p.on); if (!on.length) return this.resume(); const min = Math.min(...on.map((p) => p.spoke || 0)), pool = on.filter((p) => (p.spoke || 0) === min && (on.length === 1 || p.id !== h.id)), from = pool.length ? pool : on.filter((p) => p.id !== h.id || on.length === 1), p = from[randomInt(from.length)]; Object.assign(h, { id: p.id, name: p.name, hero: p.hero, claps: 0, done: null }); if (!keep) return this.nextLine(); this.castHold(); },
  nextLine(text) { const h = this.s.hold; if (h?.k !== "speak" || h.done) return; if (text != null) { h.text = String(text).trim().slice(0, 200) || h.text; h.kind = "talk"; } else { const x = talk(this.s.qs, (this.s.said ??= [])); this.s.said.push(x.t); h.text = x.t; h.kind = x.k; } this.castHold(); },
  speakDone(lv) { const h = this.s.hold; if (h?.k !== "speak" || h.done) return; const p = this.list().find((x) => x.id === h.id); if (!p) return this.nextSpeaker(true); p.spoke = (p.spoke || 0) + 1; const v = lv === 2 ? 200 : 120; p.gold += v; p.xp += lv === 2 ? 100 : 60; for (const o of this.list()) if (o !== p && o.on) o.gold += 20; h.done = { v, lv }; this.castHold(); this.feed(`${p.name} ทำภารกิจพูดสำเร็จ`, "mic"); },
  clap() { const h = this.s.hold; if (h?.k !== "speak") return; h.claps++; this.clapT ??= setTimeout(() => { this.clapT = null; if (this.s.hold?.k === "speak") this.hostsSend({ t: "claps", n: this.s.hold.claps }); }, 250); },

  // ---------- ร้านค้า ----------
  shopOpen(pid) { const p = this.s.players[pid], now = Date.now(), e = this.ent(pid); if (!p || !e || this.busy(pid)) return; if (now < (p.shopAt || 0)) return this.tell(pid, { t: "say", k: "stall", text: `ร้านกำลังจัดของ อีก ${Math.ceil((p.shopAt - now) / 1000)} วินาทีค่อยมาใหม่` }); this.shops.set(pid, { until: now + 60e3 }); this.rebase(e); this.tell(pid, { t: "shop", gold: p.gold, full: p.bag.length >= 3, shield: p.shield, goods: Object.entries(GOODS).filter(([k]) => this.s.prank !== false || !["dark", "slide", "snow", "ink"].includes(k)).map(([k, v]) => ({ k, price: v[0], en: v[1] })) }); },
  shopPick(pid, k) { const p = this.s.players[pid], c = this.shops.get(pid); if (!c || c.k || !Object.hasOwn(GOODS, k)) return; if (p.gold < GOODS[k][0] || (k === "shield" ? p.shield >= 3 : p.bag.length >= 3)) return; const o = order(k, p.lastLine); p.lastLine = o.i; Object.assign(c, { k, ...o, until: Date.now() + 45e3 }); this.tell(pid, { t: "order", k, price: GOODS[k][0], en: GOODS[k][1], choices: o.choices }); },
  shopSay(pid, i) { const p = this.s.players[pid], c = this.shops.get(pid); if (!c?.k || ![0, 1, 2].includes(i)) return; const ok = i === c.ok, price = ok ? Math.round(GOODS[c.k][0] * 0.8) : 0; if (ok) { p.gold = Math.max(0, p.gold - price); p.xp += 20; if (c.k === "shield") p.shield++; else p.bag.push(c.k); } this.shopClose(pid, ok ? 12e3 : 20e3); this.me(pid); this.tell(pid, { t: "bought", ok, k: c.k, price, right: c.right, why: c.why }); },
  shopClose(pid, wait = 5000) { if (!this.shops.delete(pid)) return; const p = this.s.players[pid], e = this.ent(pid); if (p) p.shopAt = Date.now() + wait; if (e) { e.calm = Date.now() + 4000; e.t0 = Date.now(); e.sp = 0; this.rebase(e); } },

  // ---------- คำสั่งจากจอครู ----------
  power(m) {
    if (!this.playing) return; const s = this.s, h = s.hold, now = Date.now(); this.touched = now;
    if (m.k === "pause" && this.hold("pause")) this.castHold(); if (m.k === "resume" && h && !["boss", "run"].includes(h.k)) this.resume(); if (m.k === "runstop" && h?.k === "run") this.resume(); if (m.k === "run") this.chase(); if (m.k === "bossstop" && h?.k === "boss") this.resume();
    if (m.k === "boss") this.boss(); if (m.k === "speak") this.speak(); if (m.k === "who") this.nextSpeaker(true); if (m.k === "line") this.nextLine(typeof m.text === "string" ? m.text : null); if (m.k === "pass") this.speakDone(m.lv === 2 ? 2 : 1); if (m.k === "more") this.nextSpeaker();
    if (h) return; if ((m.k === "rain" || m.k === "drop") && !s.event) { if (m.k === "drop") this.dropChests(); s.event = { k: m.k, end: now + 25e3 }; s.lastEvent = m.k; s.nextEvent = Math.max(s.nextEvent, now + 80e3); this.all({ t: "event", k: m.k, left: 25e3 }); }
    if (m.k === "help") { const r = this.ranks().filter((p) => p.on), n = clamp(Math.ceil(r.length / 5), 1, 8); let k = 0; if (now < (this.helpAt || 0)) return this.hostsSend({ t: "feed", text: "เพิ่งส่งหีบไป รอ 30 วินาที", k: "chest" }); this.helpAt = now + 30e3; for (const p of r.slice(-n)) { const pid = this.pidOf(p); if (this.busy(pid)) { p.key = true; this.me(pid); this.tell(pid, { t: "say", k: "key", text: "ครูส่งกุญแจทองให้ หีบใบถัดไปเป็นหีบทอง" }); } else { this.giveChest(pid, true, 1); this.tell(pid, { t: "chest", gold: true, help: true }); this.rebase(this.ent(pid)); } k++; } this.feed(`ครูส่งหีบทองให้กำลังใจ ${k} คน`, "chest"); }
  },
};
