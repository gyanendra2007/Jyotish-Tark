"""Set rudraksha prices everywhere from one table. Combos = sum of their beads. No discounts.
usage: python3 tools/rud_prices.py"""
import re, json, os
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SINGLE = {"5": 151, "4": 201, "3": 1100, "6": 201, "7": 1100, "8": 3999, "9": 5100, "2": 10001, "gs": 15000}
COMBO = {"vidya": ["4", "6"], "dhan": ["7", "8"], "shakti": ["3", "9"], "vivah": ["2", "gs"],
         "saraswati": ["4", "4", "6"], "business": ["7", "7", "8"], "swasthya": ["3", "3", "5", "5", "5"], "water": ["5", "5", "5"]}
NM = {"5": "5 मुखी", "4": "4 मुखी", "3": "3 मुखी", "6": "6 मुखी", "7": "7 मुखी", "8": "8 मुखी", "9": "9 मुखी", "2": "2 मुखी", "gs": "गौरी शंकर"}
PRICE = dict(SINGLE); PRICE.update({k: sum(SINGLE[b] for b in v) for k, v in COMBO.items()})
inr = lambda n: f"{n:,}".replace(",", "_").replace("_", ",") if n < 100000 else str(n)
def inr(n):
    s = str(n); 
    if len(s) <= 3: return s
    head, tail = s[:-3], s[-3:]
    head = re.sub(r"(\d)(?=(\d\d)+$)", r"\1,", head)
    return head + "," + tail

p = os.path.join(R, "rudraksha.html"); s = open(p, encoding="utf-8").read()
# 1. data the order form uses
m = re.search(r"window\.JTR_DATA = (\{.*?\});</script>", s); D = json.loads(m.group(1))
for k, it in D["items"].items(): it["price"] = PRICE[k]
s = s[:m.start(1)] + json.dumps(D, ensure_ascii=False) + s[m.end(1):]
# 2. each card
def card(mm):
    c = mm.group(0); k = mm.group(1); pr = PRICE[k]; ce = D["items"][k]["cert"]
    c = re.sub(r'<p class="rd-price">.*?</p>', f'<p class="rd-price"><b>₹{inr(pr)}</b></p>', c)
    c = re.sub(r'(<input type="radio" name="c-%s" value="0" checked><span><small>[^<]*</small><b>)₹[\d,]+' % re.escape(k), lambda x: x.group(1) + "₹" + inr(pr), c)
    c = re.sub(r'(<input type="radio" name="c-%s" value="1"><span><small>[^<]*</small><b>)₹[\d,]+' % re.escape(k), lambda x: x.group(1) + "₹" + inr(pr + ce), c)
    c = re.sub(r'(<span class="rd-buyamt">)₹[\d,]+', lambda x: x.group(1) + "₹" + inr(pr), c)
    if k in COMBO:
        c = re.sub(r'<span class="rd-tag rd-tag-c">[^<]*</span>', '<span class="rd-tag rd-tag-c">%s</span>' % ("कॉम्बो" if len(COMBO[k]) == 2 else "बंध"), c)
        parts = " + ".join(f"{NM[b]} ₹{inr(SINGLE[b])}" for b in COMBO[k])
        c = re.sub(r'<p class="rd-mantra">अलग-अलग खरीदने पर.*?</p>', f'<p class="rd-mantra">दाम = {parts} = ₹{inr(pr)}</p>', c)
    return c
s = re.sub(r'<article class="rd-card[^"]*" id="p-([a-z0-9]+)".*?</article>', card, s, flags=re.S)
# 3. JSON-LD offers (one Product per item, in the same order as the cards)
def ld(mm):
    blk = mm.group(0); nm = re.search(r'"name": "([^"]+)"', blk).group(1)
    k = next((k for k, it in D["items"].items() if nm.startswith(it["name"])), None)
    if not k: return blk
    blk = re.sub(r'"lowPrice": \d+', f'"lowPrice": {PRICE[k]}', blk)
    return re.sub(r'"highPrice": \d+', f'"highPrice": {PRICE[k] + D["items"][k]["cert"]}', blk)
s = re.sub(r'\{\s*"@type": "Product".*?"highPrice": \d+', ld, s, flags=re.S)
# 4. comparison table rows (name, …, price, with certificate)
def row(mm):
    r = mm.group(0); nm = re.search(r"<b>([^<]+)</b>", r).group(1)
    k = next((k for k, it in D["items"].items() if it["name"] == nm), None)
    if not k: return r
    v = [PRICE[k], PRICE[k] + D["items"][k]["cert"]]
    return re.sub(r"<td>₹[\d,]+</td><td>₹[\d,]+</td>", f"<td>₹{inr(v[0])}</td><td>₹{inr(v[1])}</td>", r)
s = re.sub(r"<tr><td><b>[^<]+</b></td>.*?</tr>", row, s)
# 5. wording that promised discounts
lo = min(SINGLE.values())
s = re.sub(r"रुद्राक्ष देखें — ₹[\d,]+ से", f"रुद्राक्ष देखें — ₹{inr(lo)} से", s)
s = s.replace("बिना सर्टिफिकेट उसी छूट वाले दाम में,", "बिना सर्टिफिकेट उसी दाम में,")
s = s.replace("(छूट वाला वही दाम)", "(कार्ड पर लिखा दाम)")
s = s.replace("अलग-अलग खरीदने से कम दाम में भेजे जाते हैं।", "उतने ही दाम में भेजे जाते हैं जितने अलग-अलग दानों का जोड़ होता है।")
open(p, "w", encoding="utf-8").write(s)

# 6. server table (fallback copy) + live price file the server reads
g = os.path.join(R, "tools/apps-script/Code.gs"); t = open(g, encoding="utf-8").read()
for k, v in PRICE.items(): t = re.sub(r'(\n  "%s": \[)\d+' % re.escape(k), lambda x: x.group(1) + str(v), t)
open(g, "w", encoding="utf-8").write(t)
json.dump({k: [PRICE[k], D["items"][k]["cert"]] for k in PRICE}, open(os.path.join(R, "rudraksha-prices.json"), "w"), separators=(",", ":"))
print(json.dumps(PRICE))
