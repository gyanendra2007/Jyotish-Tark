"""New design for the pages with the old "rs-page" layout: 12 signs, sign horoscopes 2027, muhurat, festivals, orders from abroad; also the Bengali sign and festival pages (bk-hero).
   Run after a generator writes such a page (tools/muhurat-2027.js, tools/vivah-muhurat.js, tools/festival/pages.py ...):
   python3 tools/pages/reskin_rs.py [page.html ...]   Needs beautifulsoup4. Words, links, titles and structured data stay."""
import re, sys, os, glob
from bs4 import BeautifulSoup, NavigableString, Comment
from reskin import EMO, R, CSS
KEEP = {"payment-success.html", "payment-failed.html", "bureau-milan.html", "bureau.html", "janm-samay-tool.html", "hindi-only.html", "bhakti-sangrah.html"}
CSS = tuple(c.replace("jt-pages.css?v=1", "jt-pages.css?v=2") for c in CSS)
TONE = {"good": "pc-g", "ok": "pc-g", "mixed": "pc-m", "care": "pc-b", "hard": "pc-b"}
def convert(s, L):
    a = s.index("<main"); b = s.index("</main>") + 7; soup = BeautifulSoup(s[a:b], "html.parser"); m = soup.main; en, bn = L == "en", L == "bn"
    see = "See" if en else "দেখুন" if bn else "देखें"; read = "Read" if en else "পড়ুন" if bn else "पढ़ें"
    T = lambda n, t=None, c=None, **k: (lambda e: ([e.append(x) for x in ([t] if isinstance(t, str) else t or [])], e)[1])(soup.new_tag(n, attrs=dict(({"class": c} if c else {}), **k)))
    inner = lambda e: [c.extract() for c in list(e.contents)]
    txt = lambda e: re.sub(r"\s+", " ", e.get_text()).strip()
    def row(b1, small="", right="", href=None, tone=None):
        x = T("span", [T("b", b1)] + ([T("small", small)] if small else [])); y = T("span", right) if not tone else T("em", right, [tone]); y = y if not isinstance(right, list) else T("span", right)
        return T("li", [T("a", [x, y], href=href)] if href else [x, y])
    for t in list(m.find_all(string=True)):
        if isinstance(t, Comment): continue
        n = EMO.sub("", re.sub("[\u2648-\u2653\u2605\u2606✦✨]\ufe0e? ?", "", t))
        if n != t: t.replace_with(NavigableString(n))
    m["class"] = ["rp", "pg"]
    for x in list(m.select(".rs-kicker, .rs-sigil, .r7-st, svg")): x.decompose()
    for x in list(m.select("caption")): x.decompose()
    if bn:                                                          # Bengali: hero + sections in jt-wrap
        for x in list(m.select("div.jt-wrap")): x.unwrap()
        h = m.find("section", class_="bk-hero"); h.attrs = {}; p = h.find("p"); p and p.__setitem__("class", ["rp-lead"])
        cr = T("nav", [T("a", "হোম", href="bn/"), " / ", T("span", re.sub(r"\s+", " ", txt(h.h1)))], ["rs-crumb"], **{"aria-label": "Breadcrumb"}); m.insert(0, cr)
        for x in list(m.select("section.bk-sec")):                  # one section for each heading
            parts = []; cur = None
            for c in inner(x):
                if getattr(c, "name", None) == "h2" or cur is None: cur = T("section", None, ["rp-s"]); parts.append(cur)
                cur.append(c)
            for q in parts: x.insert_before(q)
            x.decompose()
        for x in m.select(".rp-facts"): x.replace_with(T("ul", [row(txt(d.small), "", txt(d.b)) for d in x.find_all("div", recursive=False)], ["rp-ls", "pc-l", "pg-kv"]))
        for x in m.select("nav.rp-nav"): x.name = "div"; x.attrs = {"class": ["pg-l"]}
        for x in m.select("h3.ty-m"): x.attrs = {}
        for x in list(m.select("table.ty-t")):
            ul = T("ul", None, ["rp-ls", "pc-l"])
            for r in x.select("tbody tr"):
                c = r.find_all("td"); d = c[0].find("small"); ds = " · ".join(t.strip() for t in d.find_all(string=True) if t.strip()) if d else ""; nm = c[1].find("b"); ns = c[1].find("small")
                href = nm.find("a") or c[1].find("a"); q = [T("b", txt(nm) if nm else txt(c[1]))] + [T("small", z) for z in ([txt(ns)] if ns else []) + ([txt(c[2])] if len(c) > 2 else [])]
                ul.append(T("li", [T("span", q), T("span", [txt(c[0].find("b")), T("small", ds)])]))
            (x.parent if "bk-tw" in (x.parent.get("class") or []) else x).replace_with(ul)
        for x in m.select(".bk-big"):
            x["class"] = ["pg-now"]; bb = x.find("b"); sp = x.find("span"); x.clear(); x.append(T("p", txt(bb), ["pg-big"])); sp and x.append(T("p", txt(sp)))
        for x in m.select(".bk-tool"):
            if x.get("data-bnx"): x["class"] = ["pg-x"]
        for x in list(m.select("div.bk-tool")): x.unwrap()
        for x in list(m.select("div.bk-card")): x.unwrap()
        for x in m.select("a.bk-btn, a.jh-btn"): x["class"] = ["kn-btn"]
        for x in m.select(".bk-note"): x["class"] = ["rp-sm", "rp-note"]
    hero = m.find("section", class_="rs-hero") or m.find("section")
    if not bn:
        hero.attrs = {}
        for d in list(hero.find_all("div", recursive=False)): d.unwrap()
    for x in m.select(".rs-lead"): x["class"] = ["rp-lead"]
    for x in m.select(".fx-date"): x["class"] = ["pg-m"] if "·" in x.get_text() else ["pg-big"]
    for x in m.select("h1 span"):
        if x.get("style"): del x["style"]
    for x in list(m.select("ul.rs-facts")): x.replace_with(T("ul", [row(txt(li.b), "", txt(li.span)) for li in x.find_all("li")], ["rp-ls", "pc-l", "pg-kv"]))
    for x in m.select(".rs-updated"): x["class"] = ["rp-sm", "rp-note"]
    for x in m.select(".rs-note"): x["class"] = ["pg-n"]
    for x in m.select("nav.rs-toc"): x["class"] = ["pg-c"]; st = x.find("strong"); st and st.decompose()
    for x in m.select("aside"):
        if "jt-rpcta" in (x.get("class") or []): x.name = "section"; x.attrs = {"class": ["rp-s"]}
        else: x.name = "div"; x.attrs = {"class": ["pg-n"]}
    for x in m.select(".r7-v"): x.name = "em"; x["class"] = [TONE.get((x["class"][1:] or ["mixed"])[0], "pc-m")]
    for x in list(m.select("article.rs-tr")):
        w = x.select_one; pl, dt, hs, tn = (w("." + c) for c in ("rs-planet", "rs-date", "rs-house", "rs-tone")); ps = [p.extract() for p in x.find_all("p")]
        d = T("div", [T("h3", txt(pl)), T("p", [txt(dt) + ", " + txt(hs)] + ([" · ", T("em", txt(tn), [TONE[tn["class"][1]]])] if tn else []), ["rp-sm"])] + ps); x.replace_with(d)
    for x in list(m.select(".rs-transits")): x.unwrap()
    for x in list(m.select(".rs-match")): x.replace_with(T("ul", [row(txt(l.b), "", txt(l.small), l["href"]) for l in x.find_all("a")], ["rp-ls"]))
    for x in list(m.select(".rs-big, .r7-grid")):
        def mk(l):
            em = l.find("em"); sm = [txt(z) for z in l.select(".rs-meta, small")]; return row(txt(l.b), ", ".join(sm), txt(em) if em else see, l["href"], em["class"][0] if em else None)
        x.replace_with(T("ul", [mk(l) for l in x.find_all("a")], ["rp-ls", "pc-l"]))
    for x in m.select("section.rs-others"): x.attrs = {"class": ["rp-s"]}
    for x in list(m.select(".rs-wheel")): x.replace_with(T("div", [T("a", txt(l.b), href=l["href"]) for l in x.find_all("a")], ["pg-l"]))
    for x in list(m.select(".r7-mo")):                              # 12 months: each opens on tap
        for d in list(x.find_all("div", recursive=False)):
            h = d.h3; em = h.find("em"); em = em.extract() if em else None; ev = d.select("p.ev"); lis = [T("li", re.sub(r"^•\s*", "", txt(e))) for e in ev]; [e.decompose() for e in ev]; t = txt(h); h.decompose()
            det = T("details", [T("summary", [T("span", [T("h3", t)])] + ([em] if em else []))] + ([T("ul", lis)] if lis else []) + inner(d)); d.replace_with(det)
        x["class"] = ["sg-l"]; m["class"] = ["rp", "pg", "sg"]
    for x in list(m.select(".r7-area")): x["class"] = ["pg-two"]; [z.__setattr__("name", "div") or z.attrs.clear() for z in x.find_all("section", recursive=False)]
    for x in m.select(".rs-grid2, .fx-two"): x["class"] = ["pg-two"]
    for x in m.select(".pg-two > .rs-card"): x.attrs = {}
    for x in list(m.select(".vm-list")):
        ul = T("ul", None, ["rp-ls", "pc-l"])
        for c in x.select(".vm-card"):
            dd = [(txt(q), txt(v)) for q, v in zip(c.find_all("dt"), c.find_all("dd"))]; vd = c.select_one(".vm-date"); tag = c.select_one(".vm-tag")
            ul.append(row(txt(vd.b) + " " + txt(vd.span) + ", " + txt(vd.small), "; ".join([f"{q}: {v}" for q, v in dd[1:]] + ([txt(tag)] if tag else [])), dd[0][1]))
        x.replace_with(ul)
    for x in list(m.select(".fx-days")): x.replace_with(T("ul", [row(txt(l.b), " · ".join(txt(z) for z in l.select(".fx-d, small")), see, l["href"]) if l.name == "a" else row(txt(l.b), " · ".join(txt(z) for z in l.select(".fx-d, small"))) for l in x.find_all(["a", "div"], recursive=False)], ["rp-ls", "pc-l"]))
    for x in list(m.select("section.fx-muhurat")):
        ul = T("ul", None, ["rp-ls", "pc-l"]); dl = x.dl; notes = [txt(d) for d in dl.select("dd.fx-note")]; [d.decompose() for d in dl.select("dd.fx-note")]
        for q, v in zip(dl.find_all("dt"), dl.find_all("dd")): sm = v.find("small"); st = txt(sm) if sm else ""; sm and sm.decompose(); ul.append(row(txt(q), st, txt(v)))
        dl.replace_with(ul); x["class"] = ["rp-s"]; [x.append(T("p", n, ["pg-n"])) for n in notes]
    for x in m.select(".fx-mantra"): x["class"] = ["pg-q"]
    for x in list(m.select("div.vm-table-wrap")): x["class"] = ["pg-t"]
    for x in m.select("table"): x.attrs = {}; "pg-t" not in (x.parent.get("class") or []) and x.wrap(T("div", None, ["pg-t"]))
    tb = m.find("section", id="table")
    if tb is not None and tb.h2 and m.select("ul.pc-l"):             # the same dates again as one table: closed, for those who want it
        h = tb.h2.extract(); tb.replace_with(T("section", [T("details", [T("summary", [T("h2", txt(h))])] + inner(tb))], ["rp-s"], id="table"))
    for x in list(m.select(".rs-faq")): x.unwrap()
    for x in m.select("section.rs-sec, section.rs-band"): i = x.get("id"); x.attrs = {"class": ["rp-s"]}; i and x.__setitem__("id", i)
    for x in list(m.select(".rp-s > div:not([class])")): x.find("h2") and x.unwrap()
    n = 0
    for x in m.select("a.rs-btn, button.rs-btn"): x["class"] = ["kn-btn"] if n == 0 else ["kn-btn", "line"]; n += 1
    for x in m.select(".rs-row, .rs-cta-row"): x["class"] = ["pg-go"]
    for x in list(m.select(".kn-btn")):
        q = x.parent
        if "pg-go" in (q.get("class") or []): continue
        if q.name == "p" and not "".join(q.find_all(string=True, recursive=False)).strip(): q.name = "div"; q.attrs = {"class": ["pg-go"]}
        else: x.wrap(T("div", None, ["pg-go"]))
    for x in m.find_all(True):
        if x.get("style"): del x["style"]
    out = re.sub(r"\n\s*\n+", "\n", str(m)); left = set(re.findall(r'class="((?:rs|fx|vm|r7|bk)-(?!crumb)[^"]*)"', out))
    s = s[:a] + out + s[b:]
    s = re.sub(r"\s*<style>\s*\.r7-grid\{.*?</style>", "", s, flags=re.S); s = re.sub(r'\s*<link rel="stylesheet" href="(?:rashi|jt-report|jt-kundali|jt-milan|jt-panchang|jt-pages)\.css\?v=\d+">', "", s); s = re.sub(r'\s*<meta name="keywords"[^>]*>', "", s)
    s = re.sub(r'\s*<link rel="stylesheet" href="\.\./rashi\.css\?v=\d+">', "", s); k = re.findall(r'<link rel="stylesheet" href="(?:\.\./)?jt-theme\.css\?v=\d+">', s)[-1]; i = s.rindex(k) + len(k); pre = "../" if "../jt-theme" in k else ""
    return s[:i] + "".join(f'\n    <link rel="stylesheet" href="{pre}{c}">' for c in CSS) + s[i:], left
if __name__ == "__main__":
    names = sys.argv[1:] or [f[len(R):] for p in ("", "en/", "bn/") for f in glob.glob(R + p + "*.html")]; n = 0
    for f in names:
        if os.path.basename(f) in KEEP: continue
        s = open(R + f, encoding="utf-8").read(); bn = f.startswith("bn/")
        if not (re.search(r'<main id="main" class="rs-page( fx-page| sk-page)?">', s) or (bn and '<main id="main">' in s and "bk-hero" in s and re.search(r"-rashi\.html|tyohar", f))): continue
        try: o, left = convert(s, "en" if f.startswith("en/") else "bn" if bn else "hi")
        except Exception as e: print("ERR", f, repr(e)); continue
        g = lambda h: sorted(set(re.findall(r'href="([^"]+)"', h[h.index("<main"):h.index("</main>")].replace("&amp;", "&"))))
        t = lambda h: len(re.sub(r"\s+|<svg.*?</svg>|<[^>]+>", "", h[h.index("<main"):h.index("</main>")], flags=re.S))
        if [x for x in g(s) if x not in g(o)]: print("LINKS LOST", f, [x for x in g(s) if x not in g(o)][:5]); continue
        if t(o) < .94 * t(s): print("TEXT LOST", f, t(s), t(o))
        if left: print("OLD CLASS", f, left)
        open(R + f, "w", encoding="utf-8").write(o); n += 1
    print(n, "pages")
