#!/usr/bin/env python3
"""Hindi articles in the frame of prashna-kundali-kya-hai.html: python3 tools/blog/lekh.py [slug]
Each entry of L becomes <slug>.html, a card on blog.html, an entry of its list and of the sitemap. Afterwards: tools/search/build_index.py, tools/llms/build.py.
The counts in the texts were worked out with our own calculation (see "note")."""
import re, json, sys, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..') + '/'
MON = 'January February March April May June July August September October November December'.split()

def table(head, rows):
    h = ''.join('<th style="text-align:left">%s</th>' % x for x in head)
    b = ''.join('<tr>' + ''.join('<td>%s</td>' % (('<strong>%s</strong>' % c) if i == 0 else c) for i, c in enumerate(r)) + '</tr>' for r in rows)
    b = re.sub(r'(?<=\d)\+(?=\d)', '+<wbr>', b)   # long sums may break on a phone
    if len(head) > 4: h, b = h.replace('text-align:left', 'text-align:left;padding:7px 4px'), b.replace('<td>', '<td style="padding:7px 4px">')   # many columns: tighter on a phone
    return '<div style="overflow-x:auto" class="my-6"><table class="ank-t" style="width:100%%;min-width:0px;border-collapse:collapse;font-size:%s"><thead><tr>%s</tr></thead><tbody>%s</tbody></table></div>' % ('.95rem' if len(head) < 5 else '.86rem' if len(head) < 7 else '.7rem', h, b)
def ul(*a): return '<ul class="list-disc pl-6 space-y-2 mb-6">' + ''.join('<li>%s</li>' % x for x in a) + '</ul>'
def ol(*a): return '<ol class="list-decimal pl-6 space-y-2 mb-6">' + ''.join('<li>%s</li>' % x for x in a) + '</ol>'
def p(*a): return ''.join('<p>%s</p>' % x for x in a)
def h2(t): return '<h2>%s</h2>' % t
def faq(*a): return h2('अक्सर पूछे जाने वाले सवाल') + ''.join('<h3>%s</h3><p>%s</p>' % x for x in a)
def cta(u, t): return '<p><a href="%s"><strong>%s →</strong></a></p>' % (u, t)

L = {
 # note: 27,759 dates from 1 Jan 1950 to 31 Dec 2025; both numbers the same on 3,134 of them (11.3%)
 'mulank-bhagyank-mein-antar': dict(
  date='2026-12-31', title='मूलांक और भाग्यांक में क्या अंतर है? एक ही तारीख़ से दोनों निकालिए', short='मूलांक और भाग्यांक में क्या अंतर है?', crumb='मूलांक और भाग्यांक', tag='अंक ज्योतिष', cat='rashifal', img='lekh-mulank-bhagyank.jpg', alt='15 अगस्त 1995 से मूलांक 6 और भाग्यांक 2 निकालने का तरीक़ा',
  desc='मूलांक सिर्फ़ जन्म की तारीख़ से बनता है, भाग्यांक पूरी जन्म तिथि से। हल किए उदाहरण, 1 से 31 तक की तालिका और किस काम में कौन सा अंक देखा जाता है।',
  kw='मूलांक और भाग्यांक में अंतर, mulank aur bhagyank mein antar, मूलांक कैसे निकालें, भाग्यांक कैसे निकालें, mulank kaise nikale, bhagyank kaise nikale', card='एक ही तारीख़ से दोनों अंक निकालकर, हल किए उदाहरण और पूरी तालिका के साथ।',
  body=p('<strong>मूलांक</strong> सिर्फ़ जन्म की तारीख़ से बनता है। <strong>भाग्यांक</strong> पूरी जन्म तिथि से, यानी दिन, महीना और साल तीनों को जोड़कर। मूलांक को स्वभाव का अंक माना जाता है और भाग्यांक को जीवन की दिशा का।')
  + cta('numerology.html', 'अपना मूलांक और भाग्यांक अभी देखिए (मुफ़्त)')
  + h2('एक ही तारीख़ से दोनों अंक') + p('मान लीजिए जन्म 15 अगस्त 1995 का है।')
  + table(['', 'हिसाब', 'अंक'], [['मूलांक', 'सिर्फ़ 15:<br>1+5 = 6', '<strong>6</strong>'], ['भाग्यांक', '15, 08 और 1995:<br>1+5+0+8+1+9+9+5 = 38<br>3+8 = 11, 1+1 = 2', '<strong>2</strong>']])
  + p('तो इस व्यक्ति का मूलांक 6 है और भाग्यांक 2। जोड़ जब तक दो अंकों का रहे, उसे फिर जोड़ते जाइए, जब तक 1 से 9 के बीच न आ जाए।')
  + h2('दोनों में फ़र्क एक नज़र में')
  + table(['', 'मूलांक', 'भाग्यांक'], [['किससे बनता है', 'जन्म की तारीख़ (1 से 31)', 'दिन + महीना + साल'], ['क्या बताता है', 'स्वभाव, पसंद, रोज़ का व्यवहार', 'जीवन की दिशा, बड़े मौक़े और सीख'], ['अंग्रेज़ी नाम', 'Psychic या Birth Number', 'Life Path या Destiny Number'], ['किनका एक जैसा', 'एक तारीख़ को जन्मे सबका', 'पूरी तिथि का जोड़ एक हो तो'], ['क्या यह कभी बदलता है', 'नहीं', 'नहीं']])
  + h2('अपना मूलांक इस तालिका में देखिए') + p('अंक ज्योतिष में हर अंक का एक ग्रह माना गया है। अपनी जन्म की तारीख़ ढूँढिए:')
  + table(['मूलांक', 'जन्म की तारीख़', 'ग्रह'], [[str(i), ', '.join(str(d) for d in range(1, 32) if (d - 1) % 9 + 1 == i), g] for i, g in enumerate('सूर्य चंद्र गुरु राहु बुध शुक्र केतु शनि मंगल'.split(), 1)])
  + p('एक बात ध्यान देने की है। मूलांक 1 से 4 के लिए महीने में चार-चार तारीख़ें हैं, और 5 से 9 के लिए तीन-तीन। इसलिए मूलांक 1 से 4 वाले लोग थोड़े ज़्यादा मिलते हैं।')
  + h2('भाग्यांक के चार और उदाहरण')
  + table(['जन्म तिथि', 'मूलांक', 'पूरा जोड़', 'भाग्यांक'], [['29 फ़रवरी 2000', '2', '2+9+0+2+2+0+0+0 = 15', '6'], ['11 फ़रवरी 1988', '2', '1+1+0+2+1+9+8+8 = 30', '3'], ['7 जुलाई 1990', '7', '0+7+0+7+1+9+9+0 = 33', '6'], ['23 अक्टूबर 1997', '5', '2+3+1+0+1+9+9+7 = 32', '5']])
  + p('आख़िरी उदाहरण देखिए: 23 अक्टूबर 1997 में दोनों अंक 5 हैं। ऐसा कितनी बार होता है, यह हमने गिना। 1950 से 2025 तक की 27,759 तारीख़ों में से 3,134 में मूलांक और भाग्यांक एक ही निकले। यानी लगभग हर नौ में से एक व्यक्ति के दोनों अंक एक होते हैं।')
  + h2('किस काम में कौन सा अंक देखा जाता है?')
  + ul('<strong>स्वभाव और रोज़ की पसंद:</strong> मूलांक। शुभ रंग और शुभ दिन भी ज़्यादातर इसी से देखे जाते हैं।', '<strong>जीवन की दिशा, करियर का झुकाव:</strong> भाग्यांक, और उसके साथ मूलांक।', '<strong>मोबाइल या गाड़ी का नंबर:</strong> दोनों। नंबर का योग दोनों से मेल खाए तो अच्छा माना जाता है। <a href="mobile-number-numerology.html">अपना मोबाइल नंबर यहाँ जाँचें</a>।', '<strong>नाम की वर्तनी:</strong> नामांक निकालकर उसे इन दोनों से मिलाया जाता है।')
  + p('दोनों अंक आपस में मित्र न हों तो घबराने की बात नहीं है। इसका अर्थ इतना ही माना जाता है कि स्वभाव एक ओर खींचता है और हालात दूसरी ओर। बहुत से लोगों के साथ ऐसा होता है।')
  + h2('लोग ये ग़लतियाँ करते हैं')
  + ul('महीना और साल मूलांक में जोड़ देना। मूलांक में सिर्फ़ तारीख़ आती है।', 'साल को छोटा लिखना, जैसे 1995 की जगह 95। भाग्यांक में पूरा साल जोड़ना होता है।', 'काग़ज़ वाली तारीख़ लेना। स्कूल में दूसरी तारीख़ लिखी हो तो असली जन्म तारीख़ से हिसाब करें।')
  + h2('11, 22 और 33 का क्या करें?') + p('पश्चिमी अंक ज्योतिष में 11, 22 और 33 को “मास्टर अंक” कहकर छोटा नहीं करते। भारत में आम तौर पर इन्हें भी जोड़कर 2, 4 और 6 कर लेते हैं। इसी वजह से दो वेबसाइट पर आपका भाग्यांक अलग दिख सकता है। हमारे कैलकुलेटर में भी जीवन पथ अंक में मास्टर अंक दिख सकता है।')
  + h2('इसकी सीमा') + p('अंक ज्योतिष परंपरा है, विज्ञान से सिद्ध बात नहीं। एक ही मूलांक के करोड़ों लोग हैं और सबका जीवन अलग है। इसे अपने बारे में सोचने का एक तरीक़ा मानिए, फ़ैसले का आधार नहीं। अपनी बात ज़्यादा गहराई से देखनी हो तो जन्म समय के साथ बनी <a href="kundali-form.html">मुफ़्त कुंडली</a> बेहतर है।')
  + faq(('मूलांक और भाग्यांक में से कौन ज़्यादा ज़रूरी है?', 'दोनों अलग बात बताते हैं। रोज़ के स्वभाव के लिए मूलांक देखिए और लंबी दिशा के लिए भाग्यांक।'), ('क्या मूलांक और भाग्यांक एक ही हो सकते हैं?', 'हाँ। हमारी गिनती में लगभग नौ में से एक तारीख़ में दोनों एक ही निकले।'), ('रात 12 बजे के बाद जन्म हो तो कौन सी तारीख़ लें?', 'अंक ज्योतिष में आम तौर पर अंग्रेज़ी तारीख़ ली जाती है, जो रात 12 बजे बदलती है।'), ('क्या भाग्यांक बदला जा सकता है?', 'नहीं। जन्म तिथि से बने अंक नहीं बदलते। लोग नाम की वर्तनी बदलते हैं, जिससे सिर्फ़ नामांक बदलता है।'))),

 # note: 6,000 random births 1950-2025, India: Moon sign = Sun sign (both sidereal) 8.2%; Western Sun sign differs from the Vedic one 80.5%, from the Moon sign 91.8%. The Moon stays 47 to 61 hours in a sign (2027).
 'chandra-rashi-surya-rashi-mein-antar': dict(
  date='2026-12-31', title='चंद्र राशि और सूर्य राशि में अंतर: आपकी असली राशि कौन सी?', short='चंद्र राशि और सूर्य राशि में अंतर: आपकी असली राशि कौन सी?', crumb='चंद्र राशि और सूर्य राशि', tag='राशि', cat='rashifal', img='lekh-chandra-surya-rashi.jpg', alt='एक ही जन्म की तीन राशियाँ: अंग्रेज़ी सिंह, वैदिक सूर्य राशि कर्क, चंद्र राशि मीन',
  desc='अख़बार की अंग्रेज़ी राशि, वैदिक सूर्य राशि और चंद्र राशि तीनों अलग क्यों निकलती हैं? एक असली उदाहरण, वैदिक सूर्य राशि की तारीख़ें और कब कौन सी राशि देखें।',
  kw='चंद्र राशि और सूर्य राशि में अंतर, chandra rashi aur surya rashi mein antar, मेरी असली राशि कौन सी है, moon sign sun sign difference hindi, meri rashi kaun si hai', card='एक ही जन्म की तीन राशियाँ क्यों निकलती हैं, और राशिफल में कौन सी देखें।',
  body=p('भारत में “राशि” का मतलब आम तौर पर <strong>चंद्र राशि</strong> होता है: जन्म के समय चंद्रमा जिस राशि में था। <strong>सूर्य राशि</strong> वह है जिसमें उस समय सूर्य था। राशिफल, साढ़ेसाती और गुण मिलान चंद्र राशि से देखे जाते हैं। इसलिए वैदिक ज्योतिष में आपकी असली राशि चंद्र राशि मानी जाती है।')
  + cta('kundali-form.html', 'अपनी चंद्र राशि अभी देखिए (मुफ़्त कुंडली)')
  + h2('एक जन्म, तीन राशियाँ') + p('मान लीजिए किसी का जन्म 15 अगस्त 1995, सुबह 8:30 बजे, लखनऊ में हुआ। हमारी गणना में उसकी तीन राशियाँ निकलती हैं:')
  + table(['कौन सी राशि', 'किससे निकली', 'राशि'], [['अंग्रेज़ी राशि (Zodiac sign)', 'तारीख़ से, पश्चिमी गणना', 'सिंह (Leo)'], ['वैदिक सूर्य राशि', 'सूर्य की असली स्थिति, लाहिरी अयनांश', 'कर्क'], ['चंद्र राशि', 'चंद्रमा की स्थिति, समय और जगह के साथ', 'मीन']])
  + p('तीनों में से कोई “ग़लत” नहीं है। तीनों अलग सवालों के उत्तर हैं। उलझन तब होती है जब कोई सिंह वाला अंग्रेज़ी राशिफल पढ़े और फिर हिंदी में भी सिंह ही पढ़ने लगे।')
  + h2('सबसे बड़ा फ़र्क: कौन कितनी तेज़ चलता है')
  + table(['', 'चंद्र राशि', 'सूर्य राशि'], [['कितने समय में बदलती है', 'लगभग 2 से ढाई दिन', 'लगभग एक महीना'], ['क्या चाहिए', 'तारीख़, समय और जगह', 'ज़्यादातर सिर्फ़ तारीख़'], ['क्या बताती है', 'मन, भावना, आदतें', 'आत्मविश्वास, पहचान, पिता'], ['कहाँ काम आती है', 'राशिफल, साढ़ेसाती, गुण मिलान, दशा', 'संक्रांति, सौर महीना, सूर्य का फल']])
  + p('2027 में चंद्रमा एक राशि में कम से कम 47 और ज़्यादा से ज़्यादा 61 घंटे रहता है। इसलिए एक ही हफ़्ते में जन्मे दो बच्चों की चंद्र राशि अलग हो सकती है, जबकि सूर्य राशि एक ही रहेगी।')
  + h2('कितने लोगों की दोनों राशियाँ अलग होती हैं?') + p('हमने 1950 से 2025 के बीच के 6,000 जन्म समय चुनकर अपनी गणना से जाँचे। नतीजा यह रहा:')
  + ul('सिर्फ़ <strong>8%</strong> में चंद्र राशि और वैदिक सूर्य राशि एक ही थी। यानी 12 में से लगभग 11 लोगों की दोनों अलग होती हैं।', '<strong>80%</strong> में अंग्रेज़ी राशि और वैदिक सूर्य राशि अलग निकली।', '<strong>92%</strong> में अंग्रेज़ी राशि और चंद्र राशि अलग निकली।')
  + p('मतलब, अंग्रेज़ी राशि देखकर हिंदी राशिफल पढ़ने वाले ज़्यादातर लोग किसी और की राशि पढ़ रहे होते हैं।')
  + h2('अंग्रेज़ी राशि और वैदिक सूर्य राशि अलग क्यों हैं?') + p('पश्चिमी ज्योतिष राशियों को मौसम के हिसाब से गिनता है: 21 मार्च के आसपास मेष शुरू। वैदिक ज्योतिष तारों के हिसाब से गिनता है। पृथ्वी की धुरी बहुत धीरे घूमती है, इसलिए दोनों के बीच अब लगभग 24 अंश का फ़र्क आ गया है। इसे अयनांश कहते हैं। इसी से वैदिक सूर्य राशि अक्सर एक राशि पीछे निकलती है।')
  + h2('वैदिक सूर्य राशि की तारीख़ें')
  + table(['वैदिक सूर्य राशि', 'जन्म की तारीख़ (पक्की)', 'सीमा के दिन'], [['मेष', '15 अप्रैल से 12 मई', '13 से 15 मई'], ['वृषभ', '16 मई से 13 जून', '14, 15 जून'], ['मिथुन', '16 जून से 14 जुलाई', '15 से 17 जुलाई'], ['कर्क', '18 जुलाई से 15 अगस्त', '16, 17 अगस्त'], ['सिंह', '18 अगस्त से 15 सितंबर', '16, 17 सितंबर'], ['कन्या', '18 सितंबर से 15 अक्टूबर', '16 से 18 अक्टूबर'], ['तुला', '19 अक्टूबर से 14 नवंबर', '15 से 17 नवंबर'], ['वृश्चिक', '18 नवंबर से 14 दिसंबर', '15, 16 दिसंबर'], ['धनु', '17 दिसंबर से 12 जनवरी', '13 से 15 जनवरी'], ['मकर', '16 जनवरी से 10 फ़रवरी', '11 से 13 फ़रवरी'], ['कुंभ', '14 फ़रवरी से 12 मार्च', '13 से 15 मार्च'], ['मीन', '16 मार्च से 12 अप्रैल', '13, 14 अप्रैल']])
  + p('सीमा के दिनों में जन्म हो तो साल और समय से तय होता है। यह तालिका 1950 के बाद के जन्म के लिए है। चंद्र राशि की ऐसी तालिका नहीं बन सकती, क्योंकि वह हर दो-ढाई दिन में बदल जाती है।')
  + h2('कब कौन सी राशि देखें?')
  + table(['काम', 'कौन सी राशि'], [['हिंदी का <a href="rashifal.html">आज का राशिफल</a>', 'चंद्र राशि'], ['<a href="sade-sati-calculator.html">साढ़ेसाती और ढैया</a>', 'चंद्र राशि'], ['<a href="guna-milan-calculator.html">शादी के लिए गुण मिलान</a>', 'चंद्र राशि और नक्षत्र'], ['बच्चे का <a href="naam-akshar-calculator.html">नाम का अक्षर</a>', 'चंद्रमा का नक्षत्र और चरण'], ['अंग्रेज़ी अख़बार का Horoscope', 'अंग्रेज़ी राशि'], ['रूप-रंग, जीवन के भाव', '<a href="lagna.html">लग्न</a>, जो इन दोनों से अलग है']])
  + h2('जन्म समय पता न हो तो?') + p('ज़्यादातर दिनों में चंद्रमा पूरे दिन एक ही राशि में रहता है, इसलिए सिर्फ़ तारीख़ से भी अक्सर सही राशि मिल जाती है। पर जिस दिन चंद्रमा राशि बदलता है, उस दिन सुबह और शाम जन्मे लोगों की राशि अलग होगी। ऐसे में घर के बड़ों से इतना पूछ लीजिए कि जन्म सुबह, दोपहर, शाम या रात में हुआ था।')
  + p('राशि से स्वभाव या भविष्य पढ़ना परंपरा का विषय है, विज्ञान से सिद्ध नहीं। इसे दिशा समझने के लिए पढ़िए, डरने के लिए नहीं।')
  + faq(('मेरी असली राशि कौन सी है?', 'वैदिक ज्योतिष में चंद्र राशि। जन्म की तारीख़, समय और जगह से <a href="kundali-form.html">मुफ़्त कुंडली</a> बनाइए, उसमें चंद्र राशि लिखी मिलेगी।'), ('क्या नाम के पहले अक्षर वाली राशि असली है?', 'तभी, जब नाम जन्म नक्षत्र के अक्षर से रखा गया हो। नहीं तो नाम वाली राशि और चंद्र राशि अलग हो सकती है।'), ('अंग्रेज़ी राशि Leo है, तो हिंदी में सिंह राशिफल पढ़ूँ?', 'नहीं, पहले अपनी चंद्र राशि देखिए। हिंदी राशिफल उसी के लिए लिखा जाता है।'), ('क्या चंद्र राशि और सूर्य राशि एक हो सकती है?', 'हाँ, अमावस्या के आसपास जन्म हो तो। हमारी जाँच में ऐसा लगभग 12 में से एक जन्म में मिला।'))),
}

def page(slug, a):
    s = open(R + 'prashna-kundali-kya-hai.html', encoding='utf-8').read(); y, m, d = a['date'].split('-')
    old = 'प्रश्न कुंडली क्या है और किस काम आती है?'
    s = s.replace('prashna-kundali-kya-hai.html', slug + '.html').replace('images/prashna-kundali.jpg', 'images/' + a['img']).replace('2026-12-24', a['date']).replace('December 24, 2026', '%s %d, %s' % (MON[int(m) - 1], int(d), y))
    s = re.sub(r'(<meta (?:name="description"|property="og:description") content=")[^"]*', lambda k: k[1] + a['desc'], s); s = re.sub(r'(<meta name="keywords" content=")[^"]*', lambda k: k[1] + a['kw'], s)
    s = s.replace('<title>' + old, '<title>' + a['short'], 1).replace(old, a['title']); s = s.replace('alt="प्रश्न कुंडली का चक्र"', 'alt="%s"' % a['alt']).replace('<span class="text-amber-300">प्रश्न कुंडली</span>', '<span class="text-amber-300">%s</span>' % a['crumb']).replace('<span class="blog-tag">प्रश्न ज्योतिष</span>', '<span class="blog-tag">%s</span>' % a['tag'])
    n = max(3, round(len(re.sub('<[^>]+>', ' ', a['body']).split()) / 190)); s = s.replace('5 min read', '%d min read' % n); a['n'] = n
    i = s.index('</style>', s.index('<article class="article-content')) + 8; j = s.index('<p>लेखक:', i)
    left = re.findall(r'प्रश्न कुंडली का|prashna-kundali-kya', s[:i] + s[j:]); assert not left, left   # nothing of the frame article may stay
    s = s[:i] + '\n        ' + re.sub(r'(<h2>)', r'\n        \1', a['body']) + '\n        ' + s[j:]
    open(R + slug + '.html', 'w', encoding='utf-8').write(s)

def listing(slug, a):
    y, m, d = a['date'].split('-'); b = open(R + 'blog.html', encoding='utf-8').read()
    if slug not in b:
        card = '''      <!-- %s -->
      <article class="blog-card overflow-hidden" data-category="%s">
        <div>
          <a href="%s.html"><img src="images/%s" alt="%s" class="blog-image" loading="lazy" decoding="async"></a>
          <div class="p-5 pb-0">
            <span class="blog-tag">%s</span>
            <h3 class="text-xl font-semibold mb-2 text-white mt-3">
              <a href="%s.html" class="hover:text-amber-300 transition">%s</a>
            </h3>
            <p class="text-gray-300 text-sm leading-relaxed">%s</p>
          </div>
        </div>
        <div class="p-5 pt-0">
          <div class="blog-meta">
            <span><i class="far fa-calendar-alt mr-1"></i> %s %d, %s</span>
            <span><i class="far fa-clock mr-1"></i> %d min</span>
            <a href="%s.html" class="read-more-link">पढ़ें <i class="fas fa-arrow-right text-xs"></i></a>
          </div>
        </div>
      </article>

''' % (slug, a['cat'], slug, a['img'], a['short'], a['tag'], slug, a['short'], a['card'], MON[int(m) - 1][:3], int(d), y, a['n'], slug)
        i = b.index('      <!--', b.index('id="blogGrid"')); b = b[:i] + card + b[i:]
        def add(k):
            g = json.loads(k[2]); t = [z for z in g['@graph'] if z['@type'] == 'ItemList'][0]; e = t['itemListElement']
            e.insert(0, {'@type': 'ListItem', 'position': 1, 'item': {'@type': 'BlogPosting', 'headline': a['short'], 'url': 'https://jyotishtark.in/' + slug + '.html', 'datePublished': a['date'], 'author': {'@type': 'Person', 'name': 'Gyanendra Singh Tomar'}}})
            for q, z in enumerate(e, 1): z['position'] = q
            t['numberOfItems'] = len(e); return k[1] + '\n' + json.dumps(g, ensure_ascii=False, indent=2) + '\n' + k[3]
        b, c = re.subn(r'(<script type="application/ld\+json">)((?:(?!</script>).)*?"ItemList"(?:(?!</script>).)*)(</script>)', add, b, count=1, flags=re.S); assert c == 1
        n = b.count('<article class="blog-card'); b = re.sub(r'All \d+(?=\))', 'All %d' % n, b); open(R + 'blog.html', 'w', encoding='utf-8').write(b)
    q = open(R + 'sitemap.xml', encoding='utf-8').read(); u = 'https://jyotishtark.in/%s.html' % slug
    if u not in q: q = q.replace('  <url><loc>https://jyotishtark.in/prashna-kundali-kya-hai.html', '  <url><loc>%s</loc><lastmod>%s</lastmod></url>\n  <url><loc>https://jyotishtark.in/prashna-kundali-kya-hai.html' % (u, a['date'])); assert u in q; open(R + 'sitemap.xml', 'w', encoding='utf-8').write(q)

if __name__ == '__main__':
  for k, v in L.items():
    if len(sys.argv) < 2 or k in sys.argv[1:]: page(k, v); listing(k, v); print(k, v['n'], 'min')
