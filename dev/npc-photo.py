# แปลงรูปตัวละครพื้นใส (เช่นจาก ChatGPT) เป็นรูปในเกม: python3 dev/npc-photo.py <โฟลเดอร์ที่มี bear.png owl.png ...>
import sys, pathlib
from PIL import Image
for f in sorted(pathlib.Path(sys.argv[1]).glob("*.png")):
    im = Image.open(f).convert("RGBA"); a = im.getchannel("A"); assert a.getextrema()[0] == 0, f"{f.name}: พื้นหลังไม่ใส"
    im = im.crop(a.point(lambda v: 255 if v > 24 else 0).getbbox()); s = 356 / max(im.size); im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    o = Image.new("RGBA", (360, 360)); o.paste(im, ((360 - im.width) // 2, 358 - im.height)); o.save(f"public/img/npc-{f.stem}.webp", quality=88, method=6); print(f.stem, o.size)
