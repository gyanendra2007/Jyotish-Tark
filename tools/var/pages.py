#!/usr/bin/env python3
"""Weekday vrat: nine story pages and the hub saat-var-vrat-katha.html from data.py and katha/*.txt.
usage: python3 tools/var/pages.py   (safe to run again; after pdf.py, for the size and pages of the PDF)"""
import os,re,sys,json,html,datetime
H=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,H); from data import *
os.chdir(H+'/../..'); S='https://jyotishtark.in/'; tpl=open('saphala-ekadashi-vrat-katha.html',encoding='utf8').read(); today=datetime.date.today(); ISO=today.isoformat()
esc=lambda s:html.escape(s,quote=True); WD='सोमवार मंगलवार बुधवार गुरुवार शुक्रवार शनिवार रविवार'.split(); MN='जनवरी फ़रवरी मार्च अप्रैल मई जून जुलाई अगस्त सितंबर अक्टूबर नवंबर दिसंबर'.split()
HUB='saat-var-vrat-katha.html'; HUBT='सातों वार की व्रत कथा'
H4='<h4 class="ek-h4" style="font-family:inherit;font-size:1.08em;font-weight:700;margin:1.5em 0 .45em">'
def story(k):
    o=[]; L=[l.strip() for l in KA[k] if l.strip()]; last=max(i for i,l in enumerate(L) if not l.startswith('('))
    for i,l in enumerate(L):
        x=html.escape(l,quote=False)
        o.append(f'{H4}{x[2:]}</h4>' if l.startswith('##') else f'<p class="rs-note">{x[1:-1]}</p>' if l.startswith('(') else f'<p class="bk-prose"><b>कथा का संदेश:</b> {x}</p>' if i==last else f'<p class="bk-prose">{x}</p>')
    return '\n'.join(o)
card=lambda u,d,b,s='':f'<a href="{u}"><span class="fx-d">{d}</span><b>{b}</b><small>{s}</small></a>'
ol=lambda a:'<ol class="fx-steps">'+''.join(f'<li>{x}</li>' for x in a)+'</ol>'
sec=lambda i,h,b:f'<section class="rs-sec" id="{i}"><h2>{h}</h2>{b}</section>'
PDF='Saat_Var_Vrat_Katha.pdf'; BOOK=''
if os.path.exists(PDF):
    from pypdf import PdfReader
    pn=len(PdfReader(PDF).pages); kb=round(os.path.getsize(PDF)/1024)
    BOOK=f'<section class="rs-sec no-print" id="svBook"><h2>सातों वार की व्रत कथा PDF</h2><div style="display:flex;gap:18px;align-items:flex-start;flex-wrap:wrap"><a href="{PDF}" target="_blank" rel="noopener"><img src="images/saat-var-book.webp" width="140" height="199" alt="सातों वार की व्रत कथा पुस्तक का आवरण" loading="lazy" style="width:140px;height:auto;display:block;border-radius:6px"></a><div style="flex:1;min-width:220px"><p style="margin-top:0">सोमवार से रविवार तक की 9 पूरी कथाएँ, हर वार की पूजा-विधि, मंत्र, भोग, उद्यापन और आरतियाँ, सब एक सुंदर पुस्तक में।</p><div class="rs-cta-row" style="margin-top:14px"><a class="rs-btn solid" href="{PDF}" download="Saat_Var_Vrat_Katha_Jyotish_Tark.pdf">PDF डाउनलोड करें (मुफ़्त, {pn} पेज, {kb} KB)</a><a class="rs-btn line" href="{PDF}" target="_blank" rel="noopener">खोलकर पढ़ें</a></div></div></div></section>'
def page(f,title,h1,ds,kicker,lead,facts,main,crumb,faq,rel):
    bc=[("होम",""),("भक्ति संग्रह","bhakti-sangrah.html")]+([("सातों वार",HUB)] if f!=HUB else [])+[(crumb,f)]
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
      <p class="rs-updated">प्रस्तुति: <a href="about.html">ज्योतिषी ज्ञानेंद्र सिंह तोमर</a>, Jyotish Tark, लखनऊ · अपडेट: {today.day} {MN[today.month-1]} {today.year}</p>
    </section>
  </main>'''
    pub='2026-12-25'
    if os.path.exists(f):
        d=re.search(r'"datePublished":\s*"([^"]+)"',open(f,encoding='utf8').read()); pub=d[1] if d else pub
    t=tpl[:tpl.index('<main')]+m+tpl[tpl.index('</main>')+7:]
    t=re.sub(r'<title>.*?</title>',lambda _:'<title>'+esc(title)+'</title>',t,flags=re.S)
    for a_,v in (('name="description"',ds),('property="og:title"',h1),('property="og:description"',ds)): t=re.sub(r'(<meta '+a_+r' content=")[^"]*',lambda x:x[1]+esc(v),t)
    t=re.sub(r'\s*<link rel="alternate" hreflang="[^"]*"[^>]*>','',t).replace(S+'saphala-ekadashi-vrat-katha.html',S+f)
    if os.path.exists('en/'+f): t=t.replace('<link rel="canonical"',f'<link rel="alternate" hreflang="hi" href="{S}{f}">\n  <link rel="alternate" hreflang="en" href="{S}en/{f}">\n  <link rel="alternate" hreflang="x-default" href="{S}{f}">\n  <link rel="canonical"',1)
    ld={"@context":"https://schema.org","@graph":[{"@type":"Article","headline":h1,"description":ds,"inLanguage":"hi","mainEntityOfPage":S+f,"image":S+"logo.png","datePublished":pub,"dateModified":ISO,"author":{"@type":"Person","name":"Gyanendra Singh Tomar","url":S+"about.html"},"publisher":{"@type":"Organization","name":"Jyotish Tark","logo":{"@type":"ImageObject","url":S+"logo.png"}}},
      {"@type":"BreadcrumbList","itemListElement":[{"@type":"ListItem","position":i+1,"name":n,"item":S+u} for i,(n,u) in enumerate(bc)]},
      {"@type":"FAQPage","mainEntity":[{"@type":"Question","name":q,"acceptedAnswer":{"@type":"Answer","text":re.sub('<[^>]+>','',a)}} for q,a in faq]}]}
    t=re.sub(r'<script type="application/ld\+json">.*?</script>',lambda _:'<script type="application/ld+json">'+json.dumps(ld,ensure_ascii=False)+'</script>',t,count=1,flags=re.S)
    open(f,'w',encoding='utf8').write(t)
reader=lambda h,b:f'''<section class="bk-reader" aria-labelledby="path">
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
      <p class="bk-src">{SRC}</p>
    </section>'''
VD=lambda v:WD[v['w']]
def main():
    for i,v in enumerate(V):
        f=v['f']+'.html'; nm=v['t'].split(' व्रत कथा')[0]; nx,pv=V[(i+1)%9],V[i-1]
        tb='<table class="vm-table" style="min-width:0"><tbody>'+''.join(f'<tr><th scope="row" style="width:34%">{a}</th><td style="white-space:normal">{b}</td></tr>' for a,b in (('पूजा किसकी',v['g']),('मंत्र',v['m']),('क्या चढ़ाएँ',v['o']),('भोजन',v['e']),('कितने व्रत',v['q']),('कब शुरू करें',v['b'])))+'</tbody></table>'
        page(f,f'{v["t"]}: सम्पूर्ण कथा हिंदी में, पूजा विधि, मंत्र और उद्यापन | Jyotish Tark',v['t'],f'{v["t"]} पूरी, सरल हिंदी में: {v["n"]}। साथ में पूजा की विधि, मंत्र, भोग, क्या खाएँ, कितने व्रत करें और उद्यापन। मुफ़्त PDF भी।',f'{VD(v)} · {v["g"]}',f'{VD(v)} का व्रत {v["g"]} के लिए किया जाता है। यहाँ “{v["n"]}” की पूरी कथा सरल हिंदी में है, साथ में पूजा की विधि और उद्यापन।',[('कथा',v['n']),('देवता',v['g']),('कितने व्रत',v['q'])],
         reader('कथा',f'<h3 class="bk-sub">{v["n"]}</h3>\n'+story(v['k']))+'\n\n    '+sec('ek-nazar','एक नज़र में',tb)+'\n\n    '+sec('vidhi','व्रत और पूजा की विधि',ol(v['v'])+f'<p class="rs-note">{HEALTH}</p>')+'\n\n    '+sec('udyapan','उद्यापन की विधि',ol(UDY))+'\n\n    '+BOOK,short(v['t']),
         v['x']+[(f'{nm} का व्रत कितने दिन करें?',f'परंपरा में {v["q"]} का संकल्प लिया जाता है। शुरू करने के लिए {v["b"]} अच्छा माना गया है।'),(f'क्या बिना उपवास के {nm} की कथा पढ़ सकते हैं?','हाँ। उपवास न रख सकें, तो भी श्रद्धा से पूजा और कथा कर सकते हैं।')],
         ''.join(card(*x.split('|')) for x in v['r'])+card(nx['f']+'.html',VD(nx),short(nx['t']),nx['n'])+card(pv['f']+'.html',VD(pv),short(pv['t']),pv['n'])+card(HUB,'सूची',HUBT,'सोमवार से रविवार'))
    O=V[1:]+V[:1]
    td=''.join(f'<p data-w="{(v["w"]+1)%7}" hidden><b><a href="{v["f"]}.html">{v["t"]}</a></b><br>{v["g"]} · मंत्र: {v["m"]}</p>' for v in O)
    js='<script>(function(){var d=new Date(Date.now()+198e5).getUTCDay();document.querySelectorAll("#svToday p[data-w]").forEach(function(p){if(+p.getAttribute("data-w")===d)p.hidden=false})})()</script>'
    rows=''.join(f'<tr><td style="white-space:normal;width:40%"><a href="{v["f"]}.html"><b>{VD(v)}</b></a><br><small>{v["g"]}</small></td><td style="white-space:normal">{v["o"]}<br><small>{v["e"]}</small></td></tr>' for v in O if v['k'] not in('solah',))
    page(HUB,'सातों वार की व्रत कथा: सोमवार से रविवार, पूजा विधि और PDF | Jyotish Tark',HUBT,'सोमवार से रविवार तक सातों वार की 9 पूरी व्रत कथाएँ सरल हिंदी में। हर वार के देवता, मंत्र, भोग, भोजन के नियम, उद्यापन और मुफ़्त PDF।','व्रत कथा · सोमवार से रविवार','हर वार का अपना देवता है और अपनी कथा। आज का वार चुनें, कथा पढ़ें और विधि देखें।',[('कथाएँ','9 पूरी कथाएँ'),('भाषा','सरल हिंदी'),('साथ में','विधि, मंत्र, उद्यापन और PDF')],
     f'<section class="rs-sec" id="svToday"><h2>आज का व्रत</h2>{td}</section>{js}\n\n    '+BOOK+'\n\n    '+sec('katha','किस दिन कौन सी कथा','<div class="fx-days">'+''.join(card(v['f']+'.html',VD(v),short(v['t']),v['n']) for v in O)+'</div>')+'\n\n    '+sec('vidhi','हर वार का भोग और भोजन',f'<table class="vm-table" style="min-width:0"><thead><tr><th scope="col">वार और देवता</th><th scope="col">क्या चढ़ाएँ और क्या खाएँ</th></tr></thead><tbody>{rows}</tbody></table><p class="rs-note">{HEALTH}</p>')+'\n\n    '+sec('udyapan','उद्यापन की विधि',ol(UDY)),HUBT,
     [('किस दिन कौन सा व्रत रखना चाहिए?','जिस देवता में आपकी श्रद्धा हो, उसका वार चुनें। सोमवार शिव जी का, मंगलवार हनुमान जी का, बुधवार गणेश जी और बुध देव का, गुरुवार विष्णु भगवान का, शुक्रवार माता का, शनिवार शनि देव का और रविवार सूर्य देव का माना जाता है।'),('क्या एक सप्ताह में दो व्रत कर सकते हैं?','कर सकते हैं, पर एक व्रत नियम से निभाना अधिक अच्छा माना गया है। सेहत का ध्यान पहले रखें।'),('व्रत बीच में छूट जाए तो क्या करें?','भगवान से क्षमा माँगें और अगले उसी वार से फिर शुरू करें। बीमारी या यात्रा में व्रत छूटने से डरने की ज़रूरत नहीं है।'),('क्या कुंडली देखकर व्रत चुनना चाहिए?','ज़रूरी नहीं है। चाहें तो कुंडली में जो ग्रह कमज़ोर हो, उसके वार का व्रत चुन सकते हैं। <a href="kundali-form.html">मुफ़्त कुंडली</a> में ग्रहों की स्थिति देख सकते हैं।')],
     card('ekadashi-vrat-katha.html','व्रत कथा','एकादशी व्रत कथा','सभी 26 एकादशी')+card('pradosh-vrat-list.html','व्रत कथा','प्रदोष व्रत','2027 की तारीखें')+card('sankashti-chaturthi-vrat-katha.html','व्रत कथा','संकष्टी चतुर्थी व्रत कथा','चंद्रोदय का समय')+card('satyanarayan-vrat-katha.html','व्रत कथा','सत्यनारायण व्रत कथा','पूरी कथा')+card('bhakti-sangrah.html','पूरा संग्रह','भक्ति संग्रह','चालीसा, आरती, स्तोत्र और PDF'))
    fs=[HUB]+[v['f']+'.html' for v in V]; sm=open('sitemap.xml',encoding='utf8').read()
    for f in fs:
        if S+f+'<' in sm: sm=re.sub(re.escape(S+f)+r'</loc>\s*(?:<xhtml[^>]*>\s*)*<lastmod>[^<]*',lambda x:re.sub(r'[\d-]{10}$',ISO,x[0]),sm)
        else: sm=sm.replace('</urlset>',f'  <url><loc>{S}{f}</loc><lastmod>{ISO}</lastmod></url>\n</urlset>')
    open('sitemap.xml','w',encoding='utf8').write(sm)
    b=open('bhakti-sangrah.html',encoding='utf8').read(); b=re.sub(r'<!-- sv -->.*?<!-- /sv -->','',b,flags=re.S)
    x='<!-- sv -->'+''.join(f'<a href="{u}" data-q="{n} {q}"><span class="fx-d">{d}</span><b>{n}</b><small>{s}</small></a>' for u,n,d,s,q in [(HUB,HUBT,'सोमवार से रविवार','9 पूरी कथाएँ, विधि और PDF','saat var saptahik vrat katha weekly'),('ravivar-vrat-katha.html','रविवार व्रत कथा','सूर्य देव','बुढ़िया और सोने का गोबर','ravivar sunday vrat katha surya'),('budhvar-vrat-katha.html','बुधवार व्रत कथा','बुध देव और गणेश जी','मधुसूदन और उसका हमशक्ल','budhvar wednesday vrat katha budh ganesh'),('solah-somvar-vrat-katha.html','सोलह सोमवार व्रत कथा','शिव जी','चौसर, शाप और सोलह सोमवार','solah somvar 16 monday vrat katha shiv')])+'<!-- /sv -->'
    i=b.index('<div class="fx-days">',b.index('id="vrat"'))+len('<div class="fx-days">'); b=b[:i]+x+b[i:]
    open('bhakti-sangrah.html','w',encoding='utf8').write(b); print(len(fs),'pages')
    for v in V:
        for r in v['r']: assert os.path.exists(r.split('|')[0]),r
if __name__=='__main__': main()
