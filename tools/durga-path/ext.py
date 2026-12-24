import pymupdf,re,json,subprocess,unicodedata,sys
D=pymupdf.open('d1.pdf')
def fix(s): 
    s=re.sub(r'([\u093e-\u094d\u0900-\u0903\u093c\u0962\u0963])\1+',r'\1',s); return s.replace('\u200b','').replace('\xa0',' ')
def lines(p):
    L=[]
    for b in p.get_text('dict',flags=pymupdf.TEXT_PRESERVE_LIGATURES|pymupdf.TEXT_PRESERVE_WHITESPACE)['blocks']:
        for l in b.get('lines',[]):
            for z in l['spans']:
                if z['text'].strip()=='' and z['text']=='' : continue
                L.append((round(z['origin'][1],1),z['bbox'][0],z['bbox'][2],z['text'],z['size'],z['color'],bool(z['flags']&16),bool(z['flags']&2)))
    rows={}
    for s in L:
        k=next((y for y in rows if abs(y-s[0])<2.5),s[0]); rows.setdefault(k,[]).append(s)
    return [(y,sorted(r,key=lambda s:s[1])) for y,r in sorted(rows.items())]
if __name__=='__main__':
    for n in (23,37):
        for y,r in lines(D[n-1]): print(y,[(round(s[1]),round(s[2]),round(s[4],1),hex(s[5]),s[6],s[7],s[3][:50]) for s in r][:4])
    # compare with pdftotext, letters only
    K=lambda s: re.sub(r'[\s\u200b\u200c\u200d]+','',unicodedata.normalize('NFC',fix(s)))
    bad=0
    for i in range(3,69):
        a=K(''.join(s[3] for y,r in lines(D[i]) for s in r)); b=K(subprocess.run(['pdftotext','-raw','-f',str(i+1),'-l',str(i+1),'d0.pdf','-'],capture_output=True,text=True).stdout.replace('\f',''))
        if sorted(a)!=sorted(b):
            from collections import Counter
            x=Counter(a);x.subtract(Counter(b)); d={k:v for k,v in x.items() if v}; bad+=1; print('page',i+1,len(a),len(b),d)
    print('pages with different letters',bad)
