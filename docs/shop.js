// ร้านค้าภาษาอังกฤษ: เลือกประโยคสั่งซื้อที่ถูกต้องและสุภาพ {a} = ชื่อสินค้า
import { randomInt } from "./crypto.js?v=f67c5c3d3a";
export const GOODS = { boots: [60, "a pair of winged boots"], sword: [80, "a magic sword"], potion: [80, "a lucky potion"], shield: [90, "a star shield"], lens: [100, "a magnifying glass"], mirror: [120, "a magic mirror"], key: [150, "a golden key"], peace: [90, "a peace bubble"], snail: [40, "a sleepy snail"], ice: [60, "an ice crystal"], wind: [60, "a little tornado"], banana: [40, "a banana peel"], wand: [60, "a magic wand"], drain: [80, "a level-down curse"], dark: [70, "a sleepy lantern"], slide: [70, "a dizzy phone"], blur: [70, "a pair of foggy glasses"], flip: [70, "an upside-down phone"], snow: [70, "a snow cloud"], ink: [70, "an ink bottle"] };
export const LINES = [
  ["Could I have {a}, please?", ["Could I has {a}, please?", "Could I having {a}, please?"], "หลัง could ใช้กริยาช่อง 1 ไม่เติมอะไร"],
  ["I'd like to buy {a}, please.", ["I'd like buy {a}, please.", "I'd like to buying {a}, please."], "would like to + กริยาช่อง 1"],
  ["Do you have {a} in stock?", ["Does you have {a} in stock?", "Are you have {a} in stock?"], "ประธาน you ใช้ do ในประโยคคำถาม"],
  ["Would you mind showing me {a}?", ["Would you mind to show me {a}?", "Would you mind show me {a}?"], "would you mind + V-ing"],
  ["Can I pay for {a} with coins?", ["Can I pay to {a} with coins?", "Can I paying for {a} with coins?"], "pay for + สิ่งของ และหลัง can ใช้กริยาช่อง 1"],
  ["May I take a look at {a}?", ["May I take a look to {a}?", "May I took a look at {a}?"], "take a look at และหลัง may ใช้กริยาช่อง 1"],
  ["I'm looking for {a}.", ["I'm look for {a}.", "I looking for {a}."], "Present continuous: am/is/are + V-ing"],
  ["I'll take {a}, thank you.", ["I'll takes {a}, thank you.", "I'll taking {a}, thank you."], "หลัง will ใช้กริยาช่อง 1"],
  ["Could you tell me how much {a} costs?", ["Could you tell me how much does {a} cost?", "Could you tell me how much {a} cost?"], "คำถามทางอ้อม: เรียงแบบบอกเล่า และประธานเอกพจน์เติม s"],
  ["I was wondering if I could buy {a}.", ["I was wondering if could I buy {a}.", "I was wonder if I could buy {a}."], "I was wondering if + ประธาน + กริยา"],
  ["Is there any discount on {a}?", ["Are there any discount on {a}?", "Is there any discount in {a}?"], "discount เอกพจน์ใช้ is และใช้ on"],
  ["Please wrap {a} for me.", ["Please to wrap {a} for me.", "Please wraps {a} for me."], "ประโยคขอร้องใช้กริยาช่อง 1 นำ"],
];
export function order(k, last) { let i; do i = randomInt(LINES.length); while (i === last); const [ok, bad, why] = LINES[i], put = (s) => s.replace("{a}", GOODS[k][1]), all = [ok, ...bad]; for (let j = 2; j > 0; j--) { const x = randomInt(j + 1); [all[j], all[x]] = [all[x], all[j]]; } return { i, choices: all.map(put), ok: all.indexOf(ok), right: put(ok), why }; }

// ภารกิจพูด: ประโยคสมบูรณ์จากชุดคำถามของครูก่อน ถ้าชุดนั้นไม่มีให้ใช้ประโยคสำรอง
const SAY = ["Nice to meet you. How are you today?", "I usually get up early in the morning.", "Could you speak more slowly, please?", "My favourite subject at school is English.", "I am looking forward to seeing you again.", "What would you like to do after school?", "I have never been to another country.", "Thank you very much for your help.", "The weather is really nice today.", "I would like to order some food, please."];
export function sayLine(qs, used) {
  const lines = qs.map((q) => { const c = q.choices[q.correct[0]] ?? "", t = q.text.replace(/\s+/g, " ").trim(); if (/_{2,}/.test(t) && !/[ก-๙]/.test(t + c) && (t.match(/_{2,}/g) || []).length === 1) return t.replace(/_{2,}/, c).replace(/\s+([.,?!])/g, "$1").replace(/([.?!])\1$/, "$1"); return /^[A-Z][^ก-๙]*[.?!]$/.test(c) && c.split(" ").length > 3 ? c : null; }).filter((x) => x && x.length < 110 && x.split(" ").length > 2 && !/["“”:=]/.test(x));
  const all = [...new Set(lines.length ? lines : SAY)]; let pool = all.filter((x) => !used.includes(x)); if (!pool.length) { const last = used.at(-1); used.length = 0; pool = all.length > 1 ? all.filter((x) => x !== last) : all; } const t = pool[randomInt(pool.length)]; used.push(t); return t;
}
