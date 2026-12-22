/* Jyotish Tark — ₹251 personal muhurat report: the public muhurat dates filtered by the person's own Tara bala, Chandra bala and Lagna */
(function () {
  "use strict";
  const S = window.JTStore, { C, $, esc } = S, host = $("#ps"); if (!host) return;
  const TITLE = "व्यक्तिगत मुहूर्त रिपोर्ट", VAR = ["रविवार", "सोमवार", "मंगलवार", "बुधवार", "गुरुवार", "शुक्रवार", "शनिवार"];
  const EV = {
    griha: { n: "गृह प्रवेश", two: 1, bans: "खरमास, चातुर्मास, पौष मास और गुरु-शुक्र अस्त", tips: ["प्रवेश के समय कलश, गणेश जी और पहले दाहिना पैर।", "पहले दिन घर में दूध उबालना और दीपक जलाना शुभ माना जाता है।", "प्रवेश के बाद पहली रात घर ख़ाली न छोड़ें।"] },
    vahan: { n: "वाहन ख़रीद", bans: "रिक्ता तिथि, अमावस्या, भद्रा और मंगल, शनि, रविवार", tips: ["डिलीवरी इसी समय में लें; बुकिंग पहले हो सकती है।", "गाड़ी पर स्वस्तिक बनाकर नारियल और फूल से पूजन करें।", "बीमा और काग़ज़ डिलीवरी से पहले जाँच लें।"] },
    dukaan: { n: "दुकान / व्यापार शुभारंभ", two: 1, bans: "खरमास, रिक्ता तिथि, अमावस्या, भद्रा और मंगल, शनिवार", tips: ["गणेश-लक्ष्मी पूजन से शुरुआत करें।", "पहला बिल या पहली बिक्री इसी समय में करें।", "लाइसेंस और GST जैसे काग़ज़ पहले पूरे कर लें।"] },
    mundan: { n: "मुंडन", child: 1, bans: "खरमास, चातुर्मास, गुरु-शुक्र अस्त और भद्रा", tips: ["परंपरा में मुंडन विषम वर्ष (पहला, तीसरा, पाँचवाँ) में होता है।", "साफ़, नए ब्लेड का उपयोग करवाएँ और बच्चे को पहले खिला दें।", "बच्चे की तबीयत ठीक न हो तो आगे का मुहूर्त लें।"] },
    namkaran: { n: "नामकरण", child: 1, bans: "रिक्ता तिथि, अमावस्या, भद्रा और शनि, रवि, मंगलवार", tips: ["परंपरा में 10वाँ, 11वाँ या 12वाँ दिन नामकरण का है।", "राशि-नाम पहले कान में बोला जाता है।"] }
  };
  const TARA = ["", "जन्म", "संपत", "विपत", "क्षेम", "प्रत्यरि", "साधक", "वध", "मित्र", "परम मित्र"];
  const TITHI = ["प्रतिपदा", "द्वितीया", "तृतीया", "चतुर्थी", "पंचमी", "षष्ठी", "सप्तमी", "अष्टमी", "नवमी", "दशमी", "एकादशी", "द्वादशी", "त्रयोदशी", "चतुर्दशी", "पूर्णिमा"];
  const p2 = (n) => String(n).padStart(2, "0");
  const hm = (t) => { const d = new Date(t + 330 * 6e4 + 3e4), h = d.getUTCHours(); return `${h % 12 || 12}:${p2(d.getUTCMinutes())} ${h < 12 ? "सुबह" : h < 16 ? "दोपहर" : h < 20 ? "शाम" : "रात"}`; };
  const D = (t) => new Date(t + 330 * 6e4), dt = (t) => `${D(t).getUTCDate()} ${C.MON[D(t).getUTCMonth()]} ${D(t).getUTCFullYear()}`;
  const tn = (x) => (x === 29 ? "अमावस्या" : (x < 15 ? "शुक्ल " : "कृष्ण ") + TITHI[x % 15]);
  const now = new Date(Date.now() + 330 * 6e4), y0 = now.getUTCFullYear(), m0 = now.getUTCMonth();
  const months = [...Array(12)].map((_, i) => { const d = new Date(Date.UTC(y0, m0 + i, 1)); return { v: `${d.getUTCFullYear()}-${p2(d.getUTCMonth() + 1)}`, t: `${C.MON[d.getUTCMonth()]} ${d.getUTCFullYear()}` }; });

  function calc(x) {
    const [y, m] = x.from.split("-").map(Number), start = Date.parse(`${x.from}-01T00:00:00+05:30`), from = Math.max(start, x.now || Date.now()), to = Date.UTC(y, m - 1 + x.n, 1) - 330 * 6e4;
    const loc = { lat: x.city.lat, lng: x.city.lng }, P = x.people.map((o) => Object.assign({ name: o.name }, S.people(C.chart(o))));
    const all = window.JTMuhurat.scan(x.kind, from, to, loc), good = window.JTMuhurat.personal(x.kind, all, P, loc).sort((a, b) => b.score - a.score || a.rise - b.rise);
    return { P, all, good, from, to };
  }
  function build(x, oid) {
    const R = calc(x), E = EV[x.kind], top = R.good.slice(0, 8), more = R.good.slice(8, 24).sort((a, b) => a.rise - b.rise), city = esc(x.city.n.split(",")[0]), mx = R.good.length ? R.good[0].score : 0;
    const star = (d) => "★".repeat(d.score >= mx - 0.6 ? 5 : d.score >= mx - 1.6 ? 4 : 3), P = [];
    P.push(S.cover("व्यक्तिगत मुहूर्त", E.n, R.P.map((p) => p.name).join(" और "), [`${city} के सूर्योदय के अनुसार · ${dt(R.from)} से ${dt(R.to - 864e5)}`]));
    P.push(S.page("1. सारांश", `<table><tr><th>सदस्य</th><th>जन्म नक्षत्र</th><th>चंद्र राशि</th><th>लग्न</th></tr>${R.P.map((p) => `<tr><td><b>${esc(p.name)}</b></td><td>${C.NAK[p.nak - 1]}</td><td>${C.RASHI[p.sign - 1]}</td><td>${C.RASHI[p.lagna - 1]}</td></tr>`).join("")}</table>
      <div class="box ${top.length ? "ok" : "wn"}">इस अवधि में ${E.n} के <b>${R.all.length}</b> सामान्य मुहूर्त-दिन हैं। इनमें से <b>${R.good.length}</b> ${R.P.length > 1 ? "आप सब की कुंडली के" : "आपकी कुंडली के"} तारा बल, चंद्र बल और लग्न शुद्धि पर भी खरे उतरते हैं।${top.length ? ` सबसे अच्छा: <b>${dt(top[0].rise)}, ${VAR[D(top[0].rise).getUTCDay()]} — ${hm(top[0].slots[0].s)} से ${hm(top[0].slots[0].e)}</b>।` : " इस अवधि में सभी नियम एक साथ पूरे नहीं हुए — WhatsApp करें, हम अगली अवधि देखकर रिपोर्ट भेज देंगे।"}</div>
      <h3>मुहूर्त कैसे चुने गए</h3><ul><li><b>पंचांग शुद्धि:</b> ${E.n} के लिए मान्य नक्षत्र, तिथि और वार; भद्रा, अशुभ योग और गंडांत हटाकर।</li><li><b>टाले गए:</b> ${E.bans}।</li><li><b>तारा बल:</b> जन्म नक्षत्र से विपत, प्रत्यरि और वध तारा (3, 5, 7) हटाए गए।</li><li><b>चंद्र बल:</b> जन्म राशि से 4, 8 और 12वाँ चंद्रमा हटाया गया।</li><li><b>लग्न:</b> जन्म राशि या जन्म लग्न से आठवाँ लग्न हटाया गया; ${E.n} के लिए उपयुक्त लग्न को प्राथमिकता दी गई।</li><li><b>राहु काल</b> का समय हटाया गया।</li></ul>`));
    if (top.length) P.push(S.page(`2. आपके सबसे अच्छे ${top.length} मुहूर्त`, top.map((d, i) => { const s = d.slots[0], o = d.slots.slice(1, 3); return `<div class="box ${i === 0 ? "ok" : ""}"><b style="font-size:18px">${i + 1}. ${dt(d.rise)}, ${VAR[D(d.rise).getUTCDay()]}</b> <span style="color:#B8892B">${star(d)}</span><br><span class="g" style="font-size:16px">${hm(s.s)} – ${hm(s.e)}</span> · ${C.RASHI[s.lagna - 1]} लग्न · ${C.NAK[s.nak - 1]} नक्षत्र · ${d.ti.map(tn).join(", ")}<br>${s.P.map((p, k) => `<span class="sm">${R.P.length > 1 ? esc(R.P[k].name) + ": " : ""}${TARA[p.tara]} तारा, चंद्रमा ${C.ov(p.ch)} स्थान</span>`).join(" · ")}<br><span class="sm">${o.length ? "दूसरा समय: " + o.map((z) => `${hm(z.s)} – ${hm(z.e)} (${C.RASHI[z.lagna - 1]})`).join("; ") + " · " : ""}राहु काल ${hm(d.rahu[0])} – ${hm(d.rahu[1])}</span></div>`; }).join("")));
    P.push(S.page(`${top.length ? 3 : 2}. ${more.length ? "और विकल्प, " : ""}तैयारी और सावधानी`, `${more.length ? `<table><tr><th>तारीख़</th><th>समय</th><th>लग्न</th><th>नक्षत्र</th></tr>${more.map((d) => `<tr><td>${dt(d.rise)}, ${VAR[D(d.rise).getUTCDay()]}</td><td>${hm(d.slots[0].s)} – ${hm(d.slots[0].e)}</td><td>${C.RASHI[d.slots[0].lagna - 1]}</td><td>${C.NAK[d.slots[0].nak - 1]}</td></tr>`).join("")}</table>` : ""}
      <h3>${E.n} की तैयारी</h3><ul>${E.tips.map((t) => `<li>${t}</li>`).join("")}</ul><div class="box"><b>ध्यान दें:</b> सभी समय भारतीय समय (IST) में और ${city} के लिए हैं। दूसरे शहर में करना हो तो बता दें। परिवार या कुल की परंपरा अलग हो तो अपने पंडित जी से भी पूछ लें।</div>${S.note(oid)}`));
    return S.doc(`${E.n} मुहूर्त — ${R.P.map((p) => p.name).join(" और ")}`, P);
  }

  host.className = "jc pst";
  host.innerHTML = `<div class="jc-card"><h2>किस काम का मुहूर्त चाहिए?</h2><form id="muF" novalidate>
    <div class="jc-f"><label>काम *<select id="muK">${Object.keys(EV).map((k) => `<option value="${k}">${EV[k].n}</option>`).join("")}</select></label><label>कब से *<select id="muM">${months.map((m) => `<option value="${m.v}">${m.t}</option>`).join("")}</select></label><label>कितने महीने देखें<select id="muN"><option value="3">3 महीने</option><option value="6" selected>6 महीने</option><option value="12">12 महीने</option></select></label>
    <label>किस शहर में होगा *<input id="mu1Place" type="text" placeholder="जैसे Lucknow" autocomplete="off" role="combobox" aria-expanded="false" aria-controls="mu1PlaceList"><ul class="jc-pl" id="mu1PlaceList" role="listbox" hidden></ul></label></div>
    <fieldset style="margin-top:14px"><legend id="muL1">मुख्य व्यक्ति का जन्म विवरण</legend><div class="jc-f">${C.fields("mu", { nameReq: true })}</div></fieldset>
    <fieldset id="muS"><legend>पति/पत्नी या साझेदार (वैकल्पिक)</legend><div class="jc-f">${C.fields("mu2", { ac: false })}</div></fieldset>
    <p class="jc-err" id="muErr" hidden></p><div class="pst-row"><button class="jc-btn l" type="submit">मुफ़्त में देखें — कितने मुहूर्त हैं</button><button class="jc-btn" type="button" id="muPay">₹251 — पूरी रिपोर्ट</button></div></form><div id="muRes" class="jc-res" aria-live="polite"></div>
    <p class="jc-note">विवाह का मुहूर्त चाहिए? वर-वधू दोनों की कुंडली से चुने मुहूर्त <a href="vivah-milan-report.html">₹399 की विवाह मिलान रिपोर्ट</a> में मिलते हैं।</p></div>`;
  ["mu", "mu1", "mu2"].forEach((p) => C.placeSearch($(`#${p}Place`), $(`#${p}PlaceList`)));
  const sync = () => { const e = EV[$("#muK").value]; $("#muS").hidden = !e.two; $("#muL1").textContent = e.child ? "बच्चे का जन्म विवरण" : "मुख्य व्यक्ति का जन्म विवरण"; };
  $("#muK").addEventListener("change", sync); sync();
  const q0 = new URLSearchParams(location.search).get("kaam"); if (EV[q0]) { $("#muK").value = q0; sync(); }
  function read() {
    const a = C.read("mu", { name: true, time: true, place: true }), miss = a.miss.slice(), c = $("#mu1Place"), people = [a.o];
    if (!c.value.trim() || isNaN(parseFloat(c.dataset.lat))) miss.unshift("शहर (सूची से चुनें)");
    if (EV[$("#muK").value].two && ($("#mu2Name").value.trim() || $("#mu2Dob").value)) { const b = C.read("mu2", { name: true, time: true, place: true }); if (b.miss.length) miss.push("दूसरे व्यक्ति का " + b.miss.join(", ")); else people.push(b.o); }
    if (S.err($("#muErr"), miss)) return null;
    return { kind: $("#muK").value, from: $("#muM").value, n: +$("#muN").value, city: { n: c.value.trim(), lat: parseFloat(c.dataset.lat), lng: parseFloat(c.dataset.lng) }, people };
  }
  const pk = (o) => [o.name.slice(0, 40), o.dob, o.time, o.place.slice(0, 60), +(+o.lat).toFixed(4), +(+o.lng).toFixed(4)], up = (a) => ({ name: a[0], dob: a[1], time: a[2], place: a[3], lat: +a[4], lng: +a[5] });
  const open = (x, oid) => S.make(() => { if (!x.kind || !x.people.length) throw new Error("data"); S.show(TITLE, [{ label: TITLE, html: build(x, oid) }], { oid }); }, oid);
  const buy = () => { const x = read(); if (!x) return; S.busy("<b>मुहूर्त देखे जा रहे हैं…</b><br>कुछ सेकंड रुकें।"); C.ready(() => setTimeout(() => { let n = 0; try { n = calc(x).good.length; } catch (e) { n = -1; } S.busy(null); if (n === 0) { $("#muRes").innerHTML = `<p class="jc-err">इस अवधि में आपके लिए कोई मुहूर्त नहीं मिला, इसलिए भुगतान न करें। महीने बढ़ाकर दोबारा देखें।</p>`; $("#muRes").scrollIntoView({ block: "center" }); return; } pay(x); }, 60), () => { S.busy(null); pay(x); }); };
  const pay = (x) => { S.buy("muhurat", x.people[0], { k: x.kind, f: x.from, n: x.n, c: x.city, p: x.people.slice(1).map(pk) }, { title: `${EV[x.kind].n} मुहूर्त रिपोर्ट`, waNote: `${EV[x.kind].n}, ${x.from} से ${x.n} महीने, शहर ${x.city.n}${x.people[1] ? "\nदूसरे: " + pk(x.people[1]).slice(0, 4).join(", ") : ""}`, free: () => open(x, "") }); };
  $("#muPay").addEventListener("click", buy);
  $("#muF").addEventListener("submit", (e) => { e.preventDefault(); const x = read(); if (!x) return; $("#muRes").innerHTML = "<p>मुहूर्त खोजे जा रहे हैं — कुछ सेकंड…</p>"; S.ga("muhurat_preview", { k: x.kind });
    C.ready(() => setTimeout(() => { const R = calc(x), n = R.good.length; $("#muRes").innerHTML = `<div class="jc-big${n ? " ok" : ""}"><div class="v">${n}</div><div class="t"><b>${n ? `${n} दिन आपकी कुंडली के अनुसार भी शुभ हैं` : "इस अवधि में आपके लिए कोई दिन सभी नियमों पर खरा नहीं उतरा"}</b><br>${EV[x.kind].n} के ${R.all.length} सामान्य मुहूर्त-दिनों में से।${n ? "" : " महीने बढ़ाकर दोबारा देखें — अभी रिपोर्ट न लें।"}</div></div>${n ? `<p>महीने: ${[...new Set(R.good.map((d) => D(d.rise).getUTCFullYear() * 12 + D(d.rise).getUTCMonth()))].sort((a, b) => a - b).map((k) => C.MON[k % 12]).join(", ")}। पूरी रिपोर्ट में सटीक तारीख़ें, मिनट तक समय, लग्न और कारण मिलते हैं।</p><button class="jc-btn" type="button" id="muPay2">₹251 में तारीख़ें और समय देखें</button>` : ""}`; if (n) $("#muPay2").addEventListener("click", buy); }, 60), () => { $("#muRes").innerHTML = `<p class="jc-err">पेज पूरा लोड नहीं हुआ — दोबारा कोशिश करें।</p>`; }); });
  S.deliver(["muhurat"], (p, ex, oid) => { const od = S.orderDate(oid); open({ kind: ex.k, from: ex.f, n: +ex.n || 6, city: ex.c || {}, people: [p].concat((ex.p || []).map(up)), now: od ? Date.UTC(od.y, od.m - 1, od.d) : 0 }, oid); });
  window.JTPMuhurat = { build, calc };
})();
