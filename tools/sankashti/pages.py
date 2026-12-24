#!/usr/bin/env python3
"""Sankashti Chaturthi: 13 story pages (katha/*.txt, our own wording) and the list page with dates and moonrise.
usage: NODE_PATH=... python3 tools/sankashti/pages.py [first-year last-year]   (dates and moonrise come from times.js; safe to run again)"""
import os,re,json,html,glob,subprocess,sys,datetime
H=os.path.dirname(os.path.abspath(__file__)); os.chdir(os.path.join(H,'..','..'))
S='https://jyotishtark.in/'; tpl=open('saphala-ekadashi-vrat-katha.html',encoding='utf8').read(); today=datetime.date.today(); ISO=today.isoformat()
esc=lambda s:html.escape(s,quote=True)
MN='जनवरी फ़रवरी मार्च अप्रैल मई जून जुलाई अगस्त सितंबर अक्टूबर नवंबर दिसंबर'.split(); WD='सोमवार मंगलवार बुधवार गुरुवार शुक्रवार शनिवार रविवार'.split()
dt=lambda s:datetime.datetime.fromisoformat(s)
def clk(d):
    h=d.hour; p='रात' if h>=20 or h<4 else 'सुबह' if h<12 else 'दोपहर' if h<16 else 'शाम'
    return f'{p} {h%12 or 12}:{d.minute:02d}'
dm=lambda d:f'{d.day} {MN[d.month-1]}'
full=lambda d:f'{WD[d.weekday()]}, {dm(d)} {d.year}'
CITY=[('नई दिल्ली',28.6139,77.2090),('लखनऊ',26.8467,80.9462),('कानपुर',26.4499,80.3319),('वाराणसी',25.3176,82.9739),('पटना',25.5941,85.1376),('जयपुर',26.9124,75.7873),('भोपाल',23.2599,77.4126),('इंदौर',22.7196,75.8577),('मुंबई',19.0760,72.8777),('पुणे',18.5204,73.8567),('कोलकाता',22.5726,88.3639),('काठमांडू*',27.7172,85.3240)]
T=json.loads(subprocess.check_output(['node',os.path.join(H,'times.js'),json.dumps([c[1:] for c in CITY])],text=True))
# key, file slug, name, month, king/subject of the story, meaning + what is special, offering/food rule from the tradition, name in the older text, gist, question, answer
M=[
('lambodar','sakat-chauth-vrat-katha','सकट चौथ (लंबोदर संकष्टी)','माघ','ब्राह्मणी का बेटा और कुम्हार का आँवा','लंबोदर यानी बड़े उदर वाले। उत्तर भारत में यही सकट चौथ है, जिसे तिलकुट चौथ और माघी चौथ भी कहते हैं। माताएँ संतान की कुशलता के लिए व्रत रखती हैं।','तिल के दस लड्डू बनाने की परंपरा है: पाँच दान में दें और पाँच प्रसाद के रूप में लें।','सकट चौथ पर तिल का क्या महत्व है?','माघ की चौथ पर तिल और गुड़ का भोग लगाया जाता है। कथा में तिल के दस लड्डू बताए गए हैं, जिनमें से पाँच दान में दिए जाते हैं और पाँच व्रत करने वाला खाता है। कई घरों में तिलकुट भी बनता है।'),
('dwijapriya','dwijapriya-sankashti-chaturthi-vrat-katha','द्विजप्रिय संकष्टी चतुर्थी','फाल्गुन','विष्णुशर्मा और सबसे छोटी बहू','द्विजप्रिय यानी जो विद्वानों और साधकों को प्रिय हैं।','चंदन, फूल, फल, धूप, दीप और पान से पूजा करें। जो सामग्री जुट जाए, उतनी काफ़ी है।','द्विजप्रिय संकष्टी की कथा किसकी है?','यह बूढ़े ब्राह्मण विष्णुशर्मा और उनकी सबसे छोटी बहू की कथा है, जिसने गरीब होकर भी ससुर की सेवा की और उनके साथ व्रत किया।'),
('bhalchandra','bhalchandra-sankashti-chaturthi-vrat-katha','भालचंद्र संकष्टी चतुर्थी','चैत्र','राजा मकरध्वज और मंत्री की छोटी बहू','भालचंद्र यानी जिनके माथे पर चंद्रमा शोभा देता है।','दिन भर व्रत और रात में सोलह उपचारों से पूजा का विधान है।','चैत्र की संकष्टी को विकट कहें या भालचंद्र?','आज के अधिकतर पंचांग चैत्र की संकष्टी को भालचंद्र और वैशाख की संकष्टी को विकट कहते हैं। कथा के कुछ पुराने पाठों में चैत्र के साथ विकट नाम मिलता है। तिथि, पूजा और कथा वही रहती है।'),
('vikat','vikat-sankashti-chaturthi-vrat-katha','विकट संकष्टी चतुर्थी','वैशाख','सुशीला और चंचला','विकट यानी विशाल और बाधाओं से बड़े।','इस दिन कमलगट्टे के हलवे की परंपरा बताई गई है।','विकट संकष्टी की कथा में सुशीला को क्या वरदान मिला?','गणेश जी ने वरदान दिया कि सुशीला की बेटी के मुख से मोती और मूँगे झरेंगे और उसे एक विद्वान पुत्र भी मिलेगा।'),
('ekdant','ekdant-sankashti-chaturthi-vrat-katha','एकदंत संकष्टी चतुर्थी','ज्येष्ठ','दयादेव की बड़ी बहू और खोया हुआ दूल्हा','एकदंत यानी एक दाँत वाले।','घी के लड्डू या मोदक, दूर्वा और लाल फूल चढ़ाए जाते हैं।','एकदंत संकष्टी की कथा में दूल्हा कैसे लौटा?','विवाह के बीच से गायब हुए दूल्हे के लिए कन्या हर महीने संकट चतुर्थी का व्रत करती रही। गणेश जी दुर्बल ब्राह्मण के रूप में आए, और उसकी सेवा से प्रसन्न होकर उन्होंने पति के लौटने का वर दिया।'),
('krishnapingal','krishnapingal-sankashti-chaturthi-vrat-katha','कृष्णपिंगल संकष्टी चतुर्थी','आषाढ़','राजा महीजित और लोमश ऋषि','कृष्णपिंगल यानी साँवले और पिंगल (भूरे-सुनहरे) वर्ण वाले।','पूजा के बाद अपनी शक्ति के अनुसार भोजन और वस्त्र दान करने की बात कही गई है।','कृष्णपिंगल संकष्टी की कथा में उपाय किसने बताया?','माहिष्मती की प्रजा वन में लोमश ऋषि से मिली। उन्होंने राजा महीजित को आषाढ़ कृष्ण चतुर्थी का व्रत करने को कहा।'),
('gajanan','gajanan-sankashti-chaturthi-vrat-katha','गजानन संकष्टी चतुर्थी','श्रावण','माता पार्वती का व्रत','गजानन यानी हाथी के मुख वाले। संकष्टी का व्रत शुरू करने के लिए सावन की यह चौथ शुभ मानी गई है।','घी के पंद्रह लड्डू: पहले भगवान को चढ़ाएँ, पाँच दान में दें और पाँच स्वयं लें।','संकष्टी का व्रत कब से शुरू करें?','कथा में सावन की कृष्ण चतुर्थी से व्रत शुरू करने की बात कही गई है। वैसे श्रद्धा से किसी भी महीने की संकष्टी से शुरू कर सकते हैं।'),
('heramb','heramb-sankashti-chaturthi-vrat-katha','हेरंब संकष्टी चतुर्थी','भाद्रपद','राजा नल और दमयंती','हेरंब यानी निर्बलों की रक्षा करने वाले। कई जगह इसी दिन बहुला चौथ भी मनाते हैं।','गणेश जी को दूर्वा और मोदक चढ़ाएँ। दमयंती ने मिट्टी के गणेश और वन के फूलों से पूजा की थी।','दमयंती ने यह व्रत कितने महीने किया?','कथा के अनुसार दमयंती ने शरभंग ऋषि के कहने पर व्रत शुरू किया और सात महीने में उन्हें पति, पुत्र और राज्य वापस मिले।'),
('vighnaraj','vighnaraj-sankashti-chaturthi-vrat-katha','विघ्नराज संकष्टी चतुर्थी','आश्विन','उषा-अनिरुद्ध और बाणासुर','विघ्नराज यानी विघ्नों के स्वामी, जो उन्हें रोक भी सकते हैं और हटा भी सकते हैं।','पितृपक्ष में होने के कारण कई परिवारों में इस दिन सादा सात्विक भोजन बनता है।','क्या पितृपक्ष में संकष्टी चतुर्थी का व्रत कर सकते हैं?','हाँ। हर महीने का नियमित व्रत पितृपक्ष में भी रखा जाता है। श्राद्ध और व्रत एक ही दिन हों तो अपने कुल की परंपरा के अनुसार करें।'),
('vakratund','vakratund-sankashti-chaturthi-vrat-katha','वक्रतुंड संकष्टी चतुर्थी','कार्तिक','अगस्त्य मुनि और समुद्र','वक्रतुंड यानी टेढ़ी सूँड वाले। उत्तर भारत में यही दिन करवा चौथ है।','कथा में घी और उड़द से हवन, और फिर मौन रहकर एक समय भोजन का नियम बताया गया है।','क्या करवा चौथ और संकष्टी चतुर्थी एक ही दिन होती है?','हाँ, दोनों कार्तिक कृष्ण चतुर्थी को होती हैं और दोनों में चंद्र दर्शन के बाद व्रत खोला जाता है। दोनों की कथाएँ अलग हैं।'),
('ganadhip','ganadhip-sankashti-chaturthi-vrat-katha','गणाधिप संकष्टी चतुर्थी','मार्गशीर्ष','श्रवण कुमार से हनुमान जी तक','गणाधिप यानी गणों के स्वामी।','जौ, तिल, चावल, शक्कर और घी से हवन का विधान बताया गया है।','गणाधिप संकष्टी की कथा में हनुमान जी को व्रत किसने बताया?','गीधराज संपाती ने। कथा के अनुसार व्रत के बाद हनुमान जी समुद्र पार करके लंका पहुँचे।'),
('akhurath','akhurath-sankashti-chaturthi-vrat-katha','अखुरथ संकष्टी चतुर्थी','पौष','रावण, बाली और पुलस्त्य ऋषि','अखुरथ यानी मूषक जिनका रथ है।','गणेश जी को दूर्वा, फूल और मोदक या लड्डू चढ़ाएँ।','अखुरथ संकष्टी की कथा किसकी है?','यह रावण की कथा है। बाली ने उसे बगल में दबाकर बंदी बना लिया था। दादा पुलस्त्य के कहने पर उसने यह व्रत किया और बंधन से छूटा।'),
('vibhuvan','vibhuvan-sankashti-chaturthi-vrat-katha','विभुवन संकष्टी चतुर्थी','अधिक मास','राजा चंद्रसेन और रानी रत्नावली','विभुवन यानी तीनों लोकों में व्याप्त। यह संकष्टी लगभग तीन साल में एक बार आती है।','गणेश जी को दूर्वा और बेलपत्र चढ़ाएँ और अपनी शक्ति के अनुसार दान करें।','विभुवन संकष्टी 2027 में कब है?','2027 में अधिक मास नहीं है, इसलिए विभुवन संकष्टी भी नहीं है। पिछली 3 जून 2026 को थी।'),
]
ORDER={1:0,2:1,3:2,4:3,5:4,6:5,7:6,8:7,9:8,10:9,11:10,12:11}
for r in T:
    d=dt(r['day']); r['m']=0 if (d.month==1) else 11 if d.month==12 else ORDER[d.month]; r['d']=d
UP=[r for r in T if r['d'].date()>=today]
KA={}
for f in sorted(glob.glob(os.path.join(H,'katha','*.txt'))):
    for b in open(f,encoding='utf8').read().split('@@')[1:]:
        k,x=b.split('\n',1); KA[k.strip()]=x.strip().split('\n')
file=lambda m:m[1]+'.html'
H4='<h4 class="ek-h4" style="font-family:inherit;font-size:1.08em;font-weight:700;margin:1.5em 0 .45em">'
def story(k):
    o=[]
    for l in KA[k]:
        l=l.strip()
        if not l: continue
        o.append(f'{H4}{esc(l[2:])}</h4>' if l.startswith('##') else f'<p class="rs-note">{esc(l[1:-1])}</p>' if l.startswith('(') else f'<p class="bk-prose">{html.escape(l,quote=False)}</p>')
    return '\n'.join(o)
RULES=['सुबह स्नान करके साफ़ वस्त्र पहनें (लाल रंग शुभ माना जाता है) और व्रत का संकल्प लें। अपनी सेहत के अनुसार निर्जल, जल, फलाहार या एक समय भोजन में से जो ठीक हो, वही रखें।','चौकी पर गणेश जी को विराजित करें और पूर्व या उत्तर की ओर मुख करके बैठें। जल, रोली, अक्षत, दूर्वा और फूल चढ़ाएँ। तिल के लड्डू या मोदक का भोग लगाएँ और “ॐ गं गणपतये नमः” जपें।','दीपक जलाकर उस महीने की कथा पढ़ें या सुनें। गणेश चालीसा या अथर्वशीर्ष भी पढ़ सकते हैं।','चाँद निकलने पर जल में थोड़ा दूध, अक्षत और फूल मिलाकर अर्घ्य दें।','चंद्र दर्शन के बाद प्रसाद लेकर व्रत खोलें और अपनी शक्ति के अनुसार दान करें। फलाहार में फल, दूध, खीर, मूँगफली, साबूदाना और सेंधा नमक लिया जाता है।']
HEALTH='गर्भावस्था, मधुमेह, दवा चल रही हो या उम्र अधिक हो, तो निर्जल व्रत न रखें और डॉक्टर से पूछें। दवा समय पर लें। फलाहार के साथ रखा व्रत भी पूरा माना जाता है।'
CLOUD=('बादल हों और चाँद न दिखे तो क्या करें?','चंद्रोदय का समय होने के बाद चाँद की दिशा (पूर्व) में अर्घ्य देकर व्रत खोलने की परंपरा है। चंद्रोदय का समय शहर के अनुसार बदलता है।')
def cities(r):
    return f'<table class="vm-table" style="min-width:0"><caption>चंद्रोदय का समय: {dm(r["d"])} {r["d"].year}</caption><thead><tr><th scope="col">शहर</th><th scope="col">चंद्रोदय</th></tr></thead><tbody>'+''.join(f'<tr><td>{c[0]}</td><td><b>{clk(dt(t))}</b></td></tr>' for c,t in zip(CITY,r['c']))+'</tbody></table><p class="rs-note">*काठमांडू का समय नेपाल के समय में है। पहाड़, इमारत या बादल के कारण चाँद कुछ मिनट बाद दिख सकता है। दूसरे शहर के लिए <a href="panchang.html">पंचांग</a> देखें।</p>'
def page(f,title,h1,ds,kicker,lead,facts,main,crumb,faq,rel,src):
    bc=[("होम",""),("भक्ति संग्रह","bhakti-sangrah.html")]+([("संकष्टी चतुर्थी","sankashti-chaturthi-list.html")] if f!='sankashti-chaturthi-list.html' else [])+[(crumb,f)]
    nav=' / '.join(f'<a href="{S if not u else u}">{n}</a>' for n,u in bc[:-1])+f' / <span>{crumb}</span>'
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

    <section class="rs-sec" id="vidhi">
      <h2>व्रत और पूजा की विधि</h2>
      <ol class="fx-steps">{''.join(f"<li>{x}</li>" for x in RULES)}</ol>
      <p class="rs-note">{HEALTH}</p>
    </section>

    <section class="rs-sec" id="faq">
      <h2>अक्सर पूछे जाने वाले प्रश्न</h2>
      <div class="rs-faq">
        {chr(10).join(f"<details><summary>{q}</summary><p>{a}</p></details>" for q,a in faq)}
      </div>
    </section>

    <section class="rs-sec no-print" aria-labelledby="rel">
      <h2 id="rel">यह भी पढ़ें</h2>
      <div class="fx-days">{rel}</div>
      <p class="rs-updated">{src} प्रस्तुति: <a href="about.html">ज्योतिषी ज्ञानेंद्र सिंह तोमर</a>, Jyotish Tark, लखनऊ · अपडेट: {today.day} {MN[today.month-1]} {today.year}</p>
    </section>
  </main>'''
    t=tpl[:tpl.index('<main')]+m+tpl[tpl.index('</main>')+7:]
    t=re.sub(r'<title>.*?</title>',lambda _:'<title>'+esc(title)+'</title>',t,flags=re.S)
    for a_,v in (('name="description"',ds),('property="og:title"',h1),('property="og:description"',ds)): t=re.sub(r'(<meta '+a_+r' content=")[^"]*',lambda x:x[1]+esc(v),t)
    t=re.sub(r'\s*<link rel="alternate" hreflang="[^"]*"[^>]*>','',t)
    t=t.replace(S+'saphala-ekadashi-vrat-katha.html',S+f)
    ld={"@context":"https://schema.org","@graph":[{"@type":"Article","headline":h1,"description":ds,"inLanguage":"hi","mainEntityOfPage":S+f,"image":S+"logo.png","datePublished":PUB,"dateModified":ISO,"author":{"@type":"Person","name":"Gyanendra Singh Tomar","url":S+"about.html"},"publisher":{"@type":"Organization","name":"Jyotish Tark","logo":{"@type":"ImageObject","url":S+"logo.png"}}},
      {"@type":"BreadcrumbList","itemListElement":[{"@type":"ListItem","position":i+1,"name":n,"item":S+u} for i,(n,u) in enumerate(bc)]},
      {"@type":"FAQPage","mainEntity":[{"@type":"Question","name":q,"acceptedAnswer":{"@type":"Answer","text":re.sub('<[^>]+>','',a)}} for q,a in faq]}]}
    t=re.sub(r'<script type="application/ld\+json">.*?</script>',lambda _:'<script type="application/ld+json">'+json.dumps(ld,ensure_ascii=False)+'</script>',t,count=1,flags=re.S)
    open(f,'w',encoding='utf8').write(t)
PUB='2026-12-25'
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
card=lambda u,d,b,s:f'<a href="{u}"><span class="fx-d">{d}</span><b>{b}</b><small>{s}</small></a>'
GAN=card('jai-ganesh-deva-aarti.html','आरती','जय गणेश देवा आरती','पूजा के अंत में')+card('ganesh-chalisa.html','चालीसा','गणेश चालीसा','पूरा पाठ')+card('ganesh-atharvashirsha.html','स्तोत्र','गणेश अथर्वशीर्ष','अर्थ सहित')
SRC='यह कथा संकष्टी गणेश चतुर्थी व्रत कथा की प्रचलित परंपरा पर आधारित है। इसे हमने सरल हिंदी में अपने शब्दों में लिखा है। अलग-अलग पुस्तकों में नाम और छोटी बातें थोड़ी अलग मिल सकती हैं।'
GF='sankashti-chaturthi-vrat-katha.html'; GEN=[('balak','पार्वती जी का मिट्टी का बालक'),('baraat','विष्णु जी की बारात और गणेश जी')]
PDF='Sampoorna_Sankashti_Chaturthi_Vrat_Katha.pdf'; BOOK=BL=''
if os.path.exists(PDF):
    from pypdf import PdfReader
    pn=len(PdfReader(PDF).pages); kb=round(os.path.getsize(PDF)/1024)
    BOOK=f'''<section class="rs-sec no-print" id="skBook"><h2>सम्पूर्ण संकष्टी चतुर्थी व्रत कथा PDF</h2><div style="display:flex;gap:18px;align-items:flex-start;flex-wrap:wrap"><a href="{PDF}" target="_blank" rel="noopener"><img src="images/sankashti-book.webp" width="140" height="198" alt="सम्पूर्ण संकष्टी चतुर्थी व्रत कथा पुस्तक का आवरण" loading="lazy" style="width:140px;height:auto;display:block;border:1px solid rgba(184,134,43,.5);border-radius:6px"></a><div style="flex:1;min-width:220px"><p style="margin-top:0">सभी 15 कथाएँ सरल हिंदी में, पूजा की विधि, 2027 की तारीखें, चंद्रोदय का समय और आरती, सब एक ही पुस्तक में।</p><div class="rs-cta-row" style="margin-top:14px"><a class="rs-btn solid" href="{PDF}" download="Sampoorna_Sankashti_Chaturthi_Vrat_Katha_Jyotish_Tark.pdf">PDF डाउनलोड करें (मुफ़्त, {pn} पेज, {kb} KB)</a><a class="rs-btn line" href="{PDF}" target="_blank" rel="noopener">खोलकर पढ़ें</a></div></div></div></section>\n\n    '''
    BL=f'<p class="bk-prose no-print"><b>सभी 15 कथाएँ एक साथ पढ़ें:</b> <a href="{PDF}" target="_blank" rel="noopener">सम्पूर्ण संकष्टी चतुर्थी व्रत कथा PDF</a> (मुफ़्त, {pn} पेज)</p>'
for i,m in enumerate(M):
    k,_,nm,mon,sub,mean,off,q,a=m; f=file(m); rs=[r for r in UP if r['m']==i and k!='vibhuvan'][:2]; r=rs[0] if rs else None
    tith=(lambda r:f'चतुर्थी तिथि: {dm(dt(r["b"]))}, {clk(dt(r["b"]))} से {dm(dt(r["e"]))}, {clk(dt(r["e"]))} तक')
    short=nm.split(' (')[0]
    if r:
        d=r['d']; moon=clk(dt(r['moon']))
        when=f'<h3 class="bk-sub">{short} कब है</h3><p class="bk-prose"><b>{full(d)}</b><br>{tith(r)}<br>चंद्रोदय (नई दिल्ली): <b>{moon} बजे</b></p>'+(f'<p class="bk-prose">इसके बाद: <b>{full(rs[1]["d"])}</b>, चंद्रोदय {clk(dt(rs[1]["moon"]))} बजे (नई दिल्ली)।</p>' if len(rs)>1 else '')
        ti=f'{short} {d.year}: {dm(d)}, चंद्रोदय समय व पूरी व्रत कथा | Jyotish Tark'
        ds=f'{short} {full(d)} को है। नई दिल्ली में चंद्रोदय {moon} बजे। पूरी व्रत कथा सरल हिंदी में ({sub}), पूजा की विधि और 12 शहरों का चंद्रोदय समय।'
        faq=[(f'{short} {d.year} कब है?',f'{short} {full(d)} को है। {tith(r)}।'),(f'{short} पर चाँद कब निकलेगा?',f'{dm(d)} {d.year} को चंद्रोदय नई दिल्ली में {moon}, लखनऊ में {clk(dt(r["c"][1]))}, पटना में {clk(dt(r["c"][4]))} और मुंबई में {clk(dt(r["c"][8]))} बजे है।'),(q,a),CLOUD]
        fact=f'{mon} कृष्ण चतुर्थी · {full(d)}'
        moonsec=f'<section class="rs-sec" id="chandrodaya"><h2>{short} पर चाँद कब निकलेगा</h2>{cities(r)}</section>'
    else:
        when=f'<h3 class="bk-sub">विभुवन संकष्टी कब आती है</h3><p class="bk-prose">यह केवल अधिक मास में आती है। पिछली विभुवन संकष्टी <b>3 जून 2026</b> को थी। 2027 में अधिक मास नहीं है।</p>'
        ti='विभुवन संकष्टी चतुर्थी (अधिक मास) व्रत कथा हिंदी में | Jyotish Tark'; ds='अधिक मास की विभुवन संकष्टी चतुर्थी की पूरी व्रत कथा सरल हिंदी में: राजा चंद्रसेन, रानी रत्नावली और मार्कण्डेय ऋषि। पूजा की विधि और महत्व।'
        faq=[(q,a),('अधिक मास क्या होता है?','चंद्र वर्ष सौर वर्ष से लगभग 11 दिन छोटा होता है। दोनों को मिलाने के लिए लगभग हर तीसरे साल एक महीना बढ़ाया जाता है। इसी को अधिक मास या पुरुषोत्तम मास कहते हैं।'),CLOUD]; fact='अधिक मास कृष्ण चतुर्थी · लगभग तीन साल में एक बार'; moonsec=''
    body=when+f'\n<h3 class="bk-sub">{short} की पूरी व्रत कथा: {sub}</h3>\n'+story(k)+f'\n<h3 class="bk-sub">इस दिन का महत्व</h3><p class="bk-prose">{mean}</p><p class="bk-prose">{off}</p>\n<p class="bk-prose">सभी 13 कथाएँ और साल भर की तारीखें: <a href="sankashti-chaturthi-list.html">संकष्टी चतुर्थी सूची</a>। हर महीने पढ़ी जाने वाली दो कथाएँ: <a href="sankashti-chaturthi-vrat-katha.html">संकष्टी चतुर्थी व्रत कथा</a></p>'+BL
    nx=M[(i+1)%12]; pv=M[(i-1)%12]
    rel=card(file(nx),nx[3] ,nx[2],nx[4])+(card(file(pv),pv[3],pv[2],pv[4]) if pv is not nx else '')+(card('karva-chauth-vrat-katha.html','कार्तिक','करवा चौथ व्रत कथा','इसी दिन की दूसरी कथा') if k=='vakratund' else '')+GAN
    page(f,ti,f'{short} व्रत कथा',ds,f'व्रत कथा · भगवान गणेश',f'{mon} के कृष्ण पक्ष की चतुर्थी की पूरी कथा सरल हिंदी में, चंद्रोदय का समय और पूजा की विधि।',[('कथा',sub),('गणेश जी का रूप',mean.split(' यानी')[0]),('कब',fact)],reader('कथा',body,SRC)+('\n\n    '+moonsec if moonsec else ''),short,faq,rel,'')
# the two stories read every month
r=UP[0]; g=f'<p class="bk-prose">ये दो कथाएँ किसी भी महीने की संकष्टी पर पढ़ी जा सकती हैं। इनके साथ उस महीने की अपनी कथा भी पढ़ें।</p>'+''.join(f'\n<h3 class="bk-sub" id="{k}">{["पहली","दूसरी"][j]} कथा: {n}</h3>\n'+story(k) for j,(k,n) in enumerate(GEN))+BL
page(GF,'संकष्टी चतुर्थी व्रत कथा हिंदी में: दोनों पूरी कथाएँ और विधि | Jyotish Tark','संकष्टी चतुर्थी व्रत कथा','संकष्टी चतुर्थी की दोनों प्रचलित व्रत कथाएँ पूरी, सरल हिंदी में: पार्वती जी का मिट्टी का बालक और विष्णु जी की बारात। पूजा की विधि और PDF भी।','व्रत कथा · भगवान गणेश','हर महीने की संकष्टी पर पढ़ी जाने वाली दो पूरी कथाएँ, सरल हिंदी में, पूजा की विधि के साथ।',[('कथाएँ','मिट्टी का बालक · विष्णु जी की बारात'),('कब पढ़ें','हर महीने कृष्ण पक्ष की चतुर्थी, शाम की पूजा में')],reader('कथा',g,SRC)+'\n\n    '+BOOK,'व्रत कथा',[('संकष्टी चतुर्थी पर कौन सी कथा पढ़ें?','इस पेज की कोई भी एक कथा हर महीने पढ़ सकते हैं। इसके अलावा हर महीने की अपनी कथा भी है, जैसे माघ में <a href="sakat-chauth-vrat-katha.html">सकट चौथ की कथा</a>।'),('कथा कब पढ़नी चाहिए?','शाम को गणेश जी की पूजा के बाद और चाँद को अर्घ्य देने से पहले।'),('व्रत में क्या खा सकते हैं?','फलाहार में फल, दूध, खीर, मूँगफली, साबूदाना और सेंधा नमक लिया जाता है। कुछ लोग निर्जल व्रत रखते हैं, पर अपनी सेहत देखकर ही ऐसा करें।'),CLOUD],card('sankashti-chaturthi-list.html','सूची','2027 की सभी तारीखें','चंद्रोदय का समय और हर महीने की कथा')+card('sakat-chauth-vrat-katha.html','माघ','सकट चौथ व्रत कथा','25 जनवरी 2027')+GAN,'')
# list page
yr=[r for r in UP if r['d'].year<=2027]
rows=''.join(f'<tr data-d="{r["day"]}"><td style="white-space:normal;width:42%"><a href="{file(M[r["m"]])}"><b>{M[r["m"]][2]}</b></a><br><small>{M[r["m"]][3]} कृष्ण चतुर्थी{" · अंगारकी" if r["d"].weekday()==1 else ""}</small></td><td style="white-space:normal"><b>{full(r["d"])}</b><br><small>चंद्रोदय: <b>{clk(dt(r["moon"]))}</b></small><br><small>तिथि: {dm(dt(r["b"]))}, {clk(dt(r["b"]))} से {dm(dt(r["e"]))}, {clk(dt(r["e"]))} तक</small></td></tr>' for r in yr)
nxt=''.join(f'<p data-d="{r["day"]}"{"" if j==0 else " hidden"}><b>{full(r["d"])}: <a href="{file(M[r["m"]])}">{M[r["m"]][2]}</a></b><br>चंद्रोदय (नई दिल्ली): <b>{clk(dt(r["moon"]))} बजे</b></p>' for j,r in enumerate(yr))
js='<script>(function(){var t=new Date(Date.now()+198e5).toISOString().slice(0,10),p=[].slice.call(document.querySelectorAll("#skNext p[data-d]")),n=p.filter(function(x){return x.getAttribute("data-d")>=t})[0];if(n)p.forEach(function(x){x.hidden=x!==n});document.querySelectorAll("tr[data-d]").forEach(function(r){if(r.getAttribute("data-d")<t)r.style.opacity=".55"})})()</script>'
body=f'<p class="bk-prose">हर महीने कृष्ण पक्ष की चतुर्थी को संकष्टी चतुर्थी कहते हैं। इस दिन गणेश जी की पूजा होती है और चाँद देखकर व्रत खोला जाता है। हर महीने गणेश जी के एक अलग रूप की पूजा होती है और हर महीने की अपनी कथा है।</p><table class="vm-table" style="min-width:0"><caption>संकष्टी चतुर्थी 2027: तारीख और चंद्रोदय (नई दिल्ली)</caption><thead><tr><th scope="col">संकष्टी</th><th scope="col">तारीख और चंद्रोदय</th></tr></thead><tbody>{rows}</tbody></table>'
cards='<section class="rs-sec" id="katha"><h2>संकष्टी की सभी कथाएँ</h2><div class="fx-days">'+card(GF,'हर महीने','संकष्टी चतुर्थी व्रत कथा','दो कथाएँ: मिट्टी का बालक, विष्णु जी की बारात')+''.join(card(file(m),m[3],m[2],m[4]) for m in M)+'</div></section>'
faq=[('2027 में कितनी संकष्टी चतुर्थी हैं?','2027 में 12 संकष्टी चतुर्थी हैं, 25 जनवरी (सकट चौथ) से 16 दिसंबर तक। इस साल अधिक मास नहीं है।'),('अंगारकी चतुर्थी 2027 कब है?','जो संकष्टी मंगलवार को पड़े, उसे अंगारकी चतुर्थी कहते हैं। 2027 में यह मंगलवार, 22 जून को है।'),('संकष्टी और विनायक चतुर्थी में क्या अंतर है?','कृष्ण पक्ष की चतुर्थी संकष्टी है, जिसमें रात को चाँद देखकर व्रत खोलते हैं। शुक्ल पक्ष की चतुर्थी विनायक चतुर्थी है, जिसमें पूजा दोपहर में होती है।'),('तारीख कैसे तय होती है?','जिस दिन चंद्रोदय के समय चतुर्थी तिथि हो, उसी दिन संकष्टी का व्रत रखा जाता है। दोनों दिन चंद्रोदय पर चतुर्थी न हो, तो अगले दिन का व्रत लिया जाता है, जैसे 24 फ़रवरी 2027 को।'),CLOUD]
j25=[r for r in T if r['day']=='2027-01-25'][0]
page('sankashti-chaturthi-list.html','संकष्टी चतुर्थी 2027 लिस्ट: तारीख, चंद्रोदय समय और कथाएँ | Jyotish Tark','संकष्टी चतुर्थी 2027: तारीखें, चंद्रोदय और सभी कथाएँ','संकष्टी चतुर्थी 2027 की सभी 12 तारीखें, चंद्रोदय का समय और हर महीने की पूरी व्रत कथा सरल हिंदी में। सकट चौथ 25 जनवरी, अंगारकी चतुर्थी 22 जून।','व्रत · भगवान गणेश','साल की हर संकष्टी की तारीख, चाँद निकलने का समय और हर महीने की अपनी पूरी कथा।',[('कब','हर महीने कृष्ण पक्ष की चतुर्थी'),('सबसे बड़ी संकष्टी','सकट चौथ · सोमवार, 25 जनवरी 2027'),('व्रत कब खोलें','चंद्र दर्शन और अर्घ्य के बाद')],
 f'<section class="rs-sec" id="skNext"><h2>अगली संकष्टी चतुर्थी</h2>{nxt}</section>\n\n    '+BOOK+reader('2027 की सभी संकष्टी चतुर्थी',body,'तारीख और चंद्रोदय नई दिल्ली के लिए गणना से निकाले गए हैं। आपके शहर में कुछ मिनट का अंतर होगा।')+'\n\n    '+cards+js,'संकष्टी चतुर्थी सूची',faq,GAN+card('ekadashi-list.html','व्रत','एकादशी 2027 सूची','तारीख, पारण और 26 कथाएँ')+card('karva-chauth-vrat-katha.html','व्रत कथा','करवा चौथ व्रत कथा','कार्तिक कृष्ण चतुर्थी'),'')
# sitemap and the vrat list
fs=['sankashti-chaturthi-list.html',GF]+[file(m) for m in M]
sm=open('sitemap.xml',encoding='utf8').read()
for f in fs:
    if S+f+'<' in sm: sm=re.sub(re.escape(S+f)+r'</loc>\s*<lastmod>[^<]*',lambda x:re.sub(r'[\d-]{10}$',ISO,x[0]),sm)
    else: sm=sm.replace('</urlset>',f'  <url><loc>{S}{f}</loc><lastmod>{ISO}</lastmod></url>\n</urlset>')
open('sitemap.xml','w',encoding='utf8').write(sm)
b=open('bhakti-sangrah.html',encoding='utf8').read(); b=re.sub(r'<!-- sk -->.*?<!-- /sk -->','',b,flags=re.S)
it=lambda u,n,s,e:f'<a href="{u}" data-q="{n} {e} sankashti sankat ganesh chaturthi chauth vrat katha गणेश जी संकट चौथ"><span class="fx-d">गणेश जी</span><b>{n}</b><small>{s}</small></a>'
x='<!-- sk -->'+it(fs[0],'संकष्टी चतुर्थी 2027 सूची','तारीख, चंद्रोदय और सभी कथाएँ','')+it(GF,'संकष्टी चतुर्थी व्रत कथा','हर महीने पढ़ी जाने वाली दो कथाएँ','')+''.join(it(file(m),m[2],f'{m[3]}: {m[4]}',m[0]+' '+m[1].replace('-',' ')) for m in M)+'<!-- /sk -->'
i=b.index('<div class="fx-days">',b.index('id="vrat"'))+len('<div class="fx-days">'); i=b.index('</div>',i); b=b[:i]+x+b[i:]
open('bhakti-sangrah.html','w',encoding='utf8').write(b)
print(len(fs),'pages')
