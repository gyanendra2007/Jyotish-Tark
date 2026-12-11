#!/usr/bin/env python3
"""12 Lagna (ascendant) guides + a hub page, Hindi and English.
Content is worked out from classical Parashari rules, not written by hand per sign:
  lagna lord, element, modality, Kalapurusha body part; functional benefics / yogakaraka / malefics / marakas
  from house lordships (lords of 1-5-9 good, of a kendra+trikona = yogakaraka, of 3-6-11 (and 8, unless lagna lord
  or Sun/Moon) hard, of 2-7 marakas); 10th house + its lord for work; 7th house + its lord for marriage; Badhaka;
  deity / day / colour / gem of the lagna lord (gem only after a consultation).
Template: anuradha-nakshatra.html (+ en/). Writes <slug>-lagna.html, en/<slug>-lagna.html, lagna.html, en/lagna.html,
and adds them to sitemap.xml.   usage: python3 tools/lagna-pages.py"""
import os, re, json, html
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = "https://jyotishtark.in/"

SIGNS = [  # slug, hi, en, lord, element, modality, body hi/en, traits hi/en
    ("mesh", "मेष", "Aries", "Mars", 0, 0, ("सिर और मस्तिष्क", "head and brain"), ("ऊर्जावान, सीधे-सपाट, पहल करने वाले; कभी-कभी जल्दबाज़", "energetic, direct and quick to start things; sometimes impatient")),
    ("vrishabh", "वृषभ", "Taurus", "Venus", 1, 1, ("चेहरा, गला और वाणी", "face, throat and voice"), ("स्थिर, व्यावहारिक, सुख-सुविधा और सुंदरता प्रिय; ज़िद्दी भी", "steady, practical, fond of comfort and beauty; can be stubborn")),
    ("mithun", "मिथुन", "Gemini", "Mercury", 2, 2, ("कंधे, भुजाएँ और श्वास", "shoulders, arms and breathing"), ("बातूनी, जिज्ञासु, तेज़ दिमाग़ वाले; मन जल्दी बदलता है", "talkative, curious and quick-witted; the mind changes fast")),
    ("kark", "कर्क", "Cancer", "Moon", 3, 0, ("छाती और हृदय-क्षेत्र", "chest and heart area"), ("भावुक, परिवार-प्रेमी, ख़्याल रखने वाले; मूड बदलता रहता है", "emotional, family-loving and caring; moods change")),
    ("singh", "सिंह", "Leo", "Sun", 0, 1, ("हृदय और पेट का ऊपरी भाग", "heart and upper stomach"), ("आत्मविश्वासी, उदार, नेतृत्व करने वाले; स्वाभिमानी", "confident, generous, born to lead; proud")),
    ("kanya", "कन्या", "Virgo", "Mercury", 1, 2, ("पेट और आँतें", "stomach and intestines"), ("विश्लेषण करने वाले, व्यवस्थित, सेवा-भावी; ज़रूरत से ज़्यादा आलोचक", "analytical, orderly and service-minded; can be over-critical")),
    ("tula", "तुला", "Libra", "Venus", 2, 0, ("कमर, गुर्दे और निचला पेट", "waist, kidneys and lower abdomen"), ("संतुलित, सामाजिक, न्यायप्रिय, कला-प्रेमी; निर्णय में देर", "balanced, social, fair-minded, artistic; slow to decide")),
    ("vrishchik", "वृश्चिक", "Scorpio", "Mars", 3, 1, ("गुप्तांग और उत्सर्जन तंत्र", "reproductive and excretory organs"), ("गहरे, दृढ़ निश्चयी, रहस्यमय; भावनाएँ अंदर रखते हैं", "intense, determined, private; keep feelings inside")),
    ("dhanu", "धनु", "Sagittarius", "Jupiter", 0, 2, ("कूल्हे और जाँघें", "hips and thighs"), ("आशावादी, धर्म-प्रिय, स्वतंत्र विचार वाले; स्पष्टवादी", "optimistic, dharmic, freedom-loving; outspoken")),
    ("makar", "मकर", "Capricorn", "Saturn", 1, 0, ("घुटने और हड्डियाँ", "knees and bones"), ("अनुशासित, महत्वाकांक्षी, धैर्यवान; थोड़े गंभीर", "disciplined, ambitious and patient; a little serious")),
    ("kumbh", "कुंभ", "Aquarius", "Saturn", 2, 1, ("पिंडलियाँ और टखने", "calves and ankles"), ("मानवतावादी, विचारशील, अलग सोच वाले; भावनाओं में दूरी", "humanitarian, thoughtful, unconventional; emotionally reserved")),
    ("meen", "मीन", "Pisces", "Jupiter", 3, 2, ("पैर और तलवे", "feet"), ("करुणामय, कल्पनाशील, आध्यात्मिक; व्यावहारिकता की कमी", "compassionate, imaginative, spiritual; less practical")),
]
LORD = ["Mars", "Venus", "Mercury", "Moon", "Sun", "Mercury", "Venus", "Mars", "Jupiter", "Saturn", "Saturn", "Jupiter"]
PH = {"Sun": "सूर्य", "Moon": "चंद्र", "Mars": "मंगल", "Mercury": "बुध", "Jupiter": "गुरु", "Venus": "शुक्र", "Saturn": "शनि"}
ELEM = [("अग्नि", "Fire"), ("पृथ्वी", "Earth"), ("वायु", "Air"), ("जल", "Water")]
MODE = [("चर", "Movable"), ("स्थिर", "Fixed"), ("द्विस्वभाव", "Dual")]
WORK = {"Sun": ("सरकारी सेवा, प्रशासन, नेतृत्व, चिकित्सा", "government service, administration, leadership, medicine"),
        "Moon": ("जन-संपर्क, होटल-खान-पान, नर्सिंग, जल व कृषि से जुड़े काम", "public dealing, hospitality and food, nursing, water and farming"),
        "Mars": ("इंजीनियरिंग, पुलिस-सेना, सर्जरी, खेल, भूमि-संपत्ति", "engineering, police and army, surgery, sports, land and property"),
        "Mercury": ("व्यापार, लेखा, लेखन, IT, संचार", "business, accounts, writing, IT, communication"),
        "Jupiter": ("अध्यापन, क़ानून, बैंकिंग-वित्त, सलाहकार, धर्म", "teaching, law, banking and finance, advisory work, religion"),
        "Venus": ("कला, फ़ैशन, मीडिया, सौंदर्य व विलासिता, होटल", "arts, fashion, media, beauty and luxury, hotels"),
        "Saturn": ("उद्योग, खनन-तेल, रियल एस्टेट, सेवा क्षेत्र, न्यायपालिका", "industry, mining and oil, real estate, service sector, judiciary")}
DEITY = {"Sun": ("सूर्य / शिव", "Surya / Shiva"), "Moon": ("शिव / पार्वती", "Shiva / Parvati"), "Mars": ("हनुमान / कार्तिकेय", "Hanuman / Kartikeya"), "Mercury": ("विष्णु / गणेश", "Vishnu / Ganesha"),
         "Jupiter": ("विष्णु / दत्तात्रेय", "Vishnu / Dattatreya"), "Venus": ("लक्ष्मी", "Lakshmi"), "Saturn": ("शनि / हनुमान", "Shani / Hanuman")}
DAY = {"Sun": ("रविवार", "Sunday"), "Moon": ("सोमवार", "Monday"), "Mars": ("मंगलवार", "Tuesday"), "Mercury": ("बुधवार", "Wednesday"), "Jupiter": ("गुरुवार", "Thursday"), "Venus": ("शुक्रवार", "Friday"), "Saturn": ("शनिवार", "Saturday")}
COLOR = {"Sun": ("लाल, केसरिया", "red, saffron"), "Moon": ("सफ़ेद, क्रीम", "white, cream"), "Mars": ("लाल", "red"), "Mercury": ("हरा", "green"), "Jupiter": ("पीला", "yellow"), "Venus": ("सफ़ेद, गुलाबी", "white, pink"), "Saturn": ("नीला, काला", "blue, black")}
GEM = {"Sun": ("माणिक्य", "ruby"), "Moon": ("मोती", "pearl"), "Mars": ("मूँगा", "red coral"), "Mercury": ("पन्ना", "emerald"), "Jupiter": ("पुखराज", "yellow sapphire"), "Venus": ("हीरा / ओपल", "diamond / opal"), "Saturn": ("नीलम", "blue sapphire")}
ORD_H = [None, "पहला", "दूसरा", "तीसरा", "चौथा", "पाँचवाँ", "छठा", "सातवाँ", "आठवाँ", "नौवाँ", "दसवाँ", "ग्यारहवाँ", "बारहवाँ"]
ordE = lambda h: str(h) + ("st" if h == 1 else "nd" if h == 2 else "rd" if h == 3 else "th")

def roles(i):
    lord_of = lambda h: LORD[(i + h - 1) % 12]
    owns = {p: [h for h in range(1, 13) if lord_of(h) == p] for p in PH}
    lag = lord_of(1); yk, good, bad, mar = [], [], [], []
    for p, o in owns.items():
        if p == lag: good.append(p); continue
        if any(h in (4, 7, 10) for h in o) and any(h in (5, 9) for h in o): yk.append(p); continue
        if any(h in (5, 9) for h in o): good.append(p); continue
        if any(h in (3, 6, 11) for h in o) or (8 in o and p not in ("Sun", "Moon")): bad.append(p); continue
        if any(h in (2, 7) for h in o): mar.append(p)
    return owns, lag, yk, good, bad, mar

def content(i, en):
    sl, hi, enn, lord, el, mo, body, tr = SIGNS[i]
    T = (lambda h, e: e) if en else (lambda h, e: h)
    pn = (lambda p: p) if en else (lambda p: PH[p])
    nm = enn if en else hi
    owns, lag, yk, good, bad, mar = roles(i)
    s10, s7 = (i + 9) % 12, (i + 6) % 12
    l10, l7 = LORD[s10], LORD[s7]
    bh = 11 if mo == 0 else 9 if mo == 1 else 7; bl = LORD[(i + bh - 1) % 12]
    k = 1 if en else 0
    lst = lambda a: ", ".join(pn(p) + T(" (भाव " + ", ".join(map(str, owns[p])) + ")", " (lord of " + ", ".join(map(str, owns[p])) + ")") for p in a) if a else T("कोई नहीं", "none")
    sign_n = lambda s: SIGNS[s][2] if en else SIGNS[s][1]
    secs = [
        (T("स्वभाव व व्यक्तित्व", "Nature and personality"),
         T(f"<p>{hi} लग्न वाले लोग आम तौर पर <b>{tr[0]}</b> होते हैं। यह {ELEM[el][0]} तत्व की {MODE[mo][0]} राशि है और इसका स्वामी <b>{PH[lord]}</b> है — इसलिए लग्नेश {PH[lord]} की कुंडली में स्थिति पूरे जीवन की दिशा तय करती है।</p>",
           f"<p>People with {enn} rising are usually <b>{tr[1]}</b>. It is a {MODE[mo][1].lower()} {ELEM[el][1].lower()} sign ruled by <b>{lord}</b> — so where {lord} sits in the chart shapes the direction of the whole life.</p>")),
        (T("शुभ, योगकारक और कठिन ग्रह", "Good, yogakaraka and difficult planets"),
         T("<p>भावों के स्वामित्व से (पाराशरी नियम):</p>", "<p>From house lordships (Parashari rules):</p>") + "<ul>" +
         (f"<li><b>{T('योगकारक', 'Yogakaraka')}</b>: {lst(yk)} — {T('केंद्र और त्रिकोण दोनों का स्वामी; इसकी दशा अक्सर उन्नति देती है।', 'rules both a kendra and a trikona; its period often brings progress.')}</li>" if yk else "") +
         f"<li><b>{T('शुभ (कारक)', 'Benefics')}</b>: {lst(good)}</li><li><b>{T('कठिन भावों के स्वामी', 'Lords of hard houses')}</b>: {lst(bad)}</li><li><b>{T('मारक', 'Marakas')}</b>: {lst(mar)} — {T('दूसरे/सातवें भाव के स्वामी; इनकी दशा में सेहत का ध्यान रखें।', 'lords of the 2nd/7th; look after health in their periods.')}</li></ul>" +
         T("<p class=\"jc-note\">यह सामान्य नियम है — असली फल ग्रह की राशि, बल, दृष्टि और दशा से बदलता है।</p>", "<p class=\"jc-note\">This is the general rule — actual results change with each planet’s sign, strength, aspects and dasha.</p>")),
        (T("करियर", "Career"),
         T(f"<p>दशम भाव (कर्म) में <b>{SIGNS[s10][1]}</b> राशि आती है, जिसका स्वामी <b>{PH[l10]}</b> है। इसलिए {PH[l10]} से जुड़े क्षेत्र — <b>{WORK[l10][0]}</b> — अक्सर अनुकूल रहते हैं। {PH[l10]} कुंडली के किस भाव में है, उससे काम का क्षेत्र और साफ़ होता है।</p>",
           f"<p>The 10th house (work) falls in <b>{SIGNS[s10][2]}</b>, ruled by <b>{l10}</b>. So fields linked to {l10} — <b>{WORK[l10][1]}</b> — are often favourable. The house where {l10} sits in your chart narrows the field further.</p>")),
        (T("विवाह व जीवनसाथी", "Marriage and spouse"),
         T(f"<p>सप्तम भाव में <b>{SIGNS[s7][1]}</b> राशि है (स्वामी <b>{PH[l7]}</b>) — जीवनसाथी के स्वभाव में अक्सर <b>{SIGNS[s7][7][0]}</b> जैसी बातें दिखती हैं। विवाह का समय सप्तमेश {PH[l7]}, शुक्र/गुरु और दशा से देखा जाता है।</p>",
           f"<p>The 7th house is <b>{SIGNS[s7][2]}</b> (ruled by <b>{l7}</b>) — the spouse often shows traits such as being <b>{SIGNS[s7][7][1]}</b>. The timing of marriage is read from the 7th lord {l7}, Venus/Jupiter and the dasha.</p>")),
        (T("स्वास्थ्य", "Health"),
         T(f"<p>कालपुरुष में {hi} राशि <b>{body[0]}</b> से जुड़ी है — इन अंगों की देखभाल और नियमित दिनचर्या रखें। लग्नेश {PH[lord]} और छठा भाव कमज़ोर हो तो अधिक सावधानी। स्वास्थ्य की कोई भी चिंता हो तो डॉक्टर से ही सलाह लें।</p>",
           f"<p>In the Kalapurusha, {enn} is linked to the <b>{body[1]}</b> — care for these and keep a regular routine. Take more care if the ascendant lord {lord} or the 6th house is weak. For any health worry, see a doctor.</p>")),
        (T("बाधक ग्रह", "Badhaka planet"),
         T(f"<p>{MODE[mo][0]} राशि होने से {hi} लग्न के लिए {ORD_H[bh]} भाव बाधक है — उसका स्वामी <b>{PH[bl]}</b>। इसकी दशा में रुकावटें आएँ तो काम शुरू करने से पहले गणेश पूजा और कुलदेवता का स्मरण परंपरागत उपाय है।</p>",
           f"<p>Being a {MODE[mo][1].lower()} sign, the {ordE(bh)} house is the obstructing (badhaka) house for {enn} rising — ruled by <b>{bl}</b>. If its period brings obstacles, worship Ganesha and remember the family deity before starting things (traditional remedy).</p>")),
        (T("शुभ दिन, रंग, आराध्य और रत्न", "Lucky day, colour, deity and gemstone"),
         f"<table class=\"jc-tbl\"><tbody><tr><th>{T('लग्नेश', 'Ascendant lord')}</th><td>{pn(lord)}</td></tr><tr><th>{T('शुभ दिन', 'Day')}</th><td>{DAY[lord][k]}</td></tr><tr><th>{T('शुभ रंग', 'Colour')}</th><td>{COLOR[lord][k]}</td></tr><tr><th>{T('आराध्य', 'Deity')}</th><td>{DEITY[lord][k]}</td></tr><tr><th>{T('लग्नेश का रत्न', 'Gem of the ascendant lord')}</th><td>{GEM[lord][k]} — {T('केवल पूरी कुंडली देखकर, परामर्श के बाद', 'only after a full chart check and consultation')}</td></tr></tbody></table>"),
    ]
    other = "".join(f'<a href="{"en/" if en else ""}{SIGNS[j][0]}-lagna.html">{sign_n(j)}</a>' for j in range(12) if j != i)
    body_html = (f'<section class="jc-hero"><div class="jc-wrap"><nav class="jc-crumb" aria-label="Breadcrumb"><a href="{"en/" if en else ""}index.html">{T("होम", "Home")}</a> / <a href="{"en/" if en else ""}lagna.html">{T("12 लग्न", "12 Ascendants")}</a> / {T(hi + " लग्न", enn + " Ascendant")}</nav>'
                 f'<h1>{T(hi + " लग्न", enn + " Ascendant (" + hi + " Lagna)")}</h1><p>{T(f"स्वामी {PH[lord]} · {ELEM[el][0]} तत्व · {MODE[mo][0]} राशि — स्वभाव, करियर, विवाह, स्वास्थ्य और उपाय।", f"Ruled by {lord} · {ELEM[el][1]} · {MODE[mo][1]} — nature, career, marriage, health and remedies.")}</p></div></section>'
                 f'<div class="jc-wrap"><div class="jc-card"><div class="sx-kv"><span>{T("स्वामी", "Lord")}: {pn(lord)}</span><span>{T("तत्व", "Element")}: {ELEM[el][k]}</span><span>{T("प्रकृति", "Quality")}: {MODE[mo][k]}</span><span>{T("योगकारक", "Yogakaraka")}: {", ".join(pn(p) for p in yk) or T("नहीं", "none")}</span><span>{T("दशम स्वामी", "10th lord")}: {pn(l10)}</span><span>{T("सप्तम स्वामी", "7th lord")}: {pn(l7)}</span></div>'
                 f'<p>{T("लग्न वह राशि है जो जन्म के समय पूर्व दिशा में उदय हो रही थी — यह आपकी चंद्र राशि से अलग हो सकती है। अपना लग्न जानने के लिए जन्म समय और स्थान चाहिए।", "The ascendant (lagna) is the sign rising in the east at the moment of birth — it can differ from your Moon sign. You need the birth time and place to find it.")}</p>'
                 f'<a class="jc-btn" href="{"en/" if en else ""}kundali-form.html">{T("मुफ़्त कुंडली से अपना लग्न जानें →", "Find your ascendant with a free kundali →")}</a></div>' +
                 "".join(f'<div class="jc-sec"><h2>{t}</h2>{b}</div>' for t, b in secs) +
                 f'<div class="jc-sec"><h2>{T("अपनी कुंडली पर सवाल?", "A question about your chart?")}</h2><p>{T("यह लग्न का सामान्य फल है। आपकी पूरी कुंडली — ग्रहों की राशि, दशा और गोचर — देखकर ही सटीक बात कही जा सकती है।", "This is the general picture for the ascendant. A precise reading needs your whole chart — signs, dasha and transits.")}</p>'
                 f'<p><a class="jc-btn" href="{"en/" if en else ""}sampurna-kundali.html">{T("सम्पूर्ण कुंडली (35+ पेज) — ₹1,101", "Full Kundali report (35+ pages) — ₹1,101")}</a> <a class="jc-btn" href="{"en/" if en else ""}consultation.html">{T("ज्योतिषी से बात — पहली 5 मिनट मुफ़्त", "Talk to the astrologer — first 5 minutes free")}</a></p></div>'
                 f'<div class="jc-sec"><h2>{T("बाकी 11 लग्न", "The other 11 ascendants")}</h2><p class="sx-links" style="display:flex;flex-wrap:wrap;gap:8px 14px">{other}</p></div>'
                 f'<p class="jc-note" style="margin:18px 0 28px">{T("लेखक: <a href=\"about.html\">ज्योतिषी ज्ञानेन्द्र सिंह तोमर</a>, ज्योतिष तर्क, लखनऊ। ज्योतिष मार्गदर्शन है, गारंटी नहीं — किसी एक योग से पूरी कुंडली का फल तय नहीं होता।", "Author: <a href=\"en/about.html\">Astrologer Gyanendra Singh Tomar</a>, Jyotish Tark, Lucknow. Astrology is guidance, not a guarantee — no single factor decides a whole chart.")}</p></div>')
    title = T(f"{hi} लग्न ({enn} Ascendant) — स्वभाव, करियर, विवाह, शुभ-अशुभ ग्रह और उपाय | Jyotish Tark", f"{enn} Ascendant ({hi} Lagna) — nature, career, marriage, good and bad planets | Jyotish Tark")
    desc = T(f"{hi} लग्न: स्वामी {PH[lord]}, योगकारक {', '.join(PH[p] for p in yk) or 'नहीं'}, दशमेश {PH[l10]}, सप्तमेश {PH[l7]}। स्वभाव, करियर, विवाह, स्वास्थ्य, बाधक ग्रह, शुभ रंग-दिन और उपाय — पाराशरी नियमों से।",
             f"{enn} ascendant: ruled by {lord}, yogakaraka {', '.join(yk) or 'none'}, 10th lord {l10}, 7th lord {l7}. Nature, career, marriage, health, badhaka planet, lucky day and colour — by Parashari rules.")
    faq = [(T(f"{hi} लग्न का स्वामी कौन है?", f"Who rules the {enn} ascendant?"), T(f"{hi} लग्न का स्वामी {PH[lord]} है।", f"{lord} rules the {enn} ascendant.")),
           (T(f"{hi} लग्न के लिए योगकारक ग्रह कौन है?", f"Which planet is yogakaraka for {enn} rising?"), T(f"{', '.join(PH[p] for p in yk)} — यह केंद्र और त्रिकोण दोनों का स्वामी है।" if yk else f"{hi} लग्न के लिए कोई एक ग्रह केंद्र और त्रिकोण दोनों का स्वामी नहीं है; लग्नेश और पंचमेश-नवमेश शुभ माने जाते हैं।", f"{', '.join(yk)} — it rules both a kendra and a trikona." if yk else f"No single planet rules both a kendra and a trikona for {enn} rising; the ascendant lord and the 5th and 9th lords are the benefics.")),
           (T(f"{hi} लग्न के लिए कौन-सा करियर अच्छा है?", f"Which careers suit {enn} rising?"), T(f"दशमेश {PH[l10]} के क्षेत्र — {WORK[l10][0]} — अक्सर अनुकूल रहते हैं; सटीक दिशा पूरी कुंडली से।", f"Fields of the 10th lord {l10} — {WORK[l10][1]} — are often favourable; the exact direction comes from the full chart."))]
    return title, desc, body_html, faq

def page(tpl, slug, title, desc, main, faq, en, alt_hi, alt_en, crumbs):
    s = tpl
    s = re.sub(r"<title>.*?</title>", "<title>" + html.escape(title, False) + "</title>", s, count=1, flags=re.S)
    s = re.sub(r'<meta name="description" content="[^"]*">', '<meta name="description" content="' + html.escape(desc) + '">', s, count=1)
    s = re.sub(r'<meta name="keywords" content="[^"]*">', '<meta name="keywords" content="' + html.escape(title.split(" — ")[0]) + '">', s, count=1)
    s = re.sub(r'<link rel="alternate" hreflang="hi" href="[^"]*">', f'<link rel="alternate" hreflang="hi" href="{SITE}{alt_hi}">', s, count=1)
    s = re.sub(r'<link rel="alternate" hreflang="en" href="[^"]*">', f'<link rel="alternate" hreflang="en" href="{SITE}{alt_en}">', s, count=1)
    s = re.sub(r'<link rel="alternate" hreflang="x-default" href="[^"]*">', f'<link rel="alternate" hreflang="x-default" href="{SITE}{alt_hi}">', s, count=1)
    me = alt_en if en else alt_hi
    s = re.sub(r'<link rel="canonical" href="[^"]*">', f'<link rel="canonical" href="{SITE}{me}">', s, count=1)
    s = re.sub(r'<meta property="og:title" content="[^"]*">', '<meta property="og:title" content="' + html.escape(title) + '">', s, count=1)
    s = re.sub(r'<meta property="og:description" content="[^"]*">', '<meta property="og:description" content="' + html.escape(desc) + '">', s, count=1)
    s = re.sub(r'<meta property="og:url" content="[^"]*">', f'<meta property="og:url" content="{SITE}{me}">', s, count=1)
    s = re.sub(r'<meta name="twitter:title" content="[^"]*">', '<meta name="twitter:title" content="' + html.escape(title) + '">', s)
    s = re.sub(r'<meta name="twitter:description" content="[^"]*">', '<meta name="twitter:description" content="' + html.escape(desc) + '">', s)
    ld = {"@context": "https://schema.org", "@graph": [
        {"@type": "Article", "headline": title.split(" | ")[0], "description": desc, "inLanguage": "en" if en else "hi", "mainEntityOfPage": SITE + me,
         "author": {"@type": "Person", "name": "Gyanendra Singh Tomar"}, "publisher": {"@type": "Organization", "name": "Jyotish Tark", "logo": {"@type": "ImageObject", "url": SITE + "logo.png"}}, "dateModified": "2026-12-12"},
        {"@type": "BreadcrumbList", "itemListElement": [{"@type": "ListItem", "position": n + 1, "name": c[0], "item": SITE + c[1]} for n, c in enumerate(crumbs)]}]
        + ([{"@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in faq]}] if faq else [])}
    s = re.sub(r'<script type="application/ld\+json">.*?</script>', lambda m: '<script type="application/ld+json">' + json.dumps(ld, ensure_ascii=False) + '</script>', s, count=1, flags=re.S)
    a = s.index('<main'); a = s.index('>', a) + 1; b = s.index('</main>')
    s = s[:a] + "\n" + main + "\n" + s[b:]
    return s

def hub(en):
    T = (lambda h, e: e) if en else (lambda h, e: h)
    cards = "".join(f'<a class="jc-card" style="display:block;text-decoration:none" href="{"en/" if en else ""}{sl}-lagna.html"><b style="font-size:1.15rem;color:#7A1F1F">{T(hi + " लग्न", enn)}</b><br><small>{T("स्वामी " + PH[lo], "ruled by " + lo)} · {T("योगकारक: " + (", ".join(PH[p] for p in roles(i)[2]) or "—"), "yogakaraka: " + (", ".join(roles(i)[2]) or "—"))}</small></a>' for i, (sl, hi, enn, lo, *_rest) in enumerate(SIGNS))
    main = (f'<section class="jc-hero"><div class="jc-wrap"><nav class="jc-crumb" aria-label="Breadcrumb"><a href="{"en/" if en else ""}index.html">{T("होम", "Home")}</a> / {T("12 लग्न", "12 Ascendants")}</nav><h1>{T("12 लग्न — हर लग्न का स्वभाव, करियर और विवाह", "The 12 ascendants — nature, career and marriage")}</h1>'
            f'<p>{T("लग्न (Ascendant) कुंडली का सबसे ज़रूरी बिंदु है — पहला भाव, जिससे बाकी 11 भाव गिने जाते हैं। अपना लग्न चुनें:", "The ascendant is the most important point of the chart — the 1st house, from which the other 11 are counted. Choose yours:")}</p></div></section>'
            f'<div class="jc-wrap"><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:12px;margin:18px 0">{cards}</div>'
            f'<div class="jc-card"><p>{T("अपना लग्न नहीं पता? जन्म तिथि, समय और स्थान से मुफ़्त कुंडली बनाएँ — लग्न सबसे ऊपर दिखेगा।", "Don’t know your ascendant? Make a free kundali with your date, time and place of birth — the ascendant shows at the top.")}</p><a class="jc-btn" href="{"en/" if en else ""}kundali-form.html">{T("मुफ़्त कुंडली →", "Free kundali →")}</a></div></div>')
    return T("12 लग्न — हर लग्न का स्वभाव, करियर, विवाह और शुभ ग्रह | Jyotish Tark", "The 12 Ascendants (Lagna) — nature, career, marriage, good planets | Jyotish Tark"), \
        T("मेष से मीन तक 12 लग्न: स्वामी, योगकारक ग्रह, करियर, विवाह, स्वास्थ्य और उपाय — पाराशरी नियमों से।", "All 12 ascendants from Aries to Pisces: ruler, yogakaraka, career, marriage, health and remedies — by Parashari rules."), main

if __name__ == "__main__":
    tpl = {False: open(os.path.join(ROOT, "anuradha-nakshatra.html"), encoding="utf-8").read(), True: open(os.path.join(ROOT, "en", "anuradha-nakshatra.html"), encoding="utf-8").read()}
    urls = []
    for en in (False, True):
        for i, sg in enumerate(SIGNS):
            sl = sg[0] + "-lagna.html"; t, d, m, f = content(i, en)
            crumbs = [("Home" if en else "होम", "en/" if en else ""), ("12 Ascendants" if en else "12 लग्न", ("en/" if en else "") + "lagna.html"), (t.split(" — ")[0], ("en/" if en else "") + sl)]
            open(os.path.join(ROOT, "en" if en else "", sl), "w", encoding="utf-8").write(page(tpl[en], sl, t, d, m, f, en, sl, "en/" + sl, crumbs)); urls.append(("en/" if en else "") + sl)
        t, d, m = hub(en)
        open(os.path.join(ROOT, "en" if en else "", "lagna.html"), "w", encoding="utf-8").write(page(tpl[en], "lagna.html", t, d, m, [], en, "lagna.html", "en/lagna.html", [("Home" if en else "होम", "en/" if en else ""), (t.split(" — ")[0], ("en/" if en else "") + "lagna.html")])); urls.append(("en/" if en else "") + "lagna.html")
    sm = os.path.join(ROOT, "sitemap.xml"); s = open(sm, encoding="utf-8").read()
    add = "".join(f"  <url><loc>{SITE}{u}</loc><lastmod>2026-12-12</lastmod></url>\n" for u in urls if f"<loc>{SITE}{u}</loc>" not in s)
    if add: s = s.replace("</urlset>", add + "</urlset>"); open(sm, "w", encoding="utf-8").write(s)
    print("pages", len(urls))
