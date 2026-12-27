// Limit Break ท่าไม้ตายประจำตัว: ตีมอนสเตอร์สะสมเกจ พอเต็มแล้วกวาดมอนสเตอร์ในแมพ แล้วต้องตอบถูกหนึ่งข้อถึงได้รางวัล (ภาพอยู่ใน public/limitfx.js)
import { randomInt } from "./crypto.js?v=83ff6e9e11";
import { MANA } from "./magic.js?v=83ff6e9e11";
import { has } from "./npc.js?v=83ff6e9e11";
import { LEAP } from "./land.js?v=83ff6e9e11";
export const LIMIT = 12, LB_MS = 3300, LB_GOLD = 30, PREY = 6;
// ชื่อท่าต้องตรงกับ LB ใน public/limitfx.js
export const BREAK = { knight: "Excalibur Judgment", mage: "Galaxy Big Bang", archer: "Phoenix Arrow", healer: "Angel's Miracle", hunter: "Golden Beast Claw", alchemist: "Philosopher's Bomb", tamer: "Dragon King Roar", bard: "Grand Finale", ninja: "Thousand Shadows", pirate: "Kraken Tsunami", inventor: "Satellite Laser", fairy: "Rainbow Wonderland", samurai: "Moonlight Zero Slash", chrono: "Time Stop", chef: "Giant Cake Drop", frost: "Absolute Zero" };
export const GOODIES = ["boots", "sword", "potion", "lens", "mirror", "key", "peace"];
export const Limit = {
  charge(pid, n = 1) { const p = this.s.players[pid], was = p.lb || 0; p.lb = Math.min(LIMIT, was + n); const e = this.ent(pid); if (e && was < LIMIT && p.lb >= LIMIT) this.rebase(e); return p.lb; },
  limit(pid) {
    const e = this.ent(pid), p = this.s.players[pid], now = Date.now(); if (!e || !p || (p.lb || 0) < LIMIT || this.busy(pid) || e.ice > now || e.nap > now || e.slip > now) return;
    const [x, y] = this.at(e, now), l = [...this.ents.values()].filter((o) => o.mon && !o.hide && o.map === e.map && this.beats(pid, o, LEAP)).map((o) => { const [a, b] = this.at(o, now); return [Math.hypot(a - x, b - y), o, Math.round(a), Math.round(b)]; }).sort((a, b) => a[0] - b[0]).slice(0, PREY);
    if (!l.length) return this.tell(pid, { t: "say", k: "star", text: "รอมอนสเตอร์ออกมาก่อน แล้วค่อยใช้ท่าไม้ตาย" });
    p.lb = 0; for (const [, o] of l) { o.hits = null; o.hide = now + LB_MS + 1500 + randomInt(2500); this.gone.push([o.id, o.map]); }
    this.kos.set(pid, { at: now + LB_MS, mult: Math.max(...l.map(([, o]) => this.prize(o))), lb: l.length }); this.rebase(e, x, y); this.me(pid);
    this.near2(e.map, { t: "limit", id: e.id, h: p.hero, x: Math.round(x), y: Math.round(y), to: l.map(([, o, a, b]) => [o.id, a, b]) });
    if (now > (this.lbShout || 0)) { this.lbShout = now + 15e3; this.shout(p, `LIMIT BREAK! ${BREAK[p.hero]}`, "star"); } else this.feed(`${p.name} ใช้ ${BREAK[p.hero]}`, "star");
  },
  // โดนขัดกลางคัน (ครูหยุดเวลา หรือหลุดจากห้อง) คืนเกจให้เต็ม
  limitBack(pid) { const q = this.quests.get(pid), p = this.s.players[pid]; if (p && (this.kos.get(pid)?.lb || (q?.lb && !q.done && !q.ans[pid]))) p.lb = LIMIT; },
  // ของแถมประจำตัวเมื่อตอบถูก ไม่มีท่าไหนทำร้ายเพื่อน
  blessing(pid) {
    const p = this.s.players[pid], e = this.ent(pid), now = Date.now(), pals = () => [...this.ents.values()].filter((o) => o.pid && o !== e && o.map === e.map), run = (o, s) => { o.boots = Math.max(o.boots || 0, now + s * 1000); this.rebase(o); }, gift = (f, k, t) => { const l = pals(); for (const o of l) { f(this.s.players[o.pid], o); this.me(o.pid); this.tell(o.pid, { t: "say", k, text: `${p.name} ใช้ ${BREAK[p.hero]} ${t}` }); } return l.length ? ` เพื่อนในแมพได้ด้วย ${l.length} คน` : ""; };
    switch (p.hero) {
      case "knight": p.shield = Math.min(3, p.shield + 2); return "ได้โล่ 2 อัน" + gift((v) => (v.shield = Math.max(1, v.shield)), "shield", "เราได้โล่");
      case "mage": p.mana = MANA; return "มานาเต็มทันที";
      case "archer": p.lens = true; p.luck += 2; return "ข้อถัดไปตัดตัวเลือกผิด และเหรียญสองเท่า 2 ข้อ";
      case "healer": p.curse = null; p.gold += 20; return "ได้เพิ่ม 20 เหรียญ" + gift((v) => { v.curse = null; v.gold += 20; }, "gift", "เราได้ 20 เหรียญ");
      case "alchemist": p.luck += 4; return "เหรียญสองเท่า 4 ข้อถัดไป";
      case "tamer": p.xp += 100; return "มังกรให้พลังเพิ่ม 100";
      case "bard": p.mana = Math.min(MANA, (p.mana || 0) + 1); return "ได้มานา 1 ดวง" + gift((v) => (v.mana = Math.min(MANA, (v.mana || 0) + 1)), "star", "เราได้มานา 1 ดวง");
      case "ninja": if (e) { e.peace = Math.max(e.peace || 0, now + 40e3); run(e, 30); } return "วิ่งเร็ว 30 วินาที และไม่มีใครท้าดวลเราได้ 40 วินาที";
      case "pirate": p.gold += 60; return "กวาดสมบัติเพิ่ม 60 เหรียญ";
      case "inventor": { let n = 0; for (; n < 2 && p.bag.length < 3; n++) p.bag.push(GOODIES[randomInt(GOODIES.length)]); if (n) return `ได้ไอเทม ${n} ชิ้น`; p.gold += 50; return "กระเป๋าเต็ม ได้ 50 เหรียญแทน"; }
      case "samurai": p.edge = true; p.mirror = true; return "ได้ดาบวิเศษกับกระจกสะท้อน";
      case "chrono": this.charge(pid, LIMIT / 2); return "ย้อนเวลา ได้เกจคืนครึ่งหนึ่ง";
      case "chef": p.gold += 25; return "ได้เพิ่ม 25 เหรียญ" + gift((v, o) => { v.gold += 15; run(o, 12); }, "gift", "เราได้ 15 เหรียญ และวิ่งเร็ว");
      case "frost": p.shield = Math.min(3, p.shield + 1); if (e) e.ward = Math.max(e.ward || 0, now + 25e3 + (has(p, "coco") ? 4e3 : 0)); return "ได้โล่ 1 อัน และเกราะเวท 25 วินาที";
      case "fairy": p.key = true; return "หีบใบถัดไปก็เป็นหีบทอง";
      default: return "หีบทองใบนี้ของข้างในคูณสอง"; // hunter
    }
  },
};
