# Asks the live KP expert (Acharya Vedant) a few questions about an invented chart and prints facts and answers.
import asyncio, json
from playwright.async_api import async_playwright
QS = ["मेरी शादी कब होगी?", "मेरे लिए नौकरी ठीक है या व्यापार?", "मेरा जन्म समय 10 मिनट आगे-पीछे हो सकता है, तो क्या जवाब बदल जाएगा?", "क्या मैं विदेश जाऊँगा? कैसे पता चला?", "मेरी मौसी की चाभी खो गई है, क्या मिलेगी?"]
async def run(b):
    ctx = await b.new_context(viewport={"width": 390, "height": 844}, locale="hi-IN", timezone_id="Asia/Kolkata"); pg = await ctx.new_page()
    await pg.goto("https://jyotishtark.in/kp-astrology.html", wait_until="load"); await pg.wait_for_function("window.JTKPAI && window.JTKP && window.BirthChartCalculator", timeout=30000)
    api = await pg.evaluate("fetch('jt-ai.js').then(r=>r.text()).then(t=>(t.match(/https:\\/\\/script\\.google\\.com\\/macros\\/s\\/[^\"']+/)||[''])[0])")
    facts = await pg.evaluate("(()=>{const o={name:'Rohan',dob:'1996-08-14',time:'06:35',lat:26.9124,lng:75.7873,place:'Jaipur, Rajasthan',gender:'male',status:'single',lang:'hi'};return JTKPAI.facts(o,JTKPAI.read(o))})()")
    print("FACTS\n" + facts); hist = []; sid = "kptest" + str(id(b))[-8:]
    for q in QS:
        r = await pg.evaluate("a=>fetch(a.api,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(a.b)}).then(r=>r.json())", {"api": api, "b": {"action": "ai", "q": q, "hist": hist, "ctx": facts, "lang": "hi", "page": "kp-astrology.html", "sid": sid, "persona": "kp", "test": 1}})
        t = r.get("text") or r.get("answer") or r.get("a") or json.dumps(r, ensure_ascii=False)
        t = await pg.evaluate("a=>JTKPAI.clean(a.t,a.f,a.l)", {"t": t, "f": facts, "l": any("](kp-astrology.html" in h["t"] for h in hist)})
        print("\nQ:", q, "\nA:", t, "\n(sentences cut:", await pg.evaluate("JTKPAI.clean.cut"), ")", flush=True); hist += [{"r": "u", "t": q}, {"r": "a", "t": t[:1500]}]; await pg.wait_for_timeout(4500)
    for topic, n, q, lang in [("lost", 118, "मेरी मौसी की चाभी खो गई है, क्या मिलेगी?", "hi"), ("love", 11, "kya mujhe june 2027 tak pyaar milega?", "hi"), ("job", 7, "क्या इस साल नौकरी बदलेगी?", "hi"), ("money", 201, "Will my friend return my money?", "en")]:
        x = await pg.evaluate("a=>{const X=JTKPAI.prashna({topic:a[0],n:a[1],q:a[2],lang:a[3],when:Date.now()});return X.facts}", [topic, n, q, lang])
        r = await pg.evaluate("a=>fetch(a.api,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(a.b)}).then(r=>r.json())", {"api": api, "b": {"action": "ai", "mode": "kpq", "q": "Answer the visitor's question from this question chart.", "hist": [], "ctx": "READING LANGUAGE: " + ("English" if lang == "en" else "Hindi in Devanagari, simple everyday words") + "\n" + x, "lang": lang, "page": "kp-astrology.html", "sid": sid, "persona": "kp", "test": 1}})
        print("\nPRASHNA", topic, n, q, "\n" + "\n".join(l for l in x.split("\n") if l[:4] in ("VERD", "TIME", "DELA", "The ")), "\nA:", r.get("text") or r, flush=True); await pg.wait_for_timeout(4500)
    await ctx.close()
