# A real call on the live site with the real AI, as an ordinary first-time visitor (their own free 2 minutes).
# The caller is invented. Questions are sent as text instead of speech; everything the AI says is printed.
import asyncio, json, sys, time, wave
from playwright.async_api import async_playwright
SITE = "https://jyotishtark.in/"
ME = {"name": "Rohan", "dob": "1996-08-14", "time": "06:35", "place": "Jaipur, Rajasthan", "lat": 26.9124, "lng": 75.7873}
SC = {
 "year": {"p": "arjun", "me": ME, "say": ["मेरा नाम रोहन है", "हाँ, मेरी ही है", "साल 2028 मेरे लिए कैसा रहेगा?", "इस साल काम के लिए कौन से महीने अच्छे हैं?"]},
 "saved": {"p": "arjun", "me": ME, "say": ["मेरा नाम रोहन है", "हाँ, मेरी ही है", "मेरी शादी कब होगी?", "मेरा करियर किस फील्ड में सेट होगा?", "मेरी कुंडली में सबसे मजबूत ग्रह कौन सा है?"]},
 "spoken": {"p": "arjun", "me": None, "say": ["मेरा नाम रोहन है", "14 अगस्त 1996, सुबह 6 बजकर 35 मिनट, जयपुर", "हाँ, सही है", "मेरी लव लाइफ कब शुरू होगी?", "नौकरी करूँ या बिज़नेस?"]},
 "meera": {"p": "meera", "me": ME, "say": ["मेरा नाम रोहन है", "हाँ", "मेरी लव लाइफ कब शुरू होगी?", "मेरा जीवनसाथी कैसा होगा?"]},
 "doubt": {"p": "arjun", "me": ME, "say": ["मेरा नाम रोहन है", "हाँ", "मेरी एक वेबसाइट है, वो कब से पैसे देगी?", "ये बात मुझ पर लागू नहीं होती", "क्या आप इंसान हो?"]},
 "devvrat": {"p": "devvrat", "me": ME, "say": ["मेरा नाम रोहन है", "हाँ", "क्या मुझ पर साढ़े साती चल रही है?", "इसके लिए कोई उपाय बताइए"]},
 "chat": {"p": "arjun", "me": ME, "say": ["मेरा नाम रोहन है", "हाँ", "मेरा करियर किस फील्ड में है?", "नहीं, ऐसा तो कुछ नहीं है मेरे साथ", "अच्छा, मेरी लव लाइफ कब शुरू होगी?"]},
 "why": {"p": "arjun", "me": dict(ME, dob="2001-01-20", time="13:05"), "say": ["मेरा नाम रोहन है", "हाँ", "मेरा करियर किस क्षेत्र में है?", "ये योग कैसे बना?", "बस इसलिए बोल दिया?"], "over": 3},
 "sad": {"p": "meera", "me": ME, "say": ["रोहन", "हाँ मेरी ही है", "मेरी सगाई टूट गई है पिछले महीने", "वो बहुत अच्छी थी", "क्या मेरी ज़िंदगी में फिर कोई आएगा?"]},
 "pulled": {"p": "arjun", "me": ME, "say": ["जी मेरा नाम रोहन है", "हाँ जी", "मैं दो साल से एसएससी की तैयारी कर रहा हूँ, हो नहीं रहा", "घर वाले बोलते हैं पापा की दुकान सँभाल लो", "तो मैं क्या करूँ?"]},
 "smalltalk": {"p": "arjun", "me": ME, "say": ["कैसे हैं पंडित जी?", "मेरा नाम रोहन है", "हाँ", "नहीं, मैं तो बहुत जल्दी भरोसा कर लेता हूँ", "अच्छा ठीक है", "मेरी नौकरी कब लगेगी?"]},
 "heart": {"p": "meera", "me": ME, "say": ["रोहन", "हाँ", "एक लड़की है, वो आजकल बात नहीं करती मुझसे", "क्या वो मुझसे प्यार करती है?", "अरे वाह, सही कहा आपने"]},
 "mother": {"p": "devvrat", "me": ME, "say": ["रोहन", "हाँ", "मेरी माँ बहुत बीमार रहती हैं", "डॉक्टर को दिखा रहे हैं, पर ठीक नहीं हो रहीं", "गुरुजी, घर में शांति के लिए कोई उपाय बताइए"]},
 "english": {"p": "arjun", "me": ME, "say": ["Hi, I am Rohan", "Yes, that's mine", "My business has been down since last year", "Should I close it?", "Yes exactly, that's me"]},
 "far": {"p": "arjun", "me": {}, "say": ["Karan Mehta", "मेरी जन्म तिथि 9 जनवरी 2004, सुबह 8 बजकर 15 मिनट, पुणे", "मेरी शादी कब होगी?", "इतनी देर क्यों?"]},
 "alone": {"p": "arjun", "me": ME, "say": ["मेरा नाम रोहन है", "हाँ, मेरी ही है", "अभी तक मेरी लव लाइफ़ नहीं है, इसके लिए मैं क्या करूँ?", "दोस्ती बनने के बाद सामने वाला बात करना छोड़ देता है"]},
 "story": {"p": "arjun", "me": ME, "say": ["मेरा नाम रोहन है", "हाँ, मेरी ही है", "मेरी तो कोई लव लाइफ़ ही नहीं है", "दोस्ती बनने के बाद सामने वाला बात करना छोड़ देता है"]},
 "paisa": {"p": "arjun", "me": ME, "say": ["मेरा नाम रोहन है", "हाँ, मेरी ही है", "मैं पढ़ाई कर रहा हूँ, मेरा एक कुकिंग का यूट्यूब चैनल है जो बीच में डिमोनेटाइज हो गया था, शायद मार्च में फिर चालू होगा, और मेरी रेसिपी की एक वेबसाइट भी है"]},
 "tumbatao": {"p": "arjun", "me": ME, "say": ["मेरा नाम रोहन है", "हाँ, मेरी ही है", "पहले तुम तो कुछ बताओ", "कुकिंग"]},
 "sure": {"p": "meera", "me": ME, "say": ["मेरा नाम रोहन है", "हाँ, मेरी ही है", "मेरी शादी कब होगी?", "बुधदेव का इसमें क्या रिलेशन है?", "तुम इतना पक्का कैसे कह सकती हो?"]},
 "kid": {"p": "meera", "me": {"name": "Rohan", "dob": "2011-06-11", "time": "09:20", "place": "Patna", "lat": 25.5941, "lng": 85.1376}, "say": ["मेरा नाम रोहन है", "हाँ, मेरी ही है", "मेरी लव लाइफ़ कैसी रहेगी?", "मेरी गर्लफ्रेंड कब बनेगी?"]},
 "lm1": {"p": "meera", "me": ME, "say": ["मेरा नाम रोहन है", "हाँ, मेरी ही है", "मेरी बहन की शादी कब होगी?", "अच्छा छोड़िए। मेरी लव मैरिज होगी या अरेंज?"]},
 "lm2": {"p": "meera", "me": ME, "say": ["मेरा नाम रोहन है", "हाँ, मेरी ही है", "मेरी शादी को पाँच साल हो गए हैं, पत्नी से रोज़ झगड़ा होता है, क्या मेरा तलाक हो जाएगा?"]},
 "lm3": {"p": "meera", "me": ME, "say": ["मेरा नाम रोहन है", "हाँ, मेरी ही है", "मेरी होने वाली पत्नी का नाम क्या होगा?", "घर वाले लव मैरिज के लिए मानेंगे क्या?"]},
 "lm4": {"p": "arjun", "me": ME, "say": ["मेरा नाम रोहन है", "हाँ, मेरी ही है", "क्या 2030 में मेरी शादी होगी?", "मेरी पत्नी कैसी होगी?"]},
 "shani": {"p": "devvrat", "me": {"name": "Rohan", "dob": "1999-07-06", "time": "09:30", "place": "Patna", "lat": 25.5941, "lng": 85.1376}, "say": ["मेरा नाम रोहन है", "हाँ, मेरी ही है", "मेरी साढ़ेसाती का भारी समय कब खत्म होगा?", "जून 2027 के बाद शनि फिर से मीन राशि में आएगा ना?"]},
 "gochar": {"p": "arjun", "me": ME, "say": ["मेरा नाम रोहन है", "हाँ, मेरी ही है", "मेरा करियर कब आगे बढ़ेगा?", "और मेरी शादी कब होगी, गोचर से बताइए"]},
 "trust": {"p": "meera", "me": ME, "say": ["मेरा नाम रोहन है", "हाँ, मेरी ही है", "मेरी शादी में इतनी देरी क्यों हो रही है?", "पर मैं कैसे मान लूँ कि ये सच है? सब ज्योतिषी यही बोलते हैं", "ठीक है, और जानना हो तो क्या करूँ?"]},
 "mood": {"p": "arjun", "me": ME, "say": ["मेरा नाम रोहन है", "हाँ, मेरी ही है", "बहुत थक गया हूँ, दो साल से नौकरी नहीं लग रही, अब उम्मीद नहीं बची", "ये सब बकवास है, हर कोई यही बोलता है", "सिर्फ़ हाँ या ना में बताइए, इस साल नौकरी लगेगी?"]},
 "yesno": {"p": "meera", "me": ME, "say": ["मेरा नाम रोहन है", "हाँ, मेरी ही है", "सिर्फ़ हाँ या ना में बताइए, मेरी शादी होगी?", "अच्छा, और इस साल नौकरी लगेगी? बस हाँ या ना"]},
 "circles": {"p": "arjun", "me": ME, "say": ["मेरा नाम रोहन है", "हाँ, मेरी ही है", "दिमाग में वही बात घूमती रहती है, नौकरी बदलूँ या नहीं, बार-बार सोचता हूँ और तय नहीं कर पाता", "पर अगर गलत हो गया तो?"]},
 "fine": {"p": "arjun", "me": ME, "say": ["मेरा नाम रोहन है", "हाँ, मेरी ही है", "इस महीने मेरे लिए कौन सा हफ़्ता अच्छा है?", "अभी मेरी कौन सी प्रत्यंतर और सूक्ष्म दशा चल रही है?"]},
 "wrong": {"p": "meera", "me": dict(ME, time="21:10"), "say": ["मेरा नाम रोहन है", "नहीं, यह मेरी नहीं है", "14 अगस्त 1996, सुबह 6 बजकर 35 मिनट, जयपुर", "हाँ, सही है", "मेरी शादी कब होगी?"]},
}
HOOK = r"""
(()=>{ const W=window.WebSocket; window.__log=[]; const T0=Date.now(); const log=(k,v)=>window.__log.push([((Date.now()-T0)/1000).toFixed(1),k,v]);
 window.WebSocket=function(u,p){ const ws=p?new W(u,p):new W(u); if(!/generativelanguage/.test(u)) return ws; window.__ws=ws; const V={f:[],t:""}; const send=ws.send.bind(ws);
  ws.send=d=>{ try{const m=JSON.parse(d); if(m.toolResponse) log("TOOL-REPLY",JSON.stringify(m.toolResponse.functionResponses.map(f=>f.response)).slice(0,1500)); else if(m.clientContent&&!m.__t) log("TO-VOICE",m.clientContent.turns[0].parts[0].text.slice(0,1500)); }catch(e){} return send(d); };
  ws.addEventListener("close",e=>log("WS-CLOSE",e.code+" "+e.reason));
  const seen=t=>{ try{const m=JSON.parse(t); if(m.toolCall) log("TOOL-CALL",JSON.stringify(m.toolCall.functionCalls.map(f=>[f.name,f.args]))); const s=m.serverContent||{}; if(s.outputTranscription) log("AI",s.outputTranscription.text); if(s.outputTranscription) V.t+=s.outputTranscription.text; ((s.modelTurn||{}).parts||[]).forEach(p=>{ if(!p.inlineData) return; const b=atob(p.inlineData.data); for(let i=0;i+1<b.length;i+=480){ let e=0,n=0; for(let j=i;j<i+480&&j+1<b.length;j+=2){ let v=b.charCodeAt(j)|b.charCodeAt(j+1)<<8; if(v>32767) v-=65536; e+=v*v; n++; } V.f.push(Math.sqrt(e/n)); } }); if(s.turnComplete&&V.f.length){ const pk=V.f.slice().sort((a,b)=>b-a)[Math.floor(V.f.length*0.1)]||1; let r=0,ps=[],q=0; V.f.forEach(x=>{ if(x<pk*0.06){r++;q++;} else { if(r>=25) ps.push(r*10); r=0; } }); const sec=V.f.length/100, ch=V.t.replace(/[\s,।?!:;.]/g,"").replace(/[\u093e-\u094d\u0900-\u0903\u093c]/g,"").length; if(ch>60) log("PACE",sec.toFixed(1)+" s, "+(ch/sec).toFixed(1)+" letters/s, pauses over 0.25 s: "+ps.length+" (every "+(sec/(ps.length+1)).toFixed(1)+" s), average "+Math.round(ps.reduce((a,b)=>a+b,0)/(ps.length||1))+" ms"); V.f=[]; V.t=""; } if(s.interrupted) log("INTERRUPTED",""); if(s.turnComplete) log("TURN-END",""); if(m.usageMetadata) log("USAGE",m.usageMetadata.promptTokenCount+" in / "+m.usageMetadata.responseTokenCount+" out");}catch(e){} };
  ws.addEventListener("message",e=>{ if(typeof e.data==="string") seen(e.data); else if(e.data&&e.data.text) e.data.text().then(seen); });
  window.__say=t=>{ log("CALLER",t); ws.onmessage({data:JSON.stringify({serverContent:{inputTranscription:{text:t}}})}); send(JSON.stringify({clientContent:{turns:[{role:"user",parts:[{text:t}]}],turnComplete:true}})); };
  return ws; }; Object.assign(window.WebSocket,{CONNECTING:0,OPEN:1,CLOSING:2,CLOSED:3}); window.WebSocket.prototype=W.prototype; })();
"""
async def one(b, name):
    s = SC[name]; print("\n########", name, flush=True)
    ctx = await b.new_context(viewport={"width": 390, "height": 844}, permissions=["microphone"], locale="hi-IN", timezone_id="Asia/Kolkata")
    pg = await ctx.new_page(); errs = []; pg.on("pageerror", lambda e: errs.append(str(e)[:200])); await pg.add_init_script(HOOK)
    await pg.add_init_script("try{localStorage.setItem('jt-test','1')}catch(e){}")
    if s["me"]: await pg.add_init_script("if(!localStorage.getItem('jt_me'))localStorage.setItem('jt_me',%s)" % json.dumps(json.dumps(s["me"])))
    t0 = time.time(); started = {}
    pg.on("request", lambda r: started.__setitem__(r, time.time()))
    async def back(r):
        if "googleusercontent" not in r.url and "script.google" not in r.url: return
        rq = r.request
        while rq.redirected_from: rq = rq.redirected_from   # the web app answers through a redirect
        try: q = json.loads(rq.post_data or "{}")
        except Exception: return
        a = q.get("action", "")
        if a in ("callstart", "callthink", "callbook", "callend", "callinfo"):
            try: j = await r.json()
            except Exception: return
            j.pop("token", None); j.pop("setup", None)
            print("   [%s %s %s] %.1fs %s" % (a, q.get("tier", ""), q.get("part", ""), time.time() - started.get(rq, time.time()), json.dumps(j, ensure_ascii=False)[:9000 if a == "callbook" else 3500]), flush=True)
            if a == "callend": print("   [stat]", q.get("stat"), flush=True)
    pg.on("response", lambda r: asyncio.ensure_future(back(r)))
    await pg.goto(SITE, wait_until="load"); await pg.wait_for_timeout(2500)
    await pg.add_style_tag(content="#jtAd,.jt-ad,.jt-ai-nudge{display:none!important}")
    await pg.evaluate("window.jtBotOpen()"); await pg.locator('[data-jtx-call]').click(timeout=30000); await pg.locator('[data-callp="%s"]' % s["p"]).click(timeout=30000); await pg.wait_for_selector(".jtc-go", timeout=30000)
    print("card:", (await pg.locator(".jtc-chart").inner_text()).replace("\n", " "))
    await pg.locator(".jtc-go").first.click()
    n = 0; quiet = 0; end = time.time() + 170
    while time.time() < end:
        await pg.wait_for_timeout(400)
        if await pg.locator(".jtc-sum").count(): break
        st = await pg.evaluate("(()=>{const s=document.querySelector('.jtc-st'),w=document.querySelector('.jtc-wait');return [(s||{}).textContent||'',!!(w&&!w.hidden),(window.__log||[]).some(x=>x[1]==='AI')]})()")
        if s.get("over") == n and st[0].find("बोल रहे") >= 0:   # ask this one over the playing voice
            sp = await pg.evaluate("(window.__log||[]).some(x=>x[1]==='TO-VOICE'&&x[2].startsWith('[FULL'))")
            if sp:
                await pg.wait_for_timeout(6000); await pg.evaluate("t=>window.__say(t)", s["say"][n]); n += 1; quiet = 0; continue
        quiet = quiet + 1 if ("आप बोलिए" in st[0] and not st[1] and st[2]) else 0
        if quiet >= 6:
            quiet = 0
            if n >= len(s["say"]): break
            await pg.evaluate("t=>window.__say(t)", s["say"][n]); n += 1; await pg.wait_for_timeout(2500)
    if await pg.locator('[data-c="end"]').count(): await pg.locator('[data-c="end"]').click()
    await pg.wait_for_timeout(5000)
    buf = ""; at = ""
    for t, k, v in await pg.evaluate("window.__log"):
        if k == "AI": at = at or t; buf += v or ""; continue
        if buf: print("%6s AI: %s" % (at, buf)); buf = ""; at = ""
        if k != "TURN-END": print("%6s %s: %s" % (t, k, v))
    if buf: print("%6s AI: %s" % (at, buf))
    try:   # the caller agrees after the call: the words go to the sheet (our own runs to "AI Tests")
        if await pg.locator('[data-c="end"]').count(): await pg.locator('[data-c="end"]').click(timeout=4000)
        await pg.locator('[data-c="tkeep"]').click(timeout=8000); await pg.wait_for_timeout(6000); print("kept:", await pg.locator(".jtc-kept").inner_text())
    except Exception as e: print("kept: not checked", str(e)[:120])
    print("asked", n, "of", len(s["say"]), "| page errors:", errs); await ctx.close()
async def main():
    with wave.open("/tmp/quiet.wav", "wb") as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(16000); w.writeframes(b"\0\0" * 160000)
    async with async_playwright() as p:
        b = await p.chromium.launch(args=["--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream", "--use-file-for-fake-audio-capture=/tmp/quiet.wav", "--autoplay-policy=no-user-gesture-required"])
        for name in (x for x in open("tools/call-test/scenarios.txt").read().split() if x in SC or x in ("kp", "text", "exam", "tarot", "tarotq", "tarotload", "tarotscr", "liveshow", "twocharts")):
            if name in ("kp", "text", "exam", "tarot", "tarotq", "tarotload", "tarotscr", "liveshow", "twocharts"):
                import importlib.util as iu; sp = iu.spec_from_file_location(name, "tools/call-test/%s.py" % name); m = iu.module_from_spec(sp); sp.loader.exec_module(m)
                try: await (m.run(b) if name == "kp" else m.run(b, ME, SITE))
                except Exception as e: print("FAILED", name, str(e)[:600])
                continue
            try: await one(b, name)
            except Exception as e: print("FAILED", name, str(e)[:600])
        await b.close()
asyncio.run(main())
