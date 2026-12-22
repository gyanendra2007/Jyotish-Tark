#!/usr/bin/env python3
"""Make en/<page> from a Hindi page using tools/en/dict/common.json + tools/en/dict/<page>.json.
The English copy uses <base href="../"> so every script, image and link keeps working from /en/.
usage: python3 tools/en/make_en.py kundali-form.html [more pages…]
After adding a page: add it to EN_MAP in jt-site.js (the hreflang on the Hindi page is added here)."""
import re, sys, os, json, html, subprocess, tempfile
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
D = os.path.join(ROOT, 'tools/en/dict')
SITE = 'https://jyotishtark.in/'
EN_PAGES = {'index.html': 'en/', 'kundali-se-poochho.html': 'en/kundali-se-poochho.html', 'consultation.html': 'en/consultation.html', 'sampurna-kundali.html': 'en/sampurna-kundali.html', 'vivah-milan-report.html': 'en/vivah-milan-report.html', 'prem-report.html': 'en/prem-report.html'}
# sections that are in Hindi only: their English address is a short page that says so (built by build_en.py)
HINDI_ONLY = ['bhakti-sangrah.html']  # blog.html has a full English copy (Dec 2026)
for f in HINDI_ONLY: EN_PAGES[f] = 'en/' + f
for f in os.listdir(D):
    if f.endswith('.json') and f != 'common.json': EN_PAGES[f[:-5] + '.html'] = 'en/' + f[:-5] + '.html'

EN_PAGES['reports.html'] = 'en/reports.html'

def load(p):
    return json.load(open(p, encoding='utf-8')) if os.path.exists(p) else {}

def bilingual(seg):
    """elements that already carry their English text (data-en / data-tt-en / data-ph-en): use it"""
    seg = re.sub(r'(<(\w+)\b[^>]*?\sdata-(?:tt-)?en="([^"]*)"[^>]*>)([^<]*)(</\2>)', lambda m: m.group(1) + m.group(3) + m.group(5), seg)
    seg = re.sub(r'(<(?:input|textarea)\b[^>]*?)\splaceholder="[^"]*"([^>]*?\sdata-ph-en="([^"]*)")', lambda m: m.group(1) + ' placeholder="' + m.group(3) + '"' + m.group(2), seg)
    seg = re.sub(r'(<(?:input|textarea)\b[^>]*?\sdata-ph-en="([^"]*)"[^>]*?)\splaceholder="[^"]*"', lambda m: m.group(1) + ' placeholder="' + m.group(2) + '"', seg)
    return seg

def translate(src, T):
    parts = re.split(r'(<script\b.*?</script>|<style\b.*?</style>)', src, flags=re.S)
    for i in range(0, len(parts), 2):
        seg = bilingual(parts[i])
        def tnode(m):
            raw = m.group(1); t = html.unescape(raw).strip()
            if t in T and T[t]:
                lead = raw[:len(raw) - len(raw.lstrip())]; trail = raw[len(raw.rstrip()):]
                return '>' + lead + html.escape(T[t], quote=False) + trail + '<'
            return m.group(0)
        seg = re.sub(r'>([^<]+)<', tnode, seg)
        def attr(m):
            t = html.unescape(m.group(2)).strip()
            return f' {m.group(1)}="{html.escape(T[t])}"' if t in T and T[t] else m.group(0)
        seg = re.sub(r'\s(alt|placeholder|aria-label|title|content)="([^"]*)"', attr, seg)
        parts[i] = seg
    return ''.join(parts)

def ld_json(s, T, page):
    """translate JSON-LD string values that match the page dictionary (FAQ, breadcrumbs, names)"""
    left = []
    def walk(v):
        if isinstance(v, dict): return {k: walk(x) for k, x in v.items()}
        if isinstance(v, list): return [walk(x) for x in v]
        if isinstance(v, str) and re.search('[ऀ-ॿ]', v):
            t = v.strip()
            if t in T and T[t]: return T[t]
            left.append(t)
        return v
    def one(m):
        if not re.search('[ऀ-ॿ]', m.group(2)): return m.group(0)
        try: d = json.loads(m.group(2))
        except Exception: return m.group(0)
        return m.group(1) + '\n' + json.dumps(walk(d), ensure_ascii=False, indent=2) + '\n' + m.group(3)
    s = re.sub(r'(<script type="application/ld\+json">)(.*?)(</script>)', one, s, flags=re.S)
    if left: print(f'  JSON-LD strings still Hindi: {len(left)}'); [print('    ', x[:100]) for x in left[:8]]
    return s

def inline_scripts(s, page):
    """translate Devanagari string literals of inline scripts with tools/en/sampurna/inline-<page>.json"""
    name = 'inline-' + page[:-5]
    if not os.path.exists(os.path.join(ROOT, 'tools/en/sampurna', name + '.json')): return s
    miss = []
    def one(m):
        if 'ld+json' in m.group(1) or not re.search('[ऀ-ॿ]', m.group(2)): return m.group(0)
        d = tempfile.mkdtemp(); a = os.path.join(d, 'a.js'); b = os.path.join(d, 'b.js')
        open(a, 'w', encoding='utf-8').write(m.group(2))
        r = subprocess.run(['node', os.path.join(ROOT, 'tools/en/inline_tr.js'), name, a, b], capture_output=True, text=True)
        if r.returncode: print('  inline script not translated:', r.stderr[:200]); return m.group(0)
        miss.extend(json.loads(r.stdout)['missing'])
        return '<script' + m.group(1) + '>' + open(b, encoding='utf-8').read() + '</script>'
    s = re.sub(r'<script(?![^>]*\bsrc=)([^>]*)>(.*?)</script>', one, s, flags=re.S)
    if miss: print(f'  inline literals still Hindi: {len(miss)}'); [print('    ', x[:90]) for x in miss[:10]]
    return s

SEG_EN = [f[:-5] for f in os.listdir(os.path.join(ROOT, 'tools/en/seg')) if f.endswith('.json') and not f.endswith('.batch.json') and os.path.exists(os.path.join(ROOT, f[:-5] + '-en.js'))] if os.path.isdir(os.path.join(ROOT, 'tools/en/seg')) else []

# page-specific English blocks (replace a Hindi-page block after translation)
SAMPLES_EN = '''<p class="text-lg text-gray-300 text-center mb-10 max-w-3xl mx-auto">Both samples are real reports in English, made by the same tools that make yours — for an example person (Aarav Sharma, born 21 March 1994, 07:45, Lucknow).</p>
    <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
      <div class="glass-card rounded-2xl overflow-hidden flex flex-col justify-between">
        <img src="sample-en-free.webp" alt="English sample of the free kundali: lagna chart, Chandra chart and planet positions" width="520" height="256" class="w-full h-64 object-cover" style="object-position:top" loading="lazy" decoding="async">
        <div class="p-6">
          <h3 class="text-xl font-bold text-white mb-2">Free Kundali — English sample</h3>
          <p class="text-gray-300 mb-4 text-sm">11 pages: lagna, Chandra and navamsa charts, planet positions, panchang, yogas, your current dasha and a life-area snapshot. You get this free above.</p>
          <div class="flex flex-wrap gap-3"><a href="en/sample-kundali-free.pdf" target="_blank" rel="noopener" class="pdf-download-btn"><i class="fas fa-eye mr-2"></i>View sample PDF</a><a href="en/sample-kundali-free.pdf" download="JyotishTark_Free_Kundali_Sample_English.pdf" class="pdf-download-btn"><i class="fas fa-download mr-2"></i>Download</a></div>
        </div>
      </div>
      <div class="glass-card rounded-2xl overflow-hidden border border-amber-400/40 flex flex-col justify-between">
        <img src="sample-en-full.webp" alt="English sample of the Full Kundali Report: cover and contents" width="520" height="320" class="w-full h-64 object-cover" style="object-position:top" loading="lazy" decoding="async">
        <div class="p-6">
          <h3 class="text-xl font-bold text-amber-300 mb-2">Full Kundali Report (₹1,101) — English sample</h3>
          <p class="text-gray-300 mb-4 text-sm">The complete detailed report — 17 chapters: charts, planet positions, the 12 houses, career, money, marriage, children, health, dasha and the next 10 years, yogas, doshas, Varshphal 2027 and remedies. Yours comes as a PDF once the payment is confirmed.</p>
          <div class="flex flex-wrap gap-3"><a href="en/sample-kundali-full.pdf" target="_blank" rel="noopener" class="pdf-download-btn"><i class="fas fa-eye mr-2"></i>View full sample PDF</a><a href="en/sampurna-kundali.html" class="pdf-download-btn"><i class="fas fa-info-circle mr-2"></i>About the report</a></div>
        </div>
      </div>
    </div>
  </section>'''
NM_NO_TOGGLE = [(r'<div class="nm-lang" role="group".*?</div>', ''), (r'<p class="nm-small" data-en="This language switch[^>]*>.*?</p>', '')]
POST = {
    'tarot.html': [(r'<div class="tt-langrow">.*?</div>\s*</div>', '')],
    'blog.html': [(r'encodeURIComponent\(`नमस्ते ज्योतिष तर्क!.*?`\)', 'encodeURIComponent(`Namaste Jyotish Tark! My name/sign is (${userVal}). Please add me to your new astrology articles and free PDF updates.`)')],
    'panchang.html': [(r"utterance\.lang = 'hi-IN';", "utterance.lang = 'en-IN';")],
    'kp-astrology.html': [(r'<label><input type="radio" name="kpLang" value="hi" checked> Hindi</label><label><input type="radio" name="kpLang" value="en"> English</label>', '<label><input type="radio" name="kpLang" value="en" checked> English</label><label><input type="radio" name="kpLang" value="hi"> Hindi</label>')],
    'numerology.html': NM_NO_TOGGLE, 'mobile-number-numerology.html': NM_NO_TOGGLE,
    'kundali-form.html': [(r'<p class="text-lg text-gray-300 text-center mb-10 max-w-3xl mx-auto">(?:Download our sample|दोनों नमूने).*?</section>', SAMPLES_EN)],
}

def alias(page):
    """pages made from one template share the dictionary, inline-script dictionary and POST rules of their model page"""
    return 'panchang.html' if page.startswith('aaj-ka-panchang-') else page

def make(page, src_override=None):
    """src_override: build en/<page> from this HTML instead of the Hindi file (the Hindi file is then left untouched)"""
    al = alias(page)
    T = load(os.path.join(D, 'common.json')); T.update(load(os.path.join(D, al.replace('.html', '.json'))))
    src = src_override if src_override is not None else open(os.path.join(ROOT, page), encoding='utf-8').read()
    s = translate(src, T)
    s = inline_scripts(s, al)
    s = ld_json(s, T, page)
    for a, b in POST.get(al, []):
        s, n = re.subn(a, lambda m: b, s, count=1, flags=re.S)
        if not n and not a.startswith('<p class="nm-small"'): print('  POST did not match:', a[:60])
    if page == 'naam-akshar-calculator.html':  # English name first, Hindi spelling small
        s = re.sub(r'(<span class="jc-chip" style="font-weight:600">)([^<]+?) <small style="opacity:\.7">([^<]+)</small>', r'\1\3 <small style="opacity:.7" data-no-en>\2</small>', s)
        s = s.replace('<th>राशि</th>', '<th>Sign</th>')  # "राशि" is also a girl's name, so the dict keeps it as it is
        s = re.sub(r'<br><small>[A-Za-z]+ \([A-Za-z]+\)</small>', '', s)
    # "Time of birth (<span> — Optional</span>)" -> "Time of birth <span>(optional)</span>"
    s = re.sub(r' ?\(<span class="jt-opt"> — Optional</span>\)', '<span class="jt-opt"> (optional)</span>', s)
    s = re.sub(r'<html lang="[^"]*"', '<html lang="en" data-site="en"', s, count=1)
    s = re.sub(r'(<head[^>]*>)', r'\1\n  <base href="../">', s, count=1)
    url = SITE + 'en/' + page; hi = SITE + ('' if page == 'index.html' else page)
    s = re.sub(r'\s*<link rel="alternate" hreflang="[^"]*" href="[^"]*">', '', s)
    s = re.sub(r'<link rel="canonical" href="[^"]*"\s*/?>', f'<link rel="canonical" href="{url}">\n  <link rel="alternate" hreflang="en" href="{url}">\n  <link rel="alternate" hreflang="hi" href="{hi}">\n  <link rel="alternate" hreflang="x-default" href="{hi}">', s, count=1)
    s = re.sub(r'<meta property="og:url" content="[^"]*">', f'<meta property="og:url" content="{url}">', s)
    s = re.sub(r'<meta property="og:locale" content="[^"]*">', '<meta property="og:locale" content="en_IN">', s)
    # same-page anchors must not jump to the root page because of <base>
    s = re.sub(r'href="#', f'href="en/{page}#', s)
    # links to pages that have an English version, and the home page
    for hp, ep in EN_PAGES.items():
        s = re.sub(r'href="' + re.escape(hp) + r'([#?"])', lambda m: f'href="{ep}{m.group(1)}', s)
    s = s.replace('href="https://jyotishtark.in/"', 'href="en/"')
    s = re.sub(r'href="(aaj-ka-panchang-[a-z0-9-]+\.html)', r'href="en/\1', s)  # every city panchang has an English copy
    # English sample pictures
    s = s.replace('images/nm-sample-hi-', 'images/nm-sample-en-').replace('images/mobile-report-sample.jpg', 'images/mobile-report-sample-en.jpg')
    # site search: same bar as the Hindi page, English words (jt-search.js switches to English on /en/)
    s = re.sub(r'(<button type="button" class="jts-bar"[^>]*aria-label=")[^"]*(")', r'\1Search the website — chalisa, aarti, panchang, kundali\2', s)
    s = s.replace('<span>खोजें — चालीसा, आरती, पंचांग…</span>', '<span>Search — chalisa, aarti, panchang…</span>')
    s = s.replace('</head>', '  <script src="en-runtime.js?v=2" defer></script>\n</head>', 1)
    # the paid report modules have English copies (built by tools/en/gen_en_js.js)
    s = re.sub(r'src="(sampurna-analysis|sampurna-report|sampurna-preview)\.js\?v=\d+"', r'src="\1-en.js?v=1"', s)
    # modules with an English copy made by tools/en/segtr.js
    # any module with an English copy (NAME-en.js next to NAME.js) is swapped in
    s = re.sub(r'src="([a-z0-9_-]+)\.js\?v=(\d+)"', lambda x: f'src="{x.group(1)}-en.js?v={x.group(2)}"' if not x.group(1).endswith('-en') and os.path.exists(os.path.join(ROOT, x.group(1) + '-en.js')) else x.group(0), s)
    s = s.replace('</body>', '<script>(function(){try{var q=new URLSearchParams(location.search);if(!q.get("lang")){var r=document.getElementById("reportLang");if(r)r.value="en";}}catch(e){}})();</script>\n</body>', 1)
    out = os.path.join(ROOT, 'en', page); os.makedirs(os.path.dirname(out), exist_ok=True)
    open(out, 'w', encoding='utf-8').write(s)
    # hreflang on the Hindi page
    if src_override is None and 'hreflang="en"' not in src:
        tag = f'<link rel="alternate" hreflang="hi" href="{hi}">\n  <link rel="alternate" hreflang="en" href="{url}">\n  <link rel="alternate" hreflang="x-default" href="{hi}">\n  '
        i = src.index('<link rel="canonical"'); src = src[:i] + tag + src[i:]
        open(os.path.join(ROOT, page), 'w', encoding='utf-8').write(src)
    left = [t for t in set(re.findall(r'>([^<]*[ऀ-ॿ][^<]*)<', re.sub(r'<script\b.*?</script>|<style\b.*?</style>', '', s, flags=re.S)))]
    print(f'wrote en/{page} — untranslated text nodes left: {len(left)}')
    for t in left[:15]: print('   ', t.strip()[:90])

if __name__ == '__main__':
    for p in sys.argv[1:]: make(p)
