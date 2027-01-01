# How steadily does the AI read the small signs? Several photos of the same open-source sample hands (two GitHub projects) are cut into parts with the site's own
# code and read by each model; the same hand should give the same signs. Nothing is published.
import base64, io, json, os, random, string, subprocess, sys, time, urllib.request
from PIL import Image, ImageOps
from playwright.sync_api import sync_playwright
Z = {"mar": [0.22, -0.06, 0.64, 0.42], "gur": [-0.48, -0.2, 0.0, 0.22], "sha": [-0.2, -0.22, 0.22, 0.16], "sur": [0.0, -0.18, 0.42, 0.22], "bud": [0.18, -0.06, 0.6, 0.36], "mid": [-0.2, 0.04, 0.5, 0.66], "cha": [0.0, 0.42, 0.62, 1.0], "shu": [-0.5, 0.1, 0.12, 0.9], "wri": [-0.4, 0.82, 0.42, 1.2], "all": [-0.62, -0.25, 0.66, 1.05]}
def run(files, W=460):
    out = {}; srv = subprocess.Popen([sys.executable, "-m", "http.server", "8099"], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1.5)
    with sync_playwright() as p:
        b = p.chromium.launch(args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"]); g = b.new_page(); g.goto("http://localhost:8099/manifest.json"); g.set_content("<html><body></body></html>"); g.add_script_tag(path="palm-lines.js")
        for n, f in files.items():
            im = ImageOps.exif_transpose(Image.open(f)).convert("RGB"); im.thumbnail((2600, 2600)); o = io.BytesIO(); im.save(o, "JPEG", quality=92)
            out[n] = g.evaluate("""async([d,Z,W])=>{const i=new Image();i.src=d;await i.decode();const k=Math.min(1,1500/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=i.width*k;c.height=i.height*k;c.getContext('2d').drawImage(i,0,0,c.width,c.height);const h=document.createElement('canvas');h.width=i.width;h.height=i.height;h.getContext('2d').drawImage(i,0,0);const j=await JTLines.joints(c,location.origin+'/vendor/hands/');if(!j)return null;const r=JTLines.read(c,j),o={};for(const z in Z)o[z]=JTLines.cut(h,c.width/h.width,r.M,Z[z],W).toDataURL('image/jpeg',.85);return o}""", ["data:image/jpeg;base64," + base64.b64encode(o.getvalue()).decode(), Z, W])
        b.close()
    srv.terminate(); return out
if __name__ == "__main__":
    API = open("jt-ai.js", encoding="utf-8").read().split('var API = "')[1].split('"')[0]; what = open("tools/vp-test/what.txt").read().split()
    for n, u in (("a", "yeonsumia/palmistry"), ("s", "Sumit291994/Palmistry")): subprocess.run(["git", "clone", "-q", "--depth", "1", "https://github.com/" + u, "/tmp/h" + n])
    I = "/tmp/hs/code/images/useless photos/"; F = {"A1": I + "sumit1.jpg", "A2": I + "sumit2.jpg", "A3": I + "sumit3.jpg", "B1": I + "piyush1.jpg", "B2": I + "piyush2.jpg", "C1": "/tmp/ha/data/IMG_0364.jpg", "C2": "/tmp/ha/data/IMG_0367.jpg", "C3": "/tmp/ha/data/IMG_0370.jpg", "D1": I + "11.jpg"}
    crops = run(F)
    for m in [w[2:] for w in what if w.startswith("m=")]:
        for n in F:
            if not crops[n]: print("no hand", n); continue
            for t in range(3):
                try: j = json.loads(urllib.request.urlopen(urllib.request.Request(API, data=json.dumps({"action": "vpsigns", "consent": True, "test": "1", "m": m, "sid": "vptest" + "".join(random.choice(string.ascii_lowercase) for _ in range(12)), "tz": "Asia/Kolkata", "parts": [{"z": z, "d": d} for z, d in crops[n].items()]}).encode(), headers={"Content-Type": "text/plain"}), timeout=120).read())
                except Exception as e: j = {"ok": False, "error": str(e)}
                if j.get("ok"): break
                time.sleep(20)
            print("##", m, n, j.get("ms"), j.get("error", ""), j.get("why", "")); L = j["looks"][0]["found"] if j.get("ok") else []
            for f in sorted(L, key=lambda f: -f["s"]): print("   ", f["z"], f["id"], f["s"], f["b"], f.get("w"))
            time.sleep(7)
