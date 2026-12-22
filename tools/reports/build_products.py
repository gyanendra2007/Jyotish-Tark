"""Builds the Hindi pages of the newer products (family varshphal, mera mahina, baby name, personal muhurat, gift kundali,
birth-time correction, shop calendar) and the astrologer's private birth-time tool, from the Sampurna Kundali page shell.
Run: python3 tools/reports/build_products.py"""
import re, json, html, os, glob
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
esc = lambda s: html.escape(s, quote=True)
strip = lambda s: re.sub(r'<[^>]+>', '', s)

def ver(f, default='1'):
    """the version the site already uses for a script; new files start at v=1"""
    for p in ['mera-2027.html', 'kundali-form.html', 'panchang.html', 'index.html', 'family-varshphal-2027.html', 'mera-mahina.html', 'dukaan-calendar-2027.html', 'shishu-naam-report.html']:
        q = os.path.join(ROOT, p)
        if os.path.exists(q):
            m = re.search(r'["\'/ ]' + re.escape(f) + r'\?v=(\d+)', open(q, encoding='utf-8').read())
            if m: return m.group(1)
    return default
BASE = ['birth-chart-calculator.js', 'kp-engine.js', 'kp-extra.js', 'jt-calc.js', 'jt-promo.js', 'jt-checkout.js', 'jt-design.js', 'jt-store.js']
PAY = 'भुगतान सुरक्षित ऑनलाइन (UPI, कार्ड या नेट बैंकिंग)। भुगतान की पुष्टि होते ही रिपोर्ट इसी पेज पर खुलती है और PDF में सेव हो जाती है। दिक्कत हो तो ऑर्डर नंबर के साथ WhatsApp करें: +91 92364 91389।'
P = {
 'mera-mahina': dict(price='499', extra='band', js=['varshphal-report.js', 'panchang-engine.js', 'jt-p-mahina.js'],
  t='मेरा महीना — हर महीने आपकी अपनी कुंडली का राशिफल | ₹49 से', d='अख़बार का राशिफल नहीं — हर महीने आपकी अपनी जन्म कुंडली से: शुभ और सावधानी के दिनों का रंगीन कैलेंडर, दशा, गोचर, काम-धन-रिश्ते और उपाय। ₹49 एक महीना, ₹499 पूरे 12 महीने।',
  k='॥ आपकी कुंडली · आपका महीना · PDF ॥', h1='मेरा महीना — <span>हर महीने आपकी अपनी रिपोर्ट</span>', lead='राशिफल सबके लिए एक जैसा होता है। यह रिपोर्ट आपके जन्म नक्षत्र, लग्न और चल रही दशा से बनती है, इसलिए हर व्यक्ति की अलग होती है। एक बार विवरण भरें, हर महीने नई रिपोर्ट उसी लिंक पर।',
  ch=['महीना एक नज़र में — कौन-सा विषय अच्छा, कहाँ धैर्य', 'पूरे महीने का रंगीन कैलेंडर — शुभ, सामान्य और सावधानी के दिन', 'चल रही महादशा, अंतर्दशा और प्रत्यंतर दशा का असर', 'छह ग्रहों का गोचर आपकी राशि से', 'इंटरव्यू, ख़रीदारी और रिश्तों की बात के लिए अच्छे दिन', 'व्रत-त्योहार और इस महीने का सरल उपाय'],
  faq=[('12 महीने की रिपोर्ट कैसे मिलेगी?', 'भुगतान के बाद आपको एक निजी लिंक मिलता है। हर महीने की 24 तारीख़ से उसी लिंक पर अगले महीने की रिपोर्ट खुलती है। लिंक WhatsApp पर ख़ुद को भेज लें और याद दिलाने वाला बटन दबा लें।'), ('क्या हर महीने अपने-आप पैसे कटेंगे?', '₹499 (12 महीने) और ₹49 (एक महीना) एक बार के भुगतान हैं, इनमें अपने-आप कुछ नहीं कटता। केवल “ऑटो-पे” चुनने पर हर महीने ₹49 कटते हैं, ज़्यादा से ज़्यादा 12 बार, और आप उसे जब चाहें बंद कर सकते हैं।'), ('अभी लूँ तो पहला महीना कौन-सा होगा?', 'महीने की 15 तारीख़ तक लेने पर चालू महीना पहला गिना जाता है। 16 तारीख़ से लेने पर गिनती अगले महीने से होती है, और चालू महीने की रिपोर्ट साथ में मुफ़्त मिलती है।'), ('क्या जन्म समय ज़रूरी है?', 'हाँ। लग्न और दशा के लिए सही जन्म समय और स्थान चाहिए।')]),
 'family-varshphal-2027': dict(price='299', js=['varshphal-report.js', 'jt-p-family.js'],
  t='परिवार वर्षफल 2027 — 4 सदस्यों की अलग-अलग रिपोर्ट ₹299 में', d='पूरे परिवार का 2027: 2 से 4 सदस्यों की अपनी-अपनी कुंडली से महीने-वार वर्षफल, दशा, गोचर, साढ़ेसाती, अच्छी तारीख़ें और उपाय। सबके अलग PDF, कुल ₹299।',
  k='॥ पूरा परिवार · वर्षफल 2027 · 4 PDF ॥', h1='परिवार वर्षफल 2027 — <span>4 सदस्य, ₹299</span>', lead='एक ही बार में परिवार के 4 सदस्यों का 2027। हर सदस्य को वही पूरी रिपोर्ट मिलती है जो अकेले लेने पर मिलती है — अपनी जन्म कुंडली से, अलग PDF में।',
  ch=['2027 का सार — सबसे अच्छे और सावधानी वाले महीने', 'पूरे साल की दशा और बड़े ग्रहों का गोचर', 'करियर, धन, रिश्ते, सेहत और पढ़ाई के संकेत', 'जनवरी से दिसंबर — महीने-वार फल और अच्छी तारीख़ें', 'साढ़ेसाती या ढैय्या की स्थिति', 'सरल उपाय — मंत्र, दान और दिनचर्या'],
  faq=[('क्या 4 सदस्य ज़रूरी हैं?', 'नहीं, 2 या 3 सदस्यों के लिए भी ले सकते हैं। कीमत वही ₹299 रहती है। केवल अपने लिए चाहिए तो अकेली वर्षफल रिपोर्ट लें।'), ('क्या सबका जन्म समय चाहिए?', 'हाँ, हर सदस्य की जन्मतिथि, समय और स्थान चाहिए।'), ('क्या बच्चों के लिए भी बनती है?', 'हाँ। बच्चों के लिए पढ़ाई, सेहत और दिनचर्या वाले भाग पर ध्यान दें; विवाह और नौकरी वाले भाग बड़ों के लिए हैं।')]),
 'shishu-naam-report': dict(price='199', js=['baby-names.js', 'jt-muhurat.js', 'jt-p-naam.js'],
  t='शिशु नाम रिपोर्ट — जन्म नक्षत्र से नाम, अर्थ और नामकरण मुहूर्त | ₹199', d='बच्चे के जन्म समय से नक्षत्र-चरण का सही अक्षर, अर्थ सहित चुने हुए नाम, नाम का अंक, गण्डमूल की जाँच और शिशु की कुंडली के अनुसार नामकरण मुहूर्त। PDF, ₹199।',
  k='॥ नामकरण · नक्षत्र अक्षर · अर्थ सहित नाम ॥', h1='शिशु नाम रिपोर्ट — <span>सही अक्षर, सुंदर अर्थ</span>', lead='नन्हे मेहमान के आने की बधाई! जन्म नक्षत्र के चरण से नाम का सही अक्षर, उसी अक्षर के चुने हुए नाम उनके अर्थ के साथ, और शिशु के लिए छाँटे गए नामकरण मुहूर्त — एक PDF में।',
  ch=['जन्म नक्षत्र, चरण, राशि, लग्न, गण और नाड़ी', 'नाम का सबसे सही अक्षर और मान्य दूसरे अक्षर', '15 चुने हुए नाम — अर्थ, नामांक और चुनने का कारण', 'और नामों की सूची — अर्थ सहित', 'गण्डमूल नक्षत्र की जाँच — बिना डर, सीधी बात', 'शिशु के तारा बल और चंद्र बल से चुने नामकरण मुहूर्त'],
  faq=[('मुफ़्त नाम अक्षर कैलकुलेटर से यह अलग कैसे है?', 'मुफ़्त कैलकुलेटर अक्षर और नामों की सामान्य सूची देता है। इस रिपोर्ट में नाम आपके शिशु के चरण, नक्षत्र और अंक के क्रम में, अर्थ के साथ मिलते हैं, और नामकरण मुहूर्त उसकी अपनी कुंडली से चुने जाते हैं।'), ('अगर हमारे अक्षर से कम नाम हों?', 'कुछ अक्षरों (जैसे ङ, ण, ठ) से प्रचलित नाम कम होते हैं। तब परंपरा के अनुसार उसी नक्षत्र और राशि के दूसरे अक्षरों से नाम दिए जाते हैं, और रिपोर्ट में यह साफ़ लिखा होता है।'), ('क्या अभी जन्मे बच्चे का सही समय ज़रूरी है?', 'हाँ। अस्पताल के रिकॉर्ड का समय डालें। समय बदलने से चरण और अक्षर बदल सकता है।')]),
 'vyaktigat-muhurat': dict(price='251', js=['jt-muhurat.js', 'jt-p-muhurat.js'],
  t='व्यक्तिगत मुहूर्त — आपकी कुंडली से गृह प्रवेश, वाहन, दुकान का शुभ समय | ₹251', d='सबके लिए एक जैसा मुहूर्त नहीं: आपके जन्म नक्षत्र, राशि और लग्न से छाँटे गए गृह प्रवेश, वाहन ख़रीद, दुकान शुभारंभ, मुंडन और नामकरण के मुहूर्त। आपके शहर के समय से। ₹251।',
  k='॥ आपका मुहूर्त · आपके शहर का समय ॥', h1='व्यक्तिगत मुहूर्त — <span>आपकी कुंडली से</span>', lead='पंचांग का मुहूर्त सबके लिए एक होता है, पर तारा बल और चंद्र बल हर व्यक्ति का अलग होता है। यह रिपोर्ट सामान्य मुहूर्तों में से वही दिन और समय चुनती है जो आपके लिए भी शुभ हैं।',
  ch=['आपके सबसे अच्छे मुहूर्त — तारीख़, सटीक समय और लग्न', 'हर मुहूर्त का कारण — तारा बल और चंद्र बल', 'पति-पत्नी या साझेदार, दोनों की कुंडली से मिलान', 'राहु काल, भद्रा, खरमास और अस्त का ध्यान', 'और विकल्प तारीख़ें', 'उस काम की तैयारी की छोटी सूची'],
  faq=[('साइट पर मुहूर्त मुफ़्त हैं, फिर यह क्यों?', 'साइट की मुफ़्त सूची सबके लिए एक जैसी है और लखनऊ के समय से है। यहाँ मुहूर्त आपकी कुंडली से छाँटे जाते हैं और आपके शहर के सूर्योदय से गिने जाते हैं।'), ('अगर मेरे लिए कोई मुहूर्त न निकले?', 'भुगतान से पहले ही मुफ़्त में दिख जाता है कि कितने मुहूर्त मिले। शून्य हो तो भुगतान नहीं लिया जाता — आप महीने बढ़ाकर दोबारा देख सकते हैं।'), ('विवाह का मुहूर्त क्यों नहीं है?', 'विवाह में वर-वधू दोनों का गुण मिलान, गुरु बल और सूर्य बल भी देखा जाता है। वह ₹399 की विवाह मिलान रिपोर्ट में है।')]),
 'gift-kundali': dict(price='499', js=['jt-p-gift.js'],
  t='गिफ्ट कुंडली — जन्मदिन, विवाह या नए बच्चे के लिए भेंट | ₹499', d='अपनों को यादगार भेंट: आपके नाम और संदेश वाला सुंदर पहला पन्ना, 17 अध्याय की सम्पूर्ण जन्म कुंडली और वर्षफल 2027 — दोनों PDF में, ₹499।',
  k='॥ सप्रेम भेंट · जन्म कुंडली ॥', h1='गिफ्ट कुंडली — <span>आपके नाम और संदेश के साथ</span>', lead='जन्मदिन, विवाह, गृह प्रवेश या नन्हे मेहमान के आने पर ऐसी भेंट जो सँभालकर रखी जाए। पहले पन्ने पर आपका संदेश, अंदर पूरी जन्म कुंडली।',
  ch=['भेंट का सुंदर पहला पन्ना — अवसर, नाम, आपका संदेश', 'सम्पूर्ण कुंडली — 17 अध्याय (अकेले ₹299)', 'वर्षफल 2027 — महीने-वार, अलग PDF में', 'A4 आकार — घर या दुकान से प्रिंट कराकर बाइंड करवा सकते हैं'],
  faq=[('भेंट कैसे दूँ?', 'PDF को WhatsApp पर भेज सकते हैं या प्रिंट और बाइंडिंग करवाकर हाथ से दे सकते हैं। हम प्रिंट या कूरियर नहीं करते।'), ('जिन्हें देनी है उनका जन्म समय न पता हो तो?', 'सही समय ज़रूरी है, वरना लग्न ग़लत हो सकता है। परिवार से पूछ लें।'), ('क्या छोटे बच्चे के लिए ठीक है?', 'हाँ। जन्म नक्षत्र, नामाक्षर, स्वभाव और दशा काम आते हैं; विवाह और करियर वाले अध्याय बड़े होने पर पढ़ने के लिए रहते हैं।')]),
 'janm-samay-sudhaar': dict(price='1101', js=['jt-p-samay.js'],
  t='जन्म समय सुधार — जन्म का सही समय पता न हो तो | ₹1,101', d='जन्म का सही समय याद नहीं? आपके जीवन की घटनाओं, दशा, लग्न और नवांश से ज्योतिषी ज्ञानेंद्र सिंह तोमर ख़ुद सबसे संभावित समय निकालते हैं। यह अनुमान है, प्रमाण नहीं। ₹1,101।',
  k='॥ जन्म समय शोधन · ज्योतिषी द्वारा ॥', h1='जन्म समय सुधार — <span>सही समय का सबसे अच्छा अनुमान</span>', lead='घर में कोई “सुबह 6 के आसपास” कहता है, कोई “साढ़े छह”? कुछ मिनट से लग्न और नवांश बदल सकते हैं। आपके जीवन की बड़ी घटनाओं से मिलाकर सबसे संभावित समय निकाला जाता है।',
  ch=['आपकी घटनाओं का हर संभावित समय की दशा से मिलान', 'लग्न और नवांश लग्न की जाँच', 'WhatsApp पर ज़रूरत हो तो और सवाल', 'लिखित उत्तर — सबसे संभावित समय और उसका कारण', 'कितना भरोसा है (ज़्यादा, मध्यम या कम) — साफ़ लिखकर'],
  faq=[('क्या यह समय 100% सही होगा?', 'नहीं। यह पारंपरिक विधि से निकाला गया सबसे अच्छा अनुमान है, प्रमाण नहीं। अस्पताल या नगर निगम का रिकॉर्ड मिल जाए तो वही सबसे पक्का है।'), ('यह कौन करता है?', 'ज्योतिषी ज्ञानेंद्र सिंह तोमर ख़ुद। यह अपने-आप बनने वाली रिपोर्ट नहीं है, इसलिए उत्तर WhatsApp पर आता है; समय बुकिंग के बाद बता दिया जाता है।'), ('समय बिल्कुल ही न पता हो तो?', 'पहले WhatsApp पर पूछ लें। दिन का कोई हिस्सा भी न पता हो तो अनुमान कमज़ोर रहता है और हम यह पहले ही बता देते हैं।'), ('सरकारी काग़ज़ में इस समय का उपयोग कर सकते हैं?', 'नहीं। यह केवल ज्योतिष के उपयोग के लिए है।')]),
 'dukaan-calendar-2027': dict(price='1499', js=['calendar-2027-data.js', 'jt-p-calendar.js'],
  t='दुकान के नाम वाला 2027 पंचांग कैलेंडर — छपाई के लिए PDF | ₹1,499', d='आपकी दुकान का नाम, लोगो, पता और फ़ोन हर पन्ने पर: 2027 का हिंदी पंचांग कैलेंडर — तिथि, नक्षत्र, त्योहार, एकादशी, विवाह और गृह प्रवेश मुहूर्त। छपाई के लिए तैयार PDF ₹1,499।',
  k='॥ आपकी दुकान · 2027 पंचांग कैलेंडर ॥', h1='दुकान का 2027 कैलेंडर — <span>हर पन्ने पर आपका नाम</span>', lead='ग्राहक तारीख़, व्रत और मुहूर्त देखने के लिए पंचांग कैलेंडर साल भर दीवार पर रखते हैं। उस पर आपकी दुकान का नाम, लोगो और फ़ोन हो — नीचे अपना नाम डालकर अभी मुफ़्त नमूना देखें।',
  ch=['14 पन्ने — मुखपृष्ठ, 12 महीने और साल की मुहूर्त सूची', 'हर पन्ने पर दुकान का नाम, पता और फ़ोन; लोगो भी लगा सकते हैं', 'रोज़ की तिथि, पक्ष और नक्षत्र', 'त्योहार, एकादशी, प्रदोष, पूर्णिमा, अमावस्या और केंद्र सरकार के अवकाश', '2027 के विवाह और गृह प्रवेश मुहूर्त के निशान', '4 रंग; A4 में PDF, A3 पर भी साफ़ छपता है', 'PDF आपका — जितनी चाहें उतनी प्रतियाँ छपवाएँ'],
  faq=[('क्या छपाई भी आप करते हैं?', 'नहीं, हम छपाई के लिए तैयार PDF देते हैं। अपने शहर के प्रिंटर से जितनी प्रतियाँ चाहें छपवाएँ — छपाई का ख़र्च अलग होगा।'), ('PDF कब मिलेगा?', 'भुगतान की पुष्टि होते ही इसी पेज पर खुल जाता है।'), ('मुहूर्त और तिथि किस शहर के हैं?', 'लखनऊ के सूर्योदय के समय के। उत्तर भारत में तिथि लगभग एक ही रहती है; कभी-कभी सीमा पर एक दिन का अंतर हो सकता है।'), ('नाम ग़लत हो गया तो?', 'भुगतान से पहले पूरा नमूना देख लें। फिर भी ग़लती रह जाए तो WhatsApp करें, हम सुधारकर दे देंगे।')], extra='cal'),
}
ORDER = [('mera-mahina', 'मेरा महीना (₹49 से)'), ('family-varshphal-2027', 'परिवार वर्षफल 2027 (₹299)'), ('shishu-naam-report', 'शिशु नाम रिपोर्ट (₹199)'), ('vyaktigat-muhurat', 'व्यक्तिगत मुहूर्त (₹251)'), ('gift-kundali', 'गिफ्ट कुंडली (₹499)'), ('janm-samay-sudhaar', 'जन्म समय सुधार (₹1,101)'), ('dukaan-calendar-2027', 'दुकान का 2027 कैलेंडर (₹1,499)')]

def shell(title, desc, url, ld, js, noindex=False):
    s = open(os.path.join(ROOT, 'sampurna-kundali.html'), encoding='utf-8').read()
    head, rest = s.split('<main', 1); tail = rest[rest.index('</main>') + 7:]
    head = re.sub(r'<title>.*?</title>', lambda m: f'<title>{esc(title)} | Jyotish Tark</title>', head, count=1, flags=re.S)
    head = re.sub(r'<meta name="description" content="[^"]*">', lambda m: f'<meta name="description" content="{esc(desc)}">', head, count=1)
    head = re.sub(r'\s*<link rel="alternate" hreflang="en"[^>]*>', '', head)
    for a in ('hreflang="hi" href="', 'hreflang="x-default" href="', 'rel="canonical" href="', 'property="og:url" content="'): head = re.sub('(' + re.escape(a) + ')[^"]*', lambda m: m.group(1) + url, head)
    for a, v in (('og:title', title), ('og:description', desc)): head = re.sub(r'(property="' + a + r'" content=")[^"]*', lambda m: m.group(1) + esc(v), head)
    head = re.sub(r'<script type="application/ld\+json">.*?</script>', lambda m: '<script type="application/ld+json">' + json.dumps(ld, ensure_ascii=False) + '</script>', head, count=1, flags=re.S)
    if noindex: head = re.sub(r'<meta name="robots" content="[^"]*">', '<meta name="robots" content="noindex, nofollow">', head)
    sc = '<script src="https://cdn.jsdelivr.net/npm/astronomy-engine@2.1.19/astronomy.browser.min.js" defer></script>\n' + ''.join(f'<script src="{f}?v={ver(f)}" defer></script>\n' for f in BASE + js) + f'<link rel="stylesheet" href="jt-calc.css?v={ver("jt-calc.css")}">\n'
    head = head.replace('</head>', sc + '</head>', 1)
    return re.sub(r'<style id="skf-css">.*?</style>', '', head, flags=re.S), re.sub(r'<style id="skf-css">.*?</style>', '', tail, flags=re.S)

def page(slug):
    L = P[slug]; url = f'https://jyotishtark.in/{slug}.html'; name = strip(L['h1']).split('—')[0].strip()
    ld = {"@context": "https://schema.org", "@graph": [
        {"@type": "Service", "name": name, "description": L['d'], "url": url, "areaServed": "IN", "provider": {"@id": "https://jyotishtark.in/#organization"}, "offers": {"@type": "Offer", "price": L['price'], "priceCurrency": "INR", "url": url}},
        {"@type": "BreadcrumbList", "itemListElement": [{"@type": "ListItem", "position": 1, "name": "होम", "item": "https://jyotishtark.in/"}, {"@type": "ListItem", "position": 2, "name": "रिपोर्ट", "item": "https://jyotishtark.in/reports.html"}, {"@type": "ListItem", "position": 3, "name": name, "item": url}]},
        {"@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in L['faq']]}]}
    head, tail = shell(L['t'], L['d'], url, ld, L['js'])
    lis = ''.join(f'<li>{esc(c)}</li>' for c in L['ch']); faqs = ''.join(f'<details><summary>{esc(q)}</summary><p>{esc(a)}</p></details>' for q, a in L['faq'])
    other = ' · '.join(f'<a href="{s}.html">{esc(n)}</a>' for s, n in ORDER if s != slug)
    extra = ''
    if L.get('extra') == 'band':  # stop the monthly auto-pay; jt-p-mahina.js shows it when auto-pay is on
        extra = '''<section class="rs-sec" id="band" hidden><h2>ऑटो-पे बंद करना है?</h2><p>ऑर्डर नंबर (JTMAHINAAUTO से शुरू) और वही मोबाइल नंबर लिखें। तुरंत बंद हो जाएगा। अपने UPI ऐप के “ऑटो-पे” भाग से भी बंद कर सकते हैं।</p><form id="bandF" class="jc-f" novalidate style="max-width:560px"><label>ऑर्डर नंबर<input name="o" autocapitalize="characters" autocomplete="off"></label><label>मोबाइल नंबर<input name="p" type="tel" inputmode="tel" autocomplete="tel"></label><div class="jc-full"><button class="jc-btn l" type="submit">ऑटो-पे बंद करें</button><p role="status" style="font-weight:600;min-height:1.4em"></p></div></form></section>'''
    if L.get('extra') == 'cal':
        extra = '''<section class="rs-sec" id="sample"><h2>कैलेंडर ऐसा दिखता है</h2><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:14px"><img src="images/calendar/cal-cover.webp" alt="दुकान के नाम वाला 2027 कैलेंडर — मुखपृष्ठ का नमूना" width="700" height="990" loading="lazy" style="width:100%;height:auto;border:1px solid #E5D3AE;border-radius:8px"><img src="images/calendar/cal-jan.webp" alt="जनवरी 2027 का पन्ना — तिथि, नक्षत्र, त्योहार और मुहूर्त" width="700" height="990" loading="lazy" style="width:100%;height:auto;border:1px solid #E5D3AE;border-radius:8px"></div><p><a class="rs-btn line" href="samples/dukaan-calendar-2027-sample.pdf" target="_blank" rel="noopener">नमूना PDF खोलें</a></p></section>'''
    pay = '' if slug == 'janm-samay-sudhaar' else f'<p>{esc(PAY)}</p>'
    main = f'''<main id="main" class="rs-page sk-page">
    <nav class="rs-crumb" aria-label="Breadcrumb"><a href="https://jyotishtark.in/">होम</a> / <a href="reports.html">रिपोर्ट</a> / <span>{esc(name)}</span></nav>
    <section class="rs-hero"><div><p class="rs-kicker">{esc(L["k"])}</p><h1>{L["h1"]}</h1><p class="rs-lead">{esc(L["lead"])}</p></div></section>
    <section class="rs-sec" id="form"><div id="ps"><p>फ़ॉर्म लोड हो रहा है…</p></div></section>
    {extra}
    <section class="rs-sec" id="contents"><h2>इसमें क्या मिलता है</h2><ul>{lis}</ul>{pay}<p>गणना वैदिक पाराशरी पद्धति और लाहिड़ी अयनांश से।</p></section>
    <section class="rs-sec" id="faq"><h2>अक्सर पूछे जाने वाले प्रश्न</h2>{faqs}<p class="rs-note">ज्योतिष मार्गदर्शन है, गारंटी नहीं — चिकित्सा, कानूनी या वित्तीय सलाह का विकल्प नहीं।</p></section>
    <section class="rs-sec" id="more"><h2>यह भी देखें</h2><p>{other} · <a href="reports.html">सभी रिपोर्ट की तुलना</a></p></section>
  </main>'''
    open(os.path.join(ROOT, slug + '.html'), 'w', encoding='utf-8').write(head + main + tail)

if __name__ == '__main__':
    for s in P: page(s); print(s + '.html')
    head, tail = shell('जन्म समय तुलना (निजी)', 'ज्योतिषी के उपयोग के लिए निजी टूल।', 'https://jyotishtark.in/janm-samay-tool.html', {"@context": "https://schema.org", "@type": "WebPage", "name": "जन्म समय तुलना"}, ['jt-samay-tool.js'], True)
    open(os.path.join(ROOT, 'janm-samay-tool.html'), 'w', encoding='utf-8').write(head + '<main id="main" class="rs-page sk-page"><section class="rs-sec"><div id="ps"></div></section></main>' + tail)
    print('janm-samay-tool.html')
