// จำลองห้องเรียน 40 คนเล่นจบเกม ตรวจกติกาและการรั่วของเฉลย
import WebSocket from "ws";
const B = "http://localhost:8787", post = (p, d, t) => fetch(B + p, { method: "POST", headers: { authorization: "Bearer " + t }, body: JSON.stringify(d) }).then((r) => r.json());
const { token } = await post("/api/setup", { pin: "test-1234" });
console.log("second setup:", (await post("/api/setup", { pin: "hacker99" })).error, "| wrong login:", (await post("/api/login", { pin: "x" })).error, "| noauth:", (await fetch(B + "/api/quizzes")).status);
let host, hs, code, leak = 0, max = 0, bytes = 0; const N = 40, P = [];
const mkHost = () => { host = new WebSocket(B.replace("http", "ws") + "/api/ws"); host.on("open", () => host.send(JSON.stringify({ t: "host", token, quiz: "sample", opts: { shuffleC: true, loot: true }, code }))); host.on("message", (d) => { const m = JSON.parse(d); if (m.t === "state") { hs = m; code = m.code; } else console.log(m); }); };
mkHost(); while (!code) await new Promise((r) => setTimeout(r, 20));
const A = { "had": 1, "unwilling": 1, "was written": 1, "in": 1, "Not at all.": 1, "He doesn't like tea.": 1, "boring": 1, "start a friendly conversation": 1 };
const H = ["knight", "mage", "archer", "healer", "hunter", "alchemist", "tamer", "bard"];
function mk(i, pid) { const p = { ws: new WebSocket(B.replace("http", "ws") + "/api/ws"), pid }; P[i] = p; let did = "";
  p.ws.on("open", () => p.ws.send(JSON.stringify({ t: "join", code, name: "นักเรียน", hero: H[i % 8], pid })));
  p.ws.on("message", (d) => { bytes += d.length; const m = JSON.parse(d); if (m.t === "joined") p.pid = m.pid; if (m.t !== "state") return; p.s = m; max = Math.max(max, d.length);
    if (m.phase === "question" && (m.q.correct || m.q.explain != null)) leak++; if (m.phase === "loot" && m.me.loot?.pick == null && m.me.loot?.box) leak++;
    const k = m.phase + m.qi; if (did === k) return; did = k;
    if (m.phase === "question") { const right = Math.random() < .65, idx = m.q.choices.findIndex((c) => !!A[c] === right); setTimeout(() => p.ws.send(JSON.stringify({ t: "answer", c: idx })), m.read + 100 + Math.random() * 2500); }
    if (m.phase === "loot" && m.me.loot) setTimeout(() => p.ws.send(JSON.stringify({ t: "pick", i: 1 })), 200 + Math.random() * 500); }); }
for (let i = 0; i < N; i++) mk(i); await new Promise((r) => setTimeout(r, 800)); console.log("joined", hs.players.length, "unique", new Set(hs.players.map((p) => p.name)).size);
let last = "", drop = false; const t0 = Date.now();
while (hs.phase !== "final" && Date.now() - t0 < 150000) { const k = hs.phase + hs.qi + hs.si + hs.lootShown; if (k !== last) { last = k; if (hs.phase === "reveal" || hs.phase === "stageEnd") console.log(hs.phase, hs.qi + 1, hs.stages.map((s) => s.hp + "/" + s.max + s.state).join(" "), JSON.stringify(hs.hit?.count || "")); }
  if (["lobby", "stage", "reveal", "stageEnd"].includes(hs.phase)) host.send(JSON.stringify({ t: "next", phase: hs.phase, qi: hs.qi }));
  if (hs.qi === 3 && hs.phase === "question" && !drop) { drop = true; const pid = P[0].pid; P[0].ws.close(); host.close(); await new Promise((r) => setTimeout(r, 300)); mk(0, pid); mkHost(); await new Promise((r) => setTimeout(r, 300)); console.log("reconnected players", hs.players.length, "online", hs.players.filter((p) => p.on).length); }
  await new Promise((r) => setTimeout(r, 150)); }
console.log("final", hs.phase, "secs", ((Date.now() - t0) / 1000) | 0, "leaks", leak, "maxmsg", max, "KB each", (bytes / N / 1024) | 0); console.log(hs.players.slice(0, 5).map((p) => [p.name, p.hero, p.score, p.right, p.hp, p.lv].join(" ")).join("\n"), "\nlast", hs.players.at(-1).score, hs.players.at(-1).right);
process.exit();
