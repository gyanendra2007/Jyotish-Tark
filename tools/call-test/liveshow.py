# The live show writer (kdDraft with tv 2 in Code.gs): the fixed sample chart, real AI, no key; also checks that the files of the show are on the website.
import json, time, urllib.request
API = "https://script.google.com/macros/s/AKfycbw1dACJE9HKwOxwmsMlTJQWP3mQ2BsoIXme2FpHO1WnWut2O3_4slsNQkM1RlKCfgNr/exec"
def get(u): return urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": "Mozilla/5.0"}), timeout=60).read().decode()
async def run(b, me, site):
    for f in ("live-desk.js", "live-en.js", "live-library-en.json", "live-games.js", "live-yt.js", "live-tarot.js", "live-tarot-form.js", "live-stage.js", "en/live-tarot.html", "en/live.html", "live-air.html"):
        try: s = get(site + f + "?t=%d" % time.time()); print(f, len(s), "live-desk.js?v=" + s.split("live-desk.js?v=")[1][:3] if "live-desk.js?v=" in s else "", flush=True)
        except Exception as e: print(f, "FAILED", e, flush=True)
    for topic, lang in (("love", "tarot"), ("job", "tarot"), ("ill", "tarot"), ("love", "tarot")):   # tarot: three fixed cards; "job"/"shadi"/"ill" with "en" or "hi" test the kundali shows
        t = time.time(); r = urllib.request.urlopen(urllib.request.Request(API, data=json.dumps({"action": "kundlidesk", "op": "probe", "mode": "free", "tv": 3 if lang == "tarot" else 2, "topic": topic, "lang": lang}).encode(), headers={"Content-Type": "text/plain;charset=utf-8"}), timeout=120)
        j = json.loads(r.read()); print("\n########", topic, lang, "%.0fs" % (time.time() - t), j.get("by"), j.get("error"), "sure", j.get("sure"), "hard", j.get("hard"), flush=True)
        for k, v in (j.get("s") or {}).items(): print(k + ":", v, flush=True)
