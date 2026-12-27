// กล้องจอครู: โชว์ทีละแมพ สลับเอง หรือเดินตามผู้เล่น หรือเห็นครบทุกแมพ
import { $, $$, esc, heroImg } from "./common.js?v=83ff6e9e11";
import { MAPS, PLACE } from "./world.js?v=83ff6e9e11";
const MODE = [["auto", "🔄", "สลับแมพเอง"], ["who", "🎯", "ตามผู้เล่น"], ["all", "🗺️", "ทุกแมพ"]], WHO_MS = 20e3, STAY_MS = 45e3, PEEK_MS = 9e3, BASE_MS = 20e3, HOLD_MS = 12e3, REST_MS = 45e3; // ครูบอกว่าสลับไวไป: แมพละ 20-29 วิ แวะไปดูที่อื่นได้หลังอยู่ครบ 12 วิ และไม่ถี่กว่า 45 วิ
const save = (v) => { try { localStorage.setItem("hostCam", v); } catch {} };
export const camBar = () => `<div class="h-cam"><div class="cm-m" role="group" aria-label="มุมกล้อง">${MODE.map(([k, i, t]) => `<button data-cm="${k}"><i>${i}</i>${t}</button>`).join("")}</div><div class="cm-p" role="group" aria-label="ดูแมพ">${MAPS.map((m) => `<button data-go="${m}">${PLACE[m]}<b>0</b></button>`).join("")}</div></div>`;

export class Cam {
  constructor(W0, busy) {
    const v = localStorage.getItem("hostCam"); Object.assign(this, { W: W0, busy, mode: MODE.some(([k]) => k === v) ? v : "auto", map: MAPS[0], who: null, lock: false, until: 0, since: performance.now(), pin: 0, rest: 0, seen: new Map(), lost: 0, hit: 0 });
    $$("[data-cm]").forEach((b) => (b.onclick = () => this.set(b.dataset.cm))); $$("[data-go]").forEach((b) => (b.onclick = () => this.stay(b.dataset.go))); $$("[data-map]").forEach((c) => (c.parentElement.onclick = () => this.mode === "all" && this.stay(c.dataset.map)));
    this.paint(); this.tick(); const id = setInterval(() => (this.box?.isConnected ? this.tick() : clearInterval(id)), 200);
  }
  // กดปุ่มตามผู้เล่นซ้ำ = เปลี่ยนไปคนถัดไป
  set(k) { this.mode = k; this.lock = false; this.who = null; this.until = 0; save(k); this.paint(); this.tick(); }
  // ครูเลือกแมพเอง: อยู่แมพนั้นก่อนสักพัก แล้วค่อยสลับต่อ
  stay(m) { this.mode = "auto"; this.who = null; this.lock = false; save("auto"); this.go(m, STAY_MS); this.pin = this.until; this.paint(); }
  // แตะชื่อในอันดับ = ตามคนนั้นจนกว่าครูจะเปลี่ยน
  follow(id) { if (!this.W.e.get(id)) return; this.mode = "who"; this.who = id; this.lock = true; save("who"); this.paint(); this.tick(); }
  // มีเรื่องสนุกที่แมพอื่น (แกล้งกัน ท่าไม้ตาย) แวะไปดู
  peek(m) { const now = performance.now(); if (this.mode !== "auto" || !MAPS.includes(m) || m === this.map || now < this.pin || now < this.rest || now - this.since < HOLD_MS) return; this.rest = now + REST_MS; this.go(m, PEEK_MS); }
  go(m, ms) { const now = performance.now(); this.until = now + ms; if (m === this.map) return; this.map = m; this.since = now; this.paint(true); }
  people() { const L = [...this.W.e.values()].filter((e) => e.n && e.t != null && MAPS.includes(e.map)), real = L.filter((e) => !e.n.startsWith("🤖")); return [L, real.length ? real : L]; }
  tick() {
    const now = performance.now(), [all, L] = this.people(), n = Object.fromEntries(MAPS.map((m) => [m, 0])); for (const e of all) n[e.map]++;
    for (const b of $$("[data-go]")) { const t = String(n[b.dataset.go]); if (b.lastChild.textContent !== t) b.lastChild.textContent = t; b.classList.toggle("none", t === "0"); }
    if (this.busy()) { this.until = Math.max(this.until, now + 3000); return; }
    if (this.mode === "auto") this.auto(now, n); if (this.mode === "who") this.chase(now, L);
  }
  auto(now, n) {
    const f = this.W.lb.find((f) => f.t > this.hit && f.map !== this.map && MAPS.includes(f.map)); if (f) { this.hit = f.t; const was = this.map; this.peek(f.map); if (this.map !== was) return; }
    const none = !n[this.map] && MAPS.some((m) => n[m]) && now - this.since > 6000 && now > this.pin; if (now < this.until && !none) return;
    const i = MAPS.indexOf(this.map), next = [1, 2, 3, 4, 5].map((d) => MAPS[(i + d) % 6]).find((m) => n[m]) ?? (n[this.map] ? this.map : MAPS[(i + 1) % 6]); this.go(next, BASE_MS + Math.min(6, n[next]) * 1500); // คนเยอะอยู่นานขึ้น
  }
  chase(now, L) {
    let e = this.W.e.get(this.who); if (e?.n && e.t != null) this.lost = now; else if (this.who && now - this.lost < 1500) return; else e = null; // เดินข้ามแมพหายไปแวบเดียว
    if (!e) this.lock = false; if (!e || (!this.lock && now > this.until)) { const o = L.filter((x) => x.id !== this.who).sort((a, b) => (this.seen.get(a.id) ?? 0) - (this.seen.get(b.id) ?? 0))[0]; if (o) { e = o; this.who = o.id; this.seen.set(o.id, now); this.until = now + WHO_MS; this.lost = now; } }
    if (e && e.map !== this.map && MAPS.includes(e.map)) { this.map = e.map; this.since = now; this.paint(true); } else if (this.shown !== (e ? this.who : null)) this.paint();
  }
  paint(cut) {
    const box = (this.box = $(".h-maps")); if (!box) return; const one = this.mode !== "all"; box.classList.toggle("one", one); const e = this.mode === "who" ? this.W.e.get(this.who) : null; this.shown = e ? this.who : null;
    for (const c of $$("[data-map]", box)) { const f = c.parentElement, on = one && c.dataset.map === this.map; f.classList.toggle("on", on); c.view.focus = on && e ? this.who : null; if (on && cut) { c.view.z = 1; f.classList.remove("cut"); void f.offsetWidth; f.classList.add("cut"); } }
    $$("[data-cm]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.cm === this.mode)); $$("[data-go]").forEach((b) => b.setAttribute("aria-pressed", one && b.dataset.go === this.map));
    let t = $("#cm-who"); if (!e) return t?.remove(); if (!t) { t = document.createElement("div"); t.id = "cm-who"; box.append(t); } const h = `${heroImg(e.h)}<span><small>${this.lock ? "ตามอยู่" : "กำลังตาม"}</small><b>${esc(e.n)}</b></span>`; if (t.innerHTML !== h) t.innerHTML = h;
  }
}
