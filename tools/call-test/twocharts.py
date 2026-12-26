# One question, two charts one after the other in the same browser (invented birth details), then a child's chart.
import json
C = [({"dob": "1998-05-20", "time": "10:15", "place": "Pune", "lat": 18.5204, "lng": 73.8567}, ["tell about my marriage"]), ({"dob": "1994-08-14", "time": "06:35", "place": "Jaipur", "lat": 26.9124, "lng": 75.7873}, ["tell about my marriage"]), ({"dob": "2017-06-11", "time": "09:20", "place": "Patna", "lat": 25.5941, "lng": 85.1376}, ["tell about my marriage", "What is this child like?"])]
async def run(b, me, site):
    ctx = await b.new_context(viewport={"width": 390, "height": 844}, locale="en-IN", timezone_id="Asia/Kolkata"); pg = await ctx.new_page(); errs = []; pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
    await pg.add_init_script("localStorage.setItem('jt-test','1')")
    for c, qs in C:
        await pg.goto(site + "en/index.html", wait_until="load"); await pg.evaluate("c=>localStorage.setItem('jt_me',JSON.stringify(Object.assign({name:''},c)))", c); await pg.reload(wait_until="load"); await pg.wait_for_timeout(2500)
        for i, q in enumerate(qs):
            await pg.evaluate("q=>{if(!document.querySelector('.jt-ai-log'))window.JT_AI_PERSONA='meera';window.JT_ASK(q)}", q)
            for k in range(70):
                await pg.wait_for_timeout(1000)
                if not await pg.locator(".jt-ai-dots").count() and k > 3: break
            print("\n######## chart", c["dob"], "Q:", q, "(%s s)" % k, "\n", (await pg.locator(".jt-ai-log .jt-ai-b").last.inner_text()) if await pg.locator(".jt-ai-log .jt-ai-b").count() else (await pg.inner_text(".jt-ai-log"))[-1500:], flush=True)
    print("page errors:", errs); await ctx.close()
