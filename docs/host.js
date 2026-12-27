import { localApi, saveBackup, loadBackup } from "./p2p.js?v=8286ce4af6";
import { pinOpen, pinLock, pinCheck, LOCK } from "./pin.js?v=8286ce4af6";
import { LOGO, CREDIT, $, $$, esc, icon, MARK, HERO, STAGE, heroImg, panda, monster, item, LOOT, lootImg, Live, runTimer, sound, toast, npcImg } from "./common.js?v=8286ce4af6";
import { parseQuiz, toCSV } from "./parse.js?v=8286ce4af6";
import { FX } from "./fx.js?v=8286ce4af6";
import { powerBar, drawHold, endHold, bossCount, drawSpk, runSwitch } from "./hold-ui.js?v=8286ce4af6";
import { pow } from "./pow.js?v=8286ce4af6";
import { jamHost, jamClear } from "./jam.js?v=8286ce4af6";
import { campHost, campClose, pickGame } from "./camp-host.js?v=8286ce4af6";
import { World, View, MAPS, PLACE, EVENT, clock, preload } from "./world.js?v=8286ce4af6";
let W0, endAt = 0, hiv, frozen = null;
const app = $("#app"); let token = pinOpen() ? "local" : null, live, S, key = "", seen = 0;
async function api(path, method = "GET", data) {
  if (path === "/login") return pinCheck(data.pin);
  return localApi(path, method, data);
  const r = await fetch("/api" + path, { method, headers: { authorization: "Bearer " + token, ...(data ? { "content-type": "application/json" } : {}) }, body: data && JSON.stringify(data) });
  const j = await r.json().catch(() => ({ error: "ระบบขัดข้อง ลองใหม่อีกครั้ง" })); if (r.status === 401 && !["/login"].includes(path)) { signOut(); throw new Error(j.error); } if (!r.ok) throw new Error(j.error); return j;
}
const signOut = () => { pinLock(); token = null; localStorage.removeItem("token"); gate(); };

// ---------- เข้าสู่ระบบ ----------
async function gate() {
  let ready = true; try {  } catch {}
  app.innerHTML = `<div class="scene bg-world"><form class="p-wrap">${panda("wave", "bob")}<div class="card stack"><h1 class="p-title">ห้องครู</h1><p>${ready ? "ใส่รหัสผ่านครูเพื่อจัดการคำถามและเปิดห้อง" : "ใช้ครั้งแรก ตั้งรหัสผ่านครูก่อน (อย่างน้อย 6 ตัว) แล้วจดไว้"}</p><input class="field" type="password" name="pin" minlength="6" required aria-label="รหัสผ่านครู" autocomplete="${ready ? "current" : "new"}-password">${ready ? "" : '<input class="field" type="password" name="pin2" required placeholder="พิมพ์รหัสผ่านอีกครั้ง" aria-label="พิมพ์รหัสผ่านอีกครั้ง" autocomplete="new-password">'}<p class="err" role="alert"></p><button class="btn big">${ready ? "เข้าสู่ระบบ" : "ตั้งรหัสผ่าน"}</button><a href="./">ฉันเป็นนักเรียน</a></div></form></div>`;
  $(".p-wrap>img").style.cssText = "height:170px;margin-bottom:-26px;z-index:1";
  $("form").onsubmit = async (e) => { e.preventDefault(); const f = new FormData(e.target); if (!ready && f.get("pin") !== f.get("pin2")) return ($(".err").textContent = "รหัสผ่านสองช่องไม่ตรงกัน");
    try { token = (await api(ready ? "/login" : "/setup", "POST", { pin: f.get("pin") })).token; localStorage.setItem("token", token); enter(); } catch (x) { if ($(".err")) $(".err").textContent = x.message; } };
}

// ---------- คลังคำถาม ----------
async function library() {
  campClose(); live?.stop(); live = null; key = ""; sound.music(false); history.replaceState(0, "", "./host.html");
  let list; try { list = await api("/quizzes"); } catch (e) { if (token) app.innerHTML = `<div class="lib"><p class="err">${esc(e.message)}</p><button class="btn" onclick="location.reload()">ลองใหม่</button></div>`; return; }
  app.innerHTML = `<div class="scene bg-world"><div class="lib"><div class="hello">${panda("wave")}<div class="bubble"><h1>วันนี้จะพาไปผจญภัยเรื่องอะไรดี</h1><p>เลือกชุดคำถามแล้วเปิดห้อง หรือสร้างชุดใหม่</p></div></div>
  <div class="row"><button class="btn" id="new">สร้างชุดคำถาม</button><button class="btn plain" id="imp">วางจาก Excel หรือ Word</button><span class="grow"></span>${LOCK ? '<button class="btn plain small" id="lock">ล็อกหน้าครู</button>' : ""}<button class="btn plain small" id="out">สำรองข้อมูล</button><small style="background:#fff;border-radius:10px;padding:2px 10px">เวอร์ชัน 8286c</small></div>
  ${list.length ? "" : '<div class="set">ยังไม่มีชุดคำถาม กด “สร้างชุดคำถาม” เพื่อเริ่ม</div>'}
  ${list.map((q) => `<div class="set row" data-id="${q.id}"><div class="grow"><h3>${esc(q.title)}</h3><small>${q.n} ข้อ${q.problem ? ` · <b style="color:#b3154a">${esc(q.problem)}</b>` : ""}</small></div><button class="btn small" data-a="play" ${q.problem ? "disabled" : ""}>เปิดห้องเล่น</button><button class="btn small plain" data-a="edit">แก้คำถาม</button><button class="btn small plain" data-a="copy">ทำสำเนา</button><button class="btn small plain" data-a="del">ลบ</button></div>`).join("")}${CREDIT}</div></div>`;
  $("#new").onclick = async () => edit(await api("/quizzes", "POST", { title: "ชุดคำถามใหม่", questions: [blank()] }));
  $("#imp").onclick = () => importer(async (qs) => edit(await api("/quizzes", "POST", { title: "ชุดคำถามที่นำเข้า", questions: qs })));
  if ($("#lock")) $("#lock").onclick = signOut; $("#out").onclick = () => { const d = dialog(`<div class="stack"><h2>สำรองชุดคำถาม</h2><p>ชุดคำถามเก็บอยู่ในเบราว์เซอร์เครื่องนี้เท่านั้น บันทึกไฟล์ไว้เผื่อเปลี่ยนเครื่องหรือล้างเบราว์เซอร์</p><button class="btn" id="bk">บันทึกเป็นไฟล์</button><label class="btn plain">เปิดจากไฟล์<input type="file" accept=".json" hidden id="rs"></label><button class="btn plain" data-x>ปิด</button></div>`); $("#bk", d).onclick = saveBackup; $("#rs", d).onchange = async (e) => { try { const n = await loadBackup(e.target.files[0]); d.close(); toast(`เพิ่มแล้ว ${n} ชุด`); library(); } catch { toast("ไฟล์นี้ไม่ใช่ไฟล์สำรองของเกม"); } }; };
  $$("[data-a]").forEach((b) => (b.onclick = async () => { const id = b.closest("[data-id]").dataset.id, a = b.dataset.a, title = list.find((x) => x.id === id).title;
    try { if (a === "edit") return edit(await api("/quizzes/" + id)); if (a === "play") return launch(id, title); if (a === "copy") { const q = await api("/quizzes/" + id); await api("/quizzes", "POST", { ...q, title: q.title + " (สำเนา)" }); return library(); } if (a === "del") return ask(`ลบ “${title}” ใช่ไหม`, "ลบแล้วกู้คืนไม่ได้", "ลบชุดนี้", async () => { await api("/quizzes/" + id, "DELETE"); library(); }); } catch (e) { toast(e.message); } }));
}
function dialog(html) { const d = document.createElement("dialog"); d.innerHTML = html; document.body.append(d); d.onclose = () => d.remove(); d.showModal(); $$("[data-x]", d).forEach((b) => (b.onclick = () => d.close())); return d; }
function ask(h, p, yes, fn) { const d = dialog(`<div class="stack"><h2>${esc(h)}</h2><p>${esc(p)}</p><div class="row"><button class="btn" id="yes">${esc(yes)}</button><button class="btn plain" data-x>ยกเลิก</button></div></div>`); $("#yes", d).onclick = () => { d.close(); fn(); }; }
const WORD = "1. She ___ to school every day.\nก. go\nข. goes\nค. going\nง. gone\nเฉลย ข\nอธิบาย ประธานเอกพจน์ + V เติม s/es\n\n2. Choose the synonym of “happy”.\nก. sad\nข. angry\nค. glad\nง. tired\nเฉลย ค";
const AI = "ช่วยออกข้อสอบภาษาอังกฤษแบบปรนัย 20 ข้อ เรื่อง [ใส่เรื่อง] ระดับชั้น [ใส่ชั้น] ตอบเป็นข้อความธรรมดาตามรูปแบบนี้ทุกข้อ ไม่ต้องมีหัวข้อหรือคำเกริ่น ไม่ใช้ตาราง ไม่ใช้ตัวหนา กระจายเฉลยให้ครบทั้ง ก ข ค ง\n\n" + WORD;
async function copyText(t, ok) { try { await navigator.clipboard.writeText(t); toast(ok); } catch { toast("คัดลอกไม่ได้ ลองเปิดด้วย Chrome"); } }
function importer(done) {
  const d = dialog(`<div class="stack"><h2>วางคำถาม</h2><div class="row"><a class="btn small" href="./template.xlsx" download="แบบฟอร์มคำถาม Panda World.xlsx">โหลดแบบฟอร์ม Excel</a><button class="btn plain small" id="cw">คัดลอกแบบ Word</button><button class="btn plain small" id="ca">คัดลอกคำสั่งให้ AI ออกข้อสอบ</button></div><p><b>Excel:</b> กรอกในแบบฟอร์ม เลือกทั้งตาราง คัดลอก แล้ววางด้านล่าง ไม่ต้องลบหัวตารางหรือแถวตัวอย่าง</p><p><b>Word:</b> พิมพ์ตามแบบนี้แล้ววางได้เลย</p><pre style="font:inherit;background:#f6effb;border-radius:12px;padding:10px;white-space:pre-wrap">${WORD.split("\n\n")[0]}</pre><textarea class="field" rows="4" placeholder="วางคำถามที่นี่" aria-label="วางคำถามที่นี่"></textarea><p id="cnt" role="status"></p><div class="row"><button class="btn" id="ok" disabled>เพิ่มคำถาม</button><button class="btn plain" data-x>ยกเลิก</button></div></div>`);
  $("#cw", d).onclick = () => copyText(WORD, "คัดลอกแล้ว นำไปวางใน Word ได้เลย"); $("#ca", d).onclick = () => copyText(AI, "คัดลอกแล้ว วางใน ChatGPT แล้วแก้เรื่องกับชั้นในวงเล็บ");
  let qs = []; $("textarea", d).oninput = (e) => { qs = parseQuiz(e.target.value); const no = qs.filter((q) => !q.correct.length).length; $("#cnt", d).textContent = qs.length ? `อ่านได้ ${qs.length} ข้อ${no ? ` มี ${no} ข้อที่ยังไม่มีเฉลย เลือกต่อได้ในหน้าแก้คำถาม` : ""}` : e.target.value.trim() ? "ยังอ่านไม่ออก ตรวจรูปแบบตามตัวอย่าง" : ""; $("#ok", d).disabled = !qs.length; };
  $("#ok", d).onclick = async () => { try { await done(qs); d.close(); } catch (e) { toast(e.message); } };
}

// ---------- แก้คำถาม ----------
const blank = () => ({ text: "", choices: ["", "", "", ""], correct: [], image: "", explain: "", time: 20, points: 1 });
function edit(Q) {
  let timer, dirty = false, busy = Promise.resolve();
  const mark = (t) => $("#saved") && ($("#saved").textContent = t);
  const save = () => { clearTimeout(timer); dirty = false; mark("กำลังบันทึก"); const snap = JSON.parse(JSON.stringify(Q)); return (busy = busy.then(() => api("/quizzes/" + Q.id, "PUT", snap)).then((r) => { if (!dirty) mark(r.problem ? `บันทึกแล้ว (${r.problem})` : "บันทึกแล้ว"); return r; }, (e) => { dirty = true; mark("ยังไม่ได้บันทึก: " + e.message); return null; })); };
  const touch = () => { dirty = true; mark("มีการแก้ไข"); clearTimeout(timer); timer = setTimeout(save, 900); };
  window.onbeforeunload = () => (dirty ? true : undefined);
  const leave = async () => { if (dirty) { if (!(await save())) return; } await busy; window.onbeforeunload = null; return true; };
  function draw(focus) {
    app.innerHTML = `<header class="h-top" style="position:sticky;top:0;z-index:5;flex-wrap:wrap"><button class="btn plain small" id="back">กลับ</button><input class="field" style="flex:1;min-width:180px;font-weight:700" id="title" maxlength="100" aria-label="ชื่อชุดคำถาม" value="${esc(Q.title)}"><span id="saved" role="status" style="font-size:15px">บันทึกแล้ว</span><button class="btn small" id="go">เปิดห้องเล่น</button></header>
    <div class="lib">${Q.questions.map((q, i) => `<section class="qcard" data-q="${i}"><div class="row"><h3 class="grow">ข้อ ${i + 1}</h3><button class="btn plain small" data-a="up" ${i ? "" : "disabled"}>ขึ้น</button><button class="btn plain small" data-a="down" ${i < Q.questions.length - 1 ? "" : "disabled"}>ลง</button><button class="btn plain small" data-a="dup">ทำสำเนา</button><button class="btn plain small" data-a="del">ลบ</button></div>
      <textarea class="field" data-f="text" maxlength="600" placeholder="พิมพ์คำถาม" aria-label="คำถามข้อ ${i + 1}">${esc(q.text)}</textarea>
      ${q.image ? `<div class="row"><img class="thumb" src="${esc(q.image)}" alt="ภาพประกอบ"><button class="btn plain small" data-a="noimg">เอารูปออก</button></div>` : ""}
      <div class="opts">${q.choices.map((c, j) => `<div class="opt ${q.correct.includes(j) ? "on" : ""}"><span class="mark a${j}">${icon(MARK[j])}</span><input type="text" class="field" data-c="${j}" maxlength="200" value="${esc(c)}" placeholder="ตัวเลือก ${"กขคง"[j]}" aria-label="ตัวเลือก ${"กขคง"[j]}"><input type="checkbox" class="tick" data-k="${j}" title="คำตอบที่ถูก" aria-label="ตัวเลือก ${"กขคง"[j]} เป็นคำตอบที่ถูก" ${q.correct.includes(j) ? "checked" : ""}></div>`).join("")}</div>
      <div class="row"><button class="btn plain small" data-a="more" ${q.choices.length < 4 ? "" : "disabled"}>เพิ่มตัวเลือก</button><button class="btn plain small" data-a="less" ${q.choices.length > 2 ? "" : "disabled"}>ลดตัวเลือก</button><button class="btn plain small" data-a="img">${q.image ? "เปลี่ยนรูป" : "ใส่รูป"}</button><label>เวลา <select data-f="time" class="field" style="width:auto">${[...new Set([10, 15, 20, 30, 45, 60, 90, 120, q.time])].sort((a, b) => a - b).map((t) => `<option value="${t}" ${t === q.time ? "selected" : ""}>${t} วินาที</option>`).join("")}</select></label><label>พลัง <select data-f="points" class="field" style="width:auto"><option value="1">ปกติ</option><option value="2" ${q.points === 2 ? "selected" : ""}>สองเท่า</option></select></label></div>
      <input class="field" data-f="explain" maxlength="600" placeholder="คำอธิบายเฉลย (ไม่ใส่ก็ได้)" aria-label="คำอธิบายเฉลย" value="${esc(q.explain)}"></section>`).join("")}
    <div class="row"><button class="btn" id="add">เพิ่มคำถาม</button><button class="btn plain" id="imp">วางจาก Excel หรือ Word</button></div></div><input type="file" accept="image/*" hidden id="file">`;
    $("#title").oninput = (e) => { Q.title = e.target.value; touch(); };
    $("#back").onclick = async () => (await leave()) && library();
    $("#go").onclick = async () => { const r = await save(); if (!r) return; if (r.problem) return toast(r.problem); window.onbeforeunload = null; launch(Q.id, Q.title); };
    $("#add").onclick = () => { if (Q.questions.length >= 100) return toast("ใส่ได้สูงสุด 100 ข้อต่อชุด"); Q.questions.push(blank()); touch(); draw(Q.questions.length - 1); };
    $("#imp").onclick = () => importer((qs) => { Q.questions = [...Q.questions.filter((q) => q.text || q.choices.some(Boolean) || q.image), ...qs].slice(0, 100); touch(); draw(); });
    $$("[data-q]").forEach((el) => { const i = +el.dataset.q, q = Q.questions[i];
      el.oninput = (e) => { const d = e.target.dataset; if (d.f) q[d.f] = ["time", "points"].includes(d.f) ? +e.target.value : e.target.value; else if (d.c) q.choices[d.c] = e.target.value; else if (d.k) { const k = +d.k; q.correct = e.target.checked ? [...q.correct, k] : q.correct.filter((x) => x !== k); e.target.closest(".opt").classList.toggle("on", e.target.checked); } touch(); };
      $$("[data-a]", el).forEach((b) => (b.onclick = () => { const a = b.dataset.a, L = Q.questions; let f = i;
        if (a === "img") { const inp = $("#file"); inp.value = ""; inp.onchange = async () => { try { q.image = await shrink(inp.files[0]); touch(); draw(i); } catch { toast("เปิดรูปนี้ไม่ได้ ลองไฟล์ JPG หรือ PNG"); } }; return inp.click(); }
        if (a === "noimg") q.image = ""; if (a === "more") q.choices.push(""); if (a === "less") { q.choices.pop(); q.correct = q.correct.filter((c) => c < q.choices.length); }
        if (a === "up") { [L[i - 1], L[i]] = [L[i], L[i - 1]]; f = i - 1; } if (a === "down") { [L[i + 1], L[i]] = [L[i], L[i + 1]]; f = i + 1; }
        if (a === "dup") { L.splice(i + 1, 0, JSON.parse(JSON.stringify(q))); f = i + 1; } if (a === "del") { L.splice(i, 1); f = Math.min(i, L.length - 1); } touch(); draw(f); })); });
    if (focus != null) { const el = $(`[data-q="${focus}"]`); el?.scrollIntoView({ block: "center" }); $("textarea", el || app)?.focus({ preventScroll: true }); }
  }
  draw(); scrollTo(0, 0);
}
async function shrink(file) { const b = await createImageBitmap(file), k = Math.min(1, 760 / Math.max(b.width, b.height)), c = document.createElement("canvas"); c.width = b.width * k; c.height = b.height * k; const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.drawImage(b, 0, 0, c.width, c.height); let q = .8, u; do u = c.toDataURL("image/jpeg", q); while (u.length > 140000 && (q -= .15) > .2); return u; }

// ---------- เปิดห้อง ----------
function launch(id, title) {
  const o = { mode: "roam", mins: "8", steal: true, prank: true, loot: true, shuffleQ: false, shuffleC: true, auto: false, hue: false, ...JSON.parse(localStorage.getItem("opts") || "{}") };
  const c = (k, t, s) => `<label class="check"><input type="checkbox" name="${k}" ${o[k] ? "checked" : ""}><span><b>${t}</b><small>${s}</small></span></label>`;
  const d = dialog(`<form class="stack"><h2>เปิดห้อง: ${esc(title)}</h2><div class="modes"><label><input type="radio" name="mode" value="roam" ${o.mode === "roam" ? "checked" : ""}>${item("quest")}<b>โลกเปิด</b><small>เดินสำรวจ เลือกหีบ ท้าดวล แต่ละคนตอบตามจังหวะตัวเอง</small></label><label><input type="radio" name="mode" value="quest" ${o.mode === "roam" ? "" : "checked"}>${monster("castle")}<b>ปาร์ตี้ปราบบอส</b><small>ทั้งห้องตอบข้อเดียวกัน ครูคุมจังหวะ</small></label></div><div class="stack" data-m="roam"><label class="row">เวลาเล่น <select class="field" style="width:auto" name="mins">${[5, 8, 10, 15, 30, 35, 40, 60, 90].map((n) => `<option value="${n}" ${+o.mins === n ? "selected" : ""}>${n} นาที</option>`).join("")}</select></label>${c("steal", "ขโมยเหรียญกันได้", "มีหีบขโมย หีบสลับเหรียญ และนาทีจอมโจร ขโมยได้เฉพาะเหรียญ พลังจากการตอบถูกไม่หาย")}${c("prank", "แกล้งหน้าจอกันได้", "จอดับ จอเลื่อน จอเบลอ จอกลับหัว หิมะถล่ม หมึกเลอะ ครั้งละ 8–9 วินาที ไม่บังตอนตอบคำถาม")}</div><div class="stack" data-m="quest">${c("hue", "ช็อยส์บนมือถือมีแค่สี", "คำตอบอยู่บนจอหน้าห้องเท่านั้น ถ้าไม่ติ๊ก มือถือจะมีคำด้วย")}${c("loot", "เปิดหีบสมบัติ", "ตอบถูกแล้วได้เลือกหีบ เกมยาวขึ้นข้อละราว 10 วินาที")}${c("shuffleQ", "สลับลำดับข้อ", "เล่นซ้ำได้ไม่จำเจ")}${c("auto", "เดินเกมอัตโนมัติ", "ไม่ต้องกดไปต่อเอง")}</div>${c("shuffleC", "สลับตัวเลือกทุกครั้งที่ถาม", "ข้อเดิมกลับมาอีกครั้ง ลำดับตัวเลือกก็เปลี่ยน จำตำแหน่งไม่ได้")}<div class="row"><button class="btn">เปิดห้อง</button><button type="button" class="btn plain" data-x>ยกเลิก</button></div></form>`);
  const sw = () => $$("[data-m]", d).forEach((x) => (x.hidden = x.dataset.m !== $("[name=mode]:checked", d).value)); $$("[name=mode]", d).forEach((r) => (r.onchange = sw)); sw();
  $("form", d).onsubmit = (e) => { e.preventDefault(); const f = new FormData(e.target); for (const k in o) o[k] = k === "mode" || k === "mins" ? f.get(k) : f.has(k); localStorage.setItem("opts", JSON.stringify(o)); d.close(); sound.unlock(); host(id, { ...o, mins: +o.mins }); };
}
function host(quiz, opts, code) {
  live?.stop(); key = ""; S = null; seen = 0; scrollTo(0, 0); app.innerHTML = `<div class="scene bg-world">${`<div class="p-wrap"><div class="card"><h2>กำลังเปิดห้อง</h2></div></div>`}</div>`;
  live = new Live(() => ({ t: "host", token, quiz, opts, code }), (m) => {
    if (S?.phase === "roam" && roamMsg(m)) return;
    if (m.t === "state") { if (!code) { code = m.code; history.replaceState(0, "", "./host.html?room=" + code); } render(m); }
    if (m.t === "error") { toast(m.error); if (m.login) { live.stop(); signOut(); } else if (m.gone) library(); }
    if (m.t === "offline") toast("เน็ตหลุด กำลังต่อใหม่"); if (m.t === "closed") library();
  });
}
const next = () => S && live.send({ t: "next", phase: S.phase, qi: S.qi });
const act = { stage: "เริ่มด่าน", question: "หมดเวลาเลย", reveal: "ไปต่อ", loot: "ข้ามการเปิดหีบ", stageEnd: "ไปต่อ" };
addEventListener("beforeunload", (e) => { if (live && S && !["final"].includes(S.phase)) e.preventDefault(); });
const top = (s) => `<header class="h-top"><span class="grow">${s.phase === "lobby" ? esc(s.title) : s.phase === "final" ? "สรุปผลการผจญภัย" : `${STAGE[s.stages[s.si].id][0]}${s.qi >= 0 ? `: ข้อ ${s.qi + 1} จาก ${s.total}` : ""}`}</span>${s.phase !== "lobby" && s.phase !== "final" ? `<span>รหัส ${s.code}</span>` : ""}<button class="btn plain small" id="mute">${sound.muted ? "เปิดเสียง" : "ปิดเสียง"}</button><button class="btn plain small" id="full">เต็มจอ</button>${s.phase === "lobby" || s.phase === "final" ? "" : `<button class="btn plain small" id="auto">${s.auto ? "หยุดเดินอัตโนมัติ" : "เดินอัตโนมัติ"}</button>`}<button class="btn plain small" id="end">${s.phase === "final" ? "ปิดห้อง" : s.phase === "lobby" ? "ยกเลิกห้อง" : "จบเกม"}</button>${act[s.phase] ? `<button class="btn small" id="next">${act[s.phase]}</button>` : ""}</header>`;
const chip = (p, t = "") => `<div class="chip">${heroImg(p.hero)}<span>${esc(p.name)}${t ? " " + t : ""}</span></div>`;
const sayGraph = (ps) => { const A = ps.map((p) => ({ p, n: p.said?.length || 0, v: p.said?.length ? Math.round(p.said.reduce((a, b) => a + b, 0) / p.said.length) : 0 })).sort((a, b) => b.v - a.v || b.n - a.n); return `<p class="gr-key">ค่าเฉลี่ยของคะแนนพูดที่ดีที่สุดในแต่ละประโยค</p><ol class="graph ${A.length > 12 ? "two" : ""}" style="--rows:${Math.ceil(A.length / 2)}">${A.map(({ p, n, v }) => `<li>${heroImg(p.hero)}<span class="nm" title="${esc(p.name)}">${esc(p.name)}</span><span class="bar" aria-hidden="true">${v ? `<i class="ok" style="width:${v}%"></i>` : ""}</span><span class="v">${n ? `<b>${v}%</b> ${n} ประโยค` : "ยังไม่ได้พูด"}</span></li>`).join("")}</ol>`; };
// กราฟแท่งรายคน ทุกแท่งใช้สเกลเดียวกัน: ans = จำนวนครั้งที่ตอบถูกและผิด, score = คะแนนรวม
function graph(ps, k) {
  const A = ps.map((p) => { const n = Math.max(p.right, p.tries ?? Object.keys(p.log ?? {}).length); return { p, n, ok: p.right, pc: n ? Math.round((p.right / n) * 100) : 0 }; }), ans = k === "ans"; if (ans) A.sort((a, b) => b.ok - a.ok || b.pc - a.pc); else A.sort((a, b) => b.p.score - a.p.score); if (k === "say") return sayGraph(ps);
  const max = Math.max(1, ...A.map((a) => (ans ? a.n : a.p.score))), w = (v) => `style="width:${(v / max) * 100}%"`;
  return `${ans ? '<p class="gr-key"><span><i class="ok"></i>ตอบถูก</span><span><i class="no"></i>ตอบผิดหรือไม่ทัน</span></p>' : ""}<ol class="graph ${A.length > 12 ? "two" : ""}" style="--rows:${Math.ceil(A.length / 2)}">${A.map(({ p, n, ok, pc }) => `<li>${heroImg(p.hero)}<span class="nm" title="${esc(p.name)}">${esc(p.name)}</span><span class="bar" aria-hidden="true">${ans ? `${ok ? `<i class="ok" ${w(ok)}></i>` : ""}${n > ok ? `<i class="no" ${w(n - ok)}></i>` : ""}` : p.score ? `<i class="ok" ${w(p.score)}></i>` : ""}</span><span class="v">${ans ? (n ? `<b>${ok}/${n}</b> ${pc}%` : "ยังไม่ได้ตอบ") : `<b>${p.score.toLocaleString()}</b>`}</span></li>`).join("")}</ol>`;
}
const ranks = (ps, n) => `<div class="rank">${ps.slice(0, n).map((p, i) => `<div class="chip"><b class="no">${i + 1}</b>${heroImg(p.hero)}<b>${esc(p.name)}</b><span>เลเวล ${p.lv}</span><b>${p.score.toLocaleString()}</b></div>`).join("")}</div>`;
const hp = (st, from) => `<div class="hp"><i style="transform:scaleX(${from / st.max || 0})"></i><b>${st.hp > 0 ? `พลัง ${st.hp.toLocaleString()}` : "ปราบแล้ว!"}</b></div>`;

// ---------- โลกเปิดบนจอครู ----------
function roamMsg(m) {
  if (m.t === "camp") { campHost(m.m, (x) => live.send(x)); return true; } if (m.t === "campinfo") { pickGame(m, S.title, api, (x) => live.send(x)); return true; } if (m.t === "camperr") { toast(m.text); return true; }
  if (m.t === "hold") jamClear(); if (m.t === "hold" && m.k === "camp") { frozen = m.left; sound.music(false); return true; } if (m.t === "hold") { frozen = m.left; drawHold(m, (x) => live.send(x), [...W0.e.values()].filter((e) => e.n).map((e) => e.n), W0); return true; } if (m.t === "caps") { W0.caps(m); runSwitch(); return true; } if (m.t === "zn") { if (W0.run) W0.run.n = m.n; return true; } if (m.t === "resume") { campClose(); W0.chase(null); frozen = null; endAt = performance.now() + m.left; endHold(); return true; }
  if (m.t === "bossn") { bossCount(m); return true; } if (m.t === "claps") { const c = $("#sp-clap"); if (c) { $("span", c).textContent = m.n; c.classList.remove("pop"); void c.offsetWidth; c.classList.add("pop"); } return true; }
  if (m.t === "taleinfo") { pickTale(m); return true; } if (m.t === "crew") { crew(m); return true; }
  if (m.t === "prank") { if (frozen == null) jamHost(m, W0); return true; }
  if (m.t === "limit") { W0.limitFx(m); if (performance.now() > (W0.quiet || 0)) { W0.quiet = performance.now() + 2600; sound.limit(); } return true; }
  if (m.t === "hit") { W0.hitFx(m); if (m.ko && performance.now() > (W0.quiet || 0)) { W0.quiet = performance.now() + 700; sound.slash(3); } return true; }
  if (m.t === "cast") { W0.cast(m); return true; } if (m.t === "boom") { W0.boom(m); if (performance.now() > (W0.quiet || 0)) { W0.quiet = performance.now() + 900; sound.spell(m.h, m.k); } return true; } if (m.t === "fx") { W0.pop(m.id, m.k, m.v); return true; } if (m.t === "emo") { W0.pop(m.id, "emo", m.i); return true; } if (m.t === "shout") { shout(m); return true; } if (m.t === "tale") { shout({ npc: m.id, name: m.all ? "เควสต์ทั้งห้อง!" : `เควสต์ที่ ${m.n} จาก 5`, text: m.title, k: "quest" }); return true; } if (m.t === "fever") { fever(m.on, true); return true; }
  if (m.t === "world") { W0.load(m); fever(!!m.fever); endAt = performance.now() + m.left; if (m.event) roamEvent(m.event.k, m.event.left); return true; }
  if (m.t === "look") { W0.dress(m); return true; } if (m.t === "crown") { W0.crown = m.id; return true; } if (m.t === "mv") { W0.patch(m); return true; } if (m.t === "event") { W0.rainFor(m.k === "rain" ? m.left : 0); roamEvent(m.k, m.left); return true; } if (m.t === "pow") { pow(m.k, { n: m.n, big: true, root: $(".h-roam") }); return true; } if (m.t === "spk") { drawSpk(m.list); return true; }
  if (m.t === "rank") { endAt = performance.now() + m.left; $("#top").innerHTML = m.hide ? `<li class="secret">${item("bell")}<span>ซ่อนอันดับไว้<br>รอลุ้นตอนประกาศผล</span></li>` : m.top.map((p, i) => `<li><b>${i + 1}</b>${heroImg(p.hero)}<span>${esc(p.name)}</span><b>${p.score.toLocaleString()}</b></li>`).join(""); $("#stat").textContent = `${m.n} คน ตอบไป ${m.stats.asked} ครั้ง ถูก ${m.stats.correct}`; return true; }
  if (m.t === "feed") { const d = document.createElement("div"); d.innerHTML = `${item(m.k)}<span>${esc(m.text)}</span>`; const f = $("#feed"); f.prepend(d); while (f.children.length > 12) f.lastChild.remove(); return true; }
}
// ครูเลือกเควสต์ให้ทำพร้อมกันทั้งห้อง แล้วดูความคืบหน้าข้างอันดับ
function pickTale(m) {
  if ($("#pt")) return; const d = dialog(`<div class="stack" id="pt"><h2>เลือกเควสต์ให้ทำทั้งห้อง</h2><p>เด้งขึ้นมือถือทุกคนพร้อมกัน คนละ 4 ข้อ ใครกำลังตอบคำถามอยู่จะได้ต่อทันทีเมื่อตอบเสร็จ</p><div class="pt-list">${m.list.map((q) => `<button data-q="${q.id}" ${m.on ? "" : "disabled"}>${npcImg(q.id)}<span><b>${esc(q.title)}</b><small>${esc(q.task)}</small></span><em>${m.on ? `ได้ตราแล้ว ${q.got}/${m.on}` : ""}</em></button>`).join("")}</div>${m.on ? "" : "<p><b>ยังไม่มีนักเรียนในห้อง</b></p>"}<button class="btn plain" data-x>ปิด</button></div>`);
  $$("[data-q]", d).forEach((b) => (b.onclick = () => { d.close(); sound.good(); live.send({ t: "power", k: "tale", id: b.dataset.q }); }));
}
// บอสบุกโลก: เลือกก่อนว่าปุ่มคำตอบบนมือถือมีแค่สี หรือมีคำด้วย
function pickBoss() {
  if ($("#pb")) return; const last = localStorage.getItem("bossHue"), mini = (w) => `<i class="pb-ph ${w ? "" : "hue"}" aria-hidden="true">${["is", "are", "was", "were"].map((t, i) => `<u class="a${i}">${icon(MARK[i])}${w ? t : ""}</u>`).join("")}</i>`;
  const d = dialog(`<div class="stack" id="pb"><h2>บอสบุกโลก</h2><p>ปุ่มคำตอบบนมือถือนักเรียนเป็นแบบไหน กดแล้วเริ่มทันที</p><div class="pb-two">${[["", "มีคำด้วย", "อ่านคำตอบบนมือถือได้เลย"], ["1", "มีแค่สี", "ต้องดูคำตอบที่จอหน้าห้อง"]].map(([v, t, x]) => `<button data-hue="${v}" class="${last === v ? "last" : ""}">${mini(!v)}<b>${t}</b><small>${x}</small>${last === v ? "<em>ใช้ล่าสุด</em>" : ""}</button>`).join("")}</div><button class="btn plain" data-x>ยกเลิก</button></div>`);
  $$("[data-hue]", d).forEach((b) => (b.onclick = () => { try { localStorage.setItem("bossHue", b.dataset.hue); } catch {} d.close(); live.send({ t: "power", k: "boss", hue: !!b.dataset.hue }); }));
}
function crew(m) {
  const b = $("#crew"); if (!b) return; clearTimeout(b.t); b.hidden = false; b.innerHTML = `<b>${esc(m.title)}</b><span>${m.over ? "ทำครบแล้ว" : "ทำเสร็จ"} ${m.done}/${m.n} คน ผ่าน ${m.pass}</span><i><u style="width:${m.n ? (m.done / m.n) * 100 : 0}%"></u></i>`;
  if (m.over) { if (m.done) { shout({ npc: m.id, name: "ทำเควสต์ครบทั้งห้อง!", text: `ผ่าน ${m.pass} จาก ${m.n} คน`, k: "star" }); } b.t = setTimeout(() => (b.hidden = true), 9000); }
}
function roamEvent(k, left) { const b = $("#hev"); if (!b) return; b.hidden = !k; if (k) { b.innerHTML = `${item(EVENT[k][2])}<span><b>${EVENT[k][0]}</b><br>${EVENT[k][1]}</span>`; sound.chest(); clearTimeout(b.t); b.t = setTimeout(() => (b.hidden = true), left); } }
// ประกาศผลทีละอันดับ 3, 2, 1
function reveal() {
  const box = $(".podium"), on = [...box.children], by = { s3: null, s2: null, s1: null }; for (const d of on) for (const k in by) if ($("." + k, d)) by[k] = d; const say = $(".say .bubble"), end = say.textContent, seq = ["s3", "s2", "s1"].filter((k) => by[k]); on.forEach((d) => d.classList.add("wait")); say.textContent = "และผู้ชนะวันนี้คือ…"; let t = 500;
  const live = () => box.isConnected; for (const k of seq) { const first = k === "s1", ms = first ? 2600 : 1100; setTimeout(() => live() && sound.drum(ms), t); t += ms + 150; setTimeout(() => { if (!live()) return; by[k].classList.remove("wait"); by[k].classList.add("rise"); sound.combo(first ? 12 : 4); FX.burst($("img", by[k]), "star", first ? 70 : 28); if (first) { say.textContent = end; sound.win(); sound.cheer(); FX.confetti(260); setTimeout(() => live() && FX.confetti(180), 1800); } }, t); t += 700; }
}
// ป้ายผู้ประกาศ: ต่อคิวทีละเรื่อง
let shouts = [], showing = false;
function shout(m) { if (shouts.length < 3) shouts.push(m); if (!showing) nextShout(); }
function nextShout() { const m = shouts.shift(), h = $("#shout"); if (!m || !h) { showing = false; return; } showing = true; if (frozen != null) { shouts = []; showing = false; return; } h.innerHTML = `<div class="shout">${m.npc ? npcImg(m.npc) : heroImg(m.hero)}<span><b>${esc(m.name)}</b><br>${esc(m.text)}</span>${item(m.k)}</div>`; sound.whoosh(); setTimeout(() => { sound.combo(5); FX.burst($(".shout"), m.k === "gold" || m.k === "thief" ? "coin" : "star", 30); }, 300); setTimeout(() => { if ($("#shout")) $("#shout").innerHTML = ""; setTimeout(nextShout, 500); }, 3600); }
function fever(on, loud) { W0.fever = on; if (sound.hot !== on) { sound.hot = on; if (frozen == null) sound.music(true, true); } $(".live")?.classList.toggle("hot", on); if (on && loud) { shouts = []; if ($("#shout")) $("#shout").innerHTML = ""; sound.fever(); FX.shake($(".live"), true); FX.confetti(120); const h = $("#hot"); h.hidden = false; h.innerHTML = "<b>ช่วงเดือด!</b><span>เหรียญสองเท่าจนจบเกม</span>"; setTimeout(() => (h.hidden = true), 3800); } }
function drawRoam(s) {
  sound.hot = false; shouts = []; showing = false; jamClear();
  preload(); W0 = new World(); W0.onland = () => { const n = performance.now(); if (n > (W0.thud || 0)) { W0.thud = n + 350; sound.land(); } }; endAt = performance.now() + s.left; sound.music(true, true);
  app.innerHTML = `<div class="scene live bg-world"><header class="h-top"><span class="grow">${esc(s.title)}</span><span>เข้าเพิ่มได้ รหัส ${s.code}</span><button class="btn plain small" id="mute">${sound.muted ? "เปิดเสียง" : "ปิดเสียง"}</button><button class="btn plain small" id="full">เต็มจอ</button><button class="btn plain small" id="more">เพิ่ม 1 นาที</button><button class="btn plain small" id="end">จบเกม</button></header><div class="h-event" id="hev" hidden></div><div id="shout" aria-live="polite"></div><div class="hot-in" id="hot" hidden></div><div class="h-roam"><div class="h-maps">${MAPS.map((m) => `<figure><canvas data-map="${m}"></canvas><figcaption>${PLACE[m]}</figcaption></figure>`).join("")}<div class="r-prank" id="h-jam" aria-hidden="true"></div></div><aside class="h-side"><div class="big" id="clk"></div><small id="stat" style="text-align:center"></small><div class="h-crew" id="crew" role="status" hidden></div><ol id="top"></ol><div class="h-feed" id="feed"></div></aside></div>${powerBar()}<div class="hold" id="hold" hidden></div></div>`; frozen = null;
  $$("[data-map]").forEach((c) => (c.view = new View(c, W0, c.dataset.map, false))); wire(s); $("#more").onclick = () => live.send({ t: "more" }); $$("[data-p]").forEach((b) => (b.onclick = () => { sound.unlock(); sound.good(); FX.burst(b, "mix", 30); b.classList.remove("hit"); void b.offsetWidth; b.classList.add("hit"); if (b.dataset.p === "boss") return pickBoss(); live.send({ t: "power", k: b.dataset.p === "camp" ? "campinfo" : b.dataset.p }); }));
  clearInterval(hiv); let last; hiv = setInterval(() => { const e = $("#clk"); if (!e) return clearInterval(hiv); const l = frozen ?? endAt - performance.now(), t = clock(l); if (t === last) return; last = t; e.textContent = t; e.classList.toggle("low", l < 30000); if (frozen == null && l < 10500 && l > 0) sound.tick(); }, 200);
}
function render(s) {
  if (s.phase === "roam") { S = s; endAt = performance.now() + s.left; if (key !== "roam") { key = "roam"; drawRoam(s); } return; }
  campClose(); S = s; const k = [s.phase, s.qi, s.si, s.auto, s.lootShown].join(), st = s.stages[s.si], id = st?.id;
  if (k !== key) { const fresh = key.split(",")[0] !== s.phase || key.split(",")[1] != s.qi; key = k; draw(s, st, id, fresh); wire(s); }
  if (s.phase === "lobby") { $(".crowd").innerHTML = s.players.map((p) => `<button data-kick="${p.id}" title="กดเพื่อนำออกจากห้อง">${heroImg(p.hero)}<span>${esc(p.name)}</span></button>`).join(""); $("#n").textContent = s.players.length ? `ปาร์ตี้ ${s.players.length} คน` : "รอฮีโร่เข้าห้อง"; $("#start").disabled = !s.players.length; $("#lock").textContent = s.locked ? "เปิดรับผู้เล่น" : "ปิดรับผู้เล่น"; if (s.players.length > seen) sound.join(); seen = s.players.length;
    $$("[data-kick]").forEach((b) => (b.onclick = () => ask(`นำ “${b.textContent}” ออกจากห้องใช่ไหม`, "นักเรียนเข้ามาใหม่ด้วยชื่ออื่นได้", "นำออก", () => live.send({ t: "kick", id: b.dataset.kick })))); }
  if (s.phase === "question") $("#done").textContent = `ตอบแล้ว ${s.players.filter((p) => p.done).length} จาก ${s.players.filter((p) => p.on || p.done).length}`;
  if (s.phase === "loot") $(".feed").innerHTML = s.players.filter((p) => p.got).map((p) => `<div class="chip">${lootImg(p.got.k)}<span>${esc(p.name)}: ${LOOT[p.got.k](p.got)}</span></div>`).join("") || `<div class="chip">${item("chest")}<span>กำลังเลือกหีบ</span></div>`;
}
function draw(s, st, id, fresh) {
  const wrap = (bg, h) => (app.innerHTML = `<div class="scene live bg-${bg}">${top(s)}<div class="stagearea">${h}</div></div>`);
  sound.music(["lobby", "question"].includes(s.phase), s.phase === "question");
  if (s.phase === "lobby") { const url = new URL("./?code=" + s.code, location.href).href + "&openExternalBrowser=1", qr = qrcode(0, "M"); qr.addData(url); qr.make();
    wrap("world", `<div class="lobby"><section class="join"><b>สแกนเพื่อเข้าห้อง</b>${qr.createSvgTag({ cellSize: 4, margin: 2, scalable: true })}<span>หรือเปิด <b>${new URL("./", location.href).href.replace(/^https?:\/\/|\/$/g, "")}</b><br>แล้วใส่รหัส</span><div class="code">${s.code}</div></section><section class="party"><div class="say" style="justify-content:flex-start">${panda("wave", "bob")}<div class="bubble"><h1 class="logo">${LOGO}</h1><span id="n"></span></div></div><div class="crowd"></div><div class="row" style="justify-content:center"><button class="btn big" id="start">ออกผจญภัย</button><button class="btn plain" id="lock"></button></div>${CREDIT}</section></div>`); }
  if (s.phase === "stage") wrap(id, `<div class="map">${s.stages.map((x) => `<div class="${x.state}">${monster(x.id, x.state === "now" ? "bob" : "")}<span>${x.state === "todo" ? "?" : STAGE[x.id][0]}</span></div>`).join("")}</div><div class="say">${panda("point")}<div class="bubble">${STAGE[id][1]}อยู่ที่${STAGE[id][0]} ตอบให้ถูกและไวเพื่อโจมตี!</div></div>`);
  if (s.phase === "question" || s.phase === "reveal") { const r = s.phase === "reveal", q = s.q, hits = s.players.filter((p) => p.res?.dmg).sort((a, b) => b.res.dmg - a.res.dmg).slice(0, 4);
    wrap(id, `<div class="battle">${panda(r ? (hits.length ? "cheer" : "comfort") : "think", "panda")}<div class="bubwrap"><div class="bubble"><div class="scroll">${q.image ? `<img class="pic" src="${esc(q.image)}" alt="ภาพประกอบคำถาม">` : ""}${esc(q.text)}${r && q.explain ? `<div class="why">${esc(q.explain)}</div>` : ""}</div></div></div><div class="mon"><span class="nm">${STAGE[id][1]}${q.points === 2 ? " (ข้อพลังสองเท่า)" : ""}</span>${monster(id, r && hits.length ? "hit" : "bob")}${hp(st, r ? s.hit.before : st.hp)}</div></div>
    ${r ? `<div class="feed" style="flex:none">${hits.map((p) => chip(p, `โจมตี ${p.res.dmg}`)).join("") || '<div class="chip" style="padding:8px 16px">ข้อนี้ยังไม่มีใครตอบถูก</div>'}</div>` : '<div class="trow"><div class="timer"><i></i></div><span class="count" id="sec"></span><span class="count" id="done"></span></div>'}
    <div class="h-ans ${!r && s.read > 0 ? "wait" : ""}">${q.choices.map((c, i) => `<div class="ans a${i} ${r && !q.correct.includes(i) ? "wrong" : ""}">${icon(MARK[i])}<span>${esc(c)}</span>${r ? `<span class="cnt">${q.correct.includes(i) ? "ถูก: " : ""}${s.hit.count[i]} คน</span>` : ""}</div>`).join("")}</div>`);
    if (r) { requestAnimationFrame(() => requestAnimationFrame(() => { const i = $(".hp i"); if (i) i.style.transform = `scaleX(${s.hit.after / st.max || 0})`; })); if (fresh && hits.length) setTimeout(() => sound.hit(), 500); }
    else { setTimeout(() => $(".h-ans")?.classList.remove("wait"), s.read); runTimer($(".timer i"), s.left, q.time * 1000, (n) => { if ($("#sec")) $("#sec").textContent = `${Math.min(n, q.time)} วินาที`; if (n <= 5 && n > 0) sound.tick(); }); } }
  if (s.phase === "loot") wrap(id, `<div class="say">${panda("point")}<div class="bubble">คนที่ตอบถูก เลือกหีบในมือถือได้เลย</div></div><div class="feed"></div>`), fresh && sound.chest();
  if (s.phase === "stageEnd") { const w = st.state === "won"; wrap(id, `<div class="say">${panda(w ? "cheer" : "comfort")}<div class="bubble">${w ? `ปราบ${STAGE[id][1]}ได้แล้ว! ทุกคนได้ 50 เหรียญ` : `${STAGE[id][1]}หนีไปได้ ด่านหน้าสู้ใหม่!`}</div></div>${ranks(s.players, 5)}`); w ? sound.win() : sound.bad(); }
  if (s.phase === "final") { sound.hot = false; const p = s.players, won = s.stages.filter((x) => x.state === "won").length, step = (x, n) => x ? `<div>${heroImg(x.hero, n === 1 ? "bob" : "")}<div>${esc(x.name)}</div><div class="step s${n}">อันดับ ${n}<br>${x.score.toLocaleString()}</div></div>` : "";
    wrap("world", `<div class="say">${panda("trophy")}<div class="bubble">${s.mode === "roam" ? `ทั้งห้องตอบถูก ${s.stats.correct} ครั้ง ดวลกัน ${s.stats.duels} รอบ เก่งมากทุกคน!` : `ปราบมอนสเตอร์ได้ ${won} จาก ${s.stages.length} ตัว เก่งมากทุกคน!`}</div></div><div class="podium" style="flex:1">${step(p[1], 2)}${step(p[0], 1)}${step(p[2], 3)}</div><div class="row" style="justify-content:center"><button class="btn" id="csv">ดาวน์โหลดคะแนน (Excel)</button><button class="btn plain" id="all">กราฟรายคนและรายข้อ</button></div>`); if (fresh && p.length) reveal(); }
}
function wire(s) {
  const on = (i, f) => $(i) && ($(i).onclick = f); on("#next", next); on("#start", next); on("#lock", () => live.send({ t: "lock", on: !S.locked })); on("#auto", () => live.send({ t: "auto", on: !S.auto }));
  on("#mute", (e) => { sound.unlock(); sound.mute(!sound.muted); e.target.textContent = sound.muted ? "เปิดเสียง" : "ปิดเสียง"; sound.music(["lobby", "question", "roam"].includes(S.phase) && frozen == null, S.phase !== "lobby"); });
  on("#full", () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.()));
  on("#end", () => s.phase === "final" ? ask("ปิดห้องนี้ใช่ไหม", "ดาวน์โหลดคะแนนก่อนปิด ปิดแล้วดูผลย้อนหลังไม่ได้", "ปิดห้อง", () => live.send({ t: "close" })) : s.phase === "lobby" ? ask("ยกเลิกห้องนี้ใช่ไหม", "นักเรียนที่รออยู่จะออกจากห้อง", "ยกเลิกห้อง", () => live.send({ t: "close" })) : ask("จบเกมตอนนี้ใช่ไหม", "ระบบจะสรุปคะแนนจากข้อที่เล่นไปแล้ว", "จบเกม", () => live.send({ t: "finish" })));
  on("#csv", () => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(["\ufeff" + toCSV(S)], { type: "text/csv;charset=utf-8" })); a.download = `คะแนน ${S.title.replace(/[\\/:*?"<>|]/g, "")} ${new Date().toLocaleDateString("sv")}.csv`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); });
  on("#all", () => { const d = dialog(`<div class="stack"><div class="gr-top"><h2>สรุปรายคน</h2><div class="gr-tabs" role="group" aria-label="เลือกกราฟ"><button data-g="ans" aria-pressed="true">ตอบถูก–ผิด</button><button data-g="score" aria-pressed="false">คะแนน</button>${S.players.some((p) => p.said?.length) ? '<button data-g="say" aria-pressed="false">การพูด %</button>' : ""}</div></div><div id="gr"></div><h2>รายข้อ</h2>${S.report.map((q) => { const played = S.players.some((p) => q.n in p.log), r = S.players.filter((p) => p.log[q.n] === 1).length; return `<p><b>ข้อ ${q.n + 1}</b> ${esc(q.text)}<br>${played ? `ตอบถูก ${r} จาก ${S.players.filter((p) => q.n in p.log).length} คน${S.mode === "roam" ? " (นับครั้งแรก)" : ""}` : "ไม่ได้เล่นข้อนี้"}</p>`; }).join("")}<button class="btn" data-x>ปิด</button></div>`); d.classList.add("wide"); const show = (k) => { $("#gr", d).innerHTML = graph(S.players, k); $$("[data-g]", d).forEach((b) => b.setAttribute("aria-pressed", b.dataset.g === k)); }; $$("[data-g]", d).forEach((b) => (b.onclick = () => show(b.dataset.g))); show("ans"); d.scrollTop = 0; });
}
document.addEventListener("keydown", (e) => { if (S && live && !$("dialog") && (e.code === "ArrowRight" || (e.code === "Space" && e.target === document.body)) && !["final", "roam"].includes(S.phase)) { e.preventDefault(); next(); } });
document.addEventListener("pointerdown", () => sound.unlock());
const enter = () => { const room = new URLSearchParams(location.search).get("room"); room ? host(null, null, room) : library(); }; token ? enter() : gate();
