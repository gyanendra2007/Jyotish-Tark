"""Builds reports.html and en/reports.html — "Which report should I take?" comparison of every
report and service, from the Sampurna Kundali page shell.  Run: python3 tools/reports/build_hub.py"""
import re, json, html, os
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
esc = lambda s: html.escape(s, quote=True)

# (page, price, hi name, en name, hi question, en question, hi contents, en contents, birth time needed)
ROWS = [
 ('kundali-form.html', 'मुफ़्त', 'Free', 'मुफ़्त जन्म कुंडली', 'Free birth chart', 'बस अपनी कुंडली देखनी है', 'I just want to see my chart', 'लग्न-चंद्र कुंडली, ग्रह स्थिति, दशा, नक्षत्र — स्क्रीन पर', 'Lagna and Moon charts, planets, dasha, nakshatra — on screen', True),
 ('vivah-samay-report.html', '₹99', '₹99', 'विवाह समय रिपोर्ट', 'Marriage Timing Report', 'मेरी शादी कब होगी?', 'When will I marry?', 'सप्तम भाव, विवाह के सबसे संभावित समय (दशा + दोहरा गोचर), उपाय', 'the 7th house, most likely marriage periods (dasha + double transit), remedies', True),
 ('career-report.html', '₹99', '₹99', 'करियर रिपोर्ट', 'Career Report', 'नौकरी या व्यापार? कौन-सा क्षेत्र?', 'Job or business? Which field?', 'दशम भाव, D10, सही क्षेत्र, धन, दशा और 10 वर्ष, उपाय', '10th house, D10, the right field, money, dasha and 10 years, remedies', True),
 ('shiksha-report.html', '₹99', '₹99', 'शिक्षा रिपोर्ट', 'Education Report', 'कौन-सा विषय? परीक्षा का समय?', 'Which subject? When are exams favourable?', 'रुचि के विषय, पढ़ाई की बाधाएँ, परीक्षा व उच्च शिक्षा का समय, उपाय', 'likely subjects, study obstacles, exam and higher-study periods, remedies', True),
 ('videsh-yog-report.html', '₹99', '₹99', 'विदेश योग रिपोर्ट', 'Foreign Yoga Report', 'क्या मैं विदेश जाऊँगा/जाऊँगी?', 'Will I go abroad?', 'विदेश यात्रा, पढ़ाई-नौकरी, बसने के योग और समय, उपाय', 'yogas and timing for travel, study, work or settling abroad, remedies', True),
 ('santan-report.html', '₹99', '₹99', 'संतान रिपोर्ट', 'Children Report', 'संतान का योग और समय', 'Children — indications and timing', 'पंचम भाव, गुरु, अनुकूल समय, परंपरागत उपाय', '5th house, Jupiter, good periods, traditional remedies', True),
 ('shani-sade-sati-report.html', '₹99', '₹99', 'साढ़ेसाती रिपोर्ट', 'Sade Sati Report', 'मेरी साढ़ेसाती कब है, कैसी रहेगी?', 'When is my Sade Sati and how will it go?', 'साढ़ेसाती-ढैय्या की तारीख़ें, हर चरण का असर, उपाय', 'Sade Sati and Dhaiya dates, each phase, remedies', True),
 ('guru-shani-gochar-report.html', '₹99', '₹99', 'गुरु-शनि गोचर रिपोर्ट', 'Jupiter–Saturn Transit Report', 'बड़े ग्रहों का गोचर मुझ पर कैसा?', 'How do the big transits affect me?', 'गुरु, शनि, राहु का गोचर, दशा, अगले 10 वर्ष, उपाय', 'Jupiter, Saturn, Rahu transits, dasha, next 10 years, remedies', True),
 ('upay-report.html', '₹99', '₹99', 'उपाय रिपोर्ट', 'Remedies Report', 'मेरी कुंडली के हिसाब से उपाय', 'Remedies for my chart', 'नौ ग्रहों के कई उपाय-विकल्प, दोषों के उपाय, रत्न-विचार', 'many options for all nine planets, dosha remedies, gemstone advice', True),
 ('vivah-milan-report.html', '₹49', '₹49', 'कुंडली मिलान पत्र', 'Kundali Milan Patra', 'दो कुंडलियाँ मिलती हैं या नहीं?', 'Do two charts match?', '36 गुण की सारणी, नाड़ी-भकूट परिहार, दोनों का मंगल दोष, उपाय (3–4 पृष्ठ)', '36-guna table, Nadi/Bhakoot exceptions, Mangal dosha for both, remedies (3–4 pages)', True),
 ('kp-astrology.html', '₹99', '₹99', 'KP रिपोर्ट', 'KP Report', 'KP पद्धति से विश्लेषण', 'A KP-system analysis', 'KP कस्प, सब-लॉर्ड, घटनाओं के संकेत', 'KP cusps, sub-lords, event indications', True),
 ('sampurna-kundali.html', '₹299', '₹299', 'सम्पूर्ण कुंडली', 'Full Kundali Report', 'सब कुछ एक साथ', 'Everything in one report', '17 अध्याय: स्वभाव, शिक्षा, करियर, धन, विवाह, संतान, स्वास्थ्य, विदेश, दशा, 10 वर्ष, योग-दोष, उपाय', '17 chapters: nature, education, career, money, marriage, children, health, travel, dasha, 10 years, yogas, remedies', True),
 ('numerology.html', '₹199', '₹199', 'अंक ज्योतिष रिपोर्ट', 'Numerology Report', 'मूलांक-भाग्यांक, नाम का अंक', 'Birth number, life path, name number', 'अंकों का फल, शुभ अंक-रंग-दिन, नाम सुझाव', 'number readings, lucky numbers, colours, days, name hints', False),
 ('mobile-number-numerology.html', '₹199', '₹199', 'मोबाइल नंबर रिपोर्ट', 'Mobile Number Report', 'मेरा नंबर शुभ है या नहीं?', 'Is my number lucky?', '8 अध्याय, नंबर बदले बिना उपाय', '8 chapters, remedies without changing the number', False),
 ('mera-2027.html', '₹99 (5 जनवरी तक), फिर ₹199', '₹99 until 5 Jan, then ₹199', 'वर्षफल 2027', 'Varshphal 2027', 'मेरा 2027 कैसा रहेगा?', 'How will my 2027 go?', 'महीने-वार 2027, दशा व गोचर से', 'month by month 2027 from dasha and transit', True),
 ('kundali-se-poochho.html', '₹101', '₹101', 'एक प्रश्न पूछें', 'Ask one question', 'बस एक सवाल का जवाब', 'Just one question answered', 'आपके एक प्रश्न का लिखित उत्तर', 'a written answer to one question', True),
 ('prem-report.html', '₹299', '₹299', 'प्रेम जीवन रिपोर्ट', 'Love Life Report', 'प्रेम और रिश्ते', 'Love and relationships', 'प्रेम, रिश्ते, जीवनसाथी का स्वभाव', 'love, relationships, the partner’s nature', True),
 ('vivah-milan-report.html', '₹399', '₹399', 'विवाह मिलान रिपोर्ट', 'Marriage Match Report', 'दो कुंडलियों का मिलान', 'Matching two charts', 'गुण मिलान, मंगल दोष, दोनों की दशा', 'guna milan, Mangal dosha, both dashas', True),
 ('mera-mahina.html', '₹49 / महीना, ₹499 / 12 महीने', '₹49 a month, ₹499 for 12', 'मेरा महीना', 'My Month (in Hindi)', 'यह महीना मेरे लिए कैसा है?', 'How is this month for me?', 'शुभ-सावधानी दिनों का कैलेंडर, दशा, गोचर, उपाय — आपकी कुंडली से', 'a calendar of good and careful days, dasha, transits, remedy — from your chart', True),
 ('family-varshphal-2027.html', '₹299', '₹299', 'परिवार वर्षफल 2027', 'Family Varshphal 2027 (in Hindi)', 'पूरे परिवार का 2027 कैसा रहेगा?', 'How will 2027 go for the whole family?', '2 से 4 सदस्य, सबका अलग वर्षफल PDF', '2 to 4 members, a separate PDF for each', True),
 ('vyaktigat-muhurat.html', '₹251', '₹251', 'व्यक्तिगत मुहूर्त', 'Personal Muhurat (in Hindi)', 'गृह प्रवेश, वाहन, दुकान, मुंडन कब करूँ?', 'When should I move in, buy a vehicle or open a shop?', 'आपकी कुंडली और शहर से चुनी तारीख़ें और समय', 'dates and times chosen from your chart and city', True),
 ('shishu-naam-report.html', '₹199', '₹199', 'शिशु नाम रिपोर्ट', 'Baby Name Report (in Hindi)', 'बच्चे का नाम किस अक्षर से रखें?', 'Which letter should our baby’s name start with?', 'सही अक्षर, अर्थ सहित नाम, नामकरण मुहूर्त', 'the right letter, names with meanings, naming muhurat', True),
 ('gift-kundali.html', '₹499', '₹499', 'गिफ्ट कुंडली', 'Gift Kundali (in Hindi)', 'किसी अपने को भेंट देनी है', 'A gift for someone', 'आपके संदेश का पन्ना + सम्पूर्ण कुंडली + वर्षफल 2027', 'a page with your message + Full Kundali + Varshphal 2027', True),
 ('janm-samay-sudhaar.html', '₹1,101', '₹1,101', 'जन्म समय सुधार', 'Birth Time Correction (in Hindi)', 'जन्म का सही समय पता नहीं', 'I am not sure of my birth time', 'ज्योतिषी द्वारा घटनाओं से सबसे संभावित समय (अनुमान)', 'the astrologer’s best estimate from life events', False),
 ('dukaan-calendar-2027.html', '₹1,499', '₹1,499', 'दुकान का 2027 कैलेंडर', 'Shop Calendar 2027 (in Hindi)', 'दुकान के नाम वाला पंचांग कैलेंडर', 'A Panchang calendar with my shop’s name', '14 पन्ने, छपाई के लिए PDF — नाम, लोगो, फ़ोन सहित', '14 print-ready pages with name, logo and phone', False),
 ('consultation.html', '₹301 से', 'from ₹301', 'परामर्श (कॉल)', 'Consultation (call)', 'ज्योतिषी से सीधे बात', 'Talk to the astrologer', 'ऑडियो/वीडियो कॉल — पहली 5 मिनट की कॉल मुफ़्त', 'audio or video call — first 5-minute call free', True),
]
HAS_EN = {k: False for k in ('mera-mahina.html', 'family-varshphal-2027.html', 'vyaktigat-muhurat.html', 'shishu-naam-report.html', 'gift-kundali.html', 'janm-samay-sudhaar.html', 'dukaan-calendar-2027.html')}
PICK = [
 ('शादी कब होगी?', 'When will I marry?', 'vivah-samay-report.html'),
 ('नौकरी, व्यापार या करियर बदलना', 'Job, business or a career change', 'career-report.html'),
 ('पढ़ाई, विषय या परीक्षा', 'Studies, subjects or exams', 'shiksha-report.html'),
 ('विदेश जाना — पढ़ाई, नौकरी या बसना', 'Going abroad — study, work or settling', 'videsh-yog-report.html'),
 ('साढ़ेसाती या शनि की परेशानी', 'Sade Sati or Saturn trouble', 'shani-sade-sati-report.html'),
 ('बस सही उपाय चाहिए', 'I only want the right remedies', 'upay-report.html'),
 ('जीवन के हर पहलू पर पूरी रिपोर्ट', 'A full report on every area of life', 'sampurna-kundali.html'),
 ('दो लोगों की कुंडली मिलानी है', 'Matching two people’s charts', 'vivah-milan-report.html'),
 ('बच्चे का नाम रखना है', 'Naming a baby', 'shishu-naam-report.html'),
 ('गृह प्रवेश, वाहन या दुकान का मुहूर्त', 'A date to move in, buy a vehicle or open a shop', 'vyaktigat-muhurat.html'),
 ('हर महीने का अपना हाल', 'My own reading every month', 'mera-mahina.html'),
 ('किसी उलझन पर सीधी बात', 'Talk through a problem directly', 'consultation.html'),
]

def page(en):
    T = (lambda h, e: e) if en else (lambda h, e: h)
    shell = open(os.path.join(ROOT, 'en/sampurna-kundali.html' if en else 'sampurna-kundali.html'), encoding='utf-8').read()
    head, rest = shell.split('<main', 1)
    tail = rest[rest.index('</main>') + len('</main>'):]
    url_hi, url_en = 'https://jyotishtark.in/reports.html', 'https://jyotishtark.in/en/reports.html'
    url = url_en if en else url_hi
    title = T('कौन सी रिपोर्ट लूँ? सभी ज्योतिष रिपोर्ट की तुलना — ₹49 से', 'Which report should I take? Compare all astrology reports — from ₹49')
    desc = T('ज्योतिष तर्क की सभी रिपोर्ट एक जगह: ₹99 की विवाह समय, करियर, शिक्षा, विदेश, संतान, साढ़ेसाती, गोचर व उपाय रिपोर्ट, ₹299 सम्पूर्ण कुंडली और परामर्श — किस सवाल के लिए कौन सी रिपोर्ट।',
             'Every Jyotish Tark report in one place: ₹99 marriage timing, career, education, foreign, children, Sade Sati, transit and remedies reports, the ₹299 Full Kundali and consultations — which report answers which question.')
    head = re.sub(r'<title>.*?</title>', f'<title>{esc(title)} | Jyotish Tark</title>', head, count=1, flags=re.S)
    head = re.sub(r'<meta name="description" content="[^"]*">', f'<meta name="description" content="{esc(desc)}">', head, count=1)
    for a, v in (('hreflang="hi" href="', url_hi), ('hreflang="en" href="', url_en), ('hreflang="x-default" href="', url_hi), ('rel="canonical" href="', url)):
        head = re.sub('(' + re.escape(a) + ')[^"]*', lambda m: m.group(1) + v, head)
    for prop, v in (('og:title', title), ('og:description', desc), ('og:url', url)):
        head = re.sub(r'(property="' + prop + r'" content=")[^"]*', lambda m: m.group(1) + esc(v), head)
    ld = {"@context": "https://schema.org", "@type": "ItemList", "name": title, "url": url,
          "itemListElement": [{"@type": "ListItem", "position": i + 1, "url": 'https://jyotishtark.in/' + ('en/' if en and HAS_EN.get(r[0], True) else '') + r[0], "name": r[4 if en else 3]} for i, r in enumerate(ROWS)]}
    head = re.sub(r'<script type="application/ld\+json">.*?</script>', '<script type="application/ld+json">' + json.dumps(ld, ensure_ascii=False) + '</script>', head, count=1, flags=re.S)
    # en/reports.html has no <base>: English pages are siblings, Hindi-only pages are one level up
    EN_HAVE = lambda p: os.path.exists(os.path.join(ROOT, 'en', p))
    link = lambda p: (p if EN_HAVE(p) else '../' + p) if en else p
    trs = ''.join(f'<tr><td><a href="{link(r[0])}"><b>{esc(r[4] if en else r[3])}</b></a></td><td style="white-space:nowrap"><b>{esc(r[2] if en else r[1])}</b></td><td>{esc(r[6] if en else r[5])}</td><td>{esc(r[8] if en else r[7])}</td><td>{T("हाँ", "Yes") if r[9] else T("नहीं", "No")}</td></tr>' for r in ROWS)
    picks = ''.join(f'<li><b>{esc(p[1] if en else p[0])}</b> → <a href="{link(p[2])}">{esc(next((r[4] if en else r[3]) for r in ROWS if r[0] == p[2]))}</a></li>' for p in PICK)
    home = 'https://jyotishtark.in/' + ('en/' if en else '')
    main = f'''<main id="main" class="rs-page sk-page">
    <nav class="rs-crumb" aria-label="Breadcrumb"><a href="{home}">{T("होम", "Home")}</a> / <span>{T("कौन सी रिपोर्ट लूँ?", "Which report?")}</span></nav>
    <section class="rs-hero"><div>
      <p class="rs-kicker">{T("॥ सभी रिपोर्ट · एक जगह ॥", "॥ Every report · one place ॥")}</p>
      <h1>{T("कौन सी रिपोर्ट <span>लूँ?</span>", "Which report <span>should I take?</span>")}</h1>
      <p class="rs-lead">{T("अपना सवाल चुनिए — नीचे बताया है कि किस सवाल के लिए कौन सी रिपोर्ट बनी है, उसमें क्या मिलता है और कितने की है। एक विषय के लिए ₹99 की रिपोर्ट काफ़ी है; जीवन के हर पहलू के लिए ₹299 की सम्पूर्ण कुंडली।", "Pick your question — below is which report answers it, what it contains and what it costs. For one topic a ₹99 report is enough; for every area of life take the ₹299 Full Kundali.")}</p>
    </div></section>
    <section class="rs-sec" id="pick">
      <h2>{T("आपका सवाल → सही रिपोर्ट", "Your question → the right report")}</h2>
      <ul>{picks}</ul>
    </section>
    <section class="rs-sec" id="compare">
      <h2>{T("सभी रिपोर्ट की तुलना", "Compare all reports")}</h2>
      <p class="rs-note" style="margin-top:0">{T("मोबाइल पर तालिका को बाएँ-दाएँ खिसकाकर पूरा देखें।", "On a phone, swipe the table sideways to see every column.")}</p>
      <div class="vm-table-wrap"><table class="vm-table sk-tbl" style="min-width:640px"><thead><tr><th scope="col">{T("रिपोर्ट", "Report")}</th><th scope="col">{T("कीमत", "Price")}</th><th scope="col">{T("किस सवाल के लिए", "For the question")}</th><th scope="col">{T("क्या मिलता है", "What you get")}</th><th scope="col">{T("जन्म समय ज़रूरी", "Birth time needed")}</th></tr></thead><tbody>{trs}</tbody></table></div>
      <p>{T("₹99 की रिपोर्ट एक विषय पर गहराई से बात करती है (जन्म विवरण, कुंडली चक्र, उस विषय का अध्याय, दशा फल, अगले 10 वर्ष और उपाय)। ₹299 की सम्पूर्ण कुंडली में ये सभी विषय एक साथ हैं।", "A ₹99 report goes deep into one topic (birth details, charts, that topic’s chapter, dasha results, the next 10 years and remedies). The ₹299 Full Kundali covers all these topics together.")}</p>
      <p>{T("भुगतान सीधे UPI से; केवल भारत में भुगतान — विदेश से हों तो WhatsApp करें: +91 92364 91389।", "Payment is straight by UPI, India only — if you are abroad, WhatsApp +91 92364 91389.")}</p>
      <p class="rs-note">{T("ज्योतिष मार्गदर्शन है, गारंटी नहीं — चिकित्सा, कानूनी या वित्तीय सलाह का विकल्प नहीं।", "Astrology is guidance, not a guarantee — not a substitute for medical, legal or financial advice.")}</p>
    </section>
  </main>'''
    out = head + main + tail
    out = re.sub(r'<style id="skf-css">.*?</style>', '', out, flags=re.S)
    open(os.path.join(ROOT, ('en/' if en else '') + 'reports.html'), 'w', encoding='utf-8').write(out)

if __name__ == '__main__':
    page(False); page(True); print('reports.html, en/reports.html')
