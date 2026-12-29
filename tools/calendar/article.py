"""Article panchang-calendar-kaise-banwaye.html, made in the shell of prashna-kundali-kya-hai.html. Run: python3 tools/calendar/article.py"""
import re, os, json
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
S = "panchang-calendar-kaise-banwaye"; T = "2027 पंचांग कैलेंडर कैसे बनवाएँ? दुकान के नाम वाला कैलेंडर सस्ते में"
D = "दुकान के नाम वाला 2027 पंचांग कैलेंडर कैसे बनवाएँ, कितना ख़र्च आता है और सस्ते में कैसे छपवाएँ। 4 तरीक़े, छपाई के दाम, प्रिंटर से पूछने की बातें और 10 डिज़ाइन की मुफ़्त PDF।"
L = lambda u, t: f'<a href="{u}" target="_blank" rel="noopener">{t}</a>'
SIV, KON = "https://sivakasioffsetprinting.com/guides/printing-cost-india/", "https://konceptprints.com/blog/wall-calendar-sizes"
PDF = "samples/dukaan-calendar-2027-designs.pdf"; PG = "dukaan-calendar-2027.html"
def tb(h, rows): return '<div style="overflow-x:auto" class="my-6"><table class="ank-t" style="width:100%;border-collapse:collapse;font-size:.95rem"><thead><tr>' + "".join(f'<th style="text-align:left">{x}</th>' for x in h) + "</tr></thead><tbody>" + "".join("<tr>" + "".join(f"<td>{'<strong>' + c + '</strong>' if not i else c}</td>" for i, c in enumerate(r)) + "</tr>" for r in rows) + "</tbody></table></div>"
ul = lambda a: '<ul class="list-disc pl-6 space-y-2 mb-6">' + "".join(f"<li>{x}</li>" for x in a) + "</ul>"
ol = lambda a: '<ol class="list-decimal pl-6 space-y-2 mb-6">' + "".join(f"<li>{x}</li>" for x in a) + "</ol>"
FAQ = [("सबसे सस्ता कैलेंडर कौन सा पड़ता है?", "एक पन्ने वाला, जिसमें पूरा साल एक ही शीट पर हो। इसमें काग़ज़, छपाई और बाइंडिंग तीनों कम लगते हैं।"),
 ("कम से कम कितनी प्रतियाँ छपती हैं?", "डिजिटल छपाई में 100 या उससे भी कम हो जाती हैं। ऑफ़सेट में कई प्रेस 500 से कम नहीं लेते। अपने प्रिंटर से पूछ लें।"),
 ("क्या मैं Canva में ख़ुद पंचांग कैलेंडर बना सकता हूँ?", "हाँ, डिज़ाइन बन जाएगा। पर हर दिन की तिथि, व्रत और त्योहार आपको ख़ुद भरने और जाँचने होंगे। 365 दिन में एक ग़लत व्रत भी ग्राहक पकड़ लेता है।"),
 ("₹499 में क्या मिलता है?", "आपकी दुकान के नाम, पते और फ़ोन के साथ एक डिज़ाइन की पूरी PDF, जितनी चाहें उतनी प्रतियाँ छपवाने के लिए। छपाई इसमें शामिल नहीं है।"),
 ("PDF कितनी देर में मिलती है?", "पेज पर UPI से भुगतान करें तो पुष्टि होते ही PDF वहीं खुल जाती है। WhatsApp पर ऑर्डर करें तो भुगतान के बाद उसी बातचीत में भेजी जाती है।"),
 ("क्या भुगतान से पहले पूरा कैलेंडर देख सकते हैं?", "हाँ। अपने नाम के साथ हर पन्ने का नमूना मुफ़्त दिखता है। उस पर “नमूना” लिखा होता है, ख़रीदी हुई PDF पर नहीं।"),
 ("कैलेंडर में तिथि किस शहर की है?", "हमारे कैलेंडर में लखनऊ के सूर्योदय के समय की। उत्तर भारत में तिथि लगभग एक ही रहती है, कभी-कभी एक दिन का अंतर हो सकता है।")]
pics = '<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;max-width:560px" class="my-6">' + "".join(f'<a href="{PDF}" target="_blank" rel="noopener"><img src="images/calendar/pdf-{i}.webp" width="460" height="651" loading="lazy" decoding="async" alt="{a}" style="width:100%;height:auto;border-radius:8px;border:1px solid rgba(201,162,39,.4)"></a>' for i, a in ((1, "दुकान के 2027 पंचांग कैलेंडर की PDF का पहला पन्ना"), (2, "पारंपरिक पंचांग और झरोखा डिज़ाइन"), (3, "एक पन्ने में साल और टेबल कैलेंडर"), (4, "एक डिज़ाइन छह रंगों में"))) + "</div>"
btn = lambda h, t, x="": f'<p><a class="pc-b" href="{h}"{x}>{t}</a></p>'
BODY = f'''<style>.ank-t td,.ank-t th{{padding:8px 10px;border-bottom:1px solid rgba(201,162,39,.25);vertical-align:top}}.article-content a.pc-b{{display:inline-flex;align-items:center;justify-content:center;min-height:52px;padding:8px 22px;border-radius:8px;background:#7A1F1F!important;color:#fff!important;font-weight:600;text-decoration:none;text-align:center}}.article-content a.pc-b:focus-visible{{outline:3px solid #B8892B;outline-offset:2px}}</style>
        <p>अपनी दुकान के नाम का पंचांग कैलेंडर बनवाने में दो ख़र्च होते हैं: <strong>डिज़ाइन</strong> और <strong>छपाई</strong>। डिज़ाइन की तैयार PDF ले लें और एक पन्ने वाला या कम पन्नों का कैलेंडर छपवाएँ, तो यह काम काफ़ी सस्ते में हो जाता है।</p>
        <p>इस लेख में चारों तरीक़े, छपाई के असली दाम और पैसे बचाने की बातें हैं। 10 डिज़ाइन की PDF भी यहीं मुफ़्त देख सकते हैं।</p>
        {btn(PDF, "10 डिज़ाइन की PDF देखें (मुफ़्त)", ' target="_blank" rel="noopener"')}
        <h2>पंचांग कैलेंडर बनवाने के 4 तरीक़े</h2>
        {ol(["<strong>बना-बनाया कैलेंडर, नीचे अपना नाम</strong><br>अच्छी बात: जल्दी मिलता है, थोक में सस्ता।<br>ध्यान रखें: वही कैलेंडर बग़ल की दुकान का भी हो सकता है; नाम छोटी पट्टी में आता है।", "<strong>प्रिंटर या डिज़ाइनर से नया डिज़ाइन</strong><br>अच्छी बात: पूरा आपके हिसाब से।<br>ध्यान रखें: डिज़ाइन का ख़र्च अलग; तिथि और त्योहार कौन जाँचेगा, यह पहले तय करें।", "<strong>ख़ुद बनाना (जैसे Canva में)</strong><br>अच्छी बात: डिज़ाइन मुफ़्त या बहुत सस्ता।<br>ध्यान रखें: 365 दिन की तिथि, व्रत और त्योहार ख़ुद भरने पड़ते हैं।", "<strong>तैयार पंचांग PDF, अपने नाम के साथ</strong><br>अच्छी बात: तिथि और त्योहार पहले से भरे; छपाई कहीं भी।<br>ध्यान रखें: छपाई अलग से करानी होती है।"])}
        <p>चौथा तरीक़ा हम भी देते हैं, इसलिए हमारी बात को उसी नज़र से पढ़िए। नीचे की बचत वाली बातें हर तरीक़े में काम आएँगी।</p>
        <h2>तैयार कैलेंडर ऐसा दिखता है</h2>
        <p>यह हमारे “पारंपरिक पंचांग” डिज़ाइन का मुखपृष्ठ और जनवरी का पन्ना है। दुकान का नाम और पता सिर्फ़ दिखाने के लिए हैं, यहाँ आपका नाम आएगा।</p>
        <figure class="my-6"><img src="images/calendar/taiyar-namuna.webp" width="1200" height="843" loading="lazy" decoding="async" alt="दुकान के नाम, पते और फ़ोन वाला 2027 पंचांग कैलेंडर: मुखपृष्ठ और जनवरी का पन्ना" style="width:100%;height:auto;border-radius:8px;border:1px solid rgba(201,162,39,.4)"></figure>
        <h2>दुकान के पंचांग कैलेंडर में क्या-क्या होना चाहिए?</h2>
        {ul(["<strong>दुकान की पहचान:</strong> नाम, पता और फ़ोन हर पन्ने पर; चाहें तो लोगो और एक छोटी लाइन", "<strong>रोज़ की तिथि:</strong> नक्षत्र भी हो तो पंचांग देखने वाले ग्राहक के काम आता है", "<strong>व्रत और त्योहार:</strong> एकादशी, प्रदोष, पूर्णिमा और अमावस्या", "<strong>छुट्टियाँ:</strong> केंद्र सरकार के अवकाश", "<strong>शुभ मुहूर्त:</strong> विवाह और गृह प्रवेश की तारीख़ें"])}
        <p>हमारे 9 डिज़ाइन में यह सब है, नक्षत्र उनमें से कुछ में। “एक पन्ने में साल” में जगह कम होती है, इसलिए उसमें सिर्फ़ तारीख़ें और त्योहार आते हैं।</p>
        <h2>किन दुकानों के लिए अच्छा रहता है?</h2>
        <p>जहाँ ग्राहक बार-बार आते हैं: किराना, मिठाई, कपड़े, ज्वैलरी, मेडिकल, मोबाइल, स्टेशनरी, सर्विस सेंटर और दफ़्तर। पूजा सामग्री की दुकान और मंदिर समिति के लिए भी पंचांग वाला कैलेंडर सीधा काम का है।</p>
        <h2>10 डिज़ाइन की PDF</h2>
        <p>इस PDF में हमारे सभी 10 डिज़ाइन हैं: पारंपरिक पंचांग, फ़ोटो वाला झरोखा, दूर से दिखने वाले बड़े अंक, एक पन्ने में पूरा साल, टेबल कैलेंडर और बाक़ी। हर डिज़ाइन 6 रंगों में बनता है। तस्वीर दबाकर पूरी PDF खोलिए।</p>
        {pics}
        <h2>दुकान के नाम का कैलेंडर कैसे बनवाएँ: 5 क़दम</h2>
        {ol([f'<strong>मुफ़्त नमूना बनाइए।</strong> <a href="{PG}">दुकान के कैलेंडर वाले पेज</a> पर दुकान का नाम लिखिए। हर डिज़ाइन पर आपका नाम तुरंत दिखने लगता है।', "<strong>डिज़ाइन, रंग और साइज़ चुनिए।</strong> छोटी दुकान या काउंटर के लिए A4 या टेबल वाला, दीवार के लिए 12×18 या 15×20 इंच ठीक रहता है।", "<strong>छपाई का दाम पूछ लीजिए।</strong> PDF लेने से पहले ही अपने शहर के दो-तीन प्रिंटरों से पूछें। पूछने का तैयार संदेश नीचे है।", "<strong>PDF लीजिए।</strong> WhatsApp पर ऑर्डर करें या पेज पर ही भुगतान करें। PDF ₹499 की है, प्रतियाँ कितनी भी हों।", "<strong>पहले एक प्रति छपवाइए।</strong> नाम, फ़ोन नंबर और रंग देखकर ही बाक़ी छपवाएँ।"])}
        {btn(PG, "अपने नाम का मुफ़्त नमूना देखें")}
        <h2>छपाई में कितना ख़र्च आता है?</h2>
        <p>दाम शहर, काग़ज़ और गिनती से बदलते हैं। दो प्रिंटरों की वेबसाइट पर 29 दिसंबर 2026 को <strong>एक प्रति</strong> के ये दाम लिखे थे, GST अलग:</p>
        {tb(["कैलेंडर", "500 प्रतियाँ", "1,000 प्रतियाँ"], [["12×18 इंच, 3 शीट", "₹26.50", "₹18"], ["11×17 इंच, 3 शीट", "₹22 से 36", "₹16 से 27"], ["15×20 इंच, 12 शीट", "₹38 से 64", "₹28 से 48"], ["टेबल कैलेंडर, 13 शीट", "₹58 से 92", "₹44 से 70"]])}
        <p style="margin-top:1.25rem">पहली लाइन का दाम {L(KON, "Konceptprints")} का है, बाक़ी {L(SIV, "Sivakasi Offset Printing")} के।</p>
        <p>दो बातें साफ़ दिखती हैं: <strong>शीट कम हों तो दाम कम</strong>, और <strong>गिनती बढ़े तो एक प्रति सस्ती</strong>। शिवकाशी वाले दाम में ढुलाई भी अलग है।</p>
        <p>डिज़ाइन का हिस्सा बहुत छोटा बचता है: ₹499 की PDF 100 प्रतियों पर क़रीब ₹5 प्रति और 500 प्रतियों पर क़रीब ₹1 प्रति पड़ती है।</p>
        <h2>सस्ते में बनवाने के 7 तरीक़े</h2>
        {ol(["<strong>एक पन्ने वाला कैलेंडर लीजिए।</strong> पूरा साल एक शीट पर। बाँटने के लिए सबसे सस्ता।", "<strong>12 की जगह 4-5 पन्ने।</strong> “तीन महीने साथ” जैसे डिज़ाइन में पूरा साल 4 पन्नों में आ जाता है, साथ में एक मुखपृष्ठ।", "<strong>मुखपृष्ठ छोड़ दीजिए।</strong> 12 महीने वाले में मुखपृष्ठ और सूची का पन्ना न छपवाएँ तो दो शीट बचती हैं।", f"<strong>कम प्रतियाँ हों तो डिजिटल छपाई।</strong> {L(SIV, 'शिवकाशी के एक प्रेस')} के मुताबिक़ क़रीब 500 से नीचे डिजिटल सस्ता पड़ता है, ज़्यादा में ऑफ़सेट।", "<strong>आम साइज़ रखिए।</strong> A4, A3 या 12×18 इंच में काग़ज़ कम कटता है।", "<strong>लैमिनेशन और सुनहरी छपाई छोड़िए।</strong> कैलेंडर एक ही साल चलना है।", "<strong>पड़ोसी दुकानों के साथ छपवाइए।</strong> एक साथ ज़्यादा काम देने पर दाम की बात आसान होती है। हर दुकान की PDF अलग होगी।"])}
        <h2>प्रिंटर से क्या पूछें?</h2>
        <p>यह संदेश कॉपी करके दो-तीन प्रिंटरों को भेज दीजिए, फिर दाम मिलाइए:</p>
        <blockquote>नमस्ते, मुझे 2027 का कैलेंडर छपवाना है। PDF तैयार है। साइज़ 12×18 इंच, रंगीन, एक तरफ़, ऊपर टिन की पट्टी। 100, 300 और 500 प्रतियों का दाम GST के साथ बताइए। कौन सा काग़ज़ (GSM) लगेगा, कितने दिन लगेंगे और पहले एक नमूना प्रति मिलेगी?</blockquote>
        <h2>छपने से पहले पंचांग की जाँच</h2>
        <p>कैलेंडर किसी से भी बनवाएँ, छपने से पहले कुछ बड़ी तारीख़ें मिला लीजिए। 2027 में ये याद रखिए:</p>
        {ul(["महाशिवरात्रि: 6 मार्च", "होली (धुलेंडी): 22 मार्च", "रक्षाबंधन: 17 अगस्त", "जन्माष्टमी: 25 अगस्त", "दशहरा: 9 अक्टूबर", "दीपावली: 29 अक्टूबर"])}
        <p>पूरी सूची <a href="tyohar-2027.html">2027 के त्योहार</a> में है। तिथि सूर्योदय से गिनी जाती है, इसलिए दूर के शहर में कभी-कभी एक दिन का फ़र्क़ आ सकता है। दुकान का फ़ोन नंबर भी दो बार पढ़िए।</p>
        <h2>पंचांग की गणना कैसे होती है?</h2>
        <p>किसी भी पंचांग में दो बातें पूछिए: <strong>किस शहर का सूर्योदय</strong> और <strong>कौन सा अयनांश</strong>। हमारे कैलेंडर में सूर्य और चंद्र की स्थिति लाहिड़ी अयनांश से निकाली जाती है और तिथि लखनऊ के सूर्योदय की होती है। विवाह और गृह प्रवेश की तारीख़ें <a href="vivah-muhurat-2027.html">विवाह मुहूर्त 2027</a> और <a href="griha-pravesh-muhurat-2027.html">गृह प्रवेश मुहूर्त 2027</a> में समय के साथ देख सकते हैं।</p>
        <h2>जनवरी शुरू हो गई तो क्या देर हो गई?</h2>
        <p>नहीं। डिजिटल छपाई कुछ दिनों में हो जाती है, और पंचांग कैलेंडर व्रत-त्योहार के लिए साल भर देखा जाता है। नए साल का मौक़ा निकल जाए तो होली या 7 अप्रैल 2027 से शुरू होने वाले हिंदू नववर्ष पर बाँट सकते हैं।</p>
        <h2>अक्सर पूछे जाने वाले सवाल</h2>
        {"".join(f"<h3>{a}</h3><p>{b}</p>" for a, b in FAQ)}
        {btn(PG, "10 डिज़ाइन में अपना नाम देखें")}
        <p>लेखक: ज्ञानेंद्र सिंह तोमर, ज्योतिष तर्क</p>'''
s = open("prashna-kundali-kya-hai.html", encoding="utf-8").read(); O = "प्रश्न कुंडली क्या है और किस काम आती है?"
od = re.search(r'<meta name="description" content="([^"]*)"', s)[1]
s, n = re.subn(r'(<article class="article-content hindi">).*?(</article>)', lambda m: m[1] + "\n        " + BODY + "\n      " + m[2], s, count=1, flags=re.S); assert n == 1
s = s.replace(od, D).replace("prashna-kundali-kya-hai", S).replace("images/prashna-kundali.jpg", "images/dukaan-panchang-calendar-2027.jpg").replace(O, T).replace("2026-12-24", "2026-12-29").replace("December 24, 2026", "December 29, 2026")
s = re.sub(r'(<meta name="keywords" content=")[^"]*', lambda m: m[1] + "पंचांग कैलेंडर कैसे बनवाएं, दुकान के नाम का कैलेंडर, panchang calendar kaise banwaye, calendar printing price, कैलेंडर छपाई का खर्च, sasta calendar 2027, dukan ka calendar", s)
s = s.replace('<span class="text-amber-300">प्रश्न कुंडली</span>', '<span class="text-amber-300">पंचांग कैलेंडर</span>').replace('<span class="blog-tag">प्रश्न ज्योतिष</span>', '<span class="blog-tag">पंचांग कैलेंडर</span>').replace('alt="प्रश्न कुंडली का चक्र"', 'alt="दुकान की दीवार पर टँगा, दुकान के नाम वाला 2027 पंचांग कैलेंडर" width="1200" height="630"')
s = s.replace("</head>", '<script type="application/ld+json">' + json.dumps({"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": a, "acceptedAnswer": {"@type": "Answer", "text": b}} for a, b in FAQ]}, ensure_ascii=False) + "</script>\n</head>", 1)
s = re.sub(r"5\+ years of experience[^<]*", "ज्योतिष तर्क के संस्थापक। वैदिक ज्योतिष, कुंडली और पंचांग पर काम।", s)
open(S + ".html", "w", encoding="utf-8").write(s); print("प्रश्न" in re.sub(r"<footer.*", "", s, flags=re.S), len(s))
# list of articles, first place
b = open("blog.html", encoding="utf-8").read()
if S not in b:
    i = b.index("      <!-- Prashna Kundali -->"); j = b.index("</article>", i) + 10; c = b[i:j].replace("Prashna Kundali", "Panchang calendar", 1).replace("prashna-kundali-kya-hai", S).replace("images/prashna-kundali.jpg", "images/dukaan-panchang-calendar-2027.jpg").replace(O, T).replace("प्रश्न ज्योतिष", "पंचांग कैलेंडर").replace("Dec 24, 2026", "Dec 29, 2026")
    c = re.sub(r'(<p class="text-gray-300 text-sm leading-relaxed">)[^<]*', lambda m: m[1] + "4 तरीक़े, छपाई के दाम, पैसे बचाने की बातें और 10 डिज़ाइन की मुफ़्त PDF।", c); b = b[:i] + c + "\n\n" + b[i:]; open("blog.html", "w", encoding="utf-8").write(b)
x = open("sitemap.xml", encoding="utf-8").read()
if S not in x: x = x.replace("  <url><loc>https://jyotishtark.in/prashna-kundali-kya-hai.html", f"  <url><loc>https://jyotishtark.in/{S}.html</loc><lastmod>2026-12-29</lastmod></url>\n  <url><loc>https://jyotishtark.in/prashna-kundali-kya-hai.html", 1); open("sitemap.xml", "w", encoding="utf-8").write(x)
