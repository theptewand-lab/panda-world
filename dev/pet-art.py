# วาดสัตว์เลี้ยง 12 ตัวเป็น webp: python3 dev/pet-art.py (ใช้ตัวช่วยวาดจาก npc-art.py ต้องมี Pillow)
import subprocess, io, os, sys
from PIL import Image
D = []; src = open(os.path.join(os.path.dirname(__file__), "npc-art.py"), encoding="utf-8").read(); exec(src[:src.index("def tao():")]); exec(src[src.index("import sys, os, tempfile"):src.index("# ใส่ชื่อต่อท้าย")])
def paws(f, y=318, dx=34): return two(lambda d: el(180+d*dx, y, 26, 18, f))
def base(f, belly): return el(180, 272, 72, 56, f) + el(180, 284, 42, 38, belly, 0)
def hd(f, y=160, rx=118, ry=100): return el(180, y, rx, ry, f)
def cat_mouth(y=196): return pa(f"M160 {y}q10 14 20 0q10 14 20 0", w=6)
def chick():
    F, O = g("#fff3a0", "#ffc83c"), "#ff9a3c"
    return two(lambda d: pa(f"M{180+d*26} 318v18M{180+d*26} 336l-14 6M{180+d*26} 336l14 6", w=8, s="#e07818")) + el(180, 200, 124, 122, F) + two(lambda d: pa(f"M{180+d*112} 200q{d*46} 16 {d*20} 64q{-d*36} 2 {-d*40} -30z", F)) + pa("M170 84q-22 -40 8 -56q4 20 12 24q4 -26 28 -22q-4 34 -26 54z", F) + face(176, "#5a2f1a", mouth=False) + pa("M156 200q24 -16 48 0q-10 28 -24 28t-24 -28z", O, 6)
def kitty():
    F, B, S = g("#ffc58a", "#f08a3c"), "#fff2df", "#c9601c"
    return pa("M238 300q84 6 74 -76q-4 -24 -26 -18q-16 8 -4 28q8 36 -48 34z", F) + base(F, B) + paws(B) + two(lambda d: pa(f"M{180+d*40} 86q{d*22} -56 {d*62} -58q{d*20} 48 {d*4} 98z", F) + pa(f"M{180+d*62} 74q{d*12} -24 {d*30} -26q{d*8} 22 {d*2} 46z", "#ffc0c8", 0)) + hd(F) + pa("M180 64v30M156 68v22M204 68v22", w=9, s=S) + el(180, 200, 52, 34, B, 0) + face(160, "#3f8f5a", mouth=False) + nose(188, "#e8607c") + cat_mouth()
def pup():
    F, E, B = g("#fff0d8", "#eac9a0"), g("#a8714a", "#7a4a2c"), "#ffffff"
    return pa("M246 290q50 -8 52 -56q-30 -4 -58 26z", F) + base(F, B) + paws(B) + hd(F) + el(228, 154, 46, 50, "#c99468", 0) + two(lambda d: pa(f"M{180+d*70} 84q{d*76} -22 {d*70} 76q{-d*8} 44 {-d*38} 28q{-d*14} -52 {-d*32} -104z", E)) + el(180, 200, 50, 34, B, 0) + face(160, "#5a2f1a", mouth=False) + nose(186) + pa("M160 200q20 14 40 0q-2 34 -20 34t-20 -34z", "#ff8a96", 5) + pa("M118 250q62 32 124 0l2 18q-64 32 -128 0z", "#4aa3f0", 6) + el(180, 284, 13, 13, "#ffd45c", 5)
def bunny():
    F, P = g("#ffffff", "#eadcf4"), "#ffb7d2"
    return two(lambda d: pa(f"M{180+d*24} 92q{-d*10} -84 {d*24} -86q{d*48} 4 {d*30} 100z", F) + pa(f"M{180+d*38} 84q{-d*2} -56 {d*14} -58q{d*20} 6 {d*10} 62z", P, 0)) + base(F, "#fff") + paws(F) + hd(F, 166, 112, 92) + face(166, "#b0406e", mouth=False) + nose(190, "#ff7ea6") + cat_mouth(198) + pa("M236 296l44 -40q14 4 10 18l-46 34z", "#ff9a3c", 6) + pa("M280 256q0 -26 16 -30q2 14 -4 26q14 -10 26 -4q-6 16 -28 16z", "#6cc05a", 5)
def jelly():
    F = g("#b8f7e4", "#3fc6a8")
    return pa("M52 286q-10 -196 128 -200q138 4 128 200q-4 42 -44 40q-22 -2 -42 -14q-42 20 -84 0q-20 12 -42 14q-40 2 -44 -40z", F) + pa("M96 176q12 -46 52 -58", w=15, s="#ffffff") + el(92, 204, 7, 9, "#fff", 0) + face(206, "#1f7a68") + pa("M180 86q-4 -30 14 -46", w=8) + el(198, 34, 15, 15, "#ffd45c", 6) + el(250, 280, 9, 9, "#ffffff", 0) + el(118, 290, 6, 6, "#ffffff", 0)
def piggy():
    F = g("#ffd0dc", "#ff93b2")
    return pa("M250 280q40 -2 34 -26q-20 -8 -20 10q8 20 38 4", w=8) + base(F, "#ffe6ec") + paws("#e8708f") + two(lambda d: pa(f"M{180+d*46} 82q{d*14} -46 {d*70} -40q{d*6} 40 {-d*14} 78z", F)) + hd(F) + face(156, "#6b2a44", mouth=False) + el(180, 194, 38, 26, g("#ffb0c6", "#f0708f"), 6) + two(lambda d: el(180+d*13, 194, 6, 10, K, 0)) + pa("M164 230q16 12 32 0", w=6)
def fox():
    F, B, R = g("#ff9a5c", "#e04a28"), "#fff4e4", g("#ffe37a", "#ff7a2c")
    return pa("M236 306q96 12 92 -78q0 -30 -22 -56q-2 26 -20 34q2 -26 -14 -40q-6 40 -28 62q-14 30 -8 78z", R) + base(F, B) + paws("#5a2430") + two(lambda d: pa(f"M{180+d*36} 90q{d*18} -76 {d*68} -80q{d*28} 60 {d*4} 116z", F) + pa(f"M{180+d*62} 70q{d*10} -34 {d*34} -40q{d*12} 32 {d*2} 60z", "#5a2430", 0)) + hd(F) + pa("M66 176q56 -4 80 26q34 -26 68 0q24 -30 80 -26q-10 76 -114 84q-104 -8 -114 -84z", B, 0) + face(162, "#c2541a", mouth=False) + nose(192) + cat_mouth(202) + pa("M180 58q-18 -16 0 -42q20 26 0 42z", "#ffd45c", 5)
def penguin():
    F, B = g("#8fd0ff", "#3f7fd8"), "#ffffff"
    return two(lambda d: el(180+d*34, 326, 30, 14, "#ffb04a")) + el(180, 210, 120, 118, F) + two(lambda d: el(180+d*118, 240, 20, 46, F, 7, -d*28)) + el(180, 246, 82, 76, B, 0) + two(lambda d: el(180+d*42, 172, 52, 52, B, 0)) + face(172, "#2f62ba", mouth=False) + pa("M160 194q20 -14 40 0q-8 24 -20 24t-20 -24z", "#ffb04a", 6) + pa("M76 118q8 -88 104 -90q96 2 104 90q-104 -30 -208 0z", g("#ffffff", "#ffb7d2")) + pa("M66 122q114 -36 228 0", w=30) + pa("M68 122q112 -34 224 0", w=17, s="#ff7ea6") + el(180, 28, 24, 24, "#fff")
def axo():
    F, G = g("#ffe3f1", "#ff9cc8"), g("#c9a2ff", "#8a4fe0")
    gill = lambda d: "".join(pa(f"M{180+d*98} {150+i*26}q{d*30} {-30+i*18} {d*66} {-34+i*30}q{d*4} 22 {-d*18} 26q{-d*20} 12 {-d*48} 24z", G, 6) for i in range(3))
    return pa("M236 296q70 14 86 -52q-46 -8 -92 18z", G) + base(F, "#fff4fa") + paws(F) + two(gill) + hd(F, 160, 116, 92) + face(156, "#6a35b0", dx=54, mouth=False) + pa("M150 186q30 26 60 0", w=7) + "".join(el(x, y, 6, 6, "#ff7ea6", 0) for x, y in ((166, 92), (190, 84), (212, 94))) + star(180, 286, 20, "#ffd45c", 5)
def starry():
    F = g("#fff6b8", "#ffb52c")
    return pa("M180 14q20 4 34 44q10 34 36 40q56 0 84 14q8 20 -34 56q-28 24 -22 50q18 60 4 88q-22 10 -66 -20q-36 -24 -72 0q-44 30 -66 20q-14 -28 4 -88q6 -26 -22 -50q-42 -36 -34 -56q28 -14 84 -14q26 -6 36 -40q14 -40 34 -44z", F) + pa("M146 74q8 -22 20 -34", w=11, s="#fff") + face(168, "#a0521a", dx=44) + pa("M52 280q-14 34 -34 44M308 280q14 34 34 44M180 300v40", w=9, s="#ffd45c") + star(48, 66, 18, "#b79aff", 5) + star(316, 60, 14, "#5fc9f3", 5)
def unicorn():
    F, M, N = g("#ffffff", "#e6dcfb"), g("#ff9fd0", "#b56cf0"), g("#8fe0ff", "#5f8ff0")
    return pa("M240 296q90 20 84 -74q-24 0 -30 22q-10 -22 -34 -16q10 30 -26 38z", M) + base(F, "#fff") + paws("#b56cf0") + two(lambda d: pa(f"M{180+d*60} 88q{d*8} -50 {d*48} -56q{d*18} 40 {-d*2} 82z", F) + pa(f"M{180+d*74} 78q{d*6} -26 {d*24} -30q{d*8} 22 {d*0} 42z", "#ffc4e4", 0)) + pa("M84 104q-52 40 -40 128q30 22 50 -8q22 -50 6 -104z", N) + hd(F, 164, 110, 94) + pa("M96 128q-6 -70 74 -70q62 -4 84 30q-46 -6 -66 24q-26 -14 -46 14q-22 -10 -46 2z", M) + pa("M160 68l20 -66 22 64q-20 12 -42 2z", g("#fff0a0", "#ffb52c"), 7) + pa("M170 46l22 -8M176 24l12 -4", w=5) + face(170, "#8a4fe0", mouth=False) + nose(196, "#e88ab8") + pa("M164 208q16 14 32 0", w=6)
def dragon():
    F, B, W = g("#ffe98a", "#f0a01c"), "#fff6d0", g("#ff9a7a", "#e0405c")
    return two(lambda d: pa(f"M{180+d*50} 246q{d*40} -84 {d*126} -74q{-d*14} 26 {-d*2} 52q{-d*26} -6 {-d*34} 22q{-d*24} -10 {-d*40} 26z", W)) + pa("M232 300q66 26 88 -28l-20 -4 26 -26 14 34q-16 74 -112 58z", F) + base(F, B) + pa("M146 270h68M142 290h76", w=4, s="#e0b050") + paws(F) + two(lambda d: pa(f"M{180+d*50} 84q{d*4} -60 {d*46} -78q{d*14} 48 {-d*2} 96z", "#fff4e0") + pa(f"M{180+d*104} 128q{d*54} -20 {d*60} 14q{-d*18} 34 {-d*58} 26z", W)) + hd(F, 160, 112, 94) + "".join(pa(f"M{x-15} {y}q15 -40 30 0z", W, 6) for x, y in ((152, 74), (180, 66), (208, 74))) + face(156, "#b0303c", mouth=False) + el(180, 202, 50, 28, B, 0) + two(lambda d: el(180+d*14, 190, 5, 6, K, 0)) + pa("M150 206q30 24 60 0", w=7) + pa("M158 212l6 14 8 -10M202 212l-6 14 -8 -10", "#fff", 4)
P12 = [chick, kitty, pup, bunny, jelly, piggy, fox, penguin, axo, starry, unicorn, dragon]
if __name__ == "__main__":
    for f in P12:
        D = []; art = f(); svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-14 -14 388 388" width="720" height="720"><defs>{"".join(D)}</defs>{art}</svg>'
        im = Image.open(io.BytesIO(png(svg))).convert("RGBA"); im = im.crop(im.getbbox()); k = 236 / max(im.size); im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
        o = Image.new("RGBA", (240, 240)); o.paste(im, ((240 - im.width) // 2, 238 - im.height)); o.save(f"public/img/pet-{f.__name__}.webp", quality=88, method=6)
