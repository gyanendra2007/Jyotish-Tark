"""bn-words.js from rt.json (and the short words of dict.json): python3 tools/bn/gen_rt.py ; loaded with bn-runtime.js by the Bengali pages whose scripts write Hindi"""
import json, os
H = os.path.dirname(os.path.abspath(__file__)); R = os.path.join(H, "..", "..")
rt = json.load(open(H + "/rt.json", encoding="utf-8")); d = json.load(open(H + "/dict.json", encoding="utf-8"))
W = {k: v for k, v in d.items() if len(k) < 60}; W.update(rt)
open(R + "/bn-words.js", "w", encoding="utf-8").write("/* made by tools/bn/gen_rt.py from tools/bn/rt.json and dict.json: do not edit by hand */\nwindow.JT_BNW = " + json.dumps(W, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/") + ";\n"); print("words", len(W))
