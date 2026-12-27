// ของแต่งตัวและสัตว์เลี้ยง: รายการ ราคา และภาพวาดบนแมพ ใช้ทั้งจอครู มือถือ และการ์ดฮีโร่
import { piece, calm } from "./fx.js?v=83ff6e9e11";
// ลำดับต้องตรงกับ lib/pets.mjs: 0-5 ธรรมดา 6-9 หายาก 10-11 ตำนาน
export const PETS = [["chick", "ลูกเจี๊ยบ", "Chick", "Good morning! Let's play!"], ["kitty", "ลูกแมวส้ม", "Kitten", "Can you give me a hug?"], ["pup", "ลูกหมา", "Puppy", "You are my best friend!"], ["bunny", "กระต่ายน้อย", "Bunny", "I love eating carrots."], ["jelly", "เยลลี่จิ๋ว", "Jelly", "I can jump very high!"], ["piggy", "หมูอวบ", "Piglet", "Is it lunchtime yet?"], ["fox", "จิ้งจอกไฟ", "Fire Fox", "I will keep you warm."], ["penguin", "เพนกวินหิมะ", "Snow Penguin", "Would you like some ice cream?"], ["axo", "แอกโซลอเติล", "Axolotl", "Smile! You are doing great."], ["starry", "ดาวน้อย", "Little Star", "Make a wish tonight!"], ["unicorn", "ยูนิคอร์น", "Unicorn", "Believe in yourself!"], ["dragon", "มังกรทอง", "Golden Dragon", "Together, we are legends!"]];
export const rarity = (i) => (i > 9 ? 2 : i > 5 ? 1 : 0), RARITY = [["ธรรมดา", "#7ddc9a"], ["หายาก", "#5fc9f3"], ["ตำนาน", "#ffb52c"]];
export const HATS = [["หมวกปาร์ตี้", 200], ["ต้นอ่อน", 250], ["โบว์ยักษ์", 350], ["มงกุฎดอกไม้", 450], ["หูกระต่าย", 600], ["หมวกมายากล", 800], ["หมวกบัณฑิต", 1000], ["วงแหวนเทวดา", 1300]];
export const WINGS = [["ปีกผีเสื้อ", 900], ["ปีกนางฟ้า", 1300], ["ปีกมังกร", 1700], ["ปีกสายรุ้ง", 2300]];
export const AURAS = [["ฟองสบู่", 600], ["ซากุระโปรย", 800], ["สายฟ้า", 1500], ["กาแล็กซี", 2500]];
// ฉายา: ตัวเลข = ราคา ข้อความ = เหรียญตราที่ต้องได้ก่อน (ชื่อใน STICK ของ vault.js)
export const TITLES = [["มือใหม่ไฟแรง", 0], ["เพื่อนรักแพนด้า", 150], ["Word Hunter", 300], ["Grammar Star", 300], ["ขวัญใจห้องเรียน", 500], ["ราชาคอมโบ", "c10"], ["นักปราบบอส", "boss"], ["นักสะสมตัวยง", "p6"], ["English Hero", "r200"], ["ตำนานแพนด้า", "king"]];
const cache = {}, pic = (n) => (cache[n] ??= Object.assign(new Image(), { src: `./img/pet-${n}.webp` })), K = "#47285c";
export const petImg = (i, c = "") => `<img class="sprite ${c}" src="./img/pet-${PETS[i][0]}.webp" alt="${PETS[i][1]}">`;
export const petPics = () => PETS.forEach((p) => pic(p[0]));
// จุดกลางหัวของแต่ละฮีโร่ เทียบกับความสูงตัว [ซ้ายขวา, ขยับลง]
const TOP = { alchemist: [-0.1, 0.03], archer: [0, 0.1], bard: [-0.08, 0.05], chef: [-0.05, 0.02], chrono: [-0.02, 0.04], fairy: [0, 0.14], frost: [-0.05, 0.04], healer: [-0.03, 0.1], hunter: [0.03, 0.02], inventor: [-0.02, 0.17], knight: [0.02, 0.06], mage: [0, 0.02], ninja: [0, 0.14], pirate: [-0.05, 0.03], samurai: [0, 0.03], tamer: [0, 0.05] };
const shape = (c, f, w = 0.028) => { if (f) { c.fillStyle = f; c.fill(); } c.strokeStyle = K; c.lineWidth = w; c.stroke(); };
const path = (c, d) => { c.beginPath(); for (const [m, ...a] of d) c[m === "M" ? "moveTo" : m === "L" ? "lineTo" : m === "Q" ? "quadraticCurveTo" : "bezierCurveTo"](...a); c.closePath(); };
const both = (c, f) => { for (const d of [-1, 1]) { c.save(); c.scale(d, 1); f(d); c.restore(); } };
const HAT = [
  (c, t) => { path(c, [["M", -0.15, 0.02], ["L", 0, -0.33], ["L", 0.15, 0.02], ["Q", 0, 0.08, -0.15, 0.02]]); shape(c, "#5fc9f3"); c.save(); c.clip(); c.fillStyle = "#ff86ad"; for (const y of [-0.22, -0.08]) { c.beginPath(); c.moveTo(-0.2, y + 0.05); c.lineTo(0.2, y - 0.03); c.lineTo(0.2, y + 0.03); c.lineTo(-0.2, y + 0.11); c.fill(); } c.restore(); shape(c); c.beginPath(); c.arc(0, -0.34, 0.055, 0, 7); shape(c, "#ffd45c"); },
  (c, t) => { c.rotate(Math.sin(t / 420) * 0.1); c.lineCap = "round"; for (const [w, s] of [[0.075, K], [0.032, "#5fb84c"]]) { c.beginPath(); c.moveTo(0, 0.04); c.quadraticCurveTo(0.02, -0.08, 0, -0.17); c.strokeStyle = s; c.lineWidth = w; c.stroke(); } both(c, () => { path(c, [["M", 0, -0.16], ["Q", 0.06, -0.32, 0.23, -0.28], ["Q", 0.2, -0.12, 0, -0.16]]); shape(c, "#8fe06c"); }); },
  (c) => { both(c, () => { path(c, [["M", 0, -0.08], ["C", 0.08, -0.26, 0.28, -0.24, 0.25, -0.08], ["C", 0.28, 0.06, 0.08, 0.06, 0, -0.08]]); shape(c, "#ff5f93"); c.beginPath(); c.moveTo(0.05, -0.08); c.lineTo(0.16, -0.1); c.strokeStyle = "#c2255c"; c.lineWidth = 0.02; c.stroke(); }); c.beginPath(); c.arc(0, -0.08, 0.06, 0, 7); shape(c, "#ff9dbb"); },
  (c) => { for (let i = -2; i <= 2; i++) { const x = i * 0.105, y = -0.05 + i * i * 0.018, F = ["#ff86ad", "#ffd45c", "#fff", "#b79aff", "#5fc9f3"][i + 2]; c.save(); c.translate(x, y); for (let j = 0; j < 5; j++) { c.rotate(1.2566); c.beginPath(); c.arc(0, -0.052, 0.04, 0, 7); shape(c, F, 0.018); } c.beginPath(); c.arc(0, 0, 0.032, 0, 7); c.fillStyle = i ? "#ffb52c" : "#ff9d5c"; c.fill(); c.restore(); } },
  (c, t) => { both(c, (d) => { c.rotate(0.12 + Math.sin(t / 380 + d) * 0.05); path(c, [["M", 0.02, 0.04], ["C", -0.03, -0.2, 0.03, -0.42, 0.11, -0.42], ["C", 0.21, -0.42, 0.2, -0.16, 0.15, 0.04]]); shape(c, "#fff"); path(c, [["M", 0.06, 0], ["C", 0.04, -0.16, 0.07, -0.33, 0.11, -0.33], ["C", 0.16, -0.33, 0.14, -0.14, 0.12, 0]]); c.fillStyle = "#ffb7d2"; c.fill(); }); },
  (c) => { c.rotate(0.12); path(c, [["M", -0.14, -0.02], ["L", -0.17, -0.34], ["Q", 0, -0.4, 0.17, -0.34], ["L", 0.14, -0.02]]); shape(c, "#4b3a7c"); path(c, [["M", -0.145, -0.05], ["L", -0.152, -0.13], ["Q", 0, -0.09, 0.152, -0.13], ["L", 0.145, -0.05], ["Q", 0, -0.01, -0.145, -0.05]]); shape(c, "#ff5f93", 0.018); c.beginPath(); c.ellipse(0, 0, 0.26, 0.055, 0, 0, 7); shape(c, "#5f4b98"); },
  (c, t) => { path(c, [["M", -0.13, -0.08], ["L", -0.13, 0.03], ["Q", 0, 0.08, 0.13, 0.03], ["L", 0.13, -0.08]]); shape(c, "#2f4a86"); path(c, [["M", 0, -0.26], ["L", 0.3, -0.15], ["L", 0, -0.04], ["L", -0.3, -0.15]]); shape(c, "#3f64b8"); const q = Math.sin(t / 300) * 0.02; c.beginPath(); c.moveTo(0, -0.15); c.lineTo(0.21, -0.11); c.lineTo(0.21 + q, 0.02); c.strokeStyle = "#ffd45c"; c.lineWidth = 0.024; c.stroke(); c.beginPath(); c.arc(0.21 + q, 0.04, 0.034, 0, 7); shape(c, "#ffd45c", 0.018); },
  (c, t) => { c.translate(0, -0.13 + Math.sin(t / 400) * 0.02); for (const [w, s] of [[0.1, K], [0.055, "#ffd45c"], [0.018, "#fff8d0"]]) { c.beginPath(); c.ellipse(0, 0, 0.19, 0.06, 0, 0, 7); c.strokeStyle = s; c.lineWidth = w; c.stroke(); } },
];
const WING = [
  (c) => { path(c, [["M", 0.05, 0], ["C", 0.18, -0.42, 0.62, -0.44, 0.6, -0.14], ["C", 0.58, 0.04, 0.3, 0.06, 0.05, 0]]); shape(c, "#ff9d5c"); path(c, [["M", 0.05, 0.02], ["C", 0.3, 0, 0.5, 0.12, 0.42, 0.28], ["C", 0.32, 0.4, 0.12, 0.2, 0.05, 0.02]]); shape(c, "#ffd45c"); c.fillStyle = "#fff"; for (const [x, y, r] of [[0.46, -0.2, 0.05], [0.32, -0.16, 0.035], [0.33, 0.2, 0.035]]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } },
  (c) => { for (const [x, y, l, a] of [[0.05, 0.05, 0.36, 0.5], [0.05, 0, 0.5, 0.12], [0.05, -0.04, 0.6, -0.3]]) { c.save(); c.translate(x, y); c.rotate(a); path(c, [["M", 0, -0.08], ["C", l * 0.5, -0.2, l, -0.14, l, 0], ["C", l * 0.8, 0.1, l * 0.3, 0.1, 0, 0.08]]); shape(c, "#ffffff"); c.restore(); } },
  (c) => { path(c, [["M", 0.04, 0], ["Q", 0.2, -0.42, 0.6, -0.44], ["Q", 0.5, -0.26, 0.62, -0.08], ["Q", 0.48, -0.1, 0.44, 0.06], ["Q", 0.32, -0.02, 0.26, 0.14], ["Q", 0.16, 0.04, 0.04, 0.1]]); shape(c, "#8a4fe0"); c.beginPath(); for (const [x, y] of [[0.58, -0.1], [0.43, 0.02], [0.26, 0.1]]) { c.moveTo(0.18, -0.2); c.lineTo(x, y); } c.strokeStyle = "#5a2ba8"; c.lineWidth = 0.022; c.stroke(); },
  (c, t) => { ["#ff5f7e", "#ff9d3c", "#ffd45c", "#6cd07a", "#4aa3f0", "#a06cf0"].forEach((f, i) => { const r = 0.62 - i * 0.075; path(c, [["M", 0.04, 0.06], ["C", 0.1, -r, r, -r * 0.9, r, -0.08 + i * 0.012], ["C", r * 0.9, 0.12, 0.3, 0.16, 0.04, 0.06]]); if (!i) shape(c, f); else { c.fillStyle = f; c.fill(); } }); c.fillStyle = `rgba(255,255,255,${0.5 + Math.sin(t / 200) * 0.3})`; c.beginPath(); c.arc(0.45, -0.28, 0.03, 0, 7); c.fill(); },
];
const still = (now) => (calm() ? 0 : now);
// วาดในพิกัดที่ย้ายจุดเท้ามาที่ 0,0 แล้ว (หันซ้ายขวาตามตัว) s = ความสูงตัว
export function wings(c, l, s, now, walk) { if (!l?.[2]) return; const t = still(now); c.save(); c.translate(0, -s * 0.38); c.scale(s, s); c.lineJoin = "round"; both(c, () => { c.scale(0.86 + Math.sin(t / (walk ? 90 : 260)) * 0.14, 1); WING[l[2] - 1](c, t); }); c.restore(); }
export function hat(c, l, s, now, hero) { if (!l?.[1]) return; const [x, y] = TOP[hero] ?? [0, 0.03]; c.save(); c.translate(s * x, s * (y - 0.93)); c.scale(s * 0.92, s * 0.92); c.lineJoin = "round"; HAT[l[1] - 1](c, still(now)); c.restore(); }
// ออร่ารอบตัว วาดก่อนตัวละคร
export function shine(c, l, x, y, s, now, seed = 0) {
  const k = l?.[3]; if (!k) return; const t = still(now) || 900; c.save();
  if (k === 4) { const g = c.createRadialGradient(x, y - s * 0.45, s * 0.1, x, y - s * 0.45, s * 0.75); g.addColorStop(0, "rgba(150,100,255,.7)"); g.addColorStop(0.6, "rgba(70,60,190,.4)"); g.addColorStop(1, "rgba(60,30,120,0)"); c.fillStyle = g; c.beginPath(); c.arc(x, y - s * 0.45, s * 0.75, 0, 7); c.fill(); }
  for (let j = 0; j < 7; j++) {
    const q = (t / (k === 3 ? 520 : 2300) + j * 0.143 + seed) % 1, a = j * 2.4 + seed, side = Math.cos(a) * s * 0.58; c.save();
    if (k === 1) { c.globalAlpha = Math.sin(q * Math.PI) * 0.9; c.beginPath(); c.arc(x + side + Math.sin(q * 6 + j) * s * 0.05, y - q * s * 1.15, s * (0.05 + (j % 3) * 0.022), 0, 7); c.fillStyle = "rgba(190,235,255,.5)"; c.fill(); c.strokeStyle = "#fff"; c.lineWidth = s * 0.018; c.stroke(); }
    if (k === 2) { c.globalAlpha = Math.sin(q * Math.PI); c.translate(x + side + Math.sin(q * 5 + j) * s * 0.13, y - s * 1.15 * (1 - q)); c.rotate(q * 7 + j); c.beginPath(); c.ellipse(0, 0, s * 0.055, s * 0.032, 0, 0, 7); c.fillStyle = j % 2 ? "#ffb7d2" : "#ff86ad"; c.fill(); }
    if (k === 3 && j < 4) { c.globalAlpha = q < 0.55 ? 1 : 0; const h = Math.floor(t / 520 + j * 0.143 + seed) + j, bx = x + Math.cos(h * 2.1) * s * 0.52, by = y - s * (0.15 + ((h * 0.37) % 1) * 0.75), z = s * 0.11; c.beginPath(); c.moveTo(bx, by - z * 1.4); c.lineTo(bx - z * 0.5, by); c.lineTo(bx + z * 0.35, by - z * 0.1); c.lineTo(bx - z * 0.1, by + z * 1.3); c.lineJoin = c.lineCap = "round"; c.strokeStyle = K; c.lineWidth = s * 0.07; c.stroke(); c.strokeStyle = "#ffe95c"; c.lineWidth = s * 0.036; c.stroke(); }
    if (k === 4) { const v = t / 1100 + j * 0.8976; c.translate(x + Math.cos(v) * s * 0.6, y - s * 0.45 + Math.sin(v) * s * 0.3); piece(c, { k: "star", r: s * (0.04 + (j % 3) * 0.018), a: v * 2, c: ["#ffd45c", "#ff9dd8", "#8fe0ff"][j % 3] }); }
    c.restore();
  }
  c.restore();
}
// สัตว์เลี้ยงยืนอยู่ข้างหลังเจ้าของ ดาว 3 ขึ้นไปมีประกาย
export function pet(c, l, x, y, s, now, face = 1, walk) {
  if (!l?.[0]) return; const im = pic(PETS[l[0] - 1][0]), t = still(now), z = s * (0.42 + Math.min(4, (l[5] || 1) - 1) * 0.02), hop = walk ? Math.abs(Math.sin(t / 105)) * z * 0.24 : Math.abs(Math.sin(t / 520)) * z * 0.05; if (!im.complete || !im.naturalWidth) return;
  c.save(); c.fillStyle = "rgba(60,30,80,.2)"; c.beginPath(); c.ellipse(x, y, z * 0.34, z * 0.1, 0, 0, 7); c.fill();
  if (rarity(l[0] - 1) === 2) { const g = c.createRadialGradient(x, y - z * 0.5, 0, x, y - z * 0.5, z * 0.85); g.addColorStop(0, "rgba(255,226,122,.8)"); g.addColorStop(1, "rgba(255,226,122,0)"); c.fillStyle = g; c.beginPath(); c.arc(x, y - z * 0.5, z * 0.85, 0, 7); c.fill(); }
  c.save(); c.translate(x, y - hop); c.scale(face, 1); c.drawImage(im, -z / 2, -z, z, z); c.restore();
  if (l[5] >= 3) for (let j = 0; j < 3; j++) { const q = (t / 1300 + j / 3) % 1; c.save(); c.globalAlpha = Math.sin(q * Math.PI); c.translate(x + Math.cos(j * 2.3) * z * 0.55, y - q * z * 1.1); piece(c, { k: "star", r: z * 0.09, a: q * 5, c: j % 2 ? "#fff" : "#ffd45c" }); c.restore(); }
  c.restore();
}
// ตัวละครเต็มชุด ใช้ในตู้แต่งตัวและการ์ด
export function doll(c, heroPic, hero, l, x, y, s, now) { shine(c, l, x, y, s, now); c.save(); c.translate(x, y); wings(c, l, s, now); if (heroPic.complete && heroPic.naturalWidth) c.drawImage(heroPic, -s / 2, -s * 0.97, s, s); hat(c, l, s, now, hero); c.restore(); pet(c, l, x - s * 0.56, y + s * 0.03, s * 1.15, now, 1, false); }
