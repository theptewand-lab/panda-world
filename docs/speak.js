// ภารกิจพูด: นักเรียนพูดประโยคใส่ไมค์มือถือ เบราว์เซอร์แปลงเสียงเป็นข้อความ แล้วเครื่องครูเทียบกับโจทย์ทีละคำเป็นเปอร์เซ็นต์
import { randomInt } from "./crypto.js?v=8fc4655198";
import { sayLine } from "./shop.js?v=8fc4655198";
export const PASS = 70, GREAT = 90, TRIES = 3;
const SHORT = { "won't": "will not", "can't": "can not", cannot: "can not", "shan't": "shall not", "let's": "let us", gonna: "going to", wanna: "want to", gotta: "got to", ok: "okay" };
const SAME = {}; for (const l of ["their there", "to too two 2", "hear here", "write right", "buy by bye", "wear where", "weak week", "see sea", "son sun", "meet meat", "no know", "new knew", "hour our", "eight ate", "four for", "one won", "piece peace", "read red", "blue blew", "flower flour", "wait weight", "break brake", "past passed", "whole hole", "mail male", "through threw", "center centre", "theater theatre", "favorite favourite", "color colour", "neighbor neighbour", "gray grey", "program programme", "practice practise", "mom mum", "traveling travelling", "traveled travelled", "realize realise"]) { const [a, ...r] = l.split(" "); for (const w of r) SAME[w] = a; }
const ONES = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split(" "), TENS = ",,twenty,thirty,forty,fifty,sixty,seventy,eighty,ninety".split(",");
const num = (n) => (n < 20 ? ONES[n] : TENS[Math.floor(n / 10)] + (n % 10 ? " " + ONES[n % 10] : ""));
// ตัดคำให้อยู่ในรูปเดียวกันทั้งโจทย์และเสียงที่ได้ยิน: I'm = I am, 5 = five, centre = center
export const words = (t) => String(t).toLowerCase().replace(/[’‘]/g, "'").replace(/[-–—/…]/g, " ").replace(/[^a-z0-9' ]/g, " ").split(/\s+/).flatMap((w) => {
  w = w.replace(/^'+|'+$/g, ""); if (!w) return []; w = SHORT[w] ?? w.replace(/n't$/, " not").replace(/'m$/, " am").replace(/'re$/, " are").replace(/'ve$/, " have").replace(/'ll$/, " will").replace(/'d$/, " would").replace(/^(it|he|she|that|what|where|who|there|here|how)'s$/, "$1 is").replace(/'/g, "");
  return w.replace(/\b\d{1,2}\b/g, (d) => num(+d)).split(" ").filter(Boolean).map((x) => SAME[x] ?? x); });
const like = (a, b) => { if (a === b) return 1; const n = Math.max(a.length, b.length); if (n < 4) return 0; let p = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { const q = [i]; for (let j = 1; j <= b.length; j++) q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1])); p = q; } return 1 - p[b.length] / n >= 0.7 ? 0.5 : 0; };
// คืนเปอร์เซ็นต์และผลรายคำ (1 ตรง, 0.5 ใกล้เคียง, 0 ไม่ได้ยิน) เลือกข้อความที่ตรงที่สุดจากที่ระบบได้ยิน
export function judge(text, alts) {
  const parts = String(text).split(/\s+/).filter(Boolean).map((w) => [w, words(w)]), T = parts.flatMap((p) => p[1]); let best = { pc: 0, words: parts.map(([w, t]) => [w, t.length ? 0 : 1]), heard: String(alts[0] ?? "").slice(0, 200) }; if (!T.length) return best;
  for (const alt of alts) {
    const H = words(alt), D = Array.from({ length: T.length + 1 }, () => Array(H.length + 1).fill(0)); if (!H.length) continue;
    for (let i = 1; i <= T.length; i++) for (let j = 1; j <= H.length; j++) D[i][j] = Math.max(D[i - 1][j], D[i][j - 1], D[i - 1][j - 1] + like(T[i - 1], H[j - 1]));
    const got = Array(T.length).fill(0); for (let i = T.length, j = H.length; i && j; ) { const v = like(T[i - 1], H[j - 1]); if (v && D[i][j] === D[i - 1][j - 1] + v) { got[--i] = v; j--; } else if (D[i][j] === D[i - 1][j]) i--; else j--; }
    const pc = Math.round((100 * D[T.length][H.length]) / Math.max(T.length, H.length * 0.85)); if (pc > best.pc) { let k = 0; best = { pc, heard: String(alt).slice(0, 200), words: parts.map(([w, t]) => { const g = got.slice(k, (k += t.length)); return [w, g.length ? Math.floor((2 * g.reduce((a, b) => a + b, 0)) / g.length) / 2 : 1]; }) }; }
  }
  return best;
}
export const Speak = {
  speak() { if (!this.hold("speak", { solo: null, res: {}, mic: {}, claps: 0 })) return; this.nextLine(); },
  nextLine(text) { const h = this.s.hold, s = this.s; if (h?.k !== "speak") return; const t = typeof text === "string" ? text.replace(/\s+/g, " ").trim().slice(0, 160) : ""; h.text = t && words(t).length ? t : t ? h.text : sayLine(s.qs, (s.said ??= [])); h.n = s.lineN = (s.lineN || 0) + 1; h.res = {}; h.claps = 0; if (h.solo) this.someone(); this.castHold(); },
  // สุ่มคนที่ยังพูดน้อยที่สุดออกมาพูดทีละคน
  someone() { const h = this.s.hold, on = Object.entries(this.s.players).filter(([, p]) => p.on && this.counts(p)), min = Math.min(...on.map(([, p]) => p.spoke || 0)); let from = on.filter(([pid, p]) => (p.spoke || 0) === min && pid !== h.solo); if (!from.length) from = on.filter(([pid]) => pid !== h.solo); if (!from.length) from = on; h.solo = from.length ? from[randomInt(from.length)][0] : null; if (h.solo) delete h.res[h.solo]; h.claps = 0; },
  speakWho(all) { const h = this.s.hold; if (h?.k !== "speak") return; if (all) h.solo = null; else this.someone(); this.castHold(); },
  micState(pid, v) { const h = this.s.hold; if (h?.k !== "speak" || !["on", "rec", "no"].includes(v)) return; h.mic[pid] = v; this.spkSoon(); },
  spoke(pid, alts) {
    const h = this.s.hold, p = this.s.players[pid]; if (h?.k !== "speak" || !p || (h.solo && h.solo !== pid) || !Array.isArray(alts)) return; alts = alts.filter((a) => typeof a === "string" && a.trim()).slice(0, 5).map((a) => a.slice(0, 300)); if (!alts.length) return;
    const r = (h.res[pid] ??= { n: 0, pc: 0, paid: 0 }); if (r.n >= TRIES) return; const j = judge(h.text, alts), was = r.ok; if (!r.n) p.spoke = (p.spoke || 0) + 1; r.n++; h.mic[pid] = "on"; if (r.n === 1 || j.pc > r.pc) { r.pc = j.pc; r.heard = j.heard; } if (r.pc >= PASS) r.ok = true;
    (p.said ??= {})[h.n] = r.pc; const v = this.spkPay(p, r); if (r.ok && !was) this.feed(`${p.name} พูดผ่าน ${r.pc}%`, "mic"); this.tell(pid, { t: "spoken", pc: j.pc, best: r.pc, ok: j.pc >= PASS, done: !!r.ok, words: j.words, heard: j.heard, left: TRIES - r.n, v }); this.spkSoon();
  },
  // จ่ายเฉพาะส่วนต่างเมื่อทำได้ดีขึ้น: ได้พูด 20, ผ่าน 120, เยี่ยม 200
  spkPay(p, r) { const v = r.pc >= GREAT ? 200 : r.ok ? 120 : 20, d = Math.max(0, v - r.paid); r.paid += d; p.gold += d; p.xp += Math.round(d / 2); return d; },
  speakPass(id) { const h = this.s.hold, pid = Object.keys(this.s.players).find((k) => this.s.players[k].id === id); if (h?.k !== "speak" || !pid) return; const p = this.s.players[pid], r = (h.res[pid] ??= { n: 0, pc: 0, paid: 0 }); if (r.ok) return; if (!r.n) p.spoke = (p.spoke || 0) + 1; r.ok = r.man = true; const v = this.spkPay(p, r); this.tell(pid, { t: "spoken", man: true, best: r.pc, ok: true, done: true, left: TRIES - r.n, v }); this.feed(`ครูให้ ${p.name} ผ่านภารกิจพูด`, "mic"); this.spkSoon(); },
  spkList() { const h = this.s.hold; return Object.entries(this.s.players).filter(([pid, p]) => p.on || h.res[pid]).map(([pid, p]) => { const r = h.res[pid]; return { id: p.id, name: p.name, hero: p.hero, n: r?.n || 0, pc: r?.n ? r.pc : null, ok: !!r?.ok, man: !!r?.man, heard: r?.heard ?? "", mic: h.mic[pid] ?? "" }; }); },
  spkSoon() { this.spkT ??= setTimeout(() => { this.spkT = null; if (this.s.hold?.k === "speak") this.hostsSend({ t: "spk", list: this.spkList() }); }, 250); },
  speakFor(pid, left) {
    const h = this.s.hold, S = this.s.players[h.solo], r = pid && h.res[pid]; return { t: "hold", k: "speak", left, n: h.n, text: h.text, solo: S ? { id: S.id, name: S.name, hero: S.hero } : null, claps: h.claps, pass: PASS, tries: TRIES, ...(pid ? { you: !h.solo || h.solo === pid, mine: r ? { best: r.pc, done: !!r.ok, left: TRIES - r.n } : null } : { list: this.spkList() }) };
  },
  clap() { const h = this.s.hold; if (h?.k !== "speak") return; h.claps++; this.clapT ??= setTimeout(() => { this.clapT = null; if (this.s.hold?.k === "speak") this.hostsSend({ t: "claps", n: this.s.hold.claps }); }, 250); },
};
