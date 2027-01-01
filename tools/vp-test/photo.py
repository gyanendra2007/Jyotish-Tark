# The palm page with a photo, live, with the real AI: lines, ages, two "when" questions, the kept copy; then the same page and the sample in WebKit (the iPhone's engine).
import io, base64, json, sys, time, urllib.request
from PIL import Image
from playwright.sync_api import sync_playwright
U = "https://jyotishtark.in/"; Image.open("images/ui/hast-photo.webp").convert("RGB").resize((1000 + int(time.time()) % 40, 750)).save("/tmp/palm.jpg", quality=92)
def shot(q, n, loc=None):
    b = (loc or q).screenshot(type="jpeg", quality=45); im = Image.open(io.BytesIO(b)); im.thumbnail((420, 900)); o = io.BytesIO(); im.save(o, "JPEG", quality=50); print("IMG:%s:%s" % (n, base64.b64encode(o.getvalue()).decode()))
with sync_playwright() as p:
    for eng in ("chromium", "webkit"):
        try:
            b = getattr(p, eng).launch(**({"args": ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"]} if eng == "chromium" else {})); dv = p.devices["iPhone 13"]; c = b.new_context(**dict({k: v for k, v in dv.items() if k != "default_browser_type"}, timezone_id="Asia/Kolkata")); q = c.new_page(); er = []; q.on("pageerror", lambda e: er.append(str(e)[:200])); seen = []
            q.on("response", lambda r: seen.append(r) if "googleusercontent" in r.url else None)
            q.goto(U + "hast-rekha.html?t=%d" % time.time(), wait_until="load"); q.wait_for_timeout(2500); q.check("[name=hrAge][value=a]", force=True); q.check("#vsOk", force=True); t = time.time(); q.set_input_files("#vsFile", "/tmp/palm.jpg")
            q.wait_for_selector("#hrMap h2", timeout=80000); print("##", eng, "map after", round(time.time() - t, 1), "s:", q.inner_text("#hrMap h2"), q.inner_text(".pm-keys").replace("\n", " ") if q.locator(".pm-keys").count() else "(points by hand)")
            if q.locator(".pm-keys").count():
                shot(q, eng + "_map"); q.evaluate("document.querySelector('.pm-ok').click()"); n = 0
                while not q.evaluate("document.querySelector('#hrStep').hidden") and n < 16: q.evaluate("document.querySelectorAll('#hrStep .hr-p button')[1].click()"); q.wait_for_timeout(200); n += 1
                print("questions", n); q.wait_for_timeout(300); q.evaluate("(()=>{var i=document.querySelector('#hrBy');i.value='1999';i.dispatchEvent(new Event('input'))})()"); print("AGES", q.inner_text(".pm-age").replace("\n", " | ")[:900])
                if eng == "chromium":
                    q.wait_for_timeout(25000); print("READING", q.inner_text(".vp-out")[:2500])
                    for i in range(2):
                        ch = q.locator(".vp-chips button").first.inner_text(); k = q.evaluate("document.querySelector('#hrTalk').innerText.length"); q.evaluate("document.querySelector('.vp-chips button').click()"); q.wait_for_timeout(24000); print("ASKED", ch, "\n", q.inner_text("#hrTalk")[-1900:])
                    pid = q.evaluate("(()=>{try{return JSON.parse(localStorage.getItem('jt-palm-pic')).k.length}catch(e){return 0}})()"); print("picture kept in the browser", pid)
            q.evaluate("document.querySelector('#hrAdv .kn-btn').click()")
            for k in range(10):
                if k == 1: shot(q, eng + "_zoom")
                q.evaluate("(()=>{var b=document.querySelector('#hrAdv [data-k]');if(%d)b.click();document.querySelector('#hrAdv [data-go=next]').click()})()" % (k in (0, 3, 6, 9))); q.wait_for_timeout(150)
            print("ADVANCED", q.inner_text("#hrAdv").replace("\n", " | ")[:700]); shot(q, eng + "_adv", q.locator("#hrAdv .pm-pic"))
            if eng == "chromium":
                q.fill("#vpQ", "क्या मेरे हाथ में विदेश जाने की रेखा है?"); q.evaluate("document.querySelector('.vp-ask .kn-btn').click()"); q.wait_for_timeout(24000); print("ABROAD", q.inner_text("#hrTalk")[-900:])
            q.evaluate("(()=>{var b=[...document.querySelectorAll('#hrBuy button, #hrBuy a')].find(x=>/नमूना/.test(x.textContent));if(b)b.click()})()"); q.wait_for_timeout(5000)
            if q.locator(".vpr-f iframe").count():
                f = q.query_selector(".vpr-f iframe").content_frame(); print("SAMPLE pages", f.evaluate("document.querySelectorAll('.pg').length"), "over", f.evaluate("[...document.querySelectorAll('.pg .in')].filter(e=>{var t=e.parentNode.querySelector('.ft');return t&&e.getBoundingClientRect().bottom>t.getBoundingClientRect().top}).length")); f.evaluate("document.querySelectorAll('.pg')[2].scrollIntoView()"); q.wait_for_timeout(900); shot(q, eng + "_sample"); f.evaluate("document.querySelectorAll('.pg')[3].scrollIntoView()"); q.wait_for_timeout(700); shot(q, eng + "_sample2")
            else: print("no sample viewer")
            print("errors", er); b.close()
        except Exception as e: print("FAIL", eng, str(e)[:600], er)
