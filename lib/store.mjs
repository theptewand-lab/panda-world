// ที่เก็บข้อมูลถาวร: Netlify Blobs เมื่ออยู่บนเว็บจริง, หน่วยความจำเมื่อทดสอบในเครื่อง
import { getStore } from "@netlify/blobs";
const mem = new Map();
const memStore = {
  async get(k) { return mem.has(k) ? JSON.parse(mem.get(k)) : null; },
  async set(k, v) { mem.set(k, JSON.stringify(v)); },
  async setNew(k, v) { if (mem.has(k)) return false; mem.set(k, JSON.stringify(v)); return true; },
  async del(k) { mem.delete(k); },
  async keys(p) { return [...mem.keys()].filter((k) => k.startsWith(p)); },
};
const cache = {};
export function storeFor(context) {
  if (process.env.DAENQUEST_LOCAL) return memStore;
  const name = context === "production" ? "daenquest" : "daenquest-preview";
  return (cache[name] ??= (() => {
    const s = getStore({ name, consistency: "strong" });
    return {
      get: (k) => s.get(k, { type: "json" }),
      set: (k, v) => s.setJSON(k, v),
      setNew: async (k, v) => (await s.setJSON(k, v, { onlyIfNew: true })).modified,
      del: (k) => s.delete(k),
      keys: async (prefix) => (await s.list({ prefix })).blobs.map((b) => b.key),
    };
  })());
}
