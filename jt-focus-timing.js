/* ==========================================================================
   Jyotish Tark — timing chapters for the ₹99 focused reports (Dec 2026)
   vsamay (marriage timing), santan (children), videsh (foreign travel / settlement),
   shiksha (education). Vedic Parashari: whole-sign houses from the Lagna, Vimshottari
   dasha (antardasha level) and Jupiter–Saturn ("double") transit.
   Used by sampurna-report.js and sampurna-report-en.js:
     JTFocusTiming.build(key, H)  →  { title, html }
   H = { lang, c, ascR, moonR, seq, transitsFor, PL, RASHI, dmy, ms, houseFrom, sgn, LORD, dob, gender, status }
   Indications only — never a promise; the text says so.
   ========================================================================== */
window.JTFocusTiming = (function () {
  "use strict";
  var EXALT = { Sun: 1, Moon: 2, Mars: 10, Mercury: 6, Jupiter: 4, Venus: 12, Saturn: 7 };
  var OWN = { Sun: [5], Moon: [4], Mars: [1, 8], Mercury: [3, 6], Jupiter: [9, 12], Venus: [2, 7], Saturn: [10, 11] };
  var P7 = ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn"];
  var P9 = P7.concat(["Rahu", "Ketu"]);
  var BEN = { Jupiter: 1, Venus: 1, Mercury: 1, Moon: 1 };
  var OH = ["पहले", "दूसरे", "तीसरे", "चौथे", "पाँचवें", "छठे", "सातवें", "आठवें", "नौवें", "दसवें", "ग्यारहवें", "बारहवें"];
  var OE = ["1st", "2nd", "3rd", "4th", "5th", "6th", "7th", "8th", "9th", "10th", "11th", "12th"];

  var CFG = {
    vsamay: {
      title: ["विवाह का समय — दशा और गोचर से", "Timing of marriage — from dasha and transit"],
      house: 7, karaka: function (H) { return H.gender === "female" ? ["Jupiter", "Venus"] : ["Venus"]; }, support: [2, 11],
      minAge: 21, years: 15, rule: "double", trHouses: [7],
      intro: ["वैदिक ज्योतिष में विवाह का समय तीन बातों से देखा जाता है: (1) कुंडली का सप्तम भाव, उसका स्वामी और विवाह-कारक ग्रह कितने मज़बूत हैं, (2) किस ग्रह की दशा-अंतर्दशा चल रही है — जब दशा सप्तम भाव से जुड़े ग्रह की होती है तब विवाह के योग बनते हैं, और (3) गुरु व शनि दोनों का गोचर एक साथ सप्तम भाव को छूता है (\"दोहरा गोचर\")। जहाँ ये तीनों मिलते हैं, वहाँ संभावना सबसे अधिक मानी जाती है।",
        "Vedic astrology times marriage from three things: (1) the strength of the 7th house, its lord and the marriage significator, (2) the running dasha — marriage tends to happen in the period of a planet linked to the 7th house, and (3) Jupiter and Saturn both touching the 7th house by transit at the same time (the \"double transit\"). Where all three meet, the chance is considered highest."],
      advice: [["बताए गए समय से कुछ महीने पहले से रिश्तों की बात शुरू करें — समय अनुकूल होने पर बात आगे बढ़ना आसान होता है।", "कुंडली मिलान ज़रूर कराएँ — केवल गुण नहीं, दोनों की दशा और मंगल-स्थिति भी देखें।", "देरी हो तो डरें नहीं; ग़लत जगह जल्दबाज़ी से बेहतर है सही समय का इंतज़ार।"],
        ["Start looking a few months before a marked window — talks move more easily when the time supports them.", "Always get the charts matched — not only the gunas but both people's dasha and Mars placement.", "Don't panic over delay; waiting for the right time is better than rushing into the wrong match."]],
      married: ["आपने वैवाहिक स्थिति \"विवाहित\" बताई है — इसलिए नीचे के समय को रिश्ते में अच्छे पड़ाव (साथ में बड़े निर्णय, घर, यात्रा, संबंध में मधुरता) के रूप में पढ़ें।", "You said you are married — read the windows below as good phases for the relationship (big joint decisions, home, travel, harmony)."]
    },
    santan: {
      title: ["संतान — योग और समय", "Children — indications and timing"],
      house: 5, karaka: function () { return ["Jupiter"]; }, support: [9, 11],
      minAge: 21, years: 15, rule: "double", trHouses: [5],
      intro: ["संतान के लिए पंचम भाव, उसका स्वामी और संतान-कारक गुरु देखे जाते हैं; नवम भाव (पंचम से पंचम) सहायक है। समय के लिए पंचम भाव से जुड़े ग्रहों की दशा-अंतर्दशा और गुरु-शनि का पंचम भाव पर दोहरा गोचर देखा जाता है।",
        "For children astrology looks at the 5th house, its lord and Jupiter, the significator of children; the 9th house (5th from the 5th) supports. Timing comes from the dasha of planets linked to the 5th house and the double transit of Jupiter and Saturn on the 5th house."],
      advice: [["योजना बनाते समय डॉक्टर की सलाह और जाँच हमेशा पहले — ज्योतिष केवल समय का संकेत देता है।", "पति-पत्नी दोनों की कुंडली साथ देखें; दोनों में अनुकूल समय मिले तो संभावना अधिक मानी जाती है।", "गुरुवार का व्रत, संतान गोपाल मंत्र और बच्चों की सेवा परंपरागत उपाय हैं।"],
        ["Always see a doctor first while planning — astrology only indicates timing.", "Read both spouses' charts together; when both show a good window the chance is considered higher.", "A Thursday fast, the Santana Gopala mantra and serving children are traditional remedies."]],
      single: ["आपने वैवाहिक स्थिति \"अविवाहित\" बताई है — नीचे का समय विवाह के बाद के लिए पढ़ें।", "You said you are single — read the windows below for after marriage."]
    },
    videsh: {
      title: ["विदेश यात्रा व विदेश में बसना — योग और समय", "Foreign travel and settling abroad — indications and timing"],
      house: 12, karaka: function () { return ["Rahu"]; }, support: [9, 7, 3],
      minAge: 16, years: 15, rule: "any", trHouses: [12, 9],
      intro: ["विदेश के लिए मुख्य रूप से बारहवाँ भाव (दूर देश, घर से दूरी), नौवाँ (लंबी यात्रा, भाग्य), सातवाँ (विदेशी व्यापार) और तीसरा (छोटी यात्राएँ) देखे जाते हैं; कारक राहु है। चर राशियाँ (मेष, कर्क, तुला, मकर) और जल राशियाँ भी यात्रा के संकेत बढ़ाती हैं। समय के लिए इन भावों के स्वामियों और राहु की दशा, और शनि/राहु/गुरु का बारहवें-नौवें भाव पर गोचर देखा जाता है।",
        "For going abroad astrology mainly looks at the 12th house (distant lands, living away), the 9th (long journeys, fortune), the 7th (foreign trade) and the 3rd (short trips); the significator is Rahu. Movable signs (Aries, Cancer, Libra, Capricorn) and water signs add to travel. Timing comes from the dasha of these house lords and Rahu, and Saturn, Rahu or Jupiter transiting the 12th or 9th house."],
      advice: [["वीज़ा, पढ़ाई या नौकरी के आवेदन बताए गए अनुकूल समय से पहले तैयार रखें।", "काग़ज़ात और एजेंट की जाँच ख़ुद करें — ज्योतिष धोखाधड़ी से नहीं बचाता, सावधानी बचाती है।", "विदेश में बसने का बड़ा फ़ैसला एक ही दशा-संकेत पर नहीं, परिवार व आर्थिक स्थिति देखकर लें।"],
        ["Prepare visa, study or job applications ahead of the favourable windows.", "Check documents and agents yourself — astrology does not protect from fraud, care does.", "Decide on settling abroad with family and finances in view, not on one dasha signal alone."]]
    },
    shiksha: {
      title: ["शिक्षा — विषय, बाधाएँ और अनुकूल समय", "Education — subjects, obstacles and good periods"],
      house: 5, karaka: function () { return ["Mercury", "Jupiter"]; }, support: [4, 9, 2],
      minAge: 4, years: 12, rule: "jup", trHouses: [4, 5, 9],
      intro: ["शिक्षा के लिए चौथा भाव (स्कूली पढ़ाई, एकाग्रता), पाँचवाँ (बुद्धि, परीक्षा), नौवाँ (उच्च शिक्षा) और दूसरा (भाषा, स्मरण) देखे जाते हैं; कारक बुध (तर्क, गणित) और गुरु (ज्ञान) हैं। समय के लिए इन भावों से जुड़े ग्रहों की दशा और गुरु का चंद्र राशि से 4, 5, 9वें भाव पर गोचर देखा जाता है।",
        "For education astrology looks at the 4th house (schooling, focus), the 5th (intellect, exams), the 9th (higher studies) and the 2nd (language, memory); the significators are Mercury (logic, maths) and Jupiter (knowledge). Timing comes from the dasha of planets linked to these houses and Jupiter transiting the 4th, 5th or 9th from the Moon sign."],
      advice: [["कठिन समय (नीचे) में मेहनत और रिवीज़न बढ़ाएँ — परिणाम रुकता नहीं, देर से आता है।", "विषय चुनते समय रुचि और योग्यता पहले, ग्रह-संकेत बाद में।", "पढ़ाई की जगह साफ़, पूर्व या उत्तर मुख; परीक्षा से पहले \"ॐ ऐं सरस्वत्यै नमः\"।"],
        ["Work harder and revise more in the tougher periods below — results are delayed, not denied.", "Choose subjects by interest and ability first, planetary hints second.", "Keep a clean study place facing east or north; \"Om Aim Saraswatyai Namah\" before exams."]]
    }
  };

  // subjects by the strongest of the education planets / 5th-lord sign element
  var SUBJ = {
    Sun: ["सरकारी सेवा, प्रशासन, राजनीति शास्त्र, मेडिकल", "government service, administration, political science, medicine"],
    Moon: ["नर्सिंग, मनोविज्ञान, होटल-फ़ूड, कला, जल/कृषि", "nursing, psychology, hospitality and food, arts, water and agriculture"],
    Mars: ["इंजीनियरिंग, रक्षा-पुलिस, सर्जरी, खेल, भूमि-निर्माण", "engineering, defence and police, surgery, sports, land and construction"],
    Mercury: ["कॉमर्स, गणित, अकाउंट्स, आईटी, लेखन-मीडिया, भाषाएँ", "commerce, mathematics, accounts, IT, writing and media, languages"],
    Jupiter: ["शिक्षा-अध्यापन, क़ानून, वित्त-बैंकिंग, दर्शन, मैनेजमेंट", "teaching, law, finance and banking, philosophy, management"],
    Venus: ["कला, डिज़ाइन, फ़ैशन, संगीत, फ़िल्म-मीडिया, होटल", "arts, design, fashion, music, film and media, hospitality"],
    Saturn: ["इंजीनियरिंग (सिविल/मैकेनिकल), खनन, इतिहास, रिसर्च, श्रम-क़ानून", "engineering (civil/mechanical), mining, history, research, labour law"],
    Rahu: ["कंप्यूटर, विदेशी भाषाएँ, फ़ार्मा, एविएशन, नई तकनीक", "computers, foreign languages, pharma, aviation, new technology"],
    Ketu: ["रिसर्च, गणित, ज्योतिष-आध्यात्म, कंप्यूटर कोडिंग, चिकित्सा", "research, mathematics, astrology and spirituality, coding, medicine"]
  };

  function build(key, H) {
    var cfg = CFG[key]; if (!cfg) return null;
    var en = H.lang === "en", i = en ? 1 : 0, T = function (h, e) { return en ? e : h; };
    var c = H.c, ascR = H.ascR, moonR = H.moonR, sgn = H.sgn, hf = H.houseFrom, PL = H.PL, RASHI = H.RASHI, dmy = H.dmy, ms = H.ms;
    var ord = function (h) { return en ? OE[h - 1] : OH[h - 1]; };
    var signOfH = function (h) { return ((ascR + h - 2) % 12) + 1; };
    var lordOf = function (h) { return H.LORD[signOfH(h)]; };
    var house = function (k) { return c[k] ? hf(ascR, sgn(c[k])) : 0; };
    var dig = function (k) {
      var r = c[k] ? sgn(c[k]) : 0; if (!r || !EXALT[k]) return "";
      if (EXALT[k] === r) return "ex"; if (((EXALT[k] + 5) % 12) + 1 === r) return "deb"; if (OWN[k].indexOf(r) >= 0) return "own"; return "";
    };
    var DIGT = { ex: T("उच्च", "exalted"), deb: T("नीच", "debilitated"), own: T("स्वराशि", "own sign") };
    var dusth = function (h) { return [6, 8, 12].indexOf(h) >= 0; };
    var good = 0, weak = 0, lines = [];
    var hl = lordOf(cfg.house), hlH = house(hl), hlD = dig(hl);
    // --- indications ---
    var occ = P9.filter(function (k) { return house(k) === cfg.house; });
    lines.push([T(ord(cfg.house) + " भाव (" + RASHI[signOfH(cfg.house)] + ")", "The " + ord(cfg.house) + " house (" + RASHI[signOfH(cfg.house)] + ")"),
      occ.length ? T("इसमें बैठे ग्रह: ", "Planets in it: ") + occ.map(function (k) { return PL[k]; }).join(", ") : T("कोई ग्रह नहीं — फल स्वामी से देखा जाता है।", "No planet — the lord decides the results.")]);
    occ.forEach(function (k) { if (BEN[k]) good++; else if (k !== "Sun" && key !== "videsh") weak += 0.5; });
    var lv = T("स्वामी " + PL[hl] + " — " + ord(hlH) + " भाव में, " + RASHI[sgn(c[hl])] + " राशि", "Lord " + PL[hl] + " — in the " + ord(hlH) + " house, " + RASHI[sgn(c[hl])]) + (hlD ? " (" + DIGT[hlD] + ")" : "");
    if (hlD === "ex" || hlD === "own") good++; if (hlD === "deb") weak++;
    if ([1, 4, 5, 7, 9, 10].indexOf(hlH) >= 0) good++; if (dusth(hlH) && !(key === "videsh" && hlH === 12)) weak++;
    if (c[hl] && c[hl].combust) { weak += 0.5; lv += T(" · अस्त", " · combust"); }
    lines.push([T("भाव का स्वामी", "House lord"), lv]);
    var kar = cfg.karaka(H);
    kar.forEach(function (k) {
      var d = dig(k), h = house(k);
      if (d === "ex" || d === "own") good++; if (d === "deb") weak++;
      if (k !== "Rahu" && dusth(h)) weak += 0.5;
      lines.push([T("कारक ", "Significator ") + PL[k], T(ord(h) + " भाव, " + RASHI[sgn(c[k])], "the " + ord(h) + " house, " + RASHI[sgn(c[k])]) + (d ? " (" + DIGT[d] + ")" : "") + (c[k] && c[k].combust ? T(" · अस्त", " · combust") : "")]);
    });
    if (key === "videsh") {
      var rh = house("Rahu"), mv = [1, 4, 7, 10].indexOf(ascR) >= 0, l12 = lordOf(12), l9 = lordOf(9), sig = [];
      if ([1, 3, 7, 9, 10, 12].indexOf(rh) >= 0) { good++; sig.push(T("राहु " + ord(rh) + " भाव में", "Rahu in the " + ord(rh) + " house")); }
      if (mv) { good += 0.5; sig.push(T("चर लग्न", "a movable Lagna")); }
      if ([1, 7, 9, 10, 12].indexOf(house(l12)) >= 0) { good++; sig.push(T("द्वादशेश " + PL[l12] + " " + ord(house(l12)) + " भाव में", "12th lord " + PL[l12] + " in the " + ord(house(l12)) + " house")); }
      if (house(l9) === 12 || house(l12) === 9) { good++; sig.push(T("नवम-द्वादश भाव का आपसी संबंध", "a 9th–12th house link")); }
      if (house("Moon") === 12 || house("Moon") === 9) { good += 0.5; sig.push(T("चंद्र " + ord(house("Moon")) + " भाव में", "the Moon in the " + ord(house("Moon")) + " house")); }
      lines.push([T("विदेश के विशेष संकेत", "Special foreign indicators"), sig.length ? sig.join("; ") : T("कोई विशेष योग नहीं — यात्रा संभव, बसने के संकेत कम।", "none strong — travel is possible, settling abroad is less indicated.")]);
    }
    if (key === "shiksha") {
      var st = ["Mercury", "Jupiter", lordOf(5), lordOf(4)].filter(function (k, n, a) { return a.indexOf(k) === n; });
      var best = st.slice().sort(function (a, b) { var s = function (k) { var d = dig(k), h = house(k); return (d === "ex" ? 3 : d === "own" ? 2 : d === "deb" ? -2 : 0) + ([1, 4, 5, 9, 10].indexOf(h) >= 0 ? 1 : 0) - (dusth(h) ? 1 : 0); }; return s(b) - s(a); })[0];
      var l5 = lordOf(5), ex = [best, l5].filter(function (k, n, a) { return a.indexOf(k) === n; });
      lines.push([T("रुचि के संभावित विषय", "Likely subjects of interest"), ex.map(function (k) { return "<b>" + PL[k] + ":</b> " + SUBJ[k][i]; }).join("<br>")]);
      if (house("Rahu") === 4 || house("Rahu") === 5 || house("Saturn") === 4 || house("Ketu") === 4) lines.push([T("ध्यान दें", "Note"), T("चौथे/पाँचवें भाव में राहु, केतु या शनि हो तो पढ़ाई में बीच में रुकावट या विषय-बदलाव के योग बनते हैं — नियमित दिनचर्या सबसे बड़ा उपाय है।", "Rahu, Ketu or Saturn in the 4th/5th house can bring a break or a change of subject in studies — a fixed routine is the best remedy.")]);
    }
    var verdict = good - weak >= 1.5 ? T("कुल मिलाकर संकेत <b>अच्छे</b> हैं।", "Overall the indications are <b>good</b>.")
      : good - weak <= -1 ? T("कुल मिलाकर संकेत <b>मिश्रित</b> हैं — परिणाम मेहनत, धैर्य और सही समय से बेहतर होंगे; नीचे के उपाय मदद करेंगे।", "Overall the indications are <b>mixed</b> — results improve with effort, patience and the right timing; the remedies below help.")
      : T("कुल मिलाकर संकेत <b>सामान्य</b> हैं — सही समय पर प्रयास से अच्छे परिणाम संभव हैं।", "Overall the indications are <b>moderate</b> — effort at the right time can bring good results.");

    // --- significators for dasha ---
    var sigs = [hl].concat(kar, occ);
    (cfg.support || []).forEach(function (h) { sigs.push(lordOf(h)); });
    if (key === "vsamay" && ["Rahu", "Ketu"].some(function (k) { return [1, 7].indexOf(house(k)) >= 0; })) sigs.push(house("Rahu") === 7 || house("Rahu") === 1 ? "Rahu" : "Ketu");
    if (key === "videsh") sigs.push(lordOf(9), lordOf(12), "Rahu");
    sigs = sigs.filter(function (k, n, a) { return k && a.indexOf(k) === n; });
    var core = [hl].concat(kar, occ);
    var now = Date.now(), born = H.dob ? new Date(H.dob + "T00:00:00").getTime() : now;
    var from = Math.max(now, born + cfg.minAge * 365.25 * 864e5), to = from + cfg.years * 365.25 * 864e5;
    var rows = [];
    (H.seq || []).forEach(function (md) {
      (md.antardashas || []).forEach(function (ad) {
        var s = ms(ad.start), e = ms(ad.end); if (e < from || s > to) return;
        var a = sigs.indexOf(md.lord) >= 0, b = sigs.indexOf(ad.lord) >= 0; if (!a && !b) return;
        var sc = (core.indexOf(md.lord) >= 0 ? 2 : a ? 1 : 0) + (core.indexOf(ad.lord) >= 0 ? 2 : b ? 1 : 0);
        if ((a && b) || sc >= 3) rows.push({ md: md.lord, ad: ad.lord, s: s, e: e, sc: sc });
      });
    });
    rows.sort(function (x, y) { return x.s - y.s; });
    var shown = rows.slice(0, 14);

    // --- transits (Lahiri, sign level) ---
    var tl = {}, y0 = new Date(from).getFullYear(), y1 = new Date(to).getFullYear();
    for (var y = y0; y <= y1; y++) { var tr = H.transitsFor && H.transitsFor(y); if (!tr) break; ["Jupiter", "Saturn", "Rahu"].forEach(function (p) { (tl[p] = tl[p] || []).push.apply(tl[p], tr[p]); }); }
    var at = function (p, t) { var a = tl[p] || []; for (var n = 0; n < a.length; n++) if (a[n].from <= t && a[n].to + 2 * 864e5 >= t) return a[n].r; return 0; };
    var JA = [1, 5, 7, 9], SA = [1, 3, 7, 10];
    var hit = function (p, r, tgt) { var d = hf(r, tgt); return (p === "Jupiter" ? JA : p === "Saturn" ? SA : [1]).indexOf(d) >= 0; };
    var tw = [], cur = null, step = 15 * 864e5;
    var tgts = cfg.trHouses.map(signOfH), ref = key === "shiksha" ? cfg.trHouses.map(function (h) { return ((moonR + h - 2) % 12) + 1; }) : tgts;
    if (key === "vsamay" || key === "santan") ref = ref.concat([sgn(c[hl])]);
    for (var t = from; t <= to; t += step) {
      var J = at("Jupiter", t), S = at("Saturn", t), R = at("Rahu", t), ok = false, why = "";
      if (!J || !S) continue;
      if (cfg.rule === "double") ok = ref.some(function (g) { return hit("Jupiter", J, g) && hit("Saturn", S, g); });
      else if (cfg.rule === "jup") ok = ref.some(function (g) { return hf(J, g) === 1 || (hf(g, J) === 1); });
      else ok = tgts.concat(cfg.trHouses.map(function (h) { return ((moonR + h - 2) % 12) + 1; })).some(function (g) { return S === g || R === g || J === g; });
      if (ok) { if (cur && t - cur.e <= step * 1.5) cur.e = t; else tw.push(cur = { s: t, e: t, J: J, S: S }); }
    }
    tw = tw.filter(function (w) { return w.e - w.s >= 40 * 864e5; }).slice(0, 10);
    var overlap = function (r) { return tw.some(function (w) { return w.s <= r.e && w.e >= r.s; }); };
    var best2 = shown.filter(function (r) { return r.sc >= 3 && overlap(r); }).slice(0, 4);


    // the periods counted from the Moon (jt-varsh.js puts them here before a paid report is built): one answer in the whole report
    var MW = window.JTMoonWin && window.JTMoonWin[key === "vsamay" ? "vivah" : key];

    // --- html ---
    var h = '<p class="intro">' + cfg.intro[i] + "</p>";
    if (key === "vsamay" && H.status === "married") h += '<p class="note">' + cfg.married[i] + "</p>";
    if (key === "santan" && H.status === "single") h += '<p class="note">' + cfg.single[i] + "</p>";
    h += "<h3>" + T("आपकी कुंडली में संकेत", "What your chart shows") + '</h3><table class="grid"><tbody>' + lines.map(function (l) { return "<tr><td><b>" + l[0] + "</b></td><td>" + l[1] + "</td></tr>"; }).join("") + "</tbody></table>";
    h += '<div class="yg"><h4>' + T("निष्कर्ष", "In short") + "</h4><p>" + verdict + "</p></div>";
    h += "<h3>" + T("सबसे संभावित समय", "Most likely periods") + "</h3>";
    if (MW) {
      h += MW.length ? '<table class="grid"><thead><tr><th>' + T("समय", "Period") + "</th><th>" + T("उस समय की दशा", "Dasha then") + "</th></tr></thead><tbody>" + MW.slice(0, 5).map(function (w) { return "<tr><td><b>" + dmy(w.s) + " – " + dmy(w.e) + "</b></td><td>" + (en ? PL[w.ad] + " antardasha in " + PL[w.md] + " Mahadasha" : PL[w.md] + " महादशा में " + PL[w.ad] + " की अंतर्दशा") + "</td></tr>"; }).join("") + "</tbody></table>"
        : "<p>" + T("अगले वर्षों में दशा और गोचर का साफ़ मेल नहीं बनता। सामान्य प्रयास जारी रखिए।", "Dasha and transit do not clearly meet in the coming years. Keep up the normal effort.") + "</p>";
      h += '<p class="note">' + T("यह समय लग्न और चंद्र, दोनों कुंडलियों से निकला है: इस विषय के घर से जुड़े ग्रह की दशा, और उसी घर या उसके स्वामी पर गुरु और शनि दोनों का गोचर। तारीख़ें लगभग हैं। यह पारंपरिक संकेत है, गारंटी नहीं।", "These periods come from both your ascendant chart and your Moon chart: the dasha of a planet tied to the house of this matter, while Jupiter and Saturn both reach that house or its lord. Dates are approximate. A traditional indication, not a guarantee.") + "</p>";
      h += "<h3>" + T("व्यावहारिक सलाह", "Practical advice") + "</h3><ul>" + cfg.advice[i].map(function (x) { return "<li>" + x + "</li>"; }).join("") + "</ul>";
      return { title: cfg.title[i], html: h };
    }
    if (best2.length) h += '<div class="yg"><ul>' + best2.map(function (r) { var w = tw.filter(function (x) { return x.s <= r.e && x.e >= r.s; })[0]; return "<li><b>" + dmy(Math.max(r.s, w.s)) + " – " + dmy(Math.min(r.e, w.e)) + "</b> — " + T(PL[r.md] + " महादशा में " + PL[r.ad] + " की अंतर्दशा, और साथ में " + (cfg.rule === "double" ? "गुरु-शनि का दोहरा गोचर" : "अनुकूल गोचर"), PL[r.md] + " mahadasha, " + PL[r.ad] + " antardasha, together with " + (cfg.rule === "double" ? "the Jupiter–Saturn double transit" : "a supportive transit")) + "</li>"; }).join("") + "</ul></div>";
    else h += '<p>' + T("दशा और गोचर का पूरा मेल इस अवधि में कम है — नीचे की दोनों तालिकाओं में जो समय दोनों में आता है, उसे सबसे अनुकूल मानें।", "Dasha and transit rarely meet fully in this span — treat the times that appear in both tables below as the most favourable.") + "</p>";
    h += "<h3>" + T("दशा के अनुसार अनुकूल अवधि", "Favourable periods by dasha") + "</h3>";
    h += shown.length ? '<table class="grid"><thead><tr><th>' + T("महादशा — अंतर्दशा", "Mahadasha — antardasha") + "</th><th>" + T("तारीख़ें", "Dates") + "</th><th>" + T("बल", "Strength") + "</th></tr></thead><tbody>" + shown.map(function (r) { return "<tr" + (r.s <= now && r.e >= now ? ' style="background:#FFF4D6"' : "") + "><td>" + PL[r.md] + " — " + PL[r.ad] + "</td><td>" + dmy(r.s) + " – " + dmy(r.e) + "</td><td>" + (r.sc >= 4 ? T("प्रबल", "strong") : r.sc >= 3 ? T("अच्छा", "good") : T("सहायक", "supportive")) + "</td></tr>"; }).join("") + "</tbody></table>" : "<p>" + T("इस अवधि में इस विषय से जुड़े ग्रहों की दशा नहीं आती; गोचर के समय पर ध्यान दें।", "No dasha of the related planets falls in this span; watch the transit windows.") + "</p>";
    h += "<h3>" + T("गोचर के अनुसार अनुकूल समय", "Favourable times by transit") + "</h3>";
    h += tw.length ? "<ul>" + tw.map(function (w) { return "<li><b>" + dmy(w.s) + " – " + dmy(w.e) + "</b>" + T(" · गुरु " + RASHI[w.J] + ", शनि " + RASHI[w.S], " · Jupiter in " + RASHI[w.J] + ", Saturn in " + RASHI[w.S]) + "</li>"; }).join("") + "</ul>" : "<p>" + T("इस अवधि में स्पष्ट गोचर-योग नहीं बनता।", "No clear transit window forms in this span.") + "</p>";
    h += '<p class="note">' + T("तारीख़ें लगभग हैं (गोचर राशि-स्तर पर, दशा विंशोत्तरी)। जन्म समय कुछ मिनट भी ग़लत हो तो दशा की तारीख़ें खिसक सकती हैं। ये संकेत हैं, गारंटी नहीं।", "Dates are approximate (transit by sign, Vimshottari dasha). A birth time off by a few minutes can shift the dasha dates. These are indications, not guarantees.") + "</p>";
    h += "<h3>" + T("व्यावहारिक सलाह", "Practical advice") + "</h3><ul>" + cfg.advice[i].map(function (x) { return "<li>" + x + "</li>"; }).join("") + "</ul>";
    return { title: cfg.title[i], html: h };
  }
  return { build: build, CFG: CFG };
})();
