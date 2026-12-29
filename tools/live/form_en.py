#!/usr/bin/env python3
"""live-en-form.js for en/live.html: live.js with English words.   python3 tools/live/form_en.py"""
import os, re
os.chdir(os.path.join(os.path.dirname(__file__), "..", ".."))
M = [
 [
  "अभी नए नंबर बंद हैं। अगले लाइव से पहले फिर देखिए।",
  "New numbers are closed right now. Please look again before the next live."
 ],
 [
  "आपका सवाल</label>",
  "Your question</label>"
 ],
 [
  "जैसे: मेरी नौकरी कब लगेगी?",
  "For example: when will I find a better job?"
 ],
 [
  "for=\"lvName\">नाम</label>",
  "for=\"lvName\">First name</label>"
 ],
 [
  "स्क्रीन पर सिर्फ़ पहला नाम आएगा। चाहें तो कोई और नाम लिखिए।",
  "Only your first name is shown. You can also use another name."
 ],
 [
  "<legend>जन्म तिथि</legend>",
  "<legend>Date of birth</legend>"
 ],
 [
  "<span>दिन</span>",
  "<span>Day</span>"
 ],
 [
  "<span>महीना</span>",
  "<span>Month</span>"
 ],
 [
  "<option value=\"\">चुनें</option>",
  "<option value=\"\">Choose</option>"
 ],
 [
  "<span>साल</span>",
  "<span>Year</span>"
 ],
 [
  "for=\"lvTime\">जन्म समय</label>",
  "for=\"lvTime\">Birth time</label>"
 ],
 [
  "पता न हो तो ख़ाली छोड़िए।",
  "Leave it empty if you do not know it."
 ],
 [
  "for=\"lvPlace\">जन्म का शहर</label>",
  "for=\"lvPlace\">Birth city</label>"
 ],
 [
  "जैसे Lucknow",
  "For example London"
 ],
 [
  "for=\"lvSex\">पुरुष या स्त्री</label>",
  "for=\"lvSex\">Man or woman</label>"
 ],
 [
  "नहीं बताना</option>",
  "Prefer not to say</option>"
 ],
 [
  "<option value=\"male\">पुरुष</option><option value=\"female\">स्त्री</option>",
  "<option value=\"male\">Man</option><option value=\"female\">Woman</option>"
 ],
 [
  "उत्तर की भाषा",
  "Language of the answer"
 ],
 [
  "यह मेरी या मेरे बच्चे की जानकारी है, या जिनकी है उन्होंने हाँ कहा है। पहला नाम, सवाल और कुंडली YouTube पर सबको दिखेगी, इस पर मैं सहमत हूँ।",
  "These are my own details or those of my child, or the person has said yes. I agree that the first name, the question and the chart are shown to everyone on YouTube."
 ],
 [
  "जन्म की तारीख़, समय और शहर स्क्रीन पर नहीं दिखते। कुंडली दिखाने के बाद ये हमारी लाइन से हटा दिए जाते हैं।",
  "Your birth date, time and city are not shown on the screen. They are deleted from our line after your chart has been read."
 ],
 [
  "मेरा नंबर लगाइए</button>",
  "Get my number</button>"
 ],
 [
  "14416 पर फ़ोन कीजिए",
  "Call 14416 (India)"
 ],
 [
  "\"अपना सवाल लिखिए।\"",
  "\"Please write your question.\""
 ],
 [
  "\"नाम लिखिए।\"",
  "\"Please write a name.\""
 ],
 [
  "\"शहर सूची में से चुनिए।\")",
  "\"Please choose the city from the list.\")"
 ],
 [
  "\"आगे बढ़ने के लिए यहाँ टिक कीजिए।\"",
  "\"Please tick this box to go on.\""
 ],
 [
  "\"नंबर लग रहा है…\"",
  "\"Getting your number…\""
 ],
 [
  "b.textContent = \"मेरा नंबर लगाइए\"",
  "b.textContent = \"Get my number\""
 ],
 [
  "आपके दो नंबर पहले से लगे हैं। उनकी कुंडली हो जाए, फिर नया लगाइए।",
  "You already have two numbers in the line. Please wait until they are done."
 ],
 [
  "closed: \"अभी नए नंबर बंद हैं।\"",
  "closed: \"New numbers are closed right now.\""
 ],
 [
  "आज की लाइन पूरी भर गई है, कल फिर आइए।",
  "The line is full today. Please come back tomorrow."
 ],
 [
  "जन्म तिथि एक बार देख लीजिए।",
  "Please check the date of birth."
 ],
 [
  "place: \"शहर सूची में से चुनिए।\"",
  "place: \"Please choose the city from the list.\""
 ],
 [
  "नंबर नहीं लगा। इंटरनेट देखकर फिर दबाइए।",
  "That did not work. Please check your connection and try again."
 ],
 [
  "अभी आपकी कुंडली लाइव चल रही है!",
  "Your chart is being read live right now!"
 ],
 [
  "आपकी कुंडली लाइव में हो गई।",
  "Your chart has been read."
 ],
 [
  "आपका सवाल हमारे पास है।",
  "We have your question."
 ],
 [
  "\"आपसे पहले \" + s.ahead + \" लोग हैं\" + (s.on ? \", लगभग \" + min + \" मिनट\" : \"\")",
  "\"People before you: \" + s.ahead + (s.on ? \", about \" + min + \" minutes\" : \"\")"
 ],
 [
  "\"अगला नंबर आपका है\"",
  "\"You are next\""
 ],
 [
  "\"आपका नंबर सबसे पहले है\"",
  "\"You are first in the line\""
 ],
 [
  "<p>आपका नंबर</p>",
  "<p>Your number</p>"
 ],
 [
  "छूट गया हो तो YouTube पर पीछे करके देख सकते हैं।",
  "If you missed it, go back in the video on YouTube."
 ],
 [
  "लाइव रात में होता है। शुरू होने पर इसी पेज पर दिखेगा, और YouTube पर सब्सक्राइब करके घंटी दबा देंगे तो सूचना भी आएगी।",
  "This page will show it when the live begins. Subscribe on YouTube and tap the bell to get a notice."
 ],
 [
  "\"लाइव देखिए\"",
  "\"Watch the live\""
 ],
 [
  "\"YouTube चैनल खोलिए\"",
  "\"Open the YouTube channel\""
 ],
 [
  "मेरा नंबर हटाइए</button>",
  "Remove my number</button>"
 ],
 [
  "नया सवाल पूछिए</button>",
  "Ask a new question</button>"
 ],
 [
  "<a href=\"kundali-form.html\">तब तक अपनी पूरी कुंडली मुफ़्त देखिए</a>",
  "<a href=\"en/kundali-form.html\">See your full birth chart free in the meantime</a>"
 ],
 [
  "आपका नंबर और भरी हुई जानकारी हटा दें?",
  "Remove your number and the details you gave?"
 ],
 [
  "नहीं हटा, फिर दबाइए",
  "That did not work, try again"
 ]
]
s = open("live.js", encoding="utf-8").read(); i = s.index("  function form() {"); h, b = s[:i], s[i:]
for x, y in M:
    assert x in s, x
    b = b.replace(x, y)
b = b.replace('<option value="hi">हिंदी</option><option value="en">English</option>', '<option value="en">English</option><option value="hi">हिंदी</option>')
left = re.findall("[\u0900-\u097F]+", re.sub("मृत्यु|हिंदी|//.*", "", b)); assert not left, left[:9]
open("live-en-form.js", "w", encoding="utf-8").write(h.replace("/* live.html:", "/* en/live.html (written from live.js by tools/live/form_en.py, change it there):") + b)
