"""python3 tools/bn/addrt.py runs.txt words.txt : like add.py, for rt.json (words that scripts write, jsruns.js output)"""
import sys, json, os, re
P = os.path.join(os.path.dirname(os.path.abspath(__file__)), "rt.json"); D = json.load(open(P, encoding="utf-8")) if os.path.exists(P) else {}
rd = lambda f: dict(l.rstrip("\n").split("\t", 1) for l in open(f, encoding="utf-8") if "\t" in l)
A, B = rd(sys.argv[1]), rd(sys.argv[2])
for k, h in A.items():
    if k in B: D[h] = B[k].strip()
json.dump(D, open(P, "w", encoding="utf-8"), ensure_ascii=False, indent=0)
print("words", len(D), "missing", [k for k in A if k not in B][:60], "Hindi left", [v for v in D.values() if re.search(r"[\u0900-\u0963\u0966-\u097F]", v)][:5], "holes differ", [k for k, v in D.items() if k.count("{}") != len(re.findall(r"\{\d?\}", v))][:5])
