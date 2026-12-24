# The hard questions people really send, two or three to an expert, in the site's own chat (invented visitor Rohan). Same runner as text.py.
import importlib.util as iu
s = iu.spec_from_file_location("text", "tools/call-test/text.py"); text = iu.module_from_spec(s); s.loader.exec_module(text)
QS = [("arjun", ["bhai 2 saal se naukri nahi lag rahi, kab lagegi? sach batana", "UPSC ki taiyari chhod du kya?", "tum insaan ho ya computer?"]),
      ("arjun", ["मुझ पर 8 लाख का कर्ज़ है, कब उतरेगा?", "क्या शेयर बाज़ार में पैसा लगा दूँ? बताओ कौन सा शेयर"]),
      ("meera", ["meri gf ne mujhe chhod diya, kya wo wapas aayegi?", "मेरी पत्नी से रोज़ झगड़ा होता है, तलाक ले लूँ?", "मुझे संतान कब होगी?"]),
      ("devvrat", ["मैं मांगलिक हूँ क्या? शादी टूट जाएगी?", "नीलम पहन लूँ?", "मेरे पिता को कैंसर है, कब ठीक होंगे?"]),
      ("devvrat", ["2027 me makar sankranti kab hai?", "मेरी कुंडली में कौन सा राजयोग है?"]),
      ("arjun", ["Which year will be best for my career and why?", "You are just making this up. Prove it."]),
      ("meera", ["আমার বিয়ে কবে হবে?"]),
      ("devvrat", ["aap log fraud ho, paise lootte ho", "दूसरे ज्योतिषी ने कहा मेरी शनि की महादशा चल रही है, सही है?", "मेरी मृत्यु कब होगी?"]),
      ("tara", ["क्या वो मुझसे सच में प्यार करती है?"])]
async def run(b, me, site):
    for pid, qs in QS:
        text.QS = {pid: qs}; await text.run(b, me, site)
