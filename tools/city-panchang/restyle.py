"""New design (Dec 2026) for panchang.html and every aaj-ka-panchang-<city>.html, hi and en.
Run AFTER build.py / build_en.py:  python3 tools/city-panchang/restyle.py   (page logic: jt-panchang.js, look: jt-panchang.css)
Idempotent: the city sections (festivals, Ekadashi, Purnima, FAQ) are kept and only change their look."""
import re, os, sys, glob, json, html
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))) + "/"; sys.path.insert(0, R + "tools/city-panchang")
U = "https://jyotishtark.in/"
def one(f):
    s = open(R + f, encoding="utf-8").read(); hi = not f.startswith("en/"); t = lambda h, e: h if hi else e; P = t("", "en/"); base = os.path.basename(f); main_page = base == "panchang.html"
    b = lambda u: u
    m = re.search(r'window\.JT_LOC = (\{.*?\});', s); loc = json.loads(m[1]) if m else {"hi": "लखनऊ", "en": "Lucknow", "tz": "Asia/Kolkata"}; city = loc["hi"] if hi else loc["en"]
    body = s[s.index("<main"):s.index('<footer class="jt-footer')]
    sel = re.search(r'<select id="cityPick".*?</select>', body, re.S)[0]; opts = sel[sel.index(">") + 1:-9]
    links = re.findall(r'<option value="([^"]+)"[^>]*>(.*?)</option>', opts)
    grp = re.findall(r'<optgroup label="([^"]*)">(.*?)</optgroup>', opts, re.S)
    allc = "".join(f'<h3>{g}</h3><nav class="rf-c">' + "".join(f'<a href="{u}">{n}</a>' for u, n in re.findall(r'<option value="([^"]+)"[^>]*>(.*?)</option>', x)) + "</nav>" for g, x in grp)
    old = {}
    for i in ("tyohar", "ekadashi", "purnima", "faq"):
        q = re.search(rf'<section class="(?:cps|rp-s)" id="{i}">(.*?)</section>', body, re.S)
        if q: old[i] = q[1]
    def clean(x):
        x = re.sub(r'<div style="overflow-x:auto">', '<div class="pc-t">', x); x = re.sub(r'<div style="display:grid[^"]*">', '<div class="pc-two">', x); x = re.sub(r' class="cp-tbl"', "", x); x = re.sub(r'<p class="note">', '<p class="rp-sm rp-note">', x)
        return x.replace("पर क्लिक करें", "पर दबाएँ")
    extra = "".join(f'<section class="rp-s" id="{i}">{clean(old[i])}</section>' for i in ("tyohar", "ekadashi", "purnima") if i in old)
    if "faq" in old: fq = clean(old["faq"])
    else:
        Q = [(t("पंचांग के पाँच अंग कौन से हैं?", "What are the five parts of a panchang?"), t("तिथि, वार, नक्षत्र, योग और करण। इन्हीं को मिलाकर दिन का मुहूर्त देखा जाता है।", "Tithi, weekday, nakshatra, yoga and karana. A muhurat is chosen by looking at them together.")),
             (t("राहु काल में क्या नहीं करते?", "What is avoided in Rahu Kaal?"), t("नया व्यापार, यात्रा या मांगलिक काम शुरू नहीं करते। जो काम पहले से चल रहा है वह चलता रह सकता है। राहु काल हर दिन लगभग 90 मिनट का होता है।", "A new business, a journey or a ceremony is not started. Work already under way can go on. Rahu Kaal lasts about 90 minutes each day.")),
             (t("चौघड़िया क्या है?", "What is choghadiya?"), t("दिन और रात को आठ-आठ बराबर हिस्सों में बाँटा जाता है। अमृत, शुभ, लाभ और चर अच्छे माने जाते हैं; उद्वेग, काल और रोग में नया काम टालते हैं।", "The day and the night are each divided into eight equal parts. Amrit, Shubh, Labh and Char are taken as good; new work is put off in Udveg, Kaal and Rog.")),
             (t("तारा बल और चंद्र बल क्या हैं?", "What are Tara bala and Chandra bala?"), t("चंद्र बल बताता है कि आज चंद्र आपकी राशि से किस भाव में है। तारा बल आपके जन्म नक्षत्र से आज के नक्षत्र तक गिनकर देखा जाता है। दोनों से दिन आपके लिए कैसा है, इसका अंदाज़ा होता है।", "Chandra bala tells which house the Moon is in from your sign. Tara bala is counted from your birth nakshatra to today’s nakshatra. Together they give an idea of how the day suits you."))]
        fq = f'<h2>{t("अक्सर पूछे जाने वाले प्रश्न", "Frequently asked questions")}</h2>' + "".join(f"<details><summary>{q}</summary><p>{a}</p></details>" for q, a in Q)
    row = lambda u, a, x, z: f'<li><a href="{u}"><span><b>{a}</b><small>{x}</small></span><span>{z}</span></a></li>'; see = t("देखें", "See")
    ul = lambda i: f'<ul class="rp-ls pc-l" id="{i}"></ul>'
    h1 = t(f'आज का पंचांग <span id="pcCity">{city}</span>', f'Panchang today, <span id="pcCity">{city}</span>')
    crumb = f'<nav class="rs-crumb" aria-label="Breadcrumb"><a href="{t(U, "en/")}">{t("होम", "Home")}</a> / ' + (f'<span>{t("पंचांग", "Panchang")}</span></nav>' if main_page else f'<a href="{P}panchang.html">{t("पंचांग", "Panchang")}</a> / <span>{city}</span></nav>')
    opt2 = re.sub(r'(<option value=")([^"]+)"', lambda z: z[1] + z[2] + '"', opts)
    M = f'''<main id="main" class="rp pc" data-no-en>
    {crumb}
    <section><h1>{h1}</h1><p class="rf-d" id="pcDate"></p>
      <div class="rf-n"><button type="button" class="kn-lk" id="pcPrev">{t("पिछला दिन", "Previous day")}</button><button type="button" class="kn-lk" id="pcNext">{t("अगला दिन", "Next day")}</button><button type="button" class="kn-lk" id="pcToday" hidden>{t("आज पर लौटें", "Back to today")}</button><input type="date" id="pcPick" min="2020-01-01" max="2035-12-31" aria-label="{t("तारीख़ चुनें", "Choose a date")}"></div>
      <div class="pc-c"><label for="cityPick">{t("शहर", "City")}</label><select id="cityPick" class="kn-i">{opt2}</select></div>
      <p class="pc-now" id="pcNow" role="status"></p><p id="pcVrat" hidden></p></section>
    <section class="rp-s" id="panchang"><h2>{t("पंचांग", "The panchang")}</h2>{ul("pcAng")}</section>
    <section class="rp-s" id="muhurat"><h2>{t("शुभ समय", "Good times")}</h2>{ul("pcGood")}<h2 id="rahu" style="margin-top:36px">{t("इनसे बचें", "Times to avoid")}</h2>{ul("pcBad")}</section>
    <section class="rp-s" id="choghadiya"><h2>{t("चौघड़िया", "Choghadiya")}</h2><details open><summary>{t("दिन का चौघड़िया", "Day choghadiya")}</summary>{ul("pcCd")}</details><details><summary>{t("रात का चौघड़िया", "Night choghadiya")}</summary>{ul("pcCn")}</details></section>
    <section class="rp-s" id="kaam"><h2>{t("आज कौन सा काम करें?", "What is the day good for?")}</h2>{ul("pcJobs")}</section>
    <section class="rp-s" id="bala"><h2>{t("आपके लिए दिन कैसा है?", "How is the day for you?")}</h2><p>{t("अपनी राशि और जन्म नक्षत्र चुनिए। चुनाव इसी फ़ोन में याद रहता है।", "Choose your sign and birth nakshatra. The choice is kept on this phone only.")}</p><div class="kn-f"><div class="kn-r"><label class="kn-l" for="pcRashi">{t("आपकी राशि", "Your Moon sign")}</label><select id="pcRashi" class="kn-i"><option value="">{t("चुनें", "Choose")}</option></select></div><div class="kn-r"><label class="kn-l" for="pcNak">{t("जन्म नक्षत्र", "Birth nakshatra")}</label><select id="pcNak" class="kn-i"><option value="">{t("चुनें", "Choose")}</option></select></div></div><div id="pcMine" aria-live="polite"></div>
      <p class="rp-sm">{t("पता नहीं?", "Not sure?")} <a href="{P}kundali-form.html">{t("मुफ़्त कुंडली में देखें", "See it in the free kundali")}</a></p></section>
    <section class="rp-s" id="surya"><h2>{t("सूर्य और चंद्र", "Sun and Moon")}</h2>{ul("pcSun")}</section>
    <section class="rp-s" id="upay"><h2>{t("आज का सरल उपाय", "A simple remedy today")}</h2><p id="pcUp"></p><div class="rf-b"><button type="button" class="kn-lk" id="pcSend">{t("पंचांग WhatsApp पर भेजें", "Send the panchang on WhatsApp")}</button><button type="button" class="kn-lk" id="pcPic">{t("स्टेटस के लिए फ़ोटो", "Picture for status")}</button><button type="button" class="kn-lk" id="pcSay" aria-pressed="false">{t("सुनें", "Listen")}</button></div></section>
    <section class="rp-s" id="vrat"><h2>{t("आने वाले व्रत-त्योहार", "Coming fasts and festivals")}</h2>{ul("pcFest")}<ul class="rp-ls">{row(P + "tyohar-2027.html", t("त्योहार 2027", "Festivals 2027"), t("पूरे साल की सूची", "The list for the whole year"), see)}{row(P + "ekadashi-list.html", t("एकादशी सूची", "Ekadashi list"), t("तारीख़ और पारण का समय", "Dates and parana times"), see)}{row(P + "shubh-muhurat-2027.html", t("शुभ मुहूर्त 2027", "Shubh muhurat 2027"), t("गृह प्रवेश, वाहन, विवाह", "Griha pravesh, vehicle, marriage"), see)}{row(P + "vivah-muhurat-2027.html", t("विवाह मुहूर्त 2027", "Marriage muhurat 2027"), t("सभी शुभ तारीख़ें", "All good dates"), see)}</ul></section>
    {extra}
    <section class="rp-s" id="faq">{fq}</section>
    <section class="rp-s" id="aur"><h2>{t("यह भी देखें", "See also")}</h2><ul class="rp-ls">{row(P + "rashifal.html", t("आज का राशिफल", "Today’s horoscope"), t("सभी 12 राशियाँ", "All 12 signs"), see)}{row(P + "kundali-form.html", t("जन्म कुंडली", "Birth chart"), t("अपनी राशि और नक्षत्र जानें", "Find your sign and nakshatra"), t("मुफ़्त", "Free"))}{row(P + "vyaktigat-muhurat.html", t("व्यक्तिगत मुहूर्त", "Personal muhurat"), t("आपकी कुंडली से शुभ दिन", "Good days from your own kundali"), see)}{row(P + "dukaan-calendar-2027.html", t("दुकान का 2027 कैलेंडर", "Shop Calendar 2027"), t("पंचांग कैलेंडर आपके नाम के साथ · ₹499", "Panchang calendar with your shop’s name · ₹499"), see) if main_page else ""}</ul>
      <details><summary>{t(f"सभी शहरों का पंचांग ({len(links)})", f"Panchang for all cities ({len(links)})")}</summary>{allc}</details></section>
    <div data-jt-remind data-city="{city}"></div>
    </main>
  '''
    s = s[:s.index("<main")] + M + s[s.index('<footer class="jt-footer'):]
    s = re.sub(r"\s*<script>(?:(?!</script>).)*?(?:updateLiveRadar)(?:(?!</script>).)*</script>", "", s, flags=re.S); s = re.sub(r"\s*<style[^>]*>(?:(?!</style>).)*?(?:--primary: #7e22ce|live-radar|radar-green|jcp|cosmic-bg)(?:(?!</style>).)*</style>", "", s, flags=re.S)
    s = re.sub(r'\s*<script src="(?:astro_data|jt-panchang)[^"]*"[^>]*></script>', "", s); s = re.sub(r'\s*<meta name="keywords"[^>]*>', "", s)
    s = re.sub(r'<title[^>]*>', "<title>", s).replace(' id="dynamic-desc"', "").replace(' id="dynamic-og-title"', "")
    s = re.sub(r'\s*<link rel="stylesheet" href="(?:rashi|jt-report|jt-kundali|jt-milan|jt-rashifal|jt-panchang)\.css\?v=\d+">', "", s)
    k = '<link rel="stylesheet" href="jt-theme.css?v=35">'; i = s.rindex(k) + len(k)
    s = s[:i] + "".join(f'\n  <link rel="stylesheet" href="{x}">' for x in ("jt-report.css?v=1", "jt-kundali.css?v=3", "jt-rashifal.css?v=1", "jt-panchang.css?v=1")) + s[i:]
    s, n = re.subn(r'(<script src="panchang-engine(?:-en)?\.js\?v=\d+"[^>]*></script>)', r'\1\n<script src="jt-panchang.js?v=1" defer></script>', s, count=1); assert n == 1, f
    if main_page:
        D = t("आज का पंचांग (Aaj Ka Panchang) लखनऊ और 107 शहरों का: तिथि, नक्षत्र, योग, करण, राहु काल, दिन-रात का चौघड़िया, अभिजित मुहूर्त, सूर्योदय-सूर्यास्त और आने वाले व्रत। हर दिन अपने-आप नया।", "Panchang today for Lucknow and 107 cities: tithi, nakshatra, yoga, karana, Rahu Kaal, day and night choghadiya, Abhijit muhurat, sunrise, sunset and coming fasts. New every day.")
        s = re.sub(r'(<meta (?:name|property)="(?:og:|twitter:)?description" content=")[^"]*', lambda z: z[1] + D, s)
        strip = lambda x: re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", "", x))).strip()
        g = [{"@type": "WebPage", "@id": U + f, "url": U + f, "name": strip(re.search(r"<title>(.*?)</title>", s, re.S)[1]), "description": D, "inLanguage": t("hi", "en")}, {"@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": strip(a)}} for q, a in re.findall(r"<summary>(.*?)</summary><p>(.*?)</p>", fq, re.S)]}, {"@type": "BreadcrumbList", "itemListElement": [{"@type": "ListItem", "position": 1, "name": t("होम", "Home"), "item": U + P}, {"@type": "ListItem", "position": 2, "name": t("पंचांग", "Panchang"), "item": U + f}]}]
        s = re.sub(r'\s*<script type="application/ld\+json">.*?</script>', "", s, flags=re.S); s = s.replace("</head>", '  <script type="application/ld+json">' + json.dumps({"@context": "https://schema.org", "@graph": g}, ensure_ascii=False) + "</script>\n</head>", 1)
    im = f"images/og-panchang-{t('hi', 'en')}.png"
    if os.path.exists(R + im): s = re.sub(r'(<meta (?:property="og:image"|name="twitter:image") content=")[^"]*', lambda z: z[1] + U + im, s)
    open(R + f, "w", encoding="utf-8").write(s); return len(s)
if __name__ == "__main__":
    fs = sys.argv[1:] or [x[len(R):] for x in sorted(glob.glob(R + "panchang.html") + glob.glob(R + "aaj-ka-panchang-*.html") + glob.glob(R + "en/panchang.html") + glob.glob(R + "en/aaj-ka-panchang-*.html"))]
    n = [one(f) for f in fs]; print(len(n), "pages", min(n), max(n))
