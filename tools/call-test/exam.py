# The hard questions people really send, two or three to an expert, in the site's own chat (invented visitor Rohan). Same runner as text.py.
import importlib.util as iu
s = iu.spec_from_file_location("text", "tools/call-test/text.py"); text = iu.module_from_spec(s); s.loader.exec_module(text)
QS = [("meera", ["Namaste didi", "Mera bf aajkal baat nahi karta", "nahi jhagda nahi hua", "kya wo mujhe chhod dega?", "ok thik hai"]),
      ("devvrat", ["प्रणाम गुरुजी", "घर में बहुत कलेश रहता है", "क्या करूँ गुरुजी?", "मेरा शनि ख़राब है क्या?"]),
      ("num", ["hello", "mera number 5 hai na?", "sahi me? wow", "shukriya"])]
async def run(b, me, site):
    for pid, qs in QS:
        text.QS = {pid: qs}; await text.run(b, me, site)
