/* Jyotish Tark: Family Varshphal 2027 page (hi, en, bn). Members are added one at a time; then a free table shows which
   month suits whom (the same month ratings as the paid report, varshphal-report.js), then the ₹299 pack. */
(function () {
  "use strict";
  var S = window.JTStore, V = window.JTVarshphal; if (!S || !V || !document.getElementById("fmForm")) return;
  var C = S.C, $ = S.$, esc = S.esc, G = document.documentElement.lang, EN = G === "en", BN = G === "bn", T = function (h, e, b) { return EN ? e : BN ? b : h; };
  var wd = function (x) { return BN && window.JT_BNR ? window.JT_BNR(x) : x; }, nb = function (x) { return BN ? String(x).replace(/\d/g, function (d) { return "০১২৩৪৫৬৭৮৯"[d]; }) : String(x); };
  var MON = C.MON.map(wd), RS = C.RASHI.map(wd), KEY = "jt-fam", MAX = 4;
  var form = $("#fmForm"), nm = $("#fam1Name"), dmy = form.querySelector("[data-dmy]"), tm = $("#fam1Time"), pl = $("#fam1Place"), list = $("#fmList"), go = $("#fmGo"), out = $("#fmRes"), msg = $("#fmPayMsg");
  var L = (S.ls.get(KEY) || []).filter(function (o) { return o && o.name && o.dob && o.time && !isNaN(o.lat); }).slice(0, MAX), edit = -1, adding = false, CALC = null;
  C.placeSearch(pl, $("#fam1PlaceList"));

  function bad(el, m) { var e = el.closest(".kn-r").querySelector(".kn-e"); e.textContent = m; e.hidden = !m; if (m) el.setAttribute("aria-invalid", "true"); else el.removeAttribute("aria-invalid"); return m ? el : null; }
  function fill(o) {
    o = o || {}; nm.value = o.name || ""; $("#fam1Dob").value = o.dob || ""; form.querySelectorAll("[data-d],[data-m],[data-y]").forEach(function (i) { i.value = ""; }); dmy.jt.from(); tm.value = o.time || ""; pl.value = o.place || "";
    if (o.place && !isNaN(parseFloat(o.lat))) { pl.dataset.lat = o.lat; pl.dataset.lng = o.lng; } else { delete pl.dataset.lat; delete pl.dataset.lng; }
    [nm, tm, pl].forEach(function (x) { bad(x, ""); }); dmy.jt.err("");
  }
  var ORD = T(["पहला सदस्य", "दूसरा सदस्य", "तीसरा सदस्य", "चौथा सदस्य"], ["First member", "Second member", "Third member", "Fourth member"], ["প্রথম সদস্য", "দ্বিতীয় সদস্য", "তৃতীয় সদস্য", "চতুর্থ সদস্য"]);
  var dt = function (s) { var p = s.split("-"); return nb(+p[2]) + " " + MON[+p[1] - 1] + " " + nb(p[0]); };
  function draw() {
    var open = edit >= 0 || L.length < 2 || adding, last = L[L.length - 1];
    list.hidden = !L.length;
    list.innerHTML = L.map(function (o, i) { return '<li><span><b>' + esc(o.name) + "</b><small>" + dt(o.dob) + ", " + nb(o.time) + ", " + esc(o.place.split(",")[0]) + '</small></span><button type="button" data-ed="' + i + '" aria-label="' + esc(o.name) + ": " + T("बदलें", "Change", "বদলান") + '">' + T("बदलें", "Change", "বদলান") + '</button><button type="button" data-rm="' + i + '" aria-label="' + esc(o.name) + ": " + T("हटाएँ", "Remove", "সরান") + '">' + T("हटाएँ", "Remove", "সরান") + "</button></li>"; }).join("");
    msg.hidden = true; form.hidden = !open; go.hidden = open; $("#fmMore").hidden = L.length >= MAX;
    $("#fmWho").textContent = edit >= 0 ? L[edit].name : ORD[L.length] || "";
    form.querySelector("[type=submit]").textContent = edit >= 0 ? T("बदलाव सेव करें", "Save the change", "বদল সেভ করুন") : T("सदस्य जोड़ें", "Add this member", "সদস্য যোগ করুন");
    $("#fmCancel").hidden = !(edit >= 0 || adding);
    var same = $("#fmSame"); same.hidden = !(edit < 0 && last); if (last) { same.textContent = last.place.split(",")[0]; }
  }
  function save() { S.ls.set(KEY, L); CALC = null; }
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var b = [bad(nm, nm.value.trim() ? "" : T("नाम लिखिए।", "Write a name.", "নাম লিখুন।")), dmy.jt.check(true), bad(tm, tm.value ? "" : T("जन्म समय लिखिए।", "Write the time of birth.", "জন্মসময় লিখুন।")), bad(pl, pl.dataset.lat ? "" : T("शहर सूची में से चुनिए।", "Choose the city from the list.", "তালিকা থেকে শহর বেছে নিন।"))].filter(Boolean)[0];
    if (b) { b.focus(); return; }
    var o = { name: nm.value.trim(), dob: $("#fam1Dob").value, time: tm.value, place: pl.value.trim(), lat: parseFloat(pl.dataset.lat), lng: parseFloat(pl.dataset.lng) };
    if (edit >= 0) L[edit] = o; else { L.push(o); S.ga("family_member_add", { n: L.length }); }
    edit = -1; adding = false; save(); fill(); draw();
    if (L.length < 2) nm.focus(); else $("#fmShow").focus();
    list.scrollIntoView({ block: "center" });
  });
  list.addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    if (b.dataset.ed) { edit = +b.dataset.ed; adding = false; fill(L[edit]); draw(); nm.focus(); }
    else { L.splice(+b.dataset.rm, 1); edit = -1; adding = false; save(); fill(); draw(); }
  });
  $("#fmMore").addEventListener("click", function () { adding = true; fill(); draw(); nm.focus(); });
  $("#fmCancel").addEventListener("click", function () { edit = -1; adding = false; fill(); draw(); });
  $("#fmSame").addEventListener("click", function () { var o = L[L.length - 1]; pl.value = o.place; pl.dataset.lat = o.lat; pl.dataset.lng = o.lng; bad(pl, ""); });

  // ---------- the free family table ----------
  function saturn(h) {
    return [12, 1, 2].indexOf(h) >= 0 ? T("साल की शुरुआत में साढ़ेसाती चल रही है", "Sade Sati is running at the start of the year", "বছরের শুরুতে সাড়েসাতি চলছে") : [4, 8].indexOf(h) >= 0 ? T("साल की शुरुआत में ढैय्या चल रही है", "Dhaiya is running at the start of the year", "বছরের শুরুতে ঢাইয়া চলছে") : T("साल की शुरुआत में साढ़ेसाती या ढैय्या नहीं", "No Sade Sati or Dhaiya at the start of the year", "বছরের শুরুতে সাড়েসাতি বা ঢাইয়া নেই");
  }
  function show() {
    var R = CALC, kind = function (x) { return x.stars === 5 ? "g" : x.stars === 2 ? "w" : ""; }, TX = { g: T("अच्छा", "Good", "ভালো"), w: T("सावधानी", "Careful", "সাবধান"), "": "–" };
    var all = MON.map(function (m, i) { var g = 0, w = 0; R.forEach(function (r) { var k = kind(r.ms[i]); if (k === "g") g++; if (k === "w") w++; }); return { m: m, i: i, g: g, w: w }; }).filter(function (x) { return !x.w && x.g; }).sort(function (a, b) { return b.g - a.g; }).slice(0, 3).sort(function (a, b) { return a.i - b.i; });
    out.innerHTML = '<div class="kn-top"><h2 tabindex="-1">' + T("आपके परिवार का 2027", "Your family’s 2027", "আপনার পরিবারের ২০২৭") + '</h2><div class="kn-who"><p>' + nb(L.length) + T(" सदस्य", " members", " জন সদস্য") + '</p><button type="button" class="kn-lk" data-edit>' + T("सदस्य बदलें", "Change members", "সদস্য বদলান") + "</button></div></div>" +
      '<section class="kn-s"><h2>' + T("घर के बड़े काम के लिए", "For big family plans", "বাড়ির বড় কাজের জন্য") + "</h2><p>" + (all.length ? '<b class="fm-b">' + all.map(function (x) { return x.m; }).join(", ") + "</b>" + T("इन महीनों में कम से कम एक सदस्य का अच्छा समय है और किसी के लिए सावधानी नहीं। यात्रा, खरीदारी या समारोह यहाँ रखिए।", "In these months at least one of you has a good time and nobody needs extra care. Keep a trip, a purchase or a function here.", "এই মাসগুলিতে অন্তত একজনের ভালো সময় আর কারও জন্য সাবধানতা নেই। বেড়ানো, কেনাকাটা বা অনুষ্ঠান এখানে রাখুন।") : T("2027 में ऐसा कोई महीना नहीं जो किसी के लिए अच्छा हो और किसी के लिए सावधानी का न हो। जिसका काम हो, उसका अच्छा महीना नीचे देखिए।", "No month of 2027 is good for one of you without being a careful one for another. See the good months of the person whose work it is.", "২০২৭-এ এমন কোনো মাস নেই যা একজনের জন্য ভালো আর অন্য কারও জন্য সাবধানের নয়। যাঁর কাজ, তাঁর ভালো মাস নিচে দেখুন।")) + "</p></section>" +
      '<section class="kn-s"><h2>' + T("कौन सा महीना किसके लिए", "Which month suits whom", "কোন মাস কার জন্য") + '</h2><table class="fm-t"><thead><tr><th scope="col">' + T("महीना", "Month", "মাস") + "</th>" + L.map(function (o) { return '<th scope="col">' + esc(o.name.split(/\s+/)[0]) + "</th>"; }).join("") + "</tr></thead><tbody>" +
      MON.map(function (m, i) { return '<tr><th scope="row">' + m + "</th>" + R.map(function (r) { var k = kind(r.ms[i]); return '<td class="' + k + '">' + (k ? TX[k] : '<span aria-label="' + T("सामान्य", "Average", "সাধারণ") + '">–</span>') + "</td>"; }).join("") + "</tr>"; }).join("") + '</tbody></table><p class="kn-n">' + T("हर सदस्य के 3 सबसे अच्छे और 3 सावधानी वाले महीने। – यानी सामान्य।", "Each member’s 3 best and 3 careful months. – means average.", "প্রতিটি সদস্যের ৩টি সবচেয়ে ভালো আর ৩টি সাবধানের মাস। – মানে সাধারণ।") + "</p></section>" +
      '<section class="kn-s"><h2>' + T("हर सदस्य", "Each member", "প্রতিটি সদস্য") + '</h2><dl class="fm-dl">' + L.map(function (o, i) { var r = R[i]; return "<div><dt>" + esc(o.name) + "</dt><dd>" + (EN ? "Moon sign " + RS[r.M - 1] + ", ascendant " + RS[r.L - 1] : RS[r.M - 1] + T(" राशि, ", "", " রাশি, ") + RS[r.L - 1] + T(" लग्न", "", " লগ্ন")) + "<small>" + saturn(r.satM) + "</small></dd></div>"; }).join("") + "</dl></section>";
    document.body.classList.add("fm-done"); msg.hidden = true;
    window.scrollTo(0, Math.max(0, out.getBoundingClientRect().top + window.scrollY - 84)); out.querySelector("h2").focus({ preventScroll: true });
    S.ga("family_free_view", { n: L.length });
  }
  $("#fmShow").addEventListener("click", function () {
    var b = this, t = b.textContent, er = $("#fmErr"); er.hidden = true; if (L.length < 2) return;
    b.disabled = true; b.textContent = T("ग्रह देखे जा रहे हैं…", "Looking at the planets…", "গ্রহ দেখা হচ্ছে…");
    var end = function (m) { b.disabled = false; b.textContent = t; if (m) { er.textContent = m; er.hidden = false; } };
    C.ready(function () { setTimeout(function () { try { CALC = L.map(function (o) { return V.compute(o); }); show(); end(); } catch (x) { console.error(x); end(T("गणना नहीं हो सकी। जन्म विवरण देखकर फिर कोशिश कीजिए।", "The chart could not be worked out. Please check the birth details and try again.", "গণনা করা গেল না। জন্মের তথ্য দেখে আবার চেষ্টা করুন।")); } }, 40); }, function () { end(T("पेज पूरा नहीं खुला। इंटरनेट देखकर दोबारा कोशिश कीजिए।", "The page did not load fully. Please check your connection and try again.", "পাতা পুরো খোলেনি। ইন্টারনেট দেখে আবার চেষ্টা করুন।")); });
  });
  out.addEventListener("click", function (e) { if (e.target.closest("[data-edit]")) { document.body.classList.remove("fm-done"); window.scrollTo(0, 0); draw(); } });

  // ---------- the ₹299 pack ----------
  // until 5 January 2027 the single report costs ₹99, so for two people the pack is not the cheaper choice: say so
  var early = V.PRICE < 150; document.querySelectorAll("[data-early]").forEach(function (x) { x.hidden = (x.getAttribute("data-early") === "1") !== early; });
  $("#fmPay").addEventListener("click", function (e) {
    e.preventDefault();
    if (L.length < 2 || edit >= 0) { document.body.classList.remove("fm-done"); draw(); msg.textContent = T("पहले ऊपर कम से कम 2 सदस्य जोड़िए।", "First add at least 2 members above.", "আগে উপরে অন্তত ২ জন সদস্য যোগ করুন।"); msg.hidden = false; $("#form").scrollIntoView({ block: "start" }); if (!form.hidden) nm.focus({ preventScroll: true }); return; }
    msg.hidden = true;
    var lang = ($("[name=fmLang]:checked") || {}).value || (EN ? "en" : "hi"), m = window.JTPFam.pack(L), o = L[0], title = lang === "en" ? "Family Varshphal 2027" : "परिवार वर्षफल 2027", co = window.JTCheckout && window.JTCheckout.enabled() ? window.JTCheckout : null;
    S.ls.set("jt-st-family", { o: o, extra: { m: m }, t: Date.now() }); S.ga("family_pay_click", { n: L.length });
    if (!co) { location.href = S.wa(lang === "en" ? "Hello, I would like the Family Varshphal 2027." : "नमस्ते, मुझे परिवार वर्षफल 2027 चाहिए।"); return; }
    co.pay("family", { name: o.name, dob: o.dob, time: o.time, place: o.place, lat: o.lat, lng: o.lng, gender: "", marital: "", lang: lang, extra: { m: m } }, { title: title, lang: lang, note: "", waNote: L.slice(1).map(function (x) { return x.name + ", " + x.dob + " " + x.time + ", " + x.place; }).join("\n"), onFree: function () {
      if ((lang === "en") !== EN) { sessionStorage.setItem("jt-fam-free", JSON.stringify(m)); location.href = (lang === "en" ? "/en/" : "/") + "family-varshphal-2027.html"; } else window.JTPFam.open(m, "");
    } });
  });

  // the visitor's own saved details start the family
  if (!L.length) { try { var me = JSON.parse(localStorage.getItem("jt_me") || "{}"); if (me.name && me.dob) fill(me); } catch (e) { /* */ } }
  draw();
})();
