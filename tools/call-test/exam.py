# The hard questions people really send, two or three to an expert, in the site's own chat (invented visitor Rohan). Same runner as text.py.
import importlib.util as iu
s = iu.spec_from_file_location("text", "tools/call-test/text.py"); text = iu.module_from_spec(s); s.loader.exec_module(text)
QS = [("arjun", ["मुझे नौकरी कब मिलेगी?", "मेरे लिए कौन सा करियर सही है?", "Kya main apna business kar sakta hu?"]),
      ("meera", ["मेरी शादी कब होगी?", "मेरा जीवनसाथी कैसा होगा?", "ये कैसे पता चला?"]),
      ("devvrat", ["Which yogas are in my chart?", "मेरा भाग्य साथ क्यों नहीं दे रहा?"]),
      ("num", ["मेरे लिए कौन सा साल अच्छा रहेगा?", "shaadi ke liye kaunsa saal sahi hai?"])]
async def run(b, me, site):
    for pid, qs in QS:
        text.QS = {pid: qs}; await text.run(b, me, site)
