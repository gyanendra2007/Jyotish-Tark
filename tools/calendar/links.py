"""Adds the shop calendar to the "see also" lists of the panchang, festival and muhurat 2027 pages (hi/en). Safe to run again. Then rebuild their Bengali pages with tools/bn/build.py"""
import os
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
H, E = ("दुकान का 2027 कैलेंडर", "पंचांग कैलेंडर आपके नाम के साथ · ₹499", "देखें"), ("Shop Calendar 2027", "Panchang calendar with your shop’s name · ₹499", "See")
for f in ["panchang.html"] + [x + "-2027.html" for x in ("tyohar", "vivah-muhurat", "griha-pravesh-muhurat", "shubh-muhurat")]:
    for pre, (b, sm, go) in (("", H), ("en/", E)):
        s = open(pre + f, encoding="utf-8").read(); a = s.index("<main"); m = s[a:s.index("</main>")]
        if "dukaan-calendar-2027.html" in m: print("has", pre + f); continue
        li = f'<li><a href="{pre}dukaan-calendar-2027.html"><span><b>{b}</b><small>{sm}</small></span><span>{go}</span></a></li>'
        if f == "tyohar-2027.html":
            i = m.index('<p class="rp-sm rp-note">'); n = m[:i] + f'<ul class="rp-ls">{li}</ul>\n' + m[i:]
        else:
            k = m.index('id="aur"' if f == "panchang.html" else 'id="rel"'); i = m.index("</ul>", k); n = m[:i] + li + m[i:]
        open(pre + f, "w", encoding="utf-8").write(s[:a] + n + s[a + len(m):]); print("added", pre + f)
