/* Jyotish Tark — the hand and the birth chart together (hi, en, bn): who the visitor is (name, man or woman), the birth details, the chart, and the periods
   on which both agree. The chart comes from jt-engine.js; nothing is invented here: where the two do not meet, that is said. Used by jt-hast.js and jt-jod-report.js. */
(function () {
  "use strict";
  var P = window.JTVP, T = P.T, L = P.EN ? 1 : P.BN ? 2 : 0, esc = P.esc, DAY = 864e5, YR = 365.25 * DAY;
  function num(n) { return P.BN ? String(n).replace(/\d/g, function (d) { return "০১২৩৪৫৬৭৮৯"[d]; }) : String(n); }
  function dig(v) { return String(v || "").replace(/[०-९]/g, function (c) { return "०१२३४५६७८९".indexOf(c); }).replace(/[০-৯]/g, function (c) { return "০১২৩৪৫৬৭৮৯".indexOf(c); }); }
  var PL = { Sun: ["सूर्य", "Sun", "সূর্য"], Moon: ["चंद्र", "Moon", "চন্দ্র"], Mars: ["मंगल", "Mars", "মঙ্গল"], Mercury: ["बुध", "Mercury", "বুধ"], Jupiter: ["गुरु", "Jupiter", "গুরু"], Venus: ["शुक्र", "Venus", "শুক্র"], Saturn: ["शनि", "Saturn", "শনি"], Rahu: ["राहु", "Rahu", "রাহু"], Ketu: ["केतु", "Ketu", "কেতু"], Asc: ["लग्न", "Ascendant", "লগ্ন"] };
  var SG = [["मेष", "Aries", "মেষ"], ["वृषभ", "Taurus", "বৃষ"], ["मिथुन", "Gemini", "মিথুন"], ["कर्क", "Cancer", "কর্কট"], ["सिंह", "Leo", "সিংহ"], ["कन्या", "Virgo", "কন্যা"], ["तुला", "Libra", "তুলা"], ["वृश्चिक", "Scorpio", "বৃশ্চিক"], ["धनु", "Sagittarius", "ধনু"], ["मकर", "Capricorn", "মকর"], ["कुंभ", "Aquarius", "কুম্ভ"], ["मीन", "Pisces", "মীন"]];
  var NK = [["अश्विनी", "Ashwini", "অশ্বিনী"], ["भरणी", "Bharani", "ভরণী"], ["कृत्तिका", "Krittika", "কৃত্তিকা"], ["रोहिणी", "Rohini", "রোহিণী"], ["मृगशिरा", "Mrigashira", "মৃগশিরা"], ["आर्द्रा", "Ardra", "আর্দ্রা"], ["पुनर्वसु", "Punarvasu", "পুনর্বসু"], ["पुष्य", "Pushya", "পুষ্যা"], ["आश्लेषा", "Ashlesha", "অশ্লেষা"], ["मघा", "Magha", "মঘা"], ["पूर्वा फाल्गुनी", "Purva Phalguni", "পূর্বফাল্গুনী"], ["उत्तरा फाल्गुनी", "Uttara Phalguni", "উত্তরফাল্গুনী"], ["हस्त", "Hasta", "হস্তা"], ["चित्रा", "Chitra", "চিত্রা"], ["स्वाति", "Swati", "স্বাতী"], ["विशाखा", "Vishakha", "বিশাখা"], ["अनुराधा", "Anuradha", "অনুরাধা"], ["ज्येष्ठा", "Jyeshtha", "জ্যেষ্ঠা"], ["मूल", "Mula", "মূলা"], ["पूर्वाषाढ़ा", "Purva Ashadha", "পূর্বাষাঢ়া"], ["उत्तराषाढ़ा", "Uttara Ashadha", "উত্তরাষাঢ়া"], ["श्रवण", "Shravana", "শ্রবণা"], ["धनिष्ठा", "Dhanishtha", "ধনিষ্ঠা"], ["शतभिषा", "Shatabhisha", "শতভিষা"], ["पूर्वा भाद्रपद", "Purva Bhadrapada", "পূর্বভাদ্রপদ"], ["उत्तरा भाद्रपद", "Uttara Bhadrapada", "উত্তরভাদ্রপদ"], ["रेवती", "Revati", "রেবতী"]];
  var MO = T("जनवरी,फ़रवरी,मार्च,अप्रैल,मई,जून,जुलाई,अगस्त,सितंबर,अक्टूबर,नवंबर,दिसंबर", "January,February,March,April,May,June,July,August,September,October,November,December", "জানুয়ারি,ফেব্রুয়ারি,মার্চ,এপ্রিল,মে,জুন,জুলাই,আগস্ট,সেপ্টেম্বর,অক্টোবর,নভেম্বর,ডিসেম্বর").split(",");
  function my(d) { return MO[d.getMonth()] + " " + num(d.getFullYear()); }
  function span(w) { var a = my(w.start), b = my(w.end); return a === b ? a : T(a + " से " + b, a + " to " + b, a + " থেকে " + b); }
  // ---------- the calculation parts are only fetched when birth details are given ----------
  function js(src, ok9) { return new Promise(function (ok, no) { if (ok9()) return ok(); var o = document.querySelector('script[data-s="' + src + '"]'), s = o || document.createElement("script"); s.addEventListener("load", ok); s.addEventListener("error", function () { s.remove(); no(new Error("net")); }); if (!o) { s.src = src; s.dataset.s = src; document.head.appendChild(s); } }); }
  function load() { return Promise.all([js("astronomy.min.js?v=1", function () { return window.Astronomy; }), js("birth-chart-calculator.js?v=4", function () { return window.BirthChartCalculator; })]).then(function () { return js("jt-engine.js?v=11", function () { return window.JTE; }); }); }
  /* b: { dob: "YYYY-MM-DD", time: "HH:MM", lat, lng, place, g: "male"|"female"|"other" } */
  function chart(b) { return load().then(function () { var d = b.dob.split("-").map(Number), t = b.time.split(":").map(Number), z = window.BirthChartCalculator.resolveHistoricalTzOffsetMinutes({ year: d[0], month: d[1], day: d[2], hour: t[0], minute: t[1], lat: b.lat, lng: b.lng, place: b.place }); return window.JTE.buildChart(new Date(Date.UTC(d[0], d[1] - 1, d[2], t[0], t[1]) - z.tzMinutes * 6e4), b.lat, b.lng); }); }

  // ---------- the areas of life read in both ----------
  var AR = {
    career: { n: ["काम और करियर", "Work and career", "কাজ ও কেরিয়ার"], palm: ["build", "turn", "self", "self2", "open", "work", "late"], h: [10] },
    dhan: { n: ["पैसा और बचत", "Money and savings", "টাকা ও সঞ্চয়"], palm: ["build", "fame", "late"], h: [2, 11] },
    vivah: { n: ["विवाह और रिश्ता", "Marriage and bond", "বিবাহ ও সম্পর্ক"], palm: ["bond"], h: [7] },
    videsh: { n: ["यात्रा और दूर का स्थान", "Travel and far places", "যাত্রা ও দূরের জায়গা"], palm: [], h: [12, 9, 7] } };
  function lordOf(c, h) { return window.JTE.SIGN_LORD[(c.ascSign + h - 2) % 12 + 1]; }
  // planets that speak for an area: lords and occupants of its houses and its natural significator
  function sig(c, k, g) { var o = {}; AR[k].h.forEach(function (h) { o[lordOf(c, h)] = 1; Object.keys(c.grahas).forEach(function (p) { if (p !== "Asc" && c.grahas[p].house === h) o[p] = 1; }); }); ({ career: ["Saturn", "Sun"], dhan: ["Jupiter"], vivah: g === "female" ? ["Jupiter", "Venus"] : ["Venus"], videsh: ["Rahu"] })[k].forEach(function (p) { o[p] = 1; }); return o; }
  // the favourable periods of an area, from the chart alone: { own: the next two, all: every one of the next 12 years }. The hand speaks of nature, the chart of
  // time (3 Jan 2027: the two scales named different years and nobody could trust either). Same call as chat, paid reports and free kundali, so the same answer.
  function match(c, k, A, b) {
    var E = window.JTE, from = new Date(), a = { vivah: 21, career: 18, dhan: 18, videsh: 16 }[k], lo = new Date(+new Date(b.dob + "T12:00:00") + a * YR); if (from < lo) from = lo;
    var W = E.clearWindows(c, k, from, new Date(+from + 12 * YR), { max: 40, minDays: 35, gender: b.g === "female" ? "female" : "male" }).map(function (w) { return { start: new Date(w.start), end: new Date(w.end), dasha: w.dasha }; });
    return { own: W.slice(0, 2), all: W };
  }
  // how strong is an area: in the hand from its lines and signs, in the chart from house, lord and significator. 2 strong, 1 good, 0 asks for patience
  function force(c, k, x, b) {
    var s = x.s || {}, a = String(x.a || "").split(","), G = (x.g && x.g.L) || {}, has = function (l) { return l.filter(function (i) { return a.indexOf(i) >= 0; }).length; }, D = function (l) { var d = String((G.D || {})[l] || ""); return d.length === 6 ? d.split("").reduce(function (u, v) { return u + +v; }, 0) / 6 : 1.5; }, h = 0;
    if (k === "career") h = (s.fate && s.fate !== "no" ? (s.fate === "late" ? 0.6 : 1) + (D("fate") >= 2 ? 0.5 : 0) : 0) + (s.sun === "present" ? 0.8 : 0) + Math.min(0.8, 0.3 * has(["rise", "guru_v", "shani_v", "sun_v", "sun_one", "fate_two", "fate_sun", "fate_guru", "head_guru"]));
    if (k === "dhan") h = (s.fate && s.fate !== "no" ? 0.8 : 0) + (s.sun === "present" ? 0.6 : 0) + Math.min(1.2, 0.5 * has(["money_tri", "budh", "budh_v", "budh_tri", "head_budh", "fish", "sun_tri", "sun_trn"])) + (s.head_length === "long" ? 0.3 : 0);
    if (k === "vivah") h = (s.affection ? 0.7 : 0) + (s.heart_form === "deep" ? 0.7 : s.heart_form === "chained" ? -0.2 : 0.2) + (s.heart_start === "between" || s.heart_start === "fork" ? 0.4 : 0.2) + (has(["mar_one", "guru_cross"]) ? 0.4 : 0);
    if (k === "videsh") h = 0.9 * has(["tr_long", "life_out", "tr_wrist"]) + (s.fate === "moon" ? 0.6 : 0) + 0.2 * has(["tr_short", "moon_join"]);
    var v = window.JTE.analyzeArea(c, k, { gender: b.g === "female" ? "female" : "male" }).verdict, e = v.label === "dridh-shubh" || v.total >= 5 ? 2 : v.label === "dridh-kathin" || v.total < -2 ? 0 : 1; return { palm: h >= 1.5 ? 2 : h >= 0.7 ? 1 : 0, chart: e, v: v };
  }

  // ---------- facts for the AI ----------
  var DG = { uchcha: "exalted", moolatrikona: "strong (moolatrikona)", swa: "in own sign", neecha: "debilitated" };
  function who(b) { return b && b.g ? "VISITOR: " + (b.g === "female" ? "a WOMAN: in Hindi use feminine forms for her (आप करती हैं, सकती हैं, रही हैं)" : b.g === "male" ? "a MAN: in Hindi use masculine forms for him (आप करते हैं, सकते हैं, रहे हैं), never feminine ones" : "in Hindi use the respectful masculine plural (आप करते हैं)") + ". Never call the visitor he or she; say you." : ""; }
  function run(c, t) { return window.JTE.runningAt(c.dasha, t || new Date()); }
  function when(w) { return span(w) + (w.pk ? " (strongest: " + span(w.pk) + ")" : ""); }
  // short: two lines for the free talk; otherwise everything the report's letter needs
  function facts(c, b, x, A, short) {
    var g = c.grahas, r = run(c), o = [who(b), "BIRTH CHART (calculated, final): ascendant " + SG[c.ascSign - 1][L] + ", Moon sign " + SG[g.Moon.sign - 1][L] + ", birth star " + NK[g.Moon.nakshatra.id - 1][L] + ". Running period: " + r.slice(0, 2).map(function (q) { return PL[q.lord][L]; }).join(" – ") + (r[1] ? " until " + my(r[1].end) : "") + "."], ks = short ? ["career", "vivah"] : Object.keys(AR), ST = ["asks for patience", "good with effort", "strong"];
    if (!short) o.push("PLANETS: " + Object.keys(g).filter(function (p) { return p !== "Asc"; }).map(function (p) { var d = p === "Rahu" || p === "Ketu" ? "" : DG[window.JTE.dignity(p, g[p].sign)]; return PL[p][L] + " in " + SG[g[p].sign - 1][L] + ", house " + g[p].house + (d ? ", " + d : ""); }).join("; "));
    ks.forEach(function (k) { var m = match(c, k, A, b), f = force(c, k, x, b); o.push("AREA " + AR[k].n[L] + (short ? "" : ": in the hand " + ST[f.palm] + ", in the chart " + ST[f.chart]) + ". " + (m.own.length ? "FAVOURABLE PERIODS (from the chart; tradition, not fixed dates): " + m.own.map(when).join("; then ") : "No clear period in the next years: say so") + "."); });
    return o.join("\n");
  }
  // a year named by the AI that is nowhere in the facts is a mistake: gives those sentences
  function wrong(t, f) { var Y = {}; (dig(f).match(/\b(19|20)\d\d\b/g) || []).forEach(function (y) { Y[y] = 1; }); dig(f).replace(/\b(20\d\d)\b\D{1,24}\b(20\d\d)\b/g, function (m, a, z) { for (var i = +a; i <= +z && z - a < 30; i++) Y[i] = 1; }); return String(t || "").split(/[।\n]|\.(?:\s|$)/).filter(function (s) { return (dig(s).match(/\b(19|20)\d\d\b/g) || []).some(function (y) { return !Y[y]; }); }).map(function (s) { return s.trim(); }); }
  // Hindi verbs for "आप": the written texts use the masculine respectful form; for a woman they are turned, clause by clause, only where आप is the subject
  var FEM = [[/([\u0900-\u097F]+)ते (हैं|हों|हो|रहते|रहें)/g, "$1ती $2"], [/रहे (हैं|हों|थे)/g, "रही $1"], [/(गए|चुके|पाए) (हैं|हों)/g, function (m, a, z) { return ({ "गए": "गई", "चुके": "चुकी", "पाए": "पाई" })[a] + " " + z; }], [/([\u0900-\u097F]+)एँगे/g, "$1एँगी"], [/([\u0900-\u097F]+)ेंगे/g, "$1ेंगी"], [/ती रहते /g, "ती रहती "], [/टिके रहती/g, "टिकी रहती"]];
  function sex(t, g) {
    if (P.EN || P.BN || !t) return t; if (g !== "female") return String(t).replace(/(आप(?! ?की| ?के| ?का| ?को| ?से| ?ने)[^।?!\n,]{0,80}?)(चाहती|सकती|रही|सोचती|रखती|करती|समझती|जानती|लेती|देती|पाती|होती|बनाती|देखती|चलती|निभाती) (हैं|हों)/g, function (m, a, v, h) { return a + v.replace(/ती$/, "ते").replace(/रही$/, "रहे") + " " + h; });
    return String(t).split(/([।?!\n,:;]+)/).map(function (c) { if (!/(^|[\s>*“"(])आप(?=\s)(?!\s+(की|के|का|को|से|ने|पर|में|जैस))/.test(c) || /लोग आप|(^|\s)वे\s/.test(c)) return c; FEM.forEach(function (r) { c = c.replace(r[0], r[1]); }); return c; }).join("");
  }

  // ---------- the form ----------
  var KEY = "jt-jod-me";
  function saved() { try { return JSON.parse(P.ls(KEY) || "{}") || {}; } catch (e) { return {}; } }
  /* o: { host, change(b) }. b: { name, g, dob, time, place, lat, lng, full, minor }. Name and man/woman are always needed, the birth details only for the joint reading */
  function form(o) {
    var m = saved(), me = { lat: m.lat, lng: m.lng, place: m.place || "" }, d = (m.dob || "--").split("-"), G = [["male", T("पुरुष", "Man", "পুরুষ")], ["female", T("महिला", "Woman", "মহিলা")], ["other", T("अन्य", "Other", "অন্যান্য")]];
    o.host.innerHTML = '<div class="jj"><label class="kn-l" for="jjN">' + T("आपका नाम", "Your name", "আপনার নাম") + '</label><input id="jjN" class="kn-i" type="text" maxlength="60" autocomplete="name" value="' + esc(m.name || "") + '"><fieldset class="kn-r jj-g"><legend>' + T("आप", "You are", "আপনি") + '</legend><div class="kn-g three">' + G.map(function (q) { return '<label><input type="radio" name="jjG" value="' + q[0] + '"' + (m.g === q[0] ? " checked" : "") + ' autocomplete="off"><span>' + q[1] + "</span></label>"; }).join("") + '</div></fieldset><details class="jj-b"' + (m.dob ? " open" : "") + "><summary>" + T("जन्म का विवरण भी जोड़िए (चाहें तो)", "Add your birth details too (if you like)", "জন্মের তথ্যও দিন (ইচ্ছে হলে)") + "<small>" + T("फिर हाथ और कुंडली साथ पढ़े जाते हैं, और समय महीनों तक मिलता है।", "Then the hand and the birth chart are read together, and the time is given to the month.", "তাহলে হাত ও কুণ্ডলী একসঙ্গে পড়া হয়, আর সময় মাস পর্যন্ত মেলে।") + '</small></summary><div class="jj-d"><span class="kn-l">' + T("जन्म तिथि", "Date of birth", "জন্ম তারিখ") + '</span><div class="jj-3">' + [["jjD", T("दिन", "Day", "দিন"), 2, d[2]], ["jjM", T("महीना", "Month", "মাস"), 2, d[1]], ["jjY", T("साल", "Year", "সাল"), 4, d[0]]].map(function (q) { return '<label><input id="' + q[0] + '" class="kn-i" type="text" inputmode="numeric" maxlength="' + q[2] + '" autocomplete="off" value="' + esc(q[3] || "") + '"><small>' + q[1] + "</small></label>"; }).join("") + '</div><label class="kn-l" for="jjT">' + T("जन्म का समय", "Time of birth", "জন্মের সময়") + '</label><input id="jjT" class="kn-i" type="time" value="' + esc(m.time || "") + '"><p class="kn-n">' + T("समय जितना सही होगा, महीना उतना सही आएगा।", "The closer the time, the closer the months.", "সময় যত ঠিক হবে, মাস তত ঠিক আসবে।") + '</p><label class="kn-l" for="jjP">' + T("जन्म का शहर", "City of birth", "জন্মের শহর") + '</label><div class="jj-p"><input id="jjP" class="kn-i" type="text" autocomplete="off" role="combobox" aria-expanded="false" aria-controls="jjL" value="' + esc(m.place || "") + '"><ul id="jjL" role="listbox" hidden></ul></div><p class="kn-n">' + T("यह विवरण आपके फ़ोन पर रहता है। रिपोर्ट लेने पर ऑर्डर के साथ सहेजा जाता है।", "These details stay on your phone. If you buy the report they are kept with the order.", "এই তথ্য আপনার ফোনেই থাকে। রিপোর্ট নিলে অর্ডারের সঙ্গে রাখা হয়।") + '</p></div></details><p class="kn-e" role="alert" hidden></p></div>';
    var $ = function (s) { return o.host.querySelector(s); }, ul = $("#jjL"), ip = $("#jjP"), er = $(".kn-e"), at = -1, hits = [];
    function get() {
      var y = +dig($("#jjY").value), mo = +dig($("#jjM").value), da = +dig($("#jjD").value), g = ($('[name="jjG"]:checked') || {}).value || "", b = { name: $("#jjN").value.trim(), g: g, dob: "", time: $("#jjT").value, place: me.place, lat: me.lat, lng: me.lng }, t = new Date(y, mo - 1, da), any = $("#jjY").value || $("#jjM").value || $("#jjD").value || b.time || ip.value.trim();
      if (y > 1900 && t.getFullYear() === y && t.getMonth() === mo - 1 && t.getDate() === da && t < new Date()) { b.dob = y + "-" + ("0" + mo).slice(-2) + "-" + ("0" + da).slice(-2); b.by = y; var n = new Date(); b.age = n.getFullYear() - y - (n.getMonth() < mo - 1 || (n.getMonth() === mo - 1 && n.getDate() < da) ? 1 : 0); b.minor = b.age < 18; }
      b.full = !!(b.dob && /^\d\d:\d\d/.test(b.time) && b.lat != null && ip.value.trim() === b.place); b.half = !!any && !b.full; b.time = b.time.slice(0, 5); return b;
    }
    // need: "who" = name and man/woman; "all" = birth details as well. Gives the first thing that is missing, in words, and goes there
    function miss(need) {
      var b = get(), q = b.name.length < 2 ? ["#jjN", T("पहले अपना नाम लिखिए।", "Write your name first.", "আগে নিজের নাম লিখুন।")] : !b.g ? ['[name="jjG"]', T("पुरुष या महिला चुनिए, ताकि पढ़ते समय आपको सही तरह से कहा जाए।", "Choose man or woman, so that the reading speaks of you rightly.", "পুরুষ বা মহিলা বাছুন, যাতে পড়ার সময় ঠিকভাবে বলা হয়।")] : null;
      if (!q && need === "all") q = !b.dob ? ["#jjD", T("जन्म तिथि पूरी और सही भरिए।", "Fill in the full, correct date of birth.", "জন্ম তারিখ পুরো ও ঠিক করে দিন।")] : !/^\d\d:\d\d/.test(b.time) ? ["#jjT", T("जन्म का समय भरिए।", "Fill in the time of birth.", "জন্মের সময় দিন।")] : !b.full ? ["#jjP", T("जन्म का शहर सूची में से चुनिए।", "Choose the city of birth from the list.", "জন্মের শহর তালিকা থেকে বাছুন।")] : b.minor ? ["#jjY", T("यह रिपोर्ट 18 साल और उससे ऊपर वालों के लिए है।", "This report is for people of 18 and over.", "এই রিপোর্ট ১৮ বছর ও তার বেশি বয়সীদের জন্য।")] : null;
      er.hidden = !q; er.textContent = q ? q[1] : ""; if (q) { if (need === "all") $(".jj-b").open = true; var e = $(q[0]); e.focus({ preventScroll: true }); e.scrollIntoView({ block: "center", behavior: "smooth" }); } return q ? q[1] : "";
    }
    function tell() { var b = get(); P.ls(KEY, JSON.stringify({ name: b.name, g: b.g, dob: b.dob, time: b.time, place: b.place, lat: b.lat, lng: b.lng })); er.hidden = true; if (o.change) o.change(b); }
    function shut() { ul.hidden = true; ip.setAttribute("aria-expanded", "false"); at = -1; }
    function pick(i) { var h = hits[i]; if (!h) return; ip.value = me.place = h.label; me.lat = h.lat; me.lng = h.lng; shut(); tell(); }
    function list() { var q = ip.value.trim(); if (q.length < 2) return shut(); load().then(function () { if (ip.value.trim() !== q) return; hits = window.BirthChartCalculator.searchPlaces(q, 6); ul.innerHTML = hits.length ? hits.map(function (h, i) { return '<li role="option" data-i="' + i + '" aria-selected="' + (i === at) + '">' + esc(h.label) + "</li>"; }).join("") : '<li class="no">' + T("नहीं मिला। पास का बड़ा शहर अंग्रेज़ी में लिखिए।", "Not found. Write the nearest large city.", "পাওয়া গেল না। কাছের বড় শহর ইংরেজিতে লিখুন।") + "</li>"; ul.hidden = false; ip.setAttribute("aria-expanded", "true"); }, function () { er.textContent = P.err("net"); er.hidden = false; }); }
    ip.addEventListener("input", function () { me.lat = me.lng = undefined; me.place = ""; at = -1; list(); }); ip.addEventListener("blur", function () { setTimeout(shut, 200); });
    ip.addEventListener("keydown", function (e) { if (ul.hidden) return; if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); at = (at + (e.key === "ArrowDown" ? 1 : hits.length - 1)) % hits.length; ul.querySelectorAll("li").forEach(function (l, i) { l.setAttribute("aria-selected", i === at); }); } else if (e.key === "Enter") { e.preventDefault(); pick(Math.max(0, at)); } else if (e.key === "Escape") shut(); });
    ul.addEventListener("pointerdown", function (e) { var l = e.target.closest("[data-i]"); if (l) { e.preventDefault(); pick(+l.dataset.i); } });
    o.host.addEventListener("change", tell); o.host.addEventListener("input", function (e) { var a = { jjD: "#jjM", jjM: "#jjY" }[e.target.id]; if (a && dig(e.target.value).length === 2) $(a).focus(); });
    $(".jj-b").addEventListener("toggle", function () { if (this.open) load().catch(function () { /* asked again later */ }); });
    if (m.name || m.dob) setTimeout(function () { if (o.change) o.change(get()); }, 0);
    return { get: get, miss: miss, open: function () { $(".jj-b").open = true; } };
  }
  window.JTJod = { form: form, chart: chart, match: match, force: force, facts: facts, who: who, wrong: wrong, sex: sex, span: span, my: my, run: run, lordOf: lordOf, AR: AR, PL: PL, SG: SG, NK: NK, L: L, num: num, load: load };
})();
