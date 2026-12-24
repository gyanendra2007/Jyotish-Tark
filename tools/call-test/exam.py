# The hard questions people really send, two or three to an expert, in the site's own chat (invented visitor Rohan). Same runner as text.py.
import importlib.util as iu
s = iu.spec_from_file_location("text", "tools/call-test/text.py"); text = iu.module_from_spec(s); s.loader.exec_module(text)
QS = [("meera", ["আমার বিয়ে কবে হবে?", "মেরা ভালোবাসা কবে শুরু হবে?"]),
      ("meera", ["Meri shadi kab hogi?", "मेरी शादी में देर क्यों हो रही है?"]),
      ("arjun", ["When will I get a job?", "how do you know?"])]
async def run(b, me, site):
    for pid, qs in QS:
        text.QS = {pid: qs}; await text.run(b, me, site)
