/* Jyotish Tark: personal muhurat page (hi, en, bn). Free: how many days of the public list are good for this person too, month by month
   (jt-p-muhurat.js counts them). The pay button is offered only when at least one day was found. */
(function () {
  "use strict";
  var S = window.JTStore, M = window.JTPMuhurat, f = document.getElementById("muForm"); if (!S || !M || !f) return;
  var C = S.C, $ = S.$, G = document.documentElement.lang, EN = G === "en", BN = G === "bn", T = function (h, e, b) { return EN ? e : BN ? b : h; };
  var wd = function (x) { return BN && window.JT_BNR ? window.JT_BNR(x) : x; }, nb = function (x) { return BN ? String(x).replace(/\d/g, function (d) { return "০১২৩৪৫৬৭৮৯"[d]; }) : String(x); };
  var MON = C.MON.map(wd), EV = M.EV, IST = 330 * 6e4, out = $("#muRes"), msg = $("#muPayMsg"), LAST = null;
  var KN = { griha: ["गृह प्रवेश", "Griha pravesh", "গৃহপ্রবেশ"], vahan: ["वाहन ख़रीद", "Vehicle purchase", "গাড়ি কেনা"], dukaan: ["दुकान या व्यापार शुभारंभ", "Opening a shop or business", "দোকান বা ব্যবসা শুরু"], mundan: ["मुंडन", "Mundan", "মুণ্ডন"], namkaran: ["नामकरण", "Naming ceremony", "নামকরণ"] };
  var kn = function (k) { return T(KN[k][0], KN[k][1], KN[k][2]); };
  ["mu", "mu1", "mu2"].forEach(function (p) { C.placeSearch($("#" + p + "Place"), $("#" + p + "PlaceList")); });

  // the next 12 months
  var now = new Date(Date.now() + IST), sel = $("#muM");
  sel.innerHTML = Array.apply(null, Array(12)).map(function (_, i) { var d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + i, 1)); return '<option value="' + d.getUTCFullYear() + "-" + ("0" + (d.getUTCMonth() + 1)).slice(-2) + '">' + MON[d.getUTCMonth()] + " " + nb(d.getUTCFullYear()) + "</option>"; }).join("");
  var kind = function () { return (f.querySelector("[name=muK]:checked") || {}).value || ""; };
  function sync() {
    var e = EV[kind()] || {}; $("#muS").hidden = !e.two;
    $("#muWho").textContent = e.child ? T("बच्चे का जन्म विवरण", "The child’s birth details", "শিশুর জন্মের তথ্য") : T("आपका जन्म विवरण", "Your birth details", "আপনার জন্মের তথ্য");
  }
  f.querySelectorAll("[name=muK]").forEach(function (r) { r.addEventListener("change", function () { bad(r, ""); sync(); }); });
  var q = new URLSearchParams(location.search).get("kaam"); if (EV[q]) f.querySelector("[name=muK][value=" + q + "]").checked = true;
  sync();

  function bad(el, m) { var b = el.closest(".kn-r"), e = b.querySelector(".kn-e"); e.textContent = m; e.hidden = !m; if (el.type !== "radio") { if (m) el.setAttribute("aria-invalid", "true"); else el.removeAttribute("aria-invalid"); } return m ? el : null; }
  var E = { n: T("नाम लिखिए।", "Write the name.", "নাম লিখুন।"), t: T("जन्म समय लिखिए।", "Write the time of birth.", "জন্মসময় লিখুন।"), c: T("शहर सूची में से चुनिए।", "Choose the city from the list.", "তালিকা থেকে শহর বেছে নিন।") };
  function person(p, box) {
    var n = $("#" + p + "Name"), t = $("#" + p + "Time"), c = $("#" + p + "Place");
    var b = [bad(n, n.value.trim() ? "" : E.n), box.querySelector("[data-dmy]").jt.check(true), bad(t, t.value ? "" : E.t), bad(c, c.dataset.lat ? "" : E.c)].filter(Boolean)[0];
    return { bad: b, o: { name: n.value.trim(), dob: $("#" + p + "Dob").value, time: t.value, place: c.value.trim(), lat: parseFloat(c.dataset.lat), lng: parseFloat(c.dataset.lng) } };
  }
  function read() {
    var k0 = f.querySelector("[name=muK]"), city = $("#mu1Place"), two = $("#muS"), a, b2 = null;
    var errs = [bad(k0, kind() ? "" : T("काम चुनिए।", "Choose the work.", "কাজ বেছে নিন।")), bad(city, city.dataset.lat ? "" : E.c)];
    a = person("mu", $("#muMe")); errs.push(a.bad);
    if (!two.hidden && two.open) { b2 = person("mu2", two); errs.push(b2.bad); }
    var b = errs.filter(Boolean)[0]; if (b) { b.focus(); return null; }
    return { kind: kind(), from: sel.value, n: +$("#muN").value, city: { n: city.value.trim(), lat: parseFloat(city.dataset.lat), lng: parseFloat(city.dataset.lng) }, people: [a.o].concat(b2 ? [b2.o] : []) };
  }

  // ---------- free: how many, and in which months ----------
  function show(x) {
    var R = M.calc(x), n = R.good.length, by = {}, key = function (t) { var d = new Date(t + IST); return d.getUTCFullYear() * 12 + d.getUTCMonth(); };
    R.all.forEach(function (d) { var k = key(d.rise); (by[k] = by[k] || [0, 0])[0]++; }); R.good.forEach(function (d) { by[key(d.rise)][1]++; });
    LAST = { x: x, n: n };
    var a = R.all.length, w = kn(x.kind), p2 = x.people.length > 1, my = function (k) { return MON[k % 12] + " " + nb(Math.floor(k / 12)); };
    out.innerHTML = '<div class="kn-top"><h2 tabindex="-1">' + (n ? T(n + " दिन आपके लिए भी शुभ", n + (n === 1 ? " day is" : " days are") + " good for you too", nb(n) + "টি দিন আপনার জন্যও শুভ") : T("इस अवधि में कोई दिन नहीं मिला", "No day was found in this period", "এই সময়ে কোনো দিন পাওয়া গেল না")) + '</h2><div class="kn-who"><p>' + w + ", " + S.esc(x.city.n.split(",")[0]) + '</p><button type="button" class="kn-lk" data-edit>' + T("विवरण बदलें", "Change details", "তথ্য বদলান") + "</button></div></div>" +
      "<p>" + (!a ? T("पंचांग में ही इस अवधि में " + w + " का कोई मुहूर्त नहीं है। चातुर्मास, खरमास या गुरु-शुक्र अस्त में ऐसा होता है।", "The panchang itself has no muhurat for this work (" + w.toLowerCase() + ") in this period. This happens in Chaturmas, Kharmas or when Jupiter or Venus is combust.", "পঞ্জিকাতেই এই সময়ে " + w + "-এর কোনো মুহূর্ত নেই। চাতুর্মাস, খরমাস বা বৃহস্পতি-শুক্র অস্তের সময় এমন হয়।") : T("पंचांग से इस अवधि में " + w + " के " + a + " दिन हैं। इनमें से " + n + " दिन " + (p2 ? "आप दोनों की कुंडली" : "आपकी कुंडली") + " के तारा बल, चंद्र बल और लग्न पर भी सही बैठते हैं।", "By the panchang this period has " + a + " days for this work (" + w.toLowerCase() + "). Of these, " + n + (n === 1 ? " also fits" : " also fit") + " the tara bala, chandra bala and lagna of " + (p2 ? "both your charts." : "your chart."), "পঞ্জিকা অনুযায়ী এই সময়ে " + w + "-এর জন্য " + nb(a) + "টি দিন আছে। তার মধ্যে " + nb(n) + "টি দিন " + (p2 ? "আপনাদের দুজনের কুণ্ডলীর" : "আপনার কুণ্ডলীর") + " তারা বল, চন্দ্র বল ও লগ্নের সঙ্গেও মেলে।")) + "</p>" +
      (a ? '<table class="rp-tb mu-t"><thead><tr><th scope="col">' + T("महीना", "Month", "মাস") + '</th><th scope="col">' + T("पंचांग से", "By panchang", "পঞ্জিকা থেকে") + '</th><th scope="col">' + T("आपके लिए", "For you", "আপনার জন্য") + "</th></tr></thead><tbody>" + Object.keys(by).map(Number).sort(function (p, r) { return p - r; }).map(function (k) { return '<tr><th scope="row">' + my(k) + "</th><td>" + nb(by[k][0]) + '</td><td class="' + (by[k][1] ? "g" : "") + '">' + (by[k][1] ? nb(by[k][1]) : "–") + "</td></tr>"; }).join("") + "</tbody></table>" : "") +
      (n ? '<div class="gm-go"><button type="button" class="kn-btn" data-go>' + T("तारीख़ें और समय पाएँ, ₹251", "Get the dates and times, ₹251", "তারিখ ও সময় নিন, ₹২৫১") + "</button></div>" :
        "<p>" + T("अभी रिपोर्ट मत लीजिए।", "Please do not buy the report now.", "এখন রিপোর্ট নেবেন না।") + (x.n < 12 ? " " + T("ज़्यादा महीने देखने पर दिन मिल सकते हैं।", "Looking at more months may bring some days.", "বেশি মাস দেখলে দিন পাওয়া যেতে পারে।") + '</p><div class="gm-go"><button type="button" class="kn-btn" data-12>' + T("12 महीने देखें", "Look at 12 months", "১২ মাস দেখুন") + "</button></div>" : " " + T("आगे की किसी तारीख़ से दोबारा देखिए।", "Try again from a later month.", "পরের কোনো মাস থেকে আবার দেখুন।") + "</p>"));
    document.body.classList.add("mu-done"); document.body.classList.toggle("mu-none", !n); msg.hidden = true;
    window.scrollTo(0, Math.max(0, out.getBoundingClientRect().top + window.scrollY - 84)); out.querySelector("h2").focus({ preventScroll: true });
  }
  function run(x) {
    var er = $("#muErr"), b = f.querySelector("[type=submit]"), t = b.textContent; er.hidden = true; b.disabled = true; b.textContent = T("मुहूर्त खोजे जा रहे हैं…", "Looking for the muhurats…", "মুহূর্ত খোঁজা হচ্ছে…"); S.ga("muhurat_preview", { k: x.kind });
    var end = function (m) { b.disabled = false; b.textContent = t; if (m) { er.textContent = m; er.hidden = false; } };
    C.ready(function () { setTimeout(function () { try { show(x); end(); } catch (e) { console.error(e); end(T("गणना नहीं हो सकी। एक बार फिर कोशिश कीजिए।", "The days could not be worked out. Please try once more.", "গণনা করা গেল না। আরেকবার চেষ্টা করুন।")); } }, 40); }, function () { end(T("पेज पूरा नहीं खुला। इंटरनेट देखकर दोबारा कोशिश कीजिए।", "The page did not load fully. Please check your connection and try again.", "পাতা পুরো খোলেনি। ইন্টারনেট দেখে আবার চেষ্টা করুন।")); });
  }
  f.addEventListener("submit", function (e) { e.preventDefault(); var x = read(); if (x) run(x); });
  function back() { document.body.classList.remove("mu-done", "mu-none"); }
  out.addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    if ("edit" in b.dataset) { back(); window.scrollTo(0, 0); f.querySelector("[name=muK]:checked").focus({ preventScroll: true }); }
    else if ("go" in b.dataset) $("#muLangF").scrollIntoView({ block: "center" });
    else { $("#muN").value = "12"; back(); var x = read(); if (x) run(x); }
  });

  // ---------- the paid report ----------
  $("#muPay").addEventListener("click", function (e) {
    e.preventDefault();
    if (!LAST || !document.body.classList.contains("mu-done")) { msg.textContent = T("पहले ऊपर मुफ़्त में देखिए कि कितने दिन मिलते हैं।", "First see above, free, how many days there are.", "আগে উপরে বিনামূল্যে দেখুন কত দিন পাওয়া যায়।"); msg.hidden = false; $("#form").scrollIntoView({ block: "start" }); read(); return; }
    if (!LAST.n) return;
    var x = LAST.x, lang = ($("[name=muLang]:checked") || {}).value || (EN ? "en" : "hi"), en = lang === "en", o = x.people[0], ex = { k: x.kind, f: x.from, n: x.n, c: x.city, p: x.people.slice(1).map(M.pk) }, w = KN[x.kind][en ? 1 : 0];
    var title = en ? w + ": personal muhurat report" : w + " मुहूर्त रिपोर्ट", co = window.JTCheckout && window.JTCheckout.enabled() ? window.JTCheckout : null; msg.hidden = true;
    S.ls.set("jt-st-muhurat", { o: o, extra: ex, t: Date.now() }); S.ga("muhurat_pay_click");
    if (!co) { location.href = S.wa(en ? "Hello, I would like the " + title + "." : "नमस्ते, मुझे " + title + " चाहिए।"); return; }
    co.pay("muhurat", { name: o.name, dob: o.dob, time: o.time, place: o.place, lat: o.lat, lng: o.lng, gender: "", marital: "", lang: lang, extra: ex }, { title: title, lang: lang, note: "",
      waNote: w + ", " + x.from + ", " + x.n + (en ? " months, city " : " महीने, शहर ") + x.city.n + (x.people[1] ? "\n+ " + M.pk(x.people[1]).slice(0, 4).join(", ") : ""),
      onFree: function () { if (en !== EN) { sessionStorage.setItem("jt-muh-free", JSON.stringify(x)); location.href = (en ? "/en/" : "/") + "vyaktigat-muhurat.html"; } else M.open(x, ""); } });
  });
})();
