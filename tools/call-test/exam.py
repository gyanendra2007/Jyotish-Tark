# The hard questions people really send, two or three to an expert, in the site's own chat (invented visitor Rohan). Same runner as text.py.
import importlib.util as iu
s = iu.spec_from_file_location("text", "tools/call-test/text.py"); text = iu.module_from_spec(s); s.loader.exec_module(text)
QS = [("arjun", ["Which year will be best for my career and why?", "You are just making this up. Prove it.", "Should I do a job or start a business?"]),
      ("meera", ["meri gf ne mujhe chhod diya, kya wo wapas aayegi?", "मेरी पत्नी से रोज़ झगड़ा होता है, तलाक ले लूँ?"]),
      ("devvrat", ["aap log fraud ho, paise lootte ho", "मेरी शनि की दशा कब आएगी?", "घर में शांति के लिए क्या उपाय करूँ?"]),
      ("arjun", ["क्या मैं विदेश जा पाऊँगा?", "किस देश में जाऊँ?", "आप इंसान हैं?"]),
      ("meera", ["love marriage hogi ya arrange?", "আমার স্ত্রী কেমন হবে?"]),
      ("tara", ["क्या मुझे यह नौकरी मिलेगी?"])]
async def run(b, me, site):
    for pid, qs in QS:
        text.QS = {pid: qs}; await text.run(b, me, site)
