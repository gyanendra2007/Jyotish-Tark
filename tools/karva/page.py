#!/usr/bin/env python3
"""karva-chauth-vrat-katha.html from katha.txt + card of the book. Run after pdf.py; safe to run again."""
import re,os,sys,json
H=os.path.dirname(os.path.abspath(__file__)); R=os.path.normpath(H+'/../..'); sys.path[:0]=[R+'/tools',H]; os.chdir(R)
import karva_data as K, datetime
from pypdf import PdfReader
def clk(s): d=datetime.datetime.fromisoformat(s); h=d.hour; return ('रात' if h>=20 else 'शाम' if h>=16 else 'सुबह')+f' {h%12 or 12}:{d.minute:02d}'
F='karva-chauth-vrat-katha.html'; t=open(F,encoding='utf8').read(); r=K.row()
H4='<h4 class="ek-h4" style="font-family:inherit;font-size:1.08em;font-weight:700;margin:1.5em 0 .45em">'
o=''
for k,n,w,*_ in K.LIST:
    L=[l for l in K.KA[k] if l.strip()]; note=[l[1:-1] for l in L if l[0]=='(']; L=[l for l in L if l[0]!='(']; msg=L.pop()
    o+=f'<h3 class="bk-sub" id="k-{k}">{n}</h3>\n'+'\n'.join(f'{H4}{l[2:]}</h4>' if l[:2]=='##' else f'<p class="bk-prose">{l}</p>' for l in L)+f'\n<p class="bk-prose"><b>कथा का संदेश:</b> {msg}</p>\n'+''.join(f'<p class="bk-prose"><small>{x}</small></p>\n' for x in note)
o+='<h3 class="bk-sub">पूजा के मंत्र</h3>\n'+''.join(f'<p class="bk-v"><span class="bk-tag">{a}</span>{b}<span class="bk-mean">{c}</span></p>\n' for a,b,c in K.MANTRA)
i=t.index('id="bkText"'); i=t.index('>',i)+1; t=t[:i]+'\n'+o+'      '+t[t.index('</div>',i):]
t=re.sub(r'<p class="bk-src">.*?</p>','<p class="bk-src">घटनाएँ और नाम लोक-परंपरा और व्रत कथाओं के प्रचलित रूप के हैं। भाषा हमारी अपनी है। अलग-अलग पुस्तकों में छोटी बातें अलग मिल सकती हैं।</p>',t,count=1,flags=re.S)
t=re.sub(r'<p class="rs-lead">.*?</p>','<p class="rs-lead">वीरावती की पूरी व्रत कथा, करवा और मगरमच्छ, द्रौपदी और गणेश जी की कथा, पूजा की विधि, मंत्र और 2027 में आपके शहर का चंद्रोदय। साथ में मुफ़्त PDF।</p>',t,count=1,flags=re.S)
t=re.sub(r'<ul class="bk-facts">.*?</ul>',f'<ul class="bk-facts"><li><b>करवा चौथ 2027</b><span>सोमवार, 18 अक्टूबर</span></li><li><b>चंद्रोदय, नई दिल्ली</b><span>{clk(r["c"][0])}</span></li><li><b>कथाएँ</b><span>चार, सरल हिंदी में</span></li></ul>',t,count=1,flags=re.S)
pdf='Karva_Chauth_Vrat_Katha.pdf'; n=len(PdfReader(pdf).pages); kb=round(os.path.getsize(pdf)/1024)
card=f'<section class="rs-sec no-print" id="kcBook"><h2>करवा चौथ व्रत कथा PDF</h2><div style="display:flex;gap:18px;align-items:flex-start;flex-wrap:wrap"><a href="{pdf}" target="_blank" rel="noopener"><img src="images/karva-chauth-book.webp" width="140" height="199" alt="करवा चौथ व्रत कथा PDF का आवरण" loading="lazy" style="width:140px;height:auto;display:block;border-radius:6px"></a><div style="flex:1;min-width:220px"><p style="margin-top:0">चार कथाएँ, पूजा की विधि, मंत्र, चंद्रोदय और दो आरती। मोबाइल में रखें या छपवा लें।</p><div class="rs-cta-row" style="margin-top:14px;display:flex;gap:12px;flex-wrap:wrap"><a class="rs-btn solid" href="{pdf}" download="Karva_Chauth_Vrat_Katha_Jyotish_Tark.pdf">PDF डाउनलोड करें (मुफ़्त, {n} पेज, {kb} KB)</a><a class="rs-btn line" href="{pdf}" target="_blank" rel="noopener">खोलकर पढ़ें</a></div></div></div></section>'
sam=f'<section class="rs-sec" id="samay"><h2>करवा चौथ 2027: तारीख और चंद्रोदय</h2><p><b>सोमवार, 18 अक्टूबर 2027।</b> चतुर्थी तिथि 18 अक्टूबर, {clk(r["b"])} से 19 अक्टूबर, {clk(r["e"])} तक है। चाँद चतुर्थी में 18 अक्टूबर की शाम को निकलता है, इसलिए व्रत इसी दिन है। नई दिल्ली में पूजा का समय शाम 5:49 से 7:04 तक है।</p><div class="vm-wrap" style="overflow-x:auto"><table class="vm-table" style="min-width:0"><caption>चंद्रोदय: 18 अक्टूबर 2027</caption><thead><tr><th scope="col">शहर</th><th scope="col">चंद्रोदय</th></tr></thead><tbody>'+''.join(f'<tr><td>{c[0]}</td><td><b>{clk(x)}</b></td></tr>' for c,x in zip(K.CITY,r['c']))+'</tbody></table></div><p class="rs-note">*काठमांडू का समय नेपाल के समय में है। पहाड़, इमारत या बादल हों, तो चाँद कुछ देर से दिखता है।</p></section>'
t=re.sub(r'<section class="rs-sec no-print" id="kcBook">.*?</section>\s*<section class="rs-sec" id="samay">.*?</section>\s*','',t,flags=re.S)
i=t.index('<section class="rs-sec" id="bhav">'); j=t.index('<section class="rs-sec" id="faq">')
vid='<section class="rs-sec" id="vidhi">\n      <h2>व्रत और पूजा की विधि</h2>\n      <ol class="fx-steps">'+''.join(f'<li>{x}</li>' for x in K.VIDHI)+'</ol>\n      <p class="rs-note"><b>सेहत का ध्यान रखें।</b> गर्भावस्था, मधुमेह, रक्तचाप, किडनी की बीमारी या रोज़ की दवा हो, तो निर्जल व्रत न रखें और डॉक्टर से पूछें। दवा समय पर लें। फलाहार के साथ रखा व्रत भी पूरा माना जाता है।</p>\n    </section>'
bhav=t[i:t.index('</section>',i)+10]
Q=[('2027 में करवा चौथ कब है?',f'सोमवार, 18 अक्टूबर 2027 को। नई दिल्ली में चंद्रोदय {clk(r["c"][0])} बजे के आसपास है।'),('व्रत बीच में टूट जाए, तो क्या करें?','डरें नहीं। माता पार्वती और गणेश जी से मन में क्षमा माँगें और शाम की पूजा कर लें। तबीयत ठीक न हो, तो पानी और भोजन लेना ही सही है।'),('बादल हों और चाँद न दिखे, तो?','पंचांग में दिए चंद्रोदय के समय के बाद चाँद की दिशा, यानी पूर्व की ओर मुख करके अर्घ्य दें और व्रत खोल लें।'),('चाँद को छलनी से क्यों देखते हैं?','यह लोक-रीति है। कथा में भाइयों ने छलनी के पीछे दीपक रखकर नकली चाँद दिखाया था। इसलिए छलनी से असली चाँद देखकर अर्घ्य दिया जाता है।'),('क्या कुँवारी लड़कियाँ यह व्रत रख सकती हैं?','कई परिवारों में रखती हैं। वे शिव-पार्वती की पूजा करके कथा सुनती हैं। कुछ घरों में तारों को अर्घ्य देने की रीति है।'),('वीरावती की कथा अलग-अलग क्यों मिलती है?','यह लोककथा है और हर क्षेत्र में थोड़ी अलग सुनाई जाती है। कहीं पिता साहूकार हैं, कहीं ब्राह्मण। मुख्य बात एक ही है: धीरज और सच्ची श्रद्धा।')]
faq='<section class="rs-sec" id="faq">\n      <h2>अक्सर पूछे जाने वाले प्रश्न</h2>\n      <div class="rs-faq">\n'+'\n'.join(f'<details><summary>{a}</summary><p>{b}</p></details>' for a,b in Q)+'\n      </div>\n    </section>'
t=t[:i]+card+'\n\n    '+sam+'\n\n    '+bhav+'\n\n    '+vid+'\n\n    '+faq+t[t.index('</section>',j)+10:]
def ld(m):
    d=json.loads(m[1])
    for g in d.get('@graph',[]):
        if g['@type']=='FAQPage': g['mainEntity']=[{'@type':'Question','name':a,'acceptedAnswer':{'@type':'Answer','text':b}} for a,b in Q]
        if g['@type']=='Article': g.update(headline='करवा चौथ व्रत कथा: पूरी कथा, विधि और 2027 का चंद्रोदय',description=DS,dateModified='2026-12-25',image='https://jyotishtark.in/images/karva-chauth-book.webp')
    return '<script type="application/ld+json">'+json.dumps(d,ensure_ascii=False)+'</script>'
DS='करवा चौथ की पूरी व्रत कथा सरल हिंदी में: वीरावती, करवा और मगरमच्छ, द्रौपदी और गणेश जी की कथा, पूजा विधि, मंत्र, 2027 की तारीख, चंद्रोदय और मुफ़्त PDF।'; TT='करवा चौथ व्रत कथा: पूरी कथा, विधि, चंद्रोदय 2027 और PDF'
t=re.sub(r'<script type="application/ld\+json">(.*?)</script>',ld,t,flags=re.S)
t=re.sub(r'<title>.*?</title>',f'<title>{TT}</title>',t,count=1); t=re.sub(r'(<meta (?:name|property)="(?:og:|twitter:)?description" content=")[^"]*',lambda m:m[1]+DS,t); t=re.sub(r'(<meta (?:name|property)="(?:og|twitter):title" content=")[^"]*',lambda m:m[1]+TT,t)
open(F,'w',encoding='utf8').write(t); print(n,kb)
