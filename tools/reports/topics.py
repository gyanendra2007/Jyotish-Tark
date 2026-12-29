#!/usr/bin/env python3
"""reports.html (hi, en): choose a topic, see only its reports. This list is the master since 29 Dec 2026 (build_hub.py is the older page).
   python3 tools/reports/topics.py, then: cd tools/bn && python3 build.py reports.html   (new Hindi words need a line in tools/bn/dict.json)"""
import os, re
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))) + '/'
Y, N = ('जन्म समय चाहिए', 'Needs the birth time'), ('जन्म समय नहीं चाहिए', 'No birth time needed')
# topic: (id, (hi, en), (hi small, en small), (hi from, en from), [(page, (name), (what is inside), birth time, (price))])
G = [
 ('shaadi', ('शादी और प्रेम', 'Marriage and love'), ('शादी का समय, जीवनसाथी, गुण मिलान', 'When, with whom, and kundali matching'), ('₹49 से', 'from ₹49'), [
  ('vivah-samay-report', ('विवाह समय रिपोर्ट', 'Marriage Timing Report'), ('शादी कब होगी: सबसे संभावित समय, सप्तम भाव और उपाय', 'When you may marry: the likeliest periods, the 7th house and remedies'), Y, ('₹99',)*2),
  ('prem-report', ('प्रेम जीवन रिपोर्ट', 'Love Life Report'), ('प्रेम, रिश्ते और जीवनसाथी का स्वभाव', 'Love, relationships and your partner’s nature'), Y, ('₹299',)*2),
  ('vivah-milan-report', ('कुंडली मिलान पत्र', 'Kundali Milan Patra'), ('सिर्फ़ मिलान, 4 से 5 पेज: 36 गुण, दोष और परिहार, दोनों का मंगल दोष। मुहूर्त नहीं।', 'Matching only, 4 to 5 pages: 36 gunas, doshas and exceptions, Mangal dosha for both. No muhurats.'), Y, ('₹49',)*2),
  ('vivah-milan-report', ('विवाह मिलान रिपोर्ट', 'Marriage Match Report'), ('पूरी रिपोर्ट, 15 से 20 पेज: मिलान के साथ दोनों की कुंडली, अनुकूल समय और 2027 के मुहूर्त', 'The full report, 15 to 20 pages: matching plus both charts, favourable periods and 2027 muhurats'), Y, ('₹399',)*2)]),
 ('career', ('करियर, पढ़ाई और विदेश', 'Career, studies and abroad'), ('नौकरी, व्यापार, परीक्षा, बाहर जाना', 'Job, business, exams, going abroad'), ('₹99', '₹99'), [
  ('career-report', ('करियर रिपोर्ट', 'Career Report'), ('नौकरी या व्यापार, सही क्षेत्र, धन और अगले 10 वर्ष', 'Job or business, the right field, money and the next 10 years'), Y, ('₹99',)*2),
  ('shiksha-report', ('शिक्षा रिपोर्ट', 'Education Report'), ('रुचि के विषय, पढ़ाई की बाधाएँ, परीक्षा और उच्च शिक्षा का समय', 'Subjects that suit you, obstacles, exam and higher-study periods'), Y, ('₹99',)*2),
  ('videsh-yog-report', ('विदेश योग रिपोर्ट', 'Foreign Yoga Report'), ('विदेश यात्रा, पढ़ाई, नौकरी या बसने के योग और समय', 'Yogas and timing for travel, study, work or settling abroad'), Y, ('₹99',)*2)]),
 ('puri', ('पूरी कुंडली और 2027', 'Full kundali and 2027'), ('जीवन के हर पहलू, पूरा साल, हर महीना', 'Every area of life, the whole year, each month'), ('मुफ़्त से', 'starts free'), [
  ('kundali-form', ('मुफ़्त जन्म कुंडली', 'Free birth chart'), ('लग्न-चंद्र कुंडली, ग्रह स्थिति, दशा, नक्षत्र — स्क्रीन पर', 'Lagna and Moon charts, planets, dasha, nakshatra — on screen'), Y, ('मुफ़्त', 'Free')),
  ('sampurna-kundali', ('सम्पूर्ण कुंडली', 'Full Kundali Report'), ('35+ पेज, 17 अध्याय: करियर, धन, विवाह, संतान, विदेश, दशा, योग-दोष, उपाय', '35+ pages, 17 chapters: career, money, marriage, children, travel, dasha, yogas, remedies'), Y, ('₹299',)*2),
  ('kp-astrology', ('KP रिपोर्ट', 'KP Report'), ('KP कस्प, सब-लॉर्ड, घटनाओं के संकेत', 'KP cusps, sub-lords, event indications'), Y, ('₹99',)*2),
  ('mera-2027', ('वर्षफल 2027', 'Varshphal 2027'), ('महीनेवार 2027। ₹99 सिर्फ़ 5 जनवरी तक, फिर ₹199', '2027 month by month. ₹99 until 5 January, then ₹199'), Y, ('₹99',)*2),
  ('family-varshphal-2027', ('परिवार वर्षफल 2027', 'Family Varshphal 2027'), ('2 से 4 सदस्य, सबका अलग वर्षफल PDF', '2 to 4 members, a separate PDF for each'), Y, ('₹299',)*2),
  ('mera-mahina', ('मेरा महीना', 'Mera Mahina, monthly report'), ('हर महीने के शुभ और सावधानी वाले दिन, आपकी कुंडली से। 12 महीने ₹499', 'Good and careful days of each month, from your chart. ₹499 for 12 months'), Y, ('₹49', '₹49'))]),
 ('santan', ('संतान और बच्चे का नाम', 'Children and baby names'), ('संतान के योग, नाम का अक्षर', 'Children in the chart, the letter for a name'), ('₹99 से', 'from ₹99'), [
  ('santan-report', ('संतान रिपोर्ट', 'Children Report'), ('पंचम भाव, गुरु, अनुकूल समय, परंपरागत उपाय', '5th house, Jupiter, good periods, traditional remedies'), Y, ('₹99',)*2),
  ('shishu-naam-report', ('शिशु नाम रिपोर्ट', 'Baby Name Report'), ('सही अक्षर, अर्थ सहित नाम, नामकरण मुहूर्त', 'The right letter, names with meanings, naming muhurat'), Y, ('₹199',)*2)]),
 ('upay', ('शनि, गोचर और उपाय', 'Saturn, transits and remedies'), ('साढ़ेसाती, गुरु-शनि का असर, सरल उपाय', 'Sade Sati, Jupiter and Saturn, simple remedies'), ('₹99', '₹99'), [
  ('shani-sade-sati-report', ('साढ़ेसाती रिपोर्ट', 'Sade Sati Report'), ('साढ़ेसाती-ढैय्या की तारीख़ें, हर चरण का असर, उपाय', 'Sade Sati and Dhaiya dates, each phase, remedies'), Y, ('₹99',)*2),
  ('guru-shani-gochar-report', ('गुरु-शनि गोचर रिपोर्ट', 'Jupiter–Saturn Transit Report'), ('गुरु, शनि, राहु का गोचर, दशा, अगले 10 वर्ष, उपाय', 'Jupiter, Saturn and Rahu transits, dasha, next 10 years, remedies'), Y, ('₹99',)*2),
  ('upay-report', ('उपाय रिपोर्ट', 'Remedies Report'), ('नौ ग्रहों के कई उपाय-विकल्प, दोषों के उपाय, रत्न-विचार', 'Many options for all nine planets, dosha remedies, gemstone advice'), Y, ('₹99',)*2)]),
 ('ank', ('नाम और मोबाइल नंबर', 'Name and mobile number'), ('अंक ज्योतिष, जन्म समय नहीं चाहिए', 'Numerology, no birth time needed'), ('₹199', '₹199'), [
  ('numerology', ('अंक ज्योतिष रिपोर्ट', 'Numerology Report'), ('अंकों का फल, शुभ अंक-रंग-दिन, नाम सुझाव', 'Number readings, lucky numbers, colours, days, name hints'), N, ('₹199',)*2),
  ('mobile-number-numerology', ('मोबाइल नंबर रिपोर्ट', 'Mobile Number Report'), ('8 अध्याय, नंबर बदले बिना उपाय', '8 chapters, remedies without changing the number'), N, ('₹199',)*2)]),
 ('muhurat', ('मुहूर्त, भेंट और दुकान', 'Muhurat, gifts and shops'), ('गृह प्रवेश, वाहन, किसी को भेंट, कैलेंडर', 'Moving in, a vehicle, a gift, a calendar'), ('₹251 से', 'from ₹251'), [
  ('vyaktigat-muhurat', ('व्यक्तिगत मुहूर्त', 'Personal Muhurat'), ('आपकी कुंडली और शहर से चुनी तारीख़ें और समय', 'Dates and times chosen from your chart and city'), Y, ('₹251',)*2),
  ('gift-kundali', ('गिफ्ट कुंडली', 'Gift Kundali'), ('आपके संदेश का पन्ना + सम्पूर्ण कुंडली + वर्षफल 2027', 'A page with your message + Full Kundali + Varshphal 2027'), Y, ('₹499',)*2),
  ('dukaan-calendar-2027', ('दुकान का 2027 कैलेंडर', 'Shop Calendar 2027'), ('14 पन्ने, छपाई के लिए PDF — नाम, लोगो, फ़ोन सहित', '14 print-ready pages with name, logo and phone'), N, ('₹1,499',)*2)]),
 ('baat', ('ज्योतिषी से सवाल या बात', 'Ask or talk to the astrologer'), ('ज्ञानेंद्र जी ख़ुद देखते हैं', 'Gyanendra ji looks at it himself'), ('₹49 से', 'from ₹49'), [
  ('personal-tarot-reading', ('टैरो रिपोर्ट', 'Tarot Report'), ('सात कार्ड, ज्योतिषी का लिखित उत्तर', 'Seven cards, a written answer by the astrologer'), N, ('₹49',)*2),
  ('kundali-se-poochho', ('एक प्रश्न पूछें', 'Ask one question'), ('आपके एक प्रश्न का लिखित उत्तर', 'A written answer to one question'), Y, ('₹101',)*2),
  ('consultation', ('परामर्श (कॉल)', 'Consultation (call)'), ('ऑडियो या वीडियो कॉल, अपने समय पर', 'Audio or video call, at your time'), Y, ('₹301 से', 'from ₹301')),
  ('janm-samay-sudhaar', ('जन्म समय सुधार', 'Birth Time Correction'), ('ज्योतिषी द्वारा घटनाओं से सबसे संभावित समय (अनुमान)', 'The astrologer’s best estimate from life events'), N, ('₹1,101',)*2)])]
CSS = '<style>#compare details{scroll-margin-top:72px}#compare summary{min-height:64px;padding:10px 0}#compare summary>span:first-child{flex:1;min-width:0}#compare summary h3{margin:0;font:600 19px/1.4 var(--jt-sans)!important}#compare summary small{display:block;font-size:15px;font-weight:400;line-height:1.45;color:#6B5444}#compare summary em{flex:none;margin:0 12px;font-style:normal;font-weight:600;font-size:17px;color:#7A1F1F}#compare details[open] summary h3{color:#7A1F1F}#main.rp #compare .rp-ls{margin:0 0 18px;padding:0 14px;border:1px solid #D9C6A0;border-radius:8px;background:#fff}#compare .rp-ls li:last-child a{border-bottom:0}#compare .rp-ls a{padding:12px 0}#compare .rp-ls small{margin-top:2px;line-height:1.5}#compare .rp-ls small.t{font-weight:600;color:#6B5444}html.jtd #compare summary small,html.jtd #compare .rp-ls small,html.jtd #compare .rp-ls small.t{color:#CDB9A3!important}html.jtd #compare summary em,html.jtd #compare details[open] summary h3{color:#F2B880!important}html.jtd #main.rp #compare .rp-ls{border-color:#4A3A30;background:#231A17}</style>'
JS = '''<script id="vishayJs">document.querySelectorAll("#compare details").forEach(function(d){d.addEventListener("toggle",function(){if(!d.open)return;document.querySelectorAll("#compare details[open]").forEach(function(o){if(o!==d)o.open=false});requestAnimationFrame(function(){var y=d.getBoundingClientRect().top;if(y<60)scrollBy(0,y-72)});try{gtag("event","report_topic",{topic:d.id})}catch(e){}})});if(Date.now()>=Date.parse("2027-01-06T00:00:00+05:30")){var v=document.querySelector('#puri a[href$="mera-2027.html"]');if(v){v.lastElementChild.textContent=v.lastElementChild.textContent.replace("99","199").replace("৯৯","১৯৯");var w=v.querySelector("small");w.textContent=w.textContent.split(/[।.] /)[0]}}if(location.hash){var h=document.getElementById(location.hash.slice(1));if(h&&h.tagName==="DETAILS")h.open=true}</script>'''
def section(k):
    H = ('सभी रिपोर्ट की तुलना', 'Compare all reports')[k]
    out = f'{CSS}\n    <section class="rp-s" id="compare" style="margin-top:28px">\n      <h2>{H}</h2>\n'
    for i, n, s, f, items in G:
        out += f'      <details id="{i}" name="vishay"><summary><span><h3>{n[k]}</h3><small>{s[k]}</small></span><em>{f[k]}</em></summary><ul class="rp-ls">' + ''.join(f'<li><a href="{p}.html"><span><b>{a[k]}</b><small>{d[k]}</small><small class="t">{t[k]}</small></span><span>{m[k]}</span></a></li>' for p, a, d, t, m in items) + '</ul></details>\n'
    return out
LEAD = ('आप किस बारे में जानना चाहते हैं? विषय चुनिए, सिर्फ़ उसी की रिपोर्ट और दाम दिखेंगे।', 'What would you like to know about? Choose a topic to see only its reports and prices.')
if __name__ == '__main__':
    for k, d in enumerate(('', 'en/')):
        p = R + d + 'reports.html'; s = open(p, encoding='utf-8').read()
        a = s.index('<style>#compare') if '<style>#compare' in s else s.rindex('<section', 0, s.index('id="pick"')); z = s.index('<p class="rp-note">', a)
        old = set(re.findall(r'href="([a-z0-9-]+\.html)"', s[a:z])); new = section(k)
        lost = old - set(re.findall(r'href="([a-z0-9-]+\.html)"', new)); assert not lost, lost
        s = s[:a] + new + '      ' + s[z:]
        s = re.sub(r'(<p class="rp-lead">).*?(</p>)', lambda m: m[1] + LEAD[k] + m[2], s, count=1, flags=re.S)
        if '<script id="vishayJs">' in s: s = re.sub(r'<script id="vishayJs">.*?</script>', '', s, flags=re.S)
        s = s.replace('</main>', JS + '</main>', 1); assert s.count('<script id="vishayJs">') == 1 and '</script></main>' in s
        open(p, 'w', encoding='utf-8').write(s)
    print('reports.html hi, en')
