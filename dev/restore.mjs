import { makeRoom, restoreRoom } from "../lib/roam.mjs"; import { sampleQuiz } from "../lib/quiz.mjs";
const ws = () => ({ readyState: 1, l: [], send(d) { this.l.push(JSON.parse(d)); }, close() {} });
for (const mode of ["quest", "roam"]) { const r = makeRoom("123456", sampleQuiz, { mode, mins: 5 }, () => {}), a = ws(), { pid } = r.join(a, { name: "A", hero: "mage" }); r.next(); if (mode === "quest") r.next(); else r.s.players[pid].gold = 77;
  await new Promise((f) => setTimeout(f, 500)); const s = JSON.parse(JSON.stringify(r.s)); r.close(); const r2 = restoreRoom("123456", s, () => {}), b = ws(), j = r2.join(b, { pid });
  console.log(mode, j.pid === pid, b.l.map((m) => m.t).join(), b.l.find((m) => m.t === "state").phase, b.l.find((m) => m.t === "me")?.gold ?? ""); r2.close(); }
process.exit();
