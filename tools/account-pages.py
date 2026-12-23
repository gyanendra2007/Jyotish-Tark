#!/usr/bin/env python3
"""Builds account.html and en/account.html from my-report.html (same header/footer). Run after header/footer changes."""
import re, os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def rd(p): return open(os.path.join(ROOT, p), encoding='utf-8').read()
def wr(p, s): open(os.path.join(ROOT, p), 'w', encoding='utf-8').write(s)
TXT = {
 'hi': dict(src='my-report.html', out='account.html', title='मेरा खाता — Jyotish Tark', desc='Google से एक टैप में लॉगिन करें: खरीदी रिपोर्ट दोबारा खोलें, परिवार की कुंडलियाँ सहेजें और ज्योतिष एक्सपर्ट से पूछें।',
   crumb='<a href="index.html">होम</a> / मेरा खाता', h1='मेरा खाता', lead='रिपोर्ट, कुंडलियाँ और आपकी राशि — एक जगह, हर फ़ोन पर। खाता ज़रूरी नहीं: सब मुफ़्त टूल बिना लॉगिन भी चलते हैं।',
   note='ज्योतिष मार्गदर्शन है, गारंटी नहीं। आपका डेटा कभी बेचा नहीं जाता।', url='account.html'),
 'en': dict(src='en/my-report.html', out='en/account.html', title='My account — Jyotish Tark', desc='Sign in with Google in one tap: reopen the reports you bought, save family charts and ask Jyotish Expert.',
   crumb='<a href="en/index.html">Home</a> / My account', h1='My account', lead='Reports, charts and your sign — in one place, on every phone. An account is optional: all free tools work without signing in.',
   note='Astrology is guidance, not a guarantee. Your data is never sold.', url='en/account.html'),
 'admin': dict(src='my-report.html', out='wallet-admin.html', title='वॉलेट — मालिक पेज', desc='Owner page', crumb='<a href="index.html">होम</a> / वॉलेट (मालिक)', h1='वॉलेट — मालिक पेज',
   lead='ग्राहकों के बैलेंस-अनुरोध देखें और पैसे मिलने के बाद बैलेंस जोड़ें।', note='यह पेज सिर्फ़ आपके लिए है — SMS_KEY किसी को न बताएँ।', url='wallet-admin.html'),
}
for lg, t in TXT.items():
    s = rd(t['src'])
    s = re.sub(r'<title>.*?</title>', '<title>' + t['title'] + '</title>', s, count=1, flags=re.S)
    s = re.sub(r'<meta name="description" content="[^"]*"', '<meta name="description" content="' + t['desc'] + '"', s, count=1)
    s = re.sub(r'<meta name="robots" content="[^"]*"', '<meta name="robots" content="noindex, follow"', s, count=1)
    s = re.sub(r'<link rel="canonical" href="[^"]*"', '<link rel="canonical" href="https://jyotishtark.in/' + t['url'] + '"', s, count=1)
    s = re.sub(r'<link rel="alternate" hreflang="[^"]*" href="[^"]*">\s*', '', s)
    s = re.sub(r'<meta property="og:[^>]*>\s*', '', s)
    s = re.sub(r'<script type="application/ld\+json">.*?</script>\s*', '', s, flags=re.S)
    s = re.sub(r'\s*<script src="(https://cdn\.jsdelivr\.net/npm/astronomy-engine[^"]*|(\.\./)?(birth-chart-calculator|kp-engine|kp-extra|jt-calc(-en)?|jt-checkout|calc-account(-en)?)\.js[^"]*)" defer></script>', '', s)
    pre = ''  # en pages carry <base href="../">
    s = re.sub(r'<script>\(function\(\)\{try\{var q=new URLSearchParams\(location.search\);if\(!q.get\("lang"\)\).*?</script>\n?', '', s, flags=re.S)
    s = s.replace('</head>', '    <script src="' + pre + ('jt-wallet-admin.js?v=8' if lg == 'admin' else 'jt-account.js?v=10') + '" defer></script>\n</head>', 1)
    a = s.index('<main id="main"'); a = s.index('>', a) + 1; b = s.index('</main>')
    css = ('<style>.ja-top{max-width:880px;margin:0 auto;padding:22px 16px 6px;font-family:Mukta,system-ui,sans-serif}.ja-top nav{font-size:14px;color:#7A6656;margin-bottom:6px}.ja-top nav a{color:#7A1F1F}'
           '.ja-top h1{font-family:"Tiro Devanagari Hindi",serif;font-weight:400;font-size:clamp(30px,5vw,42px);color:#5A1430;margin:0 0 6px}.ja-top p{margin:0;color:#5B4636;font-size:16.5px;line-height:1.6}'
           '.ja-foot{max-width:880px;margin:0 auto 28px;padding:0 16px;color:#7A6656;font-size:14px}</style>')
    main = ('\n  <section class="jc-hero"><div class="jc-wrap"><nav class="jc-crumb" aria-label="Breadcrumb">' + t['crumb'] + '</nav><h1>' + t['h1'] + '</h1><p>' + t['lead'] + '</p></div></section>\n'
            '  <div id="' + ('jtWAdmin' if lg == 'admin' else 'jtAccount') + '" style="margin-top:18px"><p style="text-align:center;padding:30px">…</p></div>\n'
            '  <p class="ja-foot">' + t['note'] + '</p>\n')
    main = css + main.replace('<section class="jc-hero"><div class="jc-wrap"><nav class="jc-crumb" aria-label="Breadcrumb">', '<section class="ja-top"><nav aria-label="Breadcrumb">').replace('</p></div></section>', '</p></section>', 1)
    s = s[:a] + main + s[b:]
    s = re.sub(r'<body([^>]*)>', lambda m: '<body' + m.group(1) + ' data-no-share>' if 'data-no-share' not in m.group(1) else m.group(0), s, count=1)
    wr(t['out'], s)
print('ok')
