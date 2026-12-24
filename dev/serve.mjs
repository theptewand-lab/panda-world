process.env.DAENQUEST_LOCAL = "1";
import { readFile } from "node:fs/promises"; import { extname } from "node:path";
const { default: server } = await import("../netlify/server/index.mjs");
const api = server.listeners("request")[0]; server.removeAllListeners("request");
const T = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".webp": "image/webp", ".woff2": "font/woff2", ".svg":"image/svg+xml", ".png":"image/png" };
server.on("request", async (q, s) => { const p = new URL(q.url, "http://x").pathname; if (p.startsWith("/api/")) return api(q, s);
  const f = p === "/" ? "/index.html" : p === "/host" ? "/host.html" : p; try { const b = await readFile("public" + f); s.writeHead(200, { "content-type": T[extname(f)] || "application/octet-stream" }); s.end(b); } catch { s.writeHead(404); s.end(); } });
server.listen(8787, () => console.log("up"));
