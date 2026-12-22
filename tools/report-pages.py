#!/usr/bin/env python3
"""Builds the sales pages of the two paid reports, in Hindi and English, from the KP page's shell:
   vivah-milan-report.html (₹399, couple)  and  prem-report.html (₹299, love life)
   plus en/ copies. Run from the repo root:  python3 tools/report-pages.py"""
import json, re, os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = "https://jyotishtark.in/"

def rd(p): return open(os.path.join(ROOT, p), encoding="utf-8").read()

# ---------------------------------------------------------------- content
def person_fields(p, hi, en):
    T = (lambda h, e: e) if en else (lambda h, e: h)
    lab = f'<legend>{hi}</legend>' if hi else ''
    return f'''<fieldset class="rp-p">{lab}
        <label>{T("पूरा नाम *", "Full name *")}<input id="{p}Name" type="text" autocomplete="off" placeholder="{T("जैसे प्रिया शर्मा", "e.g. Priya Sharma") if p == "g" else T("जैसे राहुल शर्मा", "e.g. Rahul Sharma")}"></label>
        <label>{T("जन्मतिथि *", "Date of birth *")}<input id="{p}Dob" type="date" min="1900-01-01" max="2100-12-31"></label>
        <label>{T("जन्म समय *", "Time of birth *")}<input id="{p}Time" type="time"><small>{T("AM (सुबह) / PM (दोपहर-शाम) ध्यान से चुनें", "Choose AM / PM carefully")}</small></label>
        <label>{T("जन्म स्थान *", "Place of birth *")}<input id="{p}Place" type="text" placeholder="{T("शहर के 2-3 अक्षर लिखें, जैसे Luc", "Type 2-3 letters of the city, e.g. Luc")}" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="{p}PlaceList"><ul id="{p}PlaceList" class="kp-list" role="listbox" hidden></ul></label>
      </fieldset>'''

def lang_radio(en):
    T = (lambda h, e: e) if en else (lambda h, e: h)
    return f'''<fieldset class="kp-lang" style="grid-column:1/-1"><legend>{T("रिपोर्ट की भाषा:", "Report language:")}</legend><label><input type="radio" name="rpLang" value="hi"{"" if en else " checked"}> हिंदी</label><label><input type="radio" name="rpLang" value="en"{" checked" if en else ""}> English</label></fieldset>'''

PAGES = {
  "vivah": {
    "slug": "vivah-milan-report.html", "price": 399,
    "hi": {
      "title": "विवाह मिलान रिपोर्ट ₹399 — कुंडली मिलान, मंगल दोष और आपके लिए विवाह मुहूर्त 2027 | Jyotish Tark",
      "desc": "एक रिपोर्ट, एक दाम: 36 गुण मिलान, वर-वधू दोनों की मंगल दोष जाँच, दोनों की कुंडली में विवाह योग और 2027 के वे मुहूर्त जो आप दोनों की कुंडली के अनुसार शुभ हैं। हिंदी या English PDF।",
      "kw": "vivah milan report, kundali milan report, marriage matching report, guna milan pdf, manglik check, vivah muhurat 2027, विवाह मिलान रिपोर्ट, कुंडली मिलान रिपोर्ट",
      "crumb": "विवाह मिलान रिपोर्ट",
      "tag": "शादी का सीज़न · जनवरी–जून 2027",
      "h1": "विवाह मिलान रिपोर्ट — मिलान, मंगल दोष और मुहूर्त एक साथ",
      "lead": "वर और वधू का जन्म विवरण डालें। गुण मिलान, दोनों की मंगल दोष जाँच, दोनों की कुंडली में विवाह का योग और 2027 के आप दोनों के लिए शुभ मुहूर्त — एक ही PDF में, ₹399 में।",
      "cta": "मिलान शुरू करें",
    },
    "en": {
      "title": "Marriage Match Report ₹399 — kundali milan, Mangal dosha and your wedding muhurats 2027 | Jyotish Tark",
      "desc": "One report, one price: 36-guna matching, Mangal dosha check for both, marriage in both charts and the 2027 muhurats that suit both your charts. Hindi or English PDF.",
      "kw": "marriage match report, kundali milan report, guna milan pdf, manglik check, wedding muhurat 2027, vivah milan report",
      "crumb": "Marriage Match Report",
      "tag": "Wedding season · January–June 2027",
      "h1": "Marriage Match Report — matching, Mangal dosha and muhurat together",
      "lead": "Enter the birth details of the groom and the bride. Guna milan, Mangal dosha for both, the promise of marriage in both charts and the 2027 muhurats that suit you both — in one PDF, for ₹399.",
      "cta": "Start the match",
    },
  },
  "prem": {
    "slug": "prem-report.html", "price": 299,
    "hi": {
      "title": "प्रेम जीवन रिपोर्ट ₹299 — लव मैरिज योग, प्रेम का समय और जीवनसाथी | Jyotish Tark",
      "desc": "आपकी कुंडली से प्रेम जीवन की विस्तृत रिपोर्ट: आप कैसे प्रेम करते हैं, लव मैरिज या अरेंज्ड, प्रेम के अनुकूल समय, किस राशि से मेल, जीवनसाथी का स्वरूप, विवाह का समय और मंगल दोष। हिंदी या English PDF।",
      "kw": "love life report, love marriage yog, prem vivah yog, love horoscope report, jeevansathi kaisa hoga, प्रेम जीवन रिपोर्ट, लव मैरिज योग",
      "crumb": "प्रेम जीवन रिपोर्ट",
      "tag": "शुक्र · 5वाँ भाव · 7वाँ भाव",
      "h1": "प्रेम जीवन रिपोर्ट — आपकी कुंडली से",
      "lead": "लव मैरिज होगी या अरेंज्ड? प्रेम के लिए कौन-सा समय अनुकूल है? जीवनसाथी कैसा होगा? — ये सब आपकी कुंडली के शुक्र, 5वें और 7वें भाव से, एक PDF में, ₹299 में।",
      "cta": "रिपोर्ट बनाएँ",
    },
    "en": {
      "title": "Love Life Report ₹299 — love marriage yoga, timing of love and your partner | Jyotish Tark",
      "desc": "A detailed love-life reading from your chart: how you love, love or arranged marriage, favourable times for love, which Moon signs match you, the nature of your partner, timing of marriage and Mangal dosha. Hindi or English PDF.",
      "kw": "love life report, love marriage yoga, love horoscope report, who will be my partner, marriage timing report",
      "crumb": "Love Life Report",
      "tag": "Venus · 5th house · 7th house",
      "h1": "Love Life Report — from your birth chart",
      "lead": "Love marriage or arranged? When is a good time for love? What will your partner be like? — all from Venus and the 5th and 7th houses of your chart, in one PDF, for ₹299.",
      "cta": "Make my report",
    },
  },
}

def main_html(key, en):
    P = PAGES[key]; T = (lambda h, e: e) if en else (lambda h, e: h); C = P["en" if en else "hi"]
    pre = "en/" if en else ""
    me = pre + P["slug"]
    if key == "vivah":
        form = f'''
    <form id="rpForm" data-product="vivah" class="kp-form rp-form" novalidate autocomplete="off">
      {person_fields("b", T("वर (लड़का)", "Groom"), en)}
      {person_fields("g", T("वधू (लड़की)", "Bride"), en)}
      {lang_radio(en)}
      <p id="rpErr" class="kp-err" role="alert" hidden style="grid-column:1/-1"></p>
      <div class="kp-btns" style="grid-column:1/-1"><button type="submit" class="kp-btn">{T("मुफ़्त सारांश देखें", "See the free summary")}</button><a id="rpPay" href="{me}#rp-form" class="kp-btn gold">💳 {T("पूरी रिपोर्ट ₹399 — वॉलेट से", "Full report ₹399 — from wallet")}</a></div>
    </form>'''
        items = [
          T("<b>अष्टकूट गुण मिलान</b> — आठों कूट (वर्ण से नाड़ी तक) की पूरी सारणी, कुल गुण, हर दोष का अर्थ और शास्त्रीय परिहार", "<b>Ashtakoot guna milan</b> — the full table of all eight kootas (Varna to Nadi), the total, what each dosha means and its classical cancellations"),
          T("<b>दोनों की मंगल दोष जाँच</b> — लग्न, चंद्र और शुक्र तीनों से; दोष कम करने वाले कारण, और मिलान में दोष का संतुलन (साम्य)", "<b>Mangal dosha for both</b> — from the ascendant, Moon and Venus; reducing factors, and whether the doshas balance each other"),
          T("<b>दोनों की कुंडली में विवाह का योग</b> (के.पी. पद्धति) — जीवनसाथी का स्वरूप, विवाह का वादा, समय और गृहस्थी", "<b>Marriage in both charts</b> (KP method) — the nature of the partner, the promise and timing of marriage, home life"),
          T("<b>दोनों के लिए साझा अनुकूल समय</b> — जब दोनों की दशा विवाह के भावों को एक साथ सक्रिय करे", "<b>A common favourable time</b> — when both dashas activate the houses of marriage together"),
          T("<b>आपके लिए विवाह मुहूर्त 2027</b> — शुद्ध मुहूर्तों में से वे दिन जो दोनों के चंद्र बल और तारा बल से ठीक हैं; वधू का गुरु बल और वर का सूर्य बल भी", "<b>Your wedding muhurats 2027</b> — out of the clean muhurats, the days that pass Chandra bal and Tara bal for both; with Guru bal for the bride and Surya bal for the groom"),
          T("<b>एक नज़र में सारांश</b> (✓ / ! / ✗) और सरल, घर पर होने वाले उपाय", "<b>A one-page summary</b> (✓ / ! / ✗) and simple remedies you can do at home"),
        ]
        price_line = T("₹399 <small>· लगभग 15–20 पेज PDF · हिंदी या English · भुगतान की पुष्टि होते ही</small>", "₹399 <small>· about 15–20 page PDF · Hindi or English · as soon as payment is confirmed</small>")
        h2form = T("वर और वधू का जन्म विवरण", "Birth details of the groom and the bride")
        formNote = T("पहले मुफ़्त सारांश देखें — गुण, मंगल दोष और निष्कर्ष। पूरी रिपोर्ट भुगतान के बाद इसी पेज पर खुलती है।", "See the free summary first — gunas, Mangal dosha and the verdict. The full report opens on this page after payment.")
        how = [
          (T("गुण मिलान", "Guna milan"), T("वर-वधू के जन्म के चंद्रमा की राशि, नक्षत्र और चरण से — वही अष्टकूट नियम जो पंचांगों में दिए हैं। नाड़ी और भकूट के परिहार (अपवाद) भी जाँचे जाते हैं।", "From the Moon sign, nakshatra and pada of both — the same ashtakoot rules given in the almanacs. The cancellations of Nadi and Bhakoot are checked too.")),
          (T("मंगल दोष", "Mangal dosha"), T("मंगल की स्थिति लग्न, चंद्र और शुक्र से देखी जाती है; मंगल की अपनी या उच्च राशि, गुरु की दृष्टि जैसे कारण दोष कम करते हैं। दोनों मांगलिक हों तो दोष संतुलित माना जाता है।", "Mars is checked from the ascendant, Moon and Venus; factors such as Mars in its own or exalted sign or Jupiter’s aspect reduce the dosha. If both are manglik, the dosha is treated as balanced.")),
          (T("मुहूर्त", "Muhurat"), T("2027 के हर दिन की मिनट-दर-मिनट गणना: शुभ नक्षत्र, तिथि, योग; गुरु-शुक्र अस्त, खरमास और चातुर्मास नहीं। फिर आप दोनों की कुंडली से चंद्र बल और तारा बल। समय लखनऊ के अनुसार।", "A minute-by-minute scan of every day of 2027: good nakshatra, tithi and yoga; no Jupiter/Venus combustion, Kharmas or Chaturmas. Then Chandra bal and Tara bal from both your charts. Times for Lucknow.")),
        ]
        faq = [
          (T("₹399 की विवाह मिलान रिपोर्ट में क्या है?", "What is in the ₹399 Marriage Match Report?"), T("गुण मिलान (36 गुण), वर और वधू दोनों की मंगल दोष जाँच, दोनों की कुंडली में विवाह का योग और समय, दोनों के लिए साझा अनुकूल दशा-समय और 2027 के वे विवाह मुहूर्त जो आप दोनों की कुंडली के अनुसार शुभ हैं — एक PDF में।", "Guna milan (36 gunas), Mangal dosha check for both, marriage promise and timing in both charts, common favourable dasha periods, and the 2027 wedding muhurats that suit both your charts — in one PDF.")),
          (T("मुफ़्त कुंडली मिलान और इस रिपोर्ट में क्या अंतर है?", "How is this different from the free kundali milan?"), T("मुफ़्त टूल केवल चंद्रमा से 36 गुण बताता है। यह रिपोर्ट दोनों की पूरी कुंडली देखती है — मंगल दोष का संतुलन, दोनों में विवाह का वादा, दोनों की दशा और आपके लिए छाँटे गए मुहूर्त।", "The free tool gives the 36 gunas from the Moon only. This report reads both full charts — Mangal dosha balance, the promise of marriage in both, both dashas and muhurats picked for you.")),
          (T("कम गुण आएँ तो क्या विवाह नहीं करना चाहिए?", "If the gunas are low, should we not marry?"), T("नहीं, केवल गुणों से निर्णय नहीं होता। रिपोर्ट हर दोष का परिहार और पूरी कुंडली का मिलान बताती है। जहाँ गंभीर विचार ज़रूरी हो, वहाँ हम साफ़ लिखते हैं और व्यक्तिगत परामर्श की सलाह देते हैं।", "No — gunas alone do not decide. The report shows each dosha’s cancellations and the match of the full charts. Where serious thought is needed, we say so plainly and suggest a personal consultation.")),
          (T("मुहूर्त किस शहर के लिए हैं?", "Which city are the muhurat times for?"), T("समय लखनऊ के सूर्योदय के अनुसार हैं। उत्तर भारत के दूसरे शहरों में कुछ मिनट का अंतर हो सकता है। फेरों का सटीक लग्न अपने पंडित जी से निकलवाएँ।", "Times are for Lucknow sunrise. Other cities of north India may differ by a few minutes. Have your pandit fix the exact lagna for the pheras.")),
          (T("रिपोर्ट कब और कैसे मिलेगी?", "When and how do I get the report?"), T("लॉगिन करके अपने वॉलेट बैलेंस से खरीदते ही रिपोर्ट इसी पेज पर खुलती है और आप PDF डाउनलोड कर सकते हैं। कोई समस्या हो तो WhatsApp +91 92364 91389 पर ऑर्डर नंबर भेजें।", "Sign in and buy from your wallet balance — the report opens on this page right away and you can download the PDF. For any problem, send your order number on WhatsApp +91 92364 91389.")),
        ]
        related = [("kundali-milan.html", T("मुफ़्त कुंडली मिलान", "Free kundali milan")), ("vivah-muhurat-2027.html", T("विवाह मुहूर्त 2027 (सभी तिथियाँ)", "Wedding muhurat 2027 (all dates)")), ("manglik-dosh-calculator.html", T("मांगलिक दोष कैलकुलेटर", "Manglik dosha calculator")), ("prem-report.html", T("प्रेम जीवन रिपोर्ट ₹299", "Love Life Report ₹299"))]
    else:
        form = f'''
    <form id="rpForm" data-product="prem" class="kp-form" novalidate autocomplete="off">
      {person_fields("p", "", en)}
      <label>{T("लिंग", "Gender")}<select id="pGender"><option value="">{T("चुनें", "Choose")}</option><option value="male">{T("पुरुष", "Male")}</option><option value="female">{T("स्त्री", "Female")}</option></select></label>
      <label>{T("वैवाहिक स्थिति", "Marital status")}<select id="pStatus"><option value="single">{T("अविवाहित", "Single")}</option><option value="married">{T("विवाहित", "Married")}</option></select><small>{T("विवाह के समय वाला भाग इसी से तय होता है", "This decides the marriage-timing part")}</small></label>
      {lang_radio(en)}
      <p id="rpErr" class="kp-err" role="alert" hidden style="grid-column:1/-1"></p>
      <div class="kp-btns" style="grid-column:1/-1"><button type="submit" class="kp-btn">{T("मुफ़्त नमूना देखें", "See a free preview")}</button><a id="rpPay" href="{me}#rp-form" class="kp-btn gold">💳 {T("पूरी रिपोर्ट ₹299 — वॉलेट से", "Full report ₹299 — from wallet")}</a></div>
    </form>'''
        items = [
          T("<b>आप प्रेम कैसे करते हैं</b> — चंद्रमा (मन की ज़रूरत), शुक्र (प्रेम का ग्रह) और 5वें भाव से", "<b>How you love</b> — from the Moon (what your mind needs), Venus (the planet of love) and the 5th house"),
          T("<b>लव मैरिज या अरेंज्ड?</b> — पाँच योगों की जाँच-सारणी (5वें-7वें भाव का संबंध, शुक्र, राहु) और साफ़ निष्कर्ष", "<b>Love or arranged marriage?</b> — a check table of five indications (5th–7th link, Venus, Rahu) and a clear conclusion"),
          T("<b>प्रेम और रिश्तों के अनुकूल समय</b> — अगले 6 वर्षों की दशा से", "<b>Favourable times for love</b> — from the dashas of the next 6 years"),
          T("<b>किस राशि से मेल अच्छा</b> — भकूट नियम से अनुकूल चंद्र राशियाँ और नाड़ी दोष वाले नक्षत्र", "<b>Who matches you</b> — favourable Moon signs by the Bhakoot rule and the nakshatras that form Nadi dosha"),
          T("<b>जीवनसाथी का स्वरूप</b>, <b>विवाह का वादा और समय</b>, <b>मंगल दोष</b> — के.पी. पद्धति से", "<b>The life partner</b>, <b>the promise and timing of marriage</b>, <b>Mangal dosha</b> — by the KP method"),
          T("व्यक्तित्व, मन, सावधानियाँ और आपकी कुंडली के अनुसार उपाय", "Personality, mind, cautions and remedies from your chart"),
        ]
        price_line = T("₹299 <small>· लगभग 15–20 पेज PDF · हिंदी या English · भुगतान की पुष्टि होते ही</small>", "₹299 <small>· about 15–20 page PDF · Hindi or English · as soon as payment is confirmed</small>")
        h2form = T("अपना जन्म विवरण भरें", "Enter your birth details")
        formNote = T("सही जन्म समय ज़रूरी है — के.पी. में कुछ मिनट का अंतर भी उप-स्वामी बदल सकता है। पहले मुफ़्त नमूना देखें।", "An accurate birth time matters — in KP even a few minutes can change a sub-lord. See the free preview first.")
        how = [
          (T("5वाँ भाव — प्रेम", "5th house — love"), T("5वें कस्प का उप-स्वामी किन भावों का कारक है, यह प्रेम के वादे और रूप को बताता है। 7वें (विवाह) से जुड़ाव लव मैरिज का संकेत है।", "The houses signified by the 5th cusp sub-lord show the promise and form of love. A link with the 7th (marriage) points to a love marriage.")),
          (T("शुक्र और चंद्र", "Venus and Moon"), T("शुक्र की राशि, भाव, बल और साथ के ग्रह प्रेम के रंग को; चंद्र की राशि रिश्ते में मन की ज़रूरत को बताती है।", "Venus’s sign, house, strength and company show the colour of love; the Moon sign shows what the mind needs in a relationship.")),
          (T("दशा — समय", "Dasha — timing"), T("जिन ग्रहों की अंतर्दशा 5, 7 और 11 भावों को सक्रिय करती है, वे प्रेम और रिश्ते के अनुकूल समय हैं।", "The bhuktis of planets that activate houses 5, 7 and 11 are the favourable times for love and relationships.")),
        ]
        faq = [
          (T("₹299 की प्रेम जीवन रिपोर्ट में क्या है?", "What is in the ₹299 Love Life Report?"), T("आप प्रेम कैसे करते हैं, लव मैरिज या अरेंज्ड के योग, प्रेम के अनुकूल समय, किस राशि से मेल अच्छा, जीवनसाथी का स्वरूप, विवाह का वादा और समय, मंगल दोष, व्यक्तित्व और उपाय — लगभग 15–20 पेज PDF।", "How you love, love vs arranged marriage, favourable times for love, which Moon signs match you, the nature of your partner, the promise and timing of marriage, Mangal dosha, personality and remedies — about 15–20 pages.")),
          (T("क्या रिपोर्ट बताएगी कि मेरी लव मैरिज पक्की होगी?", "Will the report tell me my love marriage is certain?"), T("नहीं — कोई भी ईमानदार ज्योतिषी पक्का वादा नहीं करता। रिपोर्ट बताती है कि आपकी कुंडली में कितने योग हैं और कौन-सा समय अधिक अनुकूल है। निर्णय और प्रयास आपके हैं।", "No — no honest astrologer promises certainty. The report shows how many indications your chart has and which times are more favourable. The choices and effort are yours.")),
          (T("अपने पार्टनर से मेल देखना हो तो?", "What if I want to check the match with my partner?"), T("दो लोगों के मिलान के लिए <a href=\"{0}vivah-milan-report.html\">विवाह मिलान रिपोर्ट (₹399)</a> लें — उसमें गुण मिलान, दोनों का मंगल दोष और आप दोनों के लिए मुहूर्त हैं।".format(pre), "For two people, take the <a href=\"{0}vivah-milan-report.html\">Marriage Match Report (₹399)</a> — it has guna milan, Mangal dosha for both and muhurats for you both.".format(pre))),
          (T("जन्म समय पक्का न हो तो?", "What if my birth time is not exact?"), T("चंद्र और शुक्र से जुड़े भाग ठीक रहेंगे, पर भाव-आधारित भाग (के.पी.) बदल सकते हैं। ऐसे में पहले WhatsApp पर बात कर लें।", "The Moon and Venus parts stay valid, but the house-based (KP) parts can change. In that case, talk to us on WhatsApp first.")),
          (T("रिपोर्ट कब और कैसे मिलेगी?", "When and how do I get the report?"), T("लॉगिन करके अपने वॉलेट बैलेंस से खरीदते ही रिपोर्ट इसी पेज पर खुलती है और आप PDF डाउनलोड कर सकते हैं। कोई समस्या हो तो WhatsApp +91 92364 91389 पर ऑर्डर नंबर भेजें।", "Sign in and buy from your wallet balance — the report opens on this page right away and you can download the PDF. For any problem, send your order number on WhatsApp +91 92364 91389.")),
        ]
        related = [("vivah-milan-report.html", T("विवाह मिलान रिपोर्ट ₹399", "Marriage Match Report ₹399")), ("kundali-milan.html", T("मुफ़्त कुंडली मिलान", "Free kundali milan")), ("manglik-dosh-calculator.html", T("मांगलिक दोष कैलकुलेटर", "Manglik dosha calculator")), ("kp-astrology.html", T("पूरी KP जन्मपत्रिका ₹299", "Full KP Janmapatri ₹299"))]

    howh = "".join(f"<div><h3>{a}</h3><p>{b}</p></div>" for a, b in how)
    faqh = "".join(f'<details><summary>{q}</summary><div class="in"><p>{a}</p></div></details>' for q, a in faq)
    relh = " · ".join(f'<a href="{pre}{u}" style="color:#7A1F1F;font-weight:700">{t}</a>' for u, t in related)
    honest = T("हम क्या नहीं करते: कोई गारंटी, डर दिखाकर महँगे उपाय, या नकली रेटिंग। रिपोर्ट गणना पर आधारित पारंपरिक मार्गदर्शन है — अंतिम निर्णय आपका और आपके परिवार का है।",
               "What we do not do: guarantees, expensive remedies sold through fear, or fake ratings. The report is traditional guidance based on calculation — the final decision is yours and your family’s.")
    main = f'''
    <section class="cosmic-bg rounded-2xl shadow-2xl max-w-6xl mx-4 md:mx-auto mt-6 p-8 md:p-12 text-center relative overflow-hidden no-print">
        <div class="relative z-10">
            <span class="inline-block bg-amber-500/20 border border-amber-400/40 text-amber-300 text-xs md:text-sm font-bold px-4 py-1.5 rounded-full mb-4">{C["tag"]}</span>
            <h1 class="text-3xl md:text-5xl font-bold text-white mb-4 hindi">{C["h1"]}</h1>
            <p class="text-lg md:text-xl text-purple-100 mb-8 max-w-3xl mx-auto hindi">{C["lead"]}</p>
            <a href="{me}#rp-form" class="primary-button">{C["cta"]}</a>
        </div>
    </section>

<div class="kp-wrap">
  <section id="rp-form" class="kp-sec">
    <h2>{h2form}</h2>
    <p>{formNote}</p>{form}
  </section>

  <section id="rp-paid" class="kp-sec kp-paid">
    <h2>{T("पूरी रिपोर्ट में क्या मिलेगा", "What the full report contains")}</h2>
    <p class="kp-price">{price_line}</p>
    <ul>{"".join(f"<li>{x}</li>" for x in items)}</ul>
    <div class="kp-btns"><a href="{me}#rp-form" class="kp-btn gold" onclick="var b=document.getElementById('rpPay');if(b){{event.preventDefault();b.click();}}">💳 {T(f"₹{P['price']} — वॉलेट से खरीदें", f"₹{P['price']} — buy from wallet")}</a></div>
    <div class="kp-promo"><label for="rpPromo" style="display:block;font-weight:700;color:#7A1F1F">🎟️ {T("प्रोमो / फ़्री कोड", "Promo / free code")}</label>
      <form id="rpPromoForm" novalidate><input id="rpPromo" name="rpPromo" type="text" autocomplete="off" placeholder="{T("कोड लिखें", "Enter code")}"><button type="submit" class="kp-btn">{T("लागू करें", "Apply")}</button></form>
      <p id="rpPromoMsg" aria-live="polite"></p></div>
    <p style="font-size:14px;color:#6B5444">{T("कूपन कोड हो तो भुगतान वाले बॉक्स में लिखें। भुगतान उसी फ़ोन/ब्राउज़र से करें जिसमें विवरण भरा है। कोई समस्या हो तो WhatsApp +91 92364 91389।", "If you have a coupon code, type it in the payment box. Pay from the same phone/browser where you filled the details. For any problem, WhatsApp +91 92364 91389.")}</p>
  </section>

  <section class="kp-sec">
    <h2>{T("गणना कैसे होती है", "How it is calculated")}</h2>
    <div class="kp-grid">{howh}</div>
    <p>{T("ग्रहों की स्थिति स्विस एफ़ेमेरिस से मिलान किए गए इंजन से निकलती है। राशि कुंडली, नवांश, नक्षत्र, गुण मिलान, मंगल दोष और मुहूर्त <b>लाहिड़ी अयनांश</b> से हैं — बिल्कुल वैसे ही जैसे हमारी <a href=\"{0}kundali-form.html\" style=\"color:#7A1F1F;font-weight:700\">मुफ़्त कुंडली</a> में; जीवनसाथी, विवाह का वादा और समय वाले भाग <a href=\"{0}kp-astrology.html\" style=\"color:#7A1F1F;font-weight:700\">के.पी. पद्धति</a> (के.पी. अयनांश) से। पूरी गणना आपके फ़ोन पर ही होती है।".format(pre), "Planet positions come from an engine checked against the Swiss Ephemeris. The rashi chart, navamsa, nakshatra, guna milan, Mangal dosha and muhurats use the <b>Lahiri ayanamsa</b> — exactly as in our <a href=\"{0}kundali-form.html\" style=\"color:#7A1F1F;font-weight:700\">free kundali</a>; the partner, marriage promise and timing parts use the <a href=\"{0}kp-astrology.html\" style=\"color:#7A1F1F;font-weight:700\">KP method</a> (KP ayanamsa). All the calculation happens on your own phone.".format(pre))}</p>
    <p class="kp-err" style="background:#FFFBF2;border-color:#E8DCC4;color:#4A3628;font-weight:500">{honest}</p>
    <p>{T("यह भी देखें", "See also")}: {relh}</p>
  </section>

  <section class="kp-sec kp-faq">
    <h2>{T("अक्सर पूछे जाने वाले प्रश्न", "Frequently asked questions")}</h2>
      {faqh}
  </section>
</div>
'''
    return main, faq, C

RP_CSS = """<style id="rp-css">
.rp-form{grid-template-columns:1fr 1fr}.rp-p{border:1px solid #E8DCC4;border-radius:14px;padding:12px 14px;margin:0;display:grid;gap:10px;background:#FFFCF6}.rp-p legend{font-weight:700;color:#7A1F1F;padding:0 6px;font-size:17px}
@media (max-width:700px){.rp-form{grid-template-columns:1fr}}
</style>
"""

def build(key, en):
    P = PAGES[key]
    src = rd("en/kp-astrology.html" if en else "kp-astrology.html")
    main, faq, C = main_html(key, en)
    url = SITE + ("en/" if en else "") + P["slug"]
    hi_url, en_url = SITE + P["slug"], SITE + "en/" + P["slug"]
    s = src
    # head
    s = re.sub(r"<title>.*?</title>", f"<title>{C['title']}</title>", s, count=1, flags=re.S)
    s = re.sub(r'<meta name="description" content="[^"]*"', f'<meta name="description" content="{C["desc"]}"', s, count=1)
    s = re.sub(r'<meta name="keywords" content="[^"]*"', f'<meta name="keywords" content="{C["kw"]}"', s, count=1)
    s = re.sub(r'<meta property="og:title" content="[^"]*"', f'<meta property="og:title" content="{C["h1"]}"', s, count=1)
    s = re.sub(r'<meta property="og:description" content="[^"]*"', f'<meta property="og:description" content="{C["desc"]}"', s, count=1)
    s = s.replace("https://jyotishtark.in/en/kp-astrology.html", en_url).replace("https://jyotishtark.in/kp-astrology.html", hi_url)
    strip = lambda t: re.sub(r"<[^>]+>", "", t)
    ld = {"@context": "https://schema.org", "@graph": [
        {"@type": "BreadcrumbList", "itemListElement": [{"@type": "ListItem", "position": 1, "name": "Home", "item": SITE + ("en/" if en else "")}, {"@type": "ListItem", "position": 2, "name": C["crumb"], "item": url}]},
        {"@type": "Service", "name": C["crumb"], "url": url, "provider": {"@type": "Person", "name": "Gyanendra Singh Tomar", "url": SITE + "about.html"}, "areaServed": "IN", "inLanguage": ["hi", "en"],
         "offers": {"@type": "Offer", "price": str(P["price"]), "priceCurrency": "INR", "url": url}},
        {"@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": strip(q), "acceptedAnswer": {"@type": "Answer", "text": strip(a)}} for q, a in faq]}]}
    s = re.sub(r'<script type="application/ld\+json">.*?</script>', '<script type="application/ld+json">\n' + json.dumps(ld, ensure_ascii=False, indent=1) + "\n    </script>", s, count=1, flags=re.S)
    # scripts
    s = s.replace('  <script src="jt-ref.js?v=6" defer></script>\n', "")
    extra = ('  <script src="jt-calc.js?v=4" defer></script>\n  <script src="vivah-muhurat-2027-data.js?v=1" defer></script>\n  <script src="vivah-report.js?v=5" defer></script>\n' if key == "vivah" else "")
    s = re.sub(r'  <script src="kp-page(-en)?\.js\?v=\d+" defer></script>\n', extra + '  <script src="report-page.js?v=4" defer></script>\n', s, count=1)
    s = s.replace('<script src="kp-report.js?v=11"', '<script src="kp-report.js?v=11"')
    s = s.replace('</style>\n</head>', '</style>\n' + RP_CSS + '</head>', 1) if '</style>\n</head>' in s else s.replace("</head>", RP_CSS + "</head>", 1)
    # nav: not the KP page
    s = s.replace(' aria-current="page"', "")
    # breadcrumb + main
    a = s.index('<nav aria-label="Breadcrumb"'); b = s.index("</nav>", a) + 6
    crumb = f'''<nav aria-label="Breadcrumb" class="max-w-6xl mx-auto px-4 mt-6 text-sm text-gray-400 no-print">
        <ol class="flex items-center space-x-2"><li><a href="{"en/" if en else "https://jyotishtark.in/"}" class="hover:text-amber-300">Home</a></li><li><span>/</span></li><li class="text-amber-300 font-medium">{C["crumb"]}</li></ol>
    </nav>'''
    s = s[:a] + crumb + s[b:]
    a = s.index('<section class="cosmic-bg'); b = s.index("    </main>")
    s = s[:a] + main.strip() + "\n" + s[b:]
    assert "kp-page" not in s and "kpForm" not in s, key
    out = os.path.join(ROOT, ("en/" if en else "") + P["slug"])
    open(out, "w", encoding="utf-8").write(s)
    print("wrote", out)

if __name__ == "__main__":
    for k in PAGES:
        for en in (False, True):
            build(k, en)
