/* ==========================================================================
   JYOTISH TARK — classical remedies section for the Sampurna Kundali report (Hindi + English)
   Adds one section to chapter 17 ("remedies") of JTSampurnaReport.build():
     1. the chart's own protection (Arishta-bhanga style checks, as taught in Saravali and other classics)
     2. how the running dasha softens (D9 strength, digbala, the antardasha, the next dasha start)
     3. special birth conditions (gandanta Moon, Amavasya birth, Kemadruma, Pitru indications)
     4. strengthen or pacify — per planet, by its house lordships (gemstone only for 1st/5th/9th lords)
     5. Badhaka, Ishta-devata (Atmakaraka → Karakamsha → 12th), Nakshatra tree, Navagraha table,
        everyday conduct.
   Everything is worked out from the chart (sidereal longitudes, whole-sign houses, Vimshottari);
   no fear, no guarantees, no costly rituals pushed. Wording is "tradition says", not promises.
   ========================================================================== */
(function () {
  "use strict";
  var EN = /(^|\/)en\//.test(location.pathname);
  var T = function (h, e) { return EN ? e : h; };
  var PL = { Sun: ["सूर्य", "Sun"], Moon: ["चंद्र", "Moon"], Mars: ["मंगल", "Mars"], Mercury: ["बुध", "Mercury"], Jupiter: ["गुरु", "Jupiter"], Venus: ["शुक्र", "Venus"], Saturn: ["शनि", "Saturn"], Rahu: ["राहु", "Rahu"], Ketu: ["केतु", "Ketu"] };
  var pn = function (k) { return PL[k] ? PL[k][EN ? 1 : 0] : k; };
  var RS = [null, ["मेष", "Aries"], ["वृषभ", "Taurus"], ["मिथुन", "Gemini"], ["कर्क", "Cancer"], ["सिंह", "Leo"], ["कन्या", "Virgo"], ["तुला", "Libra"], ["वृश्चिक", "Scorpio"], ["धनु", "Sagittarius"], ["मकर", "Capricorn"], ["कुंभ", "Aquarius"], ["मीन", "Pisces"]];
  var rn = function (s) { return RS[s] ? RS[s][EN ? 1 : 0] : ""; };
  var LORD = [null, "Mars", "Venus", "Mercury", "Moon", "Sun", "Mercury", "Venus", "Mars", "Jupiter", "Saturn", "Saturn", "Jupiter"];
  var EXALT = { Sun: 1, Moon: 2, Mars: 10, Mercury: 6, Jupiter: 4, Venus: 12, Saturn: 7 };
  var DEBIL = { Sun: 7, Moon: 8, Mars: 4, Mercury: 12, Jupiter: 10, Venus: 6, Saturn: 1 };
  var OWN = { Sun: [5], Moon: [4], Mars: [1, 8], Mercury: [3, 6], Jupiter: [9, 12], Venus: [2, 7], Saturn: [10, 11] };
  var P7 = ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn"], P9 = P7.concat(["Rahu", "Ketu"]);
  var MAL = ["Sun", "Mars", "Saturn", "Rahu", "Ketu"];
  var ASP = { Mars: [4, 7, 8], Jupiter: [5, 7, 9], Saturn: [3, 7, 10], Rahu: [5, 7, 9], Ketu: [5, 7, 9] };
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  var OHI = [null, "पहले", "दूसरे", "तीसरे", "चौथे", "पाँचवें", "छठे", "सातवें", "आठवें", "नौवें", "दसवें", "ग्यारहवें", "बारहवें"];
  var OHD = [null, "पहला", "दूसरा", "तीसरा", "चौथा", "पाँचवाँ", "छठा", "सातवाँ", "आठवाँ", "नौवाँ", "दसवाँ", "ग्यारहवाँ", "बारहवाँ"];
  var ord = function (h) { return EN ? h + (h === 1 ? "st" : h === 2 ? "nd" : h === 3 ? "rd" : "th") : OHI[h]; };
  var ordD = function (h) { return EN ? ord(h) : OHD[h]; };
  var MON = EN ? ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"] : ["जनवरी", "फ़रवरी", "मार्च", "अप्रैल", "मई", "जून", "जुलाई", "अगस्त", "सितंबर", "अक्टूबर", "नवंबर", "दिसंबर"];
  var ms = function (d) { return d instanceof Date ? d.getTime() : typeof d === "number" ? d : Date.parse(d); };
  var my = function (d) { var x = new Date(ms(d)); return MON[x.getMonth()] + " " + x.getFullYear(); };

  // ---- classical reference data (Navagraha shanti tradition: Yajnavalkya Smriti / Parashara; widely used japa counts) ----
  var NG = {
    Sun: { dev: ["अग्नि / शिव", "Agni / Shiva"], japa: "7,000", sam: ["आक (अर्क)", "Arka (Aak)"], dan: ["गेहूँ, गुड़, तांबा, लाल वस्त्र", "wheat, jaggery, copper, red cloth"], ruk: ["1 या 12 मुखी", "1 or 12 mukhi"], act: ["सूर्योदय से पहले उठें, पिता व मार्गदर्शकों का सम्मान करें", "wake before sunrise; respect your father and mentors"] },
    Moon: { dev: ["वरुण / पार्वती", "Varuna / Parvati"], japa: "11,000", sam: ["पलाश", "Palasha"], dan: ["चावल, दूध, सफ़ेद वस्त्र, चाँदी", "rice, milk, white cloth, silver"], ruk: ["2 मुखी", "2 mukhi"], act: ["माता व बुज़ुर्ग महिलाओं की सेवा, पानी बर्बाद न करें", "care for your mother and elderly women; don’t waste water"] },
    Mars: { dev: ["कार्तिकेय / हनुमान", "Kartikeya / Hanuman"], japa: "10,000", sam: ["खैर (खदिर)", "Khadira (Khair)"], dan: ["लाल मसूर, गुड़, तांबा, लाल वस्त्र", "red lentils, jaggery, copper, red cloth"], ruk: ["3 या 11 मुखी", "3 or 11 mukhi"], act: ["छोटे भाई-बहनों की रक्षा करें, गुस्से को व्यायाम में बदलें", "protect younger siblings; turn anger into exercise"] },
    Mercury: { dev: ["विष्णु", "Vishnu"], japa: "9,000", sam: ["अपामार्ग (चिरचिटा)", "Apamarga"], dan: ["साबुत मूँग, हरा वस्त्र, किताबें", "whole green moong, green cloth, books"], ruk: ["4 या 10 मुखी", "4 or 10 mukhi"], act: ["सच बोलें, विद्यार्थियों को किताबें दें", "speak truthfully; give books to students"] },
    Jupiter: { dev: ["इंद्र / बृहस्पति / विष्णु", "Indra / Brihaspati / Vishnu"], japa: "19,000", sam: ["पीपल (अश्वत्थ)", "Peepal (Ashwattha)"], dan: ["चने की दाल, हल्दी, पीला वस्त्र, केले", "chana dal, turmeric, yellow cloth, bananas"], ruk: ["5 मुखी", "5 mukhi"], act: ["गुरु-शिक्षकों का सम्मान, दिया वचन निभाएँ", "honour teachers and elders; keep your promises"] },
    Venus: { dev: ["इंद्राणी / लक्ष्मी", "Indrani / Lakshmi"], japa: "16,000", sam: ["गूलर (उदुंबर)", "Udumbara (Gular)"], dan: ["चावल, चीनी, सफ़ेद रेशम, घी", "white rice, sugar, white silk, ghee"], ruk: ["6 या 13 मुखी", "6 or 13 mukhi"], act: ["जीवनसाथी का सम्मान, घर में स्वच्छता व सुगंध", "respect your spouse; keep the home clean and fragrant"] },
    Saturn: { dev: ["प्रजापति / रुद्र", "Prajapati / Rudra"], japa: "23,000", sam: ["शमी", "Shami"], dan: ["काले तिल, सरसों का तेल, लोहा, काला वस्त्र", "black sesame, mustard oil, iron, black cloth"], ruk: ["7 या 14 मुखी", "7 or 14 mukhi"], act: ["कामगारों, सफ़ाईकर्मियों व ज़रूरतमंदों का सम्मान; धैर्य व समय-पालन", "treat workers and the needy with dignity; patience and punctuality"] },
    Rahu: { dev: ["दुर्गा / भैरव", "Durga / Bhairava"], japa: "18,000", sam: ["दूर्वा", "Durva grass"], dan: ["उड़द, नीला/काला कंबल, नारियल", "urad, a blue/black blanket, coconut"], ruk: ["8 मुखी", "8 mukhi"], act: ["पक्षियों व कुत्तों को भोजन, नशे और छल से दूर", "feed birds and dogs; stay away from intoxicants and deceit"] },
    Ketu: { dev: ["चित्रगुप्त / गणेश", "Chitragupta / Ganesha"], japa: "17,000", sam: ["कुशा", "Kusha grass"], dan: ["सात अनाज (सतनाजा), रंग-बिरंगा कंबल, तिल", "seven grains, a multi-coloured blanket, sesame"], ruk: ["9 मुखी", "9 mukhi"], act: ["कुत्तों को रोटी, मछलियों को आटे की गोलियाँ", "feed dogs; feed fish small balls of wheat dough"] }
  };
  var ISHTA = { Sun: ["शिव / सूर्य नारायण — सूर्योदय पर श्री रुद्रम या सूर्याष्टक", "Shiva / Surya Narayana — Sri Rudram or Surya Ashtakam at sunrise"], Moon: ["गौरी / कृष्ण — देवी माहात्म्य या गोपाल सहस्रनाम", "Gauri / Krishna — Devi Mahatmyam or Gopala Sahasranama"], Mars: ["नरसिंह / कार्तिकेय / हनुमान — नरसिंह कवच या हनुमान बाहुक", "Narasimha / Kartikeya / Hanuman — Narasimha Kavacha or Hanuman Bahuk"], Mercury: ["विष्णु — विष्णु सहस्रनाम", "Vishnu — Vishnu Sahasranama"], Jupiter: ["दत्तात्रेय / बृहस्पति / वामन — गुरु गीता", "Dattatreya / Brihaspati / Vamana — Guru Gita"], Venus: ["लक्ष्मी — श्री सूक्त या कनकधारा स्तोत्र", "Lakshmi — Sri Suktam or Kanakadhara Stotra"], Saturn: ["शनि / हनुमान — दशरथ कृत शनि स्तोत्र और बुज़ुर्गों की सेवा", "Shani / Hanuman — Dasharatha’s Shani Stotra and serving the elderly"], Rahu: ["दुर्गा — अर्गला स्तोत्र या दुर्गा सप्तश्लोकी", "Durga — Argala Stotram or Durga Sapta Shloki"], Ketu: ["गणेश — गणपति अथर्वशीर्ष", "Ganesha — Ganapati Atharvashirsha"] };
  var TREE = [null, ["कुचला", "Kuchila (poison nut)"], ["आँवला", "Amla"], ["गूलर", "Gular (cluster fig)"], ["जामुन", "Jamun"], ["खैर", "Khair (catechu)"], ["अगर / पीपली", "Agarwood / long pepper"], ["बाँस", "Bamboo"], ["पीपल", "Peepal"], ["नागकेसर", "Nagkesar"], ["बरगद", "Banyan"], ["पलाश", "Palash"], ["पाकड़", "Pakad (wave-leaf fig)"], ["रीठा", "Reetha (soapnut)"], ["बेल", "Bael"], ["अर्जुन", "Arjun"], ["विकंकत", "Vikankata"], ["मौलसिरी (बकुल)", "Maulsari (Bakul)"], ["सेमल / चीड़", "Semal / pine"], ["साल", "Sal"], ["वेतस (बेंत)", "Vetas (Indian willow)"], ["कटहल", "Jackfruit"], ["आक (मदार)", "Arka (Madar)"], ["शमी (खेजड़ी)", "Shami (Khejri)"], ["कदंब", "Kadamba"], ["आम", "Mango"], ["नीम", "Neem"], ["महुआ", "Mahua"]];
  var NAKN = [null, "अश्विनी", "भरणी", "कृत्तिका", "रोहिणी", "मृगशिरा", "आर्द्रा", "पुनर्वसु", "पुष्य", "आश्लेषा", "मघा", "पूर्वाफाल्गुनी", "उत्तराफाल्गुनी", "हस्त", "चित्रा", "स्वाती", "विशाखा", "अनुराधा", "ज्येष्ठा", "मूल", "पूर्वाषाढ़ा", "उत्तराषाढ़ा", "श्रवण", "धनिष्ठा", "शतभिषा", "पूर्वाभाद्रपद", "उत्तराभाद्रपद", "रेवती"];
  var NAKE = [null, "Ashwini", "Bharani", "Krittika", "Rohini", "Mrigashira", "Ardra", "Punarvasu", "Pushya", "Ashlesha", "Magha", "Purva Phalguni", "Uttara Phalguni", "Hasta", "Chitra", "Swati", "Vishakha", "Anuradha", "Jyeshtha", "Mula", "Purva Ashadha", "Uttara Ashadha", "Shravana", "Dhanishta", "Shatabhisha", "Purva Bhadrapada", "Uttara Bhadrapada", "Revati"];

  function model(ctx, vd) {
    var c = vd.chart, sg = function (k) { return (c[k] && (c[k].rashi || c[k].d1)) || 1; };
    var asc = sg("Asc"), house = function (k) { return ((sg(k) - asc + 12) % 12) + 1; };
    var lordOf = function (h) { return LORD[((asc + h - 2) % 12) + 1]; };
    var owns = function (k) { var o = []; for (var h = 1; h <= 12; h++) if (lordOf(h) === k) o.push(h); return o; };
    var dig = function (k) { var s = sg(k); return EXALT[k] === s ? "ex" : DEBIL[k] === s ? "deb" : (OWN[k] || []).indexOf(s) >= 0 ? "own" : ""; };
    var d9 = function (k) { var x = c[k]; if (!x) return 0; if (x.d9) return x.d9; return typeof x.longitude === "number" ? (Math.floor(x.longitude / (10 / 3)) % 12) + 1 : 0; };
    var d9dig = function (k) { var s = d9(k); return EXALT[k] === s ? "ex" : DEBIL[k] === s ? "deb" : (OWN[k] || []).indexOf(s) >= 0 ? "own" : ""; };
    var same = function (a, b) { return sg(a) === sg(b); };
    var aspects = function (k, s) { return (ASP[k] || [7]).some(function (n) { return ((sg(k) + n - 2) % 12) + 1 === s; }); };
    var deg = function (k) { var x = c[k]; return x ? (typeof x.degInSign === "number" ? x.degInSign : ((x.longitude % 30) + 30) % 30) : 0; };
    var elong = c.Sun && c.Moon && typeof c.Moon.longitude === "number" ? ((c.Moon.longitude - c.Sun.longitude) + 360) % 360 : null;
    return { c: c, sg: sg, asc: asc, house: house, lordOf: lordOf, owns: owns, dig: dig, d9: d9, d9dig: d9dig, same: same, aspects: aspects, deg: deg, elong: elong };
  }

  function section(ctx, vd) {
    var M = model(ctx, vd), c = M.c, out = [];
    var li = function (a) { return a.length ? "<ul>" + a.map(function (x) { return "<li>" + x + "</li>"; }).join("") + "</ul>" : ""; };

    // 1. the chart's own protection
    var prot = [];
    if (M.house("Jupiter") === 1 && !(c.Jupiter && c.Jupiter.combust)) prot.push(T("<b>लग्न में गुरु</b> — शास्त्रों में इसे सबसे बड़ा रक्षक माना गया है; यह कुंडली के बहुत-से कष्टों को कमज़ोर करता है।", "<b>Jupiter in the ascendant</b> — the classics call it the greatest protector; it weakens many of the chart’s troubles."));
    var kb = ["Jupiter", "Venus", "Mercury"].filter(function (k) { return [1, 4, 7, 10].indexOf(M.house(k)) >= 0 && !MAL.some(function (x) { return M.same(k, x); }) && !(c[k] && c[k].combust); });
    if (kb.length) prot.push(T("<b>केंद्र में शुभ ग्रह</b> (" + kb.map(pn).join(", ") + ") — बिना पाप ग्रह के साथ; यह जीवन की कठिनाइयों से बचाव करता है।", "<b>Benefics in kendras</b> (" + kb.map(pn).join(", ") + ") with no malefic beside them — a shield against life’s difficulties."));
    if (M.elong != null && M.elong >= 120 && M.elong <= 240 && ["Jupiter", "Venus"].some(function (k) { return M.same(k, "Moon") || M.aspects(k, M.sg("Moon")); })) prot.push(T("<b>बलवान चंद्रमा</b> — पूर्णिमा के निकट का चंद्र, जिस पर गुरु/शुक्र की दृष्टि है; मन की स्थिरता और संकट में संभलने की शक्ति देता है।", "<b>A strong Moon</b> — near-full and seen by Jupiter/Venus; it gives a steady mind and the strength to recover in hard times."));
    var up = ["Sun", "Mars", "Saturn"].filter(function (k) { return [3, 6, 11].indexOf(M.house(k)) >= 0; });
    if (up.length) prot.push(T("<b>उपचय भाव में पाप ग्रह</b> (" + up.map(function (k) { return pn(k) + " " + ord(M.house(k)); }).join(", ") + ") — इनकी कठोर ऊर्जा संघर्ष को जीत, रोग-प्रतिरोध और साहस में बदलती है।", "<b>Malefics in upachaya houses</b> (" + up.map(function (k) { return pn(k) + " " + ord(M.house(k)); }).join(", ") + ") — their hard energy turns struggle into victory, resilience and courage."));
    if (M.house("Rahu") === 1 && [1, 2, 4].indexOf(M.sg("Rahu")) >= 0) prot.push(T("<b>मेष/वृषभ/कर्क लग्न में राहु</b> — सारावली के अनुसार ऐसा राहु कष्ट देने के बजाय रक्षा करता है।", "<b>Rahu in an Aries/Taurus/Cancer ascendant</b> — Saravali says such a Rahu protects rather than harms."));
    var ll = LORD[M.asc]; if (["ex", "own"].indexOf(M.dig(ll)) >= 0 || [1, 4, 5, 7, 9, 10].indexOf(M.house(ll)) >= 0) prot.push(T("<b>लग्नेश " + pn(ll) + " अच्छी स्थिति में</b> (" + ord(M.house(ll)) + " भाव" + (M.dig(ll) === "ex" ? ", उच्च" : M.dig(ll) === "own" ? ", स्वराशि" : "") + ") — सेहत और आत्मबल का आधार मज़बूत है।", "<b>Ascendant lord " + pn(ll) + " well placed</b> (" + ord(M.house(ll)) + " house" + (M.dig(ll) === "ex" ? ", exalted" : M.dig(ll) === "own" ? ", own sign" : "") + ") — a solid base for health and self-confidence."));
    out.push("<h4>" + T("§ आपकी कुंडली की अपनी रक्षा (अरिष्ट भंग)", "§ Your chart’s own protection (Arishta-bhanga)") + "</h4><p>" + T("सारावली जैसे ग्रंथ सिखाते हैं कि बाहरी उपाय से पहले देखें — कुंडली के कौन-से योग अपने-आप कष्ट को काटते हैं। आपकी कुंडली में:", "Classics such as Saravali teach: before any outer remedy, see which features of the chart already cancel trouble by themselves. In your chart:") + "</p>" +
      (prot.length ? li(prot) : "<p>" + T("ऊपर के विशेष रक्षा-योग स्पष्ट रूप से नहीं हैं — इसलिए नीचे दिए नियमित उपाय और आचरण आपके लिए और ज़रूरी हैं।", "None of the special protective features above are clearly present — so the steady remedies and conduct below matter more for you.") + "</p>"));

    // 2. running dasha
    var seq = (ctx.dasha && ctx.dasha.fullSeq) || [], now = Date.now();
    var md = seq.filter(function (x) { return ms(x.start) <= now && ms(x.end) >= now; })[0];
    var ad = md && (md.antardashas || []).filter(function (a) { return ms(a.start) <= now && ms(a.end) >= now; })[0];
    var nx = seq.filter(function (x) { return ms(x.start) > now; })[0];
    if (md && PL[md.lord]) {
      var k = md.lord, dd = [];
      var DIGB = { Jupiter: 1, Mercury: 1, Moon: 4, Venus: 4, Saturn: 7, Sun: 10, Mars: 10 };
      if (P7.indexOf(k) >= 0 && M.d9(k)) {
        if (M.d9(k) === M.sg(k)) dd.push(T(pn(k) + " <b>वर्गोत्तम</b> है (राशि और नवांश एक) — इसकी दशा में भीतरी बल रहता है।", pn(k) + " is <b>vargottama</b> (same sign in D1 and D9) — its period keeps inner strength."));
        else if (["ex", "own"].indexOf(M.d9dig(k)) >= 0) dd.push(T("नवांश (D9) में " + pn(k) + (M.d9dig(k) === "ex" ? " उच्च" : " स्वराशि") + " में है — " + (M.dig(k) === "deb" || (c[k] && c[k].combust) ? "जन्म कुंडली में कमज़ोर दिखने के बावजूद इसकी दशा का दूसरा भाग बेहतर फल देता है।" : "इसकी दशा के फल संभले रहते हैं।"), "In the navamsa (D9) " + pn(k) + " is " + (M.d9dig(k) === "ex" ? "exalted" : "in its own sign") + " — " + (M.dig(k) === "deb" || (c[k] && c[k].combust) ? "though it looks weak in the birth chart, the second half of its period gives better results." : "its period’s results stay steady.")));
      }
      if (DIGB[k] && M.house(k) === DIGB[k]) dd.push(T(pn(k) + " को <b>दिग्बल</b> है (" + ord(DIGB[k]) + " भाव) — दशा का स्वामी दिशा-बल से संभला है।", pn(k) + " has <b>directional strength</b> (" + ord(DIGB[k]) + " house) — the period lord is steadied by digbala."));
      if (ad && PL[ad.lord]) {
        var rel = ((M.sg(ad.lord) - M.sg(k) + 12) % 12) + 1;
        if (["Jupiter", "Venus"].indexOf(ad.lord) >= 0 || [5, 9].indexOf(rel) >= 0) dd.push(T("अभी " + pn(ad.lord) + " की अंतर्दशा (" + my(ad.end) + " तक) " + ([5, 9].indexOf(rel) >= 0 ? "दशा-स्वामी से त्रिकोण (" + ord(rel) + ") में है" : "शुभ ग्रह की है") + " — इस समय महादशा के कठिन फल थमे रहते हैं।", "The current " + pn(ad.lord) + " antardasha (till " + my(ad.end) + ") is " + ([5, 9].indexOf(rel) >= 0 ? "in a trine (" + ord(rel) + ") from the period lord" : "of a natural benefic") + " — the hard results of the mahadasha stay on hold now."));
      }
      if (nx && PL[nx.lord] && ms(nx.start) - now < 3 * 365.25 * 864e5) dd.push(T("अगली महादशा <b>" + pn(nx.lord) + "</b> " + my(nx.start) + " से शुरू होगी। परंपरा में दशा बदलने के समय (दशा-प्रवेश) उस ग्रह की शांति — मंत्र-जप और दान — शुभ मानी गई है।", "The next mahadasha, <b>" + pn(nx.lord) + "</b>, begins in " + my(nx.start) + ". Tradition advises pacifying that planet — japa and charity — right at the change of period (Dasha-pravesha)."));
      out.push("<h4>" + T("§ अभी की दशा: " + pn(k) + " महादशा" + (ad && PL[ad.lord] ? " / " + pn(ad.lord) + " अंतर्दशा" : ""), "§ Your period now: " + pn(k) + " mahadasha" + (ad && PL[ad.lord] ? " / " + pn(ad.lord) + " antardasha" : "")) + "</h4>" +
        (dd.length ? li(dd) : "<p>" + T("इस दशा के लिए कोई विशेष शास्त्रीय राहत-योग नहीं दिखता — " + pn(k) + " का मंत्र (नीचे तालिका) और उसके गुणों वाला आचरण ही सबसे अच्छा सहारा है।", "No special classical relief shows for this period — the mantra of " + pn(k) + " (table below) and conduct in line with it are the best support.") + "</p>"));
    }

    // 3. special birth conditions
    var sp = [], md0 = M.deg("Moon"), ms0 = M.sg("Moon");
    if (([4, 8, 12].indexOf(ms0) >= 0 && md0 >= 30 - 10 / 3) || ([1, 5, 9].indexOf(ms0) >= 0 && md0 <= 10 / 3)) sp.push(T("<b>गण्डांत चंद्र</b> — जन्म का चंद्रमा जल और अग्नि राशि की संधि पर है। परंपरा में जन्म-नक्षत्र के दिन नक्षत्र-शांति, शिव पूजा (रुद्र जप) और वस्त्र-अन्न दान बताया गया है। यह डरने की बात नहीं — मन को स्थिर रखने का संकेत है।", "<b>Gandanta Moon</b> — the birth Moon sits at the water–fire sign junction. Tradition advises a Nakshatra-shanti on the birth-star day, Shiva worship (Rudra japa) and gifts of clothes and food. It is not a cause for fear — it is a sign to keep the mind steady."));
    if (M.elong != null && (M.elong < 12 || M.elong > 348)) sp.push(T("<b>अमावस्या के निकट जन्म</b> — सूर्य को अर्घ्य, शिव आराधना और अमावस्या को अन्न-दान परंपरागत उपाय हैं।", "<b>Birth near Amavasya</b> — offering water to the Sun, Shiva worship and giving food on Amavasya are the traditional remedies."));
    var nearMoon = P7.filter(function (k) { return k !== "Moon" && k !== "Sun" && [2, 12].indexOf(((M.sg(k) - ms0 + 12) % 12) + 1) >= 0; });
    if (!nearMoon.length && !P7.some(function (k) { return k !== "Moon" && [1, 4, 7, 10].indexOf(M.house(k)) >= 0; })) sp.push(T("<b>केमद्रुम योग के संकेत</b> (चंद्र के दोनों ओर कोई ग्रह नहीं) — सोमवार को शिव जी का अभिषेक, माँ पार्वती/अन्नपूर्णा की पूजा सफ़ेद फूल व चावल से, और चाँदी धारण करना परंपरागत उपाय है।", "<b>Signs of Kemadruma</b> (no planet on either side of the Moon) — Monday abhishekam of Shiva, worship of Parvati/Annapurna with white flowers and rice, and wearing silver are the traditional remedies."));
    var pit = ["Sun", "Moon"].filter(function (k) { return M.same(k, "Rahu") || M.same(k, "Ketu"); });
    if (pit.length || ["Rahu", "Ketu"].some(function (k) { return M.house(k) === 9; })) sp.push(T("<b>पितृ-ऋण के संकेत</b> (" + (pit.length ? pit.map(pn).join("/") + " राहु-केतु के साथ" : "नवम भाव में राहु/केतु") + ") — अमावस्या और पितृ-पक्ष में काले तिल से तर्पण, कौओं-गायों को भोजन, और नारायण कवच या गजेंद्र मोक्ष का पाठ परंपरागत उपाय है।", "<b>Signs of ancestral debt</b> (" + (pit.length ? pit.map(pn).join("/") + " with Rahu/Ketu" : "Rahu/Ketu in the 9th house") + ") — water offerings with black sesame on Amavasya and in Pitru Paksha, feeding crows and cows, and reciting Narayana Kavacha or Gajendra Moksha are the traditional remedies."));
    if (sp.length) out.push("<h4>" + T("§ विशेष जन्म-स्थितियाँ", "§ Special birth conditions") + "</h4>" + li(sp));

    // 4. strengthen or pacify
    // one functional nature for the whole report: the BPHS lagna table (moolatrikona already decides dual lords)
    var MX = (window.FindingsEngine && window.FindingsEngine.BPHS_LAGNA_MATRIX && window.FindingsEngine.BPHS_LAGNA_MATRIX[M.asc]) || null;
    var HT = function (h) { return [1, 5, 9].indexOf(h) >= 0 ? T("त्रिकोण", "trikona") : [4, 7, 10].indexOf(h) >= 0 ? T("केंद्र", "kendra") : [6, 8, 12].indexOf(h) >= 0 ? T("दुःस्थान", "dusthana") : T("उपचय/धन", "upachaya/wealth"); };
    var houses = function (o) { return o.map(function (h) { return h + " (" + HT(h) + (h === 7 || h === 2 ? T(", मारक", ", maraka") : "") + ")"; }).join(", "); };
    var rows = P9.map(function (k) {
      var o = k === "Rahu" || k === "Ketu" ? [] : M.owns(k), lag = o.indexOf(1) >= 0;
      var nat = k === "Rahu" || k === "Ketu" ? "node" : !MX ? null : (MX.yogakaraka.indexOf(k) >= 0 ? "yk" : (lag || MX.benefics.indexOf(k) >= 0 ? "good" : (MX.malefics.indexOf(k) >= 0 ? "bad" : "neutral")));
      if (!nat) { var g0 = lag || o.some(function (h) { return h === 5 || h === 9; }), b0 = !lag && o.length && o.every(function (h) { return [3, 6, 8, 11, 12].indexOf(h) >= 0; }); nat = g0 ? "good" : (b0 ? "bad" : "neutral"); }
      var role, how;
      if (nat === "node") { role = T("छाया ग्रह", "Shadow planet"); how = T("शांत करें — मंत्र, दान, सेवा", "Pacify — mantra, charity, service"); }
      else if (nat === "yk" || nat === "good") { role = T((nat === "yk" ? "योगकारक" : "शुभ") + " — भाव " + houses(o) + " का स्वामी", (nat === "yk" ? "Yogakaraka" : "Benefic") + " — lord of " + houses(o)); how = T("बल बढ़ाएँ — मंत्र, रंग; रत्न केवल परामर्श के बाद", "Strengthen — mantra, colour; gemstone only after a consultation"); }
      else if (nat === "bad") { role = T("कार्यात्मक रूप से कठिन — भाव " + houses(o) + " का स्वामी", "Functionally difficult — lord of " + houses(o)); how = T("शांत करें — मंत्र, दान; <b>रत्न नहीं</b>", "Pacify — mantra, charity; <b>no gemstone</b>"); }
      else { role = T("सम (तटस्थ) — भाव " + houses(o) + " का स्वामी", "Neutral — lord of " + houses(o)); how = T("मंत्र और आचरण; रत्न नहीं", "Mantra and conduct; no gemstone"); }
      var st = M.dig(k) === "deb" ? T(" · नीच", " · debilitated") : M.dig(k) === "ex" ? T(" · उच्च", " · exalted") : (c[k] && c[k].combust ? T(" · अस्त", " · combust") : "");
      return "<tr><td><b>" + pn(k) + "</b>" + st + "</td><td>" + role + "</td><td>" + how + "</td></tr>";
    }).join("");
    out.push("<h4>" + T("§ बल बढ़ाएँ या शांत करें — हर ग्रह के लिए", "§ Strengthen or pacify — for each planet") + "</h4><p>" + T("स्वर्णिम नियम: रत्न केवल शुभ भावों (लग्न, पंचम, नवम) के स्वामी को बल देने के लिए — 6, 8, 12 भाव के स्वामी का रत्न पहनने से उसकी बाधा बढ़ती है; उसे मंत्र और दान से शांत किया जाता है।", "The golden rule: a gemstone only strengthens the lord of a good house (1st, 5th, 9th) — wearing the stone of a 6th, 8th or 12th lord increases its obstacle; that planet is pacified with mantra and charity instead.") +
      '</p><table class="grid"><thead><tr><th>' + T("ग्रह", "Planet") + "</th><th>" + T("आपकी कुंडली में भूमिका", "Role in your chart") + "</th><th>" + T("क्या करें", "What to do") + "</th></tr></thead><tbody>" + rows + "</tbody></table>");

    // 5. badhaka, ishta devata, nakshatra tree, navagraha table
    var mod = [1, 4, 7, 10].indexOf(M.asc) >= 0 ? 11 : [2, 5, 8, 11].indexOf(M.asc) >= 0 ? 9 : 7, bl = M.lordOf(mod);
    var more = [T("<b>बाधक</b>: " + rn(M.asc) + " लग्न के लिए " + ordD(mod) + " भाव बाधक है, जिसका स्वामी <b>" + pn(bl) + "</b> है। प्रश्न मार्ग के अनुसार उपाय तभी फलते हैं जब बाधा पहले हटे — इसलिए कोई भी उपाय शुरू करने से पहले गणेश पूजा (संकटनाशन गणेश स्तोत्र) करें और अपने कुलदेवता/ग्राम देवता को दीपक, फूल और प्रसाद अर्पित करें।", "<b>Badhaka</b>: for a " + rn(M.asc) + " ascendant the " + ord(mod) + " house is the obstructing house, ruled by <b>" + pn(bl) + "</b>. Prasna Marga says remedies work once the obstruction is cleared — so before starting any remedy, worship Ganesha (Sankata Nashana Ganesha Stotra) and offer a lamp, flowers and prasad to your family deity (Kula Devata).")];
    var ak = P7.slice().sort(function (a, b) { return M.deg(b) - M.deg(a); })[0], ks = M.d9(ak);
    if (ks) {
      var s12 = ((ks + 10) % 12) + 1, inS = P9.filter(function (k) { return M.d9(k) === s12; }), ip = inS[0] || LORD[s12];
      more.push(T("<b>इष्ट देवता</b>: आत्मकारक " + pn(ak) + " (सबसे अधिक अंश) नवांश में " + rn(ks) + " में है; उससे बारहवीं राशि " + rn(s12) + (inS.length ? " में " + inS.map(pn).join(", ") + " है" : " का स्वामी " + pn(ip) + " है") + " — जैमिनी पद्धति से आपके इष्ट: <b>" + ISHTA[ip][0] + "</b>।", "<b>Ishta devata</b>: your Atmakaraka " + pn(ak) + " (highest degree) is in " + rn(ks) + " in the navamsa; the 12th sign from it, " + rn(s12) + ", " + (inS.length ? "holds " + inS.map(pn).join(", ") : "is ruled by " + pn(ip)) + " — by the Jaimini method your chosen deity: <b>" + ISHTA[ip][1] + "</b>."));
    }
    var nk = c.Moon && c.Moon.nakshatra; if (nk && TREE[nk]) more.push(T("<b>नक्षत्र वृक्ष</b>: आपका जन्म-नक्षत्र " + NAKN[nk] + " है — इसका वृक्ष <b>" + TREE[nk][0] + "</b>। इसे लगाना, पानी देना और बचाना एक जीवित, लंबा चलने वाला उपाय माना गया है।", "<b>Nakshatra tree</b>: your birth star is " + NAKE[nk] + " — its tree is the <b>" + TREE[nk][1] + "</b>. Planting, watering and protecting it is held to be a living, lasting remedy."));
    out.push("<h4>" + T("§ बाधक, इष्ट देवता और नक्षत्र वृक्ष", "§ Badhaka, chosen deity and nakshatra tree") + "</h4>" + li(more));

    var focus = [LORD[M.asc], md && md.lord, ad && ad.lord].filter(function (k, i, a) { return k && NG[k] && a.indexOf(k) === i; });
    out.push("<h4>" + T("§ नवग्रह शांति — आपके मुख्य ग्रह", "§ Navagraha shanti — your key planets") + "</h4><table class=\"grid\"><thead><tr><th>" + T("ग्रह", "Planet") + "</th><th>" + T("अधिदेवता", "Deity") + "</th><th>" + T("पारंपरिक जप", "Traditional japa") + "</th><th>" + T("हवन समिधा", "Homa wood") + "</th><th>" + T("दान", "Charity") + "</th><th>" + T("रोज़ का आचरण", "Daily conduct") + "</th></tr></thead><tbody>" +
      focus.map(function (k) { var g = NG[k], i = EN ? 1 : 0; return "<tr><td><b>" + pn(k) + "</b></td><td>" + g.dev[i] + "</td><td>" + g.japa + "</td><td>" + g.sam[i] + "</td><td>" + g.dan[i] + "</td><td>" + g.act[i] + "</td></tr>"; }).join("") +
      '</tbody></table><p class="note">' + T("जप की संख्या पूरी करने की जल्दी न करें — रोज़ 108 बार श्रद्धा से जप भी पूरा उपाय है। बड़े अनुष्ठान (जप के बाद दशांश हवन) किसी योग्य आचार्य से ही कराएँ।", "Don’t rush to finish the count — 108 repetitions a day with faith is a complete remedy. Larger rituals (japa followed by a homa of one-tenth the count) should be done only through a qualified priest.") + "</p>");

    out.push("<h4>" + T("§ सबके लिए सुरक्षित, बिना ख़र्च के उपाय", "§ Safe remedies for everyone, at no cost") + "</h4>" + li([
      T("शरीर-ऊर्जा और करियर की रुकावट: सुबह तांबे के लोटे से सूर्य को जल, आदित्य हृदय स्तोत्र।", "Energy and career blocks: water to the rising Sun from a copper pot; Aditya Hridaya Stotra."),
      T("मन की शांति: सोमवार या पूर्णिमा को शिव जी को जल/दूध, और रोज़ कुछ मिनट प्राणायाम।", "Peace of mind: water/milk to Shiva on Mondays or Purnima, and a few minutes of pranayama daily."),
      T("स्वास्थ्य व सुरक्षा की चिंता: महामृत्युंजय मंत्र, या मंगल-शनिवार को हनुमान चालीसा — और डॉक्टर की सलाह हमेशा पहले।", "Worry about health and safety: the Maha Mrityunjaya mantra, or Hanuman Chalisa on Tuesdays and Saturdays — and a doctor’s advice always first."),
      T("कर्म और पितृ बाधा: अमावस्या को अन्न-दान, कुत्तों, कौओं या गायों को भोजन।", "Karmic and ancestral blocks: give food on Amavasya; feed dogs, crows or cows."),
      T("प्रश्न मार्ग का नियम: रोज़ का आचरण उपाय के विरुद्ध हो तो उपाय फल नहीं देता — ऊपर की तालिका का ‘रोज़ का आचरण’ ही सबसे बड़ा उपाय है।", "Prasna Marga’s rule: if daily conduct goes against the remedy, the remedy does not work — the ‘daily conduct’ column above is the biggest remedy of all.")
    ]) + '<p class="note">' + T("ये परंपरागत उपाय हैं — श्रद्धा और नियमितता से करें। ये चिकित्सा, क़ानूनी या आर्थिक सलाह का विकल्प नहीं हैं; किसी डर से कोई महँगा अनुष्ठान न कराएँ।", "These are traditional remedies — do them with faith and regularity. They do not replace medical, legal or financial advice; never take up a costly ritual out of fear.") + "</p>");

    var n = 0; out = out.map(function (x) { return x.replace("§ ", function () { return (++n) + ". "; }); });
    return '<div class="upay-x"><h3>' + T("शास्त्रीय उपाय — आपकी कुंडली के अनुसार", "Classical remedies — from your chart") + '</h3><p class="intro">' + T("सारावली, बृहत् पाराशर होरा शास्त्र, प्रश्न मार्ग और जैमिनी सूत्र की पद्धति से — पहले कुंडली की अपनी रक्षा, फिर दशा, फिर ज़रूरी उपाय।", "Following Saravali, Brihat Parashara Hora Shastra, Prasna Marga and the Jaimini Sutras — first the chart’s own protection, then the period, then the remedies needed.") + "</p>" + out.join("") + "</div>";
  }

  // =====================================================================
  //  OPTIONS LIBRARY (Dec 2026) — many choices per planet, per life area and per dosha.
  //  The reader picks 1–2 that suit them; nothing here is a promise. No rudraksha (not sold/advised).
  // =====================================================================
  var LIB = {
    Sun: {
      day: ["रविवार, सूर्योदय के समय", "Sunday, at sunrise"],
      mantra: [["ॐ घृणि सूर्याय नमः", "Om Ghrini Suryaya Namah"], ["ॐ ह्रां ह्रीं ह्रौं सः सूर्याय नमः (बीज मंत्र)", "Om Hraam Hreem Hraum Sah Suryaya Namah (beeja mantra)"], ["ॐ भास्कराय विद्महे महाद्युतिकराय धीमहि तन्नो आदित्यः प्रचोदयात् (सूर्य गायत्री)", "Om Bhaskaraya Vidmahe Mahadyutikaraya Dhimahi Tanno Adityah Prachodayat (Surya Gayatri)"], ["जपाकुसुमसंकाशं काश्यपेयं महाद्युतिम्। तमोऽरिं सर्वपापघ्नं प्रणतोऽस्मि दिवाकरम्॥ (नवग्रह स्तोत्र)", "Japakusuma-sankasham kashyapeyam mahadyutim, tamorim sarva-papaghnam pranato'smi divakaram (Navagraha Stotra)"]],
      path: [["आदित्य हृदय स्तोत्र", "Aditya Hridaya Stotra"], ["सूर्याष्टक", "Surya Ashtakam"], ["रविवार को सूर्य चालीसा", "Surya Chalisa on Sundays"], ["रोज़ 12 सूर्य नमस्कार (मंत्र सहित)", "12 Surya Namaskars a day (with their mantras)"]],
      vrat: ["रविवार का व्रत — एक समय बिना नमक का भोजन, गेहूँ/गुड़ से बना।", "Sunday fast — one meal without salt, made of wheat and jaggery."],
      dan: [["गेहूँ और गुड़", "wheat and jaggery"], ["तांबे का बर्तन", "a copper vessel"], ["लाल या केसरिया वस्त्र", "red or saffron cloth"], ["मसूर की दाल", "red lentils (masoor)"]],
      seva: [["पिता और पिता-समान बड़ों की सेवा, उनकी सलाह का सम्मान", "serve and respect your father and fatherly elders"], ["सरकारी काम ईमानदारी से — रिश्वत/झूठ से दूरी", "deal honestly with government work — no bribes or lies"]],
      feed: [["रविवार को गाय को गुड़-रोटी", "jaggery and roti to a cow on Sunday"], ["सुबह पक्षियों को दाना-पानी", "grain and water for birds in the morning"]],
      daily: [["सूर्योदय से पहले उठें; तांबे के लोटे से सूर्य को जल (लाल फूल/रोली डालकर)", "wake before sunrise; offer water to the Sun from a copper pot (with a red flower or roli)"], ["सुबह 10–15 मिनट धूप", "10–15 minutes of morning sun"], ["समय के पाबंद रहें, वादा निभाएँ", "be punctual and keep your word"]],
      color: ["लाल, केसरिया, गुलाबी", "red, saffron, pink"],
      jadi: ["बेल की जड़ (बिल्व मूल)", "Bel root (bilva mool)"],
      gem: ["माणिक्य (रूबी)", "Ruby (manikya)"], up: ["लाल गार्नेट / सनस्टोन", "red garnet / sunstone"], wear: ["अनामिका, सोना या तांबा, रविवार सुबह", "ring finger, gold or copper, Sunday morning"]
    },
    Moon: {
      day: ["सोमवार, संध्या या पूर्णिमा", "Monday evening or Purnima"],
      mantra: [["ॐ सों सोमाय नमः", "Om Som Somaya Namah"], ["ॐ श्रां श्रीं श्रौं सः चन्द्रमसे नमः (बीज मंत्र)", "Om Shraam Shreem Shraum Sah Chandramase Namah (beeja mantra)"], ["ॐ क्षीरपुत्राय विद्महे अमृततत्त्वाय धीमहि तन्नो चन्द्रः प्रचोदयात् (चंद्र गायत्री)", "Om Kshiraputraya Vidmahe Amritatattvaya Dhimahi Tanno Chandrah Prachodayat (Chandra Gayatri)"], ["ॐ नमः शिवाय", "Om Namah Shivaya"]],
      path: [["शिव पंचाक्षर स्तोत्र", "Shiva Panchakshara Stotra"], ["सोमवार को शिव चालीसा", "Shiva Chalisa on Mondays"], ["चंद्र कवच", "Chandra Kavacham"], ["अन्नपूर्णा स्तोत्र", "Annapurna Stotram"]],
      vrat: ["सोमवार या पूर्णिमा का व्रत — दूध, चावल, फल; शाम को शिव जी को जल/दूध।", "Monday or Purnima fast — milk, rice, fruit; water or milk to Shiva in the evening."],
      dan: [["चावल और दूध", "rice and milk"], ["सफ़ेद वस्त्र", "white cloth"], ["चीनी/मिश्री", "sugar or mishri"], ["चाँदी की छोटी वस्तु", "a small silver item"]],
      seva: [["माता और माता-समान स्त्रियों की सेवा; रोज़ माँ से बात", "serve your mother and motherly women; talk to her daily"], ["प्यासे को पानी — गर्मी में प्याऊ", "give water to the thirsty — a water stand in summer"]],
      feed: [["पक्षियों के लिए पानी का बर्तन", "a water bowl for birds"], ["सोमवार को गाय को चावल/आटा", "rice or flour to a cow on Monday"]],
      daily: [["पूरी नींद, पर्याप्त पानी", "full sleep and enough water"], ["रोज़ 10 मिनट प्राणायाम (अनुलोम-विलोम)", "10 minutes of pranayama (anulom-vilom) daily"], ["रात को चाँदी के गिलास में पानी/दूध", "water or milk from a silver glass at night"]],
      color: ["सफ़ेद, क्रीम, हल्का नीला", "white, cream, pale blue"],
      jadi: ["खिरनी की जड़", "Khirni root"],
      gem: ["मोती", "Pearl (moti)"], up: ["मूनस्टोन (चंद्रकांत)", "moonstone"], wear: ["कनिष्ठा, चाँदी, सोमवार शाम", "little finger, silver, Monday evening"]
    },
    Mars: {
      day: ["मंगलवार, सुबह", "Tuesday morning"],
      mantra: [["ॐ अं अंगारकाय नमः", "Om Am Angarakaya Namah"], ["ॐ क्रां क्रीं क्रौं सः भौमाय नमः (बीज मंत्र)", "Om Kraam Kreem Kraum Sah Bhaumaya Namah (beeja mantra)"], ["ॐ अंगारकाय विद्महे शक्तिहस्ताय धीमहि तन्नो भौमः प्रचोदयात् (मंगल गायत्री)", "Om Angarakaya Vidmahe Shaktihastaya Dhimahi Tanno Bhaumah Prachodayat (Mangal Gayatri)"], ["धरणीगर्भसम्भूतं विद्युत्कान्तिसमप्रभम्। कुमारं शक्तिहस्तं तं मंगलं प्रणमाम्यहम्॥", "Dharani-garbha-sambhutam vidyut-kanti-samaprabham, kumaram shakti-hastam tam mangalam pranamamyaham"]],
      path: [["हनुमान चालीसा (रोज़ या मंगलवार को 7 बार)", "Hanuman Chalisa (daily, or 7 times on Tuesday)"], ["मंगलवार को सुंदरकांड", "Sundarkand on Tuesdays"], ["ऋणमोचक मंगल स्तोत्र (क़र्ज़ हो तो)", "Rina-mochaka Mangal Stotra (if there is debt)"], ["स्कंद षष्ठी कवच / कार्तिकेय पूजा", "Skanda Shashti Kavacham / Kartikeya worship"], ["मंगल चण्डिका स्तोत्र (मंगलवार)", "Mangal Chandika Stotra (Tuesday)"]],
      vrat: ["मंगलवार का व्रत — एक समय मीठा भोजन, नमक नहीं; हनुमान जी को सिंदूर-चमेली का तेल।", "Tuesday fast — one sweet meal, no salt; sindoor and jasmine oil to Hanuman."],
      dan: [["लाल मसूर की दाल", "red lentils (masoor)"], ["गुड़ और लाल वस्त्र", "jaggery and red cloth"], ["रक्तदान (स्वास्थ्य ठीक हो तो)", "blood donation (if your health allows)"], ["तांबे की वस्तु", "a copper item"]],
      seva: [["भाई-बहनों और साथियों से मेल; उनकी मदद", "keep peace with siblings and colleagues; help them"], ["सैनिकों, पुलिस या खिलाड़ियों की मदद", "support soldiers, police or sportspeople"]],
      feed: [["मंगलवार को बंदरों को गुड़-चना", "jaggery and gram to monkeys on Tuesday"], ["मीठी रोटी कुत्ते/गाय को", "sweet roti to a dog or cow"]],
      daily: [["रोज़ व्यायाम, दौड़ या खेल", "daily exercise, running or sport"], ["ग़ुस्से में कोई निर्णय या बहस नहीं", "no decisions or arguments in anger"], ["वाहन सावधानी से चलाएँ", "drive carefully"]],
      color: ["लाल, नारंगी", "red, orange"],
      jadi: ["अनंतमूल", "Anantmool root"],
      gem: ["मूँगा (मूंगा)", "Red coral (moonga)"], up: ["कार्नेलियन / लाल जैस्पर", "carnelian / red jasper"], wear: ["अनामिका, सोना या तांबा, मंगलवार सुबह", "ring finger, gold or copper, Tuesday morning"]
    },
    Mercury: {
      day: ["बुधवार, सुबह", "Wednesday morning"],
      mantra: [["ॐ बुं बुधाय नमः", "Om Bum Budhaya Namah"], ["ॐ ब्रां ब्रीं ब्रौं सः बुधाय नमः (बीज मंत्र)", "Om Braam Breem Braum Sah Budhaya Namah (beeja mantra)"], ["ॐ गजध्वजाय विद्महे सुखहस्ताय धीमहि तन्नो बुधः प्रचोदयात् (बुध गायत्री)", "Om Gajadhvajaya Vidmahe Sukhahastaya Dhimahi Tanno Budhah Prachodayat (Budh Gayatri)"], ["ॐ गं गणपतये नमः", "Om Gam Ganapataye Namah"]],
      path: [["विष्णु सहस्रनाम", "Vishnu Sahasranama"], ["गणेश अथर्वशीर्ष या संकटनाशन गणेश स्तोत्र", "Ganesha Atharvashirsha or Sankatanashana Ganesha Stotra"], ["बुधवार को गणेश चालीसा", "Ganesha Chalisa on Wednesdays"]],
      vrat: ["बुधवार का व्रत — हरी मूँग/हरी सब्ज़ी; गणेश जी को दूर्वा।", "Wednesday fast — green moong or green vegetables; durva grass to Ganesha."],
      dan: [["साबुत हरी मूँग", "whole green moong"], ["हरा वस्त्र", "green cloth"], ["बच्चों को किताबें, कॉपी, पेन", "books, notebooks and pens to children"], ["हरी सब्ज़ी/पालक", "green vegetables or spinach"]],
      seva: [["बहन, बुआ, मौसी और बेटियों का सम्मान; उन्हें उपहार", "respect sisters, aunts and daughters; give them small gifts"], ["किसी को पढ़ाना या मुफ़्त सिखाना", "teach someone, free of cost"]],
      feed: [["बुधवार को गाय को हरा चारा/पालक", "green fodder or spinach to a cow on Wednesday"], ["पक्षियों को साबुत मूँग", "whole moong for birds"]],
      daily: [["रोज़ कुछ पढ़ें-लिखें; डायरी रखें", "read and write something daily; keep a diary"], ["हिसाब-किताब और काग़ज़ साफ़ रखें", "keep accounts and papers clean"], ["वाणी मधुर; मज़ाक में भी कड़वा न बोलें", "speak sweetly; no harsh words even in jest"]],
      color: ["हरा", "green"],
      jadi: ["विधारा की जड़", "Vidhara root"],
      gem: ["पन्ना (एमरल्ड)", "Emerald (panna)"], up: ["पेरिडॉट / हरा टूर्मलीन", "peridot / green tourmaline"], wear: ["कनिष्ठा, सोना, बुधवार सुबह", "little finger, gold, Wednesday morning"]
    },
    Jupiter: {
      day: ["गुरुवार, सुबह", "Thursday morning"],
      mantra: [["ॐ बृं बृहस्पतये नमः", "Om Brim Brihaspataye Namah"], ["ॐ ग्रां ग्रीं ग्रौं सः गुरवे नमः (बीज मंत्र)", "Om Graam Greem Graum Sah Gurave Namah (beeja mantra)"], ["ॐ वृषभध्वजाय विद्महे घृणिहस्ताय धीमहि तन्नो गुरुः प्रचोदयात् (गुरु गायत्री)", "Om Vrishabhadhvajaya Vidmahe Ghrinihastaya Dhimahi Tanno Guruh Prachodayat (Guru Gayatri)"], ["ॐ नमो भगवते वासुदेवाय", "Om Namo Bhagavate Vasudevaya"]],
      path: [["विष्णु सहस्रनाम (गुरुवार)", "Vishnu Sahasranama (Thursday)"], ["बृहस्पति कवच / गुरु स्तोत्र", "Brihaspati Kavacham / Guru Stotra"], ["गुरुवार व्रत कथा", "the Thursday vrat katha"], ["श्रीमद्भगवद्गीता का एक अध्याय रोज़", "one chapter of the Bhagavad Gita daily"]],
      vrat: ["गुरुवार का व्रत — पीला भोजन (चने की दाल, बेसन), एक समय; केले के पेड़ में जल व हल्दी।", "Thursday fast — yellow food (chana dal, besan), one meal; water and turmeric at a banana tree."],
      dan: [["चने की दाल और हल्दी", "chana dal and turmeric"], ["पीला वस्त्र", "yellow cloth"], ["केले या पीले फल", "bananas or yellow fruit"], ["धार्मिक/पढ़ाई की किताबें", "religious or study books"]],
      seva: [["गुरु, शिक्षक, पुजारी और बुज़ुर्गों का सम्मान", "respect teachers, priests and elders"], ["मंदिर या विद्यालय में सेवा", "serve at a temple or school"]],
      feed: [["गुरुवार को गाय को आटे की लोई में हल्दी-गुड़", "a dough ball with turmeric and jaggery to a cow on Thursday"], ["पीपल/केले के पेड़ में जल", "water at a peepal or banana tree"]],
      daily: [["माथे पर हल्दी या केसर का तिलक", "a turmeric or saffron tilak on the forehead"], ["रोज़ कुछ नया सीखें, अच्छे ग्रंथ पढ़ें", "learn something new daily; read good books"], ["वादा और नैतिकता न तोड़ें", "never break promises or ethics"]],
      color: ["पीला, सुनहरा", "yellow, gold"],
      jadi: ["केले की जड़ / हल्दी की गाँठ", "banana root / a turmeric knot"],
      gem: ["पुखराज (पीला नीलम)", "Yellow sapphire (pukhraj)"], up: ["सुनेला (सिट्रीन) / पीला टोपाज़", "citrine (sunela) / yellow topaz"], wear: ["तर्जनी, सोना, गुरुवार सुबह", "index finger, gold, Thursday morning"]
    },
    Venus: {
      day: ["शुक्रवार, सुबह या संध्या", "Friday morning or evening"],
      mantra: [["ॐ शुं शुक्राय नमः", "Om Shum Shukraya Namah"], ["ॐ द्रां द्रीं द्रौं सः शुक्राय नमः (बीज मंत्र)", "Om Draam Dreem Draum Sah Shukraya Namah (beeja mantra)"], ["ॐ अश्वध्वजाय विद्महे धनुर्हस्ताय धीमहि तन्नो शुक्रः प्रचोदयात् (शुक्र गायत्री)", "Om Ashvadhvajaya Vidmahe Dhanurhastaya Dhimahi Tanno Shukrah Prachodayat (Shukra Gayatri)"], ["ॐ श्रीं महालक्ष्म्यै नमः", "Om Shreem Mahalakshmyai Namah"]],
      path: [["श्री सूक्त (शुक्रवार)", "Shri Suktam (Friday)"], ["कनकधारा स्तोत्र", "Kanakadhara Stotram"], ["महालक्ष्मी अष्टकम्", "Mahalakshmi Ashtakam"], ["दुर्गा चालीसा", "Durga Chalisa"]],
      vrat: ["शुक्रवार का व्रत — सफ़ेद भोजन (खीर, चावल), खटाई नहीं; शाम को लक्ष्मी जी को घी का दीपक।", "Friday fast — white food (kheer, rice), nothing sour; a ghee lamp to Lakshmi in the evening."],
      dan: [["चावल, चीनी, घी", "rice, sugar, ghee"], ["सफ़ेद या रेशमी वस्त्र", "white or silk cloth"], ["इत्र/सुगंध, सौंदर्य की वस्तुएँ (कन्याओं को)", "perfume or cosmetics (to young girls)"], ["दही या सफ़ेद मिठाई", "curd or a white sweet"]],
      seva: [["जीवनसाथी और घर की स्त्रियों का सम्मान; उनकी पसंद का ध्यान", "respect your spouse and the women at home; care for their wishes"], ["कन्याओं को भोजन या पढ़ाई में मदद", "feed young girls or help their studies"]],
      feed: [["शुक्रवार को गाय को घी लगी रोटी/सफ़ेद पेड़ा", "roti with ghee or a white sweet to a cow on Friday"], ["चींटियों को आटा-चीनी", "flour and sugar for ants"]],
      daily: [["साफ़-सुथरे, अच्छे कपड़े; हल्की सुगंध", "clean, neat clothes; a light fragrance"], ["घर में साफ़-सफ़ाई और फूल", "a clean home with flowers"], ["संगीत, कला या कोई रचनात्मक शौक़", "music, art or a creative hobby"]],
      color: ["सफ़ेद, गुलाबी, चमकीले हल्के रंग", "white, pink, bright pastels"],
      jadi: ["सरपोंखा या गूलर की जड़", "Sarphonka or Gular root"],
      gem: ["हीरा", "Diamond"], up: ["ओपल / सफ़ेद पुखराज / ज़िरकॉन", "opal / white sapphire / zircon"], wear: ["मध्यमा या कनिष्ठा, चाँदी/प्लैटिनम, शुक्रवार", "middle or little finger, silver or platinum, Friday"]
    },
    Saturn: {
      day: ["शनिवार, संध्या", "Saturday evening"],
      mantra: [["ॐ शं शनैश्चराय नमः", "Om Sham Shanaishcharaya Namah"], ["ॐ प्रां प्रीं प्रौं सः शनैश्चराय नमः (बीज मंत्र)", "Om Praam Preem Praum Sah Shanaishcharaya Namah (beeja mantra)"], ["ॐ काकध्वजाय विद्महे खड्गहस्ताय धीमहि तन्नो मन्दः प्रचोदयात् (शनि गायत्री)", "Om Kakadhvajaya Vidmahe Khadgahastaya Dhimahi Tanno Mandah Prachodayat (Shani Gayatri)"], ["नीलाञ्जनसमाभासं रविपुत्रं यमाग्रजम्। छायामार्तण्डसम्भूतं तं नमामि शनैश्चरम्॥", "Nilanjana-samabhasam raviputram yamagrajam, chhaya-martanda-sambhutam tam namami shanaishcharam"]],
      path: [["दशरथकृत शनि स्तोत्र", "Dasharatha's Shani Stotra"], ["हनुमान चालीसा (शनिवार को)", "Hanuman Chalisa (on Saturdays)"], ["शनि चालीसा", "Shani Chalisa"], ["सुंदरकांड (शनिवार)", "Sundarkand (Saturday)"]],
      vrat: ["शनिवार का व्रत — सूर्यास्त के बाद एक समय भोजन (उड़द/तिल से बना); पीपल के नीचे सरसों तेल का दीपक।", "Saturday fast — one meal after sunset (with urad or sesame); a mustard-oil lamp under a peepal tree."],
      dan: [["काले तिल और सरसों का तेल", "black sesame and mustard oil"], ["उड़द की दाल", "urad dal"], ["कंबल, जूते-चप्पल (ज़रूरतमंद को)", "a blanket, shoes or slippers (to the needy)"], ["लोहे की वस्तु / छाया-दान (कटोरी के तेल में चेहरा देखकर दान)", "an iron item / chhaya-daan (look at your face in a bowl of oil, then donate it)"]],
      seva: [["मज़दूरों, कर्मचारियों, सफ़ाईकर्मियों से अच्छा व्यवहार और समय पर पैसा", "treat labourers, staff and cleaners well; pay them on time"], ["बुज़ुर्गों, दिव्यांगों या वृद्धाश्रम में सेवा", "serve the elderly, the disabled or an old-age home"]],
      feed: [["कौओं को रोटी/चावल", "roti or rice to crows"], ["काले कुत्ते को सरसों तेल लगी रोटी", "roti with mustard oil to a black dog"], ["चींटियों को आटा-शक्कर", "flour and sugar for ants"]],
      daily: [["रोज़ की दिनचर्या नियमित; काम टालें नहीं", "keep a regular routine; don't postpone work"], ["नशे और झूठ से पूरी दूरी", "stay fully away from intoxicants and lies"], ["शनिवार को सादा भोजन", "simple food on Saturdays"]],
      color: ["गहरा नीला, काला, बैंगनी", "dark blue, black, violet"],
      jadi: ["शमी या बिच्छू (बिच्छोल) की जड़", "Shami or Bichhu root"],
      gem: ["नीलम (नीला नीलम)", "Blue sapphire (neelam)"], up: ["कटैला (एमेथिस्ट) / लाजवर्त", "amethyst (katela) / lapis lazuli"], wear: ["मध्यमा, चाँदी या पंचधातु, शनिवार संध्या", "middle finger, silver or panchdhatu, Saturday evening"]
    },
    Rahu: {
      day: ["शनिवार, रात", "Saturday night"],
      mantra: [["ॐ रां राहवे नमः", "Om Raam Rahave Namah"], ["ॐ भ्रां भ्रीं भ्रौं सः राहवे नमः (बीज मंत्र)", "Om Bhraam Bhreem Bhraum Sah Rahave Namah (beeja mantra)"], ["ॐ नाकध्वजाय विद्महे पद्महस्ताय धीमहि तन्नो राहुः प्रचोदयात् (राहु गायत्री)", "Om Nakadhvajaya Vidmahe Padmahastaya Dhimahi Tanno Rahuh Prachodayat (Rahu Gayatri)"], ["ॐ दुं दुर्गायै नमः", "Om Dum Durgayai Namah"]],
      path: [["दुर्गा चालीसा या दुर्गा सप्तशती का कवच-अर्गला", "Durga Chalisa, or the Kavach and Argala of Durga Saptashati"], ["कालभैरवाष्टकम्", "Kalabhairava Ashtakam"], ["महामृत्युंजय मंत्र (108 बार)", "the Maha Mrityunjaya mantra (108 times)"], ["सरस्वती वंदना (भ्रम और ग़लत निर्णय के समय)", "Saraswati Vandana (at times of confusion)"]],
      vrat: ["शनिवार का व्रत, या नवरात्रि में दुर्गा पूजा।", "a Saturday fast, or Durga worship during Navratri."],
      dan: [["उड़द, सरसों", "urad and mustard"], ["नीला/काला कंबल", "a blue or black blanket"], ["नारियल (बहते जल में प्रवाह)", "a coconut (offered into flowing water)"], ["सफ़ाईकर्मियों को भोजन/कपड़े", "food or clothes for sanitation workers"]],
      seva: [["ससुराल पक्ष से अच्छे संबंध", "keep good relations with your in-laws"], ["अनाथ या बेघर लोगों की मदद", "help orphans or the homeless"]],
      feed: [["मछलियों को आटे की गोलियाँ", "flour balls for fish"], ["पक्षियों को सतनाजा (सात अनाज)", "seven-grain mix for birds"]],
      daily: [["नशा, जुआ, शॉर्टकट और अफ़वाहों से दूरी", "stay away from intoxicants, gambling, shortcuts and rumours"], ["बड़े फ़ैसले से पहले किसी भरोसेमंद से सलाह", "consult someone you trust before big decisions"], ["मोबाइल/स्क्रीन का समय सीमित; रोज़ ध्यान", "limit screen time; meditate daily"]],
      color: ["धूसर (ग्रे), गहरा नीला", "grey, dark blue"],
      jadi: ["सफ़ेद चंदन", "white sandalwood"],
      gem: ["गोमेद", "Hessonite (gomed)"], up: ["—", "—"], wear: ["मध्यमा, चाँदी या पंचधातु, शनिवार", "middle finger, silver or panchdhatu, Saturday"]
    },
    Ketu: {
      day: ["मंगलवार या गुरुवार", "Tuesday or Thursday"],
      mantra: [["ॐ कें केतवे नमः", "Om Kem Ketave Namah"], ["ॐ स्रां स्रीं स्रौं सः केतवे नमः (बीज मंत्र)", "Om Sraam Sreem Sraum Sah Ketave Namah (beeja mantra)"], ["ॐ अश्वध्वजाय विद्महे शूलहस्ताय धीमहि तन्नो केतुः प्रचोदयात् (केतु गायत्री)", "Om Ashvadhvajaya Vidmahe Shoolahastaya Dhimahi Tanno Ketuh Prachodayat (Ketu Gayatri)"], ["ॐ गं गणपतये नमः", "Om Gam Ganapataye Namah"]],
      path: [["गणेश अथर्वशीर्ष", "Ganesha Atharvashirsha"], ["संकटनाशन गणेश स्तोत्र", "Sankatanashana Ganesha Stotra"], ["हनुमान चालीसा", "Hanuman Chalisa"], ["संकष्टी चतुर्थी पर गणेश पूजा", "Ganesha puja on Sankashti Chaturthi"]],
      vrat: ["संकष्टी चतुर्थी या मंगलवार का व्रत; गणेश जी को दूर्वा और मोदक।", "a Sankashti Chaturthi or Tuesday fast; durva and modak to Ganesha."],
      dan: [["सात अनाज (सतनाजा)", "seven grains (satnaja)"], ["रंग-बिरंगा/चितकबरा कंबल", "a multicoloured blanket"], ["तिल और नारियल", "sesame and coconut"], ["मंदिर में ध्वजा (झंडा)", "a flag at a temple"]],
      seva: [["साधु-संतों और आश्रम की सेवा", "serve monks and ashrams"], ["नाना-नानी पक्ष का सम्मान", "respect your maternal grandparents' side"]],
      feed: [["कुत्तों को रोटी (विशेषकर चितकबरे कुत्ते को)", "roti to dogs (especially a spotted one)"], ["गाय को हरा चारा", "green fodder to a cow"]],
      daily: [["रोज़ 10–15 मिनट ध्यान", "10–15 minutes of meditation daily"], ["एक समय में एक लक्ष्य; काम अधूरा न छोड़ें", "one goal at a time; don't leave work half-done"], ["कान, त्वचा और रीढ़ का ध्यान; जाँच समय पर", "care for ears, skin and spine; timely check-ups"]],
      color: ["धूसर, भूरा, बहुरंगी", "grey, brown, multicolour"],
      jadi: ["अश्वगंधा की जड़", "Ashwagandha root"],
      gem: ["लहसुनिया (कैट्स आई)", "Cat's eye (lehsunia)"], up: ["—", "—"], wear: ["कनिष्ठा या अनामिका, चाँदी/पंचधातु", "little or ring finger, silver or panchdhatu"]
    }
  };
  // life areas: fixed options + the chart's own house lord (k: house whose lord's mantra is added)
  var AREA = {
    career: { t: ["करियर, नौकरी व व्यापार", "Career, job and business"], h: 10, o: [
      ["रोज़ सुबह सूर्य को जल और आदित्य हृदय स्तोत्र — पद, पहचान और अधिकारियों से संबंध के लिए।", "Water to the Sun every morning and the Aditya Hridaya Stotra — for position, recognition and relations with seniors."],
      ["शनिवार शाम पीपल के नीचे सरसों तेल का दीपक; कर्मचारियों/मज़दूरों से अच्छा व्यवहार — स्थिर नौकरी के लिए।", "A mustard-oil lamp under a peepal on Saturday evening; treat workers well — for a steady job."],
      ["नए काम, इंटरव्यू या मीटिंग से पहले \"ॐ गं गणपतये नमः\" 11 बार और हनुमान चालीसा।", "Before new work, an interview or a meeting: \"Om Gam Ganapataye Namah\" 11 times and the Hanuman Chalisa."],
      ["गुरुवार को चने की दाल/हल्दी का दान; अपने गुरु या मेंटर से आशीर्वाद।", "Donate chana dal or turmeric on Thursday; take blessings from a teacher or mentor."],
      ["व्यापार में: बुधवार को गणेश जी को दूर्वा, हिसाब-किताब साफ़, उधार सोच-समझकर।", "In business: durva to Ganesha on Wednesday, clean accounts, careful credit."],
      ["काम की मेज़ साफ़ रखें; पूर्व या उत्तर की ओर मुख करके काम करना परंपरा में शुभ माना गया है।", "Keep your desk clean; tradition prefers facing east or north while working."]] },
    money: { t: ["धन, बचत व क़र्ज़", "Money, savings and debt"], h: 11, h2: 2, o: [
      ["शुक्रवार को श्री सूक्त या कनकधारा स्तोत्र; शाम को घी का दीपक।", "Shri Suktam or Kanakadhara Stotram on Friday; a ghee lamp in the evening."],
      ["कमाई का एक छोटा, तय हिस्सा (1–5%) हर महीने दान — अन्न, शिक्षा या गौ-सेवा में।", "Give a small fixed share of income (1–5%) every month — food, education or cow care."],
      ["क़र्ज़ हो तो मंगलवार को ऋणमोचक मंगल स्तोत्र; किस्त मंगलवार को चुकाना परंपरा में शुभ माना गया है।", "If in debt: the Rina-mochaka Mangal Stotra on Tuesday; tradition favours paying instalments on a Tuesday."],
      ["गुरुवार को केले के पेड़ या विष्णु जी को जल-हल्दी; पीला भोजन।", "Water and turmeric to a banana tree or Vishnu on Thursday; yellow food."],
      ["पर्स/तिजोरी साफ़ और व्यवस्थित; फटे नोट या बेकार काग़ज़ न रखें।", "Keep wallet and safe tidy; no torn notes or junk papers."],
      ["हर महीने बचत पहले, ख़र्च बाद में — उपाय के साथ यह नियम भी ज़रूरी है।", "Save first, spend later every month — this rule matters as much as any remedy."]] },
    marriage: { t: ["विवाह व रिश्ते", "Marriage and relationships"], h: 7, o: [
      ["सोमवार को शिव-पार्वती को जल/दूध; \"ॐ उमामहेश्वराभ्यां नमः\" 108 बार।", "Water or milk to Shiva-Parvati on Monday; \"Om Umamaheshwarabhyam Namah\" 108 times."],
      ["गुरुवार का व्रत या पीली वस्तु का दान — विशेषकर विवाह में देरी हो तो।", "A Thursday fast or a yellow donation — especially if marriage is delayed."],
      ["शुक्रवार को सफ़ेद मिठाई/इत्र का दान; जीवनसाथी को सम्मान और समय।", "Donate a white sweet or perfume on Friday; give your partner respect and time."],
      ["विवाह के बाद: साथ बैठकर शाम का दीपक, और झगड़े में ऊँची आवाज़ नहीं।", "After marriage: light the evening lamp together, and no raised voices in quarrels."]] },
    health: { t: ["स्वास्थ्य व सुरक्षा (डॉक्टर की सलाह हमेशा पहले)", "Health and safety (always see a doctor first)"], h: 1, o: [
      ["महामृत्युंजय मंत्र — \"ॐ त्र्यम्बकं यजामहे सुगन्धिं पुष्टिवर्धनम्। उर्वारुकमिव बन्धनान्मृत्योर्मुक्षीय माऽमृतात्॥\" रोज़ 11 या 108 बार।", "The Maha Mrityunjaya mantra — \"Om Tryambakam Yajamahe Sugandhim Pushtivardhanam, Urvarukamiva Bandhanan Mrityor Mukshiya Mamritat\" — 11 or 108 times daily."],
      ["रोज़ सूर्य नमस्कार/योग और 10 मिनट प्राणायाम।", "Surya Namaskar or yoga daily and 10 minutes of pranayama."],
      ["दर्द या लंबी बीमारी में हनुमान बाहुक या हनुमान चालीसा का पाठ।", "In pain or long illness, read the Hanuman Bahuk or Hanuman Chalisa."],
      ["रविवार को गेहूँ-गुड़ का दान; रोगियों/अस्पताल में फल या सेवा।", "Donate wheat and jaggery on Sunday; fruit or service at a hospital."]] },
    study: { t: ["पढ़ाई, परीक्षा व एकाग्रता", "Study, exams and focus"], h: 5, o: [
      ["\"ॐ ऐं सरस्वत्यै नमः\" 108 बार, या सरस्वती वंदना \"या कुन्देन्दुतुषारहारधवला…\" पढ़ाई से पहले।", "\"Om Aim Saraswatyai Namah\" 108 times, or the Saraswati Vandana \"Ya Kundendu-tushara-hara-dhavala…\" before study."],
      ["गायत्री मंत्र रोज़ 11 बार।", "The Gayatri mantra 11 times daily."],
      ["बुधवार को गणेश जी को दूर्वा; बच्चों को कॉपी-पेन का दान।", "Durva to Ganesha on Wednesday; donate notebooks and pens to children."],
      ["पढ़ने की जगह साफ़, पूर्व या उत्तर मुख; मोबाइल दूर।", "A clean study place facing east or north; phone away."]] },
    peace: { t: ["मन की शांति, नींद व डर", "Peace of mind, sleep and fear"], h: 4, o: [
      ["सोमवार/पूर्णिमा को शिव जी को जल-दूध; \"ॐ नमः शिवाय\" का जप।", "Water and milk to Shiva on Monday or Purnima; chant \"Om Namah Shivaya\"."],
      ["सोने से पहले 10 मिनट ध्यान या अनुलोम-विलोम।", "10 minutes of meditation or anulom-vilom before sleep."],
      ["माँ के साथ समय; उनका आशीर्वाद लेकर दिन शुरू करें।", "Spend time with your mother; start the day with her blessing."],
      ["डर या घबराहट में हनुमान चालीसा; और ज़रूरत हो तो किसी काउंसलर/डॉक्टर से बात।", "Hanuman Chalisa for fear or panic — and talk to a counsellor or doctor if needed."]] },
    legal: { t: ["विवाद, शत्रु व मुक़दमा", "Disputes, rivals and court cases"], h: 6, o: [
      ["मंगलवार और शनिवार को हनुमान चालीसा / बजरंग बाण।", "Hanuman Chalisa or Bajrang Baan on Tuesday and Saturday."],
      ["दुर्गा सप्तशती का मंत्र \"सर्वाबाधाप्रशमनं त्रैलोक्यस्याखिलेश्वरि। एवमेव त्वया कार्यमस्मद्वैरिविनाशनम्॥\" 108 बार।", "The Durga Saptashati verse \"Sarvabadha-prashamanam trailokyasyakhileshvari, evameva tvaya karyam asmad-vairi-vinashanam\" 108 times."],
      ["शनिवार को पीपल के नीचे दीपक; विरोधी से भी कड़वा न बोलें।", "A lamp under a peepal on Saturday; no harsh words even with opponents."],
      ["काग़ज़ और वकील की सलाह पक्की रखें — उपाय इसके साथ, इसकी जगह नहीं।", "Keep your papers and legal advice in order — remedies go with this, not instead of it."]] },
    home: { t: ["घर, ज़मीन व वाहन", "Home, property and vehicle"], h: 4, o: [
      ["मंगलवार को हनुमान जी को गुड़-चना; ज़मीन के काम मंगलवार को शुरू करना परंपरा में शुभ।", "Jaggery and gram to Hanuman on Tuesday; tradition favours starting land work on a Tuesday."],
      ["घर में सुबह-शाम दीपक; मुख्य द्वार साफ़।", "A lamp morning and evening at home; keep the main door clean."],
      ["नए घर/वाहन पर गणेश पूजा और अन्न-दान।", "Ganesha puja and food donation for a new home or vehicle."]] },
    travel: { t: ["विदेश यात्रा, पढ़ाई-नौकरी व वीज़ा", "Foreign travel, study, work and visa"], h: 12, o: [
      ["राहु के लिए शनिवार को दुर्गा चालीसा; बहते पानी में नारियल प्रवाह (परंपरा)।", "Durga Chalisa on Saturday for Rahu; a coconut into flowing water (tradition)."],
      ["यात्रा या वीज़ा इंटरव्यू से पहले गणेश जी को दूर्वा और \"ॐ गं गणपतये नमः\" 108 बार।", "Before travel or a visa interview: durva to Ganesha and \"Om Gam Ganapataye Namah\" 108 times."],
      ["गुरुवार को पीली वस्तु का दान; बड़ों का आशीर्वाद लेकर आवेदन भेजें।", "Donate something yellow on Thursday; send applications after taking elders' blessings."],
      ["कुत्तों को रोटी (केतु) और पक्षियों को दाना (राहु)।", "Roti to dogs (Ketu) and grain to birds (Rahu)."],
      ["काग़ज़ात की जाँच ख़ुद करें; किसी एजेंट को पूरा भुगतान पहले न दें।", "Check documents yourself; never pay an agent everything in advance."]] },
    child: { t: ["संतान", "Children"], h: 5, o: [
      ["संतान गोपाल मंत्र — \"ॐ देवकीसुत गोविन्द वासुदेव जगत्पते। देहि मे तनयं कृष्ण त्वामहं शरणं गतः॥\" रोज़ 108 बार।", "The Santana Gopala mantra — \"Om Devakisuta Govinda Vasudeva Jagatpate, dehi me tanayam Krishna tvamaham sharanam gatah\" — 108 times daily."],
      ["गुरुवार का व्रत और बच्चों को पीले फल/किताबें।", "A Thursday fast and yellow fruit or books for children."],
      ["अनाथालय या बच्चों की पढ़ाई में मदद।", "Help an orphanage or a child's education."],
      ["डॉक्टर की सलाह और जाँच हमेशा साथ में।", "Always alongside a doctor's advice and tests."]] }
  };
  var DOSHA = {
    manglik: { t: ["मांगलिक दोष", "Manglik dosha"], o: [
      ["मंगलवार को हनुमान चालीसा/सुंदरकांड और हनुमान जी को सिंदूर-चमेली का तेल।", "Hanuman Chalisa or Sundarkand on Tuesday; sindoor and jasmine oil to Hanuman."],
      ["मंगलवार को मंगल चण्डिका स्तोत्र (jyotishtark.in/mangal-chandika-stotra.html) या \"ॐ अं अंगारकाय नमः\" 108 बार।", "The Mangal Chandika Stotra on Tuesday (jyotishtark.in/mangal-chandika-stotra.html) or \"Om Am Angarakaya Namah\" 108 times."],
      ["मंगलवार को लाल मसूर, गुड़ का दान; रक्तदान (स्वास्थ्य ठीक हो तो)।", "Donate red lentils and jaggery on Tuesday; donate blood if healthy."],
      ["विवाह से पहले दोनों कुंडलियों का मिलान — दोनों मांगलिक हों तो दोष का असर संतुलित माना जाता है।", "Match both charts before marriage — when both are Manglik, the effect is traditionally considered balanced."]] },
    kaalsarp: { t: ["कालसर्प योग", "Kaal Sarp yoga"], o: [
      ["सोमवार को शिव जी का जलाभिषेक और \"ॐ नमः शिवाय\"; महामृत्युंजय मंत्र।", "Water abhishek to Shiva on Monday with \"Om Namah Shivaya\"; the Maha Mrityunjaya mantra."],
      ["नाग पंचमी पर नाग देवता की पूजा (दूध न पिलाएँ — केवल पूजा)।", "Worship the Naga deities on Nag Panchami (don't feed milk to snakes — worship only)."],
      ["राहु-केतु के मंत्र (नीचे राहु/केतु के विकल्प देखें)।", "The Rahu and Ketu mantras (see the Rahu/Ketu options below)."],
      ["डर से महँगी पूजा कराने की ज़रूरत नहीं — नियमित शिव पूजा ही पर्याप्त परंपरागत उपाय है।", "No need for costly rituals out of fear — regular Shiva worship is a sufficient traditional remedy."]] },
    pitru: { t: ["पितृ-दोष / पितृ-ऋण", "Pitru dosha (ancestral debt)"], o: [
      ["अमावस्या और पितृ-पक्ष में काले तिल-जल से तर्पण; ब्राह्मण/ज़रूरतमंद को भोजन।", "Tarpan with black sesame and water on Amavasya and in Pitru Paksha; feed a priest or the needy."],
      ["पीपल में जल और शाम को दीपक।", "Water at a peepal tree and a lamp in the evening."],
      ["कौओं, गायों और कुत्तों को भोजन (पंचबलि)।", "Food for crows, cows and dogs (panchabali)."],
      ["श्रीमद्भगवद्गीता के सातवें अध्याय का पाठ; घर के बुज़ुर्गों की सेवा।", "Read chapter 7 of the Bhagavad Gita; serve the elders at home."]] },
    grahan: { t: ["ग्रहण योग (सूर्य/चंद्र के साथ राहु-केतु)", "Grahan yoga (Sun/Moon with Rahu/Ketu)"], o: [
      ["ग्रहण के समय घर में बैठकर सूर्य/चंद्र का मंत्र जप; बाद में स्नान और दान।", "Chant the Sun or Moon mantra at home during an eclipse; bathe and donate afterwards."],
      ["सूर्य को रोज़ जल (सूर्य के साथ हो तो); सोमवार शिव पूजा (चंद्र के साथ हो तो)।", "Water to the Sun daily (if with the Sun); Shiva worship on Monday (if with the Moon)."],
      ["दुर्गा चालीसा या गणेश अथर्वशीर्ष।", "Durga Chalisa or the Ganesha Atharvashirsha."]] },
    guruchandal: { t: ["गुरु-चांडाल योग", "Guru-Chandal yoga"], o: [
      ["गुरुवार को माथे पर केसर/हल्दी का तिलक और \"ॐ बृं बृहस्पतये नमः\"।", "A saffron or turmeric tilak on Thursday and \"Om Brim Brihaspataye Namah\"."],
      ["गुरु, शिक्षक और बड़ों की बात का सम्मान; ग़लत संगति से दूरी।", "Respect teachers and elders; avoid wrong company."],
      ["गुरुवार को चने की दाल, पीला वस्त्र दान।", "Donate chana dal or yellow cloth on Thursday."]] },
    kemadruma: { t: ["केमद्रुम योग", "Kemadruma yoga"], o: [
      ["सोमवार को शिव जी का दूध से अभिषेक; माँ पार्वती/अन्नपूर्णा की पूजा।", "Milk abhishek to Shiva on Monday; worship Parvati or Annapurna."],
      ["चाँदी पहनना और पूर्णिमा का व्रत।", "Wear silver and fast on Purnima."],
      ["मित्रों और परिवार से जुड़े रहें — अकेलापन ही इस योग का मुख्य असर है।", "Stay close to friends and family — loneliness is this yoga's main effect."]] },
    sadesati: { t: ["शनि साढ़ेसाती / ढैय्या", "Shani Sade Sati / Dhaiya"], o: [
      ["दशरथकृत शनि स्तोत्र शनिवार को; या \"ॐ शं शनैश्चराय नमः\" रोज़ 108 बार।", "Dasharatha's Shani Stotra on Saturday, or \"Om Sham Shanaishcharaya Namah\" 108 times daily."],
      ["हनुमान चालीसा रोज़ और शनिवार को सुंदरकांड — परंपरा में हनुमान जी को शनि-पीड़ा से रक्षक माना गया है।", "Hanuman Chalisa daily and Sundarkand on Saturday — tradition holds Hanuman as protector from Shani's trouble."],
      ["शनिवार शाम पीपल के नीचे सरसों तेल का दीपक और 7 परिक्रमा।", "A mustard-oil lamp under a peepal on Saturday evening and 7 circles around it."],
      ["छाया-दान: कटोरी के सरसों तेल में अपना चेहरा देखकर तेल दान करें।", "Chhaya-daan: look at your face in a bowl of mustard oil, then donate the oil."],
      ["काले तिल, उड़द, कंबल या जूते ज़रूरतमंद को; मज़दूरों की मदद।", "Black sesame, urad, a blanket or shoes to the needy; help labourers."],
      ["शनिवार को नशा, मांसाहार और झूठ से परहेज़ (परंपरा); मेहनत और धैर्य ही साढ़ेसाती का सबसे बड़ा उपाय है।", "Avoid intoxicants, meat and lies on Saturdays (tradition); hard work and patience are the biggest Sade Sati remedy."]] },
    transit: { t: ["गुरु-शनि-राहु गोचर के समय", "During Jupiter, Saturn and Rahu transits"], o: [
      ["गुरु राशि बदले (गोचर-प्रवेश) उस गुरुवार: विष्णु पूजा, पीला दान, \"ॐ बृं बृहस्पतये नमः\" 108 बार।", "On the Thursday Jupiter changes sign: Vishnu puja, a yellow donation, \"Om Brim Brihaspataye Namah\" 108 times."],
      ["शनि राशि बदले उस शनिवार: तेल का दीपक, तिल-दान और दशरथकृत शनि स्तोत्र।", "On the Saturday Saturn changes sign: an oil lamp, sesame donation and Dasharatha's Shani Stotra."],
      ["राहु-केतु के राशि-परिवर्तन पर: दुर्गा चालीसा और गणेश पूजा; बड़े निवेश/फ़ैसले कुछ हफ़्ते सोच-समझकर।", "When Rahu-Ketu change sign: Durga Chalisa and Ganesha puja; take big investments or decisions slowly for a few weeks."],
      ["गुरु अस्त या वक्री के समय नए बड़े काम (विवाह, गृह-प्रवेश) के लिए पंचांग देखकर मुहूर्त।", "When Jupiter is combust or retrograde, pick a muhurat from the panchang for big beginnings (marriage, housewarming)."]] }
  };

  function optCard(k, why, nat) {
    var L = LIB[k], i = EN ? 1 : 0; if (!L) return "";
    var j = function (a) { return a.map(function (x) { return x[i]; }); };
    var lst = function (a, sep) { return j(a).join(sep || "; "); };
    var gemOk = nat === "yk" || nat === "good";
    var line = function (lab, v) { return "<p><b>" + lab + ":</b> " + v + "</p>"; };
    return '<div class="yg' + (nat === "bad" ? " care" : "") + '"><h4>' + pn(k) + (why ? ' <span class="muted">(' + why + ")</span>" : "") + "</h4>" +
      line(T("मंत्र — कोई एक चुनें", "Mantra — pick any one"), "<br>" + j(L.mantra).map(function (x, n) { return (n + 1) + ". " + esc(x); }).join("<br>") + "<br><span class=\"muted\">" + T("रोज़ 108 बार (एक माला), या कम-से-कम 11 बार — " + L.day[0] + " से शुरू करें।", "108 times (one mala) daily, or at least 11 — start on " + L.day[1] + ".") + "</span>") +
      line(T("पाठ / स्तोत्र", "Path / stotra"), lst(L.path)) +
      line(T("व्रत", "Fast"), L.vrat[i]) +
      line(T("दान — इनमें से कुछ भी (" + L.day[0].split(",")[0] + ")", "Charity — any of these (" + L.day[1].split(",")[0] + ")"), lst(L.dan, ", ")) +
      line(T("सेवा व व्यवहार", "Service and conduct"), lst(L.seva)) +
      line(T("जीव-सेवा", "Feeding"), lst(L.feed)) +
      line(T("रोज़ की आदत", "Daily habit"), lst(L.daily)) +
      line(T("शुभ रंग", "Helpful colours"), L.color[i]) +
      line(T("रत्न / जड़ी", "Gemstone / root"), gemOk
        ? T("<b>" + L.gem[0] + "</b>" + (L.up[0] !== "—" ? " या उपरत्न " + L.up[0] : "") + " — " + L.wear[0] + "। सस्ता विकल्प: " + L.jadi[0] + " (धागे में)। रत्न केवल परामर्श और जाँच के बाद।",
            "<b>" + L.gem[1] + "</b>" + (L.up[1] !== "—" ? " or the substitute " + L.up[1] : "") + " — " + L.wear[1] + ". Low-cost option: " + L.jadi[1] + " (in a thread). Gemstones only after consultation and checking.")
        : T("इस कुंडली में इस ग्रह का रत्न/जड़ी <b>न पहनें</b> — ऊपर के मंत्र, दान और सेवा ही उपाय हैं।", "<b>Do not wear</b> this planet's gemstone or root for this chart — the mantra, charity and service above are the remedy.")) +
      "</div>";
  }
  function areaCard(a, M) {
    var A = AREA[a], i = EN ? 1 : 0, l = M.lordOf(A.h), extra = [];
    extra.push(T(ord(A.h) + " भाव का स्वामी आपकी कुंडली में <b>" + pn(l) + "</b> है — इसका मंत्र \"" + LIB[l].mantra[0][0] + "\" रोज़ 108 बार।", "Your " + ord(A.h) + " house lord is <b>" + pn(l) + "</b> — its mantra \"" + LIB[l].mantra[0][1] + "\" 108 times daily."));
    if (A.h2) { var l2 = M.lordOf(A.h2); if (l2 !== l) extra.push(T("धन-भाव (दूसरे) का स्वामी <b>" + pn(l2) + "</b> — \"" + LIB[l2].mantra[0][0] + "\"।", "Your 2nd (wealth) house lord is <b>" + pn(l2) + "</b> — \"" + LIB[l2].mantra[0][1] + "\".")); }
    return '<div class="yg"><h4>' + A.t[i] + "</h4><ul>" + extra.concat(A.o.map(function (x) { return x[i]; })).map(function (x) { return "<li>" + x + "</li>"; }).join("") + "</ul></div>";
  }
  function areaMarriage(M, gender) {
    var i = EN ? 1 : 0, A = AREA.marriage, l = M.lordOf(7), o = [];
    o.push(T("सप्तम भाव का स्वामी <b>" + pn(l) + "</b> — \"" + LIB[l].mantra[0][0] + "\" रोज़ 108 बार।", "Your 7th house lord is <b>" + pn(l) + "</b> — \"" + LIB[l].mantra[0][1] + "\" 108 times daily."));
    if (gender !== "male") o.push(T("कन्याओं के लिए कात्यायनी मंत्र — \"कात्यायनि महामाये महायोगिन्यधीश्वरि। नन्दगोपसुतं देवि पतिं मे कुरु ते नमः॥\" रोज़ 108 बार।", "For women, the Katyayani mantra — \"Katyayani Mahamaye Mahayoginyadhishvari, Nandagopasutam Devi patim me kuru te namah\" — 108 times daily."));
    if (gender !== "female") o.push(T("पुरुषों के लिए दुर्गा सप्तशती का मंत्र — \"पत्नीं मनोरमां देहि मनोवृत्तानुसारिणीम्। तारिणीं दुर्गसंसारसागरस्य कुलोद्भवाम्॥\"", "For men, the Durga Saptashati verse — \"Patnim manoramam dehi manovrittanusarinim, tarinim durgasamsara-sagarasya kulodbhavam\"."));
    return '<div class="yg"><h4>' + A.t[i] + "</h4><ul>" + o.concat(A.o.map(function (x) { return x[i]; })).map(function (x) { return "<li>" + x + "</li>"; }).join("") + "</ul></div>";
  }
  function doshaCard(d, note) { var D = DOSHA[d], i = EN ? 1 : 0; return '<div class="yg care"><h4>' + D.t[i] + (note ? ' <span class="muted">(' + note + ")</span>" : "") + "</h4><ul>" + D.o.map(function (x) { return "<li>" + x[i] + "</li>"; }).join("") + "</ul></div>"; }

  // which planets matter most for this chart, with a reason, and each planet's functional nature
  function keyPlanets(ctx, M) {
    var c = M.c, seq = (ctx.dasha && ctx.dasha.fullSeq) || [], now = Date.now();
    var md = seq.filter(function (x) { return ms(x.start) <= now && ms(x.end) >= now; })[0];
    var ad = md && (md.antardashas || []).filter(function (a) { return ms(a.start) <= now && ms(a.end) >= now; })[0];
    var out = [], add = function (k, w) { if (k && LIB[k] && !out.some(function (x) { return x.k === k; })) out.push({ k: k, w: w }); };
    add(LORD[M.asc], T("लग्नेश — सेहत और आत्मबल", "ascendant lord — health and inner strength"));
    if (md) add(md.lord, T("अभी की महादशा", "current mahadasha"));
    if (ad) add(ad.lord, T("अभी की अंतर्दशा", "current antardasha"));
    P7.forEach(function (k) { if (M.dig(k) === "deb") add(k, T("नीच राशि में", "debilitated")); else if (c[k] && c[k].combust) add(k, T("अस्त", "combust")); });
    ["Saturn", "Rahu", "Ketu", "Mars"].forEach(function (k) { if ([1, 4, 7, 8, 12].indexOf(M.house(k)) >= 0) add(k, T(ord(M.house(k)) + " भाव में", "in the " + ord(M.house(k)) + " house")); });
    return out;
  }
  function natureOf(M, k) {
    if (k === "Rahu" || k === "Ketu") return "node";
    var MX = (window.FindingsEngine && window.FindingsEngine.BPHS_LAGNA_MATRIX && window.FindingsEngine.BPHS_LAGNA_MATRIX[M.asc]) || null;
    var o = M.owns(k), lag = o.indexOf(1) >= 0;
    if (MX) return MX.yogakaraka.indexOf(k) >= 0 ? "yk" : (lag || MX.benefics.indexOf(k) >= 0 ? "good" : (MX.malefics.indexOf(k) >= 0 ? "bad" : "neutral"));
    return lag || o.some(function (h) { return h === 5 || h === 9; }) ? "good" : (o.length && o.every(function (h) { return [3, 6, 8, 11, 12].indexOf(h) >= 0; }) ? "bad" : "neutral");
  }
  function doshasOf(M, ctx) {
    var c = M.c, d = [];
    if ([1, 2, 4, 7, 8, 12].indexOf(M.house("Mars")) >= 0) d.push(["manglik", T("मंगल " + ord(M.house("Mars")) + " भाव में", "Mars in the " + ord(M.house("Mars")) + " house")]);
    var rl = c.Rahu && c.Rahu.longitude;
    if (typeof rl === "number" && P7.every(function (k) { return c[k] && typeof c[k].longitude === "number"; })) { var side = P7.map(function (k) { return ((c[k].longitude - rl + 360) % 360) < 180; }); if (side.every(Boolean) || side.every(function (v) { return !v; })) d.push(["kaalsarp", ""]); }
    var pit = ["Sun", "Moon"].filter(function (k) { return M.same(k, "Rahu") || M.same(k, "Ketu"); });
    if (pit.length || ["Rahu", "Ketu"].some(function (k) { return M.house(k) === 9; })) d.push(["pitru", ""]);
    if (pit.length) d.push(["grahan", pit.map(pn).join(", ")]);
    if (M.same("Jupiter", "Rahu")) d.push(["guruchandal", ""]);
    var ms0 = M.sg("Moon"), near = P7.filter(function (k) { return k !== "Moon" && k !== "Sun" && [2, 12].indexOf(((M.sg(k) - ms0 + 12) % 12) + 1) >= 0; });
    if (!near.length && !P7.some(function (k) { return k !== "Moon" && [1, 4, 7, 10].indexOf(M.house(k)) >= 0; })) d.push(["kemadruma", ""]);
    try { var FR = window.FreeReport && window.FreeReport._internal, m = FR && FR.buildModel(ctx, ctx.vedicData || window.__jtVedicData), tr = m && m.transit; if (tr && ((tr.sadeSati && tr.sadeSati.current) || [4, 8].indexOf(tr.satFromMoon) >= 0)) d.push(["sadesati", tr.sadeSati && tr.sadeSati.current ? T("अभी चल रही है", "running now") : T("ढैय्या चल रही है", "Dhaiya running now")]); } catch (e) { /* model optional */ }
    return d;
  }
  var HOW = function () { return '<p class="intro">' + T("नीचे हर विषय के लिए <b>कई विकल्प</b> दिए गए हैं — सब करने की ज़रूरत नहीं। अपनी श्रद्धा, समय और सुविधा से हर ग्रह/विषय में से <b>एक-दो</b> चुनें और कम-से-कम 40 दिन या 11 सप्ताह नियम से करें। एक साथ बहुत सारे उपाय शुरू करने से नियमितता टूटती है।", "Each topic below has <b>several options</b> — you don't need to do them all. Pick <b>one or two</b> per planet or topic that suit your faith, time and comfort, and keep them for at least 40 days or 11 weeks. Starting too many at once breaks the routine.") + "</p>"; };
  var NOTE = function () { return '<p class="note">' + T("ये परंपरागत उपाय हैं, कोई गारंटी नहीं। ये चिकित्सा, क़ानूनी या आर्थिक सलाह का विकल्प नहीं हैं। किसी डर से महँगा अनुष्ठान न कराएँ; रत्न केवल परामर्श के बाद।", "These are traditional remedies, not guarantees. They do not replace medical, legal or financial advice. Never pay for costly rituals out of fear; gemstones only after consultation.") + "</p>"; };

  // the options block for each report type
  function options(ctx, vd, opts) {
    var M = model(ctx, vd), focus = opts && opts.focus, gender = opts && opts.gender, out = [];
    var H = function (h, s) { out.push('<h3>' + h + "</h3>" + (s || "")); };
    var keys = keyPlanets(ctx, M), cards = function (list) { return list.map(function (x) { return optCard(x.k, x.w, natureOf(M, x.k)); }).join(""); };
    var dz = doshasOf(M, ctx);
    if (focus === "career") {
      var l10 = M.lordOf(10), ck = [{ k: l10, w: T("दशमेश — करियर का स्वामी", "10th lord — lord of career") }, { k: "Sun", w: T("पद और सरकार का कारक", "significator of position and government") }, { k: "Saturn", w: T("नौकरी और मेहनत का कारक", "significator of job and hard work") }, { k: "Mercury", w: T("व्यापार और बुद्धि का कारक", "significator of business and intellect") }];
      keys.slice(0, 3).forEach(function (x) { if (!ck.some(function (y) { return y.k === x.k; })) ck.push(x); });
      ck = ck.filter(function (x, n, a) { return a.findIndex(function (y) { return y.k === x.k; }) === n; });
      H(T("करियर के लिए उपाय — आपके विकल्प", "Remedies for career — your options"), HOW() + areaCard("career", M) + areaCard("money", M) + cards(ck) + NOTE());
      return out.join("");
    }
    if (focus === "gochar") {
      H(T("गोचर के समय के उपाय — आपके विकल्प", "Remedies for the transits — your options"), HOW() + doshaCard("transit") + (dz.some(function (d) { return d[0] === "sadesati"; }) ? doshaCard("sadesati", dz.filter(function (d) { return d[0] === "sadesati"; })[0][1]) : "") +
        cards([{ k: "Jupiter", w: T("गुरु का गोचर", "Jupiter's transit") }, { k: "Saturn", w: T("शनि का गोचर", "Saturn's transit") }, { k: "Rahu", w: T("राहु का गोचर", "Rahu's transit") }, { k: "Ketu", w: T("केतु का गोचर", "Ketu's transit") }]) + NOTE());
      return out.join("");
    }
    if (focus === "sadesati") {
      var ssd = dz.filter(function (d) { return d[0] === "sadesati"; })[0];
      H(T("साढ़ेसाती के उपाय — आपके विकल्प", "Sade Sati remedies — your options"), HOW() + doshaCard("sadesati", ssd ? ssd[1] : "") + cards([{ k: "Saturn", w: T("साढ़ेसाती का स्वामी", "lord of Sade Sati") }, { k: "Moon", w: T("मन — साढ़ेसाती चंद्र राशि पर होती है", "the mind — Sade Sati runs over the Moon sign") }]) + areaCard("peace", M) + areaCard("career", M) + NOTE());
      return out.join("");
    }
    var FX = {
      vsamay: { t: T("विवाह के लिए उपाय — आपके विकल्प", "Remedies for marriage — your options"), area: "marriage", pl: [[M.lordOf(7), T("सप्तमेश — विवाह भाव का स्वामी", "7th lord — lord of marriage")], ["Venus", T("विवाह का कारक", "significator of marriage")], ["Jupiter", T("शुभता व पति का कारक", "significator of blessings and of the husband")]], dz: ["manglik", "kaalsarp", "guruchandal"] },
      santan: { t: T("संतान के लिए उपाय — आपके विकल्प", "Remedies for children — your options"), area: "child", pl: [[M.lordOf(5), T("पंचमेश — संतान भाव का स्वामी", "5th lord — lord of children")], ["Jupiter", T("संतान का कारक", "significator of children")], [M.lordOf(9), T("नवमेश — पंचम से पंचम भाव", "9th lord — the 5th from the 5th")], ["Moon", T("मन व मातृत्व", "the mind and motherhood")]], dz: ["pitru", "kaalsarp", "guruchandal"] },
      videsh: { t: T("विदेश के लिए उपाय — आपके विकल्प", "Remedies for going abroad — your options"), area: "travel", pl: [["Rahu", T("विदेश का कारक", "significator of foreign lands")], [M.lordOf(12), T("द्वादशेश — विदेश भाव का स्वामी", "12th lord — lord of foreign lands")], [M.lordOf(9), T("नवमेश — भाग्य व लंबी यात्रा", "9th lord — fortune and long journeys")]], dz: ["kaalsarp"] },
      shiksha: { t: T("पढ़ाई के लिए उपाय — आपके विकल्प", "Remedies for studies — your options"), area: "study", pl: [["Mercury", T("बुद्धि व तर्क का कारक", "significator of intellect and logic")], ["Jupiter", T("ज्ञान का कारक", "significator of knowledge")], [M.lordOf(5), T("पंचमेश — बुद्धि व परीक्षा", "5th lord — intellect and exams")], [M.lordOf(4), T("चतुर्थेश — स्कूली पढ़ाई व एकाग्रता", "4th lord — schooling and focus")], [M.lordOf(9), T("नवमेश — उच्च शिक्षा", "9th lord — higher studies")]], dz: [] }
    }[focus];
    if (FX) {
      var pls = FX.pl.filter(function (x, n, a) { return a.findIndex(function (y) { return y[0] === x[0]; }) === n; }).map(function (x) { return { k: x[0], w: x[1] }; });
      var dd = dz.filter(function (d) { return FX.dz.indexOf(d[0]) >= 0; });
      H(FX.t, HOW() + (FX.area === "marriage" ? areaMarriage(M, gender) : areaCard(FX.area, M)) + (focus === "shiksha" ? areaCard("peace", M) : "") + cards(pls) + dd.map(function (d) { return doshaCard(d[0], d[1]); }).join("") + NOTE());
      return out.join("");
    }
    // full Sampurna report and the Upay report
    var full = focus === "upay";
    var list = full ? keys.concat(P9.filter(function (k) { return !keys.some(function (x) { return x.k === k; }); }).map(function (k) { return { k: k, w: "" }; })) : keys.slice(0, 5);
    H(T("ग्रहों के उपाय — आपके विकल्प", "Planet remedies — your options"), HOW() + (full ? '<p class="note">' + T("पहले वाले ग्रह आपकी कुंडली के लिए मुख्य हैं (कारण साथ में लिखा है); बाक़ी ग्रहों के विकल्प ज़रूरत पड़ने पर काम आएँगे।", "The planets listed first matter most for your chart (reason given); the rest are there when you need them.") + "</p>" : "") + cards(list));
    if (dz.length) H(T("आपकी कुंडली के दोषों के उपाय", "Remedies for the doshas in your chart"), dz.map(function (d) { return doshaCard(d[0], d[1]); }).join(""));
    H(T("जीवन के विषयों के अनुसार उपाय", "Remedies by area of life"), ["career", "money"].map(function (a) { return areaCard(a, M); }).join("") + areaMarriage(M, gender) + ["health", "study", "peace"].concat(full ? ["legal", "home", "child"] : []).map(function (a) { return areaCard(a, M); }).join("") + NOTE());
    return '<div class="upay-x">' + out.join("") + "</div>";
  }

  // hook into the Sampurna report: put the section at the end of chapter 17 (the remedies chapter)
  function hook() {
    var R = window.JTSampurnaReport; if (!R || R.__upay) return !!R;
    var orig = R.build;
    R.build = function (opts) {
      var html = orig.apply(this, arguments);
      if (opts && opts.coverOnly) return html;
      try {
        var ctx = window.__jyotishLastCtx, vd = ctx && (ctx.vedicData || window.__jtVedicData);
        if (!ctx || !vd || !vd.chart) return html;
        var focus = opts && opts.focus, F = focus && R.FOCUS && R.FOCUS[focus];
        // focused reports renumber their chapters, so find the remedies chapter (17) by its new number
        var n17 = F ? F.only.indexOf(17) + 1 : 17, i, add;
        if (n17 > 0) {
          i = html.indexOf(EN ? '<span class="chn">Chapter ' + n17 + "</span>" : '<span class="chn">अध्याय ' + n17 + "</span>");
          add = section(ctx, vd) + options(ctx, vd, opts);
        } else {
          i = html.lastIndexOf('<span class="chn">');
          add = '<div class="upay-x">' + options(ctx, vd, opts) + "</div>";
        }
        if (i < 0) return html;
        var j = html.indexOf("</section>", i); if (j < 0) return html;
        return html.slice(0, j) + add + html.slice(j);
      } catch (e) { try { console.warn("upay", e); } catch (x) { /* */ } return html; }
    };
    R.__upay = true; return true;
  }
  window.JTUpay = { section: section, hook: hook };
  if (!hook()) { var n = 0; (function wait() { if (hook() || ++n > 100) return; setTimeout(wait, 100); })(); }
})();
