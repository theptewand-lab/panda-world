// วาดแมพและตัวละคร ใช้ร่วมกันทั้งจอครูและมือถือ
import { STAGE } from "./common.js?v=48a4e4a156";
export const W = 1600, H = 900, MAPS = ["forest", "cave", "sea", "sky", "candy", "castle"], Y0 = 520, Y1 = 850;
export const PLACE = { forest: "ป่าไผ่", cave: "ถ้ำคริสตัล", sea: "ใต้ทะเล", candy: "เมืองขนม", sky: "เกาะลอยฟ้า", castle: "ปราสาทมังกร" };
const BG = { sky: "world", sea: "reef" };
const imgs = {}, img = (n) => (imgs[n] ??= Object.assign(new Image(), { src: `./img/${n}.webp` }));
const ok = (i) => i.complete && i.naturalWidth;
export const preload = () => { for (const m of MAPS) { img("bg-" + (BG[m] ?? m)); img("mon-" + STAGE[m][2]); } for (const i of ["quest", "ice", "snail", "boots", "shield", "chest", "crown", "banana", "duel"]) img("item-" + i); document.fonts?.load("700 20px Mali", "กA"); };

export class World {
  constructor() { this.e = new Map(); }
  load(m) { this.e.clear(); this.map = m.map; this.you = m.you; this.crown = m.crown; for (const c of m.cards) this.e.set(c.id, { ...c, f: 0 }); this.apply(m.mv, true); }
  patch(m) { for (const id of m.gone) { const e = this.e.get(id); if (e && (!this.map || e.map === m.map) && e.map === m.map) this.e.delete(id); } for (const c of m.add) this.e.set(c.id, { ...c, f: 0, born: performance.now() }); this.apply(m.mv); }
  apply(mv, first) { const now = performance.now(); for (const [id, x, y, tx, ty, sp, f] of mv) { const e = this.e.get(id); if (!e) continue; const born = e.t == null, cur = born ? [x, y] : this.pos(e, now), far = Math.hypot(cur[0] - x, cur[1] - y);
      // ตัวเราเองใช้ตำแหน่งบนเครื่องเป็นหลัก จะได้ไม่กระตุกตามเน็ต
      if (id === this.you && !born && far < 170 && sp > 0) { e.x = cur[0]; e.y = cur[1]; e.t = now; if (!this.held) { e.tx = tx; e.ty = ty; } } else { e.ox = far < 200 && !first && !born ? cur[0] - x : 0; e.oy = far < 200 && !first && !born ? cur[1] - y : 0; e.x = x; e.y = y; e.tx = tx; e.ty = ty; e.t = now; } e.sp = sp; e.f = f; } }
  pos(e, now = performance.now()) { const dx = e.tx - e.x, dy = e.ty - e.y, d = Math.hypot(dx, dy), k = d ? Math.min(1, ((now - e.t) / 1000) * e.sp / d) : 1, s = Math.max(0, 1 - (now - e.t) / 260); if (Math.abs(dx) > 4 && e.sp) e.face = dx < 0 ? -1 : 1; e.walk = k < 1 && e.sp > 0; return [e.x + dx * k + (e.ox || 0) * s, e.y + dy * k + (e.oy || 0) * s]; }
  // หาตัวละครที่ถูกแตะ คนที่ยืนหน้าสุดได้ก่อน
  hit(x, y) { let best = null, by = -1; for (const e of this.e.values()) { if (e.id === this.you || !(e.n || e.m) || e.map !== this.map) continue; const [a, b] = this.pos(e); if (Math.abs(x - a) < 62 && y > b - 130 && y < b + 42 && b + (e.n ? 1000 : 0) > by) { best = e; by = b + (e.n ? 1000 : 0); } } return best; }
  go(tx, ty) { const e = this.e.get(this.you); if (!e || !e.sp) return; const now = performance.now(); [e.x, e.y] = this.pos(e, now); e.ox = e.oy = 0; e.t = now; e.tx = Math.min(1576, Math.max(24, tx)); e.ty = Math.min(Y1, Math.max(Y0, ty)); }
}

export class View {
  constructor(canvas, world, map, follow) { Object.assign(this, { canvas, world, map, follow }); this.c = canvas.getContext("2d"); this.cam = 0; this.dest = null; const f = () => { if (!canvas.isConnected) return; this.draw(); requestAnimationFrame(f); }; requestAnimationFrame(f); }
  size() { const r = this.canvas.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1), w = Math.round(r.width * d), h = Math.round(r.height * d); if (this.canvas.width !== w || this.canvas.height !== h) { this.canvas.width = w; this.canvas.height = h; } this.d = d; this.k = this.follow ? Math.max(h / H, w / W) : w / W; this.top = h - H * this.k; return [w, h]; }
  toWorld(cx, cy) { const r = this.canvas.getBoundingClientRect(); return [((cx - r.left) * this.d) / this.k + this.cam, ((cy - r.top) * this.d - this.top) / this.k]; }
  draw() {
    const [w, h] = this.size(); if (!w || !h) return; const { c, k, world } = this, map = this.map || world.map, now = performance.now(); if (!map) return;
    const me = this.follow && world.e.get(world.you), vw = w / k;
    if (me) { const want = Math.min(W - vw, Math.max(0, world.pos(me, now)[0] - vw / 2)); this.cam = this.last === map ? this.cam + (want - this.cam) * 0.16 : want; } else this.cam = Math.max(0, (W - vw) / 2); this.last = map;
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, w, h); c.setTransform(k, 0, 0, k, -this.cam * k, this.top);
    const bg = img("bg-" + (BG[map] ?? map)); if (ok(bg)) { const gap = Math.max(0, this.top / k); c.drawImage(bg, 0, -gap, W, H + gap); }
    const i = MAPS.indexOf(map); this.sign(24, PLACE[MAPS[(i + MAPS.length - 1) % MAPS.length]], -1); this.sign(W - 24, PLACE[MAPS[(i + 1) % MAPS.length]], 1);
    // ลูกศรกระพริบบอกว่าเดินทะลุขอบได้
    for (const d of [-1, 1]) for (let j = 0; j < 3; j++) { const x = (d < 0 ? 104 : W - 104) + d * j * 30, y = 700; c.globalAlpha = 0.35 + 0.6 * Math.max(0, Math.sin(now / 220 - j * 0.9)); c.strokeStyle = "#fff"; c.lineWidth = 12; c.lineCap = c.lineJoin = "round"; c.beginPath(); c.moveTo(x - d * 11, y - 28); c.lineTo(x + d * 11, y); c.lineTo(x - d * 11, y + 28); c.stroke(); } c.globalAlpha = 1; c.lineCap = "butt";
    if (this.dest && me && me.walk) { c.strokeStyle = "#fff"; c.lineWidth = 6; c.beginPath(); c.ellipse(me.tx, me.ty, 26 + Math.sin(now / 130) * 5, 11, 0, 0, 7); c.stroke(); }
    const list = [...world.e.values()].filter((e) => e.map === map && e.t != null).map((e) => [e, ...world.pos(e, now)]).sort((a, b) => a[2] - b[2]);
    for (const [e, x, y] of list) this.body(e, x, y, now, map); // แมพแน่น: จอครูแสดงชื่อเฉพาะที่ 1, มือถือแสดงเฉพาะคนใกล้ตัว
    const ppl = list.filter(([e]) => e.n), mp = me && world.pos(me, now); let show = ppl; if (!this.follow && ppl.length > 20) show = ppl.filter(([e]) => e.id === world.crown); if (mp && ppl.length > 12) show = [...ppl].sort((a, b) => Math.hypot(a[1] - mp[0], a[2] - mp[1]) - Math.hypot(b[1] - mp[0], b[2] - mp[1])).slice(0, 8).sort((a, b) => a[2] - b[2]); for (const [e, x, y] of show) if (!(e.f & 64) || e.id === world.you) this.label(e, x, y);
    if (me) { if (this.seen !== map) { if (this.seen) this.fade = now; this.seen = map; } const a = 1 - (now - (this.fade ?? -999)) / 420; if (a > 0) { c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = `rgba(255,255,255,${a})`; c.fillRect(0, 0, w, h); } }
  }
  sign(x, text, dir) { const { c } = this; c.font = `700 ${this.follow ? 30 : 38}px Mali, sans-serif`; const w = c.measureText(text).width + 74, X = dir > 0 ? x - w : x, y = 396; c.fillStyle = "#fff"; c.strokeStyle = "#47285c"; c.lineWidth = 6; c.beginPath(); const p = dir > 0 ? [[X, y], [X + w - 26, y], [X + w, y + 30], [X + w - 26, y + 60], [X, y + 60]] : [[X + 26, y], [X + w, y], [X + w, y + 60], [X + 26, y + 60], [X, y + 30]]; p.forEach((q, i) => (i ? c.lineTo(...q) : c.moveTo(...q))); c.closePath(); c.fill(); c.stroke(); c.fillStyle = "#47285c"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(text, X + w / 2 + (dir > 0 ? -8 : 8), y + 32); }
  body(e, x, y, now, map) {
    if (e.b) { const im = img("item-banana"); if (ok(im)) this.c.drawImage(im, x - 32, y - 52, 64, 64); return; }
    if (e.c) { const g = e.born ? Math.min(1, (now - e.born) / 650) : 1, im = img("item-chest"), { c } = this; c.fillStyle = "rgba(60,30,80,.25)"; c.beginPath(); c.ellipse(x, y, 44 * g, 13 * g, 0, 0, 7); c.fill(); if (ok(im)) c.drawImage(im, x - 48, y - 92 - (1 - g) * (1 - g) * 620 - Math.abs(Math.sin(now / 260 + x)) * 7 * g, 96, 96); return; }
    const { c } = this, mine = e.id === this.world.you, s = (e.m ? (map === "castle" ? 165 : 128) : this.follow ? 112 : 128) * (0.86 + ((y - Y0) / (Y1 - Y0)) * 0.24), im = img(e.m ? "mon-" + STAGE[map][2] : e.f & 64 ? "mon-slime" : "hero-" + e.h), grow = e.born ? Math.min(1, (now - e.born) / 250) : 1;
    c.fillStyle = "rgba(60,30,80,.22)"; c.beginPath(); c.ellipse(x, y, s * 0.34, s * 0.1, 0, 0, 7); c.fill();
    if (mine) { c.strokeStyle = "#ffd45c"; c.lineWidth = 7; c.beginPath(); c.ellipse(x, y, s * 0.4, s * 0.13, 0, 0, 7); c.stroke(); }
    const seed = x * 0.01 + (e.id.length + e.id.charCodeAt(1)) * 1.7, hop = e.f & 2 ? 0 : e.walk ? Math.abs(Math.sin(now / 95 + seed)) * s * 0.09 : Math.sin(now / 500 + seed) * s * 0.012;
    c.save(); c.translate(x, y - hop); if (e.f & 32) { c.translate(0, -s * 0.22); c.rotate(1.35 + Math.sin(now / 90) * 0.12); c.translate(0, s * 0.3); } if (e.walk) c.rotate(Math.sin(now / 95 + seed) * 0.05); c.scale((e.face || 1) * grow, grow); if (e.f & 2) c.filter = "none"; if (ok(im)) c.drawImage(im, -s / 2, -s * 0.97, s, s); c.restore();
    if (e.m) { const q = img("item-quest"); if (ok(q)) c.drawImage(q, x - 27, y - s - 34 + Math.sin(now / 350 + seed) * 6, 54, 54); }
    if (e.id === this.world.mark) { const r = s * (0.44 + Math.sin(now / 140) * 0.04); c.strokeStyle = "#ff4f86"; c.lineWidth = 8; c.setLineDash([16, 10]); c.lineDashOffset = -now / 28; c.beginPath(); c.ellipse(x, y, r, r * 0.34, 0, 0, 7); c.stroke(); c.setLineDash([]); }
    if (e.f & 256) { const r = s * (0.6 + Math.sin(now / 320) * 0.015), cy = y - s * 0.46, g = c.createRadialGradient(x - r * 0.3, cy - r * 0.4, r * 0.1, x, cy, r); g.addColorStop(0, "rgba(255,255,255,.5)"); g.addColorStop(0.7, "rgba(170,225,255,.16)"); g.addColorStop(1, "rgba(150,205,255,.55)"); c.fillStyle = g; c.strokeStyle = "#fff"; c.lineWidth = 5; c.beginPath(); c.arc(x, cy, r, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.arc(x, cy, r * 0.78, 3.6, 4.4); c.stroke(); }
    const put = (n, a, b, z) => ok(img(n)) && c.drawImage(img(n), x + a, y + b, z, z); if (e.f & 2) put("item-ice", -s * 0.5, -s * 0.72, s); if (e.f & 4) put("item-snail", s * 0.16, -s * 0.36, s * 0.42); if (e.f & 8) put("item-boots", -s * 0.56, -s * 0.36, s * 0.4); if (e.f & 16) put("item-shield", s * 0.2, -s * 0.95, s * 0.34); if (e.id === this.world.crown) put("item-crown", -s * 0.24, -s * 1.36 - hop, s * 0.48); else if (e.f & 128) put("item-duel", -s * 0.34, -s * 1.62 + Math.sin(now / 90) * 5, s * 0.68); else if (e.f & 1) put("item-quest", -s * 0.24, -s * 1.5, s * 0.48);
  }
  label(e, x, y) { const { c } = this, z = this.follow ? 23 : 32, mine = e.id === this.world.you; c.font = `700 ${z}px Mali, sans-serif`; const w = c.measureText(e.n).width + 20, h = z * 1.5; c.fillStyle = mine ? "#ffd45c" : "#fff"; c.strokeStyle = "#47285c"; c.lineWidth = 4; c.beginPath(); c.roundRect(x - w / 2, y + 8, w, h, 12); c.fill(); c.stroke(); c.fillStyle = "#47285c"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(e.n, x, y + 8 + h / 2 + 1); }
}
export const clock = (ms) => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${(s / 60) | 0}:${String(s % 60).padStart(2, "0")}`; };
export const EVENT = { steal: ["นาทีจอมโจร", "ตอบถูกแล้วได้ขโมยเหรียญจากเพื่อนแบบสุ่ม", "thief"], rain: ["ฝนเหรียญ", "ตอบถูกและเปิดหีบ ได้เหรียญสองเท่า", "gold"], drop: ["หีบตกจากฟ้า", "รีบเดินไปเก็บ ใครถึงก่อนได้เปิด", "chest"] };
export const ITEM = { boots: ["รองเท้าติดปีก", "วิ่งเร็วขึ้น 25 วินาที", 1], sword: ["ดาบวิเศษ", "ชนะดวลครั้งหน้า ได้สองเท่า", 1], potion: ["ยาโชคดี", "ตอบถูกข้อถัดไป เหรียญสองเท่า", 1], shield: ["โล่", "กันขโมยหรือของแกล้งหนึ่งครั้ง", 1], snail: ["ทากหนืด", "ทำให้เพื่อนใกล้สุดเดินช้า", 0], ice: ["น้ำแข็ง", "แช่แข็งเพื่อนใกล้สุด 5 วินาที", 0], wind: ["พายุหมุน", "พัดเพื่อนใกล้สุดไปแมพอื่น", 0], lens: ["แว่นขยาย", "ตัดตัวเลือกผิดในข้อถัดไป", 1], mirror: ["กระจกสะท้อน", "สะท้อนของแกล้งและการขโมยกลับ", 1], peace: ["บับเบิลสันติ", "ไม่มีใครท้าดวลเราได้ 60 วินาที", 1], key: ["กุญแจทอง", "หีบใบถัดไปเป็นหีบทอง", 1], banana: ["เปลือกกล้วย", "วางไว้ให้คนลื่น แล้วเก็บเหรียญ", 0], wand: ["คทาแปลงร่าง", "เสกเพื่อนใกล้สุดเป็นเยลลี่", 0], thief: ["ถุงจอมโจร", "สุ่มขโมยเหรียญจากเพื่อน", 0], dark: ["ดับไฟ", "ทำให้จอเพื่อนใกล้สุดมืด", 0], slide: ["จอเลื่อน", "ทำให้จอเพื่อนใกล้สุดโคลงเคลง", 0], snow: ["หิมะถล่ม", "ส่งหิมะไปบังจอเพื่อนใกล้สุด", 0], ink: ["หมึกเลอะจอ", "สาดหมึกใส่จอเพื่อนใกล้สุด", 0] };
