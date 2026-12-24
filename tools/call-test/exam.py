# The hard questions people really send, two or three to an expert, in the site's own chat (invented visitor Rohan). Same runner as text.py.
import importlib.util as iu
s = iu.spec_from_file_location("text", "tools/call-test/text.py"); text = iu.module_from_spec(s); s.loader.exec_module(text)
QS = [("meera", ["मेरी शादी कब होगी?", "मेरा जीवनसाथी कैसा होगा?", "थोड़ा विस्तार से बताइए"]),
      ("arjun", ["मेरे लिए कौन सा करियर सही है?", "Kya main apna business kar sakta hu?"]),
      ("devvrat", ["मेरा भाग्य साथ क्यों नहीं दे रहा?", "How is this year for me?"]),
      ("num", ["मेरे लिए कौन सा साल अच्छा रहेगा?"])]
async def run(b, me, site):
    for pid, qs in QS:
        text.QS = {pid: qs}; await text.run(b, me, site)
