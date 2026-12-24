// เวทประจำตัวฮีโร่: ตอบถูก 3 ข้อมานาเต็ม แล้วร่ายได้หนึ่งครั้ง กติกาตัดสินที่นี่ ภาพอยู่ใน public/spell.js
export const MANA = 3, CAST_MS = 1400;
export const SPELLS = {"knight": "Holy Shield", "mage": "Meteor Storm", "archer": "Arrow Rain", "healer": "Healing Light", "hunter": "Treasure Call", "alchemist": "Magic Bubbles", "tamer": "Dragon Fire", "bard": "Sweet Lullaby", "ninja": "Shadow Twins", "pirate": "Ocean Cannon", "inventor": "Magic Portal", "fairy": "Golden Stardust"};
const NEAR = 380, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const Magic = {
  gain(p) { p.mana = Math.min(MANA, (p.mana || 0) + 1); },
  cast(pid) {
    const p = this.s.players[pid], e = this.ent(pid); if (!p || !e || this.busy(pid) || e.ice > Date.now() || e.slip > Date.now() || e.nap > Date.now()) return;
    if ((p.mana || 0) < MANA) return this.tell(pid, { t: "say", text: `ตอบถูกอีก ${MANA - (p.mana || 0)} ข้อ จะร่ายเวทได้` });
    p.mana = 0; this.rebase(e); this.casts.set(pid, { h: p.hero, at: Date.now() + CAST_MS }); this.rebase(e, e.x, e.y); this.me(pid); this.near2(e.map, { t: "cast", id: e.id, h: p.hero, ms: CAST_MS });
  },
  // ครูหยุดเกมกลางคัน: คืนมานาให้
  castStop() { for (const pid of this.casts.keys()) { const p = this.s.players[pid]; if (p) p.mana = MANA; } this.casts.clear(); },
  castTick(now) { for (const [pid, c] of this.casts) if (now >= c.at) { this.casts.delete(pid); const e = this.ent(pid); if (e) { e.calm = now + 1800; this.spell(pid, this.s.players[pid], e, now); this.rebase(e); this.me(pid); } } },
  around(e, r = NEAR, max = 12) { const [x, y] = this.at(e); return [...this.ents.values()].filter((o) => o.pid && o !== e && o.map === e.map).map((o) => { const [a, b] = this.at(o); return [Math.hypot(a - x, (b - y) * 1.3), o]; }).filter((q) => q[0] < r).sort((a, b) => a[0] - b[0]).slice(0, max).map((q) => q[1]); },
  // ดูดเหรียญด้วยเวท เคารพโล่ กระจก และช่วงพักหลังโดนขโมย
  zap(pid, o, pct, max, spell) {
    const p = this.s.players[pid], v = this.s.players[o.pid], g = this.guard(o.pid); o.robbed = Date.now() + 20e3;
    if (g === "mirror") return -this.bounce(pid, o.pid); if (g) { this.tell(o.pid, { t: "say", k: "shield", text: `โล่กัน ${spell} ของ ${p.name} ไว้ได้` }); return 0; }
    const n = Math.min(v.gold, clamp(Math.round(v.gold * pct), 5, max)); v.gold -= n; p.gold += n; this.s.stolen += n; this.fx(o.pid, "ouch", -n); this.me(o.pid); this.tell(o.pid, { t: "say", k: "thief", text: `โดน ${spell} ของ ${p.name} เสีย ${n} เหรียญ` }); return n;
  },
  spell(pid, p, e, now) {
    const xy = (o) => this.at(o).map(Math.round), pay = (v) => { v = Math.round(v * this.hot); p.gold += v; this.fx(pid, "coin", v); return v; }, rich = (l) => l.filter((o) => this.s.players[o.pid].gold >= 20 && !(o.robbed > now)); let hit = [], text, chest = false;
    switch (p.hero) {
      case "knight": { hit = this.around(e); p.shield = Math.min(3, p.shield + 1); let n = 0; for (const o of hit) { const v = this.s.players[o.pid]; if (v.shield < 1) { v.shield = 1; n++; this.me(o.pid); this.tell(o.pid, { t: "say", k: "shield", text: `${p.name} ร่าย Holy Shield มอบโล่ให้เรา` }); } this.dirty.add(o); } text = n ? `ได้โล่หนึ่งอัน และมอบโล่ให้เพื่อน ${n} คน` : "ได้โล่หนึ่งอัน"; if (!n) text += ` กับ ${pay(40)} เหรียญ`; break; }
      case "mage": { const l = this.s.steal ? rich(this.around(e, 700)).slice(0, 3) : []; hit = l; const n = l.reduce((a, o) => a + this.zap(pid, o, 0.15, 45, "Meteor Storm"), 0); text = l.length ? `ดาวตกใส่เพื่อน ${l.length} คน ${n >= 0 ? `ได้ ${n}` : `โดนสะท้อน เสีย ${-n}`} เหรียญ` : `ดาวตกเป็นเหรียญ ได้ ${pay(70)} เหรียญ`; break; }
      case "archer": { p.lens = true; p.luck += 1; text = "ข้อถัดไปตัดตัวเลือกผิดให้ และได้เหรียญสองเท่า"; break; }
      case "healer": { hit = this.around(e, 9999, 40); for (const o of [e, ...hit]) o.ice = o.snail = o.slip = o.wand = o.nap = 0; for (const o of hit) { this.s.players[o.pid].gold += 15; this.rebase(o); this.me(o.pid); this.tell(o.pid, { t: "say", k: "gift", text: `${p.name} ร่าย Healing Light ได้ 15 เหรียญ` }); } text = `ช่วยเพื่อนทั้งแมพ ${hit.length} คน และได้ ${pay(60)} เหรียญ`; break; }
      case "hunter": text = "ขุดเจอหีบสมบัติ!"; chest = true; break;
      case "alchemist": { hit = this.around(e); p.luck += 2; for (const o of hit) { this.s.players[o.pid].luck += 1; this.me(o.pid); this.tell(o.pid, { t: "say", k: "potion", text: `Magic Bubbles ของ ${p.name} ข้อถัดไปเหรียญสองเท่า` }); } text = `ตอบถูก ${p.luck} ข้อถัดไป เหรียญสองเท่า${hit.length ? ` แบ่งเพื่อน ${hit.length} คน` : ""}`; break; }
      case "tamer": { const [x, y] = this.at(e); hit = [...this.ents.values()].filter((o) => o.mon && !o.hide && o.map === e.map).map((o) => { const [a, b] = this.at(o); return [Math.hypot(a - x, b - y), o]; }).sort((a, b) => a[0] - b[0]).slice(0, 3).map((q) => q[1]); const pts = hit.map(xy); for (const o of hit) { o.hide = now + 3500; this.gone.push([o.id, o.map]); } const v = pay(30 + 25 * hit.length); this.near2(e.map, { t: "boom", id: e.id, h: p.hero, to: pts }); this.feed(`${p.name} ร่าย Dragon Fire`, "star"); return this.tell(pid, { t: "say", k: "star", text: `มังกรไล่มอนสเตอร์ ${hit.length} ตัว ได้ ${v} เหรียญ` }); }
      case "bard": { hit = this.around(e).filter((o) => !this.busy(o.pid) && !(o.hexed > now)); let n = 0; for (const o of hit) { const g = this.guard(o.pid); if (g) { this.tell(o.pid, { t: "say", k: g, text: `${g === "mirror" ? "กระจก" : "โล่"}กัน Sweet Lullaby ของ ${p.name} ไว้ได้` }); continue; } n++; o.nap = now + 4000; o.hexed = now + 15e3; this.rebase(o); this.me(o.pid); this.tell(o.pid, { t: "say", k: "star", text: `${p.name} ร่าย Sweet Lullaby หลับไป 4 วินาที` }); } text = `${n ? `เพื่อนหลับไป ${n} คน และ` : ""}ได้ ${pay(50)} เหรียญ`; break; }
      case "ninja": e.boots = Math.max(e.boots || 0, now + 20e3); e.peace = Math.max(e.peace || 0, now + 30e3); text = `วิ่งเร็ว และไม่มีใครท้าดวลเราได้ 30 วินาที ได้ ${pay(30)} เหรียญ`; break;
      case "pirate": { const l = this.s.steal ? rich(this.around(e, 9999, 40)).sort((a, b) => this.s.players[b.pid].gold - this.s.players[a.pid].gold).slice(0, 1) : []; hit = l; const n = l.length ? this.zap(pid, l[0], 0.2, 90, "Ocean Cannon") : 0; text = l.length ? `ยิงใส่ ${this.s.players[l[0].pid].name} ${n >= 0 ? `ได้ ${n}` : `โดนสะท้อน เสีย ${-n}`} เหรียญ` : `ยิงขึ้นฟ้า เหรียญร่วง ${pay(70)} เหรียญ`; break; }
      case "inventor": { let n = 0; const G = ["boots", "sword", "potion", "lens", "mirror", "key", "peace"]; for (let i = 0; i < 2 && p.bag.length < 3; i++, n++) p.bag.push(G[Math.floor(Math.random() * G.length)]); text = n ? `ประตูมิติส่งไอเทมมาให้ ${n} ชิ้น` : `กระเป๋าเต็ม ได้ ${pay(70)} เหรียญแทน`; break; }
      default: p.key = true; p.xp += 60; text = "หีบใบถัดไปเป็นหีบทอง และได้ 60 พลัง"; // fairy
    }
    this.near2(e.map, { t: "boom", id: e.id, h: p.hero, to: hit.slice(0, 12).map(xy) }); this.feed(`${p.name} ร่าย ${SPELLS[p.hero] ?? "เวท"}`, "star");
    if (chest) { this.giveChest(pid, false, 1); this.tell(pid, { t: "chest", gold: this.chests.get(pid).gold, dug: true }); } else this.tell(pid, { t: "say", k: "star", text });
  },
};
