# The palm page with photos, again and again, live, in Chromium and WebKit: how long the page stands still, and whether it ever stops for good.
import io, signal, sys, time
from PIL import Image, ImageOps
from playwright.sync_api import sync_playwright
W = open("tools/vp-test/what.txt").read().split(); U = sys.argv[1] if len(sys.argv) > 1 else "https://jyotishtark.in/"; N = int(sys.argv[2]) if len(sys.argv) > 2 else 1 if "trail" in W else 3
im = Image.open("images/ui/hast-photo.webp").convert("RGB").resize((1013, 750)); im.save("/tmp/palm.jpg", quality=92); ImageOps.mirror(im).save("/tmp/palm2.jpg", quality=92); st = ""
class Hung(Exception): pass
def al(*a): raise Hung(st)
signal.signal(signal.SIGALRM, al)
# a trail of what the page does, so that the last step before a stop is known
TRAIL = """(()=>{const L=(...a)=>{console.log('TR '+a.join(' '))},Y=a=>{const x=new XMLHttpRequest();x.open('GET','/robots.txt?tr='+encodeURIComponent(a),false);x.send()};const sv=JTPalmMap.svg;JTPalmMap.svg=function(m){Y('svg in '+m.img.length);const r=sv.apply(this,arguments);Y('svg out '+r.length);return r};const w=(o,k,n)=>{const f=o[k];if(!f)return;o[k]=function(){L('>',n||k);const t=performance.now();const r=f.apply(this,arguments);L('<',n||k,Math.round(performance.now()-t));return r}};
w(CanvasRenderingContext2D.prototype,'getImageData');w(HTMLCanvasElement.prototype,'toBlob');w(window,'createImageBitmap');w(Worker.prototype,'postMessage');w(FileReader.prototype,'readAsDataURL');
const d=Object.getOwnPropertyDescriptor(Element.prototype,'innerHTML');Object.defineProperty(Element.prototype,'innerHTML',{get:d.get,set(v){if(/<image|ps-scan|vp-w/.test(v))L('html',v.length,String(v).slice(0,40));const b=/<image/.test(v);if(b)Y('set in');d.set.call(this,v);if(b){Y('set out');setTimeout(()=>Y('after 0'),0);requestAnimationFrame(()=>{Y('raf 1');requestAnimationFrame(()=>Y('raf 2'))})}}});
let n=0;(function f(){n++;requestAnimationFrame(f)})();setInterval(()=>L('tick',n),1000)})()"""
GAP = "(()=>{window.__g=[];window.__s=[];var P=JTVP.ga;JTVP.ga=function(n,o){if(/palm_(bg|jo)/.test(n))__s.push(n+JSON.stringify(o));return P.apply(this,arguments)};var l=performance.now();setInterval(()=>{var n=performance.now();if(n-l>200)__g.push(Math.round(n-l));l=n},20)})()"
def one(eng, n):
    global st
    with sync_playwright() as p:
        b = getattr(p, eng).launch(**({"args": ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"]} if eng == "chromium" else {})); dv = p.devices["iPhone 13"]; c = b.new_context(**{k: v for k, v in dv.items() if k != "default_browser_type"}); q = c.new_page(); log = []
        q.on("console", lambda m: log.append("%.1f %s" % (time.time() % 1000, m.text[:110]))); q.on("pageerror", lambda e: log.append("PE " + str(e)[:200])); q.on("request", lambda r: log.append("RQ " + r.url.split("tr=")[1]) if "tr=" in r.url else None); q.on("crash", lambda *a: print("CRASH"))
        try:
            signal.alarm(60); st = "open"; q.goto(U + "hast-rekha.html?t=%d" % time.time(), wait_until="load"); q.wait_for_timeout(2000); q.check("[name=hrAge][value=a]", force=True); q.check("#vsOk", force=True); q.evaluate(GAP); q.evaluate(TRAIL) if "trail" in open("tools/vp-test/what.txt").read() else None; T = []
            for h, k in (("left", "front"), ("left", "turn"), ("right", "front")):
                signal.alarm(100); t = time.time(); st = "%s %s click" % (h, k)
                with q.expect_file_chooser() as fc: q.evaluate("document.querySelector('[data-h=%s][data-k=%s]').click()" % (h, k))
                st = "%s %s wait" % (h, k); fc.value.set_files("/tmp/palm.jpg" if h == "left" else "/tmp/palm2.jpg"); q.wait_for_function("!/vp-w/.test(document.querySelector('.ps-m').innerHTML)", timeout=90000); T.append((round(time.time() - t, 1), q.inner_text(".ps-m")[:44]))
            st = "end"; print("##", eng, n, T, "still ms", q.evaluate("__g"), q.evaluate("__s"), [x for x in log if "PE" in x]); signal.alarm(20); b.close()
        except Hung as e: print("HUNG", eng, n, e, "%.1f" % (time.time() % 1000), [x for x in log if "gl_con" not in x][-22:]); raise SystemExit(3)
        except Exception as e: print("FAIL", eng, n, st, str(e)[:300], log[-5:])
        signal.alarm(0)
if __name__ == "__main__" and len(sys.argv) > 3: one(sys.argv[3], sys.argv[4])
else:
    import subprocess
    for n in range(N):
        for eng in [e for e in ("chromium", "webkit") if e in W] or ("chromium", "webkit"):
            try: subprocess.run(["timeout", "-k", "5", "330", sys.executable, "-u", __file__, U, "1", eng, str(n)])
            except Exception as e: print(e)
