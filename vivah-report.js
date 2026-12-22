/* ==========================================================================
   JYOTISH TARK — Vivah Milan Report (couple): guna milan + Manglik check
   for both + each person's marriage reading + common favourable periods
   + personal vivah muhurat 2027. Hindi or English (o.lang).
   Needs: astronomy-engine, birth-chart-calculator.js, kp-engine.js,
   kp-extra.js, kp-text.js, jt-life.js, kp-report.js, jt-calc.js,
   vivah-muhurat-2027-data.js
   ========================================================================== */
window.JTVivahReport = (function () {
  "use strict";
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const MONH = ["जनवरी", "फ़रवरी", "मार्च", "अप्रैल", "मई", "जून", "जुलाई", "अगस्त", "सितम्बर", "अक्टूबर", "नवम्बर", "दिसम्बर"];
  const MONE = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const VARH = ["रविवार", "सोमवार", "मंगलवार", "बुधवार", "गुरुवार", "शुक्रवार", "शनिवार"];
  const VARE = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const RASHI = ["मेष", "वृषभ", "मिथुन", "कर्क", "सिंह", "कन्या", "तुला", "वृश्चिक", "धनु", "मकर", "कुंभ", "मीन"];
  const RASHI_E = ["Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo", "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces"];
  const NAKH = ["अश्विनी", "भरणी", "कृत्तिका", "रोहिणी", "मृगशिरा", "आर्द्रा", "पुनर्वसु", "पुष्य", "आश्लेषा", "मघा", "पूर्वा फाल्गुनी", "उत्तरा फाल्गुनी", "हस्त", "चित्रा", "स्वाती", "विशाखा", "अनुराधा", "ज्येष्ठा", "मूल", "पूर्वाषाढ़ा", "उत्तराषाढ़ा", "श्रवण", "धनिष्ठा", "शतभिषा", "पूर्वा भाद्रपद", "उत्तरा भाद्रपद", "रेवती"];
  const NAKE = ["Ashwini", "Bharani", "Krittika", "Rohini", "Mrigashira", "Ardra", "Punarvasu", "Pushya", "Ashlesha", "Magha", "Purva Phalguni", "Uttara Phalguni", "Hasta", "Chitra", "Swati", "Vishakha", "Anuradha", "Jyeshtha", "Mula", "Purva Ashadha", "Uttara Ashadha", "Shravana", "Dhanishtha", "Shatabhisha", "Purva Bhadrapada", "Uttara Bhadrapada", "Revati"];
  const PNH = { Sun: "सूर्य", Moon: "चंद्र", Mars: "मंगल", Mercury: "बुध", Jupiter: "गुरु", Venus: "शुक्र", Saturn: "शनि", Rahu: "राहु", Ketu: "केतु" };
  // Hindi values from JTCalc.ashtakoot → English
  const VAL_E = { "ब्राह्मण": "Brahmin", "क्षत्रिय": "Kshatriya", "वैश्य": "Vaishya", "शूद्र": "Shudra", "चतुष्पद": "Chatushpad (four-legged)", "मानव": "Manav (human)", "जलचर": "Jalachar (water)", "वनचर": "Vanachar (wild)", "कीट": "Keet (insect)", "अश्व": "Horse", "गज": "Elephant", "मेष (बकरा)": "Goat", "सर्प": "Serpent", "श्वान": "Dog", "मार्जार": "Cat", "मूषक": "Rat", "गौ": "Cow", "महिष": "Buffalo", "व्याघ्र": "Tiger", "मृग": "Deer", "वानर": "Monkey", "नकुल": "Mongoose", "सिंह": "Lion", "देव": "Deva", "मनुष्य": "Manushya", "राक्षस": "Rakshasa", "आदि": "Adi", "मध्य": "Madhya", "अंत्य": "Antya" };
  const KOOTA = { "वर्ण": ["Varna", "कर्म और अहं का तालमेल", "work and ego balance"], "वश्य": ["Vashya", "आपसी आकर्षण और प्रभाव", "mutual attraction and influence"], "तारा": ["Tara", "भाग्य और स्वास्थ्य का साथ", "luck and wellbeing together"], "योनि": ["Yoni", "स्वभाव और शारीरिक अनुकूलता", "nature and physical compatibility"], "ग्रह मैत्री": ["Graha Maitri", "सोच और मानसिक मेल", "thinking and mental match"], "गण": ["Gana", "स्वभाव और व्यवहार", "temperament and behaviour"], "भकूट": ["Bhakoot", "प्रेम, परिवार और समृद्धि", "love, family and prosperity"], "नाड़ी": ["Nadi", "स्वास्थ्य और संतान", "health and children"] };

  function build(o) {
    const hi = o.lang !== "en", L = (h, e) => (hi ? h : e);
    const R = window.JTKPReport, C = window.JTCalc, paid = !!o.paid, now = new Date();
    const mk = (p, g) => R.build(Object.assign({}, p, { gender: g, status: "single", paid: true, lang: o.lang, focus: "vivah" }));
    const B = mk(o.boy, "m"), G = mk(o.girl, "f");
    const bn = esc(o.boy.name), gn = esc(o.girl.name);
    const sn = (s) => (hi ? RASHI : RASHI_E)[s - 1], nk = (n) => (hi ? NAKH : NAKE)[n - 1], pn = (p) => (hi ? PNH[p] : p);
    const num = (n) => String(n).replace(".5", "½");
    const ist = (t) => new Date(t + 5.5 * 3600e3);
    const dmy = (t) => { const d = ist(t); return `${d.getUTCDate()} ${(hi ? MONH : MONE)[d.getUTCMonth()]} ${d.getUTCFullYear()}`; };
    const my = (d) => { const x = ist(d.getTime()); return `${(hi ? MONH : MONE)[x.getUTCMonth()]} ${x.getUTCFullYear()}`; };
    const hm = (t) => { const d = ist(t + 30000); let H = d.getUTCHours(); const M = d.getUTCMinutes(), ap = H >= 12 ? "PM" : "AM"; H = H % 12 || 12; return `${H}:${String(M).padStart(2, "0")} ${ap}`; };
    const tbl = (head, rows, cls) => `<table class="t ${cls || ""}"><thead><tr>${head.map((h) => `<th>${h}</th>`).join("")}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((x) => `<td>${x}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
    const noteBox = (t, b, red) => `<div class="nb${red ? " red" : ""}">${t ? `<b class="nt">${t}</b>` : ""}${b}</div>`;
    const sumBox = (l, t) => `<div class="sum"><b>${l}:</b> ${t}</div>`;
    const ST = { ok: ["✓", "st-ok"], care: ["!", "st-care"], bad: ["✗", "st-bad"] };
    const mark = (k) => `<span class="st ${ST[k][1]}">${ST[k][0]}</span>`;
    const CH = [];
    const add = (t, h, tag) => CH.push([t, h, tag || ""]);

    // ================= guna milan =================
    const A = C.ashtakoot(B.moon, G.moon);
    const val = (v) => (hi ? v : VAL_E[v] || (NAKH.includes(v) ? NAKE[NAKH.indexOf(v)] : RASHI.includes(v) ? RASHI_E[RASHI.indexOf(v)] : Object.keys(PNH).find((k) => PNH[k] === v) || v));
    const tot = A.total;
    const vd = tot >= 32 ? L("उत्तम", "Excellent") : tot >= 25 ? L("बहुत अच्छा", "Very good") : tot >= 18 ? L("मध्यम — विवाह योग्य माना जाता है", "Average — considered fit for marriage") : L("कमज़ोर — 18 से कम", "Weak — below 18");
    const nadiK = A.K[7], bhakK = A.K[6], ganaK = A.K[5];
    const NOTE_E = (n) => n.startsWith("नाड़ी दोष है, पर दोनों की राशि एक") ? "Nadi dosha is present, but both have the same Moon sign with different nakshatras — the texts treat this as a cancellation (parihar) of Nadi dosha."
      : n.startsWith("नाड़ी दोष है, पर नक्षत्र एक और राशि") ? "Nadi dosha is present, but the nakshatra is the same and the Moon signs differ — this is treated as a cancellation."
        : n.startsWith("नाड़ी दोष है, पर नक्षत्र एक होते") ? "Nadi dosha is present, but with the same nakshatra the padas differ — this is treated as a partial cancellation."
          : n.startsWith("नाड़ी दोष (0/8)") ? "Nadi dosha (0/8) is present. Tradition takes it seriously — get the full charts matched and take an expert’s advice."
            : n.startsWith("भकूट दोष है, पर") ? "Bhakoot dosha is present, but the lords of both Moon signs are the same or friends — this is treated as a cancellation of Bhakoot dosha."
              : n.startsWith("भकूट दोष (") ? `Bhakoot dosha (${(n.match(/\((\d-\d+)\)/) || [])[1] || ""}) is present — matters of family and money need understanding.`
                : n.startsWith("गण दोष") ? "Gana dosha is present — the difference in temperament calls for patience and talk." : n;
    const notes = A.notes.map((n) => (hi ? n : NOTE_E(n)));
    const nadiPar = nadiK.s === 0 && !A.notes.some((n) => n.startsWith("नाड़ी दोष (0/8)"));
    const bhakPar = bhakK.s === 0 && A.notes.some((n) => n.startsWith("भकूट दोष है, पर"));
    const KM = (k) => KOOTA[k] || [k, "", ""];
    const gunaRows = A.K.map((x) => [`<b>${hi ? x.k : KM(x.k)[0]}</b><br><small>${hi ? KM(x.k)[1] : KM(x.k)[2]}</small>`, val(x.b), val(x.g), `<b>${num(x.s)}</b> / ${x.max}`]);
    gunaRows.push([`<b>${L("कुल", "Total")}</b>`, "", "", `<b>${num(tot)}</b> / 36`]);

    // ================= manglik =================
    const MLV = { none: L("मांगलिक नहीं", "Not manglik"), mild: L("आंशिक मांगलिक (कम प्रभाव)", "Partly manglik (mild)"), full: L("मांगलिक", "Manglik") };
    const satBal = (X, c) => [1, 4, 7, 8, 12].includes(X.rh.Saturn) || [1, 4, 7, 8, 12].includes(((c.planets.Saturn.sign - c.planets.Moon.sign + 12) % 12) + 1);
    const bm = B.manglik.level, gm = G.manglik.level;
    let mangK, mangTxt;
    if (bm === "none" && gm === "none") { mangK = "ok"; mangTxt = L("दोनों में से कोई मांगलिक नहीं है — मंगल दोष का प्रश्न नहीं बनता।", "Neither of the two is manglik — the question of Mangal dosha does not arise."); }
    else if (bm !== "none" && gm !== "none") { mangK = "ok"; mangTxt = L("दोनों की कुण्डली में मंगल दोष है — परंपरा में इसे <b>दोष का साम्य (बराबरी)</b> माना जाता है, यानी दोष एक-दूसरे को संतुलित करते हैं।", "Both charts have Mangal dosha — tradition treats this as <b>balanced (samya)</b>: the doshas offset each other."); }
    else {
      const who = bm !== "none" ? B : G, oth = bm !== "none" ? G : B, whoN = bm !== "none" ? bn : gn, othN = bm !== "none" ? gn : bn, lvl = bm !== "none" ? bm : gm;
      const sb = satBal(oth.X, oth.c), can = who.manglik.cancel.length;
      mangK = lvl === "mild" || can || sb ? "care" : "bad";
      mangTxt = L(`केवल <b>${whoN}</b> की कुण्डली में मंगल दोष है (${MLV[lvl]})।`, `Only <b>${whoN}</b>’s chart has Mangal dosha (${MLV[lvl]}).`)
        + (can ? L(` उनकी कुण्डली में दोष को कम करने वाले ${can} कारण हैं (विवरण आगे उनके भाग में)।`, ` Their chart has ${can} factor(s) that reduce the dosha (details in their part below).`) : "")
        + (sb ? L(` ${othN} की कुण्डली में शनि लग्न या चंद्र से 1, 4, 7, 8 या 12वें खाने में है — परंपरा में इसे दोष का संतुलन माना जाता है।`, ` In ${othN}’s chart Saturn is in house 1, 4, 7, 8 or 12 from the ascendant or Moon — tradition counts this as balancing the dosha.`) : "")
        + (mangK === "bad" ? L(" दोष का कोई संतुलन नहीं मिला — विवाह का निर्णय लेने से पहले व्यक्तिगत परामर्श ज़रूर लें।", " No balancing factor was found — take a personal consultation before deciding.") : L(" इसलिए दोष का प्रभाव कम माना जाएगा; सामान्य उपाय (मंगलवार को हनुमान जी की पूजा) पर्याप्त है।", " So the effect is considered reduced; simple remedies (Hanuman puja on Tuesdays) are enough."));
    }

    // ================= marriage promise + common periods =================
    const PK = { good: "ok", mixed: "ok", mid: "care", weak: "care" };
    const PL = { good: L("प्रबल", "strong"), mixed: L("है, कुछ बाधा के साथ", "present, with some obstacles"), mid: L("सामान्य", "moderate"), weak: L("अधिक प्रयास से", "needs more effort") };
    const promK = PK[B.jm.k] === "ok" && PK[G.jm.k] === "ok" ? "ok" : "care";
    const ov = [];
    (B.marAll || []).forEach((x) => (G.marAll || []).forEach((y) => {
      const s = Math.max(x.s, y.s, now), e = Math.min(x.e, y.e);
      if (e - s >= 60 * 864e5 && x.sc >= 1.5 && y.sc >= 1.5) ov.push({ s: new Date(s), e: new Date(e), sc: x.sc + y.sc, x, y });
    }));
    const ovTop = ov.sort((a, b) => b.sc - a.sc).slice(0, 3).sort((a, b) => a.s - b.s);
    const ovK = ovTop.length ? "ok" : "care";

    // ================= personal muhurat =================
    const DATA = ((window.JT_VIVAH_MUHURAT || {})[2027] || []).filter((d) => d.r > now.getTime());
    const fromM = (s, n) => ((s - n + 12) % 12) + 1;
    const tara = (n, b) => { const t = (((n - b + 27) % 27) + 1) % 9; return t === 0 ? 9 : t; };
    const chOK = (m, nat) => ![4, 8, 12].includes(fromM(m, nat));
    const taOK = (n, nat) => ![3, 5, 7].includes(tara(n, nat));
    const guru = (j) => { const h = fromM(j, G.moon.sign); return [2, 5, 7, 9, 11].includes(h) ? "ok" : [1, 3, 6, 10].includes(h) ? "care" : "bad"; };
    const surya = (s) => { const h = fromM(s, B.moon.sign); return [3, 6, 10, 11].includes(h) ? "ok" : [1, 2, 5, 7, 9].includes(h) ? "care" : "bad"; };
    const mu = [];
    DATA.forEach((d) => {
      const segs = d.sg.filter((x) => x.m.every((m) => chOK(m, B.moon.sign) && chOK(m, G.moon.sign)) && x.n.every((n) => taOK(n, B.moon.nak) && taOK(n, G.moon.nak)));
      if (segs.length) mu.push({ d, segs, g: guru(d.j), s: surya(d.su) });
    });
    const muGood = mu.filter((x) => x.g === "ok" && x.s === "ok"), muAll = mu;
    const GBL = { ok: L("शुभ", "good"), care: L("पूजा सहित", "with puja"), bad: L("कमज़ोर — पूजा आवश्यक", "weak — puja needed") };
    const muRow = (x) => { const day = ist(x.d.r); return [`<b>${dmy(x.d.r)}</b><br><small>${(hi ? VARH : VARE)[day.getUTCDay()]}</small>`, x.segs.map((s) => `${hm(s.s)} – ${hm(s.e)}${ist(s.e).getUTCDate() !== ist(s.s).getUTCDate() ? L(" (अगली सुबह)", " (next morning)") : ""}`).join("<br>"), [...new Set(x.segs.flatMap((s) => s.n))].map(nk).join(", "), `${mark(x.g)} ${GBL[x.g]}`, `${mark(x.s)} ${GBL[x.s]}`]; };
    const season = muAll.filter((x) => ist(x.d.r).getUTCMonth() <= 5);
    const later = muAll.filter((x) => ist(x.d.r).getUTCMonth() > 5);
    const gNow = DATA.length ? guru(DATA[0].j) : "ok", sNow = "";
    void sNow;

    // ================= overall =================
    const gunK = tot >= 25 ? "ok" : tot >= 18 ? "care" : "bad";
    const nadiKk = nadiK.s === 8 ? "ok" : nadiPar ? "care" : "bad";
    const bhakKk = bhakK.s === 7 ? "ok" : bhakPar ? "care" : "care";
    const items = [
      [L("गुण मिलान", "Guna milan"), gunK, `${num(tot)}/36 — ${vd}`],
      [L("नाड़ी", "Nadi"), nadiKk, nadiK.s === 8 ? L("दोष नहीं", "no dosha") : nadiPar ? L("दोष है, पर परिहार मिलता है", "dosha present, but cancelled") : L("नाड़ी दोष — गंभीर विचार ज़रूरी", "Nadi dosha — needs serious thought")],
      [L("भकूट", "Bhakoot"), bhakKk, bhakK.s === 7 ? L("दोष नहीं", "no dosha") : bhakPar ? L("दोष है, पर परिहार मिलता है", "dosha present, but cancelled") : L("भकूट दोष — समझदारी चाहिए", "Bhakoot dosha — needs understanding")],
      [L("मंगल दोष", "Mangal dosha"), mangK, `${bn}: ${MLV[bm]} · ${gn}: ${MLV[gm]}`],
      [L("दोनों की कुण्डली में विवाह का वादा", "Promise of marriage in both charts"), promK, `${bn}: ${PL[B.jm.k]} · ${gn}: ${PL[G.jm.k]}`],
      [L("दोनों के अनुकूल समय (दशा)", "A common favourable period (dasha)"), ovK, ovTop.length ? `${my(ovTop[0].s)} – ${my(ovTop[0].e)}${ovTop.length > 1 ? L(` और ${ovTop.length - 1} अन्य`, ` and ${ovTop.length - 1} more`) : ""}` : L("अगले वर्षों में साझा प्रबल समय कम", "few strong shared periods in the next years")],
      [L("2027 में आप दोनों के लिए मुहूर्त", "Muhurats in 2027 that suit you both"), muAll.length ? "ok" : "care", L(`${muAll.length} दिन (${muGood.length} पूरी तरह शुभ)`, `${muAll.length} days (${muGood.length} fully favourable)`)]];
    const nBad = items.filter((x) => x[1] === "bad").length, nCare = items.filter((x) => x[1] === "care").length;
    const overall = nBad ? ["bad", L("गंभीर विचार और व्यक्तिगत परामर्श ज़रूरी", "Needs serious thought and a personal consultation")] : nCare <= 1 ? ["ok", L("अनुकूल मिलान", "A favourable match")] : ["care", L("कुछ सावधानियों के साथ अनुकूल", "Favourable, with some care")];
    const overTxt = overall[0] === "ok" ? L("गुण, दोष, दोनों की दशा और मुहूर्त — सभी मुख्य कसौटियों पर यह मिलान अच्छा है।", "On all the main tests — gunas, doshas, both dashas and muhurat — this match looks good.")
      : overall[0] === "care" ? L("मिलान ठीक है, पर नीचे ! चिह्न वाली बातों पर ध्यान दें। हर बिंदु का कारण और उपाय आगे के भागों में दिया है।", "The match is fine, but pay attention to the points marked ! below. The reason and remedy for each is given in the later parts.")
        : L("एक या अधिक मुख्य कसौटी (✗) पर मिलान कमज़ोर है। इसका अर्थ ‘विवाह नहीं हो सकता’ नहीं है — पर निर्णय से पहले दोनों परिवार व्यक्तिगत परामर्श लें।", "On one or more main tests (✗) the match is weak. This does not mean ‘the marriage cannot happen’ — but both families should take a personal consultation before deciding.");

    // ================= chapters =================
    add(L("सारांश — एक नज़र में", "Summary at a glance"), `
      <div class="pair"><div><p class="pl">${L("वर", "Groom")}</p><p class="pn">${bn}</p><p>${B.dobTxt} · ${B.tobTxt}<br>${esc(B.place)}</p><p>${L("लग्न", "Ascendant")} <b>${sn(B.lag)}</b> · ${L("चंद्र", "Moon")} <b>${sn(B.moon.sign)}</b> · ${L("नक्षत्र", "Nakshatra")} <b>${nk(B.moon.nak)}</b> (${L("चरण", "pada")} ${B.moon.pada})</p></div>
      <div><p class="pl">${L("वधू", "Bride")}</p><p class="pn">${gn}</p><p>${G.dobTxt} · ${G.tobTxt}<br>${esc(G.place)}</p><p>${L("लग्न", "Ascendant")} <b>${sn(G.lag)}</b> · ${L("चंद्र", "Moon")} <b>${sn(G.moon.sign)}</b> · ${L("नक्षत्र", "Nakshatra")} <b>${nk(G.moon.nak)}</b> (${L("चरण", "pada")} ${G.moon.pada})</p></div></div>
      <div class="score"><b>${num(tot)}</b><span>/ 36 ${L("गुण", "gunas")}</span></div>
      ${tbl([L("कसौटी", "Test"), "", L("परिणाम", "Result")], items.map((x) => [x[0], mark(x[1]), x[2]]))}
      ${sumBox(`${mark(overall[0])} ${overall[1]}`, overTxt)}
      <p class="sm">${L("✓ = अनुकूल · ! = ध्यान दें / उपाय से ठीक · ✗ = गंभीर विचार ज़रूरी", "✓ = favourable · ! = pay attention / fixable with remedies · ✗ = needs serious thought")}</p>`, L("मिलान", "Match"));

    if (!paid) {
      add(L("पूरी रिपोर्ट में आगे क्या है", "What the full report contains"), `<ul>
        <li>${L("अष्टकूट गुण मिलान — आठों कूट की पूरी सारणी, हर दोष का अर्थ और शास्त्रीय परिहार", "Ashtakoot guna milan — the full table of all eight kootas, what each dosha means and its classical cancellations")}</li>
        <li>${L("दोनों की मंगल दोष जाँच — लग्न, चंद्र और शुक्र से; दोष कम करने वाले कारण और संतुलन", "Mangal dosha check for both — from the ascendant, Moon and Venus; reducing factors and balance")}</li>
        <li>${L("दोनों की कुण्डली में विवाह का वादा, जीवनसाथी का स्वरूप और गृहस्थी (के.पी. पद्धति)", "The promise of marriage, the nature of the partner and home life in both charts (KP method)")}</li>
        <li>${L("दोनों के लिए साझा अनुकूल दशा-समय", "Common favourable dasha periods for both")}</li>
        <li>${L("2027 के विवाह मुहूर्त जो <b>आप दोनों की कुण्डली</b> के अनुसार शुभ हैं — चंद्र बल, तारा बल, गुरु बल (वधू) और सूर्य बल (वर) सहित", "2027 wedding muhurats that suit <b>both your charts</b> — with Chandra bal, Tara bal, Guru bal (bride) and Surya bal (groom)")}</li>
        <li>${L("सरल उपाय और PDF डाउनलोड", "Simple remedies and a PDF download")}</li></ul>`);
      return wrap();
    }

    add(L("अष्टकूट गुण मिलान", "Ashtakoot guna milan"), `
      <p>${L("गुण मिलान वर और वधू के <b>जन्म के चंद्रमा</b> (राशि और नक्षत्र) से होता है। आठ कूटों के कुल 36 गुण होते हैं; परंपरा में 18 से अधिक गुण विवाह योग्य माने जाते हैं।", "Guna milan is done from the <b>birth Moon</b> (sign and nakshatra) of the groom and the bride. The eight kootas carry 36 gunas in all; tradition considers more than 18 fit for marriage.")}</p>
      ${tbl([L("कूट", "Koota"), `${L("वर", "Groom")} — ${bn}`, `${L("वधू", "Bride")} — ${gn}`, L("गुण", "Gunas")], gunaRows)}
      ${sumBox(L("परिणाम", "Result"), `${num(tot)}/36 — ${vd}.`)}
      ${notes.length ? `<h3>${L("दोष और उनका परिहार", "Doshas and their cancellation")}</h3><ul>${notes.map((n) => `<li>${n}</li>`).join("")}</ul>` : `<p>${L("नाड़ी, भकूट और गण — तीनों बड़े कूटों में कोई दोष नहीं है।", "There is no dosha in any of the three big kootas — Nadi, Bhakoot and Gana.")}</p>`}
      ${noteBox(L("गुण मिलान की सीमा", "The limit of guna milan"), `<p>${L("गुण मिलान केवल चंद्रमा पर आधारित है — यह मन और स्वभाव का मेल बताता है, पूरी कुण्डली का नहीं। इसलिए इस रिपोर्ट में आगे दोनों की <b>पूरी कुण्डली</b> से विवाह का वादा, मंगल दोष और दशा भी देखी गई है। कम गुण पर भी कुण्डली अच्छी हो तो विवाह सफल होते हैं, और अधिक गुण अकेले सफलता की गारंटी नहीं हैं।", "Guna milan rests only on the Moon — it shows the match of mind and temperament, not of the whole chart. So this report also looks at the promise of marriage, Mangal dosha and dasha from both <b>full charts</b>. Marriages with fewer gunas succeed when the charts are good, and high gunas alone are no guarantee.")}</p>`)}`, L("मिलान", "Match"));

    add(L("मंगल दोष — दोनों की जाँच", "Mangal dosha — both checked"), `
      ${tbl([L("", ""), L("लग्न से", "From ascendant"), L("चंद्र से", "From Moon"), L("शुक्र से", "From Venus"), L("निष्कर्ष", "Conclusion")], [[`<b>${bn}</b>`, ...["lagna", "moon", "venus"].map((k) => `${B.manglik.from[k]}${B.manglik.flags[k] ? " ●" : ""}`), MLV[bm]], [`<b>${gn}</b>`, ...["lagna", "moon", "venus"].map((k) => `${G.manglik.from[k]}${G.manglik.flags[k] ? " ●" : ""}`), MLV[gm]]])}
      <p class="sm">${L("संख्या = मंगल किस खाने में है; ● = वह खाना 1, 4, 7, 8 या 12 है (दोष का स्थान)।", "Number = the house Mars is in; ● = that house is 1, 4, 7, 8 or 12 (a dosha position).")}</p>
      ${sumBox(`${mark(mangK)} ${L("मिलान में", "In the match")}`, mangTxt)}
      <p>${L("हर व्यक्ति के मंगल दोष का विस्तार (दोष कम करने वाले कारण सहित) आगे उनके अपने भाग में है।", "Each person’s Mangal dosha in detail (with reducing factors) is in their own part below.")}</p>`, L("मिलान", "Match"));

    const ovTL = ovTop.map((x) => `<div class="ti"><p class="tt">${my(x.s)} – ${my(x.e)}</p><p>${bn}: ${pn(x.x.m)}–${pn(x.x.a)} ${L("अंतर्दशा", "bhukti")} · ${gn}: ${pn(x.y.m)}–${pn(x.y.a)} ${L("अंतर्दशा", "bhukti")}</p></div>`).join("");
    add(L("दोनों के लिए अनुकूल समय", "Favourable time for both"), `
      <p>${L("विवाह उस समय सबसे सहज होता है जब <b>दोनों</b> की दशा विवाह के भावों (2, 7, 11) को सक्रिय करे। नीचे वे समय हैं जब दोनों की अंतर्दशाएँ एक साथ अनुकूल हैं:", "Marriage comes most easily when the dashas of <b>both</b> activate the houses of marriage (2, 7, 11). Below are the times when both bhuktis are favourable together:")}</p>
      ${ovTop.length ? `<div class="tl">${ovTL}</div>` : `<p>${L("अगले कुछ वर्षों में ऐसा कोई लंबा साझा समय नहीं मिला जब दोनों की दशा एक साथ प्रबल हो। इसका अर्थ यह नहीं कि विवाह नहीं होगा — बस मुहूर्त का चयन और भी ध्यान से करें।", "No long shared period was found in the next few years when both dashas are strong together. This does not mean the marriage will not happen — just choose the muhurat with extra care.")}</p>`}
      <p class="sm">${L("हर व्यक्ति के अपने विवाह-समय का विस्तार उनके भाग में है।", "Each person’s own marriage timing is detailed in their part.")}</p>`, L("मिलान", "Match"));

    add(L("आपके लिए विवाह मुहूर्त 2027", "Your wedding muhurats 2027"), `
      <p>${L("सामान्य मुहूर्त-सूची सबके लिए एक होती है। यहाँ हमने 2027 के सभी शुद्ध विवाह मुहूर्तों (शुभ नक्षत्र, तिथि, योग; गुरु-शुक्र अस्त, खरमास और चातुर्मास छोड़कर) में से केवल वे चुने हैं जो <b>आप दोनों की कुण्डली</b> के अनुसार भी ठीक हैं:", "A general muhurat list is the same for everyone. Here we took all the clean wedding muhurats of 2027 (good nakshatra, tithi and yoga; leaving out Jupiter/Venus combustion, Kharmas and Chaturmas) and kept only those that also suit <b>both your charts</b>:")}</p>
      <ul><li>${L("<b>चंद्र बल</b> — उस समय चंद्रमा दोनों की चंद्र राशि से 4, 8, 12वें में न हो", "<b>Chandra bal</b> — the Moon is not in the 4th, 8th or 12th from either person’s Moon sign")}</li>
      <li>${L("<b>तारा बल</b> — उस दिन का नक्षत्र दोनों के जन्म नक्षत्र से विपत, प्रत्यरि या वध तारा (3, 5, 7) न हो", "<b>Tara bal</b> — the day’s nakshatra is not the 3rd, 5th or 7th tara (Vipat, Pratyari, Vadha) from either birth nakshatra")}</li>
      <li>${L("<b>गुरु बल</b> (वधू के लिए) और <b>सूर्य बल</b> (वर के लिए) — तालिका में दिखाया है; ‘पूजा सहित’ का अर्थ है कि परंपरा में उस दिन गुरु या सूर्य की पूजा करके विवाह किया जाता है", "<b>Guru bal</b> (for the bride) and <b>Surya bal</b> (for the groom) — shown in the table; ‘with puja’ means tradition holds the wedding that day after a Jupiter or Sun puja")}</li></ul>
      ${gNow === "bad" ? noteBox("", `<p>${L(`इस वर्ष के आरंभ में गुरु ${gn} की चंद्र राशि से 4, 8 या 12वें में है — इसलिए गुरु बल कमज़ोर है। परंपरा में ऐसे में विवाह से पहले <b>गुरु पूजा / पीली वस्तुओं का दान</b> किया जाता है।`, `At the start of this year Jupiter is in the 4th, 8th or 12th from ${gn}’s Moon sign — so Guru bal is weak. Tradition then does a <b>Jupiter puja / gift of yellow items</b> before the wedding.`)}</p>`) : ""}
      <h3>${L("शादी का मुख्य सीज़न: जनवरी – जून 2027", "Main wedding season: January – June 2027")}</h3>
      ${season.length ? tbl([L("तिथि", "Date"), L("मुहूर्त का समय", "Muhurat time"), L("नक्षत्र", "Nakshatra"), L("गुरु बल (वधू)", "Guru bal (bride)"), L("सूर्य बल (वर)", "Surya bal (groom)")], season.map(muRow), "sm2") : `<p>${L("इस अवधि में आप दोनों के लिए चंद्र और तारा बल वाला कोई मुहूर्त नहीं मिला।", "No muhurat with Chandra and Tara bal for both of you was found in this period.")}</p>`}
      ${later.length ? `<h3>${L("देवउठनी के बाद: नवम्बर – दिसम्बर 2027", "After Devuthani: November – December 2027")}</h3>${tbl([L("तिथि", "Date"), L("मुहूर्त का समय", "Muhurat time"), L("नक्षत्र", "Nakshatra"), L("गुरु बल (वधू)", "Guru bal (bride)"), L("सूर्य बल (वर)", "Surya bal (groom)")], later.map(muRow), "sm2")}` : ""}
      ${noteBox(L("ध्यान दें", "Please note"), `<ul><li>${L("समय लखनऊ के सूर्योदय के अनुसार है; दूसरे शहरों में कुछ मिनट का अंतर हो सकता है।", "Times are for Lucknow sunrise; other cities may differ by a few minutes.")}</li><li>${L("अंतिम मुहूर्त तय करने से पहले फेरों के लिए शुभ लग्न (गोधूलि या स्थिर लग्न) अपने पंडित जी से ज़रूर निकलवाएँ।", "Before fixing the final muhurat, have your pandit set the exact lagna for the pheras (Godhuli or a fixed ascendant).")}</li></ul>`)}`, L("मुहूर्त", "Muhurat"));

    const person = (P, role, name) => P.chapters.map((x) => [`${x[0]} — ${name}`, `<p class="sm">${L(`इस भाग में “आप” का अर्थ ${role} <b>${name}</b> से है।`, `In this part “you” means the ${role} <b>${name}</b>.`)}</p>${x[1]}`, role]);
    person(B, L("वर", "groom"), bn).forEach((x) => CH.push(x));
    person(G, L("वधू", "bride"), gn).forEach((x) => CH.push(x));

    const rem = [];
    if (nadiK.s === 0) rem.push(L("नाड़ी दोष के लिए परंपरा में <b>महामृत्युंजय मंत्र का जाप</b> और विवाह से पहले गौदान या अन्न-दान बताया गया है।", "For Nadi dosha, tradition advises <b>chanting the Mahamrityunjaya mantra</b> and a gift of food (or a cow) before the wedding."));
    if (bhakK.s === 0) rem.push(L("भकूट दोष के लिए दोनों राशियों के स्वामी ग्रहों की पूजा और पैसों के फ़ैसले साथ बैठकर लेने की आदत।", "For Bhakoot dosha, worship of the lords of both Moon signs and a habit of taking money decisions together."));
    if (bm !== "none" || gm !== "none") rem.push(L("मंगल दोष के लिए मंगलवार को हनुमान चालीसा और लाल मसूर का दान। ‘कुंभ विवाह’ जैसे उपाय केवल तब, जब परिवार की आस्था हो — यह अनिवार्य नहीं है।", "For Mangal dosha, the Hanuman Chalisa on Tuesdays and a gift of red lentils. Rituals like ‘Kumbh vivah’ only if the family believes in them — they are not compulsory."));
    if (gNow !== "ok") rem.push(L("गुरु बल कमज़ोर हो तो विवाह से पहले गुरुवार को गुरु पूजा और पीली वस्तुओं (चने की दाल, हल्दी) का दान।", "If Guru bal is weak, a Jupiter puja on Thursday before the wedding and a gift of yellow items (chana dal, turmeric)."));
    rem.push(L("विवाह के बाद हर शुक्रवार को साथ में थोड़ा समय और घर में स्वच्छता-सुगंध — शुक्र (दाम्पत्य सुख) प्रसन्न रहता है।", "After marriage, a little time together every Friday and a clean, fragrant home — Venus (married happiness) stays pleased."));
    add(L("उपाय और अंतिम सलाह", "Remedies and final advice"), `
      <ol>${rem.map((x) => `<li>${x}</li>`).join("")}</ol>
      ${noteBox(L("हमारी ईमानदार राय", "Our honest view"), `<p>${L("ज्योतिष दिशा दिखाता है, फ़ैसला नहीं करता। आपसी समझ, सम्मान, स्वास्थ्य और दोनों परिवारों का साथ — विवाह की सफलता में इनका स्थान सबसे ऊपर है। इस रिपोर्ट को उसी के साथ पढ़ें।", "Astrology shows the way; it does not decide. Mutual understanding, respect, health and the support of both families come first in a successful marriage. Read this report alongside them.")}</p><p>${(o.brand && o.brand.name ? L("किसी बिंदु पर प्रश्न हो तो " + esc(o.brand.name) + (o.brand.phone ? " (" + esc(o.brand.phone) + ")" : "") + " से संपर्क करें।", "For any question, contact " + esc(o.brand.name) + (o.brand.phone ? " (" + esc(o.brand.phone) + ")" : "") + ".") : L("किसी बिंदु पर प्रश्न हो तो WhatsApp +91 92364 91389 पर अपना रिपोर्ट क्रमांक भेजें।", "For any question, send your report number on WhatsApp +91 92364 91389."))}</p>`)}`);

    return wrap();

    function wrap() {
      // o.brand = { name, phone, city, credit } prints the report under a marriage bureau's own name;
      // o.short keeps only the summary, ashtakoot, Mangal dosha and remedies (a 3–4 page "milan patra").
      const BR = o.brand && o.brand.name ? o.brand : null, BN = BR ? esc(BR.name) : "", BP = BR && BR.phone ? esc(BR.phone) : "";
      if (o.short) { const keep = [L("सारांश — एक नज़र में", "Summary at a glance"), L("अष्टकूट गुण मिलान", "Ashtakoot guna milan"), L("मंगल दोष — दोनों की जाँच", "Mangal dosha — both checked"), L("उपाय और अंतिम सलाह", "Remedies and final advice")]; for (let i = CH.length - 1; i >= 0; i--) if (keep.indexOf(CH[i][0]) < 0) CH.splice(i, 1); }
      const title = o.short ? L("कुण्डली मिलान पत्र", "Kundali Milan Patra") : L("विवाह मिलान रिपोर्ट", "Marriage Match Report");
      const ftr = `${BR ? String(BR.name).replace(/["\\\n]/g, "") : "Jyotish Tark"}  ·  ${o.short ? "Kundali Milan" : "Marriage Match Report"}  ·  ${String(o.boy.name || "").replace(/["\\\n]/g, "")} & ${String(o.girl.name || "").replace(/["\\\n]/g, "")}`;
      const pgCss = `@page{@bottom-left{content:"${ftr}";font:500 8pt Mukta,sans-serif;color:#9A7B4F}@bottom-right{content:"${L("पृष्ठ", "Page")} " counter(page) " / " counter(pages);font:500 8pt Mukta,sans-serif;color:#9A7B4F}}@page:first{@bottom-left{content:none}@bottom-right{content:none}}`;
      const extra = `.cvc2{display:flex;gap:6mm;justify-content:center}.cvc2 .cvc{width:78mm}.pair{display:grid;grid-template-columns:1fr 1fr;gap:5mm;margin:2mm 0 4mm}.pair>div{border:1px solid #E5D3AE;border-top:3px solid #B8892B;background:#FFFBF4;padding:3mm 4mm}.pair p{margin:.6mm 0;text-align:left;font-size:9.6pt}.pair .pl{color:#B8892B;font-weight:700;font-size:8.6pt;letter-spacing:.06em}.pair .pn{font-family:'Tiro Devanagari Hindi',serif;font-size:15pt;color:#5A1414}.score{text-align:center;margin:3mm 0}.score b{font-family:'Tiro Devanagari Hindi',serif;font-size:36pt;color:#7A1F1F;font-weight:400}.score span{font-size:12pt;color:#7A5A3A;margin-left:2mm}.st{display:inline-flex;width:6mm;height:6mm;border-radius:50%;align-items:center;justify-content:center;font-weight:700;font-size:9pt}.st-ok{background:#DCFCE7;color:#14532D}.st-care{background:#FEF3C7;color:#7A4A06}.st-bad{background:#FEE2E2;color:#7F1D1D}.lock{border:1.5px dashed #B8892B;padding:4mm 5mm;margin:5mm 0;text-align:center;color:#5A1414}`;
      const numD = (n) => (hi ? String(n).replace(/\d/g, (d) => "०१२३४५६७८९"[d]) : String(n));
      const half = Math.ceil(CH.length / 2);
      const tocCol = (arr, off) => `<ol>${arr.map((x, i) => `<li><span>${numD(i + 1 + off)}</span>${x[0]}</li>`).join("")}</ol>`;
      const body = CH.map((x, i) => `<section class="ch"><p class="chn"><span>${L("भाग", "Part")} ${numD(i + 1)}</span>${x[2] ? `<i>${x[2]}</i>` : ""}</p><h2>${x[0]}</h2>${x[1]}</section>`).join("");
      const rno = o.orderId ? String(o.orderId) : "—";
      const out = `<!doctype html><html lang="${hi ? "hi" : "en"}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)} — ${bn} & ${gn} — ${BR ? BN : "Jyotish Tark"}</title>
<link href="https://fonts.googleapis.com/css2?family=Mukta:wght@400;500;600;700&family=Noto+Sans+Devanagari:wght@400;600;700&family=Tiro+Devanagari+Hindi&display=swap" rel="stylesheet">
<style>${R.CSS()}${extra}${pgCss}</style></head><body>
<section class="cover"><div class="cvt"><p>॥ श्री गणेशाय नमः ॥</p><b>${BR ? BN : L("ज्योतिष तर्क", "Jyotish Tark")}</b><small>${BR && BR.city ? esc(BR.city) + " · " : ""}${o.short ? L("कुण्डली मिलान · मंगल दोष", "Kundali milan · Mangal dosha") : L("कुण्डली मिलान · मंगल दोष · विवाह मुहूर्त", "Kundali milan · Mangal dosha · Wedding muhurat")}</small></div>
  <h1>${esc(title)}</h1>
  <p class="sub">${o.short ? L("अष्टकूट गुण मिलान, दोनों की मंगल दोष जाँच और उपाय", "Ashtakoot guna milan, Mangal dosha for both, and remedies") : paid ? L("गुण मिलान, दोनों की मंगल दोष जाँच, दोनों की कुण्डली में विवाह योग और आप दोनों के लिए 2027 के मुहूर्त", "Guna milan, Mangal dosha for both, marriage in both charts and 2027 muhurats chosen for you both") : L("नमूना — सारांश", "Preview — summary")}</p>
  <div class="cvc2"><div class="cvc">${B.d1}<p>${bn}</p></div><div class="cvc">${G.d1}<p>${gn}</p></div></div>
  <p class="nm">${bn} &nbsp;♥&nbsp; ${gn}</p>
  <table class="cvd"><tbody><tr><td>${L("गुण", "Gunas")}<b>${num(tot)} / 36</b></td><td>${L("मंगल दोष", "Mangal dosha")}<b>${mangK === "ok" ? L("संतुलित / नहीं", "balanced / none") : mangK === "care" ? L("कम प्रभाव", "reduced") : L("विचार ज़रूरी", "needs thought")}</b></td><td>${L("निष्कर्ष", "Verdict")}<b>${overall[1]}</b></td></tr></tbody></table>
  <p class="cft">${BR ? (BP ? BP + " · " : "") : "jyotishtark.in · WhatsApp +91 92364 91389 · "}${L("क्रमांक", "No.")} ${esc(rno)} · ${dmy(now.getTime())}</p>
</section>
${paid && !o.short ? `<section class="toc"><h2>${L("विषय-सूची", "Contents")}</h2><div class="tocg">${tocCol(CH.slice(0, half), 0)}${tocCol(CH.slice(half), half)}</div></section>` : ""}
${body}
${paid ? "" : `<div class="lock ch">${L("पूरी रिपोर्ट (लगभग 15–20 पृष्ठ) भुगतान के बाद तुरंत खुलती है और PDF में डाउनलोड होती है।", "The full report (about 15–20 pages) opens right after payment and downloads as a PDF.")}</div>`}
<section class="close">${BR ? "" : R.stamp(96)}<div><p><b>${BR ? BN : L("ज्योतिषी ज्ञानेंद्र सिंह तोमर · ज्योतिष तर्क, लखनऊ", "Astrologer Gyanendra Singh Tomar · Jyotish Tark, Lucknow")}</b><br>${BR ? (BP ? BP + " · " : "") + (BR.credit === false ? "" : L("गणना: ज्योतिष तर्क (jyotishtark.in)", "Calculation: Jyotish Tark (jyotishtark.in)") + " · ") : "jyotishtark.in · WhatsApp +91 92364 91389 · "}${L("तैयार", "Prepared")}: ${dmy(now.getTime())}</p>
<p class="sm">${L("यह रिपोर्ट ज्योतिषीय गणना पर आधारित पारंपरिक मार्गदर्शन है। यह किसी परिणाम की गारंटी नहीं है और चिकित्सा, कानूनी या वित्तीय सलाह का विकल्प नहीं है। राशि, नक्षत्र, गुण मिलान, मंगल दोष और मुहूर्त लाहिड़ी अयनांश से हैं (हमारी मुफ़्त कुंडली की तरह); जीवनसाथी और विवाह-समय के भाग के.पी. अयनांश से।", "This report is traditional guidance based on astrological calculation. It does not guarantee any outcome and is not a substitute for medical, legal or financial advice. The rashi chart, nakshatra, guna milan, Mangal dosha and muhurats use the Lahiri ayanamsa (as in our free kundali); the partner and marriage-timing parts use the KP ayanamsa.")}</p></div></section>
</body></html>`;
      return hi ? out : out.replace(/।/g, ".");
    }
  }
  return { build: (o) => { const h = build(o); return window.JTDesign ? window.JTDesign.apply(h, "maroon", "K") : h; } };
})();
