#!/usr/bin/env python3
"""PDF card of the right prayer book on every prayer page. Run after pdf.py; safe to run again."""
import re,os,sys
H=os.path.dirname(os.path.abspath(__file__)); R=os.path.normpath(H+'/../..'); sys.path.insert(0,H); from data import B
os.chdir(R); from pypdf import PdfReader
P={'sundarkand':'sundarkand'}
for k in B:
    for f,*_ in B[k].get('ch',[]):
        if f[0]!='=': P.setdefault(f,k)
for f,_ in B['aarti']['a']: P.setdefault(f,'aarti')
for f,k in P.items():
    c=B[k]; pdf=c['pdf']+'.pdf'; h=c['t']+' PDF'; n=len(PdfReader(pdf).pages); kb=round(os.path.getsize(pdf)/1024); p=f'{c["s"]}। बड़े अक्षरों में, साथ में पाठ की विधि। मोबाइल में रखें या छपवा लें।'
    t=open(f+'.html',encoding='utf8').read(); t=re.sub(r'<section class="rs-sec no-print" id="paBook"[^>]*>.*?</section>\s*','',t,flags=re.S)
    old='class="rs-page' not in t
    card=f'<section class="rs-sec no-print" id="paBook"{" style=\'margin:40px 0\'" if old else ""}><h2{" style=\'font-size:1.6rem;margin-bottom:14px\'" if old else ""}>{h}</h2><div style="display:flex;gap:18px;align-items:flex-start;flex-wrap:wrap"><a href="{pdf}" target="_blank" rel="noopener"><img src="images/{k}-paath-book.webp" width="140" height="199" alt="{h} का आवरण" loading="lazy" style="width:140px;height:auto;display:block;border-radius:6px"></a><div style="flex:1;min-width:220px"><p style="margin-top:0">{p}</p><div class="rs-cta-row" style="margin-top:14px;display:flex;gap:12px;flex-wrap:wrap"><a class="rs-btn solid"{" style=\'background:#C2410C;color:#fff;padding:12px 18px;border-radius:8px;font-weight:700\'" if old else ""} href="{pdf}" download="{pdf[:-4]}_Jyotish_Tark.pdf">PDF डाउनलोड करें (मुफ़्त, {n} पेज, {kb} KB)</a><a class="rs-btn line"{" style=\'text-decoration:underline;padding:12px 4px;font-weight:700\'" if old else ""} href="{pdf}" target="_blank" rel="noopener">खोलकर पढ़ें</a></div></div></div></section>'
    m=re.search(r'<section class="rs-sec" id="(?:bhav|arth|kaise|vidhi)"',t) or re.search(r'<section class="mt-16 pt-10 border-t',t)
    if not m: print('no place',f); continue
    open(f+'.html','w',encoding='utf8').write(t[:m.start()]+card+'\n\n    '+t[m.start():])
print(len(P),'cards')
