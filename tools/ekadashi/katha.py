#!/usr/bin/env python3
"""Puts the long Ekadashi stories (katha/*.txt) into the Hindi story pages. Safe to run again.
Format: @@key|heading, ##section, one paragraph per line."""
import re,glob,os,html
H=os.path.dirname(os.path.abspath(__file__)); R=os.path.join(H,'..','..')
S,E='<!-- ek-katha -->','<!-- /ek-katha -->'
n=0
for f in sorted(glob.glob(H+'/katha/*.txt')):
    for b in open(f,encoding='utf8').read().split('@@')[1:]:
        head,_,body=b.partition('\n'); key,title=head.split('|')
        p=f'{R}/{key}-ekadashi-vrat-katha.html'; t=open(p,encoding='utf8').read()
        o=[S,f'<h3 class="bk-sub">{html.escape(title,False)}</h3>']
        for l in body.strip().split('\n'):
            l=l.strip()
            if not l: continue
            x=html.escape(l.lstrip('#'),False)
            o.append(f'<h4 class="ek-h4" style="font-family:inherit;font-size:1.08em;font-weight:700;margin:1.5em 0 .45em">{x}</h4>' if l.startswith('##') else f'<p class="bk-prose">{x}</p>')
        o.append(E); new='\n'.join(o)
        if S in t: t=t[:t.index(S)]+new+t[t.index(E)+len(E):]
        else:
            i=t.index('id="bkText"')
            hs=[(m.start(),re.sub('<[^>]+>','',m.group(1))) for m in re.finditer(r'<h3 class="bk-sub">(.*?)</h3>',t[i:],re.S)]
            a=next(k for k,(q,h) in enumerate(hs) if ('व्रत कथा —' in h) or 'योगनिद्रा' in h)
            z=a+1
            if key=='devuthani': z=next(k for k,(q,h) in enumerate(hs) if 'तुलसी विवाह' in h)
            print(key,'|',' / '.join(h for q,h in hs[a:z]),'| next:',hs[z][1])
            t=t[:i+hs[a][0]]+new+'\n'+t[i+hs[z][0]:]
        t=t.replace('(यहाँ सरल हिंदी में कथा-सार)','(यहाँ सरल हिंदी में सम्पूर्ण कथा)').replace('हिंदी (कथा-सार)','हिंदी')
        open(p,'w',encoding='utf8').write(t); n+=1
print(n,'pages')
