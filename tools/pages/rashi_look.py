"""New design of the weekly, monthly and planet-transit pages (12 signs on one page): signs first, each sign opens on tap.
   Only Python's own library, because tools/auto/update_rashifal.py calls look() in GitHub Actions after each new page.
   python3 tools/pages/rashi_look.py page.html ...      (a page that already has the new look is left alone)"""
import re, sys, os
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))) + "/"
CSS = ("jt-report.css?v=1", "jt-kundali.css?v=3", "jt-milan.css?v=2", "jt-panchang.css?v=1", "jt-pages.css?v=3")
EMO = re.compile("[\U0001F000-\U0001FAFF\u2600-\u2604\u2607-\u27BF\u2B00-\u2BFF\uFE0F]+ ?")
W = {"hi": ("धीरज रखें", "मिला-जुला", "अच्छा", "और देखें", "देखें", "राशि चुनें"), "en": ("Go slow", "Mixed", "Good", "See also", "See", "Choose your sign")}
def look(s, en):
    a, b = s.index("<main"), s.index("</main>"); m = s[a:b]
    k = "wr" if '<main id="main" class="wr">' in m else "gc" if '<main id="main" class="gc">' in m else None
    if not k: return s
    w = W["en" if en else "hi"]; P = "en/" if en else ""
    stars = lambda h: (lambda n: ("pc-m", w[0]) if n <= 2 else ("pc-m", w[1]) if n == 3 else ("pc-g", w[2]))(h.count("★"))
    crumb = re.search(r'<nav class="%s-crumb"[^>]*>(.*?)</nav>' % k, m, re.S)[1].strip(); i = crumb.rindex("</a>") + 4
    crumb = '<nav class="rs-crumb" aria-label="Breadcrumb">' + crumb[:i] + " / <span>" + crumb[i:].strip(" /\n") + "</span></nav>"
    h1 = re.search(r"<h1[^>]*>.*?</h1>", m, re.S)[0]; lead = re.search(r"</h1>\s*<p[^>]*>(.*?)</p>", m, re.S)[1]
    jump = re.search(r'<nav class="%s-jump".*?</nav>' % k, m, re.S)
    body = m[m.index('<div class="%s-wrap">' % k, m.index("</section>")) + len('<div class="%s-wrap">' % k):].rstrip(); body = body[:body.rindex("</div>")]
    cards = re.search(r'(?:<h2[^>]*>[^<]*</h2>)?\s*<div class="%s-grid">(.*?</article>)\s*</div>' % k, body, re.S); signs = ""
    def card(x):
        idv, c = x[1], x[2]; h = re.search(r"<h[23][^>]*>(.*?)</h[23]>", c, re.S)[1]; h = re.sub(r"\s*<small.*?</small>", "", h, flags=re.S).strip()
        st = re.search(r'<span class="wr-st"[^>]*>(.*?)</span>', c); c = c[c.index("</header>") + 9:]
        right = '<em class="%s">%s</em>' % stars(st[1]) if st else ""
        tags = re.match(r'\s*<p[^>]*>((?:<span class="gc-tag[^>]*>[^<]*</span>\s*)+)</p>', c)
        small = ""
        if tags: small = "<small>" + ", ".join(re.findall(r">([^<]+)</span>", tags[1])) + "</small>"; c = c[tags.end():]
        c = re.sub(r"<dt>(.*?)</dt>\s*<dd>(.*?)</dd>", r"<h3>\1</h3><p>\2</p>", c, flags=re.S); c = re.sub(r"</?dl[^>]*>", "", c)
        c = re.sub(r'<ul class="wr-mini">(.*?)</ul>', lambda u: '<ul class="rp-ls pc-l">' + re.sub(r"<li><b>(.*?):?</b>\s*(.*?)</li>", r"<li><span><b>\1</b></span><span>\2</span></li>", u[1], flags=re.S) + "</ul>", c, flags=re.S)
        tone = {"g": "pc-g", "b": "pc-b", "n": "pc-m"}
        c = re.sub(r'<div class="gc-per"><b>(.*?)</b>\s*—?\s*(.*?)\s*(?:<span class="gc-tag (\w)">([^<]*)</span>)?\s*<br>\s*(.*?)</div>', lambda y: f"<h3>{y[1]}</h3><p>{y[2]}" + (f'. <em class="{tone[y[3]]}">{y[4]}</em>'.replace(". <", ' · <') if y[3] else "") + f"</p><p>{y[5]}</p>", c, flags=re.S)
        c = re.sub(r'<p class="wr-more">\s*<a ', '<p><a class="kn-lk" ', c); c = re.sub(r'<p class="wr-rem">', "<p>", c); c = re.sub(r"<(p|small)\s+style=\"[^\"]*\">", r"<\1>", c)
        return f'<details class="wr-card" id="{idv}"><summary><span><h2>{h}</h2>{small}</span>{right}</summary>{c}</details>'
    if cards:
        signs = re.sub(r'<article class="%s-card" id="(\w+)">(.*?)</article>' % k, card, cards[1], flags=re.S); body = body.replace(cards[0], "", 1)
    box = "".join('<section class="rp-s">' + x + "</section>" for x in re.findall(r'<div class="%s-box">(.*?)</div>\s*(?=<div class="%s-(?:box|cta|faq|hub)|<h2|<p style="margin:0 0 20px|$|<div class="%s-grid)' % (k, k, k), body, re.S))
    hub = re.search(r'<div class="gc-hub">(.*?)</div>', body, re.S)
    if hub: hub = '<ul class="rp-ls">' + re.sub(r'<a href="([^"]*)"><b>(.*?)</b>(.*?)<br>.*?</a>', lambda y: f'<li><a href="{y[1]}"><span><b>{y[2]}</b><small>{y[3]}</small></span><span>{w[4]}</span></a></li>', hub[1], flags=re.S) + "</ul>"
    cta = re.search(r'<div class="%s-cta">(.*?)</div>' % k, body, re.S)[1]; ql = re.findall(r'<a href="([^"]*)"[^>]*>(.*?)</a>', cta); ctxt = re.sub(r"<[^>]+>", "", re.split(r"<a ", cta)[0]).strip(" —·")
    more = '<section class="rp-s"><h2>' + w[3] + "</h2><p>" + ctxt + ('' if ctxt.endswith(("।", ".", "?")) else ("." if en else "।")) + '</p><ul class="rp-ls">' + "".join(f'<li><a href="{u}"><span><b>{t}</b></span><span>{w[4]}</span></a></li>' for u, t in ql) + "</ul></section>"
    back = re.search(r'<p style="margin:0 0 20px"><a href="([^"]*)"[^>]*>\W*(.*?)</a></p>', body)
    if back: more = more.replace("</ul></section>", f'<li><a href="{back[1]}"><span><b>{back[2]}</b></span><span>{w[4]}</span></a></li></ul></section>')
    faq = re.search(r'<div class="%s-faq">(.*?</details>)\s*</div>' % k, body, re.S); note = body[faq.end():]; note = re.sub(r"<p[^>]*>", '<p class="rp-sm rp-note">', note)
    f = '<section class="rp-s" id="faq">' + re.sub(r"<h2[^>]*>", "<h2>", faq[1]) + note + "</section>"
    z = '<nav class="sg-z" aria-label="%s">%s</nav>' % (w[5], "".join(re.findall(r"<a .*?</a>", jump[0], re.S))) if jump else ""
    out = f'<main id="main" class="rp pg sg">\n{crumb}\n<section>{h1}<p class="rp-lead">{lead}</p>{z}{hub or ""}</section>\n' + (f'<section class="sg-l" id="rashi">{signs}</section>\n' if signs else "") + box + more + f
    out = re.sub(r'<div style="overflow-x:auto">', '<div class="pg-t">', out); out = re.sub(r'<table class="[^"]*">', "<table>", out); out = re.sub(r"<(p|h2|h3)\s+style=\"[^\"]*\">", r"<\1>", out)
    out = re.sub("[\u2648-\u2653]\ufe0e? ?", "", out); out = EMO.sub("", out).replace(" →</a>", "</a>")
    l1 = sorted(re.findall(r'href="([^"]+)"', m)); l2 = sorted(re.findall(r'href="([^"]+)"', out)); assert l1 == l2, [x for x in set(l1 + l2) if l1.count(x) != l2.count(x)]
    assert "wr-" not in out.replace("wr-card", "") and "gc-" not in out, re.findall(r'class="(?:wr|gc)-[^"]*', out)[:5]
    t = lambda h: re.sub(r"\s+", "", re.sub(r"<[^>]+>", "", h)); assert len(t(out)) > .93 * len(t(m)), (len(t(out)), len(t(m)))
    s = s[:a] + out + s[b:]
    s = re.sub(r"\s*<style>\s*\.%s\b.*?</style>" % k, "", s, count=1, flags=re.S)
    q = re.search(r'<link rel="stylesheet" href="jt-theme\.css\?v=\d+">', s); s = s[:q.end()] + "".join(f'\n    <link rel="stylesheet" href="{c}">' for c in CSS) + s[q.end():]
    return re.sub(r'(<script src="jt-site\.js\?v=\d+"[^>]*></script>)', r'\1' + '\n<script src="jt-signs.js?v=1" defer></script>', s, count=1) if signs else s
def apply(p):
    s = open(ROOT + p, encoding="utf-8").read(); o = look(s, p.startswith("en/"))
    if o != s: open(ROOT + p, "w", encoding="utf-8").write(o); print("new look:", p)
if __name__ == "__main__":
    for p in sys.argv[1:]: apply(p)
