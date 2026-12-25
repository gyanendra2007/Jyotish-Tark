"""Shelf of the free PDF books on bhakti-sangrah.html. Run from the repository root after a new book."""
import sys,re,os; from pypdf import PdfReader
sys.path.insert(0,'tools/stotra'); import pages as pg
B=[(f'{p}.html',a,b,c.replace(' PDF','')) for p,(a,b,c,*_) in pg.BK.items()]+[('narayan-kavach.html','Shri_Narayan_Kavach','narayan-kavach-book','श्री नारायण कवच'),('shiv-kavach.html','Amogh_Shiv_Kavach','shiv-kavach-book','अमोघ शिव कवच')]
for a in ('Ekadashi','Pradosh','Sankashti_Chaturthi'):
    im=[x[:-5] for x in os.listdir('images') if x.endswith('.webp') and a.split('_')[0].lower() in x and 'book' in x]
    if im: B.append(({'E':'ekadashi-vrat-katha.html','P':'pradosh-vrat-katha.html','S':'sankashti-chaturthi-vrat-katha.html'}[a[0]],f'Sampoorna_{a}_Vrat_Katha',im[0],{'E':'एकादशी व्रत कथा','P':'प्रदोष व्रत कथा','S':'संकष्टी चतुर्थी व्रत कथा'}[a[0]]))
B.append(('saat-var-vrat-katha.html','Saat_Var_Vrat_Katha','saat-var-book','सातों वार की व्रत कथा'))
B+=[('mahashivratri-2027.html','Mahashivratri_Vrat_Katha','mahashivratri-book','महाशिवरात्रि व्रत कथा'),('holi-2027.html','Holi_Katha','holi-book','होली की कथाएँ'),('chaitra-navratri-2027.html','Chaitra_Navratri_Vrat_Katha','chaitra-navratri-book','चैत्र नवरात्रि व्रत कथा')]
B=[('karva-chauth-vrat-katha.html','Karva_Chauth_Vrat_Katha','karva-chauth-book','करवा चौथ व्रत कथा'),('hanuman-chalisa.html','Hanuman_Chalisa_Arth_Sahit','hanuman-chalisa-book','हनुमान चालीसा अर्थ सहित'),('satyanarayan-vrat-katha.html','Shri_Satyanarayan_Vrat_Katha','satyanarayan-book','सत्यनारायण व्रत कथा')]+B
import importlib.util as iu
sp=iu.spec_from_file_location('ch','tools/chalisa/data.py'); ch=iu.module_from_spec(sp); sp.loader.exec_module(ch)
CH=[(k+'-chalisa.html',c['pdf'],k+'-chalisa-book',c['t']) for k,c in ch.C.items()]
sp=iu.spec_from_file_location('pa','tools/paath/data.py'); pa=iu.module_from_spec(sp); sp.loader.exec_module(pa)
PA=[(c['page']+'.html',c['pdf'],k+'-paath-book',c['t']) for k,c in pa.B.items()]
t=open('bhakti-sangrah.html',encoding='utf8').read()
x='<!-- st-shelf --><section class="rs-sec no-print" id="pdf"><h2>मुफ़्त PDF पुस्तकें</h2><p>सरल हिंदी अर्थ के साथ। छूकर खोलें, पढ़ें या डाउनलोड करें।</p><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:18px 14px">'
for j,(u,a,i,n) in enumerate(B+CH+PA):
    if j==len(B+CH): x+='</div><h3 style="margin:1.6em 0 .3em">पाठ, आरती और भजन संग्रह</h3><p>सुंदरकांड, स्तोत्र, आरती और भजन, बड़े अक्षरों में।</p><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:18px 14px">'
    if j==len(B): x+='</div><h3 style="margin:1.6em 0 .3em">चालीसा संग्रह</h3><p>बड़े अक्षरों में, आरती, स्तोत्र और पाठ की विधि के साथ।</p><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:18px 14px">'
    assert os.path.exists(a+'.pdf') and os.path.exists(f'images/{i}.webp'),(a,i)
    x+=f'<a href="{a}.pdf" target="_blank" rel="noopener" style="text-decoration:none;color:inherit;text-align:center;font-size:.92rem;line-height:1.35"><img src="images/{i}.webp" width="140" height="199" alt="{n} PDF" loading="lazy" style="width:100%;height:auto;display:block;border-radius:6px;margin-bottom:7px"><b>{n}</b><br><small>{len(PdfReader(a+".pdf").pages)} पेज</small></a>'
x+='</div></section><!-- /st-shelf -->'
if '<!-- st-shelf -->' in t: t=re.sub(r'<!-- st-shelf -->.*?<!-- /st-shelf -->',lambda m:x,t,flags=re.S)
else:
    i=[m.start() for m in re.finditer('<section',t)][1]; t=t[:i]+x+'\n    '+t[i:]
open('bhakti-sangrah.html','w',encoding='utf8').write(t); print(len(B+CH+PA))
p=open('ai-prompt.txt',encoding='utf8').read()
if 'Shri_Ram_Raksha' not in p:
    p=p.rstrip('\n')+'\nFREE STOTRA BOOKS (PDF, Sanskrit with simple Hindi meaning; page first, all at bhakti-sangrah.html#pdf): '+' · '.join(f'{n} {u} ({a}.pdf)' for u,a,i,n in B[:11])+'\n'; open('ai-prompt.txt','w',encoding='utf8').write(p)
s=open('sitemap.xml',encoding='utf8').read()
import subprocess
for f in subprocess.run('git diff --name-only',shell=True,capture_output=True,text=True).stdout.split():
    if f.endswith('.html'): s=re.sub(r'(<loc>https://jyotishtark\.in/'+re.escape(f)+r'</loc>.{0,900}?<lastmod>)[^<]*',lambda m:m[1]+'2026-12-25',s,count=1,flags=re.S)
open('sitemap.xml','w',encoding='utf8').write(s)
