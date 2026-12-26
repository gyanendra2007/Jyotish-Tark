"""Bengali for the pattern sentences of the transit pages (dates, sign changes, "in the nth house from your sign")."""
import re
from compose_bn import p, o, r, mo, alt, P, O, R, M, D, BD
P2 = lambda x: "বৃহস্পতি" if x.startswith("गुरु") else P(x)
T = {'तड़के': 'ভোর', 'सुबह': 'সকাল', 'दोपहर': 'দুপুর', 'शाम': 'সন্ধ্যা', 'रात': 'রাত'}
pl = rf"(?:गुरु \(बृहस्पति\)|{p})"; dy = rf"\d+ {mo}(?: \d{{4}})?"; tm = alt(T)
ev = [(rf"(\(पिछला\) |\(अगला\) )?({pl}) ({r}) राशि में प्रवेश (करेंगे|किया) \(({r}) से\)", lambda m: f"{'(আগের) ' if m[1] and 'पि' in m[1] else '(পরের) ' if m[1] else ''}{P2(m[2])} {R(m[3])} রাশিতে প্রবেশ {'করবেন' if m[4] == 'करेंगे' else 'করেছেন'} ({R(m[5])} থেকে)"),
      (rf"({pl}) (वक्री|मार्गी) होंगे \(({r}) राशि में\)", lambda m: f"{P2(m[1])} {'বক্রী' if m[2] == 'वक्री' else 'মার্গী'} হবেন ({R(m[3])} রাশিতে)")]
EV = [(re.compile(a), f) for a, f in ev]
def event(x):
    k = ""; m = re.search(rf"; केतु ({r}) में$", x)
    if m: k = f"; কেতু {R(m[1])} রাশিতে"; x = x[:m.start()]
    for a, f in EV:
        m = a.fullmatch(x)
        if m: return f(m) + k
def dated(x):                                             # 3 जून 2027 (सुबह) — event ; ...
    out = []
    for y in x.split("; "):
        m = re.fullmatch(rf"({dy})(?: \(({tm})\))?(?: —|:) (.*)", y)
        e = event(m[3]) if m else None
        if not e: return None
        out.append(D(m[1]) + (f" ({T[m[2]]})" if m[2] else "") + ": " + e)
    return "; ".join(out)
def now(x):
    m = re.fullmatch(rf"({dy}) को ({pl}) ({r}) राशि में( \(वक्री\))? हैं(?: और केतु ({r}) राशि में)?", x)
    if m: return f"{D(m[1])} {P2(m[2])} {R(m[3])} রাশিতে" + (" (বক্রী)" if m[4] else "") + (f" আর কেতু {R(m[5])} রাশিতে" if m[5] else "")
def compose(t):
    s = re.sub(r"\s+", " ", t.strip()); b = None
    m = re.fullmatch(rf"({dy}) \(({tm})\)", s)
    if m: b = f"{D(m[1])} ({T[m[2]]})"
    if not b and re.fullmatch(rf"{dy} – {dy}", s): b = D(s)
    if not b:
        m = re.fullmatch(rf"(?:({pl}) )?({r}) में, आपकी राशि से ({o}) भाव(?: ·)?", s)
        if m: b = (P2(m[1]) + " " if m[1] else "") + f"{R(m[2])} রাশিতে, আপনার রাশি থেকে {O(m[3])} ভাবে" + (" ·" if s.endswith("·") else "")
    if not b: b = event(s) or dated(s)
    if not b and s.endswith("।") and now(s[:-1]): b = now(s[:-1]) + " আছেন।"
    if not b and "। " in s:
        a, c = s.split("। ", 1)
        if now(a): d = dated(c) or (c == "2027 में राशि परिवर्तन नहीं।" and "২০২৭ সালে রাশি বদল নেই।"); b = d and now(a) + " আছেন। " + d
    if not b and re.fullmatch(rf"{r}(?:, {r})+", s): b = ", ".join(R(x) for x in s.split(", "))
    if not b:
        m = re.fullmatch(rf"({r}) राशि", s); b = m and R(m[1]) + " রাশি"
    if not b and re.fullmatch(rf"({dy} – {dy}: {r}(, {r})*(; )?)+", s): b = re.sub(alt(["वृषभ"]) + "|" + r, lambda x: R(x[0]), D(s))
    return b.translate(BD) if b else None
