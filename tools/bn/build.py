"""Bengali pages from the Hindi pages: python3 tools/bn/build.py [page.html ...]
   <main> of the Hindi page with every text run replaced from dict.json (stops if a run is missing; seg.py lists them),
   header and footer of the other Bengali pages, title and description from pages.py. Reports are sold in Hindi or English only,
   so sample pages are the English ones. After a change to a Hindi page run it again for that page."""
import re, sys, json, os, html
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import seg, polish; from pages import PAGES
R, U = seg.R, "https://jyotishtark.in/"; D = seg.dic()
rd = lambda f: open(R + f, encoding="utf-8").read()
SPECIAL = {"kundali-form.html": "kundali.html", "guna-milan-calculator.html": "kundali-milan.html", "kundali-milan.html": "kundali-milan.html", "panchang.html": "panjika.html", "manglik-dosh-calculator.html": "manglik.html", "sade-sati-calculator.html": "sade-sati.html", "naam-akshar-calculator.html": "naam-akshar.html", "index.html": ""}
STYLE = '<style>:root{--jt-sans:"Hind Siliguri",Mukta,system-ui,sans-serif;--jt-serif:"Tiro Bangla","Tiro Devanagari Hindi",Georgia,serif}\nhtml[lang=bn] body,html[lang=bn] .jt-header,html[lang=bn] .jt-footer,html[lang=bn] .jt-ai,html[lang=bn] .jx,html[lang=bn] .jtc{font-family:"Hind Siliguri",Mukta,system-ui,sans-serif}\nhtml[lang=bn] #main :is(h1,h2){font-family:var(--jt-serif)!important}\nhtml[lang=bn] .rp-ol li::before{content:counter(n,bengali)}\n@media (min-width:900px) and (max-width:1240px){html[lang=bn] body .jt-header-row{gap:6px}html[lang=bn] body .jt-nav :is(a,button){padding:0 6px;font-size:15px}}</style>'
BD = str.maketrans("0123456789", "০১২৩৪৫৬৭৮৯")
def link(u, page):
    if re.match(r"(https?:|mailto:|tel:|/|data:)", u): return "bn/" if u in (U, "/") else u
    if u.startswith("#") or not u: return ("bn/" + page + u) if u else u
    f, rest = re.match(r"([^?#]*)(.*)", u, re.S).groups()
    if f == "kundali-form.html" and rest: return "en/" + u                      # paid previews are made by the full form (Hindi / English)
    b = SPECIAL.get(f, f)
    if f in SPECIAL or f in PAGES or FAM.match(f) or os.path.exists(R + "bn/" + f): return "bn/" + b + rest
    if f == "images/sample/birth-sky-hi.jpg": return "images/sample/birth-sky-bn.jpg"
    if f.startswith("images/sample/tarot-report-hi-"): return f.replace("-hi-", "-bn-")
    if f.startswith("images/ui/gyanendra-milan-hi-"): return f.replace("-hi-", "-bn-")
    if f.startswith("images/sample/hi-"): e = f.replace("/hi-", "/en-"); return e if os.path.exists(R + e) else f
    if f == "sample-kundali-full-hi.pdf" and os.path.exists(R + "sample-kundali-full-en.pdf"): return "sample-kundali-full-en.pdf"
    return "en/" + u if f.endswith(".html") and os.path.exists(R + "en/" + f) else u
def tr(t, miss):
    if t in D: return D[t]
    for h, b in (("बड़ा करके देखें: ", "বড় করে দেখুন: "), ("नमूना रिपोर्ट: ", "নমুনা রিপোর্ট: "), ("नमूना प्रेम जीवन रिपोर्ट: ", "নমুনা লাভ লাইফ রিপোর্ট: "), ("नमूना विवाह मिलान रिपोर्ट: ", "নমুনা বিবাহ মিলান রিপোর্ট: "), ("नमूना KP रिपोर्ट: ", "নমুনা KP রিপোর্ট: "), ("नमूना अंक ज्योतिष रिपोर्ट: ", "নমুনা সংখ্যাতত্ত্ব রিপোর্ট: ")):
        if t.startswith(h) and t[len(h):] in D: return b + D[t[len(h):]]
    if t.endswith(" टैरो कार्ड") and t[:-11] in D: return D[t[:-11]] + " ট্যারো কার্ড"
    b = seg.compose(t)
    if b: return b
    miss.append(t); return t
def translate(m, page):
    miss = []
    for k, a, b, t in sorted(seg.runs(m), key=lambda x: -x[1]):
        raw = m[a:b]; lead = raw[:len(raw) - len(raw.lstrip())]; tail = raw[len(raw.rstrip()):]
        m = m[:a] + lead + tr(t, miss) + tail + m[b:]
    m = re.sub(r'>(\s*₹[\d,]+\s*)<', lambda x: '>' + x[1].translate(BD) + '<', m)
    m = re.sub(r'<(span|b|strong|td)>(\d{1,2})</\1>', lambda x: f'<{x[1]}>{x[2].translate(BD)}</{x[1]}>', m)
    m = re.sub(r'\b(href|src|data-full)="([^"]*)"', lambda x: f'{x[1]}="{link(x[2], page)}"', m)
    m = polish.fix(m)
    m = re.sub(r'(data-p=")hi-', r"\1en-", m)
    m = m.replace("images/ui/gyanendra-milan-hi-", "images/ui/gyanendra-milan-bn-")
    m = m.replace("images/ui/gyanendra-reports-hi-", "images/ui/gyanendra-reports-bn-")
    m = m.replace('aria-label="Breadcrumb"', 'aria-label="পাতার পথ"')
    m = re.sub(r'(</(?:a|b|i)>)\s+([;।]|-[\u0980-\u09FF])', r'\1\2', m)
    m = re.sub(r'>(\s*\d*\s*/\s*\d+\s*)<', lambda x: '>' + x[1].translate(BD) + '<', m)
    m = re.sub(r'>([^<>\u0900-\u0963]*\d+°[^<>]*)<', lambda x: '>' + x[1].translate(BD) + '<', m)
    return m, miss
SHELL = rd("bn/kundali-milan.html"); BH = SHELL[SHELL.index("<header"):SHELL.index("<main")]; BF = SHELL[SHELL.index('<footer class="jt-footer'):SHELL.rindex("</footer>") + 9]
OUT = {"naam-akshar-calculator.html": "naam-akshar.html", "manglik-dosh-calculator.html": "manglik.html", "sade-sati-calculator.html": "sade-sati.html"}   # Bengali pages that keep their older file name
# families of pages: jt-site.js knows them by the same pattern (BN_RX), not one by one; title and description come from their Hindi ones (slots_bn.json)
FAM = re.compile(r"^(masik-rashifal-[a-z]+-20\d\d|([a-z]+-)?lagna|[a-z-]+-nakshatra|nakshatra-list|tarot-[a-z-]+|([a-z]+-[a-z]+-)?rashi-jodi|([a-z]+-)?rashifal-2027|rashi|[a-z0-9-]+-bhav|grah-bhav-phal)\.html$")
def meta(t): return re.sub(r"\s*\([A-Za-z][A-Za-z &,'’-]*\)", "", t.split(" | ")[0]).strip()
def words(page):
    """title and description of a page that is made again every week or month"""
    t = html.unescape(re.search(r"<title>([^<]*)", rd(page))[1])
    if "masik" not in page and "weekly" not in page:
        x = html.unescape(re.search(r'name="description" content="([^"]*)', rd(page))[1]); a, b = (seg.compose(meta(y)) for y in (t, x))
        if not (a and b): print(page, "TITLE MISSING"); return None
        return a + " | জ্যোতিষ তর্ক", b
    w = page.startswith("weekly"); d = seg.compose(re.search(r"(?:साप्ताहिक|मासिक) राशिफल .*?\d{4}", t)[0]).split("রাশিফল ")[1]
    if w: return f"সাপ্তাহিক রাশিফল {d} — সব ১২ রাশি | জ্যোতিষ তর্ক", f"সাপ্তাহিক রাশিফল {d}: মেষ থেকে মীন, ১২ রাশির কেরিয়ার, টাকা, প্রেম, স্বাস্থ্য, শুভ দিন, সাবধানের দিন, শুভ রং ও উপায়, এই সপ্তাহের আসল গ্রহ-গোচর থেকে।"
    return f"মাসিক রাশিফল {d} — সব ১২ রাশি | জ্যোতিষ তর্ক", f"{d}-এর মাসিক রাশিফল: মেষ থেকে মীন, ১২ রাশির কেরিয়ার, টাকা, প্রেম, স্বাস্থ্য, শুভ তারিখ, সাবধানের দিন ও উপায়, এই মাসের আসল গ্রহ-গোচর থেকে।"
for _p in ["weekly-rashifal.html", "masik-rashifal.html"] + sorted(f for f in os.listdir(R) if f.startswith("masik-") and FAM.match(f)): PAGES[_p] = words(_p)
def build(page):
    if page == "masik-rashifal.html":                            # the lasting address: a copy of this month's page, like the Hindi one
        d = re.search(r'<link rel="canonical" href="[^"]*/([^"/]+)"', rd(page))[1]
        if not os.path.exists(R + "bn/" + d) and not build(d): return False
        open(R + "bn/" + page, "w", encoding="utf-8").write(rd("bn/" + d)); return True
    s = rd(page); file = OUT.get(page, page); main, miss = translate(seg.main_of(s), file)
    if miss: print(page, "MISSING", len(miss), miss[:5]); return False
    head = s[:s.index("</head>")]; TT, DD = PAGES.get(page) or words(page) or (None, None)
    if not TT: return False
    esc = lambda x: html.escape(x, quote=True)
    head, n = re.subn(r'<html[^>]*>', '<html lang="bn">', head, count=1); assert n == 1
    head, n = re.subn(r"<head>", '<head>\n  <base href="../">', head, count=1); assert n == 1
    head = re.sub(r"<title>.*?</title>", lambda m: f"<title>{esc(TT)}</title>", head, flags=re.S)
    head = re.sub(r'(<meta (?:name|property)="(?:description|og:description|twitter:description)" content=")[^"]*', lambda m: m[1] + esc(DD), head)
    head = re.sub(r'(<meta (?:name|property)="(?:og:title|twitter:title)" content=")[^"]*', lambda m: m[1] + esc(TT.split(" | ")[0]), head)
    head = re.sub(r'\s*<meta name="keywords"[^>]*>', "", head)
    head = re.sub(r'(<meta property="og:url" content=")[^"]*', lambda m: m[1] + U + "bn/" + file, head).replace('content="hi_IN"', 'content="bn_IN"')
    head = re.sub(r'(images/og-[a-z0-9-]+-)(?:hi|en)\.png', lambda m: m[1] + ("bn.png" if os.path.exists(R + m[1] + "bn.png") else "en.png"), head)
    head = re.sub(r'\s*<link rel="alternate" hreflang[^>]*>', "", head)
    alt = "".join(f'\n  <link rel="alternate" hreflang="{h}" href="{U}{p}{file if h == "bn" else page}">' for h, p in (("hi", ""), ("en", "en/"), ("bn", "bn/"), ("x-default", "")) if h != "en" or os.path.exists(R + "en/" + page))
    head = re.sub(r'<link rel="canonical"[^>]*>', lambda m: f'<link rel="canonical" href="{U}bn/{file}">' + alt, head, count=1)
    head = head.replace("family=Tiro+Devanagari+Hindi&family=Mukta", "family=Tiro+Bangla&family=Hind+Siliguri:wght@400;500;600;700&family=Tiro+Devanagari+Hindi&family=Mukta")
    head = re.sub(r'(<script src="jt-site\.js\?v=\d+" defer></script>)', r'<script src="jt-bn.js?v=12" defer></script>' + "\n  " + r"\1", head, count=1)
    # structured data: page, questions as shown, breadcrumb
    q = [(html.unescape(re.sub(r"<[^>]+>", "", a)).strip(), html.unescape(re.sub(r"<[^>]+>", " ", b)).strip()) for a, b in re.findall(r"<details[^>]*>\s*<summary[^>]*>(.*?)</summary>(.*?)</details>", main, re.S)]
    q = [(a, re.sub(r"\s+", " ", b)) for a, b in q if a.endswith("?")]
    G = [{"@type": "WebPage", "@id": U + "bn/" + file, "url": U + "bn/" + file, "name": TT, "description": DD, "inLanguage": "bn-IN", "publisher": {"@id": U + "#organization"}}]
    old = [x for j in re.findall(r'<script type="application/ld\+json">(.*?)</script>', head, re.S) for J in [json.loads(j)] for x in (J.get("@graph", [J]) if isinstance(J, dict) else J)]
    for x in old:
        if x.get("@type") in ("Service", "Product") and x.get("offers"): G.append({"@type": x["@type"], "name": TT.split(" | ")[0], "description": DD, "url": U + "bn/" + file, "provider": x.get("provider") or {"@id": U + "#organization"}, "offers": x["offers"]} if x["@type"] == "Service" else {"@type": "Product", "name": TT.split(" | ")[0], "description": DD, "image": x.get("image"), "brand": x.get("brand"), "offers": x["offers"]})
    if q: G.append({"@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": a, "acceptedAnswer": {"@type": "Answer", "text": b}} for a, b in q]})
    G.append({"@type": "BreadcrumbList", "itemListElement": [{"@type": "ListItem", "position": 1, "name": "হোম", "item": U + "bn/"}, {"@type": "ListItem", "position": 2, "name": TT.split(" — ")[0].split(" | ")[0], "item": U + "bn/" + file}]})
    head = re.sub(r'\s*<script type="application/ld\+json">.*?</script>', "", head, flags=re.S)
    J = json.dumps({"@context": "https://schema.org", "@graph": G}, ensure_ascii=False)
    # scripts that write Hindi into the page: bn-runtime.js turns their words into Bengali
    tail = s[s.rindex("</footer>") + 9:]; tail = re.sub(r'<script src="(?:reviews-data|jt-reviews)[^>]*></script>', "", tail)
    head += f'<script type="application/ld+json">{J}</script>\n{STYLE}\n'
    head += f'<script src="bn-words.js?v={RV}"></script>\n<script src="bn-runtime.js?v={RV}"></script>\n'
    if page == "kundali-se-poochho.html": head = re.sub(r"calc-ask\.js\?v=(\d+)", r"calc-ask-bn.js?v=\1", head)
    if page == "mera-2027.html": head = re.sub(r"calc-2027\.js\?v=(\d+)", r"calc-2027-bn.js?v=\1", head)
    if page == "numerology.html": head += '<script src="jt-num-bn.js?v=2" defer></script>\n'
    if page == "shishu-naam-report.html": head += '<script src="baby-bn.js?v=1" defer></script>\n'
    if page == "tarot.html":   # card meanings for the waiting list, and one language per page
        head += '<script src="tarot-cards.js?v=2" defer></script>\n<style>.tt-lang{display:none!important}</style>\n'
    body = re.search(r"<body[^>]*>", s)[0]
    out = head + "</head>\n" + body + "\n" + BH + main + "\n" + BF + tail
    out = re.sub(r"<!--[^>]*[\u0900-\u097F][^>]*-->", "", out)
    open(R + "bn/" + file, "w", encoding="utf-8").write(out); left = re.findall(r"[^\s<>\"]*[\u0900-\u0963]+[^\s<>\"]*", re.sub(r"<script.*?</script>", "", main, flags=re.S)); print("bn/" + file, len(out), "Hindi left:", left[:6]); return True
RV = 14
def after():
    """everything that points at a page which now exists in Bengali"""
    import glob
    have = sorted(p for p in set(PAGES) | {"jyotish-expert.html", "shaadi-mein-deri.html", "love-marriage-ke-yog.html"} | {f for f in os.listdir(R) if FAM.match(f)} if os.path.exists(R + "bn/" + p))
    for f in glob.glob(R + "bn/*.html"):
        x = open(f, encoding="utf-8").read(); y = x
        for p in have: y = re.sub(r'href="(?:en/)?' + re.escape(p) + r'(["#?])', rf'href="bn/{p}\1', y)
        y = re.sub(r'href="bn/([^"]+)" hreflang="en" lang="en"', r'href="en/\1" hreflang="en" lang="en"', y)   # "In English" links stay English
        if y != x: open(f, "w", encoding="utf-8").write(y)
    for p in have:
        for f in (p, "en/" + p):
            if not os.path.exists(R + f): continue
            x = rd(f)
            if 'hreflang="bn"' not in x:
                y = re.sub(r'(<link rel="alternate" hreflang="en"[^>]*>)', lambda m: m[1] + f'\n  <link rel="alternate" hreflang="bn" href="{U}bn/{p}">', x, count=1)
                if y != x: open(R + f, "w", encoding="utf-8").write(y)
    x = rd("sitemap.xml"); import datetime; d = datetime.date.today().isoformat(); add = "".join(f"  <url><loc>{U}bn/{p}</loc><lastmod>{d}</lastmod><changefreq>monthly</changefreq><priority>0.7</priority></url>\n" for p in have if f"<loc>{U}bn/{p}</loc>" not in x)
    if add: open(R + "sitemap.xml", "w", encoding="utf-8").write(x.replace("</urlset>", add + "</urlset>"))
    s = rd("jt-site.js"); L = json.dumps([p for p in have if not FAM.match(p)]); y = re.sub(r"(var BN_SAME = )\[[^\]]*\]", lambda m: m[1] + L, s); assert "var BN_SAME" in s
    if y != s: open(R + "jt-site.js", "w", encoding="utf-8").write(y); print("jt-site.js changed: raise its version")
if __name__ == "__main__":
    ok = [build(p) for p in (sys.argv[1:] or PAGES)]
    after() if all(ok) else sys.exit("not finished")
