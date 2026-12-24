// หน้าจอนักเรียนในโหมดโลกเปิด
import { $, $$, esc, icon, MARK, STAGE, heroImg, panda, monster, item, runTimer, sound } from "./common.js";
import { World, View, MAPS, clock, EVENT, ITEM, preload, PLACE } from "./world.js";
export class RoamUI {
  constructor(app, send, s) {
    preload(); this.app = app; this.send = send; this.w = new World(); this.me = { bag: [], ...s.me }; this.sync(s); this.hero = s.me.hero; this.name = s.me.name;
    app.innerHTML = `<div class="roam"><canvas aria-label="แมพ แตะพื้นเพื่อเดิน"></canvas><div class="r-prank" id="r-prank" aria-hidden="true"></div><header class="r-top"><div class="r-me">${heroImg(this.hero)}<span><b id="r-score"></b><br><small id="r-rank"></small></span></div><b class="r-clock" id="r-clock"></b><div class="r-me r-place"><b id="r-place"></b></div></header>
      <div class="r-stack"><div class="r-event" id="r-event" hidden></div><button class="btn r-duel" id="r-duel" hidden></button><div class="r-says" id="r-says" aria-live="polite"></div></div><p class="r-tip" id="r-tip">แตะพื้นหรือกดค้างเพื่อเดิน<br>เดินชนมอนสเตอร์เพื่อตอบคำถาม<br>กดแผนที่เพื่อไปแมพอื่น</p><button class="r-map" id="r-map"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 5.500l6.500-2.500 7 2.500L22 3v15.500L15.500 21l-7-2.500L2 21z" fill="#fff" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M8.500 3v15.500M15.500 5.500V21" stroke="currentColor" stroke-width="2"/></svg>แผนที่</button><footer class="r-bag" id="r-bag"></footer><div class="r-over" id="r-over" hidden></div></div>`;
    this.view = new View($("canvas", app), this.w, null, true); this.controls(); this.hud(); this.iv = setInterval(() => this.beat(), 200);
    setTimeout(() => $("#r-tip")?.remove(), 12000); $("#r-map").onclick = () => this.busy || this.map(); this.fresh = s.left > s.mins * 6e4 - 6000;
  }
  sync(s) { this.end = performance.now() + s.left; }
  stop() { this.off = true; clearTimeout(this.rt); clearTimeout(this.pt); clearInterval(this.iv); clearInterval(this.hold); removeEventListener("keydown", this.kd); removeEventListener("keyup", this.ku); }
  controls() {
    const c = $("canvas", this.app); let p = null, sent = [0, 0], at = 0;
    const push = (force) => { if (!p || this.busy) return; const [x, y] = this.view.toWorld(...p), n = performance.now(); this.w.held = true; this.w.go(x, y); if (force || (n - at > 190 && Math.hypot(x - sent[0], y - sent[1]) > 14)) { at = n; sent = [x, y]; this.send({ t: "go", x: Math.round(x), y: Math.round(y) }); } };
    c.onpointerdown = (e) => { e.preventDefault(); c.setPointerCapture?.(e.pointerId); p = [e.clientX, e.clientY]; const [wx, wy] = this.view.toWorld(...p); if (!this.busy && wy > 380 && wy < 470 && (wx < 270 || wx > 1330)) { const i = MAPS.indexOf(this.w.map); p = null; return this.trip(MAPS[(i + (wx < 270 ? 3 : 1)) % 4]); } this.view.dest = true; push(true); };
    c.onpointermove = (e) => { if (p) p = [e.clientX, e.clientY]; }; c.onpointerup = c.onpointercancel = () => { push(true); p = null; this.w.held = false; };
    const keys = new Set(), D = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1], KeyA: [-1, 0], KeyD: [1, 0], KeyW: [0, -1], KeyS: [0, 1] };
    const step = () => { const e = this.w.e.get(this.w.you); if (!e || this.busy) return; let x = 0, y = 0; for (const k of keys) { x += D[k][0]; y += D[k][1]; } const [a, b] = this.w.pos(e), l = Math.hypot(x, y) || 1, go = [a + (x / l) * 420, b + (y / l) * 420]; if (!keys.size) go[0] = a, go[1] = b; this.w.go(...go); this.send({ t: "go", x: Math.round(go[0]), y: Math.round(go[1]) }); };
    this.kd = (e) => { if (D[e.code] && !e.repeat) { e.preventDefault(); keys.add(e.code); step(); } }; this.ku = (e) => { if (keys.delete(e.code)) step(); }; addEventListener("keydown", this.kd); addEventListener("keyup", this.ku);
    this.hold = setInterval(() => { if (p) push(); else if (keys.size) step(); }, 200);
    $("#r-duel").onclick = () => this.near && this.send({ t: "duel", id: this.near });
  }
  beat() {
    const left = this.end - performance.now(); $("#r-clock").textContent = clock(left); $("#r-clock").classList.toggle("low", left < 30000);
    const me = this.w.e.get(this.w.you), b = $("#r-duel"); let best = 200, near = null; if (me && !this.busy) { const [x, y] = this.w.pos(me); for (const e of this.w.e.values()) if (e.n && e !== me && !(e.f & 1)) { const [a, c] = this.w.pos(e), d = Math.hypot(a - x, (c - y) * 1.3); if (d < best) { best = d; near = e; } } }
    if (near?.id !== this.near) { this.near = near?.id; b.hidden = !near; if (near) b.innerHTML = `${item("duel")}<span>ท้าดวล ${esc(near.n)}</span>`; }
    if (this.ev && performance.now() > this.ev) { this.ev = 0; $("#r-event").hidden = true; }
  }
  hud() { const m = this.me; $("#r-score").textContent = `${m.score.toLocaleString()} คะแนน`; $("#r-rank").textContent = `เลเวล ${m.lv}, อันดับ ${m.rank}`;
    const bag = m.bag || []; $("#r-bag").innerHTML = [0, 1, 2].map((i) => bag[i] ? `<button data-u="${i}" class="${ITEM[bag[i]][2] ? "good" : "bad"}">${item(bag[i])}<span>${ITEM[bag[i]][0]}</span></button>` : `<div class="none"><span>ช่องว่าง</span></div>`).join("") + `<div class="r-sh">${item("shield")}<b>${m.shield || 0}</b></div>`;
    $$("[data-u]", $("#r-bag")).forEach((b) => (b.onclick = () => { this.send({ t: "use", i: +b.dataset.u }); })); }
  say(m) { const d = document.createElement("div"); d.className = "r-say pop"; d.innerHTML = `${m.k && m.k !== "gold" ? item(m.k) : ""}<span>${esc(m.text)}</span>`; const box = $("#r-says"); box.append(d); while (box.children.length > 3) box.firstChild.remove(); setTimeout(() => d.remove(), 4200); if (m.k === "thief") sound.bad(); }
  on(m) {
    if (m.t === "world") { if ($("#r-over [data-c], #r-over [data-i], #r-over [data-v], #r-over [data-m]")) { this.busy = false; this.over(""); } this.w.load(m); $("#r-place").textContent = PLACE[m.map]; if (this.placed !== m.map) { this.placed = m.map; } this.end = performance.now() + m.left; if (m.event) this.event(m.event.k, m.event.left); if (this.fresh) { this.fresh = false; this.map(true); } return true; }
    if (m.t === "where") { for (const k of MAPS) { const e = $(`#r-over [data-n="${k}"]`); if (e) e.textContent = `${m.n[k]} คน`; } return true; }
    if (m.t === "mv") { if (m.map === this.w.map) this.w.patch(m); return true; }
    if (m.t === "me") { Object.assign(this.me, m); this.hud(); return true; } if (m.t === "rk") { this.me.rank = m.rank; this.hud(); return true; }
    if (m.t === "say") { this.say(m); return true; } if (m.t === "event") { this.event(m.k, m.left); return true; }
    if (m.t === "quest") { this.quest(m); return true; } if (m.t === "sent") { const h = $("#hint"); if (h) h.textContent = "ส่งแล้ว รอคู่ดวลตอบ"; return true; } if (m.t === "result") { this.result(m); return true; }
    if (m.t === "prank") { this.prank(m.k, m.ms); return true; }
    if (m.t === "crown") { if (m.id === this.w.you && this.w.crown !== m.id) this.say({ k: "crown", text: "ขึ้นที่ 1 แล้ว ระวังคนมาท้าดวลล้มแชมป์" }); this.w.crown = m.id; return true; }
    if (m.t === "chest") { this.chest(m.gold, m.sky); return true; } if (m.t === "opened") { this.opened(m); return true; } if (m.t === "stolen") { this.stolen(m); return true; }
  }
  event(k, left) { const b = $("#r-event"); if (!k) { b.hidden = true; this.ev = 0; return; } b.hidden = false; b.innerHTML = `${item(EVENT[k][2])}<span><b>${EVENT[k][0]}</b><br>${EVENT[k][1]}</span>`; this.ev = performance.now() + left; sound.chest(); }
  // แกล้งหน้าจอ: บังเฉพาะแมพ ไม่บังคำถาม
  prank(k, ms) {
    const b = $("#r-prank"), root = $(".roam"), R = (a, z) => a + Math.random() * (z - a); clearTimeout(this.pt); b.className = "r-prank " + k; root.classList.toggle("sliding", k === "slide"); sound.hit();
    b.innerHTML = k === "snow" ? `<i class="drift"></i>${Array.from({ length: 46 }, () => `<b style="left:${R(-5, 100)}%;--z:${R(16, 58)}px;--d:${R(1.6, 4)}s;animation-delay:${R(-4, 0)}s;--w:${R(-60, 60)}px"></b>`).join("")}` : k === "ink" ? Array.from({ length: 9 }, (_, i) => { const z = R(80, 165), q = () => R(38, 62) | 0; return `<b style="left:${(i % 3) * 34 + R(-8, 8)}%;top:${((i / 3) | 0) * 26 + R(4, 16)}%;width:${z}px;height:${z}px;border-radius:${q()}% ${q()}% ${q()}% ${q()}%/${q()}% ${q()}% ${q()}% ${q()}%;animation-delay:${i * 0.06}s"></b>`; }).join("") : "";
    if (k === "dark") { const f = () => { if (this.off || b.className !== "r-prank dark") return; const e = this.w.e.get(this.w.you), v = this.view; if (e) { const [x, y] = this.w.pos(e); b.style.setProperty("--x", ((x - v.cam) * v.k) / v.d + "px"); b.style.setProperty("--y", (v.top + (y - 60) * v.k) / v.d + "px"); } requestAnimationFrame(f); }; f(); }
    this.pt = setTimeout(() => { b.className = "r-prank"; b.innerHTML = ""; root.classList.remove("sliding"); }, ms);
  }
  over(h) { const o = $("#r-over"); if (this.off || !o) return; o.hidden = !h; o.innerHTML = h || ""; o.scrollTop = 0; }
  quest(m) {
    clearTimeout(this.rt); this.busy = true; $("#r-says").textContent = ""; this.w.held = false; const duel = m.kind === "duel"; sound.join();
    this.over(`<div class="p-play"><div class="r-vs">${duel ? `${heroImg(this.hero)}<b>คุณ</b>${item("duel")}<b>${esc(m.foe)}</b>${heroImg(m.foeHero)}` : `${monster(m.map)}<b>${STAGE[m.map][1]}${m.boss ? " เหรียญสองเท่า" : ""}</b>`}</div><div class="timer"><i></i></div><div class="p-q ${m.image ? "has-img" : ""}">${m.image ? `<img src="${esc(m.image)}" alt="ภาพประกอบคำถาม">` : ""}${esc(m.text)}</div><div class="p-ans">${m.choices.map((c, i) => `<button class="ans a${i} ${m.ans === i ? "mine" : m.ans != null ? "dim" : ""}" data-c="${i}" ${m.ans != null ? "disabled" : ""}>${icon(MARK[i])}<span>${esc(c)}</span></button>`).join("")}</div><p class="r-hint" id="hint">${duel ? "ตอบถูกก่อนชนะดวล" : "เลือกคำตอบ"}</p></div>`);
    const box = $("#r-over"); $$("[data-c]", box).forEach((b) => (b.onclick = () => { this.send({ t: "answer", c: +b.dataset.c }); $$("[data-c]", box).forEach((x) => { x.disabled = true; x.classList.toggle("dim", x !== b); }); })); runTimer($(".timer i", box), m.left, m.time * 1000);
  }
  result(m) {
    m.ok ? sound.good() : sound.bad(); const T = { win: "ชนะดวล!", lose: m.ok ? "ตอบถูก แต่ช้ากว่านิดเดียว" : "แพ้ดวลรอบนี้", draw: "เสมอกัน" }, up = m.duel === "win" || (!m.duel && m.ok);
        this.over(`<div class="p-wrap">${panda(up ? "cheer" : "comfort", "pop")}<div class="card"><h2>${m.duel ? T[m.duel] : m.ok ? "ถูกต้อง!" : m.none ? "หมดเวลาแล้ว" : "ยังไม่ใช่"}</h2>${m.ok ? "" : `<p>คำตอบคือ <b>${esc(m.correct.join(" หรือ "))}</b></p>`}${!m.ok && m.explain ? `<p>${esc(m.explain)}</p>` : ""}<p><b>${m.xp ? `+${m.xp} พลัง ` : ""}${m.gold ? `${m.gold > 0 ? "+" : "−"}${Math.abs(m.gold)} เหรียญ` : ""}</b></p>${m.notes.length ? `<p>${m.notes.map(esc).join(", ")}</p>` : ""}${m.chest === "gold" ? "<p><b>ถูกติดกันครบ 3 ข้อ ได้หีบทอง!</b></p>" : ""}</div><button class="btn big" id="r-ok" ${m.ok ? "" : "disabled"}>${m.chest ? "เลือกหีบสมบัติ" : "เดินต่อ"}</button></div>`);
    $("#r-over .p-wrap>img").style.height = "min(170px,22vh)"; const done = () => { clearTimeout(this.rt); if (m.chest) return this.chest(m.chest === "gold"); this.busy = false; this.over(""); }; $("#r-ok").onclick = done; if (!m.ok) setTimeout(() => { const b = $("#r-ok"); if (b) b.disabled = false; }, 1800); this.rt = setTimeout(done, m.ok ? 4500 : 7000);
  }
  trip(map) { this.send({ t: "travel", map }); }
  map(first) {
    const at = { forest: [27, 80], cave: [74, 62], sky: [27, 41], castle: [72, 19] }, now = this.w.map; this.busy = true; this.w.held = false; sound.join();
    this.over(`<div class="wmap"><h2>${first ? "จะเริ่มผจญภัยที่ไหนดี" : "แผนที่โลก"}</h2><div class="isles"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M27 80C50 86 60 74 74 62S45 52 27 41 52 26 72 19"/></svg>${MAPS.map((m) => `<button class="isle ${m === now ? "here" : ""}" data-m="${m}" style="left:${at[m][0]}%;top:${at[m][1]}%"><i class="bg-${m}"></i>${monster(m)}<b>${PLACE[m]}</b><small>${m === "castle" ? "เหรียญ ×2, " : ""}<span data-n="${m}"></span></small></button>`).join("")}<div class="walker" style="left:${at[now][0]}%;top:${at[now][1]}%">${heroImg(this.hero)}</div></div><button class="btn plain" id="r-shut">${first ? "เริ่มที่นี่เลย" : "กลับไปเดินต่อ"}</button></div>`);
    this.send({ t: "where" }); const shut = () => { this.busy = false; this.over(""); }; $("#r-shut").onclick = shut;
    $$("#r-over [data-m]").forEach((b) => (b.onclick = () => { const m = b.dataset.m; if (m === now) return shut(); const w = $(".walker"); w.style.left = at[m][0] + "%"; w.style.top = at[m][1] + "%"; $$("#r-over button").forEach((x) => (x.disabled = true)); setTimeout(() => { this.trip(m); setTimeout(() => $("#r-over [data-m]") && shut(), 2500); }, 750); }));
  }
  chest(gold, sky) {
    clearTimeout(this.rt); this.busy = true; this.w.held = false; this.gold = gold; sound.chest();
    this.over(`<div class="p-wrap"><div class="card"><h2>${sky ? "เก็บหีบจากฟ้าได้!" : gold ? "หีบทอง ของดีล้วน" : "เลือกหีบหนึ่งใบ"}</h2>${gold ? "<p>ไม่มีหีบเปล่าหรือหีบจอมซน</p>" : "<p>มีทั้งของดีและของแกล้ง</p>"}</div><div class="chests ${gold ? "golden" : ""}">${[0, 1, 2].map((i) => `<button data-i="${i}" aria-label="หีบใบที่ ${i + 1}">${item("chest", "bob")}</button>`).join("")}</div></div>`);
    $$("#r-over [data-i]").forEach((b) => { b.firstChild.style.animationDelay = b.dataset.i * 0.25 + "s"; b.onclick = () => { this.send({ t: "pick", i: +b.dataset.i }); $$("#r-over [data-i]").forEach((x) => (x.disabled = true)); }; });
  }
  opened(m) {
    clearTimeout(this.rt); this.busy = true; const b = m.box[m.pick], it = b.k === "item" && ITEM[b.item], P = { coin: "gold", big: "gold", double: "gold", lose: "mimic", empty: "chest", steal: "thief", swap: "gift" }, pic = (x) => (x.k === "item" ? x.item : P[x.k]), T = { coin: "เหรียญ", big: "เหรียญก้อนโต", double: "เหรียญ ×2", lose: "หีบจอมซน", empty: "หีบเปล่า", steal: "ขโมย", swap: "สลับเหรียญ" };
    ["lose", "empty"].includes(b.k) ? sound.bad() : sound.win();
    this.over(`<div class="p-wrap"><div class="pop ${b.k === "empty" ? "faded" : ""}">${item(pic(b))}</div><div class="card"><h2>${it ? it[0] : T[b.k]}</h2><p><b>${esc(m.text)}</b></p>${it && !b.full ? `<p>${it[1]}</p>` : ""}</div>${m.foes ? `<div class="foes">${m.foes.map((f) => `<button data-v="${esc(f.id)}">${heroImg(f.hero)}<span>${esc(f.name)}</span><b>${f.gold} เหรียญ</b></button>`).join("")}</div>` : `<p class="r-hint">อีกสองใบคือ</p><div class="chests two">${m.box.map((x, i) => (i === m.pick ? "" : `<div>${item(pic(x))}<span>${x.k === "item" ? ITEM[x.item][0] : T[x.k]}</span></div>`)).join("")}</div><button class="btn big" id="r-ok">เดินต่อ</button>`}</div>`);
    $("#r-over .pop img").style.height = m.foes ? "min(110px,14vh)" : "min(170px,22vh)"; $$("#r-over [data-v]").forEach((x) => (x.onclick = () => { this.send({ t: "target", id: x.dataset.v }); $$("#r-over [data-v]").forEach((y) => (y.disabled = true)); })); if (!m.foes) this.closing(5000);
  }
  stolen(m) { sound.win(); this.over(`<div class="p-wrap"><div class="pop">${item(m.k)}</div><div class="card"><h2>${esc(m.text)}</h2></div><button class="btn big" id="r-ok">เดินต่อ</button></div>`); $("#r-over .pop img").style.height = "min(190px,24vh)"; this.closing(4000); }
  closing(ms) { const done = () => { clearTimeout(this.rt); this.busy = false; this.over(""); }; $("#r-ok").onclick = done; this.rt = setTimeout(done, ms); }
}
