// ไข่ปริศนา สัตว์เลี้ยง และของแต่งตัว: ความสวยงามอย่างเดียว ห้ามให้ผลได้เปรียบในเกม ของสะสมเก็บในมือถือนักเรียน (public/vault.js)
import { randomInt } from "./crypto.js?v=8fc4655198";
export const EGG = 8; // ตอบถูกกี่ข้อต่อไข่หนึ่งใบ
// ลำดับต้องตรงกับ PETS ใน public/wear.js: 0-5 ธรรมดา 6-9 หายาก 10-11 ตำนาน
const RARE = { 6: "จิ้งจอกไฟ", 7: "เพนกวินหิมะ", 8: "แอกโซลอเติล", 9: "ดาวน้อย", 10: "ยูนิคอร์น", 11: "มังกรทอง" };
export const hatch = () => { const r = randomInt(100); return r < 70 ? randomInt(6) : r < 94 ? 6 + randomInt(4) : 10 + randomInt(2); };
// ชุดที่ใส่: [สัตว์เลี้ยง, บนหัว, ปีก, ออร่า, ฉายา, ดาวสัตว์เลี้ยง] 0 = ไม่ใส่
const MAX = [12, 8, 4, 4, 10, 5];
export const cleanLook = (l) => (Array.isArray(l) && l.length === MAX.length && l.every((v, i) => Number.isInteger(v) && v >= 0 && v <= MAX[i]) ? [...l] : null);
export const Pets = {
  dress(pid, l) { const p = this.s.players[pid], v = cleanLook(l); if (!p || !v || String(v) === String(p.look)) return; p.look = v; const e = this.ent?.(pid); if (e) this.near2(e.map, { t: "look", id: e.id, l: v }); },
  // จำนวนไข่คิดจากจำนวนข้อที่ตอบถูกในห้อง บวกเศษที่ค้างมาจากคาบก่อน จึงนับครบทุกโหมดและไม่ซ้ำเมื่อเน็ตหลุด
  eggs(pid, again) {
    const p = this.s.players[pid]; if (!p || p.bot) return; p.hat ??= []; const all = p.right + (p.egg0 ?? 0);
    while (p.hat.length < Math.floor(all / EGG)) { const k = hatch(); p.hat.push(k); if (k > 9) this.shout(p, `ฟักไข่ได้${RARE[k]} ระดับตำนาน!`, "star"); else if (k > 5) this.feed(`${p.name} ฟักไข่ได้${RARE[k]}`, "star"); }
    if (again || p.eggAt !== p.right) { p.eggAt = p.right; this.tell(pid, { t: "egg", n: all % EGG, right: p.right, hat: p.hat }); }
  },
  eggsAll() { for (const pid of this.socks.keys()) this.eggs(pid); },
};
