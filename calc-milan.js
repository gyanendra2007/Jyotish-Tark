/* Jyotish Tark: guna milan (ashtakoot, 36 guna) on guna-milan-calculator (hi, en) and bn/kundali-milan.
   The form is in the page (#gmForm: gb_… = boy, gg_… = girl; the _ keeps jt-site.js from filling both with one saved person); this file reads it, shows the result in #gmRes and
   makes the "send a link to your partner" form (#invite, #inv=, #res=; the details travel only inside the link).
   Points: JTCalc.ashtakoot. By name / by date / full: JTMilan.resolve (jt-naam-milan.js). Bengali words: JTBnMilan (bn-astro.js). */
(function () {
  "use strict";
  const C = window.JTCalc, { $, esc } = C, LG = document.documentElement.lang, EN = LG === "en", BN = LG === "bn";
  const T = (h, e, b) => (EN ? e : BN ? b : h), B = () => window.JTBnMilan;
  const N = (x) => (BN ? B().num(x) : String(x)), pt = (n) => N(n % 1 ? n.toFixed(1) : n), W = (x) => (BN ? B().label(x) : x);
  const RS = (s) => (BN ? B().RS[s - 1] : C.RASHI[s - 1]), NK = (n) => (BN ? B().NK[n - 1] : C.NAK[n - 1]);
  const BOY = T("लड़का", "Boy", "পাত্র"), GIRL = T("लड़की", "Girl", "পাত্রী"), END = EN ? "." : "।";
  const form = $("#gmForm"), res = $("#gmRes"), inv = $("#gmInv"), TPL = $("#gb_Box").cloneNode(true);
  const WAIT = `<p>${T("गणना हो रही है…", "Calculating…", "হিসাব হচ্ছে…")}</p>`;
  const FAIL = `<p class="kn-e">${T("पेज पूरा लोड नहीं हुआ। दोबारा कोशिश करें।", "The page did not load fully. Please try again.", "পাতা পুরো লোড হয়নি। আবার চেষ্টা করুন।")}</p>`;
  const MEAN = T("काम और अहं का तालमेल|आपसी आकर्षण|भाग्य और कुशलता|स्वभाव और निकटता|सोच का मेल|व्यवहार का मेल|प्रेम, परिवार और समृद्धि|परंपरा में संतान और कुल", "Work and ego in step|Mutual attraction|Fortune and well-being|Nature and closeness|Meeting of minds|Behaviour|Love, family and prosperity|Children and family line, by tradition", "কাজ ও অহংয়ের মিল|পারস্পরিক আকর্ষণ|ভাগ্য ও কুশল|স্বভাব ও ঘনিষ্ঠতা|চিন্তার মিল|আচরণের মিল|ভালোবাসা, পরিবার ও সমৃদ্ধি|প্রথায় সন্তান ও বংশ").split("|");
  const top = (el) => { window.scrollTo(0, Math.max(0, el.getBoundingClientRect().top + window.scrollY - 84)); const h = el.querySelector("h1,h2"); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } };

  // ---------- form ----------
  function bad(el, msg) { const r = el.closest(".kn-r"), e = $(".kn-e", r); e.textContent = msg; e.hidden = !msg; if (msg) el.setAttribute("aria-invalid", "true"); else el.removeAttribute("aria-invalid"); return msg ? el : null; }
  function read(p) {
    const o = C.read(p, {}).o;
    if (o.place && isNaN(o.lat) && window.BirthChartCalculator) {   // a typed city that was not tapped in the list
      const hit = (window.BirthChartCalculator.searchPlaces(o.place, 1) || [])[0];
      if (hit) { o.place = hit.label; o.lat = hit.lat; o.lng = hit.lng; }
    }
    return o;
  }
  const dmy = (p, must) => $("#" + p + "Dob").closest("[data-dmy]").jt.check(must);
  const stop = (el) => { el.focus({ preventScroll: true }); (el.closest(".kn-r") || el).scrollIntoView({ block: "center" }); };
  const mode = () => (form.dataset.mode === "name" ? "name" : "birth");
  function setMode(m) { form.dataset.mode = m; const r = form.querySelector(`input[name=gmMode][value=${m}]`); if (r) r.checked = true; form.querySelectorAll(".kn-e").forEach((e) => { e.hidden = true; }); form.querySelectorAll("[aria-invalid]").forEach((e) => e.removeAttribute("aria-invalid")); }
  form.querySelectorAll("input[name=gmMode]").forEach((r) => r.addEventListener("change", () => { setMode(r.value); C.track("milan_mode", { mode: r.value }); }));
  ["gb_", "gg_"].forEach((p) => { C.placeSearch($("#" + p + "Place"), $("#" + p + "PlaceList")); $("#" + p + "Name").addEventListener("input", (e) => bad(e.target, "")); });
  window.JTDmy.init(form);

  let pick = {}, lastNames = "";
  form.addEventListener("submit", (e) => { e.preventDefault(); match(); });
  function match() {
    const nm = mode() === "name", X = [["gb_", BOY], ["gg_", GIRL]]; let first = null;
    X.forEach(([p]) => { const f = nm ? bad($("#" + p + "Name"), $("#" + p + "Name").value.trim() ? "" : T("नाम लिखिए, हिंदी या अंग्रेज़ी में।", "Write the name, in English or Hindi.", "নাম লিখুন, বাংলা বা ইংরেজিতে।")) : (bad($("#" + p + "Name"), ""), dmy(p, true)); first = first || f; });
    if (first) return stop(first);
    const [a, b] = X.map(([p]) => { const o = read(p); return nm ? { name: o.name, dob: "", time: "", place: "", lat: NaN, lng: NaN } : o; });
    const key = a.name + "|" + b.name; if (key !== lastNames) { pick = {}; lastNames = key; }
    const go = () => {
      let r; try { r = window.JTMilan.resolve(a, b, pick); } catch (er) { res.innerHTML = FAIL; return; }
      if (r.badName) { res.innerHTML = ""; return stop(bad($(r.badName === "b" ? "#gg_Name" : "#gb_Name"), T("यह नाम पढ़ा नहीं जा सका। हिंदी या अंग्रेज़ी में लिखिए।", "This name could not be read. Please write it in English or Hindi.", "এই নাম পড়া গেল না। বাংলা বা ইংরেজিতে লিখুন।"))); }
      show(a, b, r);
    };
    res.innerHTML = WAIT;
    if (nm) go(); else C.ready(go, () => { res.innerHTML = FAIL; });
  }
  function edit(m) { document.body.classList.remove("gm-done", "gm-inv"); inv.innerHTML = ""; if (m) setMode(m); const f = m === "birth" ? ["#gb_Dob", "#gg_Dob"].map((s) => $(s)).filter((x) => !x.value).map((x) => $("[data-d]", x.closest("[data-dmy]")))[0] || ["#gb_Time", "#gb_Place", "#gg_Time", "#gg_Place"].map((s) => $(s)).filter((x) => !x.value)[0] : null; res.innerHTML = ""; if (f) stop(f); else window.scrollTo(0, 0); }

  // ---------- result ----------
  const verdict = (t) => (t >= 32 ? T("उत्तम मेल", "Excellent match", "উত্তম মিল") : t >= 25 ? T("अच्छा मेल", "Good match", "ভালো মিল") : t >= 18 ? T("सामान्य मेल", "Average match", "সাধারণ মিল") : T("18 से कम गुण", "Fewer than 18 points", "১৮-র কম গুণ"));
  const MLV = (m) => (m.level === "none" ? T("मांगलिक नहीं", "not manglik", "মাঙ্গলিক নন") : m.level === "mild" ? T("आंशिक मांगलिक", "partly manglik", "আংশিক মাঙ্গলিক") : T("मांगलिक", "manglik", "মাঙ্গলিক"));
  function sentence(K, t) {
    const lost = K.map((k, i) => [BN ? B().KN[i][0] : k.k, k.max - k.s]).filter((x) => x[1] >= 3).sort((x, y) => y[1] - x[1]).slice(0, 3).map((x) => `${x[0]} (${pt(x[1])})`).join(", ");
    const m = t >= 18 ? T("परंपरा में 18 या ज़्यादा गुण विवाह योग्य माने जाते हैं।", "Tradition considers 18 or more points fit for marriage.", "প্রথায় ১৮ বা তার বেশি গুণ বিবাহযোগ্য ধরা হয়।") : T("परंपरा में 18 से कम गुण पर दोनों की पूरी कुंडली देखकर ही राय बनाई जाती है।", "Below 18, tradition looks at both full charts before forming a view.", "প্রথায় ১৮-র কম হলে দুজনের পুরো কোষ্ঠী দেখেই মত দেওয়া হয়।");
    return m + (lost ? " " + T(`सबसे ज़्यादा अंक यहाँ कटे: ${lost}।`, `Most points were lost here: ${lost}.`, `সবচেয়ে বেশি গুণ কমেছে এখানে: ${lost}।`) : "");
  }
  function levelBox(na, nb, r) {
    if (!r || r.level === "full") return "";
    const add = `<button type="button" class="kn-lk" data-add>${T("जन्म विवरण जोड़कर सही मिलान देखें", "Add birth details for the accurate match", "জন্মতথ্য দিয়ে সঠিক মিলান দেখুন")}</button>`;
    if (r.level === "date") return `<div class="gm-lv"><p><b>${T("यह अनुमान है।", "This is an estimate.", "এটি অনুমান।")}</b> ${T("दोनों का जन्म समय और शहर पूरा नहीं है, इसलिए मंगल दोष नहीं जाँचा गया।", "The birth time and city are not complete for both, so Mangal dosha was not checked.", "দুজনের জন্মসময় ও শহর সম্পূর্ণ নেই, তাই মঙ্গল দোষ দেখা হয়নি।")}${r.vague[0] || r.vague[1] ? " " + T("उस दिन चंद्रमा का नक्षत्र बदला था, इसलिए अंक बदल भी सकते हैं।", "The Moon changed its nakshatra that day, so the points may differ.", "সেদিন চন্দ্রের নক্ষত্র বদলেছিল, তাই গুণ বদলাতেও পারে।") : ""}</p>${add}</div>`;
    const bnA = (x) => (BN && window.JTBangla && window.JTBangla.translit ? window.JTBangla.translit(x) : BN ? String(x).replace(/[ऀ-ॿ]/g, (c) => String.fromCharCode(c.charCodeAt(0) + 0x80)) : x);
    const HINT = { "त": "soft t", "ट": "hard t", "द": "soft d", "ड": "hard d", "थ": "soft th", "ठ": "hard th", "ध": "soft dh", "ढ": "hard dh", "ए": "as in Ekta", "इ": "as in Isha" };
    const ch = (c, k, n) => (!c || c.length < 2 ? "" : `<p>${T(`“${esc(n)}” किस ध्वनि से शुरू होता है?`, `Which sound does “${esc(n)}” start with?`, `“${esc(n)}” কোন ধ্বনি দিয়ে শুরু?`)}</p><div class="gm-snd">${c.map((x, i) => `<button type="button" data-pk="${k}" data-i="${i}" aria-pressed="${(pick[k] || 0) === i}">${esc(bnA(x.ak))}${EN && HINT[x.ak[0]] ? " · " + HINT[x.ak[0]] : ""}</button>`).join("")}</div>`);
    return `<div class="gm-lv"><p><b>${T("नाम से मिलान, पहली झलक।", "Matched by name, a first look.", "নাম দিয়ে মিলান, প্রথম আভাস।")}</b> ${T(`नाम के पहले अक्षर से राशि मानी गई: ${esc(na)} (${r.ma.ak}), ${esc(nb)} (${r.mb.ak})। जन्म विवरण से मिलान ज़्यादा भरोसेमंद माना जाता है।`, `The sign was taken from the first sound of each name: ${esc(na)} (${r.ma.ak}), ${esc(nb)} (${r.mb.ak}). Matching by birth details is considered more reliable.`, `নামের প্রথম অক্ষর থেকে রাশি ধরা হয়েছে: ${esc(na)} (${esc(bnA(r.ma.ak))}), ${esc(nb)} (${esc(bnA(r.mb.ak))})। জন্মতথ্য দিয়ে মিলান বেশি নির্ভরযোগ্য ধরা হয়।`)}</p>${ch(r.ca, "a", na)}${ch(r.cb, "b", nb)}${add}</div>`;
  }
  function doshas(K, notes, r, na, nb) {
    const H = (n) => /^(नाड़ी|There is Nadi)/.test(n) ? "n" : /^(भकूट|There is Bhakoot|Bhakoot)/.test(n) ? "b" : "g", by = {};
    notes.forEach((n) => { by[H(n)] = n; });
    const par = (n) => /परिहार|cancellation/.test(n);
    const say = (n) => (BN ? B().note(n) : n).replace(/ — /g, EN ? ". " : ", ").replace(/\. ([a-z])/g, (m, c) => ". " + c.toUpperCase());
    const row = (t, k) => { const n = by[k]; return `<div><h3>${t} <span class="${n && !par(n) ? "see" : "ok"}">${!n ? T("नहीं है", "Not present", "নেই") : par(n) ? T("है, परिहार भी है", "Present, but cancelled", "আছে, পরিহারও আছে") : T("है", "Present", "আছে")}</span></h3>${n ? `<p>${say(n)}</p>` : ""}</div>`; };
    let mg;
    if (r.mga && r.mgb) {
      const x = r.mga.level !== "none", y = r.mgb.level !== "none";
      const t = x === y ? (x ? T("दोनों मांगलिक हैं, इसलिए परंपरा में दोष संतुलित माना जाता है।", "Both are manglik, so tradition treats the dosha as balanced.", "দুজনেই মাঙ্গলিক, তাই প্রথায় দোষ একে অপরকে কাটিয়ে দেয় ধরা হয়।") : "") : T("एक मांगलिक है और दूसरा नहीं। कई बार दोष कम करने वाले कारण भी होते हैं, इसलिए पूरी कुंडली देखकर ही राय बनाएँ।", "One is manglik and the other is not. Often there are factors that reduce the dosha, so form a view only from the full charts.", "একজন মাঙ্গলিক, অন্যজন নন। অনেক সময় দোষ কমার কারণও থাকে, তাই পুরো কোষ্ঠী দেখে মত নিন।");
      mg = `<div><h3>${T("मंगल दोष", "Mangal dosha", "মঙ্গল দোষ")} <span class="${x === y ? "ok" : "see"}">${!x && !y ? T("नहीं है", "Not present", "নেই") : x === y ? T("संतुलित", "Balanced", "ভারসাম্যপূর্ণ") : T("एक को है", "In one chart", "একজনের আছে")}</span></h3><p>${esc(na)}: ${MLV(r.mga)}, ${esc(nb)}: ${MLV(r.mgb)}${END}${t ? " " + t : ""}</p></div>`;
    } else mg = `<div><h3>${T("मंगल दोष", "Mangal dosha", "মঙ্গল দোষ")} <span>${T("नहीं जाँचा", "Not checked", "দেখা হয়নি")}</span></h3><p>${T("इसके लिए दोनों का जन्म समय और शहर चाहिए।", "This needs the birth time and city of both.", "এর জন্য দুজনের জন্মসময় ও শহর দরকার।")}</p></div>`;
    return `<div class="gm-d">${row(T("नाड़ी दोष", "Nadi dosha", "নাড়ী দোষ"), "n")}${row(T("भकूट दोष", "Bhakoot dosha", "ভকূট দোষ"), "b")}${row(T("गण दोष", "Gana dosha", "গণ দোষ"), "g")}${mg}</div>`;
  }
  // the paid report page opens with the same details in its form (jt-site.js fills jt_pf)
  const REP = T("vivah-milan-report.html", "en/vivah-milan-report.html", "en/vivah-milan-report.html");
  function carry(a, b) {
    const f = [];
    [["b", a], ["g", b]].forEach(([p, o]) => { f.push(["#" + p + "Name", o.name || ""], ["#" + p + "Dob", o.dob || ""], ["#" + p + "Time", o.time || ""]); f.push(isNaN(o.lat) ? ["#" + p + "Place", ""] : ["#" + p + "Place", o.place, o.lat, o.lng]); });
    try { sessionStorage.setItem("jt_pf", JSON.stringify({ to: REP, f, s: "#rpForm", wait: 1, t: Date.now() })); } catch (e) { /* the page opens empty */ }
  }
  function show(a, b, r, extra) {
    const { K, total, notes } = C.ashtakoot(r.ma, r.mb), na = a.name || BOY, nb = b.name || GIRL, tick = (n, w) => `<span style="left:${n / 36 * 100}%"><em>${N(n)}</em></span>`;
    const who = (n, m) => `${esc(n)}: ${RS(m.sign)}, ${NK(m.nak)}`;
    document.body.classList.add("gm-done"); inv.innerHTML = "";
    res.innerHTML = `<div class="kn">
      <div class="kn-top"><h2 tabindex="-1">${T(`${esc(na)} और ${esc(nb)} का मिलान`, `${esc(na)} and ${esc(nb)}`, `${esc(na)} ও ${esc(nb)}-র মিলান`)}</h2>
        <div class="kn-who"><p>${who(na, r.ma)}<br>${who(nb, r.mb)}</p></div><button type="button" class="kn-lk" data-edit>${T("विवरण बदलें", "Change details", "তথ্য বদলান")}</button></div>
      <div class="gm-sc"><div><strong>${pt(total)}<small> / ${N(36)}</small></strong><b>${verdict(total)}</b></div>
        <div class="gm-bar" aria-hidden="true"><i style="width:${total / 36 * 100}%"></i>${tick(18)}${tick(25)}${tick(32)}</div>
        <p class="gm-one">${sentence(K, total)}</p></div>
      ${levelBox(na, nb, r)}
      <div class="kn-ai" id="gmMeera"></div>
      <div class="kn-s"><h2>${T("दोष और परिहार", "Doshas and cancellations", "দোষ ও পরিহার")}</h2>${doshas(K, notes, r, na, nb)}</div>
      <div class="kn-s"><h2>${T("आठों कूट के अंक", "Points for all eight kootas", "আট কূটের গুণ")}</h2>
        <ul class="gm-k">${K.map((k, i) => `<li><span><b>${BN ? B().KN[i][0] : k.k}</b> <small>${MEAN[i]}</small><small>${esc(na)}: ${esc(W(k.b))}, ${esc(nb)}: ${esc(W(k.g))}</small></span><span class="${k.s === 0 ? "z" : k.s === k.max ? "f" : ""}">${pt(k.s)} <i>/ ${N(k.max)}</i></span></li>`).join("")}</ul>
        <p class="rp-sm">${T("अलग-अलग पंचांगों में योनि और वश्य की तालिका थोड़ी अलग होती है, इसलिए 1 या 2 अंक का फ़र्क दिख सकता है।", "Almanacs differ slightly in the Yoni and Vashya tables, so you may see a difference of 1 or 2 points.", "বিভিন্ন পঞ্জিকায় যোনি ও বশ্যের সারণি একটু আলাদা, তাই ১-২ গুণের তফাত দেখা যেতে পারে।")}</p></div>
      <div class="kn-s"><h2>${T("36 गुण के आगे क्या देखें", "What to check beyond the 36 points", "৩৬ গুণের পরে কী দেখবেন")}</h2>
        <p>${T("गुण मिलान सिर्फ़ चंद्रमा से होता है। विवाह मिलान रिपोर्ट दोनों की पूरी कुंडली, साझा अनुकूल समय और 2027 के आप दोनों के मुहूर्त देखती है। आपका विवरण वहाँ भरा हुआ मिलेगा।", "Guna milan looks only at the Moon. The Marriage Match Report reads both full charts, the time that favours you both and the 2027 muhurats that suit you both. Your details will already be filled in there.", "গুণ মিলান শুধু চন্দ্র থেকে হয়। বিবাহ মিলান রিপোর্ট (হিন্দি বা ইংরেজিতে) দুজনের পুরো কোষ্ঠী, দুজনের অনুকূল সময় আর ২০২৭-এর মুহূর্ত দেখে। আপনার তথ্য সেখানে ভরা থাকবে।")}</p>
        <div class="gm-go"><a class="kn-btn" href="${REP}#rp-form" data-rep="vivah">${T("पूरी रिपोर्ट देखें, ₹399", "See the full report, ₹399", "পুরো রিপোর্ট দেখুন, ₹৩৯৯")}</a>
          <p class="gm-lks"><a class="rp-lk" href="${REP}#rp-form" data-rep="milan">${T("सिर्फ़ मिलान पत्र की PDF, ₹49", "Only the Milan Patra PDF, ₹49", "শুধু মিলান পত্রের PDF, ₹৪৯")}</a></p></div>
        <div class="gm-lks"><button type="button" class="kn-lk" id="gmShare">${T("रिज़ल्ट शेयर करें", "Share the result", "ফল শেয়ার করুন")}</button><a class="kn-lk" href="${EN || BN ? "en/" : ""}consultation.html">${T("ज्योतिषी से सशुल्क परामर्श", "Paid consultation with the astrologer", "জ্যোতিষীর সশুল্ক পরামর্শ")}</a></div></div>
      ${extra || ""}</div>`;
    $("#gmShare").addEventListener("click", () => C.share({ title: T("गुण मिलान", "Guna Milan", "কোষ্ঠী মিলান"), sub: `${na} + ${nb}`, big: `${pt(total)}/${N(36)}`, bigSize: 110, bigSub: verdict(total), lines: [`${RS(r.ma.sign)} + ${RS(r.mb.sign)}`, [7, 6, 5].map((i) => `${BN ? B().KN[i][0] : K[i].k} ${pt(K[i].s)}/${N(K[i].max)}`).join(" · ")], foot: T("मुफ़्त गुण मिलान", "Free guna milan", "বিনামূল্যে কোষ্ঠী মিলান") }, "guna-milan"));
    res.onclick = (e) => {
      const q = e.target.closest("[data-pk],[data-add],[data-edit],[data-rep]"); if (!q) return;
      if (q.dataset.pk) { pick[q.dataset.pk] = +q.dataset.i; return match(); }
      if (q.dataset.rep) { carry(a, b); return C.track("milan_offer_click", { product: q.dataset.rep, level: r.level, total }); }
      if (location.hash) history.replaceState(null, "", location.pathname + location.search);
      edit(q.hasAttribute("data-add") ? "birth" : "");
    };
    window.JTMilan.summary($("#gmMeera"), { lang: EN ? "en" : BN ? "bn" : "hi", level: r.level, total, K: BN ? K.map((k, i) => ({ k: B().KN[i][0], s: k.s, max: k.max, b: W(k.b), g: W(k.g) })) : K, notes: BN ? notes.map((n) => B().note(n)) : notes,
      a: { n: na, r: RS(r.ma.sign), k: NK(r.ma.nak) }, b: { n: nb, r: RS(r.mb.sign), k: NK(r.mb.nak) }, mangal: r.mga && r.mgb ? `${na}: ${r.mga.level}; ${nb}: ${r.mgb.level}` : "" });
    top(res); C.track(BN ? "bn_milan" : "calc_milan", { total, level: r.level });
  }

  // ---------- partner link: the details travel only inside the link (#inv= / #res=) ----------
  const enc = (o) => btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  const dec = (s) => { try { return JSON.parse(decodeURIComponent(escape(atob(s.replace(/-/g, "+").replace(/_/g, "/"))))); } catch (e) { return null; } };
  const pack = (o, g) => ({ n: o.name || "", d: o.dob, t: o.time || "", p: o.place || "", la: isNaN(o.lat) ? "" : +(+o.lat).toFixed(4), lo: isNaN(o.lng) ? "" : +(+o.lng).toFixed(4), g });
  const unpack = (x) => ({ name: x.n || "", dob: x.d, time: x.t || "", place: x.p || "", lat: x.la === "" ? NaN : +x.la, lng: x.lo === "" ? NaN : +x.lo });
  const url = () => location.href.split("#")[0].split("?")[0];
  // one person's boxes, copied from the page's own form with other ids
  function person(p) {
    const d = TPL.cloneNode(true); d.id = p + "Box"; $(".gm-h", d).remove(); d.classList.remove("gm-p"); if (p === "iv_") $(".kn-l .gm-b", d).remove();
    d.querySelectorAll("[id^=gb_],[for^=gb_],[aria-controls^=gb_]").forEach((x) => ["id", "for", "aria-controls"].forEach((k) => { const v = x.getAttribute(k); if (v && v.startsWith("gb_")) x.setAttribute(k, p + v.slice(3)); }));
    return d.outerHTML;
  }
  function wire(p) { window.JTDmy.init(inv); C.placeSearch($("#" + p + "Place"), $("#" + p + "PlaceList")); }
  function invite() {
    document.body.classList.add("gm-inv"); res.innerHTML = "";
    inv.innerHTML = `<h2 tabindex="-1">${T("साथी को लिंक भेजकर मिलान", "Match by sending your partner a link", "সঙ্গীকে লিংক পাঠিয়ে মিলান")}</h2><p class="rp-lead">${T("अपना विवरण भरें और लिंक भेजें। साथी अपनी जन्म तिथि भरेंगे और दोनों का मिलान खुल जाएगा। आपका विवरण सिर्फ़ उस लिंक के अंदर रहता है।", "Fill in your details and send the link. Your partner adds their date of birth and the match opens. Your details stay only inside that link.", "নিজের তথ্য দিন আর লিংক পাঠান। সঙ্গী নিজের জন্মতারিখ দিলেই দুজনের মিলান খুলবে। আপনার তথ্য শুধু ওই লিংকের ভেতরে থাকে।")}</p>
      <form id="ivForm" class="kn-f" novalidate autocomplete="off"><fieldset class="kn-r"><legend>${T("मैं हूँ", "I am", "আমি")}</legend><div class="kn-g two"><label><input type="radio" name="ivSelf" value="m" checked><span>${BOY}</span></label><label><input type="radio" name="ivSelf" value="f"><span>${GIRL}</span></label></div></fieldset>${person("iv_")}
        <div class="gm-go"><button type="submit" class="kn-btn">${T("लिंक बनाएँ", "Make the link", "লিংক তৈরি করুন")}</button></div></form><div id="ivOut"></div><button type="button" class="kn-lk" data-back>${T("दोनों का विवरण खुद भरूँगा/भरूँगी", "I will fill in both myself", "দুজনের তথ্য নিজেই দেব")}</button>`;
    wire("iv_"); top(inv);
    $("[data-back]", inv).addEventListener("click", () => { if (location.hash) history.replaceState(null, "", location.pathname + location.search); edit(""); });
    $("#ivForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const n = $("#iv_Name"), f = bad(n, n.value.trim() ? "" : T("अपना नाम लिखिए।", "Write your name.", "নিজের নাম লিখুন।")), d = dmy("iv_", true); if (f || d) return stop(f || d);
      const o = read("iv_"), link = url() + "#inv=" + enc(pack(o, inv.querySelector("[name=ivSelf]:checked").value));
      const msg = T(`${o.name} ने ज्योतिष तर्क पर आपके साथ कुंडली मिलान शुरू किया है। अपनी जन्म तिथि भरिए और हमारा गुण मिलान देखिए: ${link}`, `${o.name} has started a kundali match with you on Jyotish Tark. Add your date of birth and see our match: ${link}`, `${o.name} জ্যোতিষ তর্কে আপনার সঙ্গে কোষ্ঠী মিলান শুরু করেছেন। নিজের জন্মতারিখ দিন আর আমাদের মিলান দেখুন: ${link}`);
      $("#ivOut").innerHTML = `<div class="kn-s"><h2>${T("आपका लिंक तैयार है", "Your link is ready", "আপনার লিংক তৈরি")}</h2><div class="gm-go"><a class="kn-btn pay" target="_blank" rel="noopener" href="${C.waShare(msg)}">${T("WhatsApp पर भेजें", "Send on WhatsApp", "WhatsApp-এ পাঠান")}</a></div><button class="kn-lk" type="button" id="ivCopy">${T("लिंक कॉपी करें", "Copy the link", "লিংক কপি করুন")}</button></div>`;
      const cp = $("#ivCopy"); cp.addEventListener("click", async () => { try { await navigator.clipboard.writeText(link); cp.textContent = T("कॉपी हो गया", "Copied", "কপি হয়েছে"); } catch (er) { prompt("", link); } });
      $("#ivOut").scrollIntoView({ block: "center" }); C.track("milan_invite_create", { exact: !!(o.time && !isNaN(o.lat)) });
    });
  }
  function runPair(A, Bp) { // both packed
    const boy = unpack(A.g === "m" ? A : Bp), girl = unpack(A.g === "m" ? Bp : A);
    res.innerHTML = WAIT;
    C.ready(() => {
      try {
        const link = url() + "#res=" + enc([A, Bp]), to = esc(A.n || T("साथी", "your partner", "সঙ্গী"));
        show(boy, girl, window.JTMilan.resolve(boy, girl, {}), `<div class="kn-s"><h2>${T("यह रिज़ल्ट आप दोनों के लिए है", "This result is for both of you", "এই ফল দুজনের জন্য")}</h2><p class="gm-lks"><a class="kn-lk" target="_blank" rel="noopener" href="${C.waShare(T(`हमारे कुंडली मिलान का रिज़ल्ट: ${link}`, `Our kundali match result: ${link}`, `আমাদের কোষ্ঠী মিলানের ফল: ${link}`))}">${T(`${to} को WhatsApp पर भेजें`, `Send to ${to} on WhatsApp`, `${to}-কে WhatsApp-এ পাঠান`)}</a></p></div>`);
        C.track("milan_invite_result", {});
      } catch (er) { res.innerHTML = FAIL; }
    }, () => { res.innerHTML = FAIL; });
  }
  function boot() {
    const h = location.hash;
    if (h === "#invite") return invite();
    if (h.startsWith("#res=")) { const v = dec(h.slice(5)); if (Array.isArray(v) && v[0] && v[1]) { document.body.classList.add("gm-inv"); runPair(v[0], v[1]); } return; }
    if (!h.startsWith("#inv=")) return;
    const A = dec(h.slice(5)); if (!A || !A.d) return;
    const other = A.g === "m" ? "f" : "m", n = esc(A.n || "");
    document.body.classList.add("gm-inv");
    inv.innerHTML = `<h2 tabindex="-1">${T(`${n || "किसी"} ने आपके साथ कुंडली मिलान शुरू किया है`, `${n || "Someone"} has started a kundali match with you`, `${n || "কেউ"} আপনার সঙ্গে কোষ্ঠী মিলান শুরু করেছেন`)}</h2><p class="rp-lead">${T("अपना विवरण भरें। आप दोनों का गुण मिलान तुरंत खुलेगा।", "Fill in your details. The match for both of you opens at once.", "নিজের তথ্য দিন। দুজনের মিলান সঙ্গে সঙ্গে খুলবে।")}</p>
      <form id="rvForm" class="kn-f" novalidate autocomplete="off">${person("rv_")}<div class="gm-go"><button type="submit" class="kn-btn">${T("हमारा मिलान देखें", "See our match", "আমাদের মিলান দেখুন")}</button></div></form>`;
    wire("rv_");
    $("#rvForm").addEventListener("submit", (e) => { e.preventDefault(); const d = dmy("rv_", true); if (d) return stop(d); runPair(A, pack(read("rv_"), other)); });
    C.track("milan_invite_open", {});
  }
  const ib = $("#gmInviteGo"); if (ib) ib.addEventListener("click", invite);
  window.addEventListener("hashchange", () => { if (location.hash === "#invite") invite(); });
  boot();
})();
