#!/usr/bin/env python3
"""Sample-report flipbook on sampurna-kundali.html (+ en/): 5 real pages of the ₹1,101 report made for a fictional
person (images/sample/<lang>-<page>.webp, rendered from JTSampurnaReport.build with a SAMPLE watermark).
Swipe/arrow carousel + tap to enlarge. Idempotent. usage: python3 tools/sample/flip.py"""
import os, re
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
PAGES = [("cover", "कवर पेज", "Cover page"), ("charts", "कुंडली चक्र — लग्न, चंद्र, चलित", "Charts — Lagna, Chandra, Chalit"),
         ("dasha", "अगले 10 वर्ष — वर्षवार संकेत", "Next 10 years — year by year"), ("marriage", "विवाह व जीवनसाथी", "Marriage and spouse"),
         ("upay", "आपकी कुंडली से शास्त्रीय उपाय", "Classical remedies from your chart")]
CSS = '''<style id="skf-css">.skf{margin:16px 0 6px}.skf-track{display:flex;gap:14px;overflow-x:auto;scroll-snap-type:x mandatory;padding:4px 2px 12px;scrollbar-width:thin}
.skf-track figure{flex:0 0 min(78%,330px);margin:0;scroll-snap-align:start}.skf-track button{display:block;width:100%;padding:0;border:1px solid #E2CFA6;border-radius:12px;overflow:hidden;background:#fff;cursor:zoom-in;box-shadow:0 8px 22px rgba(43,24,16,.10)}
.skf-track img{display:block;width:100%;height:auto;aspect-ratio:900/1273;object-fit:cover;object-position:top}.skf-track figcaption{margin-top:6px;font-size:14px;font-weight:600;color:#5A1414;text-align:center}
.skf-bar{display:flex;align-items:center;justify-content:space-between;gap:10px}.skf-bar p{margin:0;font-size:14px;color:#6B5444}.skf-nav{display:flex;gap:8px}.skf-nav button{width:44px;height:44px;border-radius:50%;border:1.5px solid #D9C7A3;background:#fff;color:#7A1F1F;font-size:20px;cursor:pointer}
.skf-lb{position:fixed;inset:0;z-index:10050;background:rgba(20,12,8,.88);display:flex;align-items:center;justify-content:center;padding:16px}.skf-lb[hidden]{display:none}.skf-lb img{max-width:min(100%,900px);max-height:calc(100vh - 32px);border-radius:8px;background:#fff}
.skf-lb button{position:absolute;top:12px;right:12px;width:46px;height:46px;border-radius:50%;border:0;background:#fff;color:#2B1810;font-size:22px;cursor:pointer}</style>'''
JS = '''<script>(function(){var R=document.getElementById("skf");if(!R)return;var t=R.querySelector(".skf-track"),lb=R.querySelector(".skf-lb"),im=lb.querySelector("img");
R.querySelectorAll("[data-skf]").forEach(function(b){b.addEventListener("click",function(){t.scrollBy({left:(b.getAttribute("data-skf")==="n"?1:-1)*(t.querySelector("figure").offsetWidth+14),behavior:"smooth"});});});
t.addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;im.src=b.querySelector("img").src;im.alt=b.querySelector("img").alt;lb.hidden=false;lb.querySelector("button").focus();try{if(window.gtag)gtag("event","sample_page_open",{page:b.getAttribute("data-p")});}catch(x){}});
var close=function(){lb.hidden=true;};lb.addEventListener("click",function(e){if(e.target===lb||e.target.closest("button"))close();});document.addEventListener("keydown",function(e){if(e.key==="Escape"&&!lb.hidden)close();});})();</script>'''

def block(en):
    T = (lambda h, e: e) if en else (lambda h, e: h)
    pre = '../' if en else ''  # en/sampurna-kundali.html has no <base>
    figs = ''.join('<figure><button type="button" data-p="%s" aria-label="%s"><img src="%simages/sample/%s-%s.webp" width="900" height="1273" loading="lazy" decoding="async" alt="%s"></button><figcaption>%s</figcaption></figure>' % (
        k, T("बड़ा करके देखें: " + hi, "Open larger: " + e), pre, 'en' if en else 'hi', k, T("नमूना रिपोर्ट — " + hi, "Sample report — " + e), T(hi, e)) for k, hi, e in PAGES)
    return ('<!-- skf:start --><div class="skf" id="skf"><div class="skf-bar"><p>%s</p><div class="skf-nav"><button type="button" data-skf="p" aria-label="%s">‹</button><button type="button" data-skf="n" aria-label="%s">›</button></div></div>'
            '<div class="skf-track">%s</div><div class="skf-lb" hidden role="dialog" aria-modal="true" aria-label="%s"><img alt=""><button type="button" aria-label="%s">✕</button></div></div>%s<!-- skf:end -->') % (
        T("असली रिपोर्ट के 5 पेज — काल्पनिक व्यक्ति (राहुल शर्मा, 15 अगस्त 1995, 10:30, लखनऊ) के लिए उसी टूल से बने। पेज दबाकर बड़ा देखें।",
          "5 real pages of the report — made by the same tool for an example person (Rahul Sharma, 15 Aug 1995, 10:30, Lucknow). Tap a page to enlarge."),
        T("पिछला पेज", "Previous page"), T("अगला पेज", "Next page"), figs, T("नमूना पेज", "Sample page"), T("बंद करें", "Close"), JS)

def put(path, en):
    p = os.path.join(ROOT, path); s = open(p, encoding='utf-8').read()
    s = re.sub(r'<!-- skf:start -->.*?<!-- skf:end -->', '', s, flags=re.S); s = re.sub(r'<style id="skf-css">.*?</style>\n?', '', s, flags=re.S)
    i = s.index('id="sample"'); j = s.index('</h2>', i) + 5
    s = s[:j] + block(en) + s[j:]
    s = s.replace('</head>', CSS + '\n</head>', 1)
    open(p, 'w', encoding='utf-8').write(s); print('flipbook ->', path)

if __name__ == '__main__':
    put('sampurna-kundali.html', False); put('en/sampurna-kundali.html', True)
