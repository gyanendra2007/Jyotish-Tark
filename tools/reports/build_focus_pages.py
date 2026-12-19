"""Builds the landing pages of the ₹29 focused reports (Hindi + English) from the Sampurna Kundali page shell.
Run: python3 tools/reports/build_focus_pages.py   (then python3 tools/nav/mega.py)"""
import re, json, html, os
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
R = {
 'career': dict(slug='career-report',
   hi=dict(t='करियर रिपोर्ट — नौकरी या व्यापार, सही क्षेत्र और समय | ₹29', d='अपनी जन्म कुंडली से करियर रिपोर्ट: नौकरी या व्यापार, आपके लिए सही कार्यक्षेत्र, धन-आय, चल रही दशा और अगले 10 वर्ष के संकेत। वैदिक पाराशरी, PDF, सिर्फ़ ₹29।',
     k='॥ वैदिक पाराशरी · PDF · ₹29 ॥', h1='करियर रिपोर्ट — <span>₹29 में</span>', lead='आपकी जन्म कुंडली के दशम भाव, दशमांश (D10), दशा और गोचर से — नौकरी या व्यापार, कौन-सा क्षेत्र आपके स्वभाव के अनुकूल है, धन-आय की स्थिति और आने वाले वर्षों में बदलाव व तरक्की के संकेत।',
     ch=['जन्म विवरण, पंचांग व नामाक्षर','कुंडली चक्र — लग्न, चंद्र, नवांश, दशमांश (D10)','शिक्षा व बुद्धि','करियर व कार्यक्षेत्र — नौकरी या व्यापार, उपयुक्त क्षेत्र','धन, आय, संपत्ति व भाग्य','दशा फल — वर्तमान व अगली महादशा','अगले 10 वर्ष — वर्षवार संकेत'],
     who='नौकरी बदलने की सोच रहे लोग, व्यापार शुरू करने से पहले, पढ़ाई के बाद क्षेत्र चुनते विद्यार्थी, या जो जानना चाहते हैं कि तरक्की का अच्छा समय कब है।',
     faq=[('करियर रिपोर्ट में नौकरी लगने की पक्की तारीख़ मिलेगी?','नहीं। ज्योतिष अनुकूल और कठिन समय के संकेत देता है, पक्की तारीख़ या गारंटी नहीं। रिपोर्ट में दशा और गोचर के आधार पर अच्छे समय बताए जाते हैं।'),('क्या जन्म समय ज़रूरी है?','हाँ। दशम भाव और दशमांश जन्म समय से बनते हैं, इसलिए सही जन्म समय और स्थान ज़रूरी है।'),('रिपोर्ट कैसे मिलेगी?','जन्म विवरण भरकर ₹29 UPI से भेजें। भुगतान की पुष्टि होते ही रिपोर्ट उसी पेज पर खुलेगी और PDF में सेव हो जाएगी।')]),
   en=dict(t='Career Report — job or business, the right field and timing | ₹29', d='Career report from your birth chart: job or business, the right line of work, money and income, your running dasha and signs for the next 10 years. Vedic Parashari, PDF, just ₹29.',
     k='॥ Vedic Parashari · PDF · ₹29 ॥', h1='Career Report — <span>₹29</span>', lead='From the 10th house, the Dasamsa (D10), your dasha and transits — job or business, which field suits your nature, your money picture and signs of change and growth in the coming years.',
     ch=['Birth details, Panchang and name letters','Charts — Lagna, Chandra, Navamsa, Dasamsa (D10)','Education and intellect','Career and line of work — job or business, suitable fields','Money, income, property and fortune','Dasha results — current and next mahadasha','The next 10 years — year by year'],
     who='People thinking of a job change, anyone about to start a business, students choosing a field, or anyone who wants to know when the good time for growth is.',
     faq=[('Will the report give an exact date for a job?','No. Astrology shows favourable and difficult periods, not exact dates or guarantees. The report names good periods from your dasha and transits.'),('Is the birth time needed?','Yes. The 10th house and the Dasamsa depend on the birth time, so an accurate time and place are needed.'),('How do I get it?','Fill in your birth details and pay ₹29 by UPI. Once the payment is confirmed the report opens on the same page and can be saved as a PDF.')])),
 'gochar': dict(slug='guru-shani-gochar-report',
   hi=dict(t='गुरु-शनि गोचर रिपोर्ट — आपकी कुंडली पर असर | ₹29', d='गुरु (बृहस्पति), शनि और राहु का गोचर आपकी चंद्र राशि और लग्न से किस भाव में है, कब तक, और उसका असर — साथ में दशा फल, अगले 10 वर्ष और उपाय। वैदिक, PDF, ₹29।',
     k='॥ गुरु · शनि · राहु गोचर · PDF · ₹29 ॥', h1='गुरु-शनि गोचर रिपोर्ट — <span>₹29 में</span>', lead='बड़े ग्रहों का गोचर सबके लिए एक जैसा नहीं होता — फल आपकी चंद्र राशि और लग्न से उनके भाव पर निर्भर है। यह रिपोर्ट आपकी कुंडली के अनुसार गुरु, शनि और राहु के गोचर की तारीख़ें, भाव और असर बताती है।',
     ch=['जन्म विवरण, पंचांग व नामाक्षर','कुंडली चक्र — लग्न, चंद्र, नवांश','दशा फल — वर्तमान व अगली महादशा','अगले 10 वर्ष — वर्षवार संकेत','गोचर फल (गुरु, शनि, राहु — भाव-वार तारीख़ों सहित), मुंथा, उपाय व रत्न-विचार'],
     who='जो जानना चाहते हैं कि आने वाला समय कैसा है, बड़े फ़ैसले (नौकरी, घर, विवाह, निवेश) से पहले समय देखना चाहते हैं।',
     faq=[('गोचर और राशिफल में क्या अंतर है?','अख़बार का राशिफल केवल राशि देखता है; यह रिपोर्ट आपकी चंद्र राशि, लग्न और चल रही दशा — तीनों को मिलाकर गोचर बताती है।'),('क्या जन्म समय ज़रूरी है?','हाँ, लग्न से भाव और दशा के लिए सही जन्म समय ज़रूरी है।'),('रिपोर्ट कैसे मिलेगी?','जन्म विवरण भरकर ₹29 UPI से भेजें — पुष्टि होते ही रिपोर्ट उसी पेज पर खुलेगी।')]),
   en=dict(t='Jupiter–Saturn Transit Report — the effect on your chart | ₹29', d='Which house Jupiter, Saturn and Rahu are transiting from your Moon sign and Lagna, until when, and what it means — with dasha results, the next 10 years and remedies. Vedic, PDF, ₹29.',
     k='॥ Jupiter · Saturn · Rahu transits · PDF · ₹29 ॥', h1='Jupiter–Saturn Transit Report — <span>₹29</span>', lead='Big transits are not the same for everyone — the result depends on the house they cross from your Moon sign and Lagna. This report gives the dates, houses and effects of the Jupiter, Saturn and Rahu transits for your own chart.',
     ch=['Birth details, Panchang and name letters','Charts — Lagna, Chandra, Navamsa','Dasha results — current and next mahadasha','The next 10 years — year by year','Transit results (Jupiter, Saturn, Rahu — house by house with dates), Muntha, remedies and gemstone advice'],
     who='Anyone who wants to know what the coming period holds, or wants to check the timing before a big decision (job, house, marriage, investment).',
     faq=[('How is this different from a horoscope?','A newspaper horoscope looks only at the sign; this report combines your Moon sign, Lagna and running dasha.'),('Is the birth time needed?','Yes, for the houses from Lagna and for the dasha an accurate birth time is needed.'),('How do I get it?','Fill in your birth details and pay ₹29 by UPI — once confirmed the report opens on the same page.')])),
 'sadesati': dict(slug='shani-sade-sati-report',
   hi=dict(t='शनि साढ़ेसाती रिपोर्ट — आपकी तारीख़ें, असर और उपाय | ₹29', d='आपकी चंद्र राशि से शनि की साढ़ेसाती और ढैय्या कब से कब तक, हर चरण का असर, आपकी कुंडली में शनि की स्थिति, दशा और सरल उपाय। वैदिक, PDF, सिर्फ़ ₹29।',
     k='॥ साढ़ेसाती · ढैय्या · उपाय · PDF · ₹29 ॥', h1='शनि साढ़ेसाती रिपोर्ट — <span>₹29 में</span>', lead='साढ़ेसाती डरने का नहीं, समझकर चलने का समय है। यह रिपोर्ट आपकी चंद्र राशि से साढ़ेसाती के तीनों चरणों और ढैय्या की तारीख़ें, अभी की स्थिति, आपकी कुंडली में शनि कितना शुभ है और सरल उपाय बताती है।',
     ch=['जन्म विवरण, पंचांग व नामाक्षर','शनि साढ़ेसाती व ढैय्या — आपकी सभी तारीख़ें, हर चरण का असर, आपकी कुंडली में शनि, सरल उपाय','दशा फल — वर्तमान व अगली महादशा','योग व दोष','गोचर फल, उपाय व रत्न-विचार'],
     who='जिनकी साढ़ेसाती या ढैय्या चल रही है या आने वाली है, और जो जानना चाहते हैं कि उनके लिए शनि का असर कैसा रहेगा।',
     faq=[('क्या साढ़ेसाती हमेशा बुरी होती है?','नहीं। कई लोगों के लिए यह मेहनत से स्थायी सफलता का समय होता है — असर आपकी कुंडली में शनि की स्थिति और दशा पर निर्भर है।'),('क्या रत्न पहनना ज़रूरी है?','नहीं। रिपोर्ट में मुख्य उपाय मंत्र, दान और आचरण के हैं। नीलम जैसा रत्न बिना पूरी जाँच के न पहनें।'),('रिपोर्ट कैसे मिलेगी?','जन्म विवरण भरकर ₹29 UPI से भेजें — पुष्टि होते ही रिपोर्ट उसी पेज पर खुलेगी।')]),
   en=dict(t='Shani Sade Sati Report — your dates, effects and remedies | ₹29', d='When Saturn’s Sade Sati and Dhaiya run for your Moon sign, what each phase brings, Saturn in your chart, dasha and simple remedies. Vedic, PDF, just ₹29.',
     k='॥ Sade Sati · Dhaiya · remedies · PDF · ₹29 ॥', h1='Shani Sade Sati Report — <span>₹29</span>', lead='Sade Sati is a time to understand, not to fear. This report gives the dates of all three phases and the Dhaiya for your Moon sign, where you are now, how favourable Saturn is in your chart and simple remedies.',
     ch=['Birth details, Panchang and name letters','Shani Sade Sati and Dhaiya — all your dates, what each phase brings, Saturn in your chart, simple remedies','Dasha results — current and next mahadasha','Yogas and doshas','Transit results, remedies and gemstone advice'],
     who='Anyone whose Sade Sati or Dhaiya is running or coming, who wants to know how Saturn will work for them.',
     faq=[('Is Sade Sati always bad?','No. For many people it is a time of lasting success through hard work — the effect depends on Saturn in your chart and your dasha.'),('Do I have to wear a gemstone?','No. The main remedies are mantra, charity and conduct. Never wear a stone like blue sapphire without a full check.'),('How do I get it?','Fill in your birth details and pay ₹29 by UPI — once confirmed the report opens on the same page.')])),
 'upay': dict(slug='upay-report',
   hi=dict(t='उपाय रिपोर्ट — आपकी कुंडली के अनुसार मंत्र, दान व रत्न-विचार | ₹29', d='आपकी जन्म कुंडली के योग-दोष और ग्रहों के अनुसार सरल उपाय: मंत्र, दान, व्रत, आचरण, रत्न-पात्रता (वर्जित रत्न सहित) और गोचर के उपाय। कोई डर नहीं, कोई महँगा अनुष्ठान नहीं। PDF, ₹29।',
     k='॥ मंत्र · दान · व्रत · रत्न-विचार · PDF · ₹29 ॥', h1='उपाय रिपोर्ट — <span>₹29 में</span>', lead='हर कुंडली के उपाय अलग होते हैं। यह रिपोर्ट आपके लग्न, कमज़ोर-मज़बूत ग्रहों, योग-दोष और चल रहे गोचर के अनुसार सरल उपाय बताती है — मंत्र, दान, व्रत और आचरण। कोई महँगा अनुष्ठान या डर नहीं।',
     ch=['जन्म विवरण, पंचांग व नामाक्षर','कुंडली चक्र — लग्न, चंद्र, नवांश','योग व दोष — सही अर्थ और सरल उपाय','उपाय के कई विकल्प — नौ ग्रहों के मंत्र, पाठ, व्रत, दान, सेवा, रंग, रत्न/जड़ी; दोषों के उपाय; करियर, धन, विवाह, सेहत, पढ़ाई, मन की शांति, विवाद, घर व संतान के उपाय'],
     who='जो अपनी कुंडली के अनुसार सही और सरल उपाय जानना चाहते हैं, या किसी ने दोष बताकर डराया है और सही अर्थ समझना चाहते हैं।',
     faq=[('क्या उपाय से पक्का फ़ायदा होगा?','उपाय श्रद्धा, अनुशासन और मन की शांति के साधन हैं — परिणाम की गारंटी कोई ईमानदार ज्योतिषी नहीं देता।'),('क्या आप रत्न बेचते हैं?','नहीं। हम कोई रत्न या सामान नहीं बेचते। रिपोर्ट केवल बताती है कि कौन-सा रत्न आपके लिए उपयुक्त या वर्जित है।'),('रिपोर्ट कैसे मिलेगी?','जन्म विवरण भरकर ₹29 UPI से भेजें — पुष्टि होते ही रिपोर्ट उसी पेज पर खुलेगी।')]),
   en=dict(t='Remedies Report — mantra, charity and gemstone advice for your chart | ₹29', d='Simple remedies from your own chart’s yogas, doshas and planets: mantra, charity, fasting, conduct, gemstone suitability (with stones to avoid) and transit remedies. No fear, no costly rituals. PDF, ₹29.',
     k='॥ Mantra · charity · fasting · gemstone advice · PDF · ₹29 ॥', h1='Remedies Report — <span>₹29</span>', lead='Every chart needs different remedies. This report gives simple remedies for your Lagna, weak and strong planets, yogas, doshas and running transits — mantra, charity, fasting and conduct. No costly rituals, no fear.',
     ch=['Birth details, Panchang and name letters','Charts — Lagna, Chandra, Navamsa','Yogas and doshas — the real meaning and simple remedies','Many remedy options — for all nine planets: mantras, paths, fasts, charity, service, colours, gemstone/root; dosha remedies; remedies for career, money, marriage, health, study, peace of mind, disputes, home and children'],
     who='Anyone who wants the right, simple remedies for their own chart, or was frightened about a dosha and wants to understand what it really means.',
     faq=[('Will the remedies surely work?','Remedies are a means of faith, discipline and peace of mind — no honest astrologer guarantees a result.'),('Do you sell gemstones?','No. We sell no gemstones or products. The report only says which stone suits you or should be avoided.'),('How do I get it?','Fill in your birth details and pay ₹29 by UPI — once confirmed the report opens on the same page.')])),
}
def esc(s): return html.escape(s, quote=True)
def page(code, en):
    cfg = R[code]; L = cfg['en' if en else 'hi']; slug = cfg['slug']
    shell = open(os.path.join(ROOT, 'en/sampurna-kundali.html' if en else 'sampurna-kundali.html'), encoding='utf-8').read()
    url_hi = f'https://jyotishtark.in/{slug}.html'; url_en = f'https://jyotishtark.in/en/{slug}.html'; url = url_en if en else url_hi
    head, rest = shell.split('<main', 1)
    main_end = rest.index('</main>') + len('</main>')
    tail = rest[main_end:]
    head = re.sub(r'<title>.*?</title>', f'<title>{esc(L["t"])} | Jyotish Tark</title>', head, count=1, flags=re.S)
    head = re.sub(r'<meta name="description" content="[^"]*">', f'<meta name="description" content="{esc(L["d"])}">', head, count=1)
    head = re.sub(r'(hreflang="hi" href=")[^"]*', r'\g<1>' + url_hi, head); head = re.sub(r'(hreflang="en" href=")[^"]*', r'\g<1>' + url_en, head)
    head = re.sub(r'(hreflang="x-default" href=")[^"]*', r'\g<1>' + url_hi, head); head = re.sub(r'(rel="canonical" href=")[^"]*', r'\g<1>' + url, head)
    head = re.sub(r'(property="og:title" content=")[^"]*', r'\g<1>' + esc(L['t']), head); head = re.sub(r'(property="og:description" content=")[^"]*', r'\g<1>' + esc(L['d']), head)
    head = re.sub(r'(property="og:url" content=")[^"]*', r'\g<1>' + url, head)
    ld = {"@context": "https://schema.org", "@graph": [
        {"@type": "Service", "name": re.sub(r'<[^>]+>', '', L['h1']), "description": L['d'], "url": url, "areaServed": "IN", "provider": {"@id": "https://jyotishtark.in/#organization"},
         "offers": {"@type": "Offer", "price": "29", "priceCurrency": "INR", "url": url}},
        {"@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in L['faq']]}]}
    head = re.sub(r'<script type="application/ld\+json">.*?</script>', '<script type="application/ld+json">' + json.dumps(ld, ensure_ascii=False) + '</script>', head, count=1, flags=re.S)
    T = (lambda h, e: e) if en else (lambda h, e: h)
    form = ('../' if False else '') + f'kundali-form.html?report={code}'
    home = 'https://jyotishtark.in/' + ('en/' if en else '')
    lis = ''.join(f'<tr><td>{i+1}</td><td><b>{esc(c)}</b></td></tr>' for i, c in enumerate(L['ch']))
    faqs = ''.join(f'<details><summary>{esc(q)}</summary><p>{esc(a)}</p></details>' for q, a in L['faq'])
    others = [(k, R[k]) for k in R if k != code]
    other_links = ' · '.join(f'<a href="{v["slug"]}.html">{esc(re.sub(r"<[^>]+>|—.*", "", v["en" if en else "hi"]["h1"]).strip())}</a>' for k, v in others)
    main = f'''<main id="main" class="rs-page sk-page">
    <nav class="rs-crumb" aria-label="Breadcrumb"><a href="{home}">{T("होम","Home")}</a> / <a href="sampurna-kundali.html">{T("रिपोर्ट","Reports")}</a> / <span>{esc(re.sub(r"<[^>]+>|—.*","",L["h1"]).strip())}</span></nav>
    <section class="rs-hero">
      <div>
        <p class="rs-kicker">{esc(L["k"])}</p>
        <h1>{L["h1"]}</h1>
        <p class="rs-lead">{esc(L["lead"])}</p>
        <div class="rs-row" style="margin-top:16px"><a class="rs-btn solid" href="{form}">{T("₹29 में अपनी रिपोर्ट बनवाएँ","Get my report for ₹29")}</a><a class="rs-btn line" href="#contents">{T("क्या-क्या मिलेगा","What is inside")}</a></div>
      </div>
    </section>
    <section class="rs-sec" id="contents">
      <h2>{T("रिपोर्ट में क्या-क्या मिलेगा","What the report contains")}</h2>
      <div class="vm-table-wrap"><table class="vm-table sk-tbl" style="min-width:0"><thead><tr><th scope="col">{T("क्रम","No.")}</th><th scope="col">{T("अध्याय","Chapter")}</th></tr></thead><tbody>{lis}</tbody></table></div>
      <p>{T("गणना वैदिक पाराशरी पद्धति से — लाहिड़ी अयनांश, पूर्ण राशि भाव और विंशोत्तरी दशा। रिपोर्ट हिंदी या अंग्रेज़ी में, A4 PDF।","Worked out by the Vedic Parashari method — Lahiri ayanamsa, whole-sign houses and Vimshottari dasha. Report in Hindi or English, A4 PDF.")}</p>
    </section>
    <section class="rs-sec" id="who">
      <h2>{T("यह रिपोर्ट किसके लिए है","Who is it for")}</h2>
      <p>{esc(L["who"])}</p>
    </section>
    <section class="rs-sec" id="how">
      <h2>{T("रिपोर्ट कैसे मिलेगी","How you get it")}</h2>
      <ol><li>{T("नीचे के बटन से फ़ॉर्म खोलें और नाम, जन्म तिथि, जन्म समय व स्थान भरें।","Open the form with the button below and fill in name, date, time and place of birth.")}</li>
      <li>{T("“₹29 भुगतान करें” दबाकर UPI से भुगतान करें (QR या UPI ऐप)।","Tap “Pay ₹29” and pay by UPI (QR or your UPI app).")}</li>
      <li>{T("भुगतान की पुष्टि होते ही रिपोर्ट उसी पेज पर खुलेगी — PDF में सेव करें। लिंक WhatsApp पर भी भेजा जाता है।","Once the payment is confirmed the report opens on the same page — save it as a PDF. The link is also sent on WhatsApp.")}</li></ol>
      <p><a class="rs-btn solid" href="{form}">{T("₹29 में अपनी रिपोर्ट बनवाएँ →","Get my report for ₹29 →")}</a></p>
      <p style="margin-top:10px">{T("और रिपोर्ट (₹29): ","More reports (₹29): ")}{other_links} · <a href="sampurna-kundali.html">{T("सम्पूर्ण कुंडली (₹99)","Full Kundali Report (₹99)")}</a></p>
    </section>
    <section class="rs-sec" id="faq">
      <h2>{T("अक्सर पूछे जाने वाले प्रश्न","Frequently asked questions")}</h2>
      {faqs}
      <p class="rs-note">{T("ज्योतिष मार्गदर्शन है, गारंटी नहीं — चिकित्सा, कानूनी या वित्तीय सलाह का विकल्प नहीं।","Astrology is guidance, not a guarantee — not a substitute for medical, legal or financial advice.")}</p>
    </section>
  </main>'''
    out = head + main + tail
    # the shell's own sample/combo scripts are not needed
    out = re.sub(r'<style id="skf-css">.*?</style>', '', out, flags=re.S)
    open(os.path.join(ROOT, ('en/' if en else '') + slug + '.html'), 'w', encoding='utf-8').write(out)
    return slug
if __name__ == '__main__':
    for c in R:
        for en in (False, True): print(('en/' if en else '') + page(c, en) + '.html')
