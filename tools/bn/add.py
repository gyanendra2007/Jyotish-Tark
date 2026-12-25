"""python3 tools/bn/add.py runs.txt words.txt : line n of words.txt (n<TAB>Bengali) is the Bengali of line n of runs.txt (seg.py output)"""
import sys, json, re
sys.path.insert(0, __file__.rsplit("/", 1)[0]); import seg
D = seg.dic(); A = dict(l.rstrip("\n").split("\t", 1) for l in open(sys.argv[1], encoding="utf-8") if "\t" in l)
B = dict(l.rstrip("\n").split("\t", 1) for l in open(sys.argv[2], encoding="utf-8") if "\t" in l); n = 0
for k, h in A.items():
    if k in B: D[h] = B[k].strip(); n += 1
bad = [(k, v) for k, v in D.items() if re.search(r"[\u0900-\u0963\u0966-\u097F]", v)]
json.dump(D, open(seg.R + "tools/bn/dict.json", "w", encoding="utf-8"), ensure_ascii=False, indent=0)
print("added", n, "missing", [k for k in A if k not in B][:40], "Hindi left in Bengali:", bad[:5])
