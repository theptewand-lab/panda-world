// มินิเกม 8 เกมในโลกเปิด: หยุดโลกไว้ (hold k=camp) เล่นจบแล้วแจกเหรียญกับพลัง แล้วกลับไปผจญภัยต่อ
import { Day } from "./day.js?v=83ff6e9e11";
const score = (p) => p.xp + p.gold, ok = (q) => q && typeof q.text === "string" && Array.isArray(q.choices) && Array.isArray(q.correct) && q.correct.length > 0 && q.choices.length > q.correct.length;
export const Camp = {
  campRoom() {
    if (this.camp) return this.camp; const c = (this.camp = new Day(this.code, this.s.camp, () => this.save?.(this))); this.s.camp = c.s; c.onDone = () => this.campEnd();
    // ข้อจากชุดของห้องนับรวมในสถิติรายข้อของห้องด้วย
    c.onMark = (pid, k, good) => { const p = this.s.players[pid]; if (!p) return; if (k.startsWith("r:")) return this.tally(p, +k.slice(2), good, true); const real = this.counts(p); p.tries++; if (real) this.s.asked++; if (good) { p.right++; if (real) this.s.correct++; } };
    c.onPay = (pid, n) => { const p = this.s.players[pid]; if (p) { p.gold += n; p.xp += n; } }; c.onRank = () => { for (const [pid, x] of c.list()) { const p = this.s.players[pid]; if (p) x.total = score(p); } }; return c;
  },
  campSeat(pid) {
    const c = this.campRoom(), p = this.s.players[pid], ws = this.socks.get(pid); if (!p) return; const x = (c.s.players[pid] ??= { id: p.id, name: p.name, hero: p.hero, team: c.small(), total: 0, pts: {}, right: 0, tries: 0, seen: {} }); x.on = p.on; c.last.delete(pid); c.imgs.delete(pid); c.dirty = true;
    if (ws) c.socks.set(pid, { get readyState() { return ws.readyState; }, send: (s) => ws.send(`{"t":"camp","m":${s}}`), close() {} });
  },
  campHost(ws) { const c = this.campRoom(); c.addHost({ get readyState() { return ws.readyState; }, send: (s) => ws.send(`{"t":"camp","m":${s}}`), close() {} }); },
  campGone(pid, out) { const c = this.camp, x = c?.s.players[pid]; if (!x) return; c.socks.delete(pid); x.on = false; if (out) { delete c.s.players[pid]; if (c.s.g) delete c.s.g.p[pid]; } c.dirty = true; },
  campInfo() { const c = this.campRoom(); this.hostsSend({ t: "campinfo", n: this.s.qs.length, teams: c.s.teams, played: c.s.log.map((x) => x.id), on: this.list().filter((p) => p.on).length }); },
  campStart(m) {
    if (!this.playing || this.s.hold) return; const c = this.campRoom(), no = (text) => this.hostsSend({ t: "camperr", text });
    for (const pid of Object.keys(c.s.players)) if (!this.s.players[pid]) delete c.s.players[pid]; for (const pid of Object.keys(this.s.players)) this.campSeat(pid);
    if (Number.isInteger(m.teams) && (m.mix || m.teams !== c.s.teams)) c.setTeams(m.teams, true);
    const L = [...(m.room === false ? [] : this.s.qs.map((q, i) => ({ ...q, k: "r:" + i }))), ...(Array.isArray(m.sets) ? m.sets : []).flatMap((s) => (s?.questions ?? []).map((q, i) => ({ ...q, k: `${s.id}:${i}` })))].filter(ok);
    const bad = c.play(String(m.id), L, Math.min(20, Math.max(1, m.len | 0))); if (bad) return no(bad);
    c.hosts.clear(); for (const h of this.hosts) this.campHost(h); this.hold("camp"); this.castHold(); c.run();
  },
  campCmd(m) { if (this.s.hold?.k === "camp" && ["stop", "more", "hub"].includes(m?.t)) this.camp.cmd(m); },
  campReset() { const c = this.camp; if (!c) return; c.halt(); c.socks.clear(); c.hosts.clear(); c.last.clear(); c.imgs.clear(); c.s.phase = "hub"; c.s.g = c.s.res = null; },
  campEnd() { this.campReset(); if (this.s.hold?.k === "camp") this.resume(); },
};
