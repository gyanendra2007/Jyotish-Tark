# Kinds of questions people really send to the tarot page (names invented), asked on the live site with the real AI.
import json
QS = [["Health kab theek hoga"], ["Mujhe janna hai mere divorce case kab khtm hoga", "मानसिक शांति के लिए क्या उपाय करें?"],
      ["kya mujhe agle 3-4 mahine me karjon se mukti mil jayegi, yadi han to dhan kahan se ayega"], ["kya mujhe kahi se bina jane achanak bada dhan labh agle 15 dino me hoga"],
      ["kya mujhe agle ek saptah me nowkri milne ki khabar milegi", "ok"], ["Usne mujhe block kar diya tha, ab message bhi nahi karta. kya wo wapas aayega?"], ["Merey or merey pati ke beech sab theek hoga?"], ["Will I pass my exam?"], ["When will my health get better?"]]
RUN = """async (a) => { const w=ms=>new Promise(r=>setTimeout(r,ms)); const A=window.JT_TAROT_AI, h=document.getElementById('ttReading'); h.hidden=false;
  if(a.first){ h.innerHTML='<section class="tt-verdict"><h2>x</h2><div class="tt-meter">m</div></section>'; const d=window.JT_TAROT.deck.slice().sort(()=>Math.random()-.5);
    A.enhance(h,{picked:d.slice(0,3).map(c=>({card:c,reversed:Math.random()<.3})),q:a.q,name:'',prob:58,lang:document.documentElement.lang,pos:['a','b','c']}); }
  else { const t=h.querySelector('.tt-ai-f textarea'); t.value=a.q; h.querySelector('.tt-ai-f').requestSubmit(); }
  for(let i=0;i<90&&(!A.state()||A.state().state==='wait');i++) await w(500);
  const s=A.state(), l=s.thread[s.thread.length-1]; return {state:s.state, meter:!!h.querySelector('.tt-meter'), offer:[...h.querySelectorAll('.tt-ai-of a')].map(x=>x.dataset.of), a:l?l.t:''}; }"""
async def run(b, me, site):
    for page in ("tarot.html", "en/tarot.html"):
        ctx = await b.new_context(viewport={"width": 390, "height": 844}, locale="hi-IN", timezone_id="Asia/Kolkata")
        pg = await ctx.new_page(); await pg.goto(site + page, wait_until="load"); await pg.wait_for_function("window.JT_TAROT_AI&&window.JT_TAROT&&window.JTGuard")
        for qs in (QS if page == "tarot.html" else QS[7:]):
            for i, q in enumerate(qs):
                r = await pg.evaluate(RUN, {"q": q, "first": i == 0}); print("\n==== %s | %s | %s meter=%s offer=%s\n%s" % (page, q, r["state"], r["meter"], r["offer"], r["a"]), flush=True)
        await ctx.close()
