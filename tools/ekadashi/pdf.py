#!/usr/bin/env python3
"""Makes Sampoorna_Ekadashi_Vrat_Katha.pdf from katha/*.txt, list.json, the 2027 table and the aarti page.
Needs: playwright chromium (NODE_PATH set), pdfplumber, pypdf; fonts folder as first argument (@expo-google-fonts noto-serif-devanagari + tiro-devanagari-hindi)."""
import re,glob,os,sys,json,html
import subprocess,pdfplumber
from pypdf import PdfReader,PdfWriter
H=os.path.dirname(os.path.abspath(__file__)); R=os.path.normpath(H+'/../..'); F=os.path.abspath(sys.argv[1]); OUT=R+'/Sampoorna_Ekadashi_Vrat_Katha.pdf'
rd=lambda p: open(R+'/'+p,encoding='utf8').read()
ff=lambda n: 'file://'+next(iter(glob.glob(f'{F}/**/{n}.ttf',recursive=True)))
dev=lambda s: str(s).translate(str.maketrans('0123456789','०१२३४५६७८९'))
def q(s):   # straight quotes -> curly
    s=html.escape(s,False); return re.sub(r'"([^"]*)"',r'“\1”',s).replace("'",'’')
K={}
for f in sorted(glob.glob(H+'/katha/*.txt')):
    for b in open(f,encoding='utf8').read().split('@@')[1:]:
        h,_,x=b.partition('\n'); k,t=h.split('|'); K[k]=(t,x.strip().split('\n'))
L=json.load(open(H+'/list.json',encoding='utf8'))
key=lambda r: r['f'].replace('-ekadashi-vrat-katha','')
assert len(L)==26 and all(key(r) in K for r in L)
ORN='<div class="orn"><svg viewBox="0 0 120 12" width="34mm" height="3.4mm"><path d="M0 6H46M74 6H120" stroke="#B8862B" stroke-width="1"/><path d="M60 0L66 6L60 12L54 6Z" fill="#7A1620"/><circle cx="50" cy="6" r="1.6" fill="#B8862B"/><circle cx="70" cy="6" r="1.6" fill="#B8862B"/></svg></div>'
import math
def chakra():
    s='<svg viewBox="-100 -100 200 200" width="52mm" height="52mm">'
    for i in range(24): s+=f'<path transform="rotate({i*15})" d="M-7 -78Q0 -99 7 -78Z" fill="#7A1620"/>'
    s+='<circle r="78" fill="none" stroke="#7A1620" stroke-width="3"/><circle r="72" fill="none" stroke="#B8862B" stroke-width="1.5"/>'
    for i in range(16): s+=f'<path transform="rotate({i*22.5})" d="M0 -26Q9 -46 0 -68Q-9 -46 0 -26Z" fill="{"#B8862B" if i%2 else "#7A1620"}"/>'
    return s+'<circle r="24" fill="#FFF8EA" stroke="#7A1620" stroke-width="2.5"/><text y="11" text-anchor="middle" font-family="Tiro" font-size="30" fill="#7A1620">ॐ</text></svg>'
toc=[]; body=''
def sec(i,title,inner,sub='',cls='',no=''):
    global body
    body+=f'<section class="ch {cls} @{i}@" id="{i}">{no}<h1>{title}</h1>'+(f'<p class="sub">{sub}</p>' if sub else '')+ORN+inner+'</section>'
P=lambda *a: ''.join(f'<p>{q(x)}</p>' for x in a)
sec('nivedan','निवेदन',P('एकादशी का व्रत हमारे घरों में पीढ़ियों से रखा जाता है। उस दिन कथा पढ़ी जाती है, पर कई बार भाषा कठिन होने के कारण उसका भाव मन तक नहीं पहुँचता। इसी कारण यह पुस्तक बिल्कुल सरल हिंदी में लिखी गई है, ताकि घर के बड़े और बच्चे, सब इसे साथ बैठकर पढ़ सकें।',
 'इसमें वर्ष की चौबीस और अधिक मास की दो, कुल छब्बीस एकादशियों की कथाएँ हैं। साथ में व्रत और पारण की विधि, २०२७ की तिथियाँ और आरती भी दी गई है।',
 'घटनाएँ पुराणों के एकादशी माहात्म्य और परंपरागत कथाओं की हैं। भाषा हमारी अपनी है, और दृश्य तथा संवाद कथा-शैली में विस्तार से लिखे गए हैं। यह संस्कृत श्लोकों का शब्दशः अनुवाद नहीं है। जो कथा केवल लोक-परंपरा में मिलती है, उसके नीचे यह बात लिख दी गई है। अलग-अलग ग्रंथों में कुछ नाम अलग मिलते हैं। ऐसे कई स्थानों पर दोनों नाम दिए गए हैं।',
 'यह पुस्तक निःशुल्क है। इसे पढ़ें, परिवार को सुनाएँ और दूसरों तक पहुँचाएँ।')+'<p class="sign">ज्योतिष तर्क, लखनऊ</p>')
vid='<h2>दशमी के दिन</h2>'+P('एक समय सादा और सात्विक भोजन करें। चावल, मसूर, उड़द, चना, प्याज, लहसुन, मांस और मदिरा से दूर रहें। रात में भगवान का नाम लेकर जल्दी सो जाएँ।')
vid+='<h2>एकादशी की सुबह</h2>'+P('सूर्योदय से पहले उठकर स्नान करें और साफ़ वस्त्र पहनें। भगवान विष्णु के सामने हाथ में थोड़ा जल लेकर संकल्प करें:')+'<p class="box">हे कमलनयन भगवान, आज मैं आपकी प्रसन्नता के लिए एकादशी का व्रत रखूँगा / रखूँगी और कल भोजन करूँगा / करूँगी। हे अच्युत, मुझे अपनी शरण दीजिए और यह व्रत पूरा करने की शक्ति दीजिए।</p>'
vid+='<h2>पूजा</h2>'+P('भगवान विष्णु को चंदन, पीले फूल, फल, धूप, दीप और तुलसी दल चढ़ाएँ। तुलसी के पत्ते एक दिन पहले तोड़कर रख लें। फिर उस दिन की कथा पढ़ें और आरती करें। दिन भर मन में यह मंत्र जपते रहें:')+'<p class="box big">ॐ नमो भगवते वासुदेवाय</p>'
vid+='<h2>भोजन</h2>'+P('अपनी शक्ति देखकर व्रत चुनें: निर्जल, केवल जल, दूध और फल, या एक समय फलाहार। चावल, गेहूँ, दाल और दूसरे अन्न न लें। सब रूप श्रद्धा के हैं, कोई छोटा या बड़ा नहीं है।')
vid+='<h2>आचरण</h2>'+P('झूठ, क्रोध, निंदा, जुआ और नशे से दूर रहें। कम और मीठा बोलें। किसी भूखे को भोजन या प्यासे को पानी दें। रात में हो सके तो भजन, कथा या विष्णु सहस्रनाम का पाठ करें। एकादशी के जागरण का बहुत पुण्य कहा गया है।')
vid+='<h2>द्वादशी को पारण</h2>'+P('अगले दिन सूर्योदय के बाद व्रत खोलें। हरि वासर, यानी द्वादशी तिथि का पहला चौथाई भाग, बीत जाना चाहिए और द्वादशी तिथि रहते पारण हो जाना चाहिए। पहले भगवान को भोग लगाएँ, किसी ब्राह्मण या ज़रूरतमंद को भोजन या दान दें, फिर स्वयं भोजन करें।')
vid+='<div class="box"><b>सेहत का ध्यान रखें।</b> गर्भवती, बीमार, वृद्ध, मधुमेह या किडनी के रोगी और रोज़ दवा लेने वाले लोग कठिन या निर्जल व्रत न रखें, और डॉक्टर से पूछकर ही व्रत करें। चक्कर या घबराहट हो तो तुरंत पानी पीकर कुछ खा लें। केवल पूजा, कथा और दान करना भी पूरी भक्ति है।</div>'
sec('vidhi','एकादशी व्रत की विधि',vid)
rows=[('nivedan','निवेदन'),('vidhi','एकादशी व्रत की विधि')]; st=[]
for n,r in enumerate(L,1):
    k=key(r); t,ls=K[k]; hero=t.split(':',1)[1].strip() if ':' in t else 'राजा, सेवक और भगवान'
    o=''; first=True
    for l in ls:
        l=l.strip().replace('वह कथा हमारे देवशयनी एकादशी के पेज पर पूरी पढ़ी जा सकती है।','वह कथा इस पुस्तक में देवशयनी एकादशी के साथ दी गई है।')
        if not l: continue
        if l.startswith('##'): o+=f'<h2>{q(l[2:])}</h2>'
        elif l.startswith('('): o+=f'<p class="note">{q(l[1:-1] if l.endswith(")") else l)}</p>'
        else: o+=f'<p{" class=first" if first else ""}>{q(l)}</p>'; first=False
    o+=f'<p class="end">॥ {r["hi"]} की कथा सम्पूर्ण ॥</p>'
    sec('k-'+k,r["hi"],o,f'{r["his"]}<br><b>{hero}</b>','katha',f'<p class="no">{dev(n)}</p>'); st.append(('k-'+k,r['hi'],hero))
# dates
t=rd('ekadashi-list.html'); D=''
for d,tr in re.findall(r'<tr data-d="([^"]+)">(.*?)</tr>',t,re.S):
    c=re.findall(r'<td[^>]*>(.*?)</td>',tr,re.S); nm=re.search(r'<b>(.*?)</b>',c[0])[1].replace(' एकादशी','')
    dt=re.search(r'<b>(.*?)</b>( \(वैष्णव\))?',c[1]); pr=re.search(r'पारण: <b>(.*?)</b>',c[1])[1]
    D+=f'<tr><td><b>{nm}</b>{dt[2] or ""}</td><td>{dev(dt[1].replace(" 2027",""))}</td><td>{dev(pr)}</td></tr>'
sec('dates','२०२७ की एकादशी तिथियाँ','<table><thead><tr><th>एकादशी</th><th>व्रत का दिन</th><th>पारण का समय</th></tr></thead><tbody>'+D+'</tbody></table>'+'<p class="note">समय नई दिल्ली के हैं। आपके शहर में कुछ मिनट का अंतर हो सकता है। अधिक मास की पद्मिनी और परमा एकादशी अगली बार २०२९ में आएँगी। आगे के वर्षों की तिथियाँ jyotishtark.in/ekadashi-list.html पर देखें।</p>')
a=rd('om-jai-jagdish-hare-aarti.html'); a=a[a.index('id="bkText"'):]; a=a[:a.index('</div>')]
V=[re.sub(r'<span class="bk-tag">.*?</span>','',x) for x in re.findall(r'<p class="bk-v[^"]*">(.*?)</p>',a,re.S)]
assert len(V)>=8
sec('aarti','आरती: ॐ जय जगदीश हरे','<div class="aarti">'+''.join(f'<p>{x}</p>' for x in V)+'</div><p class="end">॥ बोलो श्री विष्णु भगवान की जय ॥</p>','रचना: पंडित श्रद्धाराम फिल्लौरी, लगभग १८७०')
li=lambda i,n,h='',no='': f'<li><a href="#{i}"><span class="tn">{no}</span><span class="tt">{n}'+(f'<small>{h}</small>' if h else '')+'</span></a></li>'
T='<ul class="toc">'+''.join(li(*x) for x in rows)+''.join(li(i,n,h,dev(m)) for m,(i,n,h) in enumerate(st,1))+li('dates','२०२७ की एकादशी तिथियाँ')+li('aarti','आरती: ॐ जय जगदीश हरे')+'</ul>'
from urllib.parse import quote
FR='data:image/svg+xml,'+quote('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 148 210" width="148mm" height="210mm"><rect x="7" y="7" width="134" height="196" fill="none" stroke="#7A1620" stroke-width=".8"/><rect x="8.5" y="8.5" width="131" height="193" fill="none" stroke="#C9A24B" stroke-width=".3"/></svg>')
NP=''.join(f'@page {i}{{@top-left{{content:"{n}"}}}}#{i}{{page:{i}}}' for i,n in [('toc','विषय-सूची')]+rows+[(i,n) for i,n,_ in st]+[('dates','२०२७ की एकादशी तिथियाँ'),('aarti','आरती')])
css=f'''
@font-face{{font-family:NS;src:url({ff("NotoSerifDevanagari_400Regular")})}}
@font-face{{font-family:NS;font-weight:700;src:url({ff("NotoSerifDevanagari_700Bold")})}}
@font-face{{font-family:Tiro;src:url({ff("TiroDevanagariHindi_400Regular")})}}
@page{{size:A5;margin:17mm 14mm 17mm;@top-left{{content:"";font:8.5pt NS;color:#7A1620;vertical-align:bottom;padding-bottom:2.5mm}}@top-right{{content:"ज्योतिष तर्क";font:8.5pt NS;color:#8A6A2A;vertical-align:bottom;padding-bottom:2.5mm}}
@bottom-center{{content:"॥ " counter(page,devanagari) " ॥";font:9pt NS;color:#7A1620;vertical-align:top;padding-top:2.5mm}}
background:#fff url("{FR}") -14mm -17mm/148mm 210mm no-repeat}}
{NP}
@page cover{{@top-left{{content:none}}@top-right{{content:none}}@bottom-center{{content:none}}}}
html{{font:11.6pt/1.78 NS;color:#241512}} body{{margin:0}} p{{margin:0 0 2.6mm;text-align:left;orphans:2;widows:2}}
.cover p{{text-align:center}} .cover{{page:cover;text-align:center;break-after:page}} .cover .t0{{color:#8A6A2A;font-size:12pt;margin:9mm 0 7mm}} .cover h1{{font:400 33pt/1.3 Tiro;color:#7A1620;margin:5mm 0 2mm}} .cover .t2{{font-size:13pt;color:#241512;margin:0 0 4mm}} .cover .t3{{font-size:10.5pt;line-height:1.8;color:#4a3530;margin:4mm 8mm 0}} .cover .by{{font:16pt Tiro;color:#7A1620;margin:7mm 0 0}} .cover .url{{font-size:9.5pt;color:#8A6A2A;margin:0}}
.ch{{break-before:page}} .ch>h1{{font:400 21pt/1.35 Tiro;color:#7A1620;text-align:center;margin:1mm 0 0}} .ch .no{{font-size:12pt;line-height:1.3;color:#8A6A2A;text-align:center;margin:0}} .t1 p{{font-size:11.3pt;line-height:1.7;margin-bottom:2.2mm}} .t2 p{{font-size:11pt;line-height:1.62;margin-bottom:1.9mm}} .t1 h2{{margin-top:4mm}} .t2 h2{{margin-top:3.2mm;font-size:14pt}} .t1 .note,.t2 .note{{font-size:9.2pt;line-height:1.55;margin-top:3mm}} .t1 .sub,.t2 .sub{{font-size:10pt}} .katha>h1{{}}
.ch .sub{{text-align:center;font-size:10pt;line-height:1.7;color:#6b4d2a;margin:1mm 0 0}} .sub b{{color:#241512;font-size:11pt}} .orn{{text-align:center;margin:1.5mm 0 3mm;line-height:1}}
h2{{font:400 14.5pt/1.4 Tiro;color:#7A1620;margin:5mm 0 1.6mm;break-after:avoid}} .orn+h2{{margin-top:1mm}}
.note{{font-size:9.6pt;line-height:1.65;color:#5a4030;border-top:.25mm solid #C9A24B;padding-top:2mm;margin-top:4mm;break-inside:avoid}}
.box{{margin-right:.4mm!important;background:#FFF6E2;border:.3mm solid #C9A24B;padding:3mm 4mm;margin:1mm 0 3.5mm;break-inside:avoid;line-height:1.7}} .ch .big{{text-align:center;font:17pt Tiro;color:#7A1620}}
.ch .end{{text-align:center;color:#7A1620;font-weight:700;font-size:10.5pt;margin:5mm 0 0;break-before:avoid}} .ch .sign{{text-align:right;color:#7A1620;font-weight:700;margin-top:6mm}}
.toc{{list-style:none;margin:0;padding:0}} .toc li{{border-bottom:.2mm solid #E3CD98;break-inside:avoid}} .toc a{{display:flex;color:#241512;text-decoration:none;padding:.75mm 0;font-size:10.6pt;line-height:1.4}} .toc .tn{{width:9mm;color:#8A6A2A}} .toc .tt{{flex:1}} .toc small{{display:block;font-size:8.4pt;color:#6b4d2a;line-height:1.35}} .toc a::after{{content:attr(data-p);color:#7A1620;font-weight:700}}
table{{width:100%;border-collapse:collapse;font-size:8.9pt;line-height:1.5}} th{{text-align:left;color:#7A1620;border-bottom:.4mm solid #7A1620;padding:1mm}} td{{border-bottom:.2mm solid #E3CD98;padding:1.15mm 1mm;vertical-align:top}} tr{{break-inside:avoid}} thead{{display:table-header-group}}
.aarti p{{text-align:center;font-size:10.6pt;line-height:1.6;margin-bottom:2mm;break-inside:avoid}}
'''
cover=f'<section class="cover"><p class="t0">॥ ॐ नमो भगवते वासुदेवाय ॥</p>{chakra()}<h1>सम्पूर्ण एकादशी<br>व्रत कथा</h1><p class="t2">सभी २६ एकादशियों की कथाएँ, सरल हिंदी में</p>{ORN}<p class="t3">व्रत और पारण की विधि, २०२७ की तिथियाँ<br>और आरती सहित</p><p class="by">ज्योतिष तर्क</p><p class="url">jyotishtark.in</p></section>'
doc=f'<!doctype html><html lang="hi"><head><meta charset="utf-8"><title>सम्पूर्ण एकादशी व्रत कथा</title><meta name="author" content="ज्योतिष तर्क"><meta name="description" content="सभी 26 एकादशियों की कथाएँ, सरल हिंदी में"><style>{css}</style></head><body>{cover}<section class="ch" id="toc" style="break-before:auto"><h1>विषय-सूची</h1>{ORN}{T}</section>{body}</body></html>'
JS="const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage();await p.goto('file:///tmp/ekbook.html');await p.evaluate(()=>document.fonts.ready);await p.pdf({path:'/tmp/ekbook.pdf',preferCSSPageSize:true,printBackground:true,outline:true,tagged:true});await b.close()})()"
ids=re.findall(r'@(k-[a-z-]+)@',doc); lev={}; pages={}
for step in range(5):   # page numbers are filled in, and a story that spills a few lines on a new page is set a little tighter
    x=re.sub(r'@([a-z-]+)@',lambda m:lev.get(m[1],''),doc); x=re.sub(r'<a href="#([a-z-]+)">',lambda m:f'<a href="#{m[1]}" data-p="{dev(pages.get(m[1],""))}">',x)
    open('/tmp/ekbook.html','w',encoding='utf8').write(x); subprocess.run(['node','-e',JS],check=True)
    rd2=PdfReader('/tmp/ekbook.pdf'); nd=rd2.named_destinations; old=dict(pages)
    pages={k.lstrip('/'):rd2.get_destination_page_number(v)+1 for k,v in nd.items()}
    assert set(ids)<=set(pages),sorted(pages)[:5]
    order=sorted(pages.values())+[len(rd2.pages)+1]; again=pages!=old
    with pdfplumber.open('/tmp/ekbook.pdf') as pdf:
        for k in ids:
            last=min(o for o in order if o>pages[k])-1
            low=max((w['bottom'] for w in pdf.pages[last-1].extract_words() if 50<w['top']<545),default=0)
            if low<190 and lev.get(k)!='t2': lev[k]='t2' if lev.get(k)=='t1' else 't1'; again=True
            elif low<190: print('still short',k,round(low))
    if not again: break
w=PdfWriter(clone_from='/tmp/ekbook.pdf'); w.add_metadata({'/Title':'सम्पूर्ण एकादशी व्रत कथा','/Author':'ज्योतिष तर्क','/Subject':'सभी 26 एकादशियों की कथाएँ, सरल हिंदी में'}); w.compress_identical_objects(); w.write(OUT)
print(lev,len(rd2.pages),'pages',os.path.getsize(OUT),'final' if not again else 'NOT SETTLED')
