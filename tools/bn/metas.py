"""Hindi titles and descriptions (as slots) that have no Bengali yet:  python3 metas.py page.html …"""
import sys, re, html, seg, build as b, compose_slots as S
def todo(pages):
    L = {}
    for f in pages:
        for x in (re.search(r"<title>([^<]*)", b.rd(f))[1], re.search(r'name="description" content="([^"]*)', b.rd(f))[1]):
            x = b.meta(html.unescape(x))
            if seg.compose(x) is None: L.setdefault(S.split(x)[0], x)
    return L
if __name__ == "__main__":
    for i, (k, x) in enumerate(todo(sys.argv[1:]).items(), 1): print(f"{i}\t{k}\n\t{x}")
