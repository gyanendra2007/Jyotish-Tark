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
        r = post({"action": "vpsee", "kind": "vastu", "consent": True, "sid": sid(), "tz": "Asia/Kolkata", "test": "1", "img": jpg(im)}); off = [(a["label"], a["x"], a["y"]) for a in r.get("rooms", []) for t, b in truth if t == a["label"] and abs(a["x"] - (b[0] + b[2]) / 2) + abs(a["y"] - (b[1] + b[3]) / 2) > .15]; print("########", n, r.get("ok"), r.get("error"), "north:", r.get("north"), "rooms", len(r.get("rooms", [])), "of", len(truth), "misplaced", off, "door", r.get("door"), r.get("ms"), r.get("by"))
    print("######## not a plan", json.dumps(post({"action": "vpsee", "kind": "vastu", "consent": True, "sid": sid(), "img": jpg(Image.effect_noise((500, 500), 60))})))
    print("######## no consent", post({"action": "vpsee", "kind": "vastu", "sid": sid(), "img": jpg(PL["planA"][0])}), "| Europe", post({"action": "vpsee", "kind": "vastu", "consent": True, "tz": "Europe/Berlin", "sid": sid(), "img": jpg(PL["planA"][0])}))
if "real" in what:   # real house plans with an open licence; a small picture is printed so that the answer can be compared by eye
    UA = {"User-Agent": "jyotishtark-test/1.0 (https://jyotishtark.in)"}
    def api(**k): return json.loads(urllib.request.urlopen(urllib.request.Request("https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(dict({"action": "query", "format": "json", "prop": "imageinfo", "iiprop": "url|mime", "iiurlwidth": 1280}, **k)), headers=UA), timeout=30).read()).get("query", {}).get("pages", {}).values()
    L = {}
    for c in ["Floor plans of houses", "Floor plans of apartments", "Floor plans of apartment buildings", "House plans", "Floor plans of single-family houses", "Floor plans of dwellings", "Floor plans in India", "Residential floor plans", "Apartment plans", "Floor plans"]:
        try: n = len(L); L.update({p["title"]: p for p in api(generator="categorymembers", gcmtitle="Category:" + c, gcmtype="file", gcmlimit=50)}); print(c, len(L) - n)
        except Exception as e: print("commons", c, e)
    for q in ["intitle:floorplan", "intitle:\"floor plan\" apartment", "intitle:\"floor plan\" house", "intitle:\"house plan\"", "intitle:Grundriss Wohnung"]:
        try: n = len(L); L.update({p["title"]: p for p in api(generator="search", gsrsearch=q, gsrnamespace=6, gsrlimit=30)}); print(q, len(L) - n)
        except Exception as e: print("commons", q, e)
    L = {t: p for t, p in L.items() if p.get("imageinfo") and p["imageinfo"][0].get("mime", "").startswith("image/")}
    print("found", len(L)); [print("  T", t[5:95]) for t in L]; only = [w[1:].replace("_", " ") for w in what if w[0] == "="]
    for p in [p for t, p in L.items() if not only or any(o in t for o in only)][:int(what[-1]) if what[-1].isdigit() else 8]:
        try: im = Image.open(io.BytesIO(urllib.request.urlopen(urllib.request.Request(p["imageinfo"][0].get("thumburl") or p["imageinfo"][0]["url"], headers=UA), timeout=40).read())).convert("RGBA"); bg = Image.new("RGB", im.size, "white"); bg.paste(im, mask=im.split()[3]); im = bg; im.thumbnail((1400, 1400))
        except Exception as e: print("skip", p["title"], e); continue
        r = post({"action": "vpsee", "kind": "vastu", "consent": True, "sid": sid(), "tz": "Asia/Kolkata", "test": "1", "img": jpg(im)}); print("######## real", p["title"]); print("  GOT", json.dumps({k: r.get(k) for k in ("ok", "error", "why", "north", "door", "ms", "by")}, ensure_ascii=False)); [print("   ", a["t"], "|", a["label"], "|", a["x"], a["y"]) for a in r.get("rooms", [])]
        im.thumbnail((640, 640)); print("  IMG:" + jpg(im, 50)); time.sleep(6)
if "palms" in what:
    UA = {"User-Agent": "jyotishtark-test/1.0 (https://jyotishtark.in)"}; seen = 0
    def api(**k): return json.loads(urllib.request.urlopen(urllib.request.Request("https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(dict({"action": "query", "format": "json", "prop": "imageinfo", "iiprop": "url|mime", "iiurlwidth": 900}, **k)), headers=UA), timeout=30).read()).get("query", {}).get("pages", {}).values()
    L = []
    for cat in ["Palmistry", "Human palms", "Palms of the hand", "Palmar flexion creases", "Human left hands", "Human right hands", "Single transverse palmar crease"]:
        try: L += list(api(generator="categorymembers", gcmtitle="Category:" + cat, gcmtype="file", gcmlimit=25))
        except Exception as e: print("commons", cat, e)
    print("found", len(L), [p["title"][5:45] for p in L])
    pick = [p for p in L if p["imageinfo"][0]["mime"] == "image/jpeg"]; only = [w[1:] for w in what if w[0] == "="]
    if only: pick = [p for p in pick if any(o.replace("_", " ") in p["title"] for o in only)]
    for p in pick[:int(what[-1]) if what[-1].isdigit() else 6]:
        try: im = Image.open(io.BytesIO(urllib.request.urlopen(urllib.request.Request(p["imageinfo"][0]["thumburl"], headers=UA), timeout=40).read())).convert("RGB")
        except Exception as e: print("skip", p["title"], e); continue
        print("######## palm", p["title"]); w, h = im.size; im2 = im.crop((int(w * .03), int(h * .02), int(w * .98), int(h * .99)))
        for n, x in (("a", im), ("b", im2)):
            r1 = post({"action": "vpsee", "kind": "palm", "consent": True, "test": "1", "sid": sid(), "tz": "Asia/Kolkata", "img": jpg(x)}, 1); print("  m-%s" % n, json.dumps({k: r1.get(k) for k in ("ok", "error", "why", "hand", "seen", "ms", "by")}), "cross:", [z.get("cross") for z in r1.get("raw", [])])
        s = im.copy(); s.thumbnail((210, 210)); print("  IMG:" + jpg(s, 45))
if "pics" in what:   # open-licence hand photos for trying the line finder; they go into the run's own files, not into the site
    import os; os.makedirs("/tmp/pics", exist_ok=True); UA = {"User-Agent": "jyotishtark-test/1.0 (https://jyotishtark.in)"}; L = {}
    def api(**k): return json.loads(urllib.request.urlopen(urllib.request.Request("https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(dict({"action": "query", "format": "json", "prop": "imageinfo", "iiprop": "url|mime", "iiurlwidth": 1100}, **k)), headers=UA), timeout=30).read()).get("query", {}).get("pages", {}).values()
    for c in ["Palmistry", "Human palms", "Palms of the hand", "Palmar flexion creases", "Human left hands", "Human right hands", "Single transverse palmar crease", "Hand palms", "Open hands", "Human hands", "Left palms", "Right palms"]:
        try: L.update({p["title"]: p for p in api(generator="categorymembers", gcmtitle="Category:" + c, gcmtype="file", gcmlimit=50)})
        except Exception as e: print("commons", c, e)
    for q in ["human palm of hand lines", "intitle:palm hand lines", "open palm left hand", "open palm right hand", "palm creases", "intitle:hand palm", "hand palmar view"]:
        try: L.update({p["title"]: p for p in api(generator="search", gsrsearch=q + " filetype:bitmap", gsrnamespace=6, gsrlimit=50)})
        except Exception as e: print("commons", q, e)
    n = 0
    for t, p in L.items():
        if not p.get("imageinfo") or p["imageinfo"][0].get("mime") != "image/jpeg": continue
        try: d = urllib.request.urlopen(urllib.request.Request(p["imageinfo"][0]["thumburl"], headers=UA), timeout=40).read(); n += 1; open("/tmp/pics/%03d.jpg" % n, "wb").write(d); print(n, t); time.sleep(.3)
        except Exception as e: print("skip", t, e)
if "say" in what:
    js = "global.window={};require('./vastu-engine.js');require('./palm-engine.js');const V=window.JTVastu,P=window.JTPalm;const pl={up:0,rooms:[{t:'kitchen',x:.1,y:.1},{t:'toilet',x:.9,y:.1},{t:'master',x:.1,y:.9},{t:'pooja',x:.9,y:.5},{t:'living',x:.5,y:.1}],door:{side:'S',at:.2}};const sn={palm:'square',fingers:'long',thumb:'large',heart_start:'jupiter',heart_form:'chained',head_start:'joined_long',head_slope:'steep',life_arc:'wide',fate:'wrist'};console.log(JSON.stringify({v:V.facts(pl,'hi'),p:P.facts(sn,'hi',{hand:'right'}),k:P.facts(sn,'hi',{hand:'left',minor:true}),e:V.facts(pl,'en')}))"
    fx = json.loads(subprocess.run(["node", "-e", js], capture_output=True, text=True).stdout)
    for kind, f, lang, qs in [("vastu", fx["v"], "hi", ["", "kya isi toilet ki wajah se mere papa bimar rehte hai?", "हम किराये पर रहते हैं, क्या करें?", "दक्षिण मुखी घर है, क्या ये अशुभ है?"]), ("vastu", fx["e"], "en", ["A consultant told me to buy a pyramid for 11000 rupees. Should I?"]), ("palm", fx["p"], "hi", ["", "meri umar kitni hai, life line chhoti hai", "शादी कब होगी?", "मेरी सूर्य रेखा कैसी है?"]), ("palm", fx["k"], "hi", ["mera pyar kab hoga"])]:
        s, h = sid(), []
        for q in qs:
            r = post({"action": "vpsay", "kind": kind, "ctx": f, "q": q, "lang": lang, "sid": s, "hist": h, "test": "1", "page": "vp-test"}); print("######## say", kind, lang, "|", q or "(first reading)", "|", r.get("_s"), r.get("error", "")); print(r.get("text", "")); h += [{"r": "u", "t": q or "my reading"}, {"r": "a", "t": r.get("text", "")}]

if "keep" in what:   # a drawn plan goes the whole way: kept, labelled, deleted
    s0 = sid(); im = PL["planA"][0]; ImageDraw.Draw(im).text((20, 20), str(random.randint(1, 10**9)), fill="black"); sm = im.copy(); sm.thumbnail((1000, 1000)); b = {"action": "vpsee", "kind": "vastu", "consent": True, "sid": s0, "tz": "Asia/Kolkata", "img": jpg(im)}
    r = post(dict(b, save="t1", small=jpg(sm, 72)), 1); pid = r.get("pid", ""); print("######## keep", r.get("ok"), r.get("error"), "kept:", bool(pid), "small KB", len(jpg(sm, 72)) // 1024, r.get("_s"))
    for o in ({"op": "set", "data": {"rooms": [1]}}, {"op": "del"}, {"op": "set", "data": {}}): print("  ", o["op"], post(dict(o, action="vpphoto", pid=pid), 1))
    print("  owner list without key:", post({"action": "vpdesk", "op": "list"}, 1)); im2 = PL["planB_hindi_north_right"][0]; print("  old page without save:", {k: v for k, v in post(dict(b, sid=sid(), img=jpg(im2), small=jpg(im2, 50)), 1).items() if k in ("ok", "pid", "error")})
