# Opens the two live pages on a phone-size screen and uses them like a visitor, with the real AI. Prints what is shown.
from playwright.sync_api import sync_playwright
API = open("jt-ai.js", encoding="utf-8").read().split('var API = "')[1].split('"')[0]
U = "https://jyotishtark.in/"
with sync_playwright() as p:
    b = p.chromium.launch()
    for l, f in (("hi", "vastu-calculator.html"), ("en", "en/vastu-calculator.html"), ("bn", "bn/vastu-calculator.html"), ("hi", "hast-rekha.html"), ("bn", "bn/hast-rekha.html")):
        q = b.new_context(viewport={"width": 390, "height": 844}, timezone_id="Asia/Kolkata").new_page(); er = []; q.on("pageerror", lambda e: er.append(str(e)[:160]))
        try:
            r = q.goto(U + f + "?v=" + str(id(q))); q.evaluate("localStorage.setItem('jt-test','1');localStorage.setItem('jt-jod-me',JSON.stringify({name:'Rohan',g:'male'}))"); q.reload(); q.wait_for_timeout(2500)
            if "vastu" in f:
                for c, rm in (("SE", "kitchen"), ("NE", "toilet"), ("SW", "master"), ("E", "pooja"), ("N", "living")): q.click(f'#vsMap [data-c="{c}"]'); q.click(f'#vsPick [data-r="{rm}"]')
                q.check('[name=vsDoor][value=S]', force=True); q.click("#vsGo")
            else:
                q.check('[name=hrAge][value=a]', force=True); q.click("#hrGo"); n = 0
                while q.is_visible("#hrStep") and n < 20: q.locator(".hr-p button").first.click(); n += 1; q.wait_for_timeout(100)
            q.wait_for_function("!document.querySelector('.vp-out .vp-w')", timeout=60000); a = q.inner_text(".vp-ai .vp-out") if q.is_visible(".vp-ai") else "(no AI reading shown)"
            q.click(".vp-chips button >> nth=1"); q.wait_for_function("!document.querySelector('.vp-qa .vp-w')", timeout=60000)
            h = "#vsBuy" if "vastu" in f else "#hrBuy"; q.click(h + " [data-sample]"); q.wait_for_timeout(2500); fr = q.frames[-1]
            print("SAMPLE", q.inner_text(h + " .pr"), "pages", fr.locator(".pg").count(), "overflowing", fr.evaluate("[...document.querySelectorAll('.pg .in')].filter(e=>e.getBoundingClientRect().bottom>e.parentNode.querySelector('.ft').getBoundingClientRect().top).length"), "fonts", fr.evaluate("[...document.fonts].filter(x=>x.status==='loaded').map(x=>x.family).filter((x,i,a)=>a.indexOf(x)===i)"))
            print("ORDER CHECK (no phone, so nothing is stored):", q.evaluate("Promise.all(['vastu','hasta'].map(p=>fetch(window.JTVP?'"+API+"':'',{method:'POST',headers:{'Content-Type':'text/plain'},body:JSON.stringify({action:'create',product:p,name:'x'})}).then(r=>r.json())))"))
            print("########", f, r.status, "errors", er); print("READING:", a); print("QUESTION:", q.inner_text(".vp-qa"))
        except Exception as e: print("########", f, "FAILED", str(e)[:300], er)
    b.close()
