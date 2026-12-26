"""Bengali for the yearly horoscope pages: a period + a planet's effect, months, sade sati phases. The effects themselves are in slots_bn.json."""
import re
from compose_slots import RA, BD
from compose_muhurat import MH, mo
from compose_nakshatra import tr
MH = {**MH, "फ़रवरी": MH["फरवरी"]}; mo = "(?:" + "|".join(sorted(MH, key=len, reverse=True)) + ")"
def x(t):
    import seg; t = t.strip(); return seg.dic_cached().get(t) or seg.compose_known(t)
def months(s): return ", ".join(MH[a] for a in s.split(", "))
PH = {"अंतिम चरण": "শেষ পর্ব", "पहला चरण": "প্রথম পর্ব", "दूसरा (मध्य) चरण": "দ্বিতীয় (মধ্য) পর্ব", "कंटक (चतुर्थ) ढैया": "কণ্টক (চতুর্থ) ঢাইয়া", "अष्टम ढैया": "অষ্টম ঢাইয়া"}
PR = [(rf"({mo}) से ({mo}) तक ", lambda m: f"{MH[m[1]]} থেকে {MH[m[2]]} পর্যন্ত "),
      (rf"({mo}) से ({mo}) (?=\S+ (?:की|का|\S+ भाव|घर))", lambda m: f"{MH[m[1]]} থেকে {MH[m[2]]} "),
      (rf"(\d+) ({mo}) से (\d+) ({mo}) तक ", lambda m: f"{m[1]} {MH[m[2]]} থেকে {m[3]} {MH[m[4]]} পর্যন্ত "),
      (rf"(\d+) ({mo}) तक (?:और फिर|और|व) (\d+) ({mo}) से ", lambda m: f"{m[1]} {MH[m[2]]} পর্যন্ত, আর আবার {m[3]} {MH[m[4]]} থেকে "),
      (rf"(\d+) ({mo}) से ", lambda m: f"{m[1]} {MH[m[2]]} থেকে ")]
def compose(t):
    s = re.sub(r"\s+", " ", t.strip())
    m = re.fullmatch(rf"सबसे अच्छे महीने: ((?:{mo}(?:, )?)+)।", s)
    if m: return f"সবচেয়ে ভালো মাস: {months(m[1])}।"
    m = re.fullmatch(rf"शुभ महीने: ((?:{mo}(?:, )?)+)", s)
    if m: return f"শুভ মাস: {months(m[1])}"
    m = re.fullmatch(rf"ग्रहों की मासिक स्थिति के अनुसार ((?:{mo}(?:, )?)+) सबसे अनुकूल हैं; ((?:{mo}(?:, )?)+) में अधिक सावधानी रखें।", s)
    if m: return f"গ্রহের মাসিক অবস্থান অনুযায়ী {months(m[1])} সবচেয়ে অনুকূল; {months(m[2])} মাসে একটু বেশি সাবধান থাকুন।"
    m = re.fullmatch(rf"(हाँ — )?((?:\d+ {mo} – \d+ {mo}: (?:साढ़ेसाती|ढैया) \((?:{'|'.join(map(re.escape, PH))})\)(?:; )?)+)(।?)", s)
    if m:
        o = re.sub("|".join(map(re.escape, sorted(PH, key=len, reverse=True))), lambda a: PH[a[0]], m[2]); o = re.sub(mo, lambda a: MH[a[0]], o).replace("साढ़ेसाती", "সাড়েসাতি").replace("ढैया", "ঢাইয়া")
        return ("হ্যাঁ, " if m[1] else "") + o.translate(BD) + m[3]
    m = re.fullmatch(r"(स्वामी \S+) · (\S+ तत्व), नाम अक्षर: (.+)", s)
    if m: a, b = x(m[1]), x(m[2]); return a and b and f"{a} · {b}, নামের অক্ষর: {tr(m[3])}" or None
    for p, f in PR:
        m = re.match(p, s)
        if not m: continue
        rest = s[m.end():]; q = re.match(r"(\S+) (\S+) राशि में (?=\S+ (?:भाव|अपनी))", rest); w = ""
        if q and q[2] in RA: w = RA[q[2]] + " রাশিতে "; rest = q[1] + " " + rest[q.end():]
        a = x(rest)
        if a: return (f(m).rstrip() + ", " + w + a).translate(BD) if w else (f(m) + a).translate(BD)
    return None
