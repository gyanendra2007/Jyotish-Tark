from ext import *
import html,os
FIX=[('सर्विद्या','सर्वविद्या'),('सर्वाहनवाहना','सर्ववाहनवाहना'),('सर्विध','सर्वविध'),('अथर्वेद','अथर्ववेद'),('पूर्वत्','पूर्ववत्'),('सर्व्यापिनी','सर्वव्यापिनी'),('धूर्ता','धूर्तता')]
def F(s):
    s=fix(s); s=re.sub(r'(ां|ूं|ीं)\1+',r'\1',s)
    return s
used=set()
def out(spans):
    # neighbouring spans of one look are joined
    R=[]
    for t,b,c in spans:
        k='n' if c==0x800000 and b else 'b' if b else ''
        if R and (R[-1][0]==k or not t.strip()): R[-1][1]+=t
        else: R.append([k,t])
    h=''
    for k,t in R:
        t=F(t)
        for a,b in FIX:
            if a in t and b not in t: t=t.replace(a,b); used.add(a)
        t=html.escape(re.sub(r'\s+',' ',t),quote=False)
        h+=t if not k else f'<b>{t}</b>' if k=='b' else f'<i>{t}</i>'
    return h.strip()
S=[];cur=None;last=None
for i in range(3,69):
    prev=None; first=True
    for y,r in lines(D[i]):
        if y<45 or y>548: continue
        x0,x1=r[0][1],r[-1][2]; sz=max(s[4] for s in r); col=r[0][5]; bold=all(s[6] for s in r if s[3].strip()); sp=[(s[3],s[6],s[5]) for s in r]
        cen=x0>50 and abs((x0-43)-(378-x1))<8 and x1<374
        kind='H' if sz>11.5 and bold else 'f' if sz<8.6 else 'v' if col==0x7a0000 and bold else 's' if col==0x7a1f00 and bold else 'h' if bold and col==0x800000 and cen else 'c' if cen else 'p'
        gap=y-prev[0] if prev else 99
        if kind=='H':
            if last and last['k']=='H' and gap<20: last['s']+=[(' ',True,col)]+sp
            else: cur=[]; S.append(cur); last={'k':'H','s':sp,'x1':x1}; cur.append(last)
        else:
            same=last and last['k']==kind and gap<16.4 and prev
            if kind in 'hs' and same and kind=='h': same=False
            body=[z for z in (cur or []) if z['k']=='p']
            if first and kind=='p' and body and x0<45 and body[-1]['x1']>370 and not first is None and cur[-1]['k'] in 'pf': tgt=body[-1]; same=True
            else: tgt=last
            if same:
                e=tgt['s'][-1][0]; tgt['s']+=([] if e.rstrip().endswith('-') else [(' ',tgt['s'][-1][1],tgt['s'][-1][2])])+sp; tgt['x1']=x1; last=tgt
            else: last={'k':kind,'s':sp,'x1':x1}; cur.append(last)
        prev=(y,); first=False
J=[[out(s[0]['s']).replace('<i>','').replace('</i>',''),[[z['k'],out(z['s'])] for z in s[1:]]] for s in S]
print(len(J),[j[0] for j in J]); print('fixes used',len(used),'of',len(FIX))
json.dump(J,open('path.json','w',encoding='utf8'),ensure_ascii=False,separators=(',',':')); print(os.path.getsize('path.json')//1024,'KB')
# every letter of the PDF is there, in a multiset sense, except the page headers and numbers
K=lambda s: re.sub(r'[\s\u200b\u200c\u200d]+','',unicodedata.normalize('NFC',F(s)))
allj=K(''.join(html.unescape(re.sub(r'<[^>]+>','',a+''.join(x[1] for x in b))) for a,b in J)); ref=''
for i in range(3,69):
    t=subprocess.run(['pdftotext','-raw','-f',str(i+1),'-l',str(i+1),'d0.pdf','-'],capture_output=True,text=True).stdout.replace('\f','').strip().split('\n')
    t=[l for l in t if not re.match(r'^\s*॥\s*[०-९]+\s*॥\s*$',l) or l!=t[-1]]; ref+=''.join(l for l in t if not re.match(r'^॥ श्री+दुर्गासप्तशती ॥|^ज्योतिष Tark',l))
ref=K(ref)
from collections import Counter
x=Counter(allj);x.subtract(Counter(ref)); print(len(allj),len(ref),{k:v for k,v in x.items() if v})
for z in J[[k for k,j in enumerate(J) if 'पहला' in j[0]][0]][1][:9]: print(z)
