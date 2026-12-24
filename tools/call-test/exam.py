# The hard questions people really send, two or three to an expert, in the site's own chat (invented visitor Rohan). Same runner as text.py.
import importlib.util as iu
s = iu.spec_from_file_location("text", "tools/call-test/text.py"); text = iu.module_from_spec(s); s.loader.exec_module(text)
QS = [("meera", ["Mera bf aajkal baat nahi karta", "nahi jhagda nahi hua", "क्या वो मुझसे प्यार करता है?"]),
      ("arjun", ["Which career suits me?", "ghar wale nahi maan rahe", "फिर मैं क्या करूँ?"])]
async def run(b, me, site):
    for pid, qs in QS:
        text.QS = {pid: qs}; await text.run(b, me, site)
