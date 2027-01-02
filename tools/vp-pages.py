"""Builds vastu-calculator.html and hast-rekha.html in Hindi, English and Bengali: python3 tools/vp-pages.py
Header, footer and head come from prashna-kundali.html of the same language; the words of <main> are here. The room table comes from vastu-engine.js."""
import re, json, os, subprocess, html, datetime
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + "/"; U = "https://jyotishtark.in/"; OLD = "prashna-kundali.html"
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
 "ph1": ("घर का नक्शा ऊपर से, सीधा और रोशनी में खींचिए। एक बार में एक ही मंज़िल। नाम या पता लिखा हो तो ढक दीजिए। दिन में 2 फ़ोटो।", "Photograph the plan from above, straight and in good light, one floor at a time. Cover any name or address. 2 photos a day.", "নকশার ছবি উপর থেকে, সোজা ও আলোয় তুলুন। একবারে একটি তলা। নাম বা ঠিকানা থাকলে ঢেকে দিন। দিনে ২টি ছবি।"),
 "con": ("मैं <a href=\"terms-of-service.html#photo\" target=\"_blank\">नियम व शर्तों</a> से सहमत हूँ। फ़ोटो Google का AI पढ़ता है, और ज्योतिष तर्क उसे अपना सॉफ़्टवेयर सुधारने के लिए सहेजता है।", "I agree to the <a href=\"en/terms-of-service.html#photo\" target=\"_blank\">Terms and Conditions</a>. Google's AI reads the photo, and Jyotish Tark keeps it to improve its software.", "আমি <a href=\"en/terms-of-service.html#photo-bn\" target=\"_blank\">নিয়ম ও শর্তে</a> সম্মত। Google-এর AI ছবিটি পড়ে, আর জ্যোতিষ তর্ক নিজের সফটওয়্যার উন্নত করতে সেটি রাখে।"),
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
W2 = {
 "title": ("हस्त रेखा ज्ञान: मुफ़्त हाथ देखिए, चित्र या फ़ोटो से", "Palm Reading Online: Free, With Pictures or a Photo", "হস্তরেখা বিচার: বিনামূল্যে হাত দেখুন বাংলায়"),
 "desc": ("मुफ़्त हस्त रेखा: अपनी हथेली को चित्रों से मिलाइए और जानिए जीवन, मस्तक, हृदय और भाग्य रेखा क्या कहती हैं और किस उम्र में क्या। फ़ोटो दें तो रेखाएँ उसी पर दिखेंगी।", "Free palm reading: match your palm with simple pictures and see what the life, head, heart and fate lines say, and at what age. Add a photo and the lines are drawn on it.", "বিনামূল্যে হস্তরেখা: নিজের হাত ছবির সঙ্গে মিলিয়ে জানুন জীবন রেখা, মস্তক রেখা, হৃদয় রেখা ও ভাগ্য রেখা কী বলে, আর কোন বয়সে কী। ছবি দিলে রেখা তার উপরেই দেখা যাবে।"),
 "crumb": ("हस्त रेखा", "Palm reading", "হস্তরেখা"), "h1": ("हस्त रेखा", "Palm reading", "হস্তরেখা"),
 "sub": ("फ़ोटो दीजिए, रेखाएँ उसी पर दिखेंगी", "Give a photo, see your lines drawn on it", "ছবি দিন, রেখা তার উপরেই দেখুন"),
 "lead": ("हर रेखा का अर्थ, और किस उम्र में क्या। फ़ोटो के बिना भी चलता है।", "What each line means, and at what age. It also works without a photo.", "প্রতিটি রেখার অর্থ, আর কোন বয়সে কী। ছবি ছাড়াও চলে।"),
 "hand": ("आप किस हाथ से लिखते हैं?", "Which hand do you write with?", "আপনি কোন হাতে লেখেন?"), "l": ("बायाँ", "Left", "বাঁ"), "r": ("दायाँ", "Right", "ডান"),
 "hand1": ("यही मुख्य हाथ है: इससे आज और आगे का पढ़ा जाता है। दूसरा हाथ जन्म का स्वभाव बताता है।", "This is the main hand: it is read for now and for what comes. The other hand shows the nature you were born with.", "এটিই প্রধান হাত: এটি থেকে এখন ও সামনের কথা পড়া হয়। অন্য হাত জন্মগত স্বভাব বলে।"),
 "age": ("आपकी उम्र", "Your age", "আপনার বয়স"), "a": ("18 या ऊपर", "18 or over", "১৮ বা বেশি"), "m": ("18 से कम", "Under 18", "১৮-র কম"),
 "ph": ("अपने हाथ की फ़ोटो दीजिए", "Give a photo of your hand", "নিজের হাতের ছবি দিন"),
 "ph1": ("रेखाएँ आपकी अपनी फ़ोटो पर बनकर दिखेंगी।", "You will see the lines drawn on your own photo.", "রেখা আপনার নিজের ছবির উপরেই দেখা যাবে।"),
 "con": ("मैं <a href=\"terms-of-service.html#photo\" target=\"_blank\">नियम व शर्तों</a> से सहमत हूँ। फ़ोटो Google का AI पढ़ता है, और ज्योतिष तर्क उसे अपना सॉफ़्टवेयर सुधारने के लिए सहेजता है।", "I agree to the <a href=\"en/terms-of-service.html#photo\" target=\"_blank\">Terms and Conditions</a>. Google's AI reads the photo, and Jyotish Tark keeps it to improve its software.", "আমি <a href=\"en/terms-of-service.html#photo-bn\" target=\"_blank\">নিয়ম ও শর্তে</a> সম্মত। Google-এর AI ছবিটি পড়ে, আর জ্যোতিষ তর্ক নিজের সফটওয়্যার উন্নত করতে সেটি রাখে।"),
 "go": ("शुरू कीजिए", "Start", "শুরু করুন"),
 "tb": ("हाथ की मुख्य रेखाएँ", "The main lines of the hand", "হাতের প্রধান রেখা"), "tb1": ("रेखा", "Line", "রেখা"), "tb2": ("कहाँ है, क्या बताती है", "Where it is, what it is read for", "কোথায়, কী বলে"),
}
LINES = [(("हृदय रेखा", "Heart line", "হৃদয় রেখা"), ("उँगलियों के नीचे सबसे ऊपर की आड़ी रेखा। भावनाएँ और लगाव।", "The top line across, below the fingers. Feelings and attachment.", "আঙুলের নিচে সবচেয়ে উপরের আড়াআড়ি রেখা। অনুভূতি ও টান।")),
 (("मस्तक रेखा", "Head line", "মস্তক রেখা"), ("उसके नीचे, हथेली के बीच की रेखा। सोचने का ढंग।", "The line below it, in the middle of the palm. Way of thinking.", "তার নিচে, তালুর মাঝের রেখা। ভাবার ধরন।")),
 (("जीवन रेखा", "Life line", "জীবন রেখা"), ("अँगूठे के चारों ओर घूमती रेखा। ऊर्जा और रहने का ढंग।", "The line that curves around the thumb. Energy and way of living.", "বুড়ো আঙুলের চারপাশে ঘোরা রেখা। উদ্যম ও জীবনযাপন।")),
 (("भाग्य रेखा", "Fate line", "ভাগ্য রেখা"), ("मध्यमा की ओर जाती खड़ी रेखा। काम की दिशा।", "The upright line towards the middle finger. Direction of work.", "মধ্যমার দিকে খাড়া রেখা। কাজের দিক।")),
 (("सूर्य रेखा", "Sun line", "সূর্য রেখা"), ("अनामिका के नीचे की खड़ी रेखा। पहचान और अपनी शैली।", "The upright line under the ring finger. Recognition and personal style.", "অনামিকার নিচে খাড়া রেখা। স্বীকৃতি ও নিজস্ব ধরন।"))]
FAQ2 = [
 (("हाथ और कुंडली साथ पढ़ने से क्या फ़ायदा है?", "What is gained by reading hand and birth chart together?", "হাত ও কুণ্ডলী একসঙ্গে পড়লে কী লাভ?"), ("हाथ की रेखाएँ सालों का दायरा बताती हैं, कुंडली की दशा और गोचर महीने। जिस समय पर दोनों मिलते हैं, उसे आगे रखा जाता है। इसके लिए जन्म तिथि, समय और शहर चाहिए। नाम और पुरुष या महिला इसलिए पूछते हैं कि पढ़ने में आपको सही तरह से कहा जाए।", "The lines of the hand give a span of years, the periods and transits of the chart give months. The time on which both meet is put first. It needs the date, time and city of birth. We ask for your name and whether you are a man or a woman so that the reading speaks of you rightly.", "হাতের রেখা বছরের পরিসর বলে, কুণ্ডলীর দশা ও গোচর মাস। যে সময়ে দুটি মেলে, তাকে আগে রাখা হয়। এর জন্য জন্ম তারিখ, সময় ও শহর লাগে। নাম আর পুরুষ না মহিলা জিজ্ঞেস করা হয় যাতে পড়ার সময় ঠিকভাবে বলা হয়।")),
 (("क्या छोटी जीवन रेखा का मतलब कम उम्र है?", "Does a short life line mean a short life?", "ছোট জীবন রেখা মানে কি কম আয়ু?"), ("नहीं। जीवन रेखा की लंबाई से उम्र का पता नहीं चलता। परंपरा में इससे ऊर्जा और रहने का ढंग देखा जाता है।", "No. Its length says nothing about lifespan. By tradition it is read for energy and way of living.", "না। জীবন রেখার দৈর্ঘ্য থেকে আয়ু জানা যায় না। প্রথায় এতে উদ্যম ও জীবনযাপন দেখা হয়।")),
 (("कौन सा हाथ देखना चाहिए?", "Which hand should be read?", "কোন হাত দেখা উচিত?"), ("जिस हाथ से आप काम करते और लिखते हैं। दूसरा हाथ बाद में अलग से देख सकते हैं; दोनों में फ़र्क़ होना आम बात है।", "The one you work and write with. You can read the other one separately later; it is normal for them to differ.", "যে হাতে কাজ করেন ও লেখেন। অন্য হাত পরে আলাদা করে দেখতে পারেন; দুটিতে তফাত থাকা স্বাভাবিক।")),
 (("क्या हाथ से शादी या नौकरी का समय पता चलता है?", "Can a palm tell when I will marry or get a job?", "হাত দেখে কি বিয়ে বা চাকরির সময় জানা যায়?"), ("लगभग की उम्र, हाँ। परंपरा में हर रेखा पर उम्र की नाप होती है: भाग्य रेखा कलाई से ऊपर की ओर पढ़ी जाती है, मस्तक रेखा पर 30 और हृदय रेखा पर 45 साल। विवाह रेखा हृदय रेखा और छोटी उँगली के बीच कहाँ है, इससे रिश्ते का समय देखा जाता है। महीने तक का समय जन्म कुंडली से मिलता है।", "An approximate age, yes. By tradition every line carries a scale of ages: the fate line is read upwards from the wrist, with 30 at the head line and 45 at the heart line. Where the marriage line lies between the heart line and the little finger gives the time of a bond. For timing to the month a birth chart is used.", "আনুমানিক বয়স, হ্যাঁ। প্রথায় প্রতিটি রেখায় বয়সের মাপ থাকে: ভাগ্য রেখা কবজি থেকে উপরের দিকে পড়া হয়, মস্তক রেখায় ৩০ আর হৃদয় রেখায় ৪৫ বছর। বিবাহ রেখা হৃদয় রেখা ও কনিষ্ঠার মাঝে কোথায়, তা থেকে সম্পর্কের সময় দেখা হয়। মাস পর্যন্ত সময় জন্মকুণ্ডলী থেকে মেলে।")),
 (("भाग्य रेखा नहीं है, क्या यह बुरा है?", "I have no fate line. Is that bad?", "ভাগ্য রেখা নেই, এটা কি খারাপ?"), ("नहीं। बहुत से हाथों में यह साफ़ नहीं होती। परंपरा में इसे अपनी मेहनत से रास्ता चुनने की निशानी माना जाता है।", "No. In many hands it is not clear. By tradition it means a path chosen by one's own work.", "না। অনেক হাতেই এটি স্পষ্ট নয়। প্রথায় একে নিজের পরিশ্রমে পথ বাছার চিহ্ন ধরা হয়।")),
 (("क्या हस्त रेखा विज्ञान है?", "Is palmistry a science?", "হস্তরেখা কি বিজ্ঞান?"), ("यह एक पुरानी परंपरा है, सिद्ध विज्ञान नहीं। इसे अपने स्वभाव पर सोचने का एक ढंग मानिए, फ़ैसले इसके भरोसे मत कीजिए।", "It is an old tradition, not proven science. Take it as a way to reflect on yourself, not as a ground for decisions.", "এটি একটি পুরনো ঐতিহ্য, প্রমাণিত বিজ্ঞান নয়। একে নিজের স্বভাব নিয়ে ভাবার উপায় ধরুন, এর ভরসায় সিদ্ধান্ত নেবেন না।"))]
REL2 = [("kundali-form.html", ("मुफ़्त जन्म कुंडली", "Free birth chart", "বিনামূল্যে জন্মকুণ্ডলী"), ("दशा से समय जानिए", "Timing from your dasha", "দশা থেকে সময় জানুন"), 0), ("numerology.html", ("अंक ज्योतिष", "Numerology", "সংখ্যাতত্ত্ব"), ("मूलांक और भाग्यांक", "Birth and destiny numbers", "মূলাঙ্ক ও ভাগ্যাঙ্ক"), 0), ("tarot.html", ("टैरो रीडिंग", "Tarot reading", "ট্যারো রিডিং"), ("प्रश्न पूछें, कार्ड चुनें", "Ask a question, choose cards", "প্রশ্ন করুন, কার্ড বাছুন"), 0), ("vastu-calculator.html", ("वास्तु कैलकुलेटर", "Vastu calculator", "বাস্তু ক্যালকুলেটর"), ("घर में क्या ठीक है, क्या सुधारें", "What is good in your home, what to improve", "বাড়িতে কী ভালো, কী সংশোধন করবেন"), 0)]
def href(f, l):
    if l == 0: return f
    if l == 1: return "en/" + f
    return "bn/" + ("kundali.html" if f == "kundali-form.html" else f) if os.path.exists(R + "bn/" + ("kundali.html" if f == "kundali-form.html" else f)) else "en/" + f
def hero(k, nav, h1, sub, lead):
    return f'''<div class="vp-hero" data-nodark><picture><source media="(min-width:700px)" srcset="images/ui/{k}-hero.webp"><img src="images/ui/{k}-hero-m.webp" alt="" width="900" height="{1126 if k == "vastu" else 1284}" fetchpriority="high" data-nodark></picture><div>{nav}<h1>{h1}<i> </i><span>{sub}</span></h1><p class="rp-lead">{lead}</p></div></div>'''
def person(l, t):
    a = ("ज्योतिषी ज्ञानेंद्र सिंह तोमर", "Astrologer Gyanendra Singh Tomar", "জ্যোতিষী জ্ঞানেন্দ্র সিং তোমর")[l]; b = ("कॉल पर वे ख़ुद बात करते हैं, AI नहीं।", "On a call he speaks to you himself, not an AI.", "কলে তিনি নিজে কথা বলেন, AI নয়।")[l]; c = ("परामर्श का समय चुनिए", "Choose a time for a call", "পরামর্শের সময় বাছুন")[l]
    return f'''<section class="rp-s" id="baat"><div class="vp-who"><img src="images/ui/gyanendra-vastu.webp" alt="{a}" width="720" height="900" loading="lazy"><div><h2>{t}</h2><p><b>{a}</b><br>{b}</p><a class="kn-btn" href="{href("consultation.html", l)}">{c}</a></div></div></section>'''
def sel(i, label, opts, l): return f'<div class="kn-r"><label class="kn-l" for="{i}">{label}</label><select id="{i}" class="kn-i"><option value="">{W["dk"][l]}</option>' + "".join(f'<option value="{a}">{E(b)}</option>' for a, b in opts) + "</select></div>"
def main(l):
    w = {k: v[l] for k, v in W.items()}; h0 = [("https://jyotishtark.in/", "होम", "ज्योतिष कैलकुलेटर"), ("en/", "Home", "Astrology calculators"), ("bn/", "হোম", "জ্যোতিষ ক্যালকুলেটর")][l]; free = ("मुफ़्त", "Free", "বিনামূল্যে")[l]
    four = "".join(f'<label><input type="radio" name="vsDoor" value="{k}"><span>{v[l]}</span></label>' for k, v in SIDES.items())
    show = ["kitchen", "pooja", "master", "bedroom", "kids", "guest", "living", "dining", "study", "toilet", "bath", "stairs", "store", "water", "tank", "septic"]
    tb = "".join(f"<tr><td>{E(rooms[t][0][l])}</td><td>{E(', '.join(d[l][4:].capitalize() if l == 1 and d[l].startswith('the ') else d[l] for d in rooms[t][1]))}</td></tr>" for t in show)
    nav = f'''<nav class="rs-crumb" aria-label="{("Breadcrumb", "Breadcrumb", "পাতার পথ")[l]}"><a href="{h0[0]}">{h0[1]}</a> / <a href="{href("jyotish-calculators.html", l)}">{h0[2]}</a> / <span>{w["crumb"]}</span></nav>'''
    return f'''<main id="main" class="rp gm vp" data-no-en>
    {hero("vastu", nav, w["h1"], w["sub"], w["lead"])}
    <section id="vastu">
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
    {person(l, ("पूरे घर पर सीधी बात", "Talk over the whole home", "পুরো বাড়ি নিয়ে সরাসরি কথা")[l])}
    <section class="rp-s" id="faq"><h2>{w["faq"]}</h2>{"".join(f"<details><summary>{q[l]}</summary><p>{a[l]}</p></details>" for q, a in FAQ)}</section>
    <section class="rp-s" id="more"><h2>{w["rel"]}</h2><ul class="rp-ls">{"".join(f'<li><a href="{href(f, l)}"><span><b>{a[l]}</b><small>{b[l]}</small></span><span>{("पढ़ें", "Read", "পড়ুন")[l] if k else free}</span></a></li>' for f, a, b, k in REL)}</ul></section>
    </main>'''
def main2(l):
    w = {k: v[l] for k, v in W2.items()}; h0 = [("https://jyotishtark.in/", "होम", "ज्योतिष कैलकुलेटर"), ("en/", "Home", "Astrology calculators"), ("bn/", "হোম", "জ্যোতিষ ক্যালকুলেটর")][l]; free = ("मुफ़्त", "Free", "বিনামূল্যে")[l]
    nav = f'''<nav class="rs-crumb" aria-label="{("Breadcrumb", "Breadcrumb", "পাতার পথ")[l]}"><a href="{h0[0]}">{h0[1]}</a> / <a href="{href("jyotish-calculators.html", l)}">{h0[2]}</a> / <span>{w["crumb"]}</span></nav>'''
    return f'''<main id="main" class="rp gm vp" data-no-en>
    {hero("hast", nav, w["h1"], w["sub"], w["lead"])}
    <section id="haath">
      <div id="hrStart" class="kn-f">
        <div id="hrWho"></div>
        <fieldset class="kn-r"><legend>{w["hand"]}</legend><div class="kn-g two"><label><input type="radio" name="hrHand" value="left" autocomplete="off"><span>{w["l"]}</span></label><label><input type="radio" name="hrHand" value="right" checked autocomplete="off"><span>{w["r"]}</span></label></div><p class="kn-n">{w["hand1"]}</p></fieldset>
        <fieldset class="kn-r"><legend>{w["age"]}</legend><div class="kn-g two"><label><input type="radio" name="hrAge" value="a" autocomplete="off"><span>{w["a"]}</span></label><label><input type="radio" name="hrAge" value="m" autocomplete="off"><span>{w["m"]}</span></label></div></fieldset>
        <div class="hr-ph" id="hrPhoto" hidden><h2>{w["ph"]}</h2><div><p>{w["ph1"]}</p>
          <label class="vp-con"><input type="checkbox" id="vsOk" autocomplete="off"><span>{w["con"]}</span></label>
          <label class="kn-btn vp-file off" id="vsFileL"><span>{W["file"][l]}</span><input type="file" id="vsFile" accept="image/*" disabled aria-label="{W["file"][l]}"></label><div id="vsPh" aria-live="polite"></div><div id="hrShots"></div></div></div>
        <p id="hrErr" class="kn-e" role="alert" hidden></p>
        <div class="gm-go"><button type="button" class="kn-btn" id="hrGo" data-b="{("बिना फ़ोटो, चित्रों से मिलाइए", "No photo, match with pictures", "ছবি ছাড়া, আঁকা ছবির সঙ্গে মেলান")[l]}">{w["go"]}</button><p class="kn-n">{W["go1"][l]}</p></div>
      </div>
      <div id="hrStep" hidden></div>
      <div id="hrOut" hidden></div>
    </section>
    <section class="rp-s" id="rekha"><h2>{w["tb"]}</h2><table class="rp-tb"><thead><tr><th scope="col">{w["tb1"]}</th><th scope="col">{w["tb2"]}</th></tr></thead><tbody>{"".join(f"<tr><td>{a[l]}</td><td>{b[l]}</td></tr>" for a, b in LINES)}</tbody></table></section>
    {person(l, ("समय और बड़े फ़ैसलों पर सीधी बात", "For timing and big decisions, talk", "সময় ও বড় সিদ্ধান্ত নিয়ে সরাসরি কথা")[l])}
    <section class="rp-s" id="faq"><h2>{W["faq"][l]}</h2>{"".join(f"<details><summary>{q[l]}</summary><p>{a[l]}</p></details>" for q, a in FAQ2)}</section>
    <section class="rp-s" id="more"><h2>{W["rel"][l]}</h2><ul class="rp-ls">{"".join(f'<li><a href="{href(f, l)}"><span><b>{a[l]}</b><small>{b[l]}</small></span><span>{free}</span></a></li>' for f, a, b, k in REL2)}</ul></section>
    </main>'''
PAGES = [("vastu-calculator.html", W, main, FAQ, "vastu", "vastu-engine.js?v=2", "jt-vastu.js?v=5", "jt-vastu-report.js?v=2"), ("hast-rekha.html", W2, main2, FAQ2, "hast", "palm-engine.js?v=7", "jt-hast.js?v=14", "jt-hast-report.js?v=10")]
def build(l, PG, W, main, FAQ, og, eng, js, rep):
    d = ("", "en/", "bn/")[l]; s = rd(d + OLD); t, ds, u = W["title"][l], W["desc"][l], U + d + PG; brand = ("Jyotish Tark", "Jyotish Tark", "জ্যোতিষ তর্ক")[l]
    s = s.replace(OLD, PG) if l == 0 else s
    head, rest = s.split("</head>", 1)
    if l: head = head.replace(OLD, PG)
    head = re.sub(r"<title>.*?</title>", f"<title>{t} | {brand}</title>", head, count=1, flags=re.S)
    head = re.sub(r'(<meta name="description" content=")[^"]*', lambda m: m[1] + ds, head); head = re.sub(r'(<meta property="og:title" content=")[^"]*', lambda m: m[1] + t, head); head = re.sub(r'(<meta property="og:description" content=")[^"]*', lambda m: m[1] + ds, head)
    head = re.sub(r"og-prashna-(\w+)\.png", r"og-" + og + r"-\1.jpg", head).replace("jt-prashna.css?v=1", "jt-vastu.css?v=16")
    head = re.sub(r'\n[^\n]*(astronomy-engine|birth-chart-calculator|kp-engine|jt-ai-lite|jt-saar|jt-kp-ai|kp-prashna)[^\n]*', "", head)
    head = re.sub(r'(<script src="jt-site\.js[^\n]*)', lambda m: m[1] + '\n  <script src="' + eng + '" defer></script>\n  <script src="jt-vp.js?v=6" defer></script>\n  <script src="jt-promo.js?v=11" defer></script>\n  <script src="jt-checkout.js?v=58" defer></script>\n  <script src="jt-vpr.js?v=6" defer></script>\n  ' + "\n  ".join('<script src="%s" defer></script>' % x for x in ([rep, js] if og == "vastu" else ["palm-signs.js?v=4", "jt-jod.js?v=4", "jt-zoom.js?v=1", "jt-palm-map.js?v=6", "jt-palm-cam.js?v=3", "jt-photo-edit.js?v=1", "jt-palm-shots.js?v=12", "jt-palm-adv.js?v=5", js, rep, "jt-jod-report.js?v=6"])) + '', head, count=1)
    if l == 1: head = re.sub(r'\n[^\n]*jt-promo\.js[^\n]*', '', head)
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
    for p in PAGES:
        for l in range(3): build(l, *p); print(p[0], ("hi", "en", "bn")[l])
