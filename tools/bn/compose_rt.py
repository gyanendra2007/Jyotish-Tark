"""Texts the tarot scripts already show in Bengali (rt.json), used on the card pages too; and the sentences built around a card's name."""
import json, os, re
_R = None
def rt():
    global _R
    if _R is None:
        _R = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "rt.json"), encoding="utf-8"))
    return _R
def x(t):
    import seg; t = t.strip(); return seg.dic_cached().get(t) or seg.compose_known(t)
def compose(t):
    s = re.sub(r"\s+", " ", t.strip()); R = rt()
    if s in R: return R[s]
    if s.endswith("।") and s[:-1] in R: return R[s[:-1]] + "।"
    m = re.fullmatch(r"(.+?) \(([A-Z][A-Za-z ]+)\) टैरो कार्ड का अर्थ", s)
    if m: a = x(m[1]); return a and f"{a} ({m[2]}) ট্যারো কার্ডের অর্থ"
    m = re.fullmatch(r"(.+?) टैरो कार्ड का अर्थ — प्रेम, करियर, हाँ या ना", s)
    if m: a = x(m[1]); return a and f"{a} ট্যারো কার্ডের অর্থ: প্রেম, কেরিয়ার, হ্যাঁ বা না"
    m = re.fullmatch(r"(.+?) टैरो कार्ड का अर्थ सरल हिंदी में: (.+) उल्टा अर्थ, प्रेम, करियर, हाँ या ना \((.+?)\), समय और ग्रह (.+?)।", s)
    if m:
        a = [x(m[i]) for i in (1, 2, 3, 4)]; return all(a) and "{} ট্যারো কার্ডের অর্থ সহজ বাংলায়: {} উল্টো অর্থ, প্রেম, কেরিয়ার, হ্যাঁ বা না ({}), সময় ও গ্রহ {}।".format(*a) or None
    m = re.fullmatch(r"((?:मेजर|माइनर) आर्काना .+?) · ग्रह: (.+?) · हाँ या ना: (.+)", s)
    if m: a = [x(m[i]) for i in (1, 2, 3)]; return all(a) and "{} · গ্রহ: {} · হ্যাঁ বা না: {}".format(*a) or None
    return None
