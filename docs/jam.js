// เอฟเฟกต์แกล้งหน้าจอ: ชิ้นส่วนภาพใช้ร่วมกันทั้งมือถือและจอครู
import { $, $$, esc, heroImg, item, sound } from "./common.js?v=83ff6e9e11";
import { FX } from "./fx.js?v=83ff6e9e11";
const R = (a, z) => a + Math.random() * (z - a);
export function jamArt(k, big = 1) {
  if (k === "snow") return `<i class="drift"></i>${Array.from({ length: 46 }, () => `<b style="left:${R(-5, 100)}%;--z:${R(16, 58) * big}px;--d:${R(1.6, 4)}s;animation-delay:${R(-4, 0)}s;--w:${R(-60, 60)}px"></b>`).join("")}`;
  if (k === "ink") return Array.from({ length: 9 }, (_, i) => { const z = R(80, 165) * big, q = () => R(38, 62) | 0; return `<b style="left:${(i % 3) * 34 + R(-8, 8)}%;top:${((i / 3) | 0) * 26 + R(4, 16)}%;width:${z}px;height:${z}px;border-radius:${q()}% ${q()}% ${q()}% ${q()}%/${q()}% ${q()}% ${q()}% ${q()}%;animation-delay:${i * 0.06}s"></b>`; }).join("");
  return "";
}

// จอครู: แมพทั้งสี่เปลี่ยนตามเอฟเฟกต์ มีป้ายบอกว่าใครแกล้งใคร ไม่บังเวลา รหัสห้อง อันดับ และปุ่มครู
const DID = { dark: "ทำจอดับใส่", slide: "ทำจอโคลงเคลงใส่", blur: "ทำจอเบลอใส่", flip: "พลิกจอกลับหัวใส่", snow: "ส่งหิมะถล่มใส่", ink: "สาดหมึกใส่" }, MS = 5000;
let q = [], on = false, T;
export function jamClear() { clearTimeout(T); q = []; on = false; const b = $("#h-jam"); if (b) { b.className = "r-prank"; b.innerHTML = ""; } $("#h-jamtag")?.remove(); const m = $(".h-maps"); m?.classList.remove("sliding", "blurry", "flipped"); }
export function jamHost(m, W0) { if (!DID[m.k] || !$("#h-jam")) return; if (q.length < 2) q.push([m, W0]); if (!on) next(); }
function next() {
  const [m, W0] = q.shift() || [], keep = q; jamClear(); q = keep; const b = $("#h-jam"), maps = $(".h-maps"); if (!m || !b) return; on = true;
  b.className = "r-prank " + m.k; b.innerHTML = jamArt(m.k, 1.7); maps.classList.toggle("sliding", m.k === "slide"); maps.classList.toggle("blurry", m.k === "blur"); maps.classList.toggle("flipped", m.k === "flip");
  const tag = document.createElement("div"); tag.id = "h-jamtag"; tag.className = "h-jamtag"; tag.setAttribute("role", "status");
  tag.innerHTML = `${heroImg(m.hero)}<span><b>${esc(m.by)}</b> ${m.back ? "โดนสะท้อนกลับจาก" : DID[m.k]} <b>${esc(m.to)}</b></span>${item(m.back ? "mirror" : m.k)}`; $(".h-roam").append(tag);
  sound.hit(); FX.shake(maps); W0.peek?.(W0.e.get(m.id)?.map);
  if (m.k === "dark") { const f = () => { if (!b.isConnected || b.className !== "r-prank dark") return; const e = W0.e.get(m.id), c = e && $(`[data-map="${e.map}"]`); if (c?.width) { const [x, y] = W0.pos(e), r = c.getBoundingClientRect(), o = b.getBoundingClientRect(), k = r.width / c.width, v = c.view; b.style.setProperty("--x", r.left - o.left + (x - v.cam) * v.k * k + "px"); b.style.setProperty("--y", r.top - o.top + (v.top + (y - 60) * v.k) * k + "px"); } requestAnimationFrame(f); }; f(); }
  T = setTimeout(next, MS);
}
