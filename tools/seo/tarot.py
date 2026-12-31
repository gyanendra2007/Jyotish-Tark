"""Tarot page: title that answers the search (the 12 Dec one won place but lost clicks), honest "first 3 questions free", one sample reading.
   python3 tools/seo/tarot.py, then tools/bn/build.py tarot.html"""
import re, json, os
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))) + "/"
X = {"tarot.html": dict(
  t="Free Tarot Card Reading in Hindi: हाँ या ना, प्यार, शादी, नौकरी | फ्री टैरो कार्ड रीडिंग",
  d="वो मेरे बारे में क्या सोचते हैं? नौकरी मिलेगी? अपना सवाल लिखिए, 78 में से 3 कार्ड ख़ुद चुनिए और जवाब हिंदी में तुरंत पढ़िए। रोज़ 11 सवाल फ्री, लॉगिन नहीं।",
  lead=("मन में एक सवाल रखिए, तीन कार्ड चुनिए।", "हिंदी में फ्री टैरो रीडिंग: मन में एक सवाल रखिए, तीन कार्ड चुनिए।"),
  s=("रीडिंग कैसी मिलती है, एक नमूना", "नमूना प्रश्न: नौकरी बदलूँ या अभी रुकूँ?", [("tarot-two-of-swords.html", "two-of-swords", "टू ऑफ़ स्वॉर्ड्स", "अभी की स्थिति"), ("tarot-four-of-cups.html", "four-of-cups", "फ़ोर ऑफ़ कप्स", "रुकावट"), ("tarot-eight-of-pentacles.html", "eight-of-pentacles", "एट ऑफ़ पेंटाकल्स", "परिणाम")],
     "आप दो विकल्पों के बीच अटके हैं और फ़ैसला टल रहा है। रुकावट यह है कि काम से ऊब में सामने आया मौक़ा भी नज़र से छूट सकता है। आख़िरी कार्ड मेहनत और हुनर का है: अगले 1–4 हफ़्ते अपना हुनर निखारिए, जो मौक़े सामने हैं उन्हें लिखकर तुलना कीजिए, फिर फ़ैसला लीजिए।",
     "यह सिर्फ़ नमूना है। आपकी रीडिंग आपके प्रश्न और आपके चुने कार्डों से बनती है।", "टैरो कार्ड")),
 "en/tarot.html": dict(t=None, d="What does he feel about me? Will I get the job? Write your question, pick 3 of the 78 cards yourself and read the answer at once: love, ex, career, marriage. 11 questions free every day, no login.", lead=None,
  s=("What a reading looks like: a sample", "Sample question: should I change my job or stay for now?", [("en/tarot-two-of-swords.html", "two-of-swords", "Two of Swords", "Where you are"), ("en/tarot-four-of-cups.html", "four-of-cups", "Four of Cups", "What blocks you"), ("en/tarot-eight-of-pentacles.html", "eight-of-pentacles", "Eight of Pentacles", "Outcome")],
     "You are stuck between two options and the decision keeps moving. The block is boredom: an offer already in front of you may be missed. The last card is about effort and skill: spend the next 1–4 weeks sharpening your work, write down and compare the offers you have, then decide.",
     "This is only a sample. Your reading is made from your own question and the cards you pick.", "tarot card"))}
BN = {"हिंदी में फ्री टैरो रीडिंग: मन में एक सवाल रखिए, तीन कार्ड चुनिए।": "বাংলায় বিনামূল্যে ট্যারো রিডিং: মনে একটি প্রশ্ন রাখুন, তিনটি কার্ড বাছুন।", "रीडिंग कैसी मिलती है, एक नमूना": "রিডিং কেমন হয়, একটি নমুনা", "नमूना प्रश्न: नौकरी बदलूँ या अभी रुकूँ?": "নমুনা প্রশ্ন: চাকরি বদলাব, না এখন থাকব?", "टू ऑफ़ स्वॉर्ड्स": "টু অফ সোর্ডস", "फ़ोर ऑफ़ कप्स": "ফোর অফ কাপস", "एट ऑफ़ पेंटाकल्स": "এইট অফ পেন্টাকলস", "अभी की स्थिति": "এখনকার অবস্থা", "रुकावट": "বাধা", "परिणाम": "ফলাফল",
 X["tarot.html"]["s"][3]: "আপনি দুটি বিকল্পের মধ্যে আটকে আছেন, আর সিদ্ধান্ত পিছিয়ে যাচ্ছে। বাধা হল, কাজে একঘেয়েমির জন্য সামনে আসা সুযোগও চোখ এড়িয়ে যেতে পারে। শেষ কার্ডটি পরিশ্রম ও দক্ষতার: আগামী ১–৪ সপ্তাহ নিজের দক্ষতা বাড়ান, হাতে যে সুযোগ আছে সেগুলি লিখে তুলনা করুন, তারপর সিদ্ধান্ত নিন।",
 X["tarot.html"]["s"][4]: "এটি শুধু নমুনা। আপনার রিডিং তৈরি হয় আপনার প্রশ্ন ও আপনার বাছা কার্ড থেকে।"}
for f, x in X.items():
    s = open(R + f, encoding="utf-8").read(); old = re.search("<title>(.*?)</title>", s, re.S)[1]; od = re.search(r'name="description" content="([^"]*)', s)[1]
    if x["t"]: s = s.replace(f"<title>{old}</title>", f"<title>{x['t']}</title>"); s = re.sub(r'((?:og|twitter):title" content=")[^"]*', lambda m: m[1] + x["t"], s)
    s = s.replace(f'content="{od}"', f'content="{x["d"]}"'); s = re.sub(r'((?:og|twitter):description" content=")[^"]*', lambda m: m[1] + x["d"], s)
    if x["lead"]: s = s.replace(f"<p>{x['lead'][0]}</p>", f"<p>{x['lead'][1]}</p>")
    h, q, c, a, n, alt = x["s"]; s = re.sub(r'\s*<section class="tt-faq" id="namuna">.*?</section>', "", s, flags=re.S)
    g = "".join(f'<a href="{u}"><img src="/images/tarot/{i}.webp" alt="{w} {alt}" width="282" height="509" loading="lazy">{w}<small style="display:block;font-weight:400">{p}</small></a>' for u, i, w, p in c)
    k = '    <section class="tt-info"'; assert k in s; s = s.replace(k, f'    <section class="tt-faq" id="namuna"><h2 class="tt-h2">{h}</h2><p><b>{q}</b></p><div class="tt-gal">{g}</div><p>{a}</p><p>{n}</p></section>\n\n' + k, 1)
    open(R + f, "w", encoding="utf-8").write(s)
p = R + "tools/bn/dict.json"; D = json.load(open(p, encoding="utf-8")); [D.setdefault(k, v) for k, v in BN.items()]; json.dump(D, open(p, "w", encoding="utf-8"), ensure_ascii=False, indent=0)
