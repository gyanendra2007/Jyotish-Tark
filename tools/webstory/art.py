"""One-time art for the daily rashifal Web Stories: 12 rashi backgrounds (720x1280), a cover background and
the story poster (640x853, plus 640x640 square). Rendered with headless Chromium so Devanagari is shaped
correctly. Run: python3 tools/webstory/art.py  (needs playwright). Output: stories/img/."""
import asyncio, os
from playwright.async_api import async_playwright
OUT = os.path.join(os.path.dirname(__file__), "..", "..", "stories", "img")
GLYPH = "♈♉♊♋♌♍♎♏♐♑♒♓"
NAME = ["मेष", "वृषभ", "मिथुन", "कर्क", "सिंह", "कन्या", "तुला", "वृश्चिक", "धनु", "मकर", "कुंभ", "मीन"]
# element tints: fire, earth, air, water
TINT = ["#7A1F1F", "#3F5A2A", "#2E4A7A", "#1F4E5F"]
BASE = """<html><head><style>
@font-face{font-family:Deva;src:url('file:///root/.fonts/NotoSerifDevanagari.ttf')}
html,body{margin:0;width:%dpx;height:%dpx;overflow:hidden}
body{background:radial-gradient(120%% 80%% at 50%% 30%%,%s 0%%,#1a0d07 70%%);font-family:Deva,serif;color:#F5D98B;position:relative}
.st{position:absolute;border-radius:50%%;background:#fff}
.ring{position:absolute;left:50%%;top:%dpx;transform:translateX(-50%%);width:%dpx;height:%dpx;border-radius:50%%;
 border:3px solid rgba(245,217,139,.85);box-shadow:0 0 60px rgba(245,217,139,.35),inset 0 0 50px rgba(245,217,139,.2);display:flex;align-items:center;justify-content:center}
.ring:before{content:"";position:absolute;inset:18px;border-radius:50%%;border:1px dashed rgba(245,217,139,.55)}
.g{font-family:'DejaVu Sans',sans-serif;font-size:%dpx;line-height:1;color:#F5D98B;text-shadow:0 0 30px rgba(245,217,139,.6)}
.t{position:absolute;left:0;right:0;text-align:center}
</style></head><body>%s</body></html>"""
def stars(w, h, n, seed):
    import random; r = random.Random(seed); out = []
    for _ in range(n):
        s = r.choice([1, 1, 1, 2, 2, 3]); out.append('<i class="st" style="left:%dpx;top:%dpx;width:%dpx;height:%dpx;opacity:%.2f"></i>' % (r.randint(0, w), r.randint(0, h), s, s, r.uniform(.3, .9)))
    return "".join(out)
async def shot(page, html, w, h, path):
    await page.set_viewport_size({"width": w, "height": h}); await page.set_content(html); await page.wait_for_timeout(250)
    await page.screenshot(path=path, type="jpeg", quality=82)
async def main():
    os.makedirs(OUT, exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page()
        for i in range(12):
            body = stars(720, 1280, 140, i) + '<div class="ring"><span class="g">%s</span></div>' % GLYPH[i]
            await shot(pg, BASE % (720, 1280, TINT[i % 4], 170, 360, 360, 210, body), 720, 1280, os.path.join(OUT, "rashi-%02d.jpg" % (i + 1)))
        wheel = "".join('<span class="g" style="position:absolute;font-size:44px;left:calc(50%% + %dpx);top:%dpx">%s</span>' % (
            int(230 * __import__("math").sin(k * 0.5236)) - 22, 470 - int(230 * __import__("math").cos(k * 0.5236)) - 22, GLYPH[k]) for k in range(12))
        cover = stars(720, 1280, 180, 99) + wheel + '<div class="ring" style="top:330px;width:280px;height:280px"><span class="g" style="font-size:120px">☾</span></div>'
        await shot(pg, BASE % (720, 1280, "#7A1F1F", 0, 0, 0, 0, cover), 720, 1280, os.path.join(OUT, "cover.jpg"))
        for (w, h, name) in [(640, 853, "poster.jpg"), (640, 640, "poster-square.jpg")]:
            cy = int(h * 0.36)
            wheel = "".join('<span class="g" style="position:absolute;font-size:30px;left:calc(50%% + %dpx);top:%dpx">%s</span>' % (
                int(150 * __import__("math").sin(k * 0.5236)) - 15, cy - int(150 * __import__("math").cos(k * 0.5236)) - 15, GLYPH[k]) for k in range(12))
            body = stars(w, h, 90, 7) + wheel + '<div class="ring" style="top:%dpx;width:170px;height:170px"><span class="g" style="font-size:80px">☾</span></div>' % (cy - 85 + 15) + \
                '<div class="t" style="top:%dpx;font-size:62px;font-weight:800">आज का राशिफल</div><div class="t" style="top:%dpx;font-size:28px;color:#fff;opacity:.9">12 राशियाँ · ज्योतिष तर्क</div>' % (int(h * .64), int(h * .64) + 92)
            await shot(pg, BASE % (w, h, "#7A1F1F", 0, 0, 0, 0, body), w, h, os.path.join(OUT, name))
        await b.close()
if not os.environ.get("EVENTS_ONLY"):
    asyncio.run(main())

# ---------- festival / transit / eclipse art (added 23 Dec 2026) ----------
import json, subprocess, math
THEME = {"festival": ("#B4531A", "🪔"), "gochar": ("#1F3A6B", "♄"), "grahan": ("#2A1A3F", "●")}
def ev_bg(kind):
    col, sym = THEME[kind]
    if kind == "grahan":
        mid = '<div style="position:absolute;left:50%;top:330px;transform:translateX(-50%);width:300px;height:300px;border-radius:50%;background:#0b0610;box-shadow:0 0 0 6px rgba(255,214,120,.9),0 0 90px 30px rgba(255,190,90,.55)"></div>'
    elif kind == "gochar":
        mid = '<div class="ring" style="top:300px;width:380px;height:380px"><span class="g" style="font-size:190px">♃</span></div><div style="position:absolute;left:50%;top:470px;transform:translateX(-50%) rotate(-18deg);width:560px;height:90px;border-radius:50%;border:3px solid rgba(245,217,139,.6)"></div>'
    else:
        mid = '<div class="ring" style="top:300px;width:360px;height:360px"><span style="font-size:170px">🪔</span></div>'
    return stars(720, 1280, 150, len(kind)) + mid, col
async def ev_art(pg, events):
    for kind in THEME:
        body, col = ev_bg(kind)
        await shot(pg, BASE % (720, 1280, col, 0, 0, 0, 0, body), 720, 1280, os.path.join(OUT, "ev-%s.jpg" % kind))
    for e in events:
        col, sym = THEME[e["kind"]]
        for (w, h, suf) in [(640, 853, ""), (640, 640, "-sq")]:
            fs = 54 if len(e["title"]) < 16 else 44
            body = stars(w, h, 80, len(e["id"])) + \
                ('<div class="ring" style="top:%dpx;width:170px;height:170px"><span style="font-size:84px">%s</span></div>' % (int(h * .12), "🪔" if e["kind"] == "festival" else ("🌑" if e["kind"] == "grahan" else "♄"))) + \
                '<div class="t" style="top:%dpx;font-size:%dpx;font-weight:800;padding:0 26px;line-height:1.2">%s</div><div class="t" style="top:%dpx;font-size:28px;color:#fff;opacity:.92">%s</div><div class="t" style="top:%dpx;font-size:22px;color:#F5D98B">ज्योतिष तर्क</div>' % (
                    int(h * .46), fs, e["title"], int(h * .46) + (fs * 2 + 34 if len(e["title"]) > 22 else fs + 30), e["sub"], h - 60)
            await shot(pg, BASE % (w, h, col, 0, 0, 0, 0, body), w, h, os.path.join(OUT, "p-%s%s.jpg" % (e["id"], suf)))
async def events_main():
    evs = json.loads(subprocess.check_output(["node", os.path.join(os.path.dirname(__file__), "make.js"), "--list-events"], env=dict(os.environ)))
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page()
        await ev_art(pg, evs); await b.close()
    print(len(evs), "event posters")
if __name__ == "__main__" and os.environ.get("EVENTS_ONLY"):
    asyncio.run(events_main())
