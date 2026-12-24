#!/usr/bin/env python3
"""Narayan Kavach (Bhagavata 6.8.12-42) and Amogh Shiv Kavach (Skanda Purana, Brahmottara khanda): free books (PDF, look from tools/katha_book.py)
and the verses on the Hindi and English pages. Text in *.txt: verse lines, "=" Hindi meaning, "~" English meaning (our own words).
usage: NODE_PATH=... python3 tools/kavach/build.py <fonts folder> [--pages]   (--pages: only the web pages)"""
import re,os,sys
H=os.path.dirname(os.path.abspath(__file__)); R=os.path.normpath(H+'/../..'); sys.path.insert(0,R+'/tools')
from katha_book import *
from pypdf import PdfReader
def load(f):   # [sanskrit with verse numbers, hindi, english, (first, last)]
    o=[]; n=0
    for b in open(f'{H}/{f}.txt',encoding='utf8').read().strip().split('\n\n'):
        L=b.split('\n'); a=n+1; s=''
        for c in '\n'.join(l for l in L if l[0] not in '=~'):
            if c=='॥': n+=1; s+=f'॥{dev(n)}॥'
            else: s+=c
        o.append([s,[l[1:] for l in L if l[0]=='='][0],[l[1:] for l in L if l[0]=='~'][0],(a,n)])
    return o
br=lambda s:s.replace('\n','<br>')
def two(s):   # four short lines as two, the way the verse is chanted
    L=s.split('\n')
    return '\n'.join(a[:-1]+b if a.endswith('-') else a+' '+b for a,b in zip(L[::2],L[1::2])) if len(L)==4 and s.count('॥')==2 else s
sl=lambda V,a,b:''.join(f'<div class="sl"><p class="sk">{br(two(s))}</p><p class="ar">{q(h)}</p></div>' for s,h,_,(i,j) in V if a<=i and j<=b)
N,S,SP=load('narayan'),load('shiv'),load('shiv-phal'); MAN=open(H+'/shiv-mantra.txt',encoding='utf8').read().strip().split('\n')
assert N[-1][3][1]==31 and len(S)==27 and len(SP)==6
HL='<div class="card"><b>सेहत का ध्यान रखें।</b> कवच का पाठ मन को बल और भरोसा देने के लिए है। बीमारी, गहरी उदासी या चिंता में डॉक्टर से मिलें और इलाज जारी रखें। यात्रा और काम में सुरक्षा के नियम भी मानें।</div>'
def book(t,m,edge):
    B=Book(t,m,edge,sys.argv[1]); old=B.css; B.css=lambda:old()+'\n.ch .sk{font-size:12.9pt;line-height:1.62} .ch .man{font:12.2pt/1.85 Tiro;color:var(--c)} .ch .man,.ch .sk{overflow-wrap:anywhere} .t1 .sl{padding-bottom:1.5mm;margin-bottom:2mm} .ch.t2 .sl{padding-bottom:1mm;margin-bottom:1.5mm} .ch.t2 .sk{font-size:12.4pt;line-height:1.55;margin-bottom:.4mm} .ch.t2 .ar{font-size:9.9pt;line-height:1.5;margin:0} .t1 .st li,.t2 .st li{padding-bottom:1.2mm;line-height:1.58} .t1 .card,.t2 .card{padding:2mm 4mm;font-size:10.2pt;line-height:1.55;margin:.5mm 0 0} .t1 header.sm,.t2 header.sm{padding:3.4mm 6mm 4mm;margin-bottom:3mm}'; return B
def nyas(ny): return '<p class="fl">'+''.join(f'<span>{a} · {b}</span>' for a,b in ny)+'</p>'
def aarti(f):
    a=open(f'{R}/{f}',encoding='utf8').read(); a=a[a.index('id="bkText"'):]; a=a[:a.index('</div>')]
    return '<div class="aarti">'+''.join('<p>'+re.sub(r'<span class="bk-tag">.*?</span>','',x)+'</p>' for x in re.findall(r'<p class="bk-v[^"]*">(.*?)</p>',a,re.S))+'</div>'
def narayan():
    M='#1D3A78'; B=book('श्री नारायण कवच',M,'<path d="M0 26V16Q30 2 60 14T120 12V26Z" fill="#fff" opacity=".1"/><path d="M0 26V21Q30 11 60 19T120 18V26Z" fill="#fff" opacity=".13"/>')
    B.ch('katha','कवच की कथा','नारायण कवच की कथा',P('एक बार देवराज इंद्र अपने वैभव में ऐसे डूबे कि सभा में आए गुरु बृहस्पति का आदर करना भूल गए। गुरु चुपचाप चले गए। उनके जाते ही देवताओं का बल घटने लगा और असुरों ने स्वर्ग जीत लिया।','हारे हुए देवता ब्रह्मा जी के पास पहुँचे। उन्होंने कहा, "त्वष्टा के पुत्र विश्वरूप के पास जाओ। वे तपस्वी हैं और तुम्हारा मार्ग दिखाएँगे।" विश्वरूप आयु में छोटे थे, फिर भी देवताओं ने उन्हें अपना गुरु बनाया।','विश्वरूप ने इंद्र को कोई नया अस्त्र नहीं दिया। उन्होंने भगवान नारायण के नामों, अवतारों और आयुधों की यह प्रार्थना दी। इसी को नारायण कवच कहते हैं। इसे धारण करके इंद्र ने असुरों को जीता और तीनों लोकों का वैभव फिर पाया।','यह प्रसंग श्रीमद्भागवत के छठे स्कंध के सातवें और आठवें अध्याय में है। इस पुस्तक में आठवें अध्याय के श्लोक १२ से ४२ तक का पूरा पाठ है, सरल अर्थ के साथ।')+'<div class="msg"><b>कवच का भाव</b>कवच लोहे का नहीं, स्मरण का है। हर दिशा, हर समय और हर संकट में भगवान का कोई न कोई रूप साथ है, यही भरोसा इस पाठ का अर्थ है।</div>','kavach',sub='गुरु का आदर और भगवान की शरण')
    B.ch('vidhi','पाठ की विधि','पाठ की विधि','<p class="box big">ॐ नमो नारायणाय</p>'+steps(['स्नान करके साफ़ वस्त्र पहनें। आसन पर उत्तर की ओर मुख करके शांत बैठें।','आचमन करें और भगवान विष्णु का ध्यान करें।','“ॐ नमो नारायणाय” के आठ अक्षरों से न्यास करें, यानी हर अक्षर बोलकर नीचे लिखे अंग को छुएँ।','श्रद्धा से कवच का पाठ करें। संस्कृत कठिन लगे तो केवल अर्थ पढ़ें।','अंत में भगवान को प्रणाम करें और सबके कल्याण की प्रार्थना करें।'])+'<h2>आठ अक्षरों का न्यास</h2>'+nyas([('ॐ','पैर'),('न','घुटने'),('मो','जाँघें'),('ना','पेट'),('रा','हृदय'),('य','वक्ष'),('णा','मुख'),('य','सिर')])+HL,'kamal',pages=1)
    for i,(nm,su,a,b,sg,c) in enumerate([('अवतारों से रक्षा','जल, थल, वन और मन के भय से',1,8,'kavach','#1D3A78'),('हर पहर की रक्षा','सुबह से अगली भोर तक',9,11,'chand','#A3701A'),('आयुधों से प्रार्थना','चक्र, गदा, शंख, तलवार और ढाल',12,15,'chakra','#8C2F3E'),('नाम और रूप की शरण','हर ओर नारायण',16,23,'shankh','#17707A'),('कवच का माहात्म्य','कौशिक ब्राह्मण और चित्ररथ की कथा',24,31,'tulsi','#3F7A3C')]):
        B.ch(f'p{i}',nm,nm,sl(N,a,b)+('<p class="end">॥ श्री नारायण कवच सम्पूर्ण ॥</p>' if b==31 else ''),sg,c,su,f'नारायण कवच · श्लोक {dev(a)} से {dev(b)}',tsub=f'श्लोक {dev(a)}–{dev(b)}',story=True,pages=1 if b-a in(3,4) else None)
    B.ch('aarti','आरती: ॐ जय जगदीश हरे','ॐ जय जगदीश हरे',aarti('om-jai-jagdish-hare-aarti.html'),'shankh',sub='रचना: पंडित श्रद्धाराम फिल्लौरी',pages=1)
    fe=lambda n,r0,w,l,a0,a1,c,s:''.join(f'<path transform="rotate({s*(a0+(a1-a0)*i/(n-1)):.1f}) translate(0 {-r0})" d="M0 0C{w} {-l*.25:.1f} {w*.9:.1f} {-l*.75:.1f} 0 {-l}C{-w*.9:.1f} {-l*.75:.1f} {-w} {-l*.25:.1f} 0 0Z" fill="{c}" stroke="#7A4E12" stroke-width=".35"/>' for i in range(n))
    W=''.join(fe(9,20,3.6,42,52,118,'#C98A2B',s)+fe(8,20,3.4,31,56,114,'#E5AE4A',s)+fe(7,20,3.2,20,60,110,'#F8D48A',s) for s in(1,-1))
    SH='<path d="M0 -31C9 -24.5 18 -22.5 26 -22C27.5 0 19 20 0 31C-19 20 -27.5 0 -26 -22C-18 -22.5 -9 -24.5 0 -31Z"'
    em=f'<g transform="translate(74 121)">{W}{SH} fill="#F8D48A"/><g transform="scale(.9)">{SH} fill="#8C2430"/></g><g transform="scale(.8)">{SH} fill="#1D3A78"/></g><path d="M-9 -15V5Q-9 14.5 0 14.5T9 5V-15H4.6V4.4Q4.6 9.6 0 9.6T-4.6 4.4V-15Z" fill="#FFF6E0"/><path d="M-1.7 -13L0 -16.5L1.7 -13V7H-1.7Z" fill="#E2452F"/><path d="M-3 16.5Q0 21.5 3 16.5Z" fill="#FFF6E0"/></g>'
    med=lambda x,y,s,z:f'<g transform="translate({x} {y})"><circle r="{z}" fill="#0E2150" stroke="#F8D48A" stroke-width="1"/><g transform="scale({z*.0165:.3f})">'+SIGN[s].replace('CC','#0E2150').replace('#fff','#FBE3AE')+'</g></g>'
    c=svg('<defs>'+sky([(0,'#0A1638'),(.34,'#1D3A78'),(.6,'#4A7DB8'),(.78,'#F2C98A'),(.86,'#FBE3B4')])+GLOW+'</defs><rect width="148" height="210" fill="url(#sky)"/>'+stars(90,85,5)+'<circle cx="74" cy="121" r="70" fill="url(#gl)" opacity=".75"/>'+''.join(f'<path transform="translate(74 121) rotate({i*15})" d="M-.5 -44L0 -58L.5 -44Z" fill="#FFE9B0" opacity=".8"/>' for i in range(24))+em
      +'<path d="M-6 186C10 170 26 178 34 172C46 164 60 172 70 170C86 164 98 172 110 169C124 164 138 172 156 168V214H-6Z" fill="#fff" opacity=".55"/><path d="M-6 196C14 182 30 190 44 184C62 178 78 188 92 183C112 177 130 187 156 181V214H-6Z" fill="#fff" opacity=".8"/>'
      +med(22,170,'shankh',9.5)+med(126,170,'chakra',9.5)+med(50,181,'gada',7.6)+med(98,181,'kamal',7.6))+'<style>.cover .by{color:#1D3A78!important;font-weight:700!important}</style>'
    B.build(R+'/Shri_Narayan_Kavach.pdf',c,'<p class="m">॥ ॐ नमो नारायणाय ॥</p><h1>श्री नारायण<br>कवच</h1><p class="s">सम्पूर्ण पाठ, सरल हिंदी अर्थ सहित</p>',f'<div>{icon("kavach",M,26)}</div><h2>हर दिशा में, हर समय,<br>नारायण की शरण</h2><p>शिव कवच, दुर्गा सप्तशती, एकादशी, प्रदोष और संकष्टी की मुफ़्त पुस्तकें, पंचांग और मुफ़्त कुंडली, सब हमारी वेबसाइट पर।</p>','linear-gradient(#0A1638,#1D3A78 60%,#4A7DB8)',R+'/images/narayan-kavach-book.webp')
def shiv():
    M='#2E4450'; B=book('अमोघ शिव कवच',M,'<path d="M0 26V18L12 9L22 15L38 3L50 13L62 7L78 17L92 5L106 14L120 8V26Z" fill="#fff" opacity=".1"/><path d="M0 26V22L20 15L36 21L56 13L74 21L96 14L120 20V26Z" fill="#fff" opacity=".12"/>')
    B.ch('katha','कवच की कथा','शिव कवच की कथा',P('दशार्ण देश के राजा वज्रबाहु की रानी सुमति और उनका नन्हा बेटा भद्रायु बीमार रहते थे। राजा ने दोनों को वन में छुड़वा दिया। भटकती हुई सुमति को पद्माकर नाम के एक दयालु वैश्य ने अपने घर में आश्रय दिया।','पर बालक के प्राण नहीं बचे। माँ के विलाप पर ऋषभ नाम के शिव-योगी वहाँ आए। उन्होंने पहले उसे धीरज दिया, फिर मंत्र से पवित्र भस्म बालक पर लगाई। बालक ने आँखें खोल दीं और माँ-बेटे दोनों स्वस्थ हो गए।','भद्रायु सोलह वर्ष का हुआ, तब योगी फिर आए। उन्होंने उसे धर्म की शिक्षा दी और यह शिव कवच सुनाया। साथ में एक शंख और एक तलवार भी दी।','उसी समय मगध के राजा ने दशार्ण पर आक्रमण करके वज्रबाहु को बंदी बना लिया था। जिस पिता ने उसे छोड़ दिया था, भद्रायु उसी को छुड़ाने गया और विजयी हुआ।','यह प्रसंग स्कंद पुराण के ब्रह्मोत्तर खंड का है। यहाँ कथा हमारे अपने शब्दों में, संक्षेप में है।')+'<div class="msg"><b>कवच का भाव</b>भद्रायु को बल भी मिला और क्षमा करने वाला मन भी। सच्ची निर्भयता वही है, जिसमें पुराना दुख भी मन को बाँध न सके।</div>','trishul',sub='योगी ऋषभ और राजकुमार भद्रायु')
    B.ch('vidhi','पाठ की विधि','पाठ की विधि','<p class="box big">ॐ नमः शिवाय</p>'+steps(['स्नान करके साफ़ आसन पर पूर्व या उत्तर की ओर मुख करके बैठें। चाहें तो भस्म या चंदन का त्रिपुंड लगाएँ।','शिव जी के सामने दीपक जलाएँ और जल चढ़ाएँ।','नीचे दिया न्यास करें, यानी मंत्र बोलकर उस अंग को छुएँ।','श्रद्धा से कवच का पाठ करें। संस्कृत कठिन लगे तो केवल अर्थ पढ़ें।','सोमवार, प्रदोष, शिवरात्रि और सावन में पाठ करना विशेष माना गया है।'])+'<h2>न्यास</h2>'+nyas([('ॐ सदाशिवाय','हृदय'),('नं गंगाधराय','सिर'),('मं मृत्युञ्जयाय','शिखा'),('शिं शूलपाणये','दोनों कंधे'),('वां पिनाकपाणये','नेत्र'),('यं उमापतये','ताली')])+'<h2>विनियोग</h2><p>अस्य श्रीशिवकवचस्तोत्रमहामन्त्रस्य ऋषभयोगीश्वर ऋषिः। अनुष्टुप् छन्दः। श्रीसाम्बसदाशिवो देवता। मम साम्बसदाशिवप्रीत्यर्थे जपे विनियोगः॥</p>'+HL,'bel',pages=1)
    for i,(nm,su,a,b,sg,c) in enumerate([('ध्यान','हृदय-कमल में शिव',1,4,'kamal','#2E4450'),('आठ रूप और पाँच मुख','पृथ्वी, जल और सब दिशाओं में रक्षा',5,13,'damaru','#A8481E'),('अंगों की रक्षा','सिर से पैर तक',14,18,'kavach','#7A2F4A'),('हर समय की रक्षा','दिन, रात, घर और यात्रा में',19,23,'chand','#2F4A86'),('संकटों से रक्षा','वीरभद्र, त्रिशूल और पिनाक',24,27,'trishul','#8C2A2A')]):
        B.ch(f'p{i}',nm,nm,sl(S,a,b),sg,c,su,f'शिव कवच · श्लोक {dev(a)} से {dev(b)}',tsub=f'श्लोक {dev(a)}–{dev(b)}',story=True,pages=1 if b-a in(3,4) else None)
    B.ch('mantra','शिव कवच का महामंत्र','शिव कवच का महामंत्र',''.join(f'<p class="man">{x}</p>' for x in MAN)+f'<div class="msg"><b>भावार्थ</b>{MH}</div>','damaru','#5A4632','गद्य मंत्र, भावार्थ सहित','श्लोक २७ के बाद',tsub='गद्य पाठ',story=True)
    B.ch('phal','फलश्रुति','फलश्रुति',sl(SP,1,6)+'<p class="note">अलग-अलग पुस्तकों में कुछ शब्द थोड़े अलग मिलते हैं। हिंदी अर्थ हमारे अपने शब्दों में है।</p><p class="end">॥ अमोघ शिव कवच सम्पूर्ण ॥</p>','bel','#3F6B45','ऋषभ योगी का आशीर्वाद',tsub='पाठ का फल',story=True)
    bead=''.join(f'<g transform="rotate({i*10}) translate(0 -45)"><circle r="3.75" fill="#7A3B1C"/><path d="M-1.9 -2.9Q-.5 0 -1.9 2.9M1.9 -2.9Q.5 0 1.9 2.9" stroke="#4A1F0D" stroke-width=".7" fill="none"/><circle cx="-1.2" cy="-1.3" r=".8" fill="#C27A45"/></g>' for i in range(36))
    fl=''.join(f'<path transform="rotate({i*15}) translate(0 -50)" d="M-3.4 0C-4.6 -4.6 -.8 -6 -.9 -11.5C3.4 -8 4.6 -4 3.4 0Z" fill="#F08A32"/><path transform="rotate({i*15}) translate(0 -50)" d="M-1.7 0C-2.2 -2.6 0 -3.6 0 -6.8C1.9 -4.6 2.3 -2.2 1.7 0Z" fill="#FFD98A"/>' for i in range(24))
    tri='<g stroke="#F2E7D2" fill="none" stroke-linecap="round"><path d="M0 38V-22" stroke-width="3.4"/><path d="M-16 -20Q-16 1 0 1T16 -20" stroke-width="3.4"/></g><path d="M0 -40L-4.8 -20H4.8ZM-16 -33L-19.4 -17H-12.6ZM16 -33L12.6 -17H19.4Z" fill="#F2E7D2"/><g transform="translate(0 14)"><path d="M-14 -10H14L2.6 0L14 10H-14L-2.6 0Z" fill="#B5542A"/><ellipse cy="-10" rx="14" ry="2.8" fill="#F2D3A0"/><ellipse cy="10" rx="14" ry="2.8" fill="#D99A5B"/><path d="M-3 0H3" stroke="#F2D3A0" stroke-width="2.4"/><path d="M3 0Q12 -3 17 4" stroke="#F2D3A0" stroke-width="1" fill="none"/><circle cx="17.6" cy="5" r="1.8" fill="#F2D3A0"/></g>'
    bel=lambda x,y,s,a:f'<g transform="translate({x} {y}) rotate({a}) scale({s})"><path d="M0 2C-13 -10 -13 -32 0 -46C13 -32 13 -10 0 2ZM-3 6C-20 10 -36 0 -42 -16C-25 -22 -8 -12 -3 6ZM3 6C20 10 36 0 42 -16C25 -22 8 -12 3 6Z" fill="#4C8A4E"/><path d="M0 40V-38M-4 5L-34 -13M4 5L34 -13" stroke="#CFE3B4" stroke-width="2" fill="none"/></g>'
    c=svg('<defs>'+sky([(0,'#0B1419'),(.35,'#1E313B'),(.62,'#3F5C66'),(.8,'#8C6A52'),(.9,'#4A2F2A')])+GLOW+'</defs><rect width="148" height="210" fill="url(#sky)"/>'+stars(90,85,9)+'<circle cx="74" cy="128" r="70" fill="url(#gl)" opacity=".7"/><g transform="translate(74 128) scale(.94)"><circle r="46" fill="#14222A" opacity=".88"/>'+fl+bead+tri+'</g>'
      +'<path d="M0 196Q38 184 74 189T148 190V210H0Z" fill="#14100F"/>'+bel(26,190,.27,-14)+bel(122,190,.27,14)+bel(41,196,.17,8)+bel(107,196,.17,-8)+diya(11,201,.46)+diya(137,201,.46))
    B.build(R+'/Amogh_Shiv_Kavach.pdf',c,'<p class="m">॥ ॐ नमः शिवाय ॥</p><h1>अमोघ शिव<br>कवच</h1><p class="s">सम्पूर्ण पाठ, सरल हिंदी अर्थ सहित</p>',f'<div>{icon("trishul",M,26)}</div><h2>डर के समय में<br>महादेव का भरोसा</h2><p>नारायण कवच, दुर्गा सप्तशती, प्रदोष, एकादशी और संकष्टी की मुफ़्त पुस्तकें, पंचांग और मुफ़्त कुंडली, सब हमारी वेबसाइट पर।</p>','linear-gradient(#0B1419,#1E313B 60%,#5b4038)',R+'/images/shiv-kavach-book.webp')
MH='सब तत्वों के आत्मा, संसार के रचयिता, पालक और साक्षी, निर्मल और सच्चिदानंद सदाशिव को प्रणाम। उनके रुद्र और भैरव रूप की जय। मृत्यु, रोग, विष, चोर और शत्रु के भय से मेरी रक्षा कीजिए। मुझे निर्भय कीजिए, डरे हुए मुझको धीरज दीजिए, दुखी मुझको आनंद दीजिए और अपने कवच से मुझे ढक लीजिए।'
ME='Salutation to Sadashiva, self of all principles, maker, keeper and witness of the worlds, pure being, awareness and joy. Victory to his Rudra and Bhairava forms. Protect me from the fear of death, disease, poison, thieves and enemies. Make me fearless, comfort me when I am afraid, give me joy when I am in sorrow and cover me with your armour.'
if '--pages' not in sys.argv: narayan(); shiv()
# ---- web pages
def put(t,name,x,at):
    a,b=f'<!-- {name} -->',f'<!-- /{name} -->'
    if a in t: return t[:t.index(a)]+a+x+b+t[t.index(b)+len(b):]
    i=at(t); return t[:i]+a+x+b+'\n        '+t[i:]
def card(en,pdf,img,h,p):
    n=len(PdfReader(f'{R}/{pdf}').pages); kb=round(os.path.getsize(f'{R}/{pdf}')/1024)
    d,o=(f'Download PDF (free, {n} pages, {kb} KB)','Open and read') if en else (f'PDF डाउनलोड करें (मुफ़्त, {n} पेज, {kb} KB)','खोलकर पढ़ें')
    bt='display:inline-block;padding:11px 20px;border-radius:12px;font-weight:700;text-decoration:none;margin:0 8px 8px 0;'
    return f'<div style="display:flex;gap:18px;align-items:flex-start;flex-wrap:wrap;margin:0 0 2rem"><a href="/{pdf}" target="_blank" rel="noopener"><img src="/images/{img}" width="140" height="199" alt="{h}" loading="lazy" style="width:140px;height:auto;display:block;border-radius:6px;margin:0"></a><div style="flex:1;min-width:220px"><h2 style="margin-top:0">{h}</h2><p>{p}</p><p style="margin:0"><a href="/{pdf}" download style="{bt}background:#BF4009;color:#fff!important">{d}</a><a href="/{pdf}" target="_blank" rel="noopener" style="{bt}background:#7A1F1F;color:#fff!important">{o}</a></p></div></div>'
box=lambda s,m:f'    <div class="shloka-box">\n        <p class="sanskrit">{s}</p>\n        <p class="meaning">{m}</p>\n    </div>\n'
verses=lambda V,en:''.join(box(br(s),f'<strong>{"Meaning" if en else "अर्थ"}:</strong> {e if en else h}') for s,h,e,_ in V)
def shl(t,x):   # everything inside .shloka-container
    k='<div class="shloka-container">'; i=t.index(k)+len(k); d=1
    for m in re.finditer(r'<(/?)div\b',t[i:]):
        d+=-1 if m[1] else 1
        if d==0: return t[:i]+'\n'+x+'        '+t[i+m.start():]
def rep(t,*ab):
    for a,b in ab: assert a in t or b in t,a[:60]; t=t.replace(a,b)
    return t
for en in (0,1):
    d=R+('/en' if en else ''); f=d+'/narayan-kavach.html'; t=shl(open(f,encoding='utf8').read(),verses(N,en))
    t=put(t,'kv-book',card(en,'Shri_Narayan_Kavach.pdf','narayan-kavach-book.webp',*(('Free book: Shri Narayan Kavach (PDF, in Hindi)','All 31 verses in Sanskrit with simple Hindi meaning, the story, nyasa, method of recitation and aarti.') if en else ('श्री नारायण कवच PDF','सभी 31 श्लोक संस्कृत में, सरल हिंदी अर्थ, कवच की कथा, न्यास, पाठ-विधि और आरती, सब एक सुंदर पुस्तक में।'))),lambda t:t.index('<h2 id="path-narayan-kavach-ka-itihas'))
    t=rep(t,('(Here is a collection of the main and most powerful verses described by sage Shaunaka, with meaning)','(Here is the full text that Vishvarupa gave to Indra: Shrimad Bhagavata, canto 6, chapter 8, verses 12 to 42, with meaning)')) if en else rep(t,('(यहाँ शौनक ऋषि द्वारा वर्णित प्रमुख और सबसे शक्तिशाली श्लोकों का संग्रह अर्थ सहित दिया जा रहा है)','(यहाँ विश्वरूप द्वारा इंद्र को दिया गया पूरा पाठ है: श्रीमद्भागवत, स्कंध 6, अध्याय 8, श्लोक 12 से 42, अर्थ सहित)'),('सम्पूर्ण पाठ एवं अर्थ (Core Verses)','सम्पूर्ण पाठ एवं अर्थ'),('इसी कवच को धारण करके इंद्र ने वृत्रासुर जैसे भयंकर राक्षस को हराया और अपना स्वर्ग वापस पाया।','इसी कवच को धारण करके इंद्र ने असुरों को युद्ध में हराया और अपना स्वर्ग वापस पाया।'))
    open(f,'w',encoding='utf8').write(t)
    f=d+'/shiv-kavach.html'; t=open(f,encoding='utf8').read()
    vin=box('अस्य श्रीशिवकवचस्तोत्रमहामन्त्रस्य ऋषभयोगीश्वर ऋषिः।<br>अनुष्टुप् छन्दः। श्रीसाम्बसदाशिवो देवता।','<strong>Viniyoga:</strong> The sage of this kavach is Rishabha Yogishwara, the metre is anushtup and the deity is Shiva together with Mother Parvati.' if en else '<strong>विनियोग:</strong> इस कवच के ऋषि ऋषभ योगीश्वर हैं, छंद अनुष्टुप है और देवता माता पार्वती सहित सदाशिव हैं।')
    t=shl(t,vin+verses(S,en)+box('<br><br>'.join(MAN),f'<strong>The great mantra (prose), in short:</strong> {ME}' if en else f'<strong>महामंत्र (गद्य) का भावार्थ:</strong> {MH}')+verses(SP,en))
    t=put(t,'kv-book',card(en,'Amogh_Shiv_Kavach.pdf','shiv-kavach-book.webp',*(('Free book: Amogh Shiv Kavach (PDF, in Hindi)','All 27 verses, the great mantra and the phalashruti in Sanskrit with simple Hindi meaning, the story of Bhadrayu, nyasa and method.') if en else ('अमोघ शिव कवच PDF','सभी 27 श्लोक, महामंत्र और फलश्रुति संस्कृत में, सरल हिंदी अर्थ, भद्रायु की कथा, न्यास और पाठ-विधि, सब एक सुंदर पुस्तक में।')))
      +('<h2>1. The story of the Shiv Kavach</h2><p>In the Skanda Purana, Prince Bhadrayu and his mother Sumati, both ill, were left in the forest by the king. A kind merchant sheltered them, and the yogi Rishabha gave the child his life back. When Bhadrayu turned sixteen, the yogi taught him this kavach. With its strength he freed from his enemies the very father who had left him.</p>' if en else '<h2>1. शिव कवच की कथा</h2><p>स्कंद पुराण के अनुसार राजकुमार भद्रायु और उनकी माँ सुमति बीमार रहते थे, इसलिए राजा ने उन्हें वन में छुड़वा दिया। एक दयालु वैश्य ने आश्रय दिया और शिव-योगी ऋषभ ने बालक को जीवन दिया। भद्रायु सोलह वर्ष के हुए, तब योगी ने उन्हें यह कवच सुनाया। इसी के बल से उन्होंने उस पिता को शत्रुओं से छुड़ाया, जिसने उन्हें छोड़ दिया था।</p>'),lambda t:t.index('<h2>2. '))
    t=rep(t,('Verses 13 and 14 of the kavach pray','Verses 24 to 27 of the kavach pray')) if en else rep(t,('कवच के श्लोक 13 और 14 में','कवच के श्लोक 24 से 27 में'))
    open(f,'w',encoding='utf8').write(t)
print('pages ok')
