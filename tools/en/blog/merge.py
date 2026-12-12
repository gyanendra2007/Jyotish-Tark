"""Merge an ordered English list (tools/en/blog/<page>.en.json, null = keep the Hindi/Sanskrit as it is)
with the page's untranslated string list into tools/en/dict/<page>.json.
usage: python3 tools/en/blog/merge.py PAGE   (PAGE without .html)"""
import json, sys, os, subprocess
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
page = sys.argv[1]
keys = json.load(open(os.path.join(R, 'tools/en/blog', page + '.keys.json'), encoding='utf-8'))
en = json.load(open(os.path.join(R, 'tools/en/blog', page + '.en.json'), encoding='utf-8'))
assert len(keys) == len(en), (page, len(keys), len(en))
dp = os.path.join(R, 'tools/en/dict', page + '.json')
d = json.load(open(dp, encoding='utf-8')) if os.path.exists(dp) else {}
import glob
other = {}
for f in glob.glob(os.path.join(R, 'tools/en/dict', '*.json')):
    try: other.update(json.load(open(f, encoding='utf-8')))
    except Exception: pass
for k, v in zip(keys, en):
    if v: d[k] = v
    elif k in other and other[k]: d[k] = other[k]   # the same sentence already translated for another page
json.dump(d, open(dp, 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
print(page, 'entries', len(d))
