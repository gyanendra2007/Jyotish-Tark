/* Jyotish Tark — Vastu rules. The verdict of every room, door and plot is decided here, never by the AI: the same house always gets the same answer.
   Room places: the sixteen-chamber plan (Brihad Vastumala, verses 150-155), Brihat Samhita 53, Mayamata 27 and 29, and the list for today's homes in the
   appendix of Brihad Vastumala. What none of them has (septic tank, parking, kitchen as second choice) carries m:1 = a practice of today, and is called that.
   Old verses threaten death and ruin for a wrong place; those results are left out on purpose: here a place is "good", "ok" or "fix". */
(function () {
  "use strict";
  var D = ["N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE", "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW"];
  var DN = { N: ["उत्तर", "north", "উত্তর"], NNE: ["उत्तर और ईशान के बीच", "north-northeast", "উত্তর ও ঈশানের মাঝে"], NE: ["ईशान (उत्तर-पूर्व)", "northeast", "ঈশান (উত্তর-পূর্ব)"], ENE: ["ईशान और पूर्व के बीच", "east-northeast", "ঈশান ও পূর্বের মাঝে"],
    E: ["पूर्व", "east", "পূর্ব"], ESE: ["पूर्व और आग्नेय के बीच", "east-southeast", "পূর্ব ও অগ্নির মাঝে"], SE: ["आग्नेय (दक्षिण-पूर्व)", "southeast", "অগ্নি (দক্ষিণ-পূর্ব)"], SSE: ["आग्नेय और दक्षिण के बीच", "south-southeast", "অগ্নি ও দক্ষিণের মাঝে"],
    S: ["दक्षिण", "south", "দক্ষিণ"], SSW: ["दक्षिण और नैऋत्य के बीच", "south-southwest", "দক্ষিণ ও নৈঋতের মাঝে"], SW: ["नैऋत्य (दक्षिण-पश्चिम)", "southwest", "নৈঋত (দক্ষিণ-পশ্চিম)"], WSW: ["नैऋत्य और पश्चिम के बीच", "west-southwest", "নৈঋত ও পশ্চিমের মাঝে"],
    W: ["पश्चिम", "west", "পশ্চিম"], WNW: ["पश्चिम और वायव्य के बीच", "west-northwest", "পশ্চিম ও বায়ুর মাঝে"], NW: ["वायव्य (उत्तर-पश्चिम)", "northwest", "বায়ু (উত্তর-পশ্চিম)"], NNW: ["वायव्य और उत्तर के बीच", "north-northwest", "বায়ু ও উত্তরের মাঝে"],
    C: ["बीच का हिस्सा (ब्रह्मस्थान)", "the centre (Brahmasthan)", "মাঝখান (ব্রহ্মস্থান)"] };
  // n: names hi/en/bn; g good, f needs a change, the rest is "ok"; w: how much it matters (3 first); b: the best places said to the visitor; m: directions known only from today's practice
  var R = {
    kitchen:   { n: ["रसोई", "kitchen", "রান্নাঘর"], g: "SE ESE SSE", f: "NE NNE N SW C", w: 3, b: "SE", m: "NW", y: ["आग्नेय अग्नि की दिशा है", "the southeast is the direction of fire", "অগ্নি কোণ আগুনের দিক"] },
    pooja:     { n: ["मंदिर / पूजा", "prayer room", "ঠাকুরঘর"], g: "NE N E NNE ENE", f: "S SW SSW", w: 2, b: "NE", y: ["ईशान देवताओं की दिशा है", "the northeast is the direction of the gods", "ঈশান দেবতাদের দিক"] },
    master:    { n: ["मुख्य शयनकक्ष", "main bedroom", "প্রধান শোবার ঘর"], g: "S SW SSW", f: "NE C", w: 2, b: "SW S", m: "SE", y: ["दक्षिण और नैऋत्य ठहराव की दिशाएँ हैं", "the south and southwest stand for steadiness", "দক্ষিণ ও নৈঋত স্থিরতার দিক"] },
    bedroom:   { n: ["शयनकक्ष", "bedroom", "শোবার ঘর"], g: "S SW SSW W NW", f: "C", w: 1, b: "S W NW", y: ["दक्षिण और पश्चिम का हिस्सा आराम के लिए माना गया है", "the south and west are meant for rest", "দক্ষিণ ও পশ্চিম বিশ্রামের জন্য"] },
    kids:      { n: ["बच्चों का कमरा", "children's room", "বাচ্চাদের ঘর"], g: "NE NW E WSW W NNE ENE", f: "C", w: 1, b: "NE NW W", y: ["ईशान सीखने की और वायव्य आगे बढ़ने की दिशा है", "the northeast stands for learning, the northwest for movement", "ঈশান শেখার, বায়ু এগোনোর দিক"] },
    guest:     { n: ["अतिथि कक्ष", "guest room", "অতিথি ঘর"], g: "NW WNW NNW", f: "SW C", w: 1, b: "NW", y: ["वायव्य आने-जाने की दिशा है, और नैऋत्य घर के मुखिया की", "the northwest is the direction of coming and going; the southwest belongs to the head of the family", "বায়ু আসা-যাওয়ার দিক, নৈঋত গৃহকর্তার"] },
    toilet:    { n: ["शौचालय", "toilet", "শৌচাগার"], g: "SSW NW WNW", f: "NE NNE ENE N E C SE", w: 3, b: "SSW NW", m: "SE", y: ["दक्षिण-नैऋत्य के बीच का भाग विसर्जन के लिए बताया गया है", "the part between south and southwest is the one named for it", "দক্ষিণ ও নৈঋতের মাঝের অংশ এর জন্য বলা হয়েছে"] },
    bath:      { n: ["स्नानघर (बिना शौचालय)", "bathroom without a toilet", "স্নানঘর (শৌচাগার ছাড়া)"], g: "E ENE NE N", f: "C SW", w: 1, b: "E", y: ["पूर्व सूर्य और जल की दिशा है", "the east is the direction of sun and water", "পূর্ব সূর্য ও জলের দিক"] },
    dining:    { n: ["भोजन कक्ष", "dining room", "খাবার ঘর"], g: "W E SE SSE ESE", f: "", w: 1, b: "W", y: ["पश्चिम भोजन की जगह बताई गई है", "the west is the place named for meals", "পশ্চিম খাওয়ার জায়গা"] },
    living:    { n: ["बैठक", "living room", "বসার ঘর"], g: "N NE E NW NNE ENE", f: "", w: 1, b: "N NE E", y: ["उत्तर और पूर्व खुलेपन और रोशनी की दिशाएँ हैं", "the north and east stand for openness and light", "উত্তর ও পূর্ব আলো আর খোলামেলার দিক"] },
    study:     { n: ["पढ़ाई का कमरा", "study", "পড়ার ঘর"], g: "WSW E ESE NE W", f: "", w: 1, b: "WSW E", y: ["नैऋत्य और पश्चिम के बीच का भाग अध्ययन के लिए बताया गया है", "the part between southwest and west is named for study", "নৈঋত ও পশ্চিমের মাঝের অংশ পড়ার জন্য"] },
    store:     { n: ["भंडार / स्टोर", "store room", "ভাঁড়ার"], g: "SW S SSW NW ENE", f: "C NE", w: 1, b: "SW NW", y: ["भारी सामान नैऋत्य में और अनाज वायव्य में रखा जाता है", "heavy things go in the southwest, grain in the northwest", "ভারী জিনিস নৈঋতে, শস্য বায়ুতে"] },
    locker:    { n: ["तिजोरी", "locker", "সিন্দুক"], g: "N NW", f: "SE C", w: 1, b: "N", m: "SE", y: ["उत्तर धन की दिशा है", "the north is the direction of wealth", "উত্তর ধনের দিক"] },
    stairs:    { n: ["सीढ़ियाँ", "staircase", "সিঁড়ি"], g: "S SW NW SSW", f: "NE C", w: 2, b: "S SW", y: ["सीढ़ी भारी होती है, उसे दक्षिण-पश्चिम की ओर रखा जाता है", "stairs are heavy and belong to the south-west side", "সিঁড়ি ভারী, তাই দক্ষিণ-পশ্চিমে রাখা হয়"] },
    water:     { n: ["बोरिंग / कुआँ / ज़मीन की टंकी", "well, borewell or underground tank", "কুয়ো / বোরিং / মাটির নিচের ট্যাঙ্ক"], g: "NE N E NNE ENE", f: "SE SW NW C SSE SSW WSW WNW", w: 2, b: "NE N E", y: ["ईशान जल की दिशा है; आग्नेय, नैऋत्य और वायव्य में कुआँ मना किया गया है", "the northeast is the direction of water; the three other corners are ruled out for a well", "ঈশান জলের দিক; বাকি তিন কোণে কুয়ো নিষেধ"] },
    tank:      { n: ["छत की पानी की टंकी", "overhead water tank", "ছাদের জলের ট্যাঙ্ক"], g: "SW W WSW SSW", f: "NE C SE", w: 1, b: "SW", m: "SE W", y: ["नैऋत्य घर का सबसे ऊँचा और भारी कोना होना चाहिए", "the southwest should be the highest and heaviest corner", "নৈঋত বাড়ির সবচেয়ে উঁচু ও ভারী কোণ হওয়া উচিত"] },
    electric:  { n: ["मीटर / इन्वर्टर", "meter or inverter", "মিটার / ইনভার্টার"], g: "SE ESE SSE", f: "NE C", w: 1, b: "SE", y: ["आग्नेय अग्नि और बिजली की दिशा है", "the southeast is the direction of fire and electricity", "অগ্নি কোণ আগুন ও বিদ্যুতের দিক"] },
    septic:    { n: ["सेप्टिक टैंक", "septic tank", "সেপটিক ট্যাঙ্ক"], g: "WNW NW NNW", f: "NE SW SE C E N", w: 2, b: "WNW NW", m: "*", y: ["यह आज की प्रचलित मान्यता है, पुराने ग्रंथों में इसका नियम नहीं है", "this is a practice of today; the old texts have no rule for it", "এটি আজকের প্রচলিত ধারণা, পুরনো গ্রন্থে নিয়ম নেই"] },
    parking:   { n: ["गाड़ी की जगह", "parking", "গাড়ি রাখার জায়গা"], g: "NW SE", f: "NE C", w: 1, b: "NW SE", m: "*", y: ["यह आज की प्रचलित मान्यता है, पुराने ग्रंथों में इसका नियम नहीं है", "this is a practice of today; the old texts have no rule for it", "এটি আজকের প্রচলিত ধারণা, পুরনো গ্রন্থে নিয়ম নেই"] },
    basement:  { n: ["तहखाना", "basement", "বেসমেন্ট"], g: "N E NE NNE ENE", f: "SW S C", w: 2, b: "N E", y: ["उत्तर और पूर्व का भाग नीचा रखा जाता है", "the north and east are kept lower", "উত্তর ও পূর্ব দিক নিচু রাখা হয়"] },
    balcony:   { n: ["बालकनी / बरामदा", "balcony or veranda", "বারান্দা"], g: "N E NE NNE ENE", f: "", w: 1, b: "N E", y: ["उत्तर और पूर्व खुले रखे जाते हैं", "the north and east are kept open", "উত্তর ও পূর্ব খোলা রাখা হয়"] },
    open:      { n: ["खुली जगह / आँगन", "open space or courtyard", "খোলা জায়গা / উঠোন"], g: "C E N NE ENE NNE", f: "", w: 1, b: "C E N", y: ["घर का बीच खुला, साफ़ और हवादार रखा जाता है", "the centre of a house is kept open, clean and airy", "বাড়ির মাঝখান খোলা, পরিষ্কার ও হাওয়াদার রাখা হয়"] }
  };
  // what can be done without breaking a wall: [hi, en, bn]
  var U = {
    kitchen: ["चूल्हा रसोई के आग्नेय कोने में रखें और खाना बनाते समय मुख पूर्व की ओर हो। सिंक और चूल्हे के बीच थोड़ी दूरी रखें।", "Keep the stove in the southeast corner of the kitchen and face east while cooking. Leave some space between sink and stove.", "রান্নাঘরের অগ্নি কোণে উনুন রাখুন, রান্নার সময় মুখ পূর্ব দিকে। সিঙ্ক আর উনুনের মাঝে কিছুটা দূরত্ব রাখুন।"],
    pooja: ["घर के ईशान, उत्तर या पूर्व भाग में एक साफ़ शेल्फ़ पर पूजा की जगह बना लें। सीढ़ी के नीचे और शौचालय की दीवार से सटाकर न रखें।", "Make a small, clean shelf for prayer in the northeast, north or east part of the home. Not under the stairs and not against a toilet wall.", "বাড়ির ঈশান, উত্তর বা পূর্ব অংশে পরিষ্কার তাকে পূজার জায়গা করুন। সিঁড়ির নিচে বা শৌচাগারের দেওয়ালে নয়।"],
    master: ["अगर कोई और कमरा दक्षिण या नैऋत्य में है तो मुखिया उसमें सोएँ। न हो तो पलंग इसी कमरे की दक्षिण या पश्चिम दीवार की ओर रखें, सिर दक्षिण या पूर्व की ओर।", "If another room lies in the south or southwest, let the head of the family sleep there. If not, place the bed towards the south or west wall of this room, head to the south or east.", "দক্ষিণ বা নৈঋতে অন্য ঘর থাকলে গৃহকর্তা সেখানে ঘুমান। না থাকলে এই ঘরের দক্ষিণ বা পশ্চিম দেওয়ালের দিকে খাট রাখুন, মাথা দক্ষিণ বা পূর্বে।"],
    bedroom: ["बीच के हिस्से में पलंग और भारी सामान कम रखें, और सिर दक्षिण या पूर्व की ओर करके सोएँ।", "Keep the bed and heavy things away from the very centre, and sleep with the head to the south or east.", "ঠিক মাঝখানে খাট ও ভারী জিনিস কম রাখুন, মাথা দক্ষিণ বা পূর্বে রেখে ঘুমান।"],
    kids: ["पढ़ने की मेज़ ऐसी रखें कि मुख पूर्व या उत्तर की ओर हो।", "Place the desk so that the child faces east or north.", "পড়ার টেবিল এমন রাখুন যাতে মুখ পূর্ব বা উত্তরে থাকে।"],
    guest: ["मेहमानों को वायव्य वाला कमरा दें और नैऋत्य वाला कमरा घर के बड़ों के लिए रखें।", "Give guests the northwest room and keep the southwest one for the elders of the home.", "অতিথিদের বায়ু কোণের ঘর দিন, নৈঋতের ঘর বাড়ির বড়দের জন্য রাখুন।"],
    toilet: ["दरवाज़ा और ढक्कन बंद रखें, जगह सूखी, साफ़ और हवादार रखें। घर में दूसरा शौचालय हो तो यह वाला कम और दूसरा ज़्यादा इस्तेमाल करें। घर दोबारा बनवाएँ तभी जगह बदलने की सोचें।", "Keep door and lid closed, and the place dry, clean and aired. If there is a second toilet, use this one less and the other one more. Think of moving it only when the home is rebuilt anyway.", "দরজা ও ঢাকনা বন্ধ রাখুন, জায়গা শুকনো, পরিষ্কার ও হাওয়াদার রাখুন। দ্বিতীয় শৌচাগার থাকলে এটি কম, অন্যটি বেশি ব্যবহার করুন। বাড়ি নতুন করে গড়লে তবেই সরানোর কথা ভাবুন।"],
    bath: ["पानी जमा न होने दें और नल का रिसाव तुरंत ठीक करवाएँ।", "Do not let water stand, and repair a leaking tap at once.", "জল জমতে দেবেন না, কল চুঁইলে সঙ্গে সঙ্গে সারান।"],
    store: ["भारी सामान नैऋत्य या दक्षिण की ओर ले जाएँ और इस हिस्से को हल्का और साफ़ रखें।", "Move heavy things to the southwest or south and keep this part light and clean.", "ভারী জিনিস নৈঋত বা দক্ষিণে সরান, এই অংশ হালকা ও পরিষ্কার রাখুন।"],
    locker: ["तिजोरी को दक्षिण दीवार से लगाकर ऐसे रखें कि वह उत्तर की ओर खुले।", "Put the locker against a south wall so that it opens towards the north.", "সিন্দুক দক্ষিণ দেওয়ালে এমনভাবে রাখুন যাতে উত্তর দিকে খোলে।"],
    stairs: ["सीढ़ी के नीचे मंदिर, रसोई या शौचालय न बनाएँ, वहाँ रोशनी रखें और कबाड़ जमा न करें।", "No shrine, kitchen or toilet under the stairs; keep that spot lit and free of junk.", "সিঁড়ির নিচে ঠাকুরঘর, রান্নাঘর বা শৌচাগার নয়; আলো রাখুন, আবর্জনা জমাবেন না।"],
    water: ["पुराना बोरिंग बंद करवाना ज़रूरी नहीं। उसे ढककर और साफ़ रखें; नया बोरिंग या टंकी बने तो ईशान, उत्तर या पूर्व में बनवाएँ।", "There is no need to close an old borewell. Keep it covered and clean; make a new one in the northeast, north or east.", "পুরনো বোরিং বন্ধ করার দরকার নেই। ঢেকে ও পরিষ্কার রাখুন; নতুন করলে ঈশান, উত্তর বা পূর্বে করুন।"],
    tank: ["अगली बार टंकी बदलें तो छत के नैऋत्य भाग में रखवाएँ। तब तक रिसाव न होने दें।", "When the tank is next replaced, have it put on the southwest part of the roof. Until then see that it does not leak.", "পরের বার ট্যাঙ্ক বদলালে ছাদের নৈঋত অংশে বসান। ততদিন যেন না চুঁইয়ে।"],
    electric: ["बिजली का काम मिस्त्री से ही करवाएँ। इन्वर्टर हल्का हो तो उसे आग्नेय की ओर रख सकते हैं।", "Leave electrical work to an electrician. A movable inverter can go to the southeast side.", "বিদ্যুতের কাজ মিস্ত্রিকে দিয়েই করান। ইনভার্টার সরানো গেলে অগ্নি কোণে রাখুন।"],
    septic: ["चल रहे टैंक को तोड़ने की ज़रूरत नहीं। समय पर सफ़ाई करवाएँ और ढक्कन ठीक रखें।", "A working tank need not be broken. Have it cleaned in time and keep the cover sound.", "চালু ট্যাঙ্ক ভাঙার দরকার নেই। সময়মতো পরিষ্কার করান, ঢাকনা ঠিক রাখুন।"],
    parking: ["ईशान में भारी गाड़ी की जगह हल्का सामान या पौधे रखें, और उस कोने को साफ़ रखें।", "Keep light things or plants in the northeast instead of a heavy vehicle, and keep that corner clean.", "ঈশানে ভারী গাড়ির বদলে হালকা জিনিস বা গাছ রাখুন, কোণটি পরিষ্কার রাখুন।"],
    basement: ["इसमें सीलन न आने दें, रोशनी और हवा रखें, और इसे सोने के कमरे की तरह इस्तेमाल न करें।", "Keep it free of damp, lit and aired, and do not use it as a bedroom.", "স্যাঁতসেঁতে হতে দেবেন না, আলো-হাওয়া রাখুন, শোবার ঘর হিসেবে ব্যবহার করবেন না।"],
    door: ["दरवाज़े की जगह बदलना ज़रूरी नहीं। चौखट साफ़ रखें, अच्छी रोशनी दें, दरवाज़ा पूरा और बिना आवाज़ के खुले, और सामने कबाड़ या जूते न हों।", "There is no need to move the door. Keep the frame clean and well lit, let it open fully and without noise, and keep shoes and junk away from it.", "দরজা সরানোর দরকার নেই। চৌকাঠ পরিষ্কার ও আলোকিত রাখুন, দরজা পুরো ও নিঃশব্দে খুলুক, সামনে জুতো বা আবর্জনা নয়।"]
  };
  // the 32 parts of the outer wall, counted clockwise: east from the NE corner, south from the SE, west from the SW, north from the NW corner
  var DOOR = { E: [0, 1, 2, 2, 0, 0, 0, 0], S: [0, 0, 0, 2, 0, 0, 0, 0], W: [0, 0, 0, 2, 2, 0, 0, 0], N: [0, 0, 2, 2, 2, 0, 0, 0] };
  var CORNER = { E: ["NE", "SE"], S: ["SE", "SW"], W: ["SW", "NW"], N: ["NW", "NE"] };
  var li = function (l) { return l === "en" ? 1 : l === "bn" ? 2 : 0; };
  function inl(s, d) { return (" " + s + " ").indexOf(" " + d + " ") >= 0; }
  function cls(room, dir) { var r = R[room]; if (!r || !DN[dir]) return ""; return inl(r.g, dir) ? "good" : inl(r.f, dir) ? "fix" : "ok"; }
  // direction of a point inside the house: x, y from 0 to 1 (y grows downwards), north = how many degrees clockwise the "up" of the picture is turned from north
  function dirOf(x, y, up) {
    var dx = x - 0.5, dy = y - 0.5; if (Math.abs(dx) < 1 / 6 && Math.abs(dy) < 1 / 6) return "C";
    var a = Math.atan2(dx, -dy) * 180 / Math.PI + (up || 0); a = ((a % 360) + 360) % 360; return D[Math.round(a / 22.5) % 16];
  }
  function cell(d) { return d === "C" ? 4 : { N: 1, NE: 2, E: 5, SE: 8, S: 7, SW: 6, W: 3, NW: 0, NNE: 1, ENE: 2, ESE: 5, SSE: 8, SSW: 7, WSW: 6, WNW: 3, NNW: 0 }[d]; }
  // plan: { rooms:[{t, dir}] or [{t,x,y}] + up, door:{side:"E", at:0..1 (clockwise from the first corner)}, shape, ext, cut, slope, head, front:[...] }
  function judge(plan, lang) {
    var L = li(lang), out = { rooms: [], other: [], good: 0, ok: 0, fix: 0 };
    (plan.rooms || []).slice(0, 30).forEach(function (r) {
      var d = r.dir && DN[r.dir] ? r.dir : typeof r.x === "number" ? dirOf(r.x, r.y, plan.up) : "", q = R[r.t]; if (!q || !d) return;
      var v = cls(r.t, d), m = q.m === "*" || inl(q.m || "", d);
      out[v]++; out.rooms.push({ t: r.t, name: q.n[L], dir: d, where: DN[d][L], cell: cell(d), v: v, w: q.w, why: q.y[L], best: q.b.split(" ").map(function (z) { return DN[z][L]; }), today: m, todo: v === "fix" || v === "ok" && q.w > 1 ? (U[r.t] || [])[L] || "" : "" });
    });
    var T = function (v, t, todo, k) { out[v]++; out.other.push({ v: v, t: t, todo: todo || "", k: k }); };
    var dr = plan.door;
    if (dr && DOOR[dr.side]) {
      var sd = DN[dr.side][L];
      if (typeof dr.at === "number") {
        var i = Math.max(0, Math.min(7, Math.floor(dr.at * 8))), s = DOOR[dr.side][i], c0 = DN[CORNER[dr.side][0]][L], best = DOOR[dr.side].map(function (x, k) { return x === 2 ? k + 1 : 0; }).filter(Boolean);
        out.pada = { side: dr.side, n: i + 1, v: s === 2 ? "good" : "ok", best: best };
        T(s === 2 ? "good" : "ok", [sd + " की दीवार को " + c0 + " की ओर से आठ बराबर भागों में बाँटें तो मुख्य द्वार भाग " + (i + 1) + " में है। " + (s === 2 ? "यह इस दीवार का सबसे अच्छा माना गया स्थान है।" : "इस दीवार में सबसे अच्छे भाग " + best.join(", ") + " माने गए हैं; यह साधारण स्थान है।"),
          "Divide the " + sd + " wall into eight equal parts from the " + c0 + " corner: the main door is in part " + (i + 1) + ". " + (s === 2 ? "This is among the best places on this wall." : "The best parts of this wall are " + best.join(", ") + "; this one is ordinary."),
          sd + " দেওয়ালকে " + c0 + " কোণ থেকে আট সমান ভাগ করলে প্রধান দরজা " + (i + 1) + " নম্বর ভাগে। " + (s === 2 ? "এই দেওয়ালের সেরা জায়গাগুলির একটি।" : "এই দেওয়ালের সেরা ভাগ " + best.join(", ") + "; এটি সাধারণ জায়গা।")][L], s === 2 ? "" : U.door[L], "door");
      } else T("ok", [sd + " मुखी द्वार अपने आप में अच्छा या बुरा नहीं होता; चारों दिशाओं की दीवार में अच्छे स्थान होते हैं। ठीक जगह बताने के लिए यह देखना होगा कि द्वार दीवार के किस हिस्से में है।", "A " + sd + "-facing door is neither good nor bad by itself: every wall has good places. To say more, one has to know in which part of the wall it stands.", sd + "মুখী দরজা নিজে ভালো বা খারাপ নয়; চার দেওয়ালেই ভালো জায়গা আছে। দেওয়ালের কোন অংশে দরজা, তা জানতে হবে।"][L], "", "door");
    }
    var SH = { rect: ["good", ["आयताकार भूखंड शुभ माना गया है।", "A rectangular plot is counted as good.", "আয়তাকার জমি শুভ।"]], square: ["good", ["चौकोर भूखंड शुभ माना गया है।", "A square plot is counted as good.", "চৌকো জমি শুভ।"]], gomukh: ["good", ["गोमुख भूखंड (आगे पतला, पीछे चौड़ा) घर के लिए शुभ माना गया है।", "A plot narrow in front and wide behind (gomukh) is counted as good for a home.", "গোমুখ জমি (সামনে সরু, পিছনে চওড়া) বাড়ির জন্য শুভ।"]],
      singhmukh: ["ok", ["सिंहमुख भूखंड (आगे चौड़ा, पीछे पतला) दुकान या दफ़्तर के लिए अच्छा माना गया है, घर के लिए साधारण।", "A plot wide in front and narrow behind (singhmukh) is good for a shop or office, ordinary for a home.", "সিংহমুখ জমি (সামনে চওড়া, পিছনে সরু) দোকান বা অফিসের জন্য ভালো, বাড়ির জন্য সাধারণ।"]],
      triangle: ["fix", ["त्रिकोण भूखंड घर के लिए अच्छा नहीं माना गया।", "A triangular plot is not counted as good for a home.", "ত্রিকোণ জমি বাড়ির জন্য ভালো নয়।"], ["घर का निर्माण भूखंड के भीतर आयत बनाकर करें, बचे कोनों में पौधे लगाएँ।", "Build the house as a rectangle inside the plot and plant the left-over corners.", "জমির ভিতরে আয়তাকারে বাড়ি করুন, বাকি কোণে গাছ লাগান।"]],
      odd: ["fix", ["टेढ़ा-मेढ़ा भूखंड अच्छा नहीं माना गया।", "An irregular plot is not counted as good.", "এবড়োখেবড়ো আকারের জমি ভালো নয়।"], ["रहने का हिस्सा आयताकार रखें।", "Keep the part you live in rectangular.", "থাকার অংশ আয়তাকার রাখুন।"]] };
    if (SH[plan.shape]) T(SH[plan.shape][0], SH[plan.shape][1][L], (SH[plan.shape][2] || [])[L], "shape");
    if (DN[plan.ext]) T(/^(N|E|NE|NNE|ENE)$/.test(plan.ext) ? "good" : "ok", [DN[plan.ext][0] + " में बढ़ा हुआ भाग " + (/^(N|E|NE|NNE|ENE)$/.test(plan.ext) ? "शुभ माना गया है।" : "साधारण है; उत्तर, पूर्व या ईशान का बढ़ाव अच्छा माना गया है।"), "An extension to the " + DN[plan.ext][1] + (/^(N|E|NE|NNE|ENE)$/.test(plan.ext) ? " is counted as good." : " is ordinary; the good ones are to the north, east or northeast."), DN[plan.ext][2] + "-এ বাড়তি অংশ " + (/^(N|E|NE|NNE|ENE)$/.test(plan.ext) ? "শুভ।" : "সাধারণ; উত্তর, পূর্ব বা ঈশানে বাড়তি ভালো।")][L], "", "ext");
    if (DN[plan.cut]) T(plan.cut === "NE" ? "fix" : "ok", [DN[plan.cut][0] + " का कोना कटा हुआ है" + (plan.cut === "NE" ? "; इस कोने को पूरा और हल्का रखना अच्छा माना जाता है।" : "।"), "The " + DN[plan.cut][1] + " corner is missing" + (plan.cut === "NE" ? "; this corner is best kept whole and light." : "."), DN[plan.cut][2] + " কোণ কাটা" + (plan.cut === "NE" ? "; এই কোণ পুরো ও হালকা রাখা ভালো।" : "।")][L], plan.cut === "NE" ? ["उस तरफ़ की दीवार और कमरे को साफ़, हल्का और रोशन रखें।", "Keep the wall and room on that side clean, light and bright.", "ওদিকের দেওয়াল ও ঘর পরিষ্কার, হালকা ও আলোকিত রাখুন।"][L] : "", "cut");
    if (DN[plan.slope]) { var gs = /^(N|E|NE|NNE|ENE)$/.test(plan.slope); T(gs ? "good" : "fix", [DN[plan.slope][0] + " की ओर ढलान " + (gs ? "शुभ माना गया है।" : "अच्छा नहीं माना गया; पानी का बहाव उत्तर, पूर्व या ईशान की ओर अच्छा होता है।"), "A slope towards the " + DN[plan.slope][1] + (gs ? " is counted as good." : " is not counted as good; water should run to the north, east or northeast."), DN[plan.slope][2] + " দিকে ঢাল " + (gs ? "শুভ।" : "ভালো নয়; জল উত্তর, পূর্ব বা ঈশানে গড়ানো ভালো।")][L], gs ? "" : ["फ़र्श या छत की मरम्मत कराते समय पानी का ढाल ईशान की ओर करवा लें।", "When floor or roof is next repaired, have the fall made towards the northeast.", "মেঝে বা ছাদ সারানোর সময় ঢাল ঈশানের দিকে করান।"][L], "slope"); }
    if (/^[NESW]$/.test(plan.head || "")) { var hv = { S: "good", E: "good", W: "ok", N: "fix" }[plan.head]; T(hv, [DN[plan.head][0] + " की ओर सिर करके सोना " + { good: "अच्छा माना गया है।", ok: "साधारण है; दक्षिण या पूर्व बेहतर है।", fix: "मना किया गया है।" }[hv], "Sleeping with the head to the " + DN[plan.head][1] + { good: " is counted as good.", ok: " is ordinary; south or east is better.", fix: " is advised against." }[hv], DN[plan.head][2] + " দিকে মাথা রেখে ঘুমানো " + { good: "ভালো।", ok: "সাধারণ; দক্ষিণ বা পূর্ব ভালো।", fix: "নিষেধ।" }[hv]][L], hv === "fix" ? ["पलंग घुमाकर सिर दक्षिण या पूर्व की ओर कर लें।", "Turn the bed so that the head is to the south or east.", "খাট ঘুরিয়ে মাথা দক্ষিণ বা পূর্বে করুন।"][L] : "", "head"); }
    var FR = { temple: ["मंदिर", "a temple", "মন্দির"], pole: ["खंभा", "a pole", "খুঁটি"], tree: ["पेड़", "a tree", "গাছ"], well: ["कुआँ या गड्ढा", "a well or pit", "কুয়ো বা গর্ত"], road: ["सीधी आती सड़क", "a road running straight at it", "সোজা আসা রাস্তা"], corner: ["किसी मकान का कोना", "the corner of a building", "কোনো বাড়ির কোণ"] };
    (plan.front || []).forEach(function (f) { if (FR[f]) T("fix", ["मुख्य द्वार के ठीक सामने " + FR[f][0] + " है; इसे द्वार-वेध कहते हैं। घर की ऊँचाई के दुगुने से ज़्यादा दूर हो तो दोष नहीं माना जाता।", "Right in front of the main door stands " + FR[f][1] + "; this is called an obstruction of the door. Farther away than twice the height of the house it does not count.", "প্রধান দরজার ঠিক সামনে " + FR[f][2] + "; একে দ্বার-বেধ বলে। বাড়ির উচ্চতার দ্বিগুণের বেশি দূরে হলে দোষ ধরা হয় না।"][L], U.door[L], "vedha"); });
    out.todo = out.rooms.filter(function (r) { return r.v === "fix"; }).sort(function (a, b) { return b.w - a.w; });
    out.total = out.good + out.ok + out.fix;
    return out;
  }
  // what goes to the AI: plain lines, each a finished verdict
  function facts(plan, lang) {
    var j = judge(plan, lang), V = { good: "GOOD", ok: "ORDINARY", fix: "NEEDS A CHANGE" }, o = ["VASTU VERDICTS (worked out by fixed rules; final):", "Count: " + j.good + " good, " + j.ok + " ordinary, " + j.fix + " to change, of " + j.total];
    j.rooms.forEach(function (r) { o.push("- ROOM " + r.name + " | is in: " + r.where + " | verdict: " + V[r.v] + (r.v === "good" ? "" : " | best places: " + r.best.join(", ")) + " | reason: " + r.why + (r.today ? " | SOURCE: a practice of today, not in the old texts" : "") + (r.todo ? " | what to do, no demolition: " + r.todo : "")); });
    j.other.forEach(function (r) { o.push("- " + r.k.toUpperCase() + " | verdict: " + V[r.v] + " | " + r.t + (r.todo ? " | what to do: " + r.todo : "")); });
    if (j.todo.length) o.push("FIRST TO LOOK AT: " + j.todo.slice(0, 3).map(function (r) { return r.name; }).join(", "));
    return o.join("\n");
  }
  // a finished report without the AI
  function report(plan, lang) {
    var j = judge(plan, lang), L = li(lang), V = { good: ["ठीक", "good", "ঠিক"], ok: ["साधारण", "ordinary", "সাধারণ"], fix: ["सुधार", "to improve", "সংশোধন"] };
    return ["**" + [j.total + " में से " + j.good + " जगहें अच्छी, " + j.ok + " साधारण और " + j.fix + " सुधार लायक हैं।", "Of " + j.total + " points, " + j.good + " are good, " + j.ok + " ordinary and " + j.fix + " can be improved.", j.total + "টির মধ্যে " + j.good + "টি ভালো, " + j.ok + "টি সাধারণ, " + j.fix + "টি সংশোধনযোগ্য।"][L] + "**"].concat(
      j.todo.concat(j.rooms.filter(function (r) { return r.v !== "fix"; })).map(function (r) { return "- **" + r.name + "** (" + r.where + "): " + V[r.v][L] + ". " + r.why + (/[।.]$/.test(r.why) ? "" : L === 1 ? "." : "।") + (r.v === "fix" && r.todo ? " " + r.todo : ""); }), j.other.map(function (r) { return "- " + r.t + (r.todo && r.v === "fix" ? " " + r.todo : ""); })).join("\n");
  }
  // a sentence of the AI that puts a room where it is not, or turns a verdict round: returned for correction
  function wrong(text, plan, lang) {
    var j = judge(plan, lang), L = li(lang), bad = [], K = { NE: /ईशान|उत्तर.?पूर्व|north.?east|ঈশান|উত্তর.?পূর্ব/i, SE: /आग्नेय|दक्षिण.?पूर्व|south.?east|অগ্নি|দক্ষিণ.?পূর্ব/i, SW: /नैऋत्य|दक्षिण.?पश्चिम|south.?west|নৈঋত|দক্ষিণ.?পশ্চিম/i, NW: /वायव्य|उत्तर.?पश्चिम|north.?west|বায়ু|উত্তর.?পশ্চিম/i };
    String(text || "").split(/[।\n]|\.(?:\s|$)/).forEach(function (s) {
      if (!/(में|पर) (है|हैं|बना|बनी|स्थित)|\bis (in|at|located)|-?এ (আছে|রয়েছে)|তে (আছে|রয়েছে)/.test(s) || /(हो|होना|होनी|चाहिए|होता|होती|अगर|यदि|should|would|if |ideal|best|উচিত|যদি|হলে)/.test(s)) return;
      var rs = j.rooms.filter(function (r) { return s.toLowerCase().indexOf(r.name.split(" /")[0].toLowerCase()) >= 0; }), cs = Object.keys(K).filter(function (k) { return K[k].test(s); });
      var same = {}; rs.forEach(function (r) { same[r.t] = 1; }); if (Object.keys(same).length !== 1 || cs.length !== 1) return;
      if (!rs.some(function (r) { return r.dir.indexOf(cs[0]) >= 0 || r.dir.length === 3 && cs[0].indexOf(r.dir.slice(1)) >= 0; })) bad.push(s.trim());
    });
    return bad;
  }
  // the server's list from a photo, plus the side to which the top of the picture looks (0 north, 90 east ...) -> plan for judge()
  var UP = { up: 0, "up-right": 315, right: 270, "down-right": 225, down: 180, "down-left": 135, left: 90, "up-left": 45 };   // where a drawn arrow points -> bearing of the top
  function fromPhoto(see, up) {
    if (typeof up !== "number") up = UP[see.north]; if (typeof up !== "number") return null;   // north unknown: the page has to ask
    var p = { up: up, rooms: (see.rooms || []).map(function (r) { return { t: r.t, x: r.x, y: r.y, label: r.label }; }) }, w = see.door && { top: 0, right: 90, bottom: 180, left: 270 }[see.door.wall];
    if (typeof w === "number" && up % 90 === 0) p.door = { side: ["N", "E", "S", "W"][((w + up) / 90) % 4], at: see.door.at };
    return p;
  }
  window.JTVastu = { fromPhoto: fromPhoto, judge: judge, facts: facts, report: report, wrong: wrong, dirOf: dirOf, rooms: R, dirs: D, dirNames: DN, cls: cls };
})();
