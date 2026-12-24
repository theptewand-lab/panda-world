import { scryptSync, randomBytes, timingSafeEqual, createHmac } from "node:crypto";
const hash = (pin, salt) => scryptSync(pin, salt, 32).toString("hex");
const eq = (a, b) => { const x = Buffer.from(a), y = Buffer.from(b); return x.length === y.length && timingSafeEqual(x, y); };
const fails = new Map(); // ip -> {n, until}
const sign = (secret) => { const exp = Date.now() + 30 * 864e5; return exp + "." + createHmac("sha256", secret).update(String(exp)).digest("hex"); };

export async function setup(store, pin) {
  if (typeof pin !== "string" || pin.length < 6 || pin.length > 100) return { error: "รหัสผ่านต้องยาวอย่างน้อย 6 ตัวอักษร" };
  const salt = randomBytes(16).toString("hex"), secret = randomBytes(32).toString("hex");
  const ok = await store.setNew("auth", { salt, hash: hash(pin, salt), secret });
  return ok ? { token: sign(secret) } : { error: "ตั้งรหัสผ่านครูไว้แล้ว ใช้รหัสเดิมเข้าสู่ระบบ" };
}
export async function login(store, pin, ip) {
  const f = fails.get(ip);
  if (f && f.n >= 8 && f.until > Date.now()) return { error: "ใส่รหัสผิดหลายครั้ง รออีก 5 นาทีแล้วลองใหม่" };
  const a = await store.get("auth");
  if (!a) return { error: "ยังไม่ได้ตั้งรหัสผ่านครู" };
  if (typeof pin !== "string" || pin.length > 100 || !eq(hash(pin, a.salt), a.hash)) {
    const n = f && f.until > Date.now() ? f.n + 1 : 1;
    fails.set(ip, { n, until: Date.now() + 3e5 });
    return { error: "รหัสผ่านไม่ถูกต้อง" };
  }
  fails.delete(ip);
  return { token: sign(a.secret) };
}
export async function verify(store, token) {
  const a = await store.get("auth");
  if (!a || typeof token !== "string") return false;
  const [exp, mac] = token.split(".");
  if (!mac || Number(exp) < Date.now()) return false;
  return eq(mac, createHmac("sha256", a.secret).update(exp).digest("hex"));
}
