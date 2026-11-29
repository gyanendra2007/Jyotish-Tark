#!/usr/bin/env python3
"""Hindi text of a page, in batches, for tools/en/dict/<page>.json (common.json is used too).
  python3 tools/en/hstr.py PAGE --dump N     -> prints the next N untranslated strings (one per line, \\n escaped)
  python3 tools/en/hstr.py PAGE --add FILE   -> FILE: one English line per string of the last dump"""
import sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from strings import strings
here = os.path.dirname(os.path.abspath(__file__))
page = sys.argv[1]; dp = os.path.join(here, 'dict', page.replace('.html', '.json')); bp = os.path.join(here, 'dict', '.batch-' + page + '.json')
have = json.load(open(dp, encoding='utf-8')) if os.path.exists(dp) else {}
common = json.load(open(os.path.join(here, 'dict', 'common.json'), encoding='utf-8'))
todo = [t for t in strings(open(page, encoding='utf-8').read()) if t not in have and t not in common]
if sys.argv[2] == '--dump':
    b = todo[:int(sys.argv[3])]; json.dump(b, open(bp, 'w', encoding='utf-8'), ensure_ascii=False)
    for i, t in enumerate(b): print(f'{i+1}\t' + t.replace('\n', ' '))
    print('left', len(todo), file=sys.stderr)
else:
    b = json.load(open(bp, encoding='utf-8'))
    lines = [l.rstrip('\n') for l in open(sys.argv[3], encoding='utf-8') if l.strip()]
    lines = [l.split('\t', 1)[1] if '\t' in l and l.split('\t', 1)[0].isdigit() else l for l in lines]
    assert len(lines) == len(b), (len(lines), len(b))
    for s, t in zip(b, lines): have[s] = t.strip()
    json.dump(have, open(dp, 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
    print('added', len(b), 'left', len(todo) - len(b))
