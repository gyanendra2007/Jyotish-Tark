# -*- coding: utf-8 -*-
"""Builds prashna-kundali.html and en/prashna-kundali.html (KP question chart, 1–249) from the header, footer and styles of the KP page.
   Run from the repo root: python3 tools/prashna-page.py   (the form is handled by kp-prashna.js)"""
import sys; sys.exit("Old layout: the page is now edited by hand (Bengali: tools/bn/build.py).")
import re, json, datetime
CH = [("marriage","💍","शादी, रिश्ता","Marriage, match"),("love","💗","प्रेम","Love"),("job","💼","नौकरी, काम","Job, work"),("exam","🎓","परीक्षा, पढ़ाई","Exam, studies"),("money","💰","रुका पैसा","Money due"),("home","🏠","घर, गाड़ी","House, vehicle"),("abroad","✈️","विदेश","Going abroad"),("lost","🔑","खोई चीज़","Lost thing")]
FAQ_HI = [
 ("प्रश्न कुंडली क्या होती है?", "जिस पल सवाल पूछा जाता है, उस पल के ग्रहों से बनी कुंडली को प्रश्न कुंडली कहते हैं। यह आपके पूरे जीवन की नहीं, केवल उसी एक सवाल की कुंडली होती है।"),
 ("क्या इसके लिए जन्म तिथि या जन्म समय चाहिए?", "नहीं। केवल एक साफ़ सवाल और 1 से 249 के बीच का एक अंक चाहिए।"),
 ("1 से 249 का अंक कैसे चुनें?", "सवाल मन में रखिए और जो अंक सबसे पहले मन में आए, वही लिखिए। शुभ या पसंद का अंक सोचकर न चुनें। KP में राशि चक्र के 249 भाग माने जाते हैं, और आपका अंक बताता है कि लग्न किस भाग से शुरू होगा।"),
 ("वही सवाल दोबारा पूछ सकते हैं?", "24 घंटे के भीतर वही सवाल पूछने पर पहले वाला ही उत्तर मिलेगा। KP में एक बात एक ही बार पूछी जाती है। हालात बदलने पर नया सवाल पूछिए।"),
 ("यह उत्तर कितना पक्का है?", "यह KP के पारंपरिक नियमों से निकला संकेत है, पक्की भविष्यवाणी नहीं। अंक या समय बदलने से उत्तर बदल सकता है, और बताए गए महीने मोटे अंदाज़े हैं। बड़ा फ़ैसला केवल इसके भरोसे न लें।"),
 ("कौन से सवाल नहीं पूछने चाहिए?", "बीमारी, गर्भावस्था, मृत्यु, सट्टे और लॉटरी के सवाल यहाँ नहीं लिए जाते। सेहत के लिए डॉक्टर से मिलिए।")]
FAQ_EN = [
 ("What is a prashna kundali?", "It is a chart made for the moment a question is asked. It does not describe your whole life; it speaks only of that one question. In English it is called horary astrology."),
 ("Do I need my date or time of birth?", "No. You need one clear question and one number between 1 and 249."),
 ("How do I choose the number from 1 to 249?", "Keep the question in mind and write the first number that comes to you. Do not pick a lucky or favourite number. KP divides the zodiac into 249 parts, and your number decides the part where the ascendant begins."),
 ("Can I ask the same question again?", "Within 24 hours the same question gives the same answer. In KP a matter is asked only once. Ask a new question when the situation has changed."),
 ("How certain is the answer?", "It is an indication from traditional KP rules, not a certain prediction. A different number or moment can change the answer, and the months given are rough estimates. Do not base a big decision on it alone."),
 ("Which questions should not be asked?", "Questions on illness, pregnancy, death, betting and lotteries are not taken here. For health, please see a doctor.")]
def form(en):
    t = lambda h, e: e if en else h
    chips = "".join(f'<button type="button" data-kpq="{k}" aria-pressed="false">{i} {t(h, e)}</button>' for k, i, h, e in CH)
    return f'''<form id="kpqForm" novalidate autocomplete="off">
      <p style="margin:12px 0 0;font-weight:700;color:#2B1810">{t("1. विषय चुनिए", "1. Choose the topic")}</p>
      <div class="kpq-c" role="group" aria-label="{t("सवाल का विषय", "Topic of the question")}">{chips}</div>
      <div class="kp-form">
        <label>{t("2. अपना सवाल लिखिए", "2. Write your question")}<input name="kpqText" type="text" maxlength="200" placeholder="{t("जैसे: क्या मार्च तक नई नौकरी मिलेगी?", "e.g. Will I get a new job by March?")}"></label>
        <label>{t("3. अंक लिखिए (1 से 249)", "3. Write a number (1 to 249)")}<input name="kpqNum" type="text" inputmode="numeric" maxlength="3" placeholder="{t("जैसे 118", "e.g. 118")}"></label>
        <p id="kpqErr" class="kp-err" role="alert" hidden style="grid-column:1/-1"></p>
      </div>
      <div class="kp-btns"><button type="submit" class="kp-btn">{t("उत्तर देखिए (मुफ़्त)", "See the answer (free)")}</button></div>
    </form>
    <p style="font-size:14px;color:#6B5444">{t("यह KP की पारंपरिक विधि है, पक्की भविष्यवाणी नहीं। सेहत, मृत्यु और सट्टे के सवाल नहीं लिए जाते।", "This is a traditional KP method, not a certain prediction. Questions on health, death and gambling are not taken.")}</p>'''
CSS = '<style>.kpq-c{display:flex;flex-wrap:wrap;gap:8px;margin:6px 0 4px}.kpq-c button{min-height:46px;padding:8px 14px;border:1.5px solid #B9A88E;border-radius:12px;background-color:#FFFFFF;color:#2B1810;font:inherit;font-size:16px;font-weight:600;cursor:pointer}.kpq-c button[aria-pressed=true]{background-color:#7A1F1F;border-color:#7A1F1F;color:#FFFFFF}.kpq-c button:focus-visible{outline:3px solid #B8892B;outline-offset:2px}</style>'
def one(en):
    t = lambda h, e: e if en else h
    src = "en/kp-astrology.html" if en else "kp-astrology.html"; s = open(src, encoding="utf-8").read(); pre = "en/" if en else ""
    title = t("प्रश्न कुंडली: मुफ़्त ऑनलाइन, बिना जन्म समय (KP 1 से 249) | Jyotish Tark", "Prashna Kundali Online: Free KP Horary Chart, 1 to 249 | Jyotish Tark")
    desc = t("मुफ़्त प्रश्न कुंडली ऑनलाइन बनाइए। जन्म तिथि या समय नहीं चाहिए: नौकरी, शादी, रुका पैसा या खोई चीज़ का एक सवाल लिखिए, 1 से 249 के बीच एक अंक चुनिए और KP के नियमों से उत्तर पढ़िए।",
             "Make a free prashna kundali online. No date or time of birth needed: ask one question on job, marriage, money due or a lost thing, choose a number from 1 to 249 and read the answer by KP horary rules.")
    kw = t("प्रश्न कुंडली, prashna kundali, prashna kundli in hindi, prashna kundali online free, kp horary 1 to 249, प्रश्न ज्योतिष, खोई वस्तु प्रश्न कुंडली", "prashna kundali, prashna kundli online, kp horary, horary astrology 1 to 249, prashna jyotish, lost item astrology")
    s = re.sub(r"<title>.*?</title>", lambda m: f"<title>{title}</title>", s, count=1, flags=re.S)
    for a, v in (('name="description"', desc), ('name="keywords"', kw), ('property="og:title"', title.split(" | ")[0]), ('property="og:description"', desc)):
        s, n = re.subn(r'(<meta ' + a + r' content=")[^"]*"', lambda m: m[1] + v + '"', s, count=1); assert n == 1, a
    head, rest = s.split("</head>", 1)
    for a in ('rel="canonical"', 'property="og:url"', 'hreflang="hi"', 'hreflang="en"', 'hreflang="x-default"'): assert a in head, a
    faq = FAQ_EN if en else FAQ_HI; url = f"https://jyotishtark.in/{pre}prashna-kundali.html"
    ld = {"@context": "https://schema.org", "@graph": [
        {"@type": "BreadcrumbList", "itemListElement": [{"@type": "ListItem", "position": 1, "name": "Home", "item": "https://jyotishtark.in/" + pre}, {"@type": "ListItem", "position": 2, "name": t("प्रश्न कुंडली", "Prashna Kundali"), "item": url}]},
        {"@type": "WebApplication", "name": t("प्रश्न कुंडली", "Prashna Kundali"), "url": url, "applicationCategory": "LifestyleApplication", "operatingSystem": "Any", "inLanguage": t("hi", "en"), "offers": {"@type": "Offer", "price": "0", "priceCurrency": "INR"}},
        {"@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in faq]}]}
    head, n = re.subn(r'<script type="application/ld\+json">.*?</script>', lambda m: '<script type="application/ld+json">' + json.dumps(ld, ensure_ascii=False) + "</script>", head, count=1, flags=re.S); assert n == 1
    head = head.replace("kp-astrology.html", "prashna-kundali.html")
    for f in ("kp-extra", "kp-text", "jt-life", "jt-design", "kp-report", "jt-promo", "jt-ref", "jt-checkout", "kp-page", "kp-page-en"): head = re.sub(r'\s*<script src="' + f + r'\.js[^"]*" defer></script>', "", head)
    head, n = re.subn(r'(<script src=")[^"]*(jt-kp-ai\.js\?v=\d+" defer></script>)', lambda m: m[0] + '\n  <script src="kp-prashna.js?v=2" defer></script>', head, count=1); assert n == 1
    i, j = rest.index('<nav aria-label="Breadcrumb"'), rest.index("</main>")
    faqh = "\n".join(f'      <details><summary>{q}</summary><div class="in"><p>{a}</p></div></details>' for q, a in faq)
    lk = 'style="color:#7A1F1F;font-weight:700"'
    body = f'''<nav aria-label="Breadcrumb" class="max-w-6xl mx-auto px-4 mt-6 text-sm text-gray-400 no-print">
        <ol class="flex items-center space-x-2"><li><a href="https://jyotishtark.in/{pre}" class="hover:text-amber-300">Home</a></li><li><span>/</span></li><li class="text-amber-300 font-medium">{t("प्रश्न कुंडली", "Prashna Kundali")}</li></ol>
    </nav>
<div class="kp-wrap">
  <section id="kp-prashna" class="kp-sec">
    {CSS}
    <h1 style="margin:0 0 8px;font-family:'Tiro Devanagari Hindi',serif;font-weight:400;font-size:34px;line-height:1.25;color:#5A1414">{t("प्रश्न कुंडली", "Prashna Kundali")}</h1>
    <p>{t("मन में एक सवाल है और जन्म समय पता नहीं? सवाल लिखिए, 1 से 249 के बीच जो अंक सबसे पहले मन में आए वह चुनिए, और उत्तर तुरंत पढ़िए।", "Have one question in mind, and no birth time? Write the question, choose the first number between 1 and 249 that comes to you, and read the answer at once.")}</p>
    {form(en)}
  </section>

  <section class="kp-sec">
    <h2>{t("कौन से सवाल पूछ सकते हैं?", "What can you ask?")}</h2>
    <p>{t("ऐसा सवाल जिसमें एक ही बात हो और जिसका उत्तर हाँ, नहीं या कब में मिल सके।", "One matter at a time, where the answer can be yes, no or when.")}</p>
    <div class="kp-tw"><table class="kp-t"><thead><tr><th>{t("ऐसे पूछिए", "Ask like this")}</th><th>{t("ऐसे नहीं", "Not like this")}</th></tr></thead><tbody>
      <tr><td>{t("क्या मार्च तक मुझे नई नौकरी मिलेगी?", "Will I get a new job by March?")}</td><td>{t("मेरा करियर कैसा रहेगा?", "How will my career be?")}</td></tr>
      <tr><td>{t("क्या यह रिश्ता पक्का होगा?", "Will this match be settled?")}</td><td>{t("शादी और नौकरी कब होगी?", "When will I marry and get a job?")}</td></tr>
      <tr><td>{t("क्या मेरी अँगूठी मिल जाएगी?", "Will I find my ring?")}</td><td>{t("अँगूठी किसने चुराई?", "Who stole my ring?")}</td></tr>
    </tbody></table></div>
    <p>{t("स्वभाव, दशा और पूरे जीवन की बात के लिए", "For your nature, dashas and life as a whole, make the")} <a href="{pre}kundali-form.html" {lk}>{t("मुफ़्त जन्म कुंडली", "free birth chart")}</a>{t(" बनाइए।", ".")}</p>
  </section>

  <section class="kp-sec">
    <h2>{t("उत्तर कैसे निकलता है?", "How is the answer found?")}</h2>
    <div class="kp-grid">
      <div><h3>{t("1. अंक से लग्न", "1. Number to ascendant")}</h3><p>{t("KP में राशि चक्र के 249 भाग हैं। आपका अंक बताता है कि सवाल की कुंडली का लग्न किस भाग से शुरू होगा।", "KP divides the zodiac into 249 parts. Your number decides the part where the ascendant of the question begins.")}</p></div>
      <div><h3>{t("2. विषय का भाव", "2. House of the matter")}</h3><p>{t("नौकरी के लिए 10वाँ, शादी के लिए 7वाँ और खोई चीज़ के लिए 11वाँ भाव देखा जाता है। उस भाव का उप-स्वामी किन भावों से जुड़ा है, इसी से हाँ या नहीं का संकेत मिलता है।", "The 10th house is read for a job, the 7th for marriage and the 11th for a lost thing. The houses its sub lord connects with point to yes or no.")}</p></div>
      <div><h3>{t("3. दशा से समय", "3. Dasha for time")}</h3><p>{t("सवाल के पल के चंद्रमा से दशा निकलती है। जिस दशा का स्वामी विषय के भावों से जुड़ा हो, वही समय अनुकूल माना जाता है।", "The dasha is worked out from the Moon of that moment. The period whose lord connects with the houses of the matter is taken as supportive.")}</p></div>
    </div>
    <p>{t("गणना आपके फ़ोन पर होती है। उसे आसान भाषा में AI समझाता है।", "The chart is worked out on your phone. AI then explains it in plain words.")} <a href="{pre}kp-astrology.html" {lk}>{t("KP ज्योतिष के बारे में पढ़ें", "Read about KP astrology")}</a>{t("।", ".")}</p>
    {t(f'<p><a href="prashna-kundali-kya-hai.html" {lk}>लेख पढ़ें: प्रश्न कुंडली क्या है और किस काम आती है?</a></p>', "")}
  </section>

  <section class="kp-sec kp-faq">
    <h2>{t("अक्सर पूछे जाने वाले सवाल", "Frequently asked questions")}</h2>
{faqh}
  </section>
</div>
    '''
    rest = rest[:i] + body + rest[j:]
    rest = re.sub(r'(href="[^"]*kp-astrology\.html") aria-current="page"', r"\1", rest)
    rest, n = re.subn(r"<body ", "<body data-no-offer ", rest, count=1); assert n == 1   # the pop-up covered the form while people were writing
    open(pre + "prashna-kundali.html", "w", encoding="utf-8").write(head + "</head>" + rest)
one(False); one(True); print("built")
