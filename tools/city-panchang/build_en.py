# -*- coding: utf-8 -*-
"""English panchang pages: en/panchang.html (Lucknow) and en/aaj-ka-panchang-<city>.html.
   The page body is the same template as the Hindi pages (translated by tools/en/make_en.py with
   tools/en/dict/panchang.json); the city parts (picker, festival / Ekadashi tables, FAQ, title) are
   written here in English from the same data.
   Run after build.py:  python3 tools/city-panchang/build_en.py   (from the repo root)"""
import os, sys, re, json, html, importlib.util
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, os.path.join(ROOT, 'tools/en'))
spec = importlib.util.spec_from_file_location('bp', os.path.join(HERE, 'build.py')); bp = importlib.util.module_from_spec(spec); spec.loader.exec_module(bp)
spec = importlib.util.spec_from_file_location('mk', os.path.join(ROOT, 'tools/en/make_en.py')); mk = importlib.util.module_from_spec(spec); spec.loader.exec_module(mk)
E = html.escape
CITIES, DATA, T = bp.CITIES, bp.DATA, bp.T
VAR = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
MON_HI = dict(zip(bp.MON, MON))
NAMES = json.load(open(os.path.join(HERE, 'names-en.json'), encoding='utf-8'))
GROUPS = [('in', 'India'), ('np', 'Nepal'), ('nri', 'Abroad (NRI) — local time')]

def efile(c): return 'en/' + bp.fname(c)
def dstr(k, dow):
    y, m, d = map(int, k.split('-')); return f'{d} {MON[m - 1]} · {VAR[dow]}'
def months(s): return re.sub('|'.join(MON_HI), lambda m: MON_HI[m.group(0)], s)
def name(n):
    if n not in NAMES: raise SystemExit('no English name for: ' + n)
    return NAMES[n]
def detail(s):
    s = months(s)
    rules = [(r'^सूर्य का मकर राशि में प्रवेश: (.+?) · पुण्य काल: (.+)$', r'Sun enters Capricorn: \1 · Punya kaal: \2'),
             (r'^पूजा मुहूर्त: ', 'Puja muhurat: '), (r'^निशिता काल पूजा: ', 'Nishita kaal puja: '), (r'^प्रदोष काल: ', 'Pradosh kaal: '),
             (r' · भद्रा (\d+ \w+) (\S+ [AP]M) तक है — जो भद्रा में दहन नहीं करते, वे (\d+ \w+) को (\S+ [AP]M) के बाद, सूर्योदय से पहले करें$',
              r' · Bhadra lasts until \1, \2 — families who avoid the dahan in Bhadra do it on \3 after \4, before sunrise'),
             (r' · भद्रा (\S+ [AP]M) पर समाप्त, उसके बाद दहन करें$', r' · Bhadra ends at \1; do the dahan after that'),
             (r'^होलिका दहन के अगले दिन$', 'The day after Holika Dahan')]
    for a, b in rules: s = re.sub(a, b, s)
    if re.search('[ऀ-ॿ]', s): raise SystemExit('detail still Hindi: ' + s)
    return s

def citypick(cur):
    def items(g): return ([('en/panchang.html', 'Lucknow')] if g == 'in' else []) + [(efile(c), c[2]) for c in CITIES if c[6] == g]
    opts = ''.join(f'<optgroup label="{lab}">' + ''.join(f'<option value="{u}"{" selected" if u == cur else ""}>{E(n)}</option>' for u, n in items(g)) + '</optgroup>' for g, lab in GROUPS)
    links = ''.join(f'<p class="jcp-g">{lab}</p><div class="jcp-l">' + ''.join(f'<a href="{u}"{" aria-current=\"page\"" if u == cur else ""}>{E(n)}</a>' for u, n in items(g)) + '</div>' for g, lab in GROUPS)
    h = bp.citypick('x')  # same markup and styles as the Hindi picker; only the words change
    h = re.sub(r'<select id="cityPick"([^>]*)>.*?</select>', lambda m: f'<select id="cityPick"{m.group(1)}>{opts}</select>', h, flags=re.S)
    h = re.sub(r'<details class="jcp-all"><summary>.*?</summary>.*?</details>', f'<details class="jcp-all"><summary>All cities ({len(CITIES) + 1})</summary>{links}</details>', h, flags=re.S)
    return h.replace('स्थान चुनें', 'Choose place')

def faqs(c):
    slug, hi, en, lat, lng, tz, cc = c; india = cc == 'in'
    f = [(f'When is Rahu Kaal today in {en}?', f'The live panchang above shows today’s Rahu Kaal by the sunrise and sunset of {en}. Rahu Kaal is one of the eight parts of the day, so it is different in every city.'),
         (f'When should the Ekadashi 2027 parana be done in {en}?', f'The parana time of every Ekadashi is given for {en} in the table above. Parana is done on Dwadashi after sunrise, after Hari Vasara has passed and before Dwadashi ends.'),
         (f'Is the panchang of {en} different from {"Lucknow or Delhi" if india else "India"}?', 'Yes. A tithi or nakshatra changes at the same moment all over the world, but sunrise, Rahu Kaal, muhurats and sometimes the date of a vrat change from city to city.')]
    if cc == 'nri': f.insert(0, (f'Is Ekadashi on the same date in {en} as in India?', f'Not always. Ekadashi is decided by the tithi at local sunrise, so in {en} it can fall one day earlier or later than in India. This page is calculated for {en} local time.'))
    return f

def seo(c):
    slug, hi, en, lat, lng, tz, cc = c; D = DATA[slug]; india = cc == 'in'
    def eklink(n):
        s = bp.KATHA.get(n.replace(' एकादशी', '')); return f'<a href="{s}-ekadashi-vrat-katha.html">{E(name(n))}</a>' if s else E(name(n))
    fest = ''.join(f'<tr><td><b>{(f"<a href=\"{bp.FESTLINK[f["name"]]}\">{E(name(f["name"]))}</a>" if f["name"] in bp.FESTLINK else E(name(f["name"])))}</b></td><td>{dstr(f["date"], f["dow"])}</td><td>{E(detail(f["detail"]))}</td></tr>' for f in D['fest'])
    ek = ''.join(f'<tr><td>{eklink(e["name"])}</td><td>{dstr(e["date"], e["dow"])}</td><td>{E(detail(e["parana"]))}</td></tr>' for e in D['ek'])
    pu = ''.join(f'<li>{dstr(x["date"], x["dow"])} — {E(name(x["name"]))}</li>' for x in D['pu'])
    am = ''.join(f'<li>{dstr(x["date"], x["dow"])} — {E(name(x["name"]))}</li>' for x in D['am'])
    note = (f'Ekadashi dates are from our checked Ekadashi list (Smarta / householder tradition); the parana time is worked out from the sunrise of {en}.') if india else \
        (f'The Ekadashi date is worked out from the Ekadashi tithi at the local sunrise of {en} (Smarta rule), so it can differ by a day from the date in India. Local temples or the ISKCON calendar sometimes keep the fast on the next day — follow your family tradition.')
    return f'''{bp.CSS}
    <section class="cps" id="tyohar"><h2>Main festivals of 2027 — by the time of {E(en)}</h2>
      <div style="overflow-x:auto"><table class="cp-tbl"><thead><tr><th>Festival</th><th>Date</th><th>Muhurat / time</th></tr></thead><tbody>{fest}</tbody></table></div>
      <p class="note">Click a festival name for the full vidhi and katha (in Hindi) · <a href="tyohar-2027.html">Festivals 2027</a></p></section>
    <section class="cps" id="ekadashi"><h2>Ekadashi 2027 — dates and parana time ({E(en)})</h2>
      <div style="overflow-x:auto"><table class="cp-tbl"><thead><tr><th>Ekadashi</th><th>Fast</th><th>Parana (next day)</th></tr></thead><tbody>{ek}</tbody></table></div>
      <p class="note">{E(note)} Click a name for the full katha.</p></section>
    <section class="cps" id="purnima"><h2>Purnima and Amavasya 2027 — {E(en)}</h2>
      <div style="display:grid;gap:18px;grid-template-columns:repeat(auto-fit,minmax(260px,1fr))"><div><h3>Purnima (bath and charity)</h3><ul>{pu}</ul></div><div><h3>Amavasya</h3><ul>{am}</ul></div></div></section>
    <section class="cps" id="faq"><h2>Frequently asked questions</h2>{''.join(f'<details><summary>{E(q)}</summary><p>{E(a)}</p></details>' for q, a in faqs(c))}
      <p class="note">Calculation: Sun and Moon positions from astronomy-engine, Lahiri ayanamsa, sunrise of {E(en)} ({lat:.4f}°, {lng:.4f}°, {E(bp.tzl(tz))}) · <a href="panchang-method.html">How we work out the panchang (Hindi)</a> · Updated: 20 November 2026</p></section>'''

def head(c):
    slug, hi, en, lat, lng, tz, cc = c; u = f'https://jyotishtark.in/en/{bp.fname(c)}'; uh = f'https://jyotishtark.in/{bp.fname(c)}'
    if cc == 'nri':
        title = f'{en} Hindu Panchang Today & 2027 — Ekadashi Dates, Parana Time (Local Time) | Jyotish Tark'
        desc = f'Hindu Panchang for {en} in local time ({bp.tzl(tz)}): today’s tithi, nakshatra, Rahu Kaal, Choghadiya, live muhurat, 2027 Ekadashi dates with parana time, Purnima, Amavasya and festivals — calculated for {en}, not India time.'
    else:
        title = f'Panchang Today {en} — Tithi, Nakshatra, Rahu Kaal, Shubh Muhurat, Choghadiya | {en} Panchang 2027 | Jyotish Tark'
        desc = f'Today’s panchang for {en}: tithi, nakshatra, yoga, sunrise and sunset, Rahu Kaal, Abhijit, Choghadiya, live muhurat and Tara Bal — worked out from the sunrise of {en}. Plus all Ekadashis of 2027 with parana time, Purnima, Amavasya and festivals.'
    ld = {"@context": "https://schema.org", "@graph": [
        {"@type": "BreadcrumbList", "itemListElement": [{"@type": "ListItem", "position": 1, "name": "Home", "item": "https://jyotishtark.in/en/"},
            {"@type": "ListItem", "position": 2, "name": "Panchang", "item": "https://jyotishtark.in/en/panchang.html"}, {"@type": "ListItem", "position": 3, "name": en, "item": u}]},
        {"@type": "WebPage", "@id": u, "url": u, "name": title, "description": desc, "inLanguage": "en-IN", "dateModified": bp.TODAY,
         "about": {"@type": "Place", "name": en, "geo": {"@type": "GeoCoordinates", "latitude": lat, "longitude": lng}},
         "publisher": {"@type": "Organization", "name": "Jyotish Tark", "url": "https://jyotishtark.in/", "logo": {"@type": "ImageObject", "url": "https://jyotishtark.in/logo.png"}}},
        {"@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in faqs(c)]}]}
    # canonical points at the Hindi address here; make_en.py turns it into the English one and adds hreflang
    return f'''<title id="dynamic-title">{E(title)}</title>
    <link rel="canonical" href="{uh}" />
    <meta name="description" id="dynamic-desc" content="{E(desc)}">
    <meta name="author" content="Gyanendra Singh Tomar - Jyotish Tark">
    <meta name="robots" content="index, follow, max-snippet:-1, max-image-preview:large">
    <meta property="og:title" id="dynamic-og-title" content="{E(title)}">
    <meta property="og:description" content="{E(desc)}">
    <meta property="og:image" content="https://jyotishtark.in/sample.png">
    <meta property="og:url" content="{u}">
    <meta property="og:type" content="website">
    <meta property="og:site_name" content="Jyotish Tark">
    <meta property="og:locale" content="en_IN">
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="{E(title)}">
    <meta name="twitter:description" content="{E(desc)}">
    <meta name="twitter:image" content="https://jyotishtark.in/sample.png">
    <script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>'''

def city_src(c):
    slug, hi, en, lat, lng, tz, cc = c
    t = T
    i = t.index('<title id="dynamic-title">'); j = t.index('</script>', t.index('application/ld+json')) + 9
    t = t[:i] + head(c) + t[j:]
    loc = json.dumps({"hi": en, "en": en, "lat": lat, "lng": lng, "tz": tz, "tzLabel": bp.tzl(tz)}, ensure_ascii=False)
    a = '<script src="astronomy.min.js'; assert t.count(a) == 1
    t = t.replace(a, f'<script>window.JT_LOC = {loc};</script>\n    ' + a)
    t = t.replace('<!--CITYPICK-->', citypick(efile(c)), 1)
    t = t.replace('<!--CITYSEO-->', seo(c), 1)
    t = t.replace('<li class="text-amber-300 font-medium">Daily Vedic Panchang & Live Muhurat</li>', f'<li><a href="en/panchang.html" class="hover:text-amber-300">Panchang</a></li><li><span>/</span></li><li class="text-amber-300 font-medium">{E(en)}</li>', 1)
    t, n = re.subn(r'(<h1 class="text-3xl md:text-5xl font-bold text-white mb-2">\s*)दैनिक वैदिक पंचांग एवं शुभ मुहूर्त', r'\g<1>Panchang today — ' + en.replace('\\', ''), t, count=1); assert n == 1
    t = t.replace('data-jt-remind data-city="लखनऊ"', f'data-jt-remind data-city="{E(en)}"')
    t = t.replace('<span id="card-loc" class="px-3 py-1 rounded-full bg-amber-400 text-slate-950 font-extrabold text-xs">लखनऊ (IST)</span>', f'<span id="card-loc" class="px-3 py-1 rounded-full bg-amber-400 text-slate-950 font-extrabold text-xs">{E(en)}</span>')
    t = t.replace('<span id="radar-loc">LIVE COSMIC RADAR (LUCKNOW IST)</span>', f'<span id="radar-loc">LIVE COSMIC RADAR ({E(en.upper())} · {E(bp.tzl(tz))})</span>')
    if cc == 'nri':
        k = t.find('<section class="rs-others jt-fest-strip"')
        if k > 0: t = t[:k] + t[t.index('</section>', k) + 10:]
    return t

def lucknow_src():
    t = open(os.path.join(ROOT, 'panchang.html'), encoding='utf-8').read()
    t = re.sub(r'<div class="jcp">.*?</style>', lambda m: citypick('en/panchang.html'), t, count=1, flags=re.S)
    return t.replace('data-jt-remind data-city="लखनऊ"', 'data-jt-remind data-city="Lucknow"')

if __name__ == '__main__':
    only = sys.argv[1:]
    if not only or 'panchang.html' in only: mk.make('panchang.html', lucknow_src())
    for c in CITIES:
        if not only or bp.fname(c) in only: mk.make(bp.fname(c), city_src(c))
