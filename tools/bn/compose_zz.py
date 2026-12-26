"""Last try: a list or a label, "A · B; C, D" or "A: B", when every part is already known."""
import re
def compose(t):
    import seg
    D = seg.dic_cached()
    def one(x): return D.get(x) or seg.compose_known(x)
    s = re.sub(r"\s+", " ", t.strip())
    for sep in ("। ", " — ", " · ", "; ", ", ", ": "):
        if sep in s:
            p = [q for q in s.split(sep)]; p = [q + "।" if sep == "। " and i < len(p) - 1 else q for i, q in enumerate(p)]; o = [one(q.strip()) or (q if not re.search(r"[\u0900-\u097F]", q) else None) for q in p]
            if all(x is not None for x in o): return (" " if sep == "। " else sep).join(o)
    m = re.fullmatch(r"(· )?(.*?)(:|।| ·)?", s)
    if (m[1] or m[3]) and one(m[2]): return (m[1] or "") + one(m[2]) + (m[3] or "")
    return None
