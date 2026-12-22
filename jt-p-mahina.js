/* Jyotish Tark — "मेरा महीना": a personal month report from the subscriber's own chart.
   mahina = 12 months for ₹499 (one payment), mahinaek = one month for ₹49, mahinaauto = ₹49 every month by auto-pay (at most 12 times;
   the button appears only when the server says Razorpay Subscriptions is ready). The order link opens the current month's report;
   the first month is counted from the order date that is part of the order number. */
(function () {
  "use strict";
  const S = window.JTStore, { C, $, esc } = S, host = $("#ps"); if (!host) return;
  const K = () => window.JTKP, V = () => window.JTVarshphal.T, IST = 330 * 6e4, WD = ["रवि", "सोम", "मंगल", "बुध", "गुरु", "शुक्र", "शनि"];
  const hF = (from, sign) => ((sign - from + 12) % 12) + 1, p2 = (n) => String(n).padStart(2, "0");
  // transit results counted from the Moon sign (houses 1–12)
  const GO = {
    Sun: ["ऊर्जा ज़्यादा ख़र्च होगी; आराम और पानी का ध्यान रखें", "ख़र्च और वाणी पर नियंत्रण रखें", "आत्मविश्वास और अधिकारियों से सहयोग", "घर-काम का संतुलन बनाएँ; थकान से बचें", "मन एक जगह टिकाएँ; बच्चों को समय दें", "रुके काम और विरोध में सफलता के संकेत", "यात्रा और साझेदारी में धैर्य रखें", "सेहत की दिनचर्या न तोड़ें; विवाद से दूर रहें", "बड़ों की सलाह लें; दिखावे से बचें", "काम में पहचान और ज़िम्मेदारी", "आय और सम्मान के अच्छे संकेत", "ख़र्च और नींद पर ध्यान दें"],
    Mars: ["जल्दबाज़ी और चोट से सावधानी; व्यायाम से ऊर्जा सही लगाएँ", "वाणी में तीखापन न आने दें; पैसे के फ़ैसले सोचकर लें", "साहस और नए काम की शुरुआत", "घर और वाहन में सावधानी", "क्रोध से बचें; पढ़ाई में नियम रखें", "प्रतियोगिता और क़र्ज़ घटाने में बल", "जीवनसाथी से बहस टालें", "वाहन और औज़ार सावधानी से चलाएँ", "अनावश्यक भागदौड़ से बचें", "काम का दबाव; योजना बनाकर चलें", "मेहनत का लाभ और ज़मीन के काम में गति", "ख़र्च और छिपे विरोध पर नज़र"],
    Mercury: ["बोलने से पहले सोचें; काग़ज़ दो बार पढ़ें", "धन और बातचीत के लिए अच्छा", "ग़लतफ़हमी से बचें; संदेश साफ़ लिखें", "घर में सुख और सीखने का अवसर", "मतभेद में शांत रहें", "पढ़ाई, परीक्षा और हिसाब के काम अच्छे", "समझौते लिखकर करें", "नई जानकारी और अचानक लाभ के संकेत", "यात्रा के काग़ज़ पहले जाँचें", "काम और व्यापार में अच्छी बातचीत", "मित्रों और नेटवर्क से लाभ", "ख़र्च लिखकर रखें; उधार से बचें"],
    Venus: ["सुख, आकर्षण और अच्छे अवसर", "परिवार में मिठास और धन के संकेत", "मित्रों का साथ और मान", "घर-वाहन का सुख", "प्रेम, संतान और रचना के लिए अच्छा", "रिश्तों में छोटी बातों को न बढ़ाएँ", "साथी की बात सुनें; संयम रखें", "सुविधा और राहत के संकेत", "भाग्य का साथ और शुभ काम", "काम की जगह विवाद से दूर रहें", "आय, उपहार और मेल-मिलाप", "आराम और यात्रा पर ख़र्च"],
    Jupiter: ["धैर्य रखें; जगह या भूमिका बदल सकती है", "धन और परिवार के लिए शुभ", "मेहनत ज़्यादा, फल धीरे", "घर की ज़िम्मेदारी; मन शांत रखें", "संतान, पढ़ाई और विवाह के लिए शुभ", "सेहत और क़र्ज़ पर ध्यान", "विवाह, साझेदारी और यात्रा के लिए शुभ", "धैर्य का समय; बड़े जोखिम न लें", "भाग्य, गुरु और धर्म का साथ", "काम में बदलाव; जल्दबाज़ी न करें", "लाभ और इच्छापूर्ति के अच्छे संकेत", "शुभ कामों में ख़र्च; बचत का ध्यान"],
    Saturn: ["साढ़ेसाती का मध्य चरण — नियम, सेवा और धैर्य", "साढ़ेसाती का अंतिम चरण — धन सोचकर ख़र्च करें", "साहस और मेहनत का पक्का फल", "ढैय्या — घर और मन को समय दें", "पढ़ाई और संतान के विषय में धैर्य", "बाधाओं पर जीत; नौकरी में स्थिरता", "रिश्तों में ज़िम्मेदारी निभाएँ", "ढैय्या — सेहत और वाहन में सावधानी", "धर्म और पिता की सेवा; देर से फल", "काम का बोझ, पर अनुभव बढ़ेगा", "लंबी मेहनत का लाभ", "साढ़ेसाती का पहला चरण — ख़र्च और नींद पर ध्यान"]
  };
  const AREAS = [["💼 काम और करियर", [10, 6]], ["💰 धन", [2, 11]], ["❤️ रिश्ते और परिवार", [7, 4]], ["📚 पढ़ाई और संतान", [5, 9]], ["🌿 सेहत और दिनचर्या", [1, 6, 8]]];
  const pos = (y, m, d) => K().compute({ dob: `${y}-${p2(m)}-${p2(d)}`, time: "06:00", lat: 26.8467, lng: 80.9462, ayanamsa: "lahiri" }).planets;

  function calc(o, y, m) {
    const T = V(), c = C.chart(o), P = S.people(c), n = new Date(Date.UTC(y, m, 0)).getUTCDate(), days = [], ev = [];
    let prev = null;
    for (let d = 1; d <= n; d++) {
      const Q = pos(y, m, d), nk = Q.Moon.nak, sg = Q.Moon.sign, tara = ((nk - P.nak + 27) % 27) % 9 + 1, ch = hF(P.sign, sg);
      const s = ([2, 4, 6, 8, 9].includes(tara) ? 1 : tara === 1 ? 0 : -1) + ([1, 3, 6, 7, 10, 11].includes(ch) ? 1 : [4, 8, 12].includes(ch) ? -1 : 0);
      const pd = window.JTP.day(y, m, d);
      days.push({ d, w: pd.dow, Q, tara, ch, ti: pd.tithiIndex, f: pd.festivals, r: s >= 2 && ![29, 3, 8, 13, 18, 23, 28].includes(pd.tithiIndex) ? 2 : s <= -1 ? 0 : 1 });
      if (prev) ["Sun", "Mars", "Mercury", "Venus", "Jupiter", "Saturn", "Rahu"].forEach((p) => { if (Q[p].sign !== prev[p].sign) ev.push({ p, d, sign: Q[p].sign }); });
      prev = Q;
    }
    const a = Date.UTC(y, m - 1, 1) - IST, b = Date.UTC(y, m, 1) - IST, per = [];
    c.c.dasha.md.forEach((md) => md.ad.forEach((ad) => ad.pd.forEach((pd) => { if (pd.end > a && pd.start < b) per.push({ md: md.lord, ad: ad.lord, pd: pd.lord, s: +pd.start, e: +pd.end }); })));
    const mid = days[Math.floor(n / 2)].Q;
    // each area: transits to its houses from the Lagna, plus the running lords
    const areas = AREAS.map(([t, H]) => {
      const why = []; let sc = 0;
      ["Jupiter", "Venus", "Mercury", "Sun", "Mars", "Saturn"].forEach((p) => { const h = hF(P.lagna, mid[p].sign), hm = hF(P.sign, mid[p].sign); if (!H.includes(h)) return; const g = T.FAV[p].includes(hm); sc += (g ? 1 : -1) * (p === "Jupiter" || p === "Saturn" ? 2 : 1); why.push(`${T.PN[p]} आपके ${T.ORD[h - 1]} भाव में — ${g ? "सहयोगी" : "धैर्य माँगते हैं"}`); });
      const own = (L) => { const r = []; for (let h = 1; h <= 12; h++) if (T.LORD[((P.lagna + h - 2) % 12) + 1] === L) r.push(h); return r; };
      const act = [...new Set(per.map((x) => x.pd))].filter((L) => own(L).some((h) => H.includes(h)) || H.includes(hF(P.lagna, c.P[L].sign)));
      if (act.length) { sc += 0.5; why.push(`${act.map((L) => T.PN[L]).join(", ")} की प्रत्यंतर दशा इस विषय को सक्रिय करती है`); }
      return { t, v: sc >= 1 ? 2 : sc <= -1 ? 0 : 1, why };
    });
    return { c, P, n, days, ev, per, mid, areas, y, m };
  }
  const list = (a) => (a.length ? a.map((x) => `${x.d} (${WD[x.w]})`).join(", ") : "—");
  function build(o, y, m, oid) {
    const T = V(), R = calc(o, y, m), MN = C.MON[m - 1] + " " + y, good = R.days.filter((d) => d.r === 2), bad = R.days.filter((d) => d.r === 0), P = [], D = (t) => new Date(t + IST);
    const cd = (t) => `${D(t).getUTCDate()} ${C.MON[D(t).getUTCMonth()]}`;
    // the pratyantar that covers most of the month
    const ms = Date.UTC(y, m - 1, 1) - IST, me = Date.UTC(y, m, 1) - IST, main = R.per.slice().sort((a, b) => (Math.min(b.e, me) - Math.max(b.s, ms)) - (Math.min(a.e, me) - Math.max(a.s, ms)))[0];
    const vt = ["धैर्य रखें", "सामान्य", "अच्छा"], vc = ["r", "", "g"], best = R.areas.filter((a) => a.v === 2).map((a) => a.t.replace(/^\S+ /, "")), care = R.areas.filter((a) => a.v === 0).map((a) => a.t.replace(/^\S+ /, ""));
    const col = ["#FDE7D8", "#FFFFFF", "#DDF3E1"], first = R.days[0].w;
    const cells = [...Array(first).fill(null), ...R.days]; while (cells.length % 7) cells.push(null);
    const grid = `<table style="table-layout:fixed;text-align:center"><tr>${WD.map((w) => `<th style="text-align:center">${w}</th>`).join("")}</tr>${[...Array(cells.length / 7)].map((_, r) => `<tr>${cells.slice(r * 7, r * 7 + 7).map((x) => (x ? `<td style="text-align:center;background:${col[x.r]}"><b style="font-size:17px">${x.d}</b><br><span class="sm">${x.r === 2 ? "शुभ" : x.r === 0 ? "सावधानी" : "सामान्य"}</span></td>` : "<td></td>")).join("")}</tr>`).join("")}</table>`;
    P.push(`<div class="pg"><div style="background:#17130E;color:#F7F3EC;border-radius:6px;padding:18px 20px;margin-bottom:14px"><div style="font-size:14px;color:#E9A183">॥ ज्योतिष तर्क ॥ मेरा महीना</div><div style="font-size:32px;font-weight:800;line-height:1.3">${MN}</div><div style="font-size:18px">${esc(o.name)} · ${C.RASHI[R.P.lagna - 1]} लग्न · ${C.RASHI[R.P.sign - 1]} राशि · ${C.NAK[R.P.nak - 1]} नक्षत्र</div></div>
      <h2>1. यह महीना एक नज़र में</h2><div class="box ok">${best.length ? `<b>अच्छा सहयोग:</b> ${best.join(", ")}।<br>` : ""}${care.length ? `<b>धैर्य रखें:</b> ${care.join(", ")}।<br>` : ""}<b>सबसे अच्छे दिन:</b> ${list(good)}<br><b>सावधानी के दिन:</b> ${list(bad)}</div>
      <table><tr><th>विषय</th><th>संकेत</th><th>क्यों</th></tr>${R.areas.map((a) => `<tr><td><b>${a.t}</b></td><td class="${vc[a.v]}">${vt[a.v]}</td><td>${a.why.length ? a.why.join("; ") + "।" : "कोई बड़ा ग्रह इस विषय पर नहीं है — सामान्य गति।"}</td></tr>`).join("")}</table><p class="sm">संकेत महीने के मध्य के गोचर और चल रही प्रत्यंतर दशा से हैं।</p></div>`);
    P.push(`<div class="pg"><h2>2. आपका महीने का कैलेंडर</h2>${grid}<p class="sm">हर दिन का रंग आपके जन्म नक्षत्र से तारा बल और जन्म राशि से चंद्र बल देखकर बना है। शुभ दिन: नई शुरुआत, ज़रूरी बातचीत, ख़रीदारी। सावधानी के दिन: रोज़ का काम करें, बड़ा फ़ैसला टालें।</p><h2 style="margin-top:18px">3. इस महीने आपकी दशा</h2><table><tr><th>महादशा – अंतर्दशा – प्रत्यंतर</th><th>कब से कब तक</th></tr>${R.per.map((x) => `<tr><td><b>${T.PN[x.md]} – ${T.PN[x.ad]} – ${T.PN[x.pd]}</b></td><td>${cd(Math.max(x.s, ms))} – ${cd(Math.min(x.e, me - 1))}</td></tr>`).join("")}</table><p><b>${T.PN[main.ad]} अंतर्दशा:</b> ${T.DASHA[main.ad]}</p>${main.pd !== main.ad ? `<p><b>${T.PN[main.pd]} प्रत्यंतर (महीने का मुख्य असर):</b> ${T.DASHA[main.pd]}</p>` : ""}</div>`);
    P.push(S.page("4. ग्रहों का गोचर — आपकी राशि से", `<table><tr><th>ग्रह</th><th>स्थान (महीने के मध्य)</th><th>संकेत</th></tr>${["Sun", "Mars", "Mercury", "Venus", "Jupiter", "Saturn"].map((p) => { const h = hF(R.P.sign, R.mid[p].sign); return `<tr><td><b>${T.PN[p]}</b></td><td>${C.RASHI[R.mid[p].sign - 1]} — ${T.ORD[h - 1]} स्थान</td><td>${GO[p][h - 1]}</td></tr>`; }).join("")}</table>
      ${R.ev.length ? `<h3>इस महीने राशि बदलने वाले ग्रह</h3><ul>${R.ev.map((e) => { const h = hF(R.P.sign, e.sign); return `<li><b>${e.d} ${C.MON[m - 1]}:</b> ${T.PN[e.p]} ${C.RASHI[e.sign - 1]} राशि में — आपकी राशि से ${T.ORD[h - 1]} स्थान${GO[e.p] ? "; " + GO[e.p][h - 1] : ""}।</li>`; }).join("")}</ul>` : ""}`));
    const wk = [[1, 7], [8, 14], [15, 21], [22, R.n]].map(([a, b]) => { const w = R.days.slice(a - 1, b), g = w.filter((x) => x.r === 2), c = w.filter((x) => x.r === 0); return `<tr><td><b>${a}–${b}</b></td><td>${g.length > c.length ? "आगे बढ़ने का सप्ताह" : c.length > g.length ? "संभलकर चलने का सप्ताह" : "मिला-जुला सप्ताह"}</td><td class="g">${g.map((x) => x.d).join(", ") || "—"}</td><td class="r">${c.map((x) => x.d).join(", ") || "—"}</td></tr>`; }).join("");
    const pick = (f) => { const a = good.filter(f).slice(0, 4); return list(a.length ? a : good.slice(0, 3)); }, vr = R.days.filter((d) => d.f.length), rl = [...new Set([main.pd, main.ad].concat([12, 1, 2, 4, 8].includes(hF(R.P.sign, R.mid.Saturn.sign)) ? ["Saturn"] : []))].slice(0, 2);
    P.push(S.page("5. सप्ताह-वार और काम के अनुसार दिन", `<table><tr><th>तारीख़</th><th>कैसा</th><th>शुभ</th><th>सावधानी</th></tr>${wk}</table><table><tr><th>काम</th><th>आपके लिए अच्छे दिन</th></tr><tr><td>इंटरव्यू, आवेदन, नया काम</td><td>${pick((x) => [0, 3, 4].includes(x.w))}</td></tr><tr><td>ख़रीदारी, निवेश से जुड़ी बातचीत</td><td>${pick((x) => [3, 4, 5].includes(x.w))}</td></tr><tr><td>रिश्ते और परिवार की बात</td><td>${pick((x) => [1, 5].includes(x.w))}</td></tr></table><p class="sm">समय चुनने के लिए उस दिन का राहु काल देखें: jyotishtark.in/panchang.html</p>
      <h3>इस महीने के व्रत-त्योहार</h3><p>${vr.length ? vr.map((d) => `<b>${d.d}</b> ${d.f.join(", ")}`).join(" · ") : "—"}</p>
      <h2 style="margin-top:18px">6. इस महीने का उपाय</h2><p>चल रही दशा${rl.includes("Saturn") ? " और शनि की स्थिति" : ""} के अनुसार; इनमें से कोई एक चुनें और पूरे महीने नियम से करें।</p>${rl.map((p) => `<div class="box"><b>${T.PN[p]} के लिए</b><ul>${T.REM[p].map((t) => `<li>${t}</li>`).join("")}</ul></div>`).join("")}${S.note(oid)}`));
    return S.doc(`मेरा महीना ${MN} — ${o.name}`, P);
  }

  // ---------- form ----------
  host.className = "jc pst";
  host.innerHTML = `<div class="jc-card"><h2>अपना जन्म विवरण भरें</h2><form id="mhF" class="jc-f" novalidate>${C.fields("mh", { nameReq: true })}<div class="jc-full"><p class="jc-err" id="mhErr" hidden></p><div class="pst-row"><button class="jc-btn" type="submit">₹499 — पूरे 12 महीने</button><button class="jc-btn l" type="button" id="mhOne">₹49 — सिर्फ़ 1 महीना</button><button class="jc-btn l" type="button" id="mhFree">मुफ़्त झलक</button></div><p class="jc-note">ये दोनों एक बार के भुगतान हैं। अपने-आप पैसा नहीं कटता।</p><div id="mhAuto" hidden style="margin-top:14px;padding:14px;border:1px solid #E8DCC4;border-radius:12px;background:#FBF6EC"><p style="margin:0 0 4px"><b>या हर महीने ₹49 — ऑटो-पे से</b></p><p class="jc-note" style="margin:0 0 10px">पहले ₹49 अभी, फिर हर महीने ₹49 अपने-आप कटते हैं। ज़्यादा से ज़्यादा 12 महीने (कुल ₹588), उसके बाद अपने-आप बंद। जब चाहें इसी पेज से या अपने UPI ऐप से बंद करें। पूरा साल एक साथ लेना सस्ता है: ₹499।</p><button class="jc-btn l" type="button" id="mhSub">₹49 हर महीने — ऑटो-पे शुरू करें</button></div></div></form><div id="mhRes" class="jc-res" aria-live="polite"></div></div>`;
  C.placeSearch($("#mhPlace"), $("#mhPlaceList"));
  const read = () => { const { o, miss } = C.read("mh", { name: true, time: true, place: true }); return S.err($("#mhErr"), miss) ? null : o; };
  const nowI = () => { const d = new Date(Date.now() + IST); return { y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate() }; };
  // from the 16th on, the first counted month is the next one and the rest of the running month comes free
  const begin = (d) => (d.d >= 16 ? (d.m === 12 ? { y: d.y + 1, m: 1 } : { y: d.y, m: d.m + 1 }) : { y: d.y, m: d.m });
  const go = (p, name) => { const o = read(); if (!o) return; S.buy(p, o, {}, { title: name, free: () => open(o, "", p) }); };
  $("#mhF").addEventListener("submit", (e) => { e.preventDefault(); go("mahina", "मेरा महीना — 12 महीने"); });
  $("#mhOne").addEventListener("click", () => go("mahinaek", "मेरा महीना — 1 महीना"));
  $("#mhSub").addEventListener("click", () => { const o = read(); if (!o) return; S.buy("mahinaauto", o, {}, { title: "मेरा महीना — ₹49 हर महीने", note: "आज ₹49, फिर हर महीने ₹49 अपने-आप कटेंगे (ज़्यादा से ज़्यादा 12 बार)। जब चाहें बंद कर सकते हैं।" }); });
  const co = window.JTCheckout;
  if (co && co.enabled() && !/[?&]jtpaid=/.test(location.search)) co.post("subinfo", {}).then((r) => { if (r && r.ok && r.on) { $("#mhAuto").hidden = false; const b = $("#band"); if (b) b.hidden = false; } }).catch(() => { /* the two one-time buttons stay */ });
  // stop the auto-pay: order number + the same mobile number
  const stop = (oid, phone) => co.post("subcancel", { order_id: oid, phone }).then((r) => (r && r.ok ? "" : r && r.error === "phone" ? "मोबाइल नंबर इस ऑर्डर से मेल नहीं खाता।" : r && r.error === "not found" ? "इस ऑर्डर नंबर का ऑटो-पे नहीं मिला।" : "अभी बंद नहीं हो सका। दोबारा कोशिश करें, या WhatsApp करें: 92364 91389")).catch(() => "इंटरनेट की समस्या। दोबारा कोशिश करें।");
  const DONE = "✓ ऑटो-पे बंद हो गया। अब आगे पैसे नहीं कटेंगे। जिन महीनों के पैसे दे चुके हैं, उनकी रिपोर्ट इसी लिंक पर खुलती रहेगी।";
  const bf = $("#bandF");
  if (bf) bf.addEventListener("submit", (e) => { e.preventDefault(); const m = bf.querySelector("[role=status]"), b = bf.querySelector("button"); if (!bf.o.value.trim() || !bf.p.value.trim()) { m.textContent = "ऑर्डर नंबर और मोबाइल नंबर, दोनों लिखें।"; return; } b.disabled = true; m.textContent = "बंद कर रहे हैं…"; stop(bf.o.value.trim(), bf.p.value.trim()).then((x) => { b.disabled = false; m.textContent = x || DONE; if (!x) S.ga("mahina_auto_stop"); }); });
  $("#mhFree").addEventListener("click", () => { const o = read(); if (!o) return; $("#mhRes").innerHTML = "<p>गणना हो रही है…</p>"; S.ga("mahina_preview");
    C.ready(() => setTimeout(() => { const b = begin(nowI()), R = calc(o, b.y, b.m), g = R.days.filter((d) => d.r === 2); $("#mhRes").innerHTML = `<div class="jc-big ok"><div class="v">${g.length}</div><div class="t"><b>${C.MON[b.m - 1]} ${b.y} में ${g.length} दिन आपके लिए ख़ास अच्छे हैं</b><br>पहले दो: ${list(g.slice(0, 2))}</div></div><p>पूरी रिपोर्ट में हर दिन का रंग-कैलेंडर, सावधानी के दिन, आपकी चल रही दशा, ग्रहों का असर, काम-धन-रिश्तों के संकेत और महीने का उपाय मिलता है।</p>`; }, 50), () => { $("#mhRes").innerHTML = `<p class="jc-err">पेज पूरा लोड नहीं हुआ — दोबारा कोशिश करें।</p>`; }); });

  // ---------- subscriber's own page ----------
  // auto-pay: every paid month opens; while the auto-pay is running the next month opens on time even if its charge comes a few days later
  function open(o, oid, prod, so) {
    const au = prod === "mahinaauto" ? (so && so.sub) || { paid: 1 } : null;
    const st = begin(S.orderDate(oid) || nowI()), N = prod === "mahina" ? 12 : au ? Math.min(12, Math.max(1, au.paid + (au.live ? 1 : 0))) : 1, t = nowI(), idx = (t.y - st.y) * 12 + t.m - st.m;
    const od = S.orderDate(oid) || nowI(), first = od.d >= 16 ? -1 : 0;   // -1 = the free rest of the order month
    const last = Math.max(0, Math.min(N - 1, idx + (t.d >= 24 ? 1 : 0))), M = (i) => { const k = st.m - 1 + i; return { y: st.y + Math.floor(k / 12), m: ((k % 12) + 12) % 12 + 1 }; };
    const link = location.origin + location.pathname + location.search, em = M(N - 1);
    S.make(() => {
      if (!o.dob || !o.time || isNaN(o.lat)) throw new Error("data");
      const docs = []; for (let i = last; i >= first; i--) { const q = M(i); docs.push({ label: `${C.MON[q.m - 1]} ${q.y}`, html: () => build(o, q.y, q.m, oid) }); }
      docs[0].html = docs[0].html();
      const nx = au && au.live && au.next ? new Date(au.next * 1000 + IST) : null;
      const sub = au ? (au.live ? `ऑटो-पे चालू है — ${au.paid} महीने के पैसे मिले${nx && au.paid < 12 ? `, अगला ₹49 लगभग ${nx.getUTCDate()} ${C.MON[nx.getUTCMonth()]} को` : ""}। नया महीना 24 तारीख़ से इसी लिंक पर दिखता है।` : /^(pending|halted)$/.test(au.status) ? "इस महीने का ऑटो-पे नहीं हो सका, इसलिए नई रिपोर्ट रुकी है। अपने UPI ऐप में बैलेंस और ऑटो-पे देखें।" : "ऑटो-पे बंद है, आगे पैसे नहीं कटेंगे। भुगतान किए हुए महीनों की रिपोर्ट यहाँ खुलती रहेगी।") : N === 1 ? "PDF डाउनलोड करके रख लें।" : `आपकी सदस्यता ${C.MON[st.m - 1]} ${st.y} से ${C.MON[em.m - 1]} ${em.y} तक है। यही लिंक हर महीने नई रिपोर्ट खोलेगा — नया महीना 24 तारीख़ से दिखता है।`;
      S.show("मेरा महीना", docs, { oid, sub, extra: (N > 1 && oid && last < N - 1) || (au && au.live) ? `<a class="pst-b l" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent("मेरा महीना — मेरी हर महीने की रिपोर्ट का लिंक (संभालकर रखें):\n" + link)}">लिंक WhatsApp पर रखें</a><button type="button" class="pst-b l" data-ics>हर महीने याद दिलाएँ</button>${au && au.live ? `<button type="button" class="pst-b l" data-stop>ऑटो-पे बंद करें</button>` : ""}` : "", onOpen: (v) => {
        const sb = v.querySelector("[data-stop]");
        if (sb) sb.addEventListener("click", () => { if (sb.dataset.sure !== "1") { sb.dataset.sure = "1"; sb.textContent = "पक्का? बंद करने के लिए फिर दबाएँ"; return; } sb.disabled = true; sb.textContent = "बंद कर रहे हैं…"; stop(oid, so.phone).then((x) => { v.querySelector(".pst-t small").textContent = x || DONE; if (x) { sb.disabled = false; sb.textContent = "ऑटो-पे बंद करें"; } else { sb.remove(); S.ga("mahina_auto_stop"); } }); });
        const b = v.querySelector("[data-ics]"); if (!b) return;
        b.addEventListener("click", () => { const n = M(last + 1), z = (a, c) => `${a}${p2(c)}`, ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Jyotish Tark//Mera Mahina//HI", "BEGIN:VEVENT", `UID:${oid}@jyotishtark.in`, `DTSTAMP:${z(t.y, t.m)}${p2(t.d)}T000000Z`, `DTSTART;TZID=Asia/Kolkata:${z(n.y, n.m)}01T080000`, "DURATION:PT15M", `RRULE:FREQ=MONTHLY;BYMONTHDAY=1;COUNT=${Math.max(1, (au ? 12 : N) - 1 - last)}`, "SUMMARY:मेरा महीना — नई रिपोर्ट देखें", `DESCRIPTION:${link}`, `URL:${link}`, "BEGIN:VALARM", "TRIGGER:PT0M", "ACTION:DISPLAY", "DESCRIPTION:मेरा महीना", "END:VALARM", "END:VEVENT", "END:VCALENDAR"].join("\r\n"); const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar" })); a.download = "mera-mahina.ics"; document.body.appendChild(a); a.click(); a.remove(); S.ga("mahina_ics"); });
      } });
    }, oid);
  }
  S.deliver(["mahina", "mahinaek", "mahinaauto"], (p, ex, oid, prod, so) => open(p, oid, prod, so));
  window.JTPMahina = { build, calc };
})();
