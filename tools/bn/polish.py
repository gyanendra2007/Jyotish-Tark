"""One spelling and one word for one thing in every Bengali text (Bengali editor's rules). build.py runs fix() on every page it makes, so automatic updates follow the rules too.
All files at once:  python3 tools/bn/polish.py"""
import re, os
L = r"[\u0980-\u09FF]"; W = lambda w: rf"(?<!{L}){w}"
RULES = [(re.compile(a), b) for a, b in [
    # a sign's ruler is its অধিপতি; স্বামী means husband
    (W(r"স্বামী(?!\s*(?:-|,|/|বা|ও|আর)?\s*স্ত্রী)(?=(?:র|কে|দের|রা|ও)?(?!" + L + "))"), "অধিপতি"), (r"-স্বামী(?!-?\s*স্ত্রী)", "-অধিপতি"), (r"স্বামি?ীত্ব|স্বামিত্ব", "আধিপত্য"),
    (r"প্রতিপদা", "প্রতিপদ"), (r"অনিচ্ছার খরচ", "অনিচ্ছাকৃত খরচ"), (r"লগ্নেশের", "লগ্নপতির"), (r"(লগ্ন|দশম|সপ্তম)পতিের", r"\1পতির"), (W("লম্বা"), "দীর্ঘ"), (r"চালীসা", "চালিসা"), (r"দুপুর ৩:", "বিকেল ৩:"),
    (r"লগ্নেশ", "লগ্নপতি"), (r"দশমেশ", "দশমপতি"), (r"সপ্তমেশ", "সপ্তমপতি"),
    (W("পরাশরী"), "পারাশরী"), (r"ষড়াষ্টক", "ষড়ষ্টক"), (r"মনুষ্য \(নর\)", "নর"), (W("মনুষ্য"), "নর"), (r"(পূর্ব|উত্তর)ফল্গুনী", r"\1ফাল্গুনী"), ("মানিক্য", "মাণিক্য"),
    (r"চন্দ্র রাশি", "চন্দ্ররাশি"), (r"সূর্য রাশি", "সূর্যরাশি"), (r"জন্ম রাশি", "জন্মরাশি"), (r"জন্ম নক্ষত্র", "জন্মনক্ষত্র"), (W("জন্ম কুণ্ডলী"), "জন্মকুণ্ডলী"),
    (W("কোনও"), "কোনো"), (W("কখনও"), "কখনো"), (W("নীচে(র)?(?!" + L + ")"), r"নিচে\1"), (W("নীচু"), "নিচু"), (W("পুজো"), "পূজা"), (r"সরষে", "সর্ষে"),
    (r"পঞ্চাঙ্গের", "পঞ্জিকার"), (r"পঞ্চাঙ্গে(?!" + L + ")", "পঞ্জিকায়"), (r"পঞ্চাঙ্গ", "পঞ্জিকা"),
    (r"(কুণ্ডলী|কোষ্ঠী|গুণ|বিবাহ|মূলাঙ্ক|রাশি-স্তরের|পুরো|সঠিক|সাধারণ|বিয়ের) মিলন", r"\1 মিলান"), (r"\(মিলনে", "(মিলানে"), (W(r"মিলনে(র?)(?= (?:সময়|মঙ্গল|সঙ্গী|নাড়ী))"), r"মিলানে\1"), (r"বাড়িতে মিলন", "বাড়িতে মিলান"),
    (W(r"পেজে(?! অফ)(?!" + L + ")"), "পাতায়"), (W(r"পেজ(?! অফ)(?!" + L + ")"), "পাতা"),
    (r"দেবশয়নী", "শয়ন"), (r"দেবোত্থান", "উত্থান"), (r"ব্যাংক", "ব্যাঙ্ক"), (r"আধ্যাত্ম(?!ি)", "অধ্যাত্ম"),
]]
NOT = {"jt-truth.js", "jt-ai.js", "jt-ai-lite.js", "jt-call.js", "jt-kp-ai.js", "jt-guard.js", "tarot-ai.js", "tarot-ask.js", "tarot-engine.js", "kp-prashna.js"}   # these look for words in what a visitor types: every spelling must stay
def fix(t, js=False):
    for a, b in RULES[2 if js else 0:]: t = a.sub(b, t)
    return t
if __name__ == "__main__":
    R = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..") + os.sep; import glob; n = []
    for f in sorted(glob.glob(R + "bn/*.html") + glob.glob(R + "*.js") + glob.glob(R + "*.html") + glob.glob(R + "en/*.html") + glob.glob(R + "tools/bn/*.json") + glob.glob(R + "tools/bn/*.py") + glob.glob(R + "tools/home/*.py") + glob.glob(R + "tools/auto/*.py")):
        if f.endswith("polish.py") or os.path.basename(f) in NOT: continue
        s = open(f, encoding="utf-8").read(); t = fix(s, f.endswith('.js'))
        if t != s: open(f, "w", encoding="utf-8").write(t); n.append(os.path.relpath(f, R))
    print(len(n), "files changed;", [x for x in n if not x.startswith("bn" + os.sep)])
