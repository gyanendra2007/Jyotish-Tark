/* Home page, all languages (index.html, en/index.html, bn/index.html): ask box, quick kundali form, "Your day today".
   One file so the three pages always behave the same. The words are in TX; the maths comes from panchang-engine*.js. */
(function () {
  "use strict";
  var sec = document.getElementById("jhToday"), LG = (sec && sec.getAttribute("data-lang")) || "hi", PRE = LG === "en" ? "../" : "", EN = LG === "en", BN = LG === "bn";
  var K = ["mesh", "vrishabh", "mithun", "kark", "singh", "kanya", "tula", "vrishchik", "dhanu", "makar", "kumbh", "meen"];
  var RH = ["मेष", "वृषभ", "मिथुन", "कर्क", "सिंह", "कन्या", "तुला", "वृश्चिक", "धनु", "मकर", "कुंभ", "मीन"],
      RE = ["Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo", "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces"],
      RB = ["মেষ", "বৃষ", "মিথুন", "কর্কট", "সিংহ", "কন্যা", "তুলা", "বৃশ্চিক", "ধনু", "মকর", "কুম্ভ", "মীন"];
  var N = EN ? RE : BN ? RB : RH;
  var TX = {
    hi: { ph: ["अपना प्रश्न लिखिए — जैसे: मेरी शादी कब होगी?", "जैसे: नौकरी में बदलाव करूँ या नहीं?", "जैसे: आज राहुकाल कब है?", "जैसे: साढ़ेसाती में क्या करूँ?"],
      geo: "आपके स्थान", tz: "के समय से ", nocity: "(आपका शहर सूची में नहीं — बदलें → मेरी लोकेशन) ", change: "बदलें", tithi: "📿 तिथि", nak: "⭐ नक्षत्र", yoga: "🧘 योग", kar: "🔸 करण", moon: "🌙 चंद्र राशि", sun: "☀️ सूर्य राशि",
      then: "फिर", good: "शुभ समय", bad: "नए काम से बचें", bm: "ब्रह्म मुहूर्त", ab: "अभिजित", noab: "(बुधवार को वर्जित)", gd: "गोधूलि", rk: "राहुकाल", yg: "यमगंड", gk: "गुलिक काल", sr: "सूर्योदय", ss: "सूर्यास्त", mr: "चंद्रोदय", ms: "चंद्रास्त", today: "आज: ",
      head: function (n) { return n + " राशि · आज"; }, house: function (h, t) { return "चंद्रमा आपकी राशि से " + ["पहले", "दूसरे", "तीसरे", "चौथे", "पाँचवें", "छठे", "सातवें", "आठवें", "नौवें", "दसवें", "ग्यारहवें", "बारहवें"][h - 1] + " भाव में — " + t; },
      work: "💼 काम:", fam: "❤️ परिवार:", rem: "🙏 उपाय:", full: "पूरा राशिफल पढ़ें", ai: "✨ एक्सपर्ट से पूछें", q: function (n) { return "आज " + n + " राशि वालों को किन बातों का ध्यान रखना चाहिए?"; },
      wk: "आपके अगले 7 दिन", wd: ["रवि", "सोम", "मंगल", "बुध", "गुरु", "शुक्र", "शनि"], g: "अनुकूल", m: "मिला-जुला", c: "सावधानी", next: "अगला अच्छा दिन: ", lv: ["अनुकूल दिन", "मिला-जुला दिन", "सावधानी का दिन"] },
    en: { ph: ["Type your question — e.g. When will I get married?", "e.g. Should I change my job?", "e.g. When is Rahu kaal today?", "e.g. What should I do in sade sati?"],
      geo: "your location", tz: "", nocity: "(your city isn’t listed — use Change → my location) ", change: "Change", tithi: "📿 Tithi", nak: "⭐ Nakshatra", yoga: "🧘 Yoga", kar: "🔸 Karana", moon: "🌙 Moon sign", sun: "☀️ Sun sign",
      then: "then", good: "Good times", bad: "Avoid starting new work", bm: "Brahma muhurat", ab: "Abhijit", noab: "(not used on Wednesday)", gd: "Godhuli", rk: "Rahu kaal", yg: "Yamaganda", gk: "Gulika", sr: "Sunrise", ss: "Sunset", mr: "Moonrise", ms: "Moonset", today: "Today: ",
      head: function (n) { return n + " · today"; }, house: function (h, t) { return "The Moon is in the " + h + (["st", "nd", "rd"][h - 1] || "th") + " house from your sign" + (/careful/.test(t) ? " — a day to be careful" : ""); },
      work: "💼 Work:", fam: "❤️ Family:", rem: "🙏 Remedy:", full: "Read the full horoscope", ai: "✨ Ask our expert", q: function (n) { return "What should I keep in mind today as a " + n + " Moon sign?"; },
      wk: "Your next 7 days", wd: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"], g: "favourable", m: "mixed", c: "take care", next: "Next good day: ", lv: ["Favourable", "Mixed", "Take care"] },
    bn: { ph: ["আপনার প্রশ্ন লিখুন — যেমন: আমার বিয়ে কবে হবে?", "যেমন: চাকরি বদলাব কি না?", "যেমন: আজ রাহুকাল কখন?", "যেমন: সাড়েসাতিতে কী করব?"],
      geo: "আপনার স্থান", tz: "— এখানকার সময় ", nocity: "(আপনার শহর তালিকায় নেই — বদলান → আমার লোকেশন) ", change: "বদলান", tithi: "📿 তিথি", nak: "⭐ নক্ষত্র", yoga: "🧘 যোগ", kar: "🔸 করণ", moon: "🌙 চন্দ্র রাশি", sun: "☀️ সূর্য রাশি",
      then: "পরে", good: "শুভ সময়", bad: "নতুন কাজ এড়িয়ে চলুন", bm: "ব্রাহ্ম মুহূর্ত", ab: "অভিজিৎ", noab: "(বুধবারে বর্জিত)", gd: "গোধূলি", rk: "রাহুকাল", yg: "যমগণ্ড", gk: "গুলিক কাল", sr: "সূর্যোদয়", ss: "সূর্যাস্ত", mr: "চন্দ্রোদয়", ms: "চন্দ্রাস্ত", today: "আজ: ",
      head: function (n) { return n + " রাশি · আজ"; }, house: function (h, t) { return "চন্দ্র আপনার রাশি থেকে " + ["প্রথম", "দ্বিতীয়", "তৃতীয়", "চতুর্থ", "পঞ্চম", "ষষ্ঠ", "সপ্তম", "অষ্টম", "নবম", "দশম", "একাদশ", "দ্বাদশ"][h - 1] + " ভাবে" + (h === 8 || h === 12 ? " — সাবধানের দিন" : ""); },
      work: "💼 কাজ:", fam: "❤️ পরিবার:", rem: "🙏 উপায়:", full: "পুরো রাশিফল পড়ুন", ai: "✨ এক্সপার্টকে জিজ্ঞেস করুন", q: function (n) { return "আজ " + n + " রাশির মানুষের কী কী খেয়াল রাখা উচিত?"; },
      wk: "আপনার আগামী ৭ দিন", wd: ["রবি", "সোম", "মঙ্গল", "বুধ", "বৃহঃ", "শুক্র", "শনি"], g: "অনুকূল", m: "মিশ্র", c: "সাবধান", next: "পরের ভালো দিন: ", lv: ["অনুকূল দিন", "মিশ্র দিন", "সাবধানের দিন"] }
  }, t = TX[LG];

  // ---------- Bengali words for what the engine returns in Hindi ----------
  var BW = "शुक्ल पक्ष=শুক্ল পক্ষ|कृष्ण पक्ष=কৃষ্ণ পক্ষ|(पूर्णिमांत)=(পূর্ণিমান্ত)|(स्नान-दान)=(স্নান-দান)|(प्रबोधिनी)=(প্রবোধিনী)|(धुलेंडी)=(দোল)|मासिक शिवरात्रि=মাসিক শিবরাত্রি|पौष पुत्रदा=পৌষ পুত্রদা|श्रावण पुत्रदा=শ্রাবণ পুত্রদা|" +
    "प्रतिपदा=প্রতিপদ|द्वितीया=দ্বিতীয়া|तृतीया=তৃতীয়া|चतुर्थी=চতুর্থী|पंचमी=পঞ্চমী|षष्ठी=ষষ্ঠী|सप्तमी=সপ্তমী|अष्टमी=অষ্টমী|नवमी=নবমী|दशमी=দশমী|एकादशी=একাদশী|द्वादशी=দ্বাদশী|त्रयोदशी=ত্রয়োদশী|चतुर्दशी=চতুর্দশী|पूर्णिमा=পূর্ণিমা|अमावस्या=অমাবস্যা|" +
    "अश्विनी=অশ্বিনী|भरणी=ভরণী|कृत्तिका=কৃত্তিকা|रोहिणी=রোহিণী|मृगशिरा=মৃগশিরা|आर्द्रा=আর্দ্রা|पुनर्वसु=পুনর্বসু|पुष्य=পুষ্যা|आश्लेषा=অশ্লেষা|मघा=মঘা|पूर्वाफाल्गुनी=পূর্বফাল্গুনী|उत्तराफाल्गुनी=উত্তরফাল্গুনী|हस्त=হস্তা|चित्रा=চিত্রা|स्वाति=স্বাতী|स्वाती=স্বাতী|विशाखा=বিশাখা|अनुराधा=অনুরাধা|ज्येष्ठा=জ্যেষ্ঠা|मूल=মূলা|मूला=মূলা|पूर्वाषाढ़ा=পূর্বাষাঢ়া|उत्तराषाढ़ा=উত্তরাষাঢ়া|श्रवण=শ্রবণা|धनिष्ठा=ধনিষ্ঠা|शतभिषा=শতভিষা|पूर्वाभाद्रपद=পূর্বভাদ্রপদ|उत्तराभाद्रपद=উত্তরভাদ্রপদ|रेवती=রেবতী|" +
    "विष्कुंभ=বিষ্কুম্ভ|विष्कम्भ=বিষ্কম্ভ|विष्कंभ=বিষ্কম্ভ|प्रीति=প্রীতি|आयुष्मान=আয়ুষ্মান|सौभाग्य=সৌভাগ্য|शोभन=শোভন|अतिगंड=অতিগণ্ড|अतिगण्ड=অতিগণ্ড|सुकर्मा=সুকর্মা|धृति=ধৃতি|शूल=শূল|गंड=গণ্ড|गण्ड=গণ্ড|वृद्धि=বৃদ্ধি|ध्रुव=ধ্রুব|व्याघात=ব্যাঘাত|हर्षण=হর্ষণ|वज्र=বজ্র|सिद्धि=সিদ্ধি|व्यतिपात=ব্যতীপাত|व्यतीपात=ব্যতীপাত|वरीयान=বরীয়ান|परिघ=পরিঘ|शिव=শিব|सिद्ध=সিদ্ধ|साध्य=সাধ্য|शुभ=শুভ|शुक्ल=শুক্ল|ब्रह्म=ব্রহ্ম|इंद्र=ইন্দ্র|इन्द्र=ইন্দ্র|वैधृति=বৈধৃতি|" +
    "बव=বব|बालव=বালব|कौलव=কৌলব|तैतिल=তৈতিল|गर=গর|वणिज=বণিজ|विष्टि=বিষ্টি|शकुनि=শকুনি|चतुष्पद=চতুষ্পদ|नाग=নাগ|किंस्तुघ्न=কিন্তুঘ্ন|कृष्ण=কৃষ্ণ|मास=মাস|मार्गशीर्ष=মার্গশীর্ষ|पौष=পৌষ|माघ=মাঘ|फाल्गुन=ফাল্গুন|चैत्र=চৈত্র|वैशाख=বৈশাখ|ज्येष्ठ=জ্যৈষ্ঠ|आषाढ़=আষাঢ়|श्रावण=শ্রাবণ|भाद्रपद=ভাদ্র|आश्विन=আশ্বিন|कार्तिक=কার্তিক|" +
    "मेष=মেষ|वृषभ=বৃষ|मिथुन=মিথুন|कर्क=কর্কট|सिंह=সিংহ|कन्या=কন্যা|तुला=তুলা|वृश्चिक=বৃশ্চিক|धनु=ধনু|मकर=মকর|कुंभ=কুম্ভ|मीन=মীন|" +
    "व्रत=ব্রত|संकष्टी=সংকষ্টী|विनायक=বিনায়ক|सोम=সোম|बुध=বুধ|गुरु=গুরু|शुक्र=শুক্র|शनि=শনি|रवि=রবি|भौम=ভৌম|प्रदोष=প্রদোষ|संक्रांति=সংক্রান্তি|लोहड़ी=লোহরি|खिचड़ी=খিচুড়ি|पर्व=পর্ব|पोंगल=পোঙ্গল|गणतंत्र=প্রজাতন্ত্র|दिवस=দিবস|वसंत=বসন্ত|सरस्वती=সরস্বতী|पूजा=পূজা|महाशिवरात्रि=মহাশিবরাত্রি|होलिका=হোলিকা|दहन=দহন|होली=হোলি|" +
    "सफला=সফলা|षटतिला=ষট্‌তিলা|जया=জয়া|विजया=বিজয়া|आमलकी=আমলকী|पापमोचनी=পাপমোচনী|कामदा=কামদা|वरूथिनी=বরূথিনী|मोहिनी=মোহিনী|अपरा=অপরা|निर्जला=নির্জলা|योगिनी=যোগিনী|देवशयनी=দেবশয়নী|कामिका=কামিকা|अजा=অজা|परिवर्तिनी=পরিবর্তিনী|इंदिरा=ইন্দিরা|पापांकुशा=পাপাঙ্কুশা|रमा=রমা|देवउठनी=দেবোত্থান|उत्पन्ना=উৎপন্না|मोक्षदा=মোক্ষদা";
  var MAP = null;
  function dig(s) { return BN ? String(s).replace(/\d/g, function (d) { return "০১২৩৪৫৬৭৮৯"[d]; }) : String(s); }
  function bw(s) {   // Hindi panchang words -> Bengali, whole words only; "" if a word is unknown (then it is not shown)
    if (!BN) return String(s == null ? "" : s);
    if (!MAP) { MAP = {}; BW.split("|").forEach(function (p) { p = p.split("="); MAP[p[0]] = p[1]; }); }
    s = String(s || ""); if (MAP[s]) return MAP[s];
    ["शुक्ल पक्ष", "कृष्ण पक्ष", "(पूर्णिमांत)", "(स्नान-दान)", "(प्रबोधिनी)", "(धुलेंडी)", "मासिक शिवरात्रि", "पौष पुत्रदा", "श्रावण पुत्रदा"].forEach(function (k) { s = s.split(k).join(MAP[k]); });
    s = s.replace(/[\u0900-\u0963\u0970-\u097F]+/g, function (w) { return MAP[w] || w; });
    return /[\u0900-\u0963\u0970-\u097F]/.test(s) ? "" : dig(s);
  }

  // Bengali texts for the Moon's house from your sign: the same meanings as jt-bhava.js
  var BB = [["চন্দ্র আপনার রাশিতেই গোচর করছে, আত্মবিশ্বাস ও সিদ্ধান্ত নেওয়ার শক্তি বেশি থাকবে।", "জীবনসঙ্গী ও পরিবারের পূর্ণ সহযোগিতা পাবেন।", "বেরোনোর সময় কপালে সাদা চন্দন বা জাফরানের তিলক দিন।"],
    ["কথা ও যোগাযোগের জোরে আটকে থাকা কাজ এগোবে।", "পরিবারে সুখ-শান্তি থাকবে, কথা মিষ্টি রাখুন।", "পার্সে রুপোর চৌকো টুকরো বা মুদ্রা রাখুন, মিষ্টি কথা বলুন।"],
    ["সাহস ও নতুন উদ্যোগে সাফল্যের যোগ।", "ছোট ভাইবোন ও বন্ধুদের সাহায্য পাবেন।", "পাখিদের দানা দিন, ছোট ভাইবোন বা অভাবী কাউকে সাহায্য করুন।"],
    ["মন ঘর ও গোড়ার কাজে যাবে, তাড়াহুড়ো না করে বাকি কাজ গুছিয়ে নিন।", "মায়ের স্বাস্থ্য ও ঘরের শান্তিকে আগে রাখুন।", "মায়ের আশীর্বাদ নিন, সকালে জলে অল্প কাঁচা দুধ মিশিয়ে শিবলিঙ্গে দিন।"],
    ["বুদ্ধি ও সৃজনশীলতা বাড়বে, পড়াশোনা ও পরিকল্পনার ভালো দিন।", "প্রেমের সম্পর্ক গভীর হবে, সন্তানের দিক থেকে ভালো খবর আসতে পারে।", "গায়ত্রী মন্ত্র ২৭ বার জপ করুন, পড়ুয়াদের খাতা-কলম বা বই দিন।"],
    ["প্রতিযোগিতা ও কঠিন কাজ সামলানো আজ সহজ হবে।", "ব্যস্ততায় সঙ্গীকে কম সময় দিতে পারবেন, যত্ন দিয়ে ভারসাম্য রাখুন।", "হনুমান চালীসা পাঠ করুন, অসহায় কাউকে খাবার বা ওষুধে সাহায্য করুন।"],
    ["অংশীদারি, চুক্তি ও জনসংযোগের কাজে সাফল্যের যোগ।", "দাম্পত্য ও প্রেমের জন্য মিষ্টি দিন।", "মন্দিরে সাদা মিষ্টি বা মিছরি দিন, জীবনসঙ্গীকে সম্মান করুন।"],
    ["চন্দ্র অষ্টম ভাবে, কাজের জায়গায় তর্ক ও রাজনীতি থেকে দূরে থাকুন।", "কথায় সংযম রাখুন, পুরোনো কথা তুলবেন না।", "‘ওঁ নমঃ শিবায়’ জপ করুন, মন্দিরে ছোলার ডাল বা চাল দান করুন।"],
    ["ভাগ্যের সঙ্গ পাবেন, গুরুজন ও বড়দের পরামর্শে বাধা কাটবে।", "পরিবারে শুভ আলোচনা হবে, বিশ্বাস বাড়বে।", "গুরু, বাবা বা বাড়ির বড়দের আশীর্বাদ নিয়ে দিন শুরু করুন।"],
    ["কাজের জন্য মাসের সেরা দিনগুলির একটি, আপনার পরিশ্রম চোখে পড়বে।", "কাজের চাপের মাঝেও সাফল্য পরিবারের সঙ্গে ভাগ করুন।", "কাজ শুরুর আগে ইষ্টদেবকে স্মরণ করুন, কাজের জায়গা পরিষ্কার রাখুন।"],
    ["লাভ ভাবের চন্দ্র, ইচ্ছাপূরণ ও ভালো সুযোগের যোগ।", "বন্ধু ও প্রিয়জনের সঙ্গে আনন্দের সময় কাটবে।", "আয়ের ছোট অংশ গোসেবা বা ধর্মের কাজে দিন।"],
    ["একা করা কাজ, বিদেশ বা গবেষণার কাজে সাফল্য, দেখনদারি এড়িয়ে চলুন।", "একটু একা থাকতে ইচ্ছে করবে, সঙ্গীকে শান্তভাবে বোঝান।", "রাতে মাথার কাছে তামার পাত্রে জল রাখুন, সকালে গাছে দিন।"]];

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function load(s) { return new Promise(function (ok, no) { var x = document.createElement("script"); x.src = PRE + s; x.onload = ok; x.onerror = no; document.head.appendChild(x); }); }
  function ask(q) { var n = 0; (function go() { if (window.JT_ASK) return window.JT_ASK(q); if (++n < 40) setTimeout(go, 150); })(); try { if (window.gtag) window.gtag("event", "home_ask", { q: q.slice(0, 80) }); } catch (e) { /* */ } }

  // ---------- ask box ----------
  var f = document.getElementById("jhAsk");
  if (f) {
    var inp = f.querySelector("input");
    f.addEventListener("submit", function (e) { e.preventDefault(); var q = inp.value.trim(); if (!q) { inp.focus(); return; } inp.value = ""; ask(q); });
    document.querySelectorAll("[data-ask]").forEach(function (b) { b.addEventListener("click", function () { ask(b.getAttribute("data-ask")); }); });
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) { var pi = 0; setInterval(function () { if (document.activeElement === inp || inp.value) return; pi = (pi + 1) % t.ph.length; inp.placeholder = t.ph[pi]; }, 3500); }
  }

  // ---------- the two AI buttons on top: message, or a call (the call screen opens over the chat, as in jt-experts.js) ----------
  document.querySelectorAll("[data-ai-open]").forEach(function (b) {
    b.addEventListener("click", function () {
      var call = b.getAttribute("data-ai-open") === "call", n = 0; try { if (window.gtag) window.gtag("event", "home_ai_open", { how: call ? "call" : "chat" }); } catch (e) { /* */ }
      (function go() { if (window.JT_ASK) { if (call) { window.JT_AI_CALLNOW = 1; window.JT_AI_PERSONA = "arjun"; } window.JT_ASK(""); } else if (n++ < 60) setTimeout(go, 150); })();
    });
  });

  // ---------- quick kundali form: opens the kundali page with the details ----------
  var qf = document.getElementById("homeQuickKundaliForm");
  if (qf) qf.addEventListener("submit", function (e) {
    e.preventDefault(); var n = document.getElementById("homeUserName").value.trim(), d = document.getElementById("homeUserDob").value, l = document.getElementById("homeUserLang").value;
    if (!n || !d) return;
    if (l === "bn") {   // the Bengali kundali also needs birth time and place: open it with these two filled in
      try { sessionStorage.setItem("jt_pf", JSON.stringify({ to: "bn/kundali.html", f: [['.bk-f [name="n"]', n], ['.bk-f [name="d"]', d]], s: ".bk-f", wait: 1, t: Date.now() })); } catch (x) { /* */ }
      location.href = "bn/kundali.html"; return;
    }
    try { localStorage.setItem("jt_prefill_dossier", JSON.stringify({ name: n, dob: d, lang: l, autoRun: true })); } catch (x) { /* */ }
    location.href = (BN && l === "en" ? "en/" : "") + "kundali-form.html?name=" + encodeURIComponent(n) + "&dob=" + encodeURIComponent(d) + "&lang=" + encodeURIComponent(l) + "&autorun=1";
  });

  // ---------- today ----------
  if (!sec) return;
  var day = null, mi = -1, bh = null, LOC = null, ready = null;
  function moonIdx(ms) { ms = String(ms || ""); var A = EN ? RE : RH; for (var i = 0; i < 12; i++) if (ms.indexOf(A[i]) === 0) return i; return -1; }
  function locNow() { try { LOC = window.JTLOC ? window.JTLOC.get() : null; } catch (e) { LOC = null; } return LOC; }
  function locUI() {
    var el = document.getElementById("jtL"); if (!el || !LOC || !window.JTLOC) return;
    var nm = LG === "hi" ? LOC.hi : LOC.en, c = document.getElementById("jtCity"); if (c) c.textContent = LG === "hi" ? nm : nm.toUpperCase();
    if (LOC.slug === "geo") nm = t.geo;
    el.innerHTML = "📍 <b>" + esc(nm) + "</b> " + (EN ? "· times in " + esc(LOC.tzLabel) + " " : t.tz) + (LOC.auto && LOC.slug === "lucknow" && !/Kolkata|Calcutta/.test((Intl.DateTimeFormat().resolvedOptions().timeZone) || "Asia/Kolkata") ? t.nocity : "") + '<button type="button">' + t.change + "</button>";
    el.querySelector("button").addEventListener("click", function () { var s = window.JTLOC.picker(LG !== "hi", LOC, function () { pan(); var r = saved(); if (r >= 0 && bh) show(r); }); el.replaceChild(s, el.querySelector("button")); s.focus(); });
  }
  // "X (till 10:48 AM), then Y" -> main name + small line
  function sp(v) {
    v = String(v || "");
    var m = EN ? /^(.*?)\s*\((till .*?)\)(?:,\s*then\s*(.*))?$/.exec(v) : /^(.*?)\s*\((.*)\)(?:,\s*उपरांत\s*(.*))?$/.exec(v);
    if (!m) return { m: bw(v), s: "" };
    var s = BN ? dig(m[2].replace(/\s*तक$/, "")) + " পর্যন্ত" : m[2];
    return { m: bw(m[1]), s: s + (m[3] ? " · " + t.then + " " + bw(m[3]) : "") };
  }
  function pan() {
    var J = window.JTP; locNow(); var d0 = J.todayIn(LOC ? LOC.tz : "Asia/Kolkata"); day = J.day(d0[0], d0[1], d0[2], LOC || undefined); locUI();
    var p = day.p, first = function (v) { return String(v).split(" (")[0]; }; mi = moonIdx(p.moonSign);
    var tile = function (l, v) { var x = typeof v === "string" ? { m: v, s: "" } : v; return '<div class="jt-tile"><span class="l">' + l + "</span><b>" + esc(x.m) + "</b>" + (x.s ? "<small>" + esc(x.s) + "</small>" : "") + "</div>"; };
    var tm = function (l, v) { v = String(v || ""); var m = v.match(/^(?:बुधवार को अभिजित वर्जित|Abhijit is not used on Wednesday) \((.+)\)$/); if (m) return '<p class="x">' + l + " <em>" + t.noab + "</em><span>" + esc(dig(m[1])) + "</span></p>"; return "<p>" + l + "<span>" + esc(dig(v)) + "</span></p>"; };
    var sunName = first(p.sunSign), sk = (EN ? (day.festivals || []).join(" ").match(/(\S+) Sankranti/) : (day.festivals || []).join(" ").match(/(\S+) संक्रांति/)), si = moonIdx(p.sunSign), s2 = sk ? moonIdx(sk[1]) : -1;
    sunName = si >= 0 ? N[si] + (s2 >= 0 && s2 !== si ? " → " + N[s2] : "") : sunName;
    document.getElementById("jtD").textContent = BN ? new Date(Date.UTC(d0[0], d0[1] - 1, d0[2])).toLocaleDateString("bn-IN", { timeZone: "UTC", weekday: "long", day: "numeric", month: "long", year: "numeric" }) : day.dateHindi;
    document.getElementById("jtM").textContent = [bw(p.masa), bw(p.paksha)].filter(String).join(" · ");
    document.getElementById("jtP").innerHTML = tile(t.tithi, sp(p.tithi)) + tile(t.nak, sp(p.nakshatra)) + tile(t.yoga, sp(p.yoga)) + tile(t.kar, sp(p.karana)) + tile(t.moon, mi >= 0 ? N[mi] : first(p.moonSign)) + tile(t.sun, sunName);
    document.getElementById("jtT").innerHTML = '<div class="jt-tm g"><h4>✅ ' + t.good + "</h4>" + tm(t.bm, p.brahmaMuhurat) + tm(t.ab, p.abhijitMuhurat) + tm(t.gd, p.godhuliMuhurat) + "</div>" +
      '<div class="jt-tm r"><h4>⛔ ' + t.bad + "</h4>" + tm(t.rk, p.rahuKaal) + tm(t.yg, p.yamaganda) + tm(t.gk, p.gulikaKaal) + "</div>";
    var sn = function (l, v) { return "<span><i>" + l + "</i>" + esc(dig(v)) + "</span>"; };
    document.getElementById("jtS").innerHTML = sn("🌅 " + t.sr, p.sunrise) + sn("🌇 " + t.ss, p.sunset) + sn("🌙 " + t.mr, p.moonrise) + sn(t.ms, p.moonset);
    var fe = document.getElementById("jtF"), F = (day.hasFestival ? day.festivals : []).map(function (x) { return EN ? x.replace("Capricorn Sankranti", "Makar Sankranti") : bw(x); }).filter(String);
    fe.hidden = !F.length; fe.textContent = F.length ? "🎉 " + t.today + F.join(", ") : "";
  }
  function txt(h) {
    if (BN) return { tag: "", score: bh[h].score, career: BB[h - 1][0], love: BB[h - 1][1], remedy: BB[h - 1][2] };
    var b = bh[h], one = function (x) { x = String(x || ""); if (!EN) return x.split("।")[0] + "।"; var m = /^.*?[.!?](?=\s|$)/.exec(x); return m ? m[0] : x; };
    return { tag: b.tag, score: b.score, career: one(b.career), love: one(b.love), remedy: b.remedy };
  }
  function show(r) {
    var out = document.getElementById("jtOut"); if (mi < 0 || r < 0 || !bh) return;
    document.querySelectorAll("#jtRp button").forEach(function (b) { b.setAttribute("aria-pressed", String(+b.getAttribute("data-r") === r)); });
    var h = ((mi - r + 12) % 12) + 1, b = txt(h), lv = b.score >= 75 ? 0 : b.score >= 55 ? 1 : 2;
    out.innerHTML = '<div class="hd"><img src="' + PRE + "images/ui/rashi-" + K[r] + '.webp" alt="" width="46" height="46"><div><b>' + t.head(N[r]) + "</b><small>" + esc(t.house(h, b.tag)) + "</small></div></div>" +
      '<div class="jt-meter"><i style="width:' + b.score + '%"></i></div><span class="lv">' + t.lv[lv] + "</span><p><b>" + t.work + "</b> " + esc(b.career) + "</p><p><b>" + t.fam + "</b> " + esc(b.love) + "</p><p><b>" + t.rem + "</b> " + esc(b.remedy) +
      '</p><div class="row"><a class="jh-btn p" href="' + (BN ? "bn/" : "") + 'rashifal.html">' + t.full + '</a><button type="button" class="jh-btn s">' + t.ai + '</button></div><div class="jt-wk" id="jtWk" aria-live="polite"></div>';
    out.classList.add("on"); out.querySelector(".row button").addEventListener("click", function () { ask(t.q(N[r])); });
    setTimeout(function () { week(r); }, 30);
  }
  // next 7 days for this Moon sign: the same house-from-Moon rules as the rashifal page, from the real Moon sign each day
  function week(r) {
    var el = document.getElementById("jtWk"), J = window.JTP; if (!el || !J || !bh) return;
    var d0 = J.todayIn(LOC ? LOC.tz : "Asia/Kolkata"), b0 = Date.UTC(d0[0], d0[1] - 1, d0[2]), h = "", best = null;
    for (var i = 1; i <= 7; i++) {
      var d = new Date(b0 + i * 864e5), x; try { x = J.day(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate(), LOC || undefined); } catch (e) { continue; }
      var mm = moonIdx(x.p.moonSign); if (mm < 0) continue; var hh = ((mm - r + 12) % 12) + 1, sc = bh[hh].score, c = sc >= 75 ? "g" : sc >= 55 ? "m" : "c", w = t.wd[d.getUTCDay()];
      if (c === "g" && !best) best = w + " " + dig(d.getUTCDate());
      h += '<li class="' + c + '" title="' + esc(t.house(hh, bh[hh].tag)) + '"><b>' + w + "</b><span>" + dig(d.getUTCDate()) + "</span><i></i></li>";
    }
    el.innerHTML = "<h4>" + t.wk + "</h4><ul>" + h + '</ul><p class="lg"><i class="g"></i>' + t.g + ' <i class="m"></i>' + t.m + ' <i class="c"></i>' + t.c + (best ? " · <b>" + t.next + esc(best) + "</b>" : "") + "</p>";
  }
  function saved() { try { var v = localStorage.getItem("jt_pinned_rashi"); return v == null || v === "" ? -1 : +v; } catch (e) { return -1; } }
  document.getElementById("jtRp").addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return; var r = +b.getAttribute("data-r");
    try { localStorage.setItem("jt_pinned_rashi", r); } catch (x) { /* */ }
    try { if (window.JTACC && window.JTACC.signedIn()) window.JTACC.save({ rashi: r }); } catch (x) { /* */ }
    ready.then(function () { show(r); }); try { if (window.gtag) window.gtag("event", "home_rashi", { r: K[r] }); } catch (x) { /* */ }
  });
  function go() {
    return (window.JTP ? Promise.resolve() : load("astronomy.min.js?v=1").then(function () { return load(EN ? "panchang-engine-en.js?v=6" : "panchang-engine.js?v=6"); }))
      .then(function () { return window.JTLOC ? 0 : load("jt-cities.js?v=1").catch(function () { /* Lucknow times */ }); }).then(pan)
      .then(function () { return window.JT_BHAVA ? 0 : load(EN ? "jt-bhava-en.js?v=1" : "jt-bhava.js?v=1"); }).then(function () { bh = window.JT_BHAVA; var s = saved(); if (s >= 0) show(s); }).catch(function (e) { try { console.warn("today panel:", e); } catch (x) { /* */ } });
  }
  ready = new Promise(function (ok) { var st = function () { go().then(ok); }; if ("IntersectionObserver" in window) { var io = new IntersectionObserver(function (e) { if (e[0].isIntersecting) { io.disconnect(); st(); } }, { rootMargin: "400px" }); io.observe(sec); } else st(); });
})();
