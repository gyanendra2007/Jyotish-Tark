#!/usr/bin/env python3
"""Eight prayer books in the look of the chalisa series. usage: NODE_PATH=... python3 tools/paath/pdf.py <fonts folder> [sundarkand ...]; then pages.py"""
import re,os,sys,importlib.util as iu
H=os.path.dirname(os.path.abspath(__file__)); R=os.path.normpath(H+'/../..')
sys.path=[R+'/tools/stotra']+[x for x in sys.path if os.path.abspath(x or '.')!=H]; import pages as _pg   # the helpers of tools/stotra, not our own pages.py
exec(open(R+'/tools/chalisa/pdf.py',encoding='utf8').read().split("\nif __name__=='__main__':")[0].replace("H=os.path.dirname(os.path.abspath(__file__))","H=R+'/tools/chalisa'"))
sp=iu.spec_from_file_location('paath_data',R+'/tools/paath/data.py'); pd=iu.module_from_spec(sp); sp.loader.exec_module(pd); import data as cd
s_=open(R+'/tools/satya-hanuman/pdf.py',encoding='utf8').read()
for k in ('dhwaj','parvat'): exec(re.search(r"^SIGN\['"+k+r"'\]=.*$",s_,re.M)[0])
medal=lambda x,c:'<circle r="37" fill="#FFF0C8"/><circle r="37" fill="none" stroke="#E2A332" stroke-width="1.8"/>'+rays(28,39.5,48,1.9,'#FFE9A6',.85)+f'<g transform="scale({.58 if c else .6})">{x}</g>'
sig=lambda n,c,back='#FFF0C8':SIGN[n].replace('#fff',c).replace('CC',back)
waves=''.join(f'<path d="M-46 {y}q5.75 -5 11.5 0t11.5 0t11.5 0t11.5 0t11.5 0t11.5 0t11.5 0t11.5 0V52H-46Z" fill="{c}"/>' for y,c in ((30,'#2F7F9A'),(37,'#1F6480'),(44,'#144A63')))
lanka='<path d="M-44 31V14H-38V6L-34 0L-30 6V14H-24V2L-19 -6L-14 2V31ZM14 31V2L19 -6L24 2V14H30V6L34 0L38 6V14H44V31Z" fill="#8C5A12"/>'+''.join(f'<rect x="{x}" y="{y}" width="3" height="5" rx="1.5" fill="#FFE9A6"/>' for x,y in ((-35.5,9),(-20.5,6),(-20.5,17),(17.5,6),(17.5,17),(32.5,9)))
orbit='<circle r="13" fill="url(#gd)"/>'+rays(16,14.5,20,1.6,'#FFE9A6')+''.join(f'<ellipse rx="{a}" ry="{a*.94}" fill="none" stroke="#FFE9A6" stroke-opacity=".55" stroke-width=".6"/>' for a in (27,37,47))+''.join(f'<circle cx="{r*__import__("math").cos(t):.1f}" cy="{r*.94*__import__("math").sin(t):.1f}" r="{q}" fill="{c}" stroke="#fff" stroke-opacity=".6" stroke-width=".5"/>' for r,t,q,c in ((27,.5,4.4,'#F4F6FA'),(27,3.4,4.6,'#D2422F'),(37,2.1,4.2,'#3FA06A'),(37,5.2,6,'#F0B93F'),(47,1.25,4.6,'#FDE6F0'),(47,2.95,5.4,'#4A4AA0'),(47,4.35,4.4,'#6B6470'),(47,6.0,4.4,'#A9713A')))
fl=lambda x,y,s:f'<g transform="translate({x} {y}) scale({s})"><circle cy="-8" r="13" fill="url(#gl)"/><path d="M0 -20C5 -12 5.4 -6 0 -2C-5.4 -6 -5 -12 0 -20Z" fill="#FFF3C0"/><path d="M0 -14C2.6 -10 2.6 -6 0 -3.4C-2.6 -6 -2.6 -10 0 -14Z" fill="#F08A32"/></g>'
lamp='<path d="M-40 8H40C37 24 20 31 0 31S-37 24 -40 8Z" fill="url(#gv)" stroke="#7A4A10" stroke-width=".7"/><ellipse cy="8" rx="40" ry="6" fill="#8A4A10"/><ellipse cy="7" rx="36" ry="4" fill="#C98A2A"/><path d="M-5 30H5L7 41H-7ZM-20 41H20L24 47H-24Z" fill="url(#gv)" stroke="#7A4A10" stroke-width=".6"/><path d="M-32 14Q0 26 32 14" stroke="#8C2430" stroke-width="1.8" fill="none"/>'+''.join(fl(x,y,s) for x,y,s in ((-30,7,1.05),(-15.5,9,1.25),(0,10,1.5),(15.5,9,1.25),(30,7,1.05)))
manj='<path d="M-17 -6C-14 -34 14 -34 17 -6" stroke="#A3242E" stroke-width="2.6" fill="none"/><path d="M0 -27C-3 -36 -8 -36 -7 -44M0 -27C3 -36 8 -36 7 -44" stroke="#A3242E" stroke-width="2" fill="none"/>'+''.join(f'<g transform="translate({x} 8)"><circle r="19" fill="url(#gd)" stroke="#8A5312" stroke-width=".8"/><circle r="14.5" fill="none" stroke="#8A5312" stroke-width=".5" opacity=".7"/><circle r="7" fill="url(#gv)" stroke="#8A5312" stroke-width=".6"/><circle r="1.6" fill="#6E3D0C"/></g>' for x in (-21,21))+lotus(0,49,.56)
durv='<g transform="translate(0 40) scale(.36)">'+sig('durva','#5FA35F')+'</g>'
EB=dict(sundarkand='<circle cy="-8" r="30" fill="#FFF0C2"/>'+lanka+waves+f'<g transform="translate(0 -10) scale(.62)">{sig("gada","#B5431B")}</g>',hanuman=medal(sig('gada','#A8361C'),1),ganesh='<g transform="translate(0 -4)">'+medal(sig('modak','#B5562A'),1)+'</g>'+durv,shiv='<circle r="36" fill="#F2F7FA" opacity=".92"/><circle r="36" fill="none" stroke="#E2A332" stroke-width="1.6"/><g transform="scale(.94)">'+trisul(.9)+'</g><path d="M19 -21A11 11 0 1 0 25 -6A13 13 0 0 1 19 -21Z" fill="#5E8FB0" transform="translate(3 3) scale(.7)"/>',devi='<g transform="translate(0 -6) scale(.82)">'+pot+leaf+'</g>'+lotus(0,50,.8),navagrah=orbit,aarti=lamp,bhajan=manj)
def book(k):
    c=pd.B[k]; M=c['c']; b=Bk(c['t'],M,E1 if k in('shiv','navagrah','bhajan') else E3); old=b.css; b.maxlev=4; b.thin=250
    b.css=lambda:old()+'''
.ch.cha .sk{font:13.4pt/1.58 Tiro;color:#2b1c10} .cha .sl{border:0;margin:0 0 1.4mm;padding:1mm 0 0} .cha .sl.d{margin:1.6mm 0 2.6mm} .cha .sl.d .sk{color:var(--c)} .cha .ln{margin:0;padding:.7mm 0 0!important;text-align:center;font:13pt/1.5 Tiro;color:#2b1c10;break-inside:avoid} .cha .bb{margin:0 0 3.4mm;padding:.8mm 0 0;text-align:left;font:12.2pt/1.62 Tiro;color:#2b1c10;break-inside:avoid} .cha .bb p{margin:0 auto!important;width:fit-content;font:inherit!important;padding:0!important} .ch.t1.cha .ln{font-size:12.7pt;line-height:1.45} .ch.t2.cha .ln{font-size:12.3pt;line-height:1.41} .ch.t1.cha .sl.d,.ch.t2.cha .sl.d{margin:.9mm 0 1.6mm} .ch.t1.cha .bb{font-size:11.8pt;line-height:1.54;margin-bottom:2.4mm} .ch.t2.cha .bb{font-size:11.4pt;line-height:1.48;margin-bottom:1.8mm} .cha .bn{color:var(--c);font-weight:700}
.pl .sl{border:0;margin:0 0 3mm;padding:.8mm 0 0} .pl .sk{font-size:12.8pt;line-height:1.62;color:#2b1c10} .pl .gh{text-align:center;color:var(--c);font-weight:700;margin:2.4mm 0 .3mm!important;break-after:avoid}
.ch.t1.pl .sl{margin-bottom:2.2mm} .ch.t2.pl .sk{font-size:12.4pt;line-height:1.54} .ch.t2.pl .sl{margin-bottom:1.6mm} .ch.t3.pl .sk{font-size:12pt;line-height:1.48} .ch.t3.pl .sl{margin-bottom:1.1mm} .ch.t4.pl .sk{font-size:11.6pt;line-height:1.42} .ch.t4.pl .sl{margin-bottom:.7mm}
.bv{margin:3mm 0 0!important;padding:2.2mm 4mm!important;background:#FFF6E3;border:.25mm solid #E5C98F;border-radius:2mm;font-size:10.8pt!important;line-height:1.55!important;break-inside:avoid}
.vd{width:100%;font-size:10.8pt;line-height:1.55;margin:0 0 3mm} .vd td{padding:1.6mm;border-bottom:.2mm solid #EADFE2;vertical-align:top} .vd td:first-child{color:var(--c);font-weight:700;width:29mm}
.ch .aarti p{font-size:12.2pt;line-height:1.56} .ch.t1 .aarti p{font-size:11.6pt;line-height:1.52} .ch.t2 .aarti p{font-size:11pt;line-height:1.48} .ch.t3 .aarti p{font-size:10.6pt;line-height:1.42;margin-bottom:1mm;padding-top:.3mm} .ch.t4 .aarti p{font-size:10pt;line-height:1.36;margin-bottom:.7mm}'''+('' if len(c.get('ch',[1]*11))+len(c.get('a',[]))>12 else '''
.toc a{min-height:'''+('11.4mm;padding:.5mm 0;' if k in('sundarkand','bhajan') else '12.5mm;padding:1.2mm 0;')+'''font-size:13pt;line-height:1.4} .toc small{font-size:10pt} .toc .ti{width:12mm}''')
    b.wide=[('cha',r's\d+|h\d+'),('pl',r'c\d+')]
    st=c.get('st') or ['स्नान करके साफ़ आसन पर पूर्व या उत्तर की ओर मुख करके बैठें।','दीपक जलाएँ, गणेश जी को प्रणाम करें और ऊपर लिखा मंत्र ११ बार जपें।','सब कुछ एक साथ पढ़ना ज़रूरी नहीं। रोज़ एक पाठ चुनें और उसे साफ़ उच्चारण से, आराम से पढ़ें।','अंत में आरती करें और प्रसाद बाँटें।']
    if k=='aarti': st=['थाली में दीपक, फूल, अक्षत और जल रखें। कपूर हो तो वह भी जलाएँ।','पहले गणेश जी की आरती करें, फिर उस देवता की, जिनकी पूजा है।','थाली को धीरे-धीरे, गोल घुमाते हुए सब मिलकर गाएँ।','आरती के बाद दीपक की लौ पर हाथ फेरकर माथे से लगाएँ और प्रसाद बाँटें।']
    b.ch('vidhi','पाठ की विधि' if k!='aarti' else 'आरती की विधि','पाठ की विधि' if k!='aarti' else 'आरती की विधि',f'<p class="box big">{c["m"]}</p><table class="vd"><tr><td>कब पढ़ें</td><td>{c["when"]}</td></tr></table>'+steps(st)+f'<div class="card"><b>ध्यान रखें।</b> {"दीपक और कपूर को बच्चों और कपड़ों से दूर रखें।" if k=="aarti" else pd.NOTE}</div>','kalash',pages=1)
    if k=='sundarkand':
        s=open(R+'/sundarkand.html',encoding='utf8').read(); i=s.index('id="bkText"'); V=re.findall(r'<p class="bk-v([^"]*)">(?:<span class="bk-tag">(.*?)</span>)?(.*?)</p>',s[i:s.index('</div>',i)],re.S)[:-1]; o='';j=0;n0=1
        for cl,tag,v in V:
            v=v.translate(str.maketrans('0123456789','०१२३४५६७८९'))
            o+=f'<div class="sl d"><p class="sk">{v}</p></div>' if tag else ''.join(f'<p class="ln">{x}</p>' for x in v.split('<br>'))
            m=re.search(r'॥([०-९]+)(?:\(ख\))?॥',v) if tag in('दोहा','सोरठा') else None
            if m and int(m[1])==pd.SK[j][1] and '(क)' not in v.split('<br>')[-1]:
                t,e,sg=pd.SK[j]; b.ch(f's{j+1}',t,t,o+('<p class="end">॥ श्री सुंदरकांड सम्पूर्ण ॥</p>' if e==60 else ''),sg,M,dev(f'दोहा {n0} से {e}'),dev(f'भाग {j+1}'),tsub=dev(f'दोहा {n0} से {e}'),story=True); o='';j+=1;n0=e+1
        assert j==len(pd.SK) and not o,(j,o[:80])
    for j,(f,t,su,sg,bh) in enumerate(c.get('ch',[])):
        W=[br(x) for x in getattr(cd,f[1:]).split('\n\n')] if f[0]=='=' else body(f); hin=k=='hanuman'; o=''
        if f=='surya-ashtakam': W=[x for x in W if 'ॐ सूर्याय' not in x and 'तं सूर्यं' in x or 'नमस्तुभ्यं' in x or 'पठेन्नित्यं' in x]
        W=[re.sub(r'<br>\s*॥?\s*इति (?:श्री|अङ्गारक).*?$','',x,flags=re.S) for x in W if not re.match(r'॥?\s*इति श्री',x)]
        if hin and f=='sankat-mochan-hanumanashtak':
            G=[];cur=[]
            for x in W:
                cur.append(x if 'लाल देह' in x or 'जयति' in x else x.replace('<br>',' '))
                if '॥' in x: G.append('<br>'.join(cur)); cur=[]
            W=G+cur
        for x in W:
            h=re.match(r'(?:>|&gt;)\s*([^|<]+)\|[^<]*<br>',x) or re.match(r'([०-९]\. [^<(]+)\s*\([^)]*\)<br>',x) or re.match(r'(समापन श्लोक[^<]*)<br>',x)
            if h: o+=f'<p class="gh">{h[1].strip()}</p>'; x=x[h.end():]
            x=re.sub(r'^[^\n<]*Shri|^\s+','',x)
            o+=f'<div class="bb"><p>{x}</p></div>' if hin and f!='bajrang-baan' else sl(two(x.replace('<br>','\n')).replace('\n','<br>') if not hin else x)
        o+=f'<p class="end">॥ {t} ॥</p>'+(f'<p class="bv"><b>भाव:</b> {bh}</p>' if bh else '')
        b.ch(f'h{j}' if hin else f'c{j}',t,t,o,sg,M,su,tsub=su,pages=1 if len(re.sub("<[^>]+>","",o))<1750 and f[1:]!='ACHYUT' else None)
    # nothing may be lost: every verse of the page has to be in the book
    L_=lambda x:re.sub('[^\u0904-\u0939\u093e-\u094d]','',re.sub('<[^>]+>','',x)); BB=L_(b.body)
    for f,*_ in c.get('ch',[]):
        if f[0]!='=':
            for x in body(f):
                for y in x.split('<br>'):
                    if L_(y) and L_(y) not in BB and not re.search('इति (श्री|अङ्गारक)|^ॐ [^ ]+ नमः$',y): print('\n  NOT IN BOOK',f,y[:70])
    for j,(f,t) in enumerate(c.get('a') or [('hanuman-ji-ki-aarti','आरती कीजै हनुमान लला की')]): b.ch(f'a{j}',t if k=='aarti' else f'आरती: {t}',t,'<div class="aarti">'+''.join(f'<p>{x}</p>' for x in body(f))+'</div>',c['sg'],M,'आरती',tsub='' if k=='aarti' else 'आरती',pages=1)
    b.build(f'{R}/{c["pdf"]}.pdf',arch_cover(c['sky'],EB[k],len(k)*5+1),f'<p class="m">॥ {c["m"]} ॥</p><h1{" style=font-size:30pt" if len(c["t"])>19 else ""}>{c["t"]}</h1><p class="s">{c["s"]}</p>',f'<div>{icon(c["sg"],M,26)}</div><h2>{c["q"]}</h2><p>तेरह चालीसा, सातों वार की व्रत कथा, सत्यनारायण कथा, एकादशी और प्रदोष की मुफ़्त पुस्तकें, पंचांग और मुफ़्त कुंडली, सब हमारी वेबसाइट पर।</p>',f'linear-gradient({c["sky"][0]},{c["sky"][1]} 70%,{M})',f'{R}/images/{k}-paath-book.webp')
if __name__=='__main__':
    for k in sys.argv[2:] or pd.B: print(k,end=' ',flush=True); book(k)
