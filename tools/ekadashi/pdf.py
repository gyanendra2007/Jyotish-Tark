#!/usr/bin/env python3
"""Makes Sampoorna_Ekadashi_Vrat_Katha.pdf and its cover image from katha/*.txt, list.json, the 2027 table and the aarti page. Look: tools/katha_book.py.
usage: NODE_PATH=... python3 tools/ekadashi/pdf.py <fonts folder>; then run book-links.py (page count on the cards)."""
import re,glob,os,sys,json
H=os.path.dirname(os.path.abspath(__file__)); R=os.path.normpath(H+'/../..'); sys.path.insert(0,R+'/tools')
from katha_book import *
rd=lambda p: open(R+'/'+p,encoding='utf8').read()
K={}
for f in sorted(glob.glob(H+'/katha/*.txt')):
    for b in open(f,encoding='utf8').read().split('@@')[1:]:
        h,_,x=b.partition('\n'); k,t=h.split('|'); K[k]=(t,x.strip().split('\n'))
L=json.load(open(H+'/list.json',encoding='utf8')); key=lambda r: r['f'].replace('-ekadashi-vrat-katha','')
assert len(L)==26 and all(key(r) in K for r in L)
WAVE='<path d="M0 26V15Q10 7 20 13T40 13T60 13T80 13T100 13T120 13V26Z" fill="#fff" opacity=".1"/><path d="M0 26V21Q8 15 16 20T32 20T48 20T64 20T80 20T96 20T112 20T128 20V26Z" fill="#fff" opacity=".13"/>'
MAIN='#114B52'
RITU={'चैत्र':'#3F7A3C','वैशाख':'#3F7A3C','ज्येष्ठ':'#B2561A','आषाढ़':'#B2561A','श्रावण':'#17707A','भाद्रपद':'#17707A','आश्विन':'#A3701A','कार्तिक':'#A3701A','मार्गशीर्ष':'#8C3A4B','पौष':'#8C3A4B','माघ':'#3E5C93','फाल्गुन':'#3E5C93','अधिक':'#6A4A8A'}
SG=['chakra','shankh','kamal','gada','tulsi']
B=Book('सम्पूर्ण एकादशी व्रत कथा',MAIN,WAVE,sys.argv[1])
B.ch('nivedan','निवेदन','निवेदन',P('एकादशी का व्रत हमारे घरों में पीढ़ियों से रखा जाता है। उस दिन कथा पढ़ी जाती है, पर कई बार भाषा कठिन होने के कारण उसका भाव मन तक नहीं पहुँचता। इसी कारण यह पुस्तक बिल्कुल सरल हिंदी में लिखी गई है, ताकि घर के बड़े और बच्चे, सब इसे साथ बैठकर पढ़ सकें।',
 'इसमें वर्ष की चौबीस और अधिक मास की दो, कुल छब्बीस एकादशियों की कथाएँ हैं। साथ में व्रत और पारण की विधि, २०२७ की तिथियाँ और आरती भी दी गई है।',
 'घटनाएँ पुराणों के एकादशी माहात्म्य और परंपरागत कथाओं की हैं। भाषा हमारी अपनी है, और दृश्य तथा संवाद कथा-शैली में विस्तार से लिखे गए हैं। यह संस्कृत श्लोकों का शब्दशः अनुवाद नहीं है। जो कथा केवल लोक-परंपरा में मिलती है, उसके नीचे यह बात लिख दी गई है। अलग-अलग ग्रंथों में कुछ नाम अलग मिलते हैं। ऐसे कई स्थानों पर दोनों नाम दिए गए हैं।',
 'यह पुस्तक निःशुल्क है। इसे पढ़ें, परिवार को सुनाएँ और दूसरों तक पहुँचाएँ।')+'<p class="sign">ज्योतिष तर्क, लखनऊ</p>','tulsi')
vid='<h2>दशमी के दिन</h2>'+P('एक समय सादा और सात्विक भोजन करें। चावल, मसूर, उड़द, चना, प्याज, लहसुन, मांस और मदिरा से दूर रहें। रात में भगवान का नाम लेकर जल्दी सो जाएँ।')
vid+='<h2>एकादशी की सुबह</h2>'+P('सूर्योदय से पहले उठकर स्नान करें और साफ़ वस्त्र पहनें। भगवान विष्णु के सामने हाथ में थोड़ा जल लेकर संकल्प करें:')+'<p class="box">हे कमलनयन भगवान, आज मैं आपकी प्रसन्नता के लिए एकादशी का व्रत रखूँगा / रखूँगी और कल भोजन करूँगा / करूँगी। हे अच्युत, मुझे अपनी शरण दीजिए और यह व्रत पूरा करने की शक्ति दीजिए।</p>'
vid+='<h2>पूजा</h2>'+P('भगवान विष्णु को चंदन, पीले फूल, फल, धूप, दीप और तुलसी दल चढ़ाएँ। तुलसी के पत्ते एक दिन पहले तोड़कर रख लें। फिर उस दिन की कथा पढ़ें और आरती करें। दिन भर मन में यह मंत्र जपते रहें:')+'<p class="box big">ॐ नमो भगवते वासुदेवाय</p>'
vid+='<h2>भोजन</h2>'+P('अपनी शक्ति देखकर व्रत चुनें: निर्जल, केवल जल, दूध और फल, या एक समय फलाहार। चावल, गेहूँ, दाल और दूसरे अन्न न लें। सब रूप श्रद्धा के हैं, कोई छोटा या बड़ा नहीं है।')
vid+='<h2>आचरण</h2>'+P('झूठ, क्रोध, निंदा, जुआ और नशे से दूर रहें। कम और मीठा बोलें। किसी भूखे को भोजन या प्यासे को पानी दें। रात में हो सके तो भजन, कथा या विष्णु सहस्रनाम का पाठ करें। एकादशी के जागरण का बहुत पुण्य कहा गया है।')
vid+='<h2>द्वादशी को पारण</h2>'+P('अगले दिन सूर्योदय के बाद व्रत खोलें। हरि वासर, यानी द्वादशी तिथि का पहला चौथाई भाग, बीत जाना चाहिए और द्वादशी तिथि रहते पारण हो जाना चाहिए। पहले भगवान को भोग लगाएँ, किसी ब्राह्मण या ज़रूरतमंद को भोजन या दान दें, फिर स्वयं भोजन करें।')
vid+='<div class="box"><b>सेहत का ध्यान रखें।</b> गर्भवती, बीमार, वृद्ध, मधुमेह या किडनी के रोगी और रोज़ दवा लेने वाले लोग कठिन या निर्जल व्रत न रखें, और डॉक्टर से पूछकर ही व्रत करें। चक्कर या घबराहट हो तो तुरंत पानी पीकर कुछ खा लें। केवल पूजा, कथा और दान करना भी पूरी भक्ति है।</div>'
B.ch('vidhi','एकादशी व्रत की विधि','एकादशी व्रत की विधि',vid,'chakra')
t=rd('ekadashi-list.html'); D=''; DAY={}
for d,tr in re.findall(r'<tr data-d="([^"]+)">(.*?)</tr>',t,re.S):
    c=re.findall(r'<td[^>]*>(.*?)</td>',tr,re.S); nm=re.search(r'<b>(.*?)</b>',c[0])[1].replace(' एकादशी',''); k=re.search(r'href="([a-z-]+)-ekadashi-vrat-katha',c[0])[1]; mon=re.search(r'<small>(\S+)',c[0])[1]
    dt=re.search(r'<b>(.*?)</b>( \(वैष्णव\))?',c[1]); pr=re.search(r'पारण: <b>(.*?)</b>',c[1])[1]; day=dt[1].replace(' 2027','')
    if d<'2028': DAY.setdefault(k,[]).append(day.split(', ')[1]+(dt[2] or ''))
    D+=f'<tr><td class="i"><i style="background:{RITU[mon]}"></i></td><td><b>{nm}</b>{dt[2] or ""}</td><td>{dev(day)}</td><td>{dev(pr)}</td></tr>'
for n,r in enumerate(L,1):
    k=key(r); tt,ls=K[k]; hero=tt.split(':',1)[1].strip() if ':' in tt else 'राजा, सेवक और भगवान'
    ls=[l.replace('वह कथा हमारे देवशयनी एकादशी के पेज पर पूरी पढ़ी जा सकती है।','वह कथा इस पुस्तक में देवशयनी एकादशी के साथ दी गई है।') for l in ls]
    B.ch('k-'+k,r['hi'],r['hi'],B.story(ls,r['hi']+' की कथा सम्पूर्ण'),SG[(n-1)%5],RITU[r['his'].split()[0]],hero,f'{dev(n)} · {r["his"]}',B.chips('२०२७ में',DAY.get(k,[])),hero,True)
B.ch('dates','२०२७ की एकादशी तिथियाँ','२०२७ की सभी एकादशी','<table class="dt"><thead><tr><th></th><th>एकादशी</th><th>व्रत का दिन</th><th>पारण का समय</th></tr></thead><tbody>'+D+'</tbody></table><p class="note">समय नई दिल्ली के हैं। आपके शहर में कुछ मिनट का अंतर हो सकता है। अधिक मास की पद्मिनी और परमा एकादशी अगली बार २०२९ में आएँगी। आगे के वर्षों की तिथियाँ jyotishtark.in/ekadashi-list.html पर देखें।</p>','kamal',sub='व्रत का दिन और पारण का समय')
a=rd('om-jai-jagdish-hare-aarti.html'); a=a[a.index('id="bkText"'):]; a=a[:a.index('</div>')]
V=[re.sub(r'<span class="bk-tag">.*?</span>','',x) for x in re.findall(r'<p class="bk-v[^"]*">(.*?)</p>',a,re.S)]; assert len(V)>=8
B.ch('aarti','आरती: ॐ जय जगदीश हरे','ॐ जय जगदीश हरे','<div class="aarti">'+''.join(f'<p>{x}</p>' for x in V)+'</div><p class="end">॥ बोलो श्री विष्णु भगवान की जय ॥</p>','shankh',sub='रचना: पंडित श्रद्धाराम फिल्लौरी, लगभग १८७०')
lotus=lambda x,y,s:f'<g transform="translate({x} {y}) scale({s})"><path d="M-10 23C-28 26 -42 14 -46 -2C-30 -4 -15 6 -10 23ZM10 23C28 26 42 14 46 -2C30 -4 15 6 10 23Z" fill="#C9577C"/><path d="M-9 18C-27 12 -33 -6 -29 -24C-15 -18 -7 -2 -9 18ZM9 18C27 12 33 -6 29 -24C15 -18 7 -2 9 18Z" fill="#E487A3"/><path d="M0 -34C14 -18 14 6 0 22C-14 6 -14 -18 0 -34Z" fill="#F7B9C8"/></g>'
CH=''.join(f'<path transform="rotate({i*15})" d="M-3.6 -27.4Q-1 -33 2.6 -34.6Q3.4 -30 3.6 -27.4Z" fill="#F6C65B"/>' for i in range(24))+'<circle r="27" fill="none" stroke="#F6C65B" stroke-width="2.2"/><circle r="23.6" fill="none" stroke="#FFE7A8" stroke-width=".7"/>'+''.join(f'<path transform="rotate({i*30})" d="M0 -7.4C2.6 -12 2.2 -18 0 -22.6C-2.2 -18 -2.6 -12 0 -7.4Z" fill="{"#FFE7A8" if i%2 else "#F6C65B"}"/>' for i in range(12))+'<circle r="6.4" fill="#F6C65B"/><circle r="3.2" fill="#B5542A"/>'
leaf=lambda x,y,a,s:f'<path transform="translate({x} {y}) rotate({a}) scale({s})" d="M0 0C-2.6 -2.6 -2.6 -6.4 0 -9.4C2.6 -6.4 2.6 -2.6 0 0Z" fill="{"#2F7D46" if (x+y)%2<1 else "#46985A"}"/>'
import random as _r; _r.seed(4)
TUL=''.join(f'<path d="M74 163Q{74+x*.3:.1f} {150+abs(x)*.3:.1f} {74+x} {137+abs(x)*.75:.1f}" stroke="#3B5B2F" stroke-width=".8" fill="none"/>' for x in(-17,-11,-5,0,5,11,17))+''.join(leaf(round(74+x*(1-j*.09)+_r.uniform(-1.6,1.6),1),round(137+abs(x)*.75+j*3.6+_r.uniform(-1,1),1),_r.choice([-62,-35,0,35,62]),_r.uniform(.62,.9)) for x in(-17,-11,-5,0,5,11,17) for j in range(6) if 137+abs(x)*.75+j*3.6<159-abs(x)*.35)
cover=svg('<defs>'+sky([(0,'#062B3A'),(.3,'#0E4C58'),(.5,'#2C7A73'),(.62,'#E0A657'),(.67,'#F6CF86')])+GLOW+'<linearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E9B567"/><stop offset=".22" stop-color="#2E7F7C"/><stop offset="1" stop-color="#072C38"/></linearGradient></defs><rect width="148" height="210" fill="url(#sky)"/>'+stars(80,70)
 +'<circle cx="74" cy="112" r="62" fill="url(#gl)" opacity=".8"/><g transform="translate(74 108)">'+CH+'</g><rect y="141" width="148" height="69" fill="url(#sea)"/>'
 +''.join(f'<path d="M{x} {y}q{w/4} -1.6 {w/2} 0t{w/2} 0" stroke="#FFE7B0" stroke-width=".5" opacity="{o}" fill="none"/>' for x,y,w,o in[(8,150,22,.6),(38,146,16,.7),(98,147,20,.7),(122,153,20,.5),(4,163,18,.35),(118,166,24,.35),(26,158,14,.5),(108,160,12,.45)])
 +lotus(22,176,.27)+lotus(127,178,.27)+lotus(38,166,.15)+lotus(111,168,.15)+TUL
 +'<path d="M56 163H92L90 168H58Z" fill="#E8A65C"/><path d="M60 168H88V186H60Z" fill="#B5542A"/><path d="M56 186H92V190H56ZM51 190H97V195H51Z" fill="#8E3D1E"/><path d="M56 186H92V187H56ZM51 190H97V191H51Z" fill="#E8A65C"/><path d="M69 185V177Q69 171.5 74 171.5T79 177V185Z" fill="#6C2B15"/>'+diya(74,184,.34)
 +''.join(diya(x,y,.5) for x,y in[(15,199),(33,201),(115,201),(133,199)]))
B.build(R+'/Sampoorna_Ekadashi_Vrat_Katha.pdf',cover,'<p class="m">॥ ॐ नमो भगवते वासुदेवाय ॥</p><h1>सम्पूर्ण एकादशी<br>व्रत कथा</h1><p class="s">सभी २६ एकादशियों की कथाएँ, सरल हिंदी में</p>',
 f'<div>{icon("tulsi",MAIN,26)}</div><h2>तुलसी का एक पत्ता,<br>श्री हरि के नाम</h2><p>हर एकादशी की तारीख और पारण का समय, प्रदोष और संकष्टी की पुस्तकें, पंचांग और मुफ़्त कुंडली, सब हमारी वेबसाइट पर।</p>','linear-gradient(#062B3A,#0E4C58 60%,#2C7A73)',R+'/images/ekadashi-book.webp')
