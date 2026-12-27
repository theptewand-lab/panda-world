export { Live } from "./p2p.js?v=83ff6e9e11";
export const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const P = {
  paw: '<ellipse cx="12" cy="16" rx="6" ry="5"/><circle cx="4.6" cy="10.4" r="2.6"/><circle cx="9.4" cy="5.8" r="2.8"/><circle cx="14.9" cy="5.8" r="2.8"/><circle cx="19.5" cy="10.4" r="2.6"/>',
  star: '<path d="M12 1.8l3 6.6 7.2.8-5.4 4.8 1.5 7.1L12 17.500l-6.300 3.600 1.500-7.100L1.800 9.200l7.200-.8z"/>',
  leaf: '<path d="M3 21C2 10 9 3 21 3c1 12-6 19-15 16l6-7-7.500 8z"/>',
  heart: '<path d="M12 21C4 15 1.500 11.500 1.500 7.600 1.500 4.500 3.900 2.500 6.600 2.500c2.200 0 4.200 1.200 5.400 3.300 1.200-2.100 3.200-3.300 5.400-3.300 2.700 0 5.100 2 5.100 5.100C22.500 11.500 20 15 12 21z"/>',
  mic: '<path d="M12 2a3.500 3.500 0 0 0-3.500 3.500v6a3.500 3.500 0 0 0 7 0v-6A3.500 3.500 0 0 0 12 2zM5 10.500a1 1 0 0 1 2 0v1a5 5 0 0 0 10 0v-1a1 1 0 0 1 2 0v1a7 7 0 0 1-6 6.900V20.500h2.500a1 1 0 0 1 0 2h-7a1 1 0 0 1 0-2H11v-2.100a7 7 0 0 1-6-6.900z"/>',
  drop: '<path d="M12 1.500c5 6.500 7.500 10 7.500 13.300a7.500 7.500 0 0 1-15 0C4.500 11.500 7 8 12 1.500z"/>',
};
export const icon = (n) => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${P[n]}</svg>`;
export const MARK = ["star", "drop", "paw", "leaf"];
export const HUE = ["สีแดง รูปดาว", "สีน้ำเงิน รูปหยดน้ำ", "สีเหลือง รูปอุ้งเท้า", "สีเขียว รูปใบไม้"];
export const HERO = {
  knight: ["อัศวินชิบะ", "เริ่มเกมพร้อมโล่หนึ่งอัน"], mage: ["จอมเวทเหมียว", "ตอบเร็ว ได้พลังมากขึ้น"],
  archer: ["นักธนูจิ้งจอก", "ตอบถูกติดกัน ได้พลังมากขึ้น"], healer: ["นักบวชกระต่าย", "ตอบถูกแล้วได้ช่วยเพื่อน"],
  hunter: ["นักล่าสมบัติแรคคูน", "ได้เหรียญมากกว่าคนอื่น"], alchemist: ["นักปรุงยาเพนกวิน", "เริ่มเกมพร้อมพลังจากยาวิเศษ"],
  tamer: ["แฮมสเตอร์คู่หูมังกร", "มังกรน้อยอาจช่วยเพิ่มพลัง"], bard: ["กวีลูกเป็ด", "ตอบผิดแล้วสตรีคไม่หายหมด"],
  ninja: ["นินจาแพนด้าแดง", "ว่องไวกว่าคนอื่น"], pirate: ["โจรสลัดนาก", "เปิดหีบได้เหรียญมากขึ้น"], inventor: ["นักประดิษฐ์โคอาล่า", "เริ่มเกมพร้อมไอเทมหนึ่งชิ้น"], fairy: ["นางฟ้ากวางน้อย", "โชคดี ไม่เจอหีบเปล่าหรือหีบจอมซน"],
  samurai: ["ซามูไรลูกเสือ", "พลังแรง ดวลชนะได้เหรียญเพิ่ม"], chrono: ["จอมเวทนกฮูก", "ไม่ต้องรีบ ตอบถูกก็ได้พลังเต็ม"], chef: ["เชฟหมูน้อย", "ตอบถูกได้เหรียญเพิ่มทุกข้อ"], frost: ["เจ้าหญิงแมวน้ำ", "ตอบผิดไม่เสียเหรียญ"],
};
export const STAGE = {
  forest: ["ป่าไผ่เห็ดยักษ์", "เยลลี่หัวเห็ด", "slime"], cave: ["ถ้ำคริสตัล", "โกเลมคริสตัล", "golem"],
  sky: ["หมู่เกาะลอยฟ้า", "เมฆจอมซน", "cloud"], castle: ["ปราสาทมังกร", "มังกรตุ้ยนุ้ย", "dragon"],
  sea: ["อาณาจักรใต้ทะเล", "หมึกกะลาสี", "octopus"], candy: ["เมืองขนมหวาน", "หมีเยลลี่", "gummy"],
};
// ชื่อเกมและเครดิตผู้สร้าง ใช้ร่วมกันทุกหน้า
export const LOGO = "<small>Teacher Athens</small> the Panda World <em>Adventure</em>";
export const CREDIT = '<p class="credit"><span>สร้างโดย <b>คุณครูเทพเทวัญ ดวงดี (ครูเอเธนส์)</b></span> <span>ครูชำนาญการพิเศษ โรงเรียนผดุงนารี</span></p>';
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
const CH = { C: [60, 64, 67], Am: [57, 60, 64], F: [57, 60, 65], G: [59, 62, 67], Em: [59, 64, 67], Dm: [57, 62, 65] };
const TUNE = {
  lobby: { bpm: 116, chords: [CH.C, CH.Am, CH.F, CH.G, CH.C, CH.Em, CH.F, CH.G], tune: [76, 0, 79, 0, 84, 0, 79, 76, 72, 0, 76, 0, 81, 0, 0, 79, 77, 0, 81, 0, 84, 81, 0, 77, 79, 0, 74, 0, 79, 0, 0, 0, 76, 0, 79, 0, 84, 0, 86, 88, 86, 0, 83, 0, 79, 0, 0, 76, 77, 79, 81, 0, 84, 0, 81, 0, 79, 0, 83, 0, 84, 0, 0, 0] },
  boss: { bpm: 168, chords: [CH.Am, CH.Am, CH.F, CH.F, CH.Dm, CH.Dm, CH.Em, CH.Em], tune: [69, 69, 0, 69, 72, 0, 71, 0, 69, 69, 0, 76, 75, 0, 72, 0, 65, 65, 0, 65, 69, 0, 72, 0, 77, 0, 76, 0, 72, 0, 69, 0, 62, 62, 0, 62, 65, 0, 69, 0, 74, 0, 72, 0, 69, 0, 65, 0, 64, 64, 0, 64, 68, 0, 71, 0, 76, 0, 75, 0, 76, 0, 80, 0] },
  play: { bpm: 140, chords: [CH.Am, CH.F, CH.C, CH.G, CH.Am, CH.Dm, CH.F, CH.G], tune: [69, 0, 72, 76, 0, 72, 69, 0, 72, 0, 77, 0, 76, 0, 72, 0, 67, 0, 72, 76, 0, 79, 76, 0, 74, 0, 71, 0, 74, 0, 0, 0, 69, 0, 72, 76, 0, 81, 0, 79, 77, 0, 74, 0, 77, 0, 74, 0, 72, 0, 77, 81, 0, 77, 72, 0, 71, 74, 79, 0, 83, 0, 0, 0] },
};
TUNE.fever = { ...TUNE.play, bpm: 178 };
let ac, muted = false, loop, bus, noise, track = ""; const note = (f, at, d = .16, v = .12, type = "triangle") => { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(v, at); g.gain.exponentialRampToValueAtTime(.0008, at + d); o.connect(g).connect(ac.destination); o.start(at); o.stop(at + d); };
const seq = (fs, gap, ...a) => { if (muted || ac?.state !== "running") return; fs.forEach((f, i) => f && note(f, ac.currentTime + .03 + i * gap, ...a)); };
const hiss = (d, v, f0, f1) => { if (muted || ac?.state !== "running") return; const n = Math.ceil(ac.sampleRate * d), b = ac.createBuffer(1, n, ac.sampleRate), x = b.getChannelData(0); for (let i = 0; i < n; i++) x[i] = Math.random() * 2 - 1; const s = ac.createBufferSource(), q = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime; s.buffer = b; q.type = "bandpass"; q.Q.value = .8; q.frequency.setValueAtTime(f0, t); q.frequency.exponentialRampToValueAtTime(f1, t + d); g.gain.setValueAtTime(v * 2, t); g.gain.exponentialRampToValueAtTime(.0006, t + d); s.connect(q).connect(g).connect(ac.destination); s.start(t); };
export const npcImg = (n, c = "") => `<img class="sprite ${c}" src="./img/npc-${n}.webp" alt="">`;
export const sound = { hot: false,
  unlock() { try { ac ??= new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); } catch {} },
  mute(v) { muted = v; if (v) this.music(false); }, get muted() { return muted; },
  good() { seq([523, 659, 784, 1047], .09, .25); }, bad() { seq([330, 262], .16, .3, .1, "sine"); }, tick() { seq([880], 0, .06, .08); }, chest() { seq([392, 523, 659, 784, 1047, 1319], .07, .3); }, join() { seq([659, 880], .08); }, hit() { seq([180, 120], .07, .2, .2, "square"); }, coin(n = 1) { for (let i = 0; i < Math.min(8, n); i++) setTimeout(() => seq([1319, 1760], .05, .16, .07, "square"), i * 70); }, combo(n) { const b = 523 * 2 ** (Math.min(12, n) / 12); seq([b, b * 1.26, b * 1.5, b * 2, b * 2.52], .06, .22, .13); }, cast() { seq([262, 330, 392, 494, 587, 740, 880, 1109, 1319], .13, .3, .09, "sine"); hiss(1.3, .07, 300, 5200); }, spell(h, k) { if (k === "def") { seq([392, 523, 659, 784, 1047, 1319], .06, .5, .13, "sine"); hiss(.8, .09, 400, 5200); return; }
    const S = { knight: [[392, 523, 659, 1047], .07, "triangle"], mage: [[1568, 988, 622, 392, 247], .06, "sawtooth"], archer: [[1760, 1320, 1760, 1320, 1760, 1320], .07, "triangle"], healer: [[523, 659, 784, 1047, 1319, 1568], .11, "sine"], hunter: [[196, 262, 392, 523, 784, 1047], .08, "square"], alchemist: [[440, 554, 370, 659, 494, 880], .08, "sine"], tamer: [[110, 98, 131, 87, 110], .11, "sawtooth"], bard: [[659, 587, 523, 587, 494, 392], .19, "triangle"], ninja: [[1480, 740, 1109, 554], .05, "square"], pirate: [[98, 65, 98, 65], .17, "square"], inventor: [[330, 494, 415, 622, 523, 784, 1175], .07, "square"], fairy: [[1047, 1319, 1568, 2093, 1568, 2093, 2637], .08, "sine"], samurai: [[1976, 1480, 220, 147, 98], .06, "sawtooth"], chrono: [[1047, 0, 784, 0, 1047, 0, 784, 523], .09, "triangle"], chef: [[523, 659, 784, 659, 784, 1047], .1, "triangle"], frost: [[2093, 1760, 1568, 1319, 1568, 2093, 2637], .07, "sine"] }[h]; if (!S) return; seq(S[0], S[1], .34, S[2] === "sine" || S[2] === "triangle" ? .15 : .08, S[2]); ["mage", "tamer", "pirate", "samurai"].includes(h) ? hiss(.9, .16, 900, 110) : hiss(.6, .07, 900, 5000);
  }, beep(n) { if (!muted && ac?.state === "running") note(n <= 3 ? 1175 : 784, ac?.currentTime ?? 0, .16, .13, "square"); }, zap() { seq([1900, 240, 1700, 180, 1500, 130, 1100, 90], .055, .2, .1, "sawtooth"); hiss(1.1, .22, 5200, 500); }, blow(i = 0) { const b = 150 * 2 ** (Math.min(14, i) / 12); seq([b * 1.6, b], .045, .16, .16, "square"); hiss(.12, .13, 900, 200); }, crit() { seq([1568, 2093, 2637], .04, .2, .1, "square"); seq([90, 55], .05, .3, .28, "sine"); hiss(.3, .2, 3000, 200); }, crack() { for (let i = 0; i < 6; i++) setTimeout(() => seq([2400 - i * 210, 1700 - i * 120], .03, .12, .08, "triangle"), i * 45); hiss(.7, .26, 6500, 900); }, clang() { seq([1250, 940], .04, .35, .1, "triangle"); }, beam() { seq([131, 165, 196, 262, 330, 392, 523, 659, 784], .06, .4, .1, "sawtooth"); hiss(1.3, .26, 300, 6000); }, roar() { seq([110, 98, 92, 82, 73, 65], .11, .34, .2, "sawtooth"); hiss(1.1, .2, 500, 90); }, boom() { seq([80, 50, 38], .09, .5, .32, "sine"); hiss(.8, .3, 900, 70); }, drain() { seq([880, 698, 554, 415, 311, 208], .1, .32, .1, "sawtooth"); hiss(.9, .1, 2600, 160); }, level() { seq([523, 659, 784, 1047, 784, 1047, 1319, 1568], .08, .32, .14, "triangle"); hiss(.7, .06, 900, 6000); }, siren1() { seq([523, 784, 523, 784, 1047], .08, .18, .15, "square"); hiss(.3, .1, 600, 4000); }, fall() { seq([1760, 1568, 1397, 1175, 988, 784, 622, 494], .11, .2, .09, "sine"); hiss(1, .08, 4200, 400); }, land() { seq([95, 60], .06, .3, .3, "sine"); hiss(.3, .18, 700, 120); setTimeout(() => seq([1047, 1319, 1568, 2093], .05, .22, .08), 130); }, whoosh() { hiss(.38, .16, 500, 3800); }, thud() { seq([120, 70], .05, .25, .3, "sine"); hiss(.16, .12, 200, 200); },
  limit() { seq([98, 110, 123, 147, 165, 196, 220, 262, 294, 349, 392, 494, 587, 784], .12, .3, .11, "sawtooth"); hiss(1.8, .1, 200, 6500); setTimeout(() => { seq([90, 55, 36, 28], .08, .8, .4, "sine"); hiss(1.3, .38, 3200, 60); seq([784, 1047, 1319, 1568, 2093, 2637], .06, .4, .11, "square"); }, 1900); },
  slash(n = 1) { hiss(.16, .2, 5200 - n * 900, 900); if (n > 2) { seq([110, 62, 40], .06, .45, .34, "sine"); seq([1568, 2093, 2637, 3136], .05, .25, .09, "square"); hiss(.75, .3, 2600, 80); } else setTimeout(() => { seq([200 + n * 50, 85], .035, .16, .24, "square"); hiss(.1, .2, 1500, 220); }, 60); },
  drum(ms) { const n = Math.floor(ms / 55); for (let i = 0; i < n; i++) setTimeout(() => hiss(.07, .05 + .13 * i / n, 180, 180), i * 55); }, cheer() { for (let i = 0; i < 26; i++) setTimeout(() => hiss(.12, .06, 1200 + Math.random() * 1800, 2400), i * 55 + Math.random() * 40); hiss(1.8, .05, 900, 1600); }, fever() { seq([392, 392, 523, 523, 659, 659, 784, 1047, 1319], .09, .3, .15, "square"); hiss(.9, .12, 300, 5000); }, clash() { seq([1400, 0, 1650, 0, 1900], .13, .22, .12, "square"); setTimeout(() => seq([196, 262, 330, 392], .1, .3), 700); }, siren() { for (let i = 0; i < 4; i++) setTimeout(() => seq([440, 587, 740, 587], .14, .2, .13, "sawtooth"), i * 900); }, win() { seq([523, 523, 523, 698, 880, 784, 880, 1047], .14, .4, .14); },
  // เพลงแต่งเองทั้งหมด: lobby = เพลงรอ, play = ระหว่างผจญภัย/ตอบคำถาม
  music(on, fast) {
    const want = on && !muted ? (fast === "boss" ? "boss" : fast ? (this.hot ? "fever" : "play") : "lobby") : ""; if (want === track) return; track = want; clearInterval(loop); if (bus) { const b = bus; b.gain.setTargetAtTime(0, ac.currentTime, .08); setTimeout(() => b.disconnect(), 600); bus = null; } if (!want) return;
    const T = TUNE[want], len = 60 / T.bpm / 2; let n = 0, at = 0;
    const tone = (m, t, d, v, type) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = 440 * 2 ** ((m - 69) / 12); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .012); g.gain.exponentialRampToValueAtTime(.0006, t + d); o.connect(g).connect(bus); o.start(t); o.stop(t + d + .02); };
    const hit = (t, d, v, hz) => { noise ??= (() => { const b = ac.createBuffer(1, ac.sampleRate * .3, ac.sampleRate), x = b.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1; return b; })(); const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise; f.type = "highpass"; f.frequency.value = hz; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0006, t + d); s.connect(f).connect(g).connect(bus); s.start(t); s.stop(t + d); };
    const kick = (t) => { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(45, t + .12); g.gain.setValueAtTime(.34, t); g.gain.exponentialRampToValueAtTime(.0006, t + .16); o.connect(g).connect(bus); o.start(t); o.stop(t + .18); };
    const step = () => {
      if (ac?.state !== "running") return; if (!bus) { bus = ac.createGain(); bus.gain.value = want === "lobby" ? 1.3 : 1; const cp = ac.createDynamicsCompressor(); cp.threshold.value = -14; cp.ratio.value = 12; cp.attack.value = .002; bus.connect(cp).connect(ac.destination); } if (at < ac.currentTime) at = ac.currentTime + .06;
      while (at < ac.currentTime + .45) { const k = n % T.tune.length, c = T.chords[Math.floor(k / 8) % T.chords.length], b = k % 8, m = T.tune[k];
        if (m) { tone(m, at, len * 1.7, .15, "triangle"); tone(m + 12, at, len * .8, .028, "sine"); } if (b % 4 === 0) { tone(c[0] - 24, at, len * 3, .2, "triangle"); kick(at); } if (b === 3 || b === 6) tone(c[0] - 17, at, len * 1.4, .12, "triangle");
        if (b % 2) for (const x of c) tone(x, at, len * .7, .034, "sine"); if (b % 4 === 2) hit(at, .1, .07, 1800); hit(at, .035, b % 2 ? .032 : .016, 7000); at += len; n++; }
    }; step(); loop = setInterval(step, 120);
  },
};
