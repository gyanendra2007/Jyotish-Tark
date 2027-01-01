"""Builds vastu-calculator.html in Hindi, English and Bengali: python3 tools/vp-pages.py
Header, footer and head come from prashna-kundali.html of the same language; the words of <main> are here. The room table comes from vastu-engine.js."""
import re, json, os, subprocess, html, datetime
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + "/"; U = "https://jyotishtark.in/"; PG = "vastu-calculator.html"; OLD = "prashna-kundali.html"
rd = lambda f: open(R + f, encoding="utf-8").read()
rooms = json.loads(subprocess.run(["node", "-e", "global.window={};require('%svastu-engine.js');const V=window.JTVastu,o={};for(const t in V.rooms){const q=V.rooms[t];o[t]=[q.n,q.b.split(' ').map(d=>V.dirNames[d])]}console.log(JSON.stringify(o))" % R], capture_output=True, text=True, check=True).stdout)
E = html.escape
SIDES = {"N": ("उत्तर", "North", "উত্তর"), "E": ("पूर्व", "East", "পূর্ব"), "S": ("दक्षिण", "South", "দক্ষিণ"), "W": ("पश्चिम", "West", "পশ্চিম")}
W = {
 "title": ("वास्तु कैलकुलेटर: मुफ़्त, घर का वास्तु नक्शे या फ़ोटो से जाँचें", "Vastu Calculator: Free Vastu Check for Your Home or Floor Plan", "বাস্তু ক্যালকুলেটর: বিনামূল্যে বাড়ির বাস্তু দেখুন বাংলায়"),
 "desc": ("घर का वास्तु मुफ़्त जाँचिए। रसोई, शौचालय, बेडरूम और मुख्य द्वार की दिशा चुनिए या नक्शे की फ़ोटो दीजिए, और जानिए क्या ठीक है, क्या सुधारें, बिना तोड़-फोड़ के।", "Check the vastu of your home for free. Choose the direction of the kitchen, toilet, bedroom and main door, or add a photo of the floor plan, and see what is good and what to improve without breaking anything.", "বিনামূল্যে বাড়ির বাস্তু দেখুন। রান্নাঘর, শৌচাগার, শোবার ঘর ও প্রধান দরজার দিক বাছুন বা নকশার ছবি দিন, আর জানুন কী ভালো, কী সংশোধন করবেন, ভাঙাভাঙি ছাড়া।"),
 "crumb": ("वास्तु कैलकुलेटर", "Vastu calculator", "বাস্তু ক্যালকুলেটর"),
 "h1": ("वास्तु कैलकुलेटर", "Vastu calculator", "বাস্তু ক্যালকুলেটর"),
 "sub": ("घर में क्या ठीक है, क्या सुधारें", "What is good in your home, what to improve", "বাড়িতে কী ভালো, কী সংশোধন করবেন"),
 "lead": ("हर जगह की दिशा चुनिए। नक्शा न हो तो भी चलेगा।", "Choose where each room is. You do not need a floor plan.", "প্রতিটি জায়গার দিক বাছুন। নকশা না থাকলেও চলবে।"),
 "ph": ("नक्शे की फ़ोटो से भरें", "Fill from a photo of the floor plan", "নকশার ছবি থেকে ভরুন"),
 "ph1": ("घर का नक्शा ऊपर से, सीधा और रोशनी में खींचिए। कमरों के नाम दिखने चाहिए। दिन में 2 फ़ोटो।", "Photograph the plan from above, straight and in good light, with the room names readable. 2 photos a day.", "নকশার ছবি উপর থেকে, সোজা ও আলোয় তুলুন। ঘরের নাম যেন পড়া যায়। দিনে ২টি ছবি।"),
 "con": ("मैं सहमत हूँ: फ़ोटो पढ़ने के लिए Google Gemini (AI) को भेजी जाएगी, और Google उसे अपनी सेवा सुधारने में काम ले सकता है। ज्योतिष तर्क उसे सहेजकर नहीं रखता। नक्शे पर नाम या पता हो तो पहले ढक दीजिए।", "I agree: the photo is sent to Google Gemini (AI) to be read, and Google may use it to improve its services. Jyotish Tark does not keep it. Please cover any name or address on the plan first.", "আমি সম্মত: ছবিটি পড়ার জন্য Google Gemini (AI)-তে পাঠানো হবে, আর Google তা নিজের পরিষেবা উন্নত করতে ব্যবহার করতে পারে। জ্যোতিষ তর্ক ছবি রাখে না। নকশায় নাম বা ঠিকানা থাকলে আগে ঢেকে দিন।"),
 "file": ("फ़ोटो चुनिए", "Choose a photo", "ছবি বাছুন"),
 "map": ("घर में क्या कहाँ है?", "What is where in your home?", "বাড়িতে কোথায় কী আছে?"),
 "map1": ("घर के बीच में खड़े होकर सोचिए। खाना दबाइए, फिर नीचे से जगह चुनिए।", "Think of standing in the middle of your home. Tap a square, then choose the room below.", "বাড়ির মাঝখানে দাঁড়িয়ে ভাবুন। একটি খোপ টিপুন, তারপর নিচে থেকে জায়গা বাছুন।"),
 "up": ("↑ उत्तर", "↑ North", "↑ উত্তর"),
 "comp": ("दिशा नहीं पता? फ़ोन से देखिए", "Not sure of the direction? Use your phone", "দিক জানেন না? ফোনে দেখুন"),
 "clear": ("सब हटाइए", "Clear all", "সব মুছুন"),
 "door": ("मुख्य द्वार किस दीवार में है?", "Which wall has the main door?", "প্রধান দরজা কোন দেওয়ালে?"),
 "more": ("भूखंड, ढलान और सोने की दिशा", "Plot, slope and sleeping direction", "জমি, ঢাল আর ঘুমের দিক"),
 "shape": ("भूखंड का आकार", "Shape of the plot", "জমির আকার"), "slope": ("ज़मीन का ढलान किस ओर है?", "Which way does the ground slope?", "জমির ঢাল কোন দিকে?"), "head": ("सोते समय सिर किस ओर रहता है?", "Where does your head point when you sleep?", "ঘুমানোর সময় মাথা কোন দিকে থাকে?"),
 "dk": ("पता नहीं", "Not sure", "জানা নেই"),
 "front": ("मुख्य द्वार के ठीक सामने क्या है?", "What stands right in front of the main door?", "প্রধান দরজার ঠিক সামনে কী আছে?"),
 "go": ("वास्तु देखिए", "See the result", "বাস্তু দেখুন"),
 "go1": ("मुफ़्त। जन्म तिथि या फ़ोन नंबर नहीं चाहिए।", "Free. No date of birth or phone number needed.", "বিনামূল্যে। জন্মতারিখ বা ফোন নম্বর লাগবে না।"),
 "tb": ("किस कमरे के लिए कौन सी दिशा अच्छी है?", "Which direction is good for which room?", "কোন ঘরের জন্য কোন দিক ভালো?"),
 "tb1": ("जगह", "Place", "জায়গা"), "tb2": ("अच्छी दिशा", "Good direction", "ভালো দিক"),
 "tb3": ("अलग-अलग परंपराओं में थोड़ा अंतर मिलता है। शौचालय जैसी कुछ जगहों के नियम आज के फ़्लैट के लिए बने हैं।", "Traditions differ a little. The rules for some places, such as an indoor toilet, come from present-day practice.", "বিভিন্ন পরম্পরায় একটু তফাত আছে। ঘরের ভিতরের শৌচাগারের মতো কিছু নিয়ম আজকের প্রচলন থেকে এসেছে।"),
 "faq": ("अक्सर पूछे जाने वाले सवाल", "Frequently asked questions", "প্রায়ই জিজ্ঞাসিত প্রশ্ন"), "rel": ("इससे जुड़े पेज", "Related pages", "সম্পর্কিত পাতা"),
}
SHAPES = [("rect", "आयताकार", "Rectangle", "আয়তাকার"), ("square", "चौकोर", "Square", "চৌকো"), ("gomukh", "आगे पतला, पीछे चौड़ा (गोमुख)", "Narrow front, wide back (gomukh)", "সামনে সরু, পিছনে চওড়া (গোমুখ)"), ("singhmukh", "आगे चौड़ा, पीछे पतला (सिंहमुख)", "Wide front, narrow back (singhmukh)", "সামনে চওড়া, পিছনে সরু (সিংহমুখ)"), ("triangle", "त्रिकोण", "Triangle", "ত্রিকোণ"), ("odd", "टेढ़ा-मेढ़ा", "Irregular", "এবড়োখেবড়ো")]
FRONT = [("tree", "पेड़", "A tree", "গাছ"), ("pole", "खंभा", "A pole", "খুঁটি"), ("temple", "मंदिर", "A temple", "মন্দির"), ("road", "सीधी आती सड़क", "A road running straight at it", "সোজা আসা রাস্তা"), ("well", "कुआँ या गड्ढा", "A well or pit", "কুয়ো বা গর্ত"), ("corner", "किसी मकान का कोना", "The corner of a building", "কোনো বাড়ির কোণ")]
SL = {"NE": ("ईशान (उत्तर-पूर्व)", "Northeast", "ঈশান (উত্তর-পূর্ব)"), "SE": ("आग्नेय (दक्षिण-पूर्व)", "Southeast", "অগ্নি (দক্ষিণ-পূর্ব)"), "SW": ("नैऋत्य (दक्षिण-पश्चिम)", "Southwest", "নৈঋত (দক্ষিণ-পশ্চিম)"), "NW": ("वायव्य (उत्तर-पश्चिम)", "Northwest", "বায়ু (উত্তর-পশ্চিম)"), **SIDES}
FAQ = [
 (("किराये के घर या फ़्लैट में वास्तु कैसे सुधारें?", "How do I improve vastu in a rented home or flat?", "ভাড়াবাড়ি বা ফ্ল্যাটে বাস্তু কীভাবে ঠিক করব?"),
  ("दीवार या पाइप नहीं बदलने होते। पलंग, चूल्हा, मंदिर और भारी सामान की जगह बदलना, सफ़ाई और रोशनी रखना काफ़ी माना जाता है। परिणाम में हर जगह के लिए ऐसी ही बात लिखी होती है।", "You need not touch walls or pipes. Moving the bed, stove, shrine and heavy things, and keeping places clean and lit, is taken as enough. The result tells you this for each place.", "দেওয়াল বা পাইপ বদলাতে হয় না। খাট, উনুন, ঠাকুরের আসন ও ভারী জিনিসের জায়গা বদলানো, পরিষ্কার ও আলো রাখাই যথেষ্ট ধরা হয়। ফলে প্রতিটি জায়গার জন্য এমন কথাই লেখা থাকে।")),
 (("क्या दक्षिण मुखी घर अशुभ होता है?", "Is a south-facing house bad?", "দক্ষিণমুখী বাড়ি কি অশুভ?"),
  ("नहीं। चारों दिशाओं की दीवार में द्वार के लिए अच्छे स्थान बताए गए हैं। दीवार को आठ भागों में बाँटकर देखा जाता है कि द्वार किस भाग में है। ऊपर द्वार का भाग चुनकर यह देख सकते हैं।", "No. Every wall has good places for a door. The wall is divided into eight parts and what counts is the part the door stands in. You can choose that part above.", "না। চার দিকের দেওয়ালেই দরজার ভালো জায়গা বলা আছে। দেওয়াল আট ভাগে ভাগ করে দেখা হয় দরজা কোন ভাগে। উপরে সেই ভাগ বেছে দেখতে পারেন।")),
 (("घर की दिशा कैसे पता करें?", "How do I find the directions of my home?", "বাড়ির দিক কীভাবে জানব?"),
  ("घर के बीच में खड़े होकर फ़ोन का कंपास देखिए, लोहे की चीज़ों और बिजली के उपकरणों से दूर। सुबह सूरज पूर्व की ओर से निकलता है; उसकी ओर मुँह करें तो बायाँ हाथ उत्तर की ओर होता है।", "Stand in the middle of the home with the phone's compass, away from iron and electrical things. The sun rises in the east; facing it, your left hand points north.", "বাড়ির মাঝখানে দাঁড়িয়ে ফোনের কম্পাস দেখুন, লোহা ও বৈদ্যুতিক জিনিস থেকে দূরে। সকালে সূর্য পূর্বে ওঠে; সেদিকে মুখ করলে বাঁ হাত উত্তরে থাকে।")),
 (("शौचालय ईशान कोण में हो तो क्या करें?", "What if the toilet is in the northeast?", "শৌচাগার ঈশান কোণে হলে কী করব?"),
  ("तोड़ने की ज़रूरत नहीं। उसे साफ़ और सूखा रखिए, दरवाज़ा बंद रखिए, हवा और रोशनी का इंतज़ाम कीजिए। पूजा की जगह उससे अलग रखिए।", "Nothing has to be broken. Keep it clean and dry, keep the door closed, give it air and light, and keep the place of worship away from it.", "ভাঙার দরকার নেই। পরিষ্কার ও শুকনো রাখুন, দরজা বন্ধ রাখুন, হাওয়া ও আলোর ব্যবস্থা করুন। পূজার জায়গা তার থেকে আলাদা রাখুন।")),
 (("क्या वास्तु विज्ञान है?", "Is vastu a science?", "বাস্তু কি বিজ্ঞান?"),
  ("वास्तु घर बनाने की पुरानी परंपरा है, सिद्ध विज्ञान नहीं। इसमें धूप, हवा और साफ़-सफ़ाई की अच्छी बातें हैं। इससे बीमारी, नौकरी या पैसे का पक्का परिणाम नहीं निकाला जा सकता।", "Vastu is an old tradition of building, not proven science. It has sensible ideas on sun, air and cleanliness. It cannot promise a result in health, work or money.", "বাস্তু বাড়ি তৈরির পুরনো ঐতিহ্য, প্রমাণিত বিজ্ঞান নয়। এতে রোদ, হাওয়া ও পরিচ্ছন্নতার ভালো কথা আছে। স্বাস্থ্য, চাকরি বা টাকার নিশ্চিত ফল এতে বলা যায় না।")),
]
REL = [("griha-pravesh-muhurat-2027.html", ("गृह प्रवेश मुहूर्त 2027", "Griha pravesh muhurat 2027", "গৃহপ্রবেশ মুহূর্ত ২০২৭"), ("नए घर में प्रवेश की शुभ तिथियाँ", "Good dates to enter a new home", "নতুন বাড়িতে প্রবেশের শুভ দিন"), 0),
 ("vastu-shastra.html", ("वास्तु शास्त्र", "Vastu shastra", "বাস্তু শাস্ত্র"), ("आठ दिशाएँ और उनके देवता", "The eight directions and their deities", "আট দিক ও তাদের দেবতা (ইংরেজিতে)"), 1),
 ("kundali-form.html", ("मुफ़्त जन्म कुंडली", "Free birth chart", "বিনামূল্যে জন্মকুণ্ডলী"), ("घर और गाड़ी के योग", "Property and the rest of your chart", "বাড়ি-গাড়ির যোগ"), 0),
 ("jyotish-calculators.html", ("सभी कैलकुलेटर", "All calculators", "সব ক্যালকুলেটর"), ("कुंडली, मिलान, अंक ज्योतिष", "Kundali, matching, numerology", "কুণ্ডলী, মিলান, সংখ্যাতত্ত্ব"), 0)]
def href(f, l):
    if l == 0: return f
    if l == 1: return "en/" + f
    return "bn/" + ("kundali.html" if f == "kundali-form.html" else f) if os.path.exists(R + "bn/" + ("kundali.html" if f == "kundali-form.html" else f)) else "en/" + f
def sel(i, label, opts, l): return f'<div class="kn-r"><label class="kn-l" for="{i}">{label}</label><select id="{i}" class="kn-i"><option value="">{W["dk"][l]}</option>' + "".join(f'<option value="{a}">{E(b)}</option>' for a, b in opts) + "</select></div>"
def main(l):
    w = {k: v[l] for k, v in W.items()}; h0 = [("https://jyotishtark.in/", "होम", "ज्योतिष कैलकुलेटर"), ("en/", "Home", "Astrology calculators"), ("bn/", "হোম", "জ্যোতিষ ক্যালকুলেটর")][l]; free = ("मुफ़्त", "Free", "বিনামূল্যে")[l]
    four = "".join(f'<label><input type="radio" name="vsDoor" value="{k}"><span>{v[l]}</span></label>' for k, v in SIDES.items())
    show = ["kitchen", "pooja", "master", "bedroom", "kids", "guest", "living", "dining", "study", "toilet", "bath", "stairs", "store", "water", "tank", "septic"]
    tb = "".join(f"<tr><td>{E(rooms[t][0][l])}</td><td>{E(', '.join(d[l][4:].capitalize() if l == 1 and d[l].startswith('the ') else d[l] for d in rooms[t][1]))}</td></tr>" for t in show)
    return f'''<main id="main" class="rp gm vp" data-no-en>
    <nav class="rs-crumb" aria-label="{("Breadcrumb", "Breadcrumb", "পাতার পথ")[l]}"><a href="{h0[0]}">{h0[1]}</a> / <a href="{href("jyotish-calculators.html", l)}">{h0[2]}</a> / <span>{w["crumb"]}</span></nav>
    <section id="vastu">
      <h1>{w["h1"]}<i> </i><span>{w["sub"]}</span></h1>
      <p class="rp-lead">{w["lead"]}</p>
      <details class="vp-box" id="vsPhoto"><summary>{w["ph"]}</summary><div><p>{w["ph1"]}</p>
        <label class="vp-con"><input type="checkbox" id="vsOk" autocomplete="off"><span>{w["con"]}</span></label>
        <label class="kn-btn vp-file off" id="vsFileL"><span>{w["file"]}</span><input type="file" id="vsFile" accept="image/*" disabled aria-label="{w["file"]}"></label><div id="vsPh" aria-live="polite"></div></div></details>
      <h2 id="vsMapH">{w["map"]}</h2><p>{w["map1"]}</p>
      <p><button type="button" class="kn-lk" id="vsComp">{w["comp"]}</button></p><p id="vsCompOut" class="kn-n" aria-live="polite"></p>
      <p class="vs-nn" aria-hidden="true">{w["up"]}</p><div id="vsMap" class="vs-map" role="group" aria-label="{w["map"]}"></div>
      <div id="vsPick"></div><p class="kn-n"><span id="vsN" aria-live="polite"></span> <button type="button" class="kn-lk" id="vsClear" hidden>{w["clear"]}</button></p>
      <fieldset class="kn-r" id="vsDoor"><legend>{w["door"]}</legend><div class="kn-g vs-four">{four}</div></fieldset><div class="kn-r" id="vsPart" hidden></div>
      <details class="vp-box" id="vsMore"><summary>{w["more"]}</summary><div>{sel("vs_shape", w["shape"], [(s[0], s[l + 1]) for s in SHAPES], l)}{sel("vs_slope", w["slope"], [(k, SL[k][l]) for k in ("N", "NE", "E", "SE", "S", "SW", "W", "NW")], l)}{sel("vs_head", w["head"], [(k, v[l]) for k, v in SIDES.items()], l)}
        <fieldset class="kn-r"><legend>{w["front"]}</legend><div class="vs-f">{"".join(f'<label><input type="checkbox" name="vsFront" value="{f[0]}" autocomplete="off">{f[l + 1]}</label>' for f in FRONT)}</div></fieldset></div></details>
      <p id="vsErr" class="kn-e" role="alert" hidden></p>
      <div class="gm-go"><button type="button" class="kn-btn" id="vsGo">{w["go"]}</button><p class="kn-n">{w["go1"]}</p></div>
      <div id="vsOut" hidden></div>
    </section>
    <section class="rp-s" id="disha"><h2>{w["tb"]}</h2>
      <table class="rp-tb"><thead><tr><th scope="col">{w["tb1"]}</th><th scope="col">{w["tb2"]}</th></tr></thead><tbody>{tb}</tbody></table><p class="rp-sm rp-note">{w["tb3"]}</p></section>
    <section class="rp-s" id="faq"><h2>{w["faq"]}</h2>{"".join(f"<details><summary>{q[l]}</summary><p>{a[l]}</p></details>" for q, a in FAQ)}</section>
    <section class="rp-s" id="more"><h2>{w["rel"]}</h2><ul class="rp-ls">{"".join(f'<li><a href="{href(f, l)}"><span><b>{a[l]}</b><small>{b[l]}</small></span><span>{("पढ़ें", "Read", "পড়ুন")[l] if k else free}</span></a></li>' for f, a, b, k in REL)}</ul></section>
    </main>'''
def build(l):
    d = ("", "en/", "bn/")[l]; s = rd(d + OLD); t, ds, u = W["title"][l], W["desc"][l], U + d + PG; brand = ("Jyotish Tark", "Jyotish Tark", "জ্যোতিষ তর্ক")[l]
    s = s.replace(OLD, PG) if l == 0 else s
    head, rest = s.split("</head>", 1)
    if l: head = head.replace(OLD, PG)
    head = re.sub(r"<title>.*?</title>", f"<title>{t} | {brand}</title>", head, count=1, flags=re.S)
    head = re.sub(r'(<meta name="description" content=")[^"]*', lambda m: m[1] + ds, head); head = re.sub(r'(<meta property="og:title" content=")[^"]*', lambda m: m[1] + t, head); head = re.sub(r'(<meta property="og:description" content=")[^"]*', lambda m: m[1] + ds, head)
    head = head.replace("og-prashna-", "og-vastu-").replace("jt-prashna.css?v=1", "jt-vastu.css?v=1")
    head = re.sub(r'\n[^\n]*(astronomy-engine|birth-chart-calculator|kp-engine|jt-ai-lite|jt-saar|jt-kp-ai|kp-prashna)[^\n]*', "", head)
    head = re.sub(r'(<script src="jt-site\.js[^\n]*)', lambda m: m[1] + '\n  <script src="vastu-engine.js?v=1" defer></script>\n  <script src="jt-vp.js?v=1" defer></script>\n  <script src="jt-vastu.js?v=1" defer></script>', head, count=1)
    hm = [("होम", U, "ज्योतिष कैलकुलेटर", U + "jyotish-calculators.html"), ("Home", U + "en/", "Astrology calculators", U + "en/jyotish-calculators.html"), ("হোম", U + "bn/", "জ্যোতিষ ক্যালকুলেটর", U + "bn/jyotish-calculators.html")][l]
    lg = ("hi-IN", "en-IN", "bn-IN")[l]
    ld = {"@context": "https://schema.org", "@graph": [
      {"@type": "BreadcrumbList", "itemListElement": [{"@type": "ListItem", "position": 1, "name": hm[0], "item": hm[1]}, {"@type": "ListItem", "position": 2, "name": hm[2], "item": hm[3]}, {"@type": "ListItem", "position": 3, "name": W["crumb"][l], "item": u}]},
      {"@type": "WebApplication", "name": W["h1"][l], "url": u, "description": ds, "applicationCategory": "LifestyleApplication", "operatingSystem": "Any", "inLanguage": lg, "isAccessibleForFree": True, "offers": {"@type": "Offer", "price": "0", "priceCurrency": "INR"}, "publisher": {"@id": U + "#organization"}},
      {"@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q[l], "acceptedAnswer": {"@type": "Answer", "text": a[l]}} for q, a in FAQ]}]}
    n = []
    def one(m): n.append(1); return '<script type="application/ld+json">' + json.dumps(ld, ensure_ascii=False) + "</script>" if len(n) == 1 else ""
    head = re.sub(r'<script type="application/ld\+json">.*?</script>', one, head, flags=re.S)
    assert n and "prashna" not in head, re.findall(r".{60}prashna.{40}", head)[:3]
    rest = re.sub(r"<main id=.*?</main>", lambda m: main(l), rest, count=1, flags=re.S)
    if l: rest = re.sub(r'((?:hreflang|data-lang|class="jt-lang)[^>]*href="[^"]*)prashna-kundali\.html', r"\1" + PG, rest)
    open(R + d + PG, "w", encoding="utf-8").write(head + "</head>" + rest); return rest
if __name__ == "__main__":
    for l in range(3):
        r = build(l); print(("hi", "en", "bn")[l], [x[:160] for x in re.findall(r'.{50}prashna.{60}', r)][:6], re.findall(r'<script[^>]*src="[^"]*"', r))
