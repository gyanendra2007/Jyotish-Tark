/* Jyotish Tark — the last check of what the AI says about a chart, for the site chat and the AI calls.
   A sentence is put into one plain form (Hindi, Hinglish, Bengali, English → @Mars, #7, ~Leo) and compared with the
   chart lines the engine wrote: who rules a house, who sits or looks where, sign, dignity, yogas, running dasha.
   JTTruth.wrong(sentence, facts) → "" or the true fact in short. JTTruth.months(text) → ["2027-6", …]. */
(function () {
  "use strict";
  var P = { Sun: "सूर्यदेव|सूर्य|surya|sun|সূর্য|রবি", Moon: "चंद्रमा|चन्द्रमा|चंद्र|चन्द्र|chandrama|chandra|moon|চন্দ্র|চাঁদ", Mars: "मंगल|mangal|mars|মঙ্গল", Mercury: "बुध|budh|mercury|বুধ", Jupiter: "बृहस्पति|देवगुरु|गुरु|brihaspati|guru|jupiter|বৃহস্পতি|গুরু", Venus: "शुक्र|shukra|venus|শুক্র", Saturn: "शनिदेव|शनि|shani|saturn|শনি", Rahu: "राहु|rahu|রাহু", Ketu: "केतु|ketu|কেতু" };
  var H = ["पहले|प्रथम|pehle|pahle|pratham|first|1st|প্রথম", "दूसरे|द्वितीय|doosre|dusre|dwitiya|second|2nd|দ্বিতীয়", "तीसरे|तृतीय|teesre|tisre|tritiya|third|3rd|তৃতীয়", "चौथे|चतुर्थ|chauthe|chouthe|chaturth|fourth|4th|চতুর্থ", "पाँचवें|पांचवें|पांचवे|पाँचवे|पंचम|paanchve|panchve|paanchvein|panchvein|pancham|fifth|5th|পঞ্চম", "छठे|छठें|षष्ठ|chhathe|chhate|chathe|shashth|sixth|6th|ষষ্ঠ", "सातवें|सातवे|सप्तम|saatve|satve|saatvein|saptam|seventh|7th|সপ্তম", "आठवें|आठवे|अठवें|अष्टम|aathve|athve|aathvein|ashtam|eighth|8th|অষ্টম", "नौवें|नवें|नौवे|नवम|nauve|navve|nauvein|navam|ninth|9th|নবম", "दसवें|दसवे|दशम|dasve|dasvein|dasham|tenth|10th|দশম", "ग्यारहवें|ग्यारहवे|एकादश|gyarahve|gyarahvein|ekadash|eleventh|11th|একাদশ", "बारहवें|बारहवे|द्वादश|barahve|barahvein|baarahve|dwadash|twelfth|12th|দ্বাদশ"];
  var HB = ["लग्न|तनु", "धन", "पराक्रम|सहज", "सुख", "संतान|विद्या|पुत्र", "रोग|शत्रु|ऋण", "विवाह|कलत्र", "आयु", "भाग्य|धर्म", "कर्म", "लाभ|आय", "व्यय"];   // only together with भाव
  var ES = ["लग्नेश|lagnesh|লগ্নেশ", "द्वितीयेश|धनेश|dhanesh", "तृतीयेश", "चतुर्थेश|सुखेश", "पंचमेश|panchmesh", "षष्ठेश", "सप्तमेश|saptmesh|saptamesh|সপ্তমেশ|সপ্তম পতি|সপ্তমপতি", "अष्टमेश", "नवमेश|भाग्येश|bhagyesh", "दशमेश|कर्मेश|dashmesh|karmesh|দশমেশ", "एकादशेश|लाभेश|labhesh", "द्वादशेश|व्ययेश"];
  var G = { Aries: "मेष|mesh|aries|মেষ", Taurus: "वृषभ|वृष|vrishabh|taurus|বৃষ", Gemini: "मिथुन|mithun|gemini|মিথুন", Cancer: "कर्क|kark|cancer|কর্কট", Leo: "सिंह|singh|simha|leo|সিংহ", Virgo: "कन्या|kanya|virgo|কন্যা", Libra: "तुला|tula|libra|তুলা", Scorpio: "वृश्चिक|vrishchik|scorpio|বৃশ্চিক", Sagittarius: "धनु|dhanu|sagittarius|ধনু", Capricorn: "मकर|makar|capricorn|মকর", Aquarius: "कुंभ|कुम्भ|kumbh|aquarius|কুম্ভ", Pisces: "मीन|meen|pisces|মীন" };
  var RULER = { Aries: "Mars", Taurus: "Venus", Gemini: "Mercury", Cancer: "Moon", Leo: "Sun", Virgo: "Mercury", Libra: "Venus", Scorpio: "Mars", Sagittarius: "Jupiter", Capricorn: "Saturn", Aquarius: "Saturn", Pisces: "Jupiter" };
  var nf = function (t) { return String(t == null ? "" : t).normalize ? String(t == null ? "" : t).normalize("NFC") : String(t); };
  var L = "a-z0-9\\u0900-\\u0963\\u0966-\\u097f\\u0980-\\u09ff", RL = [];
  function rule(words, to, tail) { RL.push([new RegExp("(^|[^" + L + "@#~])(?:" + nf(words) + ")" + (tail || "") + "(?![" + L + "])", "g"), to]); }
  (function () {
    rule("चंद्र राशि|चन्द्र राशि|चंद्र लग्न|जन्म राशि|chandra rashi|chandra lagna|moon sign|চন্দ্র রাশি|চন্দ্ররাশি|চন্দ্র লগ্ন", "$1MOONSIGN");
    ES.forEach(function (w, i) { rule(w, "$1#" + (i + 1) + " ka swami"); });
    HB.forEach(function (w, i) { rule("(?:" + w + ") भाव", "$1#" + (i + 1)); });
    // "काम के घर", "dhan ke ghar", "house of marriage"
    [["धन|dhan", 2, "wealth|money"], ["सुख|sukh", 4, "home"], ["संतान|santan", 5, "children"], ["विवाह|शादी|रिश्तों|रिश्ते|vivah|shaadi|shadi|rishton|rishte", 7, "marriage|relationships"], ["भाग्य|bhagya", 9, "fortune|luck"], ["काम|कर्म|करियर|kaam|karm|career", 10, "career|work"], ["लाभ|आमदनी|labh|aamdani", 11, "gains|income"], ["विदेश|ख़र्च|खर्च|videsh|kharch", 12, "foreign lands"]].forEach(function (w) { rule("(?:" + w[0] + ") (?:के|का|ke|ka) (?:घर|भाव|ghar|bhav)|house of (?:" + w[2] + ")", "$1#" + w[1]); });
    var noun = " (?:भाव|भावों|घर|स्थान|bhav|bhaav|bhava|ghar|house|sthan)", bnoun = " (?:ভাব|ঘর|স্থান)";
    H.forEach(function (w, i) { rule("(?:" + w + ")(?:" + nf(bnoun) + ")", "$1#" + (i + 1) + " mein", "(?:ে|েই)"); rule("(?:" + w + ")(?:" + nf(bnoun) + ")", "$1#" + (i + 1) + " ka", "(?:ের)"); rule("(?:" + w + ")(?:" + nf(noun) + "|" + nf(bnoun) + ")", "$1#" + (i + 1)); });
    for (var n = 12; n > 0; n--) rule("house (?:number |no\\.? )?" + n + "|घर (?:नंबर |संख्या )?" + n + "|भाव (?:संख्या )?" + n + "|" + n + " (?:नंबर|number) (?:के |ke )?(?:घर|भाव|ghar)|" + n + "(?:वें|वे|ve|vein) (?:घर|भाव|ghar|bhav)", "$1#" + n);
    Object.keys(P).forEach(function (g) { rule(P[g], "$1@" + g + " ka", "(?:র|ের|'s|’s)"); rule(P[g], "$1@" + g, "(?: महाराज| देव| ग्रह| जी| ji| dev| maharaj| graha)?"); });
    Object.keys(G).forEach(function (s) { rule(G[s], "$1~" + s + " mein", "(?: রাশিতে)"); rule(G[s], "$1~" + s, "(?: राशि| rashi| রাশি)?"); });
    rule("में|मे|mein|me|main|in", "$1mein"); rule("पर|par|pe|on|ওপর|উপর|ওপরে|উপরে", "$1par"); rule("का|के|की|ka|ke|ki|of", "$1ka"); rule("और|तथा|व|aur|and|এবং|ও|আর", "$1&"); rule("साथ|sath|saath|with|সঙ্গে|সাথে", "$1sath");
    rule("स्वामी|मालिक|अधिपति|swami|swaami|malik|maalik|lord|ruler|অধিপতি", "$1swami"); rule("आपके|आपकी|आपका|aapke|aapki|aapka|your|the|আপনার|भी|ही|खुद|ख़ुद|स्वयं|khud|bhi|hi|also", "$1");
    rule("हैं|है|hain|hai|hein|is|are|sits|sit|sitting|placed|positioned|बैठे|बैठा|बैठी|स्थित|विराजमान|विराजित|मौजूद|baithe|baitha|sthit|maujood|virajman|আছেন|আছে|বসে|রয়েছেন|রয়েছে|অবস্থিত", "$1HAI"); rule("होकर|होने|होना|hokar|hone|being", "$1HAI");
    rule("प्रभाव|असर|prabhav|prabhaav|asar|influence|effect|প্রভাব", "$1PRABHAV"); rule("दृष्टि|नज़र|नजर|drishti|nazar|nazr|aspect|দৃষ্টি", "$1DRISHTI"); rule("(?:देख|dekh)(?:ते|ता|ती|te|ta|ti)?", "$1DEKH"); rule("उन्हें|इन्हें|उनको|इनको|unhe|unhein|unko|inhe|inko|তাঁকে", "$1UNHE"); rule("को|ko", "$1ko"); rule("युति|yuti|conjunction|conjunct|conjoined|যুতি", "$1YUTI"); rule("महादशा|mahadasha|মহাদশা|মহাদশায়|মহাদশার", "$1MAHA"); rule("अंतर्दशा|अन्तर्दशा|antardasha|bhukti|অন্তর্দশা|অন্তর্দশায়", "$1ANTAR");
  })();
  function canon(s) {
    s = " " + nf(s).toLowerCase().replace(/[*_`]/g, "").replace(/\([^)]*\)/g, " ").replace(/[०-९]/g, function (d) { return d.charCodeAt(0) - 2406; }).replace(/[০-৯]/g, function (d) { return d.charCodeAt(0) - 2534; }).replace(/[–—-]/g, " ").replace(/\s+/g, " ") + " ";
    RL.forEach(function (r) { s = s.replace(r[0], r[1]); s = s.replace(/\s+/g, " "); });
    return s.replace(/(~\w+ )?(?:लग्न|lagna|ascendant|লগ্ন)(ে)? ?(mein|par)?(?= )/g, function (all, z, e, m) { return z || !(m || e) ? all : "#1 " + (m || "mein"); });
  }
  var memo = ["", null];
  function parse(f) {
    if (memo[0] === f) return memo[1];
    var row = function (k) { var m = f.match(new RegExp("(?:^|\\n)\\s*(?:- |\\[F\\d+\\]\\s*)?" + k + "[^:\\n]*:([^\\n]*)")); return m ? m[1] : ""; };
    var pl = row("PLANETS"), F = null;
    if (pl) {
      F = { p: {}, yoga: row("YOGAS PRESENT"), maha: "", antar: "" };
      Object.keys(P).forEach(function (g) {
        var m = pl.match(new RegExp(g + " in ([A-Za-z]+) H(\\d+)([^(;]*)\\(([^)]*)\\)")); if (!m) return;
        F.p[g] = { s: m[1], h: +m[2], up: /uchcha/.test(m[3]), low: /neecha/.test(m[3]), retro: /retrograde/.test(m[3]) || g === "Rahu" || g === "Ketu", own: (m[4].match(/\d+/g) || []).map(Number) };
      });
      var d = row("DASHA NOW"), a = d.match(/mahadasha (\w+)/), b = d.match(/antardasha (\w+)/); F.maha = a ? a[1] : ""; F.antar = b ? b[1] : "";
      var nv = row("NAVAMSA D9"), any = f.match(/NAVAMSA D9[^\n]*/); nv = any ? any[0] : nv; Object.keys(F.p).forEach(function (g) { var q = nv.match(new RegExp("[;,] " + g + " (\\w+) H")); F.p[g].d9 = q ? q[1] : ""; });
      if (Object.keys(F.p).length < 9) F = null;
    }
    memo = [f, F]; return F;
  }
  var ASP = { Mars: [4, 7, 8], Jupiter: [5, 7, 9], Saturn: [3, 7, 10], Rahu: [5, 7, 9], Ketu: [5, 7, 9] };
  function sees(F, g, h) { return (ASP[g] || [7]).some(function (n) { return (F.p[g].h + n - 2) % 12 + 1 === h; }); }
  function touch(F, a, b) { return F.p[a].h === F.p[b].h || sees(F, a, F.p[b].h) || sees(F, b, F.p[a].h) || RULER[F.p[a].s] === b || RULER[F.p[b].s] === a; }
  function lordOf(F, h) { for (var g in F.p) if (F.p[g].own.indexOf(h) >= 0) return g; return ""; }
  function kaalsarp(F) { var r = F.p.Rahu.h, k = F.p.Ketu.h, side = function (x, y) { return Object.keys(F.p).every(function (g) { return (F.p[g].h - x + 12) % 12 <= (y - x + 12) % 12; }); }; return side(r, k) || side(k, r); }
  var con = function (a, b) { return function (F) { return F.p[a].h === F.p[b].h; }; };
  var YG = [["गजकेसरी|gaj ?kesari|গজকেশরী", /Gajakesari/i], ["बुधादित्य|budh ?aditya|বুধাদিত্য", /Budhaditya/i], ["केमद्रुम|kemadrum\\w*", /Kemadruma/i], ["रुचक|ruchaka?", /Ruchaka/i], ["भद्र योग|भद्र महापुरुष|bhadra yoga?", /Bhadra/i], ["हंस योग|हंस महापुरुष|hamsa? yoga?|hans yog", /Hamsa/i], ["मालव्य|malavya", /Malavya/i], ["शश योग|शश महापुरुष|shash\\w* yoga?|sasa yoga?", /Sasa|Shasha/i],
    ["पंच महापुरुष|पंचमहापुरुष|panch mahapurush\\w*", /Ruchaka|Bhadra|Hamsa|Malavya|Sasa|Shasha/i], ["नीच ?भंग|neech ?bhang\\w*|neecha ?bhang\\w*", /Neecha|cancel/i], ["सरस्वती योग|saraswati yoga?", /Saraswati/i], ["लक्ष्मी योग|lakshmi yoga?|laxmi yoga?", /Lakshmi/i], ["अमला योग|amala yoga?", /Amala/i], ["अधि योग|adhi yoga?", /Adhi/i], ["सुनफा|sunapha", /Sunapha|Durudhara/i], ["अनफा|anapha", /Anapha|Durudhara/i], ["शकट योग|shakat\\w* yoga?", /Shakata/i], ["विपरीत राज ?योग|vipre?e?i?t\\w* raj\\w* ?yoga?", /viparita/i],
    ["गुरु चांडाल|गुरु चाण्डाल|guru chandal\\w*", con("Jupiter", "Rahu")], ["ग्रहण (?:योग|दोष)|grahan (?:yog|dosh)a?", function (F) { return ["Sun", "Moon"].some(function (x) { return F.p[x].h === F.p.Rahu.h || F.p[x].h === F.p.Ketu.h; }); }], ["विष योग|vish yoga?", con("Moon", "Saturn")], ["अंगारक (?:योग|दोष)|angarak (?:yog|dosh)a?", con("Mars", "Rahu")], ["काल ?सर्प|kaal ?sarp\\w*|কালসর্প", kaalsarp]]
    .map(function (y) { return [new RegExp("(^|[^" + L + "])(?:" + nf(y[0]) + ")(?![" + L + "])"), y[1]]; });
  function say(F, g) { var x = F.p[g]; return g + " is in " + x.s + ", house " + x.h + (x.own.length ? ", and rules house " + x.own.join(" and ") : ""); }
  function wrong(sentence, facts) {
    var F = parse(String(facts || "")); if (!F || !sentence) return ""; sentence = nf(sentence).replace(/(चंद्र |चन्द्र |chandra )?(लग्न|lagna) (से|se) |from (the |your )?(lagna|ascendant)/gi, function (all, m) { return m ? all : " "; });
    var raw = nf(sentence).toLowerCase(), neg = /नहीं|नही|न ही|nahi|nahin|\bnot\b|\bno\b|নেই|নয়/.test(raw), iff = /अगर|यदि|\bagar\b|\byadi\b|\bif\b|\bwhen\b|जब |तब |\bjab\b|যদি|যখন/.test(raw), i, m;
    if (!neg && !iff) for (i = 0; i < YG.length; i++) if (YG[i][0].test(raw.replace(/[-–]/g, " "))) { var ok = typeof YG[i][1] === "function" ? YG[i][1](F) : YG[i][1].test(F.yoga); if (!ok) return "this yoga is not in the chart; the yogas present are only: " + F.yoga.split(" ; ").map(function (x) { return x.split(" — ")[0].trim(); }).join(", "); }
    var c = canon(sentence);
    // running dasha
    if (/चल रह|chal rah|वर्तमान|अभी|इस समय|is samay|abhi|vartaman|running|current|চলছে|বর্তমান/.test(raw) && !/बाद|अगली|अगले|आगे|शुरू|पिछल|baad|agli|next|after|shuru|begin|start|will|previous|পরে|শুরু/.test(raw)) {
      var mh = c.match(/@(\w+)(?: ka)? MAHA/g) || [], an = c.match(/@(\w+)(?: ka)? ANTAR/g) || [];
      if (mh.length === 1 && F.maha && mh[0].match(/@(\w+)/)[1] !== F.maha || an.length === 1 && F.antar && an[0].match(/@(\w+)/)[1] !== F.antar) return "the running period is " + F.maha + " mahadasha, " + F.antar + " antardasha";
    }
    if (/चंद्र(मा)? से|चन्द्रमा से|MOONSIGN|नवांश|नवमांश|दशमांश|सप्तमांश|वर्ग|गोचर|आज |\bd\d+\b|navamsh?a|dasha?ms|varga|transit|gochar|\btoday\b|\baaj\b|from (the |your )?(moon|venus|sun)|(chandra(ma)?|shukra|venus|moon) se |से (दूसर|तीसर|चौथ|पा|पंच|छठ|सात|सप्त|आठ|अष्ट|नौ|नव|दस|दश|ग्यार|एका|बार|द्वा)|গোচর|নবাংশ|থেকে|उनकी कुंडली|साथी की कुंडली|partner's chart|साढ़े|sade ?sati/.test(c + raw)) return "";
    var bad = "", hit = function (g) { if (!bad) bad = say(F, g); };
    var each = function (re, fn) { var x; re.lastIndex = 0; while ((x = re.exec(c))) { if (!(x[0].match(/@(\w+)/g) || []).some(function (g) { return !F.p[g.slice(1)]; })) fn(x); if (re.lastIndex === x.index) re.lastIndex++; } };
    // who rules a house
    var HL = "#(\\d+)(?:(?: &|,) #(\\d+))?", rules = function (g, a, b) { var o = F.p[g].own; if (o.length && (o.indexOf(+a) < 0 || b && o.indexOf(+b) < 0)) hit(g); };
    each(new RegExp(HL + "(?: ka)? swami(?: HAI)? @(\\w+)(?! (?:ka sath|sath|&|@))", "g"), function (x) { rules(x[3], x[1], x[2]); });
    each(new RegExp("@(\\w+),?(?: jo| who| which| kundali mein)? " + HL + " ka swami (?:HAI|,)", "g"), function (x) { rules(x[1], x[2], x[3]); });
    each(new RegExp("swami ka " + HL + "(?: HAI)? @(\\w+)(?! (?:ka|sath|&|@))", "g"), function (x) { rules(x[3], x[1], x[2]); });
    each(new RegExp("@(\\w+),?(?: HAI)?,? swami ka " + HL, "g"), function (x) { rules(x[1], x[2], x[3]); });
    // where a planet sits
    var sits = function (g, h) { if (F.p[g].h !== +h) hit(g); };
    each(/@(\w+)(?: vakri| वक्री| retrograde)? (?:HAI )?(?:mein )?#(\d+)(?: mein)? HAI/g, function (x) { if (x[0].indexOf("mein") > 0) sits(x[1], x[2]); });
    each(/@(\w+) HAI mein #(\d+)/g, function (x) { sits(x[1], x[2]); });
    each(/#(\d+) mein (?:HAI )?@(\w+)(?: & @(\w+))? HAI/g, function (x) { sits(x[2], x[1]); if (x[3]) sits(x[3], x[1]); });
    // sign and dignity
    each(/@(\w+) (?:HAI )?(?:mein )?~(\w+)(?: mein)? HAI/g, function (x) { if (x[0].indexOf("mein") > 0 && F.p[x[1]].s !== x[2]) hit(x[1]); });
    each(/@(\w+) HAI mein ~(\w+)/g, function (x) { if (F.p[x[1]].s !== x[2]) hit(x[1]); });
    if (!neg) {
      each(new RegExp("@(\\w+) (?:HAI )?(?:mein )?(?:अपनी |apni |its )?(?:" + nf("उच्च (?:ka|राशि|rashi)|uchch?a? ka|exalted") + ")", "g"), function (x) { if (!F.p[x[1]].up) hit(x[1]); });
      if (!/भंग|bhang/.test(raw)) each(new RegExp("@(\\w+) (?:HAI )?(?:mein )?(?:अपनी |apni |its )?(?:" + nf("नीच (?:ka|राशि|rashi)|neech ka|debilitated") + ")", "g"), function (x) { if (!F.p[x[1]].low) hit(x[1]); });
      each(new RegExp("@(\\w+) (?:" + nf("वक्री|vakri|retrograde|বক্রী") + ") HAI", "g"), function (x) { if (!F.p[x[1]].retro) hit(x[1]); });
      each(new RegExp("@(\\w+) (?:HAI )?(?:mein )?(?:" + nf("अपनी राशि|स्वराशि|apni rashi|swarashi|own sign|its own sign|নিজের রাশি") + ")", "g"), function (x) { var p = F.p[x[1]]; if (x[1] !== "Rahu" && x[1] !== "Ketu" && RULER[p.s] !== x[1]) hit(x[1]); });
      // sitting together
      if (!/MAHA|ANTAR|दशा|dasha/.test(c)) {
        var two = function (a, b) { if (a !== b && F.p[a].h !== F.p[b].h && !bad) bad = say(F, a) + "; " + say(F, b); };
        each(/@(\w+) & @(\w+)(?: ka)? YUTI/g, function (x) { two(x[1], x[2]); });
        each(new RegExp("@(\\w+) & @(\\w+)(?: ka)? (?:दोनों |dono )?(?:एक |ek )?sath HAI", "g"), function (x) { two(x[1], x[2]); });
        each(/@(\w+) (?:HAI )?ka sath @(\w+) HAI/g, function (x) { two(x[1], x[2]); });
        each(/YUTI (?:ka|sath) @(\w+) (?:&|sath) @(\w+)/g, function (x) { two(x[1], x[2]); }); each(/@(\w+) HAI (?:YUTI )?(?:sath )@(\w+)/g, function (x) { two(x[1], x[2]); });
      }
      // who looks where
      var see = function (g, h) { if (!sees(F, g, +h) && !bad) bad = say(F, g) + "; it does not aspect house " + h; }, W0 = "(?: (?!MAHA|ANTAR|PRABHAV)[^ @#,]+){0,3}", last = function (i) { var a = c.slice(0, i).match(/@(\w+)/g); return a && a[a.length - 1].slice(1); };
      each(new RegExp("#(\\d+) (?:par|ko) @(\\w+)(?: & @(\\w+))? ka" + W0 + " DRISHTI", "g"), function (x) { see(x[2], x[1]); if (x[3]) see(x[3], x[1]); });
      each(new RegExp("@(\\w+) ka" + W0 + " DRISHTI #(\\d+) par", "g"), function (x) { see(x[1], x[2]); });
      each(new RegExp("@(\\w+) (?:ka )?par @(\\w+) ka" + W0 + " DRISHTI", "g"), function (x) { if (x[1] !== x[2]) see(x[2], F.p[x[1]].h); });
      each(new RegExp("@(\\w+) #(\\d+) ko" + W0 + " DEKH", "g"), function (x) { see(x[1], x[2]); });
      each(new RegExp("@(\\w+)(?: [^ @#,]+){0,2} UNHE" + W0 + " DEKH", "g"), function (x) { var a = last(x.index); if (a && F.p[a] && a !== x[1]) see(x[1], F.p[a].h); });
      each(new RegExp("(?:उन|इन|un|in) par @(\\w+) ka" + W0 + " DRISHTI", "g"), function (x) { var a = last(x.index); if (a && F.p[a] && a !== x[1]) see(x[1], F.p[a].h); });
      // "Rahu's influence on the 7th house": it must sit there, look there, rule it, or touch its ruler
      var inf = function (g, h) { var l = lordOf(F, h); if (F.p[g].h !== h && !sees(F, g, h) && l !== g && !(l && touch(F, g, l))) { if (!bad) bad = say(F, g) + "; it has no link with house " + h; } };
      var W = "(?: (?!MAHA|ANTAR)[^ @#,]+){0,2}";
      each(new RegExp("#(\\d+) (?:par|mein) @(\\w+)(?: & @(\\w+))? ka" + W + " PRABHAV", "g"), function (x) { inf(x[2], +x[1]); if (x[3]) inf(x[3], +x[1]); });
      each(new RegExp("(?:@(\\w+) & )?@(\\w+) ka" + W + " PRABHAV #(\\d+) par", "g"), function (x) { inf(x[2], +x[3]); if (x[1]) inf(x[1], +x[3]); });
      each(/PRABHAV ka @(\w+) (?:par|mein) #(\d+)/g, function (x) { inf(x[1], +x[2]); }); each(/@(\w+) ka PRABHAV par #(\d+)/g, function (x) { inf(x[1], +x[2]); });
      each(new RegExp("@(\\w+) (?:ka )?par @(\\w+)(?: & @(\\w+))? ka" + W + " PRABHAV", "g"), function (x) {   // planet on planet: together, by aspect, or as ruler of its sign in the birth chart or the navamsa
        [x[2], x[3]].forEach(function (b) { var a = x[1]; if (b && a !== b && !bad && !touch(F, a, b) && RULER[F.p[a].d9] !== b && RULER[F.p[b].d9] !== a) bad = say(F, a) + "; " + say(F, b) + "; they have no link"; });
      });
      // "Mercury sits in the lagna, but there Rahu's influence …"
      if ((m = c.match(new RegExp("#(\\d+)[^#]*?(?:" + nf("वहाँ|वहां|wahan|there|সেখানে") + ")(?: par)? @(\\w+) ka" + W + " PRABHAV")))) inf(m[2], +m[1]);
    }
    return bad;
  }
  // the engine reads work from the Moon sign too: "काम के घर के मालिक मंगल" is true only from there, so that is said
  function fix(t, facts) {
    var F = parse(String(facts || "")); if (!F) return t; t = nf(t);
    var S = Object.keys(G), hi = {}; Object.keys(P).forEach(function (g) { P[g].split("|").forEach(function (w) { hi[nf(w)] = g; }); });
    var moon10 = RULER[S[(S.indexOf(F.p.Moon.s) + 9) % 12]], h10 = (F.p.Moon.h + 8) % 12 + 1;
    var gs = Object.keys(hi).filter(function (w) { return /[\u0900-\u097f]/.test(w); }).sort(function (a, b) { return b.length - a.length; }).join("|"), ho = "((?:आपके |आपकी कुंडली के )?)((?:काम|कर्म) (?:के |का )?(?:घर|भाव|स्थान)|दसवें (?:घर|भाव)|दशम भाव)";
    var moon = function (all, m, you, at) { return m ? all : (at ? nf("आपकी चंद्र राशि से ") : nf("चंद्र राशि से ")) + all.slice(you.length); };
    t = t.replace(new RegExp(nf("(चंद्र[^।,]{0,20} से )?" + ho + " के (?:मालिक|स्वामी) (" + gs + ")"), "g"), function (all, m, you, h, g) { return F.p[hi[g]].own.indexOf(10) < 0 && hi[g] === moon10 ? moon(all, m, you, you) : all; });
    return t.replace(new RegExp(nf("(चंद्र[^।,]{0,20} से )?" + ho + " पर (?:देवगुरु )?(" + gs + ") की [^।,]{0,16}?(?:दृष्टि|नज़र)"), "g"), function (all, m, you, h, g) { return !sees(F, hi[g], 10) && sees(F, hi[g], h10) ? moon(all, m, you, you) : all; });
  }
  var MN = ["जनवरी|january|jan|জানুয়ারি", "फ़रवरी|फरवरी|february|feb|ফেব্রুয়ারি", "मार्च|march|mar|মার্চ", "अप्रैल|april|apr|এপ্রিল", "मई|may|মে", "जून|june|jun|জুন", "जुलाई|july|jul|জুলাই", "अगस्त|august|aug|আগস্ট", "सितंबर|सितम्बर|september|sept|sep|সেপ্টেম্বর", "अक्टूबर|अक्तूबर|october|oct|অক্টোবর", "नवंबर|नवम्बर|november|nov|নভেম্বর", "दिसंबर|दिसम्बर|december|dec|ডিসেম্বর"].map(nf);
  function months(t) {
    var o = [], m, iso = /(20\d\d)-(0[1-9]|1[0-2])(?!\d)/g; t = nf(t).toLowerCase().replace(/[०-९]/g, function (d) { return d.charCodeAt(0) - 2406; }).replace(/[০-৯]/g, function (d) { return d.charCodeAt(0) - 2534; }).replace(/\*/g, "");
    while ((m = iso.exec(t))) o.push(m[1] + "-" + +m[2]);
    MN.forEach(function (r, i) { var x = new RegExp("(?:^|[^" + L + "])(?:" + r + ")\\.?,? ?(?:\\d{1,2},? )?(20\\d\\d)", "g"); while ((m = x.exec(t))) o.push(m[1] + "-" + (i + 1)); });
    return o;
  }
  window.JTTruth = { fix: fix, wrong: wrong, months: months, canon: canon };
})();
