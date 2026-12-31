#!/usr/bin/env python3
"""live-grah.json: the lessons about the planets for the Hindi live show, from grah.py and the star data in live-library.json.   python3 tools/live/build_grah.py"""
import json, os, re, sys
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H); from grah import HOUSE, GRAH, PATH, NAKC, NAKS, ORD, FIX
R = os.path.join(H, '..', '..'); old = json.load(open(os.path.join(R, 'live-library.json'), encoding='utf-8')); I = []; gb = {}; nak = []
def add(k, t, w, c, g): I.append(dict(k=k, t=t, w=w, c=c, g=g))
NO = 'पहले दूसरे तीसरे चौथे पाँचवें छठे सातवें आठवें नौवें दसवें ग्यारहवें बारहवें'.split()
for p, v in GRAH.items():
    add('grah', v['t'], 'ग्रह परिचय', v['c'], [dict(p=p, f=v['board'])] * len(v['c']))
    u = v['u']; add('upay', v['n'] + ' का उपाय', 'शास्त्र का उपाय', u['c'], [dict(p=p, f=[['मंत्र', u['m']], ['दान', u['d']], ['दिन', u['day']], ['काम', u['k']]])] * len(u['c']))
L = {p: v.strip().split('\n') for p, v in HOUSE.items()}
for p, v in L.items():
    for i, x in enumerate(v): gb[p + str(i + 1)] = dict(s=x)
P = list(L)
for r in range(4):      # three houses at a time, another planet each time
    for i in range(9):
        p = P[(i * 4 + r) % 9]; a = r * 3; add('ghar', '%s %s, %s और %s घर में' % (GRAH[p]['n'], NO[a], NO[a + 1], NO[a + 2]), 'ग्रह और घर', L[p][a:a + 3], [dict(p=p, h=a + j + 1) for j in range(3)])
for t, b, c in PATH: add('path', t, 'ज्योतिष का पाठ', c, [dict(b=b)] * len(c))
src = [z for z in old['items'] if z['k'] == 'nak']; assert len(src) == 27
for i, z in enumerate(src):
    x = ' '.join(z['c']); m = re.search(r'इसके स्वामी (.+?) हैं, देवता हैं (.+?), और प्रतीक है (.+?)। इनकी ताक़त है, (.+?)।', x); assert m, z['t']
    lord, dev, sym, st = m.groups(); n = z['t'].replace(' नक्षत्र', ''); e = re.search(r'मतलब यह कि ([^।]+।)', x)
    sym = 'सृष्टि का द्वार' if sym == 'योनि' else sym
    dev = {'आपः': 'जल देव', 'नाग देवता': 'नाग'}.get(dev, dev)
    sym = sym.replace(' के आगे के पाये', ' का अगला पाया').replace(' के पीछे के पाये', ' का पिछला पाया')
    a = '%s सत्ताईस नक्षत्रों में %s नक्षत्र है। इसके स्वामी %s हैं और इसके देवता %s माने गए हैं। इसका चिह्न %s है।' % (n, ORD[i], lord, dev, sym); b = NAKS[i]
    full = [a + ' ' + b, ('इनकी पहचान यह है कि ' + e.group(1) + ' ' if e else '') + NAKC[i]]
    add('nak', z['t'], 'जन्म नक्षत्र', full, [dict(s=1, f=[['स्वामी', lord], ['देवता', dev], ['चिह्न', sym]])] * 2); nak.append(dict(n=old['nak'][i]['n'], t=b + ' ' + NAKC[i]))
RS = 'मेष वृषभ मिथुन कर्क सिंह कन्या तुला वृश्चिक धनु मकर कुंभ मीन'.split()
LG = '''मेष लग्न के स्वामी मंगल हैं, इसलिए ऐसा मनुष्य जोश से भरा होता है और पहल करने में देर नहीं लगाता। वह सीधी बात कहता है और उसे थोड़ा धीरज सीखना पड़ता है।|वृषभ लग्न के स्वामी शुक्र हैं, इसलिए ऐसा मनुष्य सुंदरता और अच्छा भोजन पसंद करता है। वह बैल की तरह टिककर काम करता है और अपनी बात से जल्दी नहीं हटता।|मिथुन लग्न के स्वामी बुध हैं, इसलिए ऐसा मनुष्य बातों का और हिसाब का धनी होता है। उसका मन एक साथ दो काम पकड़ता है, इसलिए उसे एक काम पूरा करना सीखना पड़ता है।|कर्क लग्न के स्वामी चंद्रमा हैं, इसलिए ऐसा मनुष्य भावुक होता है और घर से गहरा जुड़ा रहता है। वह दूसरों का दुख अपने मन पर ले लेता है।|सिंह लग्न के स्वामी सूर्य हैं, इसलिए ऐसे मनुष्य की चाल में राजा वाली बात होती है। वह उदार होता है, पर तारीफ़ न मिले तो भीतर से रूठ जाता है।|कन्या लग्न के स्वामी बुध हैं, इसलिए ऐसा मनुष्य हर चीज़ को बारीक़ी से देखता है। वह सेवा और हिसाब में पक्का होता है, पर ख़ुद की ग़लती पर बहुत कुढ़ता है।|तुला लग्न के स्वामी शुक्र हैं, इसलिए ऐसा मनुष्य मेल-जोल और न्याय पसंद करता है। वह दोनों पक्षों की सुनता है, इसलिए फ़ैसला लेने में उसे समय लगता है।|वृश्चिक लग्न के स्वामी मंगल हैं, इसलिए ऐसा मनुष्य भीतर से बहुत मज़बूत होता है। वह अपनी बात छिपाकर रखता है और किसी का उपकार या अपमान भूलता नहीं है।|धनु लग्न के स्वामी गुरु हैं, इसलिए ऐसा मनुष्य खुले मन का होता है और बड़ी सोच रखता है। उसे ज्ञान और यात्रा प्यारी होती है, पर छोटी बातों पर उसका ध्यान कम जाता है।|मकर लग्न के स्वामी शनि हैं, इसलिए ऐसा मनुष्य कम बोलता है और ज़्यादा काम करता है। वह पहाड़ चढ़ने वाले की तरह धीरे-धीरे ऊपर पहुँचता है।|कुंभ लग्न के स्वामी शनि हैं, इसलिए ऐसा मनुष्य भीड़ से अलग सोचता है और मित्रों के लिए खड़ा रहता है। उसका मन समाज के काम में लगता है।|मीन लग्न के स्वामी गुरु हैं, इसलिए ऐसा मनुष्य दयालु होता है और कल्पना में जीता है। वह सब की मदद करता है, इसलिए उसे अपनी सीमा बनाना सीखना पड़ता है।'''.split('|'); assert len(LG) == 12
for q in range(4): add('lagna', '%s, %s और %s लग्न' % tuple(RS[q * 3:q * 3 + 3]), 'लग्न का स्वभाव', LG[q * 3:q * 3 + 3], [dict(z=q * 3 + j) for j in range(3)])
used = set()
def fix(x):
    for a, b in FIX.items():
        if a in x: x = x.replace(a, b); used.add(a)
    return x
for z in old['items']:
    if z['k'] == 'gyan' and z['t'] not in ('अधिक मास क्यों आता है', 'शनिवार का आसान उपाय'): add('gyan', z['t'], 'ज्योतिष ज्ञान', [fix(x) for x in z['c']], [None] * len(z['c']))
print('not found', [a for a in FIX if a not in used])
out = dict(items=I, gb=gb, nak=nak); f = os.path.join(R, 'live-grah.json'); json.dump(out, open(f, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
import collections; n = collections.Counter(); c = collections.Counter()
for z in I: n[z['k']] += 1; c[z['k']] += sum(map(len, z['c']))
print({k: (n[k], round(c[k] / 17 / 60, 1)) for k in n}, 'minutes together', round(sum(c.values()) / 17 / 60))
# a sentence without a verb is not complete
END = re.compile(r'(है|हैं|हो|हूँ|था|थे|थी|गा|गे|गी|ए|ओ|इए|ये|या|यी|ई|ते|ता|ती|जिए|ें|ना|दो|लो|मत|नमः|वाला)[।?!]$')
for z in I:
    for x in z['c']:
        for y in re.findall(r'[^।?!]+[।?!]', x):
            if not END.search(y): print('?', z['t'], '|', y.strip())
