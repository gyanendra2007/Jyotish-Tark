"""Rewrites the body of the Kaal Sarp article (hi, en): no fear, no famous-people claims, our own count of how often it forms. Run once: python3 tools/blog/kaalsarp.py"""
import re, os, json
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
AX = [(1, 7), (2, 8), (3, 9), (4, 10), (5, 11), (6, 12), (7, 1), (8, 2), (9, 3), (10, 4), (11, 5), (12, 6)]
NH = "अनंत,कुलिक,वासुकि,शंखपाल,पद्म,महापद्म,तक्षक,कर्कोटक,शंखचूड़,घातक,विषधर,शेषनाग".split(","); NE = "Anant,Kulik,Vasuki,Shankhpal,Padma,Mahapadma,Takshak,Karkotak,Shankhachud,Ghatak,Vishdhar,Sheshnag".split(",")
TH = "स्वयं और विवाह,धन और परिवार,भाई-बहन और भाग्य,घर और करियर,पढ़ाई, संतान और आय,काम, सेहत और ख़र्च".replace("पढ़ाई, संतान", "पढ़ाई/संतान").replace("काम, सेहत", "काम/सेहत").split(","); TE = "Self and marriage,Money and family,Siblings and fortune,Home and career,Studies/children and income,Work/health and expenses".split(",")
def table(h, N, T): return '<div style="overflow-x:auto;margin:0 0 1.5rem"><table style="width:100%;border-collapse:collapse"><thead><tr>' + "".join(f'<th style="text-align:left;padding:8px 10px;border-bottom:1px solid rgba(201,162,39,.4)">{x}</th>' for x in h) + "</tr></thead><tbody>" + "".join("<tr>" + "".join(f'<td style="padding:8px 10px;border-bottom:1px solid rgba(201,162,39,.25)">{x}</td>' for x in (f"<strong>{n}</strong>", a, b, T[i % 6])) + "</tr>" for i, (n, (a, b)) in enumerate(zip(N, AX))) + "</tbody></table></div>"
img = lambda f, a: f'<img class="blog-image inline-image" src="images/{f}" alt="{a}" loading="lazy" decoding="async">'
btn = lambda h, t: f'<p><a href="{h}" style="display:inline-flex;align-items:center;min-height:52px;padding:8px 22px;border-radius:8px;background:#7A1F1F!important;color:#fff!important;font-weight:600;text-decoration:none">{t}</a></p>'
ul = lambda a: '<ul class="list-disc pl-6 text-gray-300 space-y-2 mb-6">' + "".join(f"<li>{x}</li>" for x in a) + "</ul>"
FH = [("कालसर्प दोष कितने साल रहता है?", "जो इसे मानते हैं, उनके अनुसार असर मुख्य रूप से राहु या केतु की महादशा-अंतर्दशा में दिखता है। “42 साल तक जीवन रुका रहता है” जैसी बात किसी प्राचीन मुख्य ग्रंथ में नहीं मिलती।"),
 ("एक ग्रह बाहर हो तो क्या दोष बनता है?", "नहीं। सातों ग्रह एक ही तरफ़ होने चाहिए। एक भी बाहर हो तो कुछ लोग इसे “आंशिक” कहते हैं, पर अधिकतर इसे कालसर्प नहीं मानते।"),
 ("क्या इससे शादी नहीं होती या टूट जाती है?", "ऐसा कोई नियम नहीं है। विवाह के लिए सप्तम भाव, उसका स्वामी, शुक्र, गुरु और दशा देखी जाती है।"),
 ("क्या महँगी पूजा ज़रूरी है?", "नहीं। श्रद्धा से करना चाहें तो अपनी इच्छा से कीजिए। कोई डराकर या “आज ही करनी होगी” कहकर पैसे माँगे तो रुक जाइए।"),
 ("कैसे पता करें कि मेरी कुंडली में है या नहीं?", "जन्म तारीख़, समय और स्थान से हमारा मुफ़्त कैलकुलेटर बता देता है कि सभी ग्रह राहु-केतु के एक ओर हैं या नहीं, और कौन सा प्रकार बनता है।")]
FE = [("How long does Kaal Sarp Dosh last?", "Those who accept it say that its effect shows mainly in the mahadasha or antardasha of Rahu or Ketu. Claims such as “life stays blocked until 42” are not found in the main ancient texts."),
 ("Does it form if one planet is outside?", "No. All seven planets must be on one side. If even one is outside, some people call it “partial”, but most do not count it as Kaal Sarp."),
 ("Does it stop or break a marriage?", "There is no such rule. For marriage an astrologer looks at the seventh house, its lord, Venus, Jupiter and the dasha."),
 ("Is an expensive puja necessary?", "No. If you wish to do one out of faith, that is your choice. If someone frightens you or says it must be done today, stop and think."),
 ("How do I find out whether I have it?", "From your date, time and place of birth our free calculator tells you whether all planets are on one side of Rahu and Ketu, and which type it is.")]
HI = f'''<p><strong>कालसर्प दोष तब कहा जाता है जब कुंडली में सातों ग्रह राहु और केतु के एक ही तरफ़ आ जाएँ।</strong> यह न श्राप है, न सफलता की गारंटी। पुराने मुख्य ग्रंथों में इस नाम का योग मिलता भी नहीं है।</p>
        <p>इस लेख में पढ़िए यह कैसे बनता है, कितनी बार बनता है, इसके 12 प्रकार, और कौन से उपाय बिना ख़र्च के हो सकते हैं।</p>
        {btn("kaal-sarp-dosh-calculator.html", "अपनी कुंडली में मुफ़्त देखें")}
        <h2>कालसर्प दोष कैसे बनता है?</h2>
        <p>राहु और केतु ग्रह नहीं हैं। चंद्रमा का रास्ता जहाँ सूर्य के रास्ते को काटता है, वे दो बिंदु राहु और केतु कहलाते हैं और हमेशा आमने-सामने रहते हैं। इनसे कुंडली दो हिस्सों में बँट जाती है।</p>
        <p>सूर्य, चंद्र, मंगल, बुध, गुरु, शुक्र और शनि, सातों एक ही हिस्से में हों तो इसे कालसर्प योग या दोष कहते हैं।</p>
        <h2>यह कितनी बार बनता है? हमने गिनकर देखा</h2>
        <p>हमने 1950 से 2026 तक के हर दिन की ग्रह-स्थिति जाँची, कुल 28,124 दिन। इनमें से <strong>2,051 दिनों में सातों ग्रह राहु-केतु के एक ओर थे, यानी क़रीब 7.3%</strong>। मोटे तौर पर हर 14 में से 1 दिन।</p>
        {ul(["<strong>यह दुर्लभ नहीं है।</strong> करोड़ों लोगों की कुंडली में यह स्थिति होगी, और उनके जीवन एक जैसे नहीं हैं।", "<strong>यह बराबर नहीं बँटता।</strong> 1986 और 2004 में 80-80 दिन बना, जबकि 77 में से 35 सालों में एक भी दिन नहीं।"])}
        <p class="text-sm">गणना: हर दिन भारत में सुबह 11:30 बजे की स्थिति, राहु का माध्य (mean) स्थान। चंद्रमा दिन में खिसकता है, इसलिए सटीक समय से गिनती थोड़ी बदल सकती है।</p>
        <h2>क्या यह शास्त्रों में है?</h2>
        <p>“कालसर्प योग” नाम बृहत् पाराशर होरा शास्त्र, फलदीपिका या सारावली में इस रूप में नहीं मिलता। वहाँ “सर्प योग” है, पर वह अलग है: उसमें पाप ग्रह केंद्र भावों में होते हैं।</p>
        <p>कालसर्प की बात मुख्य रूप से पिछली सदी में फैली। आज कई ज्योतिषी इसे मानते हैं और कई नहीं मानते। इसलिए सिर्फ़ इसी से किसी का भविष्य तय करना ठीक नहीं।</p>
        <h2>कालसर्प दोष के 12 प्रकार</h2>
        <p>राहु जिस भाव में बैठा हो, उससे नाम तय होता है। आख़िरी खाने में वे विषय हैं जो उन दो भावों से जुड़े हैं। इसका मतलब यह नहीं कि वहाँ नुकसान ही होगा।</p>
        {table(["प्रकार", "राहु का भाव", "केतु का भाव", "जुड़े विषय"], NH, TH)}
        {img("kaalsarp-types.jpg", "कालसर्प दोष के प्रकार")}
        <h2>इसका असर देखना हो तो क्या देखें?</h2>
        {ul(["<strong>दशा:</strong> अभी राहु या केतु की महादशा या अंतर्दशा चल रही है या नहीं।", "<strong>राहु-केतु की राशि और उसका स्वामी:</strong> स्वामी मज़बूत हो तो फल सँभल जाता है।", "<strong>लग्न, चंद्र और उस विषय का भाव:</strong> शादी के लिए सप्तम, नौकरी के लिए दशम।", "<strong>बाक़ी योग:</strong> अच्छे योग इससे रद्द नहीं होते।"])}
        <p>अभी कौन सी दशा चल रही है, यह <a href="kundali-form.html">मुफ़्त जन्म कुंडली</a> में देख सकते हैं।</p>
        <h2>क्या बड़े लोगों की कुंडली में भी था?</h2>
        <p>कई लेखों में खिलाड़ियों, नेताओं और उद्योगपतियों के नाम गिनाए जाते हैं। उनमें से बहुतों का सही जन्म समय पक्का नहीं है, इसलिए हम यहाँ किसी का नाम नहीं ले रहे। ऊपर की गिनती से इतना साफ़ है कि यह स्थिति बहुत लोगों की कुंडली में है, सफल लोगों की भी और साधारण जीवन वालों की भी।</p>
        <h2>सरल उपाय, बिना डर और बिना बड़े ख़र्च के</h2>
        <p>ये परंपरा में बताए गए उपाय हैं। इन्हें श्रद्धा और मन की शांति के लिए कीजिए, नतीजे की गारंटी मानकर नहीं।</p>
        {ul(["<strong>शिव पूजा:</strong> सोमवार को शिवलिंग पर जल चढ़ाएँ और “ॐ नमः शिवाय” का जप करें।", "<strong>महामृत्युंजय मंत्र:</strong> रोज़ जितना सहज हो, एक माला भी काफ़ी है।", "<strong>नाग पंचमी:</strong> शिव मंदिर में पूजा। जीवित साँप को दूध पिलाना या पकड़ना नहीं, इससे साँप को नुकसान होता है।", "<strong>सेवा और दान:</strong> कुत्तों को रोटी, पक्षियों को दाना, ज़रूरतमंद को भोजन।"])}
        <p>परंपरा में नाग-नागिन का जोड़ा नदी में बहाने की बात भी आती है। नदी में धातु डालने के बजाय उसे मंदिर में अर्पित करना बेहतर है।</p>
        {img("kaalsarp-remedy.jpg", "शिव पूजा, कालसर्प दोष का सरल उपाय")}
        <h2>इन बातों पर तुरंत भरोसा न करें</h2>
        {ul(["“पूजा नहीं कराई तो अनहोनी होगी।”", "“आज ही करानी पड़ेगी, कल देर हो जाएगी।”", "पूरी कुंडली देखे बिना सिर्फ़ नाम सुनकर कालसर्प बता देना।"])}
        <h2>अक्सर पूछे जाने वाले सवाल</h2>
        {"".join(f"<h3>{a}</h3><p>{b}</p>" for a, b in FH)}
        <p>पहले <a href="kaal-sarp-dosh-calculator.html">मुफ़्त जाँच</a> कीजिए। उसके बाद भी मन में शंका रहे तो <a href="consultation.html">ज्योतिषी से बात</a> कर सकते हैं।</p>'''
EN = f'''<p><strong>Kaal Sarp Dosh is the name given when all seven planets in a birth chart fall on one side of Rahu and Ketu.</strong> It is neither a curse nor a promise of success. The main ancient texts do not even mention a yoga by this name.</p>
        <p>Here you can read how it forms, how often it forms, its 12 types, and which remedies cost nothing.</p>
        {btn("en/kaal-sarp-dosh-calculator.html", "Check your chart for free")}
        <h2>How does Kaal Sarp Dosh form?</h2>
        <p>Rahu and Ketu are not planets. They are the two points where the path of the Moon crosses the path of the Sun, and they always face each other. They divide the chart into two halves.</p>
        <p>When the Sun, Moon, Mars, Mercury, Jupiter, Venus and Saturn are all in the same half, it is called Kaal Sarp Yoga or Dosh.</p>
        <h2>How often does it form? We counted</h2>
        <p>We checked the planets for every day from 1950 to 2026, 28,124 days in all. <strong>On 2,051 of them all seven planets were on one side of Rahu and Ketu, about 7.3%</strong>. That is roughly 1 day in 14.</p>
        {ul(["<strong>It is not rare.</strong> Crores of people have it in their charts, and their lives are not alike.", "<strong>It is not spread evenly.</strong> It formed on 80 days each in 1986 and 2004, and on no day at all in 35 of the 77 years."])}
        <p class="text-sm">Method: positions at 11:30 am India time each day, with the mean position of Rahu. The Moon moves during the day, so the count can change a little with the exact time.</p>
        <h2>Is it in the scriptures?</h2>
        <p>The name “Kaal Sarp Yoga” is not found in this form in Brihat Parashara Hora Shastra, Phaladeepika or Saravali. They do have a “Sarpa Yoga”, but that is different: there the malefic planets are in the kendra houses.</p>
        <p>The idea of Kaal Sarp spread mainly in the last century. Many astrologers accept it today and many do not. So it is not right to judge anyone’s future from this alone.</p>
        <h2>The 12 types of Kaal Sarp Dosh</h2>
        <p>The name depends on the house where Rahu sits. The last column shows the subjects linked with those two houses. It does not mean that there will be loss there.</p>
        {table(["Type", "House of Rahu", "House of Ketu", "Linked subjects"], NE, TE)}
        {img("kaalsarp-types.jpg", "Types of Kaal Sarp Dosh")}
        <h2>What to look at to judge its effect</h2>
        {ul(["<strong>Dasha:</strong> whether a mahadasha or antardasha of Rahu or Ketu is running now.", "<strong>The sign of Rahu and Ketu and its lord:</strong> a strong lord steadies the result.", "<strong>The lagna, the Moon and the house of the subject:</strong> the seventh for marriage, the tenth for work.", "<strong>Other yogas:</strong> good yogas are not cancelled by it."])}
        <p>You can see which dasha is running now in your <a href="en/kundali-form.html">free birth chart</a>.</p>
        <h2>Did famous people have it?</h2>
        <p>Many articles list sportspeople, leaders and business owners. The exact birth time of many of them is not certain, so we do not name anyone here. The count above shows that a great many people have it, both successful people and people with ordinary lives.</p>
        <h2>Simple remedies, without fear or big expense</h2>
        <p>These come from tradition. Do them for faith and peace of mind, not as a guarantee of results.</p>
        {ul(["<strong>Worship of Shiva:</strong> offer water on a Shivling on Mondays and chant “Om Namah Shivaya”.", "<strong>Mahamrityunjaya mantra:</strong> as much as is easy each day; one mala is enough.", "<strong>Nag Panchami:</strong> worship at a Shiva temple. Do not feed milk to or catch live snakes, because it harms them.", "<strong>Service and giving:</strong> roti for dogs, grain for birds, food for someone in need."])}
        <p>Tradition also speaks of releasing a pair of metal snakes in a river. It is better to offer them at a temple than to put metal in the river.</p>
        {img("kaalsarp-remedy.jpg", "Worship of Shiva, a simple remedy for Kaal Sarp Dosh")}
        <h2>Do not trust these lines straight away</h2>
        {ul(["“Something terrible will happen without the puja.”", "“It must be done today, tomorrow will be too late.”", "Being told you have Kaal Sarp from your name alone, without your full chart."])}
        <h2>Frequently asked questions</h2>
        {"".join(f"<h3>{a}</h3><p>{b}</p>" for a, b in FE)}
        <p>Start with the <a href="en/kaal-sarp-dosh-calculator.html">free check</a>. If you still have doubts, you can <a href="en/consultation.html">talk to the astrologer</a>.</p>'''
M = {"": ("कालसर्प दोष क्या है? 12 प्रकार, पूरा सच और सरल उपाय", "कालसर्प दोष तब बनता है जब सातों ग्रह राहु-केतु के एक ओर हों। 28,124 दिनों की गिनती, 12 प्रकार, शास्त्र क्या कहते हैं और बिना ख़र्च के उपाय।", HI, FH, "अपडेट: 29 दिसंबर 2026", "6 मिनट"),
     "en/": ("What is Kaal Sarp Dosh? 12 types, the full truth and simple remedies", "Kaal Sarp Dosh forms when all seven planets are on one side of Rahu and Ketu. Our count over 28,124 days, the 12 types, what the texts say and remedies that cost nothing.", EN, FE, "Updated: 29 December 2026", "6 min read")}
for p, (T, D, B, F, up, mn) in M.items():
    f = p + "kaalsarp-dosha-remedies.html"; s = open(f, encoding="utf-8").read(); r = lambda a, b, n=1: re.subn(a, lambda m: b(m) if callable(b) else b, s, count=n, flags=re.S)
    for a, b in ((r"<title>[^<]*", f"<title>{T} | Jyotish Tark"), (r'(<meta name="description" content=")[^"]*', lambda m: m[1] + D), (r'(og:title" content=")[^"]*', lambda m: m[1] + T), (r'(og:description" content=")[^"]*', lambda m: m[1] + D), (r'("headline": ")[^"]*', lambda m: m[1] + T), (r'("dateModified": ")[^"]*', lambda m: m[1] + "2026-12-29"), (r'(<h1[^>]*>)[^<]*', lambda m: m[1] + T),
                 (r'(fa-calendar-alt mr-1"></i> )[^<]*', lambda m: m[1] + up), (r'(fa-clock mr-1"></i> )[^<]*', lambda m: m[1] + mn), (r'(<article class="article-content[^>]*>\s*(?:<div class="jt-health-note".*?</div>)?).*?(</article>)', lambda m: m[1] + "\n        " + B + "\n      " + m[2])):
        s, n = r(a, b); assert n == 1, (f, a)
    s = s.replace("content: '🐍'", "content: '✦'"); s = re.sub(r'<script type="application/ld\+json">\{"@context": "https://schema.org", "@type": "FAQPage".*?</script>\n', "", s, flags=re.S)
    s = s.replace("</head>", '<script type="application/ld+json">' + json.dumps({"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": a, "acceptedAnswer": {"@type": "Answer", "text": b}} for a, b in F]}, ensure_ascii=False) + "</script>\n</head>", 1)
    open(f, "w", encoding="utf-8").write(s); print(f, "ok")
