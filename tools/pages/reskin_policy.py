"""New look for the policy pages (privacy, terms, refund, cancellation, shipping, disclaimer): python3 tools/pages/reskin_policy.py . The wording is not touched."""
import re
from bs4 import BeautifulSoup, NavigableString
from reskin import R, EMO
T = {"privacy-policy.html": "Privacy Policy", "terms-of-service.html": "Terms of Service", "refund.html": "Refund Policy", "cancellation.html": "Cancellation Policy", "shipping-and-delivery.html": "Shipping and Delivery", "disclaimer.html": "Disclaimer"}
for f, title in T.items():
    for p in ("", "en/"):
        s = open(R + p + f, encoding="utf-8").read(); a = s.index("<main"); b = s.index("</main>") + 7
        if 'class="rp pg"' in s[a:a + 60]: continue
        o = BeautifulSoup(s[a:b], "html.parser"); m = o.main; t0 = re.sub(r"\s+", "", m.get_text())
        for t in list(m.find_all(string=True)):
            n = re.sub("[←→] ?", "", EMO.sub("", t)); n != t and t.replace_with(NavigableString(n))
        for x in list(m.find_all(["div", "section", "i"])): x.unwrap()
        for x in m.find_all(True):
            for k in ("class", "style"):
                if x.get(k) is not None: del x[k]
        h1 = m.find("h1"); h1 = h1.extract() if h1 else o.new_tag("h1"); h1.string = h1.get_text().strip() or title
        for x in list(m.find_all("a")):                     # the link back stays as a plain link
            if x.parent is m: x.wrap(o.new_tag("p"))
        home = "https://jyotishtark.in/" + p
        out = f'<main id="main" class="rp pg">\n<nav class="rs-crumb" aria-label="Breadcrumb"><a href="{home}">Home</a> / <span>{h1.string}</span></nav>\n<section>{h1}'; op = False
        for c in list(m.contents):
            if isinstance(c, NavigableString):
                if c.strip(): out += f"<p>{c.strip()}</p>"
                continue
            if c.name == "h2": out += '</section>\n<section class="rp-s">'
            out += str(c)
        out += "</section>\n</main>"; t1 = re.sub(r"\s+", "", BeautifulSoup(out[out.index("</nav>"):], "html.parser").get_text())
        assert abs(len(re.sub("[←→]", "", t0)) - len(t1)) < 60, (f, len(t0), len(t1))
        s = s[:a] + out + s[b:]; k = re.findall(r'<link rel="stylesheet" href="(?:\.\./)?jt-theme\.css\?v=\d+">', s)[-1]; i = s.rindex(k) + len(k); pre = "../" if "../jt-theme" in k else ""
        s = s[:i] + "".join(f'\n  <link rel="stylesheet" href="{pre}{c}">' for c in ("jt-report.css?v=1", "jt-kundali.css?v=3", "jt-milan.css?v=2", "jt-panchang.css?v=1", "jt-pages.css?v=3")) + s[i:]
        open(R + p + f, "w", encoding="utf-8").write(s); print(p + f, len(re.findall("href=", s[s.index("<main"):s.index("</main>")])))
