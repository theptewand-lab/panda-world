// เวทประจำตัวฮีโร่: ตอบถูก 3 ข้อมานาเต็ม แล้วร่ายได้หนึ่งครั้ง กติกาตัดสินที่นี่ ภาพอยู่ใน public/spell.js
import { level } from "./game.js?v=c9843e8940";
import { has } from "./npc.js?v=c9843e8940";
export const MANA = 3, CAST_MS = 1400, STEPS = [1, 3, 5, 7, 10];
// ขั้นของเวท 1-5 ดาว ตามเลเวล
// คำสาปลดเลเวล: เลเวลที่ใช้จริงต่ำลงชั่วคราว พลังสะสมและคะแนนไม่หาย
export const lvOf = (p) => Math.max(1, level(p?.xp || 0) - (p?.curse?.n || 0)), CURE = 3;
export const rankOf = (p) => STEPS.filter((n) => lvOf(p) >= n).length;
// ทุกตัวมีสองเวท [โจมตี, ป้องกัน] ใช้มานากองเดียวกัน ชื่อต้องตรงกับ SPELL ใน public/spell.js
export const SPELLS = {
  knight: ["Royal Charge", "Holy Shield"], mage: ["Meteor Storm", "Mana Barrier"], archer: ["Arrow Rain", "Eagle Eye"], healer: ["Dazzling Light", "Healing Light"],
  hunter: ["Net Trap", "Treasure Call"], alchemist: ["Slime Bomb", "Magic Bubbles"], tamer: ["Dragon Fire", "Dragon Scales"], bard: ["Sweet Lullaby", "Brave Song"],
  ninja: ["Shuriken Storm", "Shadow Twins"], pirate: ["Ocean Cannon", "Iron Ship"], inventor: ["Robot Magnet", "Magic Portal"], fairy: ["Pixie Trick", "Golden Stardust"],
  samurai: ["Thunder Slash", "Iron Stance"], chrono: ["Slow Time", "Time Rewind"], chef: ["Chili Bomb", "Sweet Feast"], frost: ["Frozen Kingdom", "Ice Wall"],
};
// เครื่องเก่าที่ไม่ส่งชนิดมา: ใช้เวทเดิมของตัวละคร
const OLD_ATK = ["mage", "archer", "tamer", "bard", "pirate", "samurai", "frost"];
// เวทโจมตีแบบดูดเหรียญ: [จำนวนคน, สัดส่วน, สูงสุด, เล็งคนรวยก่อน]
const ZAP = { mage: [(R) => 3 + (R >= 3) + (R >= 5), (R) => 0.14 + R * 0.01, (R) => 38 + R * 7], pirate: [(R) => 1 + (R >= 3) + (R >= 5), () => 0.2, (R) => 80 + R * 10, true], archer: [(R) => 4 + (R >= 3) + (R >= 5), () => 0.1, (R) => 22 + R * 5], tamer: [(R) => 2 + (R >= 4), () => 0.12, (R) => 35 + R * 7], ninja: [(R) => 2 + (R >= 3) + (R >= 5), () => 0.12, (R) => 38 + R * 7, true], inventor: [(R) => 2 + (R >= 4), () => 0.15, (R) => 45 + R * 8], samurai: [(R) => 1 + (R >= 4), () => 0.18, (R) => 65 + R * 10] };
// เวทโจมตีแบบใส่สถานะ: [สถานะ, จำนวนคน, วินาที, ข้อความถึงคนที่โดน, ข้อความถึงคนร่าย, ไอคอน]
const HEX = {
  knight: ["slip", (R) => 1 + Math.ceil(R / 2), (R) => 2 + R * 0.5, "พุ่งชนเราล้ม", "ชนเพื่อนล้ม", "sword"], healer: ["slip", (R) => 2 + Math.ceil(R / 2), (R) => 1.5 + R * 0.5, "แสงจ้าจนเราเดินไม่ได้", "แสงจ้าหยุดเพื่อนได้", "star"],
  hunter: ["slip", (R) => 1 + Math.ceil(R / 2), (R) => 2.5 + R * 0.5, "เราติดตาข่าย", "ตาข่ายจับเพื่อนได้", "banana"], alchemist: ["snail", (R) => 2 + Math.ceil(R / 2), (R) => 5 + R, "สไลม์เปื้อนตัว เดินช้า", "สไลม์ทำเพื่อนเดินช้า", "snail"],
  chrono: ["snail", (R) => 3 + Math.ceil(R / 2), (R) => 4 + R, "เวลาเดินช้าลง เราเลยช้าไปด้วย", "ทำเพื่อนเดินช้า", "snail"], fairy: ["wand", (R) => 1 + Math.ceil(R / 2), (R) => 6 + R * 2, "เสกเราเป็นเยลลี่", "เสกเพื่อนเป็นเยลลี่", "wand"],
  chef: ["wind", (R) => 1 + (R >= 3) + (R >= 5), () => 0, "เผ็ดจนวิ่งหนีมาแมพอื่น", "เพื่อนเผ็ดจนวิ่งหนีไปแมพอื่น", "wind"], bard: ["nap", () => 12, (R) => 3.5 + R * 0.5, "เราหลับไป", "เพื่อนหลับไป", "star"], frost: ["ice", (R) => 4 + R, (R) => 2.5 + R * 0.5, "แช่แข็งเรา", "แช่แข็งเพื่อน", "ice"],
};
export const WARD = (R) => 6 + 2 * R; // เกราะเวท (วินาที) ต้องตรงกับ up() ใน public/spell.js
const ALL = ["forest", "cave", "sea", "sky", "candy", "castle"], NEAR = 380, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const Magic = {
  gain(p) { p.mana = Math.min(MANA, (p.mana || 0) + 1); },
  // ลดเลเวล จนกว่าจะตอบถูกครบ 3 ข้อ คืน false ถ้าเลเวลต่ำสุดอยู่แล้ว
  drain(pid, n) { const p = this.s.players[pid], lv = level(p.xp), e = this.ent(pid); n = Math.min(n, lv - 1); if (n < 1) return 0; if (p.curse) n = Math.max(n, p.curse.n); p.curse = { n, left: CURE }; p.lvl = lvOf(p); this.fx(pid, "down", n); if (e) this.rebase(e); return n; },
  // Level Down: เวทโจมตีทุกตัวตั้งแต่ 3 ดาว ลดเลเวลเพื่อนที่เลเวลสูงสุดในแมพ (5 ดาวลด 2 ขั้น)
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
    if (up) { this.feed(`${p.name} เลเวล ${lv} เวทขึ้นเป็น ${r} ดาว`, "star"); if (r === 5 && !p.maxed) p.maxed = this.shout(p, "เวทถึงขั้นสูงสุด 5 ดาว!", "star") ?? true; const e = this.ent(pid); if (e) this.rebase(e); }
  },
  cast(pid, k) {
    if (k !== "atk" && k !== "def") k = OLD_ATK.includes(this.s.players[pid]?.hero) ? "atk" : "def";
    const p = this.s.players[pid], e = this.ent(pid); const now = Date.now(); if (!p || !e || this.casts.has(pid)) return;
    const why = this.busy(pid) ? "ตอนนี้ยังร่ายเวทไม่ได้ รอสักครู่" : e.ice > now ? "โดนแช่แข็งอยู่ ละลายแล้วค่อยร่ายเวท" : e.nap > now ? "หลับอยู่ ตื่นแล้วค่อยร่ายเวท" : e.slip > now ? "ลื่นล้มอยู่ ลุกแล้วค่อยร่ายเวท" : ""; if (why) return this.tell(pid, { t: "say", k: "star", text: why });
    if ((p.mana || 0) < MANA) return this.tell(pid, { t: "say", text: `ตอบถูกอีก ${MANA - (p.mana || 0)} ข้อ จะร่ายเวทได้` });
    p.mana = has(p, "sky") ? 1 : 0; this.job(pid, "cast"); this.rebase(e); this.casts.set(pid, { h: p.hero, k, at: Date.now() + CAST_MS }); this.rebase(e, e.x, e.y); this.me(pid); this.near2(e.map, { t: "cast", id: e.id, h: p.hero, k, r: rankOf(p), ms: CAST_MS });
  },
  // ครูหยุดเกมกลางคัน: คืนมานาให้
  castStop() { for (const pid of this.casts.keys()) { const p = this.s.players[pid]; if (p) p.mana = MANA; } this.casts.clear(); },
  castTick(now) { for (const [pid, c] of this.casts) if (now >= c.at) { this.casts.delete(pid); const e = this.ent(pid); if (e) { e.calm = now + 1800; this.spell(pid, this.s.players[pid], e, now, c.k); this.rebase(e); this.me(pid); } } },
  around(e, r = NEAR, max = 12) { const [x, y] = this.at(e); return [...this.ents.values()].filter((o) => o.pid && o !== e && o.map === e.map).map((o) => { const [a, b] = this.at(o); return [Math.hypot(a - x, (b - y) * 1.3), o]; }).filter((q) => q[0] < r).sort((a, b) => a[0] - b[0]).slice(0, max).map((q) => q[1]); },
  // ดูดเหรียญด้วยเวท เคารพโล่ กระจก และช่วงพักหลังโดนขโมย
  zap(pid, o, pct, max, spell) {
    const p = this.s.players[pid], v = this.s.players[o.pid], g = this.guard(o.pid); o.robbed = Date.now() + 20e3; if (g) (this.spared ??= new Set()).add(o.pid);
    if (g === "mirror") return -this.bounce(pid, o.pid); if (g) { this.tell(o.pid, { t: "say", k: "shield", text: `โล่กัน ${spell} ของ ${p.name} ไว้ได้` }); return 0; }
    const n = Math.min(v.gold, clamp(Math.round(v.gold * pct), 5, max)); v.gold -= n; p.gold += n; this.s.stolen += n; this.fx(o.pid, "ouch", -n); this.me(o.pid); this.tell(o.pid, { t: "say", k: "thief", text: `โดน ${spell} ของ ${p.name} เสีย ${n} เหรียญ` }); return n;
  },
  spell(pid, p, e, now, k) {
    const xy = (o) => this.at(o).map(Math.round), pay = (v) => { v = Math.round(v * this.hot); p.gold += v; this.fx(pid, "coin", v); return v; }, R = rankOf(p), far = NEAR + 40 * (R - 1), lv = lvOf(p), name = SPELLS[p.hero][k === "atk" ? 0 : 1];
    const x = { pid, p, e, now, R, far, name, xy, pay, pts: [], chest: false }; this.spared = null; const foe = k === "atk" && R >= 3 && p.hero !== "mage" ? this.prey(e, now) : null, foeAt = foe && xy(foe);
    const extra = Math.min(75, 5 * (lv - 1)); p.gold += extra; // โบนัสที่โตทุกเลเวล
    let text = k === "atk" ? this.attack(x) : this.defend(x);
    this.near2(e.map, { t: "boom", id: e.id, h: p.hero, k, to: x.pts.slice(0, 12), low: foeAt }); this.feed(`${p.name} ร่าย ${name}`, k === "atk" ? "sword" : "shield");
    if (foe) text += this.levelDown(pid, foe, R >= 5 ? 2 : 1, name);
    if (x.chest) { this.giveChest(pid, R >= 4, 0.8 + R * 0.2); this.tell(pid, { t: "chest", gold: this.chests.get(pid).gold, dug: true }); } else this.tell(pid, { t: "say", k: k === "atk" ? "sword" : "shield", text: text + (extra ? ` (โบนัสเลเวล ${lv} อีก ${extra} เหรียญ)` : "") });
  },
  // ใส่สถานะให้เพื่อน เคารพโล่ กระจก เกราะเวท และช่วงพัก คืนจำนวนคนที่โดนจริง
  hex(x, list, field, sec, told, icon) {
    let n = 0; for (const o of list) {
      if (this.busy(o.pid) || o.hexed > x.now) continue; const g = this.guard(o.pid); x.pts.push(x.xy(o)); if (g) { this.tell(o.pid, { t: "say", k: g, text: `${g === "mirror" ? "กระจก" : "โล่"}กัน ${x.name} ของ ${x.p.name} ไว้ได้` }); (this.spared ??= new Set()).add(o.pid); continue; }
      n++; o.hexed = x.now + 15e3; if (field === "wind") { const m = ALL.filter((v) => v !== o.map); this.move(o, m[Math.floor(Math.random() * m.length)], 300 + Math.random() * 1000, 560 + Math.random() * 260); } else { o[field] = x.now + sec * 1000; this.rebase(o); }
      this.me(o.pid); this.tell(o.pid, { t: "say", k: icon, text: `${x.p.name} ร่าย ${x.name} ${told}${sec ? ` ${sec} วินาที` : ""}` });
    } return n;
  },
  attack(x) {
    const { pid, p, e, now, R, far, pay } = x, h = p.hero, gold = (o) => this.s.players[o.pid].gold;
    if (HEX[h]) { const [field, max, sec, told, mine, icon] = HEX[h], s = sec(R), c = this.around(e, far, 40).filter((o) => !this.busy(o.pid) && !(o.hexed > now)).slice(0, max(R)), n = this.hex(x, c, field, s, told, icon); return `${n ? `${mine} ${n} คน${s ? ` ${s} วินาที` : ""} และ` : ""}ได้ ${pay(30 + 10 * R)} เหรียญ`; }
    const [max, pct, top, rich] = ZAP[h]; let near = this.around(e, rich ? 9999 : Math.max(far, 700), 40); if (rich) near.sort((a, b) => gold(b) - gold(a)); const l = this.s.steal ? near.filter((o) => gold(o) >= 20 && !(o.robbed > now)).slice(0, max(R)) : []; let text = "";
    if (h === "tamer") { const [a, b] = this.at(e), mon = [...this.ents.values()].filter((o) => o.mon && !o.hide && o.map === e.map).map((o) => { const [c, d] = this.at(o); return [Math.hypot(c - a, d - b), o]; }).sort((q, w) => q[0] - w[0]).slice(0, 2 + R).map((q) => q[1]); x.pts.push(...mon.map(x.xy)); for (const o of mon) { o.hide = now + 3500; this.gone.push([o.id, o.map]); } if (mon.length) text = ` ไล่มอนสเตอร์ ${mon.length} ตัวได้ ${pay(20 * mon.length)} เหรียญ`; }
    if (h === "samurai") { p.edge = true; e.duelAt = 0; text = " ชนะดวลครั้งหน้าได้สองเท่า"; }
    if (!l.length) { const s = 3 + R, n = this.hex(x, near.filter((o) => !this.busy(o.pid) && !(o.hexed > now)).slice(0, max(R)), "snail", s, "เราเดินช้าลง", "snail"); return `${n ? `ทำเพื่อนเดินช้า ${n} คน ${s} วินาที และ` : ""}ได้ ${pay(70)} เหรียญ${text}`; } // ครูปิดการขโมย หรือไม่มีใครมีเหรียญพอ
    x.pts.unshift(...l.map(x.xy)); const n = l.reduce((a, o) => a + this.zap(pid, o, pct(R), top(R), x.name), 0); let low = 0;
    if (h === "mage" && R >= 3) { const cut = R >= 5 ? 2 : 1; for (const o of l) if (!this.spared?.has(o.pid) && this.drain(o.pid, cut)) { low++; this.me(o.pid); this.tell(o.pid, { t: "say", k: "drain", text: `Meteor Storm ลดเลเวลเรา ${cut} ขั้น ตอบถูก ${CURE} ข้อเพื่อแก้` }); } }
    return `โจมตี ${l.length === 1 ? this.s.players[l[0].pid].name : `เพื่อน ${l.length} คน`} ${n >= 0 ? `ได้ ${n}` : `โดนสะท้อน เสีย ${-n}`} เหรียญ${low ? ` ลดเลเวล ${low} คน` : ""}${text}`;
  },
  // เวทป้องกัน: ทุกตัวได้เกราะเวท (กันขโมยและของแกล้งทุกอย่างจนหมดเวลา) บวกความสามารถเฉพาะตัว
  defend(x) {
    const { pid, p, e, now, R, far, pay } = x, sec = WARD(R) + (has(p, "coco") ? 4 : 0), pals = (r, n) => { const l = this.around(e, r, n); x.pts = l.map(x.xy); return l; }, shield = (n) => (p.shield = Math.min(3, p.shield + n)), fast = (o, s) => (o.boots = Math.max(o.boots || 0, now + s * 1000)), cover = (o, s) => (o.ward = Math.max(o.ward || 0, now + s * 1000)), free = (o) => (o.ice = o.snail = o.slip = o.wand = o.nap = 0), gift = (o, k, t) => { this.rebase(o); this.me(o.pid); this.tell(o.pid, { t: "say", k, text: `${p.name} ร่าย ${x.name} ${t}` }); };
    cover(e, sec); let t = "";
    switch (p.hero) {
      case "knight": { const own = R >= 3 ? 2 : 1, l = pals(far); shield(own); if (R >= 5) p.mirror = true; let n = 0; for (const o of l) { const v = this.s.players[o.pid]; if (v.shield < 1) { v.shield = 1; n++; gift(o, "shield", "มอบโล่ให้เรา"); } } t = `ได้โล่ ${own} อัน${R >= 5 ? " กับกระจกสะท้อน" : ""}${n ? ` มอบโล่ให้เพื่อน ${n} คน` : ""}`; break; }
      case "mage": p.mirror = true; if (R >= 4) shield(1); t = `ได้กระจกสะท้อน${R >= 4 ? " กับโล่" : ""}`; break;
      case "archer": { const n = 1 + Math.floor(R / 2); p.lens = true; p.luck += n; if (R >= 4) p.edge = true; t = `ข้อถัดไปตัดตัวเลือกผิด เหรียญสองเท่า ${n} ข้อ${R >= 4 ? " และได้ดาบวิเศษ" : ""}`; break; }
      case "healer": { const l = pals(9999, 40); p.curse = null; free(e); for (const o of l) { const v = this.s.players[o.pid]; v.curse = null; free(o); v.gold += 10 + 5 * R; if (R >= 4 && v.shield < 1) v.shield = 1; gift(o, "gift", `ช่วยเรา ได้ ${10 + 5 * R} เหรียญ${R >= 4 ? " กับโล่" : ""}`); } t = `ช่วยเพื่อนทั้งแมพ ${l.length} คน ได้ ${pay(30 + 10 * R)} เหรียญ`; break; }
      case "hunter": x.chest = true; break;
      case "alchemist": { const l = pals(far), n = R >= 4 ? 2 : 1; p.luck += 1 + R; for (const o of l) { this.s.players[o.pid].luck += n; gift(o, "potion", `ให้เหรียญสองเท่า ${n} ข้อ`); } t = `ตอบถูก ${p.luck} ข้อถัดไป เหรียญสองเท่า${l.length ? ` แบ่งเพื่อน ${l.length} คน` : ""}`; break; }
      case "tamer": { const n = R >= 3 ? 2 : 1; shield(n); t = `ได้โล่เกล็ดมังกร ${n} อัน และ ${pay(20 + 10 * R)} เหรียญ`; break; }
      case "bard": { const l = pals(far), s = 4 + R; free(e); for (const o of l) { free(o); cover(o, s); fast(o, s); gift(o, "shield", `เราได้เกราะเวทและวิ่งเร็ว ${s} วินาที`); } fast(e, sec); t = `วิ่งเร็ว${l.length ? ` แบ่งเกราะให้เพื่อน ${l.length} คน ${s} วินาที` : ""}`; break; }
      case "ninja": fast(e, 15 + R * 5); e.peace = Math.max(e.peace || 0, now + 20e3 + R * 10e3); if (R >= 4) shield(1); t = `วิ่งเร็ว และไม่มีใครท้าดวลเราได้ ${20 + R * 10} วินาที${R >= 4 ? " กับโล่" : ""}`; break;
      case "pirate": shield(1); fast(e, sec); if (R >= 4) p.mirror = true; t = `ได้โล่ วิ่งเร็ว${R >= 4 ? " กับกระจกสะท้อน" : ""}`; break;
      case "inventor": { let n = 0; const G = ["boots", "sword", "potion", "lens", "mirror", "key", "peace"]; if (R >= 5) p.key = true; for (let i = 0; i < (R >= 3 ? 3 : 2) && p.bag.length < 3; i++, n++) p.bag.push(G[Math.floor(Math.random() * G.length)]); t = n ? `ได้ไอเทม ${n} ชิ้น` : `กระเป๋าเต็ม ได้ ${pay(60 + 10 * R)} เหรียญแทน`; break; }
      case "samurai": p.mirror = true; if (R >= 3) shield(1); if (R >= 5) p.lens = true; t = `ได้กระจกสะท้อน${R >= 3 ? " กับโล่" : ""} และ ${pay(15 + 5 * R)} เหรียญ`; break;
      case "chrono": { const back = R >= 3 ? 2 : 1; free(e); p.curse = null; p.mana = Math.min(MANA, (has(p, "sky") ? 1 : 0) + back); p.xp += 40 + 20 * R; e.duelAt = 0; p.shopAt = 0; if (R >= 4) fast(e, 15); t = `แก้ของแกล้ง ได้มานาคืน ${back} ดวง และ ${40 + 20 * R} พลัง`; break; }
      case "chef": { const l = pals(far), s = 8 + 2 * R; free(e); fast(e, s); if (R >= 3) p.luck += 1; if (R >= 5) p.key = true; for (const o of l) { free(o); fast(o, s); this.s.players[o.pid].gold += 10; gift(o, "gift", `เลี้ยงขนม ได้ 10 เหรียญ วิ่งเร็ว ${s} วินาที`); } t = `วิ่งเร็ว ${s} วินาที ได้ ${pay(25 + 10 * R)} เหรียญ${l.length ? ` เลี้ยงเพื่อน ${l.length} คน` : ""}`; break; }
      case "frost": { const n = R >= 4 ? 2 : 1; free(e); shield(n); if (R >= 5) p.mirror = true; t = `ได้โล่น้ำแข็ง ${n} อัน และ ${pay(20 + 10 * R)} เหรียญ`; break; }
      default: p.key = true; p.xp += 40 + 20 * R; if (R >= 3) p.luck += 1; if (R >= 5) p.lens = true; t = `หีบใบถัดไปเป็นหีบทอง ได้ ${40 + 20 * R} พลัง${R >= 3 ? " กับยาโชคดี" : ""}${R >= 5 ? " กับแว่นขยาย" : ""}`; // fairy
    }
    this.rebase(e); return `เกราะเวท ${sec} วินาที ${t}`;
  },
};
