// เอฟเฟกต์ทั้งจอ: เหรียญ ดาว กระดาษสี จอสั่น ตัวเลขวิ่ง
export const calm = () => matchMedia("(prefers-reduced-motion:reduce)").matches;
let cv, cx, parts = [], raf = 0, last = 0;
const COL = ["#ff86ad", "#ffd45c", "#5fc9f3", "#7ddc9a", "#b79aff", "#ff9d5c"], R = (a, b) => a + Math.random() * (b - a);
function star(c, r) { c.beginPath(); for (let i = 0; i < 10; i++) { const a = (i * Math.PI) / 5 - Math.PI / 2, q = i % 2 ? r * 0.45 : r; c.lineTo(Math.cos(a) * q, Math.sin(a) * q); } c.closePath(); }
export function piece(c, p) {
  c.lineWidth = Math.max(1.5, p.r * 0.16); c.strokeStyle = "#47285c";
  if (p.k === "coin") { c.scale(Math.max(0.15, Math.abs(Math.cos(p.a * 1.7))), 1); c.fillStyle = "#ffc93d"; c.beginPath(); c.arc(0, 0, p.r, 0, 7); c.fill(); c.stroke(); c.fillStyle = "#fff3b8"; c.beginPath(); c.arc(0, 0, p.r * 0.45, 0, 7); c.fill(); }
  else if (p.k === "star") { c.rotate(p.a); c.fillStyle = p.c; star(c, p.r); c.fill(); c.stroke(); }
  else if (p.k === "gift") { c.rotate(Math.sin(p.a) * 0.5); const r = p.r; c.fillStyle = p.c; c.fillRect(-r, -r * 0.7, r * 2, r * 1.7); c.strokeRect(-r, -r * 0.7, r * 2, r * 1.7); c.fillStyle = "#fff"; c.fillRect(-r * 0.2, -r * 0.7, r * 0.4, r * 1.7); c.fillStyle = "#ffd45c"; for (const d of [-1, 1]) { c.beginPath(); c.ellipse(d * r * 0.42, -r * 0.98, r * 0.42, r * 0.26, d * 0.5, 0, 7); c.fill(); c.stroke(); } }
  else { c.rotate(p.a); c.scale(1, Math.cos(p.a * 2)); c.fillStyle = p.c; c.fillRect(-p.r, -p.r * 0.6, p.r * 2, p.r * 1.2); }
}
function loop(t) {
  const dt = Math.max(0, Math.min(0.05, (t - last) / 1000 || 0.016)), d = Math.min(2, devicePixelRatio || 1); last = t; const w = innerWidth, h = innerHeight; if (cv.width !== (w * d | 0)) { cv.width = w * d; cv.height = h * d; } cx.setTransform(d, 0, 0, d, 0, 0); cx.clearRect(0, 0, w, h);
  parts = parts.filter((p) => (p.life -= dt) > 0 && p.y < h + 40); for (const p of parts) { if (p.wait > 0) { p.wait -= dt; p.life += dt; continue; } p.vy += p.g * dt; p.vx *= 1 - p.f * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.s * dt; cx.save(); cx.globalAlpha = Math.min(1, p.life * 3); cx.translate(p.x, p.y); piece(cx, p); cx.restore(); }
  if (parts.length) raf = requestAnimationFrame(loop); else { raf = 0; cx.clearRect(0, 0, w, h); }
}
function add(list) { if (calm()) return; if (!cv) { cv = document.createElement("canvas"); cv.className = "fx"; cv.setAttribute("aria-hidden", "true"); document.body.append(cv); cx = cv.getContext("2d"); } parts.push(...list); if (parts.length > 420) parts.splice(0, parts.length - 420); if (!raf) { last = performance.now(); raf = requestAnimationFrame(loop); } }
export const FX = {
  burst(el, k = "coin", n = 26) { const b = el?.getBoundingClientRect?.() ?? { left: innerWidth / 2, top: innerHeight / 3, width: 0, height: 0 }, x = b.left + b.width / 2, y = b.top + b.height / 2; add(Array.from({ length: n }, () => { const a = R(-Math.PI, 0), v = R(180, 620); return { k: k === "mix" ? (Math.random() < 0.5 ? "coin" : "star") : k, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 1100, f: 0.6, r: R(6, 13), a: R(0, 6), s: R(-9, 9), c: COL[(Math.random() * 6) | 0], life: R(0.9, 1.7) }; })); },
  confetti(n = 170) { add(Array.from({ length: n }, () => ({ k: Math.random() < 0.2 ? "star" : "paper", x: R(0, innerWidth), y: R(-260, -20), vx: R(-70, 70), vy: R(60, 260), g: 170, f: 0.8, r: R(6, 12), a: R(0, 6), s: R(-6, 6), c: COL[(Math.random() * 6) | 0], life: R(3, 5.5), wait: R(0, 1.4) }))); },
  // ของร่วงจากฟ้าทั้งจอ ตอนเริ่มเหตุการณ์หีบตกจากฟ้า
  rain(n = 60) { add(Array.from({ length: n }, () => ({ k: Math.random() < 0.6 ? "star" : "coin", x: R(0, innerWidth), y: R(-120, -20), vx: R(-30, 30), vy: R(260, 560), g: 500, f: 0.2, r: R(6, 14), a: R(0, 6), s: R(-7, 7), c: COL[(Math.random() * 6) | 0], life: R(1.6, 2.6), wait: R(0, 1.2) }))); },
  coins(n = 120) { add(Array.from({ length: n }, () => ({ k: "coin", x: R(0, innerWidth), y: R(-160, -20), vx: R(-20, 20), vy: R(320, 720), g: 700, f: 0.1, r: R(9, 21), a: R(0, 6), s: R(-9, 9), c: "", life: R(1.8, 2.8), wait: R(0, 1.3) }))); },
  gifts(n = 50) { add(Array.from({ length: n }, () => { const l = Math.random() < 0.5; return { k: Math.random() < 0.6 ? "gift" : "star", x: l ? -10 : innerWidth + 10, y: R(innerHeight * 0.45, innerHeight), vx: (l ? 1 : -1) * R(180, 780), vy: R(-980, -420), g: 900, f: 0.35, r: R(10, 19), a: R(0, 6), s: R(-6, 6), c: ["#ff86ad", "#b79aff", "#5fc9f3", "#7ddc9a"][(Math.random() * 4) | 0], life: R(1.8, 2.8), wait: R(0, 0.5) }; })); },
  clear() { parts = []; },
  shake(el, big) { if (!el || calm()) return; el.classList.remove("shake", "shake-big"); void el.offsetWidth; el.classList.add(big ? "shake-big" : "shake"); setTimeout(() => el.classList.remove("shake", "shake-big"), 650); },
  count(el, to, ms = 700) { if (!el) return; if (calm()) return void (el.textContent = to); const t0 = performance.now(), f = (t) => { const k = Math.min(1, (t - t0) / ms); el.textContent = Math.round(to * (1 - (1 - k) ** 3)); if (k < 1 && el.isConnected) requestAnimationFrame(f); }; requestAnimationFrame(f); },
};
