// ผังพื้นของแมพ: ชั้นลอย บันได สะพาน ของกีดขวาง และประตูมิติ ใช้ทั้งเซิร์ฟเวอร์และหน้าจอ (public/ground.js เป็นคนวาด)
// ใช้พิกัดเดียวกับภาพ 1600x900 พื้นล่าง y 520-850 ชั้นบนอยู่เหนือขึ้นไป จึงไม่ต้องแปลงพิกัดที่ไหนเลย
export const G0 = 520, G1 = 850, L = 24, R = 1576, TOP = 205;
// up = ชั้นลอย [x0, y0, x1, y1] (แผ่นแคบคือสะพาน), st = บันได [กลาง x, บน y, ล่าง y], rock = [x, y, กว้างครึ่ง, ลึกครึ่ง], gate = คู่ประตูมิติ [ล่าง, บน]
const bridge = { up: [[330, 290, 700, 372], [690, 318, 910, 350], [900, 290, 1270, 372]], st: [[640, 366, 526], [960, 366, 526]], gate: [[1330, 800], [395, 332]] };
const tower = { up: [[400, 310, 1200, 385], [620, 212, 980, 262]], st: [[640, 380, 526], [960, 380, 526], [800, 256, 316]], gate: [[270, 800], [935, 238]] };
const steps = { up: [[330, 335, 760, 410], [720, 305, 900, 350], [860, 235, 1270, 318]], st: [[640, 405, 526], [960, 312, 526]], gate: [[270, 800], [1205, 278]] };
export const LAND = {
  forest: { ...bridge, rock: [[330, 650, 62, 24], [860, 790, 62, 24], [1230, 660, 58, 22]] },
  cave: { ...tower, rock: [[420, 690, 60, 24], [1000, 640, 60, 24], [1180, 800, 58, 22]] },
  sea: { ...steps, rock: [[380, 640, 60, 24], [900, 780, 62, 24], [1270, 650, 58, 22]] },
  sky: { ...bridge, rock: [[430, 780, 60, 24], [890, 650, 58, 22], [1200, 700, 60, 24]] },
  candy: { ...steps, rock: [[330, 670, 56, 22], [800, 800, 58, 22], [1180, 640, 56, 22]] },
  castle: { ...tower, rock: [[400, 640, 52, 22], [860, 780, 52, 22], [1200, 640, 52, 22]] },
};
const SW = 46, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const boxes = Object.fromEntries(Object.entries(LAND).map(([m, d]) => [m, [[L, G0, R, G1], ...d.up, ...d.st.map(([x, a, b]) => [x - SW, a, x + SW, b])]]));
const inRock = (d, x, y, k = 1) => d.rock.find(([a, b, w, h]) => ((x - a) / (w * k)) ** 2 + ((y - b) / (h * k)) ** 2 < 1);
export const walkable = (map, x, y) => { const d = LAND[map]; return !d || (boxes[map].some(([a, b, c, e]) => x >= a && x <= c && y >= b && y <= e) && !(y >= G0 && inRock(d, x, y))); };
export const upstairs = (map, y) => !!LAND[map] && y < G0 - 6;
// จุดยืนได้ที่ใกล้ที่สุด
export function snap(map, x, y) {
  const d = LAND[map]; if (!d) return [x, y]; if (!(x < 1e6 && x > -1e6 && y < 1e6 && y > -1e6)) return [800, 700]; let best, far = 1e9; for (const [a, b, c, e] of boxes[map]) { const p = clamp(x, a, c), q = clamp(y, b, e), r = Math.hypot(p - x, q - y); if (r < far) { far = r; best = [p, q]; } }
  const o = best[1] >= G0 && inRock(d, ...best); if (o) { const [a, b, w, h] = o, u = (best[0] - a) / w, v = (best[1] - b) / h, l = Math.hypot(u, v); best = l < 0.05 ? [a, b + h * 1.1] : [a + (u / l) * w * 1.1, b + (v / l) * h * 1.1]; } return best;
}
const clear = (map, a, b) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 4); for (let i = 1; i < n; i++) if (!walkable(map, a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n)) return false; return true; };
// หาทางเดิน: คืนรายการจุดเลี้ยว จุดสุดท้ายคือปลายทาง
const C = 20, NX = 80, NY = 33, cx = (i) => (i % NX) * C + 10, cy = (i) => ((i / NX) | 0) * C + 210, grids = {};
const grid = (map) => (grids[map] ??= Uint8Array.from({ length: NX * NY }, (_, i) => +walkable(map, cx(i), cy(i))));
const cell = (g, [x, y]) => { let best = -1, far = 1e9; const X = clamp(Math.floor(x / C), 0, NX - 1), Y = clamp(Math.floor((y - 200) / C), 0, NY - 1); for (let r = 0; r < 5 && best < 0; r++) for (let j = Y - r; j <= Y + r; j++) for (let i = X - r; i <= X + r; i++) { if (i < 0 || j < 0 || i >= NX || j >= NY || !g[j * NX + i]) continue; const d = Math.hypot(cx(i) - x, j * C + 210 - y); if (d < far) { far = d; best = j * NX + i; } } return best; };
export function route(map, x, y, tx, ty) {
  if (!LAND[map]) return [[tx, ty]]; if (tx < 90 || tx > 1510) ty = Math.max(ty, G0); // ขอบแมพออกได้เฉพาะพื้นล่าง
  const to = snap(map, tx, ty), ok = walkable(map, x, y), from = ok ? [x, y] : snap(map, x, y); if (clear(map, from, to)) return ok ? [to] : [from, to];
  const g = grid(map), s = cell(g, from), e = cell(g, to); if (s < 0 || e < 0) return [from];
  const cost = new Float32Array(NX * NY).fill(1e9), prev = new Int32Array(NX * NY).fill(-1), est = (i) => Math.hypot(cx(i) - cx(e), cy(i) - cy(e)), open = [[est(s), s]]; cost[s] = 0;
  while (open.length) { let k = 0; for (let i = 1; i < open.length; i++) if (open[i][0] < open[k][0]) k = i; const [f, i] = open[k]; open[k] = open.at(-1); open.pop(); if (i === e) break; if (f > cost[i] + est(i) + 0.01) continue; const X = i % NX, Y = (i / NX) | 0;
    for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) { const p = X + a, q = Y + b, j = q * NX + p; if ((!a && !b) || p < 0 || q < 0 || p >= NX || q >= NY || !g[j] || (a && b && !(g[Y * NX + p] && g[q * NX + X]))) continue; const n = cost[i] + (a && b ? 28.3 : 20); if (n < cost[j] - 0.01) { cost[j] = n; prev[j] = i; open.push([n + est(j), j]); } } }
  if (prev[e] < 0 && s !== e) return [from]; const all = [to]; for (let i = e; i >= 0; i = prev[i]) all.unshift([cx(i), cy(i)]);
  const out = ok ? [] : [from]; let at = from, i = 0; while (i < all.length) { let j = all.length - 1; while (j > i && !clear(map, at, all[j])) j--; out.push(all[j]); at = all[j]; i = j + 1; } return out;
}
// จุดสุ่มสำหรับมอนสเตอร์ หีบ และตัวอักษร: up = อยากให้อยู่ชั้นบน
export function place(map, up, rnd = Math.random) {
  const d = LAND[map]; if (!d) return [160 + rnd() * 1280, G0 + 10 + rnd() * (G1 - G0 - 10)]; if (!up) return snap(map, 160 + rnd() * 1280, G0 + 14 + rnd() * (G1 - G0 - 20));
  const w = d.up.filter((b) => b[2] - b[0] > 250), b = w[Math.floor(rnd() * w.length)]; return [b[0] + 40 + rnd() * (b[2] - b[0] - 80), b[1] + 16 + rnd() * (b[3] - b[1] - 26)];
}
// มอนสเตอร์ 4 ระดับ: เลเวลต่ำสุด-สูงสุด, ตีกี่ที, รางวัลคูณ, พลังเพิ่ม, เร็ว ยิ่งแมพลึกเลเวลยิ่งสูง
export const RANK = [{ th: "ตัวจิ๋ว", lv: [1, 3], hits: 2, mult: 1, xp: 0, sp: 72 }, { th: "ทั่วไป", lv: [3, 5], hits: 3, mult: 1, xp: 15, sp: 55 }, { th: "ตัวเก่ง", lv: [5, 8], hits: 4, mult: 2, xp: 40, sp: 50 }, { th: "จ่าฝูง", lv: [8, 11], hits: 6, mult: 3, xp: 100, sp: 38 }];
export const MORE = { forest: 0, cave: 0, sea: 1, sky: 1, candy: 2, castle: 2 };
// สู้ไหวไหม: มอนสเตอร์สูงกว่าเราได้ไม่เกิน GAP เลเวล ท่าไม้ตายได้ถึง LEAP
export const GAP = 2, LEAP = 5;
export const canBeat = (mine, foe, gap = GAP) => (foe ?? 1) <= mine + gap;
