#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""One home page, three languages. index.html (Hindi) is the MASTER: change its sections there, then run
    python3 tools/home/build_twins.py
and en/index.html and bn/index.html get the same sections in the same order. Words live in lang_dict.py; any Hindi left without
a translation stops the build. Heads, menus and footers of the three pages stay as they are."""
import os, re, sys, json, html
from bs4 import BeautifulSoup, NavigableString, Comment
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE)); sys.path.insert(0, HERE)
from lang_dict import D, H, RASHI, GRAHA, BHAV, NAK, VRAT, VRAT2
EMO = re.compile(r'[\U0001F000-\U0001FAFF\u2600-\u27BF\u2B50\uFE0F\u200D]+')
for _k, _v in list(D.items()):          # the page shows these names without their old emoji
    if EMO.search(_k): D.setdefault(re.sub(r'\s+', ' ', EMO.sub('', _k)).strip(), tuple(re.sub(r'\s+', ' ', EMO.sub('', x)).strip() for x in _v))
rd = lambda p: open(os.path.join(ROOT, p), encoding='utf-8').read()
def wr(p, s): open(os.path.join(ROOT, p), 'w', encoding='utf-8').write(s)
DEV = re.compile(r'[\u0900-\u0963\u0966-\u097F]')
norm = lambda s: re.sub(r'\s+', ' ', s).strip()
RN = {r[0]: (r[1], r[2]) for r in RASHI}
BN_PAGE = {'kundali-form.html': 'bn/kundali.html', 'rashifal.html': 'bn/rashifal.html', 'guna-milan-calculator.html': 'bn/kundali-milan.html', 'kundali-milan.html': 'bn/kundali-milan.html',
    'panchang.html': 'bn/panjika.html', 'numerology.html': 'bn/numerology.html', 'mobile-number-numerology.html': 'bn/mobile-number-numerology.html', 'manglik-dosh-calculator.html': 'bn/manglik.html', 'sade-sati-calculator.html': 'bn/sade-sati.html',
    'naam-akshar-calculator.html': 'bn/naam-akshar.html', 'tyohar-2027.html': 'bn/tyohar-2027.html', 'weekly-rashifal.html': 'bn/weekly-rashifal.html', 'masik-rashifal.html': 'bn/masik-rashifal.html'}
MISS = set()

def rule(s, k):
    """link names that follow a pattern"""
    m = re.fullmatch(r'(\S+) और (\S+) की जोड़ी', s)
    if m and m[1] in RN and m[2] in RN: return (f'{RN[m[1]][0]} & {RN[m[2]][0]}', f'{RN[m[1]][1]} ও {RN[m[2]][1]} জুটি')[k]
    m = re.fullmatch(r'(\S+) (\S+) भाव में', s)
    if m and m[1] in GRAHA and m[2] in BHAV: return (f'{GRAHA[m[1]][0]} in the {BHAV[m[2]][0]} house', f'{BHAV[m[2]][1]} ভাবে {GRAHA[m[1]][1]}')[k]
    m = re.fullmatch(r'(.+) नक्षत्र', s)
    if m and m[1] in NAK: return (f'{NAK[m[1]][0]} nakshatra', f'{NAK[m[1]][1]} নক্ষত্র')[k]
    m = re.fullmatch(r'(.+) एकादशी व्रत कथा', s)
    if m and m[1] in VRAT: return (f'{VRAT[m[1]][0]} Ekadashi vrat story', f'{VRAT[m[1]][1]} একাদশী ব্রতকথা')[k]
    m = re.fullmatch(r'(.+) व्रत कथा', s)
    if m and m[1] in VRAT2: return (f'{VRAT2[m[1]][0]} vrat story', f'{VRAT2[m[1]][1]} ব্রতকথা')[k]
    m = re.fullmatch(r'(\S+) राशिफल 2027', s)
    if m and m[1] in RN: return (RN[m[1]][0] + ' horoscope 2027', RN[m[1]][1] + ' রাশিফল ২০২৭')[k]
    m = re.fullmatch(r'(\S+) राशि', s)
    if m and m[1] in RN: return (RN[m[1]][0], RN[m[1]][1] + ' রাশি')[k]
    m = re.fullmatch(r'([A-Z][a-z]+) · (\S+)', s)
    if m and m[2] in GRAHA: return (f'Ruled by {GRAHA[m[2]][0]}', f'{m[1]} · {GRAHA[m[2]][1]}')[k]
    return None

def tr(s, k):
    n = norm(s)
    if not n: return s
    v = D[n][k] if n in D else rule(n, k)
    if v is None and n.startswith('₹') and not DEV.search(n): v = n
    if v is None:
        if DEV.search(n): MISS.add(n)
        v = n
    if k == 1 and re.fullmatch(r'[₹\d,+ –]+', v): v = v.translate(str.maketrans('0123456789', '০১২৩৪৫৬৭৮৯'))
    return re.match(r'\s*', s)[0] + v + re.search(r'\s*$', s)[0]

def link(h, k):
    m = re.match(r'^([a-z0-9-]+\.html)(.*)$', h)
    if not m: return h
    f, rest = m[1], m[2]; en = os.path.exists(os.path.join(ROOT, 'en', f))
    if k == 0: return h if en else '../' + h
    return BN_PAGE.get(f, 'bn/' + f if os.path.exists('bn/' + f) else ('en/' if en else '') + f) + rest

def region(page):
    a = re.search(r'<main[^>]*>', page).end(); return a, page.index('</main>', a)

def build(master, k):
    lg = ('en', 'bn')[k]; so = BeautifulSoup(master, 'html.parser')
    for el in so.find_all(['p', 'li']):          # paragraphs whose word order changes
        n = norm(el.get_text()); 
        if n in H and el.find(True): el.clear(); el.append(BeautifulSoup(H[n][k], 'html.parser')); el['data-done'] = ''
    for t in so.find_all(string=True):
        if isinstance(t, Comment): continue
        if t.find_parent(['script', 'style']) or t.find_parent(attrs={'data-done': True}): continue
        if norm(t): t.replace_with(NavigableString(tr(str(t), k)))
    for el in so.find_all(attrs={'data-done': True}): del el['data-done']
    for el in so.find_all(True):
        for a in ('placeholder', 'aria-label', 'alt', 'title', 'data-ask', 'data-title'):
            if el.get(a): el[a] = tr(el[a], k)
        if el.name == 'a' and el.get('href'): el['href'] = link(el['href'], k)
        if k == 0:
            for a in ('src', 'srcset'):
                if el.get(a) and not re.match(r'(https?:|/|\.\./)', el[a]): el[a] = re.sub(r'(^|, *)(?=\S)', r'\1../', el[a]) if a == 'srcset' else '../' + el[a]
        if el.get('data-lang') == 'hi': el['data-lang'] = lg
    s = so.decode(formatter='minimal')
    return s

def faq_ld(body):
    so = BeautifulSoup(body, 'html.parser')
    return [{"@type": "Question", "name": norm(d.summary.get_text()), "acceptedAnswer": {"@type": "Answer", "text": norm(d.p.get_text())}} for d in so.select('.jh-faq details')]

def main():
    hi = rd('index.html'); a, b = region(hi); master = hi[a:b]
    en, bn = build(master, 0), build(master, 1)
    if MISS: sys.exit('No translation for (add to lang_dict.py):\n' + '\n'.join(sorted(MISS)))
    P = rd('en/index.html'); a, b = region(P); P = P[:a] + en + P[b:]
    P = re.sub(r'\n  <script type="application/ld\+json" id="faqLd">.*?</script>', '', P)
    P = P.replace('</head>', '  <script type="application/ld+json" id="faqLd">' + json.dumps({"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": faq_ld(en)}, ensure_ascii=False) + '</script>\n</head>', 1)
    wr('en/index.html', P)
    P = rd('bn/index.html'); a = re.search(r'<main[^>]*>', P).end(); b = P.index('</main>', a); P = P[:a] + '\n' + bn + P[b:]
    def ld(m):
        j = json.loads(m[1])
        for g in j.get('@graph', []):
            if g.get('@type') == 'FAQPage': g['mainEntity'] = faq_ld(bn)
        return '<script type="application/ld+json">' + json.dumps(j, ensure_ascii=False) + '</script>'
    P = re.sub(r'<script type="application/ld\+json">(.*?)</script>', ld, P, count=1, flags=re.S)
    wr('bn/index.html', P); print('en/index.html and bn/index.html follow index.html')
if __name__ == '__main__': main()
