# يولّد أيقونات وشاشة افتتاح الأندرويد من أيقونة الموقع نفسها (icons/icon-512.png).
# الملفات بتتحفظ في android-res/ والوركفلو بينسخها فوق res/ بتاع مشروع Capacitor
# بعد ما بيتولّد، عشان الأيقونة تبقى أيقونة الموقع مش أيقونة Capacitor الافتراضية.
from PIL import Image, ImageDraw
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))  # مجلد الموقع
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "android-res")
BG = (5, 7, 6)
DENS = {"mdpi": 1, "hdpi": 1.5, "xhdpi": 2, "xxhdpi": 3, "xxxhdpi": 4}

def load_icon():
    return Image.open(os.path.join(ROOT, "icons/icon-512.png")).convert("RGB")

def slice_rgba():
    im = Image.open(os.path.join(ROOT, "icons/icon-maskable-512.png")).convert("RGB")
    a = im.load()
    out = Image.new("RGBA", im.size)
    o = out.load()
    for y in range(im.height):
        for x in range(im.width):
            r, g, b = a[x, y]
            o[x, y] = (r, g, b, 0 if max(r, g, b) < 40 else 255)
    return out.crop(out.getbbox())

icon = load_icon()
sl = slice_rgba()

def save(img, *parts):
    p = os.path.join(OUT, *parts)
    os.makedirs(os.path.dirname(p), exist_ok=True)
    img.save(p, optimize=True)

# 1) أيقونة عادية (مربعة) + مستديرة
for name, mult in DENS.items():
    size = int(48 * mult)
    sq = icon.resize((size, size), Image.LANCZOS).convert("RGBA")
    save(sq, "mipmap-" + name, "ic_launcher.png")
    mask = Image.new("L", (size * 4, size * 4), 0)
    ImageDraw.Draw(mask).ellipse((0, 0, size * 4 - 1, size * 4 - 1), fill=255)
    mask = mask.resize((size, size), Image.LANCZOS)
    rnd = sq.copy()
    rnd.putalpha(mask)
    save(rnd, "mipmap-" + name, "ic_launcher_round.png")
    # 2) الأيقونة التكيفية: القطعة لوحدها على خلفية شفافة، جوّه المنطقة الآمنة (66%)
    fg_size = int(108 * mult)
    fg = Image.new("RGBA", (fg_size, fg_size), (0, 0, 0, 0))
    s = sl.copy()
    s.thumbnail((int(fg_size * 0.55), int(fg_size * 0.55)), Image.LANCZOS)
    fg.paste(s, ((fg_size - s.width) // 2, (fg_size - s.height) // 2), s)
    save(fg, "mipmap-" + name, "ic_launcher_foreground.png")

# 3) شاشة الافتتاح: نفس مقاسات قوالب Capacitor
SPLASH = {
    "drawable": (480, 320),
    "drawable-land-mdpi": (480, 320), "drawable-land-hdpi": (800, 480),
    "drawable-land-xhdpi": (1280, 720), "drawable-land-xxhdpi": (1600, 960),
    "drawable-land-xxxhdpi": (1920, 1280),
    "drawable-port-mdpi": (320, 480), "drawable-port-hdpi": (480, 800),
    "drawable-port-xhdpi": (720, 1280), "drawable-port-xxhdpi": (960, 1600),
    "drawable-port-xxxhdpi": (1280, 1920),
}
for folder, (w, h) in SPLASH.items():
    page = Image.new("RGB", (w, h), BG)
    target = int(min(w, h) * 0.34)
    s = sl.copy()
    s.thumbnail((target, target), Image.LANCZOS)
    page.paste(s, ((w - s.width) // 2, (h - s.height) // 2), s)
    save(page, folder, "splash.png")

# 4) لون خلفية الأيقونة التكيفية = خلفية الموقع
save_color = os.path.join(OUT, "values")
os.makedirs(save_color, exist_ok=True)
with open(os.path.join(save_color, "ic_launcher_background.xml"), "w") as f:
    f.write('<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">#050706</color>\n</resources>\n')
print("android-res done")
