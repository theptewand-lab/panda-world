// ภาพของบ้านสี ล่าตัวอักษร วงล้อผู้โชคดี และรางวัลพิเศษ ใช้ร่วมกันทั้งจอครูและมือถือ
import { $, $$, esc, heroImg, panda, item, sound } from "./common.js?v=83ff6e9e11";
import { ITEM } from "./world.js?v=83ff6e9e11";
import { FX, calm } from "./fx.js?v=83ff6e9e11";
// ลำดับต้องตรงกับ HOUSE ใน lib/club.mjs
export const HOUSE = [["🔥", "บ้านเพลิง", "#ff7a66"], ["🌊", "บ้านคลื่น", "#5ab8f5"], ["🎋", "บ้านใบไผ่", "#62c987"], ["⭐", "บ้านดารา", "#b58cf0"]];
export const AWARD = { sharp: ["🎯", "แม่นที่สุด", (v) => `ตอบถูก ${v}%`], back: ["💪", "สู้ไม่ถอย", (v) => `กลับมาตอบถูก ${v} ครั้ง`], busy: ["🐝", "ขยันที่สุด", (v) => `ตอบไป ${v} ข้อ`], combo: ["🔥", "คอมโบเดือด", (v) => `ถูกติดกัน ${v} ข้อ`], spell: ["🔤", "นักล่าตัวอักษร", (v) => `เก็บได้ ${v} ตัว`], voice: ["🎤", "เสียงใส", (v) => `พูดได้เฉลี่ย ${v}%`], fight: ["⚔️", "นักสู้ตัวจริง", (v) => `น็อกมอนสเตอร์ ${v} ตัว`], duel: ["🥊", "เจ้าแห่งการดวล", (v) => `ชนะดวล ${v} ครั้ง`] };
// ---------- บ้านสี ----------
export const houseBars = (l, me) => { const max = Math.max(1, ...l.map((h) => h.pts)); return [...l].sort((a, b) => b.pts - a.pts).map((h) => `<div class="cb-h ${h.i === me ? "me" : ""}" style="--c:${HOUSE[h.i][2]}"><span>${HOUSE[h.i][0]} ${HOUSE[h.i][1]}${h.i === me ? " (เรา)" : ""}</span><i><u style="width:${(h.pts / max) * 100}%"></u></i><b>${h.pts}</b></div>`).join(""); };
export const topHouse = (l) => { const s = [...(l ?? [])].sort((a, b) => b.pts - a.pts); return s[0]?.pts > 0 && s[0].pts > (s[1]?.pts ?? 0) ? s[0].i : null; };
export const awardRow = (l) => l.map((a, i) => { const A = AWARD[a.k]; return A ? `<div class="cb-aw" style="--n:${i}">${heroImg(a.hero)}<p><em>${A[0]} ${A[1]}</em><b>${esc(a.name)}</b><small>${A[2](a.v)}</small></p></div>` : ""; }).join("");
// ---------- ล่าตัวอักษร ----------
const tiles = (m) => m.got.map((c, i) => `<i class="${m.fill[i] >= 1 ? "on" : c ? "half" : ""}" style="--f:${m.fill[i]}">${c || "?"}</i>`).join("");
let wt;
// แถบคำด้านบน: จอครูและมือถือใช้ตัวเดียวกัน
export function wordStrip(box, m, big) {
  if (!box) return; clearInterval(wt); if (!m || m.k === "end" || m.k === "off") { box.hidden = true; box.innerHTML = ""; return; }
  const old = box.dataset.w, end = performance.now() + m.left, sig = m.fill.join(); box.hidden = false; box.dataset.w = sig; box.innerHTML = `<div class="cb-top"><b>🔤 ล่าตัวอักษร</b><time></time></div><div class="cb-t">${tiles(m)}</div><p>${big ? "คำใบ้: " : ""}${esc(m.clue)}</p>`; if (old && old !== sig) { box.classList.remove("cb-ping"); void box.offsetWidth; box.classList.add("cb-ping"); }
  const f = () => { const t = $("time", box); if (!t) return clearInterval(wt); t.textContent = `${Math.max(0, Math.ceil((end - performance.now()) / 1000))} วิ`; }; f(); wt = setInterval(f, 500);
}
export function wordEnd(root, m, big) {
  document.querySelector(".cb-end")?.remove(); const d = document.createElement("div"); d.className = `cb-end ${big ? "big" : ""}`; d.setAttribute("role", "status"); d.innerHTML = `<div class="pop"><small>${m.win ? "สะกดสำเร็จทั้งห้อง!" : "หมดเวลา คำนี้คือ"}</small><h2 lang="en">${[...m.word.toUpperCase()].map((c, i) => `<i style="--n:${i}">${esc(c)}</i>`).join("")}</h2><p>${esc(m.clue)}</p>${m.win ? `<p><b>ทุกคนได้ ${m.gold} เหรียญ</b></p>` : ""}${m.top ? `<p class="cb-by">${heroImg(m.top.hero)}<span>เก็บมากที่สุด <b>${esc(m.top.name)}</b> ${m.top.n} ตัว</span></p>` : ""}</div>`;
  root.append(d); m.win ? sound.win() : sound.thud(); if (m.win) FX.burst($("h2", d), "star", big ? 60 : 30); setTimeout(() => d.remove(), big ? 6000 : 4500);
}
// ตัวอักษรลอยอยู่บนแมพ
export function letter(c, e, x, y, now, z) {
  const s = 58 * z, b = calm() ? 0 : Math.sin(now / 330 + x) * 9, cy = y - 58 * z + b, hue = ["#ff86ad", "#ffd45c", "#7fd0ff", "#8fe0ac"][e.w.charCodeAt(0) % 4]; c.save();
  c.fillStyle = "rgba(60,30,80,.25)"; c.beginPath(); c.ellipse(x, y, s * 0.42, s * 0.13, 0, 0, 7); c.fill(); const g = c.createRadialGradient(x, cy, s * 0.2, x, cy, s * 1.25); g.addColorStop(0, "rgba(255,250,200,.85)"); g.addColorStop(1, "rgba(255,240,160,0)"); c.fillStyle = g; c.beginPath(); c.arc(x, cy, s * 1.25, 0, 7); c.fill();
  c.translate(x, cy); c.rotate(calm() ? 0 : Math.sin(now / 520 + x) * 0.13); c.fillStyle = hue; c.strokeStyle = "#47285c"; c.lineWidth = 6; c.beginPath(); c.roundRect(-s / 2, -s / 2, s, s, 14); c.fill(); c.stroke(); c.fillStyle = "rgba(255,255,255,.5)"; c.beginPath(); c.roundRect(-s / 2 + 6, -s / 2 + 6, s - 12, s * 0.28, 8); c.fill(); c.fillStyle = "#47285c"; c.font = `700 ${s * 0.74}px Mali, sans-serif`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(e.w, 0, s * 0.05); c.restore();
}
// ---------- วงล้อผู้โชคดี (จอครู) ----------
let spun = 0;
const COL = ["#ff9dbb", "#ffd45c", "#8fd3ff", "#9fe3b4", "#c9b0ff", "#ffb98a"];
function paint(cv, names, a, win) {
  const c = cv.getContext("2d"), R = cv.width / 2, n = names.length, st = (Math.PI * 2) / n; c.clearRect(0, 0, R * 2, R * 2); c.save(); c.translate(R, R); c.rotate(a);
  names.forEach((p, i) => { c.save(); c.rotate(i * st); c.fillStyle = win === i ? "#fff" : COL[(i + (n % 6 === 1 && i === n - 1 ? 2 : 0)) % 6]; c.strokeStyle = "#47285c"; c.lineWidth = 5; c.beginPath(); if (n > 1) c.moveTo(0, 0); n > 1 ? c.arc(0, 0, R - 14, -st / 2, st / 2) : c.ellipse(0, 0, R - 14, R - 14, 0, 0, Math.PI * 2); if (n > 1) c.closePath(); c.fill(); c.stroke(); let z = Math.min(54, Math.max(24, (R * st) / 1.9)), t = p.name; const wide = () => { c.font = `700 ${z}px Mali, sans-serif`; return c.measureText(t).width > R * 0.66; }; while (wide() && z > 26) z -= 2; while (wide() && [...t].length > 2) t = [...t].slice(0, -2).join("") + "…"; c.fillStyle = "#47285c"; c.textAlign = "right"; c.textBaseline = "middle"; c.fillText(t, R - (win === i ? 74 : 38), 2); c.restore(); });
  c.fillStyle = "#fff"; c.strokeStyle = "#47285c"; c.lineWidth = 8; c.beginPath(); c.arc(0, 0, R * 0.16, 0, 7); c.fill(); c.stroke(); c.restore();
}
// ของรางวัล: [รูป, หัวข้อ, รายละเอียด]
const giftOf = (g) => g.k === "gold" ? [item("gold"), `ได้ ${g.n} เหรียญ`, `พร้อมพลังอีก ${g.xp}`] : g.k === "item" ? [g.items.map((x) => item(x)).join(""), `ได้ไอเทม ${g.items.length} ชิ้น`, g.items.map((x) => `<b>${ITEM[x][0]}</b> ${ITEM[x][1]}`).join("<br>")] : [item(g.icon), `ได้สกิล ${g.name}`, g.text];
const giftBox = (g) => { const [pic, h, t] = giftOf(g); return `<div class="cb-gift k-${g.k}"><div class="cb-pic">${pic}</div><p><b>${h}</b><span>${t}</span></p></div>`; };
const OPEN = 900; // ให้เห็นชื่อก่อน แล้วรางวัลค่อยเด้ง ต้องตรงกับ animation-delay ของ .cb-gift
export function drawWheel(o, m, p) {
  const w = m.names[m.win], st = (Math.PI * 2) / m.names.length, to = -Math.PI / 2 - m.win * st, done = m.step === "done", id = ++spun; o.className = "hold bg-world cb-wheel";
  o.innerHTML = `<div class="hold-in cb-wh"><div class="cb-disc"><canvas width="900" height="900" role="img" aria-label="วงล้อรายชื่อนักเรียน"></canvas><i></i></div><div class="cb-side">${done ? `<div class="cb-win pop">${heroImg(w.hero)}<p><small>ผู้โชคดีคือ</small><b>${esc(w.name)}</b></p></div>${m.gift ? giftBox(m.gift) : ""}` : `<div class="say">${panda("wave", "bob")}<div class="bubble"><h2>ใครจะเป็นผู้โชคดี</h2><p>ลุ้นแต้ม สกิล ไอเทม</p>${m.on > m.names.length ? `<p>สุ่มจากทั้งห้อง ${m.on} คน แสดงบนวงล้อ ${m.names.length} คน</p>` : `<p>สุ่มจาก ${m.on} คน</p>`}</div></div>`}<div class="row hold-row">${done ? '<button class="btn" data-w="wheel">หมุนอีกครั้ง</button>' : ""}<button class="btn plain" data-w="resume">${done ? "เล่นต่อ" : "ยกเลิก"}</button></div></div></div>`;
  $$("[data-w]", o).forEach((b) => (b.onclick = () => p(b.dataset.w))); const cv = $("canvas", o);
  if (done) { paint(cv, m.names, to, m.win); sound.win(); FX.confetti(120); FX.burst($(".cb-win", o), "star", 40); setTimeout(() => { const g = $(".cb-gift", o); if (id === spun && g?.isConnected) { sound.coin(5); FX.burst(g, m.gift.k === "gold" ? "coin" : "star", 50); } }, OPEN); return; }
  const T = Math.max(300, m.ms - 500), t0 = performance.now(), from = to - Math.PI * 2 * (calm() ? 0 : 7), jit = (Math.random() - 0.5) * st * 0.6; let last = -1; const f = () => { if (id !== spun || !cv.isConnected) return; const q = Math.min(1, (performance.now() - t0) / T), a = from + (to + jit - from) * (1 - (1 - q) ** 3.4), k = Math.floor((a - st / 2) / st); paint(cv, m.names, a); if (k !== last) { last = k; if (q < 0.985) sound.tick(); } if (q < 1) requestAnimationFrame(f); }; f();
}
export const wheelMe = (m, put) => {
  if (m.step === "spin") return put(panda("wave", "bob"), "ครูกำลังหมุนวงล้อ", "<p>มองจอหน้าห้อง ใครจะได้แต้ม สกิล หรือไอเทม</p>"); const g = m.gift ? giftBox(m.gift) : "";
  if (!m.you) return put(m.who ? heroImg(m.who.hero, "bob") : panda("point"), m.who ? `ผู้โชคดีคือ ${esc(m.who.name)}` : "ได้ผู้โชคดีแล้ว", g);
  put(heroImg(m.who.hero, "bob"), "คุณคือผู้โชคดี!", g); sound.win(); navigator.vibrate?.([80, 50, 80, 50, 200]); FX.burst($("#r-over .p-wrap>img"), "star", 40); setTimeout(() => { const e = $("#r-over .cb-gift"); if (e) { sound.coin(5); FX.burst(e, m.gift.k === "gold" ? "coin" : "star", 40); } }, OPEN);
};
