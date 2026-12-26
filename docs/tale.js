// เควสต์ใหญ่ 5 เรื่อง: เด้งขึ้นมาเองตามเวลา หรือเดินไปคุยกับตัวละครก็ได้ คนละ 4 ข้อ ตัดสินที่เซิร์ฟเวอร์
import { randomInt } from "./crypto.js?v=d60c67d0ff";
const L = [
  ["bear", "candy", "ป้าหมี", "Mama Bear", "รถขนมป้าหมี", "My food truck is so busy today! Can you help me serve the customers?", "ฟังลูกค้าสั่งเป็นภาษาอังกฤษ แล้วหยิบของให้ครบ"],
  ["owl", "castle", "หมอฮูก", "Dr. Owl", "คลินิกมังกร", "There are so many patients here! Could you give them some good advice?", "อ่านอาการของคนไข้ แล้วเลือกคำแนะนำที่ถูกต้อง"],
  ["pip", "sea", "ปิ๊ปเพนกวิน", "Pip", "เพนกวินหลงทาง", "Oh no, I'm lost! Can you read the directions and take me there?", "อ่านคำบอกทาง แล้วพาปิ๊ปเดินไปให้ถูกที่"],
  ["boo", "cave", "บูผีน้อย", "Boo", "ไดอารี่ผีน้อย", "My diary is in a mess. Will you help me fix my stories?", "เรียงเรื่องในไดอารี่ และเติมกริยาให้ถูก"],
  ["ruby", "sky", "รูบี้แพนด้าแดง", "Ruby", "แชทกับรูบี้", "Hi, I'm Ruby! Do you want to chat with me?", "เลือกข้อความตอบกลับให้เหมาะกับสถานการณ์"],
];
export const BIG = Object.fromEntries(L.map(([id, map, th, en, title, ask, task]) => [id, { id, map, th, en, title, ask, task }]));
const IDS = L.map((x) => x[0]), N = 4, PASS = 3, IDLE = 150e3, COIN = 15;
const mix = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = randomInt(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const NUM = ["no", "one", "two", "three", "four", "five"], cap = (s) => s[0].toUpperCase() + s.slice(1);

// ---------- 1 รถขนม: ฟังแล้วหยิบ ----------
export const FOOD = { donut: ["🍩", "donut", "donuts"], cookie: ["🍪", "cookie", "cookies"], cupcake: ["🧁", "cupcake", "cupcakes"], pretzel: ["🥨", "pretzel", "pretzels"], lolly: ["🍭", "lollipop", "lollipops"], pie: ["🥧", "pie", "pies"], banana: ["🍌", "banana", "bananas"], pancake: ["🥞", "pancake", "pancakes"], sandwich: ["🥪", "sandwich", "sandwiches"], milk: ["🥛", "glass of milk", "glasses of milk"] };
const WHO = ["🐰", "🦊", "🐸", "🐯", "🐨", "🐷", "🐵", "🦁"];
function bear() {
  const who = mix(WHO), many = (k, n) => `${NUM[n]} ${FOOD[k][n === 1 ? 1 : 2]}`, r = () => 1 + randomInt(3);
  return Array.from({ length: N }, (_, i) => {
    const [a, b, c, ...z] = mix(Object.keys(FOOD)), x = r(), y = r(), w = r(), goods = mix([a, b, c, ...z.slice(0, 3)]); let say, want;
    if (i === 0) { say = `Hello! Can I have ${many(a, x)} and ${many(b, y)}, please?`; want = { [a]: x, [b]: y }; }
    else if (i === 1) { say = `Good morning. I'd like ${many(a, x)}, ${many(b, y)} and ${many(c, w)}, please.`; want = { [a]: x, [b]: y, [c]: w }; }
    else if (i === 2) { const y2 = (y % 3) + 1; say = `I'll take ${many(a, x)} and ${many(b, y)}. Oh, sorry! I meant ${many(b, y2)}, not ${NUM[y]}.`; want = { [a]: x, [b]: y2 }; }
    else { say = `I need ${many(a, x)} for my mum and ${many(b, y)} for my brother. I don't want any ${c === "milk" ? "milk" : FOOD[c][2]} today.`; want = { [a]: x, [b]: y }; }
    return { type: "pick", who: who[i], say, goods, want, why: i === 2 ? "ลูกค้าเปลี่ยนใจตรง I meant ... ให้ใช้จำนวนใหม่" : i === 3 ? "I don't want any ... คือไม่เอาอย่างนั้น" : "จำนวนมากกว่าหนึ่ง คำนามเติม s" };
  });
}
// ---------- 2 คลินิก: [คนไข้, อาการ, ถูก, ผิด, ผิด, คำอธิบาย] ----------
const SICK = [
  ["🦊", "I have a sore throat and I can't stop coughing.", "You should drink warm water and rest your voice.", "You should drinking warm water and rest your voice.", "You should sing loudly all night.", "should + กริยาช่อง 1 (sore throat = เจ็บคอ)"],
  ["🐰", "I ate too much candy, and now my tooth hurts.", "You'd better see a dentist.", "You'd better to see a dentist.", "You'd better eat some more candy.", "had better + กริยาช่อง 1 ไม่มี to"],
  ["🐨", "I haven't slept well for three nights.", "Try not to use your phone before bed.", "Try not use your phone before bed.", "Try drinking more coffee before bed.", "try not to + กริยาช่อง 1 = พยายามอย่าทำ"],
  ["🐯", "I twisted my ankle while I was playing football.", "Put some ice on it and keep your leg up.", "Putting some ice on it and keep your leg up.", "Keep running until it feels better.", "ประโยคคำสั่งขึ้นต้นด้วยกริยาช่อง 1 (twist my ankle = ข้อเท้าพลิก)"],
  ["🐮", "I feel dizzy because I've been in the sun all day.", "You ought to sit in the shade and drink some water.", "You ought sit in the shade and drink some water.", "You ought to stay in the sun a little longer.", "ought to + กริยาช่อง 1 (dizzy = เวียนหัว)"],
  ["🐸", "My eyes are sore from looking at a screen for too long.", "Why don't you take a short break?", "Why don't you taking a short break?", "Why don't you watch another film?", "Why don't you + กริยาช่อง 1 ใช้แนะนำ"],
  ["🦁", "I've got a fever and a runny nose.", "If I were you, I would stay home and rest.", "If I were you, I will stay home and rest.", "If I were you, I would go swimming.", "If I were you, I would + กริยาช่อง 1"],
  ["🐵", "I cut my finger while I was cooking.", "You should clean the cut and put a plaster on it.", "You should to clean the cut and put a plaster on it.", "You should put some salt and chilli on it.", "should + กริยาช่อง 1 ไม่มี to (plaster = พลาสเตอร์)"],
  ["🐷", "I have a stomachache because I skipped lunch.", "You shouldn't skip meals. Have something light.", "You shouldn't skipping meals. Have something light.", "You should skip dinner, too.", "shouldn't + กริยาช่อง 1 (skip = งด ข้าม)"],
  ["🐹", "I feel so nervous about my exam tomorrow.", "How about going for a walk to relax?", "How about go for a walk to relax?", "How about staying up all night to worry?", "How about + กริยาเติม ing"],
];
const pick3 = (ok, a, b) => { const c = mix([ok, a, b]); return { choices: c, ok: c.indexOf(ok) }; };
const owl = () => mix(SICK).slice(0, N).map(([who, say, ok, a, b, why]) => ({ type: "sick", who, say, ...pick3(ok, a, b), why }));
// ---------- 3 บอกทาง: ตาราง 5x5 จุดยืนคือสี่แยก ----------
const SPOT = { bank: "🏦", school: "🏫", hospital: "🏥", "post office": "🏤", hotel: "🏨", castle: "🏰", fountain: "⛲", church: "⛪", "train station": "🚉", park: "🌳" };
const DIR = [[0, -1], [1, 0], [0, 1], [-1, 0]], inside = (x, y) => x >= 0 && x < 5 && y >= 0 && y < 5;
function route(i) {
  for (;;) {
    const turns = [1, 2, 1, 2][i], land = i > 1, from = [randomInt(5), 4], legs = [], seen = new Set([from.join()]); let [x, y] = from, d = 0, good = true;
    for (let k = 0; k <= turns && good; k++) {
      const n = (land ? 2 : 1) + randomInt(2); let turn = ""; if (k) { turn = randomInt(2) ? "right" : "left"; d = (d + (turn === "right" ? 1 : 3)) % 4; }
      for (let q = 0; q < n; q++) { x += DIR[d][0]; y += DIR[d][1]; if (!inside(x, y) || seen.has([x, y].join())) { good = false; break; } seen.add([x, y].join()); }
      legs.push({ n, turn, x, y, px: x - DIR[d][0], py: y - DIR[d][1] });
    }
    if (!good) continue; const names = mix(Object.keys(SPOT)), at = {}, put = (a, b) => (at[[a, b].join()] ??= names.pop()), blocks = (n) => `${NUM[n]} block${n > 1 ? "s" : ""}`; let say;
    if (!land) say = legs.map((l, k) => (k ? `Turn ${l.turn}. Walk ${blocks(l.n)}.` : `Go straight for ${blocks(l.n)}.`)).join(" ");
    else say = legs.map((l, k) => { const next = legs[k + 1], head = k ? `Turn ${l.turn} there. ` : ""; if (next) return `${head}Go straight until you get to the ${put(l.x, l.y)}.`; return `${head}Go past the ${put(l.px, l.py)} and stop at the next corner.`; }).join(" ");
    for (let t = 0; t < 40 && Object.keys(at).length < 7; t++) { const a = randomInt(5), b = randomInt(5); if ([a, b].join() !== from.join() && !(a === x && b === y)) put(a, b); }
    return { type: "walk", say, from, spots: Object.entries(at).map(([k, n]) => [...k.split(",").map(Number), SPOT[n], n]), to: [x, y], why: land ? "until you get to = เดินจนถึง, go past = เดินเลยไป" : "turn left/right = เลี้ยวซ้าย/ขวา โดยหันตามทิศที่กำลังเดิน" };
  }
}
const pip = () => Array.from({ length: N }, (_, i) => route(i));
// ---------- 4 ไดอารี่: [ชื่อ, 4 บรรทัด, บรรทัดที่เว้น, ถูก, ผิด, ผิด, คำอธิบาย] ----------
const DIARY = [
  ["A Rainy Day", ["I woke up late because my clock was broken.", "I ran to school without my umbrella.", "On the way, it started to rain heavily.", "When I arrived, my teacher gave me a dry towel."], 1, "ran", "run", "runned", "run → ran → run"],
  ["The Lost Cat", ["On Saturday, I found a small cat near my house.", "It looked hungry, so I gave it some fish.", "After it finished eating, I put up a poster with its photo.", "The next day, a girl saw the poster and came to take it home."], 0, "found", "founded", "finded", "find → found → found (founded แปลว่าก่อตั้ง)"],
  ["My First Cake", ["I wanted to make a cake for my mum's birthday.", "First, I went to the market to buy eggs and flour.", "Then I mixed everything and put it in the oven.", "An hour later, the cake was burnt, so we bought one instead."], 2, "put", "putted", "puts", "put → put → put ไม่เปลี่ยนรูป"],
  ["The Night Bus", ["Last night, I took the last bus home.", "I was so tired that I fell asleep on it.", "The driver woke me up at the final stop.", "I had to call my brother to pick me up."], 1, "fell", "felt", "falled", "fall → fell → fallen (felt มาจาก feel)"],
  ["A New Friend", ["A new student joined our class on Monday.", "At lunch that day, she sat alone, so I asked her to join us.", "We talked and found out that we liked the same band.", "By the end of the week, we had become best friends."], 1, "sat", "sit", "sitted", "sit → sat → sat"],
  ["The School Trip", ["Our bus left the school at six in the morning.", "Two hours later, we got to the national park.", "We walked up the hill and ate lunch at the top.", "On the way back, everyone was asleep on the bus."], 2, "ate", "eaten", "eated", "eat → ate → eaten"],
];
const boo = () => mix(DIARY).slice(0, N).map(([title, lines, i, ok, a, b, why], n) => n % 2 ? { type: "fill", title, lines: lines.map((x, k) => (k === i ? x.replace(` ${ok} `, " ____ ") : x)), at: i, full: lines[i], ...pick3(ok, a, b), why } : (() => { let s; do s = mix(lines); while (s.every((x, k) => x === lines[k])); return { type: "order", title, lines: s, ord: lines.map((x) => s.indexOf(x)), why: "ดูคำบอกเวลาและเหตุผลในแต่ละประโยค" }; })());
// ---------- 5 แชท: เรื่องละ 4 ข้อความต่อเนื่องกัน [รูบี้, ถูก, ผิด, ผิด, คำอธิบาย] ----------
const CHAT = [
  [["I have two tickets for my concert this Saturday. Would you like to come?", "I'd love to! Thanks for inviting me.", "Yes, I like. Thanks for invite me.", "You're welcome. See you yesterday.", "ตอบรับคำชวน: I'd love to! และ for + กริยาเติม ing"], ["Great! The show starts at 6 p.m. Shall we meet at 5?", "Sounds good. Where should we meet?", "I'm fine, thank you. And you?", "Sounds good. Where should we to meet?", "Sounds good ใช้ตอบตกลงกับข้อเสนอ"], ["In front of the main gate. It may be crowded, though.", "No problem. I'll call you when I get there.", "No problem. I'll call you when I will get there.", "Crowded is my favourite colour.", "หลัง when ที่พูดถึงอนาคต ใช้ present simple"], ["Perfect! Do you mind if I bring my little brother?", "Not at all. The more, the merrier!", "Yes, I do. Please bring him.", "Not at all. I hate little brothers.", "Do you mind...? ถ้าไม่รังเกียจ ตอบ Not at all"]],
  [["I'm so sad. I failed my dance test today.", "I'm sorry to hear that. Are you OK?", "Congratulations! You did it!", "I'm sorry to hearing that. Are you OK?", "I'm sorry to hear that ใช้แสดงความเสียใจ"], ["Not really. I practised every day for a month.", "Don't give up. You can try again.", "Don't giving up. You can try again.", "You must be very lazy.", "Don't + กริยาช่อง 1 (give up = ยอมแพ้)"], ["Thanks. My next test is on Friday. I'm nervous.", "I'll keep my fingers crossed for you!", "I'll cross the road for you!", "I'm glad you passed it.", "keep my fingers crossed = เอาใจช่วย"], ["You're such a good friend! Can I buy you an ice cream?", "That's very kind of you. Thank you!", "That's very kind from you. Thank you!", "Never mind. It was my fault.", "It's/That's kind of you ใช้ of"]],
  [["Help! I left my headphones in the music room. Could you do me a favour?", "Sure. What can I do for you?", "Sure. What I can do for you?", "No, thanks. I'm full.", "do me a favour = ช่วยอะไรหน่อย, คำถามเอา can ไว้หน้า I"], ["Could you check if they are still there?", "Of course. What do they look like?", "Of course. What does they look like?", "Of course. Do they like you?", "What do they look like? = หน้าตาเป็นอย่างไร"], ["They're pink with a star on each side.", "I've found them! They were under the piano.", "I've find them! They were under the piano.", "I have never been to a star.", "have + กริยาช่อง 3 (find → found)"], ["You saved my day! I don't know how to thank you.", "Don't mention it. I'm glad I could help.", "Please don't talk to me again.", "The same to you. Happy birthday!", "Don't mention it = ไม่เป็นไร ยินดี"]],
  [["Hey! I haven't seen you for ages. How have you been?", "I've been great, thanks. How about you?", "I've been to school by bus.", "I'm seventeen years old.", "How have you been? = ช่วงนี้เป็นอย่างไรบ้าง"], ["Busy! I've just come back from Japan.", "Wow! How was your trip?", "Wow! Have a nice trip!", "Wow! How were your trip?", "เพื่อนกลับมาแล้ว จึงถามว่าไปเที่ยวเป็นอย่างไร"], ["Amazing! But I was stuck at the airport for ten hours.", "Oh no! That must have been tiring.", "Oh no! That must be tire.", "That's wonderful. Well done!", "must have + ช่อง 3 = คงจะ... (เรื่องในอดีต)"], ["It was! Anyway, I have a gift for you. Are you free tomorrow?", "I'm afraid I have a class, but I'm free on Sunday.", "Yes, it's free. You don't have to pay.", "I'm afraid of tomorrow.", "I'm afraid (that)... ใช้ปฏิเสธอย่างสุภาพ"]],
];
const ruby = () => CHAT[randomInt(CHAT.length)].map(([say, ok, a, b, why]) => ({ type: "chat", say, ...pick3(ok, a, b), why }));
export const MAKE = { bear, owl, pip, boo, ruby };

// ข้อความที่ส่งให้มือถือ ห้ามมีเฉลย
const open = (q) => { const { want, ok, to, ord, full, why, ...o } = q; return o; };
export const judge = (q, a) => {
  if (q.type === "pick") return !!a && typeof a === "object" && q.goods.every((k) => (Number(a[k]) || 0) === (q.want[k] || 0));
  if (q.type === "walk") return Array.isArray(a) && a[0] === q.to[0] && a[1] === q.to[1];
  if (q.type === "order") return Array.isArray(a) && a.length === 4 && q.ord.every((v, i) => a[i] === v);
  return a === q.ok;
};
const right = (q) => (q.type === "pick" ? { want: q.want } : q.type === "walk" ? { to: q.to } : q.type === "order" ? { ord: q.ord } : { ok: q.ok, full: q.full });

export const Tale = {
  // ระยะห่างของเควสต์: 5 นาทีต่อเรื่อง ห้องสั้นย่อลงให้ครบ 5 เรื่องก่อนหมดเวลา
  taleGap() { return Math.max(60e3, Math.min(300e3, (this.s.mins * 6e4) / 6)); },
  taleReset() { this.s.nextTale = Date.now() + this.taleGap(); this.s.tales = mix(IDS); },
  taleTick(now) {
    const s = this.s; if (!s.tales) this.taleReset();
    for (const [pid, T] of this.tales) if (now > T.until) { this.tales.delete(pid); this.crewDone(pid, T.id, false); this.taleFree(pid); this.tell(pid, { t: "npcshut" }); }
    if (s.tales.length && now > s.nextTale && this.remain() > 70e3) { const id = s.tales.shift(), c = BIG[id]; s.nextTale = now + this.taleGap(); for (const p of this.list()) if (p.on && !p.badges?.includes(id)) p.due = id; this.hostsSend({ t: "tale", id, title: c.title, en: c.en, n: 5 - s.tales.length }); this.feed(`เควสต์ “${c.title}” มาแล้ว`, "quest"); }
    for (const e of this.ents.values()) { const p = e.pid && this.s.players[e.pid]; if (!p?.due || this.busy(e.pid) || now < (e.calm || 0)) continue; const id = p.due, must = !!p.must; p.due = null; p.must = false; if (must || !p.badges?.includes(id)) this.taleAsk(e.pid, id, true, must); }
    this.crewCheck();
  },
  taleAsk(pid, id, auto, must = false) {
    const c = BIG[id], p = this.s.players[pid], e = this.ent(pid), got = !must && !!p.badges?.includes(id); if (this.tales.has(pid)) return;
    this.talks.set(pid, { id, k: got ? "bye" : "tale", must, until: Date.now() + (must ? 25e3 : auto ? 60e3 : 40e3) }); if (e) this.rebase(e);
    this.tell(pid, { t: "tale", k: "ask", auto: !!auto, must, id, th: c.th, en: c.en, title: c.title, say: got ? "Thank you again for your help, my friend!" : c.ask, sub: got ? "ขอบคุณอีกครั้งที่มาช่วยนะ" : c.task, got, badges: p.badges ?? [] });
  },
  taleStart(pid, id) { this.tales.set(pid, { id, i: 0, qs: MAKE[id](), ok: 0, gold: 0, res: null, hint: false, until: Date.now() + IDLE }); const e = this.ent(pid); if (e) this.rebase(e); this.taleCard(pid); },
  taleCard(pid) { const T = this.tales.get(pid); if (!T) return; const c = BIG[T.id], q = T.qs[T.i]; this.tell(pid, { t: "tale", k: "play", id: T.id, title: c.title, i: T.i, n: N, ok: T.ok, hint: T.hint, q: open(q), past: q.type === "chat" ? T.qs.slice(0, T.i).map((x) => [x.say, x.choices[x.ok]]) : undefined, res: T.res }); },
  // ---------- ครูสั่งเควสต์ให้ทำพร้อมกันทั้งห้อง ----------
  taleInfo() { const on = this.list().filter((p) => p.on); this.hostsSend({ t: "taleinfo", on: on.length, list: IDS.map((id) => ({ id, title: BIG[id].title, th: BIG[id].th, task: BIG[id].task, got: on.filter((p) => p.badges?.includes(id)).length })) }); },
  taleAll(id) {
    const c = typeof id === "string" && Object.hasOwn(BIG, id) ? BIG[id] : null, s = this.s, now = Date.now(), no = (text) => this.hostsSend({ t: "camperr", text }); if (!c || s.hold || !this.playing) return;
    const pids = Object.keys(s.players).filter((k) => s.players[k].on); if (!pids.length) return no("ยังไม่มีนักเรียนในห้อง"); if (this.remain() < 120e3) return no("เวลาเหลือไม่ถึง 2 นาที กดเพิ่มเวลาก่อนแล้วค่อยสั่งเควสต์");
    if (!s.tales) this.taleReset(); s.tales = s.tales.filter((x) => x !== id); s.nextTale = Math.max(s.nextTale, now + this.taleGap()); this.crew = { id, all: new Set(pids), done: new Map(), key: "" };
    for (const pid of pids) { const p = s.players[pid]; if (this.tales.get(pid)?.id === id) continue; p.due = id; p.must = true; const t = this.talks.get(pid); if (t?.k === "tale") { this.talks.delete(pid); } }
    this.hostsSend({ t: "tale", id, title: c.title, en: c.en, all: true }); this.feed(`ครูสั่งเควสต์ “${c.title}” ทั้งห้อง`, "quest"); this.crewCheck();
  },
  crewDone(pid, id, pass) { const c = this.crew; if (c?.id === id && c.all.has(pid)) c.done.set(pid, pass); },
  crewCheck() {
    const c = this.crew; if (!c) return; const on = [...c.all].filter((pid) => this.s.players[pid]?.on || c.done.has(pid)), pass = [...c.done.values()].filter(Boolean).length, over = c.done.size >= on.length, key = `${on.length}/${c.done.size}/${pass}`;
    if (key === c.key && !over) return; c.key = key; if (over) this.crew = null; this.hostsSend({ t: "crew", id: c.id, title: BIG[c.id].title, n: on.length, done: c.done.size, pass, over });
  },
  taleFree(pid) { const e = this.ent(pid); if (e) { e.calm = Date.now() + 3500; e.t0 = Date.now(); e.sp = 0; this.rebase(e); } },
  taleMsg(pid, m) {
    const T = this.tales.get(pid), p = this.s.players[pid]; if (!T || !p || this.s.hold) return; T.until = Date.now() + IDLE;
    if (m.quit === true) { this.tales.delete(pid); this.crewDone(pid, T.id, false); this.taleFree(pid); return this.me(pid); }
    if (m.hint === true && !T.res) { T.hint = true; return; }
    if (m.next === true && T.res) { if (++T.i < N) { T.res = null; T.hint = false; return this.taleCard(pid); } return this.taleEnd(pid, T, p); }
    if (!("a" in m) || T.res) return; const q = T.qs[T.i], ok = judge(q, m.a), gold = ok ? (q.type === "pick" && T.hint ? 8 : COIN) : 0;
    if (ok) { T.ok++; T.gold += gold; p.gold += gold; p.xp += 10; } T.res = { hit: ok, gold, why: q.why, a: q.type === "pick" || q.type === "walk" || q.type === "order" ? null : Number.isInteger(m.a) ? m.a : null, ...right(q) };
    this.tell(pid, { t: "tale", k: "res", ok: T.ok, ...T.res, res: T.res }); this.me(pid);
  },
  taleEnd(pid, T, p) {
    const c = BIG[T.id], pass = T.ok >= PASS; this.tales.delete(pid); this.crewDone(pid, T.id, pass); p.badges ??= []; let gold = 0, xp = 0, king = false;
    if (pass && !p.badges.includes(T.id)) { p.badges.push(T.id); gold = 80; xp = 60; king = p.badges.length === IDS.length; if (king) { gold += 200; xp += 100; this.shout(p, "ครบ 5 เควสต์ เป็น Panda Legend แล้ว!", "crown"); } this.feed(`${p.name} ได้ตรา ${c.title}`, "star"); p.gold += gold; p.xp += xp; }
    this.taleFree(pid); if (pass) this.fx(pid, "win", gold); this.tell(pid, { t: "tale", k: "end", id: T.id, title: c.title, th: c.th, pass, ok: T.ok, n: N, gold: gold + T.gold, xp: xp + T.ok * 10, king, badges: p.badges }); this.me(pid);
  },
};
