#!/usr/bin/env python3
"""Makes Sampoorna_Pradosh_Vrat_Katha.pdf (A5, colour) and its cover image from katha/*.txt and times.js (through pages.py).
Needs NODE_PATH with playwright and astronomy-engine, pypdf, pillow, pdftoppm; fonts folder as first argument. Run pages.py again afterwards (page count on the cards)."""
import re,glob,os,sys,html,math,random,subprocess
from pypdf import PdfReader,PdfWriter
H=os.path.dirname(os.path.abspath(__file__)); R=os.path.normpath(H+'/../..'); F=os.path.abspath(sys.argv[1]); OUT=R+'/Sampoorna_Pradosh_Vrat_Katha.pdf'
sys.path.insert(0,H); import pages as G
ff=lambda n: 'file://'+next(iter(glob.glob(f'{F}/**/{n}.ttf',recursive=True)))
dev=lambda s: str(s).translate(str.maketrans('0123456789','०१२३४५६७८९'))
q=lambda s: re.sub(r'"([^"]*)"',r'“\1”',html.escape(s,False)).replace("'",'’')
COL={'ravi':'#B4471C','som':'#3F6184','bhaum':'#9B2335','budh':'#3D6B45','guru':'#94620F','shukra':'#87466F','shani':'#2F3760'}
NIGHT='#232A55'; GOLD='#C99A3B'
def rays(n,a,b,w): return ''.join(f'<path transform="rotate({i*360/n})" d="M{-w} {-a}L0 {-b}L{w} {-a}Z" fill="#fff"/>' for i in range(n))
IC={ # one sign for each weekday, white on the colour of the day
'ravi':rays(16,27,42,3.6)+'<circle r="21" fill="#fff"/>',
'som':'<path d="M14 -33A36 36 0 1 0 14 33A28 28 0 1 1 14 -33Z" fill="#fff"/><circle cx="19" cy="-6" r="3.4" fill="#fff"/>',
'bhaum':'<g transform="rotate(40)"><rect x="-3.6" y="-8" width="7.2" height="48" rx="3" fill="#fff"/><circle cy="-21" r="17" fill="#fff"/><path d="M-6 -37L0 -47L6 -37Z" fill="#fff"/><path d="M-16 -21H16M-13 -30Q0 -25 13 -30M-13 -12Q0 -17 13 -12" stroke="CC" stroke-width="2" fill="none"/><rect x="-8" y="-7" width="16" height="5" rx="2" fill="#fff"/></g>',
'budh':'<path d="M0 -40C15 -28 16 -8 0 6C-16 -8 -15 -28 0 -40Z" fill="#fff"/><path d="M-4 8C-24 8 -36 -4 -37 -19C-20 -22 -6 -12 -4 8Z" fill="#fff"/><path d="M4 8C24 8 36 -4 37 -19C20 -22 6 -12 4 8Z" fill="#fff"/><path d="M0 4V38" stroke="#fff" stroke-width="4" stroke-linecap="round"/>',
'guru':'<path d="M0 -20C-10 -30 -28 -31 -40 -27V23C-28 19 -10 20 0 30C10 20 28 19 40 23V-27C28 -31 10 -30 0 -20Z" fill="#fff"/><path d="M0 -19V28M-31 -15Q-18 -17 -8 -10M-31 -4Q-18 -6 -8 1M31 -15Q18 -17 8 -10M31 -4Q18 -6 8 1" stroke="CC" stroke-width="2.2" fill="none"/>',
'shukra':''.join(f'<path transform="rotate({i*45})" d="M0 -6C-11 -18 -9 -32 0 -41C9 -32 11 -18 0 -6Z" fill="#fff" opacity="{1 if i%2==0 else .72}"/>' for i in range(8))+'<circle r="7" fill="CC"/><circle r="4" fill="#fff"/>',
'shani':'<path d="M-36 6H36C34 26 18 33 0 33S-34 26 -36 6Z" fill="#fff"/><path d="M0 -40C13 -24 14 -10 0 0C-14 -10 -13 -24 0 -40Z" fill="#fff"/><path d="M0 -24C5 -17 5 -11 0 -6C-5 -11 -5 -17 0 -24Z" fill="CC"/>'}
def icon(k,mm,ring=True):
    c=COL[k]; r='<circle r="58" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1.6"/><circle r="53" fill="#fff" fill-opacity=".12"/>' if ring else f'<circle r="58" fill="{c}"/>'
    return f'<svg viewBox="-60 -60 120 120" width="{mm}mm" height="{mm}mm">{r}<g transform="scale(.82)">{IC[k].replace("CC",c)}</g></svg>'
def diya(x,y,s): return f'<g transform="translate({x} {y}) scale({s})"><circle cy="-9" r="17" fill="url(#gl)"/><path d="M0 -17C4 -11 4.4 -6 0 -3C-4.4 -6 -4 -11 0 -17Z" fill="#FFE9A8"/><path d="M-10 -3H10C9 4 5 6 0 6S-9 4 -10 -3Z" fill="#8C3B18"/><path d="M-10 -3H10L9 -1H-9Z" fill="#E0A04A"/></g>'
def cover_svg():
    random.seed(7)
    st=''.join(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{random.choice([.18,.25,.38])}" fill="#fff" opacity="{random.uniform(.35,.95):.2f}"/>' for _ in range(110) for x,y in[(random.uniform(4,144),random.uniform(4,92))] if not(38<x<110 and 38<y<92))
    return f'''<svg viewBox="0 0 148 210" width="148mm" height="210mm" style="position:absolute;left:0;top:0"><defs>
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#141A3D"/><stop offset=".38" stop-color="#31306A"/><stop offset=".58" stop-color="#7C3F6B"/><stop offset=".72" stop-color="#D06A45"/><stop offset=".8" stop-color="#F0A45A"/></linearGradient>
<radialGradient id="gl"><stop offset="0" stop-color="#FFD37A" stop-opacity=".85"/><stop offset="1" stop-color="#FFB347" stop-opacity="0"/></radialGradient>
<radialGradient id="mg"><stop offset="0" stop-color="#FFF3CF" stop-opacity=".5"/><stop offset="1" stop-color="#FFF3CF" stop-opacity="0"/></radialGradient>
<linearGradient id="kl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F6E6DC"/><stop offset=".55" stop-color="#B98A9A"/><stop offset="1" stop-color="#6A4470"/></linearGradient></defs>
<rect width="148" height="210" fill="url(#sky)"/>{st}
<circle cx="74" cy="27" r="22" fill="url(#mg)"/><path d="M61 22A14 14 0 0 0 87 22A15.5 15.5 0 0 1 61 22Z" fill="#FFF1C9"/>
<path d="M0 168L18 146L30 154L46 128L58 138L74 112L91 137L103 129L119 152L131 143L148 164V210H0Z" fill="url(#kl)"/>
<path d="M74 112L64 128L70 132L66 142L76 134L82 144L84 131L91 137Z" fill="#fff" opacity=".55"/><path d="M46 128L40 138L46 142L50 136L58 138Z" fill="#fff" opacity=".35"/><path d="M103 129L99 138L105 143L108 137L113 143Z" fill="#fff" opacity=".35"/>
<path d="M0 178Q22 164 44 173T92 171T148 173V210H0Z" fill="#3A2450"/><path d="M0 190Q38 180 74 185T148 187V210H0Z" fill="#1B1633"/>
<circle cx="74" cy="168" r="30" fill="url(#gl)" opacity=".75"/>
<g fill="#16122B"><path d="M64.5 178V163.5C64.5 156 68.5 152.5 74 152.5S83.5 156 83.5 163.5V178Z"/><path d="M52 176H90L104 173L95 181H88L84 186H64L60 181H52Z"/><rect x="58" y="186" width="32" height="4.5" rx="1"/></g>
<path d="M66.6 162.6H81.4M66.6 164.8H81.4M66.6 167H81.4" stroke="#F3C77A" stroke-width=".7"/><circle cx="74" cy="164.8" r="1.1" fill="#C8372D"/>
<g stroke="#16122B" fill="none" stroke-linecap="round"><path d="M112 188V141" stroke-width="1.7"/><path d="M104.5 139Q104.5 151 112 151T119.5 139" stroke-width="1.7"/></g><path d="M112 130L109.8 142H114.2ZM104.5 133L103 141H106ZM119.5 133L118 141H121Z" fill="#16122B"/><path d="M107.5 157L116.5 166H107.5L116.5 157Z" fill="#16122B"/>
{''.join(diya(14+i*20,203-(3 if i in(0,6) else 1.2 if i in(1,5) else 0),.52) for i in range(7))}</svg>'''
RID='<svg viewBox="0 0 120 26" preserveAspectRatio="none" style="position:absolute;left:0;bottom:0;width:100%;height:13mm"><path d="M0 26V18L12 9L22 15L38 3L50 13L62 7L78 17L92 5L106 14L120 8V26Z" fill="#fff" opacity=".1"/><path d="M0 26V22L20 15L36 21L56 13L74 21L96 14L120 20V26Z" fill="#fff" opacity=".12"/></svg>'
body=''
def ch(i,name,title,inner,k=None,sub='',chips='',n=''):
    global body
    c=COL.get(k,NIGHT); ic=icon(k,21) if k else '<svg viewBox="-60 -60 120 120" width="17mm" height="17mm"><circle r="58" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1.6"/><g stroke="#fff" fill="none" stroke-linecap="round" stroke-width="5"><path d="M0 42V-22"/><path d="M-22 -24Q-22 2 0 2T22 -24"/></g><path d="M0 -44L-7 -20H7ZM-22 -38L-27 -21H-17ZM22 -38L17 -21H27Z" fill="#fff"/></svg>'
    body+=f'<section class="ch @{i}@" id="{i}" style="--c:{c}"><header class="{"big" if k else "sm"}">{RID}<div class="ic">{ic}</div><div class="ht">{f"<p class=no>{n}</p>" if n else ""}<h1>{title}</h1>{f"<p class=su>{sub}</p>" if sub else ""}</div></header>{chips}{inner}</section>'
P=lambda *a: ''.join(f'<p>{q(x)}</p>' for x in a)
steps=lambda a:'<ol class="st">'+''.join(f'<li>{q(re.sub("<[^>]+>","",x))}</li>' for x in a)+'</ol>'
ch('nivedan','निवेदन','निवेदन',P('सूरज ढल चुका हो और रात अभी आई न हो, उस समय को प्रदोष कहते हैं। मान्यता है कि इस घड़ी में शिव जी कैलाश पर आनंद से नृत्य करते हैं और देवता उनकी स्तुति करते हैं। त्रयोदशी की इसी साँझ को प्रदोष व्रत की पूजा होती है।',
 'जिस वार को प्रदोष पड़े, उस दिन उसी वार की कथा पढ़ी जाती है। इस पुस्तक में सातों वार की आठ कथाएँ हैं (शनि प्रदोष की दो)। साथ में पूजा और उद्यापन की विधि, प्रदोष स्तोत्र अर्थ सहित, २०२७ की सभी तारीखें और आरती है।',
 'घटनाएँ और नाम प्रदोष व्रत कथा की प्रचलित परंपरा के हैं। भाषा हमारी अपनी और बिल्कुल सरल है, और कुछ दृश्य तथा संवाद कथा-शैली में विस्तार से लिखे गए हैं। अलग-अलग पुस्तकों में कुछ बातें थोड़ी अलग मिलती हैं।',
 'यह पुस्तक निःशुल्क है। इसे पढ़ें, परिवार को सुनाएँ और दूसरों तक पहुँचाएँ।')+'<p class="sign">ज्योतिष तर्क, लखनऊ</p>')
OV=[G.V[i] for i in range(7)]
gl=''.join(f'<tr><td class="i">{icon(v[1],9,False)}</td><td><b>{v[3]}</b><small>{G.WD[v[0]]} · {v[4]}</small></td><td>{" और ".join(n for _,n in v[5])}</td></tr>' for v in OV)
ch('nazar','सात वार, एक नज़र में','सात वार, एक नज़र में','<table class="gl"><tbody>'+gl+'</tbody></table>'+'<div class="card"><b>व्रत कब से शुरू करें</b><br>परंपरा में सोम प्रदोष या शनि प्रदोष से शुरुआत अच्छी मानी गई है। श्रद्धा से किसी भी त्रयोदशी से शुरू कर सकते हैं।</div>')
SAM=['शुद्ध जल और गंगाजल','दूध, दही, घी, शहद, शक्कर','बेलपत्र और फूल','चंदन और अक्षत','धूप और घी का दीपक','फल और मिठाई का भोग','सफ़ेद वस्त्र या आसन','कपूर और घंटी']
ch('vidhi','व्रत और पूजा की विधि','व्रत और पूजा की विधि','<p class="box big">ॐ नमः शिवाय</p>'+steps(G.RULES)+'<div class="card"><b>सेहत का ध्यान रखें।</b> गर्भवती, बीमार, वृद्ध, मधुमेह या किडनी के रोगी और रोज़ दवा लेने वाले लोग निर्जल व्रत न रखें, और डॉक्टर से पूछकर ही व्रत करें। चक्कर या घबराहट हो तो तुरंत पानी पीकर कुछ खा लें। केवल पूजा और कथा भी पूरी भक्ति है।</div>'
 +'<h2 style="break-before:page">पूजा की सामग्री</h2><ul class="sm2">'+''.join(f'<li>{x}</li>' for x in SAM)+'</ul>'+P('जो वस्तु न मिले, उसके बिना भी पूजा पूरी है। शिव जी को एक लोटा जल और एक बेलपत्र भी प्रिय है।')
 +'<h2>प्रदोष काल कब होता है</h2>'+P('सूर्यास्त से शुरू होकर रात के पाँचवें भाग तक, यानी लगभग दो से पौने तीन घंटे। हर शहर में सूर्यास्त अलग समय पर होता है, इसलिए पूजा का समय भी बदलता है।')
 +'<h2>संकल्प कैसे करें</h2>'+P('हाथ में थोड़ा जल लेकर मन में कहें:')+'<p class="card">हे महादेव, आज मैं आपकी और माता पार्वती की प्रसन्नता के लिए प्रदोष का व्रत रखूँगा / रखूँगी। यह व्रत पूरा करने की शक्ति दीजिए और मेरे परिवार पर कृपा बनाए रखिए।</p>'
 +'<h2>पूजा का क्रम याद रखें</h2><p class="fl"><span>जल</span><span>पंचामृत</span><span>चंदन</span><span>बेलपत्र</span><span>धूप-दीप</span><span>भोग</span><span>कथा</span><span>आरती</span></p>')
st=[]; n=0
for v in OV:
    w,k=v[0],v[1]; ds=[r for r in G.Y if r['d'].weekday()==w]
    for j,(s,name) in enumerate(v[5]):
        n+=1; o=''; first=True; L=[l.strip() for l in G.KA[s] if l.strip()]
        note=[l for l in L if l.startswith('(')]; L=[l for l in L if not l.startswith('(')]; msg=L.pop()
        for l in L:
            if l.startswith('##'): o+=f'<h2>{q(l[2:])}</h2>'
            else: o+=f'<p{" class=first" if first else ""}>{q(l)}</p>'; first=False
        o+=f'<div class="msg"><b>कथा का संदेश</b>{q(msg)}</div>'+''.join(f'<p class="note">{q(x[1:-1])}</p>' for x in note)+f'<p class="end">॥ {v[3]} की कथा सम्पूर्ण ॥</p>'
        chips=f'<p class="chips"><b>२०२७ में</b>'+''.join(f'<span>{dev(G.dm(r["d"]))}</span>' for r in ds)+'</p>' if j==0 else ''
        nm=v[3]+(f' ({"पहली" if j==0 else "दूसरी"} कथा)' if len(v[5])>1 else '')
        ch('k-'+s,nm,v[3],o,k,name,chips,f'{G.WD[w]} · {v[4]}'+(f' · {"पहली" if j==0 else "दूसरी"} कथा' if len(v[5])>1 else '')); st.append(('k-'+s,nm,name,k))
assert n==8
ch('udyapan','उद्यापन की विधि','व्रत के उद्यापन की विधि',P('कई महीनों के व्रत पूरे होने पर धन्यवाद के रूप में जो पूजा की जाती है, उसे उद्यापन कहते हैं।')+steps(G.UDY)+'<div class="card">दान और भोजन अपनी शक्ति के अनुसार करें। उद्यापन के लिए कर्ज़ लेने की आवश्यकता नहीं है।</div>')
ch('stotra','प्रदोष स्तोत्र','प्रदोष स्तोत्र',''.join(f'<div class="sl"><p class="sk">{a}<br>{b}{dev(i)}॥</p><p class="ar">{m}</p></div>' for i,(a,b,m) in enumerate(G.ST,1))+'<p class="note">श्लोक स्कंद पुराण की परंपरा के हैं। अलग-अलग पुस्तकों में कुछ शब्द थोड़े अलग मिलते हैं।</p>',sub='जय देव जगन्नाथ, सरल अर्थ सहित')
D=''.join(f'<tr><td class="i"><i style="background:{COL[G.BY[r["d"].weekday()][1]]}"></i></td><td><b>{G.BY[r["d"].weekday()][3]}</b></td><td>{dev(G.dm(r["d"]))}</td><td>{"कृष्ण" if r["k"] else "शुक्ल"}</td><td>{dev(G.win(r["c"][0]))}</td></tr>' for r in G.Y)
ch('dates','२०२७ की तारीखें','२०२७ के सभी प्रदोष','<table class="dt"><thead><tr><th></th><th>प्रदोष</th><th>तारीख</th><th>पक्ष</th><th>पूजा का समय</th></tr></thead><tbody>'+D+'</tbody></table>',sub='पूजा का समय नई दिल्ली के अनुसार')
a=open(R+'/om-jai-shiv-omkara-aarti.html',encoding='utf8').read(); a=a[a.index('id="bkText"'):]; a=a[:a.index('</div>')]
A_=[re.sub(r'<span class="bk-tag">.*?</span>','',x) for x in re.findall(r'<p class="bk-v[^"]*">(.*?)</p>',a,re.S)]; assert len(A_)>=6
ch('aarti','आरती','ॐ जय शिव ओंकारा','<div class="aarti">'+''.join(f'<p>{x}</p>' for x in A_)+'</div><div class="sl" style="margin-top:6mm;border-top:.2mm solid #E2D3AE;padding-top:3mm"><p class="sk">कर्पूरगौरं करुणावतारं संसारसारं भुजगेन्द्रहारम्।<br>सदा वसन्तं हृदयारविन्दे भवं भवानीसहितं नमामि॥</p><p class="ar">कपूर जैसे उजले, करुणा के अवतार, संसार के सार और नागराज को हार की तरह पहनने वाले शिव जी, जो माता भवानी के साथ सदा हृदय में बसते हैं, उन्हें मैं प्रणाम करता हूँ।</p></div><div class="sl"><p class="sk">ॐ त्र्यम्बकं यजामहे सुगन्धिं पुष्टिवर्धनम्।<br>उर्वारुकमिव बन्धनान्मृत्योर्मुक्षीय माऽमृतात्॥</p><p class="ar">हम तीन नेत्रों वाले शिव जी की पूजा करते हैं, जो जीवन को सुगंध और बल देते हैं। जैसे पका फल अपने आप डंठल से छूट जाता है, वैसे ही वे हमें मृत्यु के बंधन से छुड़ाएँ, अमृत से नहीं।</p></div><p class="end">॥ हर हर महादेव ॥</p>',sub='शिव जी की आरती')
def li(i,n,h='',k=None): return f'<li><a href="#{i}"><span class="ti">{icon(k,8.4,False) if k else "<i></i>"}</span><span class="tt">{n}'+(f'<small>{h}</small>' if h else '')+'</span></a></li>'
T='<ul class="toc">'+li('nivedan','निवेदन')+li('nazar','सात वार, एक नज़र में')+li('vidhi','व्रत और पूजा की विधि')+''.join(li(*x) for x in st)+li('udyapan','उद्यापन की विधि')+li('stotra','प्रदोष स्तोत्र, अर्थ सहित')+li('dates','२०२७ के सभी प्रदोष')+li('aarti','आरती: ॐ जय शिव ओंकारा')+'</ul>'
heads=re.findall(r'<section class="ch @[a-z0-9-]+@" id="([^"]+)"',body); NM=dict([('nivedan','निवेदन'),('nazar','सात वार, एक नज़र में'),('vidhi','व्रत और पूजा की विधि'),('udyapan','उद्यापन की विधि'),('stotra','प्रदोष स्तोत्र'),('dates','२०२७ के प्रदोष'),('aarti','आरती')]+[(i,n) for i,n,_,_ in st])
NP=''.join(f'@page {i}{{@top-left{{content:"{NM[i]}"}}}}#{i}{{page:{i}}}' for i in heads)
css=f'''
@font-face{{font-family:NS;src:url({ff("NotoSerifDevanagari_400Regular")})}}@font-face{{font-family:NS;font-weight:700;src:url({ff("NotoSerifDevanagari_700Bold")})}}@font-face{{font-family:Tiro;src:url({ff("TiroDevanagariHindi_400Regular")})}}
@page{{size:A5;margin:16mm 14mm 16mm;@top-left{{content:"";font:8.2pt NS;color:#6b6478;vertical-align:bottom;padding-bottom:2.4mm}}@top-right{{content:"सम्पूर्ण प्रदोष व्रत कथा";font:8.2pt NS;color:#A17A2B;vertical-align:bottom;padding-bottom:2.4mm}}@bottom-center{{content:counter(page,devanagari);font:9.5pt NS;color:{NIGHT};vertical-align:top;padding-top:3mm}}@bottom-left{{content:"";border-top:.2mm solid #E2D3AE}}@bottom-right{{content:"";border-top:.2mm solid #E2D3AE}}}}
{NP}
@page full{{margin:0;@top-left{{content:none}}@top-right{{content:none}}@bottom-center{{content:none}}@bottom-left{{content:none;border:0}}@bottom-right{{content:none;border:0}}}}
*{{-webkit-print-color-adjust:exact;box-sizing:border-box}} html{{font:11.5pt/1.76 NS;color:#221C2B}} body{{margin:0}} p{{margin:0 0 2.5mm;orphans:2;widows:2}}
.full{{page:full;position:relative;width:148mm;height:209.8mm;overflow:hidden;text-align:center;color:#fff}} .full .in{{position:absolute;left:0;right:0;top:0}} .cover .m{{font:11pt Tiro;color:#F5D79A;margin:41mm 0 0}} .cover h1{{font:400 38pt/1.22 Tiro;margin:3mm 0 0;color:#FFF6E0}} .cover .s{{font-size:12.5pt;margin:2.5mm 0 0;color:#FCE3BE}} .cover .b{{position:absolute;left:0;right:0;bottom:0}} 
.back{{background:linear-gradient(#141A3D,#31306A 60%,#5b3a68)}} .back .in{{top:58mm}} .back h2{{font:400 20pt/1.4 Tiro;color:#FFF1D0;margin:6mm 14mm 4mm}} .back p{{font-size:11pt;margin:0 18mm 3mm;color:#E9E2F2}} .back .u{{font:15pt NS;color:#F5D79A;margin-top:8mm}}
.ch{{break-before:page}} header{{position:relative;overflow:hidden;background:var(--c);border-radius:4mm;color:#fff;display:flex;align-items:center;gap:6mm;margin:0 0 4.5mm;break-inside:avoid}} header.big{{padding:7mm 7mm 8mm}} header.sm{{padding:5mm 7mm 5.5mm}} header .ic{{line-height:0;position:relative}} header .ht{{position:relative;flex:1}} header h1{{font:400 24pt/1.25 Tiro;margin:0}} header.sm h1{{font-size:20pt}} header .no{{font-size:9pt;line-height:1.4;margin:0 0 .6mm;opacity:.88}} header .su{{font-size:11.5pt;line-height:1.45;margin:.8mm 0 0;color:#FFE9BF}}
.chips{{display:flex;flex-wrap:wrap;gap:1.6mm;align-items:center;font-size:9.4pt;line-height:1.3;margin:0 0 4mm}} .chips b{{color:var(--c);margin-right:1mm}} .chips span{{border:.3mm solid var(--c);color:var(--c);border-radius:3mm;padding:.6mm 2.6mm}}
h2{{font:400 14.5pt/1.4 Tiro;color:var(--c);margin:4.6mm 0 1.4mm;break-after:avoid}} .chips+h2,header+h2{{margin-top:1mm}} 
.msg{{background:color-mix(in srgb,var(--c) 9%,#fff);border-left:1.2mm solid var(--c);border-radius:0 2.5mm 2.5mm 0;padding:3mm 4.5mm 3.2mm;margin:4mm 0 3.5mm;break-inside:avoid;font-size:11.8pt}} .msg b{{display:block;color:var(--c);font-size:9.6pt;line-height:1.5;margin-bottom:.6mm}}
.fl{{display:flex;flex-wrap:wrap;gap:2mm}} .fl span{{background:{NIGHT};color:#fff;border-radius:3.5mm;padding:.7mm 3.4mm;font-size:10.4pt}}
.note{{font-size:9.3pt;line-height:1.6;color:#5a5366;margin:3mm 0 0;break-inside:avoid}} .end{{text-align:center;color:var(--c);font-weight:700;font-size:10.4pt;margin:4.5mm 0 0;break-before:avoid}} .sign{{text-align:right;font-weight:700;color:{NIGHT};margin-top:5mm}}
.card{{background:#FFF6E3;border:.3mm solid {GOLD};border-radius:2.5mm;padding:3mm 4.5mm;margin:3.5mm 0 0;break-inside:avoid;font-size:10.6pt;line-height:1.68}} .box.big{{text-align:center;font:19pt Tiro;color:{NIGHT};margin:0 0 3mm}}
.st{{list-style:none;margin:0;padding:0;counter-reset:s}} .st li{{counter-increment:s;position:relative;padding:0 0 2.6mm 11mm;line-height:1.68;break-inside:avoid}} .st li::before{{content:counter(s,devanagari);position:absolute;left:0;top:.6mm;width:7mm;height:7mm;border-radius:50%;background:{NIGHT};color:#fff;font:700 10.5pt/7mm NS;text-align:center}}
.sm2{{columns:2;column-gap:6mm;list-style:none;margin:0 0 2.5mm;padding:0;font-size:10.8pt}} .sm2 li{{padding-left:5mm;position:relative;line-height:1.75;break-inside:avoid}} .sm2 li::before{{content:"";position:absolute;left:0;top:2.2mm;width:2.4mm;height:2.4mm;border-radius:50%;background:{GOLD}}}
table{{width:100%;border-collapse:collapse}} tr{{break-inside:avoid}} .gl td{{border-bottom:.2mm solid #E6DAF0;padding:2mm 1.5mm;vertical-align:middle;font-size:10.4pt;line-height:1.45}} .gl .i{{width:12mm;line-height:0}} .gl b{{font:400 13pt Tiro;display:block;color:#221C2B}} .gl small{{font-size:8.6pt;color:#6b6478}} .gl td:nth-child(2){{width:42mm}}
.dt{{font-size:9.2pt;line-height:1.35}} .dt th{{text-align:left;color:#fff;background:{NIGHT};padding:1.2mm 1.4mm;font-size:8.8pt}} .dt th:first-child{{border-radius:2mm 0 0 0}} .dt th:last-child{{border-radius:0 2mm 0 0}} .dt td{{padding:1.02mm 1.4mm;border-bottom:.2mm solid #E8E2EE}} .dt tr:nth-child(even) td{{background:#FAF7FC}} .dt .i{{width:5mm}} .dt i{{display:block;width:2.8mm;height:2.8mm;border-radius:50%}}
.sl{{break-inside:avoid;border-bottom:.2mm solid #E2D3AE;padding:0 0 2.2mm;margin:0 0 2.8mm}} .sk{{text-align:center;font:13.4pt/1.6 Tiro;color:{NIGHT};margin:0 0 .8mm}} .ar{{font-size:10.3pt;line-height:1.62;margin:0;text-align:center;color:#40394c}}
.aarti p{{text-align:center;font-size:10.8pt;line-height:1.6;margin-bottom:2.2mm;break-inside:avoid}}
.toc{{list-style:none;margin:0;padding:0}} .toc a{{display:flex;align-items:center;gap:3.5mm;color:#221C2B;text-decoration:none;border-bottom:.2mm solid #EAE2F0;padding:.75mm 0;min-height:7.4mm;line-height:1.3;font-size:10.8pt}} .toc .ti{{width:9mm;line-height:0;text-align:center}} .toc .ti i{{display:inline-block;width:2.4mm;height:2.4mm;border-radius:50%;background:{GOLD}}} .toc .tt{{flex:1}} .toc small{{display:block;font-size:8.6pt;color:#6b6478}} .toc a::after{{content:attr(data-p);color:{NIGHT};font-weight:700}}
.t1 p,.t1 li{{font-size:11.2pt;line-height:1.66;margin-bottom:2mm}} .t2 p,.t2 li{{font-size:11pt;line-height:1.57;margin-bottom:1.6mm}} .t1 h2{{margin:3.6mm 0 1mm;font-size:14pt}} .t2 h2{{margin:2.7mm 0 .7mm;font-size:13.4pt}} .t1 header.big{{padding:5.5mm 7mm 6.5mm;margin-bottom:3.5mm}} .t2 header.big{{padding:4mm 7mm 5mm;margin-bottom:3mm}} .t1 .msg,.t2 .msg{{margin:3mm 0 2.4mm;padding:2.2mm 4.5mm 2.4mm;font-size:11.2pt;line-height:1.6}} .t2 .chips{{margin-bottom:2.4mm}}
.t1 header .no,.t2 header .no{{font-size:9pt;line-height:1.4;margin:0 0 .6mm}} .t1 header .su,.t2 header .su{{font-size:11.5pt;line-height:1.45;margin:.8mm 0 0}} .t1 .note,.t2 .note{{font-size:9.2pt;line-height:1.5;margin:2mm 0 0}} .t1 .end,.t2 .end{{font-size:10.2pt;margin:2.6mm 0 0}} .t1 .chips,.t2 .chips{{font-size:9.4pt;line-height:1.3}}
.t1 .st li,.t2 .st li{{padding-bottom:1mm}} .t1 .sm2 li,.t2 .sm2 li{{line-height:1.6;margin:0}} .t1 .box.big,.t2 .box.big{{font-size:17pt;margin-bottom:1.6mm}} .t1 .card,.t2 .card{{font-size:10.2pt;line-height:1.55;margin-top:2mm;padding:2.2mm 4mm}}
.t1 .aarti p,.t2 .aarti p{{font-size:10.4pt;line-height:1.48;margin-bottom:1.35mm}} .t1 header.sm,.t2 header.sm{{padding:3.4mm 6mm 4mm;margin-bottom:3mm}} .t1 .dt td{{padding:.72mm 1.4mm}} .t2 .dt td{{padding:.5mm 1.4mm}} .t2 .dt{{font-size:9pt;line-height:1.3}}
h2{{padding-top:1.5mm;margin-top:3.1mm}} .ch p,.st li{{padding-top:.7mm}} .t1 h2{{margin-top:2.3mm}} .ch.t2 h2{{padding-top:1.1mm;margin:1.1mm 0 .4mm}} .chips+h2,header+h2{{margin-top:0}} .ch p{{margin-bottom:1.8mm}} .t1 p{{margin-bottom:1.35mm}} .ch.t2 p{{padding-top:.45mm;margin-bottom:.8mm;line-height:1.56}} .ch header p,.ch .chips,.ch .sk,.ch .ar,.ch .fl{{padding-top:0}} .msg b{{margin-bottom:.3mm}} .ch.t2 header p,.ch.t2 .chips,.ch.t2 .sk,.ch.t2 .ar{{padding-top:0}}
@page toc{{@top-left{{content:"विषय-सूची"}}}} #toc{{page:toc}}
'''
TI='सम्पूर्ण प्रदोष व्रत कथा'
doc=f'''<!doctype html><html lang="hi"><head><meta charset="utf-8"><title>{TI}</title><style>{css}</style></head><body><section class="full cover">{cover_svg()}<div class="in"><p class="m">॥ ॐ नमः शिवाय ॥</p><h1>सम्पूर्ण प्रदोष<br>व्रत कथा</h1><p class="s">सातों वार की कथाएँ, सरल हिंदी में</p></div></section>
<section class="ch" id="toc" style="--c:{NIGHT}"><header class="sm">{RID}<div class="ht"><h1>विषय-सूची</h1></div></header>{T}</section>{body}
<section class="full back ch" style="page:full"><div class="in"><svg viewBox="0 0 60 30" width="34mm"><path d="M8 4A23 23 0 0 0 52 4A25 25 0 0 1 8 4Z" fill="#FFF1C9"/></svg><h2>साँझ का एक दीपक,<br>शिव जी के नाम</h2><p>प्रदोष की तारीख और अपने शहर का पूजा समय, एकादशी और संकष्टी की पुस्तकें, पंचांग और मुफ़्त कुंडली, सब हमारी वेबसाइट पर।</p><p class="u">jyotishtark.in</p><p>ज्योतिष तर्क, लखनऊ</p></div></section></body></html>'''
JS="const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage();await p.goto('file:///tmp/prbook.html');await p.evaluate(()=>document.fonts.ready);await p.pdf({path:'/tmp/prbook.pdf',preferCSSPageSize:true,printBackground:true,outline:true,tagged:true});await b.close()})()"
pg={}; lev={}; WANT={**{i:2 for i,_,_,_ in st},'dates':1,'vidhi':2}
for _ in range(7):   # a section that spills a little is set tighter; page numbers are filled in
    x=re.sub(r'@([a-z0-9-]+)@',lambda m:('t%d'%lev[m[1]]) if lev.get(m[1]) else '',doc.replace('@page','\x00')).replace('\x00','@page')
    x=re.sub(r'<a href="#([a-z-]+)">',lambda m:f'<a href="#{m[1]}" data-p="{dev(pg.get(m[1],""))}">',x); open('/tmp/prbook.html','w',encoding='utf8').write(x); subprocess.run(['node','-e',JS],check=True)
    r=PdfReader('/tmp/prbook.pdf'); new={k.lstrip('/'):r.get_destination_page_number(v)+1 for k,v in r.named_destinations.items()}; O=sorted(new.values())+[len(r.pages)]
    again=False
    for i,k in WANT.items():
        if min(o for o in O if o>new[i])-new[i]>k and lev.get(i,0)<2: lev[i]=lev.get(i,0)+1; again=True
    if new==pg and not again: break
    pg=new
print(lev,{i:min(o for o in O if o>pg[i])-pg[i] for i in WANT})
assert set(NM)<=set(pg)
w=PdfWriter(clone_from='/tmp/prbook.pdf'); w.add_metadata({'/Title':TI,'/Author':'ज्योतिष तर्क','/Subject':'सातों वार की प्रदोष व्रत कथाएँ, सरल हिंदी में'}); w.compress_identical_objects(); w.write(OUT)
subprocess.run(['pdftoppm','-r','110','-f','1','-l','1','-singlefile','-png',OUT,'/tmp/prcover'],check=True)
from PIL import Image
im=Image.open('/tmp/prcover.png').convert('RGB'); im.resize((420,round(420*im.height/im.width)),Image.LANCZOS).save(R+'/images/pradosh-book.webp',quality=88)
print(len(r.pages),'pages',os.path.getsize(OUT))
