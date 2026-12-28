# The English tarot video writer (tarotScript in Code.gs): asks for its fixed sample and prints what the real AI writes.
import json, time, urllib.request
API = "https://script.google.com/macros/s/AKfycbw1dACJE9HKwOxwmsMlTJQWP3mQ2BsoIXme2FpHO1WnWut2O3_4slsNQkM1RlKCfgNr/exec"
async def run(b, me, site):
    for kind in ("long", "long", "short"):
        t = time.time()
        r = urllib.request.urlopen(urllib.request.Request(API, data=json.dumps({"action": "tarotscript", "probe": True, "kind": kind}).encode(), headers={"Content-Type": "text/plain;charset=utf-8"}), timeout=180)
        j = json.loads(r.read()); print("\n########", kind, "%.0fs" % (time.time() - t), j.get("by"), j.get("error"), flush=True)
        for k, v in (j.get("s") or {}).items(): print(k, "(%d words):" % len(v.split()), v, flush=True)
