#!/usr/bin/env python3
"""Short planet-in-house texts for the tap-to-read kundali: python3 tools/explore/build.py → jt-explore-hi.js, -en.js, -bn.js
The words come from the summary line of the 108 planet-in-house pages of each language. SOFT replaces lines that speak of illness,
length of life, accidents or having few children: nobody should meet those by tapping on their own chart."""
import json, os, re
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); os.chdir(ROOT)
P = dict(zip("surya chandra mangal budh guru shukra shani rahu ketu".split(), "Sun Moon Mars Mercury Jupiter Venus Saturn Rahu Ketu".split()))
B = "pratham dwitiya tritiya chaturth pancham shashth saptam ashtam navam dasham ekadash dwadash".split()
SOFT = {
 "Sun1": ("आत्मविश्वासी और स्वाभिमानी, नेतृत्व करना स्वाभाविक है। ज़िद और अहं रिश्तों में दूरी ला सकते हैं।", "Confident and self-respecting; leading comes naturally. Stubbornness and ego can bring distance in relationships.", "আত্মবিশ্বাসী ও আত্মমর্যাদাশীল, নেতৃত্ব দেওয়া স্বাভাবিক। জেদ ও অহং সম্পর্কে দূরত্ব আনতে পারে।"),
 "Sun5": ("तेज़ और प्रशासनिक बुद्धि, पढ़ाई में अच्छा प्रदर्शन। अपने बनाए काम पर गर्व रहता है।", "A sharp, administrative mind and good performance in studies. You take pride in what you create.", "তীক্ষ্ণ ও প্রশাসনিক বুদ্ধি, পড়াশোনায় ভালো ফল। নিজের তৈরি কাজে গর্ব থাকে।"),
 "Sun6": ("विरोधियों और प्रतियोगिता में जीत, सरकारी नौकरी या प्रशासन के अच्छे योग।", "Success over rivals and in competitions; good yogas for government jobs or administration.", "প্রতিযোগিতায় ও বিরোধীদের বিরুদ্ধে জয়, সরকারি চাকরি বা প্রশাসনের ভালো যোগ।"),
 "Sun8": ("जीवन में बदलाव आते हैं; शोध और गूढ़ विषयों में रुचि। पिता से दूरी संभव।", "Life brings changes; an interest in research and hidden subjects. Some distance from the father is possible.", "জীবনে বদল আসে; গবেষণা ও গূঢ় বিষয়ে আগ্রহ। বাবার সঙ্গে দূরত্ব হতে পারে।"),
 "Sun12": ("विदेश या दूर स्थान से संबंध, आध्यात्मिक झुकाव। ख़र्च और आत्मविश्वास में उतार-चढ़ाव।", "Links with foreign or distant places and a spiritual leaning. Ups and downs in spending and confidence.", "বিদেশ বা দূরের জায়গার সঙ্গে যোগ, আধ্যাত্মিক ঝোঁক। খরচ ও আত্মবিশ্বাসে ওঠানামা।"),
 "Moon1": ("भावुक, आकर्षक और लोगों में लोकप्रिय। मन चंचल रहता है।", "Emotional, attractive and popular with people. The mind stays restless.", "আবেগপ্রবণ, আকর্ষণীয় ও মানুষের কাছে জনপ্রিয়। মন চঞ্চল থাকে।"),
 "Moon6": ("सेवा के क्षेत्र में अच्छा काम। छोटी बातें मन पर जल्दी असर करती हैं; विरोधियों की बातों को दिल पर न लें।", "Good work in service fields. Small things reach the heart quickly; do not take what opponents say to heart.", "সেবার ক্ষেত্রে ভালো কাজ। ছোট কথা সহজে মনে লাগে; বিরোধীদের কথা মনে নেবেন না।"),
 "Moon8": ("गहरी भावनाएँ और तेज़ अंतर्ज्ञान। बदलाव मन को जल्दी छूते हैं; ध्यान और अपनों से बात करना अच्छा रहता है।", "Deep feelings and strong intuition. Changes touch the mind quickly; meditation and talking to your own people help.", "গভীর অনুভূতি ও তীক্ষ্ণ অন্তর্জ্ঞান। বদল মনে সহজে দাগ কাটে; ধ্যান ও আপনজনের সঙ্গে কথা বলা ভালো।"),
 "Moon12": ("कल्पनाशील और आध्यात्मिक मन, विदेश से संबंध। ख़र्च पर ध्यान दें और अपनों से जुड़े रहें।", "An imaginative, spiritual mind and links with foreign places. Watch spending and stay close to your people.", "কল্পনাপ্রবণ ও আধ্যাত্মিক মন, বিদেশের সঙ্গে যোগ। খরচে নজর রাখুন, আপনজনের কাছে থাকুন।"),
 "Mars1": ("ऊर्जावान, साहसी और तुरंत निर्णय लेने वाले; गुस्सा जल्दी आता है। खेल, सेना, तकनीक में रुचि। यह मांगलिक स्थिति भी है।", "Energetic, brave and quick to decide; anger comes fast. Interest in sport, the army and technology. This is also a Manglik placement.", "উদ্যমী, সাহসী ও দ্রুত সিদ্ধান্ত নেন; রাগ তাড়াতাড়ি আসে। খেলা, সেনা, প্রযুক্তিতে আগ্রহ। এটি মাঙ্গলিক অবস্থানও।"),
 "Mars4": ("ज़मीन-जायदाद के लिए मेहनत और योग। घर में बहस से बचना अच्छा है। यह मांगलिक स्थिति है।", "Effort and yogas for land and property. It is good to avoid arguments at home. This is a Manglik placement.", "জমি-বাড়ির জন্য পরিশ্রম ও যোগ। বাড়িতে তর্ক এড়ানো ভালো। এটি মাঙ্গলিক অবস্থান।"),
 "Mars5": ("तेज़ और तकनीकी बुद्धि: इंजीनियरिंग, खेल, सर्जरी जैसे क्षेत्र। जल्दबाज़ी से बचें।", "A quick, technical mind: fields like engineering, sport and surgery. Avoid haste.", "তীক্ষ্ণ ও প্রযুক্তির বুদ্ধি: ইঞ্জিনিয়ারিং, খেলা, সার্জারির মতো ক্ষেত্র। তাড়াহুড়ো এড়ান।"),
 "Mars8": ("शोध और छिपी बातों में रुचि; ससुराल या विरासत की संपत्ति के योग। जल्दबाज़ी में जोखिम न लें। यह मांगलिक स्थिति है।", "Interest in research and hidden things; yogas for property from in-laws or inheritance. Do not take risks in haste. This is a Manglik placement.", "গবেষণা ও লুকোনো বিষয়ে আগ্রহ; শ্বশুরবাড়ি বা উত্তরাধিকারের সম্পত্তির যোগ। তাড়াহুড়োয় ঝুঁকি নেবেন না। এটি মাঙ্গলিক অবস্থান।"),
 "Mars12": ("ख़र्च अधिक, मन में बेचैनी। ऊर्जा को अध्यात्म या खेल में लगाएँ। यह मांगलिक स्थिति है।", "More spending and some restlessness. Put the energy into spiritual practice or sport. This is a Manglik placement.", "খরচ বেশি, মনে অস্থিরতা। শক্তি আধ্যাত্মিক কাজে বা খেলায় লাগান। এটি মাঙ্গলিক অবস্থান।"),
 "Mercury6": ("विश्लेषण और हिसाब-किताब की क्षमता: अकाउंट्स, क़ानून, सेवा क्षेत्र।", "A gift for analysis and figures: accounts, law and service fields.", "বিশ্লেষণ ও হিসাবের ক্ষমতা: অ্যাকাউন্টস, আইন, সেবার ক্ষেত্র।"),
 "Jupiter1": ("ज्ञानी, सम्मानित, आशावादी और दूसरों का मार्गदर्शन करने वाले। जीवन में एक तरह का संरक्षण रहता है।", "Wise, respected, hopeful and a guide to others. There is a kind of protection in life.", "জ্ঞানী, সম্মানিত, আশাবাদী ও অন্যদের পথ দেখান। জীবনে একধরনের আশ্রয় থাকে।"),
 "Jupiter6": ("सेवा, शिक्षा, क़ानून या चिकित्सा में काम; विरोधी शांत रहते हैं।", "Work in service, education, law or medicine; opponents stay quiet.", "সেবা, শিক্ষা, আইন বা চিকিৎসায় কাজ; বিরোধীরা শান্ত থাকে।"),
 "Jupiter8": ("गूढ़ ज्ञान और विरासत; कुछ बाधाओं के बाद सफलता।", "Hidden knowledge and inheritance; success after some obstacles.", "গূঢ় জ্ঞান ও উত্তরাধিকার; কিছু বাধার পরে সাফল্য।"),
 "Venus6": ("सेवा क्षेत्र में काम; रिश्तों में छोटी उलझनें बातचीत से सुलझती हैं।", "Work in service fields; small knots in relationships open by talking.", "সেবার ক্ষেত্রে কাজ; সম্পর্কের ছোট জট কথা বললে খোলে।"),
 "Saturn2": ("धन धीरे-धीरे पर स्थायी रूप से आता है; वाणी गंभीर और परिवार की ज़िम्मेदारी।", "Money comes slowly but stays; serious speech and responsibility for the family.", "টাকা ধীরে আসে কিন্তু থাকে; কথা গম্ভীর, পরিবারের দায়িত্ব।"),
 "Saturn4": ("घर-संपत्ति देर से बनती है; पुरानी संपत्ति के योग।", "Home and property come late; yogas for old property.", "বাড়ি-সম্পত্তি দেরিতে হয়; পুরোনো সম্পত্তির যোগ।"),
 "Saturn5": ("पढ़ाई में रुकावट के बाद सफलता। सोच गंभीर और गहरी; फल देर से पर पक्का।", "Success after obstacles in studies. Serious, deep thinking; results come late but hold.", "পড়াশোনায় বাধার পরে সাফল্য। ভাবনা গম্ভীর ও গভীর; ফল দেরিতে, তবে পাকা।"),
 "Saturn6": ("विरोधियों पर जीत और नौकरी में स्थिरता: शुभ स्थिति।", "Success over rivals and stability in a job: a good placement.", "বিরোধীদের বিরুদ্ধে জয় ও চাকরিতে স্থিরতা: শুভ অবস্থান।"),
 "Saturn8": ("रास्ते में रुकावटें आती हैं, पर धैर्य सबसे बड़ा गुण बनता है। गहरे और कठिन विषयों की समझ।", "Obstacles come on the way, but patience becomes the greatest strength. An understanding of deep, difficult subjects.", "পথে বাধা আসে, তবে ধৈর্যই সবচেয়ে বড় গুণ হয়। গভীর ও কঠিন বিষয় বোঝার ক্ষমতা।"),
 "Saturn12": ("ख़र्च पर नियंत्रण, एकांत प्रिय, विदेश से संबंध।", "Control over spending, a love of solitude and links with foreign places.", "খরচে নিয়ন্ত্রণ, একান্তপ্রিয়, বিদেশের সঙ্গে যোগ।"),
 "Rahu2": ("वाणी में चतुराई, धन के लिए नए तरीक़े; परिवार में मतभेद संभव।", "Clever speech and new ways of earning; differences in the family are possible.", "কথায় চাতুর্য, টাকার জন্য নতুন পথ; পরিবারে মতভেদ হতে পারে।"),
 "Rahu4": ("बार-बार स्थान परिवर्तन; मन नई जगहों की ओर खिंचता है।", "Frequent changes of place; the mind is drawn to new surroundings.", "বারবার জায়গা বদল; মন নতুন জায়গার দিকে টানে।"),
 "Rahu5": ("अनोखी और तकनीकी बुद्धि; प्रेम में जल्दबाज़ी न करें; सट्टे से दूर रहें।", "A unique, technical mind; do not hurry in love; stay away from speculation.", "অনন্য ও প্রযুক্তির বুদ্ধি; প্রেমে তাড়াহুড়ো নয়; ফাটকা থেকে দূরে থাকুন।"),
 "Rahu8": ("बदलाव, गूढ़ विद्या और शोध में रुचि; जोखिम सोच-समझकर लें।", "Changes, hidden subjects and research; take risks only after thinking.", "বদল, গূঢ় বিদ্যা ও গবেষণায় আগ্রহ; ভেবেচিন্তে ঝুঁকি নিন।"),
 "Ketu5": ("गहरी अंतर्ज्ञानी बुद्धि, मंत्र-शास्त्र में रुचि।", "A deeply intuitive mind and an interest in mantra-shastra.", "গভীর অন্তর্জ্ঞানের বুদ্ধি, মন্ত্রশাস্ত্রে আগ্রহ।"),
 "Ketu6": ("विरोधियों पर जीत: शुभ स्थिति।", "Success over rivals: a good placement.", "বিরোধীদের বিরুদ্ধে জয়: শুভ অবস্থান।"),
 "Ketu7": ("रिश्तों में अपनी अलग जगह की ज़रूरत; मन की बात कहने से नज़दीकी बढ़ती है। साझेदारी में शर्तें साफ़ रखें।", "A need for your own space in relationships; saying what you feel brings closeness. Keep the terms of a partnership clear.", "সম্পর্কে নিজের আলাদা জায়গা চাই; মনের কথা বললে কাছাকাছি আসা যায়। অংশীদারিতে শর্ত পরিষ্কার রাখুন।"),
 "Ketu8": ("गूढ़ विद्या, शोध और अंतर्ज्ञान; बदलाव से सीखना।", "Hidden subjects, research and intuition; learning through change.", "গূঢ় বিদ্যা, গবেষণা ও অন্তর্জ্ঞান; বদল থেকে শেখা।"),
}
for n, (lang, d) in enumerate((("hi", ""), ("en", "en/"), ("bn", "bn/"))):
    out = {}
    for slug, key in P.items():
        out[key] = []
        for i, b in enumerate(B, 1):
            s = open(f"{d}{slug}-{b}-bhav.html", encoding="utf-8").read()
            t = re.sub("<[^>]+>", "", re.search(r'<p class="pg-big">[^<]*</p><p><b>[^<]*</b>(.*?)</p>', s, re.S)[1]).strip()
            t = re.sub(r"\s*(कुल मिलाकर यह|Overall this|সব মিলিয়ে এই).*$", "", t).replace(" — ", ": ")
            t = SOFT.get(f"{key}{i}", (t, t, t))[n]
            assert 15 < len(t) < 260, (lang, key, i, t); out[key].append(t)
    open(f"jt-explore-{lang}.js", "w", encoding="utf-8").write("/* made by tools/explore/build.py */\nwindow.JTExploreText=" + json.dumps(out, ensure_ascii=False, separators=(",", ":")) + ";\n")
bad = re.compile("सेहत|रोग|दुर्घटना|आयु|नींद|पाचन|illness|health|disease|accident|long life|sleep|digest|স্বাস্থ্য|রোগ|দুর্ঘটনা|আয়ু|ঘুম|হজম")
for l in ("hi", "en", "bn"):
    for k, v in json.loads(open(f"jt-explore-{l}.js", encoding="utf-8").read().split("=", 1)[1].rstrip(";\n")).items():
        for i, t in enumerate(v, 1):
            if bad.search(t): print("look at:", l, k, i, t)
