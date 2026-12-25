"""Shared look for the free katha books (A5, colour): full-page cover scene, a coloured opener with a sign for every story, date chips, message box, dates table, aarti, back cover.
Used by tools/ekadashi/pdf.py and tools/sankashti/pdf.py (tools/pradosh/pdf.py is the first book in this look and stands alone).
Needs NODE_PATH with playwright; pypdf, pdfplumber, pillow, pdftoppm; the fonts folder (@expo-google-fonts noto-serif-devanagari + tiro-devanagari-hindi)."""
import re,glob,os,html,random,subprocess,colorsys,pdfplumber
from pypdf import PdfReader,PdfWriter
dev=lambda s: str(s).translate(str.maketrans('0123456789','०१२३४५६७८९'))
q=lambda s: re.sub(r'"([^"]*)"',r'“\1”',html.escape(s,False)).replace("'",'’')
P=lambda *a: ''.join(f'<p>{q(x)}</p>' for x in a)
steps=lambda a:'<ol class="st">'+''.join(f'<li>{q(re.sub("<[^>]+>","",x))}</li>' for x in a)+'</ol>'
W='#fff'
SIGN={ # white signs; CC = colour of the page
'chakra':''.join(f'<path transform="rotate({i*30})" d="M-7 -30L0 -46L7 -30Z" fill="#fff"/>' for i in range(12))+'<circle r="30" fill="none" stroke="#fff" stroke-width="5"/>'+''.join(f'<path transform="rotate({i*45})" d="M0 -8V-27" stroke="#fff" stroke-width="4"/>' for i in range(8))+'<circle r="8" fill="#fff"/>',
'shankh':'<path d="M-2 -45C6 -40 10 -36 13 -30C32 -24 38 -4 27 12C20 23 8 30 -2 45C-6 36 -10 30 -17 22C-30 8 -30 -14 -14 -28C-13 -35 -9 -41 -2 -45Z" fill="#fff"/><path d="M-13 -28Q0 -20 13 -30M6 -14C22 -8 20 10 4 26C-2 14 -2 -4 6 -14Z" stroke="CC" stroke-width="2.6" fill="none"/>',
'kamal':'<path d="M0 -34C14 -18 14 6 0 22C-14 6 -14 -18 0 -34Z" fill="#fff"/><path d="M-9 18C-27 12 -33 -6 -29 -24C-15 -18 -7 -2 -9 18ZM9 18C27 12 33 -6 29 -24C15 -18 7 -2 9 18Z" fill="#fff" opacity=".85"/><path d="M-10 23C-28 26 -42 14 -46 -2C-30 -4 -15 6 -10 23ZM10 23C28 26 42 14 46 -2C30 -4 15 6 10 23Z" fill="#fff" opacity=".7"/><path d="M-24 31Q0 40 24 31" stroke="#fff" stroke-width="3.4" fill="none" stroke-linecap="round"/>',
'gada':'<g transform="rotate(40)"><rect x="-3.6" y="-8" width="7.2" height="48" rx="3" fill="#fff"/><circle cy="-21" r="17" fill="#fff"/><path d="M-6 -37L0 -47L6 -37Z" fill="#fff"/><path d="M-16 -21H16M-13 -30Q0 -25 13 -30M-13 -12Q0 -17 13 -12" stroke="CC" stroke-width="2" fill="none"/><rect x="-8" y="-7" width="16" height="5" rx="2" fill="#fff"/></g>',
'tulsi':'<path d="M0 42V-30" stroke="#fff" stroke-width="3.6" stroke-linecap="round"/>'+''.join(f'<path transform="translate(0 {y}) scale({s} 1)" d="M0 0C6 -13 21 -18 {w} -15C30 -4 16 5 0 0Z" fill="#fff"/>' for y,s,w in [(24,1,36),(24,-1,36),(5,1,32),(5,-1,32),(-13,1,25),(-13,-1,25)])+'<path d="M0 -26C-7 -33 -5 -41 0 -47C5 -41 7 -33 0 -26Z" fill="#fff"/>',
'modak':'<path d="M0 -44C4 -30 14 -24 26 -10C40 6 38 28 22 34H-22C-38 28 -40 6 -26 -10C-14 -24 -4 -30 0 -44Z" fill="#fff"/><path d="M0 -36V31M-7 -25C-20 -10 -22 12 -14 31M7 -25C20 -10 22 12 14 31" stroke="CC" stroke-width="2.4" fill="none"/>',
'gudhal':''.join(f'<path transform="rotate({i*72})" d="M0 -6C-24 -14 -25 -38 -11 -43Q-5 -40 0 -45Q5 -40 11 -43C25 -38 24 -14 0 -6Z" fill="#fff" stroke="CC" stroke-width="1.6"/>' for i in range(5))+'<circle r="6" fill="CC"/><circle r="3.4" fill="#fff"/>',
'durva':''.join(f'<path d="M0 40C{x*.15} 14 {x*.5} -8 {x} {y}C{x*.72+4} -4 {x*.3+5} 18 0 40Z" fill="#fff"/>' for x,y in [(0,-46),(-20,-34),(20,-34),(-36,-14),(36,-14)])+'<path d="M-8 32H8" stroke="CC" stroke-width="3"/>',
'chand':'<path d="M12 -38A39 39 0 1 0 30 26A46 46 0 0 1 12 -38Z" fill="#fff"/><circle cx="24" cy="-18" r="3.4" fill="#fff"/><circle cx="33" cy="2" r="2.4" fill="#fff"/>',
'trishul':'<g stroke="#fff" fill="none" stroke-linecap="round" stroke-width="5"><path d="M0 44V-24"/><path d="M-22 -24Q-22 2 0 2T22 -24"/></g><path d="M0 -46L-7 -22H7ZM-22 -40L-27 -21H-17ZM22 -40L17 -21H27Z" fill="#fff"/>',
'bel':'<path d="M0 2C-13 -10 -13 -32 0 -46C13 -32 13 -10 0 2ZM-3 6C-20 10 -36 0 -42 -16C-25 -22 -8 -12 -3 6ZM3 6C20 10 36 0 42 -16C25 -22 8 -12 3 6Z" fill="#fff"/><path d="M0 2V42M0 0V-38M-4 5L-34 -13M4 5L34 -13" stroke="CC" stroke-width="2"/><path d="M0 6V42" stroke="#fff" stroke-width="4" stroke-linecap="round"/>',
'damaru':'<path d="M-32 -30H32L6 0L32 30H-32L-6 0Z" fill="#fff"/><ellipse cy="-30" rx="32" ry="7" fill="#fff" stroke="CC" stroke-width="2"/><path d="M-7 0H7" stroke="CC" stroke-width="4"/><path d="M7 0Q26 -4 34 10" stroke="#fff" stroke-width="2.4" fill="none"/><circle cx="35" cy="13" r="4" fill="#fff"/>',
'kavach':'<path d="M0 -46C14 -36 26 -33 38 -32C40 0 28 30 0 46C-28 30 -40 0 -38 -32C-26 -33 -14 -36 0 -46Z" fill="#fff"/><path d="M-12 -20V6Q-12 20 0 20T12 6V-20" stroke="CC" stroke-width="5" fill="none"/><path d="M0 -14V13" stroke="CC" stroke-width="4"/>',
'kalash':'<path d="M-15 -17H15V-11C32 -5 36 16 22 32H-22C-36 16 -32 -5 -15 -11Z" fill="#fff"/><rect x="-19" y="-22" width="38" height="6" rx="3" fill="#fff"/><path d="M-9 -23C-20 -32 -22 -38 -20 -43C-11 -41 -6 -33 -4 -23ZM9 -23C20 -32 22 -38 20 -43C11 -41 6 -33 4 -23ZM0 -24C-6 -33 -5 -40 0 -47C5 -40 6 -33 0 -24Z" fill="#fff"/><path d="M0 -3V21M-11 9H11" stroke="CC" stroke-width="3.4" stroke-linecap="round"/>'}
def icon(s,c,mm,ring=True):
    r='<circle r="58" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1.6"/><circle r="53" fill="#fff" fill-opacity=".12"/>' if ring else f'<circle r="58" fill="{c}"/>'
    return f'<svg viewBox="-60 -60 120 120" width="{mm}mm" height="{mm}mm">{r}<g transform="scale(.8)">{SIGN[s].replace("CC",c)}</g></svg>'
GLOW='<radialGradient id="gl"><stop offset="0" stop-color="#FFD37A" stop-opacity=".85"/><stop offset="1" stop-color="#FFB347" stop-opacity="0"/></radialGradient>'
def diya(x,y,s): return f'<g transform="translate({x} {y}) scale({s})"><circle cy="-9" r="17" fill="url(#gl)"/><path d="M0 -17C4 -11 4.4 -6 0 -3C-4.4 -6 -4 -11 0 -17Z" fill="#FFE9A8"/><path d="M-10 -3H10C9 4 5 6 0 6S-9 4 -10 -3Z" fill="#8C3B18"/><path d="M-10 -3H10L9 -1H-9Z" fill="#E0A04A"/></g>'
def stars(n,h,seed=7):
    r=random.Random(seed); pt=[(r.uniform(4,144),r.uniform(4,h)) for _ in range(n*2)]; pt=[(x,y) for x,y in pt if not(26<x<122 and 15<y<67)][:n]   # none behind the title
    return ''.join(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r.choice([.18,.25,.38])}" fill="#fff" opacity="{r.uniform(.3,.9):.2f}"/>' for x,y in pt)
sky=lambda st:'<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">'+''.join(f'<stop offset="{o}" stop-color="{c}"/>' for o,c in st)+'</linearGradient>'
svg=lambda x:f'<svg viewBox="0 0 148 210" width="148mm" height="210mm" style="position:absolute;left:0;top:0">{x}</svg>'
class Book:
    def __init__(s,title,main,edge,fonts):   # main: colour of plain chapters; edge: shape along the bottom of the openers
        s.title,s.main,s.F,s.body,s.toc,s.want=title,main,os.path.abspath(fonts),'',[],{}
        s.edge=f'<svg viewBox="0 0 120 26" preserveAspectRatio="none" style="position:absolute;left:0;bottom:0;width:100%;height:13mm">{edge}</svg>'
    def ch(s,i,name,title,inner,sign,color=None,sub='',no='',chips='',tsub='',story=False,pages=None):
        c=color or s.main
        s.body+=f'<section class="ch @{i}@" id="{i}" style="--c:{c}"><header class="{"big" if story else "sm"}">{s.edge}<div class="ic">{icon(sign,c,21 if story else 17)}</div><div class="ht">{f"<p class=no>{no}</p>" if no else ""}<h1>{title}</h1>{f"<p class=su>{sub}</p>" if sub else ""}</div></header>{chips}{inner}</section>'
        s.toc.append((i,name,tsub,(sign,c) if story else None))
        if story or pages: s.want[i]=pages
    @staticmethod
    def chips(label,items): return f'<p class="chips"><b>{label}</b>'+''.join(f'<span>{dev(x)}</span>' for x in items)+'</p>' if items else ''
    @staticmethod
    def story(lines,end):
        L=[l.strip() for l in lines if l.strip()]; note=[l[1:-1] for l in L if l.startswith('(')]; L=[l for l in L if not l.startswith('(')]; msg=L.pop()
        m=re.fullmatch(r'(.*?[।?!”"])\s*\((.{40,})\)',msg,re.S)
        if m: msg=m[1]; note.append(m[2])
        o='';first=True
        for l in L:
            if l.startswith('##'): o+=f'<h2>{q(l[2:])}</h2>'
            else: o+=f'<p{" class=first" if first else ""}>{q(l)}</p>'; first=False
        return o+f'<div class="msg"><b>कथा का संदेश</b>{q(msg)}</div>'+''.join(f'<p class="note">{q(x)}</p>' for x in note)+f'<p class="end">॥ {end} ॥</p>'
    def css(s):
        ff=lambda n:'file://'+next(iter(glob.glob(f'{s.F}/**/{n}.ttf',recursive=True))); M=s.main; G='#C99A3B'
        NP=''.join(f'@page {i}{{@top-left{{content:"{n}"}}}}#{i}{{page:{i}}}' for i,n,_,_ in s.toc)
        return f'''@font-face{{font-family:NS;src:url({ff("NotoSerifDevanagari_400Regular")})}}@font-face{{font-family:NS;font-weight:700;src:url({ff("NotoSerifDevanagari_700Bold")})}}@font-face{{font-family:Tiro;src:url({ff("TiroDevanagariHindi_400Regular")})}}
@page{{size:A5;margin:16mm 14mm 16mm;@top-left{{content:"";font:8.2pt NS;color:#6b6470;vertical-align:bottom;padding-bottom:2.4mm}}@top-right{{content:"{s.title}";font:8.2pt NS;color:#A17A2B;vertical-align:bottom;padding-bottom:2.4mm}}@bottom-center{{content:counter(page,devanagari);font:9.5pt NS;color:{M};vertical-align:top;padding-top:3mm}}}}
{NP}
@page full{{margin:0;@top-left{{content:none}}@top-right{{content:none}}@bottom-center{{content:none}}}}
*{{-webkit-print-color-adjust:exact;box-sizing:border-box}} html{{font:11.5pt/1.76 NS;color:#241D22}} body{{margin:0}} p{{margin:0 0 2.5mm;orphans:2;widows:2}}
.full{{page:full;position:relative;width:148mm;height:209.8mm;overflow:hidden;text-align:center;color:#fff}} .full .in{{position:absolute;left:0;right:0;top:0}} .cover .m{{font:11pt Tiro;color:#F9DFA6;margin:17mm 0 0}} .cover h1{{font:400 37pt/1.2 Tiro;margin:3mm 0 0;color:#FFF6E0}} .cover .s{{font-size:12.5pt;margin:2.5mm 0 0;color:#FFE9C8}} .cover .by{{position:absolute;left:0;right:0;bottom:5mm;font:10pt NS;color:#FBE6BC;margin:0}}
.back .in{{top:58mm}} .back h2{{font:400 20pt/1.4 Tiro;color:#FFF1D0;margin:6mm 14mm 4mm}} .back p{{font-size:11pt;margin:0 18mm 3mm;color:#F3EAEA}} .back .u{{font:15pt NS;color:#F9DFA6;margin-top:8mm}}
.ch{{break-before:page}} header{{position:relative;overflow:hidden;background:var(--c);border-radius:4mm;color:#fff;display:flex;align-items:center;gap:6mm;margin:0 0 4.5mm;break-inside:avoid}} header.big{{padding:6.5mm 7mm 7.5mm}} header.sm{{padding:5mm 7mm 5.5mm}} header .ic{{line-height:0;position:relative}} header .ht{{position:relative;flex:1}} header h1{{font:400 22pt/1.25 Tiro;margin:0}} header.sm h1{{font-size:20pt}} header .no{{font-size:9pt!important;line-height:1.4!important;margin:0 0 .6mm!important;opacity:.9}} header .su{{font-size:11.5pt!important;line-height:1.45!important;margin:.8mm 0 0!important;color:#FFEBC6}}
.chips{{display:flex;flex-wrap:wrap;gap:1.6mm;align-items:center;font-size:9.4pt!important;line-height:1.3!important;margin:0 0 3.4mm!important}} .chips b{{color:var(--c);margin-right:1mm}} .chips span{{border:.3mm solid var(--c);color:var(--c);border-radius:3mm;padding:.6mm 2.6mm}}
h2{{font:400 14.5pt/1.4 Tiro;color:var(--c);margin:4.6mm 0 1.4mm;break-after:avoid}} .chips+h2,header+h2{{margin-top:1mm}}
.msg{{background:color-mix(in srgb,var(--c) 9%,#fff);border-left:1.2mm solid var(--c);border-radius:0 2.5mm 2.5mm 0;padding:3mm 4.5mm 3.2mm;margin:4mm 0 3.5mm;break-inside:avoid;font-size:11.8pt}} .msg b{{display:block;color:var(--c);font-size:9.6pt;line-height:1.5;margin-bottom:.6mm}}
.note{{font-size:9.3pt!important;line-height:1.55!important;color:#5d5259;margin:2.4mm 0 0!important;break-inside:avoid}} .end{{text-align:center;color:var(--c);font-weight:700;font-size:10.3pt!important;margin:3.6mm 0 0!important;break-before:avoid}} .sign{{text-align:right;font-weight:700;color:{M};margin-top:5mm}}
.box,.card{{background:#FFF6E3;border:.3mm solid {G};border-radius:2.5mm;padding:3mm 4.5mm;margin:1mm 0 3.5mm;break-inside:avoid;font-size:10.8pt;line-height:1.68}} .box.big{{text-align:center;font:17pt Tiro;color:{M};background:none;border:0;padding:1mm}}
.st{{list-style:none;margin:0;padding:0;counter-reset:s}} .st li{{counter-increment:s;position:relative;padding:0 0 2.6mm 11mm;line-height:1.68;break-inside:avoid}} .st li::before{{content:counter(s,devanagari);position:absolute;left:0;top:.6mm;width:7mm;height:7mm;border-radius:50%;background:{M};color:#fff;font:700 10.5pt/7mm NS;text-align:center}}
.sm2{{columns:2;column-gap:6mm;list-style:none;margin:0 0 2.5mm;padding:0;font-size:10.8pt}} .sm2 li{{padding-left:5mm;position:relative;line-height:1.75;break-inside:avoid}} .sm2 li::before{{content:"";position:absolute;left:0;top:2.2mm;width:2.4mm;height:2.4mm;border-radius:50%;background:{G}}}
.fl{{display:flex;flex-wrap:wrap;gap:2mm}} .fl span{{background:{M};color:#fff;border-radius:3.5mm;padding:.7mm 3.2mm;font-size:10.2pt}}
table{{width:100%;border-collapse:collapse}} tr{{break-inside:avoid}} thead{{display:table-header-group}} .dt{{font-size:9.4pt;line-height:1.4}} .dt th{{text-align:left;color:#fff;background:{M};padding:1.3mm 1.4mm;font-size:8.9pt}} .dt td{{padding:1.15mm 1.4mm;border-bottom:.2mm solid #EADFE2;vertical-align:middle}} .dt tr:nth-child(even) td{{background:#FCF8F5}} .dt .i{{width:5mm}} .dt i{{display:block;width:2.8mm;height:2.8mm;border-radius:50%}}
.sl{{break-inside:avoid;border-bottom:.2mm solid #E2D3AE;padding:0 0 2.2mm;margin:0 0 2.8mm}} .sk{{text-align:center;font:13.4pt/1.6 Tiro;color:{M};margin:0 0 .8mm}} .ar{{font-size:10.3pt;line-height:1.62;margin:0;text-align:center;color:#443a40}}
.aarti p{{text-align:center;font-size:10.8pt;line-height:1.6;margin-bottom:2.2mm;break-inside:avoid}}
.toc{{list-style:none;margin:0;padding:0}} .toc li{{break-inside:avoid}} .toc a{{display:flex;align-items:center;gap:3.5mm;color:#241D22;text-decoration:none;border-bottom:.2mm solid #EDE3E0;padding:.6mm 0;min-height:7mm;line-height:1.28;font-size:10.6pt}} .toc .ti{{width:9mm;line-height:0;text-align:center}} .toc .ti i{{display:inline-block;width:2.4mm;height:2.4mm;border-radius:50%;background:{G}}} .toc .tt{{flex:1}} .toc small{{display:block;font-size:8.4pt;color:#6b6470}} .toc a::after{{content:attr(data-p);color:{M};font-weight:700}} @page toc{{@top-left{{content:"विषय-सूची"}}}} #toc{{page:toc}}
.sh a{{padding:.12mm 0;min-height:5.8mm;font-size:10pt;line-height:1.2}} .sh small{{font-size:8.2pt}} .sh svg{{width:7mm;height:7mm}}
.t1 p{{font-size:11.2pt;line-height:1.67;margin-bottom:2.05mm}} .t2 p{{font-size:11pt;line-height:1.58;margin-bottom:1.65mm}} .t1 h2{{margin:3.7mm 0 1mm;font-size:14pt}} .t2 h2{{margin:2.8mm 0 .7mm;font-size:13.5pt}} .t1 .msg,.t2 .msg{{margin:3mm 0 2.4mm;padding:2.2mm 4.5mm 2.4mm;font-size:11.2pt;line-height:1.6}} .t1 header.big{{padding:5mm 7mm 6mm;margin-bottom:3.5mm}} .t2 header.big{{padding:3.6mm 7mm 4.6mm;margin-bottom:3mm}}
.t1 .dt td{{padding:.8mm 1.4mm}} .t2 .dt td{{padding:.45mm 1.4mm}} .t2 .dt{{font-size:9pt;line-height:1.3}} .t1 .aarti p,.t2 .aarti p{{font-size:10.6pt;line-height:1.5;margin-bottom:1.6mm}}
h2{{padding-top:1.5mm;margin-top:3.1mm}} .ch p,.st li{{padding-top:.7mm}} .t1 h2{{margin-top:2.3mm}} .ch.t2 h2{{padding-top:1.1mm;margin:1.1mm 0 .4mm}} .chips+h2,header+h2{{margin-top:0}} .ch p{{margin-bottom:1.8mm}} .t1 p{{margin-bottom:1.35mm}} .ch.t2 p{{padding-top:.45mm;margin-bottom:.8mm;line-height:1.56}} .ch header p,.ch .chips,.ch .sk,.ch .ar,.ch .fl{{padding-top:0}} .msg b{{margin-bottom:.3mm}} .ch.t2 header p,.ch.t2 .chips,.ch.t2 .sk,.ch.t2 .ar{{padding-top:0}}'''
    def build(s,out,cover,cover_text,back,back_bg,jpg):
        li=lambda i,n,h,k:f'<li><a href="#{i}"><span class="ti">{icon(k[0],k[1],8,False) if k else "<i></i>"}</span><span class="tt">{n}'+(f'<small>{h}</small>' if h else '')+'</span></a></li>'
        doc=f'<!doctype html><html lang="hi"><head><meta charset="utf-8"><title>{s.title}</title><style>{s.css()}</style></head><body><section class="full cover">{cover}<div class="in">{cover_text}</div><p class="by">ज्योतिष तर्क · jyotishtark.in</p></section><section class="ch" id="toc" style="--c:{s.main}"><header class="sm">{s.edge}<div class="ht"><h1>विषय-सूची</h1></div></header><ul class="toc{" sh" if len(s.toc)<22 else ""}">{"".join(li(*x) for x in s.toc)}</ul></section>{s.body}<section class="full back ch" style="page:full;background:{back_bg}"><div class="in">{back}<p class="u">jyotishtark.in</p><p>ज्योतिष तर्क, लखनऊ</p></div></section></body></html>'
        JS="const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage();await p.goto('file:///tmp/kbook.html');await p.evaluate(()=>document.fonts.ready);await p.pdf({path:'/tmp/kbook.pdf',preferCSSPageSize:true,printBackground:true,outline:true,tagged:true});await b.close()})()"
        pg,lev,base,done={},{},{},set()
        for _ in range(8):   # a section that spills a little is set tighter, and put back if that does not save the page; page numbers are filled in
            x=re.sub(r'class="ch @([a-z0-9-]+)@"',lambda m:f'class="ch{" t%d"%min(lev[m[1]],2)+(" t%d"%lev[m[1]] if lev[m[1]]>2 else "") if lev.get(m[1]) else ""}{"".join(" "+c for c,r in getattr(s,"wide",[]) if re.fullmatch(r,m[1]))}"',doc)
            x=re.sub(r'<a href="#([a-z0-9-]+)">',lambda m:f'<a href="#{m[1]}" data-p="{dev(pg.get(m[1],""))}">',x)
            open('/tmp/kbook.html','w',encoding='utf8').write(x); subprocess.run(['node','-e',JS],check=True)
            r=PdfReader('/tmp/kbook.pdf'); new={k.lstrip('/'):r.get_destination_page_number(v)+1 for k,v in r.named_destinations.items()}; O=sorted(new.values())+[len(r.pages)]; again=False
            with pdfplumber.open('/tmp/kbook.pdf') as pdf:
                for i,w in s.want.items():
                    n=min(o for o in O if o>new[i])-new[i]; base.setdefault(i,n)
                    if i in done: continue
                    if n<base[i] or (w and n<=w): done.add(i); continue
                    low=max((z['bottom'] for z in pdf.pages[new[i]+n-2].extract_words() if 50<z['top']<545),default=0)
                    if n>1 and (w or low<getattr(s,'thin',230)) and lev.get(i,0)<getattr(s,'maxlev',2): lev[i]=lev.get(i,0)+1; again=True
                    elif lev.get(i): lev[i]=0; done.add(i); again=True
                    else: done.add(i)
            if new==pg and not again: break
            pg=new
        else: print('NOT SETTLED')
        assert all(i in pg for i,_,_,_ in s.toc)
        w=PdfWriter(clone_from='/tmp/kbook.pdf'); w.add_metadata({'/Title':s.title,'/Author':'ज्योतिष तर्क'}); w.compress_identical_objects(); w.write(out)
        subprocess.run(['pdftoppm','-r','110','-f','1','-l','1','-singlefile','-png',out,'/tmp/kcover'],check=True)
        from PIL import Image
        im=Image.open('/tmp/kcover.png').convert('RGB'); im.resize((420,round(420*im.height/im.width)),Image.LANCZOS).save(jpg,quality=88)
        print({k:v for k,v in lev.items() if v},len(r.pages),'pages',os.path.getsize(out))
