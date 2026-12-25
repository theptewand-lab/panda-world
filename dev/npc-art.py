# วาดภาพ NPC ทั้ง 12 ตัวเป็น webp: python3 dev/npc-art.py (ต้องมี rsvg-convert และ Pillow)
import subprocess, io
from PIL import Image
K = "#3b1f3a"; n = 0
def g(a, b, x=0.35, y=0.2):
    global n; n += 1; D.append(f'<radialGradient id="g{n}" cx="{x}" cy="{y}" r="1"><stop offset="0" stop-color="{a}"/><stop offset="1" stop-color="{b}"/></radialGradient>'); return f"url(#g{n})"
def el(x, y, rx, ry, f, w=7, r=0): return f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}" fill="{f}" stroke="{K}" stroke-width="{w}" transform="rotate({r} {x} {y})"/>'
def pa(d, f="none", w=7, s=K): return f'<path d="{d}" fill="{f}" stroke="{s}" stroke-width="{w}" stroke-linejoin="round" stroke-linecap="round"/>'
def two(f): return f(-1) + f(1)
def face(y=150, eye="#4a2a1c", dx=46, mouth=True, blush="#ff9bb0", brow=True):
    s = two(lambda d: f'<ellipse cx="{180+d*(dx+30)}" cy="{y+32}" rx="19" ry="13" fill="{blush}" opacity=".85"/>' + f'<ellipse cx="{180+d*dx}" cy="{y}" rx="19" ry="23" fill="{K}"/><ellipse cx="{180+d*dx}" cy="{y+7}" rx="13" ry="13" fill="{eye}"/><circle cx="{180+d*dx-6}" cy="{y-9}" r="8" fill="#fff"/><circle cx="{180+d*dx+7}" cy="{y+9}" r="4" fill="#fff"/>' + (pa(f"M{180+d*(dx-12)} {y-37}q{d*13} -9 {d*24} 1", w=6) if brow else ""))
    if mouth: s += pa(f"M160 {y+31}q20 12 40 0q-2 30 -20 30t-20 -30z", "#8a2f45", 5) + f'<ellipse cx="180" cy="{y+53}" rx="10" ry="7" fill="#ff8a96"/>'
    return s
def nose(y=172, c=K): return f'<ellipse cx="180" cy="{y}" rx="10" ry="7" fill="{c}"/>'
def feet(f, y=335, dx=36): return two(lambda d: el(180+d*dx, y, 30, 16, f))
def body(f, y=278, rx=70, ry=64): return el(180, y, rx, ry, f)
def arm(d, f, x=78, y=262, r=35): return el(180+d*x, y, 18, 34, f, 7, -d*r)
def head(f, y=140, rx=112, ry=96): return el(180, y, rx, ry, f)
def scarf(c, y=226): return pa(f"M112 {y}q68 34 136 0l4 22q-72 36 -144 0z", c) + pa(f"M206 {y+22}l26 46 -34 -6 -12 -34z", c)
def star(x, y, r, f, w=5):
    import math; return pa("M" + "L".join(f"{x+math.cos(i*math.pi/5-math.pi/2)*(r if i%2==0 else r*.48):.1f} {y+math.sin(i*math.pi/5-math.pi/2)*(r if i%2==0 else r*.48):.1f}" for i in range(10)) + "z", f, w)
def tao():
    G, S, B = g("#b9e58a", "#5da552"), g("#c98f56", "#8a5530"), g("#fff2c4", "#ecca82")
    return el(180, 262, 118, 84, S) + pa("M84 236l40 -40M276 236l-40 -40M70 280h40M290 280h-40", w=6) + feet(G) + body(B, 278, 74, 62) + pa("M112 268h136M116 298h128", w=4, s="#c9a45c") + arm(-1, G) + arm(1, G) + pa("M286 176v160", w=20) + pa("M286 176v160", w=9, s="#b57b45") + pa("M286 180q-6 -34 22 -30", w=20) + pa("M286 180q-6 -34 22 -30", w=9, s="#b57b45") + head(G, 140, 98, 92) + face(146, brow=False) + two(lambda d: pa(f"M{180+d*22} 112q{d*22} -20 {d*52} 2q{-d*26} 0 {-d*52} -2z", "#fff", 5)) + pa("M134 178q46 26 92 0q-4 62 -46 70q-42 -8 -46 -70z", "#fff") + pa("M164 186q16 12 32 0", w=5) + pa("M92 82q88 -50 176 0l22 10q-110 -30 -220 0z", g("#ffe9a0", "#e2b14c")) + pa("M124 70q56 -66 112 0z", g("#ffe9a0", "#e2b14c"))
def mimi():
    F, B, T = g("#ffb878", "#dd7434"), "#fff0d8", g("#ffa45c", "#b9551f")
    return pa("M250 316q104 -12 86 -118q-10 -70 -70 -64q-44 8 -30 48q42 -12 30 40q-12 40 -44 52z", T) + feet(F) + body(F) + el(180, 286, 44, 48, B, 4) + two(lambda d: pa(f"M{180+d*48} 72q{d*8} -58 {d*42} -62q{d*18} 44 {d*2} 88z", F) + pa(f"M{180+d*62} 62q{d*8} -28 {d*22} -34q{d*6} 24 {-d*2} 46z", "#ffd0c0", 3)) + head(F) + el(180, 176, 62, 42, B, 0) + face(144, "#6b3a1c") + nose() + arm(-1, F, 62, 272, -30) + arm(1, F, 62, 272, -30) + pa("M146 264q34 -18 68 0q0 48 -34 62q-34 -14 -34 -62z", g("#e2a45c", "#a8682c")) + pa("M138 264q0 -26 42 -26t42 26q-42 16 -84 0z", g("#9a6636", "#6b4220")) + pa("M180 238v-14", w=7) + pa("M112 66q-2 -30 28 -30q4 30 -28 30z", g("#8fdc7a", "#3f9a4c"), 5)
def mole():
    F, Y = g("#a98a8f", "#6d5058"), g("#ffe37a", "#f0a92c")
    return feet("#ffb6b6") + body(g("#5f8fe0", "#335cb0")) + pa("M140 222v60h80v-60", "#7da6ee", 5) + arm(-1, F) + arm(1, F) + el(100, 288, 20, 16, "#ffb6b6", 6) + el(262, 288, 20, 16, "#ffb6b6", 6) + head(F) + face(150, brow=False) + el(180, 176, 24, 18, g("#ffc0c4", "#f07f90"), 6) + pa("M66 118q8 -92 114 -92t114 92z", Y) + pa("M50 118h260", w=22) + pa("M52 118h256", w=9, s="#f0a92c") + el(180, 74, 30, 30, "#dfe7ee") + el(180, 74, 18, 18, "#fff6b0", 5) + pa("M296 330V212", w=20) + pa("M296 330V212", w=9, s="#b57b45") + pa("M240 226q52 -46 112 6q-58 -18 -112 -6z", g("#eef3f8", "#9fb0c4")) + el(292, 280, 19, 16, "#ffb6b6", 6)
def luna():
    F, W = g("#9a83d8", "#5b459f"), g("#c4a9ee", "#7a5cc0")
    return two(lambda d: pa(f"M{180+d*50} 250q{d*50} -80 {d*122} -60q{-d*12} 30 {-d*4} 60q{-d*24} -8 {-d*34} 20q{-d*24} -10 {-d*34} 18z", W)) + feet(F) + body(F) + el(180, 288, 42, 44, "#efe4ff", 4) + two(lambda d: pa(f"M{180+d*34} 74q{d*20} -70 {d*62} -64q{d*22} 50 {d*8} 104z", F) + pa(f"M{180+d*58} 62q{d*14} -34 {d*34} -32q{d*8} 30 {d*0} 56z", "#ffc4e4", 3)) + head(F) + face(146, "#7a3fc0", brow=False) + two(lambda d: f'<circle cx="{180+d*46}" cy="146" r="35" fill="#ffffff33" stroke="{K}" stroke-width="11"/><circle cx="{180+d*46}" cy="146" r="35" fill="none" stroke="#ffd45c" stroke-width="5"/>') + pa("M170 144q10 -6 20 0", w=6) + pa("M166 178l6 15 6 -12", "#fff", 3) + pa("M112 258l68 16 68 -16v58l-68 16 -68 -16z", g("#ff8fa8", "#d8406a")) + pa("M180 274v58", w=5) + star(214, 294, 14, "#ffd45c", 4) + el(108, 288, 14, 17, F, 6) + el(252, 288, 14, 17, F, 6)
def crab():
    F = g("#ff9a78", "#e0402f")
    return "".join(two(lambda d, i=i: pa(f"M{180+d*70} {270+i*14}q{d*36} {-4+i*6} {d*48} {28+i*12}", w=18) + pa(f"M{180+d*70} {270+i*14}q{d*36} {-4+i*6} {d*48} {28+i*12}", w=7, s="#f0624a")) for i in range(3)) + two(lambda d: pa(f"M{180+d*84} 236q{d*40} -8 {d*44} -44", w=26) + pa(f"M{180+d*84} 236q{d*40} -8 {d*44} -44", w=13, s="#f0624a") + pa(f"M{180+d*104} 190q{-d*8} -66 {d*24} -76l{d*4} 38 {d*28} -30q{d*24} 48 {-d*8} 74q{-d*22} 14 {-d*48} -6z", F)) + el(180, 230, 118, 96, F) + el(180, 284, 66, 34, "#ffe0c4", 0) + face(212, dx=44, brow=False) + pa("M78 154q22 -84 102 -94q80 10 102 94q-102 -34 -204 0z", g("#5c7fd6", "#2b4796")) + pa("M72 158q108 -36 216 0l-8 24q-100 -32 -200 0z", "#ffd45c") + pa("M180 88v44M164 112h32M160 122q20 24 40 0", w=8, s="#ffd45c") + pa("M126 164q18 -10 40 0M194 164q18 -10 40 0", w=0)
def coco():
    F, N = g("#ffe07a", "#f29a35"), g("#ffb3d2", "#ee6fa8")
    return pa("M232 252q70 -30 74 22q-30 34 -76 20z", N) + pa("M140 220q-20 60 20 92q40 30 70 4q22 -28 -8 -42q-22 -6 -24 14", w=62) + pa("M140 220q-20 60 20 92q40 30 70 4q22 -28 -8 -42q-22 -6 -24 14", w=48, s="#f6b048") + pa("M126 244q22 10 44 0M134 276q24 6 42 -8M158 306q16 -6 22 -24", w=5, s="#d97f22") + pa("M150 62q-8 -48 24 -52q8 16 18 0q34 10 14 56z", N) + two(lambda d: pa(f"M{180+d*92} 104q{d*56} -14 {d*62} 28q{-d*4} 40 {-d*58} 34z", N)) + head(F, 136, 106, 88) + face(134, "#1f6f8f", dx=50, mouth=False) + el(180, 178, 32, 24, "#ffeeb4", 6) + pa("M166 180q14 12 28 0", w=5) + "".join(f'<circle cx="{x}" cy="{y}" r="6" fill="#fff" opacity=".8"/>' for x, y in ((120, 84), (140, 72), (240, 84))) + pa("M52 250v-54l34 -10v52", w=7) + el(42, 252, 13, 10, "#7b61ff", 5) + el(76, 240, 13, 10, "#7b61ff", 5)
def cotton():
    W, F = g("#ffffff", "#d5e4fa"), g("#ffe6d2", "#eebd9f")
    puff = lambda P, f: "".join(el(x, y, r, r, f, 14) for x, y, r in P) + "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{f}"/>' for x, y, r in P)
    return two(lambda d: el(180+d*36, 332, 20, 20, "#7a5c68")) + puff([(120, 264, 44), (240, 264, 44), (150, 298, 40), (210, 298, 40), (180, 262, 58)], W) + two(lambda d: el(180+d*110, 128, 38, 20, F, 7, d*22)) + puff([(104, 96, 40), (256, 96, 40), (140, 62, 44), (220, 62, 44), (180, 50, 42)], W) + el(180, 144, 92, 82, F) + puff([(134, 84, 26), (180, 72, 30), (226, 84, 26)], W) + face(142, "#3f6fc0", dx=42) + nose(168, "#d98a86") + pa("M104 226q76 40 152 0", w=16) + pa("M104 226q76 40 152 0", w=7, s="#ff86ad") + el(180, 256, 20, 20, "#ffd45c") + pa("M170 258h20", w=4) + pa("M66 226q-16 -34 18 -40q34 6 18 40q14 4 0 14h-36q-14 -8 0 -14z", "none", 0)
def sky():
    W, B = g("#ffffff", "#d3def0"), g("#6fa8f0", "#2f62ba")
    return two(lambda d: pa(f"M{180+d*22} 300v34l{d*18} 6", w=16) + pa(f"M{180+d*22} 300v34l{d*18} 6", w=7, s="#ff8a3c")) + body(W, 262, 80, 62) + two(lambda d: pa(f"M{180+d*68} 228q{d*62} 10 {d*66} 74q{-d*30} 4 {-d*62} -10z", W) + pa(f"M{180+d*128} 278q{d*8} 12 {d*6} 24q{-d*18} 4 {-d*36} -4z", "#3b3350", 5)) + head(W, 142, 104, 92) + face(142, "#2f62ba", dx=54, mouth=False) + pa("M146 162q34 -16 68 0q-6 64 -34 86q-28 -22 -34 -86z", g("#ffc45c", "#f0772c")) + pa("M152 176q28 12 56 0", w=5) + pa("M84 84q96 -66 192 0l-8 22q-88 -36 -176 0z", B) + pa("M80 102q100 -44 200 0q-14 24 -60 12q-80 -16 -140 -12z", "#254c94") + el(180, 72, 17, 17, "#ffd45c", 5) + pa("M106 222l126 76", w=16) + pa("M106 222l126 76", w=7, s="#b57b45") + pa("M206 262h84v56h-84z", g("#d69a5c", "#97602e")) + pa("M206 264l42 30 42 -30", w=6) + pa("M222 262v-22h44v22", "#fff", 5)
def biscuit():
    F, H = g("#e8e2ee", "#a69bb8"), "#fff"
    return pa("M244 318q70 20 82 -34", w=15) + pa("M244 318q70 20 82 -34", w=6, s="#ffb0c0") + feet("#ffc4cc") + body(g("#fffdf6", "#f3dfc4")) + pa("M134 240h92l10 74q-56 22 -112 0z", g("#ff9dbb", "#ee5f92")) + "".join(f'<circle cx="{x}" cy="{y}" r="6" fill="#fff"/>' for x, y in ((156, 270), (204, 270), (180, 292), (146, 304), (214, 304))) + two(lambda d: el(180+d*98, 78, 52, 52, F) + el(180+d*98, 80, 32, 32, "#ffc4d0", 4)) + head(F) + face(150) + nose(174, "#ff7f98") + arm(-1, F, 82, 262, -20) + arm(1, F, 82, 262, -20) + el(276, 232, 38, 38, g("#f2bd74", "#c07a34")) + "".join(f'<ellipse cx="{x}" cy="{y}" rx="7" ry="6" fill="#5a2f1a"/>' for x, y in ((264, 220), (288, 226), (270, 246), (290, 246))) + pa("M122 72q-34 -20 -8 -48q12 -14 34 -6q30 -26 60 0q26 -8 36 10q18 30 -10 46z", H) + pa("M124 70q56 -16 110 2v20q-54 -16 -110 0z", "#ffd0dc")
def poppy():
    S, F = g("#a8785a", "#5f3a2c"), g("#ffe8cc", "#eebd8a")
    import math
    sp = "M" + "L".join(f"{180+math.cos(a*math.pi/15)*(172 if a%2 else 134):.0f} {176+math.sin(a*math.pi/15)*(160 if a%2 else 126):.0f}" for a in range(30)) + "z"
    C = ["#ff86ad", "#5fc9f3", "#ffd45c", "#7ddc9a", "#b79aff"]
    return pa(sp, S) + "".join(el(180+math.cos(a)*138, 172+math.sin(a)*126, 15, 15, C[i % 5], 5) for i, a in enumerate([-2.9, -2.45, -2, -1.57, -1.14, -.7, -.25])) + feet(F) + body(F, 280, 66, 58) + two(lambda d: el(180+d*78, 84, 24, 24, F)) + el(180, 150, 100, 84, F) + pa("M92 118q30 -52 88 -46q58 -6 88 46q-40 -26 -88 -20q-48 -6 -88 20z", S, 5) + face(150, "#5a2f1a") + nose(174) + arm(-1, F, 66, 272, 30) + arm(1, F, 66, 272, 30) + pa("M262 330v-66", w=15) + pa("M262 330v-66", w=6, s="#fff") + el(262, 240, 36, 36, "#ff86ad") + pa("M262 240q12 -8 14 6q-6 20 -28 8q-14 -26 16 -36q30 0 24 34", w=6, s="#fff")
def leo():
    M, F, A = g("#ffa14a", "#c8571c"), g("#ffe08a", "#eda53a"), g("#f2f6fb", "#94a5bd")
    import math
    mane = "".join(el(180+math.cos(i*math.pi/7)*112, 142+math.sin(i*math.pi/7)*102, 34, 34, M) for i in range(14))
    return pa("M240 316q76 10 78 -52", w=16) + pa("M240 316q76 10 78 -52", w=7, s="#eda53a") + el(322, 256, 18, 22, M) + pa("M120 230q-34 60 -24 98h168q10 -38 -24 -98z", g("#f0506e", "#a51f45")) + feet(A) + body(A) + star(180, 286, 26, "#ffd45c") + arm(-1, A) + arm(1, A) + mane + el(180, 142, 108, 98, M, 0) + two(lambda d: el(180+d*82, 74, 26, 26, F)) + head(F, 146, 92, 82) + face(144, "#8a4a12", dx=42) + el(180, 172, 26, 15, "#fff3cf", 0) + nose(168, "#8a3f2c") + pa("M160 178q20 12 40 0", w=5) + pa("M70 330l0 -128", w=12) + pa("M70 210l-14 -96 14 -34 14 34z", A) + pa("M40 212h60", w=16) + pa("M42 212h56", w=6, s="#ffd45c")
def ribbit():
    F, B = g("#a9ec7c", "#4aa84c"), "#f2ffd4"
    return pa("M118 226q-46 60 -36 106h196q10 -46 -36 -106z", g("#a07cf0", "#5a3bb0")) + feet(F, 336, 46) + body(F) + el(180, 288, 48, 46, B, 4) + arm(-1, F) + arm(1, F) + pa("M104 222q76 44 152 0l6 26q-82 42 -164 0z", "#fff") + two(lambda d: el(180+d*62, 84, 42, 42, F)) + el(180, 156, 122, 84, F) + el(180, 200, 84, 32, B, 0) + two(lambda d: f'<circle cx="{180+d*62}" cy="86" r="27" fill="#fff" stroke="{K}" stroke-width="5"/><circle cx="{180+d*58}" cy="90" r="18" fill="{K}"/><circle cx="{180+d*58-6}" cy="83" r="7" fill="#fff"/><ellipse cx="{180+d*88}" cy="160" rx="20" ry="13" fill="#ff9bb0"/>') + pa("M112 156q68 54 136 0q-8 60 -68 60t-68 -60z", "#8a2f45") + el(180, 202, 28, 12, "#ff8a96", 0) + pa("M134 58l-12 -50 32 22 26 -28 26 28 32 -22 -12 50z", g("#fff0a0", "#f5b52c")) + el(180, 40, 9, 9, "#ff5a7e", 4)
def bear():
    F, H, A = g("#c98d5c", "#8f5a34"), g("#ffffff", "#ffe3ec"), g("#ff9dbb", "#ee5f92")
    return two(lambda d: el(180+d*82, 66, 34, 34, F) + el(180+d*82, 68, 17, 17, "#ffc9a8", 4)) + feet(F) + body(F, 280, 82, 66) + pa("M128 236h104l16 82q-68 26 -136 0z", A) + star(180, 284, 20, "#ffd45c") + arm(-1, F, 86) + arm(1, F, 86) + head(F, 146) + pa("M112 74q-22 -44 24 -48q16 -34 60 -16q50 -8 40 38q18 22 -12 32q-56 16 -112 -6z", H) + el(180, 184, 44, 32, "#ffe3c4", 5) + face(146) + nose(170) + pa("M236 292h104l-14 26h-76z", "#8fd0ff") + el(262, 278, 20, 18, "#ff86ad", 6) + el(312, 278, 20, 18, "#ffd45c", 6)
def owl():
    F, W = g("#a98ad8", "#6b4aa8"), g("#ffffff", "#dfe9f5")
    return two(lambda d: pa(f"M{180+d*60} 66q{d*34} -46 {d*52} -44q{d*10} 40 {-d*4} 80z", F)) + feet("#ffb04a", 338, 30) + body(W, 278, 80, 68) + pa("M180 226v106", w=5) + two(lambda d: el(180+d*84, 268, 24, 48, F, 7, -d*16)) + pa("M142 226q-6 62 38 62t38 -62", w=8, s="#3b4a66") + el(180, 294, 14, 14, "#a9d8ff", 5) + head(F, 142, 112, 94) + two(lambda d: el(180+d*46, 146, 50, 50, "#fff8e4", 5)) + face(146, mouth=False, brow=False) + two(lambda d: f'<circle cx="{180+d*46}" cy="146" r="40" fill="none" stroke="#ffc93d" stroke-width="7"/>') + pa("M166 168h28l-14 24z", "#ffb04a", 5)
def pip():
    F, B = g("#5a7fc4", "#2c4683"), "#ffffff"
    return pa("M246 224q56 6 50 60q-4 44 -52 40z", g("#ffe37a", "#f0a92c")) + feet("#ffb04a", 338, 34) + body(F, 274, 84, 72) + el(180, 284, 56, 54, B, 4) + two(lambda d: el(180+d*88, 268, 18, 42, F, 7, -d*24)) + head(F, 140, 112, 98) + two(lambda d: el(180+d*40, 156, 50, 52, B, 0)) + pa("M126 128q26 -34 54 -4q28 -30 54 4", w=0) + face(146, mouth=False, brow=False) + pa("M160 168q20 -14 40 0q-6 24 -20 26q-14 -2 -20 -26z", "#ffb04a", 5) + pa("M96 70q84 -62 168 0l10 22q-94 -30 -188 0z", "#ff6f91") + pa("M58 268l44 -12 40 14 -2 50 -40 -14 -42 12z", "#fff3c9", 5) + pa("M102 256v50", w=3) + pa("M72 296q14 -20 30 -10t28 -4", w=4, s="#ee5f92")
def boo():
    F, P = g("#ffffff", "#cfd9ff"), g("#a07cf0", "#6a45c4")
    return pa("M68 176q0 -138 112 -138t112 138v132q-14 34 -38 8q-18 -22 -36 6q-18 28 -38 4q-20 24 -38 -4q-18 -28 -36 -6q-24 26 -38 -8z", F) + face(150) + pa("M118 226h124v84h-124z", P) + pa("M134 226v84", w=4) + star(196, 268, 22, "#ffd45c") + two(lambda d: el(180+d*70, 262, 22, 17, F, 6, d*18)) + pa("M208 44q10 -34 44 -28q-8 32 -44 28zM208 44q-32 -22 -44 6q18 20 44 -6z", "#ff86ad", 6)
def ruby():
    F, D, J = g("#f08a4b", "#c24f22"), "#5a2f2a", g("#ff86ad", "#b83fd0")
    return pa("M240 322q92 12 84 -74q-6 -52 -44 -40q-26 10 -10 40q12 34 -30 40z", F) + pa("M316 236l-36 14M322 272l-44 2", w=12, s="#8a3416") + two(lambda d: pa(f"M{180+d*48} 72q{d*22} -58 {d*68} -50q{d*16} 40 {-d*10} 88z", F) + el(180+d*92, 58, 15, 20, "#fff", 0, d*30)) + feet(D) + body(J, 278, 76, 64) + pa("M180 226v104", w=5) + star(144, 274, 13, "#ffd45c", 4) + star(216, 288, 13, "#ffd45c", 4) + arm(-1, J) + arm(1, J) + head(F) + two(lambda d: el(180+d*66, 164, 38, 30, "#fff3e4", 0) + el(180+d*48, 108, 20, 12, "#fff3e4", 0)) + el(180, 184, 38, 28, "#fff3e4", 0) + face(146, brow=False) + nose(168) + pa("M76 138q-4 -116 104 -116t104 116", w=17, s=K) + pa("M76 138q-4 -116 104 -116t104 116", w=7, s="#8fd0ff") + two(lambda d: el(180+d*108, 148, 20, 32, "#8fd0ff")) + pa("M262 232h36v60h-36z", "#47285c", 6) + pa("M269 241h22v38h-22z", "#a9e8ff", 0)
import sys, os, tempfile
def png(svg): # rsvg-convert ถ้ามี ไม่มีก็ใช้ sips ที่มากับ macOS
    import shutil
    if shutil.which("rsvg-convert"): return subprocess.run(["rsvg-convert"], input=svg.encode(), stdout=subprocess.PIPE, check=True).stdout
    with tempfile.TemporaryDirectory() as t:
        a, b = os.path.join(t, "a.svg"), os.path.join(t, "a.png"); open(a, "w").write(svg); subprocess.run(["sips", "-s", "format", "png", a, "--out", b], check=True, stdout=subprocess.DEVNULL); return open(b, "rb").read()
# ใส่ชื่อต่อท้ายเพื่อวาดเฉพาะตัว เช่น python3 dev/npc-art.py bear owl  (ห้าตัวหลังเป็นรูปชั่วคราว ถ้ามีรูปจริงแล้วอย่าวาดทับ)
ALL = (tao, mimi, mole, luna, crab, coco, cotton, sky, biscuit, poppy, leo, ribbit)
for f in ([globals()[x] for x in sys.argv[1:]] or ALL):
    D = []; b = f(); svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-14 -14 388 388" width="720" height="720"><defs>{"".join(D)}</defs>{b}</svg>'
    im = Image.open(io.BytesIO(png(svg))).convert("RGBA"); bb = im.getbbox(); im = im.crop(bb); s = 356 / max(im.size); im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS); o = Image.new("RGBA", (360, 360)); o.paste(im, ((360 - im.width) // 2, 358 - im.height)); o.save(f"public/img/npc-{f.__name__}.webp", quality=88, method=6)
