/* Home page: one box, many tools (tabs).
   Kundali tab = the existing form. Other tabs (Gun Milan, KP, Numerology) take the details here and open the
   tool's own page with them filled in and the result already shown (jt-site.js reads sessionStorage "jt_pf").
   "My question" tab = a 3-step guide: pick a topic -> birth details -> 2 free insights from the real chart
   (Vedic Parashari, the site's own engine) + the exact timing / remedies offered as the ₹199 / ₹301 options. */
(function () {
  "use strict";
  var R = document.getElementById("jht"); if (!R) return;
  // phones: every field keeps to its grid cell (iPhone date/time inputs have a wide built-in size and overlapped the next column)
  (function () { var st = document.createElement("style"); st.textContent = ".jht input,.jht select,.jhB-form input,.jhB-form select{width:100%;min-width:0;max-width:100%;box-sizing:border-box}" +
    ".jht-fs>*,.jht-fs label,.jht-fs div,.jhB-form .row>*,.jhB-form .jh-form>*{min-width:0}" +
    "@supports (-webkit-touch-callout:none){.jht input[type=date],.jht input[type=time],.jhB-form input[type=date]{-webkit-appearance:none;appearance:none;display:block;text-align:left}}"; document.head.appendChild(st); })();
  var EN = R.getAttribute("data-lang") === "en", PRE = EN ? "../" : "";
  var BN = R.getAttribute("data-lang") === "bn", BW = BN ? {"Place of birth": "জন্মস্থান", "First letters of the city, e.g. Del": "শহরের নাম ইংরেজিতে, যেমন Kol", "Name": "নাম", "e.g. Rahul": "যেমন Rahul", "Date of birth": "জন্মতারিখ", "Birth time": "জন্মসময়", "Please fill the boxes marked in red": "লাল ঘেরা ঘরগুলো ভরুন", " — choose the birth place from the list.": " — জন্মস্থান তালিকা থেকে বাছুন।", "Gun Milan (36 points)": "কোষ্ঠী মিলান (৩৬ গুণ)", "Birth details of both — Ashtakoot score, Mangal dosha and Nadi/Bhakoot exceptions open at once.": "দুজনের জন্মতথ্য দিন — অষ্টকূট মিলান, মঙ্গল দোষ ও পরিহার তখনই, বাংলায়।", "👨 Boy": "👨 পাত্র (ছেলে)", "👩 Girl": "👩 পাত্রী (মেয়ে)", "See the match →": "মিলান দেখুন →", "Free KP chart": "বিনামূল্যে KP কুণ্ডলী", "Sub-lords, cusps and ruling planets — made at once on the KP page.": "সাব-লর্ড, কাস্প ও রুলিং প্ল্যানেট — KP পেজে তখনই তৈরি হয় (English-এ)।", "Your birth details": "আপনার জন্মতথ্য", "See my KP chart →": "KP কুণ্ডলী দেখুন →", "Numerology": "সংখ্যাতত্ত্ব", "Root number, destiny number, name number and this year’s personal year — free.": "মূলাঙ্ক, ভাগ্যাঙ্ক, নামাঙ্ক ও এ বছরের ব্যক্তিগত বছর — বিনামূল্যে (English-এ)।", "Your details": "আপনার তথ্য", "Full name": "পুরো নাম (ইংরেজি অক্ষরে)", "See my report →": "রিপোর্ট দেখুন →", "Steps": "ধাপ", "Question": "প্রশ্ন", "Birth details": "জন্মতথ্য", "Free insights": "বিনামূল্যে ইঙ্গিত", "What is your question about?": "আপনার প্রশ্ন কী নিয়ে?", "Pick one — you get 2 free insights from your real birth chart.": "একটি বাছুন — জ্যোতিষ এক্সপার্ট বাংলায় উত্তর দেবে, আপনার নিজের কুণ্ডলী দেখে।", "Change": "বদলান", "Career & job": "কেরিয়ার ও চাকরি", "Marriage & relationship": "বিয়ে ও সম্পর্ক", "Money & business": "অর্থ ও ব্যবসা", "Health & mind": "স্বাস্থ্য ও মন", "Saturn / Rahu": "শনি / রাহুর প্রভাব"} : {};
  // Bengali: "my question" opens the AI chat, which answers in Bengali
  var BQ = { career: "আমার কেরিয়ার ও চাকরি কেমন যাবে? কুণ্ডলী দেখে বলুন।", marriage: "আমার বিয়ে ও সম্পর্ক নিয়ে কুণ্ডলী কী বলছে?", money: "আমার অর্থ ও ব্যবসার অবস্থা কবে ভালো হবে?", health: "আমার মন ও স্বাস্থ্য নিয়ে কুণ্ডলী কী ইঙ্গিত দেয়?", shani: "আমার উপর এখন শনি বা রাহুর কী প্রভাব চলছে?" };
  var T = function (h, e) { return EN ? e : BN ? BW[e] || e : h; };
  var K = R.querySelector('[data-p="k"]'), X = R.querySelector(".jht-x");
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function ga(n, p) { try { if (window.gtag) window.gtag("event", n, p || {}); } catch (e) { /* */ } }

  // ---------- scripts on demand ----------
  var loading = {};
  function script(src) {
    if (loading[src]) return loading[src];
    return (loading[src] = new Promise(function (ok, no) { var s = document.createElement("script"); s.src = PRE + src; s.async = false; s.onload = ok; s.onerror = function () { delete loading[src]; no(new Error(src)); }; document.head.appendChild(s); }));
  }
  function need(list) { return list.reduce(function (p, x) { return p.then(function () { return x[0]() ? null : script(x[1]); }); }, Promise.resolve()); }
  var PLACES = [function () { return window.BirthChartCalculator; }, "birth-chart-calculator.js?v=3"];
  function chartReady() {
    return need([[function () { return window.Astronomy; }, "astronomy.min.js?v=1"], PLACES,
      [function () { return window.JTKP; }, "kp-engine.js?v=3"], [function () { return window.JTKPX; }, "kp-extra.js?v=3"], [function () { return window.JTCalc; }, EN ? "jt-calc-en.js?v=4" : "jt-calc.js?v=4"]]);
  }

  // ---------- fields ----------
  function inp(id, label, type, req, ph) {
    return '<label>' + label + (req ? " *" : "") + '<input id="' + id + '" type="' + type + '"' + (type === "date" ? ' min="1900-01-01" max="2100-12-31"' : "") + (ph ? ' placeholder="' + esc(ph) + '"' : "") + (type === "text" ? ' autocomplete="off"' : "") + "></label>";
  }
  function place(id) {
    return '<label class="jht-pl">' + T("जन्म स्थान", "Place of birth") + ' *<input id="' + id + '" type="text" autocomplete="off" role="combobox" aria-autocomplete="list" aria-expanded="false" placeholder="' +
      T("शहर के 2-3 अक्षर, जैसे Luc", "First letters of the city, e.g. Del") + '"><ul class="jht-ac" role="listbox" hidden></ul></label>';
  }
  function person(p, title, o) {
    return '<fieldset class="jht-fs"><legend>' + title + "</legend>" + inp(p + "n", T("नाम", "Name"), "text", o.nameReq, T("जैसे Rahul", "e.g. Rahul")) +
      inp(p + "d", T("जन्म तिथि", "Date of birth"), "date", 1) + (o.time ? inp(p + "t", T("जन्म समय", "Birth time"), "time", 1) : "") + (o.place ? place(p + "p") : "") + "</fieldset>";
  }
  function wirePlaces(box) {
    box.querySelectorAll(".jht-pl input").forEach(function (el) {
      var list = el.parentNode.querySelector(".jht-ac"), items = [];
      var pick = function (x) { el.value = x.label; el.dataset.lat = x.lat; el.dataset.lng = x.lng; list.hidden = true; el.setAttribute("aria-expanded", "false"); };
      el.addEventListener("focus", function () { need([PLACES]).catch(function () { /* offline */ }); }, { once: true });
      el.addEventListener("input", function () {
        delete el.dataset.lat; delete el.dataset.lng; var q = el.value.trim();
        items = q && window.BirthChartCalculator ? window.BirthChartCalculator.searchPlaces(q, 6) : [];
        list.innerHTML = items.map(function (x, i) { return '<li role="option" data-i="' + i + '">' + esc(x.label) + "</li>"; }).join("");
        list.hidden = !items.length; el.setAttribute("aria-expanded", String(!!items.length));
      });
      el.addEventListener("keydown", function (e) { if (e.key === "Enter" && !list.hidden && items[0]) { e.preventDefault(); pick(items[0]); } else if (e.key === "Escape") list.hidden = true; });
      list.addEventListener("mousedown", function (e) { var li = e.target.closest("li"); if (li) { e.preventDefault(); pick(items[+li.dataset.i]); } });
      el.addEventListener("blur", function () { setTimeout(function () { list.hidden = true; }, 150); });
    });
  }
  function val(id) { var el = document.getElementById(id); return el ? el.value.trim() : ""; }
  // read one person; place must come from the list (or the first match of what was typed)
  function readP(p, o, miss) {
    var r = { name: val(p + "n"), dob: val(p + "d"), time: o.time ? val(p + "t") : "", place: "", lat: NaN, lng: NaN };
    if (o.nameReq && !r.name) miss.push(document.getElementById(p + "n"));
    if (!/^\d{4}-\d{2}-\d{2}$/.test(r.dob)) miss.push(document.getElementById(p + "d"));
    if (o.time && !r.time) miss.push(document.getElementById(p + "t"));
    if (o.place) {
      var el = document.getElementById(p + "p");
      if (!el.dataset.lat && el.value.trim() && window.BirthChartCalculator) { var f = window.BirthChartCalculator.searchPlaces(el.value.trim(), 1)[0]; if (f) { el.value = f.label; el.dataset.lat = f.lat; el.dataset.lng = f.lng; } }
      if (!el.dataset.lat) miss.push(el); else { r.place = el.value; r.lat = +el.dataset.lat; r.lng = +el.dataset.lng; }
    }
    return r;
  }
  function fail(box, miss) {
    var e = box.querySelector(".jht-err"); e.hidden = false;
    e.textContent = T("कृपया लाल घेरे वाले खाने भरें", "Please fill the boxes marked in red") + (miss.some(function (m) { return m && m.closest(".jht-pl"); }) ? T(" — जन्म स्थान सूची में से चुनें।", " — choose the birth place from the list.") : EN ? "." : "।");
    box.querySelectorAll("[aria-invalid]").forEach(function (x) { x.removeAttribute("aria-invalid"); });
    miss.forEach(function (m) { if (m) m.setAttribute("aria-invalid", "true"); });
    if (miss[0]) miss[0].focus();
  }
  // hand the details to the tool's page; jt-site.js fills its form and runs it
  function go(page, fields, submit, ev) {
    try { sessionStorage.setItem("jt_pf", JSON.stringify({ to: page, f: fields, s: submit, t: Date.now() })); } catch (e) { /* private mode: the page opens empty */ }
    ga("home_tool", { tool: ev }); location.href = page;
  }
  var btn = function (t) { return '<div class="jht-go"><button type="submit" class="jh-btn p">' + t + '</button><p class="jht-err" role="alert" hidden></p></div>'; };

  // ---------- panels ----------
  var P = {
    m: function () {
      return '<form class="jht-f" novalidate><h2>' + T("गुण मिलान (36 गुण)", "Gun Milan (36 points)") + '</h2><p class="sm">' + T("दोनों का जन्म विवरण — अष्टकूट मिलान, मंगल दोष और नाड़ी-भकूट परिहार उसी पेज पर तुरंत।", "Birth details of both — Ashtakoot score, Mangal dosha and Nadi/Bhakoot exceptions open at once.") + "</p>" +
        '<div class="jht-2">' + person("b", T("👨 वर (लड़का)", "👨 Boy"), { time: 1, place: 1 }) + person("g", T("👩 कन्या (लड़की)", "👩 Girl"), { time: 1, place: 1 }) + "</div>" + btn(T("मिलान देखें →", "See the match →")) + "</form>";
    },
    kp: function () {
      return '<form class="jht-f" novalidate><h2>' + T("मुफ़्त KP कुंडली", "Free KP chart") + '</h2><p class="sm">' + T("सब-लॉर्ड, कस्प और रूलिंग प्लैनेट — KP पेज पर तुरंत बनती है।", "Sub-lords, cusps and ruling planets — made at once on the KP page.") + "</p>" +
        '<div class="jht-1">' + person("kp", T("आपका जन्म विवरण", "Your birth details"), { time: 1, place: 1, nameReq: 1 }) + "</div>" + btn(T("KP कुंडली देखें →", "See my KP chart →")) + "</form>";
    },
    n: function () {
      return '<form class="jht-f" novalidate><h2>' + T("अंक ज्योतिष", "Numerology") + '</h2><p class="sm">' + T("मूलांक, भाग्यांक, नामांक और इस साल का व्यक्तिगत वर्ष — मुफ़्त।", "Root number, destiny number, name number and this year’s personal year — free.") + "</p>" +
        '<div class="jht-1"><fieldset class="jht-fs"><legend>' + T("आपका विवरण", "Your details") + "</legend>" + inp("nmd", T("जन्म तिथि", "Date of birth"), "date", 1) + inp("nmn", T("पूरा नाम (अंग्रेज़ी अक्षरों में)", "Full name"), "text", 0, "Rahul Sharma") + "</fieldset></div>" + btn(T("रिपोर्ट देखें →", "See my report →")) + "</form>";
    },
    w: function () { return '<div class="jht-f jht-w">' + step1() + "</div>"; }
  };
  var SUB = {
    m: function (box) {
      var miss = [], b = readP("b", { time: 1, place: 1 }, miss), g = readP("g", { time: 1, place: 1 }, miss); if (miss.length) return fail(box, miss);
      if (BN) return go("bn/kundali-milan.html", [["b", b], ["g", g]].reduce(function (l, x) { return l.concat([["n", x[1].name], ["d", x[1].dob], ["t", x[1].time], ["p", x[1].place]].map(function (y) { return ['.bk-m [name="' + x[0] + y[0] + '"]', y[1]]; })); }, []), ".bk-m", "milan");
      go("guna-milan-calculator.html", [["#gbName", b.name], ["#gbDob", b.dob], ["#gbTime", b.time], ["#gbPlace", b.place, b.lat, b.lng], ["#ggName", g.name], ["#ggDob", g.dob], ["#ggTime", g.time], ["#ggPlace", g.place, g.lat, g.lng]], "#gmForm", "milan");
    },
    kp: function (box) {
      var miss = [], a = readP("kp", { time: 1, place: 1, nameReq: 1 }, miss); if (miss.length) return fail(box, miss);
      go((BN ? "en/" : "") + "kp-astrology.html", [["#kpName", a.name], ["#kpDob", a.dob], ["#kpTime", a.time], ["#kpPlace", a.place, a.lat, a.lng]], "#kpForm", "kp");
    },
    n: function (box) {
      var d = val("nmd"); if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) return fail(box, [document.getElementById("nmd")]);
      go((BN ? "en/" : "") + "numerology.html", [['#nmMainForm [name="dob"]', d], ['#nmMainForm [name="nm"]', val("nmn")]], "#nmMainForm", "numerology");
    }
  };

  // ---------- "my question": 3 steps ----------
  var W = [
    ["career", "💼", "करियर व नौकरी", "Career & job", 10],
    ["marriage", "💍", "विवाह व रिश्ता", "Marriage & relationship", 7],
    ["money", "💰", "धन व व्यापार", "Money & business", 2],
    ["health", "🌿", "स्वास्थ्य व मन", "Health & mind", 1],
    ["shani", "🪐", "शनि / राहु का असर", "Saturn / Rahu", 0]
  ];
  var worry = null;
  var dots = function (n) { return '<ol class="jht-steps" aria-label="' + T("चरण", "Steps") + '">' + [1, 2, 3].map(function (i) { return '<li class="' + (i < n ? "d" : i === n ? "on" : "") + '"><b>' + i + "</b>" + [T("प्रश्न", "Question"), T("जन्म विवरण", "Birth details"), T("मुफ़्त संकेत", "Free insights")][i - 1] + "</li>"; }).join("") + "</ol>"; };
  function step1() {
    return (BN ? "" : dots(1)) + "<h2>" + T("आपका प्रश्न किस बारे में है?", "What is your question about?") + '</h2><p class="sm">' + T("एक चुनें — आपकी असली कुंडली से 2 मुफ़्त संकेत मिलेंगे।", "Pick one — you get 2 free insights from your real birth chart.") + '</p><div class="jht-wy">' +
      W.map(function (w) { return '<button type="button" data-w="' + w[0] + '"><i>' + w[1] + "</i>" + T(w[2], w[3]) + "</button>"; }).join("") + "</div>";
  }
  function step2() {
    var w = W.filter(function (x) { return x[0] === worry; })[0];
    return dots(2) + '<button type="button" class="jht-back" data-back="1">← ' + T("बदलें", "Change") + "</button><h2>" + w[1] + " " + T(w[2], w[3]) + '</h2><form class="jht-wf" novalidate><div class="jht-1">' +
      person("w", T("आपका जन्म विवरण", "Your birth details"), { time: 1, place: 1 }) + '</div><p class="sm">' + T("जन्म समय पता न हो तो अंदाज़े का समय डालें — लग्न बदल सकता है।", "If you don’t know the birth time, enter your best guess — the ascendant may change.") + "</p>" + btn(T("मेरे संकेत दिखाएँ →", "Show my insights →")) + "</form>";
  }
  var RH = ["मेष", "वृषभ", "मिथुन", "कर्क", "सिंह", "कन्या", "तुला", "वृश्चिक", "धनु", "मकर", "कुंभ", "मीन"], RE = ["Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo", "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces"];
  var PH = { Sun: "सूर्य", Moon: "चंद्रमा", Mars: "मंगल", Mercury: "बुध", Jupiter: "गुरु", Venus: "शुक्र", Saturn: "शनि", Rahu: "राहु", Ketu: "केतु" };
  var PLS = ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn", "Rahu", "Ketu"];
  var MON = EN ? ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"] : ["जन", "फ़र", "मार्च", "अप्रै", "मई", "जून", "जुला", "अग", "सित", "अक्टू", "नव", "दिस"];
  var pn = function (p) { return EN ? p : PH[p]; }, rn = function (s) { return EN ? RE[s - 1] : RH[s - 1]; };
  var ym = function (t) { var d = new Date(t); return MON[d.getUTCMonth()] + " " + d.getUTCFullYear(); };
  var ord = function (h) { return EN ? h + (h === 1 ? "st" : h === 2 ? "nd" : h === 3 ? "rd" : "th") : h + "वें"; };
  var TOPIC = { career: ["करियर", "career"], marriage: ["विवाह", "marriage"], money: ["धन", "money"], health: ["स्वास्थ्य", "health"] };
  function houseLine(X, h, topic) {
    var lord = X.lordOfH(h), lh = X.rh[lord], dg = X.dign(lord), occ = PLS.filter(function (p) { return X.rh[p] === h; });
    var sign = ((X.lagS + h - 2) % 12) + 1;
    var kind = [1, 4, 7, 10, 5, 9].indexOf(lh) >= 0 ? "good" : [6, 8, 12].indexOf(lh) >= 0 ? "hard" : "grow";
    var mean = {
      good: T("यह मज़बूत जगह (केंद्र/त्रिकोण) है — इस विषय में मेहनत का फल मिलने की क्षमता अच्छी है।", "This is a strong place (kendra/trikona) — the chart supports results from your effort here."),
      hard: T("यह 6/8/12वाँ भाव है — यहाँ देरी, रुकावट या ज़्यादा मेहनत के योग बनते हैं; सही समय और सही कदम से बात संभलती है।", "This is the 6th/8th/12th house — it brings delays or extra effort; the right timing and steps make the difference."),
      grow: T("यह भाव समय के साथ बढ़त देता है — शुरुआत धीमी, फिर लगातार सुधार।", "This placement grows with time — a slow start, then steady improvement.")
    }[kind];
    var d = dg === "ex" ? T(" (उच्च — बलवान)", " (exalted — strong)") : dg === "own" ? T(" (अपनी राशि — बलवान)", " (own sign — strong)") : dg === "deb" ? T(" (नीच राशि — इसे सहारे की ज़रूरत)", " (debilitated — needs support)") : "";
    return "<b>" + T(h + "वाँ भाव (" + topic[0] + ")", "House " + h + " (" + topic[1] + ")") + ":</b> " + T(rn(sign) + " राशि; इसका स्वामी " + pn(lord) + d + " आपकी कुंडली के " + ord(lh) + " भाव में है। ", rn(sign) + "; its lord " + pn(lord) + d + " sits in your " + ord(lh) + " house. ") +
      (occ.length ? T("इस भाव में " + occ.map(pn).join(", ") + " भी है। ", occ.map(pn).join(", ") + " also sit" + (occ.length > 1 ? "" : "s") + " in this house. ") : "") + mean;
  }
  function insights(o) {
    var r = window.JTCalc.chart({ dob: o.dob, time: o.time, lat: o.lat, lng: o.lng, place: o.place }), c = r.c, X = r.X, now = new Date(), out = [];
    X.lagS = c.cusps[1].sign;
    var head = T("लग्न " + rn(X.lagS) + " · चंद्र राशि " + rn(r.P.Moon.sign), "Ascendant " + rn(X.lagS) + " · Moon sign " + rn(r.P.Moon.sign));
    var cd = null; try { cd = window.JTKP.currentDasha(c.dasha, now); } catch (e) { /* */ }
    if (worry === "shani") {
      try {
        var ss = X.sadeSati(new Date(now.getTime() - 3 * 365.25 * 864e5), new Date(now.getTime() + 15 * 365.25 * 864e5)), t = now.getTime(), on = null, nx = null;
        ss.episodes.forEach(function (e) { if (t >= e.start && t < e.end) on = e; else if (e.start > t && !nx) nx = e; });
        var dh = (ss.dhaiya || []).filter(function (d) { return t >= d.start && t < d.end; })[0];
        out.push("<b>" + T("शनि साढ़ेसाती", "Saturn’s sade sati") + ":</b> " + (on ? T("अभी चल रही है (" + ym(on.start) + " – " + ym(on.end) + ")। यह मेहनत, धैर्य और ज़िम्मेदारी का समय है — डरने की नहीं, अनुशासन की ज़रूरत है।", "running now (" + ym(on.start) + " – " + ym(on.end) + "). It is a time of hard work, patience and responsibility — it needs discipline, not fear.")
          : T("अभी नहीं चल रही।", "not running now.") + (dh ? T(" पर शनि की ढैय्या (चंद्र से " + dh.h + "वाँ) " + ym(dh.end) + " तक है।", " But Saturn’s dhaiya (" + dh.h + "th from the Moon) runs till " + ym(dh.end) + ".") : "") + (nx ? T(" अगली साढ़ेसाती: " + ym(nx.start) + " से।", " Next sade sati: from " + ym(nx.start) + ".") : "")));
      } catch (e) { /* */ }
      out.push("<b>" + T("राहु–केतु", "Rahu–Ketu") + ":</b> " + T("राहु आपके " + ord(X.rh.Rahu) + " और केतु " + ord(X.rh.Ketu) + " भाव में हैं। राहु वाले भाव के विषय में तेज़ इच्छा और अचानक बदलाव आते हैं; केतु वाले भाव में मन कुछ उदासीन रहता है।",
        "Rahu is in your " + ord(X.rh.Rahu) + " and Ketu in your " + ord(X.rh.Ketu) + " house. Rahu’s house brings strong desire and sudden change; in Ketu’s house the mind feels detached.") + (cd && (cd.md.lord === "Rahu" || cd.md.lord === "Saturn" || cd.ad.lord === "Rahu" || cd.ad.lord === "Saturn") ? T(" अभी " + pn(cd.md.lord) + " की महादशा / " + pn(cd.ad.lord) + " की अंतर्दशा चल रही है, इसलिए इनका असर अभी ज़्यादा महसूस होगा।", " You are now in " + pn(cd.md.lord) + " mahadasha / " + pn(cd.ad.lord) + " antardasha, so their effect is felt more now.") : ""));
    } else {
      var w = W.filter(function (x) { return x[0] === worry; })[0], h = w[4], topic = TOPIC[worry];
      out.push(houseLine(X, h, topic));
      if (cd) {
        var md = cd.md.lord, lord = X.lordOfH(h), owns = [];
        for (var i = 1; i <= 12; i++) if (X.lordOfH(i) === md) owns.push(i);
        var linked = md === lord || X.rh[md] === h || owns.indexOf(h) >= 0;
        out.push("<b>" + T("अभी का समय", "Your period now") + ":</b> " + T(pn(md) + " की महादशा (" + ym(cd.md.end) + " तक), " + pn(cd.ad.lord) + " की अंतर्दशा (" + ym(cd.ad.end) + " तक)। ", pn(md) + " mahadasha (till " + ym(cd.md.end) + "), " + pn(cd.ad.lord) + " antardasha (till " + ym(cd.ad.end) + "). ") +
          (linked ? T(pn(md) + " सीधे आपके " + h + "वें भाव से जुड़ा है — इसलिए " + topic[0] + " के मामलों पर यह समय सीधा असर डालता है।", pn(md) + " is directly linked to your " + ord(h) + " house — so this period acts directly on " + topic[1] + " matters.")
            : T(pn(md) + " का " + h + "वें भाव से सीधा संबंध नहीं है; " + topic[0] + " में बड़ा मोड़ आम तौर पर उस ग्रह की दशा या अंतर्दशा में आता है जो इस भाव से जुड़ा हो (यहाँ " + pn(lord) + ")।", pn(md) + " is not directly linked to your " + ord(h) + " house; big turns in " + topic[1] + " usually come in the period of a planet tied to this house (here " + pn(lord) + ").")));
      }
    }
    return { head: head, out: out };
  }
  function step3(o) {
    var box = X.querySelector(".jht-w");
    box.innerHTML = dots(3) + '<div class="jht-wait"><span class="jht-spin" aria-hidden="true"></span>' + T("आपकी कुंडली बन रही है…", "Making your chart…") + "</div>";
    chartReady().then(function () {
      var I = insights(o), bot = !EN && window.jtBotOpen;
      var b = function (id, label, href) { return bot ? '<button type="button" class="jh-btn ' + (id === "a15" ? "p" : "s") + '" data-jt-bot="plan:' + id + '">' + label + "</button>" : '<a class="jh-btn ' + (id === "a15" ? "p" : "s") + '" href="' + href + '">' + label + "</a>"; };
      box.innerHTML = dots(3) + '<button type="button" class="jht-back" data-back="2">← ' + T("बदलें", "Change") + "</button><h2>" + T("आपके 2 मुफ़्त संकेत", "Your 2 free insights") + '</h2><p class="sm">' + esc(I.head) + " · " + T("वैदिक पाराशरी (लाहिरी) गणना", "Vedic Parashari (Lahiri) calculation") + '</p><ol class="jht-ins">' +
        I.out.map(function (x) { return "<li>" + x + "</li>"; }).join("") + '</ol><div class="jht-lock"><b>🔒 ' + T("कब होगा — सटीक समय, और आपके लिए उपाय", "When — the exact timing, and remedies for you") + "</b><p>" +
        T("यह आपकी पूरी कुंडली, दशा और गोचर देखकर ज्योतिषी ज्ञानेंद्र सिंह तोमर खुद बताते हैं:", "Astrologer Gyanendra Singh Tomar works this out himself from your full chart, dasha and transits:") + '</p><div class="jht-cta">' +
        b("rem", T("उपाय WhatsApp संदेश से — ₹199", "Remedies by WhatsApp message — ₹199"), "consultation.html") + b("a15", T("15 मिनट कॉल — ₹301", "15-minute call — ₹301"), "consultation.html") + b("f5", T("पहली 5 मिनट कॉल मुफ़्त", "First 5-minute call free"), "consultation.html") + '<a class="jh-btn s" href="kundali-se-poochho.html">' + T("एक प्रश्न का लिखित उत्तर — ₹101", "Written answer to one question — ₹101") + "</a>" +
        '</div><button type="button" class="jht-ai">✨ ' + T("इसी कुंडली से एक्सपर्ट से मुफ़्त पूछें", "Ask Jyotish Expert free with this chart") + "</button></div>";
      ga("home_worry_result", { worry: worry });
      box.querySelector(".jht-ai").addEventListener("click", function () {
        var q = { career: T("मेरी कुंडली के अनुसार करियर में आगे क्या करूँ?", "Going by my chart, what should I do next in my career?"), marriage: T("मेरी कुंडली विवाह के बारे में क्या कहती है?", "What does my chart say about marriage?"), money: T("धन बढ़ाने के लिए मेरी कुंडली क्या कहती है?", "What does my chart say about growing money?"), health: T("मेरी कुंडली के अनुसार स्वास्थ्य व मन के लिए क्या ध्यान रखूँ?", "Going by my chart, what should I keep in mind for health and mind?"), shani: T("शनि और राहु का मेरी कुंडली पर अभी क्या असर है?", "What are Saturn and Rahu doing in my chart now?") }[worry];
        script("jt-ai.js?v=47").then(function () { return window.JTAI.useChart(o); }).then(function () { if (window.JT_ASK) window.JT_ASK(q); }).catch(function () { if (window.JT_ASK) window.JT_ASK(q); });
      });
    }).catch(function () { box.innerHTML = dots(3) + '<p class="jht-err">' + T("कुंडली नहीं बन सकी — इंटरनेट जाँचकर दोबारा कोशिश करें।", "Couldn’t make the chart — check the internet and try again.") + "</p>"; });
  }
  function wireW(box) {
    box.addEventListener("click", function (e) {
      var w = e.target.closest("[data-w]"), bk = e.target.closest("[data-back]");
      if (w && BN) { ga("home_worry", { worry: w.getAttribute("data-w") }); if (window.JT_ASK) window.JT_ASK(BQ[w.getAttribute("data-w")]); return; }
      if (w) { worry = w.getAttribute("data-w"); box.innerHTML = step2(); wirePlaces(box); var f = box.querySelector("#wd"); if (f) f.focus(); ga("home_worry", { worry: worry }); }
      else if (bk) { box.innerHTML = bk.getAttribute("data-back") === "1" || !worry ? step1() : step2(); if (box.querySelector(".jht-pl")) wirePlaces(box); }
    });
    box.addEventListener("submit", function (e) {
      e.preventDefault(); var miss = [], o = readP("w", { time: 1, place: 1 }, miss); if (miss.length) return fail(box, miss); step3(o);
    });
  }

  // ---------- tabs ----------
  var cur = "k";
  function show(t) {
    cur = t;
    R.querySelectorAll(".jht-tabs [role=tab]").forEach(function (b) { b.setAttribute("aria-selected", String(b.getAttribute("data-t") === t)); b.tabIndex = b.getAttribute("data-t") === t ? 0 : -1; });
    if (t === "k") { K.hidden = false; X.hidden = true; return; }
    K.hidden = true; X.hidden = false; X.innerHTML = P[t]();
    var box = X.firstChild;
    if (t === "w") wireW(box); else { wirePlaces(box); box.addEventListener("submit", function (e) { e.preventDefault(); SUB[t](box); }); }
    ga("home_tab", { tab: t });
  }
  R.querySelector(".jht-tabs").addEventListener("click", function (e) { var b = e.target.closest("[role=tab]"); if (b && b.getAttribute("data-t") !== cur) show(b.getAttribute("data-t")); });
  R.querySelector(".jht-tabs").addEventListener("keydown", function (e) {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return; var tabs = [].slice.call(R.querySelectorAll(".jht-tabs [role=tab]")), i = tabs.findIndex(function (b) { return b.getAttribute("data-t") === cur; });
    var n = tabs[(i + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length]; show(n.getAttribute("data-t")); n.focus();
  });
  if (location.hash === "#chinta") show("w");
})();
