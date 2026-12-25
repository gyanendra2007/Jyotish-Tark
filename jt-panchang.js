/* Jyotish Tark: today's panchang for Lucknow and every city page (hi, en). All times come from panchang-engine.js for window.JT_LOC
   (city page, or the visitor's own place through jt-cities.js). Choghadiya: 8 equal parts of the day and 8 of the night. */
(function () {
  "use strict";
  var P = window.JTP, H = document.getElementById("pcAng"); if (!P || !H) return;
  var $ = function (s) { return document.querySelector(s); }, EN = document.documentElement.lang === "en", T = function (h, e) { return EN ? e : h; };
  var LOC = window.JT_LOC || P.CITIES.lucknow, TZ = LOC.tz, CITY = EN ? LOC.en : LOC.hi;
  var ga = function (n, d) { try { if (window.gtag) window.gtag("event", n, d || {}); } catch (e) { /* */ } };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var pad = function (n) { return ("0" + n).slice(-2); }, MO = T("जनवरी,फ़रवरी,मार्च,अप्रैल,मई,जून,जुलाई,अगस्त,सितंबर,अक्टूबर,नवंबर,दिसंबर", "January,February,March,April,May,June,July,August,September,October,November,December").split(","), WD = T("रविवार,सोमवार,मंगलवार,बुधवार,गुरुवार,शुक्रवार,शनिवार", "Sunday,Monday,Tuesday,Wednesday,Thursday,Friday,Saturday").split(",");
  var RA = T("मेष,वृषभ,मिथुन,कर्क,सिंह,कन्या,तुला,वृश्चिक,धनु,मकर,कुंभ,मीन", "Aries,Taurus,Gemini,Cancer,Leo,Virgo,Libra,Scorpio,Sagittarius,Capricorn,Aquarius,Pisces").split(","), NA = T("अश्विनी,भरणी,कृत्तिका,रोहिणी,मृगशिरा,आर्द्रा,पुनर्वसु,पुष्य,आश्लेषा,मघा,पूर्वाफाल्गुनी,उत्तराफाल्गुनी,हस्त,चित्रा,स्वाति,विशाखा,अनुराधा,ज्येष्ठा,मूल,पूर्वाषाढ़ा,उत्तराषाढ़ा,श्रवण,धनिष्ठा,शतभिषा,पूर्वाभाद्रपद,उत्तराभाद्रपद,रेवती", "Ashwini,Bharani,Krittika,Rohini,Mrigashira,Ardra,Punarvasu,Pushya,Ashlesha,Magha,Purva Phalguni,Uttara Phalguni,Hasta,Chitra,Swati,Vishakha,Anuradha,Jyeshtha,Mula,Purva Ashadha,Uttara Ashadha,Shravana,Dhanishta,Shatabhisha,Purva Bhadrapada,Uttara Bhadrapada,Revati").split(",");
  function say12(h, m) { var t = (h % 12 || 12) + ":" + pad(m); return EN ? t + (h < 12 ? " am" : " pm") : (h < 4 ? "रात " : h < 12 ? "सुबह " : h < 16 ? "दोपहर " : h < 19 ? "शाम " : "रात ") + t; }
  function words(s) { return String(s).replace(/(\d\d):(\d\d) (AM|PM)(?: \((\d+) [^)]*\))?/g, function (_, h, m, a, d) { return say12((+h % 12) + (a === "PM" ? 12 : 0), +m) + (d ? T(" (अगले दिन)", " (next day)") : ""); }); }
  function span(s) { return rng.apply(null, words(s).split(" - ")); }
  function rng(a, b) { var x = a.split(" "), y = b.split(" "); return EN ? (x[1] === y[1] ? x[0] : a) + " to " + b : a + " से " + (x[0] === y[0] ? y.slice(1).join(" ") : b); }
  function at(dt) { var q = P.parts(new Date(dt.getTime() + 30000), TZ); return say12(q.H, q.M); }
  var now = function () { return P.parts(new Date(), TZ); }, today = function () { var q = now(); return q.y + "-" + pad(q.m) + "-" + pad(q.d); }, key = today(), day = null;
  var get = function (k) { var a = k.split("-"); return P.day(+a[0], +a[1], +a[2], window.JT_LOC); };
  var plus = function (k, n) { var d = new Date(k + "T00:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
  var date = function (k, s) { var d = new Date(k + "T00:00:00Z"); return s ? d.getUTCDate() + " " + MO[d.getUTCMonth()] + ", " + WD[d.getUTCDay()] : WD[d.getUTCDay()] + ", " + d.getUTCDate() + " " + MO[d.getUTCMonth()] + " " + d.getUTCFullYear(); };
  var li = function (a, b, c) { return "<li><span><b>" + esc(a) + "</b>" + (b ? "<small>" + esc(b) + "</small>" : "") + "</span><span>" + esc(c) + "</span></li>"; };
  function limb(label, s) { var m = /^(.*?) \((?:till )?(.*?)(?: तक)?\), (?:उपरांत|then) (.*)$/.exec(s); return m ? li(label, T(words(m[2]) + " तक, फिर " + m[3], "till " + words(m[2]) + ", then " + m[3]), m[1]) : li(label, "", words(s)); }

  // ---------- choghadiya ----------
  var CH = ["उद्वेग", "चर", "लाभ", "अमृत", "काल", "शुभ", "रोग"], CE = ["Udveg", "Char", "Labh", "Amrit", "Kaal", "Shubh", "Rog"], GOOD = [0, 1, 1, 1, 0, 1, 0], DS = [0, 3, 6, 2, 5, 1, 4], NS = [5, 1, 4, 0, 3, 6, 2];
  function chog(k) {
    var d = get(k), s = d.raw.sunrise, e = d.raw.sunset, n = get(plus(k, 1)).raw.sunrise, out = [], i, p = (e - s) / 8, q = (n - e) / 8;
    for (i = 0; i < 8; i++) out.push({ c: (DS[d.dow] + i) % 7, s: new Date(+s + p * i), e: new Date(+s + p * (i + 1)) });
    for (i = 0; i < 8; i++) out.push({ c: (NS[d.dow] + 5 * i) % 7, s: new Date(+e + q * i), e: new Date(+e + q * (i + 1)), n: 1 });
    return out;
  }
  function chogRows(list) { var t = Date.now(); return list.map(function (x) { var on = t >= x.s && t < x.e; return "<li" + (on ? ' class="pc-on"' : "") + "><span><b>" + (EN ? CE : CH)[x.c] + (on ? " <i>" + T("अभी", "now") + "</i>" : "") + "</b><small>" + rng(at(x.s), at(x.e)) + '</small></span><em class="' + (GOOD[x.c] ? "pc-g" : "pc-b") + '">' + (GOOD[x.c] ? T("अच्छा", "Good") : T("टालें", "Avoid")) + "</em></li>"; }).join(""); }

  // ---------- what is running now ----------
  function live() {
    var d = get(today()), q = now(), m = q.H * 60 + q.M, mn = function (x) { var a = x.split(":"); return +a[0] * 60 + +a[1]; }, c = function (x) { var a = x.split(":"); return say12(+a[0], +a[1]); };
    var W = [[T("राहु काल", "Rahu Kaal"), d.w.rahu, 0], [T("यमगंड", "Yamaganda"), d.w.yama, 0]]; if (d.dow !== 3) W.push([T("अभिजित मुहूर्त", "Abhijit muhurat"), d.w.abhijit, 1]); W.push([T("शुभ चौघड़िया", "Good choghadiya"), d.w.amrit, 1]);
    var on = W.filter(function (w) { return m >= mn(w[1][0]) && m < mn(w[1][1]); })[0], nx = W.filter(function (w) { return mn(w[1][0]) > m; }).sort(function (a, b) { return mn(a[1][0]) - mn(b[1][0]); })[0], x = $("#pcNow");
    x.className = "pc-now" + (on ? on[2] ? " g" : " b" : "");
    x.innerHTML = on ? "<b>" + (on[2] ? T("अभी अच्छा समय: ", "Good time now: ") : T("अभी नया काम न शुरू करें: ", "Do not start new work now: ")) + "</b>" + on[0] + T(", " + c(on[1][1]) + " तक", ", till " + c(on[1][1])) : "<b>" + T("अभी सामान्य समय है. ", "Ordinary time now. ").replace(". ", T("। ", ". ")) + "</b>" + (nx ? T("अगला: " + nx[0] + ", " + c(nx[1][0]) + " से", "Next: " + nx[0] + ", from " + c(nx[1][0])) : T("दिन के मुख्य मुहूर्त बीत चुके हैं।", "The main muhurats of the day are over."));
  }

  // ---------- is it a good day for ... ----------
  var DS_ = [["पश्चिम", "West", "दलिया या घी", "porridge or ghee"], ["पूर्व", "East", "दूध", "milk"], ["उत्तर", "North", "गुड़", "jaggery"], ["उत्तर", "North", "धनिया या तिल", "coriander or sesame"], ["दक्षिण", "South", "दही या जीरा", "curd or cumin"], ["पश्चिम", "West", "जौ या राई", "barley or mustard"], ["पूर्व", "East", "अदरक या उड़द", "ginger or urad dal"]];
  var UP = [["सूर्य को ताँबे के लोटे से जल दें।", "Offer water to the Sun from a copper pot."], ["शिवलिंग पर जल और कच्चा दूध चढ़ाएँ।", "Offer water and raw milk to the Shivling."], ["हनुमान जी को सिंदूर चढ़ाएँ।", "Offer sindoor to Hanuman ji."], ["गणेश जी को दूर्वा चढ़ाएँ, गाय को हरा चारा दें।", "Offer durva to Ganesh ji and green fodder to a cow."], ["माथे पर हल्दी या केसर का तिलक लगाएँ।", "Put a turmeric or saffron tilak on your forehead."], ["माँ लक्ष्मी को खीर या सफ़ेद मिठाई का भोग लगाएँ।", "Offer kheer or a white sweet to Lakshmi ji."], ["पीपल के नीचे सरसों के तेल का दीपक जलाएँ।", "Light a mustard oil lamp under a peepal tree."]];
  var FINE = [0, 3, 4, 6, 7, 11, 12, 13, 14, 16, 20, 21, 22, 25, 26];
  function jobs(d) {
    var good = !d.caution && FINE.indexOf(d.nakshatraIndex) >= 0, s = d.caution ? 0 : good ? 2 : 1, hair = d.dow === 2 || d.dow === 6 || d.caution, w = DS_[d.dow], best = span(d.p.amritKaal).replace(/ \(.*\)/, "");
    var V = [T("आज टालें", "Not today"), T("ठीक है", "All right"), T("अच्छा दिन", "Good day")];
    return [[T("वाहन या बड़ी ख़रीद", "Vehicle or big purchase"), s, s ? T("राहु काल छोड़कर, जैसे " + best, "Outside Rahu Kaal, for example " + best) : T("आज का नक्षत्र या करण ऐसे काम के लिए नहीं लिया जाता", "Today’s nakshatra or karana is not chosen for this")],
      [T("घर, ज़मीन, प्रॉपर्टी", "House, land, property"), s, s ? T("बात और काग़ज़ आगे बढ़ा सकते हैं", "You can move talks and papers ahead") : T("केवल काग़ज़ देखें, सौदा बाद में", "Only read the papers; close the deal later")],
      [T("कर्ज़ और पैसे का काम", "Loans and money matters"), d.dow === 2 || d.caution ? 0 : good ? 2 : 1, d.dow === 2 ? T("मंगलवार को नया कर्ज़ नहीं लेते, पुराना चुकाना अच्छा है", "New loans are not taken on Tuesday; repaying is good") : T("राहु काल में लेन-देन न करें", "Avoid Rahu Kaal for transactions")],
      [T("नई नौकरी या व्यापार", "New job or business"), 2, T("मीटिंग और शुरुआत " + best, "Meet or begin " + best)],
      [T("यात्रा", "Travel"), d.caution ? 1 : 2, T(w[0] + " दिशा में दिशाशूल। जाना ज़रूरी हो तो " + w[2] + " खाकर निकलें", "Disha shool is " + w[1] + ". If you must go that way, eat " + w[3] + " first")],
      [T("बाल और नाख़ून काटना", "Hair and nails"), hair ? 0 : 2, hair ? T("परंपरा में इस दिन नहीं काटते", "By tradition not cut on this day") : T("कोई मनाही नहीं", "No restriction")]
    ].map(function (r) { return "<li><span><b>" + r[0] + "</b><small>" + esc(r[2]) + '</small></span><em class="' + ["pc-b", "pc-m", "pc-g"][r[1]] + '">' + V[r[1]] + "</em></li>"; }).join("");
  }

  // ---------- Chandra bala and Tara bala ----------
  var rs = $("#pcRashi"), ns = $("#pcNak"), TA = [["परम मित्र", "Parama Mitra", 1], ["जन्म", "Janma", 0], ["संपत", "Sampat", 1], ["विपत", "Vipat", 0], ["क्षेम", "Kshema", 1], ["प्रत्यक", "Pratyak", 0], ["साधन", "Sadhana", 1], ["नैधन", "Naidhana", 0], ["मित्र", "Mitra", 1]];
  [[rs, RA], [ns, NA]].forEach(function (x) { x[1].forEach(function (n, i) { var o = document.createElement("option"); o.value = i; o.textContent = n; x[0].appendChild(o); }); });
  try { rs.value = localStorage.getItem("jt_user_rashi") || ""; ns.value = localStorage.getItem("jt_user_nak") || ""; } catch (e) { /* */ }
  function mine() {
    var b = $("#pcMine"); if (rs.value === "" && ns.value === "") { b.innerHTML = ""; return; } var h = "", sc = 0, n = 0;
    if (rs.value !== "") { var k = (day.moonSignIndex - rs.value + 12) % 12 + 1, g = [1, 3, 6, 7, 10, 11].indexOf(k) >= 0 ? 2 : [4, 8, 12].indexOf(k) >= 0 ? 0 : 1; sc += g; n++; h += "<li><span><b>" + T("चंद्र बल", "Chandra bala") + "</b><small>" + T("चंद्र आपकी राशि से भाव " + k + " में", "The Moon is in house " + k + " from your sign") + '</small></span><em class="' + ["pc-b", "pc-m", "pc-g"][g] + '">' + [T("कमज़ोर", "Weak"), T("मध्यम", "Medium"), T("अच्छा", "Good")][g] + "</em></li>"; }
    if (ns.value !== "") { var t = TA[((day.nakshatraIndex - ns.value + 27) % 27 + 1) % 9]; sc += t[2] * 2; n++; h += "<li><span><b>" + T("तारा बल", "Tara bala") + "</b><small>" + T(t[0] + " तारा", t[1] + " tara") + '</small></span><em class="' + (t[2] ? "pc-g" : "pc-b") + '">' + (t[2] ? T("अच्छा", "Good") : T("कमज़ोर", "Weak")) + "</em></li>"; }
    var a = sc / n; b.innerHTML = '<p class="pc-v">' + (a >= 1.5 ? T("आज ज़रूरी काम कर सकते हैं।", "A fair day for your important work.") : a >= 1 ? T("सामान्य दिन है, रोज़ के काम करें।", "An ordinary day; carry on with daily work.") : T("आज बड़े काम की शुरुआत टाल सकें तो अच्छा।", "Better not to start something big today, if you can wait.")) + '</p><ul class="rp-ls pc-l">' + h + "</ul>";
  }
  [rs, ns].forEach(function (x) { x.addEventListener("change", function () { try { localStorage.setItem("jt_user_rashi", rs.value); localStorage.setItem("jt_user_nak", ns.value); } catch (e) { /* */ } mine(); ga("panchang_bala"); }); });

  // ---------- coming fasts and festivals ----------
  var EK = [["सफला", "Saphala", "saphala"], ["पौष पुत्रदा", "Paush Putrada", "paush-putrada"], ["षटतिला", "Shattila", "shattila"], ["विजया", "Vijaya", "vijaya"], ["जया", "Jaya", "jaya"], ["आमलकी", "Amalaki", "amalaki"], ["पापमोचनी", "Papmochani", "papmochani"], ["कामदा", "Kamada", "kamada"], ["वरूथिनी", "Varuthini", "varuthini"], ["मोहिनी", "Mohini", "mohini"], ["अपरा", "Apara", "apara"], ["निर्जला", "Nirjala", "nirjala"], ["योगिनी", "Yogini", "yogini"], ["देवशयनी", "Devshayani", "devshayani"], ["कामिका", "Kamika", "kamika"], ["श्रावण पुत्रदा", "Shravan Putrada", "shravan-putrada"], ["अजा", "Aja", "aja"], ["परिवर्तिनी", "Parivartini", "parivartini"], ["इंदिरा", "Indira", "indira"], ["पापांकुशा", "Papankusha", "papankusha"], ["रमा", "Rama", "rama"], ["देवउठनी", "Devuthani", "devuthani"], ["उत्पन्ना", "Utpanna", "utpanna"], ["मोक्षदा", "Mokshada", "mokshada"]];
  var FE = [[/मकर संक्रांति|Makar Sankranti/, "makar-sankranti-2027.html"], [/वसंत पंचमी|Vasant Panchami/, "vasant-panchami-2027.html"], [/महाशिवरात्रि|Mahashivratri/, "mahashivratri-2027.html"], [/होली|Holi/, "holi-2027.html"], [/लोहड़ी|Lohri/, "lohri-2027.html"], [/संकष्टी|Sankashti/, "sankashti-chaturthi-list.html"]];
  function link(n) { if (/एकादशी|Ekadashi/.test(n)) for (var i = 0; i < EK.length; i++) if (n.indexOf(EK[i][EN ? 1 : 0] + " ") === 0 || n.indexOf(EK[i][EN ? 1 : 0] + "(") >= 0) return (EN ? "en/" : "") + EK[i][2] + "-ekadashi-vrat-katha.html"; for (var j = 0; j < FE.length; j++) if (FE[j][0].test(n)) return FE[j][1]; return ""; }
  function coming() {
    var out = [], k = today(), i, d; for (i = 0; i < 45 && out.length < 8; i++) { d = get(plus(k, i)); d.festivals.forEach(function (f) { out.push([plus(k, i), f]); }); }
    $("#pcFest").innerHTML = out.slice(0, 8).map(function (x) { var u = link(x[1]), c = "<span><b>" + esc(x[1]) + "</b><small>" + date(x[0], true) + "</small></span>"; return u ? '<li><a href="' + u + '">' + c + "<span>" + (/katha/.test(u) ? T("कथा", "Story") : T("देखें", "See")) + "</span></a></li>" : "<li>" + c + "<span></span></li>"; }).join("");
  }

  function draw() {
    day = get(key); var p = day.p, isT = key === today();
    $("#pcCity").textContent = CITY; $("#pcDate").textContent = date(key); $("#pcToday").hidden = isT; $("#pcPick").value = key; $("#pcNow").hidden = !isT;
    $("#pcVrat").hidden = !day.hasFestival; $("#pcVrat").textContent = day.hasFestival ? T("आज: ", "Today: ").replace(/^.*$/, isT ? "$&" : "") + day.festivals.join(", ") : "";
    H.innerHTML = limb(T("तिथि", "Tithi"), p.tithi) + limb(T("नक्षत्र", "Nakshatra"), p.nakshatra) + limb(T("योग", "Yoga"), p.yoga) + limb(T("करण", "Karana"), p.karana) + li(T("वार", "Weekday"), "", WD[day.dow]) + li(T("मास और पक्ष", "Month and paksha"), "", p.masa.replace(/ मास.*| month.*/, "") + ", " + p.paksha);
    $("#pcGood").innerHTML = li(T("शुभ चौघड़िया", "Good choghadiya"), span(p.amritKaal).replace(/^.*\((\S+).*$/, "$1"), span(p.amritKaal).replace(/ \(.*\)/, "")) + (day.dow === 3 ? li(T("अभिजित मुहूर्त", "Abhijit muhurat"), T("बुधवार को नहीं लिया जाता", "Not used on Wednesday"), T("नहीं", "None")) : li(T("अभिजित मुहूर्त", "Abhijit muhurat"), T("दोपहर का सबसे अच्छा समय", "The best time around noon"), span(p.abhijitMuhurat))) + li(T("ब्रह्म मुहूर्त", "Brahma muhurat"), T("पूजा और पढ़ाई", "Prayer and study"), span(p.brahmaMuhurat)) + li(T("गोधूलि मुहूर्त", "Godhuli muhurat"), "", span(p.godhuliMuhurat));
    $("#pcBad").innerHTML = li(T("राहु काल", "Rahu Kaal"), T("नया काम शुरू नहीं करते", "New work is not started"), span(p.rahuKaal)) + li(T("यमगंड", "Yamaganda"), "", span(p.yamaganda)) + li(T("गुलिक काल", "Gulika Kaal"), "", span(p.gulikaKaal));
    var c = chog(key); $("#pcCd").innerHTML = chogRows(c.slice(0, 8)); $("#pcCn").innerHTML = chogRows(c.slice(8));
    $("#pcSun").innerHTML = li(T("सूर्योदय", "Sunrise"), "", words(p.sunrise)) + li(T("सूर्यास्त", "Sunset"), "", words(p.sunset)) + li(T("चंद्रोदय", "Moonrise"), "", words(p.moonrise)) + li(T("चंद्रास्त", "Moonset"), "", words(p.moonset)) + li(T("चंद्र राशि", "Moon sign"), (function () { var m = /\((\d\d:\d\d [AP]M(?: \(\d+ [^)]*\))?)/.exec(p.moonSign); return m ? T(words(m[1]) + " के बाद " + RA[(day.moonSignIndex + 1) % 12], RA[(day.moonSignIndex + 1) % 12] + " after " + words(m[1])) : ""; })(), RA[day.moonSignIndex]) + li(T("सूर्य राशि", "Sun sign"), "", p.sunSign.replace(/ \(.*/, ""));
    $("#pcJobs").innerHTML = jobs(day); $("#pcUp").textContent = UP[day.dow][EN ? 1 : 0]; mine(); live();
    if (isT) document.title = T("आज का पंचांग " + CITY + " (" + date(key).replace(/^[^,]*, /, "") + "): तिथि, नक्षत्र, राहु काल, चौघड़िया | Jyotish Tark", "Panchang today " + CITY + " (" + date(key).replace(/^[^,]*, /, "") + "): tithi, nakshatra, Rahu Kaal, choghadiya | Jyotish Tark");
  }
  function go(k) { if (k < "2020-01-01" || k > "2035-12-31") return; key = k; draw(); }
  $("#pcPrev").addEventListener("click", function () { go(plus(key, -1)); }); $("#pcNext").addEventListener("click", function () { go(plus(key, 1)); }); $("#pcToday").addEventListener("click", function () { go(today()); }); $("#pcPick").addEventListener("change", function () { if (this.value) go(this.value); });
  // city box: shows the place in use (main page may show the visitor's own), and "my location"
  var cs = document.getElementById("cityPick"), slug = function (v) { var m = /aaj-ka-panchang-([a-z-]+)\.html/.exec(v); return m ? m[1] : "lucknow"; };
  if (cs) {
    if (LOC.slug) { var hit = [].filter.call(cs.options, function (o) { return slug(o.value) === LOC.slug; })[0], nt = document.querySelector(".jt-locnote"); if (hit) cs.value = hit.value; else { var g = document.createElement("option"); g.value = ""; g.textContent = CITY; cs.insertBefore(g, cs.firstChild); cs.selectedIndex = 0; } if (nt) nt.hidden = true; }
    if (window.JTLOC && navigator.geolocation) { var go2 = document.createElement("option"); go2.value = "@geo"; go2.textContent = T("मेरी लोकेशन से", "Use my location"); cs.appendChild(go2); }
    var was = cs.value; document.querySelectorAll(".jt-locnote").forEach(function (n) { if (!/बदलें →|tap Change/.test(n.textContent)) n.hidden = true; });
    cs.addEventListener("change", function () {
      var v = cs.value; if (!v) return;
      if (v === "@geo") { window.JTLOC.geo(function (o) { if (o) location.href = (EN ? "en/" : "") + "panchang.html"; else cs.value = was; }); return; }
      if (window.JTLOC) window.JTLOC.set(slug(v)); ga("panchang_city", { city: slug(v) }); location.href = v;
    });
  }

  // ---------- send, picture, listen ----------
  function lines() { var p = day.p, f = function (s) { return s.replace(/ \(.*/, ""); }; return [[T("तिथि", "Tithi"), f(p.tithi)], [T("नक्षत्र", "Nakshatra"), f(p.nakshatra)], [T("सूर्योदय, सूर्यास्त", "Sunrise, sunset"), words(p.sunrise) + ", " + words(p.sunset)], [T("शुभ चौघड़िया", "Good choghadiya"), span(p.amritKaal).replace(/ \(.*\)/, "")], [T("राहु काल", "Rahu Kaal"), span(p.rahuKaal)]].concat(day.hasFestival ? [[T("व्रत-त्योहार", "Festival"), day.festivals.join(", ")]] : []); }
  var head = function () { return T(CITY + " का पंचांग, ", "Panchang for " + CITY + ", ") + date(key); };
  $("#pcSend").addEventListener("click", function () { ga("panchang_share", { how: "text" }); window.open("https://wa.me/?text=" + encodeURIComponent(head() + "\n\n" + lines().map(function (x) { return x[0] + ": " + x[1]; }).join("\n") + "\n\n" + location.href.split(/[?#]/)[0]), "_blank", "noopener"); });
  var sb = $("#pcSay"); if (!("speechSynthesis" in window)) sb.hidden = true;
  sb.addEventListener("click", function () { var s = window.speechSynthesis, on = sb.getAttribute("aria-pressed") === "true"; s.cancel(); sb.setAttribute("aria-pressed", String(!on)); if (on) return; var u = new SpeechSynthesisUtterance(head() + ". " + lines().map(function (x) { return x[0] + ", " + x[1]; }).join(". ")); u.lang = EN ? "en-IN" : "hi-IN"; u.rate = 0.95; u.onend = u.onerror = function () { sb.setAttribute("aria-pressed", "false"); }; s.speak(u); ga("panchang_listen"); });
  $("#pcPic").addEventListener("click", function () {
    var c = document.createElement("canvas"), x = c.getContext("2d"), y = 290; c.width = 1080; c.height = 1920;
    var wrap = function (t, f, col, lh) { x.font = f; x.fillStyle = col; var l = ""; t.split(" ").forEach(function (z) { if (l && x.measureText(l + " " + z).width > 900) { x.fillText(l, 90, y); y += lh; l = z; } else l = l ? l + " " + z : z; }); x.fillText(l, 90, y); y += lh; };
    x.fillStyle = "#FBF6EC"; x.fillRect(0, 0, 1080, 1920); x.strokeStyle = "#B8892B"; x.lineWidth = 4; x.strokeRect(40, 40, 1000, 1840);
    wrap(T("आज का पंचांग", "Panchang"), "400 92px 'Tiro Devanagari Hindi',Georgia,serif", "#7A1F1F", 90); wrap(date(key), "600 48px Mukta,sans-serif", "#2B1810", 66); wrap(CITY, "500 42px Mukta,sans-serif", "#6B5444", 100);
    lines().forEach(function (l) { wrap(l[0], "600 40px Mukta,sans-serif", "#7A1F1F", 58); wrap(l[1], "400 50px Mukta,sans-serif", "#2B1810", 68); y += 34; });
    x.font = "600 38px Mukta,sans-serif"; x.fillStyle = "#7A1F1F"; x.fillText("jyotishtark.in", 90, 1810);
    c.toBlob(function (b) { var n = "panchang-" + key + ".png", f = null; try { f = new File([b], n, { type: "image/png" }); } catch (e) { /* */ } ga("panchang_share", { how: "picture" }); if (f && navigator.canShare && navigator.canShare({ files: [f] })) { navigator.share({ files: [f] }).catch(function () { /* closed */ }); return; } var a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = n; a.click(); }, "image/png");
  });
  draw(); setTimeout(coming, 60); var last = today(); setInterval(function () { var t = today(); if (t !== last) { if (key === last) go(t); last = t; coming(); } live(); }, 30000);
})();
