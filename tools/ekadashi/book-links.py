#!/usr/bin/env python3
"""Puts the free book (Sampoorna_Ekadashi_Vrat_Katha.pdf) on the Ekadashi pages. Safe to run again after pdf.py."""
import os,re,glob
from pypdf import PdfReader
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..'))
F='Sampoorna_Ekadashi_Vrat_Katha.pdf'; n=len(PdfReader(F).pages); kb=round(os.path.getsize(F)/1024); S,E='<!-- ek-book -->','<!-- /ek-book -->'
def card(en):
    u='../' if en else ''
    h,p,b,o=(('Free book: all 26 Ekadashi stories (PDF, in Hindi)','All 26 stories in simple Hindi, the method of the fast and parana, the 2027 dates and the aarti, in one book.',f'Download PDF (free, {n} pages, {kb} KB)','Open and read') if en else
      ('सम्पूर्ण एकादशी व्रत कथा PDF','सभी 26 एकादशियों की पूरी कथाएँ बिल्कुल सरल हिंदी में, व्रत और पारण की विधि, 2027 की तिथियाँ और आरती, सब एक ही पुस्तक में।',f'PDF डाउनलोड करें (मुफ़्त, {n} पेज, {kb} KB)','खोलकर पढ़ें'))
    alt='Cover of the book Sampoorna Ekadashi Vrat Katha' if en else 'सम्पूर्ण एकादशी व्रत कथा पुस्तक का आवरण'
    return f'{S}<section class="rs-sec no-print" id="ekBook"><h2>{h}</h2><div style="display:flex;gap:18px;align-items:flex-start;flex-wrap:wrap"><a href="{u}{F}" target="_blank" rel="noopener"><img src="{u}images/ekadashi-book.webp" width="140" height="198" alt="{alt}" loading="lazy" style="width:140px;height:auto;display:block;border:1px solid rgba(184,134,43,.5);border-radius:6px"></a><div style="flex:1;min-width:220px"><p style="margin-top:0">{p}</p><div class="rs-cta-row" style="margin-top:14px"><a class="rs-btn solid" href="{u}{F}" download="Sampoorna_Ekadashi_Vrat_Katha_Jyotish_Tark.pdf">{b}</a><a class="rs-btn line" href="{u}{F}" target="_blank" rel="noopener">{o}</a></div></div></div></section>{E}'
def put(f,x,find):
    t=open(f,encoding='utf8').read()
    if S in t: t=t[:t.index(S)]+x+t[t.index(E)+len(E):]
    else:
        i=find(t); t=t[:i]+x+'\n    '+t[i:]
    open(f,'w',encoding='utf8').write(t)
R=lambda t:t.index('<section class="bk-reader"')
put('ekadashi-list.html',card(0),R); put('en/ekadashi-list.html',card(1),R); put('ekadashi-vrat-katha.html',card(0),R)
c=0
for f in glob.glob('*-ekadashi-vrat-katha.html'):
    put(f,f'{S}<p class="bk-prose no-print"><b>सभी 26 कथाएँ एक साथ पढ़ें:</b> <a href="{F}" target="_blank" rel="noopener">सम्पूर्ण एकादशी व्रत कथा PDF</a> (मुफ़्त, {n} पेज)</p>{E}',lambda t:t.index('</div>',t.index('id="bkText"'))); c+=1
print(n,kb,c)
