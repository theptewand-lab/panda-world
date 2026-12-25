// เวทประจำตัวฮีโร่: ตอบถูก 3 ข้อมานาเต็ม แล้วร่ายได้หนึ่งครั้ง กติกาตัดสินที่นี่ ภาพอยู่ใน public/spell.js
import { level } from "./game.js?v=ba68f9d31f";
export const MANA = 3, CAST_MS = 1400, STEPS = [1, 3, 5, 7, 10];
// ขั้นของเวท 1-5 ดาว ตามเลเวล
// คำสาปลดเลเวล: เลเวลที่ใช้จริงต่ำลงชั่วคราว พลังสะสมและคะแนนไม่หาย
export const lvOf = (p) => Math.max(1, level(p?.xp || 0) - (p?.curse?.n || 0)), CURE = 3;
export const rankOf = (p) => STEPS.filter((n) => lvOf(p) >= n).length;
export const SPELLS = {"knight": "Holy Shield", "mage": "Meteor Storm", "archer": "Arrow Rain", "healer": "Healing Light", "hunter": "Treasure Call", "alchemist": "Magic Bubbles", "tamer": "Dragon Fire", "bard": "Sweet Lullaby", "ninja": "Shadow Twins", "pirate": "Ocean Cannon", "inventor": "Magic Portal", "fairy": "Golden Stardust", "samurai": "Thunder Slash", "chrono": "Time Rewind", "chef": "Sweet Feast", "frost": "Frozen Kingdom"};
const NEAR = 380, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const Magic = {
  gain(p) { p.mana = Math.min(MANA, (p.mana || 0) + 1); },
  // ลดเลเวล จนกว่าจะตอบถูกครบ 3 ข้อ คืน false ถ้าเลเวลต่ำสุดอยู่แล้ว
  drain(pid, n) { const p = this.s.players[pid], lv = level(p.xp), e = this.ent(pid); n = Math.min(n, lv - 1); if (n < 1) return 0; if (p.curse) n = Math.max(n, p.curse.n); p.curse = { n, left: CURE }; p.lvl = lvOf(p); this.fx(pid, "down", n); if (e) this.rebase(e); return n; },
  // Level Down: เวททุกตัวตั้งแต่ 3 ดาว ลดเลเวลเพื่อนที่เลเวลสูงสุดในแมพ (5 ดาวลด 2 ขั้น)
  prey(e, now) { const L = (o) => lvOf(this.s.players[o.pid]); return this.around(e, 9999, 60).filter((o) => L(o) > 1 && !this.s.players[o.pid].curse && !(o.hexed > now)).sort((a, b) => L(b) - L(a))[0] ?? null; },
  levelDown(pid, o, n, spell) {
    const p = this.s.players[pid], v = this.s.players[o.pid]; if (this.spared?.has(o.pid)) return ""; const g = this.guard(o.pid);
    if (g) { this.tell(o.pid, { t: "say", k: g, text: `${g === "mirror" ? "กระจก" : "โล่"}กัน Level Down ของ ${p.name} ไว้ได้` }); return ` ${v.name} กัน Level Down ไว้ได้`; }
    const d = this.drain(o.pid, n); if (!d) return ""; o.hexed = Date.now() + 15e3; this.me(o.pid); this.tell(o.pid, { t: "say", k: "drain", text: `${spell} ของ ${p.name} ลดเลเวลเรา ${d} ขั้น ตอบถูก ${CURE} ข้อเพื่อแก้` }); this.feed(`${p.name} ลดเลเวล ${v.name} ${d} ขั้น`, "drain"); return ` ลดเลเวล ${v.name} ${d} ขั้น`;
  },
  cure(p) { if (!p.curse || --p.curse.left > 0) return false; p.curse = null; return true; },
  // เลเวลขึ้น: ให้คนรอบตัวและจอครูเห็น
  levelCheck(pid, p) {
    const lv = lvOf(p), r = rankOf(p), old = p.lvl; p.lvl = lv; if (!old || lv <= old || this.s.hold) return; this.fx(pid, "lvl", lv); const up = r > STEPS.filter((n) => old >= n).length;
    if (up) { const n = SPELLS[p.hero]; this.feed(`${p.name} เลเวล ${lv} ${n} ขึ้นเป็น ${r} ดาว`, "star"); if (r === 5 && !p.maxed) p.maxed = this.shout(p, `${n} ถึงขั้นสูงสุด 5 ดาว!`, "star") ?? true; const e = this.ent(pid); if (e) this.rebase(e); }
  },
  cast(pid) {
    const p = this.s.players[pid], e = this.ent(pid); const now = Date.now(); if (!p || !e || this.casts.has(pid)) return;
    const why = this.busy(pid) ? "ตอนนี้ยังร่ายเวทไม่ได้ รอสักครู่" : e.ice > now ? "โดนแช่แข็งอยู่ ละลายแล้วค่อยร่ายเวท" : e.nap > now ? "หลับอยู่ ตื่นแล้วค่อยร่ายเวท" : e.slip > now ? "ลื่นล้มอยู่ ลุกแล้วค่อยร่ายเวท" : ""; if (why) return this.tell(pid, { t: "say", k: "star", text: why });
    if ((p.mana || 0) < MANA) return this.tell(pid, { t: "say", text: `ตอบถูกอีก ${MANA - (p.mana || 0)} ข้อ จะร่ายเวทได้` });
    p.mana = 0; this.rebase(e); this.casts.set(pid, { h: p.hero, at: Date.now() + CAST_MS }); this.rebase(e, e.x, e.y); this.me(pid); this.near2(e.map, { t: "cast", id: e.id, h: p.hero, r: rankOf(p), ms: CAST_MS });
  },
  // ครูหยุดเกมกลางคัน: คืนมานาให้
  castStop() { for (const pid of this.casts.keys()) { const p = this.s.players[pid]; if (p) p.mana = MANA; } this.casts.clear(); },
  castTick(now) { for (const [pid, c] of this.casts) if (now >= c.at) { this.casts.delete(pid); const e = this.ent(pid); if (e) { e.calm = now + 1800; this.spell(pid, this.s.players[pid], e, now); this.rebase(e); this.me(pid); } } },
  around(e, r = NEAR, max = 12) { const [x, y] = this.at(e); return [...this.ents.values()].filter((o) => o.pid && o !== e && o.map === e.map).map((o) => { const [a, b] = this.at(o); return [Math.hypot(a - x, (b - y) * 1.3), o]; }).filter((q) => q[0] < r).sort((a, b) => a[0] - b[0]).slice(0, max).map((q) => q[1]); },
  // ดูดเหรียญด้วยเวท เคารพโล่ กระจก และช่วงพักหลังโดนขโมย
  zap(pid, o, pct, max, spell) {
    const p = this.s.players[pid], v = this.s.players[o.pid], g = this.guard(o.pid); o.robbed = Date.now() + 20e3; if (g) (this.spared ??= new Set()).add(o.pid);
    if (g === "mirror") return -this.bounce(pid, o.pid); if (g) { this.tell(o.pid, { t: "say", k: "shield", text: `โล่กัน ${spell} ของ ${p.name} ไว้ได้` }); return 0; }
    const n = Math.min(v.gold, clamp(Math.round(v.gold * pct), 5, max)); v.gold -= n; p.gold += n; this.s.stolen += n; this.fx(o.pid, "ouch", -n); this.me(o.pid); this.tell(o.pid, { t: "say", k: "thief", text: `โดน ${spell} ของ ${p.name} เสีย ${n} เหรียญ` }); return n;
  },
  spell(pid, p, e, now) {
    const xy = (o) => this.at(o).map(Math.round), pay = (v) => { v = Math.round(v * this.hot); p.gold += v; this.fx(pid, "coin", v); return v; }, rich = (l) => l.filter((o) => this.s.players[o.pid].gold >= 20 && !(o.robbed > now)); const R = rankOf(p), far = NEAR + 40 * (R - 1), lv = lvOf(p); let hit = [], text, chest = false; this.spared = null; const foe = R >= 3 && p.hero !== "mage" ? this.prey(e, now) : null, foeAt = foe && xy(foe), pals = (r, n) => this.around(e, r, n).filter((o) => o !== foe);
    const extra = Math.min(75, 5 * (lv - 1)); p.gold += extra; // โบนัสที่โตทุกเลเวล
    const say = (text) => this.tell(pid, { t: "say", k: "star", text: text + (extra ? ` (โบนัสเลเวล ${lv} อีก ${extra} เหรียญ)` : "") });
    switch (p.hero) {
      case "knight": { hit = pals(far); const own = R >= 3 ? 2 : 1; p.shield = Math.min(3, p.shield + own); if (R >= 5) p.mirror = true; if (R >= 2) pay(20 * (R - 1)); let n = 0; for (const o of hit) { const v = this.s.players[o.pid]; if (v.shield < 1) { v.shield = 1; n++; this.me(o.pid); this.tell(o.pid, { t: "say", k: "shield", text: `${p.name} ร่าย Holy Shield มอบโล่ให้เรา` }); } this.dirty.add(o); } text = `ได้โล่ ${own} อัน${R >= 5 ? " กับกระจกสะท้อน" : ""}${n ? ` และมอบโล่ให้เพื่อน ${n} คน` : ""}`; if (!n) text += ` กับ ${pay(40)} เหรียญ`; break; }
      case "mage": { const l = this.s.steal ? rich(this.around(e, 700)).slice(0, 3 + (R >= 3) + (R >= 5)) : []; hit = l; const n = l.reduce((a, o) => a + this.zap(pid, o, 0.14 + R * 0.01, 38 + R * 7, "Meteor Storm"), 0); let low = 0; const cut = R >= 5 ? 2 : 1; if (R >= 3) for (const o of l) if (!this.spared?.has(o.pid) && this.drain(o.pid, cut)) { low++; this.me(o.pid); this.tell(o.pid, { t: "say", k: "drain", text: `Meteor Storm ลดเลเวลเรา ${cut} ขั้น ตอบถูก ${CURE} ข้อเพื่อแก้` }); } text = l.length ? `ดาวตกใส่เพื่อน ${l.length} คน ${n >= 0 ? `ได้ ${n}` : `โดนสะท้อน เสีย ${-n}`} เหรียญ${low ? ` ลดเลเวล ${low} คน` : ""}` : `ดาวตกเป็นเหรียญ ได้ ${pay(70)} เหรียญ`; break; }
      case "archer": { const n = 1 + Math.floor(R / 2); p.lens = true; p.luck += n; if (R >= 4) p.edge = true; text = `ข้อถัดไปตัดตัวเลือกผิด เหรียญสองเท่า ${n} ข้อ${R >= 4 ? " และได้ดาบวิเศษ" : ""}`; break; }
      case "healer": { hit = pals(9999, 40); this.s.players[pid].curse = null; for (const o of hit) this.s.players[o.pid].curse = null; for (const o of [e, ...hit]) o.ice = o.snail = o.slip = o.wand = o.nap = 0; for (const o of hit) { const v = this.s.players[o.pid]; v.gold += 10 + 5 * R; if (R >= 4 && v.shield < 1) v.shield = 1; this.rebase(o); this.me(o.pid); this.tell(o.pid, { t: "say", k: "gift", text: `${p.name} ร่าย Healing Light ได้ ${10 + 5 * R} เหรียญ${R >= 4 ? " กับโล่" : ""}` }); } text = `ช่วยเพื่อนทั้งแมพ ${hit.length} คน และได้ ${pay(50 + 10 * R)} เหรียญ`; break; }
      case "hunter": text = "ขุดเจอหีบสมบัติ!"; chest = true; break;
      case "alchemist": { hit = pals(far); p.luck += 1 + R; const n = R >= 4 ? 2 : 1; for (const o of hit) { this.s.players[o.pid].luck += n; this.me(o.pid); this.tell(o.pid, { t: "say", k: "potion", text: `Magic Bubbles ของ ${p.name} เหรียญสองเท่า ${n} ข้อ` }); } text = `ตอบถูก ${p.luck} ข้อถัดไป เหรียญสองเท่า${hit.length ? ` แบ่งเพื่อน ${hit.length} คน` : ""}`; break; }
      case "tamer": { const [x, y] = this.at(e); hit = [...this.ents.values()].filter((o) => o.mon && !o.hide && o.map === e.map).map((o) => { const [a, b] = this.at(o); return [Math.hypot(a - x, b - y), o]; }).sort((a, b) => a[0] - b[0]).slice(0, 2 + R).map((q) => q[1]); const pts = hit.map(xy); for (const o of hit) { o.hide = now + 3500; this.gone.push([o.id, o.map]); } const v = pay(30 + 25 * hit.length); text = `มังกรไล่มอนสเตอร์ ${hit.length} ตัว ได้ ${v} เหรียญ`; hit = pts; break; }
      case "bard": { const sec = 3.5 + R * 0.5; hit = this.around(e, far).filter((o) => !this.busy(o.pid) && !(o.hexed > now)); let n = 0; for (const o of hit) { const g = this.guard(o.pid); if (g) { this.tell(o.pid, { t: "say", k: g, text: `${g === "mirror" ? "กระจก" : "โล่"}กัน Sweet Lullaby ของ ${p.name} ไว้ได้` }); (this.spared ??= new Set()).add(o.pid); continue; } n++; o.nap = now + sec * 1000; o.hexed = now + 15e3; this.rebase(o); this.me(o.pid); this.tell(o.pid, { t: "say", k: "star", text: `${p.name} ร่าย Sweet Lullaby หลับไป ${sec} วินาที` }); } text = `${n ? `เพื่อนหลับไป ${n} คน และ` : ""}ได้ ${pay(40 + 10 * R)} เหรียญ`; break; }
      case "ninja": e.boots = Math.max(e.boots || 0, now + 15e3 + R * 5e3); e.peace = Math.max(e.peace || 0, now + 20e3 + R * 10e3); if (R >= 4) p.shield = Math.min(3, p.shield + 1); text = `วิ่งเร็ว และไม่มีใครท้าดวลเราได้ ${20 + R * 10} วินาที ได้ ${pay(20 + 10 * R)} เหรียญ${R >= 4 ? " กับโล่" : ""}`; break;
      case "pirate": { const l = this.s.steal ? rich(this.around(e, 9999, 40)).sort((a, b) => this.s.players[b.pid].gold - this.s.players[a.pid].gold).slice(0, 1 + (R >= 3) + (R >= 5)) : []; hit = l; const n = l.reduce((a, o) => a + this.zap(pid, o, 0.2, 80 + R * 10, "Ocean Cannon"), 0); text = l.length ? `ยิงใส่ ${l.map((o) => this.s.players[o.pid].name).join(", ")} ${n >= 0 ? `ได้ ${n}` : `โดนสะท้อน เสีย ${-n}`} เหรียญ` : `ยิงขึ้นฟ้า เหรียญร่วง ${pay(70)} เหรียญ`; break; }
      case "inventor": { let n = 0; const G = ["boots", "sword", "potion", "lens", "mirror", "key", "peace"]; if (R >= 5) p.key = true; for (let i = 0; i < (R >= 3 ? 3 : 2) && p.bag.length < 3; i++, n++) p.bag.push(G[Math.floor(Math.random() * G.length)]); text = n ? `ประตูมิติส่งไอเทมมาให้ ${n} ชิ้น` : `กระเป๋าเต็ม ได้ ${pay(60 + 10 * R)} เหรียญแทน`; if (n && R >= 2) text += ` กับ ${pay(15 * R)} เหรียญ`; break; }
      case "samurai": p.edge = true; e.duelAt = 0; if (R >= 3) e.boots = Math.max(e.boots || 0, now + 15e3); if (R >= 4) p.shield = Math.min(3, p.shield + 1); if (R >= 5) p.lens = true; text = `ชนะดวลครั้งหน้าได้สองเท่า และได้ ${pay(40 + 15 * R)} เหรียญ${R >= 3 ? " วิ่งเร็วขึ้น" : ""}${R >= 4 ? " กับโล่" : ""}`; break;
      case "chrono": { const back = R >= 3 ? 2 : 1; p.mana = back; p.xp += 40 + 20 * R; e.snail = e.duelAt = 0; p.shopAt = 0; if (R >= 4) e.boots = Math.max(e.boots || 0, now + 15e3); text = `ย้อนเวลา ได้มานาคืน ${back} ดวง และ ${40 + 20 * R} พลัง`; break; }
      case "chef": { hit = pals(far); if (R >= 3) p.luck += 1; if (R >= 5) p.key = true; const sec = 8 + 2 * R; for (const o of [e, ...hit]) o.boots = Math.max(o.boots || 0, now + sec * 1000); for (const o of hit) { this.s.players[o.pid].gold += 10; this.rebase(o); this.me(o.pid); this.tell(o.pid, { t: "say", k: "gift", text: `${p.name} เลี้ยง Sweet Feast ได้ 10 เหรียญ วิ่งเร็ว ${sec} วินาที` }); } text = `ได้ ${pay(45 + 15 * R)} เหรียญ วิ่งเร็ว ${sec} วินาที${hit.length ? ` เลี้ยงเพื่อน ${hit.length} คน` : ""}`; break; }
      case "frost": { const sec = 2.5 + R * 0.5, l = this.around(e, far, 4 + R).filter((o) => !this.busy(o.pid) && !(o.hexed > now)); for (const o of l) { const g = this.guard(o.pid); if (g) { this.tell(o.pid, { t: "say", k: g, text: `${g === "mirror" ? "กระจก" : "โล่"}กัน Frozen Kingdom ของ ${p.name} ไว้ได้` }); (this.spared ??= new Set()).add(o.pid); continue; } hit.push(o); o.ice = now + sec * 1000; o.hexed = now + 15e3; this.rebase(o); this.me(o.pid); this.tell(o.pid, { t: "say", k: "ice", text: `${p.name} ร่าย Frozen Kingdom แช่แข็ง ${sec} วินาที` }); } p.shield = Math.min(3, p.shield + 1); if (R >= 5) p.mirror = true; text = `${hit.length ? `แช่แข็งเพื่อน ${hit.length} คน ` : ""}ได้โล่ และ ${pay(30 + 10 * R)} เหรียญ`; break; }
      default: p.key = true; p.xp += 40 + 20 * R; if (R >= 3) p.luck += 1; if (R >= 5) p.lens = true; text = `หีบใบถัดไปเป็นหีบทอง และได้ ${40 + 20 * R} พลัง${R >= 3 ? " กับยาโชคดี" : ""}${R >= 5 ? " กับแว่นขยาย" : ""}`; // fairy
    }
    this.near2(e.map, { t: "boom", id: e.id, h: p.hero, to: hit.slice(0, 12).map((o) => (Array.isArray(o) ? o : xy(o))), low: foeAt }); this.feed(`${p.name} ร่าย ${SPELLS[p.hero] ?? "เวท"}`, "star");
    if (foe) { const d = this.levelDown(pid, foe, R >= 5 ? 2 : 1, SPELLS[p.hero]); if (chest && d) this.tell(pid, { t: "say", k: "drain", text: d.trim() }); text += d; }
    if (chest) { this.giveChest(pid, R >= 4, 0.8 + R * 0.2); this.tell(pid, { t: "chest", gold: this.chests.get(pid).gold, dug: true }); } else say(text);
  },
};
