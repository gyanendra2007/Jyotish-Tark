#!/usr/bin/env python3
"""Pradosh Vrat: seven weekday pages (katha/*.txt, our own wording), the 2027 list with puja times, the stotra page, and the dates block on pradosh-vrat-katha.html.
usage: NODE_PATH=... python3 tools/pradosh/pages.py   (safe to run again)"""
import os,re,json,html,glob,subprocess,datetime
H=os.path.dirname(os.path.abspath(__file__)); os.chdir(os.path.join(H,'..','..'))
S='https://jyotishtark.in/'; tpl=open('saphala-ekadashi-vrat-katha.html',encoding='utf8').read(); today=datetime.date.today(); ISO=today.isoformat(); PUB='2026-12-25'
esc=lambda s:html.escape(s,quote=True)
MN='जनवरी फ़रवरी मार्च अप्रैल मई जून जुलाई अगस्त सितंबर अक्टूबर नवंबर दिसंबर'.split(); WD='सोमवार मंगलवार बुधवार गुरुवार शुक्रवार शनिवार रविवार'.split()
dt=datetime.datetime.fromisoformat
def clk(d):
    h=d.hour; p='रात' if h>=20 or h<4 else 'सुबह' if h<12 else 'दोपहर' if h<16 else 'शाम'
    return f'{p} {h%12 or 12}:{d.minute:02d}'
dm=lambda d:f'{d.day} {MN[d.month-1]}'; full=lambda d:f'{WD[d.weekday()]}, {dm(d)} {d.year}'; win=lambda c:f'{clk(dt(c[0]))} से {clk(dt(c[1]))}'
CITY=[('नई दिल्ली',28.6139,77.2090),('लखनऊ',26.8467,80.9462),('कानपुर',26.4499,80.3319),('वाराणसी',25.3176,82.9739),('पटना',25.5941,85.1376),('जयपुर',26.9124,75.7873),('भोपाल',23.2599,77.4126),('उज्जैन',23.1765,75.7885),('मुंबई',19.0760,72.8777),('पुणे',18.5204,73.8567),('कोलकाता',22.5726,88.3639),('काठमांडू*',27.7172,85.3240,15)]
T=json.loads(subprocess.check_output(['node',os.path.join(H,'times.js'),json.dumps([c[1:] for c in CITY])],text=True))
for r in T: r['d']=dt(r['day'])
UP=[r for r in T if r['d'].date()>=today]; Y=[r for r in T if r['d'].year==2027]
KA={}
for f in sorted(glob.glob(os.path.join(H,'katha','*.txt'))):
    for b in open(f,encoding='utf8').read().split('@@')[1:]:
        k,x=b.split('\n',1); KA[k.strip()]=x.strip().split('\n')
# weekday number (Monday 0), key, slug, name, other names, stories, what tradition links with it, puja detail, question, answer
V=[(6,'ravi','ravi-pradosh-vrat-katha','रवि प्रदोष','भानु प्रदोष',[('ravi','निर्दोष बालक और राजा का सपना')],'परंपरा में रवि प्रदोष को निरोग जीवन, लंबी आयु और मान-सम्मान की कामना से किया जाता है।','शिव जी के साथ सुबह सूर्य देव को भी जल का अर्घ्य दें।','रवि प्रदोष की कथा क्या है?','निर्धन ब्राह्मणी का बेटा चोर समझकर पकड़ा गया। माँ ने प्रदोष व्रत किया, शिव जी ने राजा को सपने में सच बताया और बालक छूट गया।'),
(0,'som','som-pradosh-vrat-katha','सोम प्रदोष','चंद्र प्रदोष',[('som','ब्राह्मणी और विदर्भ का राजकुमार')],'सोमवार शिव जी का दिन है, इसलिए सोम प्रदोष विशेष माना गया है। इसे मन की शांति और मनोकामना के लिए किया जाता है। प्रदोष व्रत की शुरुआत सोम प्रदोष से करना भी अच्छा माना गया है।','शिवलिंग पर जल और कच्चा दूध चढ़ाएँ और सफ़ेद फूल अर्पित करें।','प्रदोष व्रत कब से शुरू करें?','परंपरा में सोम प्रदोष या शनि प्रदोष से व्रत शुरू करना अच्छा माना गया है। वैसे किसी भी त्रयोदशी से शुरू कर सकते हैं।'),
(1,'bhaum','bhaum-pradosh-vrat-katha','भौम प्रदोष','मंगल प्रदोष',[('bhaum','वृद्धा, मंगलिया और हनुमान जी')],'परंपरा में भौम प्रदोष को ऋण से राहत, साहस और अच्छे स्वास्थ्य की कामना से किया जाता है।','शिव जी की पूजा के साथ हनुमान चालीसा का पाठ करें।','भौम प्रदोष की कथा में हनुमान जी क्यों आते हैं?','मंगलवार हनुमान जी का दिन है और उन्हें शिव जी का रुद्र रूप माना गया है। कथा में वे साधु बनकर वृद्धा की श्रद्धा की परीक्षा लेते हैं।'),
(2,'budh','budh-pradosh-vrat-katha','बुध प्रदोष','सौम्य प्रदोष',[('budh','एक जैसे दो पति')],'परंपरा में बुध प्रदोष को ज्ञान, बुद्धि और मनोकामना के लिए किया जाता है।','पूजा में बेलपत्र और दूर्वा जैसी हरी वस्तुएँ रखें। इस दिन एक समय भोजन की परंपरा है।','बुध प्रदोष की कथा क्या सिखाती है?','युवक ने बड़ों की बात न मानकर ज़िद की और संकट में पड़ा। उसने भूल मानकर शिव जी से प्रार्थना की, तब संकट टला। कथा ज़िद छोड़ने और अपनों की बात सुनने की सीख देती है।'),
(3,'guru','guru-pradosh-vrat-katha','गुरु प्रदोष','बृहस्पति प्रदोष',[('guru','इंद्र, वृत्रासुर और राजा चित्ररथ')],'परंपरा में गुरु प्रदोष को शत्रुओं के भय से रक्षा और पितरों के आशीर्वाद के लिए किया जाता है।','पीले फूल और पीले फल चढ़ाएँ और अपने गुरु या बड़ों को प्रणाम करें।','गुरु प्रदोष की कथा में वृत्रासुर कौन था?','वह पिछले जन्म में राजा चित्ररथ था। शिव-पार्वती का उपहास करने पर माता पार्वती के शाप से वह असुर बना।'),
(4,'shukra','shukra-pradosh-vrat-katha','शुक्र प्रदोष','भृगु प्रदोष',[('shukra','तीन मित्र और उतावली विदाई')],'परंपरा में शुक्र प्रदोष को सुखी दांपत्य और सौभाग्य के लिए किया जाता है।','शिव-पार्वती की पूजा साथ करें। माता को सुहाग की सामग्री या लाल फूल चढ़ाएँ।','शुक्र प्रदोष का व्रत कौन कर सकता है?','स्त्री और पुरुष दोनों। पति-पत्नी साथ मिलकर भी यह व्रत करते हैं।'),
(5,'shani','shani-pradosh-vrat-katha','शनि प्रदोष','महाप्रदोष',[('shani','धर्मगुप्त, शुचिव्रत और सोने का कलश'),('seth','सेठ, सेठानी और साधु')],'शनि प्रदोष को सब प्रदोषों में बहुत महत्वपूर्ण माना गया है। कुछ विद्वान कृष्ण पक्ष के शनि प्रदोष को ही महाप्रदोष कहते हैं। इसे संतान, खोई हुई प्रतिष्ठा और पितृ ऋण से मुक्ति की कामना से किया जाता है।','शाम को शिव मंदिर में दीपक जलाएँ। परंपरा में 32, 100 या 1000 दीपक कहे गए हैं, पर एक दीपक भी पूरा है।','2027 में शनि प्रदोष कब-कब है?','2027 में पाँच शनि प्रदोष हैं: 20 मार्च, 31 जुलाई, 14 अगस्त, 11 दिसंबर और 25 दिसंबर।')]
assert [dm(r['d']) for r in Y if r['d'].weekday()==5]==['20 मार्च','31 जुलाई','14 अगस्त','11 दिसंबर','25 दिसंबर'] and len(Y)==25
BY={v[0]:v for v in V}; LST='pradosh-vrat-list.html'; MAIN='pradosh-vrat-katha.html'; STO='pradosh-stotram.html'
H4='<h4 class="ek-h4" style="font-family:inherit;font-size:1.08em;font-weight:700;margin:1.5em 0 .45em">'
def story(k):
    o=[]
    for l in KA[k]:
        l=l.strip()
        if l: o.append(f'{H4}{esc(l[2:])}</h4>' if l.startswith('##') else f'<p class="rs-note">{esc(l[1:-1])}</p>' if l.startswith('(') else f'<p class="bk-prose">{html.escape(l,quote=False)}</p>')
    return '\n'.join(o)
RULES=['सुबह स्नान करके शिव जी को प्रणाम करें और व्रत का संकल्प लें। दिन भर मन में “ॐ नमः शिवाय” जपें।','अपनी सेहत के अनुसार निर्जल, फलाहार या एक समय भोजन में से जो ठीक हो, वही रखें। निंदा, क्रोध और झूठ से दूर रहें।','सूर्यास्त से पहले फिर स्नान करें और साफ़, हो सके तो सफ़ेद वस्त्र पहनें।','प्रदोष काल में शिवलिंग पर जल और पंचामृत चढ़ाएँ। फिर चंदन, अक्षत, बेलपत्र, फूल, धूप और नैवेद्य अर्पित करें। घी का दीपक जलाएँ।','उस दिन के वार की कथा पढ़ें या सुनें। इसके बाद शिव जी की आरती करें और सबको प्रसाद दें।','सूर्यास्त के लगभग सवा घंटे बाद सात्विक भोजन करके व्रत खोलें।']
UDY=['परंपरा में 11 या 26 त्रयोदशी के व्रत पूरे होने पर उद्यापन किया जाता है।','एक दिन पहले, द्वादशी को गणेश जी की पूजा करें। रात में शिव-पार्वती के भजन करें।','त्रयोदशी की सुबह स्नान करके पूजा की जगह रंगोली और वस्त्र से सजाएँ और चौकी पर शिव-पार्वती को विराजित करें।','विधि से पूजा करें, भोग लगाएँ और प्रदोष की कथा पढ़ें।','गाय के दूध की खीर से 11, 21 या 108 आहुति दें। मंत्र है “ॐ उमा सहित शिवाय नमः”। हवन खुली जगह में और सावधानी से करें।','आरती करें। अपनी शक्ति के अनुसार एक, दो या पाँच ब्राह्मणों या ज़रूरतमंदों को भोजन और दान दें। फिर परिवार के साथ प्रसाद लें।']
HEALTH='गर्भावस्था, मधुमेह, दवा चल रही हो या उम्र अधिक हो, तो निर्जल व्रत न रखें और डॉक्टर से पूछें। दवा समय पर लें। फलाहार के साथ रखा व्रत भी पूरा माना जाता है।'
card=lambda u,d,b,s:f'<a href="{u}"><span class="fx-d">{d}</span><b>{b}</b><small>{s}</small></a>'
SHIV=card('om-jai-shiv-omkara-aarti.html','आरती','ॐ जय शिव ओंकारा','पूजा के अंत में')+card('shiv-chalisa.html','चालीसा','शिव चालीसा','पूरा पाठ')+card('mahamrityunjaya-mantra.html','मंत्र','महामृत्युंजय मंत्र','अर्थ सहित')+card('mahashivratri-2027.html','पर्व','महाशिवरात्रि 2027','तारीख और पूजा का समय')
ol=lambda a:'<ol class="fx-steps">'+''.join(f'<li>{x}</li>' for x in a)+'</ol>'
sec=lambda i,h,b:f'<section class="rs-sec" id="{i}"><h2>{h}</h2>{b}</section>'
def page(f,title,h1,ds,kicker,lead,facts,main,crumb,faq,rel):
    bc=[("होम",""),("भक्ति संग्रह","bhakti-sangrah.html")]+([("प्रदोष व्रत",LST)] if f!=LST else [])+[(crumb,f)]
    nav=' / '.join(f'<a href="{u or S}">{n}</a>' for n,u in bc[:-1])+f' / <span>{crumb}</span>'
    m=f'''<main id="main" class="rs-page bk-page">
    <nav class="rs-crumb no-print" aria-label="Breadcrumb">{nav}</nav>

    <section class="rs-hero fx-hero">
      <div>
        <p class="rs-kicker">॥ {kicker} ॥</p>
        <h1>{h1}</h1>
        <p class="rs-lead">{lead}</p>
        <ul class="bk-facts">{''.join(f"<li><b>{a}</b><span>{b}</span></li>" for a,b in facts)}</ul>
      </div>
    </section>

    {main}

    <section class="rs-sec" id="faq">
      <h2>अक्सर पूछे जाने वाले प्रश्न</h2>
      <div class="rs-faq">
        {chr(10).join(f"<details><summary>{q}</summary><p>{a}</p></details>" for q,a in faq)}
      </div>
    </section>

    <section class="rs-sec no-print" aria-labelledby="rel">
      <h2 id="rel">यह भी पढ़ें</h2>
      <div class="fx-days">{rel}</div>
      <p class="rs-updated">प्रस्तुति: <a href="about.html">ज्योतिषी ज्ञानेंद्र सिंह तोमर</a>, Jyotish Tark, लखनऊ · अपडेट: {dm(today)} {today.year}</p>
    </section>
  </main>'''
    t=tpl[:tpl.index('<main')]+m+tpl[tpl.index('</main>')+7:]
    t=re.sub(r'<title>.*?</title>',lambda _:'<title>'+esc(title)+'</title>',t,flags=re.S)
    for a_,v in (('name="description"',ds),('property="og:title"',h1),('property="og:description"',ds)): t=re.sub(r'(<meta '+a_+r' content=")[^"]*',lambda x:x[1]+esc(v),t)
    t=re.sub(r'\s*<link rel="alternate" hreflang="[^"]*"[^>]*>','',t).replace(S+'saphala-ekadashi-vrat-katha.html',S+f)
    ld={"@context":"https://schema.org","@graph":[{"@type":"Article","headline":h1,"description":ds,"inLanguage":"hi","mainEntityOfPage":S+f,"image":S+"logo.png","datePublished":PUB,"dateModified":ISO,"author":{"@type":"Person","name":"Gyanendra Singh Tomar","url":S+"about.html"},"publisher":{"@type":"Organization","name":"Jyotish Tark","logo":{"@type":"ImageObject","url":S+"logo.png"}}},
      {"@type":"BreadcrumbList","itemListElement":[{"@type":"ListItem","position":i+1,"name":n,"item":S+u} for i,(n,u) in enumerate(bc)]},
      {"@type":"FAQPage","mainEntity":[{"@type":"Question","name":q,"acceptedAnswer":{"@type":"Answer","text":re.sub('<[^>]+>','',a)}} for q,a in faq]}]}
    t=re.sub(r'<script type="application/ld\+json">.*?</script>',lambda _:'<script type="application/ld+json">'+json.dumps(ld,ensure_ascii=False)+'</script>',t,count=1,flags=re.S)
    open(f,'w',encoding='utf8').write(t)
reader=lambda h,b,src:f'''<section class="bk-reader" aria-labelledby="path">
      <div class="bk-bar no-print">
        <h2 id="path">{h}</h2>
        <div class="bk-tools" role="group" aria-label="अक्षर का आकार">
          <button type="button" class="bk-btn" data-fs="-1" aria-label="अक्षर छोटे करें">अ−</button>
          <button type="button" class="bk-btn" data-fs="1" aria-label="अक्षर बड़े करें">अ+</button>
          <button type="button" class="bk-btn" data-print aria-label="पाठ प्रिंट करें">प्रिंट</button>
        </div>
      </div>
      <div class="bk-text" id="bkText" lang="hi">
{b}
      </div>
      <p class="bk-src">{src}</p>
    </section>'''
SRC='यह कथा प्रदोष व्रत कथा की प्रचलित परंपरा पर आधारित है। इसे हमने सरल हिंदी में अपने शब्दों में लिखा है। अलग-अलग पुस्तकों में नाम और छोटी बातें थोड़ी अलग मिल सकती हैं।'
tith=lambda r:f'त्रयोदशी तिथि: {dm(dt(r["b"]))}, {clk(dt(r["b"]))} से {dm(dt(r["e"]))}, {clk(dt(r["e"]))} तक'
PK=lambda r:'कृष्ण पक्ष' if r['k'] else 'शुक्ल पक्ष'
def cities(r): return f'<table class="vm-table" style="min-width:0"><caption>प्रदोष पूजा का समय: {full(r["d"])}</caption><thead><tr><th scope="col">शहर</th><th scope="col">पूजा का समय</th></tr></thead><tbody>'+''.join(f'<tr><td>{c[0]}</td><td><b>{win(t)}</b></td></tr>' for c,t in zip(CITY,r['c']))+'</tbody></table><p class="rs-note">*काठमांडू का समय नेपाल के समय में है। दूसरे शहर के लिए अपने यहाँ का सूर्यास्त <a href="panchang.html">पंचांग</a> में देखें। प्रदोष काल सूर्यास्त से शुरू होता है।</p>'
PDF='Sampoorna_Pradosh_Vrat_Katha.pdf'; BOOK=BL=''
if os.path.exists(PDF):
    from pypdf import PdfReader
    pn=len(PdfReader(PDF).pages); kb=round(os.path.getsize(PDF)/1024)
    BOOK=f'''<section class="rs-sec no-print" id="prBook"><h2>सम्पूर्ण प्रदोष व्रत कथा PDF</h2><div style="display:flex;gap:18px;align-items:flex-start;flex-wrap:wrap"><a href="{PDF}" target="_blank" rel="noopener"><img src="images/pradosh-book.webp" width="140" height="199" alt="सम्पूर्ण प्रदोष व्रत कथा पुस्तक का आवरण" loading="lazy" style="width:140px;height:auto;display:block;border-radius:6px"></a><div style="flex:1;min-width:220px"><p style="margin-top:0">सातों वार की 8 कथाएँ, पूजा और उद्यापन की विधि, प्रदोष स्तोत्र अर्थ सहित, 2027 की सभी 25 तारीखें और आरती, सब एक सुंदर पुस्तक में।</p><div class="rs-cta-row" style="margin-top:14px"><a class="rs-btn solid" href="{PDF}" download="Sampoorna_Pradosh_Vrat_Katha_Jyotish_Tark.pdf">PDF डाउनलोड करें (मुफ़्त, {pn} पेज, {kb} KB)</a><a class="rs-btn line" href="{PDF}" target="_blank" rel="noopener">खोलकर पढ़ें</a></div></div></div></section>'''
    BL=f'<p class="bk-prose no-print"><b>सभी कथाएँ एक साथ पढ़ें:</b> <a href="{PDF}" target="_blank" rel="noopener">सम्पूर्ण प्रदोष व्रत कथा PDF</a> (मुफ़्त, {pn} पेज)</p>'
WHEN=('प्रदोष काल कब होता है?','सूर्यास्त से शुरू होकर लगभग दो से पौने तीन घंटे तक (रात का पाँचवाँ भाग) प्रदोष काल माना जाता है। इसी समय शिव जी की पूजा की जाती है।')
# seven weekday pages
for i,v in enumerate(V):
    w,k,slug,nm,alt,sts,mean,off,q,a=v; f=slug+'.html'; rs=[r for r in UP if r['d'].weekday()==w]; r=rs[0]; ys=[x for x in rs if x['d'].year==r['d'].year]
    d=r['d']; W=WD[w]
    when=f'<h3 class="bk-sub">{nm} कब है</h3><p class="bk-prose"><b>{full(d)}</b> ({PK(r)})<br>{tith(r)}<br>पूजा का समय (नई दिल्ली): <b>{win(r["c"][0])} तक</b></p>'
    rest=[x for x in rs if x is not r and x['d'].year==d.year]
    if rest: when+=f'<p class="bk-prose">{d.year} में इसके बाद: '+', '.join(f'<b>{dm(x["d"])}</b>' for x in rest)+'।</p>'
    body=when+''.join(f'\n<h3 class="bk-sub">{nm} व्रत कथा{(" "+str(j)) if len(sts)>1 else ""}: {n}</h3>\n'+story(s) for j,(s,n) in enumerate(sts,1))+f'\n<h3 class="bk-sub">इस दिन का महत्व</h3><p class="bk-prose">{W} को पड़ने वाला प्रदोष {nm} कहलाता है। इसे {alt} भी कहते हैं। {mean}</p><p class="bk-prose">{off}</p><p class="bk-prose">सातों वार की कथाएँ और साल भर की तारीखें: <a href="{LST}">प्रदोष व्रत सूची</a> · पूजा में पढ़ें: <a href="{STO}">प्रदोष स्तोत्र</a></p>'+BL
    n_,p_=V[(i+1)%7],V[(i-1)%7]
    page(f,f'{nm} {d.year}: {dm(d)}, पूजा का समय व पूरी व्रत कथा | Jyotish Tark',f'{nm} व्रत कथा',f'{nm} {full(d)} को है। नई दिल्ली में पूजा का समय {win(r["c"][0])}। पूरी व्रत कथा सरल हिंदी में, पूजा की विधि और 12 शहरों का समय।','व्रत कथा · भगवान शिव',f'{W} को पड़ने वाले प्रदोष की पूरी कथा सरल हिंदी में, पूजा का समय और विधि।',[('कथा',' · '.join(n for _,n in sts)),('दूसरा नाम',alt),('कब',full(d))],
     reader('कथा',body,SRC)+'\n\n    '+sec('samay',f'{nm} की पूजा का समय',cities(r))+'\n\n    '+sec('vidhi','व्रत और पूजा की विधि',ol(RULES)+f'<p class="rs-note">{HEALTH}</p>'),nm,
     [(f'{nm} {d.year} कब है?',f'{d.year} में {"अगला " if len(ys)>1 or rest else ""}{nm} {full(d)} को है।'+((' इसके बाद '+', '.join(dm(x['d']) for x in rest)+' को है।') if rest else '')),(f'{nm} की पूजा किस समय करें?',f'{dm(d)} को नई दिल्ली में {win(r["c"][0])} और लखनऊ में {win(r["c"][1])} तक पूजा का समय है।'),(q,a),WHEN],
     card(n_[2]+'.html',WD[n_[0]],n_[3]+' व्रत कथा',n_[5][0][1])+card(p_[2]+'.html',WD[p_[0]],p_[3]+' व्रत कथा',p_[5][0][1])+SHIV)
# list
rows=''.join(f'<tr data-d="{r["day"]}"><td style="white-space:normal;width:40%"><a href="{BY[r["d"].weekday()][2]}.html"><b>{BY[r["d"].weekday()][3]}</b></a><br><small>{PK(r)}</small></td><td style="white-space:normal"><b>{full(r["d"])}</b><br><small>पूजा: <b>{win(r["c"][0])}</b></small></td></tr>' for r in Y)
nxt=''.join(f'<p data-d="{r["day"]}"{"" if j==0 else " hidden"}><b>{full(r["d"])}: <a href="{BY[r["d"].weekday()][2]}.html">{BY[r["d"].weekday()][3]}</a></b><br>पूजा का समय (नई दिल्ली): <b>{win(r["c"][0])} तक</b></p>' for j,r in enumerate(UP))
js='<script>(function(){var t=new Date(Date.now()+198e5).toISOString().slice(0,10),p=[].slice.call(document.querySelectorAll("#prNext p[data-d]")),n=p.filter(function(x){return x.getAttribute("data-d")>=t})[0];if(n)p.forEach(function(x){x.hidden=x!==n});document.querySelectorAll("tr[data-d]").forEach(function(r){if(r.getAttribute("data-d")<t)r.style.opacity=".55"})})()</script>'
cards='<div class="fx-days">'+''.join(card(v[2]+'.html',WD[v[0]],v[3]+' व्रत कथा',' · '.join(n for _,n in v[5])) for v in V)+card(MAIN,'स्कंद पुराण','प्रदोष व्रत की मूल कथा','राजकुमार धर्मगुप्त')+card(STO,'स्तोत्र','प्रदोष स्तोत्र','अर्थ सहित')+'</div>'
page(LST,'प्रदोष व्रत 2027 लिस्ट: सभी 25 तारीखें, पूजा का समय और कथाएँ | Jyotish Tark','प्रदोष व्रत 2027: तारीखें, पूजा का समय और सातों वार की कथाएँ','प्रदोष व्रत 2027 की सभी 25 तारीखें और पूजा का समय, सातों वार की पूरी व्रत कथा, पूजा और उद्यापन की विधि। शनि प्रदोष 5 और सोम प्रदोष 4 बार।','व्रत · भगवान शिव','साल के हर प्रदोष की तारीख, पूजा का सही समय और हर वार की अपनी पूरी कथा।',[('कब','हर महीने दोनों पक्षों की त्रयोदशी'),('2027 में','25 प्रदोष · 5 शनि प्रदोष'),('पूजा का समय','सूर्यास्त के बाद, प्रदोष काल')],
 f'<section class="rs-sec" id="prNext"><h2>अगला प्रदोष व्रत</h2>{nxt}</section>\n\n    '+BOOK+'\n\n    '+reader('2027 के सभी प्रदोष व्रत',f'<p class="bk-prose">हर महीने दोनों पक्षों की त्रयोदशी को शाम के समय शिव जी की पूजा की जाती है। इसी को प्रदोष व्रत कहते हैं। मान्यता है कि इस समय शिव जी कैलाश पर आनंद से नृत्य करते हैं और देवता उनकी स्तुति करते हैं। जिस वार को प्रदोष पड़े, उस दिन उसी वार की कथा पढ़ी जाती है।</p><table class="vm-table" style="min-width:0"><caption>प्रदोष व्रत 2027: तारीख और पूजा का समय (नई दिल्ली)</caption><thead><tr><th scope="col">प्रदोष</th><th scope="col">तारीख और पूजा का समय</th></tr></thead><tbody>{rows}</tbody></table>','तारीख और समय नई दिल्ली के लिए गणना से निकाले गए हैं। आपके शहर में सूर्यास्त के अनुसार समय बदलेगा।')+'\n\n    '+sec('katha','किस वार को कौन सी कथा',cards)+'\n\n    '+sec('vidhi','प्रदोष व्रत और पूजा की विधि',ol(RULES)+f'<p class="rs-note">{HEALTH}</p>')+'\n\n    '+sec('udyapan','प्रदोष व्रत के उद्यापन की विधि',ol(UDY))+js,'प्रदोष व्रत सूची',
 [('2027 में शनि प्रदोष कब-कब है?',V[6][9]),('2027 में सोम प्रदोष कब-कब है?','2027 में सोम प्रदोष '+', '.join(dm(r['d']) for r in Y if r['d'].weekday()==0)+' को है।'),WHEN,('प्रदोष व्रत की तारीख कैसे तय होती है?','जिस शाम प्रदोष काल में त्रयोदशी तिथि हो, उसी दिन व्रत रखा जाता है। दोनों शाम त्रयोदशी हो, तो जिस दिन वह प्रदोष काल में अधिक समय रहे, वह दिन लिया जाता है।'),('प्रदोष व्रत कितने करने चाहिए?','परंपरा में 11 या 26 प्रदोष के बाद उद्यापन की बात है। अपनी श्रद्धा से कोई एक प्रदोष भी कर सकते हैं।')],SHIV+card('ekadashi-list.html','व्रत','एकादशी 2027 सूची','तारीख, पारण और कथाएँ')+card('sankashti-chaturthi-list.html','व्रत','संकष्टी चतुर्थी 2027','तारीख, चंद्रोदय और कथाएँ'))
# stotra (Skanda Purana, Brahmottara khanda; the wording varies a little between books), meaning in our own words
ST=[('जय देव जगन्नाथ जय शङ्कर शाश्वत।','जय सर्वसुराध्यक्ष जय सर्वसुरार्चित॥','हे देव, हे जगत के नाथ, हे सनातन शंकर, आपकी जय हो। सब देवताओं के स्वामी और सब देवताओं से पूजित, आपकी जय हो।'),
('जय सर्वगुणातीत जय सर्ववरप्रद।','जय नित्य निराधार जय विश्वम्भराव्यय॥','आप सब गुणों से परे हैं और सब वर देने वाले हैं। आप नित्य हैं, आपको किसी आधार की आवश्यकता नहीं। संसार का पालन करने वाले अविनाशी प्रभु, आपकी जय हो।'),
('जय विश्वैकवन्द्येश जय नागेन्द्रभूषण।','जय गौरीपते शम्भो जय चन्द्रार्धशेखर॥','सारे संसार के एकमात्र वंदनीय ईश्वर, नागराज को आभूषण की तरह धारण करने वाले, गौरी के पति शंभु, माथे पर अर्धचंद्र वाले, आपकी जय हो।'),
('जय कोट्यर्कसङ्काश जयानन्तगुणाश्रय।','जय भद्र विरूपाक्ष जयाचिन्त्य निरञ्जन॥','आप करोड़ों सूर्यों के समान तेजस्वी और अनंत गुणों के आश्रय हैं। कल्याण करने वाले, तीन नेत्रों वाले, जिन्हें मन सोच भी नहीं सकता, ऐसे निर्मल प्रभु, आपकी जय हो।'),
('जय नाथ कृपासिन्धो जय भक्तार्तिभञ्जन।','जय दुस्तरसंसारसागरोत्तारण प्रभो॥','हे नाथ, आप कृपा के समुद्र हैं और भक्तों का दुख दूर करते हैं। कठिन संसार-सागर से पार उतारने वाले प्रभु, आपकी जय हो।'),
('प्रसीद मे महादेव संसारार्तस्य खिद्यतः।','सर्वपापक्षयं कृत्वा रक्ष मां परमेश्वर॥','हे महादेव, मैं संसार के दुखों से थका हुआ हूँ, मुझ पर प्रसन्न होइए। मेरे सब पाप मिटाकर मेरी रक्षा कीजिए, परमेश्वर।'),
('महादारिद्र्यमग्नस्य महापापहतस्य च।','महाशोकनिविष्टस्य महारोगातुरस्य च॥','जो बड़ी गरीबी में डूबा है, जो पापों के बोझ से दबा है, जो गहरे शोक में है और जो बड़े रोग से पीड़ित है,'),
('ऋणभारपरीतस्य दह्यमानस्य कर्मभिः।','ग्रहैः प्रपीड्यमानस्य प्रसीद मम शङ्कर॥','जो ऋण के भार से घिरा है, जो अपने कर्मों की आग में जल रहा है और जिसे ग्रहों की पीड़ा सता रही है, हे शंकर, ऐसे मुझ पर प्रसन्न होइए।')]
stb=''.join(f'<p class="bk-v">{a}<br>{b}{chr(2406+n)}॥</p><p class="bk-prose"><b>अर्थ:</b> {m}</p>\n' for n,(a,b,m) in enumerate(ST,1))
page(STO,'प्रदोष स्तोत्र अर्थ सहित: जय देव जगन्नाथ जय शङ्कर शाश्वत | Jyotish Tark','प्रदोष स्तोत्र (अर्थ सहित)','प्रदोष स्तोत्र “जय देव जगन्नाथ जय शङ्कर शाश्वत” के आठ श्लोक शुद्ध देवनागरी में, सरल हिंदी अर्थ के साथ। प्रदोष काल की शिव पूजा में पढ़ें।','स्तोत्र · भगवान शिव','प्रदोष काल की पूजा के बाद पढ़ी जाने वाली शिव प्रार्थना, हर श्लोक के सरल अर्थ के साथ।',[('स्रोत','स्कंद पुराण की परंपरा'),('भाषा','संस्कृत, अर्थ हिंदी में'),('कब पढ़ें','हर त्रयोदशी, प्रदोष काल में')],reader('पाठ और अर्थ',stb+BL,'श्लोक स्कंद पुराण की परंपरा के हैं। अलग-अलग पुस्तकों में कुछ शब्द थोड़े अलग मिलते हैं। हिंदी अर्थ हमारे अपने शब्दों में है।')+'\n\n    '+sec('kaise','कैसे पढ़ें','<p>प्रदोष काल में शिव जी की पूजा करें, दीपक जलाएँ और फिर शांत मन से आठों श्लोक पढ़ें। संस्कृत कठिन लगे तो केवल हिंदी अर्थ पढ़ना भी प्रार्थना ही है।</p><p class="rs-note">पाठ मन को बल और शांति देने के लिए है। बीमारी में डॉक्टर और कर्ज़ में किसी जानकार की सलाह ज़रूर लें।</p>'),'प्रदोष स्तोत्र',[('प्रदोष स्तोत्र कब पढ़ना चाहिए?','त्रयोदशी की शाम, प्रदोष काल में शिव पूजा के अंत में। सोमवार और महाशिवरात्रि को भी पढ़ सकते हैं।'),('प्रदोष स्तोत्र में क्या माँगा जाता है?','पहले पाँच श्लोकों में शिव जी की जय और स्तुति है। अंतिम तीन श्लोकों में दुख, रोग, ऋण और पाप से रक्षा की प्रार्थना है।'),WHEN],card(LST,'सूची','प्रदोष व्रत 2027','तारीख, पूजा का समय और कथाएँ')+card('shiv-rudrashtakam.html','स्तोत्र','शिव रुद्राष्टकम्','नमामीशमीशान निर्वाणरूपं')+SHIV)
# dates on the older main story pages (hi, en)
def sub(f,head,x):
    t=open(f,encoding='utf8').read(); a,b='<!-- pr-next -->','<!-- /pr-next -->'
    if a in t: i,j=t.index(a),t.index(b)+len(b)
    else: i=t.index('</h3>',t.index(head))+5; j=t.index('</p>',i)+4
    open(f,'w',encoding='utf8').write(t[:i]+a+x+b+t[j:])
sub(MAIN,'आगामी प्रदोष व्रत','<p class="bk-prose">'+' · '.join(f'<b>{BY[r["d"].weekday()][3]}:</b> {dm(r["d"])} {r["d"].year}' for r in UP[:4])+f'। पूजा का समय और पूरे साल की तारीखें: <a href="{LST}">प्रदोष व्रत 2027 सूची</a>।</p><h3 class="bk-sub">सातों वार की कथाएँ</h3><p class="bk-prose">जिस वार को प्रदोष पड़े, उस दिन उस वार की कथा भी पढ़ी जाती है: '+' · '.join(f'<a href="{v[2]}.html">{v[3]}</a>' for v in V)+'</p>'+BL)
EN=dict(zip(range(7),'Som Bhaum Budh Guru Shukra Shani Ravi'.split())); EM='January February March April May June July August September October November December'.split()
sub('en/'+MAIN,'Upcoming Pradosh vrat','<p class="bk-prose">'+' · '.join(f'<b>{EN[r["d"].weekday()]} Pradosh:</b> {r["d"].day} {EM[r["d"].month-1]} {r["d"].year}' for r in UP[:4])+f'. All 25 dates of 2027 with puja times (in Hindi): <a href="../{LST}">Pradosh Vrat 2027</a>.</p>')
# sitemap, vrat list
fs=[LST]+[v[2]+'.html' for v in V]+[STO]
sm=open('sitemap.xml',encoding='utf8').read()
for f in fs+[MAIN]:
    if S+f+'<' in sm: sm=re.sub(re.escape(S+f)+r'</loc>\s*<lastmod>[^<]*',lambda x:re.sub(r'[\d-]{10}$',ISO,x[0]),sm)
    else: sm=sm.replace('</urlset>',f'  <url><loc>{S}{f}</loc><lastmod>{ISO}</lastmod></url>\n</urlset>')
open('sitemap.xml','w',encoding='utf8').write(sm)
b=open('bhakti-sangrah.html',encoding='utf8').read(); b=re.sub(r'<!-- pr -->.*?<!-- /pr -->','',b,flags=re.S)
it=lambda u,n,s,e:f'<a href="{u}" data-q="{n} {e} pradosh vrat katha shiv शिव त्रयोदशी"><span class="fx-d">भगवान शिव</span><b>{n}</b><small>{s}</small></a>'
x='<!-- pr -->'+it(LST,'प्रदोष व्रत 2027 सूची','25 तारीखें, पूजा का समय और कथाएँ','')+''.join(it(v[2]+'.html',v[3]+' व्रत कथा',f'{WD[v[0]]}: {v[5][0][1]}',v[4]+' '+v[2].replace('-',' ')) for v in V)+it(STO,'प्रदोष स्तोत्र','जय देव जगन्नाथ, अर्थ सहित','stotra stotram')+'<!-- /pr -->'
i=b.index('<div class="fx-days">',b.index('id="vrat"'))+len('<div class="fx-days">'); i=b.index('</div>',i); b=b[:i]+x+b[i:]
open('bhakti-sangrah.html','w',encoding='utf8').write(b)
if __name__=='__main__': print(len(fs),'pages')
