"""Bengali for the rashi-pair pages: sentences that carry what each sign needs, likes and worships."""
import re
from compose_slots import r, W, RA
def x(t):
    import seg; t = t.strip(); a = seg.dic_cached().get(t) or seg.compose_known(t)
    if a is None and not t.endswith("।"): a = seg.dic_cached().get(t + "।") or seg.compose_known(t + "।"); a = a and a.rstrip("।")
    return a
def ko(w): return w + "কে"
def compose(t):
    s = re.sub(r"\s+", " ", t.strip())
    m = re.fullmatch(r"(\S+) को रिश्ते में (.+?) चाहिए और (\S+) को (.+?) — विवाह में यही दोनों की प्राथमिकता रहेगी; एक-दूसरे की इन ज़रूरतों का ध्यान रखें तो रिश्ता गहरा होता है।", s)
    if m and m[1] in RA and m[3] in RA:
        a, b = x(m[2]), x(m[4]); return a and b and f"সম্পর্কে {r(RA[m[1]])} চাই {a}, আর {r(RA[m[3]])} চাই {b}। বিয়েতে এটিই দুজনের কাছে সবচেয়ে জরুরি থাকবে; একে অপরের এই চাওয়ার খেয়াল রাখলে সম্পর্ক গভীর হয়।" or None
    m = re.fullmatch(r"दोनों को एक जैसी चीज़ें चाहिए — (.+?) — इसलिए प्राथमिकताएँ मिलती हैं।", s)
    if m: a = x(m[1]); return a and f"দুজনেরই একই জিনিস চাই ({a}), তাই অগ্রাধিকার মিলে যায়।"
    m = re.fullmatch(r"(दोस्ती में यह जोड़ी .+?) — (\S+) (.+?) चाहते हैं(?: और (\S+) (.+?))?।", s)
    if m and m[2] in RA:
        h, a, b = x(m[1]), x(m[3]), x(m[5]) if m[5] else ""
        return h and a and b is not None and f"{h}: {RA[m[2]]} চায় {a}" + (f", আর {RA[m[4]]} চায় {b}" if m[4] else "") + "।" or None
    m = re.fullmatch(r"(\S+) के लिए (.+?) और (\S+) के लिए (.+?) की उपासना दोनों के ग्रह-स्वामियों को बल देती है।", s)
    if m and m[1] in RA and m[3] in RA: a, b = x(m[2]), x(m[4]); return a and b and f"{r(RA[m[1]])} জন্য {r(a)} ও {r(RA[m[3]])} জন্য {r(b)} উপাসনা দুজনেরই গ্রহ-স্বামীকে বল দেয়।" or None
    m = re.fullmatch(r"दोनों के राशि-स्वामी (\S+) हैं — (.+?) की साथ में उपासना रिश्ते में शुभता लाती है।", s)
    if m: a, b = x(m[1]), x(m[2]); return a and b and f"দুজনেরই রাশি-স্বামী {a}; একসঙ্গে {r(b)} উপাসনা সম্পর্কে শুভ ফল আনে।" or None
    m = re.fullmatch(r"उपाय: (.+)", s)
    if m: a = x(m[1]); return a and "উপায়: " + a
    return None
