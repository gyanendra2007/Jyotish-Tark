#!/usr/bin/env python3
"""PDF card on the twelve chalisa pages. Run from anywhere after pdf.py; safe to run again. Then tools/stotra/shelf.py."""
import re,os,sys
H=os.path.dirname(os.path.abspath(__file__)); R=os.path.normpath(H+'/../..'); sys.path.insert(0,H); from data import C
os.chdir(R); from pypdf import PdfReader
for k,c in C.items():
    f=k+'-chalisa.html'; pdf=c['pdf']+'.pdf'; h=c['t']+' PDF'; n=len(PdfReader(pdf).pages); kb=round(os.path.getsize(pdf)/1024)
    extra=', '.join([x[1] for x in c['x']]+['आरती']); extra=extra.replace(', आरती',' और आरती')
    p=f'{c["t"]} बड़े अक्षरों में, साथ में पाठ की विधि, मंत्र, {extra}। मोबाइल में रखें या छपवाकर पूजा घर में रखें।'
    card=f'<section class="rs-sec no-print" id="shBook"><h2>{h}</h2><div style="display:flex;gap:18px;align-items:flex-start;flex-wrap:wrap"><a href="{pdf}" target="_blank" rel="noopener"><img src="images/{k}-chalisa-book.webp" width="140" height="199" alt="{h} का आवरण" loading="lazy" style="width:140px;height:auto;display:block;border-radius:6px"></a><div style="flex:1;min-width:220px"><p style="margin-top:0">{p}</p><div class="rs-cta-row" style="margin-top:14px"><a class="rs-btn solid" href="{pdf}" download="{pdf[:-4]}_Jyotish_Tark.pdf">PDF डाउनलोड करें (मुफ़्त, {n} पेज, {kb} KB)</a><a class="rs-btn line" href="{pdf}" target="_blank" rel="noopener">खोलकर पढ़ें</a></div></div></div></section>'
    t=open(f,encoding='utf8').read(); t=re.sub(r'<section class="rs-sec no-print" id="shBook">.*?</section>\s*','',t,flags=re.S)
    i=t.index('<section class="rs-sec" id="bhav">'); open(f,'w',encoding='utf8').write(t[:i]+card+'\n\n    '+t[i:])
print('cards ok')
