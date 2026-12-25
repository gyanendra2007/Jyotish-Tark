#!/usr/bin/env python3
"""Verses of the stotra pages from *.txt (checked against two open Sanskrit collections). Text: verse lines, "=" Hindi meaning, "~" English meaning, "##" parts of the book.
usage: python3 tools/stotra/pages.py   (after tools/stotra/build.py, for the size and pages of the PDFs)"""
import re,os,sys
from pypdf import PdfReader
H=os.path.dirname(os.path.abspath(__file__)); R=os.path.normpath(H+'/../..')
dev=lambda s:str(s).translate(str.maketrans('0123456789','०१२३४५६७८९'))
def load(f):   # [{s: verse, h: hindi, e: english, n: number, p: part}]
    o=[]
    for i,b in enumerate(open(f'{H}/{f}.txt',encoding='utf8').read().strip().split('\n\n')):
        L=b.split('\n'); p=None
        if L[0].startswith('##'): p=L.pop(0)[2:].split('|')
        g=lambda k:next((l[1:] for l in L if l[0]==k),'')
        o.append(dict(s='\n'.join(l for l in L if l[0] not in '=~@'),h=g('='),e=g('~'),n=i+1,p=p,t=g('@')))
    return o
num=lambda v:v['s'].rstrip('॥')+f'॥ {dev(v["n"])} ॥'
br=lambda s:s.replace('\n','<br>')
def save(f,t): open(f'{R}/{f}','w',encoding='utf8').write(t)
def read(f): return open(f'{R}/{f}',encoding='utf8').read()
def put(t,x,at):
    a,b='<!-- st-book -->','<!-- /st-book -->'
    if a in t: return t[:t.index(a)]+a+x+b+t[t.index(b)+len(b):]
    i=t.index(at); return t[:i]+a+x+b+'\n    '+t[i:]
# ---- books
BK={ # page: (pdf, image, title, text, english title, english text)
'ram-raksha-stotra':('Shri_Ram_Raksha_Stotra','ram-raksha-book','श्री राम रक्षा स्तोत्र PDF','सभी 38 श्लोक, हर श्लोक का सरल हिंदी अर्थ, बुधकौशिक ऋषि के स्वप्न की कथा, विनियोग, ध्यान और पाठ की विधि।'),
'aditya-hridaya-stotra':('Aditya_Hridaya_Stotra','aditya-hridaya-book','आदित्य हृदय स्तोत्र PDF','सभी 31 श्लोक, हर श्लोक का सरल हिंदी अर्थ, रणभूमि की कथा, सूर्य को अर्घ्य और पाठ की विधि।','Free book: Aditya Hridaya Stotra (PDF, in Hindi)','All 31 verses in Sanskrit with simple Hindi meaning, the story from the battlefield, arghya and method.'),
'shiv-tandav-stotram':('Shiv_Tandav_Stotram','shiv-tandav-book','शिव तांडव स्तोत्र PDF','सभी 15 श्लोक, हर श्लोक का सरल हिंदी अर्थ, रावण और कैलास की कथा, और उच्चारण में मदद।','Free book: Shiv Tandav Stotram (PDF, in Hindi)','All 15 verses in Sanskrit with simple Hindi meaning, the story of Ravana and Kailasa, and help with recitation.'),
'kanakadhara-stotram':('Kanakadhara_Stotram','kanakadhara-book','कनकधारा स्तोत्र PDF','सभी 22 श्लोक, हर श्लोक का सरल हिंदी अर्थ, सोने के आँवलों की कथा, पाठ की विधि और लक्ष्मी जी की आरती।'),
'mahishasura-mardini-stotram':('Mahishasura_Mardini_Stotram','mahishasura-mardini-book','महिषासुरमर्दिनि स्तोत्र PDF','सभी 21 श्लोक (अयि गिरिनन्दिनि), हर श्लोक का सरल हिंदी भाव, महिषासुर की कथा, विधि और दुर्गा जी की आरती।'),
'shree-suktam':('Shree_Suktam','shree-suktam-book','श्री सूक्त PDF','मूल 15 ऋचाएँ, फलश्रुति और लक्ष्मी स्तुति, हर मंत्र का सरल हिंदी अर्थ, पाठ की विधि और लक्ष्मी जी की आरती।','Free book: Shree Suktam (PDF, in Hindi)','The 15 original richas, the phalashruti and the Lakshmi verses in Sanskrit with simple Hindi meaning, method and aarti.'),
'vishnu-sahasranama':('Shri_Vishnu_Sahasranama','vishnu-sahasranama-book','श्री विष्णु सहस्रनाम PDF','पूरा पाठ बड़े अक्षरों में: ध्यान, हज़ार नामों के सभी श्लोक और फलश्रुति, भीष्म और युधिष्ठिर की कथा, और चुने हुए नामों के अर्थ।'),
'siddha-kunjika-stotram':('Siddha_Kunjika_Stotram','siddha-kunjika-book','सिद्ध कुंजिका स्तोत्र PDF','सभी श्लोक और मंत्र, सरल हिंदी अर्थ, बीज अक्षरों का भाव, पाठ की विधि और दुर्गा जी की आरती।'),
'durga-kavach':('Shri_Durga_Kavach','durga-kavach-book','श्री दुर्गा कवच PDF','सभी 56 श्लोक, सरल हिंदी अर्थ, नवदुर्गा के नाम, अंग और दिशाओं की रक्षा, पाठ की विधि और दुर्गा जी की आरती।')}
def facts(p): f=f'{R}/{BK[p][0]}.pdf'; return len(PdfReader(f).pages),round(os.path.getsize(f)/1024)
def reader(p):
    n,kb=facts(p); f=BK[p][0]+'.pdf'
    return f'<section class="rs-sec no-print" id="stBook"><h2>{BK[p][2]}</h2><div style="display:flex;gap:18px;align-items:flex-start;flex-wrap:wrap"><a href="{f}" target="_blank" rel="noopener"><img src="images/{BK[p][1]}.webp" width="140" height="199" alt="{BK[p][2]} का आवरण" loading="lazy" style="width:140px;height:auto;display:block;border-radius:6px"></a><div style="flex:1;min-width:220px"><p style="margin-top:0">{BK[p][3]}</p><div class="rs-cta-row" style="margin-top:14px"><a class="rs-btn solid" href="{f}" download="{BK[p][0]}_Jyotish_Tark.pdf">PDF डाउनलोड करें (मुफ़्त, {n} पेज, {kb} KB)</a><a class="rs-btn" href="{f}" target="_blank" rel="noopener">खोलकर पढ़ें</a></div></div></div></section>'
def boxed(p,en):
    n,kb=facts(p); f=BK[p][0]+'.pdf'; h,x=BK[p][4:6] if en else BK[p][2:4]; d,o=(f'Download PDF (free, {n} pages, {kb} KB)','Open and read') if en else (f'PDF डाउनलोड करें (मुफ़्त, {n} पेज, {kb} KB)','खोलकर पढ़ें')
    bt='display:inline-block;padding:11px 20px;border-radius:12px;font-weight:700;text-decoration:none;margin:0 8px 8px 0;'
    return f'<div style="display:flex;gap:18px;align-items:flex-start;flex-wrap:wrap;margin:2rem 0"><a href="/{f}" target="_blank" rel="noopener"><img src="/images/{BK[p][1]}.webp" width="140" height="199" alt="{h}" loading="lazy" style="width:140px;height:auto;display:block;border-radius:6px;margin:0"></a><div style="flex:1;min-width:220px"><h2 style="margin-top:0">{h}</h2><p>{x}</p><p style="margin:0"><a href="/{f}" download style="{bt}background:#BF4009;color:#fff!important">{d}</a><a href="/{f}" target="_blank" rel="noopener" style="{bt}background:#7A1F1F;color:#fff!important">{o}</a></p></div></div>'
# ---- reader pages: verse with a meaning that can be shown or hidden
CSS='''<style id="stMean">.bk-v .bk-mean{display:block;margin-top:6px;font-family:var(--jt-sans,'Mukta',sans-serif);font-size:.7em;line-height:1.6;color:#5C4636}
.bk-mean-off .bk-mean{display:none}</style>'''
BTN='<button type="button" class="bk-btn" id="bkMean" aria-pressed="true" aria-label="हिंदी अर्थ दिखाएँ या छिपाएँ">अर्थ छिपाएँ</button>'
JS="<script>(function(){var b=document.getElementById('bkMean'),t=document.getElementById('bkText');if(!b||!t)return;b.addEventListener('click',function(){var off=t.classList.toggle('bk-mean-off');b.setAttribute('aria-pressed',off?'false':'true');b.textContent=off?'अर्थ दिखाएँ':'अर्थ छिपाएँ';});})();</script>"
bv=lambda s,m='',tag='':f'          <p class="bk-v">{f"<span class=bk-tag>{tag}</span>" if tag else ""}{br(s)}{f"<span class=bk-mean>{m}</span>" if m else ""}</p>\n'
def text(p,x):
    t=read(p+'.html'); i=t.index('id="bkText"'); i=t.index('>',i)+1; e=t.index('</div>',i); t=t[:i]+'\n'+x+'      '+t[e:]
    if 'id="stMean"' not in t: t=t.replace('</head>',CSS+'\n</head>',1)
    if 'id="bkMean"' not in t: k=re.search(r'<div class="bk-tools"[^>]*>',t).end(); t=t[:k]+BTN+t[k:]; k=t.index('<section class="rs-sec" id="bhav">'); t=t[:k]+JS+'\n    '+t[k:]
    return t
RAMV='ॐ अस्य श्रीरामरक्षास्तोत्रमन्त्रस्य बुधकौशिक ऋषिः।\nश्रीसीतारामचन्द्रो देवता। अनुष्टुप् छन्दः।\nसीता शक्तिः। श्रीमद्धनुमान् कीलकम्।\nश्रीरामचन्द्रप्रीत्यर्थे रामरक्षास्तोत्रजपे विनियोगः॥'
RAMD=('ध्यायेदाजानुबाहुं धृतशरधनुषं बद्धपद्मासनस्थं\nपीतं वासो वसानं नवकमलदलस्पर्धिनेत्रं प्रसन्नम्।\nवामाङ्कारूढसीतामुखकमलमिलल्लोचनं नीरदाभं\nनानालङ्कारदीप्तं दधतमुरुजटामण्डलं रामचन्द्रम्॥','घुटनों तक लंबी भुजाओं वाले, धनुष-बाण लिए, पद्मासन में बैठे, पीले वस्त्र पहने, नए कमल जैसे नेत्रों वाले और प्रसन्न श्री राम का ध्यान करें। बाईं गोद में बैठी सीता जी के मुख पर उनकी दृष्टि है, रंग मेघ जैसा है और वे आभूषणों तथा जटाओं से शोभित हैं।')
ADV='ॐ अस्य श्रीआदित्यहृदयस्तोत्रस्य अगस्त्य ऋषिः। अनुष्टुप् छन्दः।\nआदित्यहृदयभूतो भगवान् ब्रह्मा देवता।\nनिरस्ताशेषविघ्नतया ब्रह्मविद्यासिद्धौ सर्वत्र जयसिद्धौ च विनियोगः॥'
ADD='नमः सवित्रे जगदेकचक्षुषे जगत्प्रसूतिस्थितिनाशहेतवे।\nत्रयीमयाय त्रिगुणात्मधारिणे विरञ्चिनारायणशङ्करात्मने॥'
KJV='ॐ अस्य श्रीकुञ्जिकास्तोत्रमन्त्रस्य सदाशिव ऋषिः। अनुष्टुप् छन्दः।\nश्रीत्रिगुणात्मिका देवता। ॐ ऐं बीजम्। ॐ ह्रीं शक्तिः। ॐ क्लीं कीलकम्।\nमम सर्वाभीष्टसिद्ध्यर्थे जपे विनियोगः॥'
def kavach():   # verses of the Durga Kavach from the page itself, meanings by groups
    t=read('durga-kavach.html'); i=t.index('id="bkText"'); T=re.sub(r'<span class=bk-mean>.*?</span>','',t[i:t.index('</div>',i)],flags=re.S)
    P=[x.replace('कौमरी','कौमारी').strip() for x in re.findall(r'<p class="bk-v">(.*?)</p>',T,re.S)]
    k=next(n for n,x in enumerate(P) if x.startswith('अस्ति गुह्यतमं')); pre=[x for x in P[:k] if 'यद्गुह्यं&quot;' not in x]
    g={int(a.split('-')[-1]):(a,m) for a,m in (l.split('|') for l in open(H+'/kavach-hi.txt',encoding='utf8').read().strip().split('\n'))}
    return pre,P[k:],g
def main():
    M={'ram-raksha-stotra':('ram',bv(RAMV,tag='विनियोग')+bv(*RAMD,tag='ध्यानम्'),bv('इति श्रीबुधकौशिकमुनिविरचितं श्रीरामरक्षास्तोत्रं सम्पूर्णम्॥')),
     'kanakadhara-stotram':('kanak','',bv('इति श्रीमच्छङ्कराचार्यविरचितं श्रीकनकधारास्तोत्रं सम्पूर्णम्॥')),
     'mahishasura-mardini-stotram':('mahish','',bv('इति श्रीमहिषासुरमर्दिनिस्तोत्रं सम्पूर्णम्॥')),
     'siddha-kunjika-stotram':('kunj',bv(KJV,tag='विनियोग')+'          <p class="bk-uvacha">शिव उवाच</p>\n',bv('इति श्रीरुद्रयामले गौरीतन्त्रे शिवपार्वतीसंवादे कुञ्जिकास्तोत्रं सम्पूर्णम्॥'))}
    for p,(f,a,z) in M.items():
        t=text(p,a+''.join(bv(num(v),v['h']) for v in load(f))+z); save(p+'.html',put(t,reader(p),'<section class="rs-sec" id="bhav">'))
    pre,V,g=kavach(); x=''.join(bv(s) for s in pre)
    for n,s in enumerate(V,2): x+=bv(s,f'<b>श्लोक {dev(g[n][0].replace("-","–"))}:</b> {g[n][1]}' if n in g else '')
    save('durga-kavach.html',put(text('durga-kavach',x),reader('durga-kavach'),'<section class="rs-sec" id="bhav">'))
    save('vishnu-sahasranama.html',put(read('vishnu-sahasranama.html'),reader('vishnu-sahasranama'),'<section class="rs-sec" id="bhav">'))
    # ---- verse-box pages, Hindi and English: only the text of the boxes changes
    PRE,HR=re.compile(r'(<p class="sanskrit[^"]*">)(.*?)(</p>)',re.S),re.compile(r'(<p class="meaning[^"]*">)(.*?)(</p>)',re.S)
    def swap(t,rx,new):
        it=iter(new); return rx.sub(lambda m:m[1]+(lambda n:m[2] if n is None else n)(next(it,None))+m[3],t)
    lab=lambda en,x:f'<strong>{"Meaning" if en else "अर्थ"}:</strong> {x}'
    for p,f in (('shiv-tandav-stotram','tandav'),('shree-suktam','shree'),('annapurna-stotra','annapurna')):
        for en in (0,1):
            fn=('en/' if en else '')+p+'.html'; t=read(fn); V=load(f); assert len(PRE.findall(t))-len(V) in (0,1),(fn,len(PRE.findall(t)),len(V))
            t=swap(t,PRE,[br(num(v)) if f!='annapurna' or v['n']<11 else br(v['s']) for v in V]); 
            if not en: t=swap(t,HR,[lab(0,v['h']) for v in V])
            elif f=='annapurna': t=swap(t,HR,[lab(1,v['e']) for v in V])
            if p in BK: t=put(t,boxed(p,en),re.search(r'<h2[^>]*>(?:2\. )?[^<]*(?:सम्पूर्ण|complete|Complete|संपूर्ण|Full|full)[^<]*</h2>',t)[0])
            save(fn,t)
    box=lambda s,m:f'        <div class="shloka-box">\n            <p class="sanskrit">{br(s)}</p>\n            <p class="meaning">{m}</p>\n        </div>\n'
    for en in (0,1):   # Aditya Hridaya: two verses had no meaning, the text is set again as a whole
        fn=('en/' if en else '')+'aditya-hridaya-stotra.html'; t=read(fn); V=load('aditya'); E=[]
        a=t.index('<div class="shloka-box">'); z=t.index('<h2 id="path-adity-hriday-stotr-path-ki-vidhi"')
        if en:
            E=[re.sub(r'<[^>]+>','',m).replace('Meaning:','').strip() for _,m,_ in HR.findall(t[a:z])]
            if len(E)==32: E=E[2:31]; E.insert(11,'He is Hiranyagarbha, cool by nature and yet the giver of heat, Bhaskara, Ravi, the one who holds fire within, the son of Aditi, and the one who ends the cold.'); E.insert(13,'He gives heat, has a round disc, is the cause even of death, tawny, the one who warms all, all-knowing, of the form of the universe, of great splendour, red, and the origin of all that exists.')
            else: E=E[2:33]
            assert len(E)==31,len(E)
        x=(box(ADV,lab(en,'The sage of this stotra is Agastya, the metre is anushtup, and it is recited for the removal of obstacles, for knowledge and for victory.' if en else 'इस स्तोत्र के ऋषि अगस्त्य हैं और छंद अनुष्टुप है। यह विघ्न दूर होने, ज्ञान और विजय के लिए पढ़ा जाता है।'))
           +box(ADD,lab(en,'Salutation to Savita, the one eye of the world, the cause of its birth, care and end, made of the three Vedas, bearer of the three gunas, himself Brahma, Narayana and Shankara.' if en else 'जगत के एकमात्र नेत्र, सृष्टि, पालन और संहार के कारण, तीनों वेदों के स्वरूप, तीनों गुणों को धारण करने वाले और ब्रह्मा, विष्णु तथा शिव के स्वरूप सविता देव को नमस्कार।'))
           +'\n        <h3>॥ अथ आदित्यहृदयस्तोत्रम् ॥</h3>\n\n'+''.join(box(num(v),lab(en,E[v['n']-1] if en else v['h'])) for v in V))
        t=t[:a]+x.lstrip()+'\n        '+t[z:]; save(fn,put(t,boxed('aditya-hridaya-stotra',en),'<h2 id="path-sampurn-adity-hriday'))
    PH=[('इति व्यासमुखोद्गीतं यः पठेत्सुसमाहितः।\nदिवा वा यदि वा रात्रौ विघ्नशान्तिर्भविष्यति॥\nनरनारीनृपाणां च भवेद्दुःस्वप्ननाशनम्।\nऐश्वर्यमतुलं तेषामारोग्यं पुष्टिवर्धनम्॥\nग्रहनक्षत्रजाः पीडास्तस्कराग्निसमुद्भवाः।\nताः सर्वाः प्रशमं यान्ति व्यासो ब्रूते न संशयः॥',
      'व्यास जी के मुख से निकले इस स्तोत्र को जो दिन या रात में एकाग्र मन से पढ़ता है, उसके विघ्न शांत होते हैं। बुरे स्वप्न दूर होते हैं और ऐश्वर्य, आरोग्य तथा पुष्टि बढ़ती है। ग्रह-नक्षत्र, चोर और अग्नि से होने वाली पीड़ा शांत होती है, ऐसा व्यास जी का वचन है।',
      'Whoever recites this stotra, sung by Vyasa himself, with a focused mind by day or night finds that obstacles grow calm. Bad dreams go, and prosperity, health and strength increase. Troubles from planets and stars, thieves and fire come to rest: so says Vyasa.')]
    for en in (0,1):
        fn=('en/' if en else '')+'navagraha-stotra.html'; t=read(fn); V=load('navagraha')
        t=swap(t,PRE,[f'{dev(v["n"])}. {v["t"]}<br>{br(v["s"])}' for v in V]+['समापन श्लोक (फलश्रुति)<br>'+br(PH[0][0])]); t=swap(t,HR,[None]*9+[lab(en,PH[0][2 if en else 1])]); save(fn,t)
    def fix(fn,*ab):
        t=read(fn)
        for a,b in ab: assert a in t or b in t,(fn,a); t=t.replace(a,b)
        save(fn,t)
    fix('ganesh-atharvashirsha.html',('वाङ्ग्मय','वाङ्मय'),('स्थिथोऽसि','स्थितोऽसि'),('ब्रह्माद्याचरणं','ब्रह्माद्यावरणं'),('सूर्यगृहे महानद्यां','सूर्यग्रहे महानद्यां'))
    for d in ('','en/'):
        fix(d+'dasharath-krit-shani-stotra.html',('अधोदृष्टे: नमस्तेऽस्तु','अधोदृष्टे नमस्तेऽस्तु'),('दुर्नरीक्ष्याय','दुर्निरीक्ष्याय'),('ज्ञानचक्षु नमस्तेऽस्तु','ज्ञानचक्षुर्नमस्तेऽस्तु'),('वराहोऽहमुपागत','वरार्होऽहमुपागत'))
        t=read(d+'dasharath-krit-shani-stotra.html'); save(d+'dasharath-krit-shani-stotra.html',PRE.sub(lambda m:m[1]+re.sub(r'(?<=[\u0900-\u097f]):','ः',m[2])+m[3],t))
    print('pages ok')
if __name__=='__main__': main()
