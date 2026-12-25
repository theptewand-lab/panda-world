// มินิเกม: ของที่จอครูกับจอนักเรียนใช้ร่วมกัน
import { $$, esc, heroImg, item } from "./common.js?v=8257414384";
export const TEAM = [["ทีมสตรอว์เบอร์รี", "#ff6f91"], ["ทีมบลูเบอร์รี", "#4f8dff"], ["ทีมมะม่วง", "#ffb21e"], ["ทีมมะนาว", "#3fbf6f"], ["ทีมองุ่น", "#9a6bff"], ["ทีมมังคุด", "#c2447a"]];
// ชื่อ, แนว, ประโยคสั้น, วิธีเล่น 3 ข้อ, ไอคอน, พื้นหลัง, ความยาว [ตัวเลือก], หน่วย, ค่าเริ่มต้น
export const META = {
  bridge: { name: "สะพานกระจก", en: "Glass Bridge", kind: "เร็ว ลุ้นตกรอบ", say: "ซ้ายหรือขวา แผ่นไหนไม่แตก", how: ["เลือกแผ่นที่มีคำตอบถูก", "เลือกผิด กระจกแตก ตกลงไป", "ตอบถูกข้อถัดไป ปีนกลับขึ้นมาได้"], icon: "lens", bg: "castle", len: [6, 8, 10, 12], unit: "ข้อ", def: 8, art: ["ninja", "fairy"] },
  bomb: { name: "ระเบิดส่งต่อ", en: "Hot Potato", kind: "เร็ว ลุ้นตกรอบ", say: "ตอบให้ถูกก่อนระเบิดลงที่เรา", how: ["ใครถือระเบิด ต้องตอบถูกถึงส่งต่อได้", "ระเบิดลงที่ใคร เสียหัวใจหนึ่งดวง", "หัวใจหมด ตอบถูก 3 ข้อเพื่อฟื้น"], icon: "bell", bg: "cave", len: [3, 4, 5, 7], unit: "นาที", def: 4, art: ["pirate", "tamer"] },
  escape: { name: "ห้องลับ", en: "Escape Room", kind: "ไขปริศนา", team: true, say: "คำใบ้อยู่คนละเครื่อง ต้องคุยกัน", how: ["ตอบถูก ได้คำใบ้ภาษาอังกฤษคนละชิ้น", "อ่านให้เพื่อนในทีมฟัง รวมเป็นรหัส 4 หลัก", "ทีมไหนเปิดครบ 5 ประตูก่อน ชนะ"], icon: "key", bg: "castle", len: [6, 8, 10, 12], unit: "นาที", def: 8, art: ["inventor", "hunter"] },
  detect: { name: "นักสืบแพนด้า", en: "Panda Detective", kind: "ไขปริศนา", say: "ใครขโมยเค้กของแพนด้า", how: ["ตอบถูก ได้เบาะแสภาษาอังกฤษ", "แตะการ์ดเพื่อกาตัวที่ไม่ใช่ออก", "มั่นใจแล้วชี้ตัว ใช้เบาะแสน้อยได้แต้มมาก"], icon: "quest", bg: "candy", len: [4, 6, 8, 10], unit: "นาที", def: 6, art: ["chrono", "chef"] },
  land: { name: "ยึดเกาะ", en: "Panda Island", kind: "ทีม", team: true, say: "ขยายดินแดนทีละช่อง", how: ["ตอบถูก ได้เลือกหนึ่งช่องบนแผนที่", "ยึดช่องว่าง เสริมกำแพง หรือบุกช่องติดกัน", "หมดเวลา ทีมไหนได้พื้นที่มากสุดชนะ"], icon: "crown", bg: "sky", len: [4, 6, 8, 10], unit: "นาที", def: 6, art: ["knight", "samurai"] },
  boat: { name: "แข่งเรือมังกร", en: "Dragon Boat", kind: "ทีม", team: true, say: "พายพร้อมกัน เรือถึงจะไปไกล", how: ["ทุกคนในทีมตอบข้อเดียวกัน", "ยิ่งทีมตอบถูกมาก เรือยิ่งไปไกล", "ทุ่มสุดตัว ถูกได้สองเท่า ผิดเรือถอยหลัง"], icon: "boots", bg: "sea", len: [5, 8, 10, 12], unit: "ข้อ", def: 8, art: ["pirate", "frost"] },
  train: { name: "รถไฟประโยค", en: "Sentence Train", kind: "ภาษา", say: "เรียงคำให้ถูก ต่อขบวนให้ยาว", how: ["แตะคำทีละคำ เรียงเป็นประโยค", "เรียงถูก ได้ตู้รถไฟเพิ่มหนึ่งตู้", "เรียงผิด เกมบอกว่าถูกมาถึงคำไหน"], icon: "gift", bg: "forest", len: [4, 5, 6, 8], unit: "นาที", def: 5, art: ["bard", "archer"] },
  auction: { name: "ประมูลประโยค", en: "Sentence Auction", kind: "ภาษา", say: "ถูกหรือผิด กล้าเดิมพันไหม", how: ["อ่านประโยคบนจอ ตัดสินว่าถูกหรือผิด", "วางเดิมพัน 20, 50, 100 หรือหมดหน้าตัก", "ถูกได้เพิ่ม ผิดเสียเหรียญ"], icon: "gold", bg: "candy", len: [6, 8, 10, 12], unit: "ข้อ", def: 8, art: ["mage", "alchemist"] },
};
export const COLS = 8, ROWS = 7;
let skew = 0; export const sync = (now) => (skew = Date.now() - now); export const left = (t) => Math.max(0, t + skew - Date.now());
export const clock = (ms) => { const s = Math.ceil(ms / 1000); return s >= 60 ? `${(s / 60) | 0}:${String(s % 60).padStart(2, "0")}` : String(s); };
// นาฬิกาและแถบเวลาทุกอันบนจอเดินเอง ไม่ต้องรอข้อมูลใหม่
export const ticking = (onSec) => { let last = -1; setInterval(() => { for (const e of $$("[data-end]")) { const v = left(+e.dataset.end), t = clock(v); if (e.textContent !== t) e.textContent = t; e.classList.toggle("low", v < 10000); } for (const e of $$("[data-bar]")) { const [a, b] = e.dataset.bar.split(",").map(Number); e.style.transform = `scaleX(${Math.min(1, left(b) / Math.max(1, b - a))})`; } const c = document.querySelector("[data-tick]"); if (c) { const s = Math.ceil(left(+c.dataset.tick) / 1000); if (s !== last) { last = s; onSec?.(s); } } }, 150); };
// เปลี่ยนเฉพาะส่วนที่ต่างจากเดิม ภาพเคลื่อนไหวจะได้ไม่เริ่มใหม่
export const set = (el, html) => { if (!el || el._h === html) return false; el._h = html; el.innerHTML = html; return true; };
// ตัวละครบนจอครู: เลื่อนจากที่เดิมไปที่ใหม่เอง (x, y เป็น % ของกรอบ)
export function sprites(box, list) {
  const old = (box._s ??= new Map()), seen = new Set(); for (const a of list) { seen.add(a.id); let e = old.get(a.id); if (!e) { e = document.createElement("div"); e.className = "spr"; e.innerHTML = `${heroImg(a.hero)}<b>${esc(a.name)}</b><i></i>`; box.append(e); old.set(a.id, e); e.style.transition = "none"; requestAnimationFrame(() => requestAnimationFrame(() => (e.style.transition = ""))); }
    e.style.left = a.x + "%"; e.style.top = a.y + "%"; e.style.setProperty("--z", a.z ?? 1); e.style.setProperty("--tc", TEAM[a.team ?? 0][1]); e.style.zIndex = Math.round(a.y); const c = "spr " + (a.cls ?? ""); if (e.className !== c) e.className = c; set(e.lastElementChild, a.tag ?? ""); }
  for (const [id, e] of old) if (!seen.has(id)) { e.remove(); old.delete(id); } return old;
}
export const hexes = (b, W, f) => { const w = W / (COLS + 0.5), r = w / Math.sqrt(3), H = r * (1.5 * ROWS + 0.5); return `<svg class="hexes" viewBox="0 0 ${W} ${H.toFixed(1)}">${b.map((c, i) => { const x = i % COLS, y = (i / COLS) | 0, cx = w * (x + 0.5 + (y % 2 ? 0.5 : 0)), cy = r + y * r * 1.5, p = [0, 1, 2, 3, 4, 5].map((k) => { const a = ((60 * k - 30) * Math.PI) / 180; return `${(cx + Math.cos(a) * (r - 1.5)).toFixed(1)},${(cy + Math.sin(a) * (r - 1.5)).toFixed(1)}`; }).join(" "); return `<g ${f?.(i, c) ?? ""} data-hex="${i}"><polygon points="${p}" fill="${c[0] < 0 ? "#fff" : TEAM[c[0]][1]}"/>${c[1] > 1 ? `<text x="${cx.toFixed(1)}" y="${cy.toFixed(1)}">${"★".repeat(c[1] - 1)}</text>` : ""}</g>`; }).join("")}</svg>`; };
export const teamDot = (t) => `<i class="dot" style="background:${TEAM[t][1]}"></i>`;
export const card = (id, m = META[id]) => `<div class="g-art bg-${m.bg}">${heroImg(m.art[0])}${item(m.icon)}${heroImg(m.art[1])}</div>`;
// แผ่นเต็มจอที่วางทับหน้าผจญภัย ซ่อนหน้าหลังไว้เครื่องจะได้ไม่วาดแมพซ้อน
export const unlayer = () => { document.getElementById("cp")?.remove(); document.body.classList.remove("camping"); };
export function layer() { unlayer(); const d = document.createElement("div"); d.id = "cp"; d.className = "cp"; document.body.append(d); document.body.classList.add("camping"); return d; }
