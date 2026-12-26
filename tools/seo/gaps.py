"""Answers to searches that Search Console shows and the site did not have in plain words (26 Dec 2026).
   python3 tools/seo/gaps.py   (safe to re-run; hi and en pages, plus Bengali words in tools/bn/dict.json — then run tools/bn/build.py)
   1 naam-akshar: rashi from the first English letter A–Z and from often-searched names   2 rashi.html: the 12 signs in order, Hindi and English
   3 nakshatra pages: symbol/yoni and marriage questions   4 holi: when the danda is planted, Holashtak"""
import re, json, glob, sys, os, html
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))) + "/"; sys.path.insert(0, R + "tools/bn")
rd = lambda f: open(R + f, encoding="utf-8").read()
def wr(f, s): open(R + f, "w", encoding="utf-8").write(s)
BND = {}
def faq(s, qa):
    """adds questions to the visible list and to the FAQPage data (nothing twice)"""
    for q, a in qa:
        if "<summary>" + q + "</summary>" in s: continue
        i = s.rindex("</details>") + 10; s = s[:i] + f"<details><summary>{q}</summary><p>{a}</p></details>" + s[i:]
        def ld(m):
            if '"FAQPage"' not in m[2]: return m[0]
            J = json.loads(m[2])
            for x in (J.get("@graph") or [J]):
                if x.get("@type") == "FAQPage": x["mainEntity"].append({"@type": "Question", "name": html.unescape(q), "acceptedAnswer": {"@type": "Answer", "text": html.unescape(re.sub("<[^>]+>", "", a))}})
            return m[1] + json.dumps(J, ensure_ascii=False) + m[3]
        s = re.sub(r'(<script type="application/ld\+json">)(.*?)(</script>)', ld, s, flags=re.S)
    return s
def block(s, key, h, before):
    s = re.sub(r"\n?\s*<section class=\"rp-s\" id=\"" + key + r"\">.*?</section>", "", s, flags=re.S); i = s.index(before); i = s.rindex("<section", 0, i + 9) if not before.startswith("<section") else i
    return s[:i] + h + "\n    " + s[i:]
# ---------- 1 ----------
HI = "मेष वृषभ मिथुन कर्क सिंह कन्या तुला वृश्चिक धनु मकर कुंभ मीन".split()
EN = "Aries Taurus Gemini Cancer Leo Virgo Libra Scorpio Sagittarius Capricorn Aquarius Pisces".split()
AZ = [("A", [(1, "अ, आ", "A, Aa")]), ("B", [(2, "बा, बी, बू, बे, बो", "Ba, Bi, Bu, Be, Bo")]), ("Bh", [(9, "भा, भी, भू, भे", "Bha, Bhi, Bhu, Bhe"), (10, "भो", "Bho")]),
      ("Ch", [(1, "चू, चे, चो", "Chu, Che, Cho"), (12, "चा, ची", "Cha, Chi")]), ("Chh", [(3, "छ", "Chha")]), ("D", [(4, "डा, डी, डू, डे, डो", "Da, Di, Du, De, Do (hard D)"), (11, "दा", "Da (soft D)"), (12, "दी, दू, दे, दो", "Di, Du, De, Do (soft D)")]),
      ("Dh", [(9, "धा, ढा", "Dha")]), ("E", [(2, "ए", "E")]), ("F, Ph", [(9, "फा", "Fa")]), ("G", [(10, "गा, गी", "Ga, Gi"), (11, "गू, गे, गो", "Gu, Ge, Go")]), ("Gh", [(3, "घ", "Gha")]),
      ("H", [(3, "हा", "Ha"), (4, "ही, हू, हे, हो", "Hi, Hu, He, Ho")]), ("I", [(2, "इ, ई", "I, Ee")]), ("J, Z", [(10, "जा, जी", "Ja, Ji")]), ("Jh", [(12, "झ", "Jha")]), ("K", [(3, "का, की, कू, के, को", "Ka, Ki, Ku, Ke, Ko")]), ("Kh", [(10, "खी, खू, खे, खो", "Khi, Khu, Khe, Kho")]),
      ("L", [(1, "ला, ली, लू, ले, लो", "La, Li, Lu, Le, Lo")]), ("M", [(5, "मा, मी, मू, मे, मो", "Ma, Mi, Mu, Me, Mo")]), ("N", [(8, "ना, नी, नू, ने, नो", "Na, Ni, Nu, Ne, No")]), ("O", [(2, "ओ", "O")]), ("P", [(6, "पा, पी, पू, पे, पो", "Pa, Pi, Pu, Pe, Po")]),
      ("R", [(7, "रा, री, रू, रे, रो", "Ra, Ri, Ru, Re, Ro")]), ("S, Sh", [(11, "सा, सी, सू, से, सो", "Sa, Si, Su, Se, So")]), ("T", [(7, "ता, ती, तू, ते", "Ta, Ti, Tu, Te (soft T)"), (8, "तो", "To (soft T)"), (5, "टा, टी, टू, टे", "Ta, Ti, Tu, Te (hard T)"), (6, "टो", "To (hard T)")]),
      ("Th", [(12, "थ", "Tha (soft)"), (6, "ठ", "Tha (hard)")]), ("U", [(2, "उ, ऊ", "U, Oo")]), ("V, W", [(2, "वा, वी, वू, वे, वो", "Va, Vi, Vu, Ve, Vo")]), ("Y", [(8, "या, यी, यू", "Ya, Yi, Yu"), (9, "ये, यो", "Ye, Yo")])]
NAMES = [("मयंक", "Mayank", 5), ("सार्थक", "Sarthak", 11), ("चाहत", "Chahat", 12), ("चिराग", "Chirag", 12), ("जया", "Jaya", 10), ("तुषार", "Tushar", 7), ("सोनाक्षी", "Sonakshi", 11), ("महक", "Mehak", 5), ("चारु", "Charu", 12), ("यशी", "Yashi", 8), ("वर्षा", "Varsha", 2),
         ("युग", "Yug", 8), ("युवराज", "Yuvraj", 8), ("लवप्रीत", "Lovepreet", 1), ("लक्ष्य", "Lakshya", 1), ("सतीश", "Satish", 11), ("जगदीश", "Jagdish", 10), ("मोनी", "Moni", 5), ("डूंगर", "Dungar", 4), ("योगेश", "Yogesh", 9), ("खुशी", "Khushi", 10), ("तोरल", "Toral", 8)]
def naam(l):
    f = ("en/" if l == "en" else "") + "naam-akshar-calculator.html"; s = rd(f); e = l == "en"; N = EN if e else HI
    rows = "".join(f'<tr><td><b>{k}</b></td><td>' + "".join(f'{N[i - 1]}<small data-t>{en if e else hi}</small>' for i, hi, en in v) + "</td></tr>" for k, v in AZ)
    nm = "".join(f"<li>{en if e else hi} <small>{N[i - 1]}</small></li>" for hi, en, i in NAMES); import seg; BND.update({hi: seg.translit(hi) for hi, _, _ in NAMES}); BND["वर्षा"] = "বর্ষা"
    H = ("Rashi from the first letter: A to Z", "Find the first letter of the name as you write it in English. Where one letter has two sounds, both are shown.", "Letter", "Rashi and sound", "Rashi of names people often search", "Name", "Rashi", "Your name is not here? Type it in the box at the top.") if e else \
        ("अंग्रेज़ी अक्षर से राशि: A से Z तक", "नाम का पहला अक्षर अंग्रेज़ी में जैसे लिखते हैं, वह देखिए। जहाँ एक अक्षर की दो आवाज़ें हैं, वहाँ दोनों दी हैं।", "अक्षर", "राशि और आवाज़", "अक्सर खोजे जाने वाले नामों की राशि", "नाम", "राशि", "आपका नाम यहाँ नहीं है? ऊपर के बॉक्स में लिखकर देखिए।")
    h = f'<section class="rp-s" id="a-se-z"><h2>{H[0]}</h2><p>{H[1]}</p><table class="rp-tb ak-r"><thead><tr><th scope="col">{H[2]}</th><th scope="col">{H[3]}</th></tr></thead><tbody>{rows}</tbody></table><h3>{H[4]}</h3><ul data-n class="ak-l">{nm}</ul><p>{H[7]}</p></section>'
    s = block(s, "a-se-z", h, '<section class="rp-s" id="rashi-naam">'); wr(f, s)
    BND.update({"अंग्रेज़ी अक्षर से राशि: A से Z तक": "ইংরেজি অক্ষর থেকে রাশি: A থেকে Z", "नाम का पहला अक्षर अंग्रेज़ी में जैसे लिखते हैं, वह देखिए। जहाँ एक अक्षर की दो आवाज़ें हैं, वहाँ दोनों दी हैं।": "নামের প্রথম অক্ষর ইংরেজিতে যেভাবে লেখেন, সেটি দেখুন। যেখানে এক অক্ষরের দুটি উচ্চারণ, সেখানে দুটিই দেওয়া আছে।", "अक्षर": "অক্ষর", "राशि और आवाज़": "রাশি ও উচ্চারণ", "अक्सर खोजे जाने वाले नामों की राशि": "যেসব নামের রাশি প্রায়ই খোঁজা হয়", "नाम": "নাম", "राशि": "রাশি", "आपका नाम यहाँ नहीं है? ऊपर के बॉक्स में लिखकर देखिए।": "আপনার নাম এখানে নেই? উপরের ঘরে লিখে দেখুন।"})
# ---------- 2 ----------
LORD = "मंगल शुक्र बुध चंद्र सूर्य बुध शुक्र मंगल गुरु शनि शनि गुरु".split(); SYM = ["मेढ़ा", "बैल", "जुड़वाँ जोड़ा", "केकड़ा", "शेर", "कन्या", "तराज़ू", "बिच्छू", "धनुष", "मगर", "घड़ा", "दो मछलियाँ"]; SYB = ["মেষ (ভেড়া)", "ষাঁড়", "যমজ জুটি", "কাঁকড়া", "সিংহ", "কুমারী কন্যা", "দাঁড়িপাল্লা", "বিছে", "ধনুক", "মকর (কুমির)", "কলস", "দুটি মাছ"]
NAK = ["अश्विनी, भरणी, कृत्तिका", "कृत्तिका, रोहिणी, मृगशिरा", "मृगशिरा, आर्द्रा, पुनर्वसु", "पुनर्वसु, पुष्य, आश्लेषा", "मघा, पूर्वा फाल्गुनी, उत्तरा फाल्गुनी", "उत्तरा फाल्गुनी, हस्त, चित्रा", "चित्रा, स्वाती, विशाखा", "विशाखा, अनुराधा, ज्येष्ठा", "मूल, पूर्वाषाढ़ा, उत्तराषाढ़ा", "उत्तराषाढ़ा, श्रवण, धनिष्ठा", "धनिष्ठा, शतभिषा, पूर्वा भाद्रपद", "पूर्वा भाद्रपद, उत्तरा भाद्रपद, रेवती"]
NB = dict(zip("अश्विनी भरणी कृत्तिका रोहिणी मृगशिरा आर्द्रा पुनर्वसु पुष्य आश्लेषा मघा".split() + ["पूर्वा फाल्गुनी", "उत्तरा फाल्गुनी", "हस्त", "चित्रा", "स्वाती", "विशाखा", "अनुराधा", "ज्येष्ठा", "मूल", "पूर्वाषाढ़ा", "उत्तराषाढ़ा", "श्रवण", "धनिष्ठा", "शतभिषा", "पूर्वा भाद्रपद", "उत्तरा भाद्रपद", "रेवती"], "অশ্বিনী ভরণী কৃত্তিকা রোহিণী মৃগশিরা আর্দ্রা পুনর্বসু পুষ্যা অশ্লেষা মঘা পূর্বফাল্গুনী উত্তরফাল্গুনী হস্তা চিত্রা স্বাতী বিশাখা অনুরাধা জ্যেষ্ঠা মূলা পূর্বাষাঢ়া উত্তরাষাঢ়া শ্রবণা ধনিষ্ঠা শতভিষা পূর্বভাদ্রপদ উত্তরভাদ্রপদ রেবতী".split()))
def rashi():
    s = rd("rashi.html"); rows = "".join(f"<tr><td>{i + 1}. {HI[i]}<small>{EN[i]}</small></td><td>{LORD[i]}<small>{SYM[i]}</small></td><td>{NAK[i]}</td></tr>" for i in range(12))
    h = f'<section class="rp-s" id="naam-kram"><h2>12 राशियों के नाम क्रम से, हिंदी और अंग्रेज़ी में</h2><p>कुंडली में राशि का नंबर यही होता है: 1 मतलब मेष, 12 मतलब मीन।</p><table class="rp-tb"><thead><tr><th scope="col">राशि</th><th scope="col">स्वामी और चिह्न</th><th scope="col">नक्षत्र</th></tr></thead><tbody>{rows}</tbody></table></section>'
    i = s.index('<section class="rp-s">\n<h2>अक्सर पूछे') if 'id="naam-kram"' not in s else s.index('<section class="rp-s" id="naam-kram">')
    s = re.sub(r'<section class="rp-s" id="naam-kram">.*?</section>\n?', "", s, flags=re.S); s = s[:i] + h + "\n" + s[i:]
    q, a = "किस राशि का स्वामी कौन है?", "मेष और वृश्चिक के स्वामी मंगल, वृषभ और तुला के शुक्र, मिथुन और कन्या के बुध, कर्क के चंद्र, सिंह के सूर्य, धनु और मीन के गुरु, मकर और कुंभ के शनि हैं।"
    i = s.index("</details>\n</section>") if "</details>\n</section>" in s else s.rindex("</details>"); s = faq(s, [(q, a)]); wr("rashi.html", s)
    BND.update({"12 राशियों के नाम क्रम से, हिंदी और अंग्रेज़ी में": "ক্রম অনুযায়ী ১২টি রাশির নাম, বাংলা ও ইংরেজিতে", "कुंडली में राशि का नंबर यही होता है: 1 मतलब मेष, 12 मतलब मीन।": "কুণ্ডলীতে রাশির নম্বর এটাই: ১ মানে মেষ, ১২ মানে মীন।", "स्वामी और चिह्न": "অধিপতি ও প্রতীক", "नक्षत्र": "নক্ষত্র", q: "কোন রাশির অধিপতি কে?",
        a: "মেষ ও বৃশ্চিকের অধিপতি মঙ্গল, বৃষ ও তুলার শুক্র, মিথুন ও কন্যার বুধ, কর্কটের চন্দ্র, সিংহের সূর্য, ধনু ও মীনের বৃহস্পতি, মকর ও কুম্ভের শনি।"})
    RB = "মেষ বৃষ মিথুন কর্কট সিংহ কন্যা তুলা বৃশ্চিক ধনু মকর কুম্ভ মীন".split(); D = str.maketrans("0123456789", "০১২৩৪৫৬৭৮৯")
    for i in range(12): BND[f"{i + 1}. {HI[i]}"] = f"{str(i + 1).translate(D)}. {RB[i]}"; BND[NAK[i]] = ", ".join(NB[x] for x in NAK[i].split(", ")); BND.setdefault(SYM[i], SYB[i]) if SYM[i] != "कन्या" else None
# ---------- 3 ----------
def facts(s):
    kv = [re.findall(r"<span>(?:<b>)?([^<]*)", x) for x in re.findall(r"<li>(.*?)</li>", re.search(r'pg-kv">(.*?)</ul>', s, re.S)[1], re.S)]
    w = [[re.sub("<[^>]+>", "", a) for a in re.findall(r"<a [^>]*>.*?</a>", x)] for x in re.findall(r"(?:योनि-मेल \(|योनि वैर \(|Good yoni match \(|Yoni enmity \(|যোনি-মিল \(|যোনি বৈর \()(.*?)</p>", s, re.S)[:2]]
    return [x[1].strip() for x in kv], w[0], w[1], re.search(r"<h1[^>]*>(.*?)</h1>", s, re.S)[1]
def nak():
    for f in sorted(glob.glob(R + "*-nakshatra.html")):
        f = os.path.basename(f); T = {}
        for l, p in (("hi", ""), ("en", "en/"), ("bn", "bn/")):
            s = rd(p + f); k, good, bad, h1 = facts(s); n = re.sub("<[^>]+>", "", h1).strip(); sym, yo = k[2], k[4]; j = lambda a: ", ".join(a)
            if l == "hi": qa = [(f"{n} का प्रतीक और पशु (योनि) क्या है?", f"{n} का प्रतीक है: {sym}। इसकी योनि यानी पशु {yo} है।"), (f"क्या {n} विवाह के लिए अच्छा है?", f"कोई नक्षत्र अपने-आप अच्छा या बुरा नहीं होता। योनि के हिसाब से इसका अच्छा मेल इनसे है: {j(good)}। योनि वैर इनसे है: {j(bad)}। फ़ैसला पूरे 36 गुण और दोनों कुंडलियों से होता है।")]
            elif l == "en": qa = [(f"What are the symbol and animal (yoni) of {n}?", f"The symbol of {n} is: {sym[0].lower() + sym[1:]}. Its yoni, the animal, is {yo.lower()}."), (f"Is {n} good for marriage?", f"No nakshatra is good or bad for marriage by itself. By yoni it matches well with {j(good)}, and has yoni enmity with {j(bad)}. The decision comes from all 36 gunas and both charts.")]
            else: qa = [(f"{n}ের প্রতীক ও পশু (যোনি) কী?", f"{n}ের প্রতীক হল: {sym}। এর যোনি, অর্থাৎ পশু, {yo}।"), (f"{n} কি বিয়ের জন্য ভালো?", f"কোনো নক্ষত্র নিজে থেকে ভালো বা খারাপ হয় না। যোনি অনুযায়ী এর ভালো মিল এদের সঙ্গে: {j(good)}। যোনি বৈর এদের সঙ্গে: {j(bad)}। সিদ্ধান্ত হয় পুরো ৩৬ গুণ ও দুজনের কুণ্ডলী দেখে।")]
            T[l] = qa
            if l != "bn":
                s = faq(s, qa)
                if l == "en":
                    s = s.replace(f"{n} — Nature, Career, Marriage, Name Letters and Remedies", f"{n}: Lord, Symbol, Nature, Marriage, Career and Name Letters")
                wr(p + f, s)
        for (q, a), (qb, ab) in zip(T["hi"], T["bn"]): BND[q] = qb; BND[a] = ab
# ---------- 4 ----------
def holi():
    s = rd("holi-2027.html")
    s = faq(s, [("होली का डांडा (डंडा) 2027 में कब गड़ेगा?", "कई जगह डांडा माघ पूर्णिमा को गाड़ते हैं, जो शनिवार, 20 फ़रवरी 2027 को है। कुछ जगह यह होलाष्टक शुरू होने पर, यानी 16 मार्च 2027 को गाड़ा जाता है। अपने गाँव या मोहल्ले की परंपरा मानिए।"),
                ("होलाष्टक 2027 कब से कब तक है?", "फाल्गुन शुक्ल अष्टमी, मंगलवार 16 मार्च 2027 से होलिका दहन, रविवार 21 मार्च तक। परंपरा में इन दिनों विवाह और गृह प्रवेश जैसे शुभ काम नहीं करते।")]); wr("holi-2027.html", s)
naam("hi"); naam("en"); rashi(); nak(); holi()
p = R + "tools/bn/dict.json"; D = json.load(open(p, encoding="utf-8")); D.update({k: v for k, v in BND.items() if k not in D or k in ("",)}); json.dump(D, open(p, "w", encoding="utf-8"), ensure_ascii=False, indent=0)
print(len(BND), "Bengali texts")
