#!/usr/bin/env python3
"""live-library-en.json for the English live show: from the English pages of this website, plus en_text.py.   python3 tools/live/build_en.py"""
import re, html, json, glob, os, sys
sys.path.insert(0, os.path.dirname(__file__)); from en_text import KAHANI, GYAN, ROZ, QUIZ, KAUN, SACH, ASK, SEEKH
os.chdir(os.path.join(os.path.dirname(__file__), '..', '..'))
GR = dict(surya='Sun', chandra='Moon', mangal='Mars', budh='Mercury', guru='Jupiter', shukra='Venus', shani='Saturn', rahu='Rahu', ketu='Ketu')
BH = 'pratham dwitiya tritiya chaturth pancham shashth saptam ashtam navam dasham ekadash dwadash'.split()
NF = 'ashwini bharani krittika rohini mrigashira ardra punarvasu pushya ashlesha magha purva-phalguni uttara-phalguni hasta chitra swati vishakha anuradha jyeshtha mula purva-ashadha uttara-ashadha shravana dhanishtha shatabhisha purva-bhadrapada uttara-bhadrapada revati'.split()
RS = 'mesh vrishabh mithun kark singh kanya tula vrishchik dhanu makar kumbh meen'.split(); RE = 'Aries Taurus Gemini Cancer Leo Virgo Libra Scorpio Sagittarius Capricorn Aquarius Pisces'.split()
NOUSE = re.compile(r'death|dying|disease|health|illness|\bill\b|miscarr|divorce|accident|surger|\boperation|widow|longevity|childless|suicide|lagnesh|maraka|below|website|PDF|this page|click', re.I)
AREA = {1: 'your own self', 2: 'money and family', 3: 'courage and siblings', 4: 'home and peace of mind', 5: 'study, children and romance', 6: 'daily work and rivals', 7: 'marriage and partners', 8: 'sudden changes', 9: 'luck and father', 10: 'career and name', 11: 'income and friends', 12: 'spending and foreign lands'}
miss = []
def paras(f):
    s = open(f, encoding='utf-8').read(); m = re.search(r'<main.*?</main>', s, re.S); s = m.group(0) if m else s
    s = re.sub(r'<(script|style|nav|form|table|details|svg|button|aside|footer)\b.*?</\1>', '', s, flags=re.S); out = []
    for t, a, b in re.findall(r'<(h1|h2|h3|p|li|blockquote)\b([^>]*)>(.*?)</\1>', s, re.S):
        x = re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', '', b))).strip()
        if x: out.append((t, a, x))
    return out
def say(x):
    x = re.sub(r'\s*\([^)]*\)', '', x); x = re.sub(r'[\u0900-\u097F]+', '', x); x = re.sub(r'\s*[—–;]\s*', ', ', x).replace(' · ', ', ').replace(' / ', ' or ').replace(': ', ', ')
    x = re.sub(r'[“”"]', '', x).replace('’', "'").replace('‘', ''); x = re.sub(r',\s*,', ',', x); x = re.sub(r'\s+([.,?!])', r'\1', x); x = re.sub(r',\s*\.', '.', x); return re.sub(r'\s+', ' ', x).strip(' ,')
def end(x): return x if re.search(r'[.?!]$', x) else x.rstrip('.,: ') + '.'
def sents(x): return [y.strip() for y in re.findall(r"[^.?!]+[.?!]*", x) if y.strip()]
def safe(x): return ' '.join(y for y in sents(x) if not NOUSE.search(y))
def cap(x): return x[:1].upper() + x[1:]
def chunks(txt, lo=230, hi=360):
    out, cur = [], ''
    for s in sents(txt):
        if cur and len(cur) + len(s) > hi: out.append(cur); cur = ''
        cur = (cur + ' ' + s).strip()
        if len(cur) >= lo: out.append(cur); cur = ''
    if cur:
        if out and len(cur) < 90: out[-1] += ' ' + cur
        else: out.append(cur)
    return out
USED = set()
def once(x):
    out = []
    for y in sents(x):
        k = re.sub(r'\W+', '', y).lower()
        if k in USED: continue
        USED.add(k); out.append(y)
    return ' '.join(out)
def after(P, h, tags=('p', 'li'), n=9):
    out, on = [], False
    for t, a, x in P:
        if t in ('h2', 'h3'):
            if on: break
            on = re.search(h, x) is not None; continue
        if on and t in tags and 'rp-note' not in a and 'pg-n' not in a and len(out) < n: out.append(x)
    return out
def field(P, w): v = [x for t, a, x in P if x.startswith(w + ':')]; return safe(end(say(v[0].split(':', 1)[1]))) if v else ''
def fact(P, w): v = [x[len(w):] for t, a, x in P if t == 'li' and x.startswith(w)]; return say(v[0]) if v else ''
ORD = {'1st': 'first', '2nd': 'second', '3rd': 'third', '4th': 'fourth', '5th': 'fifth', '6th': 'sixth', '7th': 'seventh', '8th': 'eighth', '9th': 'ninth', '10th': 'tenth', '11th': 'eleventh', '12th': 'twelfth'}
def houses(x):   # a house is explained when it is named for the first time
    seen = set()
    def one(m):
        n = int(re.match(r'\d+', m.group(1)).group()); w = 'the ' + ORD[m.group(1)] + ' house'
        if n in seen: return w
        seen.add(n); return w + ', which is about ' + AREA[n] + ','
    return re.sub(r',([,.])', r'\1', re.sub(r', from your sign', ',', re.sub(r'\b[Tt]he (\d+(?:st|nd|rd|th)) house', one, x)).replace(', Months to', '. Months to').replace(',,', ','))
L = dict(gb={}, nak=[], lagna=[], items=[])
for g, en in GR.items():
    for i, b in enumerate(BH):
        f = 'en/%s-%s-bhav.html' % (g, b)
        if not os.path.exists(f): miss.append(f); continue
        P = paras(f); good = after(P, r'^If strong'); o = dict(s=cap(field(P, 'Summary')), g=safe(end(say(good[0]))) if good else ''); o['s'] = re.sub(r'\s*Overall this placement.*$', '', o['s'])
        L['gb']['%s%d' % (en, i + 1)] = {k: v for k, v in o.items() if v}
def items(kind, title, parts, who=''):
    if parts: L['items'].append(dict(k=kind, t=title, c=parts, w=who))
ASKN = ['Is anybody here born under %s?', 'If you are %s, say hello in the chat.', 'Do you know someone with the Moon in %s?', 'People of %s, does that sound like you?', 'Send this part to your %s friend.', 'Which %s person came to your mind just now?', '%s people, was I fair?']
assert len(ROZ) == 27
for f0, nm in zip(NF, ROZ):
    f = 'en/' + f0 + '-nakshatra.html'
    if not os.path.exists(f): miss.append(f); L['nak'].append(dict(n=nm, t='')); continue
    P = paras(f); own, dei, sym = fact(P, 'Lord'), fact(P, 'Deity'), fact(P, 'Symbol'); st, wk = field(P, 'Strengths'), field(P, 'To work on'); car, lov = after(P, '^Career'), after(P, '^Love')
    low = lambda x: x[:1].lower() + x[1:]; own = {'Sun': 'the Sun', 'Moon': 'the Moon'}.get(own, own); sym = {'the yoni': 'the womb', 'lotus': 'a lotus'}.get(low(sym), sym)
    L['nak'].append(dict(n=nm, t=('People of this nakshatra are known for ' + low(st) if st else '') + (' The thing to work on is ' + low(wk) if wk else '')))
    z = len(L['nak']) % 4; dei = dei.replace('The ', 'the ')
    body = [['%s has %s as its symbol. %s rules it, and its deity is %s.' % (nm, low(sym), cap(own), dei), 'Look for %s, and you have found %s. The planet behind it is %s, the deity %s.' % (low(sym), nm, own, dei), 'Next in the sky is %s. Its sign is %s, its planet is %s, and people pray to %s here.' % (nm, low(sym), own, dei), '%s belongs to %s. Its picture is %s, and its deity is %s.' % (nm, own, low(sym), dei)][z], ['The gift is ', 'What they are good at is ', 'Their strength is ', 'They bring along '][z] + low(st) if st else '', ['The homework is ', 'What needs care is ', 'The weak spot is ', 'Their lesson is '][z] + low(wk) if wk else '', ROZ[nm], re.sub(r'^People of .*? are often drawn to fields like', ['Many of them end up in', 'At work you often meet them in', 'Good fields for them are', 'Their talent fits'][(z + len(L['nak']) // 4) % 4], safe(end(say(re.sub(r'The right direction.*$', '', car[0]))))) if car else '', ('Their way in love? ' + cap(safe(end(say(lov[0]))))) if lov else '', ASKN[len(L['nak']) % len(ASKN)] % nm]
    items('nak', nm + ' nakshatra', chunks(once(' '.join(x for x in body if x))), 'Meet the nakshatras')
for r, en in zip(RS, RE):
    P = paras('en/%s-lagna.html' % r); v = after(P, '^Nature'); L['lagna'].append(dict(t=safe(end(say(v[0]))) if v else ''))
    P = paras('en/%s-rashifal-2027.html' % r); body = after(P, 'the year in short$')[:4]; body += [re.sub(r'^\S+ ?', '', x) if x[:1] in '•' else x for x in after(P, '^Career')[:3]]
    txt = once(safe(' '.join(end(say(x)) for x in body if 'Sade Sati:' not in x))); txt = houses(txt).replace('two big transits matter most', 'two slow planets set the tone')
    items('rashi27', en + ' in 2027', chunks(txt), 'The year ahead, by Moon sign')
CASTE = [(r'\bchandala\b', 'keeper of the cremation ground'), (r'\bShudra\b', 'poor man')]
for f in sorted(glob.glob('en/*-ekadashi-vrat-katha.html')):
    P = paras(f); T = next(x for t, a, x in P if t == 'h1'); on = False; body = []
    for t, a, x in P:
        if t in ('h2', 'h3'):
            if on and body: break
            on = bool(re.search('katha|story', x, re.I)) and not re.search('PDF|list|When is|vidhi|how', x, re.I) and t == 'h3'; continue
        if on and t == 'p' and 'bk-prose' in a and not re.search('PDF|website|Times are', x): body.append(end(say(x)))
    txt = ' '.join(body)
    for a, b in CASTE: txt = re.sub(a, b, txt)
    txt = ' '.join(y for y in sents(txt) if not re.search('Janardana, what is the name|its name is|destroys all sins|frees? .{0,20}sins?$', y))
    txt = re.sub(r"(^|[.?!])\s*'\s*\.?\s*", r'\1 ', txt); txt = re.split(r'\bFruit,', txt)[0]; ss = [y for y in sents(txt) if not re.search('prostitut|Hear its katha|Now hear|[Ss]ins? like|is freed from sins|estroys (?:even |all )*(?:great )?sins|what is the name of the Ekadashi', y)]; st0 = next((i for i, y in enumerate(ss[:7]) if re.search(r'\b(Long ago|Once|[Tt]here was|lived|In the (city|kingdom|Satya|Treta))\b', y)), 0); txt = once(' '.join(ss[st0:])); sk = SEEKH[os.path.basename(f).replace('-ekadashi-vrat-katha.html', '')]
    if len(txt) < 900: miss.append(f + ' %d' % len(txt)); continue
    items('katha', re.sub(r'\s*vrat katha.*$', '', T, flags=re.I).strip() + ', the story', chunks(txt) + [sk], 'A story from the Puranas')
for t, x in KAHANI: items('kahani', t, chunks(x), 'Stories of the sky')
for t, x in GYAN: items('gyan', t, chunks(x, 300, 520), 'Astrology made simple')
for q, o, a, e in QUIZ: assert 0 <= a < len(o), q
L['games'] = dict(quiz=[dict(q=q, o=o, a=a, e=e) for q, o, a, e in QUIZ], kaun=[dict(p=p, c=c, e=e) for p, c, e in KAUN], sach=[dict(q=q, a=0 if t else 1, e=e) for q, t, e in SACH], ask=ASK)
json.dump(L, open('live-library-en.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
from collections import Counter; c = Counter(); n = Counter(); al = Counter()
for i in L['items']:
    n[i['k']] += 1; c[i['k']] += len(' '.join(i['c']).split())
    for y in sents(' '.join(i['c'])): al[re.sub(r'\W+', '', y).lower()] += 1
print({k: (n[k], '%d min' % (c[k] / 155)) for k in n}, 'gb', len(L['gb']), 'lagna', sum(1 for x in L['lagna'] if x['t']), os.path.getsize('live-library-en.json') // 1024, 'KB', 'repeated', [k for k, v in al.items() if v > 1 and len(k) > 14][:12]); print('MISSING', miss)
