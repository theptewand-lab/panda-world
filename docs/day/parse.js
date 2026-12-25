const LET = { ก: 0, ข: 1, ค: 2, ง: 3, a: 0, b: 1, c: 2, d: 3, 1: 0, 2: 1, 3: 2, 4: 3 };
const q0 = () => ({ text: "", choices: [], correct: [], image: "", explain: "", time: 20, points: 1 });
function cells(t) { // อ่านตารางที่คัดลอกจาก Excel รวมเซลล์ที่มีขึ้นบรรทัดใหม่ในเครื่องหมายคำพูด
  const rows = [[]]; let c = "", q = false; const end = () => { rows.at(-1).push(c.trim()); c = ""; };
  for (let i = 0; i < t.length; i++) { const ch = t[i]; if (q) { if (ch === '"') { if (t[i + 1] === '"') { c += '"'; i++; } else q = false; } else c += ch; } else if (ch === '"' && c === "" && /(^|[\t\n])$/.test(t.slice(0, i)) && /"(\t|\n|$)/.test(t.slice(i + 1))) q = true; else if (ch === "\t") end(); else if (ch === "\n") { end(); rows.push([]); } else c += ch; }
  end(); return rows.filter((r) => r.some(Boolean));
}
function key(s, choices) { const out = []; const v = String(s ?? "").trim(); const ix = choices.findIndex((c) => c === v); if (ix >= 0) return [ix]; for (const x of v.toLowerCase().split(/[\s,/]+/)) { const k = LET[x.replace(/[().]/g, "")]; if (k != null && k < choices.length) out.push(k); } return [...new Set(out)]; }
export function parseQuiz(raw) {
  const t = raw.replace(/\r\n?/g, "\n").replace(/\u00a0/g, " ");
  if (t.split("\n").filter((l) => (l.match(/\t/g) || []).length >= 3).length) return cells(t).filter((r, i) => !(i === 0 && /^(คำถาม|โจทย์|question)/i.test(r[0]) && /เฉลย|answer|correct|ตอบ/i.test(r.join(" ")))).map((r) => { const all = r.slice(1, 5); while (all.length > 2 && !all.at(-1)) all.pop(); const s = parseInt(r[6]); return { ...q0(), text: r[0], choices: all, correct: key(r[5], all), time: s >= 5 && s <= 180 ? s : 20, explain: r[7] || "" }; }).filter((q) => q.text && !q.text.startsWith("(ตัวอย่าง)") && q.choices.filter(Boolean).length >= 2);
  const out = []; let q = null;
  for (const line of t.split("\n").map((l) => l.trim()).filter(Boolean)) {
    const a = line.match(/^(?:เฉลย|คำตอบ|ตอบ|answer|ans|key)\s*(?:ข้อ)?\s*[:：.]?\s*(.+)$/i), e = line.match(/^(?:อธิบาย|คำอธิบาย|explanation)\s*[:：]?\s*(.+)$/i), one = /^\*?\s*(?:[ก-ง]|[a-d])\s*[.)]/i;
    if (a && q?.choices.length) { q.correct = key(a[1], q.choices); continue; } if (e && q) { q.explain = e[1]; continue; }
    if (one.test(line) && q) { for (const p of line.split(/(?:\t|\s{2,})(?=\*?\s*(?:[ก-ง]|[a-d])\s*[.)])/i)) { if (q.choices.length >= 4) break; if (/^\*/.test(p.trim())) q.correct.push(q.choices.length); q.choices.push(p.trim().replace(/^\*?\s*(?:[ก-ง]|[a-d])\s*[.)]\s*/i, "")); } continue; }
    const n = line.replace(/^(?:ข้อ(?:ที่)?\s*)?\d+\s*[.)]\s*/, "");
    if (!q || q.choices.length || n !== line) { q = q0(); out.push(q); q.text = n; } else q.text += "\n" + n;
  }
  return out.filter((x) => x.choices.length >= 2);
}
export function toCSV(s) {
  const c = (v) => { v = String(v ?? ""); if (typeof v === "string" && /^[=+\-@\t]/.test(v) && isNaN(v)) v = "'" + v; return `"${v.replace(/"/g, '""')}"`; };
  const head = ["อันดับ", "ชื่อ", "ตอบถูก", s.mode === "roam" ? "จำนวนครั้งที่ตอบ" : "จำนวนข้อ", "คะแนนเกม", "เลเวล", "ถูกติดกันสูงสุด", ...(s.mode === "roam" ? ["ชนะดวล", "พูดเฉลี่ย (%)"] : []), ...s.report.map((q) => `ข้อ ${q.n + 1}${s.mode === "roam" ? " (ครั้งแรก)" : ""}`)];
  return [head, ...s.players.map((p, i) => [i + 1, p.name, p.right, s.mode === "roam" ? p.tries ?? 0 : s.total, p.score, p.lv, p.best, ...(s.mode === "roam" ? [p.won ?? 0, p.said?.length ? Math.round(p.said.reduce((a, b) => a + b, 0) / p.said.length) : ""] : []), ...s.report.map((q) => ({ 1: "1", 0: "0", "-1": "ไม่ตอบ" })[p.log[q.n]] ?? "")])].map((r) => r.map(c).join(",")).join("\r\n");
}
