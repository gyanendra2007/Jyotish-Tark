#!/usr/bin/env python3
"""Puts "रिपोर्ट" in the menu of every page (computer and phone) and "ज्योतिष एक्सपर्ट" in the phone menu. Safe to run again."""
import glob, os, re
os.chdir(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
W = {'hi': ('रिपोर्ट', 'ज्योतिष एक्सपर्ट'), 'en': ('Reports', 'Jyotish Expert'), 'bn': ('রিপোর্ট', 'জ্যোতিষ এক্সপার্ট')}
n = 0
for f in glob.glob('*.html') + glob.glob('en/*.html') + glob.glob('bn/*.html'):
    s = o = open(f, encoding='utf-8').read(); m = re.search(r'<nav class="jt-nav".*?</nav>', s, re.S)
    if not m: continue
    l = f[:2] if '/' in f else 'hi'
    a = re.search(r'\n(\s*)<a [^>]*href="([^"]*)tarot\.html"[^>]*>[^<]*</a>(?=\n)', m[0]); q = re.search(r'<a class="jt-mt"[^>]*href="([^"]*)tarot\.html"[^>]*>.*?</a>', s)
    cur = ' aria-current="page"' if os.path.basename(f) == 'reports.html' else ''; cux = ' aria-current="page"' if os.path.basename(f) == 'jyotish-expert.html' else ''
    if not re.search(r'href="[^"]*reports\.html"', m[0]): s = s.replace(a[0], a[0] + f'\n{a[1].lstrip(chr(10))}<a href="{a[2]}reports.html"{cur}>{W[l][0]}</a>', 1)
    if not re.search(r'class="jt-mt"[^>]*href="[^"]*reports\.html"', s): s = s.replace(q[0], q[0] + f'<a class="jt-mt" href="{q[1]}reports.html"{cur}><i aria-hidden="true">📄</i>{W[l][0]}</a><a class="jt-mt" href="{q[1]}jyotish-expert.html"{cux}><i aria-hidden="true">💬</i>{W[l][1]}</a>', 1)
    if s != o: n += 1; open(f, 'w', encoding='utf-8').write(s)
print(n, 'pages')
