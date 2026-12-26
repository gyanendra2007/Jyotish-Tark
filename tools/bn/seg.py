"""Text runs of a Hindi page's <main> (block by block, inline tags kept as they are) for the Bengali pages.
   python3 tools/bn/seg.py page.html ...   -> prints the runs that tools/bn/dict.json does not have yet"""
import re, sys, json, os, unicodedata
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..") + "/"
INL = r"(?:b|i|em|strong|a|small|span|br|sup|q)"
DEV = re.compile(r"[\u0900-\u097F]")
def dic():
    p = R + "tools/bn/dict.json"; return json.load(open(p, encoding="utf-8")) if os.path.exists(p) else {}
_N = dict(zip("कखगघ", "ङ" * 4)); _N.update(zip("चछजझ", "ञ" * 4)); _N.update(zip("टठडढ", "ण" * 4)); _N.update(zip("तथदधन", "न" * 5)); _N.update(zip("पफबभम", "म" * 5))
_OWN = {"आरव": "আরভ", "रूही": "রুহি", "रोशनी": "রোশনি"}
def translit(s):
    """a name or a name letter in Bengali letters (same rule as bn() in jt-naam.js)"""
    if s.strip() in _OWN: return s.replace(s.strip(), _OWN[s.strip()])
    s = unicodedata.normalize("NFD", s); s = re.sub(r"ं(?=(.))", lambda m: _N[m[1]] + "्" if m[1] in _N else m[0], s); o = ""
    for i, c in enumerate(s):
        if c == "व": o += "ব"
        elif c == "य": o += "য" if i == 0 or s[i - 1] in "् -" else "য়"
        else: o += chr(ord(c) + 0x80) if "\u0900" <= c <= "\u097F" and c != "।" else c
    return unicodedata.normalize("NFC", o)
def main_of(s):
    i = s.index("<main"); m = s[i:s.index("</main>", i) + 7]
    m = re.sub(r'<ul class="ak-l".*?</ul>', lambda x: translit(x[0]), m, flags=re.S)      # lists of names
    return re.sub(r"(<(td|small) data-t>)(.*?)(</\2>)", lambda x: x[1] + translit(x[3]) + x[4], m)   # name letters
def norm(x): return re.sub(r"\s+", " ", x).strip()
_F = None
def compose(t):
    """Bengali for a sentence that a generator put together (compose_*.py next to this file), or None"""
    global _F
    if _F is None:
        import importlib, glob
        _F = [importlib.import_module(os.path.basename(f)[:-3]).compose for f in sorted(glob.glob(os.path.dirname(os.path.abspath(__file__)) + "/compose_*.py"))]
    for f in _F:
        b = f(t)
        if b: return b
    return None
_D = None; _now = set()
def dic_cached():
    global _D
    if _D is None: _D = dic()
    return _D
def compose_known(t):
    """compose() for one part of a longer text (no endless loop)"""
    if t in _now or not DEV.search(t): return None
    _now.add(t)
    try: return compose(t)
    finally: _now.discard(t)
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
            if t not in D and t not in seen and compose(t) is None: seen.append(t)
    for i, t in enumerate(seen, 1): print(f"{i}\t{t}")
