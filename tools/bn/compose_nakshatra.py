"""Bengali for the nakshatra pages: the sentences that differ only in deity, animal, letters and the like; and names letter by letter."""
import re
A = dict(zip("अआइईउऊऋएऐओऔंःँािीुूृेैोौ्कखगघङचछजझञटठडढणतथदधनपफबभमयरलवशषसह", "অআইঈউঊঋএঐওঔংঃঁািীুূৃেৈোৌ্কখগঘঙচছজঝঞটঠডঢণতথদধনপফবভময়রলবশষসহ")) if False else {}
_h = "अ आ इ ई उ ऊ ऋ ए ऐ ओ औ ं ः ँ ा ि ी ु ू ृ े ै ो ौ ् क ख ग घ ङ च छ ज झ ञ ट ठ ड ढ ण त थ द ध न प फ ब भ म र ल व श ष स ह ॐ ।".split(); _b = "অ আ ই ঈ উ ঊ ঋ এ ঐ ও ঔ ং ঃ ঁ া ি ী ু ূ ৃ ে ৈ ো ৌ ্ ক খ গ ঘ ঙ চ ছ জ ঝ ঞ ট ঠ ড ঢ ণ ত থ দ ধ ন প ফ ব ভ ম র ল ব শ ষ স হ ওঁ ।".split()
A = dict(zip(_h, _b)); assert len(_h) == len(_b)
def tr(t):
    """Hindi letters → Bengali letters (names, first letters, mantras)"""
    t = t.replace("ड़", "ড়").replace("ढ़", "ঢ়").replace("ज़", "জ").replace("फ़", "ফ").replace("\u095c", "ড়").replace("\u095d", "ঢ়").replace("\u093c", "")
    t = re.sub(r"ं(?=[पफबभम])", "म्", t); t = re.sub(r"ं(?=[तथदधन])", "न्", t); t = re.sub(r"ं(?=[टठडढ])", "ण्", t); t = re.sub(r"ं(?=[चछजझ])", "ञ्", t)
    t = re.sub(r"(^|[^\u0900-\u097F])य", r"\1য", t); t = re.sub(r"्य", "্য", t); t = t.replace("य", "য়")
    return "".join(A.get(c, c) for c in t)
def x(t):
    import seg; t = t.strip(); return seg.dic_cached().get(t) or seg.compose_known(t)
def all_(*a): return all(v is not None for v in a)
def bnum(s):
    from compose_slots import BD; return s.translate(BD)
def compose(t):
    s = re.sub(r"\s+", " ", t.strip())
    if s.startswith("ॐ ") and s.rstrip("।").endswith("नमः"): return tr(s)
    m = re.fullmatch(r"स्वामी (\S+) · देवता (.+?) · (.+?) राशि — इस नक्षत्र में जन्मे लोगों का स्वभाव, करियर, विवाह और उपाय।", s)
    if m:
        a = [x(m[1]), x(m[2]), x(m[3])]
        return all_(*a) and "স্বামী {} · দেবতা {} · {} রাশি: এই নক্ষত্রে জন্মানো মানুষের স্বভাব, কেরিয়ার, বিবাহ ও উপায়।".format(*a) or None
    m = re.fullmatch(r"(.+?) राशिचक्र का (.+?) नक्षत्र है — (\S+) के (\S+) से (\S+) के (\S+) तक \(कुल (\S+)\)। इसके स्वामी ग्रह (\S+) और देवता (.+?) हैं, इसलिए इस नक्षत्र के लोगों में (.+?) दिखाई देत[ीेा] हैं?।", s)
    if m:
        k = re.fullmatch(r"(\d+)वाँ", m[2]); o = bnum(k[1]) + " নম্বর" if k else x(m[2]); a = [x(m[1]), o, x(m[3]), bnum(m[4]), x(m[5]), bnum(m[6]), bnum(m[7]), x(m[8]), x(m[9]), x(m[10] + "।") or x(m[10])]
        if not all_(*a): return None
        a[9] = a[9].rstrip("।"); from compose_slots import r
        return "{} রাশিচক্রের {} নক্ষত্র: {} {} থেকে {} {} পর্যন্ত (মোট {})। এর স্বামী গ্রহ {} ও দেবতা {}; তাই এই নক্ষত্রের মানুষের মধ্যে দেখা যায় {}।".format(a[0], a[1], r(a[2]), a[3], r(a[4]), *a[5:])
    m = re.fullmatch(r"(.+?) नक्षत्र का स्वामी (\S+) है और देवता (.+?) हैं।", s)
    if m:
        a = [x(m[i]) for i in (1, 2, 3)]; return all_(*a) and "{} নক্ষত্রের স্বামী {} আর দেবতা {}।".format(*a) or None
    if s.startswith("चरण के अनुसार: "): return bnum(tr(s.replace("चरण के अनुसार: ", "চরণ অনুযায়ী: ")))
    m = re.fullmatch(r"(?:(.+?) नक्षत्र: स्वामी (\S+), देवता (.+?), )?गण (\S+), योनि (.+?), नाड़ी (\S+)।( स्वभाव, करियर, प्रेम-विवाह, चारों चरणों के नाम अक्षर, अनुकूल नक्षत्र और उपाय।)?", s)
    if m:
        a = [x(v) if v else "" for v in m.groups()[:6]]
        if not all_(*a): return None
        g = "গণ {}, যোনি {}, নাড়ী {}।".format(*a[3:]); return g if not m[1] else "{} নক্ষত্র: স্বামী {}, দেবতা {}, ".format(*a[:3]) + g + " স্বভাব, কেরিয়ার, প্রেম-বিবাহ, চার চরণের নামের অক্ষর, অনুকূল নক্ষত্র ও উপায়।"
    m = re.fullmatch(r"(.+?) का स्मरण और पूजा।", s)
    if m: a = x(m[1]); return a and __import__("compose_slots").r(a) + " স্মরণ ও পুজো।"
    if re.fullmatch(r"[\u0915-\u0939\u0905-\u0914][\u093c-\u094c\u0902]*(, [\u0915-\u0939][\u093c-\u094c\u0902]*)*", s) and len(s) < 9 and s not in ("जल", "गज"): return tr(s)
    return None
