// ฉากสู้บอส: จอครูเห็นฮีโร่ที่ตอบถูกรุมโจมตี มือถือเห็นฮีโร่ตัวเอง (กติกาอยู่ใน lib/powers.mjs)
import { FX, calm } from "./fx.js?v=b3741aecd7";
import { $, $$, esc, heroImg, item, sound } from "./common.js?v=b3741aecd7";
import { SPELL } from "./spell.js?v=b3741aecd7";
const R = (a, b) => a + Math.random() * (b - a), move = (e, k, ms, o = {}) => e?.animate(k, { duration: ms, fill: "both", easing: "ease-out", ...o });
const add = (root, html) => { root.insertAdjacentHTML("beforeend", html); return root.lastElementChild; };
const gone = (e, ms) => setTimeout(() => e.remove(), ms);
const mid = (e, root) => { const a = e.getBoundingClientRect(), b = root.getBoundingClientRect(); return [a.left - b.left + a.width / 2, a.top - b.top + a.height / 2, a.width, a.height]; };

// ---------- ลูกเล่นประจำข้อ ----------
const TRICK = {
  "": ["star", "ตอบแล้วแตะรัว ๆ", "ชาร์จพลังให้โจมตีแรงขึ้น"],
  weak: ["lens", "จุดอ่อนโผล่!", "คนที่ตอบถูกไวที่สุด ได้คริติคอล"],
  guard: ["shield", "บอสกางโล่!", "ตอบถูกครึ่งห้องขึ้นไป โล่แตก"],
  rage: ["wind", "บอสชาร์จท่าไม้ตาย!", "ตอบถูกครึ่งห้องขึ้นไป หยุดบอสได้"],
  last: ["sword", "ท่าไม้ตายรวมพลัง!", "ตอบถูกครึ่งห้องขึ้นไป ปล่อยลำแสงยักษ์"],
};
export const trick = (m) => { const t = TRICK[m.trick || ""]; return `<div class="bs-trick ${m.trick || ""}">${item(t[0])}<div><b>${t[1]}</b> <span>${t[2]}</span></div></div>`; };

// ลูกพลังวิ่งจากจุดหนึ่งไปอีกจุด
export function orb(from, to, col = "#ffd45c", ms = 480, done, size = 26, lift = 130) {
  if (!from || !to || calm()) return done?.(); const a = from.getBoundingClientRect(), b = to.getBoundingClientRect(), e = add(document.body, `<i class="bs-orb" style="--c:${col};width:${size}px;height:${size}px;margin:${-size / 2}px"></i>`), x = a.left + a.width * 0.6, y = a.top + a.height * 0.45, X = b.left + b.width * R(0.35, 0.65), Y = b.top + b.height * R(0.3, 0.65);
  move(e, [{ transform: `translate(${x}px,${y}px) scale(.4)` }, { transform: `translate(${(x + X) / 2}px,${Math.min(y, Y) - R(lift / 4, lift)}px) scale(1.25)`, offset: 0.5 }, { transform: `translate(${X}px,${Y}px) scale(.9)` }], ms, { easing: "ease-in" }); setTimeout(() => { e.remove(); if (to.isConnected) done?.(); }, ms);
}
const recoil = (img, k = 1) => move(img, [{ transform: "none" }, { transform: `translate(${16 * k}px,-4px) rotate(${4 * k}deg) scale(.96)`, filter: "brightness(1.5)", offset: 0.3 }, { transform: "none" }], 190, { fill: "none" });
const num = (box, text, crit, x = R(15, 80), y = R(12, 55)) => { const e = add(box, `<b class="bs-num ${crit ? "crit" : ""}" style="left:${x}%;top:${y}%">${crit ? "<small>CRITICAL!</small>" : ""}${text}</b>`); move(e, [{ transform: "translate(-50%,0) scale(.3)", opacity: 0 }, { transform: "translate(-50%,-20px) scale(1.25)", opacity: 1, offset: 0.2 }, { transform: "translate(-50%,-30px) scale(1)", opacity: 1, offset: 0.65 }, { transform: "translate(-50%,-90px) scale(.9)", opacity: 0 }], crit ? 1200 : 900); gone(e, 1250); };
const flash = (root, col = "#fff", ms = 420, a = 0.75) => { const e = add(root, `<i class="bs-flash" style="background:${col}"></i>`); move(e, [{ opacity: a }, { opacity: 0 }], ms); gone(e, ms); };
const ring = (box, col) => { const e = add(box, `<i class="bs-ring" style="--c:${col}"></i>`); move(e, [{ transform: "scale(.2)", opacity: 1 }, { transform: "scale(1.5)", opacity: 0 }], 600); gone(e, 620); };
const say = (root, h, p = "", c = "") => { $(".bs-say", root)?.remove(); const e = add(root, `<div class="bs-say ${c}"><b>${h}</b>${p ? `<span>${p}</span>` : ""}</div>`); move(e, [{ transform: "scale(2.2)", opacity: 0 }, { transform: "scale(.94)", opacity: 1, offset: 0.7 }, { transform: "scale(1)", opacity: 1 }], 300); };
export function thunder(root, later) { if (calm()) return; for (const t of [500, 1500, 2700]) later(() => { flash(root, "#e9dcff", 420, 0.6); const e = add(root, `<svg class="bs-bolt" style="left:${R(6, 80)}%" viewBox="0 0 60 200" aria-hidden="true"><path d="M34 0 8 96h22L16 200 54 78H31L46 0z"/></svg>`); move(e, [{ opacity: 1 }, { opacity: 1, offset: 0.5 }, { opacity: 0 }], 460); gone(e, 480); }, t); later(() => FX.burst($(".alarm img", root), "star", 40), 600); }

// ---------- จอครู ----------
export function strike(o, m, later) {
  const f = m.fx, H = m.best || [], few = H.length < 6; if (!f || calm() || m.ms < f.scene + 4500) return; // เข้ามากลางฉากให้เห็นผลเลย
  const pet = $(".mon .bs-pet .sprite", o).outerHTML.replace("bob", ""), pct = (v) => `scaleX(${Math.max(0, v / m.max)})`;
  const s = add(o, `<div class="bs bg-castle ${f.guard ? "guard" : ""} ${f.rage ? "rage" : ""}"><div class="bs-lines"></div><div class="bs-top"><b>พลังบอส</b><div class="bs-hp"><em style="transform:${pct(m.before)}"></em><i style="transform:${pct(m.before)}"></i></div></div><div class="bs-boss"><div class="bs-body">${pet}</div><i class="bs-sh"></i></div><div class="bs-team">${H.map((b, i) => `<div style="left:${few ? 4 + i * 8.5 : 2 + (i % 7) * 6.4}vw;bottom:${few ? 7 : 5 + (i > 6 ? 23 : 0)}vh;z-index:${i > 6 ? 0 : 1};--s:${few ? 23 : 17}vh;--w:${few ? 8.3 : 6.2}vw">${heroImg(b.hero)}<span>${esc(b.name)}</span></div>`).join("")}</div><div class="bs-combo" hidden><b>0</b><span>คนโจมตี</span></div></div>`);
  const B = $(".bs-boss", s), img = $("img", B), T = $$(".bs-team>div", s), bar = $(".bs-hp i", s), lag = $(".bs-hp em", s), set = (v) => { bar.style.transform = lag.style.transform = pct(v); }, end = f.scene;
  T.forEach((e, i) => move(e, [{ transform: "translateX(-60vw)" }, { transform: "none" }], 420, { delay: i * 35, easing: "cubic-bezier(.2,.9,.3,1.15)" }));
  move(B, [{ transform: "translateX(30vw)" }, { transform: "none" }], 420); sound.music(false); sound.whoosh();
  later(() => { move(s, [{ opacity: 1 }, { opacity: 0 }], 300); later(() => s.remove(), 300); }, end - 300);
  if (!H.length) { // ไม่มีใครตอบถูก บอสหัวเราะแล้วพ่นพายุ
    later(() => { say(s, "บอสหลบได้หมด!", f.heal ? `บอสฟื้นพลัง +${f.heal.toLocaleString()}` : "ข้อหน้าเอาใหม่"); sound.roar(); move(img, [{ transform: "none" }, { transform: "scale(1.12) rotate(-4deg)" }, { transform: "scale(1.12) rotate(4deg)" }, { transform: "none" }], 420, { iterations: 3 }); storm(s, B); set(m.hp); }, 600); return;
  }
  let t0 = 650; if (f.guard === "broke") { later(() => { say(s, "โล่แตกแล้ว!", `ตอบถูก ${f.n} จาก ${f.on} คน`); sound.crack(); s.classList.remove("guard"); FX.burst(B, "star", 60); ring(B, "#8fe3ff"); flash(s, "#c9f3ff"); FX.shake(o, true); }, 650); t0 = 1450; }
  if (f.guard === "held") later(() => say(s, "โล่ยังไม่แตก", "โจมตีเข้าแค่ครึ่งเดียว", "sub"), 500);
  // ผลัดกันโจมตี คนที่คริติคอลอยู่ท้ายแถว
  const L = H.map((b, i) => ({ ...b, e: T[i] })).sort((a, b) => !!a.crit - !!b.crit || a.dmg - b.dmg), gap = Math.min(300, (3150 - t0) / L.length), C = $(".bs-combo", s);
  L.forEach((b, i) => later(() => {
    const col = SPELL[b.hero]?.[2] ?? "#ffd45c"; move(b.e, [{ transform: "none" }, { transform: "translate(5vw,-15vh) rotate(12deg) scale(1.15)", offset: 0.45 }, { transform: "none" }], 460, { fill: "none" });
    setTimeout(() => orb(b.e, img, col, 260, () => {
      const k = (i + 1) / L.length; if (i === 0) $(".bs-say", s)?.remove(); C.hidden = false; $("b", C).textContent = Math.round(f.n * k); move(C, [{ transform: "scale(1.35)" }, { transform: "scale(1)" }], 160); set(m.before + (f.mid - m.before) * k); recoil(img, b.crit ? 2 : 1); ring(B, col); FX.burst(img, "star", b.crit ? 34 : 10);
      num(B, b.dmg, b.crit); if (b.crit) { sound.crit(); flash(s, "#fff3b8", 260, 0.45); FX.shake(o); } else f.guard === "held" ? sound.clang() : sound.blow(i);
    }, b.crit ? 46 : 32), 170);
  }, t0 + i * gap));
  // ปิดฉาก: ท่ารวมพลัง ขัดจังหวะ หรือบอสสวนกลับ
  const last = 3650; if (f.rage === "storm") later(() => { say(s, "บอสปล่อยพายุ!", `หยุดไม่ทัน บอสฟื้นพลัง +${f.heal.toLocaleString()}`); storm(s, B); sound.roar(); FX.shake(o, true); set(m.hp); }, last);
  else if (f.ult) later(() => {
    say(s, m.trick === "last" ? "ท่าไม้ตายรวมพลัง!" : f.rage ? "หยุดบอสได้แล้ว!" : "รวมพลังทั้งห้อง!", `พลังเพิ่ม +${f.bonus.toLocaleString()}`, "gold"); sound.beam(); T.forEach((e) => move(e, [{ transform: "none" }, { transform: "translateY(-5vh) scale(1.1)", filter: "brightness(1.4)" }], 260));
    const [x, y, w] = mid(img, s), x0 = innerWidth * (few ? 0.13 + H.length * 0.085 - 0.06 : 0.44), e = add(s, `<i class="bs-beam ${m.trick === "last" ? "max" : ""}" style="left:${x0}px;top:${y}px;width:${x - x0 + w * 0.15}px"></i>`); move(e, [{ transform: "translateY(-50%) scale(0,.3)" }, { transform: "translateY(-50%) scale(1,1)", offset: 0.25 }, { transform: "translateY(-50%) scale(1,1.15)", offset: 0.75 }, { transform: "translateY(-50%) scale(1,0)" }], 1150);
    later(() => { sound.boom(); set(m.hp); flash(s, "#fff"); FX.burst(img, "mix", 90); FX.shake(o, true); num(B, `+${f.bonus.toLocaleString()}`, false, 50, 5); move(img, [{ transform: "none" }, { transform: "translateX(14px) scale(.9)", filter: "brightness(1.8)" }, { transform: "translateX(-10px) scale(.94)" }, { transform: "none" }], 260, { iterations: 3, fill: "none" }); }, 330);
  }, last);
  else if (f.rage === "stun") later(() => { say(s, "หยุดบอสได้แล้ว!", `บอสมึน โดนเพิ่ม +${f.bonus.toLocaleString()}`, "gold"); sound.crit(); s.classList.remove("rage"); FX.burst(img, "star", 70); FX.shake(o, true); set(m.hp); add(B, '<div class="bs-dizzy"><i>★</i><i>★</i><i>★</i></div>'); }, last);
  else later(() => { say(s, `โจมตีรวม ${f.sum.toLocaleString()}`, `ตอบถูก ${f.n} จาก ${f.on} คน`); sound.thud(); set(m.hp); }, last);
}
function storm(s, B) { s.classList.remove("rage"); for (let i = 0; i < 7; i++) { const e = add(s, `<i class="bs-gust" style="top:${22 + i * 10}%"></i>`); move(e, [{ transform: "translateX(70vw)", opacity: 0 }, { opacity: 1, offset: 0.2 }, { transform: "translateX(-60vw)", opacity: 0 }], 700, { delay: i * 70 }); gone(e, 1300); } $$(".bs-team>div", s).forEach((e, i) => move(e, [{ transform: "none" }, { transform: `translate(-6vw,${i % 2 ? -3 : 1}vh) rotate(-24deg)`, offset: 0.4 }, { transform: "none" }], 900, { delay: 200, fill: "none" })); }

// จบศึก: บอสระเบิดแล้วมึน หรือบอสบินหนี
export function finale(root, win, later, big) {
  const img = $(big ? ".alarm img" : ".p-wrap>img", root); if (!img) return; const ko = () => { if (win) img.src = img.src.replace("mon-boss.", "mon-bossko."); }, party = () => { sound.win(); if (big) sound.cheer(); FX.confetti(big ? 240 : 120); };
  if (calm()) { ko(); return win ? party() : sound.bad(); }
  if (!win) { sound.roar(); later(() => { sound.whoosh(); move(img, [{ transform: "none" }, { transform: "translateY(16px) scale(1.06,.9)", offset: 0.25 }, { transform: "translate(30vw,-90vh) rotate(24deg) scale(.4)" }], 1300, { easing: "ease-in" }); }, big ? 2600 : 1800); return; }
  for (let i = 0; i < 5; i++) later(() => { sound.blow(i * 2); recoil(img, i % 2 ? 2 : -2); FX.burst(img, i % 2 ? "star" : "mix", 26); }, i * 230); root.classList.add("bs-wait");
  later(() => { root.classList.remove("bs-wait"); sound.boom(); flash(root, "#fff", 700, 0.9); FX.burst(img, "mix", 100); FX.shake(root, true); ko(); move(img, [{ transform: "scale(1.5) rotate(-14deg)" }, { transform: "scale(.9) rotate(6deg)" }, { transform: "none" }], 520); later(party, 350); }, 1250);
}

// ---------- มือถือ ----------
export const charger = (hero) => `<button class="bs-chg" id="r-chg"><i></i>${heroImg(hero)}<b>แตะรัว ๆ ชาร์จพลัง!</b><span>รอเพื่อนทั้งห้อง</span></button>`;
export function charge(root, send) {
  const b = $("#r-chg", root); let n = 0, sent = 0, t = 0; if (!b) return; const push = () => { t = 0; if (n > sent) send((sent = n)); };
  b.onpointerdown = (e) => { e.preventDefault(); tap(); }; b.onclick = (e) => { if (!e.detail) tap(); }; // คีย์บอร์ดกดได้ด้วย
  function tap() { if (n >= 30) return; n++; $("i", b).style.transform = `scaleX(${n / 30})`; sound.blow(n / 2); navigator.vibrate?.(12); if (!calm()) move($("img", b), [{ transform: "scale(1.25) rotate(-6deg)" }, { transform: "none" }], 130); if (n === 30) { b.classList.add("full"); $("b", b).textContent = "พลังเต็มแล้ว!"; sound.level(); FX.burst(b, "star", 30); } t ||= setTimeout(push, 300); }
}
export const duel = (hero, m, boss) => `<div class="bs-duel ${m.fx?.guard === "held" ? "guard" : ""}"><div class="me">${heroImg(hero)}</div><div class="foe">${boss}<i class="bs-sh"></i></div></div>`;
export function hitMe(root, m) {
  const me = $(".bs-duel .me", root), foe = $(".bs-duel .foe", root), img = $("img", foe), a = m.mine, ok = a?.ok; if (!me) return; navigator.vibrate?.(ok ? (a.crit ? [60, 40, 120] : 60) : 180);
  if (calm()) return ok ? sound.hit() : sound.thud(); const hero = /hero-(\w+)/.exec($("img", me).src)?.[1], col = SPELL[hero]?.[2] ?? "#ffd45c";
  if (ok) { sound.whoosh(); move(me, [{ transform: "none" }, { transform: "translate(26%,-26%) rotate(12deg) scale(1.15)", offset: 0.5 }, { transform: "none" }], 620); const go = (i, n) => setTimeout(() => orb(me, img, col, 260, () => { recoil(img, 2); ring(foe, col); FX.burst(img, "star", 16); if (i === n - 1) { num(foe, a.dmg, a.crit, 45, 8); a.crit ? (sound.crit(), FX.shake($(".roam"), true)) : (sound.hit(), sound.combo(m.right || 1)); } else sound.blow(i * 3); }, 34), 240 + i * 170); const n = a.crit ? 4 : 2; for (let i = 0; i < n; i++) go(i, n); }
  else { sound.roar(); move(img, [{ transform: "none" }, { transform: "translateX(-30%) scale(1.15) rotate(-8deg)", offset: 0.5 }, { transform: "none" }], 560); setTimeout(() => { sound.thud(); FX.shake($(".roam")); move(me, [{ transform: "none" }, { transform: "translateX(-22%) rotate(-28deg)", offset: 0.4 }, { transform: "none" }], 620); }, 260); }
}
export const perks = (m) => { const a = m.mine, l = [a.crit && "คริติคอล x1.5", a.chain > 1 && `ถูกต่อเนื่อง ${a.chain} ข้อ`, a.tap > 0 && `ชาร์จ +${Math.round((a.tap / 30) * 20)}%`].filter(Boolean); return l.length ? `<p class="bs-perks">${l.map((x) => `<span>${x}</span>`).join("")}</p>` : ""; };
export const room = (m) => { const f = m.fx; if (!f) return ""; const t = f.guard === "broke" ? "ทั้งห้องทำลายโล่ได้!" : f.guard === "held" ? "โล่ยังไม่แตก ครั้งนี้เข้าแค่ครึ่งเดียว" : f.rage === "stun" ? "ทั้งห้องหยุดท่าไม้ตายบอสได้!" : f.rage === "storm" ? "หยุดบอสไม่ทัน บอสฟื้นพลัง" : f.ult ? "รวมพลังทั้งห้องสำเร็จ!" : ""; return t ? `<p><b>${t}</b></p>` : ""; };
