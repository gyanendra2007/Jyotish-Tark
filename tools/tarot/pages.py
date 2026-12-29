# -*- coding: utf-8 -*-
"""aaj-ka-tarot.html, personal-tarot-reading.html (hi + en) and malik-tarot.html (owner).
   Run from the repo root: python3 tools/tarot/pages.py, then  cd tools/bn && python3 build.py aaj-ka-tarot.html personal-tarot-reading.html"""
import re, json, html
U = "https://jyotishtark.in/"; rd = lambda f: open(f, encoding="utf-8").read()
ver = lambda f: re.search(re.escape(f) + r"\?v=(\d+)", "\n".join(rd(x) for x in ("yes-no-tarot.html", "prem-report.html", "tarot.html")))
CSS = "jt-tarot-day.css?v=1"
def v(f, d=1): m = ver(f); return f"{f}?v={m[1] if m else d}"
def head(shell, file, en, title, desc, ld, robots=None):
    s = rd(shell); h = s[:s.index("</head>") + 7]; e = lambda x: html.escape(x, quote=True)
    h = re.sub(r"<title>.*?</title>", lambda m: f"<title>{e(title)}</title>", h, flags=re.S)
    for p in (r'(<meta name="description" content=")[^"]*', r'(<meta property="og:description" content=")[^"]*', r'(<meta name="twitter:description" content=")[^"]*'): h = re.sub(p, lambda m: m[1] + e(desc), h)
    for p in (r'(<meta property="og:title" content=")[^"]*', r'(<meta name="twitter:title" content=")[^"]*'): h = re.sub(p, lambda m: m[1] + e(title), h)
    h = h.replace("yes-no-tarot.html", file)
    h = re.sub(r'\s*<script type="application/ld\+json">.*?</script>', "", h, flags=re.S)
    if ld: h = h.replace("</head>", '<script type="application/ld+json">' + json.dumps(ld, ensure_ascii=False) + "</script>\n</head>")
    if robots:
        h = re.sub(r'(<meta name="robots" content=")[^"]*', lambda m: m[1] + robots, h); h = re.sub(r'\s*<link rel="alternate" hreflang[^>]*>', "", h)
    return re.sub(r'(<link rel="stylesheet" href="jt-pages\.css[^>]*>)', lambda m: m[1] + f'\n    <link rel="stylesheet" href="{CSS}">', h)
def put(shell, file, out, en, title, desc, ld, main, robots=None):
    s = rd(shell); h = head(shell, file, en, title, desc, ld, robots); assert CSS in h
    b = s[s.index("</head>") + 7:]; a, z = b.index("<main"), b.index("</main>") + 7
    open(out, "w", encoding="utf-8").write(h + b[:a] + main + b[z:]); print(out)
def ld(en, file, name, title, desc, faq, price=None):
    u = U + ("en/" if en else "") + file; q = [{"@type": "Question", "name": a, "acceptedAnswer": {"@type": "Answer", "text": re.sub(r"<[^>]+>", "", b)}} for a, b in faq]
    g = [{"@type": "BreadcrumbList", "itemListElement": [{"@type": "ListItem", "position": 1, "name": "Home" if en else "होम", "item": U + ("en/" if en else "")}, {"@type": "ListItem", "position": 2, "name": "Tarot" if en else "टैरो", "item": U + ("en/" if en else "") + "tarot.html"}, {"@type": "ListItem", "position": 3, "name": name, "item": u}]},
         {"@type": "WebPage", "name": title, "description": desc, "url": u, "inLanguage": "en" if en else "hi"}, {"@type": "FAQPage", "mainEntity": q}]
    if price: g.append({"@type": "Service", "name": name, "description": desc, "provider": {"@type": "Person", "name": "Gyanendra Singh Tomar"}, "areaServed": "IN", "offers": {"@type": "Offer", "price": str(price), "priceCurrency": "INR", "url": u, "availability": "https://schema.org/InStock"}})
    return {"@context": "https://schema.org", "@graph": g}
faqh = lambda t, F: f'<section class="rp-s" id="faq"><h2>{t}</h2>' + "".join(f"<details><summary>{a}</summary><p>{b}</p></details>" for a, b in F) + "</section>"
more = lambda t, P, X: f'<section class="rp-s" id="more"><h2>{t}</h2><ul class="rp-ls">' + "".join(f'<li><a href="{P}{u}"><span><b>{a}</b><small>{b}</small></span><span>{c}</span></a></li>' for u, a, b, c in X) + "</ul></section>"

# ------------------------------------------------------------------ card of the day
def daily(en):
    T = lambda h, e: e if en else h; P = "en/" if en else ""; f = "aaj-ka-tarot.html"; name = T("आज का टैरो कार्ड", "Tarot card of the day")
    title = T("आज का टैरो कार्ड — Daily Tarot Card in Hindi, मुफ़्त | Jyotish Tark", "Tarot Card of the Day — Free Daily Tarot Reading | Jyotish Tark")
    desc = T("आज का टैरो कार्ड मुफ़्त निकालिए। एक कार्ड छुइए और रिश्ते, काम, पैसे पर आज के लिए एक-एक बात और एक सलाह पढ़िए। बिना लॉगिन, हिंदी में।", "Draw your free tarot card of the day. Touch one card and read one line each on relationships, work and money, and one piece of advice for today. No login.")
    F = [(T("क्या रोज़ नया कार्ड मिलता है?", "Do I get a new card every day?"), T("हाँ। रात 12 बजे के बाद नया कार्ड निकाल सकते हैं। उसी दिन यह पेज दोबारा खोलेंगे तो आपका वही कार्ड दिखेगा।", "Yes. After midnight you can draw a new one. If you open this page again on the same day, you see the same card.")),
         (T("एक दिन में दूसरा कार्ड क्यों नहीं?", "Why not a second card on the same day?"), T("मनचाहा कार्ड आने तक निकालते रहने से कार्ड की बात का मतलब नहीं रहता। किसी अलग सवाल के लिए मुफ़्त टैरो रीडिंग है।", "If you keep drawing until you like the card, it stops meaning anything. For a separate question there is the free tarot reading.")),
         (T("डेथ या टावर जैसा कार्ड आए तो?", "What if I get a card like Death or The Tower?"), T("डरने की बात नहीं है। डेथ कार्ड किसी पुरानी बात के ख़त्म होने का है और टावर अचानक बदलाव का। कोई भी कार्ड मृत्यु या अनहोनी नहीं बताता।", "There is nothing to fear. Death is about an old matter ending, and The Tower about a sudden change. No card tells of a death or a disaster.")),
         (T("मेरा कार्ड कौन देख सकता है?", "Who can see my card?"), T("कोई नहीं। कार्ड सिर्फ़ आपके फ़ोन में रहता है, हमारे पास नहीं आता।", "Nobody. The card stays only on your phone and is not sent to us."))]
    n = T("कार्ड {}", "Card {}")
    m = f'''<main class="rp pg" id="main"><nav aria-label="Breadcrumb" class="rs-crumb"><a href="{P}index.html">{T("होम", "Home")}</a> / <a href="{P}tarot.html">{T("टैरो", "Tarot")}</a> / <span>{name}</span></nav>
<section><h1>{name}</h1><p class="rp-lead">{T("एक गहरी साँस लीजिए और जिस कार्ड पर मन रुके उसे छुइए। रिश्ते, काम और पैसे पर आज के लिए एक-एक बात मिलेगी।", "Take one deep breath and touch the card your mind stops at. You get one line each on relationships, work and money for today.")}</p></section>
<section id="tdPick" aria-label="{T("कार्ड चुनिए", "Choose a card")}"><div class="td-deck">{"".join(f'<button type="button" aria-label="{n.format(i)}"></button>' for i in range(1, 6))}</div><p class="td-hint">{T("मुफ़्त, बिना लॉगिन", "Free, no login")}</p></section>
<section id="tdOut" aria-live="polite" hidden></section>
<section class="rp-s"><h2>{T("आज के कार्ड को कैसे पढ़ें", "How to read your card of the day")}</h2><ol class="rp-ol"><li><span>{T("सुबह एक बार पढ़िए", "Read it once in the morning")}<small>{T("इसे दिन की एक याद समझिए, भविष्यवाणी नहीं", "Take it as a reminder for the day, not a prediction")}</small></span></li><li><span>{T("आज की सलाह में से एक छोटा काम चुनिए", "Pick one small thing from the advice")}<small>{T("जैसे एक फ़ोन करना या एक ख़र्च रोकना", "Such as making one call or stopping one expense")}</small></span></li><li><span>{T("रात को सोचिए कि दिन कैसा रहा", "At night, think how the day went")}<small>{T("कार्ड की कौन सी बात काम आई", "And which line of the card was useful")}</small></span></li></ol></section>
{faqh(T("अक्सर पूछे जाने वाले प्रश्न", "Frequently asked questions"), F)}
{more(T("यह भी देखें", "See also"), P, [("tarot.html", T("मुफ़्त टैरो रीडिंग", "Free tarot reading"), T("अपना सवाल, तीन या सात कार्ड", "Your question, three or seven cards"), T("मुफ़्त", "Free")), ("yes-no-tarot.html", T("हाँ या ना टैरो", "Yes or no tarot"), T("एक कार्ड में छोटा जवाब", "A short answer from one card"), T("मुफ़्त", "Free")), ("love-tarot.html", T("लव टैरो", "Love tarot"), T("रिश्ते और भावनाएँ", "Relationships and feelings"), T("मुफ़्त", "Free")), ("tarot-card-meanings.html", T("78 कार्ड के अर्थ", "Meanings of all 78 cards"), T("सीधा और उल्टा, दोनों", "Upright and reversed"), T("मुफ़्त", "Free")), ("personal-tarot-reading.html", T("ज्योतिषी की टैरो रिपोर्ट", "Tarot report by the astrologer"), T("एक सवाल का लिखित उत्तर, PDF में", "A written answer to one question, as a PDF"), "₹49")])}
<p class="rp-sm rp-note">{T("टैरो मार्गदर्शन और आत्म-चिंतन का साधन है, पक्की भविष्यवाणी नहीं।", "Tarot is a tool for guidance and reflection, not a certain prediction.")}</p>
<script defer src="{v("tarot-cards.js")}"></script><script defer src="tarot-money.js?v=1"></script><script defer src="jt-tarot-day.js?v=1"></script>
</main>'''
    put(("en/" if en else "") + "yes-no-tarot.html", f, P + f, en, title, desc, ld(en, f, name, title, desc, F), m)

# ------------------------------------------------------------------ the ₹49 report
def report(en):
    T = lambda h, e: e if en else h; P = "en/" if en else ""; f = "personal-tarot-reading.html"; name = T("टैरो रिपोर्ट", "Tarot report"); I = "../" if False else ""
    title = T("Personal Tarot Reading in Hindi — ज्योतिषी की टैरो रिपोर्ट ₹49 | Jyotish Tark", "Personal Tarot Reading Online by an Astrologer, ₹49 | Jyotish Tark")
    desc = T("अपना एक सवाल लिखिए। ज्योतिषी ज्ञानेंद्र सिंह तोमर सात टैरो कार्ड निकालकर उत्तर तैयार करते हैं और 24 घंटे में PDF आपके WhatsApp पर भेजते हैं। ₹49।", "Write one question. Astrologer Gyanendra Singh Tomar draws seven tarot cards, prepares the answer and sends a PDF on WhatsApp within 24 hours. ₹49.")
    lg = "en" if en else "hi"
    F = [(T("रिपोर्ट कौन बनाता है?", "Who makes the report?"), T("सातों कार्ड ज्योतिषी ज्ञानेंद्र सिंह तोमर निकालते हैं। पहला मसौदा AI की मदद से बनता है। वे उसे पढ़कर ठीक करते हैं और आख़िर में अपनी सलाह ख़ुद लिखते हैं।", "Astrologer Gyanendra Singh Tomar draws all seven cards. A first draft is prepared with the help of AI. He reads and corrects it, and writes his own advice at the end.")),
         (T("मुफ़्त टैरो से यह कैसे अलग है?", "How is it different from the free tarot?"), T("मुफ़्त टैरो में कार्ड आप चुनते हैं और उत्तर वेबसाइट उसी समय देती है। इस रिपोर्ट में कार्ड ज्योतिषी निकालते हैं, उत्तर जाँचते हैं, अपनी सलाह जोड़ते हैं और PDF आपके पास रहती है।", "In the free tarot you pick the cards and the website answers at once. Here the astrologer draws the cards, checks the answer and adds his own advice, and you keep the PDF.")),
         (T("कैसा सवाल पूछना अच्छा है?", "What makes a good question?"), T("एक सवाल, साफ़ शब्दों में। जैसे “क्या मुझे यह नौकरी बदलनी चाहिए?” या “हमारे रिश्ते में दूरी क्यों आ रही है?” हालात की एक-दो बात भी लिख दीजिए।", "One question in plain words, such as “Should I change this job?” or “Why is there distance between us?” Add a line or two about the situation.")),
         (T("24 घंटे में रिपोर्ट न आए तो?", "What if the report does not come in 24 hours?"), T(f'WhatsApp पर ऑर्डर नंबर भेजिए। रिपोर्ट न दे पाएँ तो पूरा पैसा लौटाया जाता है। <a href="refund.html">रिफ़ंड नीति</a>', f'Send your order number on WhatsApp. If we cannot give the report, the full amount is refunded. <a href="en/refund.html">Refund policy</a>')),
         (T("मेरा सवाल कौन पढ़ता है?", "Who reads my question?"), T("ज्योतिषी पढ़ते हैं, और मसौदा बनाने के लिए सवाल AI सेवा तक जाता है। सवाल में किसी का पूरा नाम, फ़ोन या खाता नंबर मत लिखिए।", "The astrologer reads it, and it also goes to an AI service to prepare the draft. Please do not write anybody's full name, phone or account number in the question."))]
    m = f'''<main class="rp pg gm" id="main"><nav aria-label="Breadcrumb" class="rs-crumb"><a href="{P}index.html">{T("होम", "Home")}</a> / <a href="{P}reports.html">{T("रिपोर्ट", "Reports")}</a> / <span>{name}</span></nav>
<section><h1>{T("टैरो रिपोर्ट", "Personal tarot reading")}<i> </i><span>{T("एक सवाल का लिखित उत्तर", "One question, a written answer")}</span></h1>
<p class="rp-lead">{T("आप एक सवाल लिखिए। ज्योतिषी सात कार्ड निकालकर उत्तर तैयार करते हैं और 24 घंटे में PDF आपके WhatsApp पर भेजते हैं।", "You write one question. The astrologer draws seven cards, prepares the answer and sends a PDF to your WhatsApp within 24 hours.")}</p>
<div class="pt-who"><img src="images/ui/gyanendra-namaste-360.webp" alt="{T("ज्योतिषी ज्ञानेंद्र सिंह तोमर", "Astrologer Gyanendra Singh Tomar")}" width="72" height="72"><p>{T("ज्ञानेंद्र सिंह तोमर, लखनऊ", "Gyanendra Singh Tomar, Lucknow")}</p></div></section>
<section class="rp-s" id="ptThanks" hidden></section>
<section class="rp-s" id="form"><h2>{T("अपना सवाल लिखिए", "Write your question")}</h2>
<p class="pt-box" id="ptShut" hidden>{T("अभी नए ऑर्डर बंद हैं, ताकि पहले आए सवालों के उत्तर समय पर जाएँ। तब तक मुफ़्त टैरो खुला है।", "New orders are closed for now, so that the questions already here are answered on time. The free tarot is open meanwhile.")} <a href="{P}tarot.html">{T("मुफ़्त टैरो", "Free tarot")}</a></p>
<form id="ptForm" class="kn-f" novalidate autocomplete="off">
<div class="kn-r"><label class="kn-l" for="ptQ">{T("आपका एक सवाल", "Your one question")}</label><textarea id="ptQ" class="kn-i" rows="4" maxlength="400" placeholder="{T("जैसे: क्या मुझे अभी नौकरी बदलनी चाहिए?", "e.g. Should I change my job now?")}"></textarea><p class="kn-e" role="alert" hidden></p></div>
<div id="ptCare" class="pt-box" tabindex="-1" role="status" hidden></div>
<div class="kn-r"><label class="kn-l" for="ptName">{T("आपका नाम", "Your name")}</label><input id="ptName" type="text" class="kn-i" maxlength="60" autocomplete="given-name" autocapitalize="words" spellcheck="false"><p class="kn-e" role="alert" hidden></p></div>
<fieldset class="kn-r"><legend>{T("रिपोर्ट की भाषा", "Language of the report")}</legend><div class="kn-g pt3" data-bn-skip><label><input type="radio" name="ptL" value="hi"{"" if en else " checked"}><span lang="hi">{T("हिंदी", "Hindi")}</span></label><label><input type="radio" name="ptL" value="en"{" checked" if en else ""}><span lang="en">English</span></label><label><input type="radio" name="ptL" value="bn"><span lang="{T("bn", "en")}">{T("বাংলা", "Bengali")}</span></label></div></fieldset>
<div class="gm-go"><button type="submit" class="kn-btn">{T("टैरो रिपोर्ट लीजिए, ₹49", "Get the tarot report, ₹49")}</button><p class="kn-n">{T("अगले क़दम में WhatsApp नंबर और भुगतान।", "WhatsApp number and payment come in the next step.")}</p></div></form></section>
<section class="rp-s" id="contents"><h2>{T("₹49 में क्या मिलता है", "What you get for ₹49")}</h2><ol class="rp-ol"><li><span>{T("आपके सवाल का सीधा उत्तर", "A clear answer to your question")}<small>{T("पहले ही पेज पर", "On the very first page")}</small></span></li><li><span>{T("सात कार्ड, सात बातें", "Seven cards, seven points")}<small>{T("बीते समय से आगे की दिशा तक", "From what shaped this to where it is going")}</small></span></li><li><span>{T("तीन छोटे काम जो आप कर सकते हैं", "Three small things you can do")}<small>{T("बिना ख़र्च के", "At no cost")}</small></span></li><li><span>{T("ज्योतिषी की अपनी लिखी सलाह", "Advice written by the astrologer himself")}</span></li></ol></section>
<section class="rp-s" id="sample"><h2>{T("रिपोर्ट ऐसी दिखती है", "What the report looks like")}</h2><div class="pt-pics"><a href="images/sample/tarot-report-{lg}-1.webp" target="_blank"><img src="images/sample/tarot-report-{lg}-1.webp" alt="{T("नमूना रिपोर्ट, पहला पेज: सवाल, सात कार्ड और सीधा उत्तर", "Sample report, first page: question, seven cards and the clear answer")}" width="900" height="1273" loading="lazy"></a><a href="images/sample/tarot-report-{lg}-2.webp" target="_blank"><img src="images/sample/tarot-report-{lg}-2.webp" alt="{T("नमूना रिपोर्ट, दूसरा पेज: हर कार्ड पर अलग बात", "Sample report, second page: a separate note on each card")}" width="900" height="1273" loading="lazy"></a></div><p class="rp-sm">{T("यह नमूना है। नाम और सवाल काल्पनिक हैं।", "This is a sample. The name and the question are made up.")}</p></section>
<section class="rp-s" id="not"><h2>{T("इन सवालों पर रिपोर्ट नहीं बनती", "Questions we do not take")}</h2><p>{T("बीमारी या गर्भ, कोर्ट या तलाक, क़र्ज़, शेयर और लॉटरी। इनमें कार्ड सही जवाब नहीं दे सकते, इसलिए हम पैसे भी नहीं लेते।", "Illness or pregnancy, court or divorce, debt, shares and lotteries. Cards cannot answer these, so we do not take money for them.")}</p></section>
{faqh(T("अक्सर पूछे जाने वाले प्रश्न", "Frequently asked questions"), F)}
{more(T("यह भी देखें", "See also"), P, [("aaj-ka-tarot.html", T("आज का टैरो कार्ड", "Tarot card of the day"), T("रोज़ एक कार्ड", "One card a day"), T("मुफ़्त", "Free")), ("tarot.html", T("मुफ़्त टैरो रीडिंग", "Free tarot reading"), T("कार्ड आप चुनिए, जवाब उसी समय", "You pick the cards, the answer comes at once"), T("मुफ़्त", "Free")), ("kundali-se-poochho.html", T("कुंडली से एक प्रश्न", "One question from your chart"), T("जन्म विवरण से ज्योतिषी का लिखित उत्तर", "A written answer by the astrologer from your birth details"), "₹101"), ("reports.html", T("सभी रिपोर्ट", "All reports"), T("कौन सी लें", "Which one to take"), T("देखें", "See"))])}
<p class="rp-sm rp-note">{T("टैरो मार्गदर्शन और आत्म-चिंतन का साधन है, पक्की भविष्यवाणी नहीं। डॉक्टर, वकील या वित्त सलाहकार की जगह नहीं लेता।", "Tarot is a tool for guidance and reflection, not a certain prediction. It does not replace a doctor, a lawyer or a financial adviser.")}</p>
<script defer src="{v("jt-guard.js")}"></script><script defer src="{v("jt-promo.js")}"></script><script defer src="{v("jt-checkout.js")}"></script><script defer src="jt-tarot-read.js?v=1"></script>
</main>'''
    if en and not __import__("os").path.exists("en/kundali-se-poochho.html"): m = m.replace("en/kundali-se-poochho.html", "kundali-se-poochho.html")
    put(("en/" if en else "") + "yes-no-tarot.html", f, P + f, en, title, desc, ld(en, f, name, title, desc, F, 49), m)

def desk():
    m = f'''<main class="rp pg gm" id="main"><nav aria-label="Breadcrumb" class="rs-crumb"><a href="index.html">होम</a> / <a href="wallet-admin.html">मालिक पेज</a> / <span>टैरो रिपोर्ट</span></nav>
<section><h1>टैरो रिपोर्ट बनाइए</h1></section>
<div id="tkApp"></div>
<script defer src="bn-words.js?v=14"></script><script defer src="{v("jt-guard.js")}"></script><script defer src="{v("tarot-cards.js")}"></script><script defer src="jt-tarot-pdf.js?v=1"></script><script defer src="jt-tarot-desk.js?v=2"></script>
</main>'''
    put("yes-no-tarot.html", "malik-tarot.html", "malik-tarot.html", False, "टैरो रिपोर्ट, मालिक पेज", "Owner page", None, m, "noindex, nofollow")
    s = rd("malik-tarot.html"); s = s.replace("css2?family=Tiro+Devanagari+Hindi&family=Mukta", "css2?family=Tiro+Bangla&family=Hind+Siliguri:wght@500;700&family=Tiro+Devanagari+Hindi&family=Mukta", 1)
    s = re.sub(r'<body([^>]*)>', r'<body\1 data-no-offer data-no-share>', s, count=1); open("malik-tarot.html", "w", encoding="utf-8").write(s)
if __name__ == "__main__":
    for e in (False, True): daily(e); report(e)
    desk()
