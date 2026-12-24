#!/usr/bin/env python3
"""Makes Sampoorna_Sankashti_Chaturthi_Vrat_Katha.pdf from katha/*.txt and times.js (through pages.py). Look and page logic as in tools/ekadashi/pdf.py.
Needs NODE_PATH with playwright and astronomy-engine, pdfplumber, pypdf; fonts folder as first argument. Run pages.py again afterwards (page count on the cards)."""
import re,glob,os,sys,html,math,subprocess,pdfplumber
from pypdf import PdfReader,PdfWriter
H=os.path.dirname(os.path.abspath(__file__)); R=os.path.normpath(H+'/../..'); F=os.path.abspath(sys.argv[1]); OUT=R+'/Sampoorna_Sankashti_Chaturthi_Vrat_Katha.pdf'
sys.path.insert(0,H); import pages as G
rd=lambda p: open(R+'/'+p,encoding='utf8').read()
ff=lambda n: 'file://'+next(iter(glob.glob(f'{F}/**/{n}.ttf',recursive=True)))
dev=lambda s: str(s).translate(str.maketrans('0123456789','०१२३४५६७८९'))
def q(s):   # straight quotes -> curly
    s=html.escape(s,False); return re.sub(r'"([^"]*)"',r'“\1”',s).replace("'",'’')
ORN='<div class="orn"><svg viewBox="0 0 120 12" width="34mm" height="3.4mm"><path d="M0 6H46M74 6H120" stroke="#B8862B" stroke-width="1"/><path d="M60 0L66 6L60 12L54 6Z" fill="#7A1620"/><circle cx="50" cy="6" r="1.6" fill="#B8862B"/><circle cx="70" cy="6" r="1.6" fill="#B8862B"/></svg></div>'
def flower():   # hibiscus, the flower offered to Ganesha, in a ring of durva, under the moon
    s='<svg viewBox="-100 -112 200 212" width="47mm" height="50mm">'
    for i in range(40): s+=f'<path transform="rotate({i*9})" d="M-1.6 -74Q-4 -86 {(-1)**i*3} -96Q3 -86 1.6 -74Z" fill="#5E7A35"/>'
    s+='<circle r="72" fill="none" stroke="#B8862B" stroke-width="1.6"/>'
    for i in range(5): s+=f'<g transform="rotate({i*72})"><path d="M0 -14C-34 -26 -36 -58 -16 -64Q-8 -60 0 -66Q8 -60 16 -64C36 -58 34 -26 0 -14Z" fill="#A81E2B" stroke="#7A1620" stroke-width="1.4"/><path d="M0 -26V-54M-7 -28Q-14 -42 -15 -52M7 -28Q14 -42 15 -52" stroke="#7A1620" stroke-width="1.1" fill="none"/></g>'
    s+='<circle r="21" fill="#FFF8EA" stroke="#7A1620" stroke-width="2.4"/><text y="9" text-anchor="middle" font-family="Tiro" font-size="25" fill="#7A1620">गं</text>'
    return s+'</svg>'
MOON='<svg viewBox="0 0 24 24" width="9mm" height="9mm"><path d="M20 14.5A8.5 8.5 0 1 1 11 3a7 7 0 0 0 9 11.5Z" fill="#C9A24B"/></svg>'
body=''
def sec(i,title,inner,sub='',cls='',no=''):
    global body
    body+=f'<section class="ch {cls} @{i}@" id="{i}">{no}<h1>{title}</h1>'+(f'<p class="sub">{sub}</p>' if sub else '')+ORN+inner+'</section>'
P=lambda *a: ''.join(f'<p>{q(x)}</p>' for x in a)
sec('nivedan','निवेदन',P('हर महीने कृष्ण पक्ष की चतुर्थी को घर-घर में गणेश जी की पूजा होती है। दिन भर व्रत रखा जाता है, शाम को कथा पढ़ी जाती है और चाँद को अर्घ्य देकर व्रत खोला जाता है। इसी को संकष्टी चतुर्थी कहते हैं, यानी संकट से पार ले जाने वाली चौथ।',
 'इस पुस्तक में पंद्रह कथाएँ हैं। पहली दो हर महीने पढ़ी जा सकती हैं। उसके बाद चैत्र से फाल्गुन तक बारह महीनों की अपनी-अपनी कथा है, और अंत में अधिक मास की। साथ में पूजा की विधि, २०२७ की तारीखें, चंद्रोदय का समय और आरती है।',
 'घटनाएँ और नाम संकष्टी व्रत कथा की प्रचलित परंपरा के हैं। भाषा हमारी अपनी और बिल्कुल सरल है, और कुछ दृश्य तथा संवाद कथा-शैली में विस्तार से लिखे गए हैं। अलग-अलग पुस्तकों में महीनों के साथ गणेश जी के कुछ नाम और कथा की छोटी बातें अलग मिलती हैं।',
 'यह पुस्तक निःशुल्क है। इसे पढ़ें, परिवार को सुनाएँ और दूसरों तक पहुँचाएँ।')+'<p class="sign">ज्योतिष तर्क, लखनऊ</p>')
vid='<h2>सुबह</h2>'+P('स्नान करके साफ़ वस्त्र पहनें। लाल रंग शुभ माना जाता है। हाथ में थोड़ा जल लेकर संकल्प करें:')+'<p class="box">हे विघ्नहर्ता गणेश जी, आज मैं आपकी प्रसन्नता के लिए संकष्टी चतुर्थी का व्रत रखूँगा / रखूँगी और चंद्र दर्शन के बाद भोजन करूँगा / करूँगी। यह व्रत पूरा करने की शक्ति दीजिए।</p>'
vid+='<h2>पूजा की सामग्री</h2>'+P('गणेश जी की मूर्ति या चित्र, चौकी, जल, रोली, अक्षत, दूर्वा, लाल फूल, धूप, दीप, और तिल के लड्डू या मोदक। जो चीज़ न मिले, उसके बिना भी पूजा पूरी है।')
vid+='<h2>शाम की पूजा</h2>'+P('चौकी पर गणेश जी को विराजित करें। पूर्व या उत्तर की ओर मुख करके बैठें। जल, रोली, अक्षत, दूर्वा और फूल चढ़ाएँ, दीपक जलाएँ और भोग लगाएँ। फिर उस महीने की कथा पढ़ें और आरती करें। मन में यह मंत्र जपें:')+'<p class="box big">ॐ गं गणपतये नमः</p>'
vid+='<h2>चंद्रमा को अर्घ्य</h2>'+P('चाँद निकलने पर जल में थोड़ा दूध, अक्षत और फूल मिलाकर अर्घ्य दें। बादल हों, तो चंद्रोदय का समय होने के बाद पूर्व दिशा में अर्घ्य देने की परंपरा है। इसके बाद प्रसाद लेकर व्रत खोलें और अपनी शक्ति के अनुसार दान करें।')
vid+='<h2>भोजन</h2>'+P('कुछ लोग निर्जल व्रत रखते हैं और कुछ फलाहार लेते हैं। फलाहार में फल, दूध, खीर, मूँगफली, साबूदाना और सेंधा नमक लिया जाता है। दोनों रूप श्रद्धा के हैं।')
vid+='<h2>व्रत कब तक करें</h2>'+P('परंपरा में जीवन भर, इक्कीस वर्ष या एक वर्ष तक हर महीने व्रत करने की बात है। इतना न हो सके, तो वर्ष में एक संकष्टी भी श्रद्धा से करें।')
vid+='<div class="box"><b>सेहत का ध्यान रखें।</b> गर्भवती, बीमार, वृद्ध, मधुमेह या किडनी के रोगी और रोज़ दवा लेने वाले लोग कठिन या निर्जल व्रत न रखें, और डॉक्टर से पूछकर ही व्रत करें। चक्कर या घबराहट हो तो तुरंत पानी पीकर कुछ खा लें। केवल पूजा, कथा और दान करना भी पूरी भक्ति है।</div>'
sec('vidhi','संकष्टी व्रत की विधि',vid)
rows=[('nivedan','निवेदन'),('vidhi','संकष्टी व्रत की विधि')]; st=[]
M=G.M; items=[(k,t,'हर महीने की संकष्टी पर','') for k,t in G.GEN]+[(m[0],m[2],m[3]+(' कृष्ण चतुर्थी' if m[0]!='vibhuvan' else ', लगभग तीन वर्ष में एक बार'),m[4]) for m in M[2:12]+M[:2]+M[12:]]
assert len(items)==15
for n,(k,name,when,hero) in enumerate(items,1):
    o=''; first=True
    for l in G.KA[k]:
        l=l.strip()
        if not l: continue
        if l.startswith('##'): o+=f'<h2>{q(l[2:])}</h2>'
        elif l.startswith('('): o+=f'<p class="note">{q(l[1:-1])}</p>'
        else: o+=f'<p{" class=first" if first else ""}>{q(l)}</p>'; first=False
    o+=f'<p class="end">॥ {"कथा" if not hero else name.split(" (")[0]+" की कथा"} सम्पूर्ण ॥</p>'
    sec('k-'+k,name,o,when+(f'<br><b>{hero}</b>' if hero else ''),'katha',f'<p class="no">{dev(n)}</p>'); st.append(('k-'+k,name,hero or when))
D=''.join(f'<tr><td><b>{M[r["m"]][2]}</b></td><td>{dev(G.WD[r["d"].weekday()]+", "+G.dm(r["d"]))}</td><td>{dev(G.clk(G.dt(r["moon"])))}</td></tr>' for r in G.T if r['d'].year==2027)
sec('dates','२०२७ की तारीखें और चंद्रोदय','<table><thead><tr><th>संकष्टी</th><th>व्रत का दिन</th><th>चंद्रोदय</th></tr></thead><tbody>'+D+'</tbody></table><p class="note">चंद्रोदय नई दिल्ली का है। आपके शहर में समय अलग होगा: पूर्व के शहरों में पहले और पश्चिम के शहरों में बाद में। २२ जून की संकष्टी मंगलवार को है, इसलिए वह अंगारकी चतुर्थी है। २०२७ में अधिक मास नहीं है। शहर के अनुसार समय और आगे की तारीखें jyotishtark.in/sankashti-chaturthi-list.html पर देखें।</p>')
a=rd('jai-ganesh-deva-aarti.html'); a=a[a.index('id="bkText"'):]; a=a[:a.index('</div>')]
V=[re.sub(r'<span class="bk-tag">.*?</span>','',x) for x in re.findall(r'<p class="bk-v[^"]*">(.*?)</p>',a,re.S)]
assert len(V)==6
sec('aarti','आरती: जय गणेश देवा','<div class="aarti">'+''.join(f'<p>{x}</p>' for x in V)+'</div><p class="end">॥ बोलो गजानन भगवान की जय ॥</p>','पहला पद हर पद के बाद दोहराएँ')
li=lambda i,n,h='',no='': f'<li><a href="#{i}"><span class="tn">{no}</span><span class="tt">{n}'+(f'<small>{h}</small>' if h else '')+'</span></a></li>'
T='<ul class="toc">'+''.join(li(*x) for x in rows)+''.join(li(i,n,h,dev(m)) for m,(i,n,h) in enumerate(st,1))+li('dates','२०२७ की तारीखें और चंद्रोदय')+li('aarti','आरती: जय गणेश देवा')+'</ul>'
from urllib.parse import quote
FR='data:image/svg+xml,'+quote('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 148 210" width="148mm" height="210mm"><rect x="7" y="7" width="134" height="196" fill="none" stroke="#7A1620" stroke-width=".8"/><rect x="8.5" y="8.5" width="131" height="193" fill="none" stroke="#C9A24B" stroke-width=".3"/></svg>')
NP=''.join(f'@page {i}{{@top-left{{content:"{n}"}}}}#{i}{{page:{i}}}' for i,n in [('toc','विषय-सूची')]+rows+[(i,n) for i,n,_ in st]+[('dates','२०२७ की तारीखें और चंद्रोदय'),('aarti','आरती')])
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
.toc{{list-style:none;margin:0;padding:0}} .toc li{{border-bottom:.2mm solid #E3CD98;break-inside:avoid}} .toc a{{display:flex;color:#241512;text-decoration:none;padding:.2mm 0;font-size:9.9pt;line-height:1.24}} .toc .tn{{width:9mm;color:#8A6A2A}} .toc .tt{{flex:1}} .toc small{{display:block;font-size:8pt;color:#6b4d2a;line-height:1.25}} .toc a::after{{content:attr(data-p);color:#7A1620;font-weight:700}}
table{{width:100%;border-collapse:collapse;font-size:8.9pt;line-height:1.5}} th{{text-align:left;color:#7A1620;border-bottom:.4mm solid #7A1620;padding:1mm}} td{{border-bottom:.2mm solid #E3CD98;padding:1.15mm 1mm;vertical-align:top}} tr{{break-inside:avoid}} thead{{display:table-header-group}}
.aarti p{{text-align:center;font-size:10.6pt;line-height:1.6;margin-bottom:2mm;break-inside:avoid}}
'''
cover=f'<section class="cover"><p class="t0" style="margin-bottom:3mm">॥ ॐ गं गणपतये नमः ॥</p>{MOON}<div style="margin-top:1mm">{flower()}</div><h1 style="font-size:29pt">सम्पूर्ण संकष्टी चतुर्थी<br>व्रत कथा</h1><p class="t2">सभी १५ कथाएँ, सरल हिंदी में</p>{ORN}<p class="t3">पूजा की विधि, २०२७ की तारीखें, चंद्रोदय का समय<br>और आरती सहित</p><p class="by" style="margin-top:4mm">ज्योतिष तर्क</p><p class="url">jyotishtark.in</p></section>'
doc=f'<!doctype html><html lang="hi"><head><meta charset="utf-8"><title>सम्पूर्ण संकष्टी चतुर्थी व्रत कथा</title><meta name="author" content="ज्योतिष तर्क"><style>{css}</style></head><body>{cover}<section class="ch" id="toc" style="break-before:auto"><h1>विषय-सूची</h1>{ORN}{T}</section>{body}</body></html>'
JS="const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage();await p.goto('file:///tmp/skbook.html');await p.evaluate(()=>document.fonts.ready);await p.pdf({path:'/tmp/skbook.pdf',preferCSSPageSize:true,printBackground:true,outline:true,tagged:true});await b.close()})()"
ids=re.findall(r'@(k-[a-z-]+)@',doc); lev={}; pages={}
for step in range(5):   # page numbers are filled in, and a story that spills a few lines on a new page is set a little tighter
    x=re.sub(r'@([a-z-]+)@',lambda m:lev.get(m[1],''),doc); x=re.sub(r'<a href="#([a-z-]+)">',lambda m:f'<a href="#{m[1]}" data-p="{dev(pages.get(m[1],""))}">',x)
    open('/tmp/skbook.html','w',encoding='utf8').write(x); subprocess.run(['node','-e',JS],check=True)
    rd2=PdfReader('/tmp/skbook.pdf'); nd=rd2.named_destinations; old=dict(pages)
    pages={k.lstrip('/'):rd2.get_destination_page_number(v)+1 for k,v in nd.items()}
    assert set(ids)<=set(pages),sorted(pages)[:5]
    order=sorted(pages.values())+[len(rd2.pages)+1]; again=pages!=old
    with pdfplumber.open('/tmp/skbook.pdf') as pdf:
        for k in ids:
            last=min(o for o in order if o>pages[k])-1
            low=max((w['bottom'] for w in pdf.pages[last-1].extract_words() if 50<w['top']<545),default=0)
            if low<190 and lev.get(k)!='t2': lev[k]='t2' if lev.get(k)=='t1' else 't1'; again=True
            elif low<190: print('still short',k,round(low))
    if not again: break
w=PdfWriter(clone_from='/tmp/skbook.pdf'); w.add_metadata({'/Title':'सम्पूर्ण संकष्टी चतुर्थी व्रत कथा','/Author':'ज्योतिष तर्क','/Subject':'सभी 15 कथाएँ, सरल हिंदी में'}); w.compress_identical_objects(); w.write(OUT)
print(lev,len(rd2.pages),'pages',os.path.getsize(OUT),'final' if not again else 'NOT SETTLED')
