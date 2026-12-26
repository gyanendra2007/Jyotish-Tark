"""One Bengali sentence for many Hindi ones: signs, planets, nakshatras, houses, elements and numbers become slots.
slots_bn.json: Hindi with slots → Bengali with {0} (word), {0r} (of the word), {0e} (in the word); numbered from the left.
List what is missing:  python3 compose_slots.py page.html …"""
import json, os, re, sys
H = os.path.dirname(os.path.abspath(__file__)); BD = str.maketrans("0123456789", "০১২৩৪৫৬৭৮৯")
G = dict(zip("सूर्य,चंद्र,चंद्रमा,चन्द्र,चन्द्रमा,मंगल,बुध,गुरु,बृहस्पति,शुक्र,शनि,राहु,केतु".split(","), "সূর্য,চন্দ্র,চন্দ্র,চন্দ্র,চন্দ্র,মঙ্গল,বুধ,বৃহস্পতি,বৃহস্পতি,শুক্র,শনি,রাহু,কেতু".split(",")))
RA = dict(zip("मेष,वृषभ,मिथुन,कर्क,सिंह,कन्या,तुला,वृश्चिक,धनु,मकर,कुंभ,कुम्भ,मीन".split(","), "মেষ,বৃষ,মিথুন,কর্কট,সিংহ,কন্যা,তুলা,বৃশ্চিক,ধনু,মকর,কুম্ভ,কুম্ভ,মীন".split(",")))
import compose_muhurat as _m
NK = {**_m.NK, "पूर्वा फाल्गुनी": "পূর্বফাল্গুনী", "उत्तरा फाल्गुनी": "উত্তরফাল্গুনী", "पूर्वा भाद्रपद": "পূর্বভাদ্রপদ", "उत्तरा भाद्रपद": "উত্তরভাদ্রপদ"}
O = dict(zip("पहला,दूसरा,तीसरा,चौथा,पाँचवाँ,पांचवां,छठा,सातवाँ,सातवां,आठवाँ,आठवां,नौवाँ,नौवां,नवाँ,दसवाँ,दसवां,ग्यारहवाँ,ग्यारहवां,बारहवाँ,बारहवां".split(","), "প্রথম,দ্বিতীয়,তৃতীয়,চতুর্থ,পঞ্চম,পঞ্চম,ষষ্ঠ,সপ্তম,সপ্তম,অষ্টম,অষ্টম,নবম,নবম,নবম,দশম,দশম,একাদশ,একাদশ,দ্বাদশ,দ্বাদশ".split(",")))
O.update({k[:-2] + "ें" if k.endswith(("ाँ", "ां")) else k[:-1] + "े": v for k, v in list(O.items())})
O.update({k[:-1] + "ीं" if k.endswith("ें") else k: v for k, v in list(O.items()) if k.endswith("ें")})
E = {"अग्नि": "অগ্নি", "पृथ्वी": "পৃথিবী", "वायु": "বায়ু", "जल": "জল"}
Q = {"चर": "চর", "स्थिर": "স্থির", "द्विस्वभाव": "দ্বিস্বভাব"}
K = [("G", G), ("R", RA), ("N", NK), ("O", O), ("E", E), ("Q", Q)]
W = {w: (k, b) for k, d in reversed(K) for w, b in d.items()}
RX = re.compile(r"(?<![\u0900-\u0963\u0966-\u097F])(" + "|".join(sorted(W, key=len, reverse=True)) + r")(?![\u0900-\u0963\u0966-\u097F])|(\d+(?:[.:]\d+)?)")
def split(t):
    t = re.sub(r"\s+", " ", t.strip()); v = []
    def f(m):
        if m[2]: v.append(m[2]); return "{#}"
        k, b = W[m[1]]; v.append(b); return "{" + k + "}"
    return RX.sub(f, t), v
def r(w): return w + ("-এর" if w.endswith(")") else "ের" if re.search(r"[ক-হড়ঢ়য়ৎ]$", w) else "র")
def e(w): return w + ("ে" if re.search(r"[ক-হড়ঢ়]$", w) else "য়" if w.endswith("া") else "তে")
P = os.path.join(H, "slots_bn.json"); T = None
def load():
    global T
    if T is None: T = json.load(open(P, encoding="utf-8")) if os.path.exists(P) else {}
    return T
def compose(t):
    k, v = split(t); b = load().get(k)
    if b is None: return None
    return re.sub(r"\{(\d+)([re]?)\}", lambda m: {"": str, "r": r, "e": e}[m[2]](v[int(m[1])]), b).translate(BD)
def missing(pages):
    import seg
    D = seg.dic(); L = {}
    for f in pages:
        for _, _, _, t in seg.runs(seg.main_of(open(seg.R + f, encoding="utf-8").read())):
            if t in D or seg.compose(t) is not None: continue
            p = re.split(r"(?<=।) (?=\S)", t)                                   # only the sentences that are not known yet
            for q in p if len(p) > 1 else [t]:
                if q not in D and seg.compose(q) is None: L.setdefault(split(q)[0], {})[q] = 1
    return L
if __name__ == "__main__":
    for i, (k, x) in enumerate(missing(sys.argv[1:]).items(), 1):
        n = [0]; print(f"{i}\t" + re.sub(r"\{[#A-Z]\}", lambda m: (n.__setitem__(0, n[0] + 1), "{%s%d}" % (m[0][1], n[0] - 1))[1], k) + (f"\t×{len(x)}" if len(x) > 1 else ""))
