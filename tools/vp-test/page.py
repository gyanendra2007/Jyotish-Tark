# Opens the two live pages on a phone-size screen and uses them like a visitor, with the real AI. Prints what is shown.
from playwright.sync_api import sync_playwright
U = "https://jyotishtark.in/"
with sync_playwright() as p:
    b = p.chromium.launch()
    for l, f in (("hi", "vastu-calculator.html"), ("en", "en/vastu-calculator.html"), ("bn", "bn/vastu-calculator.html"), ("hi", "hast-rekha.html"), ("bn", "bn/hast-rekha.html")):
        q = b.new_context(viewport={"width": 390, "height": 844}, timezone_id="Asia/Kolkata").new_page(); er = []; q.on("pageerror", lambda e: er.append(str(e)[:160]))
        try:
            r = q.goto(U + f + "?v=" + str(id(q))); q.evaluate("localStorage.setItem('jt-test','1')"); q.wait_for_timeout(2500)
            if "vastu" in f:
                for c, rm in (("SE", "kitchen"), ("NE", "toilet"), ("SW", "master"), ("E", "pooja"), ("N", "living")): q.click(f'#vsMap [data-c="{c}"]'); q.click(f'#vsPick [data-r="{rm}"]')
                q.check('[name=vsDoor][value=S]', force=True); q.click("#vsGo")
            else:
                q.check('[name=hrAge][value=a]', force=True); q.click("#hrGo"); n = 0
                while q.is_visible("#hrStep") and n < 20: q.locator(".hr-p button").first.click(); n += 1; q.wait_for_timeout(100)
            q.wait_for_function("!document.querySelector('.vp-out .vp-w')", timeout=60000); a = q.inner_text(".vp-ai .vp-out") if q.is_visible(".vp-ai") else "(no AI reading shown)"
            q.click(".vp-chips button >> nth=1"); q.wait_for_function("!document.querySelector('.vp-qa .vp-w')", timeout=60000)
            print("########", f, r.status, "errors", er); print("READING:", a); print("QUESTION:", q.inner_text(".vp-qa"))
        except Exception as e: print("########", f, "FAILED", str(e)[:300], er)
    b.close()
