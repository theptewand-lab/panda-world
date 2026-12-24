export { Live } from "./p2p.js";
export const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const P = {
  paw: '<ellipse cx="12" cy="16" rx="6" ry="5"/><circle cx="4.6" cy="10.4" r="2.6"/><circle cx="9.4" cy="5.8" r="2.8"/><circle cx="14.9" cy="5.8" r="2.8"/><circle cx="19.5" cy="10.4" r="2.6"/>',
  star: '<path d="M12 1.8l3 6.6 7.2.8-5.4 4.8 1.5 7.1L12 17.500l-6.300 3.600 1.500-7.100L1.800 9.200l7.200-.8z"/>',
  leaf: '<path d="M3 21C2 10 9 3 21 3c1 12-6 19-15 16l6-7-7.500 8z"/>',
  heart: '<path d="M12 21C4 15 1.500 11.500 1.500 7.600 1.500 4.500 3.900 2.500 6.600 2.500c2.200 0 4.200 1.200 5.400 3.300 1.200-2.100 3.200-3.300 5.400-3.300 2.700 0 5.100 2 5.100 5.100C22.500 11.500 20 15 12 21z"/>',
  drop: '<path d="M12 1.500c5 6.500 7.500 10 7.500 13.300a7.500 7.500 0 0 1-15 0C4.500 11.500 7 8 12 1.500z"/>',
};
export const icon = (n) => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${P[n]}</svg>`;
export const MARK = ["star", "drop", "paw", "leaf"];
export const HERO = {
  knight: ["อัศวินชิบะ", "เริ่มเกมพร้อมโล่หนึ่งอัน"], mage: ["จอมเวทเหมียว", "ตอบเร็ว ได้พลังมากขึ้น"],
  archer: ["นักธนูจิ้งจอก", "ตอบถูกติดกัน ได้พลังมากขึ้น"], healer: ["นักบวชกระต่าย", "ตอบถูกแล้วได้ช่วยเพื่อน"],
  hunter: ["นักล่าสมบัติแรคคูน", "ได้เหรียญมากกว่าคนอื่น"], alchemist: ["นักปรุงยาเพนกวิน", "เริ่มเกมพร้อมพลังจากยาวิเศษ"],
  tamer: ["แฮมสเตอร์คู่หูมังกร", "มังกรน้อยอาจช่วยเพิ่มพลัง"], bard: ["กวีลูกเป็ด", "ตอบผิดแล้วสตรีคไม่หายหมด"],
};
export const STAGE = {
  forest: ["ป่าไผ่เห็ดยักษ์", "เยลลี่หัวเห็ด", "slime"], cave: ["ถ้ำคริสตัล", "โกเลมคริสตัล", "golem"],
  sky: ["หมู่เกาะลอยฟ้า", "เมฆจอมซน", "cloud"], castle: ["ปราสาทมังกร", "มังกรตุ้ยนุ้ย", "dragon"],
};
export const heroImg = (h, c = "") => `<img class="sprite ${c}" src="./img/hero-${h}.webp" alt="${HERO[h]?.[0] ?? ""}">`;
export const panda = (p, c = "") => `<img class="sprite ${c}" src="./img/panda-${p}.webp" alt="Teacher Athens">`;
export const monster = (s, c = "") => `<img class="sprite ${c}" src="./img/mon-${STAGE[s][2]}.webp" alt="${STAGE[s][1]}">`;
export const item = (n, c = "") => `<img class="sprite ${c}" src="./img/item-${n}.webp" alt="">`;
export const LOOT = { gold: (b) => `ได้ ${b.v} เหรียญ`, jackpot: (b) => `หีบใหญ่! ได้ ${b.v} เหรียญ`, sword: () => "ดาบวิเศษ พลังโจมตี +15%", potion: () => "ยาวิเศษ เติมหัวใจ", shield: () => "โล่ กันพลาดได้หนึ่งครั้ง", gift: (b) => b.to ? `แบ่งสมบัติกับ ${esc(b.to)} คนละ ${b.v} เหรียญ` : `ได้ ${b.v} เหรียญ`, mimic: (b) => `หีบจอมซนงับไป ${b.v} เหรียญ` };
export const lootImg = (k) => item(k === "jackpot" ? "gold" : k);
export const hearts = (n) => `<span class="hearts" role="img" aria-label="หัวใจ ${n} ดวง">${Array.from({ length: Math.max(5, n) }, (_, i) => `<span class="${i < n ? "" : "off"}">${icon("heart")}</span>`).join("")}</span>`;
export const answers = (q) => q.choices.map((c, i) => ({ c, i }));
export function toast(t) { $(".toast")?.remove(); const d = document.createElement("div"); d.className = "toast"; d.setAttribute("role", "status"); d.textContent = t; document.body.append(d); setTimeout(() => d.remove(), 3500); }

// เชื่อมต่อสดและต่อใหม่เองเมื่อเน็ตหลุด
class ServerLive {
  constructor(hello, on) { this.hello = hello; this.on = on; this.tries = 0; this.open(); this.beat = setInterval(() => this.send({ t: "ping" }), 20000);
    document.addEventListener("visibilitychange", () => { if (!document.hidden && this.ws.readyState > 1 && !this.dead) { clearTimeout(this.re); this.open(); } }); }
  open() {
    const ws = (this.ws = new WebSocket(`${location.protocol === "https:" ? "wss" : "ws"}://${location.host}/api/ws`));
    ws.onopen = () => { this.tries = 0; ws.send(JSON.stringify(this.hello())); };
    ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.t !== "pong") this.on(m); };
    ws.onclose = (e) => { if (this.dead || ws !== this.ws) return; if (e.code >= 4001 && e.code <= 4003) { this.stop(); return this.on({ t: "closed", code: e.code }); } this.on({ t: "offline" }); this.re = setTimeout(() => this.open(), e.code === 1012 ? 200 : Math.min(8000, 800 * 2 ** this.tries++)); };
  }
  send(m) { if (this.ws.readyState === 1) this.ws.send(JSON.stringify(m)); }
  stop() { this.dead = true; clearInterval(this.beat); clearTimeout(this.re); this.ws.close(); }
}

// แถบเวลา
let raf; export function runTimer(el, left, total, tick) {
  cancelAnimationFrame(raf); const end = performance.now() + left; let last = 99;
  (function f() { if (!el?.isConnected) return; const r = Math.max(0, end - performance.now()); el.style.transform = `scaleX(${Math.min(1, r / total)})`; const s = Math.ceil(r / 1000); if (s !== last) { last = s; tick?.(s); } if (r) raf = requestAnimationFrame(f); })();
}

// เสียงสร้างจากโค้ดทั้งหมด ไม่มีไฟล์เพลง
let ac, muted = false, loop; const note = (f, at, d = .16, v = .12, type = "triangle") => { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(v, at); g.gain.exponentialRampToValueAtTime(.0008, at + d); o.connect(g).connect(ac.destination); o.start(at); o.stop(at + d); };
const seq = (fs, gap, ...a) => { if (muted || ac?.state !== "running") return; fs.forEach((f, i) => f && note(f, ac.currentTime + .03 + i * gap, ...a)); };
export const sound = {
  unlock() { try { ac ??= new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); } catch {} },
  mute(v) { muted = v; if (v) this.music(false); }, get muted() { return muted; },
  good() { seq([523, 659, 784, 1047], .09, .25); }, bad() { seq([330, 262], .16, .3, .1, "sine"); }, tick() { seq([880], 0, .06, .08); }, chest() { seq([392, 523, 659, 784, 1047, 1319], .07, .3); }, join() { seq([659, 880], .08); }, hit() { seq([180, 120], .07, .2, .2, "square"); }, win() { seq([523, 523, 523, 698, 880, 784, 880, 1047], .14, .4, .14); },
  music(on, fast) { clearInterval(loop); if (!on || muted) return; const M = [523, 0, 659, 784, 0, 659, 880, 0, 784, 0, 659, 523, 587, 0, 659, 0], B = [131, 196, 175, 196]; let i = 0; const step = fast ? 170 : 220;
    loop = setInterval(() => { if (muted || ac?.state !== "running") return; const f = M[i % 16]; if (f) note(f, ac.currentTime, .22, .045); if (i % 4 === 0) note(B[(i / 4) % 4], ac.currentTime, .4, .08, "sine"); i++; }, step); },
};
