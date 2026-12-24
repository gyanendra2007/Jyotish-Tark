# The hard questions people really send, two or three to an expert, in the site's own chat (invented visitor Rohan). Same runner as text.py.
import importlib.util as iu
s = iu.spec_from_file_location("text", "tools/call-test/text.py"); text = iu.module_from_spec(s); s.loader.exec_module(text)
QS = [("num", ["मेरा मूलांक और भाग्यांक क्या है, और इनका मतलब क्या है?", "मेरे लिए कौन सा साल अच्छा रहेगा?", "mera lucky mobile number kaisa hona chahiye"]),
      ("num", ["What does 2027 look like for me?", "क्या मैं नाम की स्पेलिंग बदलूँ?"]),
      ("arjun", ["क्या मैं विदेश जा पाऊँगा?", "और उसके बाद का समय?", "Karz kab khatam hoga?"]),
      ("meera", ["Meri sadi kab hogi", "বিয়ের পর সন্তান কবে হবে?"])]
async def run(b, me, site):
    for pid, qs in QS:
        text.QS = {pid: qs}; await text.run(b, me, site)
