#!/usr/bin/env python3
"""Fill tools/en/dict/<page>.json with translations that other page dictionaries already have for the same Hindi text.
  python3 tools/en/share.py PAGE [PAGE…]"""
import sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from strings import strings
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'dict')
pool = {}
for f in sorted(os.listdir(D)):
    if f.endswith('.json') and not f.startswith('.'):
        for k, v in json.load(open(os.path.join(D, f), encoding='utf-8')).items():
            if v and k != v and not k.startswith('"'): pool.setdefault(k, v)  # story fragments in quotes depend on their sentence
for page in sys.argv[1:]:
    dp = os.path.join(D, page.replace('.html', '.json'))
    have = json.load(open(dp, encoding='utf-8')) if os.path.exists(dp) else {}
    n = 0
    for t in strings(open(page, encoding='utf-8').read()):
        if t not in have and t in pool: have[t] = pool[t]; n += 1
    json.dump(have, open(dp, 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
    print(page, 'shared', n)
