# Tithi and parana times (New Delhi) on the Ekadashi list and on every Ekadashi katha page, Hindi and English.
# Times: tools/ekadashi/times.js (astronomy-engine; checked against Drik Panchang, within 1-2 minutes).
# usage: NODE_PATH=<dir with astronomy-engine> python3 tools/ekadashi/apply.py
import re,json,subprocess,html,datetime,os
HM='जनवरी फरवरी मार्च अप्रैल मई जून जुलाई अगस्त सितंबर अक्टूबर नवंबर दिसंबर'.split(); EM='January February March April May June July August September October November December'.split()
HD='सोमवार मंगलवार बुधवार गुरुवार शुक्रवार शनिवार रविवार'.split(); ED='Monday Tuesday Wednesday Thursday Friday Saturday Sunday'.split()
SITE='https://jyotishtark.in/'; TODAY=datetime.date.today()
SRC='tools/ekadashi/list.json'
if not os.path.exists(SRC):   # first run: the names and dates come from the list page itself
    t=open('ekadashi-list.html',encoding='utf8').read(); e=open('en/ekadashi-list.html',encoding='utf8').read(); R=[]
    rx=r'<tr><td[^>]*><a href="(?:en/)?([a-z-]+)\.html"><b>(.*?)</b></a><br><small>(.*?)</small></td><td>(.*?)</td></tr>'
    en={m[0]:m for m in re.findall(rx,e,re.S)}
    for f,n,s,d in re.findall(rx,t,re.S):
        ds=[[int(y),HM.index(mo)+1,int(dd),'वैष्णव' in x] for x in d.split('<br>') for dd,mo,y in re.findall(r'(\d+) (\S+) (\d{4})',x)]
        R.append(dict(f=f,hi=n,en=en[f][1],his=s,ens=en[f][2],d=ds))
    json.dump(R,open(SRC,'w',encoding='utf8'),ensure_ascii=False,indent=0)
R=json.load(open(SRC,encoding='utf8'))
js='const t=require("%s/tools/ekadashi/times.js");const q=JSON.parse(process.argv[1]);console.log(JSON.stringify(q.map(d=>{const i=t.info(d[0],d[1],d[2],d[3]);return [i.b,i.e,i.a,i.z].map(t.r5)})))'%os.getcwd()
allq=[d for r in R for d in r['d']]; out=json.loads(subprocess.run(['node','-e',js,json.dumps(allq)],capture_output=True,text=True,check=True).stdout); it=iter(out)
for r in R: r['t']=[next(it) for _ in r['d']]
L=lambda ms: datetime.datetime(1970,1,1)+datetime.timedelta(milliseconds=ms+5.5*36e5)
def clock(x,en):
    h,m=x.hour,x.minute; hh=h%12 or 12
    if en: return f'{hh}:{m:02d} {"AM" if h<12 else "PM"}'
    return ('सुबह' if 4<=h<12 else 'दोपहर' if 12<=h<16 else 'शाम' if 16<=h<20 else 'रात')+f' {hh}:{m:02d}'
def day(x,en): return f'{x.day} {(EM if en else HM)[x.month-1]}'
def full(d,en):
    x=datetime.date(*d[:3]); s=f'{(ED if en else HD)[x.weekday()]}, {x.day} {(EM if en else HM)[x.month-1]} {x.year}'; return s
def tithi(t,en): b,e=L(t[0]),L(t[1]); return f'{day(b,en)}, {clock(b,en)} {"to" if en else "से"} {day(e,en)}, {clock(e,en)}'+('' if en else ' तक')
def paran(t,en):
    a,z=L(t[2]),L(t[3])
    if en: return f'{day(a,1)}, {clock(a,1)} to {clock(z,1)}'
    ca,cz=clock(a,0),clock(z,0); cz=cz.split(' ')[1] if ca.split(' ')[0]==cz.split(' ')[0] else cz
    return f'{day(a,0)}, {ca} से {cz} तक'
def faqld(t,Q):
    m=re.search(r'<script type="application/ld\+json">(.*?)</script>',t,re.S); j=json.loads(m[1])
    j['@graph']=[g for g in j['@graph'] if g['@type']!='FAQPage']+[{"@type":"FAQPage","mainEntity":[{"@type":"Question","name":q,"acceptedAnswer":{"@type":"Answer","text":a}} for q,a in Q]}]
    return j,m
def put(f,t,Q,title=None,desc=None):
    k=t.index('<div class="rs-faq">'); e=t.index('</div>',k); t=t[:k]+'<div class="rs-faq">\n        '+'\n'.join(f'<details><summary>{q}</summary><p>{a}</p></details>' for q,a in Q)+'\n      '+t[e:]
    j,m=faqld(t,Q)
    if desc:
        for g in j['@graph']:
            if 'description' in g: g['description']=desc
    t=t[:m.start()]+'<script type="application/ld+json">'+json.dumps(j,ensure_ascii=False)+'</script>'+t[m.end():]
    if title: t=re.sub(r'<title>.*?</title>',lambda x:f'<title>{title} | Jyotish Tark</title>',t,flags=re.S)
    if desc: t=re.sub(r'(<meta (?:name|property)="(?:og:)?description" content=")[^"]*',lambda x:x[1]+html.escape(desc,quote=True),t)
    open(f,'w',encoding='utf8').write(t)
bad=[]
for en in (0,1):
    P='en/' if en else ''; T=lambda h,e:e if en else h
    note=T('समय नई दिल्ली के हैं; अपने शहर में सूर्योदय के अनुसार पारण में कुछ मिनट का अंतर होता है।','Times are for New Delhi; in your city the parana differs by some minutes with the sunrise.')
    for r in R:
        f=f'{P}{r["f"]}.html'; t=open(f,encoding='utf8').read(); n=r['en' if en else 'hi']; s=r['ens' if en else 'his']; up=[(d,x) for d,x in zip(r['d'],r['t']) if datetime.date(*d[:3])>=TODAY]
        k=t.index('<div class="rs-faq">'); old=re.findall(r'<details><summary>(.*?)</summary><p>(.*?)</p></details>',t[k:t.index('</div>',k)],re.S)
        keep=[(q,a) for q,a in old if not re.search(r'रचना किसने|कब पढ़ना|come from\?|Who (made|wrote|composed)|auspicious to read|कब है\?|^When is .* 20\d\d\?|पारण कब|When is the parana|कब आएगी|next come',q)]
        if up:
            lab=lambda d: (T(' (वैष्णव)',' (Vaishnava)') if d[3] else T(' (स्मार्त)',' (Smarta)') if any(z[3] and abs((datetime.date(*z[:3])-datetime.date(*d[:3])).days)==1 for z,_ in up) else '')
            rows=''.join(f'<p class="bk-prose"><b>{full(d,en)}{lab(d)}</b><br>{T("एकादशी तिथि: ","Ekadashi tithi: ")}{tithi(x,en)}<br>{T("पारण का समय: ","Parana time: ")}<b>{paran(x,en)}</b></p>' for d,x in up)
            blk=f'<!-- ek-time -->{rows}<p class="bk-prose"><small>{note} {T("वैष्णव और इस्कॉन परंपरा में कभी-कभी व्रत अगले दिन होता है।","In the Vaishnava and ISKCON calendars the fast is sometimes on the next day.")}</small></p><!-- /ek-time -->'
            if '<!-- ek-time -->' in t: t=re.sub(r'<!-- ek-time -->.*?<!-- /ek-time -->',lambda m:blk,t,flags=re.S)
            else:
                m=re.search(r'(<h3 class="bk-sub">[^<]*(?:कब है|When is)[^<]*</h3>\s*)<p class="bk-prose">.*?</p>',t,re.S)
                if not m: bad.append(f); continue
                t=t[:m.start()]+m[1]+blk+t[m.end():]
            d,x=up[0]; y=d[0]
            Q=[(T(f'{n} {y} कब है?',f'When is {n} {y}?'),T(f'{n} ({s}) {full(d,0)} को है। एकादशी तिथि {tithi(x,0)} है (नई दिल्ली)।',f'{n} ({s}) is on {full(d,1)}. The Ekadashi tithi runs from {tithi(x,1)} (New Delhi).')),
               (T(f'{n} का पारण कब करें?',f'When is the parana of {n}?'),T(f'पारण {paran(x,0)} है (नई दिल्ली)। हरि वासर बीतने के बाद ही पारण किया जाता है।',f'Break the fast on {paran(x,1)} (New Delhi). Parana is done only after Hari Vasara is over.'))]+keep
            title=T(f'{n} {y}: {d[2]} {HM[d[1]-1]}, पारण समय व पूरी व्रत कथा',f'{n} {y}: {d[2]} {EM[d[1]-1]}, Parana Time and Full Vrat Katha')
            desc=T(f'{n} {full(d,0)} को है। एकादशी तिथि, पारण का समय, पूरी व्रत कथा सरल हिंदी में, महत्व और व्रत की विधि।',f'{n} is on {full(d,1)}. Ekadashi tithi, parana time, the full vrat katha in simple English, its meaning and how to keep the fast.')
        else:
            Q=[(T(f'{n} अगली बार कब आएगी?',f'When does {n} next come?'),T('यह केवल अधिक मास में आती है। पिछला अधिक मास 2026 में था, और अगला 2029 में है।','It comes only in an Adhik maas. The last one was in 2026 and the next is in 2029.'))]+keep
            title=T(f'{n} व्रत कथा: अधिक मास की एकादशी, पूरी कथा व विधि',f'{n} Vrat Katha: the Adhik Maas Ekadashi, Full Story'); desc=T(f'{n} केवल अधिक मास में आती है। पूरी व्रत कथा सरल हिंदी में, महत्व और व्रत की विधि।',f'{n} comes only in an Adhik maas. The full vrat katha in simple English, its meaning and how to keep the fast.')
        put(f,t,Q,title,desc)
    # the list, in order of date, from the next one on
    f=f'{P}ekadashi-list.html'; t=open(f,encoding='utf8').read(); A=sorted(((datetime.date(*d[:3]),d,x,r) for r in R for d,x in zip(r['d'],r['t']) if datetime.date(*d[:3])>=TODAY),key=lambda z:z[0])
    tr=''.join(f'<tr data-d="{z.isoformat()}"><td style="white-space:normal;width:40%"><a href="{P}{r["f"]}.html"><b>{r["en" if en else "hi"]}</b></a><br><small>{r["ens" if en else "his"]}</small></td><td style="white-space:normal"><b>{full(d,en)}</b>{T(" (वैष्णव)"," (Vaishnava)") if d[3] else ""}<br><small>{T("तिथि: ","Tithi: ")}{tithi(x,en)}</small><br><small>{T("पारण: ","Parana: ")}<b>{paran(x,en)}</b></small></td></tr>' for z,d,x,r in A)
    i=t.index('<div class="vm-table-wrap">',t.index('id="bkText"')); j=t.index('</table></div>',i)+14
    tb=f'<div class="vm-table-wrap"><table class="vm-table" style="min-width:0"><caption>{T("एकादशी 2027: तारीख, तिथि और पारण का समय","Ekadashi 2027: date, tithi and parana time")}</caption><thead><tr><th scope="col">{T("एकादशी","Ekadashi")}</th><th scope="col">{T("तारीख और समय (नई दिल्ली)","Date and time (New Delhi)")}</th></tr></thead><tbody>{tr}</tbody></table></div>'
    sp=[r for r in R if not r['d']]; tb+=f'<!-- ek-sp --><p class="bk-prose">{T("अधिक मास में दो एकादशी और आती हैं: ","Two more Ekadashis come in an Adhik maas: ")}'+T(' और ',' and ').join(f'<a href="{P}{r["f"]}.html">{r["en" if en else "hi"]}</a>' for r in sp)+T('। अगला अधिक मास 2029 में है।','. The next Adhik maas is in 2029.')+f'</p><p class="bk-prose"><small>{note}</small></p><!-- /ek-sp -->'
    rest=re.sub(r'^<!-- ek-sp -->.*?<!-- /ek-sp -->','',t[j:],flags=re.S); t=t[:i]+tb+rest
    t=re.sub(r'<!-- ek-next -->.*?<!-- /ek-next -->','',t,flags=re.S); a=t.index('<section class="bk-reader"'); z,d,x,r=A[0]
    nx=f'<!-- ek-next --><section class="rs-sec" id="ekNext"><h2>{T("अगली एकादशी","The next Ekadashi")}: <span data-n>{r["en" if en else "hi"]}</span></h2><p data-t><b>{full(d,en)}</b><br>{T("तिथि: ","Tithi: ")}{tithi(x,en)}<br>{T("पारण: ","Parana: ")}<b>{paran(x,en)}</b></p><p><a data-l href="{P}{r["f"]}.html">{T("पूरी व्रत कथा पढ़ें →","Read the full vrat katha →")}</a></p></section><script>document.addEventListener("DOMContentLoaded",function(){{try{{var n=new Date(Date.now()+198e5).toISOString().slice(0,10),r=[].filter.call(document.querySelectorAll("tr[data-d]"),function(x){{return x.getAttribute("data-d")>=n}})[0],b=document.getElementById("ekNext");if(!r){{b.hidden=true;return}}b.querySelector("[data-n]").textContent=r.querySelector("a").textContent;b.querySelector("[data-t]").innerHTML=r.cells[1].innerHTML.replace(/<\\/?small>/g,"");b.querySelector("[data-l]").href=r.querySelector("a").href}}catch(e){{}}}})</script><!-- /ek-next -->\n\n    '
    t=t[:a]+nx+t[a:]
    t=re.sub(r'नीचे नवंबर 2026 से[^<]*',f'नीचे 2027 की हर एकादशी की तारीख, तिथि, पारण का समय और कथा का लिंक है।',t); t=re.sub(r'Below are the dates from November 2026[^<]*','Below are the date, tithi and parana time of every Ekadashi of 2027, with a link to its katha.',t)
    Q=[(T('2027 में कितनी एकादशी हैं?','How many Ekadashis are there in 2027?'),T('2027 में 25 एकादशी हैं, क्योंकि सफला एकादशी दो बार आती है: 3 जनवरी और 23 दिसंबर को। सामान्य वर्ष में 24 और अधिक मास वाले वर्ष में 26 होती हैं।','There are 25 in 2027, because Saphala Ekadashi comes twice: on 3 January and 23 December. A usual year has 24, and a year with an Adhik maas has 26.')),
       (T('एकादशी का पारण कब करना चाहिए?','When should the Ekadashi fast be broken?'),T('पारण अगले दिन (द्वादशी को) सूर्योदय के बाद, सुबह के समय किया जाता है। हरि वासर यानी द्वादशी तिथि का पहला चौथाई भाग बीत जाना चाहिए; वह देर तक चले तो पारण दोपहर बाद होता है।','On the next day (Dwadashi) after sunrise, in the morning. Hari Vasara, the first quarter of the Dwadashi tithi, must be over; when it runs late, parana is in the afternoon.')),
       (T('स्मार्त और वैष्णव एकादशी में क्या अंतर है?','What is the difference between Smarta and Vaishnava Ekadashi?'),T('जब एकादशी तिथि दो सूर्योदयों को छूती है या दशमी से मिली होती है, तब गृहस्थ (स्मार्त) पहले दिन और वैष्णव परंपरा वाले दूसरे दिन व्रत रखते हैं। अपने परिवार या गुरु की परंपरा मानें।','When the Ekadashi tithi touches two sunrises or is joined with Dashami, householders (Smarta) fast on the first day and the Vaishnava tradition on the second. Follow the custom of your family or guru.'))]
    put(f,t,Q,T('एकादशी 2027 लिस्ट: सभी तारीखें, तिथि और पारण समय','Ekadashi 2027 List: All Dates, Tithi and Parana Time'),T(f'2027 की सभी 25 एकादशी की तारीख, एकादशी तिथि का समय, पारण का समय (नई दिल्ली) और हर एकादशी की पूरी व्रत कथा।','All 25 Ekadashis of 2027: dates, tithi times, parana times (New Delhi) and the full vrat katha of each.'))
    if not en:
        for z,d,x,r in A: print(z,r['hi'],'|',tithi(x,0),'|',paran(x,0),'(V)' if d[3] else '')
print('not patched',bad)
