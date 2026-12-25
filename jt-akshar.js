/* Jyotish Tark: the name letter page (hi, en, bn). Two questions, one form at a time:
   1. name → sign (JTNaam.find in jt-naam-milan.js);  2. birth of a baby → letter of the pada, how firm it is, names with that sound.
   Names, sign and nakshatra words are read from the page's own lists (#rashi-1…12, #akN), so every language has one source. */
(function () {
  "use strict";
  var G = document.documentElement.lang, EN = G === "en", BN = G === "bn", T = function (h, e, b) { return EN ? e : BN ? b : h; }, $ = function (s) { return document.querySelector(s); }, all = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var C = window.JTCalc, nf = $("#akName"), bf = $("#akBirth"), no = $("#akNameO"), bo = $("#akBirthO"); if (!nf || !bf || !C || !window.JTNaam) return;
  var esc = C.esc, bd = function (s) { return BN ? String(s).replace(/\d/g, function (d) { return "০১২৩৪৫৬৭৮৯"[d]; }) : String(s); };
  var ga = function (n, p) { try { if (window.gtag) window.gtag("event", n, p || {}); } catch (e) { /* */ } };
  var SLUG = ["mesh", "vrishabh", "mithun", "kark", "singh", "kanya", "tula", "vrishchik", "dhanu", "makar", "kumbh", "meen"];
  var LORD = T("मंगल,शुक्र,बुध,चंद्र,सूर्य,बुध,शुक्र,मंगल,गुरु,शनि,शनि,गुरु", "Mars,Venus,Mercury,Moon,Sun,Mercury,Venus,Mars,Jupiter,Saturn,Saturn,Jupiter", "মঙ্গল,শুক্র,বুধ,চন্দ্র,সূর্য,বুধ,শুক্র,মঙ্গল,বৃহস্পতি,শনি,শনি,বৃহস্পতি").split(",");
  var ORD = T("पहला,दूसरा,तीसरा,चौथा", "1st,2nd,3rd,4th", "প্রথম,দ্বিতীয়,তৃতীয়,চতুর্থ").split(",");
  var rows = all("#akN tbody tr"), nak = function (n) { return rows[n - 1].cells[0].querySelector("b").textContent; }, box = function (s) { return $("#rashi-" + s); }, ras = function (s) { return all(".ak-r a")[s - 1].textContent; };
  var let1 = function (n, p) { var c = rows[n - 1].cells[p]; return EN ? c.firstChild.textContent.trim() + " (" + c.querySelector("small").textContent + ")" : c.textContent.trim(); };
  var row = function (a, b) { return "<div><dt>" + a + "</dt><dd>" + b + "</dd></div>"; };

  // ---------- which question ----------
  function mode(m) { document.body.dataset.ak = m; var r = $("[name=akM][value=" + m + "]"); if (r && !r.checked) r.checked = true; $("#akP1").hidden = m !== "name"; $("#akP2").hidden = m !== "birth"; }
  all("[name=akM]").forEach(function (r) { r.addEventListener("change", function () { mode(r.value); ga("naam_mode", { m: r.value }); }); });
  function toBirth() { mode("birth"); window.scrollTo(0, Math.max(0, $("#akTop").getBoundingClientRect().top + window.scrollY - 84)); var i = $("#akBirth [data-d]"); if (i) i.focus({ preventScroll: true }); }
  document.addEventListener("click", function (e) { if (e.target.closest("[data-ak-birth]")) { e.preventDefault(); toBirth(); } });

  // ---------- name → sign ----------
  function err(f, m) { var e = f.querySelector(".kn-e"), i = f.querySelector(".kn-i"); e.textContent = m; e.hidden = !m; if (m) i.setAttribute("aria-invalid", "true"); else i.removeAttribute("aria-invalid"); }
  function name(k) {
    var s = $("#akNm").value.trim(), r = s ? window.JTNaam.find(s) : [];
    if (!r.length) { no.innerHTML = ""; err(nf, s ? T("यह नाम पढ़ा नहीं जा सका। हिंदी या अंग्रेज़ी अक्षरों में लिखिए।", "This name could not be read. Write it in English or Hindi letters.", "এই নাম পড়া গেল না। বাংলা বা ইংরেজি অক্ষরে লিখুন।") : T("नाम लिखिए।", "Write a name.", "নাম লিখুন।")); $("#akNm").focus(); return; }
    err(nf, ""); k = k || 0; var x = r[k], g = ras(x.sign), S = (EN ? "en/" + SLUG[x.sign - 1] + "-rashifal-2027.html" : (BN ? "bn/" : "") + SLUG[x.sign - 1] + "-rashi.html");
    no.innerHTML = '<div class="kn-s ak-o"><h3 tabindex="-1">' + T(esc(s) + " की नाम राशि", "Name sign of " + esc(s), esc(s) + "-এর নাম রাশি") + '</h3><p class="ak-big">' + g + "</p>" +
      (r.length > 1 ? '<p class="ak-snd-t">' + T("नाम किस ध्वनि से शुरू होता है?", "Which sound does the name start with?", "নাম কোন ধ্বনি দিয়ে শুরু?") + '</p><div class="gm-snd">' + r.map(function (y, i) { return '<button type="button" data-k="' + i + '" aria-pressed="' + (i === k) + '">' + let1(y.nak, y.pada) + "</button>"; }).join("") + "</div>" : "") +
      '<dl class="sh-dl">' + row(T("नाम का अक्षर", "Letter of the name", "নামের অক্ষর"), let1(x.nak, x.pada)) + row(T("नक्षत्र", "Nakshatra", "নক্ষত্র"), nak(x.nak) + ", " + ORD[x.pada - 1] + T(" चरण", " pada", " চরণ")) + row(T("राशि का स्वामी", "Lord of the sign", "রাশির অধিপতি"), LORD[x.sign - 1]) + "</dl>" +
      '<p><a class="kn-lk" href="' + S + '">' + T(g + " राशि का स्वभाव पढ़ें", "Read the " + g + " horoscope for 2027", g + " রাশির স্বভাব পড়ুন") + "</a></p>" +
      '<p class="rp-sm">' + T("यह नाम से निकली राशि है। असली राशि जन्म के समय चंद्रमा से निकलती है, और दोनों अलग हो सकती हैं।", "This is the sign from the name. The real Moon sign comes from the time of birth, and the two can differ.", "এটি নাম থেকে পাওয়া রাশি। আসল রাশি জন্মের সময় চন্দ্র থেকে পাওয়া যায়, দুটি আলাদা হতে পারে।") + "</p></div>";
    ga("naam_rashi", {});
  }
  nf.addEventListener("submit", function (e) { e.preventDefault(); name(0); var h = no.querySelector("h3"); if (h) { h.focus({ preventScroll: true }); if (h.getBoundingClientRect().bottom > innerHeight * 0.6) h.scrollIntoView({ block: "center" }); } });
  no.addEventListener("click", function (e) { var b = e.target.closest("[data-k]"); if (b) { name(+b.dataset.k); no.querySelector('[data-k="' + b.dataset.k + '"]').focus(); } });

  // ---------- birth → letter ----------
  C.placeSearch($("#ak1Place"), $("#ak1PlaceList"));
  function bad(el, m) { var e = el.closest(".kn-r").querySelector(".kn-e"); e.textContent = m; e.hidden = !m; if (m) el.setAttribute("aria-invalid", "true"); else el.removeAttribute("aria-invalid"); return m ? el : null; }
  function read() {
    var t = $("#ak1Time"), p = $("#ak1Place"), a = bf.querySelector("[data-dmy]").jt.check(true);
    var b = bad(t, t.value ? "" : T("जन्म समय लिखिए।", "Write the time of birth.", "জন্মসময় লিখুন।")), c = bad(p, p.dataset.lat ? "" : T("शहर सूची में से चुनिए।", "Choose the city from the list.", "তালিকা থেকে শহর বেছে নিন।")), f = a || b || c;
    if (f) { f.focus(); return null; }
    return { dob: $("#ak1Dob").value, time: t.value, place: p.value.trim(), lat: +p.dataset.lat, lng: +p.dataset.lng };
  }
  var moon = function (o, dm) { var d = new Date(Date.parse(o.dob + "T" + o.time + ":00Z") + dm * 6e4).toISOString(); return C.moonInfo(C.chart(Object.assign({}, o, { dob: d.slice(0, 10), time: d.slice(11, 16) })).P); };
  function firm(o, m) {
    var st = [5, 10, 20, 30];
    for (var i = 0; i < 4; i++) for (var s = -1; s < 2; s += 2) { var x = moon(o, s * st[i]); if (x.nak !== m.nak || x.pada !== m.pada) return { min: st[i], early: s < 0, l: let1(x.nak, x.pada) }; }
    return null;
  }
  function clock(t) { var h = +t.slice(0, 2), x = (h % 12 || 12) + t.slice(2); return EN ? x + (h < 12 ? " AM" : " PM") : (h < 4 || h > 19 ? T("रात", "", "রাত") : h < 12 ? T("सुबह", "", "সকাল") : h < 16 ? T("दोपहर", "", "দুপুর") : T("शाम", "", "সন্ধ্যা")) + " " + x; }
  // names of the page's list for this sign that begin with the letter of the pada
  function names(m, g) {
    var n0 = (m.nak - 1) * 4 + m.pada - 1, L = all('[data-g="' + g + '"] li', box(m.sign)), key = function (li) { var s = EN ? li.querySelector("small").textContent : li.firstChild.textContent, r = window.JTNaam.find(s)[0]; return r ? (r.nak - 1) * 4 + r.pada - 1 : -1; };
    return L.filter(function (li) { return key(li) === n0; });
  }
  function result(o) {
    var m = moon(o, 0), F = firm(o, m), c = rows[m.nak - 1].cells[m.pada], g = ras(m.sign), d = o.dob.split("-"), mon = bf.querySelector("[data-m]").options[+d[1]].text;
    var oth = [1, 2, 3, 4].filter(function (p) { return p !== m.pada; }).map(function (p) { return let1(m.nak, p); }), rl = [];
    for (var i = (m.sign - 1) * 9; i < m.sign * 9; i++) if (Math.floor(i / 4) !== m.nak - 1) rl.push(let1(Math.floor(i / 4) + 1, i % 4 + 1));
    var B = names(m, "b"), Q = names(m, "g"), ul = function (h, a) { return a.length ? "<h3>" + h + '</h3><ul class="ak-l">' + a.map(function (x) { return x.outerHTML; }).join("") + "</ul>" : ""; }, l = let1(m.nak, m.pada), nS = B.length + Q.length;
    bo.innerHTML = '<div class="kn-top"><h2 tabindex="-1">' + T("नाम का अक्षर", "The name letter", "নামের অক্ষর") + '</h2><div class="kn-who"><p>' + bd(+d[2]) + " " + mon + " " + bd(d[0]) + ", " + bd(clock(o.time)) + ", " + esc(o.place.split(",")[0]) + '</p><button type="button" class="kn-lk" data-ak-edit>' + T("विवरण बदलें", "Change details", "তথ্য বদলান") + "</button></div></div>" +
      '<p class="sh-big">' + (EN ? c.innerHTML : c.textContent) + '</p><p class="gm-one">' + T(nak(m.nak) + " नक्षत्र, " + ORD[m.pada - 1] + " चरण। राशि " + g + "।", nak(m.nak) + " nakshatra, " + ORD[m.pada - 1] + " pada. Moon sign " + g + ".", nak(m.nak) + " নক্ষত্র, " + ORD[m.pada - 1] + " চরণ। রাশি " + g + "।") + "</p>" +
      '<dl class="sh-dl">' + row(T("इसी नक्षत्र के दूसरे अक्षर", "Other letters of this nakshatra", "এই নক্ষত্রের অন্য অক্ষর"), oth.join(", ")) + row(T("इसी राशि के बाक़ी अक्षर", "Other letters of this sign", "এই রাশির বাকি অক্ষর"), rl.join(", ")) +
      row(T("जन्म समय का असर", "If the time is a little off", "জন্মসময়ের প্রভাব"), F ? T("समय " + F.min + " मिनट " + (F.early ? "पहले" : "बाद") + " का हो तो अक्षर “" + F.l + "” होगा। अस्पताल के काग़ज़ से समय मिला लें।", "If the birth was " + F.min + " minutes " + (F.early ? "earlier" : "later") + ", the letter would be “" + F.l + "”. Check the time on the hospital paper.", "সময় " + bd(F.min) + " মিনিট " + (F.early ? "আগে" : "পরে") + " হলে অক্ষর হবে “" + F.l + "”। হাসপাতালের কাগজ দেখে সময় মিলিয়ে নিন।") : T("समय 30 मिनट इधर-उधर हो, तब भी यही अक्षर रहेगा।", "Even if the time is 30 minutes off, the letter stays the same.", "সময় ৩০ মিনিট এদিক-ওদিক হলেও এই অক্ষরই থাকবে।")) + "</dl>" +
      '<section class="kn-s">' + (nS ? "<h2>" + T("“" + l + "” से नाम", "Names with “" + c.firstChild.textContent.trim() + "”", "“" + l + "” দিয়ে নাম") + "</h2>" + ul(T("लड़के", "Boys", "ছেলে"), B) + ul(T("लड़कियाँ", "Girls", "মেয়ে"), Q)
        : "<h2>" + T("इस राशि के नाम", "Names of this sign", "এই রাশির নাম") + "</h2><p>" + T("“" + l + "” से प्रचलित नाम कम हैं। परंपरा में राशि के बाक़ी अक्षरों से भी नाम रखते हैं।", "Few names in use start with “" + l + "”. By tradition the other letters of the sign are used too.", "“" + l + "” দিয়ে প্রচলিত নাম কম। প্রথায় রাশির অন্য অক্ষর দিয়েও নাম রাখা হয়।") + "</p>") +
      '<p><a class="kn-lk" href="#rashi-' + m.sign + '" data-open="' + m.sign + '">' + T(g + " राशि के सभी नाम", "All names of " + g, g + " রাশির সব নাম") + "</a></p>" +
      '<div class="gm-go"><a class="kn-btn" data-mean href="' + (EN ? "en/" : BN ? "bn/" : "") + 'shishu-naam-report.html">' + T("नाम अर्थ के साथ देखें", "See names with meanings", "অর্থসহ নাম দেখুন") + '</a><p class="kn-n">' + T("मुफ़्त। अपनी पसंद का नाम भी जाँच सकते हैं।", "Free. You can also check a name you like.", "বিনামূল্যে। নিজের পছন্দের নামও মিলিয়ে দেখতে পারেন।") + '</p><a class="kn-btn line" target="_blank" rel="noopener" data-share href="https://wa.me/?text=' + encodeURIComponent(T("शिशु के नाम का अक्षर: " + l + " (" + nak(m.nak) + " नक्षत्र, " + g + " राशि)\nअपने शिशु का अक्षर देखें: ", "Letter for the baby’s name: " + l + " (" + nak(m.nak) + " nakshatra, " + g + ")\nFind yours: ", "শিশুর নামের অক্ষর: " + l + " (" + nak(m.nak) + " নক্ষত্র, " + g + " রাশি)\nআপনার শিশুর অক্ষর দেখুন: ") + "https://jyotishtark.in/" + (EN ? "en/naam-akshar-calculator.html" : BN ? "bn/naam-akshar.html" : "naam-akshar-calculator.html")) + '">' + T("WhatsApp पर भेजें", "Send on WhatsApp", "WhatsApp-এ পাঠান") + "</a></div></section>";
    try { sessionStorage.setItem("jt-baby", JSON.stringify(o)); } catch (e) { /* */ }
    document.body.classList.add("ak-done"); window.scrollTo(0, Math.max(0, bo.getBoundingClientRect().top + window.scrollY - 84)); bo.querySelector("h2").focus({ preventScroll: true });
    ga("calc_naam", { rashi: m.sign, pada: true });
  }
  bf.addEventListener("submit", function (e) {
    e.preventDefault(); var o = read(), er = $("#akErr"); if (!o) return; er.hidden = true;
    var b = bf.querySelector("[type=submit]"), t = b.textContent; b.disabled = true; b.textContent = T("गणना हो रही है…", "Calculating…", "গণনা হচ্ছে…");
    var end = function () { b.disabled = false; b.textContent = t; }, bad = function () { end(); er.textContent = T("पेज पूरा नहीं खुला। एक बार फिर कोशिश करें।", "The page did not load fully. Please try once more.", "পাতা পুরো খোলেনি। আরেকবার চেষ্টা করুন।"); er.hidden = false; };
    C.ready(function () { setTimeout(function () { try { result(o); end(); } catch (x) { console.error(x); bad(); } }, 30); }, bad);
  });
  bo.addEventListener("click", function (e) { if (e.target.closest("[data-ak-edit]")) { document.body.classList.remove("ak-done"); toBirth(); } if (e.target.closest("[data-mean]")) ga("naam_to_meaning"); if (e.target.closest("[data-share]")) ga("calc_share", { page: "naam" }); });

  // ---------- the lists: open from a link, search in all of them ----------
  function open(n) { var d = box(n); if (!d) return; d.open = true; d.scrollIntoView({ block: "start" }); d.querySelector("summary").focus({ preventScroll: true }); }
  document.addEventListener("click", function (e) { var a = e.target.closest("[data-open]"); if (a) { e.preventDefault(); $("#akQ").value = ""; look(); open(a.dataset.open); } });
  function look() {
    var q = $("#akQ").value.trim().toLowerCase(), o = $("#akQO"), H = []; $("#akAll").hidden = !!q; if (!q) { o.innerHTML = ""; return; }
    for (var s = 1; s < 13; s++) all("li", box(s)).forEach(function (li) { if (li.textContent.toLowerCase().split(" ").some(function (w) { return w.indexOf(q) === 0; })) H.push([li, s]); });
    o.innerHTML = H.length ? '<p class="rp-sm">' + T(H.length + " नाम मिले", H.length + (H.length === 1 ? " name" : " names"), bd(H.length) + "টি নাম") + '</p><ul class="ak-l">' + H.slice(0, 60).map(function (x) { return "<li>" + x[0].innerHTML + " <em>" + ras(x[1]) + "</em></li>"; }).join("") + "</ul>" : "<p>" + T("सूची में यह नाम नहीं है। ऊपर “नाम से राशि” में लिखकर देखिए।", "This name is not in the list. Try it above, in “Sign from a name”.", "তালিকায় এই নাম নেই। উপরে “নাম থেকে রাশি”-তে লিখে দেখুন।") + "</p>";
  }
  $("#akQ").addEventListener("input", look);
  var h = /^#rashi-(\d+)$/.exec(location.hash); mode(/^#(janm|calc)$/.test(location.hash) ? "birth" : "name"); if (h) open(h[1]);
})();
