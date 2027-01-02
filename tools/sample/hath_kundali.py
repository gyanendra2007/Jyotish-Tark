"""Makes samples/hath-kundali-namuna-{hi,en,bn}.pdf from the report engine itself (invented person, jt-jod-report.js sample). Needs python3 -m http.server 8765 in the repo and the fontsource fonts in /tmp/ft; the letters are in hath_kundali.json."""
import asyncio,glob,os,re,json,sys
from playwright.async_api import async_playwright
css=''
for pk,nm,ws in [('mukta','Mukta',(400,600,700)),('hind-siliguri','Hind Siliguri',(400,600,700)),('tiro-devanagari-hindi','Tiro Devanagari Hindi',(400,)),('tiro-bangla','Tiro Bangla',(400,))]:
    for w in ws:
        css+=open(f'/tmp/ft/node_modules/@fontsource/{pk}/{w}.css').read().replace('./files/',f'https://ft.local/{pk}/files/')
LET=json.load(open('tools/sample/hath_kundali.json')) if os.path.exists('tools/sample/hath_kundali.json') else {}
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=glob.glob('/opt/pw-browsers/chromium-*/chrome-linux*/chrome')[0])
        for l,u in [('hi','hast-rekha.html'),('en','en/hast-rekha.html'),('bn','bn/hast-rekha.html')]:
            c=await b.new_context(viewport={'width':1100,'height':1400},timezone_id='Asia/Kolkata',service_workers='block'); pg=await c.new_page()
            async def rt(r):
                x=r.request.url
                if 'localhost' in x: return await r.continue_()
                if 'fonts.googleapis' in x: return await r.fulfill(content_type='text/css',body=css)
                if 'ft.local' in x: return await r.fulfill(path='/tmp/ft/node_modules/@fontsource/'+x.split('ft.local/')[1],headers={'access-control-allow-origin':'*'})
                await r.abort()
            await c.route('**/*',rt)
            await pg.goto('http://localhost:8765/'+u); await pg.wait_for_timeout(1500)
            f=await pg.evaluate("""async(L)=>{const o=window.JTVpr||{};const R=window.JTJodReport,S=window.JTHastReport.SAMPLE;const b={name:L[0],g:'male',dob:'1996-08-14',time:'06:40',place:'Prayagraj, Uttar Pradesh',lat:25.43,lng:81.84};
              const J=window.JTJod,H=window.JTPalm||window.PalmEngine;let fx='';const k=Object.keys(window).filter(k=>/letter|JTVpr|VPR/i.test(k));
              let cap='';const of=window.fetch;window.fetch=function(u,o){cap+=(o&&o.body||'')+'\\n';return Promise.reject(1)};try{await Promise.race([R.letter(S,b),new Promise(r=>setTimeout(r,3000))])}catch(e){}window.fetch=of;
              return {h:await R.build(S,b,{name:b.name,oid:'',letter:L[1]||'',img:location.origin+'/images/ui/hast-photo.webp'}),cap}}""",[{'hi':'रोहन (नमूना)','en':'Rohan (sample)','bn':'রোহন (নমুনা)'}[l],LET.get(l,'')])
            open(f'/tmp/facts_{l}.txt','w').write(f['cap'])
            h=f['h']
            sm={'hi':'नमूना रिपोर्ट','en':'sample report','bn':'নমুনা রিপোর্ট'}[l]; ln={'hi':'यह एक काल्पनिक व्यक्ति की नमूना रिपोर्ट है','en':'This is a sample report of an invented person','bn':'এটি এক কাল্পনিক ব্যক্তির নমুনা রিপোর্ট'}[l]
            h=h.replace(' · jyotishtark.in</span>',' · jyotishtark.in · '+sm+'</span>'); assert h.count('<div class="bt">')==1; h=h.replace('<div class="bt">','<div class="bt">'+ln+'<br>')
            p2=await c.new_page(); await p2.route('http://localhost:8765/x.html',lambda r:r.fulfill(content_type='text/html; charset=utf-8',body=h)); await p2.goto('http://localhost:8765/x.html'); await p2.wait_for_timeout(2500)
            await p2.emulate_media(media='print'); await p2.pdf(path=f'/tmp/jod_{l}.pdf',prefer_css_page_size=True,print_background=True)
            print(l,len(h),os.path.getsize(f'/tmp/jod_{l}.pdf'))
        await b.close()
asyncio.run(main())
