// ปุ่มโจมตี: ตีมอนสเตอร์ใกล้ตัวให้น็อก (2-6 ทีตามระดับ ดู RANK ใน land.mjs) แล้วต้องตอบคำถามถึงจะได้รางวัล (น็อกแล้วตอบถูกได้โบนัส) ตีเพื่อนได้แค่เอฟเฟกต์ ไม่เสียอะไร
import { randomInt } from "./crypto.js?v=83ff6e9e11";
import { RANK } from "./land.js?v=83ff6e9e11";
export const REACH = 270, COOL = 380, KO_MS = 1150, BONUS = 10;
export const Strike = {
  strike(pid) {
    const e = this.ent(pid), p = this.s.players[pid], now = Date.now(); if (!e || !p || this.busy(pid) || now < (e.hitAt || 0) || e.ice > now || e.nap > now || e.slip > now) return; e.hitAt = now + COOL; e.calm = Math.max(e.calm || 0, now + 1600); // กำลังสู้อยู่ เดินชนไม่ตัดจังหวะ
   
    const [x, y] = this.at(e, now), near = (ok, r) => { let b = null, d = r; for (const o of this.ents.values()) { if (o === e || o.map !== e.map || !ok(o)) continue; const [a, c] = this.at(o, now), q = Math.hypot(a - x, (c - y) * 1.3); if (q < d) { d = q; b = o; } } return b; };
    const m = near((o) => o.mon && !o.hide && this.beats(pid, o), REACH) || near((o) => o.mon && !o.hide, REACH), t = m || near((o) => o.pid && !this.busy(o.pid) && !(o.peace > now), 190), out = { t: "hit", id: e.id, h: p.hero, n: 0 };
    if (!t) return this.near2(e.map, out);
    const [a, b] = this.at(t, now); Object.assign(out, { to: t.id, x: Math.round(a), y: Math.round(b), n: 1 });
    if (m && !this.beats(pid, m)) { out.n = 0; out.block = true; this.tooStrong(pid, m); }
    else if (m) {
      // นับแยกรายคน เพื่อนมาแย่งตีทีสุดท้ายไม่ได้
      const HITS = RANK[m.r ?? 1].hits, h = ((m.hits ??= {})[pid] ??= { n: 0, at: 0 }); if (now - h.at > 9000) h.n = 0; h.at = now; h.n++; out.n = h.n; out.max = HITS; out.lb = this.charge(pid); out.crit = randomInt(5) === 0 || h.n >= HITS; out.v = (out.crit ? 80 : 30) + randomInt(20) + h.n * 10;
      if (h.n >= HITS) { out.ko = true; p.kn = (p.kn ?? 0) + 1; m.hits = null; m.hide = now + 3500 + randomInt(1500); this.gone.push([m.id, m.map]); this.kos.set(pid, { at: now + KO_MS, mult: this.prize(m), foe: { r: m.r ?? 1, lv: m.lv ?? 1 } }); this.rebase(e, x, y); }
      else { const d = a >= x ? 1 : -1; m.think = now + 1800; this.rebase(m, a + d * 34, b); } // ถอยนิดหนึ่งแล้วมึนอยู่กับที่
    }
    this.near2(e.map, out);
  },
  koTick(now) { for (const [pid, k] of this.kos) if (now >= k.at) { this.kos.delete(pid); if (this.ent(pid) && !this.busy(pid)) { this.quest([pid], "mon", k.mult, k.foe && { foe: k.foe }); const q = this.quests.get(pid); if (q) { q.ko = true; q.lb = k.lb || 0; } } } },
};
