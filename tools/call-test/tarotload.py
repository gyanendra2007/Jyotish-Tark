# The whole way a visitor goes on the tarot page, with times: ready question, three cards, answer, one more question.
import time
async def run(b, me, site):
    for page in ("tarot.html", "bn/tarot.html"):
        ctx = await b.new_context(viewport={"width": 390, "height": 844}, locale="hi-IN", timezone_id="Asia/Kolkata", has_touch=True, is_mobile=True); pg = await ctx.new_page()
        pg.on("pageerror", lambda e: print("  ERR", str(e)[:200])); pg.on("requestfailed", lambda r: print("  FAILED REQ", r.url[:110], r.failure))
        await pg.add_init_script("localStorage.setItem('jt-test','1')"); t0 = time.time(); T = lambda: "%.1f" % (time.time() - t0)
        await pg.goto(site + page, wait_until="domcontentloaded"); print("\n########", page, "dom", T()); await pg.wait_for_selector(".tt-tp", timeout=30000); print("question box", T())
        for n in (3, 4, 2):
            await pg.locator(".tt-tp").nth(n).click(); await pg.evaluate("document.querySelector('#ttForm').requestSubmit()"); print("submitted", T())
            for i in range(30):
                await pg.wait_for_timeout(1000)
                st = await pg.evaluate("({s:(JT_TAROT_AI.state()||{}).state,c:document.querySelectorAll('#ttTable button').length,b:[...document.querySelectorAll('#ttTable button')].filter(x=>x.offsetParent).map(x=>x.innerText.trim()||x.getAttribute('aria-label')||x.className).slice(0,4)})")
                if i in (0, 3): print("  table", T(), st)
                if st["s"] == "wait" or not st["c"]: break
                if st["b"]:
                    try: await pg.locator("#ttTable button:visible").nth(min(i, st["c"] - 1)).click(timeout=1500)
                    except Exception as e: print("  click", str(e)[:100])
            print("cards done", T(), st)
            for i in range(90):
                s = await pg.evaluate("(JT_TAROT_AI.state()||{}).state")
                if s and s != "wait": break
                await pg.wait_for_timeout(1000)
            print("answer", T(), s); await pg.reload(wait_until="domcontentloaded"); await pg.wait_for_selector(".tt-tp")
        await ctx.close()
