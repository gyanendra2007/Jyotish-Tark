"""New design for the guide pages that use the old "jc" layout (planet in house, rashi pairs, tarot cards, nakshatra, lagna).
   Run after tools/lagna-pages.py, tools/tarot-pages.js or any other script that writes such a page:
   python3 tools/pages/reskin.py [page.html ...]   (no names: every page that still has the old layout)
   Words, links, titles and structured data stay; only the look and markup change. Needs beautifulsoup4."""
import re, sys, os, glob, subprocess
from bs4 import BeautifulSoup, NavigableString, Comment
R = subprocess.run(["git", "rev-parse", "--show-toplevel"], capture_output=True, text=True).stdout.strip() + "/"
CSS = ("jt-report.css?v=1", "jt-kundali.css?v=3", "jt-milan.css?v=2", "jt-panchang.css?v=1", "jt-pages.css?v=3")
KEEP = {"account.html", "payment-done.html", "partner.html", "wallet-admin.html", "rashifal-cards.html", "birth-sky-poster.html"}
EMO = re.compile("[\U0001F000-\U0001FAFF\u2600-\u27BF\u2B00-\u2BFF\uFE0F]+ ?| ?[→›»]")
def convert(s, en):
    a = s.index("<main"); b = s.index("</main>") + 7; soup = BeautifulSoup(s[a:b], "html.parser"); m = soup.main
    for t in list(m.find_all(string=True)):
        if isinstance(t, Comment): continue
        n = EMO.sub("", t)
        if n != t: t.replace_with(NavigableString(n))
    m["class"] = "rp pg"
    if m.get("style"): del m["style"]
    hero = m.find("section", class_="jc-hero"); hero.attrs = {}
    nav = hero.find("nav")
    if nav:
        nav["class"] = "rs-crumb"; last = nav.contents[-1]
        if isinstance(last, NavigableString) and "/" in last:
            i = last.rindex("/") + 1; sp = soup.new_tag("span"); sp.string = last[i:].strip(); pre = str(last)[:i] + " "; last.replace_with(NavigableString(pre)); nav.append(sp)
        m.insert(0, nav.extract())
    p = hero.find("p")
    if p: p["class"] = "rp-lead"
    for k in m.find_all("div", class_="sx-kv"):
        ul = soup.new_tag("ul", attrs={"class": ["rp-ls", "pc-l", "pg-kv"]}); rest = []
        for x in k.find_all("span", recursive=False):
            t = x.get_text().strip()
            if ": " in t or "：" in t:
                q, v = t.split(": ", 1); li = soup.new_tag("li"); s1 = soup.new_tag("span"); bb = soup.new_tag("b"); bb.string = q; s1.append(bb); s2 = soup.new_tag("span"); s2.string = v[:1].upper() + v[1:]; li.append(s1); li.append(s2); ul.append(li)
            else: rest.append(t)
        if rest:
            li = soup.new_tag("li"); s1 = soup.new_tag("span"); bb = soup.new_tag("b"); bb.string = rest[0]; s1.append(bb)
            for z in rest[1:]:
                sm = soup.new_tag("small"); sm.string = z; s1.append(sm)
            li.append(s1); li.append(soup.new_tag("span")); ul.append(li)
        k.replace_with(ul)
    for x in m.find_all(class_="sx-score"): x["class"] = "pg-big"
    n = 0
    for x in m.find_all(class_="jc-btn"):
        x["class"] = ["kn-btn"] if n == 0 else ["kn-btn", "line"]; n += 1
        if x.get("style"): del x["style"]
    for x in list(m.find_all(class_="kn-btn")):
        q = x.parent
        if q is None or "pg-go" in (q.get("class") or []): continue
        if q.name == "p" and not "".join(t for t in q.find_all(string=True, recursive=False)).strip(): q.name = "div"; q.attrs = {"class": ["pg-go"]}
        else: x.wrap(soup.new_tag("div", attrs={"class": ["pg-go"]}))
    for x in list(m.find_all("div", class_="pg-go")):      # buttons that stand side by side share one block
        y = x.next_sibling
        while y is not None and ((isinstance(y, NavigableString) and not y.strip()) or (getattr(y, "name", None) == "div" and "pg-go" in (y.get("class") or []))):
            z = y.next_sibling
            if getattr(y, "name", None) == "div":
                for c in list(y.contents): x.append(c.extract())
                y.decompose()
            y = z
    for x in m.find_all("div", class_="sx-two"): x["class"] = "pg-two"
    for x in m.find_all("div", class_="sx-card"): x.attrs = {}
    for x in m.find_all(class_=["sx-grid", "sx-links"]): x.name = "div"; x.attrs = {"class": "pg-l"}
    for x in m.find_all("div", class_="jc-more"):
        ul = soup.new_tag("ul", attrs={"class": "rp-ls"})
        for l in x.find_all("a", recursive=False):
            bb = l.find("b"); tx = l.get_text()[len(bb.get_text()):].strip() if bb else ""; h = l["href"]; li = soup.new_tag("li"); na = soup.new_tag("a", href=h); s1 = soup.new_tag("span"); b2 = soup.new_tag("b"); b2.string = bb.get_text() if bb else l.get_text(); s1.append(b2)
            if tx: sm = soup.new_tag("small"); sm.string = tx; s1.append(sm)
            s2 = soup.new_tag("span"); s2.string = "See" if en else "देखें"; na.append(s1); na.append(s2); li.append(na); ul.append(li)
        x.replace_with(ul)
    for x in m.find_all("table"):
        x.attrs = {}; q = x.parent
        if "jc-tw" in (q.get("class") or []): q.attrs = {"class": "pg-t"}
        else: x.wrap(soup.new_tag("div", attrs={"class": "pg-t"}))
    for x in m.find_all(class_=re.compile("^tq-v$")): x["class"] = "pg-a"
    for x in list(m.find_all("div", class_="jc-faq")): x.unwrap()
    for x in m.find_all(class_="jc-note"): x["class"] = "rp-sm rp-note"; x.attrs.pop("style", None)
    for x in m.find_all("a", class_="jc-card"):          # hub of 12 lagnas: cards become a list
        g = x.parent; g.name = "ul"; g.attrs = {"class": "rp-ls"}; li = soup.new_tag("li"); bb = x.find("b"); sm = x.find("small"); s1 = soup.new_tag("span"); b2 = soup.new_tag("b"); b2.string = bb.get_text(); s1.append(b2)
        if sm: s3 = soup.new_tag("small"); s3.string = re.sub(r"\s*·\s*[^·]*: —$", "", sm.get_text()); s1.append(s3)
        s2 = soup.new_tag("span"); s2.string = "Read" if en else "पढ़ें"; x.attrs = {"href": x["href"]}; x.clear(); x.append(s1); x.append(s2); x.wrap(li)
    bg = m.find(class_="pg-big")
    if bg:                                                # the result word is shown once
        for li in m.select("ul.pg-kv > li"):
            if li.contents[-1].get_text() == bg.get_text().strip(): li.decompose()
    # the first card belongs to the top of the page; other cards and parts become sections
    card = m.find("div", class_="jc-card"); w = m.find("div", class_="jc-wrap")
    first = [c for c in (hero.find("div", class_="jc-wrap"),) if c]
    for c in first: c.unwrap()
    if card is not None and not card.find_previous("div", class_="jc-sec"):
        kv = card.find("ul", class_="pg-kv")
        if kv is not None: (kv.parent if kv.parent is not card else card).append(kv.extract())
        for c in list(card.contents): hero.append(c.extract())
        card.decompose()
    for x in m.find_all("div", class_=["jc-sec", "jc-card"]):
        i = x.get("id"); x.name = "section"; x.attrs = {"class": "rp-s"}
        if i: x["id"] = i
    for x in list(m.find_all("div", class_="jc-wrap")): x.unwrap()
    for x in m.find_all(True):
        if x.get("style") and x.name in ("p", "div", "b", "a", "h2", "h3"): del x["style"]
    out = re.sub(r"\n\s*\n+", "\n", str(m)); out = out.replace("&amp;nbsp;", "&nbsp;")
    left = set(re.findall(r'class="((?:jc|sx)-[^"]*)"', out))
    s = s[:a] + out + s[b:]
    s = re.sub(r"\s*<style>\s*\.jc\{.*?</style>", "", s, count=1, flags=re.S)
    s = re.sub(r'\s*<style id="tq-css">.*?</style>', "", s, flags=re.S)
    s = re.sub(r'\s*<link rel="stylesheet" href="(?:jt-report|jt-kundali|jt-milan|jt-panchang|jt-pages|rashi)\.css\?v=\d+">', "", s); s = re.sub(r'\s*<meta name="keywords"[^>]*>', "", s)
    k = '<link rel="stylesheet" href="jt-theme.css?v=34">'; i = s.rindex(k) + len(k)
    return s[:i] + "".join(f'\n    <link rel="stylesheet" href="{c}">' for c in CSS) + s[i:], left
if __name__ == "__main__":
    names = sys.argv[1:] or [f[len(R):] for f in glob.glob(R + "*.html") + glob.glob(R + "en/*.html")]; n = 0
    for f in names:
        if os.path.basename(f) in KEEP: continue
        s = open(R + f, encoding="utf-8").read()
        if '<main id="main" class="jc">' not in s or "jc-hero" not in s: continue
        o, left = convert(s, f.startswith("en/"))
        l1 = re.findall(r'href="([^"]+)"', s[s.index("<main"):s.index("</main>")].replace("&amp;", "&")); l2 = re.findall(r'href="([^"]+)"', o[o.index("<main"):o.index("</main>")].replace("&amp;", "&"))
        if sorted(l1) != sorted(l2): print("LINKS CHANGED", f, set(l1) ^ set(l2)); continue
        if left: print("OLD CLASS", f, left)
        open(R + f, "w", encoding="utf-8").write(o); n += 1
    print(n, "pages")
