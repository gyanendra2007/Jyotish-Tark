#!/usr/bin/env python3
"""llms.txt (what outside AI assistants read about us) and the book list in ai-prompt.txt.
Language links, page counts and books come from the files themselves. Run after adding pages or books: python3 tools/llms/build.py"""
import os,re,glob,sys
from pypdf import PdfReader
R=os.path.normpath(os.path.dirname(os.path.abspath(__file__))+'/../..'); os.chdir(R); U='https://jyotishtark.in/'
BN={'manglik-dosh-calculator.html': 'manglik.html', 'naam-akshar-calculator.html': 'naam-akshar.html', 'panchang.html': 'panjika.html', 'sade-sati-calculator.html': 'sade-sati.html', 'kundali-form.html': 'kundali.html', 'guna-milan-calculator.html': 'kundali-milan.html'}   # Bengali pages under another file name
bad=[]
def L(f,name,text=''):
    if not os.path.exists(f): bad.append(f)
    x=''.join(f' · [{n}]({U}{d}/{g})' for d,n,g in (('en','English',f),('bn','Bengali',BN.get(f,f))) if os.path.exists(f'{d}/{g}'))
    return f'- [{name}]({U}{f}){x}'+(f': {text}' if text else '')
n=lambda p:len(glob.glob(p))
BOOKS=[('Shri_Durga_Saptashati','Durga Saptashati','durga-saptashati-hindi-pdf.html'),('Shri_Sundarkand','Sundarkand','sundarkand.html'),('Sampoorna_Ekadashi_Vrat_Katha','All Ekadashi vrat kathas','ekadashi-list.html'),('Sampoorna_Sankashti_Chaturthi_Vrat_Katha','Sankashti Chaturthi kathas','sankashti-chaturthi-list.html'),('Sampoorna_Pradosh_Vrat_Katha','Pradosh kathas','pradosh-vrat-list.html'),('Saat_Var_Vrat_Katha','Kathas of the seven weekdays, Santoshi Mata, Vaibhav Lakshmi','somvar-vrat-katha.html'),('Shri_Satyanarayan_Vrat_Katha','Satyanarayan katha','satyanarayan-vrat-katha.html'),('Karva_Chauth_Vrat_Katha','Karwa Chauth kathas','karva-chauth-vrat-katha.html'),('Mahashivratri_Vrat_Katha','Mahashivratri kathas',''),('Holi_Katha','Holi kathas',''),('Chaitra_Navratri_Vrat_Katha','Chaitra Navratri kathas',''),
('Hanuman_Chalisa_Arth_Sahit','Hanuman Chalisa with meaning','hanuman-chalisa.html')]+[(b,b.replace('_',' '),'') for b in ('Shiv_Chalisa','Ganesh_Chalisa','Durga_Chalisa','Lakshmi_Chalisa','Saraswati_Chalisa','Shri_Ram_Chalisa','Shri_Krishna_Chalisa','Vishnu_Chalisa','Shani_Chalisa','Surya_Chalisa','Gayatri_Chalisa','Bhairav_Chalisa')]+[('Hanuman_Paath_Sangrah','Hanuman path collection',''),('Shri_Ganapati_Atharvashirsha','Ganapati Atharvashirsha',''),('Shiv_Stotra_Sangrah','Shiva stotras',''),('Devi_Stotra_Sangrah','Devi stotras',''),('Navagraha_Stotra_Sangrah','Navagraha stotras',''),('Aarti_Sangrah','Aarti collection',''),('Bhajan_Prarthana_Sangrah','Bhajans and prayers','')]+[(b,b.replace('_',' '),'') for b in ('Shri_Ram_Raksha_Stotra','Aditya_Hridaya_Stotra','Shiv_Tandav_Stotram','Kanakadhara_Stotram','Mahishasura_Mardini_Stotram','Shree_Suktam','Shri_Vishnu_Sahasranama','Siddha_Kunjika_Stotram','Shri_Durga_Kavach','Shri_Narayan_Kavach','Amogh_Shiv_Kavach')]
PAGE={'Shri_Ram_Raksha_Stotra': 'ram-raksha-stotra.html', 'Aditya_Hridaya_Stotra': 'aditya-hridaya-stotra.html', 'Shiv_Tandav_Stotram': 'shiv-tandav-stotram.html', 'Kanakadhara_Stotram': 'kanakadhara-stotram.html', 'Mahishasura_Mardini_Stotram': 'mahishasura-mardini-stotram.html', 'Shree_Suktam': 'shree-suktam.html', 'Shri_Vishnu_Sahasranama': 'vishnu-sahasranama.html', 'Siddha_Kunjika_Stotram': 'siddha-kunjika-stotram.html', 'Shri_Durga_Kavach': 'durga-kavach.html', 'Shri_Narayan_Kavach': 'narayan-kavach.html', 'Amogh_Shiv_Kavach': 'shiv-kavach.html', 'Mahashivratri_Vrat_Katha': 'mahashivratri-2027.html', 'Holi_Katha': 'holi-2027.html', 'Chaitra_Navratri_Vrat_Katha': 'chaitra-navratri-2027.html', 'Shri_Ganapati_Atharvashirsha': 'ganesh-atharvashirsha.html', 'Hanuman_Paath_Sangrah': 'hanuman-bhakti-sangrah.html', 'Shiv_Chalisa': 'shiv-chalisa.html', 'Ganesh_Chalisa': 'ganesh-chalisa.html', 'Durga_Chalisa': 'durga-chalisa.html', 'Lakshmi_Chalisa': 'lakshmi-chalisa.html', 'Saraswati_Chalisa': 'saraswati-chalisa.html', 'Vishnu_Chalisa': 'vishnu-chalisa.html', 'Shani_Chalisa': 'shani-chalisa.html', 'Surya_Chalisa': 'surya-chalisa.html', 'Gayatri_Chalisa': 'gayatri-chalisa.html', 'Bhairav_Chalisa': 'bhairav-chalisa.html', 'Shri_Ram_Chalisa': 'ram-chalisa.html', 'Shri_Krishna_Chalisa': 'krishna-chalisa.html'}
BOOKS=[(f,t,p or PAGE.get(f,'')) for f,t,p in BOOKS]
miss={os.path.basename(p)[:-4] for p in glob.glob('*.pdf') if 'sample' not in p}^{b[0] for b in BOOKS}
city=n('aaj-ka-panchang-*.html')
out=f'''# Jyotish Tark (ज्योतिष तर्क)

> Vedic astrology website of astrologer Gyanendra Singh Tomar, Lucknow (Uttar Pradesh, India). In Hindi, with English pages under /en/ and Bengali pages under /bn/. Free: kundali (birth chart), kundali matching, panchang for {city} cities, horoscopes, tarot, numerology, KP chart, vrat kathas and {len(BOOKS)} devotional books as PDF. Paid: reports from ₹49 and calls with the astrologer from ₹301. Chart, panchang and transit numbers are calculated by our own engine (astronomical positions, Lahiri ayanamsa, local sunrise). Astrology here is guidance from tradition, never a guarantee, and not medical, legal or financial advice.

## Who we are
- Astrologer: Gyanendra Singh Tomar (ज्ञानेंद्र सिंह तोमर), Lucknow. Five years of practice; Jyotish Tark started in December 2024; 125+ clients so far
- Methods: Parashari (main), Jaimini, KP (Krishnamurti Paddhati), Lal Kitab, Ashtakavarga and numerology
- How we work: every statement is explained with its reason, nobody is frightened into buying, no expensive remedies. We do not sell gemstones, rudraksha or pujas, and we take no donations
- Who answers: calls booked on the consultation page are taken by the astrologer himself. The website chat, and the call that belongs to it, are answered by an AI-based expert. Reports are generated from the birth chart by our software
{L('about.html','About us')}

## Contact
- WhatsApp / phone: +91 92364 91389 (https://wa.me/919236491389) · Email: contact@jyotishtark.in
- Sarojini Nagar, Lucknow, India: meetings by appointment only
{L('contact.html','Contact page')}

## Ask a question now (AI-based expert, on the website)
- Open the chat from any page of [jyotishtark.in]({U}) ([English]({U}en/) · [Bengali]({U}bn/)): ₹11 for 1 day or ₹29 for 3 days, one payment, nothing renews by itself, up to 30 questions a day, with Google sign-in. 11 questions a day are free without login, and 11 more for tarot; a pack is only for asking more. Personal questions are answered only from your birth chart (date, time and city of birth); numerology needs the name and date of birth; general questions need neither
- How messages and calls work, prices, stopping: [Ask a Jyotish Expert]({U}jyotish-expert.html)
- Voice call with the same expert: first 2 minutes free, then ₹11 a minute or ₹99 for 10 minutes
- Subjects: career and money, love and marriage, remedies and muhurat, tarot, KP, numerology

## Talk to the astrologer himself (paid, booked online)
{L('consultation.html','Book a consultation','choose the call and pay online; calls take place on WhatsApp, in Hindi or English')}
- Audio call: ₹301 (15 min), ₹501 (30 min), ₹901 (1 hour) · Video call: ₹1,101 (30 min), ₹2,101 (1 hour)
- Full Kundali Report + the astrologer's own review + 30-minute call: ₹1,101 · Remedies in writing only: ₹199
- In person in Lucknow: ₹11,000 · The astrologer visits you: ₹21,000
{L('kundali-se-poochho.html','Ask your kundali','free answers on job, marriage, foreign travel, house and more; a written answer by the astrologer to one question costs ₹101')}

## Paid reports (PDF, opens right after payment)
{L('reports.html','Which report should I take?','all reports compared')}
{L('sampurna-kundali.html','Full Kundali Report, ₹299','35+ pages, 17 chapters: nature, education, career, money, marriage, children, health, dasha, next years, yogas, doshas, remedies')}
{L('hast-rekha.html','Hand + Birth Chart Report, ₹500','one report that reads the palm and the Vedic birth chart together: the hand for nature, skills and relationships, the chart for favourable times, in work, money, marriage and abroad; the full palm report is included; starts with a free palm check')}
- [Sample of that report, PDF, 25 pages, an invented person](https://jyotishtark.in/samples/hath-kundali-namuna-en.pdf) · [Hindi](https://jyotishtark.in/samples/hath-kundali-namuna-hi.pdf) · [Bengali](https://jyotishtark.in/samples/hath-kundali-namuna-bn.pdf)
{L('hast-rekha.html','Palm Report, ₹199','the lines of the hand only, no birth time needed')}
{L('mera-2027.html','Your 2027 (Varshphal)','free year card from the Moon sign; the full month-by-month report from the birth chart costs ₹99 until 5 January 2027, then ₹199')}
{L('vivah-milan-report.html','Marriage Match Report, ₹399, and Kundali Milan Patra, ₹49','the report has 15–20 pages (36 gunas, Mangal dosha, both charts, 2027 wedding dates); the Patra is a 3–4 page summary')}
{L('prem-report.html','Love Life Report, ₹299','love or arranged marriage, partner, favourable periods; the first check is free')}
{L('career-report.html','Career Report, ₹99')}
{L('vivah-samay-report.html','Marriage Timing Report, ₹99')}
{L('shiksha-report.html','Education Report, ₹99')}
{L('videsh-yog-report.html','Foreign Travel and Settlement Report, ₹99')}
{L('santan-report.html','Children Report, ₹99','read alongside medical advice')}
{L('shani-sade-sati-report.html','Sade Sati Report, ₹99')}
{L('guru-shani-gochar-report.html','Jupiter–Saturn Transit Report, ₹99')}
{L('upay-report.html','Remedies Report, ₹99','mantra, charity, fasting and gemstone suitability')}
{L('kp-astrology.html','KP kundali (free) and KP Report, ₹99','cusps, star lords, sub-lords, significators')}
{L('numerology.html','Numerology calculator (free) and report, ₹199','birth number, life path, name number, Lo Shu grid')}
{L('mobile-number-numerology.html','Mobile number numerology (free) and report, ₹199')}
{L('mera-mahina.html','Mera Mahina, ₹49 a month or ₹499 for 12 months','monthly report from your own chart')}
{L('family-varshphal-2027.html','Family Varshphal 2027, ₹299','2 to 4 members, a PDF for each')}
{L('shishu-naam-report.html','Baby Name Report, ₹199')}
{L('vyaktigat-muhurat.html','Personal Muhurat, ₹251','griha pravesh, vehicle, shop opening, mundan, naming')}
{L('gift-kundali.html','Gift Kundali, ₹499')}
{L('janm-samay-sudhaar.html','Birth Time Correction, ₹1,101',"the astrologer's estimate from life events")}
{L('dukaan-calendar-2027.html','Shop Calendar 2027, ₹499','print-ready Hindi Panchang calendar PDF with the shop name')}
- Sample: [full report sample in Hindi]({U}sample-kundali-full-hi.pdf) · [in English]({U}en/sample-kundali-full.pdf)

## App
- The website installs as an app on the phone, free and without an app store: Android in Chrome from [this link]({U}?lang=hi&app=1) or "Install the app" in the menu; iPhone in Safari with Share, then Add to Home Screen. There is no app in Google Play or the App Store yet

## Payment and refunds
- In India: UPI, cards or net banking on the website. A wallet is optional (sign in, add ₹20 to ₹5,000, pay from the balance); nobody has to use it
- Outside India: [prices in US dollars]({U}en/international.html), ordered on WhatsApp and paid by PayPal or Wise
- Refund if a report could not be delivered or a booked call did not take place from our side: [refund policy]({U}refund.html)
{L('my-report.html','Open a bought report again','with the order number and mobile number, free')}

## Free tools
{L('jyotish-calculators.html','All calculators')}
{L('kundali-form.html','Free kundali','lagna, Moon and navamsa charts, planets, yogas, Vimshottari dasha and 12 chapters')}
{L('guna-milan-calculator.html','Kundali matching, 36 gunas','by birth details or by name, with Nadi, Bhakoot and Mangal dosha')}
{L('manglik-dosh-calculator.html','Mangal dosha check')}
{L('sade-sati-calculator.html','Sade Sati calculator')}
{L('kaal-sarp-dosh-calculator.html','Kaal Sarp dosha check')}
{L('naam-akshar-calculator.html','Name letters by nakshatra')}
{L('nakshatra-personality.html','Your nakshatra')}
{L('prashna-kundali.html','Prashna kundali','one question and a number from 1 to 249, no birth details needed')}
{L('vastu-calculator.html','Vastu calculator','choose the direction of each room or add a photo of the floor plan')}
{L('hast-rekha.html','Palm reading','match the lines of your hand with simple pictures; a photo is optional')}
{L('sarkari-naukri-kab-lagegi.html','Government job indications')}
{L('shaadi-mein-deri.html','Delay in marriage: signs in a kundali')}
{L('love-marriage-ke-yog.html','Love marriage yogas in a kundali')}
{L('tarot.html','Free tarot reading','78 cards')}
{L('yes-no-tarot.html','Yes or no tarot')}
- [Live kundali on YouTube, ask in Hindi](https://jyotishtark.in/live.html) · [English](https://jyotishtark.in/en/live.html) · [Live tarot in English](https://jyotishtark.in/en/live-tarot.html): send a question privately for the live show, free
{L('aaj-ka-tarot.html','Tarot card of the day','one card a day: relationships, work, money and one piece of advice')}
{L('personal-tarot-reading.html','Tarot report by the astrologer','one question, seven cards, corrected and completed by the astrologer, PDF on WhatsApp within 24 hours, ₹49')}
{L('birth-sky-poster.html','Birth sky poster')}

## Horoscope (by Moon sign)
{L('rashifal.html',"Today's horoscope")}
{L('weekly-rashifal.html','Weekly')}
{L('masik-rashifal.html','Monthly')}
{L('rashifal-2027.html','Horoscope 2027','all 12 signs, from the real transits of the year')}
{L('gochar-2027.html','Planet transits 2027')}

## Panchang, muhurat and festivals
{L('panchang.html','Panchang today','tithi, nakshatra, yoga, karana, Rahu Kaal, Abhijit, Choghadiya')}
- City panchang: {city} cities in India, Nepal and other countries in local time, for example [Delhi]({U}aaj-ka-panchang-delhi.html) and [Kathmandu]({U}aaj-ka-panchang-kathmandu.html)
{L('panchang-method.html','How we calculate the panchang')}
{L('shubh-muhurat-2027.html','Shubh muhurat 2027')}
{L('vivah-muhurat-2027.html','Wedding dates 2027')}
{L('griha-pravesh-muhurat-2027.html','Griha pravesh dates 2027')}
{L('tyohar-2027.html','Festivals 2027')}
{L('ekadashi-list.html','Ekadashi 2027','dates, tithi and parana times, with the katha of each')}
{L('pradosh-vrat-list.html','Pradosh vrat 2027','dates, puja times and seven weekday kathas')}
{L('sankashti-chaturthi-list.html','Sankashti Chaturthi 2027','dates, moonrise and 13 kathas')}

## Vrat katha, stotra and free books
{L('bhakti-sangrah.html','Bhakti sangrah','chalisa, aarti, stotra, mantra and kathas in one place')}
- {n('*-vrat-katha.html')} vrat katha pages in simple Hindi, among them [Ekadashi]({U}ekadashi-vrat-katha.html), [Satyanarayan]({U}satyanarayan-vrat-katha.html), [Karwa Chauth]({U}karva-chauth-vrat-katha.html), [Solah Somvar]({U}solah-somvar-vrat-katha.html) and [Sakat Chauth]({U}sakat-chauth-vrat-katha.html). The stories are retold in our own words
- {len(BOOKS)} free PDF books in Hindi and Sanskrit, no sign-in, [all on one shelf]({U}bhakti-sangrah.html#pdf):
'''+'\n'.join(f'  - [{t}]({U}{f}.pdf), {len(PdfReader(f+".pdf").pages)} pages' for f,t,_ in BOOKS)+f'''

## Learn astrology
{L('rashi.html','The 12 signs')}
{L('nakshatra-list.html','The 27 nakshatras')}
{L('grah-bhav-phal.html','Planets in houses','9 planets in 12 houses')}
{L('rashi-jodi.html','Sign compatibility','78 pairs')}
{L('tarot-card-meanings.html','Tarot card meanings')}
{L('ank-jyotish.html','Numerology explained')}
{L('blog.html','Articles')}

## For professionals
{L('bureau.html','Kundali matching for marriage bureaus','PDFs in the name of the bureau, from ₹49 a pair')}
{L('jyotishi-website.html','Websites for astrologers','ten live designs, from ₹7,999')}
'''
open('llms.txt','w',encoding='utf8').write(out)
A='FREE BOOKS (PDF, free, no sign-in; the whole shelf is at bhakti-sangrah.html#pdf). When someone asks for a book, a katha, a chalisa or a stotra as PDF, give the one link that fits: '
p=open('ai-prompt.txt',encoding='utf8').read(); line=A+' · '.join(f'[{t}]({f}.pdf)'+(f' (read online: {q})' if q else '') for f,t,q in BOOKS)
p=re.sub(r'^FREE (?:STOTRA )?BOOKS \(PDF.*$',lambda m:line,p,count=1,flags=re.M) if re.search(r'^FREE (?:STOTRA )?BOOKS \(PDF',p,re.M) else p.rstrip('\n')+'\n'+line+'\n'
open('ai-prompt.txt','w',encoding='utf8').write(p)
print('missing pages',bad,'| books not listed',miss); print(len(out),'letters',len(BOOKS),'books',city,'cities')
for u in set(re.findall(r'\(https://jyotishtark\.in/([^)#]*)',out)):
    if u and not os.path.exists(u) and not os.path.isdir(u): print('DEAD',u)
