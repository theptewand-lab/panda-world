// กติกาเกมทั้งหมดอยู่ฝั่งเซิร์ฟเวอร์ เฉลยจะถูกส่งถึงนักเรียนหลังหมดเวลาเท่านั้น
import { randomBytes, randomInt } from "./crypto.js?v=6b35ba3ba1";
import { Bots } from "./bots.js?v=6b35ba3ba1";
export const HEROES = ["knight", "mage", "archer", "healer", "hunter", "alchemist", "tamer", "bard", "ninja", "pirate", "inventor", "fairy", "samurai", "chrono", "chef", "frost"];
const STAGES = ["forest", "cave", "sky", "castle"];
const LAST = STAGES.length - 1, MAXHP = 5, READ_MS = 3500, GRACE = 700, LOOT_MS = 12000;
const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = randomInt(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const level = (xp) => 1 + Math.floor(Math.sqrt(xp / 60));
const score = (p) => p.xp + p.gold;

export class Room {
  constructor(code, quiz, opts, save) {
    this.code = code; this.save = save; this.socks = new Map(); this.hosts = new Set(); this.touched = Date.now();
    if (!quiz) return;
    let qs = quiz.questions.map((q, n) => ({ ...q, n }));
    if (opts.shuffleQ) shuffle(qs);
    if (opts.shuffleC) qs = qs.map((q) => { const o = shuffle(q.choices.map((_, i) => i)); return { ...q, choices: o.map((i) => q.choices[i]), correct: q.correct.map((c) => o.indexOf(c)) }; });
    // แบ่งคำถามเป็นด่าน ด่านสุดท้ายเป็นปราสาทมังกรเสมอ
    const n = Math.min(STAGES.length, Math.max(1, Math.floor(qs.length / 2)));
    const names = [...STAGES.slice(0, n - 1), STAGES[LAST]];
    let at = 0;
    const stages = names.map((id, i) => { const len = Math.floor((qs.length - at) / (n - i)); const s = { id, from: at, to: at + len, hp: 0, max: 0, state: "todo" }; at += len; return s; });
    this.s = { title: quiz.title, qs, stages, opts: { loot: opts.loot !== false, auto: !!opts.auto, hue: opts.hue === true }, phase: "lobby", qi: -1, si: 0, players: {}, end: 0, start: 0, locked: false };
  }
  static restore(code, s, save) { const r = new Room(code, null, null, save); r.s = s; for (const p of Object.values(s.players)) p.on = false; r.arm(); return r; }

  // ---------- การเชื่อมต่อ ----------
  addHost(ws) { this.hosts.add(ws); this.push(); }
  join(ws, { name, hero, pid }) {
    let p = pid && this.s.players[pid];
    if (!p) {
      if (this.s.locked) return { error: "ครูปิดรับผู้เล่นใหม่แล้ว" };
      if (this.s.phase === "final") return { error: "เควสนี้จบแล้ว" };
      if (Object.keys(this.s.players).length >= 200) return { error: "ห้องเต็มแล้ว" };
      name = String(name ?? "").replace(/[\p{C}]/gu, "").trim().slice(0, 18);
      if (!name) return { error: "ใส่ชื่อก่อนเข้าห้อง" };
      const used = new Set(Object.values(this.s.players).map((x) => x.name));
      const base = name; for (let i = 2; used.has(name); i++) name = `${base} ${i}`;
      if (!HEROES.includes(hero)) hero = HEROES[0];
      pid = randomBytes(12).toString("hex");
      p = this.s.players[pid] = { id: Object.keys(this.s.players).length + 1 + "-" + randomInt(1e6), name, hero, hp: hero === "alchemist" ? MAXHP + 1 : MAXHP, shield: hero === "knight" ? 1 : 0, xp: 0, gold: 0, sword: hero === "inventor" ? 1 : 0, streak: 0, best: 0, right: 0, log: {}, ans: null, res: null, loot: null };
    }
    const old = this.socks.get(pid);
    if (old && old !== ws) { try { old.close(4001, "replaced"); } catch {} }
    p.on = true; this.socks.set(pid, ws); this.toPlayer(pid); this.soon();
    return { pid };
  }
  leave(ws) {
    this.hosts.delete(ws);
    for (const [pid, s] of this.socks) if (s === ws) { this.socks.delete(pid); if (this.s.players[pid]) { this.s.players[pid].on = false; if (this.s.phase === "lobby") delete this.s.players[pid]; } this.checkDone(); this.soon(); }
  }
  kick(id) { for (const [pid, p] of Object.entries(this.s.players)) if (p.id === id) { this.socks.get(pid)?.close(4002, "kicked"); this.socks.delete(pid); delete this.s.players[pid]; } this.checkDone(); this.push(); }

  // ---------- ลำดับเกม ----------
  get q() { return this.s.qs[this.s.qi]; }
  get st() { return this.s.stages[this.s.si]; }
  list() { return Object.values(this.s.players); }
  set(phase, ms) { if (phase === "final") this.botsOut(); clearTimeout(this.timer); this.s.phase = phase; this.s.start = Date.now(); this.s.end = ms ? Date.now() + ms : 0; this.arm(); this.push(); this.save?.(this); }
  arm() {
    clearTimeout(this.timer); const { phase, end, opts } = this.s; if (!end) return;
    const wait = Math.max(0, end - Date.now()) + (phase === "question" ? GRACE : 0);
    if (phase === "question" || phase === "loot" || opts.auto) this.timer = setTimeout(() => this.next(), wait);
  }
  auto(ms) { return this.s.opts.auto ? ms : 0; }
  next() {
    const s = this.s; this.touched = Date.now();
    if (s.phase === "lobby") { if (!this.list().length) return; return this.enterStage(0); }
    if (s.phase === "stage") return this.ask(this.st.from);
    if (s.phase === "question") return this.reveal();
    if (s.phase === "reveal") { if (s.opts.loot && this.list().some((p) => p.loot)) return this.set("loot", LOOT_MS); return this.after(); }
    if (s.phase === "loot") { for (const p of this.list()) if (p.loot && p.loot.pick == null) this.open(p, randomInt(3)); if (!s.lootShown) { s.lootShown = true; return this.set("loot", 2500); } return this.after(); }
    if (s.phase === "stageEnd") return s.si < s.stages.length - 1 ? this.enterStage(s.si + 1) : this.set("final");
  }
  enterStage(i) {
    this.s.si = i; const st = this.st, n = Math.max(1, this.list().filter((p) => p.on).length);
    const pts = this.s.qs.slice(st.from, st.to).reduce((a, q) => a + q.points, 0);
    st.max = st.hp = Math.round(n * pts * (i === this.s.stages.length - 1 ? 58 : 48)); st.state = "now";
    for (const p of this.list()) if (p.hero === "knight") p.shield = Math.max(1, p.shield);
    this.set("stage", this.auto(6000));
  }
  ask(i) { this.s.qi = i; this.s.lootShown = false; for (const p of this.list()) { p.ans = p.res = p.loot = null; } this.set("question", READ_MS + this.q.time * 1000); }
  answer(pid, c) {
    const p = this.s.players[pid], now = Date.now();
    if (!p || this.s.phase !== "question" || p.ans || now < this.s.start + READ_MS - 400 || !Number.isInteger(c) || c < 0 || c >= this.q.choices.length) return;
    p.ans = { c, left: Math.min(1, Math.max(0, (this.s.end - now) / (this.q.time * 1000))) };
    this.toPlayer(pid); this.soon(); this.checkDone();
  }
  checkDone() {
    const on = this.list().filter((p) => p.on);
    if (!on.length) return;
    if (this.s.phase === "question" && on.every((p) => p.ans)) { clearTimeout(this.timer); this.timer = setTimeout(() => this.s.phase === "question" && this.next(), 500); }
    if (this.s.phase === "loot" && !this.s.lootShown && on.every((p) => !p.loot || p.loot.pick != null)) { clearTimeout(this.timer); this.timer = setTimeout(() => this.s.phase === "loot" && this.next(), 400); }
  }
  reveal() {
    const st = this.st, q = this.q, before = st.hp, all = this.list();
    for (const p of all) {
      const ok = !!p.ans && q.correct.includes(p.ans.c), r = { ok, dmg: 0, notes: [] };
      if (ok) {
        const down = p.hp <= 0;
        p.streak++; p.best = Math.max(p.best, p.streak); p.right++;
        let d = 100 * q.points * (0.5 + 0.5 * (p.hero === "chrono" ? 1 : p.ans.left)) * (p.hero === "samurai" ? 1.08 : 1) * (1 + Math.min(5, p.streak - 1) * 0.08) * (1 + p.sword * 0.15);
        if (p.hero === "mage" && p.ans.left > 0.66) { d *= 1.3; r.notes.push("เวทไว"); }
        if (p.hero === "ninja" && p.ans.left > 0.5) { d *= 1.15; r.notes.push("ว่องไว"); }
        if (p.hero === "archer" && p.streak >= 2) { d *= 1.2; r.notes.push("ยิงต่อเนื่อง"); }
        if (p.hero === "tamer" && randomInt(4) === 0) { d *= 1.8; r.notes.push("มังกรน้อยช่วยโจมตี"); }
        if (down) { d *= 0.5; p.hp = 2; r.notes.push("ฟื้นพลังแล้ว"); }
        r.dmg = Math.round(d); p.xp += r.dmg;
        r.gold = Math.round(20 * q.points * (st.hp <= 0 ? 2 : 1) * (p.hero === "hunter" ? 1.5 : 1)) + (p.hero === "chef" ? 10 : 0); p.gold += r.gold;
        if (this.s.opts.loot) p.loot = { box: this.roll(p), pick: null };
      } else {
        if (p.hero === "bard" && p.streak) { p.streak = Math.floor(p.streak / 2); r.notes.push("เพลงปลุกใจ"); } else p.streak = 0;
        if (p.shield > 0) { p.shield--; r.notes.push("โล่กันไว้ได้"); } else if (p.hero === "frost" && randomInt(2)) r.notes.push("เกราะน้ำแข็งกันไว้"); else if (p.hp > 0) { p.hp--; r.hurt = true; }
      }
      p.log[q.n] = ok ? 1 : p.ans ? 0 : -1; p.res = r;
    }
    for (const h of all) if (h.hero === "healer" && h.res.ok) {
      const t = all.filter((p) => p.hp < MAXHP).sort((a, b) => a.hp - b.hp)[0];
      if (t) { t.hp++; t.res.notes.push(`${h.name} ฟื้นพลังให้`); h.gold += 10; }
    }
    st.hp = Math.max(0, before - all.reduce((a, p) => a + p.res.dmg, 0));
    this.s.hit = { before, after: st.hp, count: q.choices.map((_, i) => all.filter((p) => p.ans?.c === i).length), none: all.filter((p) => !p.ans).length };
    this.set("reveal", this.auto(8000));
  }
  roll(p) {
    const one = () => { const r = randomInt(100); return r < 30 ? { k: "gold", v: 30 + randomInt(6) * 10 } : r < 40 ? { k: "jackpot", v: 150 } : r < 58 ? { k: "sword" } : r < 74 ? { k: "potion" } : r < 86 ? { k: "shield" } : r < 95 ? { k: "gift", v: 50 } : p.hero === "fairy" ? { k: "potion" } : { k: "mimic", v: 20 }; };
    return [one(), one(), one()];
  }
  open(p, i) {
    p.loot.pick = i; const b = p.loot.box[i];
    if (b.k === "gold" || b.k === "jackpot") p.gold += b.v = Math.round(b.v * (p.hero === "hunter" || p.hero === "pirate" ? 1.5 : 1));
    if (b.k === "sword") p.sword++;
    if (b.k === "potion") p.hp = Math.min(MAXHP + 1, p.hp + (p.hero === "alchemist" ? 2 : 1));
    if (b.k === "shield") p.shield++;
    if (b.k === "mimic") p.gold = Math.max(0, p.gold - b.v);
    if (b.k === "gift") { p.gold += b.v; const t = this.list().filter((x) => x !== p).sort((a, c) => score(a) - score(c))[0]; if (t) { t.gold += b.v; b.to = t.name; } }
  }
  pick(pid, i) {
    const p = this.s.players[pid];
    if (!p?.loot || this.s.phase !== "loot" || p.loot.pick != null || ![0, 1, 2].includes(i)) return;
    this.open(p, i); this.toPlayer(pid); this.soon(); this.checkDone();
  }
  after() {
    if (this.s.qi + 1 < this.st.to) return this.ask(this.s.qi + 1);
    const st = this.st, win = st.hp <= 0; st.state = win ? "won" : "fled";
    for (const p of this.list()) { p.res = p.loot = null; if (win) { p.gold += 50; p.hp = Math.min(MAXHP + 1, p.hp + 1); } }
    this.set("stageEnd", this.auto(7000));
  }

  // ---------- ส่งข้อมูล ----------
  ranks() { return this.list().sort((a, b) => score(b) - score(a) || b.right - a.right); }
  base() {
    const s = this.s, q = this.q, show = ["question", "reveal"].includes(s.phase), now = Date.now();
    return { t: "state", code: this.code, title: s.title, phase: s.phase, qi: s.qi, total: s.qs.length, si: s.si, stages: s.stages, left: s.end ? s.end - now : 0, read: s.phase === "question" ? Math.max(0, s.start + READ_MS - now) : 0, auto: s.opts.auto, hue: !!s.opts.hue, lootShown: s.lootShown,
      q: show && q ? { text: q.text, choices: q.choices, image: q.image, time: q.time, points: q.points, ...(s.phase === "reveal" ? { correct: q.correct, explain: q.explain } : {}) } : null, hit: s.phase === "reveal" ? s.hit : null };
  }
  toPlayer(pid, base = this.base(), ranks = this.ranks()) {
    const p = this.s.players[pid], ws = this.socks.get(pid); if (!p || ws?.readyState !== 1) return;
    const loot = this.s.phase === "loot" && p.loot ? { pick: p.loot.pick, box: p.loot.pick == null ? null : p.loot.box } : null;
    if (base.hue && base.phase === "question" && base.q) base = { ...base, q: { ...base.q, choices: base.q.choices.map(() => "") } }; // ช็อยส์มีแค่สี: คำอยู่บนจอครูเท่านั้น
    ws.send(JSON.stringify({ ...base, role: "player", players: ranks.length, me: { name: p.name, hero: p.hero, hp: p.hp, shield: p.shield, sword: p.sword, xp: p.xp, gold: p.gold, lv: level(p.xp), score: score(p), streak: p.streak, right: p.right, tries: p.tries, ...(this.mine?.(p) ?? {}), rank: ranks.indexOf(p) + 1, ans: p.ans?.c ?? null, res: this.s.phase === "reveal" ? p.res : null, loot },
      top: this.s.phase === "final" ? ranks.slice(0, 3).map((x) => ({ name: x.name, hero: x.hero, score: score(x) })) : null }));
  }
  pushHosts(base = this.base(), ranks = this.ranks()) {
    if (!this.hosts.size) return; const f = this.s.phase === "final";
    const msg = JSON.stringify({ ...base, role: "host", locked: this.s.locked, players: ranks.map((p) => ({ id: p.id, name: p.name, hero: p.hero, look: p.look, house: p.house, bot: !!p.bot, on: p.on, hp: p.hp, lv: level(p.xp), xp: p.xp, gold: p.gold, score: score(p), streak: p.streak, right: p.right, tries: p.tries, won: p.won, best: p.best, ...(p.said ? { said: Object.values(p.said) } : {}), done: !!p.ans, picked: p.loot ? p.loot.pick != null : null, res: this.s.phase === "reveal" ? p.res : null, got: p.loot?.pick != null ? p.loot.box[p.loot.pick] : null, ...(f ? { log: p.log } : {}) })), ...(f ? { report: [...this.s.qs].sort((a, b) => a.n - b.n).map((q) => ({ n: q.n, text: q.text })) } : {}) });
    for (const h of this.hosts) if (h.readyState === 1) h.send(msg);
  }
  // รวมการแจ้งจอครูเป็นรอบ ห้องใหญ่จะได้ไม่ส่งซ้ำทุกคลิก
  soon() { this.later ??= setTimeout(() => { this.later = null; this.pushHosts(); }, 200); }
  push() { const b = this.base(), r = this.ranks(); this.pushHosts(b, r); for (const pid of this.socks.keys()) this.toPlayer(pid, b, r); }
  close() { this.botStop(); clearTimeout(this.timer); clearTimeout(this.later); for (const ws of [...this.socks.values(), ...this.hosts]) try { ws.close(4003, "ended"); } catch {} }
}
Object.assign(Room.prototype, Bots);
