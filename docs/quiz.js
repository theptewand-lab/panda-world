const str = (v, n) => String(v ?? "").trim().slice(0, n);
export function cleanQuiz(q) {
  const questions = (Array.isArray(q?.questions) ? q.questions : []).slice(0, 100).map((x) => {
    const choices = (Array.isArray(x.choices) ? x.choices : []).slice(0, 4).map((c) => str(c, 200));
    const correct = [...new Set((Array.isArray(x.correct) ? x.correct : []).map(Number))].filter((i) => i >= 0 && i < choices.length);
    const image = typeof x.image === "string" && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(x.image) && x.image.length < 400000 ? x.image : "";
    return { text: str(x.text, 600), choices, correct, image, explain: str(x.explain, 600),
      time: Math.min(180, Math.max(5, Number(x.time) || 20)), points: Number(x.points) === 2 ? 2 : 1 };
  });
  return { title: str(q?.title, 100) || "ชุดคำถามใหม่", questions };
}
export function problems(quiz) {
  if (!quiz.questions.length) return "ชุดนี้ยังไม่มีคำถาม";
  for (const [i, x] of quiz.questions.entries()) {
    if (!x.text && !x.image) return `ข้อ ${i + 1} ยังไม่มีคำถาม`;
    if (x.choices.length < 2 || x.choices.some((c) => !c)) return `ข้อ ${i + 1} ยังใส่ตัวเลือกไม่ครบ`;
    if (!x.correct.length) return `ข้อ ${i + 1} ยังไม่ได้เลือกคำตอบที่ถูก`;
  }
  return null;
}
const mk = (text, choices, c, explain) => ({ text, choices, correct: [c], explain, image: "", time: 20, points: 1 });
export const sampleQuiz = { title: "ตัวอย่าง: English Warm-up M.6", questions: [
  mk("If I ___ more time, I would travel around the world.", ["have", "had", "will have", "having"], 1, "Second conditional: If + past simple, would + V1"),
  mk("Choose the word closest in meaning to “reluctant”.", ["eager", "unwilling", "famous", "careful"], 1, "reluctant = ไม่เต็มใจ, unwilling"),
  mk("The report ___ by the students yesterday.", ["wrote", "was written", "is written", "has written"], 1, "Passive voice ในอดีต: was/were + V3"),
  mk("She is interested ___ learning Korean.", ["in", "on", "at", "for"], 0, "interested in + V-ing"),
  mk("A: “Would you mind opening the window?”  B: “___”", ["Yes, please.", "Not at all.", "I don't think so.", "You're welcome."], 1, "Not at all = ไม่รังเกียจเลย ยินดีทำให้"),
  mk("Which sentence is correct?", ["He don't like tea.", "He doesn't likes tea.", "He doesn't like tea.", "He not like tea."], 2, "doesn't + V1 ไม่เติม s"),
  mk("The movie was so ___ that I fell asleep.", ["bored", "boring", "bore", "boredom"], 1, "-ing ใช้บอกลักษณะของสิ่งที่ทำให้รู้สึก"),
  mk("“Break the ice” means to ___.", ["damage something", "feel very cold", "start a friendly conversation", "stop working"], 2, "break the ice = เริ่มบทสนทนาให้หายเกร็ง"),
] };
