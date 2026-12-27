// เอฟเฟกต์ใหญ่ของมินิเกม ใช้ทั้งจอครูและมือถือ: ระเบิด กระจกแตก ลำแสง น้ำกระเซ็น พลุ สายฟ้า และป้ายประกาศ
import { esc, heroImg } from "./common.js?v=8286ce4af6";
import { calm } from "./fx.js?v=8286ce4af6";
let cv, cx, P = [], raf = 0, last = 0, amb = null, drip = 0, bans = [], ban = false, timers = [], lit = 0;
const R = (a, b) => a + Math.random() * (b - a), one = (a) => a[(Math.random() * a.length) | 0], INK = "#47285c", MAX = 520;
const mid = (el) => { const b = el?.getBoundingClientRect?.(); return b && b.width ? [b.left + b.width / 2, b.top + b.height / 2, b.width, b.height] : [innerWidth / 2, innerHeight / 2, 120, 120]; };
const DRAW = {
  // ควันและไฟเป็นก้อนกลมขอบเข้ม เข้ากับลายเส้นของเกม
  fire(c, p, t) { const r = p.r * (0.5 + t * 1.1); c.fillStyle = t < 0.25 ? "#fff6c9" : t < 0.5 ? "#ffd45c" : t < 0.75 ? "#ff8a3c" : "#e0264a"; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill(); },
  smoke(c, p, t) { c.globalAlpha *= 0.55; c.fillStyle = p.c || "#5c4a78"; c.beginPath(); c.arc(0, 0, p.r * (0.6 + t), 0, 7); c.fill(); },
  ring(c, p, t) { const e = 1 - (1 - t) ** 3; c.lineWidth = p.w * (1 - t) + 1; c.strokeStyle = p.c; c.beginPath(); c.ellipse(0, 0, p.r * e, p.r * e * (p.q || 1), 0, 0, 7); c.stroke(); },
  spark(c, p) { const v = Math.hypot(p.vx, p.vy), l = Math.min(44, v * 0.055) + 4; c.rotate(Math.atan2(p.vy, p.vx)); c.lineCap = "round"; c.lineWidth = p.r + 3; c.strokeStyle = INK; c.beginPath(); c.moveTo(-l, 0); c.lineTo(0, 0); c.stroke(); c.lineWidth = p.r; c.strokeStyle = p.c; c.stroke(); },
  shard(c, p) { c.rotate(p.a); c.scale(1, Math.cos(p.a * 1.6)); c.beginPath(); p.pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fillStyle = p.c; c.fill(); c.lineWidth = 2.5; c.strokeStyle = "#fff"; c.stroke(); },
  drop(c, p) { c.rotate(Math.atan2(p.vy, p.vx)); c.fillStyle = p.c; c.beginPath(); c.ellipse(0, 0, p.r * 1.5, p.r * 0.8, 0, 0, 7); c.fill(); c.lineWidth = 2; c.strokeStyle = "#fff"; c.stroke(); },
  bub(c, p) { c.lineWidth = 2.5; c.strokeStyle = "#ffffffcc"; c.fillStyle = "#ffffff30"; c.beginPath(); c.arc(Math.sin(p.a) * 8, 0, p.r, 0, 7); c.fill(); c.stroke(); },
  leaf(c, p) { c.rotate(p.a); c.scale(1, 0.35 + Math.abs(Math.cos(p.a)) * 0.65); c.fillStyle = p.c; c.beginPath(); c.moveTo(-p.r, 0); c.quadraticCurveTo(0, -p.r, p.r, 0); c.quadraticCurveTo(0, p.r, -p.r, 0); c.fill(); c.lineWidth = 1.5; c.strokeStyle = INK; c.stroke(); },
  star(c, p) { c.rotate(p.a); c.fillStyle = p.c; c.beginPath(); for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4, q = i % 2 ? p.r * 0.3 : p.r; c.lineTo(Math.cos(a) * q, Math.sin(a) * q); } c.closePath(); c.fill(); },
  coin(c, p) { c.scale(Math.max(0.15, Math.abs(Math.cos(p.a))), 1); c.fillStyle = "#ffc93d"; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.arc(0, 0, p.r, 0, 7); c.fill(); c.stroke(); },
  beam(c, p, t) { const w = p.r * Math.sin(Math.min(1, t * 1.4) * Math.PI) ** 0.6, g = c.createLinearGradient(-w, 0, w, 0); g.addColorStop(0, "#fff0"); g.addColorStop(0.3, p.c); g.addColorStop(0.5, "#fff"); g.addColorStop(0.7, p.c); g.addColorStop(1, "#fff0"); c.globalAlpha *= 0.85; c.fillStyle = g; c.fillRect(-w, -innerHeight * 1.5, w * 2, innerHeight * 1.5 + 14); },
  bolt(c, p, t) { if (t > 0.35 && t < 0.5) return; c.lineJoin = "round"; for (const [w, k] of [[16, INK], [11, "#ffd45c"], [4, "#fff"]]) { c.lineWidth = w; c.strokeStyle = k; c.beginPath(); p.pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); } },
};
// บรรยากาศประจำเกมบนจอครู ปล่อยทีละชิ้นเบา ๆ
const AMB = {
  bridge: () => ({ k: "spark", x: R(0, innerWidth), y: -10, vx: -160, vy: R(520, 760), r: 2, c: "#bfe4ff", life: 1.6 }), bomb: () => ({ k: "fire", x: R(0, innerWidth), y: innerHeight + 10, vx: R(-20, 20), vy: R(-190, -80), r: R(2, 6), life: R(1.6, 3) }),
  escape: () => ({ k: "star", x: R(0, innerWidth), y: R(0, innerHeight), vx: 0, vy: -14, r: R(4, 9), s: 1.5, c: "#ffe89a", life: 1.8 }), detect: () => ({ k: "smoke", x: R(0, innerWidth), y: innerHeight + 30, vx: R(-26, 26), vy: R(-46, -20), r: R(20, 50), c: "#ffffff66", life: 4 }),
  land: () => ({ k: "leaf", x: -20, y: R(0, innerHeight * 0.8), vx: R(70, 150), vy: R(10, 50), r: R(6, 11), s: R(1, 3), c: one(["#ff9dbb", "#ffd45c", "#7ddc9a"]), life: 7 }), boat: () => ({ k: "bub", x: R(0, innerWidth), y: innerHeight + 10, vx: 0, vy: R(-120, -50), r: R(4, 13), s: 3, life: R(3, 6) }),
  train: () => ({ k: "leaf", x: innerWidth + 20, y: R(0, innerHeight * 0.7), vx: R(-240, -110), vy: R(10, 60), r: R(6, 11), s: R(2, 5), c: one(["#7ddc9a", "#b5e06b", "#ffd45c"]), life: 7 }), auction: () => ({ k: "star", x: R(0, innerWidth), y: R(0, innerHeight * 0.5), vx: 0, vy: 26, r: R(5, 11), s: 2, c: one(["#ffd45c", "#fff", "#ff9dbb"]), life: 1.5 }),
};
function loop(t) {
  const dt = Math.max(0, Math.min(0.05, (t - last) / 1000 || 0.016)), d = Math.min(1.5, devicePixelRatio || 1), w = innerWidth, h = innerHeight; last = t; if (cv.width !== ((w * d) | 0) || cv.height !== ((h * d) | 0)) { cv.width = w * d; cv.height = h * d; } cx.setTransform(d, 0, 0, d, 0, 0); cx.clearRect(0, 0, w, h);
  if (amb && (drip += dt * amb.v) > 1) { drip %= 1; if (P.length < 160) put([amb.f()]); }
  P = P.filter((p) => p.t < p.life && p.y < h + 80); for (const p of P) { if (p.wait > 0) { p.wait -= dt; continue; } p.t += dt; p.vy += (p.g || 0) * dt; const f = 1 - Math.min(0.9, (p.f || 0) * dt); p.vx *= f; p.vy *= f; p.x += p.vx * dt; p.y += p.vy * dt; p.a += (p.s || 0) * dt; cx.save(); cx.globalAlpha = Math.min(1, (p.life - p.t) * 3, p.soft ? p.t * 3 : 1); cx.translate(p.x, p.y); DRAW[p.k](cx, p, p.t / p.life); cx.restore(); }
  if (P.length || amb) raf = requestAnimationFrame(loop); else { raf = 0; cx.clearRect(0, 0, w, h); }
}
const put = (L) => { for (const p of L) P.push({ vx: 0, vy: 0, a: R(0, 6), t: 0, ...p }); if (P.length > MAX) P.splice(0, P.length - MAX); };
function add(L) { if (calm()) return; if (!cv) { cv = document.createElement("canvas"); cv.className = "cfx"; cv.setAttribute("aria-hidden", "true"); document.body.append(cv); cx = cv.getContext("2d"); } put(L); if (!raf) { last = performance.now(); raf = requestAnimationFrame(loop); } }
const fan = (n, f) => Array.from({ length: n }, (_, i) => f(R(0, 6.283), i));
const later = (f, ms) => timers.push(setTimeout(f, ms));
export const CX = {
  later,
  // แสงวาบต้องจางและเว้นอย่างน้อย 1.2 วิ ทั้งห้องตอบพร้อมกันจะได้ไม่กะพริบรัวหรือบังโจทย์
  flash(c = "#fff", ms = 300) { const now = performance.now(); if (calm() || now < lit) return; lit = now + 1200; const d = document.createElement("div"); d.className = "cx-flash"; d.style.background = c; document.body.append(d); d.animate([{ opacity: 0.38 }, { opacity: 0 }], { duration: ms, easing: "ease-out" }).onfinish = () => d.remove(); },
  boom(el, big = 1) { const [x, y] = mid(el), k = big; if (k >= 1) this.flash("#ffe2a8"); add([{ k: "ring", x, y, r: 260 * k, w: 26, c: "#fff", life: 0.55 }, { k: "ring", x, y, r: 180 * k, w: 18, c: "#ffd45c", life: 0.7, wait: 0.07 }, ...fan(20, (a) => { const v = R(40, 330) * k; return { k: "smoke", x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, f: 2.4, r: R(18, 44) * k, life: R(0.8, 1.5), wait: 0.1 }; }), ...fan(26, (a) => { const v = R(60, 420) * k; return { k: "fire", x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, f: 3, r: R(14, 40) * k, life: R(0.35, 0.8) }; }), ...fan(20, (a) => { const v = R(420, 980) * k; return { k: "spark", x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 700, f: 1, r: R(3, 6), c: one(["#fff6c9", "#ffd45c", "#ff8a3c"]), life: R(0.4, 0.9) }; })]); },
  shards(el, n = 46) { const [x, y, w, h] = mid(el); add([{ k: "ring", x, y, r: w * 0.7, w: 14, c: "#fff", q: h / w, life: 0.5 }, ...fan(n, () => { const r = R(9, 34), px = x + R(-w / 2, w / 2), py = y + R(-h / 2, h / 2); return { k: "shard", x: px, y: py, vx: (px - x) * R(0.8, 2.6), vy: R(-380, 60), g: 1300, r, s: R(-8, 8), pts: [0, 1, 2, 3].slice(0, Math.random() < 0.5 ? 3 : 4).map((i) => { const a = i * 1.6 + R(-0.4, 0.4); return [Math.cos(a) * r * R(0.6, 1), Math.sin(a) * r * R(0.6, 1)]; }), c: one(["#bfeaffd8", "#e6f8ffe0", "#8fd4f7d0"]), life: R(0.9, 1.6) }; })]); },
  pillar(el, c = "#ffd45c") { const [x, y, w, h] = mid(el); add([{ k: "beam", x, y: y + h / 2, r: Math.max(44, Math.min(130, w * 0.6)), c, life: 0.9 }, { k: "ring", x, y: y + h / 2, r: Math.max(90, w), q: 0.3, w: 14, c, life: 0.8 }, ...fan(20, () => ({ k: "star", x: x + R(-w / 2, w / 2), y: y + h / 2, vy: R(-520, -160), r: R(7, 16), s: 4, c: one([c, "#fff"]), life: R(0.7, 1.2) }))]); },
  spray(el, c = ["#ffd45c", "#fff"], n = 24) { const [x, y] = mid(el); add([{ k: "ring", x, y, r: 110, w: 12, c: c[0], life: 0.45 }, ...fan(n, (a) => { const v = R(180, 620); return { k: "spark", x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, f: 2.4, r: R(3, 6), c: one(c), life: R(0.35, 0.7) }; })]); },
  splash(el, n = 22) { const [x, y, w, h] = mid(el); add(fan(n, () => ({ k: "drop", x: x - w * R(0.1, 0.5), y: y + h * 0.3, vx: R(-420, 60), vy: R(-480, -120), g: 1100, r: R(5, 12), c: one(["#bfeaff", "#7fd0f5"]), life: R(0.6, 1), wait: R(0, 1.1) }))); },
  steam(el, n = 8) { const [x, y, w, h] = mid(el); add(fan(n, () => ({ k: "smoke", x, y: y - h / 2, vx: R(-70, -20), vy: R(-90, -40), f: 0.7, r: R(12, 24), c: "#ffffff", life: R(0.9, 1.6), wait: R(0, 0.6) }))); },
  coins(a, b, n = 14) { const [x, y] = mid(a), [u, v] = mid(b); add(fan(n, (_, i) => { const T = R(0.55, 0.85), g = 1500; return { k: "coin", x, y, vx: (u - x) / T, vy: (v - y) / T - (g * T) / 2, g, s: 11, r: R(9, 15), life: T, wait: i * 0.045 }; })); },
  works(n = 6) { for (let i = 0; i < n; i++) { const x = R(innerWidth * 0.12, innerWidth * 0.88), y = R(innerHeight * 0.1, innerHeight * 0.45), c = one([["#ff86ad", "#fff"], ["#ffd45c", "#fff"], ["#5fc9f3", "#fff"], ["#7ddc9a", "#fff6c9"], ["#b79aff", "#fff"]]), w = i * 0.32; add([{ k: "ring", x, y, r: 90, w: 10, c: c[0], life: 0.5, wait: w }, ...fan(30, (a, j) => { const v = j % 2 ? 330 : 210; return { k: "spark", x, y, vx: Math.cos((j / 30) * 6.283) * v, vy: Math.sin((j / 30) * 6.283) * v, g: 210, f: 1.3, r: 4, c: c[j % 2], life: R(0.8, 1.2), wait: w }; })]); } },
  bolt(el) { const [x, y] = mid(el), pts = [[0, 0]]; for (let q = -46; q > -y - 40; q -= 52) pts.push([R(-34, 34), q]); this.flash("#fff7c8", 260); add([{ k: "bolt", x, y, pts, life: 0.45 }]); this.spray(el, ["#ffd45c", "#fff"], 18); },
  lines(n = 40) { add(fan(n, () => ({ k: "spark", x: R(0, innerWidth), y: R(0, innerHeight), vx: -1500, r: R(2, 5), c: "#ffffffcc", life: R(0.25, 0.5), wait: R(0, 0.5) }))); },
  ambient(id) { if (!AMB[id] || calm()) return void (amb = null); amb = { f: AMB[id], v: id === "bridge" ? 26 : id === "detect" ? 2 : 7 }; add([]); },
  // ป้ายประกาศคาดกลางจอ ต่อคิวไม่เกิน 2 ใบ
  banner(m) { if (bans.length < 2) bans.push(m); if (!ban) this.next(); },
  next() {
    const m = bans.shift(), box = document.getElementById("cp"); if (!m || !box) { ban = false; return; } ban = true; const d = document.createElement("div"); d.className = `cx-ban ${m.k || ""}`; d.setAttribute("role", "status"); d.innerHTML = `<i aria-hidden="true"></i><div>${m.hero ? heroImg(m.hero) : m.ic ? `<em aria-hidden="true">${m.ic}</em>` : ""}<p><b>${esc(m.title)}</b>${m.sub ? `<span>${esc(m.sub)}</span>` : ""}</p></div>`; box.append(d);
    later(() => { d.classList.add("out"); later(() => { d.remove(); this.next(); }, 300); }, m.ms || 1700);
  },
  clear() { timers.forEach(clearTimeout); timers = []; P = []; amb = null; bans = []; ban = false; document.querySelectorAll(".cx-ban,.cx-flash").forEach((e) => e.remove()); },
};
