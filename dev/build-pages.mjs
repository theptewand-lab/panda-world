// สร้างโฟลเดอร์ docs/ สำหรับ GitHub Pages จาก public/ และ lib/
import { cp, rm, mkdir, readFile, writeFile, readdir } from "node:fs/promises";
const O = "docs/", rd = (f) => readFile(f, "utf8"); await rm(O, { recursive: true, force: true }); await cp("public", O, { recursive: true }); await rm(O + "_redirects", { force: true });
const swap = (s, ...r) => { for (const [a, b] of r) { if (!s.includes(a)) throw new Error("build: ไม่พบ " + a.slice(0, 60)); s = s.replaceAll(a, b); } return s; };
for (const f of ["crypto.js", "p2p.js", "peerjs.min.js"]) await cp("pages/" + f, O + f);
for (const f of ["game", "roam", "quiz"]) { let s = (await rd(`lib/${f}.mjs`)).replaceAll('"node:crypto"', '"./crypto.js"').replaceAll('"./game.mjs"', '"./game.js"').replaceAll("process.env.DAENQUEST_EVENT || ", ""); await writeFile(`${O}${f}.js`, s); }
const abs = (s) => s.replaceAll("/img/", "./img/").replaceAll("/fonts/", "./fonts/");
await writeFile(O + "style.css", abs(await rd("public/style.css"))); await writeFile(O + "world.js", abs(await rd("public/world.js")));
await writeFile(O + "common.js", 'export { Live } from "./p2p.js";\n' + swap(abs(await rd("public/common.js")), ["export class Live {", "class ServerLive {"]));
await writeFile(O + "play.js", swap(await rd("public/play.js"), ['href="/host"', 'href="./host.html"'], ['"/?code="', '"./?code="'], ['history.replaceState(0, "", "/")', 'history.replaceState(0, "", "./")']));
await writeFile(O + "host.js", 'import { localApi, saveBackup, loadBackup } from "./p2p.js";\n' + swap(await rd("public/host.js"),
  ['let token = localStorage.getItem("token")', 'let token = "local"'], ['  const r = await fetch("/api" + path', '  return localApi(path, method, data);\n  const r = await fetch("/api" + path'],
  ['"/host?room="', '"./host.html?room="'], ['history.replaceState(0, "", "/host")', 'history.replaceState(0, "", "./host.html")'], ["`${location.origin}/?code=${s.code}`", 'new URL("./?code=" + s.code, location.href).href'], ["<b>${location.host}</b>", '<b>${new URL("./", location.href).href.replace(/^https?:\\/\\/|\\/$/g, "")}</b>'],
  ['id="out">ออกจากระบบ', 'id="out">สำรองข้อมูล'], ['$("#out").onclick = signOut;', '$("#out").onclick = () => { const d = dialog(`<div class="stack"><h2>สำรองชุดคำถาม</h2><p>ชุดคำถามเก็บอยู่ในเบราว์เซอร์เครื่องนี้เท่านั้น บันทึกไฟล์ไว้เผื่อเปลี่ยนเครื่องหรือล้างเบราว์เซอร์</p><button class="btn" id="bk">บันทึกเป็นไฟล์</button><label class="btn plain">เปิดจากไฟล์<input type="file" accept=".json" hidden id="rs"></label><button class="btn plain" data-x>ปิด</button></div>`); $("#bk", d).onclick = saveBackup; $("#rs", d).onchange = async (e) => { try { const n = await loadBackup(e.target.files[0]); d.close(); toast(`เพิ่มแล้ว ${n} ชุด`); library(); } catch { toast("ไฟล์นี้ไม่ใช่ไฟล์สำรองของเกม"); } }; };'],
  ['const top = (s) =>', 'addEventListener("beforeunload", (e) => { if (live && S && !["final"].includes(S.phase)) e.preventDefault(); });\nconst top = (s) =>']));
for (const f of ["index.html", "host.html"]) await writeFile(O + f, abs(await rd("public/" + f)).replaceAll('"/style.css"', '"./style.css"').replaceAll('"/qrcode.js"', '"./qrcode.js"').replaceAll('src="/', 'src="./').replace('<script type="module"', '<script src="./peerjs.min.js"></script><script type="module"'));
await writeFile(O + ".nojekyll", ""); console.log("docs/ พร้อม", (await readdir(O)).length, "รายการ");
