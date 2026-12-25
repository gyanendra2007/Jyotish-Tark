#!/usr/bin/env python3
"""Mahashivratri, Holi and Chaitra Navratri 2027: full stories, times for twelve cities and the PDF card. The Navratri page is made from holi-2027.html.
usage: NODE_PATH=... python3 tools/festival/pages.py   (after pdf.py; safe to run again)"""
import os,re,sys,json,html,urllib.parse,datetime
H=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,H); from data import *
os.chdir(H+'/../..'); from pypdf import PdfReader
MN='जनवरी फ़रवरी मार्च अप्रैल मई जून जुलाई अगस्त सितंबर अक्टूबर नवंबर दिसंबर'.split(); t0=datetime.date.today(); ISO=t0.isoformat(); UPD=f'{t0.day} {MN[t0.month-1]} {t0.year}'
rd=lambda f:open(f,encoding='utf8').read()
def wr(f,s): open(f,'w',encoding='utf8').write(s)
def story(k):
    L=[l.strip() for l in KA[k] if l.strip()]; last=max(i for i,l in enumerate(L) if not l.startswith('(')); o=''
    for i,l in enumerate(L):
        x=html.escape(l,quote=False)
        o+=f'<h4 style="font-size:1.08em;font-weight:700;margin:1.4em 0 .4em">{x[2:]}</h4>' if l.startswith('##') else f'<p class="rs-note">{x[1:-1]}</p>' if l.startswith('(') else f'<p><b>कथा का संदेश:</b> {x}</p>' if i==last else f'<p style="margin:0 0 .75em">{x}</p>'
    return o
H3='<h3 style="margin:1.9em 0 .5em;font-size:1.3em">'
def book(pdf,img,h,p):
    n=len(PdfReader(pdf).pages); kb=round(os.path.getsize(pdf)/1024)
    return f'<section class="rs-sec" id="pdf"><h2>{h}</h2><div style="display:flex;gap:18px;align-items:flex-start;flex-wrap:wrap"><a href="{pdf}" target="_blank" rel="noopener"><img src="images/{img}" width="140" height="199" alt="{h} का आवरण" loading="lazy" style="width:140px;height:auto;display:block;border-radius:6px"></a><div style="flex:1;min-width:220px"><p style="margin-top:0">{p}</p><div class="rs-cta-row" style="margin-top:14px"><a class="rs-btn solid" href="{pdf}" download="{pdf[:-4]}_Jyotish_Tark.pdf">PDF डाउनलोड करें (मुफ़्त, {n} पेज, {kb} KB)</a><a class="rs-btn line" href="{pdf}" target="_blank" rel="noopener">खोलकर पढ़ें</a></div></div></div></section>'
def table(cap,head,rows,note): return f'<table class="vm-table" style="min-width:0"><caption>{cap}</caption><thead><tr>'+''.join(f'<th scope="col">{h}</th>' for h in head)+'</tr></thead><tbody>'+''.join('<tr>'+f'<td>{r[0]}</td>'+''.join(f'<td style="white-space:normal">{x}</td>' for x in r[1:])+'</tr>' for r in rows)+f'</tbody></table><p class="rs-note">{note}</p>'
sec=lambda i,h,b:f'<section class="rs-sec" id="{i}">\n      <h2>{h}</h2>\n      {b}\n    </section>'
ol=lambda a:'<ol class="fx-steps">'+''.join(f'<li>{x}</li>' for x in a)+'</ol>'
def cut(t,i):   # a whole <section> by id
    a=re.search(r'<section[^>]*id="'+i+'"',t)
    if not a: return t,None
    b=t.index('</section>',a.start())+10; return t[:a.start()]+t[b:],a.start()
def touch(t):
    t=re.sub(r'"dateModified": "[^"]*"',f'"dateModified": "{ISO}"',t); return re.sub(r'अपडेट: [^·<]* ·',f'अपडेट: {UPD} ·',t)
def apply(f,katha,extra,card,toc):   # old story out; card before the method, new story and city times after it
    t=rd(f)
    for i in ('pdf','shahar','rang','kanya','roop'): t,_=cut(t,i)
    t,k=cut(t,'katha'); t=t[:k]+extra+'\n    '+katha+t[k:]
    v=t.index('<section class="rs-sec" id="vidhi"'); t=t[:v]+card+'\n    '+t[v:]
    t=re.sub(r'(<nav class="rs-toc"[^>]*><strong>[^<]*</strong>).*?</nav>',lambda m:m[1]+''.join(f'<a href="#{a}">{b}</a>' for a,b in toc)+'</nav>',t,flags=re.S)
    if 'rashi.css?v=2"' in t: t=t.replace('rashi.css?v=2"','rashi.css?v=5"')
    wr(f,re.sub(r'\n\s*\n\s*\n+','\n\n',touch(t)))
def kathas(L,h,mid=''): return sec('katha',h,''.join(f'{H3}{n}. {t}</h3>'+story(k)+(mid if n==2 else '') for n,(k,t,*_) in enumerate(L,1))+f'<p class="rs-note">{SRC}</p>')
s=T['shiv']; apply('mahashivratri-2027.html',kathas(SHIV,'महाशिवरात्रि की चार कथाएँ'),sec('shahar','आपके शहर में पूजा का समय',table('महाशिवरात्रि पूजा, 6 मार्च 2027 की रात',['शहर','पहला प्रहर','निशीथ काल'],[(c[0],clk(x['p'][0])+' से',f'<b>{rng(*x["n"])}</b>') for c,x in zip(CITY,s['c'])],f'नई दिल्ली में दूसरा प्रहर {clk(s["c"][0]["p"][1])}, तीसरा {clk(s["c"][0]["p"][2])} और चौथा {clk(s["c"][0]["p"][3])} से है। {NEP}')),
 book('Mahashivratri_Vrat_Katha.pdf','mahashivratri-book.webp','महाशिवरात्रि व्रत कथा PDF','चारों कथाएँ, व्रत की विधि, चार प्रहर की पूजा और मंत्र, पंचाक्षर स्तोत्र अर्थ सहित, 12 ज्योतिर्लिंग, 2027 का समय और आरती।'),[('pdf','PDF पुस्तक'),('vidhi','व्रत और पूजा विधि'),('shahar','शहर के अनुसार समय'),('katha','चार कथाएँ'),('faq','प्रश्न-उत्तर')])
s=T['holi']; apply('holi-2027.html',kathas(HOLI,'होली की चार कथाएँ'),sec('shahar','आपके शहर में होलिका दहन का समय',table('प्रदोष काल, 21 मार्च 2027',['शहर','समय'],[(c[0],f'<b>{rng(*x["p"])}</b>') for c,x in zip(CITY,s['c'])],f'इस साल भद्रा 22 मार्च, लगभग {clk(s["m"])} तक है। अपने यहाँ की परंपरा मानें। जहाँ सूर्यास्त पहले होता है, वहाँ समय पूर्णिमा लगने यानी शाम 6:22 से गिना गया है। {NEP}'))+'\n    '+sec('rang','घर पर बने रंग और सुरक्षित होली',ol(['<strong>केसरिया:</strong> टेसू के फूल रात भर पानी में भिगोएँ और छान लें।','<strong>पीला:</strong> दो चम्मच हल्दी में चार चम्मच बेसन मिलाएँ।','<strong>गुलाबी:</strong> चुकंदर को काटकर पानी में रखें और छान लें।','<strong>त्वचा और बाल:</strong> खेलने से पहले नारियल या सरसों का तेल लगा लें।','<strong>आँखें:</strong> रंग जाए तो रगड़ें नहीं, साफ़ पानी से धोएँ। जलन रहे तो डॉक्टर को दिखाएँ।','<strong>सहमति:</strong> जिसने मना किया हो, उस पर रंग न डालें। पशुओं पर भी नहीं।'])),
 book('Holi_Katha.pdf','holi-book.webp','होली की कथाएँ PDF','प्रह्लाद और होलिका, राधा-कृष्ण, कामदेव और ढुंढी की कथाएँ, होलिका दहन की विधि, 12 शहरों का समय, घर पर बने रंग और सुरक्षित होली की बातें।'),[('pdf','PDF पुस्तक'),('vidhi','होलिका दहन पूजा विधि'),('shahar','शहर के अनुसार समय'),('rang','घर के रंग'),('katha','चार कथाएँ'),('faq','प्रश्न-उत्तर')])
# ---- Chaitra Navratri: a new page on the Holi page's frame
N='chaitra-navratri-2027.html'; s=T['nav']; d0,d1=s['c'][0],s['c'][1]; WD='बुधवार गुरुवार शुक्रवार शनिवार रविवार सोमवार मंगलवार बुधवार गुरुवार'.split()
t=rd('holi-2027.html'); TI='चैत्र नवरात्रि 2027 कब है? 7 से 15 अप्रैल: घट स्थापना मुहूर्त, नौ रूप, व्रत कथा और PDF | Jyotish Tark'; HD='चैत्र नवरात्रि 2027: 7 से 15 अप्रैल'
DS=f'चैत्र नवरात्रि 2027 बुधवार, 7 अप्रैल से गुरुवार, 15 अप्रैल (राम नवमी) तक है। घट स्थापना का समय, नौ दिन के रूप, भोग और मंत्र, व्रत कथा, कन्या पूजन और मुफ़्त PDF।'
FAQ=[('चैत्र नवरात्रि 2027 कब से कब तक है?','बुधवार, 7 अप्रैल 2027 से गुरुवार, 15 अप्रैल 2027 तक। इस बार पूरे नौ दिन हैं, कोई तिथि घटती या बढ़ती नहीं है।'),('घट स्थापना का समय क्या है?',f'7 अप्रैल को नई दिल्ली में {rng(*d0["g"])} और लखनऊ में {rng(*d1["g"])} तक। इसके बाद वैधृति योग लग जाता है। समय छूट जाए, तो उसी दिन प्रतिपदा रहते श्रद्धा से कर सकते हैं।'),('अष्टमी और राम नवमी कब है?',f'दुर्गा अष्टमी बुधवार, 14 अप्रैल और राम नवमी गुरुवार, 15 अप्रैल 2027 को है। राम जन्म की पूजा नई दिल्ली में {rng(*d0["m"])} तक है।'),('नौ दिन का व्रत न रख सकें तो क्या करें?','पहला और आखिरी दिन, या केवल अष्टमी का व्रत भी रखा जाता है। व्रत न हो सके, तो रोज़ दीपक जलाकर कथा और मंत्र पढ़ें।'),('कन्या पूजन किस दिन करें?','अष्टमी या नवमी, जिस दिन आपके घर की परंपरा हो। नौ कन्याएँ न मिलें, तो जितनी आएँ, उन्हीं को आदर से भोजन कराएँ।')]
t=re.sub(r'<title>.*?</title>',lambda _:f'<title>{TI}</title>',t); t=t.replace('https://jyotishtark.in/holi-2027.html','https://jyotishtark.in/'+N)
for a,v in (('name="description"',DS),('property="og:title"',HD),('property="og:description"',DS)): t=re.sub(r'(<meta '+a+r' content=")[^"]*',lambda m:m[1]+v,t)
S='https://jyotishtark.in/'
ld={"@context":"https://schema.org","@graph":[{"@type":"Article","headline":HD,"description":DS,"inLanguage":"hi-IN","datePublished":"2026-12-25","dateModified":ISO,"mainEntityOfPage":S+N,"image":S+"logo.png","author":{"@type":"Person","name":"Gyanendra Singh Tomar","url":S+"about.html"},"publisher":{"@type":"Organization","name":"Jyotish Tark","logo":{"@type":"ImageObject","url":S+"logo.png"}}},{"@type":"BreadcrumbList","itemListElement":[{"@type":"ListItem","position":1,"name":"होम","item":S},{"@type":"ListItem","position":2,"name":"त्योहार 2027","item":S+"tyohar-2027.html"},{"@type":"ListItem","position":3,"name":"चैत्र नवरात्रि 2027","item":S+N}]},{"@type":"FAQPage","mainEntity":[{"@type":"Question","name":q,"acceptedAnswer":{"@type":"Answer","text":a}} for q,a in FAQ]}]}
t=re.sub(r'<script type="application/ld\+json">.*?</script>',lambda _:'<script type="application/ld+json">'+json.dumps(ld,ensure_ascii=False)+'</script>',t,count=1,flags=re.S)
a,b=t.index('<main'),t.index('<section class="rs-sec" id="mera2027"'); c=t.index('<section class="rs-sec" id="faq"'); e=t.index('</section>',c)+10
roop=sec('roop','माँ के नौ रूप: तारीख, कथा, भोग और मंत्र',''.join(f'{H3}दिन {d}: माँ {n}</h3><p><b>{6+int(d)} अप्रैल 2027, {w}</b></p><p>{x}</p><p><b>भोग:</b> {bh} · <b>मंत्र:</b> {m}</p>' for (d,n,x,bh,m),w in zip(NAU,WD))+'<p class="rs-note">भोग की परंपरा अलग-अलग घरों में अलग मिलती है। अपने घर की परंपरा मानें।</p>')
main=f'''<main id="main" class="rs-page fx-page">
    <nav class="rs-crumb" aria-label="Breadcrumb"><a href="https://jyotishtark.in/">होम</a> / <a href="tyohar-2027.html">त्योहार 2027</a> / <span>चैत्र नवरात्रि 2027</span></nav>

    <section class="rs-hero fx-hero">
      <div>
        <p class="rs-kicker">॥ चैत्र शुक्ल प्रतिपदा · नव वर्ष · राम नवमी ॥</p>
        <h1>चैत्र नवरात्रि 2027: <span>7 से 15 अप्रैल</span></h1>
        <p class="rs-lead">नवरात्रि बुधवार, 7 अप्रैल को घट स्थापना से शुरू होगी और गुरुवार, 15 अप्रैल को राम नवमी पर पूरी होगी। घट स्थापना का अच्छा समय सुबह थोड़ी देर का ही है, इसलिए तैयारी एक दिन पहले कर लें।</p>
        <p class="fx-date">तारीख: <b>बुधवार 7 अप्रैल से गुरुवार 15 अप्रैल 2027</b></p>
      </div>
    </section>

    <section class="fx-muhurat" aria-labelledby="mh">
      <h2 id="mh">चैत्र नवरात्रि 2027 मुहूर्त: लखनऊ</h2>
      <dl>
        <dt class="fx-best">घट स्थापना</dt><dd class="fx-best">{rng(*d1["g"])}<small>7 अप्रैल, सूर्योदय से वैधृति योग लगने तक</small></dd><dt>प्रतिपदा तिथि</dt><dd>7 अप्रैल, {clk(s["b"])} से 8 अप्रैल, {clk(s["e"])} तक</dd><dt>दुर्गा अष्टमी</dt><dd>बुधवार, 14 अप्रैल<small>तिथि 13 अप्रैल, {clk(s["ash"][0])} से 14 अप्रैल, {clk(s["ash"][1])} तक</small></dd><dt>राम नवमी</dt><dd>गुरुवार, 15 अप्रैल<small>राम जन्म पूजा {rng(*d1["m"])}</small></dd><dt>व्रत खोलें</dt><dd>15 अप्रैल, नवमी की पूजा और कन्या पूजन के बाद</dd><dd class="fx-note">समय लखनऊ के लिए गणना से निकाला गया है। दूसरे शहरों का समय नीचे है। वैधृति योग में घट स्थापना से बचने की परंपरा है। समय छूट जाए, तो उसी दिन प्रतिपदा रहते श्रद्धा से कर सकते हैं।</dd>
      </dl>
    </section>

    <nav class="rs-toc" aria-label="इस पेज पर"><strong>इस पेज पर:</strong><a href="#pdf">PDF पुस्तक</a><a href="#vidhi">घट स्थापना विधि</a><a href="#shahar">शहर के अनुसार समय</a><a href="#roop">नौ रूप</a><a href="#kanya">कन्या पूजन</a><a href="#katha">व्रत कथा</a><a href="#faq">प्रश्न-उत्तर</a></nav>

    {book('Chaitra_Navratri_Vrat_Katha.pdf','chaitra-navratri-book.webp','चैत्र नवरात्रि व्रत कथा PDF','सुमति की व्रत कथा, महिषासुर की कथा, माँ के नौ रूप, राम जन्म की कथा, घट स्थापना, कन्या पूजन, 2027 के नौ दिन की सूची और आरती।')}
    {sec('vidhi','घट स्थापना की विधि',ol(GHAT)+'<div class="fx-mantra"><p>ॐ दुं दुर्गायै नमः</p><small>रोज़ की पूजा का सरल मंत्र</small></div>'+f'<p class="rs-note">{HEALTH}</p>')}
    {sec('shahar','आपके शहर में समय',table('घट स्थापना 7 अप्रैल और राम जन्म पूजा 15 अप्रैल 2027',['शहर','घट स्थापना','राम नवमी पूजा'],[(c_[0],f'<b>{rng(*x["g"])}</b>',rng(*x['m'])) for c_,x in zip(CITY,s['c'])],NEP))}
    {roop}
    {sec('kanya','कन्या पूजन और व्रत खोलने की विधि',ol(KANYA))}
    {kathas([NAV[1],NAV[0],NAV[2]],'नवरात्रि की कथाएँ')}

    '''
faq=sec('faq','अक्सर पूछे जाने वाले प्रश्न','<div class="rs-faq">'+'\n'.join(f'<details><summary>{q}</summary><p>{x}</p></details>' for q,x in FAQ)+'</div>')
t=t[:a]+main+t[b:c]+faq+t[e:]
t=re.sub(r'(<h2 id="rel">[^<]*</h2>\s*)<div class="fx-days">.*?</div>',lambda m:m[1]+'<div class="fx-days"><a href="durga-saptashati-hindi-pdf.html"><span class="fx-d">पाठ</span><b>दुर्गा सप्तशती</b><small>हिंदी में, मुफ़्त PDF</small></a><a href="durga-kavach.html"><span class="fx-d">कवच</span><b>श्री दुर्गा कवच</b><small>अर्थ सहित</small></a><a href="ram-raksha-stotra.html"><span class="fx-d">राम नवमी</span><b>राम रक्षा स्तोत्र</b><small>अर्थ सहित</small></a><a href="holi-2027.html"><span class="fx-d">21–22 मार्च</span><b>होली</b><small>होलिका दहन और कथाएँ</small></a><a href="tyohar-2027.html"><span class="fx-d">2027</span><b>सभी त्योहार</b><small>पूरा त्योहार कैलेंडर</small></a></div>',t,flags=re.S)
t=re.sub(r'(class="whatsapp-float" href="https://wa\.me/919236491389\?text=)[^"]*',lambda m:m[1]+urllib.parse.quote('नमस्ते, मुझे चैत्र नवरात्रि 2027 की पूजा के बारे में पूछना है।'),t)
wr(N,touch(t))
# ---- links
for f in ('holi-2027.html','mahashivratri-2027.html','tyohar-2027.html'):
    t=rd(f)
    if N not in re.sub(r'<head>.*?</head>','',t,flags=re.S):
        i=t.rindex('<div class="fx-days">') if f!='tyohar-2027.html' else t.index('<a href="holi-2027.html"',t.index('<main')); lk=f'<a href="{N}"><span class="fx-d">7–15 अप्रैल</span><b>चैत्र नवरात्रि</b><small>घट स्थापना, नौ रूप, राम नवमी</small></a>'
        i=i+len('<div class="fx-days">') if f!='tyohar-2027.html' else t.index('</a>',i)+4
        wr(f,t[:i]+lk+t[i:])
sm=rd('sitemap.xml')
for f in (N,'holi-2027.html','mahashivratri-2027.html','tyohar-2027.html'):
    if S+f+'<' in sm: sm=re.sub(re.escape(S+f)+r'</loc>\s*(?:<xhtml[^>]*>\s*)*<lastmod>[^<]*',lambda x:re.sub(r'[\d-]{10}$',ISO,x[0]),sm)
    else: sm=sm.replace('</urlset>',f'  <url><loc>{S}{f}</loc><lastmod>{ISO}</lastmod></url>\n</urlset>')
wr('sitemap.xml',sm); print('pages ok')
