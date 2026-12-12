# يولّد شاشات الافتتاح بتاعة آيفون (apple-touch-startup-image) من أيقونة الموقع:
# نفس خلفية التطبيق #050706 وقطعة البيتزا في النص.
from PIL import Image
import os

BG = (5, 7, 6)
SRC = "icons/icon-maskable-512.png"
OUT = "icons/splash"

SIZES = [
    ("iphone-16-pro-max", 440, 956, 3),
    ("iphone-16-pro", 402, 874, 3),
    ("iphone-15-pro-max", 430, 932, 3),
    ("iphone-15-pro", 393, 852, 3),
    ("iphone-13-14", 390, 844, 3),
    ("iphone-12-pro-max", 428, 926, 3),
    ("iphone-x-xs-11pro", 375, 812, 3),
    ("iphone-xs-max-11promax", 414, 896, 3),
    ("iphone-xr-11", 414, 896, 2),
    ("iphone-8-plus", 414, 736, 3),
    ("iphone-se-8", 375, 667, 2),
]

def slice_rgba():
    im = Image.open(SRC).convert("RGB")
    a = im.load()
    w, h = im.size
    out = Image.new("RGBA", (w, h))
    o = out.load()
    for y in range(h):
        for x in range(w):
            r, g, b = a[x, y]
            alpha = 0 if max(r, g, b) < 40 else 255
            o[x, y] = (r, g, b, alpha)
    box = out.getbbox()
    return out.crop(box)

os.makedirs(OUT, exist_ok=True)
slice_img = slice_rgba()
for name, cw, ch, dpr in SIZES:
    w, h = cw * dpr, ch * dpr
    page = Image.new("RGB", (w, h), BG)
    target = int(min(w, h) * 0.26)
    s = slice_img.copy()
    s.thumbnail((target, target), Image.LANCZOS)
    page.paste(s, ((w - s.width) // 2, (h - s.height) // 2), s)
    page.save(os.path.join(OUT, name + ".png"), optimize=True)
    print(name, w, h)
