// NPC แมพละสองคน: คุย รับภารกิจ ทำครบแล้วได้ความสามารถถาวรตลอดเกม (รับได้ทีละภารกิจ)
// [id, แมพ, ชื่อไทย, ชื่ออังกฤษ, ชนิดภารกิจ, จำนวน, คำขอ EN, คำขอ TH, ความสามารถ, ผลของความสามารถ, ไอคอน, ปลายทาง(จดหมาย)]
import { BIG } from "./tale.js?v=49680fa594";
const L = [
  ["tao", "forest", "ลุงเต่าเต๋า", "Grandpa Tao", "letter", 1, "Could you take this letter to Digger in the Crystal Cave?", "ช่วยเอาจดหมายไปให้ดุ๊กดิ๊กที่ถ้ำคริสตัล", "เท้าไว", "เดินเร็วขึ้น 15%", "boots", "mole"],
  ["mimi", "forest", "มีมี่กระรอก", "Mimi", "here", 3, "Please answer three questions correctly in this forest.", "ตอบถูก 3 ข้อในป่าไผ่", "ลูกโอ๊กนำโชค", "ตอบถูกได้เหรียญเพิ่มข้อละ 8", "gold"],
  ["mole", "cave", "ดุ๊กดิ๊กตัวตุ่น", "Digger", "chest", 2, "I love treasure! Can you open two chests for me?", "เปิดหีบสมบัติ 2 ใบ", "จมูกสมบัติ", "เหรียญในหีบเพิ่ม 30%", "chest"],
  ["luna", "cave", "ลูน่าค้างคาว", "Luna", "streak", 3, "Show me your focus. Get three correct answers in a row.", "ตอบถูกติดกัน 3 ข้อ", "สมาธิดี", "มีเวลาตอบมอนสเตอร์เพิ่ม 20%", "lens"],
  ["crab", "sea", "กัปตันปูคีม", "Captain Pinch", "duel", 1, "Are you brave? Go and duel one of your friends!", "ดวลกับเพื่อน 1 ครั้ง แพ้ก็นับ", "นักดวล", "ชนะดวลได้เพิ่ม 25 เหรียญ", "duel"],
  ["coco", "sea", "โคโค่ม้าน้ำ", "Coco", "wave", 3, "Let's make friends! Wave to people three times.", "กดปุ่ม 👋 ทักทายเพื่อนในแมพเดียวกัน 3 ครั้ง", "เพลงคุ้มครอง", "เกราะเวทอยู่นานขึ้น 4 วินาที", "shield"],
  ["cotton", "sky", "ปุยเมฆแกะน้อย", "Cotton", "visit", 3, "I can't travel. Please visit three other places and tell me about them.", "เดินไปแมพอื่น 3 แมพ", "ขนปุยหลบภัย", "มีโอกาส 25% หลบของแกล้งและการขโมย", "peace"],
  ["sky", "sky", "สกายบุรุษไปรษณีย์", "Sky", "cast", 1, "I want to see some magic! Can you cast one spell?", "ร่ายเวท 1 ครั้ง แบบไหนก็ได้", "มานาไหลเวียน", "ร่ายเวทแล้วได้มานาคืน 1 ดวง", "star"],
  ["biscuit", "candy", "บิสกิตหนูทำขนม", "Biscuit", "buy", 1, "Can you order something from the shop in English?", "ไปร้านค้า สั่งของเป็นภาษาอังกฤษให้ถูก 1 ชิ้น", "ลูกค้าคนสนิท", "ซื้อของในร้านลดเพิ่มอีก 30%", "stall"],
  ["poppy", "candy", "ป๊อปปี้เม่นลูกกวาด", "Poppy", "item", 2, "Don't keep your items forever. Use two of them!", "ใช้ไอเทมในกระเป๋า 2 ชิ้น", "กระเป๋าวิเศษ", "ใช้ไอเทมแล้วมีโอกาส 35% ไม่หมด", "gift"],
  ["leo", "castle", "เซอร์ลีโอ", "Sir Leo", "right", 5, "Train hard, young hero! Answer five questions correctly.", "ตอบถูก 5 ข้อ ที่ไหนก็ได้", "หัวใจสิงโต", "ตอบถูกได้พลังเพิ่ม 15%", "sword"],
  ["ribbit", "castle", "เจ้าชายกบ", "Prince Ribbit", "letter", 1, "Please bring this letter to Mimi in the Bamboo Forest.", "ช่วยเอาจดหมายไปให้มีมี่ที่ป่าไผ่", "โล่ราชวงศ์", "ตอบถูกครบทุก 4 ข้อ ได้โล่ 1 อัน", "crown", "mimi"],
];
export const NPCS = Object.fromEntries(L.map(([id, map, th, en, kind, need, ask, task, perk, gives, icon, to]) => [id, { id, map, th, en, kind, need, ask, task, perk, gives, icon, to }]));
const PLACE = { forest: "ป่าไผ่", cave: "ถ้ำคริสตัล", sea: "ใต้ทะเล", sky: "เกาะลอยฟ้า", candy: "เมืองขนม", castle: "ปราสาทมังกร" };
export const has = (p, id) => !!p?.perks?.includes(id);
export const Npc = {
  npcs() { const n = {}; for (const c of Object.values(NPCS)) { const x = (n[c.map] = (n[c.map] || 0) + 1) === 1 ? 480 : 1120, e = { id: "n" + c.id, npc: c.id, map: c.map, x, y: 560, tx: x, ty: 560, t0: Date.now(), sp: 0 }; this.ents.set(e.id, e); } for (const c of Object.values(BIG)) { const e = { id: "n" + c.id, npc: c.id, map: c.map, x: 800, y: 545, tx: 800, ty: 545, t0: Date.now(), sp: 0 }; this.ents.set(e.id, e); } },
  // สรุปภารกิจสำหรับมือถือ
  jobFor(p) { const j = p.job, c = j && NPCS[j.id], go = c && NPCS[c.to ?? c.id]; return { got: [...(p.perks ?? []), ...(p.badges ?? [])], job: c ? { id: c.id, n: j.n, need: c.need, task: c.task, done: j.n >= c.need, letter: !!c.to, go: go.id, name: go.th, place: PLACE[go.map] } : null }; },
  // นับความคืบหน้า เรียกจากจุดที่เหตุการณ์เกิดจริงบนเซิร์ฟเวอร์
  job(pid, kind, v) {
    const p = this.s.players[pid], j = p?.job, c = j && NPCS[j.id]; if (!c || c.kind !== kind || j.n >= c.need) return;
    if (kind === "here") { if (this.ent(pid)?.map !== c.map) return; j.n++; } else if (kind === "streak") j.n = v ? j.n + 1 : 0; else if (kind === "visit") { if (v === c.map || j.seen.includes(v)) return; j.seen.push(v); j.n = j.seen.length; } else j.n++;
    if (j.n >= c.need) this.tell(pid, { t: "say", k: "quest", text: `ภารกิจสำเร็จ! กลับไปหา${c.th}ที่${PLACE[c.map]}` }); this.me(pid);
  },
  talk(pid, id) {
    const e = this.ent(pid), o = this.ents.get(id), p = this.s.players[pid]; if (!e || !o?.npc || o.map !== e.map || this.busy(pid)) return; const [x, y] = this.at(e); if (Math.hypot(o.x - x, o.y - y) > 230) return this.tell(pid, { t: "say", text: "ไกลเกินไป เดินเข้าไปใกล้อีกนิด" });
    if (BIG[o.npc]) return this.taleAsk(pid, o.npc);
    const c = NPCS[o.npc], j = p.job, from = j && NPCS[j.id], out = { t: "npc", id: c.id, th: c.th, en: c.en, perk: c.perk, gives: c.gives, icon: c.icon };
    if (from?.to === c.id) Object.assign(out, { k: "reward", say: `Oh, a letter from ${from.en}! Thank you so much.`, sub: `จดหมายจาก${from.th} ขอบคุณมากนะ`, perk: from.perk, gives: from.gives, icon: from.icon, ...this.reward(pid, from) });
    else if (j?.id === c.id && j.n >= c.need && !c.to) Object.assign(out, { k: "reward", say: "You did it! Thank you so much. This is for you.", sub: "ทำสำเร็จแล้ว ขอบคุณมาก รับนี่ไปนะ", ...this.reward(pid, c) });
    else if (j?.id === c.id) Object.assign(out, { k: "wait", say: c.to ? `${NPCS[c.to].en} is waiting for my letter.` : "You're doing great! Keep going.", sub: c.task, n: j.n, need: c.need });
    else if (has(p, c.id)) Object.assign(out, { k: "bye", say: "Hello again, my friend! Have a nice day.", sub: "สวัสดีอีกครั้ง ขอให้เป็นวันที่ดีนะ" });
    else Object.assign(out, { k: "offer", say: c.ask, sub: c.task, drop: from ? from.th : null });
    this.talks.set(pid, { id: c.id, k: out.k, until: Date.now() + 40e3 }); this.rebase(e); this.tell(pid, out); this.me(pid);
  },
  reward(pid, c) { const p = this.s.players[pid]; p.job = null; (p.perks ??= []).push(c.id); p.gold += 60; p.xp += 40; this.fx(pid, "win", 60); this.feed(`${p.name} ได้ความสามารถ ${c.perk} จาก${c.th}`, "star"); if ([3, 6, 9, 12].includes(p.perks.length)) this.shout(p, `สะสมความสามารถครบ ${p.perks.length} อย่าง!`, "star"); return { gold: 60, xp: 40, count: p.perks.length }; },
  reply(pid, yes) {
    const t = this.talks.get(pid), p = this.s.players[pid]; if (!t || !p) return; this.talkEnd(pid);
    if (yes && t.k === "tale") return this.taleStart(pid, t.id);
    if (yes && t.k === "offer") { p.job = { id: t.id, n: 0, seen: [] }; this.me(pid); }
  },
  talkEnd(pid) { if (!this.talks.delete(pid)) return; const e = this.ent(pid); if (e) { e.calm = Date.now() + 3500; e.t0 = Date.now(); e.sp = 0; this.rebase(e); } },
};
