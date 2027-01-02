# Asks the four experts in the site's own text chat (invented visitor Rohan) and prints what comes back.
import json
QS = {"arjun": ["मुझे नौकरी करनी चाहिए या बिज़नेस?", "ये कैसे पता चला?"], "meera": ["मेरी शादी कब होगी?", "मेरा जीवनसाथी कैसा होगा?"], "devvrat": ["क्या मुझ पर साढ़ेसाती चल रही है?", "कोई सरल उपाय बताइए"], "tara": ["क्या मेरा रुका हुआ काम इस महीने पूरा होगा?", "मेरे प्यार के बारे में कार्ड क्या कहते हैं?"]}
async def run(b, me, site):
    for pid, qs in QS.items():
        ctx = await b.new_context(viewport={"width": 390, "height": 844}, locale="hi-IN", timezone_id="Asia/Kolkata"); pg = await ctx.new_page(); errs = []; pg.on("pageerror", lambda e: errs.append(str(e)[:200])); pg.on("console", lambda m: print("   ", m.text[:400], flush=True) if m.text.startswith("JT-CUT") else None)
        await pg.add_init_script("localStorage.setItem('jt-test','1');if(!localStorage.getItem('jt_me'))localStorage.setItem('jt_me',%s)" % json.dumps(json.dumps(me)))
        await pg.goto(site, wait_until="load"); await pg.wait_for_timeout(2500); await pg.wait_for_function("!!window.JT_ASK", timeout=30000); print("\n######## text", pid, flush=True)
        for q in qs:
            before = await pg.evaluate("(document.querySelector('.jt-ai-log')||{}).innerText||''")
            await pg.evaluate("a=>{window.JT_AI_PERSONA=a[0];window.JT_ASK(a[1])}", [pid, q])
            last = ""; same = 0
            for i in range(70):
                await pg.wait_for_timeout(1000); now = await pg.evaluate("(document.querySelector('.jt-ai-log')||{}).innerText||''"); same = same + 1 if now == last else 0; last = now
                if same >= 6 and not await pg.locator(".jt-ai-dots").count() and len(now) > len(before) + len(q) + 60: break
            i0 = last.rfind(q); print("\nQ:", q, "(%d s)" % (i - 5), "\nA:", last[i0 + len(q):] if i0 >= 0 else last[-1500:], flush=True)
        # the vote under an answer reaches the sheet (written as "test")
        print("vote:", await pg.evaluate("Promise.race([fetch(window.JTFB.api,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({action:'aifb',vote:'up',q:[...document.querySelectorAll('.jt-ai-u')].pop().innerText.trim(),a:'test',persona:'arjun',sid:localStorage.getItem('jt-ai-sid'),test:'1'})}).then(r=>r.text()),new Promise(r=>setTimeout(()=>r('no reply in 20 s'),20000))])"))
        print("page errors:", errs); await ctx.close()
