#!/usr/bin/env python3
"""live-library.json for the live show (live-desk.html): what the voice tells between and inside the kundalis.
Everything comes from pages that are already on this website, plus the stories and lessons in gyan.py.   python3 tools/live/build.py"""
import re, html, json, glob, os, sys
sys.path.insert(0, os.path.dirname(__file__)); from gyan import KAHANI, GYAN, ROZ
ROOT = os.path.join(os.path.dirname(__file__), '..', '..'); os.chdir(ROOT)
GR = dict(surya='Sun', chandra='Moon', mangal='Mars', budh='Mercury', guru='Jupiter', shukra='Venus', shani='Saturn', rahu='Rahu', ketu='Ketu')
BH = 'pratham dwitiya tritiya chaturth pancham shashth saptam ashtam navam dasham ekadash dwadash'.split()
NAKH = 'ashwini bharani krittika rohini mrigashira ardra punarvasu pushya ashlesha magha purva-phalguni uttara-phalguni hasta chitra swati vishakha anuradha jyeshtha mula purva-ashadha uttara-ashadha shravana dhanishtha shatabhisha purva-bhadrapada uttara-bhadrapada revati'.split()
RS = 'mesh vrishabh mithun kark singh kanya tula vrishchik dhanu makar kumbh meen'.split()
BAD = re.compile('मृत्यु|मौत|रोग|बीमार|सेहत|स्वास्थ्य|गर्भ|तलाक|दुर्घटना|ऑपरेशन|चोट|मारक|निःसंतान|आत्महत्या|संतान[^।]{0,12}(देर|कम)|विधवा|इस क्षेत्र से जुड़ा है|लग्नेश')
miss = []
def paras(f):
    s = open(f, encoding='utf-8').read(); m = re.search(r'<main.*?</main>', s, re.S); s = m.group(0) if m else s
    s = re.sub(r'<(script|style|nav|form|table|details|svg|button|aside|footer)\b.*?</\1>', '', s, flags=re.S); out = []
    for t, a, b in re.findall(r'<(h1|h2|h3|p|li|blockquote)\b([^>]*)>(.*?)</\1>', s, re.S):
        x = re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', '', b))).strip()
        if x: out.append((t, a, x))
    return out
def say(x):
    x = re.sub(r'\([^)]*\)', '', x); x = re.sub(r'\s*[—–]\s*', ', ', x).replace(' · ', ', ').replace(';', ',').replace(' / ', ' या ').replace(': ', ', ').replace('HR', 'एच आर').replace('NGO', 'एन जी ओ').replace('रहता है होते हैं', 'रहता है').replace('बदलता है होते हैं', 'बदलता है').replace('"', '').replace('“', '').replace('”', '').replace('’', '').replace('‘', '')
    x = re.sub(r',\s*,', ',', x); x = re.sub(r'\s+([।,?!])', r'\1', x); x = re.sub(r',\s*।', '।', x); return re.sub(r'\s+', ' ', x).strip(' ,')
def end(x): return x if re.search(r'[।?!]$', x) else x.rstrip('.,: ') + '।'
def sents(x): return [y.strip() for y in re.findall(r'[^।?!]+[।?!]?', x) if y.strip()]
def safe(x): return ' '.join(y for y in sents(x) if not BAD.search(y))
def chunks(txt, lo=230, hi=350):
    out, cur = [], ''
    for s in sents(txt):
        if cur and len(cur) + len(s) > hi: out.append(cur); cur = ''
        cur = (cur + ' ' + s).strip()
        if len(cur) >= lo: out.append(cur); cur = ''
    if cur:
        if out and len(cur) < 90: out[-1] += ' ' + cur
        else: out.append(cur)
    return out
# no sentence is told twice in the whole library (stories keep theirs, they are one text)
USED = set()
def once(x):
    out = []
    for y in sents(x):
        k = re.sub(r'\W+', '', y)
        if k in USED or re.search('दशम भाव देखकर ही सही दिशा|नीचे दिए', y): continue
        USED.add(k); out.append(y)
    return ' '.join(out)
ASKN = ['क्या आपका या घर में किसी का जन्म नक्षत्र %s है?', '%s नक्षत्र वाले कौन-कौन जुड़े हैं?', 'आपके जानने वालों में कोई %s नक्षत्र का है?', '%s नक्षत्र वालों, यह बात सही लगी?', 'जिनका नक्षत्र %s है, वे चैट में हाथ उठाइए।', 'घर के बच्चों में किसी का नक्षत्र %s हो तो यह हिस्सा उन्हें सुनाइए।', 'अपना नक्षत्र नहीं पता? मुफ़्त कुंडली में वह %s की तरह ही साफ़ लिखा मिलता है।']
ASKJ = ['%s में से आपकी कौन सी है?', 'आपके घर में %s है क्या?', '%s वाले चैट में बताइए, कैसी चल रही है?', '%s किसी दोस्त की हो तो उसे यह सुनाइए।', '%s, आपका अनुभव क्या कहता है?']
def after(P, h, tags=('p', 'li'), n=9):
    out, on = [], False
    for t, a, x in P:
        if t in ('h2', 'h3'):
            if on: break
            on = re.search(h, x) is not None; continue
        if on and t in tags and 'rp-note' not in a and len(out) < n: out.append(x)
    return out
L = dict(gb={}, nak=[], lagna=[], items=[])
# the planet in its house, used inside a kundali
for g, en in GR.items():
    for i, b in enumerate(BH):
        f = '%s-%s-bhav.html' % (g, b)
        if not os.path.exists(f): miss.append(f); continue
        P = paras(f); s = [x for t, a, x in P if x.startswith('सार:')]; good = after(P, 'बलवान')
        o = dict(s=safe(end(say(re.sub(r'\s*कुल .*$', '', s[0][4:].strip())))) if s else '', g=safe(end(say(good[0]))) if good else '')
        for k, w in (('job', 'करियर'), ('money', 'धन'), ('love', 'विवाह')):
            v = [x for t, a, x in P if t == 'li' and x.startswith(w)]
            v = v and v[0].split(':', 1)[-1]; o[k] = safe(end(say(v))) if v and 'मुख्य भाव है' not in v else ''
        L['gb']['%s%d' % (en, i + 1)] = {k: v for k, v in o.items() if v}
def field(P, w): v = [x for t, a, x in P if x.startswith(w + ':')]; return safe(end(say(v[0].split(':', 1)[1]))) if v else ''
# the yearly rashifal speaks of houses: at the first mention in a sentence the house is explained
GH = [('पहले','प्रथम','आपके अपने स्वभाव'),('दूसरे','द्वितीय','धन और परिवार'),('तीसरे','तृतीय','हिम्मत और भाई-बहन'),('चौथे','चतुर्थ','घर और मन के सुख'),('पाँचवें','पंचम','पढ़ाई, संतान और प्रेम'),('छठे','षष्ठ','नौकरी और मुक़ाबले'),('सातवें','सप्तम','विवाह और साझेदारी'),('आठवें','अष्टम','अचानक बदलावों'),('नौवें','नवम','भाग्य और पिता'),('दसवें','दशम','काम और नाम'),('ग्यारहवें','एकादश','कमाई और दोस्त'),('बारहवें','द्वादश','ख़र्च और विदेश')]
def plain(x):
    seen = set()
    def one(m):
        i = next(k for k, g in enumerate(GH) if m.group(1) in g[:2]); g = GH[i]
        if i in seen or not m.group(2): return g[0] + ' घर' + (m.group(2) or '')
        seen.add(i); return g[0] + ' घर में, यानी ' + g[2] + ' की जगह पर,'
    names = '|'.join(n for g in GH for n in g[:2])
    x = re.sub('पंचम, सप्तम और नवम भाव', 'पढ़ाई, विवाह और भाग्य के घर', x); x = re.sub(r'(?<![\w\u0900-\u097F])(' + names + r') भाव( में)?(?![\u0900-\u097F])', one, x)
    return x.replace('दो बड़े गोचर सबसे अहम हैं', 'दो बड़े ग्रहों की चाल सबसे अहम है').replace('गोचर', 'ग्रहों की चाल').replace('करियर भाव', 'काम वाले घर').replace('को अपनी दृष्टि से बल देता है', 'पर अच्छी नज़र रखता है').replace(',,', ',')
def items(kind, title, parts, who=''):
    if parts: L['items'].append(dict(k=kind, t=title, c=parts, **(dict(w=who) if who else {})))
for f0 in NAKH:
    f = f0 + '-nakshatra.html'
    if not os.path.exists(f): c = [x for x in glob.glob('*-nakshatra.html') if x.startswith(f0[:7])]; f = c[0] if c else f
    if not os.path.exists(f): miss.append(f); L['nak'].append(dict(n='', t='')); continue
    P = paras(f); nm = P[0][2].replace(' नक्षत्र', ''); dev = [x[len('देवता'):] for t, a, x in P if t == 'li' and x.startswith('देवता')]; sym = [x[len('प्रतीक'):] for t, a, x in P if t == 'li' and x.startswith('प्रतीक')]; own = [x[len('स्वामी'):] for t, a, x in P if t == 'li' and x.startswith('स्वामी')]
    st, wk, car, lov = field(P, 'ताक़त'), field(P, 'किस पर काम करें'), after(P, '^करियर'), after(P, '^प्रेम')
    car = safe(end(say(car[0]))) if car else ''; lov = safe(end(say(lov[0]))) if lov else ''
    L['nak'].append(dict(n=nm, t=('इस नक्षत्र के लोगों की ताक़त है, ' + st if st else '') + (' ध्यान इस पर रखना है, ' + wk if wk else '')))
    car = once(car); lov = once(lov); st = once(st); wk = once(wk)
    items('nak', nm + ' नक्षत्र', chunks(' '.join(x for x in ['%s नक्षत्र की बात करते हैं।' % nm, ('इसके स्वामी %s हैं' % own[0] if own else '') + (', देवता हैं %s' % say(dev[0]) if dev else '') + (', और प्रतीक है %s।' % say(sym[0]) if sym else '।'), 'इनकी ताक़त है, ' + st if st else '', 'ध्यान इस पर देना है, ' + wk if wk else '', ROZ.get(nm, ''), car, 'प्रेम में, ' + lov if lov else '', ASKN[len(L['nak']) % len(ASKN)] % nm] if x)), 'नक्षत्र परिचय')
for r in RS:
    f = r + '-lagna.html'; P = paras(f) if os.path.exists(f) else miss.append(f) or []; v = after(P, '^स्वभाव'); c = after(P, '^करियर')
    L['lagna'].append(dict(t=safe(end(say(v[0]))) if v else '', c=safe(end(say(c[0]))) if c else ''))
    f = r + '-rashifal-2027.html'
    if os.path.exists(f):
        P = paras(f); nm = P[0][2].split(' ')[0]; body = [x for x in after(P, 'वर्ष का सार') if 'साढ़ेसाती:' not in x]; body += after(P, '^करियर')[:3]
        items('rashi27', nm + ' राशि, साल 2027', chunks(plain(once(safe(' '.join(end(say(x)) for x in body))))), 'सालाना राशिफल')
for f in sorted(glob.glob('*-rashi-jodi.html')):
    P = paras(f); nm = P[0][2]; body = after(P, 'कैसे जुड़ते')[:2] + after(P, 'टकराव')[:1] + after(P, 'मज़बूत करने')[:1]
    txt = once(safe(' '.join(end(say(x)) for x in body)))
    if len(txt) < 170: continue
    jn = sum(1 for i in L['items'] if i['k'] == 'jodi'); items('jodi', nm, chunks(txt + ' ' + ASKJ[jn % 5] % nm), 'राशि की जोड़ी')
seen = set()
for f in sorted(glob.glob('*-vrat-katha.html')):
    P = paras(f); T = P[1][2] if P and P[0][0] == 'p' and len(P) > 1 else P[0][2]; on = False; body = []
    for t, a, x in P:
        if t == 'h3' or t == 'h2':
            if on and body: break
            on = bool(re.search('कथा', x)) and not re.search('PDF|सूची|विधि|कब', x); continue
        if on and t == 'p' and 'bk-prose' in a and 'no-print' not in a and not re.match(r'\(', x) and not re.search('PDF|वेबसाइट', x): body.append(end(say(x)))
    txt = ' '.join(body)
    if len(txt) < 1200: miss.append(f + ' %d' % len(txt)); continue
    if txt[:80] in seen: continue
    seen.add(txt[:80]); items('katha', re.sub(r'\s*व्रत कथा.*$', '', T).strip() + ' की कथा', chunks(txt), 'व्रत कथा')
for t, x in KAHANI: items('kahani', t, chunks(' '.join(end(y.strip()) for y in x.split('\n'))), 'ज्योतिष की कहानी')
for t, x in GYAN: items('gyan', t, [x], 'ज्योतिष ज्ञान')
from khel import QUIZ, KAUN, SACH, ASK
for q, o, r, e in QUIZ: assert 0 <= r < len(o) and all(len(x) < 26 for x in o), q
L['games'] = dict(quiz=[dict(q=q, o=o, a=a, e=e) for q, o, a, e in QUIZ], kaun=[dict(p=p, c=c, e=e) for p, c, e in KAUN], sach=[dict(q=q, a=0 if t else 1, e=e) for q, t, e in SACH], ask=ASK)
json.dump(L, open('live-library.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
from collections import Counter; n = Counter(); c = Counter(); m = 0
for i in L['items']:
    n[i['k']] += 1; c[i['k']] += sum(map(len, i['c'])); m = max(m, max(map(len, i['c'])))
print({k: (n[k], '%d min' % (c[k] / 17 / 60)) for k in n}, 'longest', m, 'gb', len(L['gb']), 'nak', sum(1 for x in L['nak'] if x['t']), 'lagna', sum(1 for x in L['lagna'] if x['t']), os.path.getsize('live-library.json') // 1024, 'KB'); print('MISSING', miss)
