# original tarot card art for the home page card: three invented cards + petals cut from our own kundali picture
import numpy as np, base64, io, math
from PIL import Image, ImageFilter
src=Image.open('/home/claude/jyotish-tark/images/ui/card-kundali.jpg').convert('RGB')
def petals(box):
    c=src.crop(box); a=np.asarray(c).astype(float); mx=a.max(2); mn=a.min(2); s=(mx-mn)/np.maximum(mx,1)
    al=np.clip((s-.52)/.16,0,1)*np.clip((mx-165)/30,0,1); im=Image.fromarray(np.dstack([a,al*255]).astype('uint8')); im.putalpha(im.getchannel('A').filter(ImageFilter.GaussianBlur(.6)))
    b=io.BytesIO(); im.save(b,'PNG'); return 'data:image/png;base64,'+base64.b64encode(b.getvalue()).decode(), c.size
p1,s1=petals((572,50,795,308)); p2,s2=petals((435,455,600,575))
G='#D9AE57'; L='#F3D793'
def frame(i): return f'<rect x="0" y="0" width="210" height="340" rx="14" fill="url(#c{i})"/><rect x="9" y="9" width="192" height="322" rx="9" fill="none" stroke="{G}" stroke-width="1.6"/><rect x="14" y="14" width="182" height="312" rx="6" fill="none" stroke="{G}" stroke-width=".7"/>'
def cor(): return ''.join(f'<g transform="translate({x} {y}) scale({a} {b})"><path d="M0 26C2 10 10 2 26 0M0 14C4 8 8 4 14 0" fill="none" stroke="{G}" stroke-width="1.2"/><circle cx="7" cy="7" r="2" fill="{G}"/></g>' for x,y,a,b in((20,20,1,1),(190,20,-1,1),(20,320,1,-1),(190,320,-1,-1)))
def star(x,y,r,f=L): return f'<path transform="translate({x} {y}) scale({r})" d="M0-1L.18-.18 1 0 .18.18 0 1-.18.18-1 0-.18-.18Z" fill="{f}"/>'
def lotus(x,y,s): return f'<g transform="translate({x} {y}) scale({s})" fill="none" stroke="{G}" stroke-width="1.6">'+''.join(f'<path transform="rotate({d})" d="M0 0C-11-14-9-32 0-42C9-32 11-14 0 0Z" fill="#B9853A" fill-opacity=".18"/>' for d in(-72,-48,-24,0,24,48,72))+'</g>'
rays=''.join(f'<path transform="rotate({i*15})" d="M-3.2-48L0-{82 if i%2==0 else 68}L3.2-48Z" fill="{G}"/>' for i in range(24))
sun=frame(1)+cor()+f'<g transform="translate(105 142)"><circle r="92" fill="none" stroke="{G}" stroke-width=".8" stroke-dasharray="1.5 5"/>{rays}<circle r="45" fill="url(#g)"/><circle r="38" fill="none" stroke="#7A1F1F" stroke-width="1"/>'+''.join(f'<path transform="rotate({i*45})" d="M0-6C-9-14-8-26 0-33C8-26 9-14 0-6Z" fill="#7A1F1F" fill-opacity=".82"/>' for i in range(8))+'<circle r="5" fill="#7A1F1F"/></g>'+lotus(105,300,1.05)+star(45,250,7)+star(165,250,7)
moon=frame(2)+cor()+f'<g transform="translate(105 138)"><circle r="78" fill="none" stroke="{G}" stroke-width=".8"/><circle r="70" fill="none" stroke="{G}" stroke-width=".8" stroke-dasharray="1.5 5"/><path d="M18-52A54 54 0 1 0 18 52A42 42 0 1 1 18-52Z" fill="url(#g)"/>{star(28,0,15)}{star(48,-28,6)}{star(48,28,6)}</g>'+''.join(f'<path d="M34 {y}q12-9 24 0t24 0 24 0 24 0 24 0 24 0" fill="none" stroke="{G}" stroke-width="1.5" opacity="{o}"/>' for y,o in((252,1),(266,.8),(280,.6),(294,.4)))
sts=''.join(star(x,y,r) for x,y,r in((60,70,8),(150,70,8),(45,125,6),(165,125,6),(60,185,8),(150,185,8),(105,52,6)))
big=''.join(f'<path transform="rotate({i*45})" d="M0-{62 if i%2==0 else 36}L9-9L0 0L-9-9Z" fill="{G if i%2 else L}"/>' for i in range(8))
stc=frame(3)+cor()+sts+f'<g transform="translate(105 128)"><circle r="68" fill="none" stroke="{G}" stroke-width=".7"/>{big}<circle r="9" fill="#7A1F1F" stroke="{L}" stroke-width="1.5"/></g>'+f'<path d="M70 232h70c0 26-14 40-28 44v14h18v8H80v-8h18v-14c-14-4-28-18-28-44Z" fill="url(#g)"/><path d="M78 240h54" stroke="#7A1F1F" stroke-width="1.4"/>'
card=lambda g,x,y,r:f'<g transform="translate({x} {y}) rotate({r}) translate(-105 -170) " ><g filter="url(#sh)">{g}</g></g>'
mand=lambda x,y,s:f'<g transform="translate({x} {y}) scale({s})" fill="none" stroke="#D3A65A" stroke-width="1" opacity=".5">'+''.join(f'<circle r="{r}"/>' for r in(20,48,52,84))+''.join(f'<path transform="rotate({i*18})" d="M0-52C-8-62-7-74 0-82C7-74 8-62 0-52Z"/><path transform="rotate({i*18+9})" d="M0-22C-5-30-5-40 0-46C5-40 5-30 0-22Z"/>' for i in range(20))+'</g>'
svg=f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 597" width="1600" height="1194"><defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FBE9C8"/><stop offset=".55" stop-color="#FDF3DF"/><stop offset="1" stop-color="#F3D9AC"/></linearGradient>
<linearGradient id="c1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#651528"/><stop offset="1" stop-color="#430A1B"/></linearGradient><linearGradient id="c2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4E1024"/><stop offset="1" stop-color="#330716"/></linearGradient><linearGradient id="c3" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5A1326"/><stop offset="1" stop-color="#3A0918"/></linearGradient>
<radialGradient id="g"><stop offset="0" stop-color="#FBE7AE"/><stop offset="1" stop-color="#D19F45"/></radialGradient><filter id="sh" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="7" dy="13" stdDeviation="11" flood-color="#5B2C10" flood-opacity=".42"/></filter><filter id="ps" x="-20%" y="-20%" width="150%" height="150%"><feDropShadow dx="3" dy="5" stdDeviation="3" flood-color="#5B2C10" flood-opacity=".35"/></filter></defs>
<rect width="800" height="597" fill="url(#bg)"/>{mand(95,95,1.5)}{mand(715,520,1.7)}
{card(moon,235,322,-15)}{card(stc,565,322,15)}<g transform="translate(400 296) scale(1.12) translate(-105 -170)"><g filter="url(#sh)">{sun}</g></g>
<image href="{p1}" x="585" y="8" width="{s1[0]*.88}" height="{s1[1]*.88}" filter="url(#ps)"/><g transform="translate(20 598) rotate(-90)"><image href="{p2}" width="{s2[0]*.95}" height="{s2[1]*.95}" filter="url(#ps)"/></g></svg>'''
open('/tmp/tarot.html','w').write('<body style="margin:0">'+svg)
