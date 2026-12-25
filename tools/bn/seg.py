"""Text runs of a Hindi page's <main> (block by block, inline tags kept as they are) for the Bengali pages.
   python3 tools/bn/seg.py page.html ...   -> prints the runs that tools/bn/dict.json does not have yet"""
import re, sys, json, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..") + "/"
INL = r"(?:b|i|em|strong|a|small|span|br|sup|q)"
DEV = re.compile(r"[\u0900-\u097F]")
def dic():
    p = R + "tools/bn/dict.json"; return json.load(open(p, encoding="utf-8")) if os.path.exists(p) else {}
def main_of(s):
    i = s.index("<main"); return s[i:s.index("</main>", i) + 7]
def norm(x): return re.sub(r"\s+", " ", x).strip()
ATTR = re.compile(r'\b(alt|aria-label|placeholder|title|data-title)="([^"]*[\u0900-\u097F][^"]*)"')
def runs(m):
    """(kind, start, end, text): text between any two tags, and the attributes a visitor meets"""
    out = []; m2 = re.sub(r"<(script|style)\b.*?</\1>", lambda x: " " * len(x[0]), m, flags=re.S); m2 = re.sub(r"<!--.*?-->", lambda x: " " * len(x[0]), m2, flags=re.S)
    for x in re.finditer(r">([^<>]*[\u0900-\u097F][^<>]*)<", m2): out.append(("t", x.start(1), x.end(1), norm(x[1])))
    for x in ATTR.finditer(m2): out.append(("a", x.start(2), x.end(2), norm(x[2])))
    return out
if __name__ == "__main__":
    D = dic(); seen = []
    for f in sys.argv[1:]:
        for _, _, _, t in runs(main_of(open(R + f, encoding="utf-8").read())):
            if t not in D and t not in seen: seen.append(t)
    for i, t in enumerate(seen, 1): print(f"{i}\t{t}")
