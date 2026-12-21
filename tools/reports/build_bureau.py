"""Builds bureau.html — services for marriage bureaus / matrimony agents (white-label kundali milan
reports + bureau websites).  Prices live in PRICE below.  Run: python3 tools/reports/build_bureau.py"""
import re, json, html, os, urllib.parse
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
esc = lambda s: html.escape(s, quote=True)
WA = '919236491389'
PRICE = dict(patra=49, pack25=999, pack60=1999, full=149, site=4999)
wa = lambda t: 'https://wa.me/' + WA + '?text=' + urllib.parse.quote(t)

def build():
    shell = open(os.path.join(ROOT, 'sampurna-kundali.html'), encoding='utf-8').read()
    head, rest = shell.split('<main', 1)
    tail = rest[rest.index('</main>') + len('</main>'):]
    url = 'https://jyotishtark.in/bureau.html'
    title = 'मैरिज ब्यूरो के लिए कुंडली मिलान सेवा — आपके नाम से PDF, ₹49 से'
    desc = 'मैरिज ब्यूरो और रिश्ता करवाने वालों के लिए: आपके ब्यूरो के नाम वाला कुंडली मिलान पत्र (36 गुण, मंगल दोष, उपाय) ₹49 में, पूरी विवाह मिलान रिपोर्ट और ब्यूरो की वेबसाइट। पहले 3 मिलान पत्र मुफ़्त।'
    head = re.sub(r'<title>.*?</title>', f'<title>{esc(title)} | Jyotish Tark</title>', head, count=1, flags=re.S)
    head = re.sub(r'<meta name="description" content="[^"]*">', f'<meta name="description" content="{esc(desc)}">', head, count=1)
    head = re.sub(r'\s*<link rel="alternate" hreflang="[^"]*" href="[^"]*">', '', head)
    head = re.sub(r'(rel="canonical" href=")[^"]*', lambda m: m.group(1) + url, head)
    for prop, v in (('og:title', title), ('og:description', desc), ('og:url', url)):
        head = re.sub(r'(property="' + prop + r'" content=")[^"]*', lambda m: m.group(1) + esc(v), head)
    ld = {"@context": "https://schema.org", "@type": "Service", "name": title, "url": url, "areaServed": "India",
          "provider": {"@type": "Person", "name": "Gyanendra Singh Tomar", "url": "https://jyotishtark.in/about.html"},
          "offers": [{"@type": "Offer", "name": "कुंडली मिलान पत्र", "price": PRICE['patra'], "priceCurrency": "INR"},
                     {"@type": "Offer", "name": "पूरी विवाह मिलान रिपोर्ट", "price": PRICE['full'], "priceCurrency": "INR"},
                     {"@type": "Offer", "name": "ब्यूरो की वेबसाइट", "price": PRICE['site'], "priceCurrency": "INR"}]}
    head = re.sub(r'<script type="application/ld\+json">.*?</script>', '<script type="application/ld+json">' + json.dumps(ld, ensure_ascii=False) + '</script>', head, count=1, flags=re.S)
    t_try = wa('नमस्ते, मैं ______ मैरिज ब्यूरो से हूँ। मुझे 3 मुफ़्त कुंडली मिलान पत्र आज़माने हैं।')
    t_site = wa('नमस्ते, मैं ______ मैरिज ब्यूरो से हूँ। मुझे अपने ब्यूरो की वेबसाइट के बारे में जानना है।')
    P = PRICE
    main = f'''<main id="main" class="rs-page sk-page">
    <nav class="rs-crumb" aria-label="Breadcrumb"><a href="https://jyotishtark.in/">होम</a> / <span>मैरिज ब्यूरो के लिए</span></nav>
    <section class="rs-hero"><div>
      <p class="rs-kicker">॥ मैरिज ब्यूरो · रिश्ता एजेंट · पंडित जी के लिए ॥</p>
      <h1>आपके ब्यूरो के नाम से <span>कुंडली मिलान</span></h1>
      <p class="rs-lead">वर-वधू का जन्म विवरण WhatsApp पर भेजिए — कुछ ही घंटों में <b>आपके ब्यूरो के नाम और फ़ोन नंबर</b> वाला साफ़-सुथरा कुंडली मिलान PDF मिल जाएगा, जिसे आप सीधे परिवार को भेज सकें। गणना वैदिक पाराशरी पद्धति (लाहिड़ी अयनांश) से।</p>
      <p><a class="rs-btn solid" href="{t_try}" target="_blank" rel="noopener">पहले 3 मिलान पत्र मुफ़्त आज़माएँ →</a></p>
    </div></section>

    <section class="rs-sec" id="sample">
      <h2>नमूना देखें</h2>
      <p>नीचे काल्पनिक नामों (राहुल–प्रिया) का नमूना है — "आपका ब्यूरो" की जगह आपका नाम, शहर और नंबर छपेगा।</p>
      <div style="display:flex;gap:12px;flex-wrap:wrap"><img src="images/bureau/milan-patra-1.webp" alt="कुंडली मिलान पत्र का कवर पृष्ठ — ब्यूरो के नाम सहित" width="280" loading="lazy" style="border:1px solid #E5D3AE;max-width:46%;height:auto"><img src="images/bureau/milan-patra-2.webp" alt="मिलान पत्र का सारांश पृष्ठ — 36 में से गुण, नाड़ी, भकूट, मंगल दोष" width="280" loading="lazy" style="border:1px solid #E5D3AE;max-width:46%;height:auto"></div>
      <ul><li><a href="samples/bureau-milan-patra-sample.pdf" target="_blank" rel="noopener">मिलान पत्र का पूरा नमूना (PDF, 4 पृष्ठ)</a></li><li><a href="samples/bureau-vivah-report-sample.pdf" target="_blank" rel="noopener">पूरी विवाह मिलान रिपोर्ट का नमूना (PDF, 16 पृष्ठ)</a></li></ul>
    </section>

    <section class="rs-sec" id="price">
      <h2>सेवाएँ और कीमत</h2>
      <div class="vm-table-wrap"><table class="vm-table sk-tbl"><thead><tr><th scope="col">सेवा और कीमत</th><th scope="col">क्या मिलता है</th></tr></thead><tbody>
        <tr><td><b>कुंडली मिलान पत्र</b><br><span style="color:#7A1F1F;font-size:1.1em"><b>₹{P['patra']}</b> / जोड़ी</span></td><td>3–4 पृष्ठ: दोनों के कुंडली चक्र, अष्टकूट 36 गुण की पूरी सारणी, नाड़ी-भकूट दोष व परिहार, दोनों की मंगल दोष जाँच, उपाय — आपके ब्यूरो के नाम से</td></tr>
        <tr><td><b>पैक — 25 मिलान पत्र</b><br><span style="color:#7A1F1F;font-size:1.1em"><b>₹{P['pack25']}</b> (₹40 / जोड़ी)</span></td><td>महीने भर में कभी भी इस्तेमाल करें</td></tr>
        <tr><td><b>पैक — 60 मिलान पत्र</b><br><span style="color:#7A1F1F;font-size:1.1em"><b>₹{P['pack60']:,}</b> (₹33 / जोड़ी)</span></td><td>ज़्यादा रिश्ते करवाने वाले ब्यूरो के लिए</td></tr>
        <tr><td><b>पूरी विवाह मिलान रिपोर्ट</b><br><span style="color:#7A1F1F;font-size:1.1em"><b>₹{P['full']}</b> / जोड़ी</span></td><td>15–20 पृष्ठ: ऊपर का सब + दोनों की कुंडली में विवाह योग, साझा अनुकूल समय, दोनों के लिए 2027 के विवाह मुहूर्त — आपके नाम से</td></tr>
        <tr><td><b>आपके ब्यूरो की वेबसाइट</b><br><span style="color:#7A1F1F;font-size:1.1em"><b>₹{P['site']:,}</b> एक बार<br><small>(.in डोमेन का सालाना ख़र्च अलग)</small></span></td><td>मोबाइल पर तेज़ वेबसाइट, बायोडाटा/रजिस्ट्रेशन फ़ॉर्म जो सीधे आपके WhatsApp पर आए, सेवाएँ-फ़ोटो-संपर्क, गूगल मैप्स व सर्च के लिए सेटअप, मुफ़्त होस्टिंग</td></tr>
      </tbody></table></div>
      <p>भुगतान UPI से। पहले 3 मिलान पत्र मुफ़्त — पसंद आए तभी आगे बढ़ें।</p>
    </section>

    <section class="rs-sec" id="how">
      <h2>कैसे काम करता है</h2>
      <ol class="fx-steps"><li>WhatsApp पर वर और वधू का नाम, जन्म तिथि, जन्म समय और जन्म स्थान भेजें।</li><li>आमतौर पर कुछ ही घंटों में (सुबह 9 से रात 9 के बीच) आपके ब्यूरो के नाम वाला PDF आपके WhatsApp पर आ जाता है।</li><li>आप वह PDF सीधे परिवार को भेज दें। कोई सवाल हो तो हम आपको समझा देंगे।</li></ol>
    </section>

    <section class="rs-sec" id="why">
      <h2>क्यों जुड़ें</h2>
      <ul><li><b>आपका नाम, आपकी पहचान</b> — रिपोर्ट पर आपके ब्यूरो का नाम और नंबर; परिवार आपसे ही जुड़े रहते हैं।</li><li><b>सही गणना</b> — वैदिक पाराशरी पद्धति, लाहिड़ी अयनांश; दोष के साथ उसका परिहार भी, ताकि बेवजह रिश्ता न टूटे।</li><li><b>साफ़ और ईमानदार भाषा</b> — कोई डराने वाली बात नहीं, कोई गारंटी का दावा नहीं; हर रिपोर्ट में लिखा है कि ज्योतिष मार्गदर्शन है।</li><li><b>समय की बचत</b> — हाथ से मिलान या पुराने सॉफ़्टवेयर की झंझट नहीं।</li></ul>
    </section>

    <section class="rs-sec" id="about">
      <h2>मेरे बारे में</h2>
      <p>मैं ज्योतिषी <b>ज्ञानेंद्र सिंह तोमर</b> हूँ — <a href="https://jyotishtark.in/">jyotishtark.in</a> (मुफ़्त कुंडली, पंचांग, राशिफल और रिपोर्ट) मैंने ही बनाई है, और अब तक 125+ जातकों को परामर्श दे चुका हूँ। ज्योतिष और वेबसाइट दोनों का काम एक ही जगह — इसीलिए रिपोर्ट भी सही और वेबसाइट भी।</p>
      <p><a class="rs-btn solid" href="{t_try}" target="_blank" rel="noopener">WhatsApp: 3 मुफ़्त मिलान पत्र</a> &nbsp; <a class="rs-btn line" href="{t_site}" target="_blank" rel="noopener">वेबसाइट के बारे में पूछें</a></p>
      <p class="rs-note">WhatsApp +91 92364 91389 · ईमेल jyotishtark@gmail.com · ज्योतिष मार्गदर्शन है, गारंटी नहीं।</p>
    </section>
  </main>'''
    out = head + main + tail
    out = re.sub(r'<style id="skf-css">.*?</style>', '', out, flags=re.S)
    open(os.path.join(ROOT, 'bureau.html'), 'w', encoding='utf-8').write(out)

if __name__ == '__main__':
    build(); print('bureau.html')
