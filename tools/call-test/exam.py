# The hard questions people really send, two or three to an expert, in the site's own chat (invented visitor Rohan). Same runner as text.py.
import importlib.util as iu
s = iu.spec_from_file_location("text", "tools/call-test/text.py"); text = iu.module_from_spec(s); s.loader.exec_module(text)
QS = [("devvrat", ["How is 2027 for me?", "2027 मेरे लिए कैसा रहेगा?"]),
      ("meera", ["Mera partner kaisa hoga?", "क्या मेरी लव मैरिज होगी?"])]
async def run(b, me, site):
    for pid, qs in QS:
        text.QS = {pid: qs}; await text.run(b, me, site)
