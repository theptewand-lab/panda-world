// ด่านรหัสผ่านหน้าครูบน GitHub Pages: กันนักเรียนเปิดหน้าครู ตรวจในเบราว์เซอร์ล้วน ๆ จึงกันคนที่แก้โค้ดเป็นไม่ได้
import { PIN } from "./pin-hash.js?v=7e8e67468e";
const KEY = "teacher-gate", hex = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
const LS = (f) => { try { return f(localStorage); } catch { return null; } };
export const LOCK = !!PIN.hash;
let open = false; // กรณีเบราว์เซอร์ไม่ให้จำ ใช้ได้จนปิดหน้า
export const pinOpen = () => !PIN.hash || open || LS((s) => s.getItem(KEY)) === PIN.hash;
export const pinLock = () => { open = false; LS((s) => s.removeItem(KEY)); };
export async function pinCheck(pin) {
  const e = new TextEncoder(), k = await crypto.subtle.importKey("raw", e.encode(String(pin).normalize("NFC")), "PBKDF2", false, ["deriveBits"]), h = hex(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: e.encode(PIN.salt), iterations: 600000 }, k, 256));
  if (h !== PIN.hash) throw new Error("รหัสผ่านไม่ถูกต้อง ลองใหม่อีกครั้ง"); open = true; LS((s) => s.setItem(KEY, PIN.hash)); return { token: "local" };
}
