#!/usr/bin/env python3
"""Home page v3 (Dec 2026): one design, shorter page, things that bring people back.

usage:  python3 tools/home/build_home3.py      -> rewrites index.html (<main>) and en/index.html (new blocks), writes jt-bhava.js
Order (Hindi): hero with AI ask box · trust bar · "आपका आज" (panchang + your rashi today) · services ·
reports · free tools · rashi 2027 · founder + reviews · festivals · articles · FAQ · everything else (collapsed).
"""
raise SystemExit("Old home generator, not used since Dec 2026: edit index.html, then run build_twins.py")
import os, re, sys, json
if "--old" not in sys.argv: sys.exit("Retired: edit index.html, then run tools/home/build_twins.py (this old builder would undo later changes).")
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, HERE)
import build_home as v2  # noqa: E402  (services, rashi grid, founder, trust, form, CSS)

def rd(p): return open(os.path.join(ROOT, p), encoding='utf-8').read()
CALM = [  # entrance effects fade in place; nothing slides, scales or loops
    ('@keyframes jhUp{from{opacity:0;transform:translateY(18px)}to{opacity:1;transform:none}', '@keyframes jhUp{from{opacity:0}to{opacity:1}'),
    ('@keyframes jhRise{from{opacity:0;transform:translateY(22px) scale(.97)}to{opacity:1;transform:none}', '@keyframes jhRise{from{opacity:0}to{opacity:1}'),
    ('@keyframes jhUpT{from{transform:translateY(14px)}to{transform:none}', '@keyframes jhUpT{from{opacity:.4}to{opacity:1}'),
    ('@keyframes jhPop{0%{opacity:0;transform:translateX(-50%) translateY(10px) scale(.9)}100%{opacity:1;transform:translateX(-50%)}}', '@keyframes jhPop{0%{opacity:0;transform:translateX(-50%)}100%{opacity:1;transform:translateX(-50%)}}'),
]
def wr(p, s):
    if p in ('index.html', 'en/index.html'):
        for x, y in CALM: s = s.replace(x, y)
        s = re.sub(r'\n\s*\.(jh-arch:before|jh-btn\.p:after|jhB \.jh-sky i|jh-r:hover img)\{animation:jh(Spin|Shine|Twinkle|Float)[^}]*\}', '', s)
    open(os.path.join(ROOT, p), 'w', encoding='utf-8').write(s)

# ---------- jt-bhava.js: the daily Moon-transit texts, taken from rashifal.html so both pages say the same ----------
def bhava_js():
    s = rd('rashifal.html')
    a = s.index('const BHAVA_GOCHAR_MATRIX = ') + len('const BHAVA_GOCHAR_MATRIX = ')
    d = 0
    for i in range(a, len(s)):
        if s[i] == '{': d += 1
        elif s[i] == '}':
            d -= 1
            if d == 0: b = i + 1; break
    wr('jt-bhava.js', '/* Daily Moon-transit meanings by house from the Moon sign. Generated from rashifal.html by tools/home/build_home3.py — edit there. */\nwindow.JT_BHAVA = ' + s[a:b] + ';\n')

CSS3 = r'''
/* ===== home v3 start */
.jh-k,.jh-art .t{color:#8A5A12!important}
.jhB-form .alt a{display:inline-block;padding:8px 0;min-height:24px}
.jht [hidden]{display:none!important}
.jht{max-width:980px;margin:0 auto;background:#fff;border:1px solid #E8DCC4;border-radius:22px;box-shadow:0 14px 34px rgba(74,15,18,.08);overflow:hidden}
.jht-tabs{display:flex;gap:2px;overflow-x:auto;scrollbar-width:none;border-bottom:1px solid #EFE3CB;background:#FFFBF3;padding:0 8px}
.jht-tabs::-webkit-scrollbar{display:none}
.jht-tabs button{flex:0 0 auto;display:inline-flex;align-items:center;gap:6px;min-height:52px;padding:0 14px;border:0;background:none;font:600 15.5px Mukta,sans-serif;color:#5A4636;cursor:pointer;border-bottom:3px solid transparent;white-space:nowrap}
.jht-tabs button i{font-style:normal}
.jht-tabs button[aria-selected=true]{color:#7A1F1F;border-bottom-color:#C2410C;background:#fff}
.jhB-form .jht .jh-form{box-shadow:none;border:0;border-radius:0;max-width:none;margin:0}
.jht-x{padding:22px 24px 24px}
.jht-f h2,.jht-w h2{margin:0 0 4px;font:400 24px 'Tiro Devanagari Hindi',serif;color:#2B1810}
.jht-f .sm,.jht-w .sm{margin:0 0 14px;color:#6B5444;font-size:15px}
.jht-2{display:grid;grid-template-columns:1fr 1fr;gap:14px}.jht-1{display:grid;gap:14px}
.jht-fs{border:1px solid #E8DCC4;border-radius:16px;padding:10px 14px 14px;margin:0;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.jht-1 .jht-fs{grid-template-columns:repeat(4,minmax(0,1fr))}
.jht-fs legend{font-weight:700;color:#7A1F1F;padding:0 6px}
.jht-fs label{display:grid;gap:4px;font-size:14px;font-weight:600;color:#5A1414;position:relative}
.jht-fs input{min-height:46px;padding:8px 12px;border:1.5px solid #D9C7A3;border-radius:12px;font:16px Mukta,sans-serif;color:#2B1810;background:#fff;width:100%;box-sizing:border-box}
.jht-fs input[aria-invalid=true]{border-color:#C0392B;box-shadow:0 0 0 3px rgba(192,57,43,.15)}
.jht-ac{position:absolute;top:100%;left:0;right:0;z-index:30;list-style:none;margin:4px 0 0;padding:4px;background:#fff;border:1px solid #E2CFA6;border-radius:12px;box-shadow:0 12px 30px rgba(43,24,16,.14);max-height:220px;overflow:auto}
.jht-ac li{padding:9px 10px;border-radius:8px;cursor:pointer;font-weight:500;color:#2B1810}.jht-ac li:hover{background:#FBF1DC}
.jht-go{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:14px}.jht-err{margin:0;color:#A32020;font-size:14.5px}
.jht-steps{list-style:none;display:flex;gap:6px;margin:0 0 14px;padding:0;counter-reset:s}
.jht-steps li{flex:1;display:flex;align-items:center;gap:8px;padding:8px 10px;border-radius:12px;background:#F6EEDD;color:#7A6656;font-size:14px;font-weight:600}
.jht-steps li b{display:grid;place-items:center;width:26px;height:26px;border-radius:50%;background:#fff;color:#7A1F1F;border:1.5px solid #E2CFA6;flex:0 0 auto}
.jht-steps li.on{background:#7A1F1F;color:#fff}.jht-steps li.on b{border-color:#fff}.jht-steps li.d{background:#E6F2E8;color:#1F6B3A}
.jht-wy{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:10px}
.jht-wy button{display:flex;flex-direction:column;align-items:center;gap:6px;min-height:96px;padding:12px 8px;border:1.5px solid #E8DCC4;border-radius:16px;background:#FFFCF6;font:600 15px Mukta,sans-serif;color:#2B1810;cursor:pointer;text-align:center}
.jht-wy button:hover{border-color:#B8892B;background:#FFF6E4}.jht-wy i{font-style:normal;font-size:28px}
.jht-back{border:0;background:none;color:#7A1F1F;font:600 14.5px Mukta,sans-serif;cursor:pointer;padding:4px 0;margin:0 0 4px}
.jht-wait{display:flex;align-items:center;gap:10px;padding:18px 0;color:#6B5444}
.jht-spin{width:22px;height:22px;border-radius:50%;border:3px solid #EADBC0;border-top-color:#7A1F1F;animation:jhtS 1s linear infinite}@keyframes jhtS{to{transform:rotate(360deg)}}
.jht-ins{margin:0 0 14px;padding-left:22px;display:grid;gap:10px;font-size:16px;line-height:1.6;color:#2B1810}
.jht-lock{border:1.5px dashed #D9B977;background:#FFF8E8;border-radius:16px;padding:14px 16px}
.jht-lock p{margin:4px 0 10px;color:#5A4636;font-size:15px}.jht-cta{display:flex;flex-wrap:wrap;gap:8px}
.jht-ai{margin-top:10px;border:0;background:none;color:#7A1F1F;font:700 15px Mukta,sans-serif;cursor:pointer;text-decoration:underline;padding:4px 0}
@media(max-width:760px){.jht-2{grid-template-columns:1fr}.jht-1 .jht-fs,.jht-fs{grid-template-columns:1fr 1fr}.jht-wy{grid-template-columns:repeat(2,minmax(0,1fr))}.jht-x{padding:16px}.jht-steps li{font-size:12.5px;padding:6px}.jht-tabs button{padding:0 11px;font-size:14.5px}}
@media(max-width:400px){.jht-fs{grid-template-columns:1fr!important}}
.jt-tile{padding:10px 12px;border-radius:14px}
.jt-tile b{font-size:18px;line-height:1.25}
.jt-tile .l{font-size:13px}
.jt-tile small{font-size:12.5px}
@media(min-width:900px){.jt-tiles{grid-template-columns:repeat(3,minmax(0,1fr))!important}}
.jt-wk{margin-top:16px;padding-top:14px;border-top:1px dashed #E2CFA6}
.jt-wk h4{margin:0 0 10px;font:600 17px var(--jt-serif,serif);color:#5A1414}
.jt-wk ul{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:6px}
.jt-wk li{display:flex;flex-direction:column;align-items:center;gap:2px;padding:8px 2px;border-radius:12px;background:#fff;border:1px solid #EADBC0;font-size:13px;color:#4A3628}
.jt-wk li b{font-weight:600;font-size:12.5px}.jt-wk li span{font:600 18px Mukta,sans-serif;color:#2B1810}
.jt-wk li i,.jt-wk .lg i{display:inline-block;width:10px;height:10px;border-radius:50%;background:#C9B48C}
.jt-wk .g{}.jt-wk li.g{background:#EEF7EF;border-color:#BFE0C6}.jt-wk li.c{background:#FDF0EE;border-color:#F0C9C2}.jt-wk li.m{background:#FFF8E8;border-color:#EBD9A8}
.jt-wk li.g i,.jt-wk .lg i.g{background:#2E8B4E}.jt-wk li.m i,.jt-wk .lg i.m{background:#D4A017}.jt-wk li.c i,.jt-wk .lg i.c{background:#C0392B}
.jt-wk .lg{margin:10px 0 0;font-size:13.5px;color:#6B5444;display:flex;flex-wrap:wrap;align-items:center;gap:4px 8px}
.jhB .jh-wrap>*,.jhA .jh-wrap>*{min-width:0}
@media(max-width:860px){.jhB .jh-wrap,.jhA .jh-wrap{grid-template-columns:minmax(0,1fr)}}
.jt2>*{min-width:0}
@media(max-width:860px){.jt2{grid-template-columns:minmax(0,1fr)!important}}
/* ===== home v3 additions ===== */
.jh-ask{display:flex;align-items:center;gap:8px;margin:0 0 10px;padding:6px 6px 6px 14px;max-width:580px;background:#fff;border:1.5px solid var(--gd2);border-radius:18px;box-shadow:0 14px 34px rgba(74,15,18,.14)}
.jh-ask:focus-within{border-color:var(--gd);box-shadow:0 0 0 4px rgba(233,194,122,.35),0 14px 34px rgba(74,15,18,.14)}
.jh-ask .o{flex:none;width:34px;height:34px;border-radius:50%;display:grid;place-items:center;background:radial-gradient(circle at 36% 30%,#FFF3C4,#E9B949 40%,#B8892B 70%,#5A1430);color:#fff;font-size:16px}
.jh-ask input,html body .jh-ask input#jhAskQ{flex:1;min-width:0;min-height:48px;border:0!important;outline:0!important;box-shadow:none!important;background:transparent!important;padding:0 8px 0 4px!important;border-radius:0;font:inherit;font-size:17px;color:var(--ink)}
.jh-ask input#jhAskQ:focus{box-shadow:none!important;outline:0!important}
.jh-ask button{flex:none;min-height:48px;padding:0 20px;border:0;border-radius:13px;background:linear-gradient(120deg,#4A1230,#7A1F1F);color:#fff;font:700 16px inherit;font-family:inherit;cursor:pointer}
.jh-askx{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin:0 0 18px;font-size:14px;color:var(--mu)}
.jh-askx button{border:1px solid var(--ln);background:rgba(255,255,255,.85);border-radius:999px;padding:5px 12px;font:600 14px inherit;font-family:inherit;color:var(--mr2);cursor:pointer}
.jh-askx button:hover{border-color:var(--gd)}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}

.jh-today{background:linear-gradient(180deg,#F6ECDA,var(--iv))}
.jt2{display:grid;grid-template-columns:.95fr 1.05fr;gap:20px;align-items:stretch}
.jt-pan{position:relative;overflow:hidden;border-radius:24px;padding:24px;color:#F6E7C8;background:radial-gradient(circle at 85% 0,rgba(233,194,122,.25),transparent 45%),linear-gradient(150deg,#1E0B16,#3B0F26 55%,#5A1430);box-shadow:0 22px 50px rgba(30,11,22,.3)}
.jt-pan:before{content:"";position:absolute;inset:0;opacity:.5;pointer-events:none;background-image:radial-gradient(1.3px 1.3px at 24px 30px,#fff 50%,transparent 51%),radial-gradient(1px 1px at 120px 80px,#F1D99A 50%,transparent 51%),radial-gradient(1.2px 1.2px at 200px 24px,#fff 50%,transparent 51%),radial-gradient(1px 1px at 70px 140px,#fff 50%,transparent 51%);background-size:260px 170px}
.jt-pan>*{position:relative}
.jt-pan{display:flex;flex-direction:column;padding:26px 26px 24px}
.jt-pan .k{color:var(--gd2);font-weight:700;font-size:14px;letter-spacing:.08em}
.jt-pan h3{font-family:'Tiro Devanagari Hindi',serif;font-weight:400;font-size:34px;line-height:1.2;color:#fff;margin:4px 0 2px}
.jt-pan .sub{margin:0 0 6px;color:#F1D99A;font-size:17px;font-weight:600;min-height:1.4em}
.jt-loc{margin:0 0 14px;min-height:34px;color:#E9DDC0;font-size:15px;display:flex;flex-wrap:wrap;gap:6px;align-items:center}.jt-loc button,.jt-loc select{min-height:32px;border-radius:999px;border:1px solid rgba(241,217,154,.5);background:rgba(255,255,255,.08);color:#F1D99A;font:inherit;font-size:14px;padding:3px 12px;cursor:pointer}.jt-loc select option,.jt-loc select optgroup{color:#222;background:#fff}
.jt-tiles{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:0 0 14px}
.jt-tile{padding:12px 14px;border-radius:16px;background:rgba(255,255,255,.07);border:1px solid rgba(241,217,154,.22)}
.jt-tile .l{display:block;font-size:14px;font-weight:600;color:var(--gd2)}
.jt-tile b{display:block;font-size:21px;line-height:1.3;color:#fff;font-weight:700}
.jt-tile small{display:block;font-size:13.5px;color:#E9D8B8;line-height:1.35;margin-top:2px}
.jt-times{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin:0 0 14px}.jt-tm{min-width:0}.jt-tm p.x span{color:#E9D8B8;text-decoration:line-through;font-weight:500}.jt-tm p em{font-style:normal;color:#FCA5A5;font-size:12.5px}
.jt-tm{padding:12px 14px;border-radius:16px;background:rgba(0,0,0,.18);border:1px solid rgba(255,255,255,.08)}
.jt-tm h4{margin:0 0 6px;font-size:15px;font-weight:700}.jt-tm.g h4{color:#86EFAC}.jt-tm.r h4{color:#FCA5A5}
.jt-tm p{display:flex;flex-direction:column;margin:8px 0 0;font-size:13.5px;color:#E9D8B8;line-height:1.3}.jt-tm p span{color:#fff;font-size:17px;font-weight:600;white-space:nowrap}
.jt-sun{display:flex;flex-wrap:wrap;justify-content:space-around;gap:8px 16px;margin:0 0 16px;padding:12px;border-radius:16px;background:rgba(255,255,255,.05);font-size:16px;color:#fff}
.jt-sun span{white-space:nowrap}.jt-sun i{font-style:normal;color:var(--gd2);font-size:14px;margin-right:4px}
.jt-pan .go{align-self:center;margin-top:auto;display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:56px;padding:0 34px;border-radius:16px;background:linear-gradient(135deg,#F1D99A,#D4A64A);color:#3B0F26;font-size:19px;font-weight:800;box-shadow:0 10px 26px rgba(0,0,0,.3);transition:transform .15s}
.jt-pan .go:hover{transform:translateY(-2px)}
@media (max-width:420px){.jt-tiles,.jt-times{grid-template-columns:1fr 1fr;gap:8px}.jt-tile,.jt-tm{padding:10px}.jt-tile b{font-size:18px}.jt-tm p span{font-size:14px;white-space:nowrap;letter-spacing:-.2px}.jt-pan{padding:20px 16px}.jt-pan .go{width:100%}}
.jt-sk{display:block;height:14px;margin:6px 0;border-radius:7px;background:linear-gradient(90deg,rgba(255,255,255,.08),rgba(255,255,255,.2),rgba(255,255,255,.08));background-size:200% 100%;animation:jtSk 1.3s infinite}
@keyframes jtSk{to{background-position:-200% 0}}
.jt-me{background:#fff;border:1px solid var(--ln);border-radius:24px;padding:22px;box-shadow:0 14px 34px rgba(74,15,18,.08)}
.jt-me h3{font-family:'Tiro Devanagari Hindi',serif;font-weight:400;font-size:26px;color:var(--mr2);margin:0}
.jt-me .sm{margin:2px 0 12px;color:var(--mu);font-size:14px}.jt-me .sm a{color:var(--mr);font-weight:600}
.jt-rp{display:grid;grid-template-columns:repeat(6,1fr);gap:8px}
.jt-rp button{display:flex;flex-direction:column;align-items:center;gap:2px;padding:6px 2px;border:1.5px solid transparent;border-radius:14px;background:var(--iv);cursor:pointer;font:600 13.5px inherit;font-family:inherit;color:var(--mr2);transition:border-color .15s,transform .15s}
.jt-rp button img{width:44px;height:44px;border-radius:50%}
.jt-rp button:hover{transform:translateY(-2px)}.jt-rp button[aria-pressed=true]{border-color:var(--gd);background:#FFF4DC;box-shadow:0 6px 16px rgba(184,137,43,.25)}
.jt-out{margin-top:14px;padding:14px 16px;border-radius:16px;background:var(--iv);border:1px dashed var(--ln);min-height:120px;font-size:15.5px;line-height:1.6;color:#4A3628}
.jt-out.on{border-style:solid;background:linear-gradient(180deg,#FFFBF2,#FFF5E2)}
.jt-out .hd{display:flex;align-items:center;gap:10px;margin-bottom:8px}.jt-out .hd img{width:46px;height:46px;border-radius:50%}
.jt-out .hd b{display:block;font-size:18px;color:var(--mr2)}.jt-out .hd small{color:var(--mu);font-size:13.5px}
.jt-meter{height:8px;border-radius:99px;background:#EADFC9;overflow:hidden;margin:4px 0 2px}.jt-meter i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,#B8892B,#22A06B)}
.jt-out .lv{font-size:13.5px;font-weight:700;color:var(--mr)}
.jt-out p{margin:8px 0 0}
.jt-out .row{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}.jt-out .row .jh-btn{min-height:44px;font-size:15px;padding:0 16px}
.jt-out .row button.jh-btn{cursor:pointer;font-family:inherit}

.jh-rep{display:grid;grid-template-columns:repeat(3,1fr);gap:18px}
.jh-rp{position:relative;display:flex;flex-direction:column;background:#fff;border:1px solid var(--ln);border-radius:22px;padding:22px;color:var(--ink);transition:transform .2s,box-shadow .2s}
.jh-rp:hover{transform:translateY(-3px);box-shadow:0 18px 40px rgba(74,15,18,.14)}
.jh-rp.best{border:2px solid var(--gd);background:linear-gradient(180deg,#FFFBF1,#fff)}
.jh-rp .tag{position:absolute;top:-12px;left:22px;background:var(--mr);color:#fff;font-size:12.5px;font-weight:700;padding:3px 12px;border-radius:99px}
.jh-rp .ic{font-size:30px}.jh-rp h3{font-family:'Tiro Devanagari Hindi',serif;font-weight:400;font-size:25px;color:var(--mr2);margin:6px 0 2px}
.jh-rp .pr{font-size:28px;font-weight:800;color:var(--mr)}.jh-rp .pr small{font-size:14px;font-weight:600;color:var(--mu);margin-left:6px}
.jh-rp ul{margin:12px 0 16px;padding:0;list-style:none;display:grid;gap:6px;font-size:15px;color:#4A3628}
.jh-rp li:before{content:"✓";color:#15803D;font-weight:800;margin-right:8px}
.jh-rp .go{margin-top:auto;display:flex;align-items:center;justify-content:center;min-height:48px;border-radius:14px;background:var(--mr);color:#fff;font-weight:700}
.jh-rp{padding:16px 18px;border-radius:18px}.jh-rp .ic{font-size:24px}.jh-rp h3{font-size:21px;margin:4px 0 0}
.jh-rp .pr{font-size:23px}.jh-rp ul{margin:8px 0 12px;gap:4px;font-size:14.5px}.jh-rp .go{min-height:42px;border-radius:12px}
.jh-mrp{margin-top:22px}.jh-mrh{margin:0 0 10px;font-weight:700;color:var(--mr2);font-size:17px}
.jh-mrg{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:10px}
.jh-mrg a{display:flex;align-items:center;gap:12px;padding:12px 14px;background:#FFFCF6;border:1px solid var(--ln);border-radius:14px;color:var(--ink);transition:border-color .2s,background-color .2s}
.jh-mrg a:hover{border-color:var(--gd);background:#FFF8EA}
.jh-mrg i{font-style:normal;font-size:20px;width:38px;height:38px;flex:0 0 38px;border-radius:10px;background:#FBF1DD;display:grid;place-items:center}
.jh-mrg span{flex:1;min-width:0;display:flex;flex-direction:column;line-height:1.3}.jh-mrg b{font-size:15.5px;color:var(--mr2)}.jh-mrg small{font-size:13px;color:var(--mu)}
.jh-mrg em{font-style:normal;font-weight:800;color:var(--mr);font-size:16px;white-space:nowrap}
@media (max-width:760px){.jh-rep>a{flex:0 0 78%}.jh-rp ul{font-size:14px}.jh-mrg{grid-template-columns:1fr 1fr;gap:8px}.jh-mrg a{padding:9px 10px;gap:8px;flex-wrap:wrap}.jh-mrg i{width:30px;height:30px;flex:0 0 30px;font-size:16px}.jh-mrg b{font-size:14px}.jh-mrg small{display:none}.jh-mrg em{font-size:14px}}
.jh-note{text-align:center;margin:16px 0 0;color:var(--mu);font-size:14.5px}.jh-note a{color:var(--mr);font-weight:700}

.jh-tools{display:grid;grid-template-columns:repeat(4,1fr);gap:12px}
.jh-tl{display:flex;align-items:center;gap:12px;padding:14px;border-radius:16px;background:#fff;border:1px solid var(--ln);color:var(--ink);transition:transform .15s,border-color .15s}
.jh-tl:hover{transform:translateY(-2px);border-color:var(--gd)}
.jh-tl i{flex:none;width:44px;height:44px;border-radius:12px;display:grid;place-items:center;font-style:normal;font-size:22px;background:var(--iv2)}
.jh-tl b{display:block;font-size:16px;color:var(--mr2)}.jh-tl small{display:block;font-size:13px;color:var(--mu);line-height:1.35}

.jh-art{display:grid;grid-template-columns:repeat(3,1fr);gap:18px}
.jh-art a{display:flex;flex-direction:column;background:#fff;border:1px solid var(--ln);border-radius:20px;overflow:hidden;color:var(--ink);transition:transform .2s,box-shadow .2s}
.jh-art a:hover{transform:translateY(-3px);box-shadow:0 18px 40px rgba(74,15,18,.12)}
.jh-art img{width:100%;aspect-ratio:16/9;object-fit:cover;display:block;background:var(--iv2)}
.jh-art .bd{padding:14px 16px 16px}.jh-art .t{font-size:12.5px;font-weight:700;color:var(--gd)}.jh-art h3{margin:4px 0 6px;font-size:18px;line-height:1.4;color:var(--mr2)}.jh-art p{margin:0;font-size:14.5px;color:var(--mu);line-height:1.5}

.jh-faq details{background:#fff;border:1px solid var(--ln);border-radius:16px;margin-bottom:10px;padding:0 18px}
.jh-faq summary{cursor:pointer;list-style:none;padding:16px 28px 16px 0;position:relative;font-weight:700;font-size:17px;color:var(--mr2)}
.jh-faq summary::-webkit-details-marker{display:none}
.jh-faq summary:after{content:"+";position:absolute;right:0;top:12px;font-size:24px;color:var(--gd)}
.jh-faq details[open] summary:after{content:"–"}
.jh-faq details p{margin:0 0 16px;font-size:16px;line-height:1.65;color:#4A3628}.jh-faq a{color:var(--mr);font-weight:600}

.jh-more>summary{list-style:none;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:10px;margin:0 auto;max-width:520px;min-height:56px;border-radius:16px;background:#fff;border:1.5px solid var(--gd2);font-weight:700;font-size:17px;color:var(--mr2)}
.jh-more>summary::-webkit-details-marker{display:none}.jh-more[open]>summary{margin-bottom:10px}
.jh-more .rs-others{margin-top:28px!important}

.jh-sec .jh-st h2{margin-top:4px}
@media (max-width:980px){.jt2{grid-template-columns:1fr}.jh-rep{grid-template-columns:1fr;max-width:560px;margin:0 auto}.jh-tools{grid-template-columns:repeat(2,1fr)}.jh-art{grid-template-columns:1fr 1fr}}
@media (max-width:760px){.jh-ask{padding-left:10px}.jh-ask input{font-size:16px}.jh-ask button{padding:0 14px}
  .jt-rp{grid-template-columns:repeat(4,1fr)}.jt-pan h3{font-size:28px}.jh-tools{grid-template-columns:1fr 1fr;gap:8px}.jh-tl{padding:10px;gap:8px}.jh-tl i{width:36px;height:36px;font-size:18px}.jh-tl b{font-size:14.5px}.jh-tl small{display:none}
  .jh-art{grid-template-columns:1fr}.jh-art a{flex-direction:row}.jh-art img{width:120px;aspect-ratio:1;flex:none}.jh-art p{display:none}.jh-art h3{font-size:16px}}
@media (prefers-reduced-motion:reduce){.jt-sk{animation:none}}
.jh-svc4 .jh-grid{grid-template-columns:repeat(4,1fr)}
.jh .jt-fest-strip{max-width:none!important;padding:0!important;margin:0 0 40px!important}.jh .jt-fest-strip h2{font-family:'Tiro Devanagari Hindi',serif;font-weight:400;color:var(--mr2)}
@media (max-width:980px){.jh-svc4 .jh-grid{grid-template-columns:repeat(2,1fr)}}
@media (max-width:760px){.jh .jt-fest-strip .fx-days{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;gap:10px;padding-bottom:6px;scrollbar-width:thin}
  .jh .jt-fest-strip .fx-days>a{flex:0 0 72%;scroll-snap-align:start}
  #jt-reviews .jtr-grid>.jtr-card:nth-child(n+4){display:none}
  .jh-rep{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;gap:12px;max-width:none;padding:14px 2px 8px;margin:0 -16px;padding-left:16px;padding-right:16px}.jh-rep>a{flex:0 0 84%;scroll-snap-align:center}}
'''

# ---------------- text per language ----------------
L = {
 'hi': dict(
   pre='', ex=['मेरी शादी कब होगी?', 'नौकरी में बदलाव करूँ या नहीं?', 'आज राहुकाल कब है?'],
   ph=['अपना प्रश्न लिखिए — जैसे: मेरी शादी कब होगी?', 'जैसे: नौकरी कब लगेगी?', 'जैसे: साढ़ेसाती में क्या करें?', 'जैसे: आज कौन-सा काम शुभ है?'],
   ask_lbl='ज्योतिष एक्सपर्ट से पूछें', ask_btn='पूछें', ex_lbl='लोग पूछते हैं:',
   today_k='आज · <span id="jtCity">लखनऊ</span>', today_h='आपका आज', today_p='आज का पंचांग और आपकी राशि पर चंद्रमा का गोचर — रोज़ बदलता है।',
   pan_k='आज का पंचांग', full_pan='पूरा पंचांग देखें', pan_href='panchang.html',
   pick_h='आपकी राशि का आज', pick_sm='अपनी चंद्र राशि चुनें — याद रखी जाएगी। राशि नहीं पता? <a href="kundali-form.html">मुफ़्त कुंडली से जानें</a>',
   pick_ph='👆 अपनी राशि चुनें — आज का संकेत यहाँ दिखेगा।',
   names=['मेष','वृषभ','मिथुन','कर्क','सिंह','कन्या','तुला','वृश्चिक','धनु','मकर','कुंभ','मीन'],
 ),
 'en': dict(
   pre='../', ex=['When will I get married?', 'Should I change my job?', 'When is Rahu kaal today?'],
   ph=['Type your question — e.g. When will I get married?', 'e.g. When will I get a job?', 'e.g. What to do in sade sati?', 'e.g. What is good to do today?'],
   ask_lbl='Ask Jyotish Expert', ask_btn='Ask', ex_lbl='People ask:',
   today_k='TODAY · <span id="jtCity">LUCKNOW</span>', today_h='Your day today', today_p="Today's panchang and the Moon's transit over your sign — changes every day.",
   pan_k="TODAY'S PANCHANG", full_pan='See the full panchang', pan_href='panchang.html',
   pick_h='Your sign today', pick_sm='Pick your Moon sign — we\'ll remember it. Don\'t know it? <a href="kundali-form.html">Find it with the free kundali</a>',
   pick_ph='👆 Pick your sign — today\'s reading shows here.',
   names=['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'],
 )}
KEYS = [k for k, _ in v2.RASHI]

def ask_html(lg):
    t = L[lg]
    return (f'<form class="jh-ask" id="jhAsk" role="search"><span class="o" aria-hidden="true">✦</span><label class="sr" for="jhAskQ">{t["ask_lbl"]}</label>'
            f'<input id="jhAskQ" type="text" maxlength="300" autocomplete="off" placeholder="{t["ph"][0]}"><button type="submit">✨ {t["ask_btn"]}</button></form>'
            f'<p class="jh-askx">{t["ex_lbl"]} ' + ''.join(f'<button type="button" data-ask="{q}">{q}</button>' for q in t['ex']) + '</p>')

def today_html(lg):
    t, pre = L[lg], L[lg]['pre']
    sk = '<dd><span class="jt-sk" style="width:70%"></span></dd>'
    return (f'<section class="jh-sec jh-today" id="jhToday" data-lang="{lg}"><div class="jh-wrap"><div class="jh-st"><span class="jh-k">{t["today_k"]}</span><h2 class="jh-h">{t["today_h"]}</h2><p>{t["today_p"]}</p></div>'
            f'<div class="jt2"><div class="jt-pan"><span class="k">{t["pan_k"]}</span><h3 id="jtD">&nbsp;</h3><p class="sub" id="jtM"></p><p class="jt-loc" id="jtL"></p><div class="jt-tiles" id="jtP">' + '<div class="jt-tile"><span class="jt-sk" style="width:40%"></span><span class="jt-sk" style="width:80%"></span></div>' * 4 + '</div>'
            f'<div class="jt-times" id="jtT"></div><div class="jt-sun" id="jtS"></div><p class="jt-fest" id="jtF" hidden></p><a class="go" href="{t["pan_href"]}">📅 {t["full_pan"]}</a></div>'
            f'<div class="jt-me"><h3>{t["pick_h"]}</h3><p class="sm">{t["pick_sm"]}</p><div class="jt-rp" id="jtRp">' +
            ''.join(f'<button type="button" data-r="{i}" aria-pressed="false"><img src="{pre}images/ui/rashi-{k}.webp" alt="" width="44" height="44" loading="lazy">{t["names"][i]}</button>' for i, k in enumerate(KEYS)) +
            f'</div><div class="jt-out" id="jtOut" aria-live="polite">{t["pick_ph"]}</div></div></div></div></section>')

# English one-liners for the Moon's house from your sign (same scores as the Hindi texts)
EN_HOUSE = {1: ("Moon in your own sign", "Confidence and clear decisions; a good day to start things yourself.", "Wear a white or saffron tilak when you leave home."),
 2: ("2nd house — money & speech", "Pending payments and family matters move; speak gently.", "Keep a small silver coin in your wallet."),
 3: ("3rd house — courage", "New initiatives, calls and short trips go well.", "Feed birds or help a younger sibling."),
 4: ("4th house — home", "Slow down; finish pending home and paperwork instead of risky moves.", "Take your mother's blessings."),
 5: ("5th house — ideas", "Good for study, creative work and planning.", "Offer yellow flowers or sweets at a temple."),
 6: ("6th house — overcoming", "Problems, competition and debts are easier to handle today.", "Feed a dog or help someone in need."),
 7: ("7th house — partners", "Good for meetings, deals and time with your partner.", "Offer water to the Sun in the morning."),
 8: ("8th house — Chandrashtama", "A day for caution: avoid big decisions, arguments and risky money moves.", "Chant 'Om Namah Shivaya' 11 times."),
 9: ("9th house — fortune", "Luck and the help of elders are with you.", "Touch an elder's feet or visit a temple."),
 10: ("10th house — career", "Strong for work; your effort gets noticed.", "Light a lamp before starting work."),
 11: ("11th house — gains", "One of the best days: gains, wishes and friends' support.", "Share sweets with friends or colleagues."),
 12: ("12th house — expenses", "Watch expenses and rest well; good for prayer and charity.", "Donate something white, like rice or milk.")}

def today_js(lg):
    t, pre = L[lg], L[lg]['pre']
    en_house = json.dumps({k: list(v) for k, v in EN_HOUSE.items()}, ensure_ascii=False)
    return '<script>(function(){var LG="%s",PRE="%s",N=%s,K=%s,EH=%s,PH=%s;' % (lg, pre, json.dumps(t['names'], ensure_ascii=False), json.dumps(KEYS), en_house, json.dumps(t['ph'], ensure_ascii=False)) + r'''
var HI=["मेष","वृषभ","मिथुन","कर्क","सिंह","कन्या","तुला","वृश्चिक","धनु","मकर","कुंभ","मीन"],ORD=["पहले","दूसरे","तीसरे","चौथे","पाँचवें","छठे","सातवें","आठवें","नौवें","दसवें","ग्यारहवें","बारहवें"],OE=["1st","2nd","3rd","4th","5th","6th","7th","8th","9th","10th","11th","12th"];
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
function load(s){return new Promise(function(ok,no){var x=document.createElement("script");x.src=PRE+s;x.onload=ok;x.onerror=no;document.head.appendChild(x);});}
function ask(q){var n=0;(function t(){if(window.JT_ASK)return window.JT_ASK(q);if(++n<40)setTimeout(t,150);})();try{if(window.gtag)gtag("event","home_ask",{q:q.slice(0,80)});}catch(e){}}
/* ask box */
var f=document.getElementById("jhAsk");if(f){var inp=f.querySelector("input");
 f.addEventListener("submit",function(e){e.preventDefault();var q=inp.value.trim();if(!q){inp.focus();return;}inp.value="";ask(q);});
 document.querySelectorAll("[data-ask]").forEach(function(b){b.addEventListener("click",function(){ask(b.getAttribute("data-ask"));});});
 if(!matchMedia("(prefers-reduced-motion: reduce)").matches){var i=0;setInterval(function(){if(document.activeElement===inp||inp.value)return;i=(i+1)%PH.length;inp.placeholder=PH[i];},3500);}}
/* today */
var sec=document.getElementById("jhToday");if(!sec)return;var day=null,mi=-1,bh=null;
function first(v){return String(v||"").split(",")[0];}
function moonIdx(ms){ms=String(ms||"");for(var i=0;i<12;i++)if(ms.indexOf(HI[i])===0)return i;return -1;}
var LOC=null;function locNow(){try{LOC=window.JTLOC?JTLOC.get():null;}catch(e){LOC=null;}return LOC;}
function locUI(){var el=document.getElementById("jtL"),en=LG==="en";if(!el||!LOC||!window.JTLOC)return;var nm=en?LOC.en:LOC.hi;var c=document.getElementById("jtCity");if(c)c.textContent=en?nm.toUpperCase():nm;
 if(LOC.slug==="geo")nm=en?"your location":"आपके स्थान";el.innerHTML="📍 <b>"+esc(nm)+"</b> "+(en?"· times in "+esc(LOC.tzLabel)+" ":"के समय से ")+(LOC.auto&&LOC.slug==="lucknow"&&!/Kolkata|Calcutta/.test((Intl.DateTimeFormat().resolvedOptions().timeZone)||"Asia/Kolkata")?(en?"(your city isn’t listed — use Change → my location) ":"(आपका शहर सूची में नहीं — बदलें → मेरी लोकेशन) "):"")+'<button type="button">'+(en?"Change":"बदलें")+"</button>";
 el.querySelector("button").addEventListener("click",function(){var s=JTLOC.picker(en,LOC,function(){pan();var r=saved();if(r>=0&&bh)show(r);});el.replaceChild(s,el.querySelector("button"));s.focus();});}
function pan(){var J=window.JTP;locNow();var t=J.todayIn(LOC?LOC.tz:"Asia/Kolkata");day=J.day(t[0],t[1],t[2],LOC||undefined);locUI();var p=day.p;mi=moonIdx(p.moonSign);
 var en=LG==="en",row=function(a,b){return"<dt>"+a+"</dt><dd>"+esc(b)+"</dd>";};
 var sp=function(v){var m=/^(.*?)\s*\((.*)\)(?:,\s*उपरांत\s*(.*))?$/.exec(String(v||""));return m?{m:m[1],s:m[2]+(m[3]?(en?"":" · फिर "+m[3]):"")}:{m:String(v||""),s:""};};
 var en2=function(v){return (String(v).match(/\(([^)]+)\)/)||[0,v])[1];};
 var tile=function(l,v){var x=typeof v==="string"?{m:v,s:""}:v;return'<div class="jt-tile"><span class="l">'+l+"</span><b>"+esc(x.m)+"</b>"+(x.s?"<small>"+esc(x.s)+"</small>":"")+"</div>";};
 var tm=function(l,v){v=String(v||"");var m=v.match(/^(?:बुधवार को अभिजित वर्जित|Abhijit is not used on Wednesday) \((.+)\)$/);if(m)return'<p class="x">'+l+' <em>'+(LG==="en"?"(not used on Wednesday)":"(बुधवार को वर्जित)")+"</em><span>"+esc(m[1])+"</span></p>";return"<p>"+l+"<span>"+esc(v)+"</span></p>";};
 document.getElementById("jtD").textContent=en?day.dateEnglish:day.dateHindi;
 document.getElementById("jtM").textContent=en?"Vedic panchang · Lahiri ayanamsa":p.masa+" · "+p.paksha;
 document.getElementById("jtP").innerHTML=en?tile("🌙 Moon sign",en2(p.moonSign))+tile("☀️ Sun sign",en2(p.sunSign))+tile("🌅 Sunrise",p.sunrise)+tile("🌇 Sunset",p.sunset)
  :tile("📿 तिथि",sp(p.tithi))+tile("⭐ नक्षत्र",sp(p.nakshatra))+tile("🧘 योग",sp(p.yoga))+tile("🔸 करण",sp(p.karana))+tile("🌙 चंद्र राशि",String(p.moonSign).split(" (")[0])+tile("☀️ सूर्य राशि",(function(){var b=String(p.sunSign).split(" (")[0],m=((day&&day.festivals)||[]).join(" ").match(/(\S+) संक्रांति/);return m&&m[1]!==b?b+" → "+m[1]:b;})());
 document.getElementById("jtT").innerHTML='<div class="jt-tm g"><h4>✅ '+(en?"Good times":"शुभ समय")+"</h4>"+tm(en?"Brahma muhurat":"ब्रह्म मुहूर्त",p.brahmaMuhurat)+tm(en?"Abhijit":"अभिजित",p.abhijitMuhurat)+tm(en?"Godhuli":"गोधूलि",p.godhuliMuhurat)+"</div>"+
  '<div class="jt-tm r"><h4>⛔ '+(en?"Avoid starting new work":"नए काम से बचें")+"</h4>"+tm(en?"Rahu kaal":"राहुकाल",p.rahuKaal)+tm(en?"Yamaganda":"यमगंड",p.yamaganda)+tm(en?"Gulika":"गुलिक काल",p.gulikaKaal)+"</div>";
 document.getElementById("jtS").innerHTML=en?"<span><i>🌙 Moonrise</i>"+esc(p.moonrise)+"</span><span><i>Moonset</i>"+esc(p.moonset)+"</span>"
  :"<span><i>🌅 सूर्योदय</i>"+esc(p.sunrise)+"</span><span><i>🌇 सूर्यास्त</i>"+esc(p.sunset)+"</span><span><i>🌙 चंद्रोदय</i>"+esc(p.moonrise)+"</span><span><i>चंद्रास्त</i>"+esc(p.moonset)+"</span>";
 if(day.hasFestival&&day.festivals.length){var fe=document.getElementById("jtF");fe.hidden=false;fe.textContent="🎉 "+(en?"Today: ":"आज: ")+day.festivals.join(", ");}
}
function show(r){var out=document.getElementById("jtOut");if(mi<0||r<0)return;
 document.querySelectorAll("#jtRp button").forEach(function(b){b.setAttribute("aria-pressed",String(+b.getAttribute("data-r")===r));});
 var h=((mi-r+12)%12)+1,img='<img src="'+PRE+"images/ui/rashi-"+K[r]+'.webp" alt="" width="46" height="46">';
 if(LG==="en"){var e=EH[h],sc=bh?bh[h].score:null;
  out.innerHTML='<div class="hd">'+img+"<div><b>"+N[r]+" · today</b><small>The Moon is in the "+OE[h-1]+" house from your sign — "+esc(e[0])+"</small></div></div>"+meter(sc,true)+"<p>"+esc(e[1])+"</p><p><b>🙏 Simple remedy:</b> "+esc(e[2])+'</p><div class="row"><a class="jh-btn p" href="rashifal.html">Full horoscope</a><button type="button" class="jh-btn s" data-q="What should I keep in mind today as a '+N[r]+' Moon sign?">✨ Ask Jyotish Expert</button></div>';}
 else{var b=bh[h],s1=function(x){return String(x||"").split("।")[0]+"।";};
  out.innerHTML='<div class="hd">'+img+"<div><b>"+N[r]+" राशि · आज</b><small>चंद्रमा आपकी राशि से "+ORD[h-1]+" भाव में — "+esc(b.tag)+"</small></div></div>"+meter(b.score)+"<p><b>💼 काम:</b> "+esc(s1(b.career))+"</p><p><b>❤️ परिवार:</b> "+esc(s1(b.love))+"</p><p><b>🙏 उपाय:</b> "+esc(b.remedy)+'</p><div class="row"><a class="jh-btn p" href="rashifal.html">पूरा राशिफल पढ़ें</a><button type="button" class="jh-btn s" data-q="आज '+N[r]+' राशि वालों को किन बातों का ध्यान रखना चाहिए?">✨ AI से पूछें</button></div>';}
 out.insertAdjacentHTML("beforeend",'<div class="jt-wk" id="jtWk" aria-live="polite"></div>');
 out.classList.add("on");var qb=out.querySelector("[data-q]");if(qb)qb.addEventListener("click",function(){ask(qb.getAttribute("data-q"));});
 setTimeout(function(){week(r);},30);
}
// next 7 days for this Moon sign: the same house-from-Moon rules as the rashifal page, from the real Moon sign each day
function week(r){var el=document.getElementById("jtWk"),J=window.JTP;if(!el||!J||!bh)return;var en=LG==="en",t=J.todayIn(LOC?LOC.tz:"Asia/Kolkata"),b0=Date.UTC(t[0],t[1]-1,t[2]),h="",best=null;
 var WD=en?["Sun","Mon","Tue","Wed","Thu","Fri","Sat"]:["रवि","सोम","मंगल","बुध","गुरु","शुक्र","शनि"];
 for(var i=1;i<=7;i++){var d=new Date(b0+i*864e5),x;try{x=J.day(d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate(),LOC||undefined);}catch(e){continue;}
  var mm=moonIdx(x.p.moonSign);if(mm<0)continue;var hh=((mm-r+12)%12)+1,sc=bh[hh].score,c=sc>=75?"g":sc>=55?"m":"c";
  if(c==="g"&&!best)best=WD[x.dow]+" "+d.getUTCDate();
  h+='<li class="'+c+'" title="'+esc(en?OE[hh-1]+" house":bh[hh].tag)+'"><b>'+WD[x.dow]+"</b><span>"+d.getUTCDate()+"</span><i></i></li>";}
 el.innerHTML="<h4>"+(en?"Your next 7 days":"आपके अगले 7 दिन")+"</h4><ul>"+h+'</ul><p class="lg"><i class="g"></i>'+(en?"favourable":"अनुकूल")+' <i class="m"></i>'+(en?"mixed":"मिला-जुला")+' <i class="c"></i>'+(en?"take care":"सावधानी")+(best?" · <b>"+(en?"Next good day: ":"अगला अच्छा दिन: ")+esc(best)+"</b>":"")+"</p>";}
function meter(sc,en){if(sc==null)return"";var lv=sc>=75?(en?"Favourable":"अनुकूल दिन"):sc>=55?(en?"Mixed":"मिला-जुला दिन"):(en?"Take care":"सावधानी का दिन");return'<div class="jt-meter"><i style="width:'+sc+'%"></i></div><span class="lv">'+lv+"</span>";}
function saved(){try{var v=localStorage.getItem("jt_pinned_rashi");return v==null||v===""?-1:+v;}catch(e){return -1;}}
document.getElementById("jtRp").addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;var r=+b.getAttribute("data-r");try{localStorage.setItem("jt_pinned_rashi",r);}catch(x){}try{if(window.JTACC&&JTACC.signedIn())JTACC.save({rashi:r});}catch(x){}ready.then(function(){show(r);});try{if(window.gtag)gtag("event","home_rashi",{r:K[r]});}catch(x){}});
var ready=null;function go(){ready=(window.JTP?Promise.resolve():load("astronomy.min.js?v=1").then(function(){return load("panchang-engine.js?v=5");})).then(function(){return window.JTLOC?0:load("jt-cities.js?v=1").catch(function(){});}).then(pan).then(function(){return window.JT_BHAVA?0:load("jt-bhava.js?v=1");}).then(function(){bh=window.JT_BHAVA;var s=saved();if(s>=0)show(s);}).catch(function(){});return ready;}
ready=new Promise(function(ok){var st=function(){go().then(ok);};if("IntersectionObserver" in window){var io=new IntersectionObserver(function(e){if(e[0].isIntersecting){io.disconnect();st();}},{rootMargin:"400px"});io.observe(sec);}else st();});
})();</script>'''

# ---------- Hindi-only blocks ----------
REPORTS_HI = '''<section class="jh-sec" style="background:#fff"><div class="jh-wrap"><div class="jh-st"><span class="jh-k">विस्तृत रिपोर्ट</span><h2 class="jh-h">भुगतान के तुरंत बाद PDF</h2><p>आपकी जन्म तिथि, समय और स्थान से बनी — हिंदी या English में, मोबाइल पर पढ़ने लायक।</p></div><div class="jh-rep">
<a class="jh-rp" href="prem-report.html"><span class="ic">💗</span><h3>प्रेम जीवन रिपोर्ट</h3><div class="pr">₹299<small>15–20 पेज</small></div><ul><li>लव या अरेंज्ड — कुंडली के संकेत</li><li>प्रेम और विवाह का अनुकूल समय</li><li>नवांश से जीवनसाथी का स्वभाव</li></ul><span class="go">रिपोर्ट देखें →</span></a>
<a class="jh-rp best" href="sampurna-kundali.html"><span class="tag">सबसे ज़्यादा चुनी जाती है</span><span class="ic">📜</span><h3>सम्पूर्ण कुंडली</h3><div class="pr">₹299<small>35+ पेज</small></div><ul><li>लग्न, नवांश, ग्रह और भाव</li><li>करियर, धन, विवाह और स्वास्थ्य के संकेत</li><li>महादशा-अंतर्दशा का समय</li></ul><span class="go">रिपोर्ट देखें →</span></a>
<a class="jh-rp" href="vivah-milan-report.html"><span class="ic">💍</span><h3>विवाह मिलान रिपोर्ट</h3><div class="pr">₹399<small>15–20 पेज</small></div><ul><li>36 गुण अष्टकूट मिलान</li><li>दोनों का मंगल दोष</li><li>दोनों की दशा का मेल</li></ul><span class="go">रिपोर्ट देखें →</span></a>
</div><div class="jh-mrp"><p class="jh-mrh">और रिपोर्ट</p><div class="jh-mrg"><a href="vivah-samay-report.html"><i aria-hidden="true">💑</i><span><b>विवाह समय रिपोर्ट</b><small>शादी कब होगी — दशा व दोहरा गोचर</small></span><em>₹99</em></a><a href="career-report.html"><i aria-hidden="true">💼</i><span><b>करियर रिपोर्ट</b><small>नौकरी या व्यापार, सही क्षेत्र, तरक्की का समय</small></span><em>₹99</em></a><a href="shiksha-report.html"><i aria-hidden="true">🎓</i><span><b>शिक्षा रिपोर्ट</b><small>विषय, बाधाएँ, परीक्षा का समय</small></span><em>₹99</em></a><a href="videsh-yog-report.html"><i aria-hidden="true">✈️</i><span><b>विदेश योग रिपोर्ट</b><small>विदेश यात्रा, पढ़ाई-नौकरी, बसना</small></span><em>₹99</em></a><a href="santan-report.html"><i aria-hidden="true">👶</i><span><b>संतान रिपोर्ट</b><small>संतान के योग और अनुकूल समय</small></span><em>₹99</em></a><a href="shani-sade-sati-report.html"><i aria-hidden="true">🪐</i><span><b>शनि साढ़ेसाती रिपोर्ट</b><small>आपकी तारीख़ें, हर चरण का असर, उपाय</small></span><em>₹99</em></a><a href="guru-shani-gochar-report.html"><i aria-hidden="true">🌗</i><span><b>गुरु-शनि गोचर रिपोर्ट</b><small>गुरु, शनि, राहु — आपके भावों पर असर</small></span><em>₹99</em></a><a href="upay-report.html"><i aria-hidden="true">🙏</i><span><b>उपाय रिपोर्ट</b><small>मंत्र, दान, व्रत, रत्न-विचार</small></span><em>₹99</em></a><a href="kp-astrology.html"><i aria-hidden="true">🎯</i><span><b>KP रिपोर्ट</b><small>24 अध्याय — विवाह, करियर, घटनाओं का समय</small></span><em>₹99</em></a><a href="numerology.html"><i aria-hidden="true">🔢</i><span><b>अंक ज्योतिष रिपोर्ट</b><small>मूलांक, भाग्यांक, नामांक विस्तार से</small></span><em>₹199</em></a><a href="mera-2027.html"><i aria-hidden="true">✨</i><span><b>वर्षफल 2027</b><small>आपकी कुंडली से पूरा 2027 · ₹99 सिर्फ़ 5 जनवरी तक, फिर ₹199</small></span><em>₹99</em></a><a href="mobile-number-numerology.html"><i aria-hidden="true">📱</i><span><b>मोबाइल नंबर रिपोर्ट</b><small>8 अध्याय, नंबर बदले बिना उपाय</small></span><em>₹199</em></a><a href="kundali-se-poochho.html"><i aria-hidden="true">🔮</i><span><b>एक प्रश्न पूछें</b><small>ज्योतिषी जी से सीधा उत्तर, 24 घंटे में</small></span><em>₹101</em></a></div><p class="jh-mrh" style="margin-top:16px">नई सेवाएँ</p><div class="jh-mrg"><a href="mera-mahina.html"><i aria-hidden="true">🗓️</i><span><b>मेरा महीना</b><small>हर महीने आपकी कुंडली से</small></span><em>₹49</em></a><a href="family-varshphal-2027.html"><i aria-hidden="true">👨‍👩‍👧</i><span><b>परिवार वर्षफल 2027</b><small>4 सदस्य, 4 अलग PDF</small></span><em>₹299</em></a><a href="shishu-naam-report.html"><i aria-hidden="true">👶</i><span><b>शिशु नाम रिपोर्ट</b><small>सही अक्षर, अर्थ सहित नाम</small></span><em>₹199</em></a><a href="vyaktigat-muhurat.html"><i aria-hidden="true">🏠</i><span><b>व्यक्तिगत मुहूर्त</b><small>गृह प्रवेश, वाहन, दुकान</small></span><em>₹251</em></a><a href="gift-kundali.html"><i aria-hidden="true">🎁</i><span><b>गिफ्ट कुंडली</b><small>आपके नाम और संदेश के साथ</small></span><em>₹499</em></a><a href="dukaan-calendar-2027.html"><i aria-hidden="true">🏪</i><span><b>दुकान का 2027 कैलेंडर</b><small>छपाई के लिए PDF, आपके नाम से</small></span><em>₹1,499</em></a></div></div><div class="jh-links" style="margin-top:14px"><a class="jh-btn p" href="reports.html">कौन सी रिपोर्ट लूँ? सभी रिपोर्ट की तुलना →</a></div><p class="jh-note">सीधी बात के लिए <a href="consultation.html">परामर्श ₹301 से</a></p></div></section>'''

TOOLS = [('🔮','कुंडली से पूछो','नौकरी, शादी, विदेश — टैप करें','kundali-se-poochho.html'),('❤️','गुण मिलान','36 गुण + पार्टनर को लिंक','guna-milan-calculator.html'),
 ('🔥','मंगल दोष','क्या मैं मांगलिक हूँ?','manglik-dosh-calculator.html'),('🪐','साढ़ेसाती','कब है, कौन सा चरण','sade-sati-calculator.html'),
 ('✨','आपका 2027','अच्छे महीने + 2027 कार्ड','mera-2027.html'),('🌟','आपका नक्षत्र','स्वभाव, करियर, प्यार','nakshatra-personality.html'),
 ('👶','नाम अक्षर','1,200+ बच्चों के नाम','naam-akshar-calculator.html'),('🙏','प्रश्न कुंडली','एक सवाल, जन्म समय नहीं चाहिए','prashna-kundali.html'),
 ('🔢','अंक ज्योतिष','मूलांक, भाग्यांक, नाम अंक','numerology.html'),('📱','मोबाइल नंबर','आपके नंबर का अंक','mobile-number-numerology.html'),
 ('🃏','टैरो','आज का कार्ड','tarot.html'),('🌌','जन्म-आकाश पोस्टर','प्रिंट वाला पोस्टर','birth-sky-poster.html')]
TOOLS = [t for t in TOOLS if t[3] not in ('tarot.html', 'birth-sky-poster.html', 'nakshatra-personality.html', 'mobile-number-numerology.html')]
TOOLS_HI = ('<section class="jh-sec"><div class="jh-wrap"><div class="jh-st"><span class="jh-k">मुफ़्त टूल</span><h2 class="jh-h">एक मिनट में जानिए</h2><p>बिना लॉगिन, बिना भुगतान — सब कुछ आपके फ़ोन पर गणना होता है।</p></div><div class="jh-tools">' +
            ''.join(f'<a class="jh-tl" href="{h}"><i aria-hidden="true">{e}</i><span><b>{t}</b><small>{s}</small></span><em class="ar" aria-hidden="true">→</em></a>' for e, t, s, h in TOOLS) +
            '</div><div class="jh-links"><a class="jh-btn s" href="jyotish-calculators.html">सभी 40+ टूल देखें →</a></div></div></section>')

ART = [('durga-saptashati-hindi-pdf.html','images/durga-saptashati-hero.jpg','मुफ़्त PDF','श्रीदुर्गासप्तशती — सम्पूर्ण 13 अध्याय, शुद्ध हिंदी PDF','कवच, अर्गला, कीलक सहित।'),
       ('dasharath-krit-shani-stotra.html','images/shani-hero.jpg','वैदिक स्तोत्र','दशरथ कृत शनि स्तोत्र: साढ़ेसाती व ढैय्या में पाठ','अर्थ और पाठ की विधि।'),
       ('rashifal-2027.html','images/rashifal-2027-hero.jpg','राशिफल 2027','राशिफल 2027: सभी 12 राशियों का वार्षिक भविष्यफल','गुरु, शनि और राहु-केतु के गोचर पर आधारित।')]
ART_HI = ('<section class="jh-sec" style="background:#fff"><div class="jh-wrap"><div class="jh-st"><span class="jh-k">पढ़ें</span><h2 class="jh-h">लोकप्रिय लेख और पाठ</h2></div><div class="jh-art">' +
          ''.join(f'<a href="{h}"><img src="{i}" alt="" loading="lazy" width="640" height="360"><div class="bd"><span class="t">{t}</span><h3>{h3}</h3><p>{p}</p></div></a>' for h, i, t, h3, p in ART) +
          '</div><div class="jh-links"><a class="jh-btn s" href="blog.html">सभी लेख</a><a class="jh-btn s" href="bhakti-sangrah.html">भक्ति संग्रह</a></div></div></section>')

EXTRA = [('tarot-card-meanings','🃏 78 टैरो कार्ड के अर्थ'),('yes-no-tarot','🃏 हाँ या ना टैरो'),('lagna','♈ 12 लग्न — स्वभाव, करियर, विवाह'),('nakshatra-list','⭐ 27 नक्षत्र व बच्चों के नाम'),('aditya-hridaya-stotra','☀️ आदित्य हृदय स्तोत्र'),('annapurna-stotra','🌾 अन्नपूर्णा स्तोत्र'),('hanuman-bhakti-sangrah','🚩 हनुमान चालीसा व बाण'),('lakshmi-bhakti-sangrah','🪙 महालक्ष्मी भक्ति संग्रह'),
 ('medha-suktam','🧠 मेधा सूक्त'),('narayan-kavach','🐚 श्री नारायण कवच'),('navagraha-stotra','🪐 नवग्रह स्तोत्र'),('shiv-kavach','🛡️ अमोघ शिव कवच'),('shiv-tandav-stotram','🔱 शिव तांडव स्तोत्र'),
 ('mangal-dosha-nivaran','🔥 मंगल दोष निवारण'),('kaalsarp-dosha-remedies','🐍 कालसर्प दोष उपाय'),('ketu-dosha-remedies','☄️ केतु दोष उपाय'),('nadi-dosha-blood-group','🩸 नाड़ी दोष क्या है?'),('pitra-dosha-epigenetics','🕯️ पितृ दोष'),('evil-eye-science-aura','🧿 बुरी नज़र (नज़र दोष)')]
EXTRA_HI = ('<section class="rs-others jt-pop" style="max-width:1120px;margin:40px auto 0;padding:0 16px"><h2 style="margin:0;font-size:28px">स्तोत्र, कवच और दोष उपाय</h2><div class="jt-pop-g"><p>' +
            ''.join(f'<a href="{h}.html">{t}</a>' for h, t in EXTRA) + '</p></div></section>')

FAQ_HI = [
 ('क्या कुंडली सच में मुफ़्त है?', 'हाँ। <a href="kundali-form.html">मुफ़्त कुंडली</a> में लग्न चार्ट, नवांश, ग्रह, दशा और 12 अध्याय का विश्लेषण स्क्रीन पर मुफ़्त मिलता है। भुगतान वाली सेवाएँ अलग हैं: रिपोर्ट और परामर्श।'),
 ('भुगतान वाली रिपोर्ट कब मिलती है?', 'प्रेम जीवन (₹299), विवाह मिलान (₹399) और सम्पूर्ण कुंडली (₹299) भुगतान के तुरंत बाद इसी वेबसाइट पर बनती है और PDF डाउनलोड हो जाती है।'),
 ('ज्योतिषी से बात कैसे करें?', 'परामर्श पेज पर कॉल चुनें, अपना समय चुनें और ऑनलाइन भुगतान करें। ऑडियो कॉल ₹301 से। <a href="consultation.html">परामर्श पेज</a> पर समय और शुल्क देखें।'),
 ('ज्योतिष एक्सपर्ट क्या है? क्या उस पर भरोसा करें?', 'ज्योतिष एक्सपर्ट सामान्य प्रश्नों, पंचांग और आपकी कुंडली के आधार पर दिशा देता है — मुफ़्त और बिना लॉगिन। AI से गलती हो सकती है, इसलिए बड़े फ़ैसलों से पहले ज्योतिषी से बात करें।'),
 ('क्या मेरी जानकारी सुरक्षित है?', 'मुफ़्त कुंडली और टूल की गणना आपके फ़ोन/ब्राउज़र में होती है। AI को आपका नाम या जन्म विवरण नहीं भेजा जाता, केवल गणना का सार। <a href="privacy-policy.html">गोपनीयता नीति</a> देखें।'),
 ('क्या ज्योतिष परिणाम की गारंटी देता है?', 'नहीं। ज्योतिष मार्गदर्शन है, गारंटी नहीं। स्वास्थ्य, क़ानूनी या आर्थिक फ़ैसलों के लिए योग्य डॉक्टर, वकील या सलाहकार से मिलें।')]
def faq_html(items, k, h):
    return (f'<section class="jh-sec jh-faq"><div class="jh-wrap" style="max-width:860px"><div class="jh-st"><span class="jh-k">{k}</span><h2 class="jh-h">{h}</h2></div>' +
            ''.join(f'<details><summary>{q}</summary><p>{a}</p></details>' for q, a in items) + '</div></section>')
def faq_ld(items):
    strip = lambda s: re.sub(r'<[^>]+>', '', s)
    return json.dumps({"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": strip(a)}} for q, a in items]}, ensure_ascii=False)

FOUNDER_HI = v2.FOUNDER.replace('<div class="jh-cta" style="margin-top:18px">', '<div class="jh-cta" style="margin-top:18px">').replace(
    '<a class="jh-btn s" href="about.html">पूरा परिचय</a>', '<a class="jh-btn s" href="about.html">पूरा परिचय</a><a class="jh-btn s" href="https://www.youtube.com/@jyotishtark" target="_blank" rel="noopener">YouTube</a>')

def services_hi():
    keep = ['href="kundali-form.html"', 'href="kundali-milan.html"', 'href="tarot.html"', 'href="consultation.html"']
    cards = re.findall(r'<a class="jh-card".*?</a>', v2.SERVICES, flags=re.S)
    head = v2.SERVICES[:v2.SERVICES.index('<a class="jh-card"')]
    return head.replace('<section class="jh-sec">', '<section class="jh-sec jh-svc4">', 1) + ''.join(c for c in cards if any(k in c[:80] for k in keep)) + '</div></div></section>'

def hero_hi():
    h = v2.HERO_B.replace('<div class="jh-cta">', ask_html('hi') + '<div class="jh-cta">', 1)
    return h


# New Year / 2027 season strip (shown above everything else on the home page; edit or remove after January)
SEASON_CSS = (".jh-season{max-width:1100px;margin:14px auto 0;padding:0 16px}.jh-season>div{display:grid;grid-template-columns:1.3fr 1fr;gap:12px;align-items:stretch}"
  ".jh-s1{padding:18px;border-radius:16px;background:linear-gradient(135deg,#7A1F1F,#4A1010);color:#fff}.jh-s1 b{display:block;font-size:22px;line-height:1.3}.jh-s1 p{margin:6px 0 12px;color:#F3E2C4;font-size:15px}"
  ".jh-s1 a{display:inline-flex;align-items:center;min-height:46px;padding:0 18px;border-radius:10px;background:#E8B34A;color:#2B1810;font-weight:800;text-decoration:none}.jh-s1 s{opacity:.7}"
  ".jh-s2{padding:14px 16px;border-radius:16px;background:#FFFBF4;border:1px solid #E5D3AE}.jh-s2 b{color:#7A1F1F}.jh-s2 ul{margin:6px 0 0;padding-left:18px;line-height:1.8}"
  ".jh-tl .ar{margin-left:auto;font-style:normal;font-weight:700;color:var(--mr)}"
  "@media(max-width:720px){.jh-season>div{grid-template-columns:1fr}}")
CSS3 = CSS3 + '\n' + SEASON_CSS + '\n'
def season(en):
    T = (lambda h, e: e) if en else (lambda h, e: h)
    P = '' 
    return (f'<section class="jh-season" aria-label="{T("2027 विशेष", "2027 special")}"><div>'
      f'<div class="jh-s1"><b>{T("आपका 2027 कैसा रहेगा?", "How will your 2027 go?")}</b>'
      f'<p>{T("आपकी अपनी कुंडली से — महीने-वार दशा, गुरु-शनि गोचर और हर महीने के शुभ दिन।", "From your own kundali — month-by-month dasha, Jupiter–Saturn transits and good dates every month.")}'
      f'<span data-until="2027-01-06T00:00:00+05:30"><br><b style="display:inline;font-size:15px">{T("नए साल का दाम: <s>₹199</s> ₹99 — 5 जनवरी 2027 तक", "New Year price: <s>₹199</s> ₹99 — until 5 January 2027")}</b></span></p>'
      f'<a href="mera-2027.html">{T("मेरा 2027 देखें →", "See my 2027 →")}</a>' + ('' if en else '<p style="margin:10px 0 0"><a href="family-varshphal-2027.html" style="background:transparent;padding:0;min-height:44px;color:#F9E7B8;text-decoration:underline">पूरे परिवार का 2027 — 4 लोग ₹299 में</a></p>') + f'</div>'
      f'<div class="jh-s2"><b>{T("नए साल के ज़रूरी दिन", "Key dates for the New Year")}</b><ul>'
      + (f'<li><a class="jt-lk jt-lk-a" href="kharmas-2027.html">खरमास कब खत्म — 14 जनवरी</a></li><li><a class="jt-lk jt-lk-a" href="makar-sankranti-2027.html">मकर संक्रांति 2027 — 15 जनवरी</a></li><li><a class="jt-lk jt-lk-a" href="lohri-2027.html">लोहड़ी 2027</a></li><li><a class="jt-lk jt-lk-a" href="vivah-muhurat-2027.html">विवाह मुहूर्त 2027</a></li>' if not en else
         f'<li><a class="jt-lk jt-lk-a" href="../kharmas-2027.html">When Kharmas ends — 14 January</a></li><li><a class="jt-lk jt-lk-a" href="../makar-sankranti-2027.html">Makar Sankranti 2027 — 15 January</a></li><li><a class="jt-lk jt-lk-a" href="../lohri-2027.html">Lohri 2027</a></li><li><a class="jt-lk jt-lk-a" href="../vivah-muhurat-2027.html">Wedding muhurats 2027</a></li>')
      + '</ul></div></div></section>')

def build_hi():
    src = rd('index.html')
    a = src.index('<main id="main">') + len('<main id="main">'); b = src.index('</main>')
    old = src[a:b]
    def grab(start, end):
        i = old.index(start); j = old.index(end, i) + len(end); return old[i:j]
    # existing sections kept inside "everything else": festivals, bhakti, popular links, rashi wheel, consultation strip
    fest = grab('<section class="rs-others jt-fest-strip"', '</section>')
    bhakti = grab('<section class="rs-others" aria-labelledby="jtBhaktiHome"', '</section>')
    pop = grab('<section class="rs-others jt-pop"', '</section>')
    wheel = grab('<section class="rs-others" aria-labelledby="rsAllHome"', '</section>')
    quick = grab('<!-- Direct Crawl Hub Links', '</div>\n')  if '<!-- Direct Crawl Hub Links' in old else ''
    css = v2.CSS + CSS3
    main = f'''
<!-- JH3:START (tools/home/build_home3.py — edit there, not here) -->
<style>{css}</style>
<div class="jh">
{hero_hi()}
{season(False)}
{v2.TRUST}
{today_html('hi')}
{REPORTS_HI}
{services_hi()}
{TOOLS_HI}
{FOUNDER_HI}
<div id="jt-reviews"></div>
<div class="jh-wrap">{fest}</div>
{faq_html(FAQ_HI, 'प्रश्न', 'अक्सर पूछे जाने वाले प्रश्न')}
<section class="jh-sec" style="padding-top:0"><div class="jh-wrap"><details class="jh-more"><summary>📚 पूरी वेबसाइट एक नज़र में — राशियाँ, लेख, पाठ, आरती, व्रत कथा</summary>
{v2.RASHI_SEC}
{ART_HI}
{bhakti}
{pop}
{wheel}
{EXTRA_HI}
</details></div></section>
</div>
{today_js('hi')}
<!-- JH3:END -->
'''
    src = src[:a] + main + src[b:]
    # FAQ structured data now matches the visible FAQ
    src = re.sub(r'<script type="application/ld\+json">\s*\{[^<]*?"@type":\s*"FAQPage".*?</script>', lambda m: '<script type="application/ld+json">' + faq_ld(FAQ_HI) + '</script>', src, count=1, flags=re.S)
    # the old count-up / dead menu code in the page footer script is harmless; keep launchKundaliFromHome
    src = tools_box(src, 'hi')
    wr('index.html', src)

# ---------- English: add ask box, "Your day today", reports, tools; keep the rest ----------
REPORTS_EN = '''<section class="jh-sec" style="background:#fff"><div class="jh-wrap"><div class="jh-st"><span class="jh-k">DETAILED REPORTS</span><h2 class="jh-h">PDF right after payment</h2><p>Made from your date, time and place of birth — in English or Hindi, easy to read on a phone.</p></div><div class="jh-rep">
<a class="jh-rp" href="prem-report.html"><span class="ic">💗</span><h3>Love Life Report</h3><div class="pr">₹299<small>15–20 pages</small></div><ul><li>Love or arranged — what the chart shows</li><li>Good periods for love and marriage</li><li>Your partner's nature from the navamsa</li></ul><span class="go">See the report →</span></a>
<a class="jh-rp best" href="sampurna-kundali.html"><span class="tag">Most chosen</span><span class="ic">📜</span><h3>Full Kundali Report</h3><div class="pr">₹299<small>35+ pages</small></div><ul><li>Ascendant, navamsa, planets and houses</li><li>Career, money, marriage and health signs</li><li>Mahadasha–antardasha timing</li></ul><span class="go">See the report →</span></a>
<a class="jh-rp" href="vivah-milan-report.html"><span class="ic">💍</span><h3>Marriage Match Report</h3><div class="pr">₹399<small>15–20 pages</small></div><ul><li>36-point ashtakoot matching</li><li>Mangal dosha for both</li><li>How both dashas line up</li></ul><span class="go">See the report →</span></a>
</div><div class="jh-mrp"><p class="jh-mrh">More reports</p><div class="jh-mrg"><a href="vivah-samay-report.html"><i aria-hidden="true">💑</i><span><b>Marriage Timing Report</b><small>When will I marry — dasha and double transit</small></span><em>₹99</em></a><a href="career-report.html"><i aria-hidden="true">💼</i><span><b>Career Report</b><small>Job or business, the right field, timing</small></span><em>₹99</em></a><a href="shiksha-report.html"><i aria-hidden="true">🎓</i><span><b>Education Report</b><small>Subjects, obstacles, exam timing</small></span><em>₹99</em></a><a href="videsh-yog-report.html"><i aria-hidden="true">✈️</i><span><b>Foreign Yoga Report</b><small>Travel, study, work or settling abroad</small></span><em>₹99</em></a><a href="santan-report.html"><i aria-hidden="true">👶</i><span><b>Children Report</b><small>Indications and good periods</small></span><em>₹99</em></a><a href="shani-sade-sati-report.html"><i aria-hidden="true">🪐</i><span><b>Sade Sati Report</b><small>Your dates, each phase, remedies</small></span><em>₹99</em></a><a href="guru-shani-gochar-report.html"><i aria-hidden="true">🌗</i><span><b>Jupiter–Saturn Transit Report</b><small>Jupiter, Saturn, Rahu on your houses</small></span><em>₹99</em></a><a href="upay-report.html"><i aria-hidden="true">🙏</i><span><b>Remedies Report</b><small>Mantra, charity, fasting, gemstone advice</small></span><em>₹99</em></a><a href="kp-astrology.html"><i aria-hidden="true">🎯</i><span><b>KP report</b><small>24 chapters — marriage, career, event timing</small></span><em>₹99</em></a><a href="numerology.html"><i aria-hidden="true">🔢</i><span><b>Numerology report</b><small>Birth, life path and name number in detail</small></span><em>₹199</em></a><a href="mera-2027.html"><i aria-hidden="true">✨</i><span><b>Varshphal 2027</b><small>Your whole 2027 from your kundali · ₹99 until 5 Jan, then ₹199</small></span><em>₹99</em></a><a href="mobile-number-numerology.html"><i aria-hidden="true">📱</i><span><b>Mobile number report</b><small>8 chapters, remedies without changing the number</small></span><em>₹199</em></a><a href="../kundali-se-poochho.html"><i aria-hidden="true">🔮</i><span><b>Ask one question</b><small>A direct answer from the astrologer in 24 hours</small></span><em>₹101</em></a></div></div><div class="jh-links" style="margin-top:14px"><a class="jh-btn p" href="reports.html">Which report should I take? Compare all →</a></div><p class="jh-note">Want to talk instead? <a href="consultation.html">Consultations from ₹301</a></p></div></section>'''

TOOLS_EN = [('🔮','Answers from your kundali','Job, marriage, abroad — tap a question','kundali-se-poochho.html'),('❤️','Guna milan','36 gunas + a link for your partner','guna-milan-calculator.html'),
 ('🔥','Mangal dosha','Am I manglik?','manglik-dosh-calculator.html'),('🪐','Sade sati','When it runs, which phase','sade-sati-calculator.html'),
 ('✨','Your 2027','Good months + a 2027 card','mera-2027.html'),('🌟','Your nakshatra','Nature, career, love','nakshatra-personality.html'),
 ('👶','Name letters','Baby names by nakshatra','naam-akshar-calculator.html'),('🙏','Prashna Kundali','One question, no birth time','prashna-kundali.html'),
 ('🔢','Numerology','Birth, life path, name number','numerology.html'),('📱','Mobile number','The number of your phone','mobile-number-numerology.html'),
 ('🃏','Tarot','Today\'s card','tarot.html'),('🌌','Birth-sky poster','A printable poster (Hindi)','../birth-sky-poster.html')]
TOOLS_EN = [t for t in TOOLS_EN if t[3] not in ('tarot.html', '../birth-sky-poster.html', 'nakshatra-personality.html', 'mobile-number-numerology.html')]
TOOLS_ENH = ('<section class="jh-sec"><div class="jh-wrap"><div class="jh-st"><span class="jh-k">FREE TOOLS</span><h2 class="jh-h">Know in a minute</h2><p>No login, no payment — everything is worked out on your phone.</p></div><div class="jh-tools">' +
            ''.join(f'<a class="jh-tl" href="{h}"><i aria-hidden="true">{e}</i><span><b>{t}</b><small>{s}</small></span><em class="ar" aria-hidden="true">→</em></a>' for e, t, s, h in TOOLS_EN) +
            '</div><div class="jh-links"><a class="jh-btn s" href="jyotish-calculators.html">See all 40+ tools →</a></div></div></section>')

def build_en():
    src = rd('en/index.html')
    a = src.index('<div class="jh">', src.index('<main')) + len('<div class="jh">'); b = src.index('</main>')
    m = src[a:b]
    secs = re.findall(r'<section\b.*?</section>', m, flags=re.S)
    def pick(test):
        for x in secs:
            if test(x): return x
        raise SystemExit('EN block not found')
    hero = m[m.index('<section class="jhB"'):m.index('</ul></div>', m.index('<div class="jh-trust">')) + len('</ul></div>')]
    services = pick(lambda x: 'class="jh-card"' in x)
    keep = ['href="kundali-form.html"', 'href="guna-milan-calculator.html"', 'href="consultation.html"']
    cards = re.findall(r'<a class="jh-card".*?</a>', services, flags=re.S)
    head = services[:services.index('<a class="jh-card"')]
    EN_FULL = '<a class="jh-card" href="sampurna-kundali.html"><div class="im"><picture><source srcset="../images/ui/card-career.webp" type="image/webp"><img src="../images/ui/card-career.jpg" alt="Full Kundali Report — career and future" loading="lazy" width="800" height="597"></picture></div><div class="bd"><h3>Full Kundali Report</h3><p>35+ page PDF: career, wealth, marriage, dashas and remedies.</p><div class="ft"><span class="pr">₹299</span><span class="go">Open →</span></div></div></a>'
    picked = [c for c in cards if any(k in c[:90] for k in keep)]
    EN_TAROT = '<a class="jh-card" href="tarot.html"><div class="im"><picture><source srcset="../images/ui/card-tarot.webp" type="image/webp"><img src="../images/ui/card-tarot.jpg" alt="Tarot reading — sun, moon and star cards" loading="lazy" width="800" height="597"></picture></div><div class="bd"><h3>Tarot reading</h3><p>Pick your cards — for today, love, career or a yes/no answer.</p><div class="ft"><span class="pr">Free</span><span class="go">Open →</span></div></div></a>'
    picked.insert(len(picked) - 1, EN_TAROT)
    services = head.replace('<section class="jh-sec">', '<section class="jh-sec jh-svc4">', 1) + ''.join(picked) + '</div></div></section>'
    rashi = re.search(r'<section[^>]*jh-rashi.*?</section>', m, flags=re.S).group(0)
    founder = pick(lambda x: 'jh-me' in x[:120])
    faq = pick(lambda x: '<details>' in x and 'jh-k">FAQ' in x)
    faq = faq.replace('<section class="jh-sec">', '<section class="jh-sec jh-faq">', 1).replace('<div class="rs-faq">', '<div>', 1)
    faq = faq.replace('The 35+ page Full Kundali Report PDF is currently in Hindi.', 'The paid reports (Full Kundali, Love Life, Marriage Match) also come in English when you order from the English pages.')
    hero = re.sub(r'<form class="jh-ask".*?</p>(?=<div class="jh-cta">)', '', hero, flags=re.S)
    hero = hero.replace('<div class="jh-cta">', ask_html('en') + '<div class="jh-cta">', 1)
    main = ('\n' + hero + '\n' + season(True) + '\n' + today_html('en') + '\n' + REPORTS_EN + '\n' + services + '\n' + TOOLS_ENH + '\n' + founder +
            '\n<div id="jt-reviews"></div>\n' + faq + '\n<section class="jh-sec" style="padding-top:0"><div class="jh-wrap"><details class="jh-more"><summary>♈ All 12 signs</summary>' + rashi + '</details></div></section>\n' + today_js('en') + '\n</div>\n')
    src = src[:a] + main + src[b:]
    # cut every earlier copy of the v3 CSS: from the first marker of any version up to the end of the style block
    pos = [src.index(mk) for mk in ('/* ===== home v3 start */', '/* ===== home v3 additions') if mk in src]
    if pos:
        i = min(pos); j = src.index('</style>\n<div class="jh">', i)
        src = src[:i] + src[j:]
    src = src.replace('</style>\n<div class="jh">', CSS3 + '</style>\n<div class="jh">', 1)
    # older builds left repeated copies of the same rules above the v3 CSS; drop lines that the v3 CSS already has
    i = src.index('/* ===== home v3 start */'); k = src.rfind('@media (min-width:981px){.jh-hero-t h1{font-size:44px}}', 0, i)
    if k > 0:
        k = src.index('\n', k) + 1; have = set(x.strip() for x in CSS3.split('\n') if x.strip())
        src = src[:k] + ''.join(x + '\n' for x in src[k:i].split('\n')[:-1] if x.strip() and x.strip() not in have) + src[i:]
    # no looping motion on the home page (it read as the page moving, and the turning halo made iPad re-zoom)
    src = re.sub(r'\n\s*\.(jh-arch:before|jh-btn\.p:after|jhB \.jh-sky i|jh-r:hover img)\{animation:jh(Spin|Shine|Twinkle|Float)[^}]*\}', '', src)
    if 'jt-reviews-en.js' not in src:
        src = src.replace('</head>', '<script src="../reviews-data.js?v=5" defer></script>\n<script src="../jt-reviews-en.js?v=9" defer></script>\n</head>', 1)
    # a link to a Hindi page that now has an English copy goes to the English copy
    src = re.sub(r'href="\.\./([a-z0-9-]+\.html)"', lambda mm: 'href="' + mm.group(1) + '"' if os.path.exists(os.path.join(ROOT, 'en', mm.group(1))) else mm.group(0), src)
    src = tools_box(src, 'en')
    wr('en/index.html', src)

def tools_box(html, lg):
    """Wrap the hero's quick-kundali form in a tab box: My question · Kundali · Gun Milan · KP · Numerology (jt-home-tools.js)."""
    tabs = [('w', '💬', 'मेरा प्रश्न', 'My question'), ('k', '🪐', 'मुफ़्त कुंडली', 'Free Kundali'), ('m', '❤️', 'गुण मिलान', 'Gun Milan'), ('kp', '🎯', 'KP कुंडली', 'KP chart'),
            ('n', '🔢', 'अंक ज्योतिष', 'Numerology')]
    bar = '<div class="jht-tabs" role="tablist" aria-label="%s">' % ('Free tools' if lg == 'en' else 'मुफ़्त टूल') + ''.join(
        '<button type="button" role="tab" data-t="%s" aria-selected="%s" tabindex="%s"><i aria-hidden="true">%s</i>%s</button>' % (t, 'true' if t == 'k' else 'false', '0' if t == 'k' else '-1', ic, en if lg == 'en' else hi)
        for t, ic, hi, en in tabs) + '</div>'
    a = html.find('<form class="jh-form" id="homeQuickKundaliForm"')
    if a < 0:
        a = html.find('<form class="jh-form" id="enQuick"')
    if 'id="jht"' in html:
        html = re.sub(r'<div class="jht-tabs".*?</div>', lambda m: bar, html, count=1, flags=re.S)
        return re.sub(r'jt-home-tools\.js\?v=\d+', 'jt-home-tools.js?v=82', html)
    if a < 0:
        return html
    b = html.index('</form>', a) + len('</form>')
    form = html[a:b].replace('<form class="jh-form" id=', '<form class="jh-form jht-k" data-p="k" id=', 1)
    pre = '../' if lg == 'en' else ''
    box = '<div class="jht" id="jht" data-lang="%s">%s%s<div class="jht-x" hidden></div></div><script src="%sjt-home-tools.js?v=82" defer></script>' % (lg, bar, form, pre)
    return html[:a] + box + html[b:]

if __name__ == '__main__':
    bhava_js(); build_hi(); build_en(); print('home v3 written')
