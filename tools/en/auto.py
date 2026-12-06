#!/usr/bin/env python3
"""Rule-based English for short, formulaic Hindi strings (dates, time ranges, tithi / nakshatra / weekday names).
  python3 tools/en/auto.py PAGE [PAGE…]   -> adds every string it can translate fully to tools/en/dict/<page>.json
A string is only taken when no Devanagari is left after the rules, so nothing half-translated gets in."""
import re, sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
DEV = re.compile('[ऀ-ॿ]')
MON = {'जनवरी': 'January', 'फरवरी': 'February', 'फ़रवरी': 'February', 'मार्च': 'March', 'अप्रैल': 'April', 'मई': 'May', 'जून': 'June', 'जुलाई': 'July',
       'अगस्त': 'August', 'सितंबर': 'September', 'सितम्बर': 'September', 'अक्टूबर': 'October', 'नवंबर': 'November', 'नवम्बर': 'November', 'दिसंबर': 'December', 'दिसम्बर': 'December'}
VAR = {'रविवार': 'Sunday', 'सोमवार': 'Monday', 'मंगलवार': 'Tuesday', 'बुधवार': 'Wednesday', 'गुरुवार': 'Thursday', 'बृहस्पतिवार': 'Thursday', 'शुक्रवार': 'Friday', 'शनिवार': 'Saturday'}
TITHI = {'प्रतिपदा': 'Pratipada', 'द्वितीया': 'Dwitiya', 'तृतीया': 'Tritiya', 'चतुर्थी': 'Chaturthi', 'पंचमी': 'Panchami', 'षष्ठी': 'Shashthi', 'सप्तमी': 'Saptami',
         'अष्टमी': 'Ashtami', 'नवमी': 'Navami', 'दशमी': 'Dashami', 'एकादशी': 'Ekadashi', 'द्वादशी': 'Dwadashi', 'त्रयोदशी': 'Trayodashi', 'चतुर्दशी': 'Chaturdashi',
         'पूर्णिमा': 'Purnima', 'अमावस्या': 'Amavasya', 'शुक्ल': 'Shukla', 'कृष्ण': 'Krishna'}
NAK = {'अश्विनी': 'Ashwini', 'भरणी': 'Bharani', 'कृत्तिका': 'Krittika', 'रोहिणी': 'Rohini', 'मृगशिरा': 'Mrigashira', 'मृगशिर': 'Mrigashira', 'आर्द्रा': 'Ardra',
       'पुनर्वसु': 'Punarvasu', 'पुष्य': 'Pushya', 'आश्लेषा': 'Ashlesha', 'मघा': 'Magha', 'पूर्वा फाल्गुनी': 'Purva Phalguni', 'पूर्वाफाल्गुनी': 'Purva Phalguni',
       'उत्तरा फाल्गुनी': 'Uttara Phalguni', 'उत्तराफाल्गुनी': 'Uttara Phalguni', 'हस्त': 'Hasta', 'चित्रा': 'Chitra', 'स्वाती': 'Swati', 'स्वाति': 'Swati',
       'विशाखा': 'Vishakha', 'अनुराधा': 'Anuradha', 'ज्येष्ठा': 'Jyeshtha', 'मूल': 'Mool', 'पूर्वाषाढ़ा': 'Purvashadha', 'उत्तराषाढ़ा': 'Uttarashadha',
       'श्रवण': 'Shravan', 'धनिष्ठा': 'Dhanishtha', 'शतभिषा': 'Shatabhisha', 'शतभिषज': 'Shatabhisha', 'पूर्वा भाद्रपद': 'Purva Bhadrapada', 'पूर्वाभाद्रपद': 'Purva Bhadrapada',
       'उत्तरा भाद्रपद': 'Uttara Bhadrapada', 'उत्तराभाद्रपद': 'Uttara Bhadrapada', 'रेवती': 'Revati'}
RASHI = {'मेष': 'Aries', 'वृषभ': 'Taurus', 'मिथुन': 'Gemini', 'कर्क': 'Cancer', 'सिंह': 'Leo', 'कन्या': 'Virgo', 'तुला': 'Libra', 'वृश्चिक': 'Scorpio',
         'धनु': 'Sagittarius', 'मकर': 'Capricorn', 'कुंभ': 'Aquarius', 'कुम्भ': 'Aquarius', 'मीन': 'Pisces'}
MASA = {'चैत्र': 'Chaitra', 'वैशाख': 'Vaishakh', 'ज्येष्ठ': 'Jyeshtha', 'आषाढ़': 'Ashadha', 'श्रावण': 'Shravan', 'सावन': 'Sawan', 'भाद्रपद': 'Bhadrapada', 'भादो': 'Bhado',
        'आश्विन': 'Ashwin', 'कार्तिक': 'Kartik', 'मार्गशीर्ष': 'Margashirsha', 'अगहन': 'Aghan', 'पौष': 'Paush', 'माघ': 'Magh', 'फाल्गुन': 'Phalgun'}
EKA = {'सफला': 'Saphala', 'पुत्रदा': 'Putrada', 'षटतिला': 'Shattila', 'जया': 'Jaya', 'विजया': 'Vijaya', 'आमलकी': 'Amalaki', 'पापमोचनी': 'Papmochani', 'कामदा': 'Kamada',
       'वरूथिनी': 'Varuthini', 'मोहिनी': 'Mohini', 'अपरा': 'Apara', 'निर्जला': 'Nirjala', 'योगिनी': 'Yogini', 'देवशयनी': 'Devshayani', 'कामिका': 'Kamika', 'अजा': 'Aja',
       'परिवर्तिनी': 'Parivartini', 'इंदिरा': 'Indira', 'पापांकुशा': 'Papankusha', 'रमा': 'Rama', 'देवउठनी': 'Devuthani', 'प्रबोधिनी': 'Prabodhini', 'उत्पन्ना': 'Utpanna',
       'मोक्षदा': 'Mokshada', 'पद्मिनी': 'Padmini', 'परमा': 'Parama', 'स्मार्त': 'Smarta', 'वैष्णव': 'Vaishnava', 'पितृ': 'Pitru'}
WORDS = dict(**MON, **VAR, **TITHI, **NAK, **MASA, **EKA)
T = r'\d{1,2}:\d{2} [AP]M'
DM = r'\d{1,2} (?:' + '|'.join(MON) + r')'

def months(s): return re.sub('|'.join(sorted(MON, key=len, reverse=True)), lambda m: MON[m.group(0)], s)

RULES = [
    (rf'^({T}) \(({DM}) की भोर\) से ({T}) तक$', lambda m: f'{m[1]} (early hours of {months(m[2])}) to {m[3]}'),
    (rf'^({T}) से ({T}) \(({DM})\) तक$', lambda m: f'{m[1]} to {m[2]} ({months(m[3])})'),
    (rf'^({T}) से ({T}) तक$', lambda m: f'{m[1]} to {m[2]}'),
    (rf'^({T}) से ({T})$', lambda m: f'{m[1]} to {m[2]}'),
    (rf'^({T}) तक$', lambda m: f'till {m[1]}'),
    (rf'^({T}) के बाद$', lambda m: f'after {m[1]}'),
]

def words(t):
    """only names and dates: replace the longest known word first; give up if anything else is left"""
    out = t
    for k in sorted(WORDS, key=len, reverse=True):
        out = re.sub(r'(?<![ऀ-ॿ])' + re.escape(k) + r'(?![ऀ-ॿ])', WORDS[k], out)
    out = out.replace(' पक्ष', ' Paksha').replace('।', '.')
    return None if DEV.search(out) else out

def auto(t):
    t = t.strip()
    if t.endswith(' — पूरा दिन-रात'):
        a = auto(t[:-len(' — पूरा दिन-रात')]); return a and a + ' — the whole day and night'
    if ', फिर ' in t:
        ps = [auto(x) for x in t.split(', फिर ')]; return None if not all(ps) else ', then '.join(ps)
    for rx, f in RULES:
        m = re.match(rx, t)
        if m: r = f(m); return None if DEV.search(r) else r
    return words(t)

if __name__ == '__main__':
    from strings import strings
    D = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'dict')
    common = json.load(open(os.path.join(D, 'common.json'), encoding='utf-8'))
    for page in sys.argv[1:]:
        dp = os.path.join(D, page.replace('.html', '.json'))
        have = json.load(open(dp, encoding='utf-8')) if os.path.exists(dp) else {}
        n = 0
        for t in strings(open(page, encoding='utf-8').read()):
            if t in have or t in common: continue
            r = auto(t)
            if r: have[t] = r; n += 1
        json.dump(have, open(dp, 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
        print(page, 'auto', n)
