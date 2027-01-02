/* Jyotish Tark — the last check of what the AI says about a chart, for the site chat and the AI calls.
   A sentence is put into one plain form (Hindi, Hinglish, Bengali, English → @Mars, #7, ~Leo) and compared with the
   chart lines the engine wrote: who rules a house, who sits or looks where, sign, dignity, yogas, running dasha.
   JTTruth.wrong(sentence, facts) → "" or the true fact in short. JTTruth.months(text) → ["2027-6", …]. */
(function () {
  "use strict";
  var LATER = /उस समय|उस दौरान|उस वक़्त|समयावधि|(^|[^\u0900-\u097F])तब(?![\u0900-\u097F])|(रही|रहा|रहे) हो(गी|गा|ंगे|ंगी)|us samay|rah[iae] hog[ia]|20(2[89]|[3-9]\d)|at that time|will be running|সেই সময়|তখন/i;   // a sentence about a coming period, not the running one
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
    rule("जैसे ग्रहों|जैसे ग्रह|jaise grahon|jaise graho", "$1"); rule("स्वामी|मालिक|अधिपति|swami|swaami|malik|maalik|lord|ruler|অধিপতি", "$1swami"); rule("आपके|आपकी|आपका|aapke|aapki|aapka|your|the|আপনার|भी|ही|खुद|ख़ुद|स्वयं|khud|bhi|hi|also", "$1");
    rule("हैं|है|hain|hai|hein|is|are|sits|sit|sitting|placed|positioned|बैठे|बैठा|बैठी|स्थित|विराजमान|विराजित|मौजूद|baithe|baitha|sthit|maujood|virajman|আছেন|আছে|বসে|রয়েছেন|রয়েছে|অবস্থিত", "$1HAI"); rule("होकर|होने|होना|hokar|hone|being", "$1HAI");
    rule("प्रभाव|असर|prabhav|prabhaav|asar|influence|effect|প্রভাব", "$1PRABHAV"); rule("दृष्टि|नज़र|नजर|drishti|nazar|nazr|aspect|দৃষ্টি", "$1DRISHTI"); rule("(?:देख|dekh)(?:ते|ता|ती|te|ta|ti)?", "$1DEKH"); rule("उन्हें|इन्हें|उनको|इनको|unhe|unhein|unko|inhe|inko|তাঁকে", "$1UNHE"); rule("को|ko", "$1ko"); rule("युति|yuti|conjunction|conjunct|conjoined|যুতি", "$1YUTI"); rule("महादशा|mahadasha|মহাদশা|মহাদশায়|মহাদশার", "$1MAHA"); rule("अंतर्दशा|अन्तर्दशा|antardasha|bhukti|অন্তর্দশা|অন্তর্দশায়", "$1ANTAR");
  })();
  function canon(s) {
    s = " " + nf(s).replace(new RegExp(nf("(सूर्य|चंद्र|चन्द्र|मंगल|बुध|गुरु|शुक्र|शनि|राहु|केतु)देव"), "g"), "$1 देव").toLowerCase().replace(/[*_`]/g, "").replace(/\([^)]*\)/g, " ").replace(/[०-९]/g, function (d) { return d.charCodeAt(0) - 2406; }).replace(/[০-৯]/g, function (d) { return d.charCodeAt(0) - 2534; }).replace(/[–—-]/g, " ").replace(/\s+/g, " ") + " ";
    RL.forEach(function (r) { s = s.replace(r[0], r[1]); s = s.replace(/\s+/g, " "); });
    return s.replace(/(~\w+ )?(?:लग्न|lagna|ascendant|লগ্ন)(ে)? ?(mein|par)?(?= )/g, function (all, z, e, m) { return z || !(m || e) ? all : "#1 " + (m || "mein"); });
  }
  var memo = ["", null];
  var SG = Object.keys(G), EXA = { Sun: "Aries", Moon: "Taurus", Mars: "Capricorn", Mercury: "Virgo", Jupiter: "Cancer", Venus: "Pisces", Saturn: "Libra" };
  // the same planets counted from another place: the Moon, the navamsa, today's sky
  function frame(signs, lagna) {
    var o = { p: {} }, l = SG.indexOf(lagna); if (Object.keys(signs).length < 9 || l < 0) return null;
    Object.keys(signs).forEach(function (g) {
      var i = SG.indexOf(signs[g]), own = []; SG.forEach(function (z, k) { if (RULER[z] === g) own.push((k - l + 12) % 12 + 1); });
      o.p[g] = { s: signs[g], h: (i - l + 12) % 12 + 1, up: EXA[g] === signs[g], low: EXA[g] ? SG[(SG.indexOf(EXA[g]) + 6) % 12] === signs[g] : false, retro: true, own: own };
    }); return o;
  }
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
      var pr = row("PRATYANTARS").match(/now \w+–\w+–(\w+) .*? – (\d+ \w+ \d+)/), sk = row("SOOKSHMA").match(/now (\w+) in \w+ pratyantar .*? – (\d+ \w+ \d+)/);
      F.prat = pr ? pr[1] : ""; F.sook = sk ? sk[1] : ""; F.small = pr ? F.maha + " mahadasha, " + F.antar + " antardasha, " + F.prat + " pratyantar till " + pr[2] + (sk ? ", " + F.sook + " sookshma till " + sk[2] : "") : ""; F.days = pr ? days(f.toLowerCase()) : [];
      var nv = row("NAVAMSA D9"), any = f.match(/NAVAMSA D9[^\n]*/); nv = any ? any[0] : nv; Object.keys(F.p).forEach(function (g) { var q = nv.match(new RegExp("[;,] " + g + " (\\w+) H")); F.p[g].d9 = q ? q[1] : ""; });
      if (Object.keys(F.p).length < 9) F = null;
      else {
        var signs = function (t) { var o = {}; Object.keys(P).forEach(function (g) { var q = t.match(new RegExp("(?:^|[;,:] ?)\\s*" + g + " (?:in )?(\\w+) \\(?H\\d")); if (q && G[q[1]]) o[g] = q[1]; }); return o; }, any1 = function (k) { var x = f.match(new RegExp(k + "[^\\n]*")); return x ? x[0] : ""; };
        var vg = function (k) { var x = any1(k), l = x.match(/lagna (\w+)/); return l && G[l[1]] ? frame(signs(x), l[1]) : null; }, natal = {}; Object.keys(F.p).forEach(function (g) { natal[g] = F.p[g].s; });
        var lag = SG[(SG.indexOf(F.p.Sun.s) - F.p.Sun.h + 13) % 12], tr = {}; (any1("GOCHAR TODAY").match(/\w+ \d+\w\w \(\w+\)/g) || []).forEach(function (x) { var q = x.match(/(\w+) \d+\w\w \((\w+)\)/); if (P[q[1]] && G[q[2]]) tr[q[1]] = q[2]; });
        F.fr = { moon: frame(natal, F.p.Moon.s), sun: frame(natal, F.p.Sun.s), venus: frame(natal, F.p.Venus.s), d9: vg("NAVAMSA D9"), d10: vg("DASHAMSA D10"), d7: vg("SAPTAMSA D7"), tr: frame(tr, lag), trm: frame(tr, F.p.Moon.s) };
        var vd = row("VERDICTS"), vx = function (k) { var x = vd.match(new RegExp("\\b" + k + ": ([^|]*)")); return x ? x[1] : ""; }; F.top = (vx("strongest").match(/^(\w+)/) || [])[1] || ""; F.second = (vx("strongest").match(/then (\w+)/) || [])[1] || ""; F.weak = (vx("strongest").match(/weakest (\w+)/) || [])[1] || ""; F.manglik = vx("manglik"); F.sade = vx("sadesati"); F.back = row("SHANI RETURNS").trim(); F.peak = (row("SADE SATI PHASES").match(/PEAK RETURNS: (.*)/) || [])[1] || "";
      }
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
    // the small dashas and the good weeks: the running lord and every day named must be the worked-out ones
    if (F.prat && /प्रत्यंतर|प्रत्यन्तर|सूक्ष्म|हफ़्त|हफ्त|सप्ताह|pratyantar|sookshma|sukshma|\bhaft|\bweek|প্রত্যন্তর|সূক্ষ্ম|সপ্তাহ/.test(raw)) {
      var dn = days(raw), bad = dn.filter(function (x) { return F.days.indexOf(x) < 0; });
      if (bad.length) return "a date here is not in the facts; the running periods are: " + F.small;
      if (/चल रह|chal rah|अभी|इस समय|फ़िलहाल|फिलहाल|\babhi|is samay|currently|running|right now|চলছে|এখন/.test(raw) && !LATER.test(raw) && !/बाद|अगल|इसके बाद|फिर|शुरू|baad|agl|\bnext|\bafter|\bthen|shuru|begin|start|পরে|শুরু/.test(raw)) {
        var near = function (w, lord) { var x = c.search(w); if (x < 0 || !lord) return true; var seg = c.slice(Math.max(0, x - 26), x + 34), g = (seg.match(/@(\w+)/g) || []).map(function (y) { return y.slice(1); }); return !g.length || g.indexOf(lord) >= 0; };
        if (!near(/प्रत्यंतर|प्रत्यन्तर|pratyantar|প্রত্যন্তর/i, F.prat) || !near(/सूक्ष्म|sookshma|sukshma|সূক্ষ্ম/i, F.sook)) return "the running periods are: " + F.small;
      }
    }
    // running dasha
    if (/चल रह|chal rah|वर्तमान|अभी|इस समय|is samay|abhi|vartaman|running|current|চলছে|বর্তমান/.test(raw) && !LATER.test(raw) && !/बाद|अगली|अगले|आगे|शुरू|पिछल|baad|agli|next|after|shuru|begin|start|will|previous|পরে|শুরু/.test(raw)) {
      var mh = c.match(/@(\w+)(?: ka)? MAHA/g) || [], an = c.match(/@(\w+)(?: ka)? ANTAR/g) || [];
      if (mh.length === 1 && F.maha && mh[0].match(/@(\w+)/)[1] !== F.maha || an.length === 1 && F.antar && an[0].match(/@(\w+)/)[1] !== F.antar) return "the running period is " + F.maha + " mahadasha, " + F.antar + " antardasha";
    }
    // Saturn does come back by retrograde motion: "it will not return", "the peak is over in June 2027"
    if (F.back && /राहत|शनि|saturn|shani|sade ?sati|साढ़ेसाती|साढ़े साती|peak|\bit\b|शिखर|শনি/.test(raw)) {
      var by = F.back.match(/20\d\d/g) || [], sgb = F.back.split(" ")[0], hsg = { Pisces: "मीन|meen", Aries: "मेष|mesh", Taurus: "वृषभ|vrish", Aquarius: "कुंभ|kumbh" }[sgb] || sgb;
      if (/(won.?t|\bnot\b|\bnever\b|\bno longer\b)[^.]{0,70}(return|come back|cycle back|\bagain\b)|(वापस|दोबारा|फिर से|लौट|wapas|dobara|laut)[^।.]{0,26}(नहीं|nahi)/.test(raw) && new RegExp(sgb + "|" + hsg + "|moon sign|चंद्र राशि|chandra rashi|specific heavy|this (phase|pressure)", "i").test(raw) && !/(के बाद|after) (feb|फ़रवरी|फरवरी|march|मार्च)/.test(raw)) return "Saturn does return by retrograde: " + F.back + "; say so with these dates";
      if (F.peak && /(oct\w*|अक्टूबर|अक्तूबर) (of )?(2027|दो हज़ार सत्ताईस)/.test(raw) && /राहत|रुकावटें कम|हल्क|आसान|स्थिरता|relief|ease|lift|better|lighter|rahat|halk/.test(raw) && !/(feb|फ़रवरी|फरवरी|march|मार्च)/.test(raw)) return "October 2027 brings the peak back, not relief; " + F.peak;
      if (F.peak && /(june|jun|जून) (of )?2027|mid.?2027/.test(raw) && /clear|eas(e|es|ing)|\bend|lift|wrap|finish|over\b|conclud|leave|ख़त्म|खत्म|समाप्त|हल्क|राहत|कम हो|khatm|khatam|halk|rahat/.test(raw) && !/(oct|अक्टूबर|अक्तूबर)|retrograd|वक्री|vakri|return|दोबारा|temporar|थोड़ी राहत|first|पहली बार/.test(raw)) return "the peak of Sade Sati does not end in June 2027; Saturn returns: " + F.back + "; " + F.peak;
    }
    // strongest planet, manglik, sade sati: the engine has decided these
    if (!iff && F.top && (m = c.match(new RegExp(nf("(?:सबसे|sabse|most|strongest) ?(?:ज़्यादा |अधिक )?(?:मज़बूत|मजबूत|बलवान|शक्तिशाली|बली|majboot|balwan|powerful|strong)? ?(?:ग्रह|graha?|planet)") + "[^@]{0,14}@(\\w+)"))) && m[1] !== F.top) return "the strongest planet is " + F.top;
    if (F.manglik && /मांगलिक|manglik|মাঙ্গলিক/.test(raw) && !iff && !/[?？]/.test(raw)) { var no = /^नहीं/.test(F.manglik); if (no && !neg && /(हैं|है|hain|hai|are|is)/.test(raw) && !/मिलान|milan|दोष (का|की|के) (अर्थ|मतलब)/.test(raw)) return "manglik: " + F.manglik; if (/^हाँ/.test(F.manglik) && /मांगलिक (दोष )?(नहीं|बिल्कुल नहीं)|manglik (dosh )?nahi|not manglik/.test(raw)) return "manglik: " + F.manglik; }
    if (/^नहीं/.test(F.sade || "") && !neg && !iff && /(साढ़ेसाती|साढ़े साती|sade ?sati)[^,।]{0,30}(चल रह|chal rah|जारी|running|going on)/.test(raw)) return "sadesati: " + F.sade;
    if (/वर्ग|varga|अष्टकवर्ग|उनकी कुंडली|साथी की कुंडली|partner's chart|होरा लग्न|इंदु लग्न|घटी लग्न/.test(raw) || /\bd(?!9\b|10\b|7\b)\d+\b/.test(raw)) return "";
    // a claim is wrong only when it fails in every chart the sentence speaks of
    var has = function (re) { return re.test(raw) || re.test(c); }, fr = [F], X = F.fr || {}, add = function (f) { if (f) fr.push(f); };
    if (has(/(चंद्र|चन्द्र)(मा)? ?(देव |जी |महाराज |ग्रह |की राशि |राशि |लग्न |कुंडली )?से|@Moon से|chandra(ma)? (dev |ji |rashi |lagna )?se |from (the |your )?moon|MOONSIGN|চন্দ্র.{0,8}থেকে/)) add(X.moon);
    if (has(/सूर्य से|surya se |from (the |your )?sun/)) add(X.sun); if (has(/शुक्र से|shukra se |venus se |from (the |your )?venus/)) add(X.venus);
    if (has(/नवांश|नवमांश|navamsh?a|navmansh|\bd9\b|নবাংশ/)) { if (!X.d9) return ""; add(X.d9); } if (has(/दशमांश|dasha?ma?msh?a|\bd10\b|দশমাংশ/)) { if (!X.d10) return ""; add(X.d10); } if (has(/सप्तमांश|saptamsh?a|\bd7\b/)) { if (!X.d7) return ""; add(X.d7); }
    if (has(/गोचर|gochar|transit|आज |आजकल|\btoday\b|\baaj|ग्रहों की चाल|গোচর/)) { if (!X.tr || /20\d\d|आने वाले|जाएँगे|जाएंगे|आएँगे|आएंगे|करेंगे|रहेंगे|होंगे|देखेंगे|बैठेंगे|will |jayenge|aayenge|honge/.test(raw)) return ""; add(X.tr); add(X.trm); }
    var res = fr.map(function (f) { return rel(f, c, raw, neg); }), k;
    for (k = 0; k < res[0].length; k++) if (res.every(function (r) { return r.length === res[0].length && r[k]; })) return res[0][k] + (res.length > 1 ? " (counted as the sentence says: " + res.slice(1).map(function (r) { return r[k]; }).join(" / ") + ")" : "");
    return "";
  }
  function rel(F, c, raw, neg) {
    var m;
    var bad = [], put = function (ok, msg) { bad.push(ok ? "" : msg); };   // one entry for each claim, in the same order in every frame
    var each = function (re, fn) { var x; re.lastIndex = 0; while ((x = re.exec(c))) { if (!(x[0].match(/@(\w+)/g) || []).some(function (g) { return !F.p[g.slice(1)]; })) fn(x); if (re.lastIndex === x.index) re.lastIndex++; } };
    // who rules a house
    var HL = "#(\\d+)(?:(?: &|,) #(\\d+))?", rules = function (g, a, b) { var o = F.p[g].own; put(!(o.length && (o.indexOf(+a) < 0 || b && o.indexOf(+b) < 0)), say(F, g)); };
    each(new RegExp(HL + "(?: ka)? swami(?: HAI)? @(\\w+)(?! (?:ka sath|sath|&|@))", "g"), function (x) { rules(x[3], x[1], x[2]); });
    each(new RegExp("@(\\w+),?(?: jo| who| which| kundali mein)? " + HL + " ka swami (?:HAI|,)", "g"), function (x) { rules(x[1], x[2], x[3]); });
    each(new RegExp("swami ka " + HL + "(?: HAI)? @(\\w+)(?! (?:ka|sath|&|@))", "g"), function (x) { rules(x[3], x[1], x[2]); });
    each(new RegExp("@(\\w+),?(?: HAI)?,? swami ka " + HL, "g"), function (x) { rules(x[1], x[2], x[3]); });
    // where a planet sits
    var sits = function (g, h) { put(F.p[g].h === +h, say(F, g)); };
    each(/@(\w+)(?: vakri| वक्री| retrograde)? (?:HAI )?(?:mein )?#(\d+)(?: mein)? HAI/g, function (x) { if (x[0].indexOf("mein") > 0) sits(x[1], x[2]); });
    each(/#(\d+) par HAI @(\w+)/g, function (x) { sits(x[2], x[1]); });
    each(/@(\w+) HAI mein #(\d+)/g, function (x) { sits(x[1], x[2]); });
    each(/#(\d+) mein (?:HAI )?@(\w+)(?: & @(\w+))? HAI/g, function (x) { sits(x[2], x[1]); if (x[3]) sits(x[3], x[1]); });
    // sign and dignity
    each(/@(\w+) (?:HAI )?(?:mein )?~(\w+)(?: mein)? HAI/g, function (x) { if (x[0].indexOf("mein") > 0) put(F.p[x[1]].s === x[2], say(F, x[1])); });
    each(/@(\w+) HAI mein ~(\w+)/g, function (x) { put(F.p[x[1]].s === x[2], say(F, x[1])); });
    if (!neg) {
      each(new RegExp("@(\\w+) (?:HAI )?(?:mein )?(?:अपनी |apni |its )?(?:" + nf("उच्च (?:ka|राशि|rashi)|uchch?a? ka|exalted") + ")", "g"), function (x) { put(F.p[x[1]].up, say(F, x[1])); });
      if (!/भंग|bhang/.test(raw)) each(new RegExp("@(\\w+) (?:HAI )?(?:mein )?(?:अपनी |apni |its )?(?:" + nf("नीच (?:ka|राशि|rashi)|neech ka|debilitated") + ")", "g"), function (x) { put(F.p[x[1]].low, say(F, x[1])); });
      each(new RegExp("@(\\w+) (?:" + nf("वक्री|vakri|retrograde|বক্রী") + ") HAI", "g"), function (x) { put(F.p[x[1]].retro, say(F, x[1])); });
      each(new RegExp("@(\\w+) (?:HAI )?(?:mein )?(?:" + nf("अपनी राशि|स्वराशि|apni rashi|swarashi|own sign|its own sign|নিজের রাশি") + ")", "g"), function (x) { var p = F.p[x[1]]; put(x[1] === "Rahu" || x[1] === "Ketu" || RULER[p.s] === x[1], say(F, x[1])); });
      // sitting together
      if (!/MAHA|ANTAR|दशा|dasha/.test(c)) {
        var two = function (a, b) { put(a === b || F.p[a].h === F.p[b].h, say(F, a) + "; " + say(F, b)); };
        each(/@(\w+) & @(\w+)(?: ka)? YUTI/g, function (x) { two(x[1], x[2]); });
        each(new RegExp("@(\\w+) & @(\\w+)(?: ka)? (?:दोनों |dono )?(?:एक |ek )?sath HAI", "g"), function (x) { two(x[1], x[2]); });
        each(/@(\w+) (?:HAI )?ka sath @(\w+) HAI/g, function (x) { two(x[1], x[2]); });
        each(/YUTI (?:ka|sath) @(\w+) (?:&|sath) @(\w+)/g, function (x) { two(x[1], x[2]); }); each(/@(\w+) HAI (?:YUTI )?(?:sath )@(\w+)/g, function (x) { two(x[1], x[2]); });
      }
      // who looks where
      var see = function (g, h) { put(sees(F, g, +h), say(F, g) + "; it does not aspect house " + h); }, W0 = "(?: (?!MAHA|ANTAR|PRABHAV)[^ @#,]+){0,3}", last = function (i) { var a = c.slice(0, i).match(/@(\w+)/g); return a && a[a.length - 1].slice(1); };
      each(new RegExp("#(\\d+) (?:par|ko) @(\\w+)(?: & @(\\w+))? ka" + W0 + " DRISHTI", "g"), function (x) { see(x[2], x[1]); if (x[3]) see(x[3], x[1]); });
      each(new RegExp("@(\\w+) ka" + W0 + " DRISHTI #(\\d+) par", "g"), function (x) { see(x[1], x[2]); });
      each(new RegExp("@(\\w+) (?:ka )?par @(\\w+) ka" + W0 + " DRISHTI", "g"), function (x) { if (x[1] !== x[2]) see(x[2], F.p[x[1]].h); });
      each(new RegExp("@(\\w+) #(\\d+) ko" + W0 + " DEKH", "g"), function (x) { see(x[1], x[2]); });
      each(new RegExp("@(\\w+)(?: [^ @#,]+){0,2} UNHE" + W0 + " DEKH", "g"), function (x) { var a = last(x.index); if (a && F.p[a] && a !== x[1]) see(x[1], F.p[a].h); });
      each(new RegExp("(?:उन|इन|un|in) par @(\\w+) ka" + W0 + " DRISHTI", "g"), function (x) { var a = last(x.index); if (a && F.p[a] && a !== x[1]) see(x[1], F.p[a].h); });
      // "Rahu's influence on the 7th house": it must sit there, look there, rule it, or touch its ruler
      var inf = function (g, h) { var l = lordOf(F, h); put(F.p[g].h === h || sees(F, g, h) || l === g || l && touch(F, g, l), say(F, g) + "; it has no link with house " + h); };
      var W = "(?: (?!MAHA|ANTAR)[^ @#,]+){0,2}";
      each(new RegExp("#(\\d+) (?:par|mein) @(\\w+)(?: & @(\\w+))? ka" + W + " PRABHAV", "g"), function (x) { inf(x[2], +x[1]); if (x[3]) inf(x[3], +x[1]); });
      each(new RegExp("(?:@(\\w+) & )?@(\\w+) ka" + W + " PRABHAV #(\\d+) par", "g"), function (x) { inf(x[2], +x[3]); if (x[1]) inf(x[1], +x[3]); });
      each(/PRABHAV ka @(\w+) (?:par|mein) #(\d+)/g, function (x) { inf(x[1], +x[2]); }); each(/@(\w+) ka PRABHAV par #(\d+)/g, function (x) { inf(x[1], +x[2]); });
      each(new RegExp("@(\\w+) (?:ka )?par @(\\w+)(?: & @(\\w+))? ka" + W + " PRABHAV", "g"), function (x) {   // planet on planet: together, by aspect, or as ruler of its sign in the birth chart or the navamsa
        [x[2], x[3]].forEach(function (b) { var a = x[1]; if (b) put(a === b || touch(F, a, b) || RULER[F.p[a].d9] === b || RULER[F.p[b].d9] === a, say(F, a) + "; " + say(F, b) + "; they have no link"); });
      });
      // "Mercury sits in the lagna, but there Rahu's influence …"
      if ((m = c.match(new RegExp("#(\\d+)[^#]*?(?:" + nf("वहाँ|वहां|wahan|there|সেখানে") + ")(?: par)? @(\\w+) ka" + W + " PRABHAV")))) inf(m[2], +m[1]);
    }
    return bad;
  }
  // "the planets are on your side", "benefic aspects": says nothing that could be checked
  function vague(s, all) {
    var r = nf(s).toLowerCase(); if (!all && /20\d\d/.test(r) || /[?？]/.test(r) || /@\w/.test(canon(s))) return false;
    return new RegExp(nf("(शुभ |पाप |क्रूर |बाहरी |कुछ |सभी |कई |विशेष )?ग्रहों (?:का|की|के) [^।]{0,24}(?:दृष्टि|प्रभाव|असर|स्थिति|चाल|साथ|सहयोग|मेल|संबंध|रिश्त|संयोग|योग)|(?:grahon|graho) (?:ka|ki|ke) [^.]{0,24}(?:drishti|prabhav|asar|sthiti|chaal|saath|sath|sahyog|yog)|(?:planets|planetary) [^.]{0,40}(?:favou?r|support|align|influence|position|energ|in your)|গ্রহ(?:ের|দের|গুলির) [^।]{0,24}(?:দৃষ্টি|প্রভাব|অবস্থান|সহায়তা)")).test(r);
  }
  // the engine reads work from the Moon sign too: "काम के घर के मालिक मंगल" is true only from there, so that is said
  function fix(t, facts) {
    var F = parse(String(facts || "")); if (!F) return t; t = nf(t);
    var S = Object.keys(G), hi = {}; Object.keys(P).forEach(function (g) { P[g].split("|").forEach(function (w) { hi[nf(w)] = g; }); });
    var moon10 = RULER[S[(S.indexOf(F.p.Moon.s) + 9) % 12]], h10 = (F.p.Moon.h + 8) % 12 + 1;
    var gs = Object.keys(hi).filter(function (w) { return /[\u0900-\u097f]/.test(w); }).sort(function (a, b) { return b.length - a.length; }).join("|"), ho = "((?:आपके |आपकी कुंडली के )?)((?:काम|कर्म) (?:के |का )?(?:घर|भाव|स्थान)|दसवें (?:घर|भाव)|दशम भाव)";
    var moon = function (all, m, you, at) { return m ? all : (at ? nf("आपकी चंद्र राशि से ") : nf("चंद्र राशि से ")) + all.slice(you.length); };
    t = t.replace(new RegExp(nf("((?:चंद्र|चन्द्र)[^।,]{0,20} से )?" + ho + " के (?:मालिक|स्वामी) (" + gs + ")"), "g"), function (all, m, you, h, g) { return F.p[hi[g]].own.indexOf(10) < 0 && hi[g] === moon10 ? moon(all, m, you, you) : all; });
    return t.replace(new RegExp(nf("(चंद्र[^।,]{0,20} से )?" + ho + " पर (?:देवगुरु )?(" + gs + ") की [^।,]{0,16}?(?:दृष्टि|नज़र)"), "g"), function (all, m, you, h, g) { return !sees(F, hi[g], 10) && sees(F, hi[g], h10) ? moon(all, m, you, you) : all; });
  }
  var MN = ["जनवरी|january|jan|জানুয়ারি", "फ़रवरी|फरवरी|february|feb|ফেব্রুয়ারি", "मार्च|march|mar|মার্চ", "अप्रैल|april|apr|এপ্রিল", "मई|may|মে", "जून|june|jun|জুন", "जुलाई|july|jul|জুলাই", "अगस्त|august|aug|আগস্ট", "सितंबर|सितम्बर|september|sept|sep|সেপ্টেম্বর", "अक्टूबर|अक्तूबर|october|oct|অক্টোবর", "नवंबर|नवम्बर|november|nov|নভেম্বর", "दिसंबर|दिसम्बर|december|dec|ডিসেম্বর"].map(nf);
  // day and month of every date in a text, as "30-4"
  function days(t) {
    var o = [], m; t = t.replace(/[०-९]/g, function (d) { return d.charCodeAt(0) - 2406; }).replace(/[০-৯]/g, function (d) { return d.charCodeAt(0) - 2534; }).replace(/\*/g, "");
    MN.forEach(function (r, i) { var x = new RegExp("(\\d{1,2})(?:st|nd|rd|th)? ?(?:" + r + ")(?![" + L + "])", "g"); while ((m = x.exec(t))) o.push(+m[1] + "-" + (i + 1)); });
    return o;
  }
  function months(t) {
    var o = [], m, iso = /(20\d\d)-(0[1-9]|1[0-2])(?!\d)/g; t = nf(t).toLowerCase().replace(/[०-९]/g, function (d) { return d.charCodeAt(0) - 2406; }).replace(/[০-৯]/g, function (d) { return d.charCodeAt(0) - 2534; }).replace(/\*/g, "");
    while ((m = iso.exec(t))) o.push(m[1] + "-" + +m[2]);
    MN.forEach(function (r, i) { var x = new RegExp("(?:^|[^" + L + "])(?:" + r + ")\\.?,? ?(?:\\d{1,2},? )?(20\\d\\d)", "g"); while ((m = x.exec(t))) o.push(m[1] + "-" + (i + 1)); });
    return o;
  }
  window.JTTruth = { vague: vague, fix: fix, wrong: wrong, months: months, canon: canon };
})();
