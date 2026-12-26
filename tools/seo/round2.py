"""26 Dec 2026, second round: numerology, ekadashi list, sade sati, tarot meanings: titles in the words people search with, short answers that were missing;
   Hindi descriptions for the Hindi pages of cities abroad.  python3 tools/seo/round2.py  (safe to re-run), then tools/bn/build.py numerology.html tarot-card-meanings.html"""
import re, json, html, os, glob
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))) + "/"
rd = lambda f: open(R + f, encoding="utf-8").read()
def wr(f, s): open(R + f, "w", encoding="utf-8").write(s)
def head(s, t=None, d=None):
    if t: s = re.sub(r"<title>.*?</title>", lambda m: f"<title>{t}</title>", s, count=1, flags=re.S); s = re.sub(r'(<meta[^>]*(?:og|twitter):title"[^>]*content=")[^"]*', lambda m: m[1] + t, s)
    if d: s = re.sub(r'(<meta[^>]*name="description"[^>]*content=")[^"]*', lambda m: m[1] + d, s); s = re.sub(r'(<meta[^>]*(?:og|twitter):description"[^>]*content=")[^"]*', lambda m: m[1] + d, s)
    return s
def faq(s, qa):
    for q, a in qa:
        if "<summary>" + q + "</summary>" in s: continue
        i = s.rindex("</details>") + 10; s = s[:i] + f"\n<details><summary>{q}</summary><p>{a}</p></details>" + s[i:]
        def ld(m):
            if '"FAQPage"' not in m[2]: return m[0]
            J = json.loads(m[2])
            for x in (J if isinstance(J, list) else J.get("@graph") or [J]):
                if x.get("@type") == "FAQPage": x["mainEntity"].append({"@type": "Question", "name": html.unescape(q), "acceptedAnswer": {"@type": "Answer", "text": html.unescape(re.sub("<[^>]+>", "", a))}})
            return m[1] + json.dumps(J, ensure_ascii=False) + m[3]
        s = re.sub(r'(<script type="application/ld\+json">)(.*?)(</script>)', ld, s, flags=re.S)
    return s
# numerology: each language page answers its own search
NQ = ("भारतीय (वैदिक) अंक ज्योतिष क्या है?", "इसमें 1 से 9 तक हर अंक एक ग्रह से जुड़ा है: 1 सूर्य, 2 चंद्र, 3 गुरु, 4 राहु, 5 बुध, 6 शुक्र, 7 केतु, 8 शनि, 9 मंगल। जन्म की तारीख से मूलांक, पूरी जन्म तिथि से भाग्यांक और नाम से नामांक बनता है। पश्चिमी पद्धति में अंकों को ग्रहों से इस तरह नहीं जोड़ते।")
s = head(rd("numerology.html"), "Numerology Calculator in Hindi (Free): जन्म तिथि और नाम से मूलांक, भाग्यांक, नामांक | Jyotish Tark", "जन्म तिथि और नाम लिखिए, मूलांक, भाग्यांक, नामांक, शुभ रंग, लो शू ग्रिड और इस साल का फल तुरंत हिंदी में। Free numerology calculator by date of birth and name, मोबाइल नंबर की जाँच भी मुफ़्त।")
wr("numerology.html", faq(s, [NQ]))
s = head(rd("en/numerology.html"), "Indian Numerology Calculator by Name &amp; Date of Birth (Free): Mulank, Bhagyank, Lo Shu Grid | Jyotish Tark", "Free Indian (Vedic) numerology calculator: enter your date of birth and name to see your birth number (Mulank), life path (Bhagyank), name number, lucky colours, Lo Shu grid and this year’s theme.")
s = s.replace("<h1>Free numerology calculator<i> </i>", "<h1>Free Indian numerology calculator<i> </i>")
wr("en/numerology.html", faq(s, [("What is Indian (Vedic) numerology?", "Each number from 1 to 9 belongs to a planet: 1 Sun, 2 Moon, 3 Jupiter, 4 Rahu, 5 Mercury, 6 Venus, 7 Ketu, 8 Saturn, 9 Mars. Your day of birth gives the birth number (Mulank), the full date gives the life path (Bhagyank), and your name gives the name number (Namank). The Western method does not link numbers to planets in this way.")]))
# ekadashi
E = [("आज कौन सी एकादशी है?", "इस पेज पर सबसे ऊपर “अगली एकादशी” देखिए। आज एकादशी हो तो वहीं आज का नाम, तिथि और पारण का समय दिखता है, नहीं तो आने वाली एकादशी दिखती है।"),
     ("जनवरी 2027 में एकादशी कब है?", "दो एकादशी हैं: सफला एकादशी रविवार, 3 जनवरी और पौष पुत्रदा एकादशी सोमवार, 18 जनवरी 2027 (वैष्णव 19 जनवरी)।"),
     ("26 एकादशी के नाम क्या हैं?", "चैत्र: पापमोचनी, कामदा। वैशाख: वरूथिनी, मोहिनी। ज्येष्ठ: अपरा, निर्जला। आषाढ़: योगिनी, देवशयनी। श्रावण: कामिका, श्रावण पुत्रदा। भाद्रपद: अजा, परिवर्तिनी। आश्विन: इंदिरा, पापांकुशा। कार्तिक: रमा, देवउठनी। मार्गशीर्ष: उत्पन्ना, मोक्षदा। पौष: सफला, पौष पुत्रदा। माघ: षटतिला, जया। फाल्गुन: विजया, आमलकी। अधिक मास में दो और: पद्मिनी और परमा।")]
wr("ekadashi-list.html", faq(head(rd("ekadashi-list.html"), "अगली एकादशी कब है? एकादशी 2027 लिस्ट: सभी तारीखें, तिथि और पारण समय | Jyotish Tark", "अगली एकादशी कब है और पारण कब करें, सबसे ऊपर देखिए। साथ में 2027 की सभी एकादशी की तारीख, तिथि और पारण का समय (नई दिल्ली) और हर एकादशी की व्रत कथा।"), E))
wr("en/ekadashi-list.html", faq(head(rd("en/ekadashi-list.html"), "When Is the Next Ekadashi? Ekadashi 2027 List: All Dates, Tithi, Parana Time | Jyotish Tark", "The next Ekadashi and its parana time at the top, then all Ekadashis of 2027 with dates, tithi and parana times (New Delhi) and the vrat katha of each."),
  [("Which Ekadashi is today?", "See “The next Ekadashi” at the top of this page. If today is an Ekadashi, its name, tithi and parana time are shown there; otherwise the coming one is shown."), ("When is Ekadashi in January 2027?", "There are two: Saphala Ekadashi on Sunday, 3 January, and Pausha Putrada Ekadashi on Monday, 18 January 2027 (Vaishnava: 19 January).")]))
# sade sati
wr("sade-sati-calculator.html", faq(head(rd("sade-sati-calculator.html"), "शनि साढ़ेसाती कैलकुलेटर जन्म तिथि से: कब शुरू, कब ख़त्म, ढैय्या | Jyotish Tark"), []))
wr("en/sade-sati-calculator.html", faq(head(rd("en/sade-sati-calculator.html"), "Shani Sade Sati Calculator by Date of Birth: Phase, End Date and Dhaiya | Jyotish Tark"), []))
# tarot meanings
T = {"tarot-card-meanings.html": ("Tarot Card Meaning in Hindi: सभी 78 टैरो कार्ड के अर्थ, सीधा, उल्टा, हाँ या ना | Jyotish Tark", "अक्सर पूछे जाने वाले प्रश्न", [
   ("मेजर और माइनर आर्काना में क्या अंतर है?", "मेजर आर्काना के 22 कार्ड जीवन के बड़े मोड़ और सीख दिखाते हैं। माइनर आर्काना के 56 कार्ड रोज़ की बातें बताते हैं: वैंड्स काम और जोश, कप्स भावनाएँ और रिश्ते, स्वॉर्ड्स सोच और फ़ैसले, पेंटाकल्स पैसा और मेहनत।"),
   ("उल्टा कार्ड आए तो क्या अर्थ बदल जाता है?", "हाँ, कुछ हद तक। उल्टा कार्ड आम तौर पर उसी बात में देरी, रुकावट या सीख दिखाता है। वह अपने-आप बुरा नहीं होता। हर कार्ड के पेज पर सीधा और उल्टा, दोनों अर्थ दिए हैं।"),
   ("क्या डेथ कार्ड मौत का संकेत है?", "नहीं। डेथ कार्ड किसी दौर के ख़त्म होने और बदलाव का कार्ड है। इसे शारीरिक मृत्यु का संकेत नहीं मानते।")]),
 "en/tarot-card-meanings.html": (None, "Frequently asked questions", [
   ("What is the difference between the Major and Minor Arcana?", "The 22 Major Arcana cards show big turns and lessons in life. The 56 Minor Arcana cards speak of daily matters: Wands of work and drive, Cups of feelings and relationships, Swords of thought and decisions, Pentacles of money and effort."),
   ("Does a reversed card change the meaning?", "Yes, to some extent. A reversed card usually shows a delay, a block or a lesson in the same matter. It is not bad in itself. Every card page gives both the upright and the reversed meaning."),
   ("Does the Death card mean death?", "No. The Death card stands for the end of a phase and for change. It is not read as a sign of physical death.")])}
for f, (t, h, qa) in T.items():
    s = head(rd(f), t)
    if 'id="sawal"' not in s:
        k = '<p class="rp-sm rp-note">'; i = s.rindex(k, 0, s.index("</main>")); d = "".join(f"<details><summary>{q}</summary><p>{a}</p></details>" for q, a in qa)
        s = s[:i] + f'<section class="rp-s" id="sawal"><h2>{h}</h2>{d}</section>\n' + s[i:]
        J = json.dumps({"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in qa]}, ensure_ascii=False)
        s = s.replace("</head>", f'<script type="application/ld+json">{J}</script>\n</head>', 1)
    wr(f, s)
# cities abroad: Hindi page, Hindi description
n = 0
for p in glob.glob(R + "aaj-ka-panchang-*.html"):
    f = os.path.basename(p); s = rd(f); d = re.search(r'name="description" content="([^"]*)', s)[1]
    if d.startswith("Hindu Panchang for"):
        c = re.search(r"<title>.*?आज का पंचांग ([^<|]*)", s, re.S)[1].strip()
        wr(f, head(s, None, f"{c} के स्थानीय समय में आज का पंचांग: तिथि, नक्षत्र, राहु काल, चौघड़िया और लाइव मुहूर्त। साथ में 2027 की एकादशी, पारण समय, पूर्णिमा, अमावस्या और त्योहार, भारत के नहीं, {c} के समय से।")); n += 1
print(n, "cities")
B = {"भारतीय (वैदिक) अंक ज्योतिष क्या है?": "ভারতীয় (বৈদিক) সংখ্যাতত্ত্ব কী?", NQ[1]: "এতে ১ থেকে ৯ পর্যন্ত প্রতিটি সংখ্যা একটি গ্রহের সঙ্গে যুক্ত: ১ সূর্য, ২ চন্দ্র, ৩ বৃহস্পতি, ৪ রাহু, ৫ বুধ, ৬ শুক্র, ৭ কেতু, ৮ শনি, ৯ মঙ্গল। জন্মের তারিখ থেকে মূলাঙ্ক, পুরো জন্মতারিখ থেকে ভাগ্যাঙ্ক আর নাম থেকে নামাঙ্ক হয়। পাশ্চাত্য পদ্ধতিতে সংখ্যাকে এভাবে গ্রহের সঙ্গে যুক্ত করা হয় না।"}
q = T["tarot-card-meanings.html"][2]
for (a, b), (x, y) in zip(q, [("মেজর ও মাইনর আর্কানার তফাত কী?", "মেজর আর্কানার ২২টি কার্ড জীবনের বড় মোড় ও শিক্ষা দেখায়। মাইনর আর্কানার ৫৬টি কার্ড রোজকার কথা বলে: ওয়ান্ডস কাজ ও উদ্যম, কাপস অনুভূতি ও সম্পর্ক, সোর্ডস ভাবনা ও সিদ্ধান্ত, পেন্টাকলস টাকা ও পরিশ্রম।"), ("উল্টো কার্ড এলে কি অর্থ বদলে যায়?", "হ্যাঁ, কিছুটা। উল্টো কার্ড সাধারণত সেই একই বিষয়ে দেরি, বাধা বা শিক্ষা দেখায়। এটি নিজে থেকে খারাপ নয়। প্রতিটি কার্ডের পাতায় সোজা ও উল্টো, দুটি অর্থই দেওয়া আছে।"), ("ডেথ কার্ড কি মৃত্যুর ইঙ্গিত?", "না। ডেথ কার্ড কোনো পর্বের শেষ ও পরিবর্তনের কার্ড। এটিকে শারীরিক মৃত্যুর ইঙ্গিত ধরা হয় না।")]): B[a] = x; B[b] = y
p = R + "tools/bn/dict.json"; D = json.load(open(p, encoding="utf-8")); [D.setdefault(k, v) for k, v in B.items()]; json.dump(D, open(p, "w", encoding="utf-8"), ensure_ascii=False, indent=0)
