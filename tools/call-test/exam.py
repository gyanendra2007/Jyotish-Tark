# The hard questions people really send, two or three to an expert, in the site's own chat (invented visitor Rohan). Same runner as text.py.
import importlib.util as iu
s = iu.spec_from_file_location("text", "tools/call-test/text.py"); text = iu.module_from_spec(s); s.loader.exec_module(text)
QS = [("arjun", ["hi", "2 saal se SSC ki taiyari kar raha hu, ho nahi raha", "haan sahi kaha", "ghar wale bolte hai papa ki dukan sambhal lo", "nahi, mai aisa nahi hu", "to kya karu fir?"]),
      ("meera", ["मेरी सगाई टूट गई पिछले महीने", "वो बहुत अच्छा था", "क्या दोबारा कोई आएगा?", "धन्यवाद, अच्छा लगा"]), ("arjun", ["Namaste ji", "my business is down since last year", "should I close it?", "yes exactly"])]
async def run(b, me, site):
    for pid, qs in QS:
        text.QS = {pid: qs}; await text.run(b, me, site)
