import { LOGO, CREDIT, $, $$, esc, icon, MARK, HUE, HERO, STAGE, heroImg, panda, monster, item, LOOT, lootImg, hearts, Live, runTimer, sound, toast } from "./common.js?v=6b35ba3ba1";
import { FX } from "./fx.js?v=6b35ba3ba1";
import { SPELL, DESC } from "./spell.js?v=6b35ba3ba1";
import { V } from "./vault.js?v=6b35ba3ba1";
import { HOUSE, AWARD, topHouse } from "./clubfx.js?v=6b35ba3ba1";
import { RoamUI } from "./roam-play.js?v=6b35ba3ba1";
let world;
const app = $("#app"), LS = { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch {} } };
const fromQR = new URLSearchParams(location.search).has("code");
try { if (localStorage.getItem("quiet")) sound.mute(true); } catch {}
let live, S, key = "", me = { code: (new URLSearchParams(location.search).get("code") || "").replace(/\D/g, "").slice(0, 6), name: LS.get("name") || "", hero: HERO[LS.get("hero")] ? LS.get("hero") : "mage", pid: null };
try { const o = JSON.parse(LS.get("room")); if (o && (!me.code || o.code === me.code) && Date.now() - o.at < 14 * 36e5) { me.code = o.code; me.pid = o.pid; } } catch {}

// หน้าเปิดเกม: เห็นเฉพาะคนที่เข้าลิงก์หลัก สแกน QR จะไปหน้าใส่ชื่อเลย
const TEAM = ["frost", "chef", "knight", "mage", "pirate", "fairy", "samurai", "chrono"];
function splash() {
  sound.music(false); const crew = (a, k) => a.map((h, i) => `<i style="--n:${k ? i : a.length - 1 - i}">${heroImg(h, "bob")}</i>`).join("");
  app.innerHTML = `<div class="scene bg-world splash"><h1 class="logo">${LOGO}</h1>
    <div class="crew"><div>${crew(TEAM.slice(0, 4), 0)}</div>${panda("wave", "bob")}<div>${crew(TEAM.slice(4), 1)}</div></div>
    <div class="gate"><a class="btn go" href="#play">เข้าเล่น</a><a class="btn plain teacher" href="./host.html">ครู: Host live</a></div><button class="btn plain small vt-home" id="home">🐾 บ้านแพนด้า</button>${CREDIT}</div>`;
  $(".go").onclick = () => { sound.unlock(); sound.coin(); }; $("#home").onclick = () => V.open(me.hero, me.name);
}
const front = () => (fromQR || location.hash === "#play" ? joinScreen() : splash());
window.addEventListener("hashchange", () => { if (!live) front(); });
function joinScreen(err = "") {
  world?.stop(); world = null;
  live?.stop(); live = null; key = ""; S = null; sound.music(false); const scan = fromQR && me.code.length === 6 && !err; // สแกนมาแล้วรู้รหัสห้อง เหลือแค่ใส่ชื่อ เลือกฮีโร่ แล้วเข้าเล่น
  app.innerHTML = `<div class="scene bg-world"><form class="p-wrap ${scan ? "scan" : ""}" novalidate>
    ${panda("wave", "bob")}<div class="card stack"><h1 class="p-title">Teacher Athens<br>the Panda World<br>Adventure</h1>
    ${scan ? `<p class="qr-room">ห้อง <b>${esc(me.code)}</b></p><input type="hidden" name="code" value="${esc(me.code)}">` : `<label class="stack" style="gap:4px">รหัสห้อง<input class="field code-in" name="code" inputmode="numeric" maxlength="6" autocomplete="off" placeholder="000000" value="${esc(me.code)}"></label>`}
    <label class="stack" style="gap:4px">ชื่อที่ครูจำได้<input class="field" name="name" maxlength="18" autocomplete="nickname" style="text-align:center" value="${esc(me.name)}"></label>
    <div class="heroes" role="radiogroup" aria-label="เลือกฮีโร่">${Object.keys(HERO).map((h) => `<button type="button" role="radio" data-h="${h}" aria-checked="${h === me.hero}" aria-label="${HERO[h][0]}">${heroImg(h)}</button>`).join("")}</div>
    <p id="perk"></p><p class="err" role="alert">${esc(err)}</p><button class="btn big join">เข้าห้องผจญภัย</button></div>${CREDIT}</form>${fromQR ? "" : `<a class="btn plain teach back" href="#">หน้าแรก</a>`}</div>`;
  $(".p-wrap>img").style.cssText = "height:min(150px,20vh);margin-bottom:-26px;z-index:1";
  const perk = () => ($("#perk").innerHTML = `<b>${HERO[me.hero][0]}</b><br>${HERO[me.hero][1]}<br>${["โจมตี", "ป้องกัน"].map((t, i) => `<span class="spl" style="--c:${SPELL[me.hero][2]}">${item(i ? "shield" : "sword")}${t} ${SPELL[me.hero][i]}</span><br>${DESC[me.hero][i]}<br>`).join("")}<small>เลเวลสูงขึ้น เวทแรงขึ้นถึง 5 ดาว<br>เลเวล 5 ขึ้นไป เวทโจมตีลดเลเวลเพื่อนได้</small>`); perk();
  $$("[data-h]").forEach((b) => (b.onclick = () => { me.hero = b.dataset.h; $$("[data-h]").forEach((x) => x.setAttribute("aria-checked", x === b)); perk(); }));
  $("form").onsubmit = (e) => {
    e.preventDefault(); const f = new FormData(e.target), code = f.get("code").replace(/\D/g, ""); me.name = f.get("name").trim();
    if (code.length !== 6) return ($(".err").textContent = "ใส่รหัสห้องให้ครบ 6 หลัก"); if (!me.name) return ($(".err").textContent = "ใส่ชื่อก่อนเข้าห้อง");
    if (code !== me.code) me.pid = null; me.code = code; LS.set("name", me.name); LS.set("hero", me.hero); sound.unlock(); $("form .btn").disabled = true; $("form .btn").textContent = "กำลังเข้าห้อง"; connect();
  };
}
// ฉลองของที่ได้ เฉพาะตอนไม่ได้ตอบคำถามอยู่ (ในแมพ RoamUI เป็นคนเรียก)
function cheer() { if (!world && ["lobby", "stageEnd"].includes(S?.phase) || S?.phase === "final" && S.shown) V.flush(); }
function connect() {
  V.send = (m) => live?.send(m);
  live?.stop();
  live = new Live(() => ({ t: "join", code: me.code, name: me.name, hero: me.hero, pid: me.pid, ...V.hello() }), (m) => {
    V.see(m); if (!world || m.phase === "lobby" || m.phase === "final") setTimeout(cheer, 900);
    if (world?.on(m)) return;
    if (m.t === "joined") { me.pid = m.pid; LS.set("room", JSON.stringify({ code: m.code, pid: m.pid, at: Date.now() })); history.replaceState(0, "", "./?code=" + m.code); }
    if (m.t === "state") render(m);
    if (m.t === "error") { if (m.gone) { LS.set("room", null); me.pid = null; } joinScreen(m.error); }
    if (m.t === "offline") { if (S) toast("เน็ตหลุด กำลังต่อใหม่"); key = ""; }
    if (m.t === "closed") { if (m.code !== 4001) { LS.set("room", null); me.pid = null; } joinScreen({ 4001: "เปิดเกมนี้อยู่ในหน้าต่างอื่น", 4002: "ครูนำออกจากห้องแล้ว", 4003: "ครูปิดห้องแล้ว" }[m.code]); }
  });
}
const bar = (m) => `<header class="p-bar">${heroImg(m.hero)}<div class="grow">${esc(m.name)}${S?.mode === "roam" ? "" : `<br>${hearts(m.hp)}`}</div><div style="text-align:right;line-height:1.35">เลเวล ${m.lv}<br>${m.score.toLocaleString()} คะแนน</div></header>`;
const page = (s, inner) => `<div class="scene bg-${s.phase === "lobby" || s.phase === "final" ? "world" : s.stages[s.si].id}">${s.phase === "lobby" ? "" : bar(s.me)}${inner}</div>`;
const mid = (h) => `<div class="p-wrap">${h}</div>`;

function render(s) {
  if (s.phase === "roam") { S = s; key = "roam"; if (world && $(".roam")) world.sync(s); else { world?.stop(); world = new RoamUI(app, (m) => live.send(m), s); sound.good(); } return; }
  world?.stop(); world = null;
  S = s; const m = s.me, k = [s.phase, s.qi, s.si, m.ans, m.loot?.pick, !!m.loot, s.lootShown].join(); if (k === key) return; const fresh = !key || key.split(",")[0] !== s.phase; key = k;
  const st = s.stages[s.si]?.id;
  if (s.phase === "lobby") app.innerHTML = page(s, mid(`${heroImg(m.hero, "bob")}<div class="card"><h2>${esc(m.name)} เข้าห้องแล้ว</h2><p>${HERO[m.hero][0]}: ${HERO[m.hero][1]}</p><p>${s.mode === "roam" ? "แตะพื้นเพื่อเดิน แตะมอนสเตอร์เพื่อตอบคำถาม แตะตัวเพื่อนเพื่อท้าดวล" : "มองจอหน้าห้อง รอครูเริ่มเควส"}</p></div><button class="btn" id="home">🐾 แต่งตัวระหว่างรอ</button>`)), $(".p-wrap>img").style.height = "min(210px,26vh)", $("#home").onclick = () => V.open(S.me.hero, S.me.name, "wear");
  if (s.phase === "stage") app.innerHTML = page(s, mid(`${monster(st, "bob")}<div class="card"><h2>${STAGE[st][0]}</h2><p>${STAGE[st][1]}ขวางทางอยู่ ช่วยกันตอบให้ถูกเพื่อโจมตี</p></div>`)), $(".p-wrap>img").style.height = "220px";
  if (s.phase === "question") {
    const done = m.ans != null;
    app.innerHTML = page(s, `<div class="p-play"><div class="timer"><i></i></div><div class="p-q ${s.q.image ? "has-img" : ""}">${s.q.image ? `<img src="${esc(s.q.image)}" alt="ภาพประกอบคำถาม">` : ""}${esc(s.q.text)}</div><div class="p-ans ${s.hue ? "hue" : ""}">${s.q.choices.map((c, i) => `<button class="ans a${i} ${done ? (m.ans === i ? "mine" : "dim") : ""}" data-c="${i}" ${s.hue ? `aria-label="${HUE[i]}"` : ""} disabled>${icon(MARK[i])}${s.hue ? "" : `<span>${esc(c)}</span>`}</button>`).join("")}</div><p class="card" style="padding:8px;text-align:center;font-weight:700" id="hint">${done ? "ส่งคำตอบแล้ว รอเพื่อนสักครู่" : "อ่านคำถามก่อนนะ"}</p></div>`);
    if (!done) { const qi = s.qi; setTimeout(() => { if (S.qi !== qi || S.phase !== "question" || S.me.ans != null) return; $$("[data-c]").forEach((b) => (b.disabled = false)); if ($("#hint")) $("#hint").textContent = S.hue ? "ดูคำตอบที่จอหน้าห้อง แล้วกดสีให้ตรง" : "เลือกคำตอบได้เลย"; }, s.read); }
    $$("[data-c]").forEach((b) => (b.onclick = () => { live.send({ t: "answer", c: +b.dataset.c }); $$("[data-c]").forEach((x) => { x.disabled = true; x.classList.toggle("dim", x !== b); }); }));
    runTimer($(".timer i"), s.left, s.q.time * 1000);
  }
  if (s.phase === "reveal") {
    const r = m.res || { notes: [] }; if (fresh) { if (r.ok) { m.streak > 1 ? sound.combo(m.streak) : sound.good(); setTimeout(() => FX.burst($(".p-wrap>img"), "mix", 18 + Math.min(30, m.streak * 5)), 60); } else { sound.thud(); FX.shake($(".scene")); } }
    const right = s.q.correct.map((i) => s.q.choices[i]).join(" หรือ ");
    app.innerHTML = page(s, mid(r.ok ? `${panda("cheer", "pop")}<div class="card"><h2>ถูกต้อง!</h2><p class="num">${r.dmg}</p><p>พลังโจมตี และได้ ${r.gold} เหรียญ</p>${m.streak > 1 ? `<p><b class="combo c${Math.min(5, m.streak)}">คอมโบ ×${m.streak}</b></p>` : ""}${notes(r)}</div>` : `${panda("comfort", "pop")}<div class="card"><h2>${m.ans == null ? "หมดเวลาแล้ว" : "ยังไม่ใช่ ข้อหน้าเอาใหม่"}</h2><p>คำตอบคือ <b>${esc(right)}</b></p>${s.q.explain ? `<p>${esc(s.q.explain)}</p>` : ""}${m.hp <= 0 ? "<p>หัวใจหมดแล้ว ตอบถูกข้อต่อไปเพื่อฟื้นพลัง</p>" : r.hurt ? "<p>เสียหัวใจหนึ่งดวง</p>" : ""}${notes(r)}</div>`)); $(".p-wrap>img").style.height = "190px";
  }
  if (s.phase === "loot") {
    if (!m.loot) app.innerHTML = page(s, mid(`${panda("think")}<div class="card"><h2>เพื่อนกำลังเลือกหีบ</h2><p>ตอบถูกข้อต่อไป จะได้เปิดหีบด้วย</p></div>`)), ($(".p-wrap>img").style.height = "180px");
    else if (m.loot.pick == null) { app.innerHTML = page(s, mid(`<div class="card"><h2>เลือกหีบหนึ่งใบ</h2></div><div class="chests">${[0, 1, 2].map((i) => `<button data-i="${i}" aria-label="หีบใบที่ ${i + 1}">${item("chest", "bob")}</button>`).join("")}</div>`)); $$("[data-i]").forEach((b) => (b.onclick = () => { live.send({ t: "pick", i: +b.dataset.i }); $$("[data-i]").forEach((x) => (x.disabled = true)); })); }
    else { sound.chest(); setTimeout(() => FX.burst($(".pop"), "coin", 34), 60); const b = m.loot.box[m.loot.pick]; app.innerHTML = page(s, mid(`<div class="pop">${lootImg(b.k)}</div><div class="card"><h2>${LOOT[b.k](b)}</h2></div><div class="chests">${m.loot.box.map((x, i) => `<div class="${i === m.loot.pick ? "" : "not"}">${lootImg(x.k)}</div>`).join("")}</div>`)); $(".pop img").style.height = "180px"; }
  }
  if (s.phase === "stageEnd") { const w = s.stages[s.si].state === "won"; app.innerHTML = page(s, mid(`${panda(w ? "cheer" : "comfort", "pop")}<div class="card"><h2>${w ? `ปราบ${STAGE[st][1]}ได้แล้ว!` : `${STAGE[st][1]}หนีไปได้`}</h2><p>${w ? "ทุกคนได้ 50 เหรียญและหัวใจหนึ่งดวง" : "ด่านหน้าช่วยกันใหม่"}</p><p class="num">อันดับ ${m.rank}</p><p>จาก ${s.players} คน</p></div>`)); $(".p-wrap>img").style.height = "190px"; }
  if (s.phase === "final" && !s.shown) { // รอจอหน้าห้องประกาศก่อน แล้วค่อยเห็นอันดับตัวเอง
    if (key !== "") app.innerHTML = `<div class="scene bg-world">${mid(`${panda("think", "bob")}<div class="card"><h2>หมดเวลา!</h2><p>มองจอหน้าห้อง กำลังประกาศผล</p></div>`)}</div>`; $(".p-wrap>img").style.height = "210px"; clearTimeout(render.t); render.t = setTimeout(() => { if (S === s || S?.phase === "final") { key = "x"; render({ ...S, shown: true }); } }, 7500); return;
  }
  if (s.phase === "final") { if (m.rank <= 3) { sound.win(); FX.confetti(); } else sound.good(); app.innerHTML = page(s, mid(`${m.rank <= 3 ? panda("trophy", "pop") : heroImg(m.hero, "pop")}<div class="card"><h2>จบการผจญภัย</h2><p class="num">อันดับ ${m.rank}</p><p>ตอบถูก ${m.right} จาก ${s.mode === "roam" ? m.tries ?? 0 : s.total} ข้อ ได้ ${m.score.toLocaleString()} คะแนน เลเวล ${m.lv}</p>${AWARD[m.award?.k] ? `<p class="cb-mine"><b>${AWARD[m.award.k][0]} รางวัล${AWARD[m.award.k][1]}</b><br>${AWARD[m.award.k][2](m.award.v)}</p>` : ""}${topHouse(s.houses) != null ? `<p class="cb-mine h" style="--c:${HOUSE[topHouse(s.houses)][2]}"><b>${HOUSE[topHouse(s.houses)][0]} ${HOUSE[topHouse(s.houses)][1]}ชนะ${topHouse(s.houses) === m.house ? " บ้านเราเอง!" : ""}</b></p>` : ""}</div>${m.redo?.length ? `<button class="btn" id="redo">แก้มือข้อที่พลาด (${m.redo.length} ข้อ)</button>` : ""}<button class="btn big" id="mycard">ดูการ์ดฮีโร่ของฉัน</button><button class="btn plain" id="again">เล่นห้องอื่น</button>`)); $(".p-wrap>img").style.height = "220px"; $("#mycard").onclick = () => V.open(m.hero, m.name, "card"); if ($("#redo")) $("#redo").onclick = () => V.open(m.hero, m.name, "redo"); cheer(); $("#again").onclick = () => { LS.set("room", null); me.pid = null; me.code = ""; history.replaceState(0, "", "./"); joinScreen(); }; }
}
const notes = (r) => (r.notes?.length ? `<p>${r.notes.map(esc).join(", ")}</p>` : "");
document.addEventListener("pointerdown", () => sound.unlock(), { once: true });
me.pid ? connect() : front();
if (me.pid) app.innerHTML = `<div class="scene bg-world">${mid('<div class="card"><h2>กำลังกลับเข้าห้องเดิม</h2></div>')}</div>`;
