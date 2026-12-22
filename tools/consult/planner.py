#!/usr/bin/env python3
"""Consultation page: 3-step planner box (topic -> call -> details & time) with a summary card and the
"first 5 minutes free" badge. Writes the block into consultation.html and en/consultation.html (idempotent).
Hindi: the button opens the site's booking box (jt-site.js plan form: pick a time, pay from the wallet).
English: no booking box there yet, so it opens a ready WhatsApp message.
usage: python3 tools/consult/planner.py"""
import os, re, html
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

TOPICS = [("career", "💼", "करियर, नौकरी व धन", "Career, job & money", "नौकरी, प्रमोशन, व्यापार, विदेश योग", "Job, promotion, business, going abroad"),
          ("marriage", "💍", "विवाह व रिश्ते", "Marriage & relationships", "विवाह का समय, मिलान, मंगल दोष", "Timing of marriage, matching, Mangal dosha"),
          ("study", "🎓", "शिक्षा व परीक्षा", "Studies & exams", "विषय चुनना, प्रतियोगी परीक्षा का समय", "Choosing a stream, competitive exams"),
          ("mind", "🌿", "स्वास्थ्य व मन", "Health & peace of mind", "तनाव, दशा का असर, सरल उपाय", "Stress, effect of the running dasha, simple remedies"),
          ("full", "🪐", "पूरी कुंडली समीक्षा", "Full chart review", "महादशा, साढ़ेसाती, व्यावहारिक उपाय", "Mahadasha, sade sati, practical remedies"),
          ("other", "✍️", "कुछ और", "Something else", "बुकिंग में अपना प्रश्न लिखें", "Write your question while booking")]
PLANS = [("f5", "पहली कॉल · 5 मिनट", "First call · 5 min", 0, "पहली बार बात करने वालों के लिए", "For first-time callers"),
         ("a15", "ऑडियो · 15 मिनट", "Audio · 15 min", 301, "1–2 मुख्य प्रश्न", "1–2 main questions"),
         ("a30", "ऑडियो · 30 मिनट", "Audio · 30 min", 501, "2–3 विषय", "2–3 topics"),
         ("a60", "ऑडियो · 1 घंटा", "Audio · 1 hour", 901, "पूरी कुंडली पर विस्तार से", "The whole chart in detail"),
         ("v30", "वीडियो · 30 मिनट", "Video · 30 min", 1101, "स्क्रीन पर चार्ट दिखाकर", "Chart shown on screen"),
         ("v60", "वीडियो · 1 घंटा", "Video · 1 hour", 2101, "कुंडली, दशा, उपाय विस्तार से", "Chart, dasha, remedies in depth"),
         ("k15", "15 मिनट + सम्पूर्ण कुंडली", "15 min + Full Kundali", 399, "35+ पेज की रिपोर्ट के साथ", "With the 35+ page report"),
         ("k30", "30 मिनट + सम्पूर्ण कुंडली", "30 min + Full Kundali", 599, "रिपोर्ट की हर बात समझें", "Go through the whole report"),
         ("rem", "उपाय — केवल संदेश", "Remedies — message only", 199, "WhatsApp पर लिखित उपाय, कॉल नहीं", "Written remedies on WhatsApp, no call")]

def block(en):
    T = (lambda h, e: e) if en else (lambda h, e: h)
    rs = lambda v: ("Free" if en else "मुफ़्त") if v == 0 else "₹{:,}".format(v)
    topics = ''.join('<button type="button" class="cpx-o" data-topic="%s" aria-pressed="false"><b>%s %s</b><small>%s</small></button>' % (k, ic, T(hi, e), T(sh, se)) for k, ic, hi, e, sh, se in TOPICS)
    plans = ''.join('<button type="button" class="cpx-o cpx-p" data-plan="%s" data-price="%d" data-name="%s" aria-pressed="%s"><b>%s</b><em>%s</em><small>%s</small></button>' % (
        k, v, html.escape(T(hi, e)), 'true' if k == 'a15' else 'false', T(hi, e), rs(v), T(sh, se)) for k, hi, e, v, sh, se in PLANS)
    return ('<!-- cpx:start -->\n<section class="rs-sec cpx" id="plan" data-lang="%s"><span class="cpx-badge">%s</span><h2>%s</h2><p class="cpx-sub">%s</p>'
            '<div class="cpx-grid"><div class="cpx-steps">'
            '<div class="cpx-card"><h3><i>1</i>%s</h3><div class="cpx-os cpx-t">%s</div></div>'
            '<div class="cpx-card"><h3><i>2</i>%s</h3><div class="cpx-os cpx-ps">%s</div></div>'
            '<div class="cpx-card cpx-3"><h3><i>3</i>%s</h3><p>%s</p></div></div>'
            '<aside class="cpx-sum" aria-live="polite"><h3>%s</h3><dl><dt>%s</dt><dd>%s</dd><dt>%s</dt><dd id="cpxT">—</dd><dt>%s</dt><dd id="cpxP">%s</dd><dt>%s</dt><dd class="cpx-g">%s</dd></dl>'
            '<p class="cpx-tot"><span>%s</span><b id="cpxR">₹301</b></p><button type="button" class="cpx-go" id="cpxGo"%s>%s →</button><p class="cpx-note">%s</p></aside></div></section>\n'
            '<script src="%sjt-consult-plan.js?v=3" defer></script>\n<!-- cpx:end -->') % (
        'en' if en else 'hi', T('पहली 5 मिनट निःशुल्क', 'First 5 minutes free'), T('3 आसान चरणों में परामर्श बुक करें', 'Book a consultation in 3 easy steps'),
        T('बिना डर, बिना महँगे रत्न के दबाव — आपकी कुंडली पर साफ़ और व्यावहारिक बात।', 'No fear, no pressure to buy costly gemstones — clear, practical talk about your chart.'),
        T('अपना मुख्य विषय चुनें', 'Choose your main topic'), topics, T('कॉल की अवधि और माध्यम चुनें', 'Choose the call length and mode'), plans,
        T('विवरण और समय', 'Details and time'),
        T('अगले बॉक्स में कॉल का खाली समय चुनें, नाम और जन्म विवरण भरें और ऑनलाइन भुगतान करें। भुगतान होते ही बुकिंग पक्की। कोई समय ठीक न लगे तो भुगतान के बाद WhatsApp पर तय करें।',
          'In the box that opens, pick a free time (India time), fill your name, WhatsApp number and birth details, and pay online. If no time suits you, it can be fixed on WhatsApp after payment.'),
        T('बुकिंग सारांश', 'Booking summary'), T('ज्योतिषी', 'Astrologer'), T('ज्ञानेंद्र सिंह तोमर', 'Gyanendra Singh Tomar'), T('विषय', 'Topic'), T('पैकेज', 'Package'), T('ऑडियो · 15 मिनट', 'Audio · 15 min'),
        T('बोनस', 'Bonus'), T('पहली बार: 5 मिनट मुफ़्त', 'First time: 5 min free'), T('कुल शुल्क', 'Total'),
        '' if en else ' data-jt-bot="plan:a15"', T('समय चुनें और बुक करें', 'Choose a time and pay'),
        T('100% गोपनीय · कॉल से पहले आपकी कुंडली तैयार रखी जाती है।', '100% private · your chart is prepared before the call.'), '../' if en else '')

CSS = '''<style id="cpx-css">
.cpx{position:relative}.cpx-badge{display:inline-block;padding:5px 12px;border-radius:999px;background:#FBE7B5;color:#7A3B0C;font-weight:700;font-size:14px;margin-bottom:8px}
.cpx-sub{margin:-4px 0 16px;color:#6B5444}
.cpx-grid{display:grid;grid-template-columns:minmax(0,1fr) 330px;gap:22px;align-items:start}
.cpx-steps{display:grid;gap:16px}.cpx-card{background:#fff;border:1px solid #E8DCC4;border-radius:20px;padding:18px 18px 20px}
.cpx-card h3{display:flex;align-items:center;gap:10px;margin:0 0 14px;font-size:19px}
.cpx-card h3 i{display:grid;place-items:center;width:30px;height:30px;border-radius:50%;background:#2B1810;color:#F5D08A;font-style:normal;font-size:15px;flex:0 0 auto}
.cpx-os{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
.cpx-o{display:flex;flex-direction:column;align-items:flex-start;gap:3px;text-align:left;padding:12px 13px;border:1.5px solid #E8DCC4;border-radius:14px;background:#FFFCF6;cursor:pointer;font:inherit;color:#2B1810;min-height:74px}
.cpx-o b{font-size:15.5px;font-weight:700}.cpx-o small{font-size:13.5px;color:#6B5444;line-height:1.35}
.cpx-o em{font-style:normal;font:700 19px Mukta,sans-serif;color:#B4530A}
.cpx-o:hover{border-color:#C9A15A}.cpx-o[aria-pressed=true]{border-color:#C9961F;background:#FFF5D9;box-shadow:0 0 0 2px rgba(201,150,31,.25)}
.cpx-3 p{margin:0;color:#4A3628;font-size:15.5px;line-height:1.6}
.cpx-sum{position:sticky;top:96px;background:#1E1712;color:#F3E6CF;border-radius:20px;padding:20px 20px 18px;box-shadow:0 18px 40px rgba(30,23,18,.25)}
.cpx-sum h3{margin:0 0 10px;color:#F5C451;font-size:20px}
.cpx-sum dl{display:grid;grid-template-columns:auto 1fr;margin:0}.cpx-sum dt,.cpx-sum dd{padding:10px 0;border-bottom:1px solid rgba(255,255,255,.1);margin:0;font-size:14.5px}
.cpx-sum dt{color:#CDBB9C}.cpx-sum dd{text-align:right;font-weight:700;color:#fff}.cpx-sum dd.cpx-g{color:#7EE2A1}
.cpx-tot{display:flex;justify-content:space-between;align-items:baseline;margin:14px 0}.cpx-tot span{font-size:17px}.cpx-tot b{font:700 26px Mukta,sans-serif;color:#F5C451}
.cpx-go{width:100%;min-height:52px;border:0;border-radius:14px;background:#E8B10E;color:#1E1712;font:800 17px Mukta,sans-serif;cursor:pointer}.cpx-go:hover{background:#F5C451}
.cpx-note{margin:10px 0 0;font-size:13px;color:#CDBB9C;text-align:center}
@media(max-width:900px){.cpx-grid{grid-template-columns:1fr}.cpx-sum{position:static}.cpx-os{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:380px){.cpx-os{grid-template-columns:1fr}}
</style>'''

def put(path, en):
    p = os.path.join(ROOT, path); s = open(p, encoding='utf-8').read()
    s = re.sub(r'<!-- cpx:start -->.*?<!-- cpx:end -->\n?', '', s, flags=re.S)
    s = re.sub(r'<style id="cpx-css">.*?</style>', '', s, flags=re.S)
    m = re.search(r'</section>\s*\n', s[s.index('class="rs-hero'):])
    i = s.index('class="rs-hero') + m.end()
    s = s[:i] + block(en) + '\n' + s[i:]
    s = s.replace('</head>', CSS + '\n</head>', 1)
    open(p, 'w', encoding='utf-8').write(s)
    print('planner ->', path)

if __name__ == '__main__':
    put('consultation.html', False); put('en/consultation.html', True)
