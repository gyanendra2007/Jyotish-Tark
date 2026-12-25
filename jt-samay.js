/* Jyotish Tark: birth time correction page (hi, en, bn).
   Free first step: does the doubt in the time change the ascendant or the navamsa ascendant at all? If not, the page says the service is
   probably not needed. Then the life events, and the ₹1,101 booking through the common UPI box (svc "samay"). The astrologer does the work himself. */
(function () {
  "use strict";
  var S = window.JTStore, f = document.getElementById("smForm"), g = document.getElementById("smEv"); if (!S || !f || !g) return;
  var C = S.C, $ = S.$, G = document.documentElement.lang, EN = G === "en", BN = G === "bn", T = function (h, e, b) { return EN ? e : BN ? b : h; }, KEY = "jt-samay";
  var nb = function (x) { return BN ? String(x).replace(/\d/g, function (d) { return "০১২৩৪৫৬৭৮৯"[d]; }) : String(x); };
  var SIGN = T("मेष,वृषभ,मिथुन,कर्क,सिंह,कन्या,तुला,वृश्चिक,धनु,मकर,कुंभ,मीन", "Aries,Taurus,Gemini,Cancer,Leo,Virgo,Libra,Scorpio,Sagittarius,Capricorn,Aquarius,Pisces", "মেষ,বৃষ,মিথুন,কর্কট,সিংহ,কন্যা,তুলা,বৃশ্চিক,ধনু,মকর,কুম্ভ,মীন").split(",");
  var MH = "जनवरी,फ़रवरी,मार्च,अप्रैल,मई,जून,जुलाई,अगस्त,सितंबर,अक्टूबर,नवंबर,दिसंबर".split(","), ME = "January,February,March,April,May,June,July,August,September,October,November,December".split(","), MB = "জানুয়ারি,ফেব্রুয়ারি,মার্চ,এপ্রিল,মে,জুন,জুলাই,আগস্ট,সেপ্টেম্বর,অক্টোবর,নভেম্বর,ডিসেম্বর".split(","), MON = T(MH, ME, MB);
  var EV = [["विवाह", "Marriage", "বিবাহ"], ["संतान का जन्म", "Birth of a child", "সন্তানের জন্ম"], ["पहली नौकरी", "First job", "প্রথম চাকরি"], ["पदोन्नति या बड़ा बदलाव", "Promotion or a big change at work", "পদোন্নতি বা বড় পরিবর্তন"], ["व्यापार की शुरुआत", "Start of a business", "ব্যবসা শুরু"], ["घर ख़रीदा या बनाया", "Bought or built a house", "বাড়ি কেনা বা তৈরি"], ["वाहन ख़रीदा", "Bought a vehicle", "গাড়ি কেনা"], ["विदेश यात्रा या स्थानांतरण", "Went abroad or moved city", "বিদেশযাত্রা বা স্থান বদল"], ["पढ़ाई पूरी हुई", "Finished studies", "পড়াশোনা শেষ"], ["बड़ी बीमारी या दुर्घटना", "Serious illness or accident", "বড় অসুখ বা দুর্ঘটনা"], ["और कोई बड़ी घटना", "Another big event", "অন্য কোনও বড় ঘটনা"]];
  var tm = $("#sm1T"), rg = $("#smR"), pl = $("#smPlace"), out = $("#smRes"), rows = $("#smRows"), MAX = 6, CHECK = null;
  C.placeSearch(pl, $("#smPlaceList"));
  function bad(el, m) { var e = el.closest(".kn-r").querySelector(".kn-e"); e.textContent = m; e.hidden = !m; if (m) el.setAttribute("aria-invalid", "true"); else el.removeAttribute("aria-invalid"); return m ? el : null; }

  // ---------- 1. the free check ----------
  var part = function (m) { var h = Math.floor(m / 60); return EN ? (h < 12 ? "am" : "pm") : BN ? (h < 4 ? "রাত" : h < 12 ? "সকাল" : h < 16 ? "দুপুর" : h < 19 ? "বিকেল" : "রাত") : h < 4 ? "रात" : h < 12 ? "सुबह" : h < 16 ? "दोपहर" : h < 19 ? "शाम" : "रात"; }, wrap = function (m) { return ((m % 1440) + 1440) % 1440; }, num = function (m) { return nb((Math.floor(m / 60) % 12 || 12) + ":" + ("0" + (m % 60)).slice(-2)); };
  var span = function (a, b) { a = wrap(a); b = wrap(b); var p = part(a), q = part(b); return EN ? num(a) + (p === q ? "" : " " + p) + " to " + num(b) + " " + q : p + " " + num(a) + (BN ? " থেকে " : " से ") + (p === q ? "" : q + " ") + num(b); };
  function at(o, m) {   // m = minutes from midnight of the birth date; may fall on the day before or after
    var d = new Date(o.dob + "T00:00:00Z"); d.setUTCMinutes(m); var i = d.toISOString();
    var c = window.JTKP.compute({ dob: i.slice(0, 10), time: i.slice(11, 16), lat: o.lat, lng: o.lng, place: o.place, ayanamsa: "lahiri" }), L = c.cusps[1].lon;
    return { l: Math.floor(L / 30) % 12, n: Math.floor(L * 0.3 + 1e-9) % 12, moon: c.planets.Moon.lon, nak: c.planets.Moon.nak };
  }
  function scan(o) {
    var t = o.t, a = t - o.r, b = t + o.r, seg = [], p = at(o, a), first = p, m = a, key = function (x) { return x.l * 12 + x.n; };
    seg.push({ a: a, l: p.l, n: p.n });
    while (m < b) {
      var to = Math.min(m + 4, b), q = at(o, to);
      if (key(q) !== key(p)) { for (var k = m + 1; k <= to; k++) { var x = k === to ? q : at(o, k), z = seg[seg.length - 1]; if (key(x) !== z.l * 12 + z.n) { z.b = k; seg.push({ a: k, l: x.l, n: x.n }); } } }
      p = q; m = to;
    }
    seg[seg.length - 1].b = b;
    var lag = []; seg.forEach(function (s) { var z = lag[lag.length - 1]; if (z && z.l === s.l) z.b = s.b; else lag.push({ a: s.a, b: s.b, l: s.l }); });
    var YR = [7, 20, 6, 10, 7, 18, 16, 19, 17], dm = ((p.moon - first.moon) + 360) % 360;
    return { seg: seg, lag: lag, days: Math.round(dm / (40 / 3) * YR[(first.nak - 1) % 9] * 365.25), nak: first.nak !== p.nak };
  }
  var tbl = function (rs, h) { return '<table class="rp-tb sm-t"><thead><tr><th scope="col">' + T("जन्म समय", "Time of birth", "জন্মসময়") + '</th><th scope="col">' + h + "</th></tr></thead><tbody>" + rs.join("") + "</tbody></table>"; }, rw = function (s, v) { return "<tr><td>" + span(s.a, s.b) + "</td><td>" + v + "</td></tr>"; };
  function dur(d) { return d < 45 ? T("क़रीब " + d + " दिन", "about " + d + (d === 1 ? " day" : " days"), "প্রায় " + nb(d) + " দিন") : T("क़रीब " + Math.round(d / 30.4) + " महीने", "about " + Math.round(d / 30.4) + " months", "প্রায় " + nb(Math.round(d / 30.4)) + " মাস"); }

  function paint(o) {
    var age = (Date.now() - new Date(o.dob)) / 315576e5, h, kid = age < 14 ? "<p>" + T("मिलान के लिए जीवन की कम से कम 4 बड़ी घटनाएँ चाहिए। छोटे बच्चे के लिए पहले WhatsApp पर पूछ लीजिए।", "The matching needs at least 4 big events of life. For a small child, please ask on WhatsApp first.", "মেলানোর জন্য জীবনের অন্তত ৪টি বড় ঘটনা দরকার। ছোট শিশুর জন্য আগে WhatsApp-এ জিজ্ঞাসা করুন।") + "</p>" : "";
    var ask = function (cls) { return '<a class="' + cls + '" target="_blank" rel="noopener" data-ask href="' + S.wa(T("नमस्ते, मुझे जन्म समय सुधार के बारे में पूछना है।", "Hello, I want to ask about birth time correction.", "नमस्ते, मुझे जन्म समय सुधार के बारे में पूछना है। (বাংলা পাতা থেকে)")) + '">' + T("WhatsApp पर पूछें", "Ask on WhatsApp", "WhatsApp-এ জিজ্ঞাসা করুন") + "</a>"; };
    var go = '<button type="button" class="kn-btn" data-go>' + T("आगे बढ़ें: घटनाएँ लिखें", "Next: write the events", "এগিয়ে যান: ঘটনাগুলি লিখুন") + "</button>", kind, body = "";
    if (!o.r) {
      kind = "unknown"; h = T("पहले WhatsApp पर पूछ लीजिए", "Please ask on WhatsApp first", "আগে WhatsApp-এ জিজ্ঞাসা করুন");
      body = "<p>" + T("दिन का कोई हिस्सा भी न पता हो तो अनुमान कमज़ोर रहता है। भुगतान से पहले हम बता देंगे कि आपके लिए यह करना ठीक है या नहीं।", "When not even the part of the day is known, the estimate stays weak. Before you pay, we will tell you if it is worth doing for you.", "দিনের কোন ভাগ তা-ও জানা না থাকলে অনুমান দুর্বল থাকে। পেমেন্টের আগেই আমরা জানিয়ে দেব আপনার জন্য এটি করা ঠিক হবে কি না।") + '</p><div class="sm-go">' + ask("kn-btn") + "</div>";
    } else {
      var r = scan(o), nl = r.lag.length, nv = r.seg.length; kind = nl > 1 ? "lagna" : nv > 1 ? "navamsa" : "none";
      var L1 = SIGN[r.lag[0].l], free = '<a class="kn-btn" data-free href="' + T("kundali-form.html", "en/kundali-form.html", "bn/kundali.html") + '">' + T("इसी समय से मुफ़्त कुंडली बनाएँ", "Make a free kundali with this time", "এই সময়েই বিনামূল্যে কুণ্ডলী বানান") + "</a>";
      if (kind === "none") { h = T("इतने फ़र्क़ से आपका लग्न नहीं बदलता", "This much doubt does not change your ascendant", "এইটুকু তফাতে আপনার লগ্ন বদলায় না"); body = "<p>" + T("पूरे समय में लग्न " + L1 + " और नवांश लग्न " + SIGN[r.seg[0].n] + " ही रहता है। आपको इस सेवा की ज़रूरत शायद नहीं है।", "Through the whole time the ascendant stays " + L1 + " and the navamsa ascendant stays " + SIGN[r.seg[0].n] + ". You probably do not need this service.", "পুরো সময়ে লগ্ন " + L1 + " আর নবাংশ লগ্ন " + SIGN[r.seg[0].n] + "-ই থাকে। আপনার সম্ভবত এই পরিষেবার দরকার নেই।") + "</p>"; }
      else if (kind === "navamsa") { h = T("लग्न पक्का है: " + L1, "The ascendant is certain: " + L1, "লগ্ন নিশ্চিত: " + L1); body = "<p>" + T("सामान्य कुंडली इसी समय से पढ़ी जा सकती है। नवांश लग्न इस बीच बदलता है, इसलिए विवाह या बारीक़ समय देखना हो तभी यह सेवा काम की है।", "The main chart can be read with this time. The navamsa ascendant changes in between, so this service is useful only if you want to look at marriage or fine timing.", "সাধারণ কুণ্ডলী এই সময় থেকেই পড়া যায়। এর মধ্যে নবাংশ লগ্ন বদলায়, তাই বিবাহ বা সূক্ষ্ম সময় দেখতে চাইলে তবেই এই পরিষেবা কাজের।") + "</p>"; }
      else { h = T("आपका लग्न " + nl + " में से कोई एक है", "Your ascendant is one of " + nl, "আপনার লগ্ন " + nb(nl) + "টির মধ্যে একটি"); body = "<p>" + T("लग्न बदलने से कुंडली के सभी भाव बदल जाते हैं। ऐसे में समय सुधार काम का है।", "When the ascendant changes, every house of the chart changes. Here the correction is useful.", "লগ্ন বদলালে কুণ্ডলীর সব ভাব বদলে যায়। এ ক্ষেত্রে সময় সংশোধন কাজের।") + "</p>" + tbl(r.lag.map(function (s) { return rw(s, SIGN[s.l]); }), T("लग्न", "Ascendant", "লগ্ন")); }
      body += "<p>" + (r.nak ? T("इस बीच जन्म नक्षत्र भी बदलता है, इसलिए दशाओं का क्रम अलग हो सकता है।", "The birth nakshatra also changes in between, so the order of the dashas can differ.", "এর মধ্যে জন্মনক্ষত্রও বদলায়, তাই দশার ক্রম আলাদা হতে পারে।") : T("महादशा की तारीख़ों में " + dur(r.days) + " तक का फ़र्क़ आ सकता है।", "Mahadasha dates can differ by up to " + dur(r.days) + ".", "মহাদশার তারিখে " + dur(r.days) + " পর্যন্ত তফাত হতে পারে।")) + "</p>" + (nv > 1 ? '<details class="sm-d"><summary>' + T("नवांश लग्न कब बदलता है", "When the navamsa ascendant changes", "নবাংশ লগ্ন কখন বদলায়") + "</summary>" + tbl(r.seg.map(function (s) { return rw(s, SIGN[s.n]); }), T("नवांश लग्न", "Navamsa ascendant", "নবাংশ লগ্ন")) + "</details>" : "") + kid;
      body += '<div class="sm-go">' + (kind === "none" ? free + '<button type="button" class="kn-lk" data-go>' + T("फिर भी समय सुधार कराना है", "I still want the correction", "তবুও সময় সংশোধন করাতে চাই") + "</button>" : age < 14 ? ask("kn-btn") + '<button type="button" class="kn-lk" data-go>' + T("4 घटनाएँ मेरे पास हैं, आगे बढ़ें", "I have 4 events, go on", "আমার কাছে ৪টি ঘটনা আছে, এগিয়ে যান") + "</button>" : go) + "</div>";
    }
    out.innerHTML = '<h2 tabindex="-1">' + h + "</h2>" + body + '<p><button type="button" class="kn-lk" data-edit>' + T("विवरण बदलें", "Change the details", "তথ্য বদলান") + "</button></p>";
    S.ga("samay_check", { result: kind, range: o.r }); return kind;
  }
  function show(h) { document.body.classList.add("sm-done"); var x = out.querySelector("h2"); if (h) { out.scrollIntoView({ block: "start" }); x.focus({ preventScroll: true }); } }
  function read(quiet) {
    var r = +rg.value, unk = rg.value === "0", b = [f.querySelector("[data-dmy]").jt.check(true), bad(rg, rg.value ? "" : T("एक चुनिए।", "Choose one.", "একটি বেছে নিন।")), unk ? bad(tm, "") : bad(tm, tm.value ? "" : T("अंदाज़न समय लिखिए।", "Write the approximate time.", "আনুমানিক সময় লিখুন।")), bad(pl, pl.dataset.lat ? "" : T("शहर सूची में से चुनिए।", "Choose the city from the list.", "তালিকা থেকে শহর বেছে নিন।"))].filter(Boolean)[0];
    if (b) { if (!quiet) b.focus(); return null; }
    var p = (tm.value || "12:00").split(":"); return { dob: $("#smDob").value, time: tm.value, t: +p[0] * 60 + +p[1], r: r, place: pl.value.trim(), lat: parseFloat(pl.dataset.lat), lng: parseFloat(pl.dataset.lng) };
  }
  rg.addEventListener("change", function () { $("#smTR").hidden = rg.value === "0"; if (rg.value) bad(rg, ""); });
  tm.addEventListener("input", function () { if (tm.value) bad(tm, ""); });
  $("#smPlaceList").addEventListener("mousedown", function () { setTimeout(function () { if (pl.dataset.lat) bad(pl, ""); }, 60); });
  f.addEventListener("submit", function (e) {
    e.preventDefault(); var o = read(); if (!o) return;
    var b = f.querySelector("[type=submit]"), t = b.textContent; b.disabled = true; b.textContent = T("देख रहे हैं…", "Checking…", "দেখছি…");
    C.ready(function () { setTimeout(function () { b.disabled = false; b.textContent = t; try { CHECK = o; paint(o); save(); show(true); } catch (x) { console.error(x); bad(pl, T("जाँच नहीं हो सकी। दोबारा दबाइए।", "The check did not work. Please tap again.", "পরীক্ষা করা গেল না। আবার চাপুন।")); } }, 30); }, function () { b.disabled = false; b.textContent = t; bad(pl, T("गणना लोड नहीं हुई। इंटरनेट देखकर दोबारा दबाइए।", "The calculation did not load. Check the internet and tap again.", "গণনা লোড হয়নি। ইন্টারনেট দেখে আবার চাপুন।")); });
  });
  out.addEventListener("click", function (e) {
    if (e.target.closest("[data-edit]")) { document.body.classList.remove("sm-done", "sm-ev"); out.innerHTML = ""; $("#form").scrollIntoView({ block: "start" }); }
    else if (e.target.closest("[data-go]")) { open(); $("#ev").scrollIntoView({ block: "start" }); $("#ev h2").focus({ preventScroll: true }); S.ga("samay_events_open"); save(); }
    else if (e.target.closest("[data-ask]")) S.ga("samay_ask");
  });
  function open() { document.body.classList.add("sm-ev"); if (!$("#smName").value.trim()) try { $("#smName").value = JSON.parse(localStorage.getItem("jt_me") || "{}").name || ""; } catch (x) { /* */ } }

  // ---------- 2. the events ----------
  function add(v) {
    var i = rows.children.length; if (i >= MAX) return; v = v || {};
    var L = function (x) { return T("घटना ", "Event ", "ঘটনা ") + nb(i + 1) + ": " + x; }, D = T("दिन", "Day", "দিন"), M = T("महीना", "Month", "মাস"), Y = T("साल", "Year", "সাল"), ch = T("चुनें", "Choose", "বাছুন");
    rows.insertAdjacentHTML("beforeend", '<div class="kn-r sm-e"><label class="kn-l" for="se' + i + 'T">' + T("घटना ", "Event ", "ঘটনা ") + nb(i + 1) + '</label><select id="se' + i + 'T" class="kn-i" data-t><option value="">' + ch + "</option>" + EV.map(function (e, k) { return '<option value="' + k + '">' + T(e[0], e[1], e[2]) + "</option>"; }).join("") + '</select><div class="kn-d"><label><span>' + D + '</span><input class="kn-i" data-ed type="text" inputmode="numeric" maxlength="2" aria-label="' + L(D) + '"></label><label><span>' + M + '</span><select class="kn-i" data-em aria-label="' + L(M) + '"><option value="">' + ch + "</option>" + MON.map(function (m, k) { return '<option value="' + (k + 1) + '">' + m + "</option>"; }).join("") + "</select></label><label><span>" + Y + '</span><input class="kn-i" data-ey type="text" inputmode="numeric" maxlength="4" aria-label="' + L(Y) + '"></label></div><p class="kn-e" role="alert" hidden></p></div>');
    var r = rows.lastElementChild; ["t", "ed", "em", "ey"].forEach(function (k) { if (v[k] != null) r.querySelector("[data-" + k + "]").value = v[k]; });
    $("#smAdd").hidden = rows.children.length >= MAX;
  }
  var vals = function (r) { var v = {}; ["t", "ed", "em", "ey"].forEach(function (k) { v[k] = r.querySelector("[data-" + k + "]").value.trim(); }); return v; };
  function row(r, must) {   // → the box to correct, or null
    var v = vals(r), q = function (k) { return r.querySelector("[data-" + k + "]"); }, e = r.querySelector(".kn-e"), y = +v.ey, m = +v.em, d = +v.ed, now = new Date(), by = CHECK ? +CHECK.dob.slice(0, 4) : 1900, x = null, t = "";
    if (must || v.t || v.ed || v.em || v.ey) {
      if (!v.t) { x = q("t"); t = T("घटना चुनिए।", "Choose the event.", "ঘটনা বেছে নিন।"); }
      else if (!m) { x = q("em"); t = T("महीना चुनिए।", "Choose the month.", "মাস বেছে নিন।"); }
      else if (!/^\d{4}$/.test(v.ey) || y < by || new Date(y, m - 1, 1) > now) { x = q("ey"); t = T("साल देख लीजिए, जैसे 2018।", "Check the year, for example 2018.", "সালটি দেখে নিন, যেমন ২০১৮।"); }
      else if (v.ed && !(d >= 1 && d <= new Date(y, m, 0).getDate())) { x = q("ed"); t = T("दिन देख लीजिए, या ख़ाली छोड़ दीजिए।", "Check the day, or leave it empty.", "দিনটি দেখে নিন, অথবা ফাঁকা রাখুন।"); }
    }
    e.textContent = t; e.hidden = !t; r.querySelectorAll(".kn-i").forEach(function (i) { if (i === x) i.setAttribute("aria-invalid", "true"); else i.removeAttribute("aria-invalid"); });
    return x;
  }
  function save() { S.ls.set(KEY, { c: CHECK, ev: [].map.call(rows.children, vals), n: $("#smName").value, m: $("#smMsg").value, l: lang(), open: document.body.classList.contains("sm-ev"), at: Date.now() }); }
  var lang = function () { return (g.querySelector("[name=smLang]:checked") || {}).value || (EN ? "en" : "hi"); };
  $("#smAdd").addEventListener("click", function () { add(); rows.lastElementChild.querySelector("[data-t]").focus(); });
  g.addEventListener("input", function (e) { var r = e.target.closest(".sm-e"); if (r && !r.querySelector(".kn-e").hidden) row(r, false); if (e.target.id === "smName" && e.target.value.trim()) bad(e.target, ""); save(); });
  g.addEventListener("change", save);
  $("#smAsk").addEventListener("click", function () { S.ga("samay_ask"); });

  // what was typed before (this phone only, 60 days): finding old dates takes time
  var k = S.ls.get(KEY); if (k && Date.now() - k.at > 60 * 864e5) k = null;
  ((k && k.ev) || []).slice(0, MAX).forEach(add); while (rows.children.length < 4) add();
  if (k) {
    $("#smName").value = k.n || ""; $("#smMsg").value = k.m || ""; var lr = g.querySelector('[name=smLang][value="' + k.l + '"]'); if (lr) lr.checked = true;
    if (k.c && k.c.place) {
      CHECK = k.c; $("#smDob").value = CHECK.dob; tm.value = CHECK.time || ""; rg.value = String(CHECK.r); $("#smTR").hidden = !CHECK.r; pl.value = CHECK.place; pl.dataset.lat = CHECK.lat; pl.dataset.lng = CHECK.lng;
      var dj = f.querySelector("[data-dmy]"); if (dj.jt) dj.jt.from();
      C.ready(function () { try { paint(CHECK); document.body.classList.add("sm-done"); if (k.open && CHECK.r) open(); } catch (x) { out.innerHTML = ""; } });
    }
  }

  g.addEventListener("submit", function (e) {
    e.preventDefault(); if (!CHECK) return;
    var n = $("#smName"), b = [bad(n, n.value.trim().length > 1 ? "" : T("नाम लिखिए।", "Write the name.", "নাম লিখুন।"))].concat([].map.call(rows.children, function (r, i) { return row(r, i < 4); })).filter(Boolean)[0];
    if (b) { b.focus(); return; }
    save(); S.ga("samay_pay_click");
    var en = EN, o = CHECK, ev = [].map.call(rows.children, vals).filter(function (v) { return v.t !== ""; }).map(function (v, i) { return (i + 1) + ". " + EV[+v.t][en ? 1 : 0] + ": " + (v.ed ? v.ed + " " : "") + (en ? ME : MH)[+v.em - 1] + " " + v.ey; }).join("\n"), dt = o.dob.split("-").reverse().join("-"), x = $("#smMsg").value.trim(), al = lang() === "en";
    var msg = en ? "Hello, I have paid ₹1,101 for birth time correction.\nName: " + n.value.trim() + "\nDate of birth: " + dt + "\nApproximate time: " + o.time + " (± " + o.r + " minutes)\nPlace of birth: " + o.place + "\nEvents:\n" + ev + (x ? "\nAlso: " + x : "") + (al ? "" : "\nPlease answer in Hindi.")
      : "नमस्ते, मैंने जन्म समय सुधार के लिए ₹1101 UPI से भेजे हैं (स्क्रीनशॉट साथ में)।\nनाम: " + n.value.trim() + "\nजन्मतिथि: " + dt + "\nअंदाज़न समय: " + o.time + " (± " + o.r + " मिनट)\nजन्म स्थान: " + o.place + "\nघटनाएँ:\n" + ev + (x ? "\nऔर: " + x : "") + (al ? "\nउत्तर अंग्रेज़ी में चाहिए।" : "");
    if (window.JTUPIBox) window.JTUPIBox({ amount: 1101, title: T("जन्म समय सुधार", "Birth time correction", "জন্মসময় সংশোধন"), msg: msg, note: "JT Samay", svc: "samay", name: n.value.trim() }); else location.href = S.wa(msg);
  });
})();
