"""The 60 articles of January and February 2027. a1.py ... a6.py call A(number, slug, ...); ../daily.py publishes each one on its date.
All counts are our own (Lahiri): 6,000 random births 1950-2025 in ten Indian cities; times of 2027 for Lucknow unless a city is named."""
import json, os
D = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'titles.json'), encoding='utf-8'))
Q = {}
RA = 'मेष वृषभ मिथुन कर्क सिंह कन्या तुला वृश्चिक धनु मकर कुंभ मीन'.split()
NK = 'अश्विनी भरणी कृत्तिका रोहिणी मृगशिरा आर्द्रा पुनर्वसु पुष्य आश्लेषा मघा पूर्वाफाल्गुनी उत्तराफाल्गुनी हस्त चित्रा स्वाति विशाखा अनुराधा ज्येष्ठा मूल पूर्वाषाढ़ा उत्तराषाढ़ा श्रवण धनिष्ठा शतभिषा पूर्वाभाद्रपद उत्तराभाद्रपद रेवती'.split()
PADA = 'चू चे चो ला ली लू ले लो अ इ उ ए ओ वा वी वू वे वो का की कू घ ङ छ के को हा ही हू हे हो डा डी डू डे डो मा मी मू मे मो टा टी टू टे टो पा पी पू ष ण ठ पे पो रा री रू रे रो ता ती तू ते तो ना नी नू ने नो या यी यू ये यो भा भी भू धा फा ढा भे भो जा जी खी खू खे खो गा गी गू गे गो सा सी सू से सो दा दी दू थ झ ञ दे दो चा ची'.split()
LO = 'मंगल शुक्र बुध चंद्र सूर्य बुध शुक्र मंगल गुरु शनि शनि गुरु'.split()   # lord of each sign
assert len(PADA) == 108
def A(no, slug, crumb, desc, kw, card, alt, *body, cat='rashifal'):
    d, t, g = D[no - 1]; assert slug not in Q and len(desc) < 175, (slug, len(desc))
    Q[slug] = dict(no=no, date=d, title=t, short=t, crumb=crumb, tag=g, cat=cat, img='lekh-%s.jpg' % slug, alt=alt, desc=desc, kw=kw, card=card, body=''.join(body))
