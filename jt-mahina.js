/* Jyotish Tark: Mera Mahina page (hi, en, bn). Free: the next 7 days from the visitor's own birth star and Moon (the same day
   ratings as the paid report, jt-p-mahina.js). Then one choice (1 month or 12 months) and one pay button; auto-pay only when the server has it on. */
(function () {
  "use strict";
  var S = window.JTStore, M = window.JTPMahina, f = document.getElementById("mhForm"); if (!S || !M || !f) return;
  var C = S.C, $ = S.$, esc = S.esc, G = document.documentElement.lang, EN = G === "en", BN = G === "bn", T = function (h, e, b) { return EN ? e : BN ? b : h; };
  var wd = function (x) { return BN && window.JT_BNR ? window.JT_BNR(x) : x; }, nb = function (x) { return BN ? String(x).replace(/\d/g, function (d) { return "০১২৩৪৫৬৭৮৯"[d]; }) : String(x); };
  var MON = C.MON.map(wd), WD = T(["रविवार", "सोमवार", "मंगलवार", "बुधवार", "गुरुवार", "शुक्रवार", "शनिवार"], ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"], ["রবিবার", "সোমবার", "মঙ্গলবার", "বুধবার", "বৃহস্পতিবার", "শুক্রবার", "শনিবার"]);
  var nm = $("#mhName"), dmy = f.querySelector("[data-dmy]"), tm = $("#mhTime"), pl = $("#mhPlace"), out = $("#mhRes"), msg = $("#mhPayMsg"), my = function (q) { return MON[q.m - 1] + " " + nb(q.y); };
  C.placeSearch(pl, $("#mhPlaceList"));

  function bad(el, m) { var e = el.closest(".kn-r").querySelector(".kn-e"); e.textContent = m; e.hidden = !m; if (m) el.setAttribute("aria-invalid", "true"); else el.removeAttribute("aria-invalid"); return m ? el : null; }
  function read() {
    var b = [bad(nm, nm.value.trim() ? "" : T("नाम लिखिए।", "Write your name.", "নাম লিখুন।")), dmy.jt.check(true), bad(tm, tm.value ? "" : T("जन्म समय लिखिए।", "Write the time of birth.", "জন্মসময় লিখুন।")), bad(pl, pl.dataset.lat ? "" : T("शहर सूची में से चुनिए।", "Choose the city from the list.", "তালিকা থেকে শহর বেছে নিন।"))].filter(Boolean)[0];
    if (b) { b.focus(); return null; }
    return { name: nm.value.trim(), dob: $("#mhDob").value, time: tm.value, place: pl.value.trim(), lat: parseFloat(pl.dataset.lat), lng: parseFloat(pl.dataset.lng) };
  }

  // ---------- free: the next 7 days ----------
  function show(o) {
    var n = M.nowI(), R = M.calc(o, n.y, n.m), week = R.days.slice(n.d - 1, n.d + 6).map(function (d) { return { d: d, m: n.m }; }), nx = n.m === 12 ? { y: n.y + 1, m: 1 } : { y: n.y, m: n.m + 1 }, b = M.begin(n), R2 = null;
    if (week.length < 7 || b.m !== n.m) R2 = M.calc(o, nx.y, nx.m);
    if (week.length < 7) R2.days.slice(0, 7 - week.length).forEach(function (d) { week.push({ d: d, m: nx.m }); });
    var B = b.m === n.m ? R : R2, g = B.days.filter(function (d) { return d.r === 2; }).length, w = B.days.filter(function (d) { return d.r === 0; }).length;
    var TX = [T("सावधानी", "Careful", "সাবধান"), T("सामान्य", "Average", "সাধারণ"), T("शुभ", "Good", "শুভ")], K = ["w", "", "g"];
    out.innerHTML = '<div class="kn-top"><h2 tabindex="-1">' + T("आपके अगले 7 दिन", "Your next 7 days", "আপনার আগামী ৭ দিন") + '</h2><div class="kn-who"><p>' + esc(o.name) + ", " + (EN ? "Moon sign " + C.RASHI[R.P.sign - 1] + ", " + C.NAK[R.P.nak - 1] + " nakshatra" : wd(C.RASHI[R.P.sign - 1]) + T(" राशि, ", "", " রাশি, ") + wd(C.NAK[R.P.nak - 1]) + T(" नक्षत्र", "", " নক্ষত্র")) + '</p><button type="button" class="kn-lk" data-edit>' + T("विवरण बदलें", "Change details", "তথ্য বদলান") + "</button></div></div>" +
      '<ul class="mh-w">' + week.map(function (x, i) { return '<li class="' + K[x.d.r] + '"><span><b>' + nb(x.d.d) + " " + MON[x.m - 1] + "</b><small>" + (i === 0 ? T("आज, ", "Today, ", "আজ, ") : "") + WD[x.d.w] + "</small></span><em>" + TX[x.d.r] + "</em></li>"; }).join("") + "</ul>" +
      '<p class="kn-n">' + T("शुभ दिन: नई शुरुआत, ज़रूरी बातचीत, ख़रीदारी। सावधानी के दिन: रोज़ का काम कीजिए, बड़ा फ़ैसला टालिए।", "Good days: a new start, an important talk, a purchase. Careful days: do your daily work and put off big decisions.", "শুভ দিন: নতুন শুরু, জরুরি কথা, কেনাকাটা। সাবধানের দিন: রোজের কাজ করুন, বড় সিদ্ধান্ত পিছিয়ে দিন।") + "</p>" +
      '<section class="kn-s"><h2>' + my(b) + '</h2><p>' + (EN ? "In " + my(b) + " you have <b>" + g + " good days</b> and " + w + " careful days. The full report has the calendar of every day, and tells you which day suits which work." : BN ? my(b) + "-এ আপনার <b>" + nb(g) + "টি শুভ দিন</b> আর " + nb(w) + "টি সাবধানের দিন আছে। পুরো রিপোর্টে প্রতিটি দিনের ক্যালেন্ডার থাকে, আর কোন কাজের জন্য কোন দিন ভালো তা লেখা থাকে।" : my(b) + " में आपके <b>" + g + " शुभ दिन</b> और " + w + " सावधानी के दिन हैं। पूरी रिपोर्ट में हर दिन का कैलेंडर है, और यह भी कि किस काम के लिए कौन सा दिन अच्छा है।") + "</p></section>";
    document.body.classList.add("mh-done"); msg.hidden = true;
    window.scrollTo(0, Math.max(0, out.getBoundingClientRect().top + window.scrollY - 84)); out.querySelector("h2").focus({ preventScroll: true });
  }
  f.addEventListener("submit", function (e) {
    e.preventDefault(); var o = read(), er = $("#mhErr"); er.hidden = true; if (!o) return;
    var b = f.querySelector("[type=submit]"), t = b.textContent; b.disabled = true; b.textContent = T("दिन देखे जा रहे हैं…", "Looking at the days…", "দিন দেখা হচ্ছে…"); S.ga("mahina_preview");
    var end = function (m) { b.disabled = false; b.textContent = t; if (m) { er.textContent = m; er.hidden = false; } };
    C.ready(function () { setTimeout(function () { try { show(o); end(); } catch (x) { console.error(x); end(T("गणना नहीं हो सकी। एक बार फिर कोशिश कीजिए।", "The days could not be worked out. Please try once more.", "গণনা করা গেল না। আরেকবার চেষ্টা করুন।")); } }, 40); }, function () { end(T("पेज पूरा नहीं खुला। इंटरनेट देखकर दोबारा कोशिश कीजिए।", "The page did not load fully. Please check your connection and try again.", "পাতা পুরো খোলেনি। ইন্টারনেট দেখে আবার চেষ্টা করুন।")); });
  });
  out.addEventListener("click", function (e) { if (e.target.closest("[data-edit]")) { document.body.classList.remove("mh-done"); window.scrollTo(0, 0); nm.focus({ preventScroll: true }); } });

  // ---------- the paid report ----------
  var pay = $("#mhPay"), plan = function () { return (document.querySelector("[name=mhPlan]:checked") || {}).value || "mahinaek"; };
  function draw() {
    var n = M.nowI(), b = M.begin(n), k = b.m + 10, e = { y: b.y + Math.floor(k / 12), m: k % 12 + 1 }, extra = b.m !== n.m, cur = my({ y: n.y, m: n.m }), yr = plan() === "mahina";
    pay.textContent = yr ? T("12 महीने लें, ₹499", "Get 12 months, ₹499", "১২ মাস নিন, ₹৪৯৯") : T("1 महीना लें, ₹49", "Get 1 month, ₹49", "১ মাস নিন, ₹৪৯");
    $("#mhWhat").textContent = (yr ? T(my(b) + " से " + my(e) + " तक, हर महीने नई रिपोर्ट।", "A new report every month, from " + my(b) + " to " + my(e) + ".", my(b) + " থেকে " + my(e) + " পর্যন্ত, প্রতি মাসে নতুন রিপোর্ট।") : T(my(b) + " की रिपोर्ट।", "The report for " + my(b) + ".", my(b) + "-এর রিপোর্ট।")) + (extra ? " " + T(cur + " की रिपोर्ट साथ में मुफ़्त।", "The report for " + cur + " comes free with it.", cur + "-এর রিপোর্ট সঙ্গে বিনামূল্যে।") : "");
  }
  document.querySelectorAll("[name=mhPlan]").forEach(function (r) { r.addEventListener("change", draw); }); draw();
  var co = function () { return window.JTCheckout && window.JTCheckout.enabled() ? window.JTCheckout : null; };
  function buy(p) {
    var hid = document.body.classList.contains("mh-done"); document.body.classList.remove("mh-done");
    var o = read(); if (!o) { msg.textContent = T("पहले ऊपर जन्म विवरण भरिए।", "First fill in the birth details above.", "আগে উপরে জন্মের তথ্য লিখুন।"); msg.hidden = false; return; }
    if (hid) document.body.classList.add("mh-done"); msg.hidden = true;
    var lang = ($("[name=mhLang]:checked") || {}).value || (EN ? "en" : "hi"), en = lang === "en", au = p === "mahinaauto";
    var title = p === "mahina" ? (en ? "Mera Mahina, 12 months" : "मेरा महीना, 12 महीने") : au ? (en ? "Mera Mahina, ₹49 every month" : "मेरा महीना, ₹49 हर महीने") : en ? "Mera Mahina, 1 month" : "मेरा महीना, 1 महीना";
    S.ls.set("jt-st-" + p, { o: o, extra: {}, t: Date.now() }); S.ga(p + "_pay_click");
    if (!co()) { location.href = S.wa(en ? "Hello, I would like " + title + "." : "नमस्ते, मुझे " + title + " चाहिए।"); return; }
    co().pay(p, { name: o.name, dob: o.dob, time: o.time, place: o.place, lat: o.lat, lng: o.lng, gender: "", marital: "", lang: lang, extra: {} }, { title: title, lang: lang, waNote: "",
      note: au ? (en ? "₹49 today, then ₹49 is charged every month by itself (at most 12 times). You can stop it whenever you like." : "आज ₹49, फिर हर महीने ₹49 अपने-आप कटेंगे (ज़्यादा से ज़्यादा 12 बार)। जब चाहें बंद कर सकते हैं।") : "",
      onFree: au ? undefined : function () { if (en !== EN) { sessionStorage.setItem("jt-mah-free", JSON.stringify({ o: o, p: p })); location.href = (en ? "/en/" : "/") + "mera-mahina.html"; } else M.open(o, "", p); } });
  }
  pay.addEventListener("click", function (e) { e.preventDefault(); buy(plan()); });
  $("#mhSub").addEventListener("click", function () { buy("mahinaauto"); });
  if (co() && !/[?&]jtpaid=/.test(location.search)) co().post("subinfo", {}).then(function (r) { if (r && r.ok && r.on) { $("#mhAuto").hidden = false; $("#band").hidden = false; } }).catch(function () { /* the one-time choices stay */ });
})();
