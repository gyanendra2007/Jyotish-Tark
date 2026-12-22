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
asyncio.run(main())
