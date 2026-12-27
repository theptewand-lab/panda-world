// ห้องสดแบบไม่มีเซิร์ฟเวอร์: เบราว์เซอร์ของครูคุมเกม นักเรียนต่อตรงเข้ามาด้วย WebRTC
import { makeRoom, restoreRoom } from "./roam.js?v=83ff6e9e11";
import { cleanQuiz, problems, sampleQuiz } from "./quiz.js?v=83ff6e9e11";
import { randomInt, randomBytes } from "./crypto.js?v=83ff6e9e11";
const ID = (code) => "panda-world-quest-" + code, HOUR = 36e5;

// ---------- ที่เก็บในเครื่อง ----------
let dbp; const db = () => (dbp ??= new Promise((ok, no) => { const r = indexedDB.open("panda-world-quest", 1); r.onupgradeneeded = () => r.result.createObjectStore("kv"); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); }));
const tx = async (mode, f) => { const d = await db(); return new Promise((ok, no) => { const t = d.transaction("kv", mode), r = f(t.objectStore("kv")); t.oncomplete = () => ok(r?.result); t.onerror = t.onabort = () => no(t.error); }); };
const get = (k) => tx("readonly", (s) => s.get(k)), set = (k, v) => tx("readwrite", (s) => s.put(v, k)), del = (k) => tx("readwrite", (s) => s.delete(k));
const all = async () => { const keys = (await tx("readonly", (s) => s.getAllKeys())).filter((k) => String(k).startsWith("quiz/")); return Promise.all(keys.map(get)); };
export async function localApi(path, method, data) {
  try {
    if (!(await get("seeded"))) { navigator.storage?.persist?.(); await set("quiz/sample", { ...sampleQuiz, id: "sample", at: Date.now() }); await set("seeded", 1); }
    const id = path.split("/")[2];
    if (method === "GET" && !id) return (await all()).sort((a, b) => b.at - a.at).map((x) => ({ id: x.id, title: x.title, n: x.questions.length, at: x.at, problem: problems(x) }));
    if (method === "GET") { const x = await get("quiz/" + id); if (!x) throw new Error("ไม่พบชุดคำถามนี้"); return x; }
    if (method === "POST") { const x = { ...cleanQuiz(data), id: randomBytes(8).toString("hex"), at: Date.now() }; await set("quiz/" + x.id, x); return x; }
    if (method === "PUT") { const x = { ...cleanQuiz(data), id, at: Date.now() }; await set("quiz/" + id, x); return { ok: true, problem: problems(x) }; }
    if (method === "DELETE") { await del("quiz/" + id); return { ok: true }; }
  } catch (e) { throw e instanceof DOMException ? new Error("เบราว์เซอร์นี้บันทึกข้อมูลไม่ได้ ลองปิดโหมดไม่ระบุตัวตน") : e; }
}
export async function saveBackup() { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify({ app: "panda-world-quest", quizzes: await all() })], { type: "application/json" })); a.download = `ชุดคำถาม Panda World ${new Date().toLocaleDateString("sv")}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }
export async function loadBackup(file) { const j = JSON.parse(await file.text()); if (j.app !== "panda-world-quest" || !Array.isArray(j.quizzes)) throw new Error(); for (const q of j.quizzes) await localApi("/quizzes", "POST", q); return j.quizzes.length; }

export class Live {
  constructor(hello, on) { this.on = on; this.hello = hello; this.dead = false; const h = hello(); h.t === "host" ? this.host(h) : this.play(); }
  send(m) { this.out?.(m); }
  stop() { if (this.dead) return; this.dead = true; clearInterval(this.beat); clearTimeout(this.re); clearTimeout(this.wait); removeEventListener("pagehide", this.bye); this.closing?.(); }

  // ---------- เครื่องครู ----------
  async host(h) {
    const emit = (m) => setTimeout(() => this.dead || this.on(m)), me = { readyState: 1, send: (s) => emit(JSON.parse(s)), close: () => {} }, conns = new Map();
    let code = h.code, room; const save = (r) => { r.saving = (r.saving || Promise.resolve()).then(() => set("room", { code: r.code, at: Date.now(), s: r.s })).catch((e) => console.warn("save", e)); };
    if (code) { const x = await get("room").catch(() => null); if (!x || x.code !== code || Date.now() - x.at > 14 * HOUR) return emit({ t: "error", gone: true, error: "ห้องนี้ปิดไปแล้ว" }); room = restoreRoom(code, x.s, save); }
    else { const quiz = await get("quiz/" + h.quiz), bad = quiz ? problems(quiz) : "ไม่พบชุดคำถามนี้"; if (bad) return emit({ t: "error", gone: true, error: bad }); code = String(randomInt(100000, 1000000)); room = makeRoom(code, quiz, h.opts, save); }
    if (this.dead) return room.close();
    const accept = (c) => {
      const link = { get readyState() { return c.open ? 1 : 3; }, send: (s) => { try { c.send(s); } catch {} }, close: (n) => { link.send(JSON.stringify({ t: "bye", code: n })); setTimeout(() => c.close(), 400); } }; let pid = null, n = 0, win = Date.now(); const st = { seen: Date.now(), end: () => { if (conns.delete(c)) { room.leave(link); c.close(); } } }; conns.set(c, st);
      c.on("data", (d) => { st.seen = Date.now(); if (Date.now() - win > 1e4) { win = Date.now(); n = 0; } if (++n > 160 || String(d).length > 4000) return; let m; try { m = JSON.parse(d); } catch { return; } if (!m || typeof m !== "object") return;
        if (m.t === "ping") return link.send('{"t":"pong"}');
        try { if (m.t === "join" && !pid) { const j = room.join(link, m); if (j.error) return link.send(JSON.stringify({ t: "error", error: j.error })); pid = j.pid; return link.send(JSON.stringify({ t: "joined", pid, code })); }
          if (!pid) return; if (m.t === "answer") room.answer(pid, m.c); if (m.t === "pick") room.pick(pid, m.i); room.msg?.(pid, m); } catch (e) { console.error(e); } });
      c.on("close", st.end); c.on("error", st.end);
    };
    let peer, tries = 0; const open = () => { if (this.dead) return; peer = new Peer(ID(code), { debug: 0 }); peer.on("open", () => { tries = 0; if (this.warned) { this.warned = false; emit({ t: "online" }); } }); peer.on("connection", accept); peer.on("disconnected", () => { if (!this.dead && !peer.destroyed) setTimeout(() => !this.dead && !peer.destroyed && peer.disconnected && peer.reconnect(), 1500); });
      peer.on("error", (e) => { if (["unavailable-id", "network", "server-error", "socket-error", "socket-closed"].includes(e.type) && !this.dead) { if (++tries > 2) { this.warned = true; emit({ t: "offline" }); } if (!conns.size || e.type === "unavailable-id") { peer.destroy(); setTimeout(open, 2500); } } }); }; open();
    this.beat = setInterval(() => { for (const [, s] of conns) if (Date.now() - s.seen > 16000) s.end(); }, 4000);
    this.closing = () => { room.close(); setTimeout(() => peer?.destroy(), 700); }; this.bye = () => peer?.destroy(); addEventListener("pagehide", this.bye);
    this.out = (m) => {
      if (m.t === "next" && m.phase === room.s.phase && m.qi === (room.base().qi)) room.next(); if (m.t === "kick") room.kick(m.id); if (m.t === "lock") { room.s.locked = !!m.on; room.push(); }
      if (m.t === "auto") { room.s.opts.auto = !!m.on; if (m.on && !room.s.end && !["lobby", "final"].includes(room.s.phase)) room.s.end = Date.now() + 4000; room.arm(); room.push(); }
      if (m.t === "finish" && room.s.phase !== "lobby") room.finish ? room.finish() : room.set("final"); if (m.t === "more") room.more?.(); if (m.t === "power") room.power?.(m); if (m.t === "bots") room.bots(m); if (m.t === "close") { del("room"); emit({ t: "closed", code: 4003 }); }
    };
    room.addHost(me); save(room);
  }

  // ---------- เครื่องนักเรียน ----------
  play() {
    let peer, conn, joined = false, seen = 0, tries = 0; const fail = (error, gone) => { if (this.dead) return; this.on({ t: "error", error, gone }); };
    const again = (ms = 1200) => { clearTimeout(this.re); if (this.dead) return; if (joined && tries === 0) this.on({ t: "offline" }); if (++tries > (joined ? 400 : 2)) return fail("ต่อห้องไม่ได้ ลองใช้ Wi-Fi เดียวกับครู หรือสลับไปใช้เน็ตมือถือ", true); this.re = setTimeout(link, tries > 20 ? 6000 : ms); };
    const link = () => {
      if (this.dead) return; clearTimeout(this.wait); try { conn?.close(); } catch {} if (!peer || peer.destroyed || peer.disconnected) return start();
      const h = this.hello(), c = (conn = peer.connect(ID(h.code), { reliable: true, serialization: "raw" })); this.wait = setTimeout(() => c === conn && !c.open && again(200), 14000);
      c.on("open", () => { clearTimeout(this.wait); seen = Date.now(); c.send(JSON.stringify(this.hello())); });
      c.on("data", (d) => { seen = Date.now(); const m = JSON.parse(d); if (m.t === "pong") return; if (m.t === "joined") { joined = true; tries = 0; } if (m.t === "bye") { this.stop(); return this.on({ t: "closed", code: m.code }); } this.on(m); });
      c.on("close", () => c === conn && again()); c.on("error", () => c === conn && again());
    };
    const start = () => { peer?.destroy(); const p = (peer = new Peer({ debug: 0 })); let up = false; p.on("open", () => { up = true; link(); }); p.on("error", (e) => { if (p !== peer || this.dead) return; if (e.type === "peer-unavailable") return joined || this.hello().pid ? again(2500) : fail("ไม่พบห้องนี้ ตรวจรหัส 6 หลักอีกครั้ง", true); if (e.type === "browser-incompatible") return fail("เบราว์เซอร์นี้เล่นไม่ได้ เปิดด้วย Chrome หรือ Safari"); if (!up || !conn?.open) { p.destroy(); again(2000); } }); };
    this.out = (m) => conn?.open && conn.send(JSON.stringify(m)); this.beat = setInterval(() => { if (!conn?.open) return; if (Date.now() - seen > 15000) { conn.close(); return; } this.out({ t: "ping" }); }, 5000);
    const wake = () => { if (!document.hidden && joined && !conn?.open) { tries = 1; again(100); } }; document.addEventListener("visibilitychange", wake); // จอดับระหว่างครูสอน ตื่นมาแล้วต่อใหม่ทันที
    this.closing = () => { document.removeEventListener("visibilitychange", wake); peer?.destroy(); }; this.bye = () => peer?.destroy(); addEventListener("pagehide", this.bye); start();
  }
}
