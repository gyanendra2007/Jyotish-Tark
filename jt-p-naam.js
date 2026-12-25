/* Jyotish Tark — ₹199 baby name report: nakshatra-pada letter, names with meanings, name number, namkaran muhurat */
(function () {
  "use strict";
  const S = window.JTStore, { C, $, esc } = S, host = $("#ps"), LIB = !!$("#shForm"); if (!host && !LIB) return;   // LIB: the page has its own form (jt-naam.js); here only the report
  const TITLE = "शिशु नाम रिपोर्ट", ORD = ["पहला", "दूसरा", "तीसरा", "चौथा"], VAR = ["रविवार", "सोमवार", "मंगलवार", "बुधवार", "गुरुवार", "शुक्रवार", "शनिवार"];
  const CH = { A: 1, I: 1, J: 1, Q: 1, Y: 1, B: 2, K: 2, R: 2, C: 3, G: 3, L: 3, S: 3, D: 4, M: 4, T: 4, E: 5, H: 5, N: 5, X: 5, U: 6, V: 6, W: 6, O: 7, Z: 7, F: 8, P: 8 };
  const red = (n) => { while (n > 9) n = String(n).split("").reduce((a, b) => a + +b, 0); return n; };
  const num = (en) => red(en.toUpperCase().replace(/[^A-Z]/g, "").split("").reduce((a, c) => a + CH[c], 0));
  // planet of each number, and natural friendship (Rahu read as Saturn, Ketu as Mars)
  const PL = { 1: "Sun", 2: "Moon", 3: "Jupiter", 4: "Saturn", 5: "Mercury", 6: "Venus", 7: "Mars", 8: "Saturn", 9: "Mars" };
  const FR = { Sun: ["Moon", "Mars", "Jupiter"], Moon: ["Sun", "Mercury"], Mars: ["Sun", "Moon", "Jupiter"], Mercury: ["Sun", "Venus"], Jupiter: ["Sun", "Moon", "Mars"], Venus: ["Mercury", "Saturn"], Saturn: ["Mercury", "Venus"] };
  const EN = { Sun: ["Venus", "Saturn"], Moon: [], Mars: ["Mercury"], Mercury: ["Moon"], Jupiter: ["Mercury", "Venus"], Venus: ["Sun", "Moon"], Saturn: ["Sun", "Moon", "Mars"] };
  const rel = (a, b) => (PL[a] === PL[b] || FR[PL[a]].includes(PL[b]) ? 2 : EN[PL[a]].includes(PL[b]) ? 0 : 1);
  // first letter → [consonant, vowel class]; ृ is read as "ि" (कृति = की), as in common practice
  const VOW = { "अ": "a", "आ": "a", "इ": "i", "ई": "i", "उ": "u", "ऊ": "u", "ए": "e", "ऐ": "e", "ओ": "o", "औ": "o" }, MAT = { "ा": "a", "ि": "i", "ी": "i", "ृ": "i", "ु": "u", "ू": "u", "े": "e", "ै": "e", "ो": "o", "ौ": "o" };
  function ak(s) { if (s[0] === "ऋ") return "र-i"; if (VOW[s[0]]) return "-" + VOW[s[0]]; return s[1] === "्" ? s[0] + "-x" : s[0] + "-" + (MAT[s[1]] || "a"); }
  const NATURE = ["तेज़, उत्साही और पहल करने वाला", "दृढ़, स्नेही और ज़िम्मेदार", "स्पष्टवादी, तेजस्वी और लगनशील", "कोमल, कलाप्रिय और सबका प्यारा", "जिज्ञासु, खोजी और चंचल", "बुद्धिमान, भावुक और गहरी सोच वाला", "सरल, आशावादी और दयालु", "पालन करने वाला, शांत और धार्मिक", "चतुर, सतर्क और समझदार", "स्वाभिमानी, परंपरा का सम्मान करने वाला", "हँसमुख, कलात्मक और मिलनसार", "भरोसेमंद, मददगार और स्थिर", "कुशल हाथों वाला, हाज़िरजवाब", "सुंदरता और रचना का प्रेमी", "स्वतंत्र, मधुर और व्यापार-बुद्धि वाला", "लक्ष्य पर टिका रहने वाला, महत्वाकांक्षी", "मित्रवत, अनुशासित और यात्रा-प्रिय", "साहसी, ज़िम्मेदार और तेज़ दिमाग़", "जड़ तक जाने वाला, जिज्ञासु और दृढ़", "आत्मविश्वासी, उदार और प्रभावशाली", "सत्यप्रिय, विनम्र और धैर्यवान", "अच्छा श्रोता, सीखने वाला और विनम्र", "लय-संगीत का प्रेमी, ऊर्जावान", "स्वतंत्र सोच वाला, शोधप्रिय", "गहरे विचारों वाला, आदर्शवादी", "शांत, संयमी और दानशील", "दयालु, कल्पनाशील और सबका ध्यान रखने वाला"];
  const LAGN = ["सक्रिय और निडर", "शांत और पक्के इरादे वाला", "बातूनी और जिज्ञासु", "भावुक और परिवार से जुड़ा", "आत्मविश्वासी और नेतृत्व वाला", "साफ़-सुथरा और बारीकी देखने वाला", "मिलनसार और संतुलित", "गहरा और दृढ़", "ख़ुशमिज़ाज और सीखने वाला", "मेहनती और धैर्यवान", "अलग सोच वाला और मददगार", "कल्पनाशील और दयालु"];
  const GM = [1, 9, 10, 18, 19, 27];

  function calc(o) {
    const ch = C.chart(o), m = C.moonInfo(ch.P), lag = ch.c.cusps[1].sign, letter = C.PADA[m.nak - 1][m.pada - 1], own = ak(letter), nk = C.PADA[m.nak - 1].map(ak), ri = m.sign - 1;
    const mul = red(+o.dob.slice(8)), bh = red(+o.dob.replace(/\D/g, "").split("").reduce((a, b) => a + +b, 0));
    const nakRashi = C.PADA[m.nak - 1].map((_, p) => Math.floor(((m.nak - 1) * 4 + p) / 9));
    const pool = [];
    [...new Set([ri].concat(nakRashi))].forEach((r) => ["b", "g"].forEach((g) => window.JT_BABY[r][g].split(";").forEach((x) => { const [h, e, mn] = x.split("|"); pool.push({ h, e, mn, g, r }); })));
    const want = o.gender === "female" ? ["g"] : o.gender === "male" ? ["b"] : ["b", "g"];
    const sur = (o.surname || "").replace(/[^A-Za-z]/g, "");
    const L = pool.filter((x) => want.includes(x.g)).map((x) => {
      const a = ak(x.h); x.tier = a === own ? 1 : nk.includes(a) ? 2 : x.r === ri ? 3 : 0; if (!x.tier) return null;
      x.n = num(x.e); x.full = sur ? num(x.e + sur) : 0; x.rel = rel(mul, x.n) + rel(bh, x.n); x.s = (4 - x.tier) * 10 + x.rel * 3 - x.h.length * 0.2; return x;
    }).filter(Boolean).sort((a, b) => b.s - a.s);
    return { ch, m, lag, letter, mul, bh, L, want };
  }
  function namkaran(o, R) {
    const loc = { lat: o.lat, lng: o.lng }, birth = Date.parse(o.dob + "T00:00:00+05:30"), from = Math.max(birth + 10 * 864e5, new Date().setHours(0, 0, 0, 0)), to = Math.max(birth + 100 * 864e5, from + 60 * 864e5);
    const d = window.JTMuhurat.scan("namkaran", from, to, loc);
    return window.JTMuhurat.personal("namkaran", d, [{ nak: R.m.nak, sign: R.m.sign, lagna: R.lag }], loc).slice(0, 8);
  }
  const hm = (t) => { const d = new Date(t + 330 * 6e4 + 3e4), h = d.getUTCHours(); return `${h % 12 || 12}:${String(d.getUTCMinutes()).padStart(2, "0")} ${h < 12 ? "सुबह" : h < 16 ? "दोपहर" : h < 20 ? "शाम" : "रात"}`; };
  const dt = (t) => { const d = new Date(t + 330 * 6e4); return `${d.getUTCDate()} ${C.MON[d.getUTCMonth()]} ${d.getUTCFullYear()}, ${VAR[d.getUTCDay()]}`; };
  function build(o, oid) {
    const R = calc(o), NAK = C.NAK, m = R.m, who = o.gender === "female" ? "बेटी" : o.gender === "male" ? "बेटे" : "शिशु";
    const top = R.L.slice(0, 15), rest = R.L.slice(15, 60), t1 = R.L.filter((x) => x.tier === 1).length;
    const why = (x) => [`अक्षर ${x.tier === 1 ? "ठीक चरण का" : x.tier === 2 ? "इसी नक्षत्र का" : "इसी राशि का"}`, x.rel >= 3 ? "अंक अनुकूल" : x.rel === 2 ? "अंक सम" : "अंक सामान्य"].join(" · ");
    const M = namkaran(o, R), gm = GM.includes(m.nak);
    const md = R.ch.c.dasha.md.find((x) => x.end > Date.parse(o.dob)) || R.ch.c.dasha.md[0];
    const tr = (x, i) => `<tr><td>${i + 1}</td><td><b style="font-size:17px">${esc(x.h)}</b> <span class="sm">${x.e}</span></td><td>${esc(x.mn)}</td><td style="text-align:center">${x.n}${x.full ? ` <span class="sm">/ ${x.full}</span>` : ""}</td><td class="sm">${why(x)}</td></tr>`;
    const P = [];
    P.push(S.cover("शिशु नाम रिपोर्ट", "“" + esc(R.letter) + "”", o.name || who, [`जन्म: ${o.dob.split("-").reverse().join("-")}, ${o.time} · ${o.place || ""}`, `${NAK[m.nak - 1]} नक्षत्र, ${ORD[m.pada - 1]} चरण · ${C.RASHI[m.sign - 1]} राशि`]));
    P.push(S.page("1. जन्म नक्षत्र और नाम का अक्षर", `<table><tr><th>जन्म नक्षत्र</th><td>${NAK[m.nak - 1]} — ${ORD[m.pada - 1]} चरण</td><th>चंद्र राशि</th><td>${C.RASHI[m.sign - 1]}</td></tr><tr><th>लग्न</th><td>${C.RASHI[R.lag - 1]}</td><th>गण / नाड़ी</th><td>${C.GANA_N[C.GANA[m.nak - 1]]} / ${C.NADI_N[C.NADI[m.nak - 1]]}</td></tr><tr><th>योनि</th><td>${C.YONI_N[C.YONI_OF[m.nak - 1]]}</td><th>जन्म के समय महादशा</th><td>${C.PN[md.lord]}</td></tr><tr><th>मूलांक</th><td>${R.mul}</td><th>भाग्यांक</th><td>${R.bh}</td></tr></table>
      <div class="box ok"><b>नाम का सबसे सही अक्षर: “${esc(R.letter)}”</b><br>परंपरा में नाम का पहला अक्षर जन्म नक्षत्र के चरण से लिया जाता है। चरण-अक्षर से मनपसंद नाम न मिले तो इसी नक्षत्र के दूसरे अक्षर (<b>${C.PADA[m.nak - 1].join(", ")}</b>) और फिर ${C.RASHI[m.sign - 1]} राशि के अक्षर (${C.RASHI_AKSHAR[m.sign - 1].join(", ")}) भी मान्य हैं।</div>
      <h3>शिशु का स्वभाव — संकेत</h3><ul><li><b>${NAK[m.nak - 1]} नक्षत्र:</b> ${NATURE[m.nak - 1]}।</li><li><b>${C.RASHI[R.lag - 1]} लग्न:</b> ${LAGN[R.lag - 1]}।</li></ul><p class="sm">स्वभाव संस्कार और परवरिश से बनता है; यह केवल पारंपरिक संकेत है।</p>
      ${gm ? `<div class="box wn"><b>${NAK[m.nak - 1]} — गण्डमूल नक्षत्र</b><br>यह 27 में से 6 नक्षत्रों में है, यानी बहुत सामान्य बात है — घबराने की ज़रूरत नहीं। परंपरा में जन्म के 27वें दिन, जब यही नक्षत्र दोबारा आता है, परिवार के पंडित जी से सरल गण्डमूल शांति पूजन कराया जाता है। महँगे अनुष्ठान की आवश्यकता नहीं।</div>` : `<div class="box"><b>गण्डमूल नहीं है।</b> ${NAK[m.nak - 1]} गण्डमूल नक्षत्रों में नहीं आता।</div>`}`));
    P.push(S.page("2. चुने हुए 15 नाम — अर्थ सहित", `<p>क्रम ऐसे तय हुआ है: पहले चरण-अक्षर, फिर नक्षत्र और राशि के अक्षर; साथ में नाम का अंक (कैल्डियन) मूलांक ${R.mul} और भाग्यांक ${R.bh} से कितना मेल खाता है।${top.some((x) => x.full) ? " अंक के बाद / के आगे उपनाम सहित पूरे नाम का अंक है।" : ""}${t1 ? "" : ` “${esc(R.letter)}” से शुरू होने वाले प्रचलित नाम कम हैं, इसलिए इसी नक्षत्र और राशि के अक्षरों से नाम दिए गए हैं।`}</p><table><tr><th>#</th><th>नाम</th><th>अर्थ</th><th>अंक</th><th>क्यों</th></tr>${top.map(tr).join("")}</table>`));
    if (rest.length) P.push(S.page("3. और नाम", `<table><tr><th>नाम</th><th>अर्थ</th><th>अंक</th><th>नाम</th><th>अर्थ</th><th>अंक</th></tr>${rest.reduce((a, x, i) => { if (i % 2 === 0) a.push([x]); else a[a.length - 1].push(x); return a; }, []).map((p) => `<tr>${[0, 1].map((i) => p[i] ? `<td><b>${esc(p[i].h)}</b> <span class="sm">${p[i].e}</span></td><td>${esc(p[i].mn)}</td><td>${p[i].n}</td>` : "<td></td><td></td><td></td>").join("")}</tr>`).join("")}</table>`));
    P.push(S.page(`${rest.length ? 4 : 3}. नामकरण के शुभ मुहूर्त`, `<p>परंपरा में नामकरण जन्म के 10वें, 11वें या 12वें दिन होता है; उस समय न हो पाए तो नीचे के मुहूर्तों में करें। इन्हें ${esc((o.place || "").split(",")[0])} के सूर्योदय, तिथि-नक्षत्र-वार शुद्धि, भद्रा और राहु काल देखकर, और <b>शिशु के अपने तारा बल व चंद्र बल</b> से छाँटा गया है।</p>
      ${M.length ? `<table><tr><th>तारीख़</th><th>सबसे अच्छा समय</th><th>लग्न</th><th>नक्षत्र</th></tr>${M.map((d) => { const s = d.slots[0]; return `<tr><td><b>${dt(d.rise)}</b></td><td class="g">${hm(s.s)} – ${hm(s.e)}</td><td>${C.RASHI[s.lagna - 1]}</td><td>${NAK[s.nak - 1]}</td></tr>`; }).join("")}</table>` : `<div class="box">आने वाले दिनों में सभी नियम एक साथ पूरे करने वाला मुहूर्त नहीं मिला। परिवार की परंपरा के अनुसार 11वें या 12वें दिन नामकरण करना भी मान्य है।</div>`}
      <h3>नाम रखते समय ध्यान दें</h3><ul><li>नाम का अर्थ अच्छा हो और बोलने-लिखने में आसान हो।</li><li>जन्म प्रमाण पत्र और आधार में नाम की स्पेलिंग एक जैसी रखें।</li><li>राशि-नाम और पुकारने का नाम अलग हो सकते हैं — यह पुरानी और मान्य परंपरा है।</li></ul>${S.note(oid)}`));
    return S.doc("शिशु नाम रिपोर्ट — " + (o.name || who), P);
  }

  if (LIB) { window.JTPNaam = { build, calc, rel, num, ak, open, GM, PADA: C.PADA }; S.deliver(["naam"], open); return; }
  host.className = "jc pst";
  host.innerHTML = `<div class="jc-card"><h2>शिशु का जन्म विवरण</h2><form id="nmF" class="jc-f" novalidate>
    <label>माता या पिता का नाम *<input id="nmPar" type="text" autocomplete="name" placeholder="जैसे Rahul Sharma"></label>
    <label>शिशु *<select id="nmG"><option value="male">बेटा</option><option value="female">बेटी</option><option value="any">दोनों के नाम दिखाएँ</option></select></label>
    ${C.fields("nm1", { name: false })}
    <label>उपनाम अंग्रेज़ी में (वैकल्पिक)<input id="nmSur" type="text" placeholder="जैसे Sharma" autocomplete="family-name"></label>
    <div class="jc-full"><p class="jc-err" id="nmErr" hidden></p><div class="pst-row"><button class="jc-btn l" type="submit">मुफ़्त झलक देखें</button><button class="jc-btn" type="button" id="nmPay">₹199 — पूरी रिपोर्ट</button></div></div></form><div id="nmRes" class="jc-res" aria-live="polite"></div></div>`;
  C.placeSearch($("#nm1Place"), $("#nm1PlaceList"));
  function read() {
    const { o, miss } = C.read("nm1", { time: true, place: true }); o.par = $("#nmPar").value.trim(); if (o.par.length < 2) miss.unshift("माता या पिता का नाम");
    if (S.err($("#nmErr"), miss)) return null;
    o.gender = $("#nmG").value; o.surname = $("#nmSur").value.trim(); return o;
  }
  const buy = () => { const o = read(); if (!o) return; const full = Object.assign({}, o, { name: o.par }); S.buy("naam", full, { g: o.gender, sur: o.surname }, { title: "शिशु नाम रिपोर्ट", waNote: "शिशु: " + $("#nmG").selectedOptions[0].text, free: () => open(full, { g: o.gender, sur: o.surname }, "") }); };
  function open(p, ex, oid) {
    S.make(() => { const o = { name: `${p.name} जी के ${ex.g === "female" ? "घर बेटी" : ex.g === "male" ? "घर बेटे" : "शिशु"} के लिए`, dob: p.dob, time: p.time, place: p.place, lat: p.lat, lng: p.lng, gender: ex.g, surname: ex.sur }; if (!o.dob || !o.time || isNaN(o.lat)) throw new Error("data"); S.show(TITLE, [{ label: TITLE, html: build(o, oid) }], { oid }); }, oid);
  }
  $("#nmF").addEventListener("submit", (e) => {
    e.preventDefault(); const o = read(); if (!o) return; $("#nmRes").innerHTML = "<p>गणना हो रही है…</p>"; S.ga("naam_preview");
    C.ready(() => { const R = calc(o), x = R.L.slice(0, 3); $("#nmRes").innerHTML = `<div class="jc-big"><div class="v" style="font-size:3rem">${esc(R.letter)}</div><div class="t"><b>नाम का अक्षर: “${esc(R.letter)}”</b><br>${C.NAK[R.m.nak - 1]} नक्षत्र, ${ORD[R.m.pada - 1]} चरण · ${C.RASHI[R.m.sign - 1]} राशि</div></div><h3>पहले 3 सुझाव</h3><ul>${x.map((n) => `<li><b>${esc(n.h)}</b> (${n.e}) — ${esc(n.mn)}</li>`).join("")}</ul><p>पूरी रिपोर्ट में: ${Math.min(R.L.length, 60)} नाम अर्थ और अंक सहित, शिशु के लिए छाँटे गए नामकरण मुहूर्त, स्वभाव के संकेत और गण्डमूल की जाँच।</p><button class="jc-btn" type="button" id="nmPay2">₹199 में पूरी रिपोर्ट</button>`; $("#nmPay2").addEventListener("click", buy); }, () => { $("#nmRes").innerHTML = `<p class="jc-err">पेज पूरा लोड नहीं हुआ — दोबारा कोशिश करें।</p>`; });
  });
  $("#nmPay").addEventListener("click", buy);
  S.deliver(["naam"], open);
  window.JTPNaam = { build, calc };
})();
