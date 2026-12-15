"""Anniversary offer pages: offer.html (Hindi) and en/offer.html. usage: python3 tools/offer/build.py"""
import re, json, os
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
REP = [("sampurna-kundali.html", "📜", "सम्पूर्ण कुंडली रिपोर्ट", "Full Kundali Report", 1101, "35+ पेज, 17 अध्याय — करियर, धन, विवाह, स्वास्थ्य, दशा, दोष और उपाय", "35+ pages, 17 chapters — career, money, marriage, health, dasha, doshas and remedies", True),
 ("vivah-milan-report.html", "💍", "विवाह मिलान रिपोर्ट", "Marriage Match Report", 399, "36 गुण अष्टकूट, दोनों का मंगल दोष, दशा का मेल", "36-point ashtakoot, Mangal dosha for both, how the dashas line up", True),
 ("prem-report.html", "💗", "प्रेम जीवन रिपोर्ट", "Love Life Report", 299, "लव या अरेंज्ड, अनुकूल समय, नवांश से जीवनसाथी", "Love or arranged, good periods, partner from the navamsa", True),
 ("kp-astrology.html", "🎯", "KP रिपोर्ट", "KP Report", 299, "24 अध्याय — विवाह, करियर, घटनाओं का समय", "24 chapters — marriage, career, timing of events", True),
 ("numerology.html", "🔢", "अंक ज्योतिष रिपोर्ट", "Numerology Report", 299, "मूलांक, भाग्यांक, नामांक, लो शू ग्रिड", "Birth, life path and name number, Lo Shu grid", True),
 ("mera-2027.html", "✨", "वर्षफल 2027 रिपोर्ट", "Varshphal 2027 Report", 299, "आपकी कुंडली से पूरा 2027, महीने-दर-महीने", "Your whole 2027 from your kundali", True),
 ("mobile-number-numerology.html", "📱", "मोबाइल नंबर रिपोर्ट", "Mobile Number Report", 199, "8 अध्याय, नंबर बदले बिना उपाय", "8 chapters, remedies without changing the number", True)]
FAQ_HI = [("ऑफ़र कब से कब तक है?", "16 दिसंबर 2026 रात 12:00 बजे से 22 दिसंबर 2026 रात 11:59 बजे (भारतीय समय) तक। 23 दिसंबर से सभी रिपोर्ट अपने सामान्य दाम पर होंगी।"),
 ("क्या ₹2 में पूरी रिपोर्ट मिलेगी?", "हाँ — वही पूरी PDF रिपोर्ट जो सामान्य दाम पर मिलती है, कोई कटौती नहीं। भुगतान के तुरंत बाद रिपोर्ट खुल जाती है।"),
 ("विदेश में रहने वालों के लिए क्या दाम है?", "भारत के बाहर से $1 (लगभग ₹94) — भुगतान ₹ में होता है, आपका कार्ड या बैंक इसे अपनी मुद्रा में बदल देता है।"),
 ("क्या एक व्यक्ति कई रिपोर्ट ले सकता है?", "हाँ, आप अपने और परिवार के हर सदस्य के लिए जितनी चाहें रिपोर्ट ले सकते हैं — हर रिपोर्ट ₹2।"),
 ("परामर्श पर भी ऑफ़र है?", "₹2 वाला ऑफ़र सिर्फ़ PDF रिपोर्ट पर है। परामर्श कॉल के पहले 5 मिनट पहले की तरह मुफ़्त हैं; उसके बाद सामान्य दाम लगते हैं। रुद्राक्ष और ‘एक प्रश्न’ (₹101) पर यह ऑफ़र लागू नहीं।"),
 ("₹2 का भुगतान कैसे करें?", "रिपोर्ट के पेज पर जन्म विवरण भरें और ‘भुगतान करें’ दबाएँ — UPI, कार्ड या नेट बैंकिंग से। वॉलेट में अब सिर्फ़ ₹10 से पैसे जोड़ सकते हैं।")]
FAQ_EN = [("When does the offer run?", "From 16 December 2026, 12:00 AM to 22 December 2026, 11:59 PM (India time). From 23 December every report is back to its normal price."),
 ("Is it the full report for ₹2?", "Yes — the same full PDF report you get at the normal price, nothing cut. It opens right after payment."),
 ("What is the price outside India?", "From outside India it is $1 (about ₹94). You pay in ₹ and your card or bank converts it to your currency."),
 ("Can one person buy several reports?", "Yes — for yourself and everyone in your family, as many as you like, each for the offer price."),
 ("Is the offer on consultations too?", "The ₹2 offer is for the PDF reports only. The first 5 minutes of a consultation call are free as always; after that the normal price applies. It does not apply to rudraksha or ‘one question’ (₹101)."),
 ("How do I pay?", "Fill in the birth details on the report page and press pay — UPI, card or net banking. You can now add money to your wallet from just ₹10.")]

def main_html(en):
    T = (lambda h, e: e) if en else (lambda h, e: h)
    pre = "en/" if en else ""
    cards = "".join(
        f'<a class="of-card{" best" if i == 0 else ""}" href="{pre}{p}">{("<span class=of-tag>" + T("सबसे ज़्यादा चुनी जाती है", "Most chosen") + "</span>") if i == 0 else ""}'
        f'<span class="of-ic" aria-hidden="true">{e}</span><b>{T(h, en_)}</b><small>{T(dh, de)}</small>'
        f'<span class="of-pr"><s>₹{v:,}</s> <em class="of-now">{T("₹2", "₹2 · $1 abroad")}</em></span><span class="of-go">{T("रिपोर्ट बनवाएँ →", "Get the report →")}</span></a>'
        for i, (p, e, h, en_, v, dh, de, _) in enumerate(REP))
    faq = "".join(f"<details><summary>{q}</summary><p>{a}</p></details>" for q, a in (FAQ_EN if en else FAQ_HI))
    share = T("🎉 Jyotish Tark के 2 साल पूरे! 16–22 दिसंबर तक हर ज्योतिष रिपोर्ट सिर्फ़ ₹2 में — सम्पूर्ण कुंडली (₹1,101), विवाह मिलान, प्रेम, KP, अंक ज्योतिष, वर्षफल 2027… और परामर्श कॉल के पहले 5 मिनट मुफ़्त। 👉 https://jyotishtark.in/offer.html",
              "🎉 Jyotish Tark turns 2! Until 22 December every astrology report is just ₹2 in India and $1 abroad — Full Kundali, marriage match, love life, KP, numerology, Varshphal 2027… and the first 5 minutes of a consultation call are free. 👉 https://jyotishtark.in/en/offer.html")
    from urllib.parse import quote
    return f'''<main id="main" class="of-page">
<style>
.of-page{{max-width:1080px;margin:0 auto;padding:18px 16px 40px;color:#3B2316}}
.of-hero{{position:relative;border-radius:26px;padding:30px 22px 26px;text-align:center;color:#FDE7B0;background:radial-gradient(circle at 12% 18%,rgba(231,196,106,.35) 0 2px,transparent 3px),radial-gradient(circle at 85% 25%,rgba(255,255,255,.3) 0 2px,transparent 3px),radial-gradient(circle at 70% 80%,rgba(231,196,106,.35) 0 2px,transparent 3px),radial-gradient(circle at 25% 75%,rgba(255,255,255,.25) 0 1.5px,transparent 2.5px),linear-gradient(160deg,#7A1F1F,#4A0F12 75%)}}
.of-k{{display:inline-block;padding:5px 14px;border-radius:999px;border:1px solid rgba(231,196,106,.6);font-weight:700;letter-spacing:.08em;font-size:13px}}
.of-hero h1{{margin:12px 0 4px;color:#fff!important;font-family:inherit!important;font-size:clamp(26px,4.6vw,40px);line-height:1.2;font-weight:700}}
.of-big{{margin:6px 0;font-size:18px}}.of-big b{{display:block;font-size:clamp(64px,13vw,104px);line-height:1;color:#FFD875;font-weight:800}}
.of-sub{{margin:6px auto 16px;max-width:620px;font-size:16px;line-height:1.6;color:#F6E7C6}}
.of-cd{{display:flex;justify-content:center;gap:10px;margin:0 0 16px}}.of-cd div{{min-width:70px;padding:10px 6px;border-radius:14px;background:rgba(255,255,255,.1);border:1px solid rgba(231,196,106,.45)}}.of-cd b{{display:block;font-size:28px;color:#fff;font-variant-numeric:tabular-nums}}.of-cd small{{font-size:12px}}
.of-when{{font-size:14.5px;margin:0 0 16px}}
.of-btns{{display:flex;flex-wrap:wrap;gap:10px;justify-content:center}}.of-btns a{{display:inline-flex;align-items:center;gap:8px;min-height:50px;padding:0 20px;border-radius:14px;font-weight:800;text-decoration:none!important}}
.of-b1{{background:#FFD875;color:#4A0F12!important}}.of-b2{{background:#25D366;color:#fff!important}}
.of-free{{display:flex;gap:12px;align-items:center;margin:18px 0;padding:14px 16px;border-radius:16px;background:#ECFDF3;border:1px solid #A7E3BF;color:#14532D;font-size:16px}}.of-free i{{font-style:normal;font-size:26px}}.of-free a{{color:#14532D;font-weight:700}}
.of-h2{{margin:26px 0 12px;font-size:24px;color:#7A1F1F}}
.of-grid{{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:12px}}
.of-card{{position:relative;display:flex;flex-direction:column;gap:4px;padding:16px;border-radius:18px;background:#fff;border:1px solid #EADBC0;color:#3B2316!important;text-decoration:none!important;transition:border-color .2s}}.of-card:hover{{border-color:#C9A14A}}
.of-card.best{{border:2px solid #C9A14A;background:#FFFBF1}}.of-tag{{position:absolute;top:-11px;left:16px;background:#7A1F1F;color:#fff;font-size:12px;font-weight:700;padding:2px 10px;border-radius:99px}}
.of-ic{{font-size:26px}}.of-card b{{font-size:18px;color:#5A1414}}.of-card small{{font-size:14px;color:#7A6252;line-height:1.45}}
.of-pr{{margin-top:6px;font-size:15px}}.of-pr s{{color:#9A8576}}.of-now{{font-style:normal;font-weight:800;font-size:22px;color:#15803D}}
.of-go{{margin-top:8px;display:flex;align-items:center;justify-content:center;min-height:44px;border-radius:12px;background:#7A1F1F;color:#fff;font-weight:700}}
.of-share{{margin:22px 0;padding:16px;border-radius:16px;background:#FFF6E4;border:1px dashed #C9A14A;text-align:center}}.of-share p{{margin:0 0 10px}}.of-share .of-btns a{{min-height:44px;font-weight:700}}
.of-s1{{background:#25D366;color:#fff!important}}.of-s2{{background:#1877F2;color:#fff!important}}.of-s3{{background:#111;color:#fff!important}}.of-s4{{background:#fff;color:#7A1F1F!important;border:1.5px solid #7A1F1F}}
.of-faq details{{border:1px solid #EADBC0;border-radius:12px;background:#fff;margin:0 0 8px;padding:12px 14px}}.of-faq summary{{font-weight:700;cursor:pointer}}.of-faq p{{margin:8px 0 0;line-height:1.6}}
.of-fine{{font-size:13.5px;color:#6B5444;line-height:1.6}}
</style>
<section class="of-hero" aria-labelledby="ofH">
<span class="of-k">{T("॥ 2 वर्ष पूर्ण · धन्यवाद ॥", "2 YEARS · THANK YOU")}</span>
<h1 id="ofH">{T("Jyotish Tark की दूसरी वर्षगाँठ का उपहार", "Jyotish Tark's 2nd anniversary gift")}</h1>
<p class="of-big">{T("हर विस्तृत रिपोर्ट सिर्फ़", "Every detailed report just")}<b>₹2</b>{T("विदेश से: $1", "From abroad: $1")}</p>
<p class="of-sub">{T("आप सबके भरोसे के 2 साल — इसलिए 7 दिन तक सम्पूर्ण कुंडली (₹1,101), विवाह मिलान, प्रेम, KP, अंक ज्योतिष, वर्षफल 2027 और मोबाइल नंबर रिपोर्ट, सब ₹2 में। अपने लिए लें, परिवार के लिए लें।", "Two years of your trust — so for 7 days the Full Kundali (₹1,101), marriage match, love life, KP, numerology, Varshphal 2027 and mobile number reports are all ₹2. Get one for yourself and for your family.")}</p>
<div class="of-cd" id="ofCd" aria-label="{T("ऑफ़र में बचा समय", "Time left in the offer")}"><div><b>00</b><small>{T("दिन", "days")}</small></div><div><b>00</b><small>{T("घंटे", "hours")}</small></div><div><b>00</b><small>{T("मिनट", "min")}</small></div><div><b>00</b><small>{T("सेकंड", "sec")}</small></div></div>
<p class="of-when" id="ofWhen">{T("16 दिसंबर रात 12:00 बजे से 22 दिसंबर रात 11:59 बजे (IST) तक", "16 Dec, 12:00 AM to 22 Dec, 11:59 PM (IST)")}</p>
<div class="of-btns"><a class="of-b1" href="#reports">{T("अपनी रिपोर्ट चुनें ↓", "Choose your report ↓")}</a><a class="of-b2" href="https://wa.me/?text={quote(share)}" target="_blank" rel="noopener">📲 {T("WhatsApp पर भेजें", "Share on WhatsApp")}</a></div>
</section>
<div class="of-free"><i aria-hidden="true">📞</i><span>{T('<b>साथ में:</b> ज्योतिषी ज्ञानेंद्र सिंह तोमर से परामर्श कॉल के <b>पहले 5 मिनट मुफ़्त</b> — <a href="consultation.html">समय बुक करें</a>', '<b>Also:</b> the <b>first 5 minutes</b> of a consultation call with astrologer Gyanendra Singh Tomar are <b>free</b> — <a href="en/consultation.html">book a time</a>')}</span></div>
<h2 class="of-h2" id="reports">{T("₹2 वाली सभी रिपोर्ट", "All reports at the offer price")}</h2>
<div class="of-grid">{cards}</div>
<div class="of-share"><p><b>{T("अपनों को भी बताएँ — शायद किसी की शादी या करियर का सवाल सुलझ जाए", "Tell the people you care about — it may answer someone's marriage or career question")}</b></p>
<div class="of-btns"><a class="of-s1" href="https://wa.me/?text={quote(share)}" target="_blank" rel="noopener">WhatsApp</a><a class="of-s2" href="https://www.facebook.com/sharer/sharer.php?u={quote("https://jyotishtark.in/" + pre + "offer.html")}" target="_blank" rel="noopener">Facebook</a><a class="of-s3" href="https://twitter.com/intent/tweet?text={quote(share)}" target="_blank" rel="noopener">X</a><a class="of-s4" href="images/offer/{T("anniversary-offer-hi", "anniversary-offer-en")}.jpg" download>{T("पोस्टर डाउनलोड करें (स्टेटस के लिए)", "Download the poster (for your status)")}</a></div></div>
<h2 class="of-h2">{T("सवाल-जवाब", "Questions")}</h2>
<div class="of-faq">{faq}</div>
<p class="of-fine">{T("ज्योतिष मार्गदर्शन है, किसी परिणाम की गारंटी नहीं। ऑफ़र का दाम भुगतान के समय सर्वर तय करता है; 23 दिसंबर 2026 से सामान्य दाम अपने-आप लागू होंगे।", "Astrology is guidance, not a guarantee of any result. The offer price is set by our server at payment; normal prices return automatically from 23 December 2026.")}</p>
<script>(function(){{var S=Date.parse("2026-12-16T00:00:00+05:30"),E=Date.parse("2026-12-23T00:00:00+05:30"),b=document.querySelectorAll("#ofCd b"),w=document.getElementById("ofWhen"),p=function(n){{return(n<10?"0":"")+n}};function t(){{var n=Date.now(),d=Math.max(0,(n<S?S:E)-n);var v=[Math.floor(d/864e5),Math.floor(d/36e5)%24,Math.floor(d/6e4)%60,Math.floor(d/1e3)%60];for(var i=0;i<4;i++)b[i].textContent=p(v[i]);if(n>=E&&w)w.textContent={json.dumps(T("यह ऑफ़र 22 दिसंबर को समाप्त हो गया। रिपोर्ट अब सामान्य दाम पर उपलब्ध हैं।", "This offer ended on 22 December. Reports are available at their normal prices."), ensure_ascii=False)};else if(n<S&&w)w.textContent={json.dumps(T("शुरू होने में बचा समय · 16 दिसंबर रात 12:00 बजे (IST)", "Starts in · 16 Dec, 12:00 AM IST"), ensure_ascii=False)}}}t();setInterval(t,1000)}})();</script>
</main>'''

def build(tpl, out, en):
    s = open(os.path.join(R, tpl), encoding="utf-8").read()
    T = (lambda h, e: e) if en else (lambda h, e: h)
    url = "https://jyotishtark.in/" + ("en/" if en else "") + "offer.html"
    title = T("₹2 में हर ज्योतिष रिपोर्ट — Jyotish Tark 2 साल वर्षगाँठ ऑफ़र (16–22 दिसंबर) | Jyotish Tark", "Every Astrology Report for ₹2 ($1 Abroad) — Jyotish Tark 2-Year Anniversary Offer, 16–22 Dec | Jyotish Tark")
    desc = T("Jyotish Tark के 2 साल पूरे: 16–22 दिसंबर 2026 तक सम्पूर्ण कुंडली, विवाह मिलान, प्रेम, KP, अंक ज्योतिष, वर्षफल 2027 और मोबाइल नंबर — सभी PDF रिपोर्ट ₹2 में (विदेश से $1)। परामर्श कॉल के पहले 5 मिनट मुफ़्त।",
             "Jyotish Tark turns 2: from 16 to 22 December 2026 the Full Kundali, marriage match, love life, KP, numerology, Varshphal 2027 and mobile number PDF reports are all ₹2 in India and $1 abroad. The first 5 minutes of a consultation call are free.")
    s = re.sub(r"<title>.*?</title>", "<title>" + title + "</title>", s, count=1, flags=re.S)
    s = re.sub(r'<meta name="description" content="[^"]*">', '<meta name="description" content="' + desc + '">', s, count=1)
    s = re.sub(r'<meta property="og:description" content="[^"]*">', '<meta property="og:description" content="' + desc + '">', s)
    s = re.sub(r'<meta property="og:title" content="[^"]*">', '<meta property="og:title" content="' + T("हर ज्योतिष रिपोर्ट सिर्फ़ ₹2 — 16 से 22 दिसंबर", "Every astrology report just ₹2 ($1 abroad) — 16 to 22 December") + '">', s)
    s = re.sub(r'<meta property="og:image" content="[^"]*">', '<meta property="og:image" content="https://jyotishtark.in/images/offer/' + T("anniversary-offer-hi", "anniversary-offer-en") + '.jpg">', s)
    s = re.sub(r'<meta name="keywords" content="[^"]*">', '<meta name="keywords" content="kundali report offer, free kundali pdf, ₹2 kundali report, cheap horoscope report, jyotish tark offer">', s)
    s = re.sub(r'(<link rel="canonical" href=")[^"]*', r'\g<1>' + url, s)
    s = re.sub(r'(<meta property="og:url" content=")[^"]*', r'\g<1>' + url, s)
    s = re.sub(r'<link rel="alternate" hreflang="[^"]*" href="[^"]*">\s*', "", s)
    s = s.replace('<link rel="canonical"', '<link rel="alternate" hreflang="hi" href="https://jyotishtark.in/offer.html">\n  <link rel="alternate" hreflang="en" href="https://jyotishtark.in/en/offer.html">\n  <link rel="alternate" hreflang="x-default" href="https://jyotishtark.in/offer.html">\n  <link rel="canonical"', 1)
    s = s.replace('<meta property="og:type" content="article">', '<meta property="og:type" content="website">')
    s = re.sub(r'<script type="application/ld\+json">.*?</script>\s*', "", s, flags=re.S)
    offers = [{"@type": "Offer", "name": T(h, e2), "url": "https://jyotishtark.in/" + ("en/" if en else "") + p, "price": "2", "priceCurrency": "INR",
               "availability": "https://schema.org/InStock", "validFrom": "2026-12-16T00:00:00+05:30", "priceValidUntil": "2026-12-22",
               "priceSpecification": {"@type": "UnitPriceSpecification", "price": "2", "priceCurrency": "INR", "referencePrice": {"@type": "UnitPriceSpecification", "price": str(v), "priceCurrency": "INR"}}}
              for p, e_, h, e2, v, *_ in REP]
    ld = {"@context": "https://schema.org", "@graph": [
        {"@type": "WebPage", "name": title, "description": desc, "url": url, "inLanguage": "en" if en else "hi-IN",
         "mainEntity": {"@type": "OfferCatalog", "name": T("2 साल वर्षगाँठ ऑफ़र", "2-year anniversary offer"), "itemListElement": offers}},
        {"@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in (FAQ_EN if en else FAQ_HI)]}]}
    s = s.replace("</head>", '<script type="application/ld+json">' + json.dumps(ld, ensure_ascii=False) + "</script>\n</head>", 1)
    i = s.index("<main"); j = s.index("</main>", i) + len("</main>")
    s = s[:i] + main_html(en) + s[j:]
    open(os.path.join(R, out), "w", encoding="utf-8").write(s)
    print("wrote", out)

build("vedasara-shiv-stotram.html", "offer.html", False)
build("en/shiv-kavach.html", "en/offer.html", True)
