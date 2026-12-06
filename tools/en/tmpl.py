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

FAMILIES = {
    'bhav': {'pages': lambda: sorted(glob.glob(os.path.join(ROOT, '*-bhav.html'))), 'tokens': {'p': PLANET, 'h': HOUSE}, 'auto': bhav_auto},
}

def slot_rx(tokens):
    words = sorted({w for d in tokens.values() for w in d}, key=len, reverse=True)
    return re.compile(r'(?<![ऀ-ॿ])(' + '|'.join(map(re.escape, words)) + r')(?![ऀ-ॿ])|(\d+(?:[.,:]\d+)*)')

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
    F = FAMILIES[fam]; tokens = F['tokens']; rx = slot_rx(tokens)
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
