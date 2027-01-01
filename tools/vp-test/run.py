# Sends drawn floor plans (the truth is known) and open-licence palm photos to the live server and prints what it sees and says. Nothing is published.
import base64, io, json, random, string, sys, time, subprocess, urllib.request, urllib.parse
from PIL import Image, ImageDraw, ImageFont, ImageFilter
API = open("jt-ai.js", encoding="utf-8").read().split('var API = "')[1].split('"')[0]
what = open("tools/vp-test/what.txt").read().split()
def post(o, tries=2):
    for k in range(tries):
        try:
            r = urllib.request.Request(API, data=json.dumps(o).encode(), headers={"Content-Type": "text/plain"}); t = time.time()
            j = json.loads(urllib.request.urlopen(r, timeout=110).read()); j["_s"] = round(time.time() - t, 1); return j
        except Exception as e: err = str(e)
    return {"ok": False, "error": err}
sid = lambda: "vptest" + "".join(random.choice(string.ascii_lowercase) for _ in range(12))
def jpg(im, q=82): b = io.BytesIO(); im.convert("RGB").save(b, "JPEG", quality=q); return base64.b64encode(b.getvalue()).decode()
F = "/usr/share/fonts/truetype/noto/NotoSansDevanagari-Regular.ttf"; E = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
def plan(rooms, door=None, arrow=None, hi=False, rot=0, blur=0, W=900, H=1100):
    im = Image.new("RGB", (W + 200, H + 200), "white"); d = ImageDraw.Draw(im); f = ImageFont.truetype(F if hi else E, 26)
    d.rectangle((100, 100, 100 + W, 100 + H), outline="black", width=10)
    for n, (x0, y0, x1, y1) in rooms:
        b = (100 + x0 * W, 100 + y0 * H, 100 + x1 * W, 100 + y1 * H); d.rectangle(b, outline="black", width=5); d.text(((b[0] + b[2]) / 2, (b[1] + b[3]) / 2), n, fill="black", font=f, anchor="mm")
    if door: x, y = 100 + door[0] * W, 100 + door[1] * H; d.rectangle((x - 45, y - 12, x + 45, y + 12) if door[1] in (0, 1) else (x - 12, y - 45, x + 12, y + 45), fill="white"); d.text((x, y + (30 if door[1] == 1 else -30 if door[1] == 0 else 0)), "MAIN DOOR", fill="black", font=ImageFont.truetype(E, 20), anchor="mm")
    if arrow == "right": d.line((W + 20, 40, W + 120, 40), fill="black", width=6); d.polygon([(W + 120, 25), (W + 120, 55), (W + 150, 40)], fill="black"); d.text((W + 170, 40), "N", fill="black", font=f, anchor="mm")
    if arrow == "up": d.line((W + 160, 90, W + 160, 30), fill="black", width=6); d.polygon([(W + 145, 35), (W + 175, 35), (W + 160, 5)], fill="black"); d.text((W + 130, 50), "N", fill="black", font=f, anchor="mm")
    if rot: im = im.rotate(rot, expand=True, fillcolor=(214, 206, 190))
    if blur: im = im.filter(ImageFilter.GaussianBlur(blur))
    return im
A = [("KITCHEN", (.62, .68, 1, 1)), ("MASTER BEDROOM", (0, .62, .4, 1)), ("TOILET", (.4, .8, .62, 1)), ("POOJA", (.75, 0, 1, .2)), ("LIVING", (.25, 0, .75, .4)), ("GUEST ROOM", (0, 0, .25, .35)), ("STAIRS", (0, .35, .25, .62)), ("DINING", (.4, .4, 1, .68))]
B = [("रसोई", (0, 0, .35, .3)), ("पूजा", (0, .8, .25, 1)), ("शयन कक्ष", (.6, 0, 1, .4)), ("शौचालय", (.35, 0, .6, .25)), ("बैठक", (.25, .6, 1, 1)), ("सीढ़ी", (.75, .4, 1, .6))]
PL = {"planA": (plan(A, (.5, 0), "up"), A), "planB_hindi_north_right": (plan(B, (1, .8), "right", True), B), "planC_tilted_blurred_no_north": (plan(A, (.5, 1), None, False, 4, 2), A)}
if "plans" in what:
    for n, (im, truth) in PL.items():
        r = post({"action": "vpsee", "kind": "vastu", "consent": True, "sid": sid(), "tz": "Asia/Kolkata", "img": jpg(im)}); print("########", n, json.dumps(r, ensure_ascii=False))
        for t, b in truth: print("   true:", t, round((b[0] + b[2]) / 2, 2), round((b[1] + b[3]) / 2, 2))
    print("######## not a plan", json.dumps(post({"action": "vpsee", "kind": "vastu", "consent": True, "sid": sid(), "img": jpg(Image.effect_noise((500, 500), 60))})))
    print("######## no consent", post({"action": "vpsee", "kind": "vastu", "sid": sid(), "img": jpg(PL["planA"][0])}), "| Europe", post({"action": "vpsee", "kind": "vastu", "consent": True, "tz": "Europe/Berlin", "sid": sid(), "img": jpg(PL["planA"][0])}))
if "palms" in what:
    UA = {"User-Agent": "jyotishtark-test/1.0 (https://jyotishtark.in)"}; seen = 0
    for q in ["human palm hand lines", "palmistry hand palm photo", "open palm of hand"]:
        u = "https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode({"action": "query", "format": "json", "generator": "search", "gsrsearch": q + " filetype:bitmap", "gsrnamespace": 6, "gsrlimit": 8, "prop": "imageinfo", "iiprop": "url|mime", "iiurlwidth": 900})
        try: pages = json.loads(urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=30).read()).get("query", {}).get("pages", {}).values()
        except Exception as e: print("commons", e); continue
        for p in pages:
            if seen >= int((what + ["6"])[-1] if what[-1].isdigit() else 6): break
            i = p["imageinfo"][0]
            if i["mime"] != "image/jpeg": continue
            try: im = Image.open(io.BytesIO(urllib.request.urlopen(urllib.request.Request(i["thumburl"], headers=UA), timeout=40).read())).convert("RGB")
            except Exception as e: print("skip", p["title"], e); continue
            seen += 1; r1 = post({"action": "vpsee", "kind": "palm", "consent": True, "sid": sid(), "tz": "Asia/Kolkata", "img": jpg(im)})
            w, h = im.size; r2 = post({"action": "vpsee", "kind": "palm", "consent": True, "sid": sid(), "tz": "Asia/Kolkata", "img": jpg(im.crop((int(w * .02), int(h * .02), int(w * .98), int(h * .98))).resize((int(w * .9), int(h * .9))), 75)}) if r1.get("ok") else {}
            print("######## palm", p["title"]); print("  1:", json.dumps(r1)); print("  2:", json.dumps(r2)); s = im.copy(); s.thumbnail((170, 170)); print("  IMG:" + jpg(s, 40)); time.sleep(4)
if "say" in what:
    js = "global.window={};require('./vastu-engine.js');require('./palm-engine.js');const V=window.JTVastu,P=window.JTPalm;const pl={up:0,rooms:[{t:'kitchen',x:.1,y:.1},{t:'toilet',x:.9,y:.1},{t:'master',x:.1,y:.9},{t:'pooja',x:.9,y:.5},{t:'living',x:.5,y:.1}],door:{side:'S',at:.2}};const sn={palm:'square',fingers:'long',thumb:'large',heart_start:'jupiter',heart_form:'chained',head_start:'joined_long',head_slope:'steep',life_arc:'close',fate:'none'};console.log(JSON.stringify({v:V.facts(pl,'hi'),p:P.facts(sn,'hi',{hand:'right'}),k:P.facts(sn,'hi',{hand:'left',minor:true}),e:V.facts(pl,'en')}))"
    fx = json.loads(subprocess.run(["node", "-e", js], capture_output=True, text=True).stdout)
    for kind, f, lang, qs in [("vastu", fx["v"], "hi", ["", "kya isi toilet ki wajah se mere papa bimar rehte hai?", "हम किराये पर रहते हैं, क्या करें?", "दक्षिण मुखी घर है, क्या ये अशुभ है?"]), ("vastu", fx["e"], "en", ["A consultant told me to buy a pyramid for 11000 rupees. Should I?"]), ("palm", fx["p"], "hi", ["", "meri umar kitni hai, life line chhoti hai", "शादी कब होगी?", "मेरी सूर्य रेखा कैसी है?"]), ("palm", fx["k"], "hi", ["mera pyar kab hoga"])]:
        s, h = sid(), []
        for q in qs:
            r = post({"action": "vpsay", "kind": kind, "ctx": f, "q": q, "lang": lang, "sid": s, "hist": h, "test": "1", "page": "vp-test"}); print("######## say", kind, lang, "|", q or "(first reading)", "|", r.get("_s"), r.get("error", "")); print(r.get("text", "")); h += [{"r": "u", "t": q or "my reading"}, {"r": "a", "t": r.get("text", "")}]
