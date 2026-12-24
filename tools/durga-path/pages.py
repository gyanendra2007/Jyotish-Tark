# One page per chapter of the Durga Saptashati (our own Hindi rendering, durga-path.json), for reading and for Google.
# Template: siddha-kunjika-stotram.html. usage: python3 tools/durga-path/pages.py
import json,re,html,datetime
S='https://jyotishtark.in/'; J=json.load(open('durga-path.json',encoding='utf8')); tpl=open('siddha-kunjika-stotram.html',encoding='utf8').read()
D='०१२३४५६७८९'; dv=lambda n:''.join(D[int(c)] for c in str(n))
# name, what happens (own words), question and answer, day in the seven-day order
C=[('मधु-कैटभ वध','राज्य खो चुके राजा सुरथ और घर से निकाले गए वैश्य समाधि मेधा ऋषि के आश्रम में मिलते हैं। दोनों पूछते हैं कि दुख देने वालों से भी मोह क्यों नहीं छूटता। ऋषि महामाया की महिमा बताते हैं और मधु-कैटभ की कथा सुनाते हैं, जिनका वध भगवान विष्णु ने देवी की कृपा से जागकर किया।','राजा सुरथ और समाधि कौन थे?','सुरथ एक राजा थे जिनका राज्य शत्रुओं और अपने ही मंत्रियों ने छीन लिया था। समाधि एक धनी वैश्य थे जिन्हें उनके परिवार ने धन के लोभ में घर से निकाल दिया था। दोनों मेधा ऋषि के आश्रम में मिले, और उन्हीं के प्रश्न से पूरी कथा शुरू होती है।',1),
('महिषासुर की सेना का वध','महिषासुर देवताओं को हराकर स्वर्ग पर अधिकार कर लेता है। सभी देवताओं के तेज से देवी प्रकट होती हैं और हर देवता उन्हें अपना अस्त्र देता है। देवी की गर्जना सुनकर युद्ध शुरू होता है और महिषासुर की विशाल सेना नष्ट हो जाती है।','देवी कैसे प्रकट हुईं?','महिषासुर से हारे देवताओं के शरीर से निकला तेज एक जगह मिला और उसी से देवी का रूप बना। फिर शिव, विष्णु, इन्द्र और दूसरे देवताओं ने उन्हें अपने-अपने अस्त्र दिए।',2),
('महिषासुर वध','सेना के नष्ट होने पर महिषासुर के सेनापति और फिर स्वयं महिषासुर युद्ध में आता है। वह भैंसा, सिंह, मनुष्य और हाथी जैसे कई रूप बदलता है। अंत में देवी उसे पैर से दबाकर उसका वध करती हैं और देवता स्तुति करते हैं।','देवी को महिषासुरमर्दिनी क्यों कहते हैं?','क्योंकि इसी अध्याय में देवी महिषासुर का वध करती हैं। “मर्दिनी” का अर्थ है दमन करने वाली।',2),
('इन्द्रादि देवताओं की स्तुति (शक्रादि स्तुति)','महिषासुर के वध के बाद इन्द्र और सभी देवता देवी की लंबी स्तुति करते हैं। प्रसन्न होकर देवी वर माँगने को कहती हैं। देवता यही माँगते हैं कि जब भी संकट आए, देवी स्मरण करने पर रक्षा करें।','शक्रादि स्तुति क्या है?','“शक्र” इन्द्र का नाम है। इन्द्र और दूसरे देवताओं द्वारा की गई देवी की यही स्तुति शक्रादि स्तुति कहलाती है, जो चौथे अध्याय में है।',3),
('देवी-दूत संवाद','शुम्भ और निशुम्भ देवताओं का अधिकार छीन लेते हैं। देवता हिमालय पर जाकर “जो देवी सब प्राणियों में…” वाली प्रसिद्ध स्तुति करते हैं। चण्ड-मुण्ड से देवी की सुंदरता सुनकर शुम्भ अपना दूत भेजता है, और देवी अपनी प्रतिज्ञा बताकर उसे लौटा देती हैं।','“या देवी सर्वभूतेषु” किस अध्याय में है?','यह प्रसिद्ध स्तुति पाँचवें अध्याय में है। इसमें देवी को बुद्धि, निद्रा, क्षमा, लज्जा, शांति, श्रद्धा, दया और माता जैसे रूपों में प्रणाम किया गया है।',4),
('धूम्रलोचन वध','दूत के लौटने पर क्रोधित शुम्भ सेनापति धूम्रलोचन को साठ हज़ार सैनिकों के साथ भेजता है। देवी उसे हुंकार मात्र से भस्म कर देती हैं और उनका सिंह सेना का नाश कर देता है। फिर शुम्भ चण्ड और मुण्ड को भेजता है।','धूम्रलोचन कौन था?','धूम्रलोचन शुम्भ का सेनापति था। शुम्भ ने उसे देवी को बलपूर्वक लाने भेजा था, और देवी ने उसे हुंकार से ही भस्म कर दिया।',4),
('चण्ड-मुण्ड वध','चण्ड और मुण्ड को आते देखकर अम्बिका के ललाट से काली प्रकट होती हैं। वे असुर सेना का संहार करके चण्ड और मुण्ड का वध करती हैं। दोनों के सिर अम्बिका को भेंट करने पर देवी उन्हें चामुण्डा नाम देती हैं।','देवी का नाम चामुण्डा कैसे पड़ा?','काली देवी ने चण्ड और मुण्ड का वध किया, इसलिए अम्बिका ने उनसे कहा कि वे संसार में चामुण्डा नाम से जानी जाएँगी।',4),
('रक्तबीज वध','शुम्भ अपनी पूरी सेना भेजता है और देवताओं की शक्तियाँ (ब्रह्माणी, माहेश्वरी, वैष्णवी आदि) देवी के साथ आती हैं। रक्तबीज के रक्त की हर बूँद से नया असुर पैदा होता है। चामुण्डा उसका रक्त धरती पर गिरने से पहले पी जाती हैं और देवी उसका वध करती हैं।','रक्तबीज को मारना कठिन क्यों था?','उसके रक्त की जितनी बूँदें धरती पर गिरतीं, उतने ही उसके जैसे असुर पैदा हो जाते थे। चामुण्डा ने रक्त को धरती पर गिरने ही नहीं दिया, तब उसका वध हो सका।',4),
('निशुम्भ वध','रक्तबीज के मारे जाने पर शुम्भ और निशुम्भ स्वयं युद्ध में आते हैं। शुम्भ मूर्छित होता है और निशुम्भ देवी से भीषण युद्ध करता है। अंत में देवी उसकी छाती शूल से बेधकर उसका वध करती हैं।','शुम्भ और निशुम्भ कौन थे?','वे दो असुर भाई थे जिन्होंने देवताओं का राज्य और यज्ञ का भाग छीन लिया था। निशुम्भ का वध नवें और शुम्भ का वध दसवें अध्याय में है।',5),
('शुम्भ वध','भाई की मृत्यु से क्रोधित शुम्भ देवी से कहता है कि वे दूसरों के बल पर लड़ रही हैं। देवी बताती हैं कि संसार में उनके सिवा दूसरी कोई है ही नहीं, और सभी शक्तियाँ उनमें समा जाती हैं। फिर अकेले युद्ध में वे शुम्भ का वध करती हैं और संसार में शांति लौटती है।','“एकैवाहं जगत्यत्र” का भाव क्या है?','यह देवी का शुम्भ को दिया उत्तर है: इस जगत में मैं ही एक हूँ, मेरे सिवा दूसरी कौन है। इसके बाद सभी शक्तियाँ उन्हीं में समा जाती हैं।',5),
('नारायणी स्तुति','शुम्भ के वध के बाद देवता “नारायणि नमोऽस्तु ते” कहकर देवी की स्तुति करते हैं। देवी उन्हें वर देती हैं और बताती हैं कि आगे वे विन्ध्यवासिनी, रक्तदन्तिका, शताक्षी, शाकम्भरी, दुर्गा, भीमा और भ्रामरी रूपों में आएँगी।','नारायणी स्तुति किस अध्याय में है?','नारायणी स्तुति ग्यारहवें अध्याय में है। “सर्वमङ्गलमाङ्गल्ये शिवे सर्वार्थसाधिके” इसी स्तुति का श्लोक है।',6),
('देवी-चरित्रों के पाठ का माहात्म्य (फलश्रुति)','इस अध्याय में देवी स्वयं बताती हैं कि उनके चरित्रों का पाठ और श्रवण कब और किस भाव से करना चाहिए। अष्टमी, चतुर्दशी और नवमी का विशेष उल्लेख है। देवी कहती हैं कि श्रद्धा से किया गया स्मरण भय और संकट में सहारा बनता है।','पाठ के लिए कौन सी तिथियाँ बताई गई हैं?','बारहवें अध्याय में अष्टमी, चतुर्दशी और नवमी को एकाग्र मन से पाठ या श्रवण करने की बात कही गई है।',7),
('राजा सुरथ और वैश्य को देवी का वरदान','कथा सुनकर राजा सुरथ और वैश्य समाधि नदी के तट पर देवी की आराधना करते हैं। तीन वर्ष बाद देवी प्रकट होकर वर देती हैं। सुरथ को राज्य और अगले जन्म में सावर्णि मनु होने का वर मिलता है, और समाधि को ज्ञान।','राजा सुरथ और समाधि को क्या वर मिला?','राजा सुरथ को अपना राज्य और अगले जन्म में सावर्णि मनु होने का वर मिला। समाधि ने मोह से मुक्ति माँगी, इसलिए उन्हें ज्ञान का वर मिला।',7)]
URL=lambda n:f'durga-saptashati-adhyay-{n}.html'
esc=lambda s:html.escape(s,quote=True)
def lst(cur): return '<ol class="fx-steps">'+''.join(f'<li>{"<b>" if n+1==cur else f"<a href={chr(34)}{URL(n+1)}{chr(34)}>"}अध्याय {n+1}: {c[0]}{"</b>" if n+1==cur else "</a>"}</li>' for n,c in enumerate(C))+'</ol>'
today=datetime.date.today().isoformat()
for n,(nm,what,q,a,day) in enumerate(C,1):
    title,rows=J[10+n]; f=URL(n); h1=f'दुर्गा सप्तशती अध्याय {n} हिंदी में: {nm}'; ds=f'श्री दुर्गा सप्तशती का अध्याय {n} ({nm}) पूरा, सरल हिंदी में ऑनलाइन पढ़ें। '+what.split('।')[0]+'। PDF भी मुफ़्त।'
    text=''.join(f'<p class="{ {"h":"bk-uvacha","s":"bk-uvacha","v":"rs-note","f":"rs-note"}.get(k,"dsp") }">{x}</p>\n          ' for k,x in rows)
    nav=(f'<a href="{URL(n-1)}">← अध्याय {n-1}</a>' if n>1 else '<a href="durga-kavach.html">← दुर्गा कवच</a>')+' · <a href="durga-saptashati-hindi-pdf.html">सभी अध्याय और PDF</a> · '+(f'<a href="{URL(n+1)}">अध्याय {n+1} →</a>' if n<13 else '<a href="siddha-kunjika-stotram.html">सिद्ध कुंजिका स्तोत्र →</a>')
    main=f'''<main id="main" class="rs-page bk-page">
    <nav class="rs-crumb no-print" aria-label="Breadcrumb"><a href="{S}">होम</a> / <a href="bhakti-sangrah.html">भक्ति संग्रह</a> / <a href="durga-saptashati-hindi-pdf.html">दुर्गा सप्तशती</a> / <span>अध्याय {n}</span></nav>

    <section class="rs-hero fx-hero">
      <div>
        <p class="rs-kicker">॥ श्री दुर्गा सप्तशती · अध्याय {dv(n)} ॥</p>
        <h1>{h1}</h1>
        <p class="rs-lead">{what}</p>
      </div>
    </section>

    <section class="bk-reader" aria-labelledby="path">
      <div class="bk-bar no-print">
        <h2 id="path">{title} — सम्पूर्ण हिंदी पाठ</h2>
        <div class="bk-tools" role="group" aria-label="अक्षर का आकार">
          <button type="button" class="bk-btn" data-fs="-1" aria-label="अक्षर छोटे करें">अ−</button>
          <button type="button" class="bk-btn" data-fs="1" aria-label="अक्षर बड़े करें">अ+</button>
          <button type="button" class="bk-btn" data-print aria-label="पाठ प्रिंट करें">प्रिंट</button>
        </div>
      </div>
      <div class="bk-text" id="bkText" lang="hi">
          {text.rstrip()}
      </div>
      <p class="bk-src">हिंदी अनुवाद: ज्योतिष तर्क।</p>
      <p class="no-print" style="text-align:center;line-height:2.2">{nav}</p>
    </section>

    <section class="rs-sec" id="faq">
      <h2>इस अध्याय से जुड़े प्रश्न</h2>
      <details><summary>{q}</summary><p>{a}</p></details>
      <details><summary>7 दिन के पाठ में अध्याय {n} किस दिन पढ़ा जाता है?</summary><p>सात दिन के क्रम (1, 2, 1, 4, 2, 1 और 2 अध्याय) में अध्याय {n} दिन {day} को आता है। एक अध्याय शुरू करने के बाद उसे बीच में न छोड़ें।</p></details>
    </section>

    <section class="rs-sec no-print" id="sabhi">
      <h2>दुर्गा सप्तशती के सभी 13 अध्याय</h2>
      {lst(n)}
      <p>पाठ से पहले <a href="durga-kavach.html">दुर्गा कवच</a> पढ़ा जाता है। पाठविधि, अर्गला, कीलक और आरती के साथ पूरा पाठ <a href="durga-saptashati-hindi-pdf.html">इस पेज पर और PDF में</a> है। आज की तिथि <a href="panchang.html">पंचांग</a> में देखें।</p>
    </section>
  </main>'''
    t=tpl[:tpl.index('<main')]+main+tpl[tpl.index('</main>')+7:]
    ti=f'दुर्गा सप्तशती अध्याय {n} हिंदी में — {nm.split(" (")[0]} | Jyotish Tark'
    t=re.sub(r'<title>.*?</title>','<title>'+esc(ti)+'</title>',t,flags=re.S)
    for a_,v in (('name="description"',ds),('property="og:title"',h1),('property="og:description"',ds)): t=re.sub(r'(<meta '+a_+r' content=")[^"]*',lambda m:m[1]+esc(v),t)
    t=t.replace(S+'siddha-kunjika-stotram.html',S+f)
    ld={"@context":"https://schema.org","@graph":[{"@type":"Article","headline":h1,"description":ds,"inLanguage":"hi","mainEntityOfPage":S+f,"isPartOf":{"@type":"Book","name":"श्री दुर्गा सप्तशती (हिंदी)","url":S+"durga-saptashati-hindi-pdf.html"},"author":{"@type":"Person","name":"Gyanendra Singh Tomar"},"publisher":{"@type":"Organization","name":"Jyotish Tark","logo":{"@type":"ImageObject","url":S+"logo.png"}}},
     {"@type":"BreadcrumbList","itemListElement":[{"@type":"ListItem","position":i+1,"name":x,"item":S+u} for i,(x,u) in enumerate([("होम",""),("भक्ति संग्रह","bhakti-sangrah.html"),("दुर्गा सप्तशती","durga-saptashati-hindi-pdf.html"),(f"अध्याय {n}",f)])]},
     {"@type":"FAQPage","mainEntity":[{"@type":"Question","name":q,"acceptedAnswer":{"@type":"Answer","text":a}}]}]}
    t=re.sub(r'<script type="application/ld\+json">.*?</script>',lambda m:'<script type="application/ld+json">'+json.dumps(ld,ensure_ascii=False)+'</script>',t,count=1,flags=re.S)
    t=t.replace('</head>','<style>.bk-text .dsp{text-align:left;margin:0 0 1em;line-height:1.95}.bk-text i{font-style:normal;color:#7A1F1F;font-size:.88em;font-weight:600}html.jtd .bk-text i{color:#E9B872}.bk-text .rs-note b{font-weight:500}</style>\n</head>',1)
    open(f,'w',encoding='utf8').write(t)
sm=open('sitemap.xml',encoding='utf8').read(); add=''.join(f'  <url><loc>{S}{URL(n)}</loc><lastmod>{today}</lastmod></url>\n' for n in range(1,14) if S+URL(n)+'<' not in sm)
if add: open('sitemap.xml','w',encoding='utf8').write(sm.replace('</urlset>',add+'</urlset>'))
# plain links from the main page, so that Google finds the chapters
f='durga-saptashati-hindi-pdf.html'; t=open(f,encoding='utf8').read(); t=re.sub(r'<!-- ds-chapters -->.*?<!-- /ds-chapters -->\s*','',t,flags=re.S); k=t.index('<!-- Author Profile Block -->')
k=t.rindex('<section class="article-content hindi">',0,k); t=t[:k]+'<!-- ds-chapters --><section class="article-content hindi"><h2>हर अध्याय का अपना पेज</h2>'+lst(0).replace(' class="fx-steps"',' style="margin:0 0 0 4px;list-style:none;padding:0;line-height:2.1"')+'</section><!-- /ds-chapters -->\n      '+t[k:]; open(f,'w',encoding='utf8').write(t)
print('ok')
