#!/usr/bin/env python3
"""Keeps the weekly and monthly rashifal current, Hindi + English. Run by .github/workflows/rashifal.yml (nobody has to do anything).
  weekly-rashifal.html           → the week that contains (now IST + 5 h), so Sunday evening already shows the new week
  masik-rashifal-<month>-<y>.html → this month; from the 20th also next month
  masik-rashifal.html            → a copy of this month's page (the menu links here)
A page is written only if it is not current. Every new page is checked; on a problem nothing is kept and the job fails (GitHub emails the owner).
usage: python3 tools/auto/update_rashifal.py [YYYY-MM-DDTHH:MM (IST, for testing)]"""
import datetime as D, os, re, subprocess, sys
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); os.chdir(ROOT)
MON = ['जनवरी', 'फ़रवरी', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर']
M_EN = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december']
SITE = 'https://jyotishtark.in/'; ENV = dict(os.environ, ASTRO_JS=os.path.join(ROOT, 'astronomy.min.js')); DEV = re.compile('[ऀ-ॿ]')
rd = lambda p: open(p, encoding='utf-8').read() if os.path.exists(p) else ''
def wr(p, s): open(p, 'w', encoding='utf-8').write(s)
def run(*a): subprocess.run(a, check=True, env=ENV)
title = lambda p: (re.search(r'<title>([^<]*)', rd(p)) or ['', ''])[1]
changed = []

sys.path.insert(0, 'tools/pages'); import rashi_look
def check(p, want, en):
    s = rd(p); main = s[s.index('<main'):s.index('</main>')]; text = re.sub(r'<(script|style).*?</\1>|<[^>]+>', ' ', main, flags=re.S)
    bad = [w for w in ('undefined', 'NaN', '[object') if w in text]
    assert want in title(p), f'{p}: title "{title(p)}" does not say {want}'
    assert not bad, f'{p}: {bad}'
    assert main.count('class="wr-card"') == 12, f'{p}: not 12 signs'
    text = text.replace('ॐ रां राहवे नमः', '')   # the mantra stays in Devanagari on purpose
    if en: assert not DEV.search(text), f'{p}: Hindi left in the English page: {DEV.search(text).group(0)} …{text[max(0, DEV.search(text).start() - 60):][:120]}'
def english(page): run(sys.executable, 'tools/en/rashifal/build.py', page)
def sitemap(url, today, freq='weekly'):
    s = rd('sitemap.xml'); u = SITE + url
    if f'<loc>{u}</loc>' in s: s = re.sub(r'(<loc>' + re.escape(u) + r'</loc>\s*<lastmod>)[^<]*', r'\g<1>' + today, s)
    else: s = s.replace('</urlset>', f'  <url><loc>{u}</loc><lastmod>{today}</lastmod><changefreq>{freq}</changefreq><priority>0.9</priority></url>\n</urlset>')
    wr('sitemap.xml', s)

def main():
    now = D.datetime.fromisoformat(sys.argv[1]) if len(sys.argv) > 1 else D.datetime.now(D.timezone.utc).replace(tzinfo=None) + D.timedelta(hours=5.5)
    t = (now + D.timedelta(hours=5)).date(); today = now.date().isoformat()
    # ---- week ----
    a = t - D.timedelta(days=t.weekday()); b = a + D.timedelta(days=6)
    hi = f'{a.day}{" " + MON[a.month - 1] if a.month != b.month else ""}–{b.day} {MON[b.month - 1]} {b.year}'
    en = f'{a.day}{" " + M_EN[a.month - 1].capitalize() if a.month != b.month else ""}–{b.day} {M_EN[b.month - 1].capitalize()} {b.year}'
    if hi not in title('weekly-rashifal.html') or en not in title('en/weekly-rashifal.html'):
        run('node', 'tools/weekly-rashifal.js', a.isoformat()); check('weekly-rashifal.html', hi, False)
        english('weekly-rashifal.html'); check('en/weekly-rashifal.html', en, True)
        for p in ('weekly-rashifal.html', 'en/weekly-rashifal.html'): rashi_look.apply(p); sitemap(p, today); changed.append(p)
    # ---- month ----
    nx = (t.replace(day=1) + D.timedelta(days=32)).replace(day=1)
    for m in [t] + ([nx] if t.day >= 20 else []):
        p = f'masik-rashifal-{M_EN[m.month - 1]}-{m.year}.html'; h, e = f'{MON[m.month - 1]} {m.year}', f'{M_EN[m.month - 1].capitalize()} {m.year}'
        if not rd(p): run('node', 'tools/monthly-rashifal.js', f'{m.year}-{m.month:02d}'); check(p, h, False); sitemap(p, today, 'monthly'); changed.append(p)
        if not rd('en/' + p): english(p); check('en/' + p, e, True); sitemap('en/' + p, today, 'monthly'); changed.append('en/' + p)
    for m in [t] + ([nx] if t.day >= 20 else []):         # after the English copy is made: the new look (tools/pages/rashi_look.py)
        for pre in ('', 'en/'): rashi_look.apply(f'{pre}masik-rashifal-{M_EN[m.month - 1]}-{m.year}.html')
    # ---- the lasting address: same page, its canonical stays the dated one ----
    p = f'masik-rashifal-{M_EN[t.month - 1]}-{t.year}.html'
    for pre in ('', 'en/'):
        if rd(pre + 'masik-rashifal.html') != rd(pre + p): wr(pre + 'masik-rashifal.html', rd(pre + p)); changed.append(pre + 'masik-rashifal.html')
    # ---- Bengali (tools/bn): a problem here never holds back the Hindi and English pages, the older Bengali page then stays ----
    todo = [q for q in [f'masik-rashifal-{M_EN[m.month - 1]}-{m.year}.html' for m in [t] + ([nx] if t.day >= 20 else [])] if not rd('bn/' + q)]
    if 'weekly-rashifal.html' in changed or not rd('bn/weekly-rashifal.html'): todo.append('weekly-rashifal.html')
    if todo or 'masik-rashifal.html' in changed:
        r = subprocess.run([sys.executable, 'tools/bn/build.py', *todo, 'masik-rashifal.html'], env=ENV)
        if r.returncode: print('::warning::the Bengali rashifal pages were not renewed, see the lines above')
        else: changed.extend('bn/' + q for q in todo); [sitemap('bn/' + q, today) for q in todo]
    print('changed:', ', '.join(changed) or 'nothing — everything is current')
if __name__ == '__main__': main()
