/* Jyotish Tark: "When will I get a government job?" (hi, en, bn).
   1. The favourable period is the engine's own verdict (jt-ai.js: careertime / careerwhy / jobtype), so the page, the site chat and the
      written answer always say the same. 2. Six classical signs are checked on the chart, each with its basis.
   3. The expert's written answer (mode "career", rules in ai-prompt.txt). The chart stays in the site chat for more questions. */
(function () {
  "use strict";
  var C = window.JTCalc, f = document.getElementById("nkForm"); if (!C || !f) return;
  var $ = C.$, esc = C.esc, G = document.documentElement.lang, EN = G === "en", BN = G === "bn", LX = EN ? 1 : BN ? 2 : 0, T = function (h, e, b) { return EN ? e : BN ? b : h; };
  var nb = function (x) { return BN ? String(x).replace(/\d/g, function (d) { return "০১২৩৪৫৬৭৮৯"[d]; }) : String(x); };
  var GOALS = { sarkari: ["सरकारी नौकरी", "government job", "সরকারি চাকরি"], upsc: ["UPSC या राज्य PCS की नौकरी", "UPSC or state PCS job", "UPSC বা রাজ্য PCS-এর চাকরি"], ssc: ["SSC, रेलवे या बैंक की नौकरी", "SSC, railway or bank job", "SSC, রেল বা ব্যাঙ্কের চাকরি"], police: ["पुलिस या सेना की नौकरी", "police or defence job", "পুলিশ বা সেনার চাকরি"], teacher: ["शिक्षक की नौकरी", "teaching job", "শিক্ষকের চাকরি"], neet: ["प्रवेश परीक्षा में सफलता", "success in the entrance exam", "প্রবেশিকা পরীক্ষায় সাফল্য"], private: ["प्राइवेट नौकरी या प्रमोशन", "private job or promotion", "বেসরকারি চাকরি বা পদোন্নতি"] };
  var MON = ["जनवरी,फ़रवरी,मार्च,अप्रैल,मई,जून,जुलाई,अगस्त,सितंबर,अक्टूबर,नवंबर,दिसंबर", "January,February,March,April,May,June,July,August,September,October,November,December", "জানুয়ারি,ফেব্রুয়ারি,মার্চ,এপ্রিল,মে,জুন,জুলাই,আগস্ট,সেপ্টেম্বর,অক্টোবর,নভেম্বর,ডিসেম্বর"].map(function (x) { return x.split(","); });
  var GR = { Sun: ["सूर्य", "the Sun", "সূর্য"], Moon: ["चंद्र", "the Moon", "চন্দ্র"], Mars: ["मंगल", "Mars", "মঙ্গল"], Mercury: ["बुध", "Mercury", "বুধ"], Jupiter: ["गुरु", "Jupiter", "বৃহস্পতি"], Venus: ["शुक्र", "Venus", "শুক্র"], Saturn: ["शनि", "Saturn", "শনি"], Rahu: ["राहु", "Rahu", "রাহু"], Ketu: ["केतु", "Ketu", "কেতু"] };
  var GB = { Sun: "সূর্যের", Moon: "চন্দ্রের", Mars: "মঙ্গলের", Mercury: "বুধের", Jupiter: "বৃহস্পতির", Venus: "শুক্রের", Saturn: "শনির", Rahu: "রাহুর", Ketu: "কেতুর" };
  var gn = function (g) { return GR[g][LX]; }, cap = function (s) { return s.charAt(0).toUpperCase() + s.slice(1); };
  var HB = ["প্রথম", "দ্বিতীয়", "তৃতীয়", "চতুর্থ", "পঞ্চম", "ষষ্ঠ", "সপ্তম", "অষ্টম", "নবম", "দশম", "একাদশ", "দ্বাদশ"], HH = ["पहले", "दूसरे", "तीसरे", "चौथे", "पाँचवें", "छठे", "सातवें", "आठवें", "नौवें", "दसवें", "ग्यारहवें", "बारहवें"];
  var hn = function (h) { return EN ? h + (["th", "st", "nd", "rd"][h] || "th") : BN ? HB[h - 1] : HH[h - 1]; };
  C.placeSearch($("#nkPlace"), $("#nkPlaceList"));

  function bad(el, m) { var e = el.closest(".kn-r").querySelector(".kn-e"); e.textContent = m; e.hidden = !m; if (m) el.setAttribute("aria-invalid", "true"); else el.removeAttribute("aria-invalid"); return m ? el : null; }
  function loadAI() {
    if (window.JTAI) return Promise.resolve();
    return new Promise(function (ok, no) { var s = document.createElement("script"); s.src = (window.JT_BASE || "") + "jt-ai.js?v=149"; s.onload = function () { if (window.JTAI) ok(); else no(new Error("ai")); }; s.onerror = function () { no(new Error("ai")); }; document.head.appendChild(s); });
  }

  // ---------- the engine's verdict, read from the same facts the chat gets ----------
  function verdict(ctx, k) {   // k = "career", or "study" for an entrance exam
    var MR = MON[0].join("|"), PR = "(" + MR + ") (\\d{4})(?: से (" + MR + ") (\\d{4}))?", v = { w: [] };
    var line = (ctx.match(new RegExp(k + "time: ([^|\\n]*)")) || [])[1] || "", re = new RegExp(PR, "g"), m;
    while ((m = re.exec(line))) v.w.push({ a: [+m[2], MON[0].indexOf(m[1])], b: m[3] ? [+m[4], MON[0].indexOf(m[3])] : [+m[2], MON[0].indexOf(m[1])] });
    var by = function (h) { return Object.keys(GR).filter(function (g) { return GR[g][0] === h; })[0]; };
    m = (ctx.match(new RegExp(k + "why: ([^|\\n]*)")) || [])[1] || ""; v.k = k; v.tie = /;/.test(m); var d = m.match(/तब (\S+) की महादशा में (\S+) की अंतर्दशा/); if (d) v.d = [by(d[1]), by(d[2])];
    m = (ctx.match(/jobtype: ([^|\n]*)/) || [])[1] || ""; v.job = /^अपना/.test(m) ? "biz" : /^नौकरी/.test(m) ? "job" : m ? "both" : "";
    return v;
  }
  var mo = function (x) { return MON[LX][x[1]] + " " + nb(x[0]); };
  function span(w) {
    var n = new Date(), k = n.getFullYear() * 12 + n.getMonth(), a = w.a[0] * 12 + w.a[1], b = w.b[0] * 12 + w.b[1];
    if (a === b) return mo(w.a);
    return a <= k && k <= b ? T("अभी से " + mo(w.b) + " तक", "Now to " + mo(w.b), "এখন থেকে " + mo(w.b) + " পর্যন্ত") : T(mo(w.a) + " से " + mo(w.b), mo(w.a) + " to " + mo(w.b), mo(w.a) + " থেকে " + mo(w.b));
  }

  // ---------- six classical signs (whole-sign houses; from the Moon when the birth time is not known) ----------
  function signs(o) {
    var c = C.chart({ dob: o.dob, time: o.time || "12:00", lat: o.lat, lng: o.lng, place: o.place }), P = c.P, base = o.time ? c.c.cusps[1].sign : P.Moon.sign;
    var h = function (g) { return (P[g].sign - base + 12) % 12 + 1; }, lord = function (n) { return C.LORD[(base + n - 2) % 12]; }, AS = { Mars: [4, 7, 8], Jupiter: [5, 7, 9], Saturn: [3, 7, 10] };
    var sees = function (g, n) { return (AS[g] || [7]).some(function (a) { return (h(g) + a - 2) % 12 + 1 === n; }); };
    var sit = function (g, n) { return T(gn(g) + " " + hn(n) + " भाव में हैं", cap(gn(g)) + " sits in the " + hn(n) + " house", gn(g) + " " + hn(n) + " ভাবে আছে"); };
    var look = function (g, n) { return T(gn(g) + " " + hn(h(g)) + " भाव से " + hn(n) + " भाव को देखते हैं", cap(gn(g)) + " looks at the " + hn(n) + " house from the " + hn(h(g)), gn(g) + " " + hn(h(g)) + " ভাব থেকে " + hn(n) + " ভাবকে দেখছে"); };
    var touch = function (g, n) { return h(g) === n ? sit(g, n) : sees(g, n) ? look(g, n) : lord(n) === g ? T(gn(g) + " " + hn(n) + " भाव के स्वामी हैं", cap(gn(g)) + " is lord of the " + hn(n) + " house", gn(g) + " " + hn(n) + " ভাবের অধিপতি") : ""; };
    var l10 = lord(10), l6 = lord(6), out = [], s = P.Sun.sign, RN = T("मेष,वृषभ,मिथुन,कर्क,सिंह,कन्या,तुला,वृश्चिक,धनु,मकर,कुंभ,मीन", "Aries,Taurus,Gemini,Cancer,Leo,Virgo,Libra,Scorpio,Sagittarius,Capricorn,Aquarius,Pisces", "মেষ,বৃষ,মিথুন,কর্কট,সিংহ,কন্যা,তুলা,বৃশ্চিক,ধনু,মকর,কুম্ভ,মীন").split(",");
    var inS = T("सूर्य " + RN[s - 1] + " राशि में हैं", "The Sun is in " + RN[s - 1], "সূর্য " + RN[s - 1] + " রাশিতে আছে");
    out.push([s === 1 || s === 5, T("सूर्य मज़बूत राशि में", "The Sun in a strong sign", "সূর্য শক্তিশালী রাশিতে"), inS + (s === 1 ? T(", जो उनकी उच्च राशि है", ", its sign of exaltation", ", যা তার উচ্চ রাশি") : s === 5 ? T(", जो उनकी अपनी राशि है", ", its own sign", ", যা তার নিজের রাশি") : T("। मेष और सिंह सबसे मज़बूत हैं", ". Aries and Leo are the strongest", "। মেষ ও সিংহ সবচেয়ে শক্তিশালী"))]);
    var t = touch("Sun", 10) || (l10 !== "Sun" && P[l10].sign === s ? T("सूर्य दसवें भाव के स्वामी " + gn(l10) + " के साथ हैं", "The Sun is with " + gn(l10) + ", lord of the 10th", "সূর্য দশম ভাবের অধিপতি " + GB[l10] + " সঙ্গে আছে") : "");
    out.push([!!t, T("सूर्य का काम के भाव (10वें) से संबंध", "The Sun linked to the house of work (10th)", "কাজের ভাবের (দশম) সঙ্গে সূর্যের সম্পর্ক"), t || sit("Sun", h("Sun"))]);
    var jm = ["Jupiter", "Mars"].filter(function (g) { return h(g) === 10 || sees(g, 10); });
    out.push([jm.length > 0, T("10वें भाव पर गुरु या मंगल", "Jupiter or Mars on the 10th house", "দশম ভাবে বৃহস্পতি বা মঙ্গল"), jm.length ? jm.map(function (g) { return touch(g, 10); }).join(T("; ", "; ", "; ")) : T("दोनों में से कोई 10वें भाव को नहीं छूता", "Neither of them touches the 10th house", "দুজনের কেউই দশম ভাবকে স্পর্শ করে না")]);
    var hl = h(l10); out.push([[1, 4, 5, 7, 9, 10, 11].indexOf(hl) >= 0, T("10वें भाव के स्वामी अच्छे स्थान में", "Lord of the 10th well placed", "দশম ভাবের অধিপতি ভালো স্থানে"), sit(l10, hl)]);
    var sa = touch("Saturn", 10) || touch("Saturn", 6); out.push([!!sa, T("शनि का काम या सेवा से संबंध", "Saturn linked to work or service", "কাজ বা সেবার সঙ্গে শনির সম্পর্ক"), sa || sit("Saturn", h("Saturn"))]);
    var h6 = h(l6), six = [3, 6, 10, 11].indexOf(h6) >= 0; out.push([six || l6 === l10 || P[l6].sign === P[l10].sign, T("प्रतियोगिता का भाव (6ठा) मज़बूत", "House of competition (6th) strong", "প্রতিযোগিতার ভাব (ষষ্ঠ) শক্তিশালী"), T("इसके स्वामी ", "Its lord: ", "এর অধিপতি ") + sit(l6, h6)]);
    return out;
  }

  var JOB = { job: T("आपकी कुंडली में अपने काम से ज़्यादा सहारा नौकरी को है।", "Your chart supports a job more than your own business.", "আপনার কুণ্ডলীতে নিজের ব্যবসার চেয়ে চাকরির সমর্থন বেশি।"), biz: T("आपकी कुंडली में नौकरी से ज़्यादा सहारा अपने काम को है। नौकरी साथ में सहारा दे सकती है।", "Your chart supports your own work more than a job. A job can still be a support.", "আপনার কুণ্ডলীতে চাকরির চেয়ে নিজের কাজের সমর্থন বেশি। চাকরি পাশে সহায় হতে পারে।"), both: T("आपकी कुंडली में नौकरी और अपना काम, दोनों का सहारा है।", "Your chart supports both a job and your own work.", "আপনার কুণ্ডলীতে চাকরি ও নিজের কাজ, দুয়েরই সমর্থন আছে।") };
  function paint(o, v, sg) {
    var ok = sg.filter(function (x) { return x[0]; }).length, w = v.w, h = w.length ? v.k === "study" ? T("परीक्षा के लिए सबसे अनुकूल समय", "Most favourable period for the exam", "পরীক্ষার জন্য সবচেয়ে অনুকূল সময়") : T("सबसे अनुकूल समय", "Most favourable period", "সবচেয়ে অনুকূল সময়") : T("अगले 12 साल में कोई एक समय अलग से नहीं उभरता", "No single period stands out in the next 12 years", "আগামী ১২ বছরে আলাদা করে কোনও একটি সময় উঠে আসছে না");
    return '<h2 tabindex="-1">' + h + "</h2>" + (w.length ? '<p class="nk-big">' + span(w[0]) + "</p>" + (v.d && v.d[0] && v.d[1] ? "<p>" + T("तब " + gn(v.d[0]) + " की महादशा में " + gn(v.d[1]) + " की अंतर्दशा रहेगी" + (v.tie ? ", जो आपके " + (v.k === "study" ? "पढ़ाई" : "काम") + " के भावों से जुड़ी है।" : "।"), "This is the antardasha of " + gn(v.d[1]) + " in the mahadasha of " + gn(v.d[0]) + (v.tie ? ", linked to the houses of " + (v.k === "study" ? "study" : "work") + " in your chart." : "."), "তখন " + GB[v.d[0]] + " মহাদশায় " + GB[v.d[1]] + " অন্তর্দশা থাকবে" + (v.tie ? ", যা আপনার " + (v.k === "study" ? "পড়াশোনার" : "কাজের") + " ভাবের সঙ্গে যুক্ত।" : "।")) + "</p>" : "") + (w[1] ? "<p>" + T("उसके बाद: ", "After that: ", "তার পরে: ") + "<b>" + span(w[1]) + "</b></p>" : "") : "<p>" + T("इसका मतलब “नहीं लगेगी” नहीं है। नीचे के संकेत और एक्सपर्ट का उत्तर देखिए।", "This does not mean “no job”. See the signs below and the expert’s answer.", "এর মানে “হবে না” নয়। নীচের লক্ষণ আর এক্সপার্টের উত্তর দেখুন।") + "</p>") +
      (JOB[v.job] ? "<p>" + JOB[v.job] + "</p>" : "") + '<p class="kn-n">' + T("यह ज्योतिष का संभावित समय है, " + (v.k === "study" ? "परिणाम" : "नियुक्ति") + " की तारीख़ नहीं। बाक़ी समय में भी तैयारी और परीक्षा जारी रखिए।", "This is a likely period in astrology, not a " + (v.k === "study" ? "result date" : "date of appointment") + ". Keep preparing and taking exams at other times too.", "এটি জ্যোতিষের সম্ভাব্য সময়, " + (v.k === "study" ? "ফলাফলের" : "নিয়োগের") + " তারিখ নয়। অন্য সময়েও প্রস্তুতি আর পরীক্ষা চালিয়ে যান।") + (o.time ? "" : " " + T("जन्म समय नहीं दिया, इसलिए गणना चंद्र राशि से है और समय कुछ महीने बदल सकता है।", "No birth time was given, so this is read from the Moon sign and the period can shift by some months.", "জন্মসময় দেওয়া নেই, তাই গণনা চন্দ্র রাশি থেকে, আর সময় কয়েক মাস বদলাতে পারে।")) + "</p>" +
      "<h2>" + T("नौकरी के 6 में से " + ok + " संकेत आपकी कुंडली में", ok + " of 6 job signs are in your chart", "চাকরির ৬টির মধ্যে " + nb(ok) + "টি লক্ষণ আপনার কুণ্ডলীতে") + '</h2><ul class="nk-w">' + sg.map(function (x) { return "<li" + (x[0] ? ' class="g"' : "") + "><span><b>" + x[1] + "</b><small>" + x[2] + "</small></span><em>" + (x[0] ? T("है", "Yes", "আছে") : T("नहीं", "No", "নেই")) + "</em></li>"; }).join("") + '</ul><p class="kn-n">' + T("कम संकेत का मतलब “नहीं लगेगी” नहीं है। मेहनत और सही परीक्षा चुनना सबसे ज़्यादा असर करता है।", "Fewer signs do not mean “no job”. Effort and choosing the right exam matter most.", "কম লক্ষণ মানে “হবে না” নয়। পরিশ্রম আর ঠিক পরীক্ষা বেছে নেওয়াই সবচেয়ে বেশি কাজ করে।") + "</p>" +
      '<div id="nkAI" class="kn-ai"></div><div class="nk-go" id="nkAct"><a class="kn-btn" href="' + T("career-report.html", "en/career-report.html", "bn/career-report.html") + '">' + T("करियर रिपोर्ट, अगले 10 साल, ₹99", "Career Report, next 10 years, ₹99", "কেরিয়ার রিপোর্ট, আগামী ১০ বছর, ₹৯৯") + '</a><button type="button" class="kn-btn line" data-ask>' + T("ज्योतिष एक्सपर्ट से और पूछें", "Ask the Jyotish Expert more", "জ্যোতিষ এক্সপার্টকে আরও জিজ্ঞাসা করুন") + '</button><p><a class="kn-lk" href="' + T("shiksha-report.html", "en/shiksha-report.html", "bn/shiksha-report.html") + '">' + T("शिक्षा रिपोर्ट ₹99", "Education Report ₹99", "শিক্ষা রিপোর্ট ₹৯৯") + '</a> <button type="button" class="kn-lk" data-edit>' + T("विवरण बदलें", "Change the details", "তথ্য বদলান") + "</button></p></div>";
  }

  var out = $("#nkRes"), run = 0;
  f.addEventListener("submit", function (e) {
    e.preventDefault(); var pl = $("#nkPlace"), sx = $("#nkGender"), goal = $("#nkGoal").value;
    var b = [f.querySelector("[data-dmy]").jt.check(true), bad(pl, pl.dataset.lat ? "" : T("शहर सूची में से चुनिए।", "Choose the city from the list.", "তালিকা থেকে শহর বেছে নিন।")), bad(sx, sx.value ? "" : T("एक चुनिए।", "Choose one.", "একটি বেছে নিন।"))].filter(Boolean)[0];
    if (b) { b.focus(); return; }
    var o = { name: "", dob: $("#nkDob").value, time: $("#nkTime").value, place: pl.value.trim(), lat: parseFloat(pl.dataset.lat), lng: parseFloat(pl.dataset.lng), gender: sx.value }, g = GOALS[goal] || GOALS.sarkari, me = ++run;
    var q = T("मेरी " + g[0] + " कब लगेगी? मेरी कुंडली में नौकरी और परीक्षा के योग बताइए।", "When will I get a " + g[1] + "? Tell me the job and exam indications in my chart.", "আমার " + g[2] + " কবে হবে? আমার কুণ্ডলীতে চাকরি ও পরীক্ষার যোগ বলুন।"); if (goal === "neet") q = T("मुझे प्रवेश परीक्षा में सफलता कब मिलेगी? मेरी कुंडली में पढ़ाई, परीक्षा और आगे नौकरी के योग बताइए।", "When will I succeed in the entrance exam? Tell me the study, exam and later job indications in my chart.", "প্রবেশিকা পরীক্ষায় আমি কবে সফল হব? আমার কুণ্ডলীতে পড়াশোনা, পরীক্ষা আর পরে চাকরির যোগ বলুন।");
    var bt = f.querySelector("[type=submit]"), tx = bt.textContent; bt.disabled = true; bt.textContent = T("कुंडली देखी जा रही है…", "Reading your chart…", "কুণ্ডলী দেখা হচ্ছে…"); C.track("calc_naukri", { goal: goal });
    var fin = function () { bt.disabled = false; bt.textContent = tx; };
    C.ready(function () {
      loadAI().then(function () { return window.JTAI.useChart(o); }).then(function () { return window.JTAI._context(q); }).then(function (ctx) {
        out.innerHTML = paint(o, verdict(ctx, goal === "neet" ? "study" : "career"), signs(o)); fin(); document.body.classList.add("nk-done"); out.scrollIntoView({ block: "start" }); out.querySelector("h2").focus({ preventScroll: true });
        window.JTAIL.block($("#nkAI"), { mode: "career", persona: "arjun", lang: G, q: q, title: T("ज्योतिष एक्सपर्ट पंडित अर्जुन का उत्तर", "Answer from Jyotish Expert Pandit Arjun", "জ্যোতিষ এক্সপার্ট পণ্ডিত অর্জুনের উত্তর"), load: T("आपका उत्तर लिखा जा रहा है…", "Writing your answer…", "আপনার উত্তর লেখা হচ্ছে…"), note: T("यह उत्तर AI ने ऊपर की गणना से लिखा है।", "This answer was written by AI from the calculation above.", "এই উত্তর AI উপরের গণনা থেকে লিখেছে।"),
          ctx: "READING LANGUAGE: " + T("Hindi in Devanagari", "English", "Bengali") + ".\nGoal: " + g[1] + (o.time ? "" : "\nBirth time not given.") + "\n" + ctx,
          onFail: function () { if (me === run) $("#nkAI").innerHTML = '<p class="kn-n">' + T("विस्तृत उत्तर अभी नहीं बन सका। ऊपर की गणना पूरी है। नीचे से एक्सपर्ट से सीधे पूछ सकते हैं।", "The detailed answer could not be written just now. The calculation above is complete. You can ask the expert directly below.", "বিস্তারিত উত্তর এখন লেখা গেল না। উপরের গণনা সম্পূর্ণ। নীচে থেকে এক্সপার্টকে সরাসরি জিজ্ঞাসা করতে পারেন।") + "</p>"; } });
      }).catch(function (x) { console.error(x); fin(); bad(pl, T("कुंडली नहीं बन सकी। इंटरनेट देखकर दोबारा दबाइए।", "The chart could not be made. Check the internet and tap again.", "কুণ্ডলী তৈরি করা গেল না। ইন্টারনেট দেখে আবার চাপুন।")); });
    }, function () { fin(); bad(pl, T("गणना लोड नहीं हुई। इंटरनेट देखकर दोबारा दबाइए।", "The calculation did not load. Check the internet and tap again.", "গণনা লোড হয়নি। ইন্টারনেট দেখে আবার চাপুন।")); });
  });
  $("#nkPlaceList").addEventListener("mousedown", function () { setTimeout(function () { if ($("#nkPlace").dataset.lat) bad($("#nkPlace"), ""); }, 60); });
  $("#nkGender").addEventListener("change", function () { if (this.value) bad(this, ""); });
  out.addEventListener("click", function (e) {
    if (e.target.closest("[data-edit]")) { run++; document.body.classList.remove("nk-done"); out.innerHTML = ""; $("#form").scrollIntoView({ block: "start" }); }
    else if (e.target.closest("[data-ask]")) {
      if (window.JTAI && window.JTAI.setPersona) window.JTAI.setPersona("arjun"); C.track("naukri_ask");
      var q = T("मेरी नौकरी के लिए कौन-सा उपाय सबसे अच्छा रहेगा?", "Which remedy is best for my job?", "আমার চাকরির জন্য কোন উপায়টি সবচেয়ে ভালো হবে?"); if (window.JT_ASK) window.JT_ASK(q); else if (window.JTAI && window.JTAI.openFloating) window.JTAI.openFloating(q);
    }
  });
})();
