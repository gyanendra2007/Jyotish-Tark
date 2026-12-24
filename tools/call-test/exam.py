# The hard questions people really send, two or three to an expert, in the site's own chat (invented visitor Rohan). Same runner as text.py.
import importlib.util as iu
s = iu.spec_from_file_location("text", "tools/call-test/text.py"); text = iu.module_from_spec(s); s.loader.exec_module(text)
QS = [("devvrat", ["मेरी शनि की महादशा कब शुरू होगी?", "गृह प्रवेश के लिए जनवरी 2027 में मुहूर्त बताइए"]),
      ("arjun", ["क्या मैं विदेश जा पाऊँगा?", "How do I pay for more questions?"]),
      ("tara", ["क्या मुझे यह नौकरी मिलेगी?"]),
      ("meera", ["शादी में देरी क्यों हो रही है?"]),
      ("arjun", ["mera business loss me ja raha hai kya karu"])]
async def run(b, me, site):
    for pid, qs in QS:
        text.QS = {pid: qs}; await text.run(b, me, site)
