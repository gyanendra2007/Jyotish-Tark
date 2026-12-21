"""Builds en/international.html — how visitors outside India can order (USD prices, PayPal/Wise via WhatsApp).
Run: python3 tools/reports/build_international.py"""
import re, json, html, os, urllib.parse
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
esc = lambda s: html.escape(s, quote=True)
WA = '919236491389'
ROWS = [  # (name, link, what, usd)
 ('Full Kundali Report', 'en/sampurna-kundali.html', '17 chapters — nature, education, career, money, marriage, children, health, travel, dasha, the next 10 years, remedies', 12),
 ('Single-topic report', 'en/reports.html', 'Marriage Timing, Career, Education, Foreign Settlement, Children, Sade Sati, Jupiter–Saturn Transit or Remedies — one topic in depth', 5),
 ('2027 Yearly Report', 'en/mera-2027.html', 'month by month 2027 from dasha and transit', 12),
 ('Kundali Milan Patra', 'en/vivah-milan-report.html', 'two charts: 36-guna table, Nadi/Bhakoot, Mangal dosha for both, remedies', 5),
 ('Marriage Match Report', 'en/vivah-milan-report.html', 'the full 15–20 page match report with 2027 wedding muhurats', 15),
 ('Written answer to one question', 'en/kundali-se-poochho.html', 'the astrologer reads your chart and answers one question in writing on WhatsApp', 8),
 ('Audio / video call — 30 min', 'en/consultation.html', 'talk to astrologer Gyanendra Singh Tomar directly (WhatsApp call)', 20),
 ('Audio / video call — 60 min', 'en/consultation.html', 'a detailed chart reading', 35),
]
def build():
    shell = open(os.path.join(ROOT, 'en/reports.html'), encoding='utf-8').read()
    head, rest = shell.split('<main', 1)
    tail = rest[rest.index('</main>') + len('</main>'):]
    url = 'https://jyotishtark.in/en/international.html'
    title = 'Order from outside India — Vedic astrology reports in USD (PayPal / Wise)'
    desc = 'Outside India? Order Jyotish Tark Vedic astrology reports and consultations in USD — Full Kundali $12, single-topic reports $5, calls from $20. Pay by PayPal or Wise; details on WhatsApp.'
    head = re.sub(r'<title>.*?</title>', f'<title>{esc(title)} | Jyotish Tark</title>', head, count=1, flags=re.S)
    head = re.sub(r'<meta name="description" content="[^"]*">', f'<meta name="description" content="{esc(desc)}">', head, count=1)
    head = re.sub(r'\s*<link rel="alternate" hreflang="[^"]*" href="[^"]*">', '', head)
    head = re.sub(r'(rel="canonical" href=")[^"]*', lambda m: m.group(1) + url, head)
    for prop, v in (('og:title', title), ('og:description', desc), ('og:url', url)):
        head = re.sub(r'(property="' + prop + r'" content=")[^"]*', lambda m: m.group(1) + esc(v), head)
    ld = {"@context": "https://schema.org", "@type": "ItemList", "name": title, "url": url,
          "itemListElement": [{"@type": "ListItem", "position": i + 1, "name": r[0]} for i, r in enumerate(ROWS)]}
    head = re.sub(r'<script type="application/ld\+json">.*?</script>', '<script type="application/ld+json">' + json.dumps(ld, ensure_ascii=False) + '</script>', head, count=1, flags=re.S)
    wa = 'https://wa.me/' + WA + '?text=' + urllib.parse.quote("Hello, I am outside India and would like to order: ____ (report or call).\nName:\nDate of birth:\nTime of birth:\nPlace of birth (city, country):\nI'd like to pay by PayPal / Wise.")
    trs = ''.join(f'<tr><td><a href="{r[1][3:] if r[1].startswith("en/") else "../" + r[1]}"><b>{esc(r[0])}</b></a><br><span style="color:#7A1F1F;font-size:1.1em"><b>${r[3]}</b></span></td><td>{esc(r[2])}</td></tr>' for r in ROWS)
    main = f'''<main id="main" class="rs-page sk-page">
    <nav class="rs-crumb" aria-label="Breadcrumb"><a href="https://jyotishtark.in/en/">Home</a> / <span>Outside India</span></nav>
    <section class="rs-hero"><div>
      <p class="rs-kicker">॥ For visitors outside India ॥</p>
      <h1>Order from <span>outside India</span></h1>
      <p class="rs-lead">The website itself takes only Indian UPI payments. From any other country you can still order every report and consultation — message us on WhatsApp, pay by <b>PayPal</b> or <b>Wise</b>, and the report (in English or Hindi) comes to you as a PDF, usually within 24 hours.</p>
      <p><a class="rs-btn solid" href="{wa}" target="_blank" rel="noopener">Order on WhatsApp →</a></p>
    </div></section>
    <section class="rs-sec" id="prices">
      <h2>Prices in US dollars</h2>
      <div class="vm-table-wrap"><table class="vm-table sk-tbl"><thead><tr><th scope="col">Report or service</th><th scope="col">What you get</th></tr></thead><tbody>{trs}</tbody></table></div>
      <p>Prices cover the payment and currency-conversion fees. The free birth chart, Panchang, horoscopes and calculators on the website stay free for everyone.</p>
    </section>
    <section class="rs-sec" id="how">
      <h2>How it works</h2>
      <ol class="fx-steps"><li>Send on WhatsApp: the report or call you want, and your name, date, exact time and place of birth.</li><li>We reply with the PayPal or Wise payment details. Please pay only to the details we send from <b>+91 92364 91389</b>.</li><li>After the payment arrives, your PDF report is sent on WhatsApp or email (usually within 24 hours), or the call time is fixed with you.</li></ol>
      <p class="rs-note">Astrology is guidance, not a guarantee — not a substitute for medical, legal or financial advice. Calls are between 7 AM and 11 PM India time (IST, UTC+5:30).</p>
    </section>
  </main>'''
    out = head + main + tail
    open(os.path.join(ROOT, 'en/international.html'), 'w', encoding='utf-8').write(out)
if __name__ == '__main__':
    build(); print('en/international.html')
