// เอฟเฟกต์พลังครู: เล่นทุกครั้งที่ครูกด ทั้งจอครูและจอนักเรียน (จอนักเรียนไม่เล่นทับคำถาม)
import { FX } from "./fx.js?v=ba68f9d31f";
import { item, sound } from "./common.js?v=ba68f9d31f";
const T = { rain: ["gold", "ฝนเหรียญ ×2!", "ตอบถูกและเปิดหีบ ได้เหรียญสองเท่า"], drop: ["chest", "หีบตกจากฟ้า!", "รีบเดินไปเก็บ ใครถึงก่อนได้เปิด"], help: ["gift", "ของขวัญจากครู!", ""] };
// คำถามเด้งขึ้นมาระหว่างเอฟเฟกต์: เก็บเอฟเฟกต์ทันที ห้ามบังคำถาม
export const powOff = () => { const d = document.querySelector(".pow"); if (d) { d.remove(); FX.clear(); } };
export function pow(k, { n, big, root } = {}) {
  const t = T[k]; if (!t) return; document.querySelector(".pow")?.remove(); const d = document.createElement("div"); d.className = `pow ${k} ${big ? "big" : ""}`; d.setAttribute("aria-hidden", "true"); d.innerHTML = `<i class="pow-ray"></i><div>${item(t[0])}<b>${t[1]}</b><span>${k === "help" ? (n ? `ส่งหีบทองให้กำลังใจ ${n} คน` : "ส่งหีบทองให้เพื่อนที่ตามหลัง") : t[2]}</span></div>`; document.body.append(d); setTimeout(() => d.remove(), 2300);
  if (k === "rain") { FX.coins(big ? 170 : 90); sound.coin(8); setTimeout(() => sound.coin(6), 500); } else if (k === "drop") { sound.fall(); FX.rain(big ? 90 : 46); } else { FX.gifts(big ? 70 : 36); sound.level(); }
  FX.shake(root, big);
}
