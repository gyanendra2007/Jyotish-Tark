/* Jyotish Tark — "आपका 2027": personal year card from real 2027 transits + numerology year */
(function () {
  "use strict";
  const C = window.JTCalc, { $, esc } = C;
  const G = document.documentElement.lang, BN = G === "bn", LG = G === "hi" ? "hi" : "en", f = $("#yrForm"), out = $("#yrRes"); if (!f || !out) return;
  const wd = (x) => (BN && window.JT_BNR ? window.JT_BNR(x) : x), nb = (x) => (BN ? String(x).replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[d]) : String(x));
  C.placeSearch($("#yrPlace"), $("#yrPlaceList"));
  let mode = "birth", LAST = null;
  function setMode(m) { mode = m; $("#yrBirth").hidden = m !== "birth"; $("#yrRashiL").hidden = m !== "rashi"; const r = f.querySelector("[name=yrM][value=" + m + "]"); if (r) r.checked = true; }
  f.querySelectorAll("[name=yrM]").forEach((r) => r.addEventListener("change", () => setMode(r.value)));
  const MON = C.MON.map(wd), RS = C.RASHI.map(wd), dmy = (d) => nb(d.getUTCDate()) + " " + MON[d.getUTCMonth()] + " " + nb(d.getUTCFullYear());
  const SLUG = ["mesh", "vrishabh", "mithun", "kark", "singh", "kanya", "tula", "vrishchik", "dhanu", "makar", "kumbh", "meen"];
  const hFrom = (a, b) => ((b - a + 12) % 12) + 1;
  const FAV = { Sun: [3, 6, 10, 11], Mars: [3, 6, 11], Mercury: [2, 4, 6, 8, 10, 11], Jupiter: [2, 5, 7, 9, 11], Venus: [1, 2, 3, 4, 5, 8, 9, 11, 12], Saturn: [3, 6, 11], Rahu: [3, 6, 11] };
  const W = { Jupiter: 3, Saturn: 3, Rahu: 1.5, Mars: 1, Sun: 1, Venus: 0.7, Mercury: 0.5 };
  const ORD = ["पहले", "दूसरे", "तीसरे", "चौथे", "पाँचवें", "छठे", "सातवें", "आठवें", "नौवें", "दसवें", "ग्यारहवें", "बारहवें"];
  const JUP = ["ज़िम्मेदारियाँ और आत्मविकास; सेहत-वज़न पर ध्यान", "धन संचय, परिवार में शुभ कार्य", "मेहनत अधिक, फल धीरे; भाई-बहनों से सहयोग", "घर-परिवार पर ध्यान; माता की सेहत", "पढ़ाई, संतान और प्रेम के लिए बहुत शुभ", "काम का दबाव, कर्ज़ और खर्च पर नियंत्रण", "विवाह, साझेदारी और मान-सम्मान के योग", "रुकावटें और अनचाहे खर्च — धैर्य", "भाग्य प्रबल; तीर्थ, गुरु और उच्च शिक्षा", "करियर में बदलाव — सोच-समझकर निर्णय", "आय, लाभ और इच्छा-पूर्ति के प्रबल योग", "खर्च, यात्रा और आध्यात्मिकता"];
  const SAT = ["साढ़ेसाती का शिखर — मेहनत ज़्यादा, धैर्य ज़रूरी", "साढ़ेसाती का अंतिम चरण — धन-परिवार में संयम", "मेहनत का पक्का फल; साहस बढ़ेगा", "ढैय्या (कंटक शनि) — घर और मन पर दबाव", "पढ़ाई-संतान से जुड़ी चिंता; धैर्य", "शत्रुओं पर जीत, नौकरी में स्थिरता", "रिश्तों और साझेदारी में ज़िम्मेदारी", "ढैय्या (अष्टम शनि) — सेहत और अचानक बदलावों में सावधानी", "भाग्य धीमा; बड़ों से मतभेद टालें", "काम का बोझ, पर मेहनत से पद पक्का", "लंबे समय से रुके लाभ मिलेंगे", "साढ़ेसाती का आरंभ — खर्च और नींद पर ध्यान"];
  const RAH = ["मन में भ्रम — बड़े निर्णय सोच-समझकर", "वाणी और खान-पान पर नियंत्रण", "साहस और नए संपर्कों से लाभ", "घर में अशांति; संपत्ति के काग़ज़ जाँचें", "सट्टे और शॉर्टकट से बचें", "विरोधियों पर विजय", "रिश्तों में ग़लतफ़हमी से बचें", "छिपे जोखिम; सेहत की जाँच", "परंपरा से हटकर सोच", "करियर में अचानक बदलाव", "अप्रत्याशित लाभ और बड़ा नेटवर्क", "फ़िज़ूलखर्च और विदेश से जुड़ाव"];
  const PY = { 1: ["नई शुरुआत", "नई योजनाएँ, नया काम, आत्मनिर्भरता — जो बोएँगे वह 9 साल चलेगा।", "लाल / सुनहरा"], 2: ["साझेदारी", "धैर्य, रिश्ते और सहयोग का साल; जल्दबाज़ी नहीं, तालमेल।", "सफ़ेद / क्रीम"], 3: ["अभिव्यक्ति", "रचनात्मकता, सामाजिक मेल-जोल और अपनी बात कहने का साल।", "पीला"], 4: ["नींव", "मेहनत, अनुशासन और मज़बूत नींव बनाने का साल।", "नीला-ग्रे"], 5: ["बदलाव", "यात्रा, बदलाव और नए अनुभवों का साल; लचीले रहें।", "हरा"], 6: ["परिवार", "घर, प्रेम, ज़िम्मेदारी और सेवा का साल।", "गुलाबी"], 7: ["आत्मचिंतन", "सीखने, शोध और भीतर झाँकने का साल; अकेले समय की ज़रूरत।", "आसमानी / बैंगनी"], 8: ["उपलब्धि", "धन, पद और बड़े लक्ष्यों का साल; मेहनत का हिसाब मिलेगा।", "गहरा नीला"], 9: ["समापन", "पुराना छोड़ने, पूरा करने और देने का साल; अगले चक्र की तैयारी।", "लाल / मैरून"] };
  const red = (n) => { while (n > 9) n = String(n).split("").reduce((a, b) => a + +b, 0); return n; };

  function bad(el, m) { const e = el.closest(".kn-r").querySelector(".kn-e"); e.textContent = m; e.hidden = !m; if (m) el.setAttribute("aria-invalid", "true"); else el.removeAttribute("aria-invalid"); return m ? el : null; }
  // full = true: the paid report needs the name, the time and the city too
  function read(full) {
    const n = $("#yrName"), t = $("#yrTime"), p = $("#yrPlace");
    const b = [full ? bad(n, n.value.trim() ? "" : "नाम लिखिए।") : bad(n, ""), f.querySelector("[data-dmy]").jt.check(true), bad(t, full && !t.value ? "जन्म समय लिखिए।" : ""), bad(p, (full || p.value.trim()) && !p.dataset.lat ? "शहर सूची में से चुनिए।" : "")].filter(Boolean)[0];
    if (b) { b.focus(); return null; }
    return { name: n.value.trim(), dob: $("#yrDob").value, time: t.value, place: p.value.trim(), lat: parseFloat(p.dataset.lat), lng: parseFloat(p.dataset.lng) };
  }
  f.addEventListener("submit", (e) => {
    e.preventDefault(); let o = { name: "" }, R = 0; const er = $("#yrErr"); er.hidden = true;
    if (mode === "rashi") { const s = $("#yrRashi"); R = +s.value; if (bad(s, R ? "" : "राशि चुनिए।")) return s.focus(); }
    else { o = read(false); if (!o) return; }
    const b = f.querySelector("[type=submit]"), t = b.textContent; b.disabled = true; b.textContent = "2027 के ग्रह देखे जा रहे हैं…";
    const end = (m) => { b.disabled = false; b.textContent = t; if (m) { er.textContent = m; er.hidden = false; } };
    C.ready(() => setTimeout(() => {
      try {
        let two = null;
        if (mode === "birth") {
          if (o.time && !isNaN(o.lat)) R = C.chart(o).P.Moon.sign;
          else { const d = C.dayMoon(o.dob); R = d.mid.sign; if (d.signChanges) two = [d.start.sign, d.end.sign]; }
        }
        show(R, o, two); end();
      } catch (x) { console.error(x); end("गणना नहीं हो सकी। एक बार फिर कोशिश कीजिए।"); }
    }, 30), () => end("पेज पूरा नहीं खुला। इंटरनेट देखकर दोबारा कोशिश कीजिए।"));
  });

  const pos = (d) => window.JTKP.compute({ dob: d, time: "12:00", lat: 26.8467, lng: 80.9462, ayanamsa: "lahiri" }).planets;
  let CACHE = null;
  function year() {
    if (CACHE) return CACHE;
    const months = [...Array(12)].map((_, m) => pos(`2027-${String(m + 1).padStart(2, "0")}-15`));
    const ev = []; let prev = pos("2026-12-31");
    for (let t = Date.UTC(2027, 0, 1); t <= Date.UTC(2027, 11, 31); t += 2 * 864e5) {
      const d = new Date(t), P = pos(d.toISOString().slice(0, 10));
      ["Jupiter", "Saturn", "Rahu"].forEach((p) => { if (P[p].sign !== prev[p].sign) ev.push({ p, d, sign: P[p].sign }); });
      prev = P;
    }
    CACHE = { months, ev, start: pos("2027-01-01") };
    return CACHE;
  }
  function show(R, o, two) {
    const Y = year();
    const ms = Y.months.map((P, i) => { let s = 0; Object.keys(W).forEach((p) => { s += (FAV[p].includes(hFrom(R, P[p].sign)) ? 1 : -1) * W[p]; }); return { i, s, P }; });
    const sorted = ms.slice().sort((a, b) => b.s - a.s);
    const best = sorted.slice(0, 3).sort((a, b) => a.i - b.i), hard = sorted.slice(-2).sort((a, b) => a.i - b.i);
    const avg = ms.reduce((a, x) => a + x.s, 0) / 12, lo = Math.min(...ms.map((x) => x.s)), hi = Math.max(...ms.map((x) => x.s));
    const jH = hFrom(R, Y.start.Jupiter.sign), sH = hFrom(R, Y.start.Saturn.sign);
    const ss = [12, 1, 2].includes(sH) || Y.ev.some((e) => e.p === "Saturn" && [12, 1, 2].includes(hFrom(R, e.sign)));
    const theme = avg >= 3 ? "उन्नति का वर्ष" : FAV.Jupiter.includes(jH) ? "अवसरों का वर्ष" : ss ? "धैर्य और मज़बूती का वर्ष" : avg >= -1 ? "संतुलन का वर्ष" : "मेहनत और तैयारी का वर्ष";
    const py = o.dob ? red(+o.dob.slice(8, 10) + +o.dob.slice(5, 7) + 2 + 0 + 2 + 7) : 0;
    const P0 = PY[py];
    const TX = (e) => (e.p === "Jupiter" ? JUP : e.p === "Saturn" ? SAT : RAH)[hFrom(R, e.sign) - 1], pn = (p) => wd(C.PN[p]), R0 = RS[R - 1], M = (a) => a.map((x) => MON[x.i]).join(", ");
    const row = (a, b, c) => `<div><dt>${a}</dt><dd>${b}${c ? `<small>${c}</small>` : ""}</dd></div>`;
    const bar = (x) => { const v = Math.round(12 + 88 * (x.s - lo) / (hi - lo || 1)), k = best.includes(x) ? "g" : hard.includes(x) ? "w" : ""; return `<li class="${k}"><span>${MON[x.i]}</span><i><u style="width:${v}%"></u></i><b>${k === "g" ? "अच्छा" : k === "w" ? "सावधानी" : ""}</b></li>`; };
    const ask = (x, q, t) => `<button type="button" data-yx="${x}" data-yq="${q}">${t}</button>`;
    LAST = { R, o };
    out.innerHTML = `<div class="kn-top"><h2 tabindex="-1">${o.name ? `${esc(o.name)} का 2027` : "आपका 2027"}</h2><div class="kn-who"><p>${R0} राशि</p><button type="button" class="kn-lk" data-edit>विवरण बदलें</button></div></div>
      ${two ? `<div class="yr-two"><p>उस दिन चंद्रमा ने राशि बदली थी। जन्म समय भरिए, या दोनों राशियाँ देखिए:</p><div class="gm-snd">${two.map((x) => `<button type="button" data-r="${x}" aria-pressed="${x === R}">${RS[x - 1]}</button>`).join("")}</div></div>` : ""}
      <p class="yr-th">${theme}</p>
      <dl class="yr-dl">${row("गुरु", JUP[jH - 1], `साल की शुरुआत में आपकी राशि से ${ORD[jH - 1]} भाव में`)}${row("शनि", SAT[sH - 1], `साल की शुरुआत में आपकी राशि से ${ORD[sH - 1]} भाव में`)}${P0 ? row("अंक ज्योतिष", `पर्सनल ईयर ${nb(py)}: ${P0[0]}`, `${P0[1]} शुभ रंग: ${P0[2]}`) : ""}</dl>
      <section class="kn-s"><h2>महीने, एक नज़र में</h2><p>लंबी पट्टी वाला महीना ज़्यादा अनुकूल है। अच्छे महीनों में नई शुरुआत, इंटरव्यू या शुभ कार्य रखिए। सावधानी वाले महीनों में बड़ा जोखिम और जल्दबाज़ी टालिए।</p><ul class="yr-m">${ms.map(bar).join("")}</ul>
        <div class="gm-go"><button type="button" class="kn-btn line" data-share>मेरा 2027 कार्ड शेयर करें</button></div></section>
      <div id="yrAI" class="kn-s"></div>
      <section class="kn-s"><h2>2027 के बड़े ग्रह-परिवर्तन</h2>${Y.ev.length ? `<ul class="yr-ev">${Y.ev.map((e) => `<li><small>${dmy(e.d)} के आसपास</small><b>${pn(e.p)} ${RS[e.sign - 1]} में</b><p>${TX(e)}</p></li>`).join("")}</ul>` : "<p>2027 में गुरु, शनि या राहु राशि नहीं बदलते। पूरा साल ऊपर वाली स्थिति रहेगी।</p>"}
        <p><a class="kn-lk" href="${LG === "hi" ? "" : "en/"}${SLUG[R - 1]}-rashifal-2027.html">${R0} राशिफल 2027 विस्तार से पढ़ें</a></p></section>
      <section class="kn-s"><h2>इस साल सबसे ज़रूरी क्या है?</h2><p>एक चुनिए, ज्योतिष एक्सपर्ट आगे बताएँगे।</p><div class="yr-q">${ask("arjun", `मेरी चंद्र राशि ${R0} है। 2027 में मेरी नौकरी और काम कैसा रहेगा, और किस समय क्या करूँ?`, "नौकरी और काम")}${ask("meera", `मेरी चंद्र राशि ${R0} है। 2027 मेरी शादी और रिश्ते के लिए कैसा रहेगा?`, "शादी और रिश्ता")}${ask("arjun", `मेरी चंद्र राशि ${R0} है। 2027 में पैसे के मामले में कब आगे बढ़ूँ और कब सावधान रहूँ?`, "पैसा")}${ask("arjun", `मेरी चंद्र राशि ${R0} है। 2027 में पढ़ाई और परीक्षा के लिए कौन सा समय अच्छा है?`, "पढ़ाई और परीक्षा")}<button type="button" data-yx="arjun" data-yc="1">AI एक्सपर्ट से कॉल पर पूछें <small>पहले 2 मिनट मुफ़्त</small></button></div></section>`;
    CARD = () => C.share({ title: theme, sub: `${o.name ? o.name + " · " : ""}${R0} राशि`, big: nb(2027), bigSize: 150, bigSub: "मेरा साल", lines: ["अच्छे महीने: " + M(best), "सावधानी: " + M(hard)].concat(P0 ? [`पर्सनल ईयर ${nb(py)}: ${P0[0]} · रंग: ${P0[2]}`] : []), brand: BN ? "জ্যোতিষ তর্ক · JYOTISH TARK" : "", foot: "आप भी देखें, मुफ़्त" }, "mera-2027");
    document.body.classList.add("yr-done"); window.scrollTo(0, Math.max(0, out.getBoundingClientRect().top + window.scrollY - 84)); out.querySelector("h2").focus({ preventScroll: true });
    if (window.JTAIL) {
      const ctx = [
        "READING LANGUAGE: " + (BN ? "Bengali in Bengali script" : LG === "en" ? "English" : "Hindi in Devanagari") + ".",
        "Name: " + (o.name || "(not given)") + "; Moon sign: " + R0 + (two ? " (the Moon changed sign that day, so this may be " + two.map((x) => RS[x - 1]).join(" or ") + ")" : ""),
        "Year theme from the card: " + theme,
        "At the start of 2027: Jupiter in house " + jH + " from their sign (" + JUP[jH - 1] + "); Saturn in house " + sH + " (" + SAT[sH - 1] + ")" + (ss ? "; Sade Sati applies during 2027" : ""),
        "Big transits in 2027: " + (Y.ev.length ? Y.ev.map((e) => dmy(e.d) + ": " + pn(e.p) + " → " + RS[e.sign - 1] + " (house " + hFrom(R, e.sign) + "): " + TX(e)).join(" | ") : "none — the year stays as above"),
        "Best months: " + M(best) + "; caution months: " + M(hard),
        P0 ? "Personal year (numerology) " + py + ": " + P0[0] + " — " + P0[1] + " Lucky colour: " + P0[2] : "Personal year: not known (no birth date)"
      ].join("\n");
      window.JTAIL.block($("#yrAI"), { mode: "year", lang: LG, ctx, title: "आपके लिए 2027 का संदेश", load: "आपका संदेश लिखा जा रहा है…", note: "यह संदेश AI ने ऊपर की गणना से लिखा है।", q: "मेरे 2027 के बारे में मेरे लिए व्यक्तिगत संदेश लिखिए।" });
    }
    C.track("calc_2027", { rashi: R });
  }
  let CARD = null;
  out.addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    if ("edit" in b.dataset) { document.body.classList.remove("yr-done"); window.scrollTo(0, 0); const i = f.querySelector(mode === "birth" ? "#yrName" : "#yrRashi"); i.focus({ preventScroll: true }); }
    else if (b.dataset.r) show(+b.dataset.r, LAST.o, [...out.querySelectorAll("[data-r]")].map((x) => +x.dataset.r));
    else if ("share" in b.dataset) CARD();
    else if (b.dataset.yx && window.JT_ASK) {   // the AI expert carries on from the card (chat, or the call screen)
      window.JT_AI_PERSONA = b.dataset.yx; if (b.dataset.yc) window.JT_AI_CALLNOW = 1;
      C.track("calc_2027_next", { how: b.dataset.yc ? "call" : "chat" }); window.JT_ASK(b.dataset.yq || "");
    }
  });

  // ---------- the personal Varshphal report (varshphal-report.js builds and delivers it) ----------
  const V = window.JTVarshphal, pay = $("#yrPay"), PM = $("#yrPayMsg");
  function start() {
    const say = (m) => { PM.textContent = m; PM.hidden = !m; };
    if (!V || !pay) return;
    const late = V.PRICE !== 99; document.querySelectorAll("[data-vp-price]").forEach((x) => { x.textContent = "₹" + nb(V.PRICE); }); const nt = $("#yrNew"); if (nt) nt.hidden = late;
    function details() {
      setMode("birth"); const hid = document.body.classList.contains("yr-done"); document.body.classList.remove("yr-done");
      const o = read(true); if (o) { if (hid) document.body.classList.add("yr-done"); say(""); return o; }
      say("रिपोर्ट के लिए ऊपर फ़ॉर्म में नाम, जन्म समय और शहर भी भरिए।"); return null;
    }
    const lang = () => (document.querySelector("[name=yrLang]:checked") || {}).value || LG;
    function go(o, x) {
      try { localStorage.setItem("jt-vp-order", JSON.stringify(Object.assign({}, o, { ts: Date.now() }))); } catch (e) { /* works without it */ }
      const L = lang(), data = { name: o.name, dob: o.dob, lang: L, extra: { time: o.time, place: o.place, lat: o.lat, lng: o.lng } };
      const title = L === "en" ? "Varshphal 2027 report, ₹" + V.PRICE : "वर्षफल 2027 रिपोर्ट, ₹" + V.PRICE;
      if (window.JTCheckout && window.JTCheckout.enabled()) window.JTCheckout.pay("vp", data, Object.assign({ title, lang: L }, x || {}));
      else location.href = "https://wa.me/919236491389?text=" + encodeURIComponent(title + "\n" + o.name + ", " + o.dob + " " + o.time + ", " + o.place);
    }
    pay.addEventListener("click", (e) => { e.preventDefault(); const o = details(); if (!o) return; C.track("vp_report_click", {}); go(o); });
    if (window.JTPromo && window.JTCheckout && window.JTCheckout.enabled()) window.JTPromo.ui($("#yrPromo"), "vp", (off, h, msg, code) => {
      const o = details(); if (!o) { msg.textContent = "कोड सही है। पहले ऊपर नाम, जन्म समय और शहर भरिए।"; return false; }
      go(o, { promo: code }); return false;
    }, LG); else { const d = $("#yrPromo"); if (d) d.closest("details").hidden = true; }
  }
  start();
  if (location.hash === "#rashi") setMode("rashi");
})();
