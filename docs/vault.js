// บ้านแพนด้าของนักเรียน: สัตว์เลี้ยง ชุด เช็กอิน เหรียญตรา และการ์ด เก็บในเครื่องนักเรียน อยู่ข้ามคาบ
import { $, $$, esc, sound, toast, HERO, item } from "./common.js?v=8286ce4af6";
import { FX, calm } from "./fx.js?v=8286ce4af6";
import { say } from "./hold-ui.js?v=8286ce4af6";
import { PETS, RARITY, rarity, HATS, WINGS, AURAS, TITLES, petImg, petPics, doll } from "./wear.js?v=8286ce4af6";
const KEY = "vault", EGG = 8, SETS = [HATS, WINGS, AURAS], TOPS = 5;
// เหรียญตรา: [ไอคอน, ชื่อ, เงื่อนไข]
export const STICK = { first: ["🌱", "ก้าวแรก", "ตอบถูกข้อแรก"], r50: ["📗", "ขยันเรียน", "ตอบถูกสะสม 50 ข้อ"], r200: ["🏅", "English Hero", "ตอบถูกสะสม 200 ข้อ"], c5: ["🔥", "ไฟติดแล้ว", "ตอบถูกติดกัน 5 ข้อ"], c10: ["⚡", "คอมโบเทพ", "ตอบถูกติดกัน 10 ข้อ"], lv10: ["🚀", "เลเวล 10", "ไปถึงเลเวล 10 ในห้องเดียว"], duel: ["⚔️", "นักดวล", "ชนะดวลกับเพื่อน"], boss: ["🐲", "ผู้ปราบบอส", "ชนะบอสบุกโลกกับเพื่อน"], mini: ["🎮", "นักเล่นเกม", "เล่นมินิเกมจนจบ"], speak: ["🎤", "เสียงใส", "พูดผ่านในภารกิจพูด"], king: ["👑", "Panda Legend", "ครบ 5 เควสต์ใหญ่"], top3: ["🏆", "ขึ้นแท่น", "จบเกมติด 3 อันดับแรก"], p1: ["🥚", "พ่อแม่มือใหม่", "ฟักไข่ใบแรก"], p6: ["🐾", "นักสะสม", "มีสัตว์เลี้ยง 6 ชนิด"], leg: ["🌈", "ดวงมหาเฮง", "ได้สัตว์เลี้ยงระดับตำนาน"], d7: ["📅", "ขาประจำ", "เช็กอินครบ 7 ครั้ง"] };
const GIFT = [["coin", 100], ["coin", 150], ["egg"], ["coin", 200], ["coin", 250], ["coin", 300], ["gold"]];
const int = (v, a, b) => (Number.isInteger(v) && v >= a ? Math.min(v, b) : a), bits = (v, n) => Array.from({ length: n }, (_, i) => (v?.[i] ? 1 : 0));
// ข้อมูลอาจเก่า เสีย หรือถูกแก้ ทำความสะอาดทุกครั้งที่อ่าน
function clean(v) {
  v = v && typeof v === "object" ? v : {}; const o = { v: 1, pets: PETS.map((_, i) => int(v.pets?.[i], 0, TOPS)), own: SETS.map((s, i) => bits(v.own?.[i], s.length)), tt: bits(v.tt, TITLES.length), wear: [0, 0, 0, 0, 0].map((_, i) => int(v.wear?.[i], 0, [12, 8, 4, 4, 10][i])), coin: int(v.coin, 0, 999999), right: int(v.right, 0, 999999), games: int(v.games, 0, 99999), best: int(v.best, 0, 9999), egg: int(v.egg, 0, EGG - 1), days: int(v.days, 0, 9999), last: /^\d{4}-\d\d-\d\d$/.test(v.last) ? v.last : "", got: Object.keys(STICK).filter((k) => Array.isArray(v.got) && v.got.includes(k)), room: { pid: typeof v.room?.pid === "string" ? v.room.pid.slice(0, 40) : "", hat: int(v.room?.hat, 0, 9999), gold: int(v.room?.gold, 0, 9999999), right: int(v.room?.right, 0, 99999) } };
  o.tt[0] = 1; const w = o.wear; if (w[0] && !o.pets[w[0] - 1]) w[0] = 0; for (const i of [0, 1, 2]) if (w[i + 1] && !o.own[i][w[i + 1] - 1]) w[i + 1] = 0; if (w[4] && !o.tt[w[4] - 1]) w[4] = 0; return o;
}
const read = () => { try { return clean(JSON.parse(localStorage.getItem(KEY))); } catch { return clean(); } };
let D = read(), soon, sent, queue = [], final = null;
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(D)); } catch {} };
const day = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const look = () => [...D.wear, D.wear[0] ? D.pets[D.wear[0] - 1] : 0];
const roll = (gold) => { const r = Math.random() * 100, n = (k) => Math.floor(Math.random() * k); return gold ? (r < 75 ? 6 + n(4) : 10 + n(2)) : r < 70 ? n(6) : r < 94 ? 6 + n(4) : 10 + n(2); };
const kinds = () => D.pets.filter(Boolean).length;
function stick(k) { if (D.got.includes(k)) return; D.got.push(k); D.coin += 100; queue.push({ s: k }); if (k === "king" || k === "boss" || k === "c10" || k === "p6" || k === "r200") { const i = TITLES.findIndex((t) => t[1] === k); if (i >= 0) D.tt[i] = 1; } }
function gain(i, from) { const had = D.pets[i], full = had >= TOPS; if (full) D.coin += 150; else D.pets[i]++; if (!D.wear[0]) { D.wear[0] = i + 1; } queue.push({ p: i, lv: D.pets[i], isNew: !had, full, from }); stick("p1"); if (kinds() >= 6) stick("p6"); if (rarity(i) === 2) stick("leg"); share(); }
function share() { clearTimeout(soon); soon = setTimeout(() => { const l = look(); if (String(l) !== sent) { sent = String(l); V.send?.({ t: "look", l }); } }, 350); }

export const V = {
  send: null, hello: () => ({ look: look(), egg: D.egg }), get egg() { return D.egg; }, need: EGG, get news() { return queue.length; },
  // ฟังข้อความจากห้องทุกข้อความ เก็บเฉพาะสิ่งที่ต้องสะสม
  see(m, hero, name) {
    const R = D.room; let ch = false;
    if (m.t === "joined") { if (R.pid !== m.pid) { D.room = { pid: m.pid, hat: 0, gold: 0, right: 0 }; D.games++; final = null; } sent = String(look()); share(); if (D.last !== day()) this.stamp(); navigator.storage?.persist?.().catch?.(() => {}); ch = true; }
    if (["quest", "hold", "npc", "chest", "tale", "shop"].includes(m.t)) this.shut();
    const p = m.t === "state" ? m.me : m.t === "me" ? m : null;
    if (p && R.pid) { if (p.gold > R.gold) { D.coin += p.gold - R.gold; R.gold = p.gold; ch = true; } if (p.streak > D.best) { D.best = p.streak; ch = true; } if (p.streak >= 5) stick("c5"); if (p.streak >= 10) stick("c10"); if (p.lv >= 10) stick("lv10"); if (Number.isInteger(p.right)) this.count(p.right); }
    if (m.t === "egg" && R.pid) { this.count(m.right); if (D.egg !== m.n) { D.egg = m.n; ch = true; } for (; R.hat < m.hat.length; R.hat++) { gain(m.hat[R.hat]); ch = true; } this.dot(); }
    if (m.t === "result" && m.duel === "win") stick("duel"); if (m.t === "hold" && m.k === "boss" && m.step === "end" && m.win && m.right) stick("boss"); if (m.t === "camp" && m.m?.v?.phase === "result") stick("mini"); if (m.t === "spoken" && m.ok) stick("speak"); if (m.t === "tale" && m.badges?.length >= 5) stick("king");
    if (m.t === "state" && m.phase === "final") { if (m.me.rank <= 3 && m.me.score > 0) stick("top3"); final = { rank: m.me.rank, of: m.players, score: m.me.score, right: m.me.right, tries: m.mode === "roam" ? m.me.tries ?? 0 : m.total, lv: m.me.lv, title: m.title }; ch = true; }
    if (ch || queue.length) save();
  },
  count(n) { const R = D.room; if (n > R.right) { D.right += n - R.right; R.right = n; stick("first"); if (D.right >= 50) stick("r50"); if (D.right >= 200) stick("r200"); save(); } },
  stamp() { const g = GIFT[D.days % 7]; D.days++; D.last = day(); queue.push({ d: D.days, g }); if (g[0] === "coin") D.coin += g[1]; else gain(roll(g[0] === "gold"), "stamp"); if (D.days >= 7) stick("d7"); },
  dot() { const b = $("#r-egg"); if (!b) return; b.style.setProperty("--p", `${(D.egg / EGG) * 360}deg`); $("b", b).textContent = `${D.egg}/${EGG}`; b.setAttribute("aria-label", `ไข่ปริศนา ตอบถูก ${D.egg} จาก ${EGG} เปิดบ้านแพนด้า`); },
  // โดนคำถามหรือหีบขัดจังหวะ เก็บฉากที่ยังดูไม่จบไว้เล่นใหม่ทีหลัง
  shut() { if (this.cur && !document.querySelector(".vt-pop.open")) queue.unshift(this.cur); this.cur = null; document.querySelector(".vt")?.remove(); document.querySelector(".vt-pop")?.remove(); clearTimeout(this.pt); },
  // ฉลองทีละอย่าง: เรียกได้บ่อย จะทำงานเมื่อไม่มีอะไรค้างจออยู่
  flush() {
    if (document.querySelector(".vt-pop") || !queue.length) return; const q = (this.cur = queue.shift()), d = document.createElement("div"); d.className = "vt-pop"; let ms = 3200;
    if (q.d) { d.innerHTML = `<div class="vt-in pop"><h2>เช็กอินครั้งที่ ${q.d}</h2>${stamps()}<p>${q.g[0] === "coin" ? `ได้ <b>${q.g[1]} เหรียญสะสม</b>` : q.g[0] === "gold" ? "ได้ <b>ไข่ทอง!</b> กำลังจะฟัก" : "ได้ <b>ไข่ปริศนา!</b> กำลังจะฟัก"}</p><small>มาเล่นวันอื่นได้ตราเพิ่ม ขาดบ้างก็ไม่หาย</small></div>`; sound.chest(); }
    else if (q.s) { const s = STICK[q.s]; d.className += " sm"; d.innerHTML = `<div class="vt-in pop"><i class="vt-med">${s[0]}</i><p><small>ได้เหรียญตราใหม่ +100 เหรียญสะสม</small><br><b>${s[1]}</b><br>${s[2]}</p></div>`; ms = 2600; sound.good(); }
    else { const r = rarity(q.p), P = PETS[q.p]; ms = 6200; d.style.setProperty("--c", RARITY[r][1]); d.innerHTML = `<div class="vt-in hatch r${r}"><i class="vt-ray"></i><div class="vt-egg">${egg(q.from === "stamp" && r ? "gold" : "")}</div><div class="vt-got">${petImg(q.p)}<em>${RARITY[r][0]}</em><h2>${P[1]} <span lang="en">${P[2]}</span></h2><p lang="en">“${P[3]}”</p><p>${q.isNew ? "เพื่อนใหม่ของเรา!" : q.full ? "ดาวเต็มแล้ว ได้ 150 เหรียญสะสมแทน" : `ได้ซ้ำ เพิ่มเป็น ${"★".repeat(q.lv)}`}</p></div></div>`; const T = calm() ? 100 : 1500; sound.tick(); setTimeout(() => d.isConnected && sound.thud(), T * 0.6); setTimeout(() => { if (!d.isConnected) return; d.classList.add("open"); r === 2 ? sound.win() : sound.chest(); FX.burst($(".vt-got", d), r ? "star" : "mix", 26 + r * 34); if (r === 2) FX.confetti(); navigator.vibrate?.([60, 40, 160]); }, T); }
    document.body.append(d); const end = () => { if (!d.isConnected) return; clearTimeout(this.pt); d.remove(); this.cur = null; if (document.querySelector(".vt")) this.draw(); this.flush(); }; d.onclick = () => { if (!$(".hatch", d) || d.classList.contains("open")) end(); }; clearTimeout(this.pt); this.pt = setTimeout(end, ms);
  },
  open(hero, name, tab = "pet") { petPics(); D = read(); this.hero = hero; this.name = name; this.tab = tab; document.querySelector(".vt")?.remove(); const d = document.createElement("div"); d.className = "vt"; d.setAttribute("role", "dialog"); d.setAttribute("aria-label", "บ้านแพนด้าของฉัน"); document.body.append(d); sound.unlock(); this.draw(); },
  draw() {
    const d = document.querySelector(".vt"); if (!d) return; const y = $(".vt-body", d)?.scrollTop ?? 0, T = [["pet", "🐾", "สัตว์เลี้ยง"], ["wear", "🎀", "แต่งตัว"], ["day", "📅", "เช็กอิน"], ["book", "🏅", "ตรา"], ["card", "🖼️", "การ์ด"]];
    d.innerHTML = `<header><b>บ้านแพนด้าของฉัน</b><span class="vt-coin">${item("gold")}${D.coin.toLocaleString()}</span><button class="btn small" data-x aria-label="ปิด">ปิด</button></header><div class="vt-main"><div class="vt-me"><canvas width="520" height="480" aria-label="ตัวละครของฉัน"></canvas><p>${D.wear[4] ? `<em>${esc(TITLES[D.wear[4] - 1][0])}</em>` : ""}${esc(this.name || "นักผจญภัย")}</p></div><div class="vt-side"><nav>${T.map(([k, i, n]) => `<button data-tab="${k}" aria-pressed="${k === this.tab}"><i>${i}</i>${n}</button>`).join("")}</nav><div class="vt-body">${TAB[this.tab]()}</div></div></div>`;
    $(".vt-body", d).scrollTop = y; $("[data-x]", d).onclick = () => this.shut(); $$("[data-tab]", d).forEach((b) => (b.onclick = () => { this.tab = b.dataset.tab; sound.tick(); $(".vt-body", d).scrollTop = 0; this.draw(); })); wire(this, d);
    const cv = $("canvas", d), c = cv.getContext("2d"), im = Object.assign(new Image(), { src: heroSrc(this.hero) }), f = (t) => { if (!cv.isConnected) return; c.clearRect(0, 0, 520, 480); doll(c, im, this.hero, look(), 285, 430, 300, t); requestAnimationFrame(f); }; requestAnimationFrame(f);
  },
  get final() { return final; },
};
const heroSrc = (h) => `./img/hero-${HERO[h] ? h : "mage"}.webp`;
const egg = (k = "") => `<svg class="egg ${k}" viewBox="0 0 100 120" aria-hidden="true"><path d="M50 6c26 0 42 38 42 64 0 27-18 44-42 44S8 97 8 70C8 44 24 6 50 6z" fill="${k ? "#ffd45c" : "#fff6e0"}" stroke="#47285c" stroke-width="6"/><g fill="${k ? "#fff3b0" : "#b79aff"}"><circle cx="34" cy="46" r="9"/><circle cx="66" cy="60" r="11"/><circle cx="40" cy="84" r="10"/></g><path class="crack" d="M10 64l16 10 12-14 14 16 14-16 12 14 12-10" fill="none" stroke="#47285c" stroke-width="5" stroke-linejoin="round"/></svg>`;
const stamps = () => { const n = D.days ? ((D.days - 1) % 7) + 1 : 0; return `<div class="vt-days">${GIFT.map((g, i) => `<span class="${i < n ? "on" : ""}"><small>${i + 1}</small>${g[0] === "coin" ? item("gold") + g[1] : egg(g[0] === "gold" ? "gold" : "") + (g[0] === "gold" ? "ไข่ทอง" : "ไข่")}</span>`).join("")}</div>`; };
const row = (k, list, own, wear, title) => `<h3>${title}</h3><div class="vt-goods">${list.map(([n, p], i) => { const o = own[i], on = wear === i + 1, lock = !o && typeof p === "string"; return `<button data-set="${k}" data-n="${i}" class="${on ? "on" : ""} ${o ? "own" : ""} ${lock ? "lock" : ""}" ${lock ? "disabled" : ""}>${k < 3 ? `<canvas width="150" height="130" data-pv="${k},${i + 1}"></canvas>` : ""}<b>${n}</b><small>${on ? "ใส่อยู่" : o ? "กดเพื่อใส่" : lock ? `ต้องได้ตรา ${STICK[p][1]}` : `${p.toLocaleString()} เหรียญ`}</small></button>`; }).join("")}</div>`;
const TAB = {
  pet: () => `<div class="vt-eggbar">${egg()}<div><b>ไข่ปริศนา</b><div class="hp"><i style="transform:scaleX(${D.egg / EGG})"></i></div><small>ตอบถูกอีก ${EGG - D.egg} ข้อในโหมดผจญภัย ไข่จะฟัก</small></div></div><p class="vt-note">มีแล้ว ${kinds()} จาก 12 ตัว ได้ตัวซ้ำจะเพิ่มดาว สัตว์เลี้ยงเดินตามเราในเกม</p><div class="vt-pets">${PETS.map((p, i) => { const n = D.pets[i], on = D.wear[0] === i + 1; return `<button data-pet="${i}" class="r${rarity(i)} ${n ? "" : "no"} ${on ? "on" : ""}" ${n ? "" : "disabled"} style="--c:${RARITY[rarity(i)][1]}">${petImg(i)}<b>${n ? p[1] : "???"}</b><small lang="en">${n ? p[2] : ""}</small><em>${n ? "★".repeat(n) : RARITY[rarity(i)][0]}</em></button>`; }).join("")}</div>`,
  wear: () => `<p class="vt-note">ใช้<b>เหรียญสะสม</b>ซื้อ ได้มาจากเหรียญที่หาได้ในทุกห้อง ซื้อแล้วคะแนนในเกมไม่ลด</p>${row(0, HATS, D.own[0], D.wear[1], "ของบนหัว")}${row(1, WINGS, D.own[1], D.wear[2], "ปีก")}${row(2, AURAS, D.own[2], D.wear[3], "ออร่า")}${row(3, TITLES, D.tt, D.wear[4], "ฉายา")}`,
  day: () => `<p class="vt-note">เข้าห้องเรียนวันไหน ได้ตราวันนั้น 1 ดวง <b>ไม่ต้องมาทุกวัน ตราเก่าไม่หาย</b></p>${stamps()}<p class="vt-note">เช็กอินแล้ว ${D.days} ครั้ง ครบ 7 ดวงเริ่มแผ่นใหม่</p><details><summary>ย้ายเครื่อง หรือกันของหาย</summary><p>ของสะสมเก็บอยู่ในเครื่องนี้ ถ้าไม่ได้เข้านาน หรือล้างเบราว์เซอร์ ของอาจหาย คัดลอกรหัสนี้เก็บไว้ในโน้ตหรือ LINE ของตัวเอง</p><div class="row"><button class="btn small" id="vt-out">คัดลอกรหัสสำรอง</button><button class="btn small plain" id="vt-in">ใส่รหัสสำรอง</button></div><div id="vt-code"></div></details>`,
  book: () => `<p class="vt-note">ได้แล้ว ${D.got.length} จาก ${Object.keys(STICK).length} ตรา ตราละ 100 เหรียญสะสม บางตราปลดฉายาพิเศษด้วย</p><p class="vt-sum"><span><b>${D.right.toLocaleString()}</b>ข้อที่ตอบถูก</span><span><b>${D.best}</b>คอมโบยาวสุด</span><span><b>${D.games}</b>ห้องที่เล่น</span></p><div class="vt-book">${Object.entries(STICK).map(([k, s]) => `<span class="${D.got.includes(k) ? "on" : ""}"><i>${s[0]}</i><b>${s[1]}</b><small>${s[2]}</small></span>`).join("")}</div>`,
  card: () => `<div class="vt-card"><img id="vt-pic" alt="การ์ดฮีโร่ของฉัน"><div class="row"><button class="btn" id="vt-share" disabled>แชร์การ์ด</button><button class="btn plain" id="vt-save" disabled>บันทึกรูป</button></div><p class="vt-note">${final ? "ผลจากห้องล่าสุด" : "เล่นจบห้องแล้ว การ์ดจะบอกอันดับและคะแนนด้วย"} บนการ์ดมีชื่อที่ใช้ในเกม ดูให้ดีก่อนแชร์</p></div>`,
};
function wire(v, d) {
  $$("[data-pet]", d).forEach((b) => (b.onclick = () => { const i = +b.dataset.pet, on = D.wear[0] === i + 1; D.wear[0] = on ? 0 : i + 1; save(); share(); sound.good(); if (!on && !sound.muted) say(PETS[i][3]); v.draw(); }));
  $$("[data-pv]", d).forEach((cv) => { const [k, n] = cv.dataset.pv.split(",").map(Number), c = cv.getContext("2d"), im = Object.assign(new Image(), { src: heroSrc(v.hero) }), l = [0, 0, 0, 0, 0, 0]; l[k + 1] = n; const go = () => { c.clearRect(0, 0, 150, 130); doll(c, im, v.hero, l, 75, 124, 92, 1300); }; im.complete ? go() : (im.onload = go); });
  $$("[data-set]", d).forEach((b) => (b.onclick = () => {
    const k = +b.dataset.set, n = +b.dataset.n, own = k < 3 ? D.own[k] : D.tt, it = (k < 3 ? SETS[k] : TITLES)[n];
    if (!own[n]) { if (D.coin < it[1]) { sound.thud(); return toast(`เหรียญสะสมยังขาดอีก ${(it[1] - D.coin).toLocaleString()}`); } if (!b.dataset.ask) { b.dataset.ask = 1; b.classList.add("ask"); $("small", b).textContent = "กดอีกครั้งเพื่อซื้อ"; return; } D.coin -= it[1]; own[n] = 1; D.wear[k + 1] = n + 1; sound.coin(5); FX.burst(b, "star", 26); } else { D.wear[k + 1] = D.wear[k + 1] === n + 1 ? 0 : n + 1; sound.good(); }
    save(); share(); v.draw();
  }));
  const out = $("#vt-out", d), inn = $("#vt-in", d), box = $("#vt-code", d);
  if (out) out.onclick = async () => { const { room, ...x } = D, t = "PANDA-" + btoa(JSON.stringify(x)); try { await navigator.clipboard.writeText(t); toast("คัดลอกแล้ว วางเก็บไว้ในโน้ตหรือ LINE ของตัวเอง"); } catch { box.innerHTML = '<textarea class="field" readonly rows="4"></textarea>'; $("textarea", box).value = t; $("textarea", box).select(); } };
  if (inn) inn.onclick = () => { box.innerHTML = '<textarea class="field" rows="3" placeholder="วางรหัสที่ขึ้นต้นด้วย PANDA-"></textarea><button class="btn small" id="vt-ok">ใช้รหัสนี้แทนของในเครื่อง</button>'; $("#vt-ok", box).onclick = () => { try { const t = $("textarea", box).value.trim(); if (!t.startsWith("PANDA-")) throw 0; const x = clean(JSON.parse(atob(t.slice(6)))); x.room = D.room; D = x; save(); share(); sound.chest(); toast("ได้ของสะสมคืนแล้ว"); v.draw(); } catch { toast("รหัสไม่ถูกต้อง ตรวจว่าคัดลอกมาครบ"); } }; };
  if ($("#vt-pic", d)) card(v).then((blob) => {
    const im = $("#vt-pic", d); if (!im || !blob) return; const url = URL.createObjectURL(blob), file = new File([blob], "panda-hero-card.png", { type: "image/png" }), S = $("#vt-share", d), B = $("#vt-save", d); im.src = url; S.disabled = B.disabled = false;
    S.hidden = !navigator.canShare?.({ files: [file] }); S.onclick = () => navigator.share({ files: [file] }).catch(() => {}); B.onclick = () => { const a = document.createElement("a"); a.href = url; a.download = file.name; a.click(); toast("ถ้ารูปไม่ลงเครื่อง แตะรูปค้างไว้แล้วเลือกบันทึก"); };
  }).catch((e) => console.warn("card", e));
}
// การ์ดฮีโร่ 1080×1350
const load = (src) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(i); i.src = src; });
async function card(v) {
  const l = look(), [bg, hero] = await Promise.all([load("./img/bg-world.webp"), load(heroSrc(v.hero)), l[0] ? load(`./img/pet-${PETS[l[0] - 1][0]}.webp`) : 0, document.fonts?.load("700 40px Mali", "กA")]), cv = document.createElement("canvas"), c = cv.getContext("2d"), K = "#47285c"; cv.width = 1080; cv.height = 1350;
  const font = (z) => (c.font = `700 ${z}px Mali, sans-serif`), fit = (t, z, w) => { do font(z); while (c.measureText(t).width > w && (z -= 2) > 16); }, text = (t, x, y, z, f, w = 960, line = 0) => { fit(t, z, w); if (line) { c.lineWidth = line; c.strokeStyle = K; c.lineJoin = "round"; c.strokeText(t, x, y); } c.fillStyle = f; c.fillText(t, x, y); }, box = (x, y, w, h, r, f, s = 8) => { c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = f; c.fill(); if (s) { c.lineWidth = s; c.strokeStyle = K; c.stroke(); } };
  const gold = c.createLinearGradient(0, 0, 1080, 1350); gold.addColorStop(0, "#ffe98a"); gold.addColorStop(0.5, "#ffb52c"); gold.addColorStop(1, "#ff86ad"); c.fillStyle = gold; c.fillRect(0, 0, 1080, 1350); c.save(); c.beginPath(); c.roundRect(34, 34, 1012, 1282, 56); c.clip(); if (bg.naturalWidth) { const k = Math.max(1012 / bg.naturalWidth, 1000 / bg.naturalHeight); c.drawImage(bg, 540 - (bg.naturalWidth * k) / 2, 34, bg.naturalWidth * k, bg.naturalHeight * k); }
  c.translate(540, 560); for (let i = 0; i < 16; i++) { c.rotate(0.3927); c.fillStyle = "rgba(255,246,200,.3)"; c.beginPath(); c.moveTo(0, 0); c.lineTo(-60, -720); c.lineTo(60, -720); c.fill(); } c.restore(); c.beginPath(); c.roundRect(34, 34, 1012, 1282, 56); c.lineWidth = 12; c.strokeStyle = K; c.stroke();
  c.textAlign = "center"; c.textBaseline = "middle"; text("Teacher Athens", 540, 98, 46, "#fff", 900, 14); text("the Panda World Adventure", 540, 168, 66, "#ffd45c", 900, 20); doll(c, hero, v.hero, l, 570, 815, 440, 1300);
  const F = v.final, st = F ? [["อันดับ", `${F.rank}`], ["คะแนน", F.score.toLocaleString()], ["ตอบถูก", `${F.right}/${F.tries}`], ["เลเวล", F.lv]] : [["ตอบถูกสะสม", D.right.toLocaleString()], ["คอมโบสูงสุด", D.best], ["สัตว์เลี้ยง", `${kinds()}/12`], ["เหรียญตรา", D.got.length]];
  box(70, 850, 940, 160, 40, "#fff"); text(v.name || "นักผจญภัย", 540, D.wear[4] ? 905 : 930, 74, K, 860); if (D.wear[4]) text(TITLES[D.wear[4] - 1][0], 540, 972, 40, "#7a4fd0", 860);
  st.forEach(([a, b], i) => { const x = 70 + i * 240; box(x, 1034, 220, 150, 32, ["#ffe3ec", "#fff3c9", "#dcf5e8", "#e3f1ff"][i]); text(a, x + 110, 1074, 30, "#7a5c8e", 200); text(String(b), x + 110, 1134, 58, K, 200); });
  text(new Date().toLocaleDateString("th-TH", { day: "numeric", month: "long", year: "numeric" }) + (F ? ` • ${F.title}` : ""), 540, 1218, 28, "#fff", 940, 9); text("สร้างโดย คุณครูเทพเทวัญ ดวงดี (ครูเอเธนส์) ครูชำนาญการพิเศษ โรงเรียนผดุงนารี", 540, 1272, 28, "#fff", 960, 9);
  return new Promise((ok) => cv.toBlob(ok, "image/png"));
}
