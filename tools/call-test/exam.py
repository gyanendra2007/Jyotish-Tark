# The hard questions people really send, two or three to an expert, in the site's own chat (invented visitor Rohan). Same runner as text.py.
import importlib.util as iu
s = iu.spec_from_file_location("text", "tools/call-test/text.py"); text = iu.module_from_spec(s); s.loader.exec_module(text)
QS = [("devvrat", ["मेरा भाग्य साथ क्यों नहीं दे रहा?", "मेरी साढ़ेसाती कब शुरू होगी?"]),
      ("arjun", ["मेरे लिए कौन सा करियर सही है?", "ये कैसे पता चला?", "Will I become rich?"]),
      ("meera", ["love marriage hogi ya arranged?", "আমার বিয়ে কবে হবে?", "मुझे मेरी कुंडली के बारे में विस्तार से बताइए"])]
async def run(b, me, site):
    for pid, qs in QS:
        text.QS = {pid: qs}; await text.run(b, me, site)
