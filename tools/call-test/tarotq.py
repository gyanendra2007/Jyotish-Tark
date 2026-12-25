# Asks the tarot page the questions people really type (invented visitor) and prints what comes back.
import json
QS = [("tarot.html", "Ladke ke ghar se hm aayegi ye na", "लड़के वालों की तरफ से बात कब शुरू होगी?"), ("tarot.html", "क्या वो मुझसे सच में प्यार करता है?", ""), ("tarot.html", "मेरी शादी कब तक होगी?", ""), ("bn/tarot.html", "আমার কি এই বছর চাকরি বদলানো উচিত?", "")]
async def run(b, me, site):
    for pg0, q, q2 in QS:
        ctx = await b.new_context(viewport={"width": 390, "height": 844}, locale="hi-IN", timezone_id="Asia/Kolkata"); pg = await ctx.new_page(); errs = []; pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
        await pg.add_init_script("localStorage.setItem('jt-test','1')"); await pg.goto(site + pg0, wait_until="load"); await pg.wait_for_timeout(3000)
        await pg.evaluate("""q=>{const d=window.JT_TAROT.deck,p=[{card:d[(q.length*7)%78]},{card:d[(q.length*3+11)%78],reversed:true},{card:d[(q.length*5+31)%78]}],h=document.querySelector('#ttReading');h.hidden=false;h.innerHTML='<section class="tt-verdict"><h2>x</h2></section>';
          window.JT_TAROT_AI.enhance(h,{picked:p,q,name:'Aarav Sharma',prob:62,lang:'hi',pos:['a','b','c']})}""", q)
        async def wait():
            for i in range(60):
                await pg.wait_for_timeout(1000)
                if await pg.evaluate("(window.JT_TAROT_AI.state()||{}).state") != "wait": return i
        s = await wait(); print("\n######## tarot", pg0, "\nQ:", q, "(%s s)" % s, "\nA:", await pg.evaluate("(JT_TAROT_AI.state().thread.slice(-1)[0]||{}).t||JT_TAROT_AI.state().state"), flush=True)
        if q2:
            await pg.fill(".tt-ai-f textarea", q2); await pg.click(".tt-ai-f button[type=submit]"); s = await wait(); print("\nQ AGAIN:", q2, "(%s s)" % s, "\nA:", await pg.evaluate("(JT_TAROT_AI.state().thread.slice(-1)[0]||{}).t"), flush=True)
        print("page errors:", errs); await ctx.close()
