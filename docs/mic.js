// ไมค์นักเรียน: ขออนุญาต แล้วให้ระบบรู้จำเสียงของเบราว์เซอร์แปลงเป็นข้อความภาษาอังกฤษ ไม่มีการอัดหรือเก็บไฟล์เสียงในเกม
const SR = () => window.SpeechRecognition || window.webkitSpeechRecognition;
const inApp = () => /\bLine\/|FBAN|FBAV|Instagram|MicroMessenger/i.test(navigator.userAgent);
export const micWhy = () => (inApp() ? "app" : !SR() ? "browser" : !navigator.mediaDevices?.getUserMedia ? "browser" : "");
export const WHY = { app: "หน้านี้เปิดอยู่ในแอปแชต ไมค์ใช้ไม่ได้ กดเมนูแล้วเลือกเปิดด้วย Chrome หรือ Safari", browser: "เบราว์เซอร์นี้ฟังเสียงพูดไม่ได้ เปิดด้วย Chrome (Android) หรือ Safari (iPhone)", deny: "ยังไม่ได้อนุญาตไมค์ แตะรูปแม่กุญแจข้างที่อยู่เว็บ เปิดไมโครโฟน แล้วกดอีกครั้ง", nomic: "ไม่พบไมค์ในเครื่องนี้", service: "ระบบฟังเสียงของเครื่องปิดอยู่ iPhone ให้เปิด Siri หรือการป้อนตามคำบอกในการตั้งค่า", net: "เน็ตสะดุด ระบบฟังเสียงยังไม่ตอบ ลองอีกครั้ง", quiet: "ไม่ได้ยินเสียง พูดใกล้ไมค์อีกนิด แล้วลองใหม่ (ไม่เสียสิทธิ์)" };
// ขออนุญาตแล้วปิดทันที เพราะบางเครื่องฟังเสียงไม่ได้ถ้ามีคนอื่นถือไมค์อยู่
export async function askMic() { const w = micWhy(); if (w) return w; try { const s = await navigator.mediaDevices.getUserMedia({ audio: true }); s.getTracks().forEach((t) => t.stop()); return ""; } catch (e) { return e?.name === "NotFoundError" ? "nomic" : "deny"; } }
// ฟังหนึ่งประโยค: live = ข้อความระหว่างพูด, done(alts, why) เรียกครั้งเดียวเมื่อจบ คืนฟังก์ชัน stop(ทิ้งผล)
export function listen(live, done) {
  const C = SR(), r = new C(); let over = false, alts = [], why = "", quiet, end; r.lang = "en-US"; r.interimResults = true; r.maxAlternatives = 5; r.continuous = false;
  const finish = () => { if (over) return; over = true; clearTimeout(quiet); clearTimeout(end); done(alts, alts.length ? "" : why || "quiet"); }, halt = () => { try { r.stop(); } catch {} setTimeout(finish, 1500); };
  r.onresult = (e) => { const R = [...e.results], n = Math.max(1, ...R.map((x) => x.length)); alts = [...new Set(Array.from({ length: n }, (_, i) => R.map((x) => (x[i] ?? x[0]).transcript).join(" ").replace(/\s+/g, " ").trim()))].filter(Boolean); if (!over) live(alts[0] ?? ""); clearTimeout(quiet); quiet = setTimeout(halt, 2200); };
  r.onerror = (e) => { why = { "not-allowed": "deny", "service-not-allowed": "service", "language-not-supported": "service", network: "net", "audio-capture": "nomic" }[e.error] ?? "quiet"; }; r.onend = finish; end = setTimeout(halt, 15000);
  try { r.start(); } catch { why = "net"; setTimeout(finish); } return (drop) => { if (drop) { over = true; clearTimeout(quiet); clearTimeout(end); try { r.abort(); } catch {} } else halt(); };
}
