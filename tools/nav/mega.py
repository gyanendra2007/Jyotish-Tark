"""Header menu for every page: a few top links + a "Tools" mega menu with cards, and a card-grid mobile menu.
usage: python3 tools/nav/mega.py   (safe to re-run; rewrites <nav class="jt-nav"> and <nav id="mobileNav"> in place)"""
import re, glob, os
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
CHEV = '<svg class="jt-chev" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>'
# (page, emoji, hindi, hindi sub, english, english sub, english page is Hindi-only)
TOOLS = [
    ("guna-milan-calculator", "💞", "गुण मिलान", "शादी के लिए मिलान", "Gun Milan", "Match two kundalis", 0),
    ("numerology", "🔢", "अंक ज्योतिष", "मूलांक और भाग्यांक", "Numerology", "Life path, name number", 0),
    ("kp-astrology", "🎯", "KP ज्योतिष", "सटीक प्रश्न और समय", "KP Astrology", "Precise timing", 0),
    ("mobile-number-numerology", "📱", "मोबाइल नंबर अंक", "आपका नंबर शुभ है या नहीं", "Mobile number", "Is your number lucky", 0),
    ("manglik-dosh-calculator", "🔥", "मांगलिक जाँच", "मंगल दोष है या नहीं", "Manglik check", "Is Mangal dosha present", 0),
    ("sade-sati-calculator", "🪐", "साढ़ेसाती", "शनि का समय जानें", "Sade Sati", "Your Saturn period", 0),
    ("naam-akshar-calculator", "🔤", "नाम अक्षर", "नाम से राशि, शुभ अक्षर", "Name letters", "Sign from a name", 0),
    ("rudraksha", "📿", "रुद्राक्ष", "नेपाली दाने, ₹151 से", "Rudraksha", "Nepali beads (Hindi page)", 1),
]
TOP_HI = [("kundali-form", "मुफ़्त कुंडली"), ("rashifal", "राशिफल"), ("panchang", "पंचांग"), ("tarot", "टैरो"), ("@tools", "टूल्स"), ("bhakti-sangrah", "भक्ति"), ("blog", "लेख")]
TOP_EN = [("kundali-form", "Free Kundali"), ("rashifal", "Horoscope"), ("panchang", "Panchang"), ("tarot", "Tarot"), ("@tools", "Tools"), ("@blog", "Articles")]
MOB_ICON = {"kundali-form": "🪐", "rashifal": "♈", "panchang": "📅", "tarot": "🃏", "bhakti-sangrah": "🪔", "blog": "📰", "@blog": "📰", "consultation": "📞"}

def build(f, s):
    en = f.startswith("en/")
    m = re.search(r'<nav class="jt-nav"[^>]*>(.*?)</nav>', s, re.S)
    first = re.search(r'href="([^"]*?)kundali-form\.html"', m.group(1))
    pre = first.group(1) if first else ("en/" if en else "")          # how this page links to its own language
    root = pre[:-3] if pre.endswith("en/") else ("../" if en else pre)  # how it links to the Hindi pages
    page = os.path.basename(f)[:-5]
    cur_tool = page in [t[0] for t in TOOLS] or page.startswith(("numerology", "kp-"))
    def href(p, hindi_only=False): return (root if (en and hindi_only) else pre) + p + ".html"
    def cur(p): return ' aria-current="page"' if p == page or (p == "rashifal" and page.endswith("rashifal")) or (p == "panchang" and page.startswith("aaj-ka-panchang")) or (p == "tarot" and "tarot" in page) else ""
    L = (lambda h, e: e) if en else (lambda h, e: h)
    cards = "".join(f'<a class="jt-mc" href="{href(t[0], t[6])}"{cur(t[0])}><i aria-hidden="true">{t[1]}</i><b>{L(t[2], t[4])}</b><small>{L(t[3], t[5])}</small></a>' for t in TOOLS)
    foot = (f'<div class="jt-mega-foot"><a href="{href("about")}">{L("हमारे बारे में", "About")}</a><a href="{href("contact")}">{L("संपर्क", "Contact")}</a>'
            f'<a href="{href("consultation")}">{L("ज्योतिषी से बात करें →", "Talk to the astrologer →")}</a></div>')
    top = []
    for p, label in (TOP_EN if en else TOP_HI):
        if p == "@tools":
            top.append(f'<div class="jt-mega{" is-cur" if cur_tool else ""}"><button type="button" class="jt-mega-btn" aria-expanded="false" aria-controls="jtMega">{label}{CHEV}</button>'
                       f'<div class="jt-mega-panel" id="jtMega" hidden><div class="jt-mega-grid">{cards}</div>{foot}</div></div>')
        elif p == "@blog":
            top.append(f'<a href="{href("blog")}"{cur("blog")}>{label}</a>')
        else:
            top.append(f'<a href="{href(p)}"{cur(p)}>{label}</a>')
    top.append(f'<a class="jt-nav-cta" href="{href("consultation")}"{cur("consultation")}>{L("परामर्श", "Consultation")}</a>')
    nav = '\n        ' + '\n        '.join(top) + '\n      '
    s = s[:m.start(1)] + nav + s[m.end(1):]
    # mobile: cards in a 2-column grid
    mm = re.search(r'(<nav id="mobileNav"[^>]*>)(.*?)(</nav>)', s, re.S)
    if mm:
        cta = re.search(r'<a class="jt-cta".*?</a>', mm.group(2), re.S)
        home = re.search(r'<a (?:class="jt-mhome" )?href="([^"]*)">(होम|Home)</a>', mm.group(2))
        tiles = []
        for p, label in (TOP_EN if en else TOP_HI):
            if p == "@tools": continue
            h = href("blog") if p == "@blog" else href(p)
            tiles.append(f'<a class="jt-mt" href="{h}"{"" if p.startswith("@") else cur(p)}><i aria-hidden="true">{MOB_ICON.get(p, "✨")}</i>{label}</a>')
        tiles.append(f'<a class="jt-mt jt-mt-c" href="{href("consultation")}"{cur("consultation")}><i aria-hidden="true">📞</i>{L("परामर्श", "Consultation")}</a>')
        tools = "".join(f'<a class="jt-mt" href="{href(t[0], t[6])}"{cur(t[0])}><i aria-hidden="true">{t[1]}</i>{L(t[2], t[4])}</a>' for t in TOOLS)
        body = ('\n      ' + f'<a class="jt-mhome" href="{home.group(1) if home else "https://jyotishtark.in/"}">{L("होम", "Home")}</a>' +
                f'\n      <div class="jt-mgrid">{"".join(tiles)}</div>'
                f'\n      <p class="jt-mh">{L("मुफ़्त टूल", "Free tools")}</p><div class="jt-mgrid">{tools}</div>'
                f'\n      <div class="jt-mlinks"><a href="{href("about")}">{L("हमारे बारे में", "About")}</a><a href="{href("contact")}">{L("संपर्क", "Contact")}</a></div>'
                + ('\n      ' + cta.group(0) if cta else '') + '\n    ')
        s = s[:mm.start(2)] + body + s[mm.end(2):]
    return s

n = 0
for f in sorted(glob.glob(os.path.join(R, "*.html")) + glob.glob(os.path.join(R, "en/*.html"))) + [os.path.join(R, "tools/city-panchang/panchang-template.html")]:
    rel = os.path.relpath(f, R); s = open(f, encoding="utf-8").read()
    if '<nav class="jt-nav"' not in s: continue
    t = build(rel, s)
    if t != s: open(f, "w", encoding="utf-8").write(t); n += 1
print("pages updated:", n)
