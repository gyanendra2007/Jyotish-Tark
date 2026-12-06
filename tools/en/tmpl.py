#!/usr/bin/env python3
"""English for families of generated pages (planet-in-house, nakshatra pages …) through sentence templates.
Every Hindi string of the pages is cut into sentences; names from TOKENS (planets, houses, nakshatras …) and
numbers become slots, so one template covers the same sentence on every page.

  python3 tools/en/tmpl.py FAMILY --dump N     -> next N untranslated templates (slots look like {p0} {h1} {n0})
  python3 tools/en/tmpl.py FAMILY --add FILE   -> FILE: one English line per template of the last dump (use the same slots)
  python3 tools/en/tmpl.py FAMILY --build      -> writes tools/en/dict/<page>.json for every page of the family
Templates live in tools/en/tmpl/<FAMILY>.json. FAMILIES below says which pages and slot words a family has."""
import sys, os, re, json, glob
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, HERE)
from strings import strings

PLANET = {'सूर्य': 'Sun', 'चंद्र': 'Moon', 'चंद्रमा': 'Moon', 'मंगल': 'Mars', 'बुध': 'Mercury', 'गुरु': 'Jupiter', 'बृहस्पति': 'Jupiter',
          'शुक्र': 'Venus', 'शनि': 'Saturn', 'राहु': 'Rahu', 'केतु': 'Ketu'}
ORD = ['1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th', '9th', '10th', '11th', '12th']
HOUSE = dict(zip(['प्रथम', 'द्वितीय', 'तृतीय', 'चतुर्थ', 'पंचम', 'षष्ठ', 'सप्तम', 'अष्टम', 'नवम', 'दशम', 'एकादश', 'द्वादश'], ORD))
HOUSE.update(zip(['पहले', 'दूसरे', 'तीसरे', 'चौथे', 'पाँचवें', 'छठे', 'सातवें', 'आठवें', 'नौवें', 'दसवें', 'ग्यारहवें', 'बारहवें'], ORD))
def bhav_auto(k, T):
    """templates of the planet-in-house pages that are made of other templates"""
    if re.fullmatch(r'फल, विवाह, करियर पर असर और उपाय \(.+\) \| Jyotish Tark', k): return 'Results, Effect on Marriage and Career, and Remedies | Jyotish Tark'
    m = re.fullmatch(r'(\w+ \w+) bhav, \w+ \{n0\} bhav mein, \{p0\} \{h0\} भाव, \{p1\} \{n1\} भाव में, (.+) vedic astrology', k)
    if m: return f'{m[2]}, {m[2]} vedic astrology, {m[1]} bhav'
    m = re.fullmatch(r'(ॐ .+?) का जप, (.+?) और (.+)', k)
    if m:
        a, b, c = T.get(m[1]), T.get(m[2] + '।'), T.get(m[3])
        if a and b and c: return f'Chanting {a}, {b[0].lower() + b[1:].rstrip(".")}, and {c[0].lower() + c[1:]}'
    return None

sys.path.insert(0, HERE)
from auto import NAK as NAKSHATRA, RASHI
SYL = {}
try:
    from auto import WORDS as _W
except Exception: _W = {}
GANA = {'देव': 'Deva', 'मनुष्य': 'Manushya', 'राक्षस': 'Rakshasa'}
DEITY = {'सोम (चंद्र)': 'Soma (the Moon)', 'सविता (सूर्य)': 'Savita (the Sun)', 'विष्णु': 'Vishnu', 'विश्वेदेव': 'the Vishvedevas', 'विश्वकर्मा': 'Vishwakarma',
         'वायु': 'Vayu', 'वरुण': 'Varuna', 'रुद्र': 'Rudra', 'यम': 'Yama', 'मित्र': 'Mitra', 'भग': 'Bhaga', 'ब्रह्मा': 'Brahma', 'बृहस्पति': 'Brihaspati',
         'पूषन': 'Pushan', 'पितृ (पूर्वज)': 'the Pitris (ancestors)', 'निऋति': 'Nirriti', 'नाग देवता': 'the Naga deities', 'इंद्र': 'Indra', 'इंद्र-अग्नि': 'Indra-Agni',
         'आपः (जल)': 'Apah (water)', 'अहिर्बुध्न्य': 'Ahirbudhnya', 'अष्ट वसु': 'the eight Vasus', 'अश्विनी कुमार': 'the Ashwini Kumars', 'अर्यमा': 'Aryaman',
         'अदिति': 'Aditi', 'अज एकपाद': 'Aja Ekapada', 'अग्नि': 'Agni'}
YONI = {'सर्प': 'serpent', 'श्वान': 'dog', 'व्याघ्र': 'tiger', 'वानर': 'monkey', 'मेष (बकरा)': 'ram (goat)', 'मृग': 'deer', 'मूषक': 'rat', 'मार्जार': 'cat',
        'महिष': 'buffalo', 'गौ': 'cow', 'गज': 'elephant', 'अश्व': 'horse', 'नकुल': 'mongoose'}
SYLL = {'चू':'Chu','चे':'Che','चो':'Cho','ला':'La','ली':'Li','लू':'Lu','ले':'Le','लो':'Lo','अ':'A','इ':'I','उ':'U','ए':'E','ओ':'O','वा':'Va','वी':'Vi','वू':'Vu','वे':'Ve','वो':'Vo','का':'Ka','की':'Ki','कू':'Ku','घ':'Gha','ङ':'Nga','छ':'Chha','के':'Ke','को':'Ko','हा':'Ha','ही':'Hi','हू':'Hu','हे':'He','हो':'Ho','डा':'Da','डी':'Di','डू':'Du','डे':'De','डो':'Do','मा':'Ma','मी':'Mi','मू':'Mu','मे':'Me','मो':'Mo','टा':'Ta','टी':'Ti','टू':'Tu','टे':'Te','टो':'To','पा':'Pa','पी':'Pi','पू':'Pu','ष':'Sha','ण':'Na','ठ':'Tha','पे':'Pe','पो':'Po','रा':'Ra','री':'Ri','रू':'Ru','रे':'Re','रो':'Ro','ता':'Ta','ती':'Ti','तू':'Tu','ते':'Te','तो':'To','ना':'Na','नी':'Ni','नू':'Nu','ने':'Ne','नो':'No','या':'Ya','यी':'Yi','यू':'Yu','ये':'Ye','यो':'Yo','भा':'Bha','भी':'Bhi','भू':'Bhu','धा':'Dha','फा':'Pha','ढा':'Dha','भे':'Bhe','भो':'Bho','जा':'Ja','जी':'Ji','खी':'Khi','खू':'Khu','खे':'Khe','खो':'Kho','गा':'Ga','गी':'Gi','गू':'Gu','गे':'Ge','गो':'Go','सा':'Sa','सी':'Si','सू':'Su','से':'Se','सो':'So','दा':'Da','दी':'Di','दू':'Du','थ':'Tha','झ':'Jha','ञ':'Nya','दे':'De','दो':'Do','चा':'Cha','ची':'Chi'}
NADI = {'आदि': 'Adi', 'मध्य': 'Madhya', 'अंत्य': 'Antya'}

_BHAV = None
def nak_auto(k, T):
    """name syllables of the pada table and the FAQ ('ना', 'ना, {n0}', 'ने।'), titles, keywords, and lines made of other lines"""
    global _BHAV
    if _BHAV is None:
        bp = os.path.join(HERE, 'tmpl', 'bhav.json'); _BHAV = json.load(open(bp, encoding='utf-8')) if os.path.exists(bp) else {}
    m = re.fullmatch(r'(\S+?)(, \{n0\}|।)?', k)
    if m and m[1] in SYLL: return SYLL[m[1]] + ({'।': '.'}.get(m[2], m[2] or ''))
    if re.fullmatch(r'\{k0\} नक्षत्र \(.+ Nakshatra\)', k): return '{k0} Nakshatra'
    m = re.fullmatch(r'(\w+(?: \w+)? nakshatra), \1 characteristics, \{k0\} नक्षत्र, \{k1\} नक्षत्र नाम अक्षर, \{k2\} नक्षत्र स्वभाव', k)
    if m: return f'{m[1]}, {m[1]} characteristics, {m[1]} name letters, {m[1]} nature'
    m = re.fullmatch(r'इसके स्वामी ग्रह \{p0\} और देवता \{d0\} हैं, इसलिए इस नक्षत्र के लोगों में (.+) दिखाई देती है।', k)
    if m and T.get(m[1] + '।'):
        e = T[m[1] + '।'].rstrip('.'); return f'Its lord planet is {{p0}} and its deity is {{d0}}, so people of this nakshatra show {e[0].lower() + e[1:]}.'
    if k in _BHAV: return _BHAV[k]
    if k.endswith('।') and k[:-1] in _BHAV: return _BHAV[k[:-1]].rstrip('.') + '.'
    return None

FAMILIES = {
    'nak': {'pages': lambda: sorted(f for f in glob.glob(os.path.join(ROOT, '*-nakshatra.html'))), 'tokens': {'d': DEITY, 'k': NAKSHATRA, 'y': YONI, 'p': PLANET, 'r': RASHI, 'g': GANA, 'a': NADI}, 'auto': nak_auto, 'danda': True},
    'bhav': {'pages': lambda: sorted(glob.glob(os.path.join(ROOT, '*-bhav.html'))), 'tokens': {'p': PLANET, 'h': HOUSE}, 'auto': bhav_auto},
}

def slot_rx(tokens, danda=False):
    """danda=True: a name right before । is a slot too (the planet family was translated without this)"""
    words = sorted({w for d in tokens.values() for w in d}, key=len, reverse=True)
    after = r'(?![ऀ-ॣ०-ॿ])' if danda else r'(?![ऀ-ॿ])'
    return re.compile(r'(?<![ऀ-ॿ])(' + '|'.join(map(re.escape, words)) + r')' + after + r'|(\d+(?:[.,:]\d+)*)')

def split(t):
    """sentences and the separators between them"""
    return re.split(r'((?<=[।?!])\s+|\s+—\s+)', t)

def templ(s, tokens, rx):
    """'सूर्य प्रथम भाव में' -> ('{p0} {h0} भाव में', {'p': ['Sun'], 'h': ['1st'], 'n': []})"""
    vals = {k: [] for k in list(tokens) + ['n']}
    def one(m):
        if m.group(2): vals['n'].append(m.group(2)); return '{n%d}' % (len(vals['n']) - 1)
        w = m.group(1)
        for k, d in tokens.items():
            if w in d: vals[k].append(d[w]); return '{%s%d}' % (k, len(vals[k]) - 1)
    return rx.sub(one, s), vals

def fill(e, vals):
    return re.sub(r'\{([a-z])(\d+)\}', lambda m: vals[m.group(1)][int(m.group(2))], e)

def main():
    fam, cmd = sys.argv[1], sys.argv[2]
    F = FAMILIES[fam]; tokens = F['tokens']; rx = slot_rx(tokens, F.get('danda', False))
    tp = os.path.join(HERE, 'tmpl', fam + '.json'); bp = os.path.join(HERE, 'tmpl', '.batch-' + fam + '.json')
    os.makedirs(os.path.dirname(tp), exist_ok=True)
    T = json.load(open(tp, encoding='utf-8')) if os.path.exists(tp) else {}
    common = json.load(open(os.path.join(HERE, 'dict', 'common.json'), encoding='utf-8'))
    pages = F['pages']()
    if cmd == '--dump':
        seen, todo = set(), []
        for p in pages:
            for t in strings(open(p, encoding='utf-8').read()):
                if t in common: continue
                for i, s in enumerate(split(t)):
                    if i % 2 or not s.strip() or not re.search('[ऀ-ॿ]', s): continue
                    k = templ(s.strip(), tokens, rx)[0]
                    if k not in T and k not in seen and not (F.get('auto') and F['auto'](k, T)): seen.add(k); todo.append(k)
        b = todo[:int(sys.argv[3])]; json.dump(b, open(bp, 'w', encoding='utf-8'), ensure_ascii=False)
        for i, k in enumerate(b): print(f'{i + 1}\t{k}')
        print('left', len(todo), file=sys.stderr)
    elif cmd == '--add':
        b = json.load(open(bp, encoding='utf-8'))
        lines = [l.rstrip('\n') for l in open(sys.argv[3], encoding='utf-8') if l.strip()]
        lines = [l.split('\t', 1)[1] if '\t' in l and l.split('\t', 1)[0].isdigit() else l for l in lines]
        assert len(lines) == len(b), (len(lines), len(b))
        for k, e in zip(b, lines):
            want = sorted(re.findall(r'\{[a-z]\d+\}', k)); got = sorted(set(re.findall(r'\{[a-z]\d+\}', e)))
            if sorted(set(want)) != got: print('SLOTS DIFFER:', k, '|', e)
            T[k] = e.strip()
        json.dump(T, open(tp, 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
        print('added', len(b))
    elif cmd == '--build':
        miss = 0
        for p in pages:
            page = os.path.basename(p); dp = os.path.join(HERE, 'dict', page.replace('.html', '.json'))
            d = json.load(open(dp, encoding='utf-8')) if os.path.exists(dp) else {}
            for t in strings(open(p, encoding='utf-8').read()):
                if t in common: continue
                out, ok = [], True
                for i, s in enumerate(split(t)):
                    if i % 2: out.append(' — ' if '—' in s else ' '); continue
                    if not re.search('[ऀ-ॿ]', s): out.append(s); continue
                    lead = s[:len(s) - len(s.lstrip())]; trail = s[len(s.rstrip()):]
                    k, vals = templ(s.strip(), tokens, rx)
                    e = T.get(k) or (F.get('auto') and F['auto'](k, T))
                    if not e: ok = False; break
                    out.append(lead + fill(e, vals) + trail)
                if ok: d[t] = ''.join(out)
                else: miss += 1
            json.dump(d, open(dp, 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
        print('built', len(pages), 'pages; strings not complete:', miss)

if __name__ == '__main__':
    main()
