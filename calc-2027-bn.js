// GENERATED: node tools/en/segtr.js calc-2027-bn --src calc-2027.js --out calc-2027-bn.js (words in tools/en/seg/calc-2027-bn.json). Do not edit by hand.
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
  const ORD = ["১ম", "২য়", "৩য়", "৪র্থ", "৫ম", "৬ষ্ঠ", "৭ম", "৮ম", "৯ম", "১০ম", "১১শ", "১২শ"];
  const JUP = ["দায়িত্ব ও আত্মবিকাশ; স্বাস্থ্য ও ওজনে নজর", "অর্থ সঞ্চয়, পরিবারে শুভ কাজ", "পরিশ্রম বেশি, ফল ধীরে; ভাই-বোনের সহযোগিতা", "বাড়ি ও পরিবারে নজর; মায়ের স্বাস্থ্য", "পড়াশোনা, সন্তান ও প্রেমের জন্য খুব শুভ", "কাজের চাপ, ঋণ ও খরচে নিয়ন্ত্রণ", "বিবাহ, অংশীদারি ও মান-সম্মানের যোগ", "বাধা ও অনিচ্ছার খরচ; ধৈর্য রাখুন", "ভাগ্য প্রবল; তীর্থ, গুরু ও উচ্চশিক্ষা", "কেরিয়ারে বদল; ভেবেচিন্তে সিদ্ধান্ত", "আয়, লাভ ও ইচ্ছাপূরণের প্রবল যোগ", "খরচ, যাত্রা ও আধ্যাত্মিকতা"];
  const SAT = ["সাড়েসাতির শিখর; পরিশ্রম বেশি, ধৈর্য জরুরি", "সাড়েসাতির শেষ পর্ব; অর্থ ও পরিবারে সংযম", "পরিশ্রমের পাকা ফল; সাহস বাড়বে", "ঢাইয়া (কণ্টক শনি); বাড়ি ও মনে চাপ", "পড়াশোনা ও সন্তান নিয়ে চিন্তা; ধৈর্য রাখুন", "বিরোধীদের উপর জয়, চাকরিতে স্থিরতা", "সম্পর্ক ও অংশীদারিতে দায়িত্ব", "ঢাইয়া (অষ্টম শনি); স্বাস্থ্য ও হঠাৎ বদলে সাবধানতা", "ভাগ্য ধীর; বড়দের সঙ্গে মতভেদ এড়ান", "কাজের বোঝা, তবে পরিশ্রমে পদ পাকা", "অনেক দিনের আটকে থাকা লাভ মিলবে", "সাড়েসাতির শুরু; খরচ ও ঘুমে নজর"];
  const RAH = ["মনে বিভ্রান্তি; বড় সিদ্ধান্ত ভেবেচিন্তে", "কথা ও খাওয়া-দাওয়ায় নিয়ন্ত্রণ", "সাহস ও নতুন যোগাযোগে লাভ", "বাড়িতে অশান্তি; সম্পত্তির কাগজ দেখে নিন", "জুয়া ও শর্টকাট এড়িয়ে চলুন", "বিরোধীদের উপর বিজয়", "সম্পর্কে ভুল বোঝাবুঝি এড়ান", "লুকোনো ঝুঁকি; স্বাস্থ্য পরীক্ষা", "প্রথার বাইরে ভাবনা", "কেরিয়ারে হঠাৎ বদল", "অপ্রত্যাশিত লাভ ও বড় যোগাযোগ", "বাজে খরচ ও বিদেশের সঙ্গে যোগ"];
  const PY = { 1: ["নতুন শুরু", "নতুন পরিকল্পনা, নতুন কাজ, আত্মনির্ভরতা; যা শুরু করবেন তা ৯ বছর চলবে।", "লাল / সোনালি"], 2: ["অংশীদারি", "ধৈর্য, সম্পর্ক ও সহযোগিতার বছর; তাড়াহুড়ো নয়, বোঝাপড়া।", "সাদা / ক্রিম"], 3: ["প্রকাশ", "সৃজনশীলতা, মেলামেশা ও নিজের কথা বলার বছর।", "হলুদ"], 4: ["ভিত", "পরিশ্রম, শৃঙ্খলা ও মজবুত ভিত গড়ার বছর।", "নীল-ধূসর"], 5: ["বদল", "যাত্রা, বদল ও নতুন অভিজ্ঞতার বছর; নমনীয় থাকুন।", "সবুজ"], 6: ["পরিবার", "বাড়ি, প্রেম, দায়িত্ব ও সেবার বছর।", "গোলাপি"], 7: ["আত্মচিন্তা", "শেখা, গবেষণা ও নিজের ভেতরে তাকানোর বছর; একা সময় দরকার।", "আকাশি / বেগুনি"], 8: ["সাফল্য", "অর্থ, পদ ও বড় লক্ষ্যের বছর; পরিশ্রমের হিসাব মিলবে।", "গাঢ় নীল"], 9: ["সমাপ্তি", "পুরোনো ছাড়া, শেষ করা ও দেওয়ার বছর; পরের চক্রের প্রস্তুতি।", "লাল / মেরুন"] };
  const red = (n) => { while (n > 9) n = String(n).split("").reduce((a, b) => a + +b, 0); return n; };

  function bad(el, m) { const e = el.closest(".kn-r").querySelector(".kn-e"); e.textContent = m; e.hidden = !m; if (m) el.setAttribute("aria-invalid", "true"); else el.removeAttribute("aria-invalid"); return m ? el : null; }
  // full = true: the paid report needs the name, the time and the city too
  function read(full) {
    const n = $("#yrName"), t = $("#yrTime"), p = $("#yrPlace");
    const b = [full ? bad(n, n.value.trim() ? "" : "নাম লিখুন।") : bad(n, ""), f.querySelector("[data-dmy]").jt.check(true), bad(t, full && !t.value ? "জন্মসময় লিখুন।" : ""), bad(p, (full || p.value.trim()) && !p.dataset.lat ? "তালিকা থেকে শহর বেছে নিন।" : "")].filter(Boolean)[0];
    if (b) { b.focus(); return null; }
    return { name: n.value.trim(), dob: $("#yrDob").value, time: t.value, place: p.value.trim(), lat: parseFloat(p.dataset.lat), lng: parseFloat(p.dataset.lng) };
  }
  f.addEventListener("submit", (e) => {
    e.preventDefault(); let o = { name: "" }, R = 0; const er = $("#yrErr"); er.hidden = true;
    if (mode === "rashi") { const s = $("#yrRashi"); R = +s.value; if (bad(s, R ? "" : "রাশি বেছে নিন।")) return s.focus(); }
    else { o = read(false); if (!o) return; }
    const b = f.querySelector("[type=submit]"), t = b.textContent; b.disabled = true; b.textContent = "২০২৭-এর গ্রহ দেখা হচ্ছে…";
    const end = (m) => { b.disabled = false; b.textContent = t; if (m) { er.textContent = m; er.hidden = false; } };
    C.ready(() => setTimeout(() => {
      try {
        let two = null;
        if (mode === "birth") {
          if (o.time && !isNaN(o.lat)) R = C.chart(o).P.Moon.sign;
          else { const d = C.dayMoon(o.dob); R = d.mid.sign; if (d.signChanges) two = [d.start.sign, d.end.sign]; }
        }
        show(R, o, two); end();
      } catch (x) { console.error(x); end("গণনা করা গেল না। আরেকবার চেষ্টা করুন।"); }
    }, 30), () => end("পাতা পুরো খোলেনি। ইন্টারনেট দেখে আবার চেষ্টা করুন।"));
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
    const theme = avg >= 3 ? "উন্নতির বছর" : FAV.Jupiter.includes(jH) ? "সুযোগের বছর" : ss ? "ধৈর্য ও দৃঢ়তার বছর" : avg >= -1 ? "ভারসাম্যের বছর" : "পরিশ্রম ও প্রস্তুতির বছর";
    const py = o.dob ? red(+o.dob.slice(8, 10) + +o.dob.slice(5, 7) + 2 + 0 + 2 + 7) : 0;
    const P0 = PY[py];
    const TX = (e) => (e.p === "Jupiter" ? JUP : e.p === "Saturn" ? SAT : RAH)[hFrom(R, e.sign) - 1], pn = (p) => wd(C.PN[p]), R0 = RS[R - 1], M = (a) => a.map((x) => MON[x.i]).join(", ");
    const row = (a, b, c) => `<div><dt>${a}</dt><dd>${b}${c ? `<small>${c}</small>` : ""}</dd></div>`;
    const bar = (x) => { const v = Math.round(12 + 88 * (x.s - lo) / (hi - lo || 1)), k = best.includes(x) ? "g" : hard.includes(x) ? "w" : ""; return `<li class="${k}"><span>${MON[x.i]}</span><i><u style="width:${v}%"></u></i><b>${k === "g" ? "ভালো" : k === "w" ? "সাবধান" : ""}</b></li>`; };
    const ask = (x, q, t) => `<button type="button" data-yx="${x}" data-yq="${q}">${t}</button>`;
    LAST = { R, o };
    out.innerHTML = `<div class="kn-top"><h2 tabindex="-1">${o.name ? `${esc(o.name)}-এর ২০২৭` : "আপনার ২০২৭"}</h2><div class="kn-who"><p>${R0} রাশি</p><button type="button" class="kn-lk" data-edit>তথ্য বদলান</button></div></div>
      ${two ? `<div class="yr-two"><p>সেদিন চন্দ্র রাশি বদলেছিল। জন্মসময় লিখুন, বা দুটি রাশিই দেখুন:</p><div class="gm-snd">${two.map((x) => `<button type="button" data-r="${x}" aria-pressed="${x === R}">${RS[x - 1]}</button>`).join("")}</div></div>` : ""}
      <p class="yr-th">${theme}</p>
      <dl class="yr-dl">${row("বৃহস্পতি", JUP[jH - 1], `বছরের শুরুতে আপনার রাশি থেকে ${ORD[jH - 1]} ভাবে`)}${row("শনি", SAT[sH - 1], `বছরের শুরুতে আপনার রাশি থেকে ${ORD[sH - 1]} ভাবে`)}${P0 ? row("সংখ্যাতত্ত্ব", `পার্সোনাল ইয়ার ${nb(py)}: ${P0[0]}`, `${P0[1]} শুভ রং: ${P0[2]}`) : ""}</dl>
      <section class="kn-s"><h2>মাসগুলি এক নজরে</h2><p>যে মাসের দাগ লম্বা, সেটি বেশি অনুকূল। ভালো মাসে নতুন শুরু, ইন্টারভিউ বা শুভ কাজ রাখুন। সাবধানের মাসে বড় ঝুঁকি ও তাড়াহুড়ো এড়ান।</p><ul class="yr-m">${ms.map(bar).join("")}</ul>
        <div class="gm-go"><button type="button" class="kn-btn line" data-share>আমার ২০২৭ কার্ড শেয়ার করুন</button></div></section>
      <div id="yrAI" class="kn-s"></div>
      <section class="kn-s"><h2>২০২৭-এর বড় গ্রহ-পরিবর্তন</h2>${Y.ev.length ? `<ul class="yr-ev">${Y.ev.map((e) => `<li><small>${dmy(e.d)}-এর কাছাকাছি</small><b>${pn(e.p)} ${RS[e.sign - 1]} রাশিতে</b><p>${TX(e)}</p></li>`).join("")}</ul>` : "<p>২০২৭-এ বৃহস্পতি, শনি বা রাহু রাশি বদলায় না। সারা বছর উপরের অবস্থানই থাকবে।</p>"}
        <p><a class="kn-lk" href="${LG === "hi" ? "" : "en/"}${SLUG[R - 1]}-rashifal-2027.html">${R0} রাশিফল ২০২৭ বিস্তারিত পড়ুন (ইংরেজিতে)</a></p></section>
      <section class="kn-s"><h2>এ বছর আপনার কাছে সবচেয়ে জরুরি কী?</h2><p>একটি বেছে নিন, জ্যোতিষ এক্সপার্ট বাকিটা বলবেন।</p><div class="yr-q">${ask("arjun", `আমার চন্দ্র রাশি ${R0}। ২০২৭-এ আমার চাকরি ও কাজ কেমন যাবে, আর কোন সময়ে কী করব?`, "চাকরি ও কাজ")}${ask("meera", `আমার চন্দ্র রাশি ${R0}। ২০২৭ আমার বিয়ে ও সম্পর্কের জন্য কেমন যাবে?`, "বিয়ে ও সম্পর্ক")}${ask("arjun", `আমার চন্দ্র রাশি ${R0}। ২০২৭-এ টাকার ব্যাপারে কখন এগোব আর কখন সাবধান থাকব?`, "টাকা")}${ask("arjun", `আমার চন্দ্র রাশি ${R0}। ২০২৭-এ পড়াশোনা ও পরীক্ষার জন্য কোন সময় ভালো?`, "পড়াশোনা ও পরীক্ষা")}<button type="button" data-yx="arjun" data-yc="1">AI এক্সপার্টকে কলে জিজ্ঞাসা করুন <small>প্রথম ২ মিনিট বিনামূল্যে</small></button></div></section>`;
    CARD = () => C.share({ title: theme, sub: `${o.name ? o.name + " · " : ""}${R0} রাশি`, big: nb(2027), bigSize: 150, bigSub: "আমার বছর", lines: ["ভালো মাস: " + M(best), "সাবধান: " + M(hard)].concat(P0 ? [`পার্সোনাল ইয়ার ${nb(py)}: ${P0[0]} · রং: ${P0[2]}`] : []), brand: BN ? "জ্যোতিষ তর্ক · JYOTISH TARK" : "", foot: "আপনিও দেখুন, বিনামূল্যে" }, "mera-2027");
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
      window.JTAIL.block($("#yrAI"), { mode: "year", lang: LG, ctx, title: "আপনার জন্য ২০২৭-এর বার্তা", load: "আপনার বার্তা লেখা হচ্ছে…", note: "এই বার্তাটি AI উপরের গণনা থেকে লিখেছে।", q: "আমার ২০২৭ নিয়ে আমার জন্য ব্যক্তিগত বার্তা লিখুন।" });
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
      say("রিপোর্টের জন্য উপরের ফর্মে নাম, জন্মসময় ও শহরও লিখুন।"); return null;
    }
    const lang = () => (document.querySelector("[name=yrLang]:checked") || {}).value || LG;
    function go(o, x) {
      try { localStorage.setItem("jt-vp-order", JSON.stringify(Object.assign({}, o, { ts: Date.now() }))); } catch (e) { /* works without it */ }
      const L = lang(), data = { name: o.name, dob: o.dob, lang: L, extra: { time: o.time, place: o.place, lat: o.lat, lng: o.lng } };
      const title = L === "en" ? "Varshphal 2027 report, ₹" + V.PRICE : "বর্ষফল ২০২৭ রিপোর্ট, ₹" + V.PRICE;
      if (window.JTCheckout && window.JTCheckout.enabled()) window.JTCheckout.pay("vp", data, Object.assign({ title, lang: L }, x || {}));
      else location.href = "https://wa.me/919236491389?text=" + encodeURIComponent(title + "\n" + o.name + ", " + o.dob + " " + o.time + ", " + o.place);
    }
    pay.addEventListener("click", (e) => { e.preventDefault(); const o = details(); if (!o) return; C.track("vp_report_click", {}); go(o); });
    if (window.JTPromo && window.JTCheckout && window.JTCheckout.enabled()) window.JTPromo.ui($("#yrPromo"), "vp", (off, h, msg, code) => {
      const o = details(); if (!o) { msg.textContent = "কোড ঠিক আছে। আগে উপরে নাম, জন্মসময় ও শহর লিখুন।"; return false; }
      go(o, { promo: code }); return false;
    }, LG); else { const d = $("#yrPromo"); if (d) d.closest("details").hidden = true; }
  }
  start();
  if (location.hash === "#rashi") setMode("rashi");
})();
