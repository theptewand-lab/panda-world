// เบราว์เซอร์ครูคุมห้องทั้งวัน นักเรียนต่อตรงด้วย WebRTC คลังคำถามใช้ร่วมกับแพนด้าเวิลด์ (IndexedDB เดียวกัน)
import { Day } from "./rules.js?v=d40a91f3c3";
import { cleanQuiz, problems, sampleQuiz } from "./quiz.js?v=d40a91f3c3";
import { randomInt, randomBytes } from "./crypto.js?v=d40a91f3c3";
const ID = (code) => "panda-camp-day-" + code, HOUR = 36e5;
const open = (name) => { let p; return () => (p ??= new Promise((ok, no) => { const r = indexedDB.open(name, 1); r.onupgradeneeded = () => r.result.createObjectStore("kv"); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); })); };
const store = (db) => { const tx = async (mode, f) => { const d = await db(); return new Promise((ok, no) => { const t = d.transaction("kv", mode), r = f(t.objectStore("kv")); t.oncomplete = () => ok(r?.result); t.onerror = t.onabort = () => no(t.error); }); }; return { get: (k) => tx("readonly", (s) => s.get(k)), set: (k, v) => tx("readwrite", (s) => s.put(v, k)), del: (k) => tx("readwrite", (s) => s.delete(k)), keys: () => tx("readonly", (s) => s.getAllKeys()) }; };
const lib = store(open("panda-world-quest")), day = store(open("panda-camp-day"));
export async function quizzes() {
  if (!(await lib.get("seeded"))) { navigator.storage?.persist?.(); await lib.set("quiz/sample", { ...sampleQuiz, id: "sample", at: Date.now() }); await lib.set("seeded", 1); }
  const k = (await lib.keys()).filter((x) => String(x).startsWith("quiz/")); return (await Promise.all(k.map(lib.get))).filter((q) => q && !problems(q)).sort((a, b) => b.at - a.at);
}
export async function addQuiz(title, questions) { const x = { ...cleanQuiz({ title, questions }), id: randomBytes(8).toString("hex"), at: Date.now() }, bad = problems(x); if (bad) throw new Error(bad); await lib.set("quiz/" + x.id, x); return x.id; }
export const lastRoom = async () => { const x = await day.get("room").catch(() => null); return x && Date.now() - x.at < 14 * HOUR ? x : null; };

export class HostNet {
  constructor(on, resume) { this.on = on; this.conns = new Map(); this.boot(resume); }
  async boot(resume) {
    const x = resume ? await lastRoom() : null, code = x?.code ?? String(randomInt(900000, 1000000)), emit = (m) => setTimeout(() => this.dead || this.on(m));
    const save = (r) => { if (this.dead) return; const s = JSON.parse(JSON.stringify(r.s)); this.saving = (this.saving || Promise.resolve()).then(() => day.set("room", { code: r.code, at: Date.now(), s })).catch((e) => console.warn("save", e)); };
    const room = (this.room = new Day(code, x?.s, save)); if (room.s.phase !== "hub") { room.s.phase = "hub"; room.s.g = room.s.res = null; } // รีเฟรชกลางเกม: คะแนนสะสมยังอยู่ กลับไปเลือกเกมใหม่
    room.addHost({ readyState: 1, send: (s) => emit(JSON.parse(s)), close() {} }); save(room); this.listen(code);
    this.beat = setInterval(() => { for (const [, s] of this.conns) if (Date.now() - s.seen > 20000) s.end(); }, 4000); this.bye = () => { room.keep(); this.peer?.destroy(); }; addEventListener("pagehide", this.bye);
  }
  listen(code) {
    let tries = 0; const go = () => { if (this.dead) return; const p = (this.peer = new Peer(ID(code), { debug: 0 })); p.on("open", () => { tries = 0; this.on({ t: "net", ok: true }); }); p.on("connection", (c) => this.accept(c)); p.on("disconnected", () => { if (!this.dead && !p.destroyed) setTimeout(() => !this.dead && !p.destroyed && p.disconnected && p.reconnect(), 1500); });
      p.on("error", (e) => { if (["unavailable-id", "network", "server-error", "socket-error", "socket-closed"].includes(e.type) && !this.dead) { if (++tries > 2) this.on({ t: "net", ok: false }); if (!this.conns.size || e.type === "unavailable-id") { p.destroy(); setTimeout(go, 2500); } } }); }; go();
  }
  accept(c) {
    const room = this.room, link = { get readyState() { return c.open ? 1 : 3; }, send: (s) => { try { c.send(s); } catch {} }, close: (n) => { link.send(JSON.stringify({ t: "bye", code: n })); setTimeout(() => c.close(), 400); } }; let pid = null, n = 0, win = Date.now(); const st = { seen: Date.now(), end: () => { if (this.conns.delete(c)) { room.leave(link); c.close(); } } }; this.conns.set(c, st);
    c.on("data", (d) => { st.seen = Date.now(); if (Date.now() - win > 1e4) { win = Date.now(); n = 0; } if (++n > 120 || String(d).length > 2000) return; let m; try { m = JSON.parse(d); } catch { return; } if (!m || typeof m !== "object") return; if (m.t === "ping") return link.send('{"t":"pong"}');
      try { if (m.t === "join" && !pid) { const j = room.join(link, m); if (j.error) return link.send(JSON.stringify({ t: "error", error: j.error })); pid = j.pid; return link.send(JSON.stringify({ t: "joined", pid, code: room.code })); } if (pid) room.msg(pid, m); } catch (e) { console.error(e); } });
    c.on("close", st.end); c.on("error", st.end);
  }
  async play(id, ids, len) { const qs = (await quizzes()).filter((q) => ids.includes(q.id)).flatMap((q) => q.questions.map((x, i) => ({ ...x, k: q.id + ":" + i }))); return this.room.play(id, qs, len); }
  cmd(m) { this.room?.cmd(m); }
  async end() { this.dead = true; clearInterval(this.beat); this.room.close(); await this.saving; await day.del("room"); setTimeout(() => this.peer?.destroy(), 900); }
}

export class PlayNet {
  constructor(hello, on) { this.hello = hello; this.on = on; this.joined = false; this.tries = 0; this.seen = 0; this.start(); this.beat = setInterval(() => { if (!this.conn?.open) return; if (Date.now() - this.seen > 15000) return this.conn.close(); this.send({ t: "ping" }); }, 5000);
    // จอมือถือดับระหว่างฟังครูสอน: ตื่นมาแล้วต่อใหม่ทันที
    this.wake = () => { if (!document.hidden && this.joined && !this.conn?.open) { this.tries = 1; this.again(100); } }; document.addEventListener("visibilitychange", this.wake); this.bye = () => this.peer?.destroy(); addEventListener("pagehide", this.bye); }
  send(m) { if (this.conn?.open) this.conn.send(JSON.stringify(m)); }
  stop() { if (this.dead) return; this.dead = true; clearInterval(this.beat); clearTimeout(this.re); clearTimeout(this.wait); document.removeEventListener("visibilitychange", this.wake); removeEventListener("pagehide", this.bye); this.peer?.destroy(); }
  fail(error, gone) { if (!this.dead) this.on({ t: "error", error, gone }); }
  again(ms = 1200) { clearTimeout(this.re); if (this.dead) return; if (this.joined && this.tries === 0) this.on({ t: "offline" }); if (++this.tries > (this.joined ? 400 : 2)) return this.fail("ต่อห้องไม่ได้ ลองใช้ Wi-Fi เดียวกับครู หรือสลับไปใช้เน็ตมือถือ", true); this.re = setTimeout(() => this.link(), this.tries > 20 ? 6000 : ms); }
  link() {
    if (this.dead) return; clearTimeout(this.wait); const old = this.conn; this.conn = null; try { old?.close(); } catch {} if (!this.peer || this.peer.destroyed || this.peer.disconnected) return this.start(); const c = (this.conn = this.peer.connect(ID(this.hello().code), { reliable: true, serialization: "raw" })); this.wait = setTimeout(() => c === this.conn && !c.open && this.again(200), 14000);
    c.on("open", () => { clearTimeout(this.wait); this.seen = Date.now(); c.send(JSON.stringify(this.hello())); });
    c.on("data", (d) => { this.seen = Date.now(); const m = JSON.parse(d); if (m.t === "pong") return; if (m.t === "joined") { this.joined = true; this.tries = 0; } if (m.t === "bye") { this.stop(); return this.on({ t: "closed", code: m.code }); } this.on(m); }); c.on("close", () => c === this.conn && this.again()); c.on("error", () => c === this.conn && this.again());
  }
  start() { this.peer?.destroy(); const p = (this.peer = new Peer({ debug: 0 })); let up = false; p.on("open", () => { up = true; this.link(); }); p.on("error", (e) => { if (p !== this.peer || this.dead) return; if (e.type === "peer-unavailable") return this.joined || this.hello().pid ? this.again(2500) : this.fail("ไม่พบห้องนี้ ตรวจรหัส 6 หลักอีกครั้ง", true); if (e.type === "browser-incompatible") return this.fail("เบราว์เซอร์นี้เล่นไม่ได้ เปิดด้วย Chrome หรือ Safari", true); if (!up || !this.conn?.open) { p.destroy(); this.again(2000); } }); }
}
