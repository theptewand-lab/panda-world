// หน้าจอนักเรียนในโหมดโลกเปิด
import { $, $$, esc, icon, MARK, STAGE, heroImg, panda, monster, item, runTimer, sound } from "./common.js?v=48a4e4a156";
import { World, View, W, MAPS, clock, EVENT, ITEM, preload, PLACE } from "./world.js?v=48a4e4a156";
export class RoamUI {
  constructor(app, send, s) {
    preload(); this.app = app; this.send = send; this.w = new World(); this.me = { bag: [], ...s.me }; this.sync(s); this.hero = s.me.hero; this.name = s.me.name;
    app.innerHTML = `<div class="roam"><canvas aria-label="แมพ แตะพื้นเพื่อเดิน"></canvas><div class="r-prank" id="r-prank" aria-hidden="true"></div><header class="r-top"><div class="r-me">${heroImg(this.hero)}<span><b id="r-score"></b><br><small id="r-rank"></small></span></div><b class="r-clock" id="r-clock"></b><div class="r-me r-place"><b id="r-place"></b></div></header>
      <div class="r-fx" id="r-fx" aria-label="พลังที่เปิดใช้อยู่"></div><div class="r-stack"><div class="r-event" id="r-event" hidden></div><button class="btn r-duel" id="r-duel" hidden></button><div class="r-says" id="r-says" aria-live="polite"></div></div><p class="r-tip" id="r-tip">แตะพื้นหรือกดค้างเพื่อเดิน<br>แตะมอนสเตอร์เพื่อตอบคำถาม<br><b>แตะตัวเพื่อนเพื่อท้าดวล</b><br>เดินทะลุขอบซ้ายขวาไปแมพอื่น</p><button class="r-map r-shop" id="r-shop">${item("stall")}ร้านค้า</button><button class="r-map" id="r-map"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 5.500l6.500-2.500 7 2.500L22 3v15.500L15.500 21l-7-2.500L2 21z" fill="#fff" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M8.500 3v15.500M15.500 5.500V21" stroke="currentColor" stroke-width="2"/></svg>แผนที่</button><footer class="r-bag" id="r-bag"></footer><div class="r-over" id="r-over" hidden></div></div>`;
    this.view = new View($("canvas", app), this.w, null, true); this.controls(); this.hud(); this.iv = setInterval(() => this.beat(), 200);
    setTimeout(() => $("#r-tip")?.remove(), 12000); $("#r-shop").onclick = () => this.busy || this.send({ t: "shop" }); $("#r-map").onclick = () => this.busy || this.map();
  }
  sync(s) { this.end = performance.now() + s.left; }
  stop() { this.off = true; clearTimeout(this.it); clearTimeout(this.rt); clearTimeout(this.pt); clearInterval(this.iv); clearInterval(this.hold); removeEventListener("keydown", this.kd); removeEventListener("keyup", this.ku); }
  controls() {
    const c = $("canvas", this.app); let p = null, sent = [0, 0], at = 0;
    const push = (force) => { if (!p || this.busy) return; let [x, y] = this.view.toWorld(...p); const n = performance.now(), sign = y > 380 && y < 470; if (x < (sign ? 270 : 130)) x = 0; if (x > W - (sign ? 270 : 130)) x = W; this.w.held = true; this.w.go(x, y); if (force || (n - at > 190 && Math.hypot(x - sent[0], y - sent[1]) > 14)) { at = n; sent = [x, y]; this.send({ t: "go", x: Math.round(x), y: Math.round(y) }); } };
    c.onpointerdown = (e) => { e.preventDefault(); c.setPointerCapture?.(e.pointerId); const t = !this.busy && this.w.hit(...this.view.toWorld(e.clientX, e.clientY)); if (t) { p = null; this.w.held = false; return this.chase(t); } this.unchase(); p = [e.clientX, e.clientY]; this.view.dest = true; push(true); };
    c.onpointermove = (e) => { if (p) p = [e.clientX, e.clientY]; }; c.onpointerup = c.onpointercancel = () => { push(true); p = null; this.w.held = false; };
    const keys = new Set(), D = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1], KeyA: [-1, 0], KeyD: [1, 0], KeyW: [0, -1], KeyS: [0, 1] };
    const step = () => { const e = this.w.e.get(this.w.you); if (!e || this.busy) return; let x = 0, y = 0; for (const k of keys) { x += D[k][0]; y += D[k][1]; } const [a, b] = this.w.pos(e), l = Math.hypot(x, y) || 1, go = [a + (x / l) * 420, b + (y / l) * 420]; if (!keys.size) go[0] = a, go[1] = b; this.w.go(...go); this.send({ t: "go", x: Math.round(go[0]), y: Math.round(go[1]) }); };
    this.kd = (e) => { if (D[e.code] && !e.repeat) { e.preventDefault(); this.unchase(); keys.add(e.code); step(); } }; this.ku = (e) => { if (keys.delete(e.code)) step(); }; addEventListener("keydown", this.kd); addEventListener("keyup", this.ku);
    this.hold = setInterval(() => { if (p) push(); else if (keys.size) step(); }, 200);
    $("#r-duel").onclick = () => this.near && this.send({ t: "duel", id: this.near });
  }
  // แตะเพื่อนหรือมอนสเตอร์: เดินตามไปเอง ถึงตัวเพื่อนแล้วเริ่มดวล
  chase(e) { if (e.n && e.f & 256) return this.say({ k: "peace", text: `${e.n} อยู่ในบับเบิลสันติ ท้าดวลไม่ได้` }); this.w.mark = e.id; this.ch = { id: e.id, until: performance.now() + 25000, at: 0 }; if (e.n) this.say({ k: "duel", text: `กำลังไปท้าดวล ${e.n}` }); this.track(); }
  unchase() { this.ch = null; this.w.mark = null; }
  track() {
    const c = this.ch; if (!c) return; const e = this.w.e.get(c.id), me = this.w.e.get(this.w.you), now = performance.now(); if (this.busy || !me) return this.unchase();
    if (!e) { this.unchase(); return c.n && this.say({ text: `${c.n} ไปแมพอื่นแล้ว` }); } c.n = e.n; if (now > c.until) { this.unchase(); return this.say({ text: "ตามไม่ทัน ลองแตะใหม่อีกครั้ง" }); }
    const [x, y] = this.w.pos(me), [a, b] = this.w.pos(e), d = Math.hypot(a - x, b - y), wait = e.f & 1;
    if (e.n && d < 135 && !wait) { this.send({ t: "duel", id: e.id }); return this.unchase(); } if (wait && !c.told) { c.told = true; this.say({ text: `${e.n} ยังไม่ว่าง ไปรอใกล้ ๆ ก่อน` }); }
    if (e.n && d < 105) return; if (now - c.at < 190) return; c.at = now; const side = e.n ? (a > x ? -85 : 85) : 0, gx = Math.min(1500, Math.max(100, a + side)); this.view.dest = false; this.w.go(gx, b); this.send({ t: "go", x: Math.round(gx), y: Math.round(b) });
  }
  beat() { this.track(); if (this.calm && this.held == null && performance.now() > this.calm) { if (this.wasCalm) { this.wasCalm = false; this.say({ k: "peace", text: "บับเบิลสันติหมดฤทธิ์แล้ว" }); } this.calm = 0; this.hud(); } else if (this.calm > performance.now() + 300) this.wasCalm = true;
    const left = this.held ?? this.end - performance.now(); $("#r-clock").textContent = clock(left); $("#r-clock").classList.toggle("low", left < 30000);
    const me = this.w.e.get(this.w.you), b = $("#r-duel"); let best = 200, near = null; if (me && !this.busy) { const [x, y] = this.w.pos(me); for (const e of this.w.e.values()) if (e.n && e !== me && !(e.f & 257)) { const [a, c] = this.w.pos(e), d = Math.hypot(a - x, (c - y) * 1.3); if (d < best) { best = d; near = e; } } }
    if (near?.id !== this.near) { this.near = near?.id; b.hidden = !near; if (near) b.innerHTML = `${item("duel")}<span>ท้าดวล ${esc(near.n)}</span>`; }
    if (this.ev && performance.now() > this.ev) { this.ev = 0; $("#r-event").hidden = true; }
  }
  hud() { const m = this.me; $("#r-score").textContent = `${m.score.toLocaleString()} คะแนน`; $("#r-rank").textContent = `เลเวล ${m.lv}, อันดับ ${m.rank}`;
    const bag = m.bag || []; $("#r-bag").innerHTML = [0, 1, 2].map((i) => bag[i] ? `<button data-u="${i}" class="${ITEM[bag[i]][2] ? "good" : "bad"}">${item(bag[i])}<span>${ITEM[bag[i]][0]}</span></button>` : `<div class="none"><span>ช่องว่าง</span></div>`).join("") + `<div class="r-sh">${item("shield")}<b>${m.shield || 0}</b></div>`; const on = [["sword", m.edge], ["potion", m.luck], ["lens", m.lens], ["mirror", m.mirror], ["key", m.key], ["peace", this.calm > performance.now()]].filter((x) => x[1]); $("#r-fx").innerHTML = on.map(([k]) => `<span title="${ITEM[k][0]}">${item(k)}</span>`).join("");
    $$("[data-u]", $("#r-bag")).forEach((b) => (b.onclick = () => { this.send({ t: "use", i: +b.dataset.u }); })); }
  say(m) { const d = document.createElement("div"); d.className = "r-say pop"; d.innerHTML = `${m.k && m.k !== "gold" ? item(m.k) : ""}<span>${esc(m.text)}</span>`; const box = $("#r-says"); box.append(d); while (box.children.length > 3) box.firstChild.remove(); setTimeout(() => d.remove(), 4200); if (m.k === "thief") sound.bad(); }
  on(m) {
    if (m.t === "world") { if ($("#r-over .clash, #r-over [data-c], #r-over [data-i], #r-over [data-v], #r-over [data-m], #r-over [data-g], #r-over [data-s], #r-over [data-k]")) { this.busy = false; this.over(""); } this.w.load(m); $("#r-place").textContent = PLACE[m.map]; if (this.placed !== m.map) { this.placed = m.map; } this.end = performance.now() + m.left; if (m.event) this.event(m.event.k, m.event.left); return true; }
    if (m.t === "where") { for (const k of MAPS) { const e = $(`#r-over [data-n="${k}"]`); if (e) e.textContent = `${m.n[k]} คน`; } return true; }
    if (m.t === "mv") { if (m.map === this.w.map) this.w.patch(m); return true; }
    if (m.t === "me") { Object.assign(this.me, m); this.calm = performance.now() + (m.fx?.peace || 0); this.hud(); return true; } if (m.t === "rk") { this.me.rank = m.rank; this.hud(); return true; }
    if (m.t === "say") { this.say(m); return true; } if (m.t === "event") { this.event(m.k, m.left); return true; }
    if (m.t === "hold") { this.halt(m); return true; } if (m.t === "resume") { if (this.held == null) return true; this.held = null; this.busy = false; this.hk = ""; this.end = performance.now() + m.left; this.over(""); return true; }
    if (m.t === "shop") { this.shop(m); return true; } if (m.t === "order") { this.order(m); return true; } if (m.t === "bought") { this.bought(m); return true; } if (m.t === "shopshut") { this.busy = false; this.over(""); return true; }
    if (m.t === "quest") { this.quest(m); return true; } if (m.t === "sent") { const h = $("#hint"); if (h) h.textContent = "ส่งแล้ว รอคู่ดวลตอบ"; return true; } if (m.t === "result") { this.result(m); return true; }
    if (m.t === "prank") { this.prank(m.k, m.ms); return true; }
    if (m.t === "crown") { if (m.id === this.w.you && this.w.crown !== m.id) this.say({ k: "crown", text: "ขึ้นที่ 1 แล้ว ระวังคนมาท้าดวลล้มแชมป์" }); this.w.crown = m.id; return true; }
    if (m.t === "chest") { this.chest(m.gold, m.sky, m.boss ? "รางวัลปราบบอส หีบทอง!" : m.help ? "ครูส่งหีบทองมาให้!" : ""); return true; } if (m.t === "opened") { this.opened(m); return true; } if (m.t === "guess") { this.guessed(m); return true; } if (m.t === "stolen") { this.stolen(m); return true; }
  }
  event(k, left) { const b = $("#r-event"); if (!k) { b.hidden = true; this.ev = 0; return; } b.hidden = false; b.innerHTML = `${item(EVENT[k][2])}<span><b>${EVENT[k][0]}</b><br>${EVENT[k][1]}</span>`; this.ev = performance.now() + left; sound.chest(); }
  // แกล้งหน้าจอ: บังเฉพาะแมพ ไม่บังคำถาม
  prank(k, ms) {
    const b = $("#r-prank"), root = $(".roam"), R = (a, z) => a + Math.random() * (z - a); clearTimeout(this.pt); b.className = "r-prank " + k; root.classList.toggle("sliding", k === "slide"); sound.hit();
    b.innerHTML = k === "snow" ? `<i class="drift"></i>${Array.from({ length: 46 }, () => `<b style="left:${R(-5, 100)}%;--z:${R(16, 58)}px;--d:${R(1.6, 4)}s;animation-delay:${R(-4, 0)}s;--w:${R(-60, 60)}px"></b>`).join("")}` : k === "ink" ? Array.from({ length: 9 }, (_, i) => { const z = R(80, 165), q = () => R(38, 62) | 0; return `<b style="left:${(i % 3) * 34 + R(-8, 8)}%;top:${((i / 3) | 0) * 26 + R(4, 16)}%;width:${z}px;height:${z}px;border-radius:${q()}% ${q()}% ${q()}% ${q()}%/${q()}% ${q()}% ${q()}% ${q()}%;animation-delay:${i * 0.06}s"></b>`; }).join("") : "";
    if (k === "dark") { const f = () => { if (this.off || b.className !== "r-prank dark") return; const e = this.w.e.get(this.w.you), v = this.view; if (e) { const [x, y] = this.w.pos(e); b.style.setProperty("--x", ((x - v.cam) * v.k) / v.d + "px"); b.style.setProperty("--y", (v.top + (y - 60) * v.k) / v.d + "px"); } requestAnimationFrame(f); }; f(); }
    this.pt = setTimeout(() => { b.className = "r-prank"; b.innerHTML = ""; root.classList.remove("sliding"); }, ms);
  }
  over(h, force) { const o = $("#r-over"); if (this.off || !o || (this.held != null && !force)) return; o.hidden = !h; o.innerHTML = h || ""; o.scrollTop = 0; }
  quest(m) {
    clearTimeout(this.rt); clearTimeout(this.it); this.unchase(); this.busy = true; $("#r-says").textContent = ""; this.w.held = false; const duel = m.kind === "duel";
    if (duel && m.intro > 400) { sound.clash(); navigator.vibrate?.([80, 60, 120]); this.over(`<div class="clash"><div class="cl-a">${heroImg(this.hero)}<b>${esc(this.name)}</b></div><div class="cl-x">${item("duel")}</div><div class="cl-b">${heroImg(m.foeHero)}<b>${esc(m.foe)}</b></div><p>${m.first ? `ท้าดวล ${esc(m.foe)}!` : `${esc(m.foe)} มาท้าดวล!`}<br><small>ใครตอบถูกก่อนชนะ</small></p></div>`); this.it = setTimeout(() => this.busy && this.held == null && this.quest({ ...m, left: m.left - m.intro, intro: 0 }), m.intro); return; }
    sound.join();
    this.over(`<div class="p-play"><div class="r-vs">${duel ? `${heroImg(this.hero)}<b>คุณ</b>${item("duel")}<b>${esc(m.foe)}</b>${heroImg(m.foeHero)}` : `${monster(m.map)}<b>${STAGE[m.map][1]}${m.boss ? " เหรียญสองเท่า" : ""}</b>`}</div><div class="timer"><i></i></div><div class="p-q ${m.image ? "has-img" : ""}">${m.image ? `<img src="${esc(m.image)}" alt="ภาพประกอบคำถาม">` : ""}${esc(m.text)}</div><div class="p-ans">${m.choices.map((c, i) => `<button class="ans a${i} ${m.ans === i ? "mine" : m.ans != null ? "dim" : ""}" data-c="${i}" ${m.ans != null || m.cut?.includes(i) ? "disabled" : ""} ${m.cut?.includes(i) ? 'style="visibility:hidden"' : ""}>${icon(MARK[i])}<span>${esc(c)}</span></button>`).join("")}</div><p class="r-hint" id="hint">${duel ? "ตอบถูกก่อนชนะดวล" : m.cut ? "แว่นขยายตัดตัวเลือกผิดให้แล้ว" : "เลือกคำตอบ"}</p></div>`);
    const box = $("#r-over"); $$("[data-c]", box).forEach((b) => (b.onclick = () => { this.send({ t: "answer", c: +b.dataset.c }); $$("[data-c]", box).forEach((x) => { x.disabled = true; x.classList.toggle("dim", x !== b); }); })); runTimer($(".timer i", box), m.left, m.time * 1000);
  }
  result(m) {
    clearTimeout(this.it);
    m.ok ? sound.good() : sound.bad(); const T = { win: "ชนะดวล!", lose: m.ok ? "ตอบถูก แต่ช้ากว่านิดเดียว" : "แพ้ดวลรอบนี้", draw: "เสมอกัน" }, up = m.duel === "win" || (!m.duel && m.ok);
        this.over(`<div class="p-wrap">${panda(up ? "cheer" : "comfort", "pop")}<div class="card"><h2>${m.duel ? T[m.duel] : m.ok ? "ถูกต้อง!" : m.none ? "หมดเวลาแล้ว" : "ยังไม่ใช่"}</h2>${m.ok ? "" : `<p>คำตอบคือ <b>${esc(m.correct.join(" หรือ "))}</b></p>`}${!m.ok && m.explain ? `<p>${esc(m.explain)}</p>` : ""}<p><b>${m.xp ? `+${m.xp} พลัง ` : ""}${m.gold ? `${m.gold > 0 ? "+" : "−"}${Math.abs(m.gold)} เหรียญ` : ""}</b></p>${m.notes.length ? `<p>${m.notes.map(esc).join(", ")}</p>` : ""}${m.chest === "gold" ? "<p><b>ถูกติดกันครบ 3 ข้อ ได้หีบทอง!</b></p>".replace("ถูกติดกันครบ 3 ข้อ ", m.three ? "ถูกติดกันครบ 3 ข้อ " : "ใช้กุญแจทอง ") : ""}</div><button class="btn big" id="r-ok" ${m.ok ? "" : "disabled"}>${m.chest ? "เลือกหีบสมบัติ" : "เดินต่อ"}</button></div>`);
    $("#r-over .p-wrap>img").style.height = "min(170px,22vh)"; const done = () => { clearTimeout(this.rt); if (m.chest) return this.chest(m.chest === "gold"); this.busy = false; this.over(""); }; $("#r-ok").onclick = done; if (!m.ok) setTimeout(() => { const b = $("#r-ok"); if (b) b.disabled = false; }, 1800); this.rt = setTimeout(done, m.ok ? 4500 : 7000);
  }
  // ---------- ครูหยุดโลก: บอส ภารกิจพูด อธิบาย ----------
  halt(m) {
    clearTimeout(this.rt); clearTimeout(this.it); this.unchase(); this.busy = true; this.w.held = false; this.held = m.left; const big = "min(230px,30vh)", put = (img, h, p, extra = "") => { this.over(`<div class="p-wrap">${img}<div class="card"><h2>${h}</h2>${p}</div>${extra}</div>`, true); const i = $("#r-over .p-wrap>img"); if (i) i.style.height = big; }, boss = (ko, c) => `<img class="sprite ${c}" src="./img/mon-${ko ? "bossko" : "boss"}.webp" alt="ราชามังกรพายุ">`;
    if (m.k === "pause") return put(panda("point"), "ครูขอเวลาสักครู่", "<p>มองจอหน้าห้อง เวลาในเกมหยุดไว้แล้ว</p>");
    if (m.k === "speak") {
      if (m.done) { const y = m.you; if (this.hk !== "sd") y ? sound.win() : sound.join(); this.hk = "sd"; return put(panda("cheer", "pop"), y ? "พูดได้เยี่ยมมาก!" : `${esc(m.name)} ทำสำเร็จ!`, `<p>${y ? `ได้ ${m.done.v} เหรียญ และช่วยให้เพื่อนทุกคนได้คนละ 20` : "ทุกคนได้ 20 เหรียญ"}</p>`); }
      const k = "s" + m.you + m.name + m.text; if (this.hk === k) return; this.hk = k; if (m.you) { sound.chest(); navigator.vibrate?.(200); return put(panda("mic", "bob"), "ถึงตาคุณแล้ว!", `<p>${m.kind === "read" ? "พูดประโยคนี้ให้เพื่อนฟัง" : "ตอบเป็นภาษาอังกฤษ"}</p><p class="sp-mine" lang="en">${esc(m.text)}</p>`); }
      put(heroImg(m.hero, "bob"), `ถึงตา ${esc(m.name)}`, `<p lang="en">${esc(m.text)}</p>`, `<button class="btn big" id="r-clap">${icon("heart")} ส่งกำลังใจ</button>`); let at = 0; $("#r-clap").onclick = () => { if (performance.now() - at > 180) { at = performance.now(); this.send({ t: "clap" }); sound.tick(); } }; return;
    }
    const hp = `<div class="hp"><i style="transform:scaleX(${m.hp / m.max})"></i><b>พลังบอส</b></div>`;
    if (m.step === "warn") { sound.bad(); navigator.vibrate?.([200, 100, 200]); return put(boss(false, "stomp"), "บอสบุกโลก!", "<p>มองจอหน้าห้อง เตรียมตอบพร้อมกันทั้งห้อง</p>"); }
    if (m.step === "end") { m.win ? sound.win() : sound.bad(); return put(boss(m.win, "pop"), m.win ? "ปราบบอสสำเร็จ!" : "บอสหนีไปได้!", `<p>${m.win ? `ได้ 100 เหรียญ${m.right ? " และหีบทอง" : ""}` : m.right ? "เราช่วยเต็มที่แล้ว ไม่เสียเหรียญ" : "เสียเหรียญไปนิดหน่อย"}</p><p>ตอบถูก ${m.right} รอบ</p>`); }
    if (m.step === "show") { const a = m.mine; a?.ok ? sound.good() : sound.bad(); return put(panda(a?.ok ? "cheer" : "comfort", "pop"), a?.ok ? `โจมตีบอส ${a.dmg}!` : a ? "ยังไม่ใช่" : "หมดเวลาแล้ว", `${a?.ok ? "" : `<p>คำตอบคือ <b>${esc(m.q.correct.map((i) => m.q.choices[i]).join(" หรือ "))}</b></p>`}${m.q.explain ? `<p>${esc(m.q.explain)}</p>` : ""}${hp}`); }
    const a = m.mine, k = "b" + m.round + (a ? "a" : ""); if (this.hk === k) return; this.hk = k;
    this.over(`<div class="p-play"><div class="r-vs"><b>บอส รอบ ${m.round} จาก ${m.rounds}</b></div>${hp}<div class="timer"><i></i></div><div class="p-q ${m.q.image ? "has-img" : ""}">${m.q.image ? `<img src="${esc(m.q.image)}" alt="ภาพประกอบคำถาม">` : ""}${esc(m.q.text)}</div><div class="p-ans">${m.q.choices.map((c, i) => `<button class="ans a${i} ${a ? (a.c === i ? "mine" : "dim") : ""}" data-b="${i}" ${a ? "disabled" : ""}>${icon(MARK[i])}<span>${esc(c)}</span></button>`).join("")}</div><p class="r-hint">${a ? "โจมตีแล้ว รอเพื่อนทั้งห้อง" : "ตอบถูกและไว บอสยิ่งเจ็บ"}</p></div>`, true);
    $$("#r-over [data-b]").forEach((b) => (b.onclick = () => { this.send({ t: "boss", c: +b.dataset.b }); $$("#r-over [data-b]").forEach((x) => { x.disabled = true; x.classList.toggle("dim", x !== b); }); })); runTimer($("#r-over .timer i"), m.ms, m.q.time < 10 ? 10000 : Math.min(45, m.q.time) * 1000);
  }
  // ---------- ร้านค้าภาษาอังกฤษ ----------
  shop(m) {
    clearTimeout(this.rt); this.busy = true; this.w.held = false; sound.join();
    this.over(`<div class="p-wrap shop">${panda("shop")}<div class="card"><h2 lang="en">Welcome! What would you like?</h2><p>มี ${m.gold} เหรียญ พูดสั่งซื้อถูก ลด 20%</p>${m.full ? "<p><b>กระเป๋าเต็ม ซื้อได้เฉพาะโล่</b></p>" : ""}</div><div class="goods">${m.goods.map((g) => { const no = m.gold < g.price || (g.k === "shield" ? m.shield >= 3 : m.full); return `<button data-k="${g.k}" class="${ITEM[g.k][2] ? "good" : "bad"}" ${no ? "disabled" : ""}>${item(g.k)}<b lang="en">${esc(g.en)}</b><small>${ITEM[g.k][0]}</small><span>${g.price} เหรียญ</span></button>`; }).join("")}</div><button class="btn plain" id="r-bye">ออกจากร้าน</button></div>`);
    $("#r-over .p-wrap>img").style.height = "min(190px,25vh)"; $("#r-bye").onclick = () => { this.send({ t: "leave" }); this.busy = false; this.over(""); }; $$("#r-over [data-k]").forEach((b) => (b.onclick = () => { this.send({ t: "buy", k: b.dataset.k }); $$("#r-over [data-k]").forEach((x) => (x.disabled = true)); }));
  }
  order(m) {
    this.over(`<div class="p-wrap shop">${panda("shop")}<div class="card"><h2>สั่ง${ITEM[m.k][0]}อย่างไรดี</h2><p>เลือกประโยคที่ถูกต้อง แล้วพนักงานจะขายให้</p></div>${m.choices.map((c, i) => `<button class="btn plain say-btn" lang="en" data-s="${i}">${esc(c)}</button>`).join("")}</div>`); $("#r-over .p-wrap>img").style.height = "min(190px,25vh)";
    $$("#r-over [data-s]").forEach((b) => (b.onclick = () => { this.send({ t: "say", i: +b.dataset.s }); $$("#r-over [data-s]").forEach((x) => (x.disabled = true)); }));
  }
  bought(m) {
    m.ok ? sound.chest() : sound.bad(); this.over(`<div class="p-wrap">${m.ok ? `<div class="pop">${item(m.k)}</div>` : panda("think")}<div class="card"><h2 lang="en">${m.ok ? "Here you are!" : "Sorry, I don't understand."}</h2>${m.ok ? `<p>ได้${ITEM[m.k][0]} จ่าย ${m.price} เหรียญ และได้ 20 พลัง</p>` : "<p>ยังซื้อไม่ได้ แต่ไม่เสียเหรียญ</p>"}<p class="sp-mine" lang="en">${esc(m.right)}</p><p>${esc(m.why)}</p></div><button class="btn big" id="r-ok">เดินต่อ</button></div>`); const i = $("#r-over .pop img") || $("#r-over .p-wrap>img"); i.style.height = "min(150px,20vh)"; this.closing(m.ok ? 7000 : 11000);
  }
  // แผนที่ดูอย่างเดียว การย้ายแมพใช้วิธีเดินทะลุขอบ
  map() {
    const at = { forest: [25, 86], cave: [74, 74], sea: [27, 57], sky: [74, 43], candy: [27, 27], castle: [73, 13] }, now = this.w.map, i = MAPS.indexOf(now), N = MAPS.length; this.busy = true; this.w.held = false; sound.join();
    this.over(`<div class="wmap"><h2>แผนที่โลก</h2><p class="card" style="padding:4px 16px;border-width:3px;font-weight:700;text-align:center">เดินทะลุขอบซ้ายไป${PLACE[MAPS[(i + N - 1) % N]]}<br>เดินทะลุขอบขวาไป${PLACE[MAPS[(i + 1) % N]]}</p><div class="isles"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M${MAPS.map((m) => at[m].join(" ")).join("L")}"/></svg>${MAPS.map((m) => `<div class="isle ${m === now ? "here" : ""}" data-m="${m}" style="left:${at[m][0]}%;top:${at[m][1]}%"><i class="bg-${m}"></i>${monster(m)}<b>${PLACE[m]}</b><small>${m === "castle" ? "เหรียญ ×2, " : ""}<span data-n="${m}"></span></small></div>`).join("")}<div class="walker" style="left:${at[now][0]}%;top:${at[now][1]}%">${heroImg(this.hero)}</div></div><button class="btn" id="r-shut">กลับไปเดินต่อ</button></div>`);
    this.send({ t: "where" }); $("#r-shut").onclick = () => { this.busy = false; this.over(""); };
  }
  chest(gold, sky, title) {
    clearTimeout(this.rt); this.busy = true; this.w.held = false; this.gold = gold; sound.chest();
    this.over(`<div class="p-wrap"><div class="card"><h2>${title ? title : sky ? "เก็บหีบจากฟ้าได้!" : gold ? "หีบทอง ของดีล้วน" : "เลือกหีบหนึ่งใบ"}</h2>${gold ? "<p>ไม่มีหีบเปล่าหรือหีบจอมซน</p>" : "<p>มีทั้งของดีและของแกล้ง</p>"}</div><div class="chests ${gold ? "golden" : ""}">${[0, 1, 2].map((i) => `<button data-i="${i}" aria-label="หีบใบที่ ${i + 1}">${item("chest", "bob")}</button>`).join("")}</div></div>`);
    $$("#r-over [data-i]").forEach((b) => { b.firstChild.style.animationDelay = b.dataset.i * 0.25 + "s"; b.onclick = () => { this.send({ t: "pick", i: +b.dataset.i }); $$("#r-over [data-i]").forEach((x) => (x.disabled = true)); }; });
  }
  opened(m) {
    clearTimeout(this.rt); this.busy = true; const b = m.box[m.pick], it = b.k === "item" && ITEM[b.item], P = { coin: "gold", big: "gold", double: "gold", lose: "mimic", empty: "chest", steal: "thief", swap: "gift", xp: "star", share: "gift", tax: "thief", again: "key", guess: "gold" }, pic = (x) => (x.k === "item" ? x.item : P[x.k]), T = { coin: "เหรียญ", big: "เหรียญก้อนโต", double: "เหรียญ ×2", lose: "หีบจอมซน", empty: "หีบเปล่า", steal: "ขโมย", swap: "สลับเหรียญ", xp: "ดาวพลัง", share: "แจกทั้งแมพ", tax: "เก็บภาษี", again: "เปิดอีกใบ", guess: "ทายมือแพนด้า" };
    if (b.k === "guess") return this.paws(m.pot, 0);
    ["lose", "empty"].includes(b.k) ? sound.bad() : sound.win();
    this.over(`<div class="p-wrap"><div class="pop ${b.k === "empty" ? "faded" : ""}">${item(pic(b))}</div><div class="card"><h2>${it ? it[0] : T[b.k]}</h2><p><b>${esc(m.text)}</b></p>${it && !b.full ? `<p>${it[1]}</p>` : ""}</div>${b.k === "again" ? `<button class="btn big" id="r-more">เปิดหีบทอง</button>` : m.foes ? `<div class="foes">${m.foes.map((f) => `<button data-v="${esc(f.id)}">${heroImg(f.hero)}<span>${esc(f.name)}</span><b>${f.gold} เหรียญ</b></button>`).join("")}</div>` : `<p class="r-hint">อีกสองใบคือ</p><div class="chests two">${m.box.map((x, i) => (i === m.pick ? "" : `<div>${item(pic(x))}<span>${x.k === "item" ? ITEM[x.item][0] : T[x.k]}</span></div>`)).join("")}</div><button class="btn big" id="r-ok">เดินต่อ</button>`}</div>`);
    $("#r-over .pop img").style.height = m.foes ? "min(110px,14vh)" : "min(170px,22vh)"; $$("#r-over [data-v]").forEach((x) => (x.onclick = () => { this.send({ t: "target", id: x.dataset.v }); $$("#r-over [data-v]").forEach((y) => (y.disabled = true)); })); if (b.k === "again") return ($("#r-more").onclick = () => this.chest(true)); if (!m.foes) this.closing(5000);
  }
  paws(pot, round) {
    this.over(`<div class="p-wrap">${panda("think")}<div class="card"><h2>เหรียญอยู่มือไหน</h2><p class="num">${pot}</p><p>ทายถูกได้คูณสอง ทายผิดหมดกอง${round ? ` (ครั้งที่ ${round + 1} จาก 3)` : ""}</p></div><div class="row" style="justify-content:center"><button class="btn big" data-g="0">มือซ้าย</button><button class="btn big" data-g="1">มือขวา</button></div><button class="btn plain" data-g="x">หยุด รับ ${pot} เหรียญ</button></div>`);
    $("#r-over .p-wrap>img").style.height = "min(180px,24vh)"; this.round = round; $$("#r-over [data-g]").forEach((b) => (b.onclick = () => { this.send({ t: "guess", side: b.dataset.g === "x" ? null : +b.dataset.g }); $$("#r-over [data-g]").forEach((x) => (x.disabled = true)); }));
  }
  guessed(m) {
    if (!m.done) { sound.good(); return this.paws(m.pot, this.round + 1); } m.pot ? sound.win() : sound.bad();
    this.over(`<div class="p-wrap">${panda(m.pot ? "cheer" : "comfort", "pop")}<div class="card"><h2>${m.pot ? `ได้ ${m.pot} เหรียญ!` : "ทายผิด เหรียญหายไปแล้ว"}</h2>${m.win === null ? "" : `<p>เหรียญอยู่มือ${m.hid ? "ขวา" : "ซ้าย"}</p>`}</div><button class="btn big" id="r-ok">เดินต่อ</button></div>`); $("#r-over .p-wrap>img").style.height = "min(170px,22vh)"; this.closing(4000);
  }
  stolen(m) { sound.win(); this.over(`<div class="p-wrap"><div class="pop">${item(m.k)}</div><div class="card"><h2>${esc(m.text)}</h2></div><button class="btn big" id="r-ok">เดินต่อ</button></div>`); $("#r-over .pop img").style.height = "min(190px,24vh)"; this.closing(4000); }
  closing(ms) { const done = () => { clearTimeout(this.rt); this.busy = false; this.over(""); }; $("#r-ok").onclick = done; this.rt = setTimeout(done, ms); }
}
