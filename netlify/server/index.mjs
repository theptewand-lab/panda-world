import { createServer } from "node:http";
import { randomBytes, randomInt } from "node:crypto";
import { WebSocketServer } from "ws";
import { getContext, onShutdown } from "@netlify/server";
import { storeFor } from "../../lib/store.mjs";
import * as auth from "../../lib/auth.mjs";
import { cleanQuiz, problems, sampleQuiz } from "../../lib/quiz.mjs";
import { makeRoom, restoreRoom } from "../../lib/roam.mjs";

export const config = { path: "/api/*" };
const rooms = new Map();
const ctx = () => { try { const c = getContext(); return { env: c.deploy?.context, ip: c.ip }; } catch { return { env: "dev", ip: "local" }; } };
const body = async (req) => { let s = "", n = 0; for await (const c of req) { n += c.length; if (n > 5.5e6) throw new Error("big"); s += c.toString("latin1"); } return s ? JSON.parse(Buffer.from(s, "latin1").toString("utf8")) : {}; };
const json = (res, code, v) => { res.writeHead(code, { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" }); res.end(JSON.stringify(v)); };

async function handle(req, res) {
  const { env, ip } = ctx(), store = storeFor(env), path = new URL(req.url, "http://x").pathname, m = req.method;
  if (path === "/api/status" && m === "GET") return json(res, 200, { ready: !!(await store.get("auth")) });
  if (path === "/api/setup" && m === "POST") {
    const r = await auth.setup(store, (await body(req)).pin);
    if (r.token) await store.set("quiz/sample", { ...sampleQuiz, id: "sample", at: Date.now() });
    return json(res, r.token ? 200 : 400, r);
  }
  if (path === "/api/login" && m === "POST") { const r = await auth.login(store, (await body(req)).pin, ip); return json(res, r.token ? 200 : 401, r); }
  const q = path.match(/^\/api\/quizzes(?:\/([a-z0-9]{1,40}))?$/);
  if (q) {
    if (!(await auth.verify(store, (req.headers.authorization || "").replace("Bearer ", "")))) return json(res, 401, { error: "เข้าสู่ระบบใหม่อีกครั้ง" });
    const id = q[1];
    if (m === "GET" && !id) {
      const all = await Promise.all((await store.keys("quiz/")).map((k) => store.get(k)));
      return json(res, 200, all.filter(Boolean).sort((a, b) => b.at - a.at).map((x) => ({ id: x.id, title: x.title, n: x.questions.length, at: x.at, problem: problems(x) })));
    }
    if (m === "GET") { const x = await store.get("quiz/" + id); return x ? json(res, 200, x) : json(res, 404, { error: "ไม่พบชุดคำถามนี้" }); }
    if (m === "POST" && !id) { const x = { ...cleanQuiz(await body(req)), id: randomBytes(8).toString("hex"), at: Date.now() }; await store.set("quiz/" + x.id, x); return json(res, 200, x); }
    if (m === "PUT" && id) { const x = { ...cleanQuiz(await body(req)), id, at: Date.now() }; await store.set("quiz/" + id, x); return json(res, 200, { ok: true, problem: problems(x) }); }
    if (m === "DELETE" && id) { await store.del("quiz/" + id); return json(res, 200, { ok: true }); }
  }
  json(res, 404, { error: "ไม่พบหน้านี้" });
}
const server = createServer((req, res) => handle(req, res).catch((e) => { if (e.message === "big") return json(res, 413, { error: "ชุดคำถามใหญ่เกินไป ลองลดจำนวนรูป" }); console.error(e); if (!res.headersSent) json(res, 500, { error: "ระบบขัดข้อง ลองใหม่อีกครั้ง" }); }));

// บันทึกห้องทุกครั้งที่เปลี่ยนช่วง เพื่อให้เล่นต่อได้หากเซิร์ฟเวอร์รีสตาร์ต
const saver = (store) => (r) => { r.saving = (r.saving || Promise.resolve()).then(() => store.set("room/" + r.code, { at: Date.now(), s: r.s })).catch((e) => console.error("save", e)); };
const loading = new Map();
function findRoom(store, code) {
  if (!/^\d{6}$/.test(code || "")) return null;
  if (rooms.has(code)) return rooms.get(code);
  if (!loading.has(code)) loading.set(code, (async () => {
    const x = await store.get("room/" + code);
    if (!x || Date.now() - x.at > 3 * 36e5) return null;
    const r = restoreRoom(code, x.s, saver(store)); rooms.set(code, r); return r;
  })().finally(() => loading.delete(code)));
  return loading.get(code);
}
async function sweep(store) {
  for (const [c, r] of rooms) if (!r.socks.size && !r.hosts.size && Date.now() - r.touched > 36e5) { r.close(); rooms.delete(c); }
  for (const k of await store.keys("room/")) { const x = await store.get(k); if (x && Date.now() - x.at > 3 * 36e5) await store.del(k); }
}

const wss = new WebSocketServer({ noServer: true, maxPayload: 8192 });
server.on("upgrade", (req, sock, head) => {
  if (new URL(req.url, "http://x").pathname !== "/api/ws") return sock.destroy();
  const store = storeFor(ctx().env);
  wss.handleUpgrade(req, sock, head, (ws) => connect(ws, store));
});
function connect(ws, store) {
  let room = null, pid = null, host = false, n = 0, win = Date.now(), chain = Promise.resolve();
  const send = (v) => ws.readyState === 1 && ws.send(JSON.stringify(v));
  const on = async (m) => {
    if (m.t === "ping") return send({ t: "pong" });
    if (m.t === "host" && !room) {
      if (!(await auth.verify(store, m.token))) return send({ t: "error", login: true, error: "เข้าสู่ระบบใหม่อีกครั้ง" });
      if (m.code) { room = await findRoom(store, m.code); if (!room) return send({ t: "error", gone: true, error: "ห้องนี้ปิดไปแล้ว" }); }
      else {
        const quiz = await store.get("quiz/" + String(m.quiz).replace(/[^a-z0-9]/g, "")); const bad = quiz ? problems(quiz) : "ไม่พบชุดคำถามนี้";
        if (bad) return send({ t: "error", gone: true, error: bad });
        let code; do code = String(randomInt(100000, 1000000)); while (rooms.has(code));
        room = makeRoom(code, quiz, m.opts, saver(store)); rooms.set(code, room); saver(store)(room); sweep(store).catch(() => {});
      }
      host = true; return room.addHost(ws);
    }
    if (m.t === "join" && !room) {
      const r = await findRoom(store, m.code); if (!r) return send({ t: "error", gone: true, error: "ไม่พบห้องนี้ ตรวจรหัส 6 หลักอีกครั้ง" });
      if (ws.readyState !== 1) return;
      const j = r.join(ws, m); if (j.error) return send({ t: "error", error: j.error });
      room = r; pid = j.pid; return send({ t: "joined", pid, code: r.code });
    }
    if (m.t === "peek") return send({ t: "peek", ok: !!(await findRoom(store, m.code)) });
    if (!room) return;
    if (host) {
      if (m.t === "next" && m.phase === room.s.phase && m.qi === room.s.qi) room.next();
      if (m.t === "kick") room.kick(m.id);
      if (m.t === "lock") { room.s.locked = !!m.on; room.push(); }
      if (m.t === "auto") { room.s.opts.auto = !!m.on; if (m.on && !room.s.end && !["lobby", "final"].includes(room.s.phase)) room.s.end = Date.now() + 4000; room.arm(); room.push(); }
      if (m.t === "finish" && room.s.phase !== "lobby") room.finish ? room.finish() : room.set("final");
      if (m.t === "more") room.more?.(); if (m.t === "power") room.power?.(m); if (m.t === "bots") room.bots(m);
      if (m.t === "close") { rooms.delete(room.code); room.close(); await room.saving; await store.del("room/" + room.code); }
    } else { if (m.t === "answer") room.answer(pid, m.c); if (m.t === "pick") room.pick(pid, m.i); room.msg?.(pid, m); }
  };
  ws.on("message", (d) => {
    if (Date.now() - win > 1e4) { win = Date.now(); n = 0; } if (++n > 140) return ws.close(4008, "slow down");
    let m; try { m = JSON.parse(d); } catch { return; } if (!m || typeof m !== "object") return;
    chain = chain.then(() => on(m)).catch((e) => { console.error(e); send({ t: "error", error: "ระบบขัดข้อง ลองใหม่อีกครั้ง" }); });
  });
  ws.on("close", () => { chain.then(() => room?.leave(ws)); });
  ws.on("error", () => {});
}
onShutdown(async () => { for (const r of rooms.values()) r.save(r); await Promise.all([...rooms.values()].map((r) => r.saving)); for (const c of wss.clients) c.close(1012, "restart"); });
export default server;
