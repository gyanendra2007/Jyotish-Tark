#!/usr/bin/env python3
"""Publishes the article of the day (lekh27/): python3 tools/blog/daily.py [YYYY-MM-DD]
Every article whose date has come and whose page does not exist yet is built with lekh.py: page, picture, card on blog.html, sitemap.
It also refreshes the "new articles" list of live.html, lekh-aaj.json (the live show tells about the newest article) and search-index.js.
Run by .github/workflows/lekh.yml every morning; a missed day is made up for on the next run. Nothing changes when nothing is due.
To put in another picture: replace lekh27/img/<name>.jpg (and images/<name>.jpg when the article is already out)."""
import sys, os, re, json, shutil, subprocess, datetime, glob
H = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [H, H + '/lekh27']; R = H + '/../../'
import lekh
for f in sorted(glob.glob(H + '/lekh27/a*.py')): __import__(os.path.basename(f)[:-3])
from base import Q
today = sys.argv[1] if len(sys.argv) > 1 else str((datetime.datetime.now(datetime.timezone.utc) + datetime.timedelta(hours=5.5)).date())
A = sorted(Q.items(), key=lambda x: x[1]['no']); due = [(s, a) for s, a in A if a['date'] <= today]; new = [(s, a) for s, a in due if not os.path.exists(R + s + '.html')]
MON = 'जनवरी फ़रवरी मार्च'.split(); hd = lambda d: '%d %s' % (int(d[8:]), MON[int(d[5:7]) - 1])
BOX = 'display:block;border:1px solid rgba(180,130,40,.45);border-radius:14px;padding:16px 18px;margin:0 0 18px'
def extra(s, a):
    t = a['tag'] == 'टैरो'
    b = '<div style="%s"><h3 style="margin-top:0">इस पर लाइव में सवाल पूछिए</h3><p>%s</p></div>' % (BOX, 'हमारे YouTube लाइव में रोज़ मुफ़्त सवाल लिए जाते हैं। चैट में “hi” लिखिए और अपना सवाल भेजिए। <a href="en/live-tarot.html">लाइव टैरो (अंग्रेज़ी)</a> और <a href="live.html">लाइव कुंडली (हिंदी)</a>।' if t else 'यह बात आपकी कुंडली में कैसी है, यह रात के YouTube लाइव में मुफ़्त पूछ सकते हैं। चैट में जन्म की तारीख़, समय, शहर और अपना सवाल लिखिए। चैट में न लिखना हो तो <a href="live.html">यहाँ से चुपचाप भेज दीजिए</a>।')
    old = [x for x in due if x[1]['no'] < a['no']][::-1]; pick = ([x for x in old if x[1]['tag'] == a['tag']] + old)[:12]; seen = []
    for x in pick:
        if x[0] not in [z[0] for z in seen] and x[0] + '.html' not in a['body']: seen.append(x)
    if len(seen) < 3: seen += [(k, v) for k, v in lekh.L.items()][::-1]
    return b + lekh.h2('यह भी पढ़िए') + lekh.ul(*['<a href="%s.html">%s</a>' % (k, v['short']) for k, v in seen[:3]])
for s, a in new:
    shutil.copy(H + '/lekh27/img/' + a['img'], R + 'images/' + a['img']); b = dict(a, body=a['body'] + extra(s, a)); lekh.page(s, b); lekh.listing(s, b); print('published', a['date'], s)
top = due[::-1][:6]
if top:
    f = R + 'live.html'; h = open(f, encoding='utf-8').read(); m = re.compile(r'<!--lekh-->.*?<!--/lekh-->', re.S); assert m.search(h)
    li = ''.join('<li style="margin:0 0 12px"><a href="%s.html">%s</a><br><small>%s</small></li>' % (s, a['short'], a['card']) for s, a in top)
    h2 = m.sub(lambda _: '<!--lekh--><section style="margin-top:40px"><h2>लाइव से पहले पढ़िए</h2><p>हर रोज़ एक नया लेख। पढ़कर जो सवाल मन में आए, वही लाइव में पूछिए।</p><ul class="lv-lekh">%s</ul><p><a href="blog.html">सारे लेख देखिए</a></p></section><!--/lekh-->' % li, h)
    if h2 != h: open(f, 'w', encoding='utf-8').write(h2)
    j = json.dumps([dict(d=a['date'], t=a['short'], g=a['tag'], u=s + '.html') for s, a in top], ensure_ascii=False)
    g = R + 'lekh-aaj.json'
    if not os.path.exists(g) or open(g, encoding='utf-8').read() != j: open(g, 'w', encoding='utf-8').write(j)
if new:
    subprocess.run([sys.executable, 'tools/search/build_index.py'], cwd=R, check=True)
    open(os.environ.get('LEKH_OUT', '/dev/null'), 'w').write('\n'.join('https://jyotishtark.in/%s.html' % s for s, a in new) + '\n')
print('due', len(due), 'new', len(new), 'waiting', len(A) - len(due))
