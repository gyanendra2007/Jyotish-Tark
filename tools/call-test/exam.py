# The hard questions people really send, two or three to an expert, in the site's own chat (invented visitor Rohan). Same runner as text.py.
import importlib.util as iu
s = iu.spec_from_file_location("text", "tools/call-test/text.py"); text = iu.module_from_spec(s); s.loader.exec_module(text)
QS = [("meera", ["मेरा जीवनसाथी कैसा होगा?", "थोड़ा विस्तार से बताइए"]),
      ("arjun", ["Tell me about my career in detail", "मेरी नौकरी कब लगेगी, लंबा जवाब दीजिए"]),
      ("devvrat", ["How is 2027 for me?"])]
async def run(b, me, site):
    for pid, qs in QS:
        text.QS = {pid: qs}; await text.run(b, me, site)
