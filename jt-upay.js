/* ==========================================================================
   JYOTISH TARK — classical remedies section for the Sampurna Kundali report (Hindi + English)
   Adds one section to chapter 17 ("remedies") of JTSampurnaReport.build():
     1. the chart's own protection (Arishta-bhanga style checks, as taught in Saravali and other classics)
     2. how the running dasha softens (D9 strength, digbala, the antardasha, the next dasha start)
     3. special birth conditions (gandanta Moon, Amavasya birth, Kemadruma, Pitru indications)
     4. strengthen or pacify — per planet, by its house lordships (gemstone only for 1st/5th/9th lords)
     5. Badhaka, Ishta-devata (Atmakaraka → Karakamsha → 12th), Nakshatra tree, Rudraksha, Navagraha table,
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
    if (md && NG[md.lord]) more.push(T("<b>रुद्राक्ष</b>: अभी की " + pn(md.lord) + " महादशा के लिए " + NG[md.lord].ruk[0] + " रुद्राक्ष परंपरा में बताया गया है; 5 मुखी रुद्राक्ष सबके लिए सुरक्षित माना जाता है। असली, जाँचा हुआ रुद्राक्ष ही लें।", "<b>Rudraksha</b>: for the running " + pn(md.lord) + " mahadasha tradition names the " + NG[md.lord].ruk[1] + " Rudraksha; the 5 mukhi is held safe for everyone. Take only a genuine, tested bead."));
    out.push("<h4>" + T("§ बाधक, इष्ट देवता, नक्षत्र वृक्ष और रुद्राक्ष", "§ Badhaka, chosen deity, nakshatra tree and Rudraksha") + "</h4>" + li(more));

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
        var mk = EN ? '<span class="chn">Chapter 17</span>' : '<span class="chn">अध्याय 17</span>';
        var i = html.indexOf(mk); if (i < 0) return html;
        var j = html.indexOf("</section>", i); if (j < 0) return html;
        return html.slice(0, j) + section(ctx, vd) + html.slice(j);
      } catch (e) { try { console.warn("upay", e); } catch (x) { /* */ } return html; }
    };
    R.__upay = true; return true;
  }
  window.JTUpay = { section: section, hook: hook };
  if (!hook()) { var n = 0; (function wait() { if (hook() || ++n > 100) return; setTimeout(wait, 100); })(); }
})();
