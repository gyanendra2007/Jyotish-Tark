#!/usr/bin/env python3
"""satyanarayan-vrat-katha.html (five chapters, method, prasad, Purnima 2027) and hanuman-chalisa.html (meaning under every verse, two stories), with the PDF cards.
usage: NODE_PATH=... python3 tools/satya-hanuman/pages.py   (after pdf.py; safe to run again)"""
import re,os,sys,html,json,datetime
H0=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,H0); from data import *
import importlib.util as iu
sp=iu.spec_from_file_location('st_pages',H0+'/../stotra/pages.py'); pg=iu.module_from_spec(sp); sp.loader.exec_module(pg)
os.chdir(R); from pypdf import PdfReader
t0=datetime.date.today(); ISO=t0.isoformat(); UPD=f'{dm(t0)} {t0.year}'; S='https://jyotishtark.in/'
def card(pdf,img,h,p):
    n=len(PdfReader(pdf).pages); kb=round(os.path.getsize(pdf)/1024)
    return f'<section class="rs-sec no-print" id="shBook"><h2>{h}</h2><div style="display:flex;gap:18px;align-items:flex-start;flex-wrap:wrap"><a href="{pdf}" target="_blank" rel="noopener"><img src="images/{img}" width="140" height="199" alt="{h} का आवरण" loading="lazy" style="width:140px;height:auto;display:block;border-radius:6px"></a><div style="flex:1;min-width:220px"><p style="margin-top:0">{p}</p><div class="rs-cta-row" style="margin-top:14px"><a class="rs-btn solid" href="{pdf}" download="{pdf[:-4]}_Jyotish_Tark.pdf">PDF डाउनलोड करें (मुफ़्त, {n} पेज, {kb} KB)</a><a class="rs-btn line" href="{pdf}" target="_blank" rel="noopener">खोलकर पढ़ें</a></div></div></div></section>'
H4='<h4 class="ek-h4" style="font-family:inherit;font-size:1.08em;font-weight:700;margin:1.5em 0 .45em">'
def story(L,cls=' class="bk-prose"',lab='कथा का संदेश'):
    L=[l for l in L if l.strip()]; return '\n'.join(f'{H4}{html.escape(l[2:],False)}</h4>' if l.startswith('##') else f'<p{cls}>{"<b>"+lab+":</b> " if i==len(L)-1 else ""}{html.escape(l,False)}</p>' for i,l in enumerate(L))
ol=lambda a:'<ol class="fx-steps">'+''.join(f'<li>{x}</li>' for x in a)+'</ol>'
sec=lambda i,h,b:f'<section class="rs-sec" id="{i}"><h2>{h}</h2>{b}</section>'
def cut(t,i):
    a=re.search(r'\s*<section[^>]*id="'+i+'"',t)
    return t if not a else t[:a.start()]+t[t.index('</section>',a.start())+10:]
def before(t,mark,x): i=t.index(mark); return t[:i]+x+'\n\n    '+t[i:]
def faq(t,new):   # visible list and JSON-LD together
    m=re.search(r'<script type="application/ld\+json">(.*?)</script>',t,re.S); d=json.loads(m[1])
    for g in d['@graph']:
        if g['@type']=='FAQPage': g['mainEntity']=[{"@type":"Question","name":q,"acceptedAnswer":{"@type":"Answer","text":a}} for q,a in new]
        if g['@type']=='Article': g['dateModified']=ISO
    t=t[:m.start(1)]+json.dumps(d,ensure_ascii=False)+t[m.end(1):]
    t=re.sub(r'(<div class="rs-faq">).*?(</div>)',lambda k:k[1]+'\n'.join(f'<details><summary>{q}</summary><p>{a}</p></details>' for q,a in new)+k[2],t,flags=re.S)
    return re.sub(r'अपडेट: [^·<]* ·',f'अपडेट: {UPD} ·',t)
def meta(t,title,ds):
    t=re.sub(r'<title>.*?</title>',lambda _:f'<title>{title}</title>',t,flags=re.S)
    for a in ('name="description"','property="og:description"'): t=re.sub(r'(<meta '+a+r' content=")[^"]*',lambda m:m[1]+ds,t)
    return t
f='satyanarayan-vrat-katha.html'; t=pg.read(f); i=t.index('id="bkText"'); i=t.index('>',i)+1; e=t.index('</div>',i)
t=t[:i]+'\n'+'\n'.join(f'<h3 class="bk-sub" id="adhyay-{h[0]}">{NTH[int(h[0])-1]} अध्याय: {h[1]}</h3>\n{story(l)}\n<p class="bk-prose"><b>॥ {NTH[int(h[0])-1]} अध्याय सम्पूर्ण ॥</b> बोलो सत्यनारायण भगवान की जय।</p>' for h,l in AD)+'\n      '+t[e:]
t=re.sub(r'<p class="bk-src">.*?</p>','<p class="bk-src">यह कथा स्कंद पुराण के रेवा खंड के नाम से प्रचलित है। पाँचों अध्याय हमने सरल हिंदी में अपने शब्दों में लिखे हैं। यह संस्कृत का शब्द-शब्द अनुवाद नहीं है।</p>',t,flags=re.S)
for s in ('shBook','samagri','prasad','purnima','vidhi'): t=cut(t,s)
t=before(t,'<section class="bk-reader"',card('Shri_Satyanarayan_Vrat_Katha.pdf','satyanarayan-book.webp','श्री सत्यनारायण व्रत कथा PDF','पाँचों अध्याय, पूजा की सामग्री और विधि, प्रसाद बनाने का तरीका, दो आरतियाँ और 2027 की पूर्णिमा की तारीखें। इसे देखकर घर पर खुद कथा कर सकते हैं।'))
tb=lambda rows,head='':f'<table class="vm-table" style="min-width:0">{head}<tbody>'+''.join('<tr>'+f'<th scope="row" style="width:32%">{r[0]}</th>'+''.join(f'<td style="white-space:normal">{x}</td>' for x in r[1:])+'</tr>' for r in rows)+'</tbody></table>'
t=before(t,'<section class="rs-sec" id="faq"',sec('samagri','पूजा की सामग्री',tb(SAM))+'\n\n    '+sec('vidhi','पूजा की विधि',ol(VID)+f'<p class="rs-note">{FAST}</p>')+'\n\n    '+sec('prasad','प्रसाद की पंजीरी कैसे बनाएँ',ol(PRA))+'\n\n    '+sec('purnima','पूर्णिमा व्रत 2027 की तारीखें',tb([(n,f'<b>{dm(D(r["day"]))}, {WD[D(r["day"]).weekday()]}</b><br><small>तिथि {dm(D(r["e"]))}, {clk(r["e"])} तक</small>') for n,r in zip(PN,T)])+'<p class="rs-note">समय नई दिल्ली के लिए है। जिस दिन तिथि शाम से पहले समाप्त हो, उस दिन पूजा सुबह या दोपहर में करें। शरद पूर्णिमा की रात 14 अक्टूबर को है।</p>'))
t=faq(t,[('सत्यनारायण कथा किस दिन करें?','किसी भी शुभ दिन कर सकते हैं। पूर्णिमा, एकादशी, संक्रांति, गृह प्रवेश, विवाह और जन्मदिन पर इसे विशेष रूप से किया जाता है।'),('क्या घर पर बिना पंडित जी के कथा कर सकते हैं?','हाँ। परिवार का कोई भी सदस्य स्नान करके श्रद्धा से पूजा और पाँचों अध्याय का पाठ कर सकता है।'),('सत्यनारायण कथा में कितना समय लगता है?','पाँचों अध्याय पढ़ने में लगभग 30 से 40 मिनट लगते हैं। पूजा और आरती के साथ लगभग डेढ़ घंटा रखें।'),('सत्यनारायण का प्रसाद क्या बनता है?','भुने हुए गेहूँ के आटे या सूजी में घी, शक्कर, दूध, केला और मेवा मिलाकर पंजीरी या शीरा बनाते हैं। साथ में पंचामृत और तुलसी दल रखते हैं।'),('सत्यनारायण कथा में कितने अध्याय हैं?','प्रचलित कथा में पाँच अध्याय हैं: नारद जी का सवाल, शतानंद और लकड़हारा, साधु वैश्य का भूला हुआ वचन, नाव में बेल-पत्ते, और राजा तुंगध्वज।')])
t=meta(t,'सत्यनारायण व्रत कथा: पाँचों अध्याय सरल हिंदी में, पूजा विधि, सामग्री और PDF | Jyotish Tark','श्री सत्यनारायण व्रत कथा के पाँचों अध्याय पूरे, सरल हिंदी में। पूजा की सामग्री और विधि, प्रसाद बनाने का तरीका, आरती, 2027 की पूर्णिमा की तारीखें और मुफ़्त PDF।')
pg.save(f,re.sub(r"\n\s*\n(\s*\n)+","\n\n",t))
f='hanuman-chalisa.html'; t=pg.read(f); i=t.index('id="bkText"'); i=t.index('>',i)+1; e=t.index('</div>',i)
V=re.findall(r'<p class="(bk-v[^"]*)">(.*?)</p>',re.sub(r'<span class="?bk-mean"?>.*?</span>','',t[i:e],flags=re.S),re.S); assert len(V)==43
x=''.join(f'          <p class="{c}">{v}<span class="bk-mean">{m}</span></p>\n' for (c,v),m in zip(V,MEAN))
t=t[:i]+'\n'+x+'      '+t[e:]
if 'id="stMean"' not in t: t=t.replace('</head>',pg.CSS+'\n</head>',1)
if 'id="bkMean"' not in t: k=re.search(r'<div class="bk-tools"[^>]*>',t).end(); t=t[:k]+pg.BTN+t[k:]; k=t.index('<section class="rs-sec" id="bhav">'); t=t[:k]+pg.JS+'\n    '+t[k:]
for s in ('shBook','kathaen'): t=cut(t,s)
t=before(t,'<section class="rs-sec" id="bhav">',card('Hanuman_Chalisa_Arth_Sahit.pdf','hanuman-chalisa-book.webp','हनुमान चालीसा अर्थ सहित PDF','पूरा पाठ बड़े अक्षरों में, हर चौपाई का सरल हिंदी अर्थ, हनुमान जी की दो कथाएँ, संकटमोचन अष्टक और आरती।'))
t=before(t,'<section class="rs-sec" id="faq"',sec('kathaen','हनुमान जी की दो कथाएँ',f'<h3 style="margin:1.4em 0 .4em;font-size:1.25em">सूरज और नन्हे हनुमान</h3>{story(HS["sun"],"")}<h3 style="margin:1.8em 0 .4em;font-size:1.25em">समुद्र पर छलाँग</h3>{story(HS["sagar"],"")}'))
t=faq(t,[('हनुमान चालीसा किसने लिखी है?','गोस्वामी तुलसीदास जी ने। इसकी भाषा अवधी है।'),('हनुमान चालीसा में कितनी चौपाइयाँ हैं?','40 चौपाइयाँ हैं। शुरू में दो दोहे और अंत में एक दोहा इनके अलावा हैं।'),('हनुमान चालीसा कितनी बार पढ़ें?','रोज़ एक बार पढ़ना बहुत है। विशेष दिनों में भक्त 7, 11 या 108 बार भी पढ़ते हैं।'),('हनुमान चालीसा पढ़ने में कितना समय लगता है?','आराम से पढ़ने पर लगभग 5 से 8 मिनट।'),('हनुमान चालीसा कब पढ़नी चाहिए?','सुबह या शाम, किसी भी दिन। मंगलवार और शनिवार विशेष माने जाते हैं। डर या चिंता में कभी भी पढ़ सकते हैं।'),('क्या स्त्रियाँ हनुमान चालीसा पढ़ सकती हैं?','हाँ, स्त्री और पुरुष दोनों पढ़ सकते हैं।'),('“नौ निधि” और “अष्ट सिद्धि” का क्या अर्थ है?','अष्ट सिद्धि यानी आठ अलौकिक शक्तियाँ और नौ निधि यानी नौ प्रकार के धन। चौपाई के अनुसार माता सीता ने हनुमान जी को इन्हें देने का वरदान दिया।')])
t=meta(t,'हनुमान चालीसा अर्थ सहित: हर चौपाई का सरल हिंदी अर्थ और PDF | Jyotish Tark','सम्पूर्ण हनुमान चालीसा शुद्ध पाठ में, हर दोहे और चौपाई का सरल हिंदी अर्थ, पाठ की विधि, हनुमान जी की दो कथाएँ और बड़े अक्षरों वाली मुफ़्त PDF।')
pg.save(f,re.sub(r"\n\s*\n(\s*\n)+","\n\n",t))
sm=pg.read('sitemap.xml')
for f in ('satyanarayan-vrat-katha.html','hanuman-chalisa.html','bhakti-sangrah.html'): sm=re.sub(re.escape(S+f)+r'</loc>\s*(?:<xhtml[^>]*>\s*)*<lastmod>[^<]*',lambda x:re.sub(r'[\d-]{10}$',ISO,x[0]),sm)
pg.save('sitemap.xml',sm); print('pages ok')
