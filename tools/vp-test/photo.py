# The palm page with a photo, live, with the real AI: lines, ages, two "when" questions, the kept copy; then the same page and the sample in WebKit (the iPhone's engine).
import io, base64, json, sys, time, urllib.request
from PIL import Image
from playwright.sync_api import sync_playwright
U = "https://jyotishtark.in/"; Image.open("images/ui/hast-photo.webp").convert("RGB").resize((1000 + int(time.time()) % 40, 750)).save("/tmp/palm.jpg", quality=92)
def shot(q, n, loc=None):
    b = (loc or q).screenshot(type="jpeg", quality=45); im = Image.open(io.BytesIO(b)); im.thumbnail((420, 900)); o = io.BytesIO(); im.save(o, "JPEG", quality=50); print("IMG:%s:%s" % (n, base64.b64encode(o.getvalue()).decode()))
def crop(n, x0, y0, x1, y1, a):   # a close photo: a part of the same palm, turned a little and enlarged
    im = Image.open("/tmp/palm.jpg"); w, h = im.size; im = im.rotate(a, resample=3, center=((x0 + x1) / 2 * w, (y0 + y1) / 2 * h)).crop((int(x0 * w), int(y0 * h), int(x1 * w), int(y1 * h))); im.resize((im.width * 2, im.height * 2), 3).save(n, quality=92); return n
def shots(q):
    C = [crop("/tmp/c%d.jpg" % i, *v) for i, v in enumerate(((.3, .3, .68, .78, 5), (.38, .32, .76, .8, -6), (.3, .5, .7, 1, 4), (.4, .5, .8, 1, -5)))]
    for h, k, f in (("left", "front", "/tmp/palm.jpg"), ("left", "up2", C[0]), ("left", "any", C[1:]), ("right", "front", "/tmp/palm2.jpg")):
        t = time.time()
        with q.expect_file_chooser() as fc: q.evaluate("document.querySelector('[data-h=%s][data-k=%s]').click()" % (h, k))
        fc.value.set_files(f); q.wait_for_timeout(300); q.wait_for_function("!/vp-w/.test(document.querySelector('.ps-m').innerHTML)", timeout=240000); print(h, k, round(time.time() - t, 1), "s", q.inner_text(".ps-m"))
    q.check("[name=hrHand][value=left]", force=True); q.evaluate("document.querySelector('.ps-go').click()")
from PIL import ImageOps
ImageOps.mirror(Image.open("/tmp/palm.jpg")).save("/tmp/palm2.jpg", quality=92)
with sync_playwright() as p:
    b = p.chromium.launch()   # the joint letter of the 500 report, for a woman in Hindi and English and a man in Bengali; invented people
    for d, g, n in (("", "female", "Meera"), ("en/", "female", "Meera"), ("bn/", "male", "Rohan")):
        try:
            q = b.new_page(timezone_id="Asia/Kolkata"); q.goto(U + d + "hast-rekha.html?t=%d" % time.time()); q.wait_for_timeout(2500)
            print("## JOD LETTER", d, g, q.evaluate("([g,n])=>{const S=JTHastReport.SAMPLE;return JTJodReport.letter(S,{name:n,g:g,dob:'1996-08-14',time:'06:40',place:'Prayagraj',lat:25.43,lng:81.84})}", [g, n]))
            if not d: print("ORDER", q.evaluate("fetch('" + open("jt-ai.js", encoding="utf-8").read().split('var API = "')[1].split('"')[0] + "',{method:'POST',headers:{'Content-Type':'text/plain'},body:JSON.stringify({action:'create',product:'hk',name:'x'})}).then(r=>r.json())"))
        except Exception as e: print("FAIL JOD", d, str(e)[:400])
    b.close()
    for eng in ("chromium", "webkit"):
        try:
            b = getattr(p, eng).launch(**({"args": ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"]} if eng == "chromium" else {})); dv = p.devices["iPhone 13"]; c = b.new_context(**dict({k: v for k, v in dv.items() if k != "default_browser_type"}, timezone_id="Asia/Kolkata")); q = c.new_page(); er = []; q.on("pageerror", lambda e: er.append(str(e)[:200])); seen = []
            q.on("response", lambda r: seen.append(r) if "googleusercontent" in r.url else None)
            q.goto(U + "hast-rekha.html?t=%d" % time.time(), wait_until="load"); q.evaluate("localStorage.setItem('jt-jod-me',JSON.stringify({name:'Meera',g:'female',dob:'1996-08-14',time:'06:40',place:'Prayagraj',lat:25.4358,lng:81.8463}))"); q.reload(wait_until="load"); q.wait_for_timeout(2500); q.check("[name=hrAge][value=a]", force=True); q.check("#vsOk", force=True); t = time.time(); q.evaluate("(()=>{window.__g=[];window.__e=[];var P=JTVP.ga;JTVP.ga=function(n,o){if(/palm_(bg|jo)/.test(n))__e.push(n+JSON.stringify(o));return P.apply(this,arguments)};var l=performance.now();setInterval(()=>{var n=performance.now();if(n-l>250)__g.push(Math.round(n-l));l=n},20)})()"); shots(q); print("##", eng, "page stood still (ms):", q.evaluate("__g"), "background off:", q.evaluate("__e"))
            q.wait_for_selector("#hrMap h2", timeout=80000); print("##", eng, "map after", round(time.time() - t, 1), "s:", q.inner_text("#hrMap h2"), q.inner_text(".pm-keys").replace("\n", " ") if q.locator(".pm-keys").count() else "(points by hand)")
            if q.locator(".pm-keys").count():
                shot(q, eng + "_map"); q.evaluate("document.querySelector('.pm-ok').click()"); n = 0
                q.wait_for_selector(".ps-ok", timeout=20000); q.wait_for_timeout(500); print("SIGNS", q.inner_text(".ps-c").replace("\n", " | ")); shot(q, eng + "_signs", q.locator(".ps-c")); q.evaluate("document.querySelector('.ps-ok').click()"); q.wait_for_timeout(800)
                while not q.evaluate("document.querySelector('#hrStep').hidden") and n < 16: q.evaluate("document.querySelectorAll('#hrStep .hr-p button')[1].click()"); q.wait_for_timeout(200); n += 1
                print("questions", n); q.wait_for_timeout(300); q.evaluate("(()=>{var i=document.querySelector('#hrBy');i.value='1999';i.dispatchEvent(new Event('input'))})()"); print("AGES", q.inner_text(".pm-age").replace("\n", " | ")[:900])
                if eng == "chromium":
                    q.wait_for_timeout(25000); print("READING", q.inner_text(".vp-out")[:2500])
                    for i in range(2):
                        ch = q.locator(".vp-chips button").first.inner_text(); k = q.evaluate("document.querySelector('#hrTalk').innerText.length"); q.evaluate("document.querySelector('.vp-chips button').click()"); q.wait_for_timeout(24000); print("ASKED", ch, "\n", q.inner_text("#hrTalk")[-1900:])
                    pid = q.evaluate("(()=>{try{return JSON.parse(localStorage.getItem('jt-palm-pic')).k.length}catch(e){return 0}})()"); print("picture kept in the browser", pid)
            print("JOD", q.inner_text("#hrJod").replace("\n", " | ")[:900] if q.locator("#hrJod").count() else "none")
            print("ADVANCED", q.inner_text("#hrAdv").replace("\n", " | ")[:700]); shot(q, eng + "_adv", q.locator("#hrAdv .pm-pic"))
            if eng == "chromium":
                q.fill("#vpQ", "क्या मेरे हाथ में विदेश जाने की रेखा है?"); q.evaluate("document.querySelector('.vp-ask .kn-btn').click()"); q.wait_for_timeout(24000); print("ABROAD", q.inner_text("#hrTalk")[-900:])
            q.evaluate("(()=>{var b=[...document.querySelectorAll('#hrBuy button, #hrBuy a')].find(x=>/नमूना/.test(x.textContent));if(b)b.click()})()"); q.wait_for_timeout(5000)
            if q.locator(".vpr-f iframe").count():
                f = q.query_selector(".vpr-f iframe").content_frame(); print("SAMPLE pages", f.evaluate("document.querySelectorAll('.pg').length"), "over", f.evaluate("[...document.querySelectorAll('.pg .in')].filter(e=>{var t=e.parentNode.querySelector('.ft');return t&&e.getBoundingClientRect().bottom>t.getBoundingClientRect().top}).length")); f.evaluate("document.querySelectorAll('.pg')[2].scrollIntoView()"); q.wait_for_timeout(900); shot(q, eng + "_sample"); f.evaluate("document.querySelectorAll('.pg')[3].scrollIntoView()"); q.wait_for_timeout(700); shot(q, eng + "_sample2")
            else: print("no sample viewer")
            print("errors", er); b.close()
        except Exception as e: print("FAIL", eng, str(e)[:600], er)
