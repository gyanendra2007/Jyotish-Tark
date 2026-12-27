#!/usr/bin/env python3
"""The installable app (home screen icon, no store): python3 tools/app/build.py
   makes images/app/*.png from logo-500.png and app-hi / app-en / app-bn .webmanifest. The rest: jt-app.js (install button), sw.js + offline.html."""
import json, os
from PIL import Image
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); os.chdir(R); os.makedirs("images/app", exist_ok=True)
L = Image.open("tools/app/logo-500.png").convert("RGBA"); L = L.crop(L.getchannel("A").getbbox() if L.getchannel("A").getextrema()[0] < 255 else None)
def icon(size, share, name):
    im = Image.new("RGB", (size, size), "#FFFFFF"); k = size * share / max(L.size); g = L.resize((round(L.width * k), round(L.height * k)), Image.LANCZOS)
    im.paste(g, ((size - g.width) // 2, (size - g.height) // 2), g); im.quantize(128, method=Image.MEDIANCUT).save("images/app/" + name)
icon(192, .94, "icon-192.png"); icon(512, .94, "icon-512.png"); icon(512, .84, "icon-mask-512.png"); icon(180, .9, "icon-180.png")
W = {"hi": ("ज्योतिष तर्क", "मुफ़्त कुंडली, राशिफल, पंचांग, टैरो और ज्योतिष एक्सपर्ट से उत्तर।", "/?lang=hi&src=app", (("मुफ़्त कुंडली", "/kundali-form.html"), ("आज का राशिफल", "/rashifal.html"), ("आज का पंचांग", "/panchang.html"), ("मुफ़्त टैरो", "/tarot.html"))),
     "en": ("Jyotish Tark", "Free kundali, horoscope, panchang, tarot and answers from our Jyotish Experts.", "/en/?src=app", (("Free kundali", "/en/kundali-form.html"), ("Today's horoscope", "/en/rashifal.html"), ("Today's panchang", "/en/panchang.html"), ("Free tarot", "/en/tarot.html"))),
     "bn": ("জ্যোতিষ তর্ক", "বিনামূল্যে কুণ্ডলী, রাশিফল, পঞ্জিকা, ট্যারো ও জ্যোতিষ এক্সপার্টের উত্তর।", "/bn/?src=app", (("বিনামূল্যে কুণ্ডলী", "/bn/kundali.html"), ("আজকের রাশিফল", "/bn/rashifal.html"), ("আজকের পঞ্জিকা", "/bn/panjika.html"), ("বিনামূল্যে ট্যারো", "/bn/tarot.html")))}
for l, (n, d, s, sc) in W.items():
    for _, u in sc: assert os.path.exists(u[1:]), u
    json.dump({"id": "/", "name": n, "short_name": n, "description": d, "lang": l, "dir": "ltr", "start_url": s, "scope": "/", "display": "standalone", "orientation": "portrait-primary", "background_color": "#FBF6EC", "theme_color": "#FBF6EC", "categories": ["lifestyle"],
        "icons": [{"src": f"/images/app/icon-{x}.png", "sizes": f"{x}x{x}", "type": "image/png", "purpose": "any"} for x in (192, 512)] + [{"src": "/images/app/icon-mask-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable"}],
        "shortcuts": [{"name": a, "url": u + "?src=app", "icons": [{"src": "/images/app/icon-192.png", "sizes": "192x192", "type": "image/png"}]} for a, u in sc]}, open(f"app-{l}.webmanifest", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print("ok")
