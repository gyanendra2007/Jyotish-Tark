/* Jyotish Tark — more Bengali pages:
   rashi pages (bn/<rashi>-rashi.html: today, this week, this month from the transits),
   panjika (bn/panjika.html: the day's panchang in Bengali with the Bangla date),
   and four calculators (manglik, sade sati, numerology, naam akshar).
   The numbers come from the site's own engines (panchang-engine.js, jt-engine.js, JTCalc); only the words are Bengali.
   The Bangla date follows the West Bengal (Surya Siddhanta) solar months: a month starts the day after its sankranti. */
(function () {
  "use strict";
  var RS = ["মেষ", "বৃষ", "মিথুন", "কর্কট", "সিংহ", "কন্যা", "তুলা", "বৃশ্চিক", "ধনু", "মকর", "কুম্ভ", "মীন"];
  var RE = ["♈", "♉", "♊", "♋", "♌", "♍", "♎", "♏", "♐", "♑", "♒", "♓"];
  var GN = { Sun: "সূর্য", Moon: "চন্দ্র", Mars: "মঙ্গল", Mercury: "বুধ", Jupiter: "বৃহস্পতি", Venus: "শুক্র", Saturn: "শনি", Rahu: "রাহু", Ketu: "কেতু" };
  var NK = ["অশ্বিনী", "ভরণী", "কৃত্তিকা", "রোহিণী", "মৃগশিরা", "আর্দ্রা", "পুনর্বসু", "পুষ্যা", "অশ্লেষা", "মঘা", "পূর্বফাল্গুনী", "উত্তরফাল্গুনী", "হস্তা", "চিত্রা", "স্বাতী", "বিশাখা", "অনুরাধা", "জ্যেষ্ঠা", "মূলা", "পূর্বাষাঢ়া", "উত্তরাষাঢ়া", "শ্রবণা", "ধনিষ্ঠা", "শতভিষা", "পূর্বভাদ্রপদ", "উত্তরভাদ্রপদ", "রেবতী"];
  var BM = ["বৈশাখ", "জ্যৈষ্ঠ", "আষাঢ়", "শ্রাবণ", "ভাদ্র", "আশ্বিন", "কার্তিক", "অগ্রহায়ণ", "পৌষ", "মাঘ", "ফাল্গুন", "চৈত্র"];
  var CM = ["চৈত্র", "বৈশাখ", "জ্যৈষ্ঠ", "আষাঢ়", "শ্রাবণ", "ভাদ্র", "আশ্বিন", "কার্তিক", "অগ্রহায়ণ", "পৌষ", "মাঘ", "ফাল্গুন"];   // lunar months, amanta
  var WD = ["রবিবার", "সোমবার", "মঙ্গলবার", "বুধবার", "বৃহস্পতিবার", "শুক্রবার", "শনিবার"];
  var MON = ["জানুয়ারি", "ফেব্রুয়ারি", "মার্চ", "এপ্রিল", "মে", "জুন", "জুলাই", "আগস্ট", "সেপ্টেম্বর", "অক্টোবর", "নভেম্বর", "ডিসেম্বর"];
  var MONEN = { Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5, Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11 };
  var HOUSE = ["শরীর ও মন", "টাকা ও পরিবার", "সাহস ও ভাইবোন", "বাড়ি ও মা", "সন্তান ও পড়াশোনা", "রোগ, ঋণ ও প্রতিযোগিতা", "দাম্পত্য ও অংশীদার", "হঠাৎ পরিবর্তন", "ভাগ্য ও ধর্ম", "কাজ ও সম্মান", "লাভ ও বন্ধু", "খরচ ও দূরে যাওয়া"];
  var MOONTXT = {   // Phaladeepika ch.26: the transit Moon from the natal Moon, in our own words
    1: ["শুভ", "মন ভালো থাকবে, প্রিয়জনের সঙ্গে সময় কাটবে।"], 2: ["সাবধান", "খরচ বাড়তে পারে, কথায় সংযম রাখুন।"], 3: ["শুভ", "সাহস ও উদ্যমে কাজ এগোবে।"],
    4: ["সাবধান", "মন একটু অস্থির; বাড়ির কাজে ধৈর্য রাখুন।"], 5: ["সাধারণ", "দুশ্চিন্তা বাড়তে পারে; পড়াশোনায় মন দিন।"], 6: ["শুভ", "বাধা দূর হবে, প্রতিযোগিতায় জয়।"],
    7: ["শুভ", "সঙ্গী ও অংশীদারের সঙ্গে সম্পর্ক মধুর।"], 8: ["সাবধান", "হঠাৎ বাধা; ঝুঁকির কাজ এড়িয়ে চলুন।"], 9: ["সাধারণ", "কাজে একটু দেরি; বড়দের পরামর্শ নিন।"],
    10: ["শুভ", "কাজে সাফল্য ও সম্মান।"], 11: ["খুব শুভ", "লাভ, খুশির খবর ও বন্ধুর সাহায্য।"], 12: ["সাবধান", "খরচ ও ক্লান্তি; ঘুম পুরো করুন।"]
  };
  // classical good houses from the Moon sign for each transiting planet (Phaladeepika ch.26)
  var GOOD = { Sun: [3, 6, 10, 11], Mars: [3, 6, 11], Mercury: [2, 4, 6, 8, 10, 11], Jupiter: [2, 5, 7, 9, 11], Venus: [1, 2, 3, 4, 5, 8, 9, 11, 12], Saturn: [3, 6, 11], Rahu: [3, 6, 11] };
  var PTXT = {
    Sun: ["সম্মান বাড়বে, বড় কাজে ও সরকারি কাজে সুবিধা।", "মেজাজ ও ক্লান্তির দিকে খেয়াল রাখুন; বড়দের সঙ্গে বিবাদ এড়ান।"],
    Mars: ["উদ্যম ও জয়; জমি-বাড়ি বা প্রতিযোগিতায় সাফল্য।", "তাড়াহুড়ো, রাগ আর চোট থেকে সাবধান।"],
    Mercury: ["বুদ্ধি, লেখাপড়া ও ব্যবসায় লাভ; কথায় কাজ হবে।", "ভুল বোঝাবুঝি বা কাগজে ভুল হতে পারে — দু'বার দেখে নিন।"],
    Jupiter: ["শুভ সুযোগ, গুরুজনের আশীর্বাদ ও বৃদ্ধি।", "আশা অনুযায়ী ফল আসতে দেরি; ধৈর্য ধরুন।"],
    Venus: ["আনন্দ, ভালোবাসা ও আরাম; সম্পর্কে মধুরতা।", "বাড়তি খরচ আর সম্পর্কে টানাপোড়েন এড়ান।"],
    Saturn: ["পরিশ্রমের পাকা ফল; বাধা ও শত্রু কমবে।", "কাজে ধীরগতি ও চাপ; নিয়ম মেনে ধৈর্য ধরুন।"],
    Rahu: ["নতুন পথ ও আচমকা লাভের সুযোগ।", "বিভ্রান্তি ও লোভ থেকে সাবধান; সহজ রাস্তায় ঝুঁকি।"]
  };

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var bnNum = function (n) { return String(n).replace(/\d/g, function (d) { return "০১২৩৪৫৬৭৮৯"[d]; }); };
  function track(ev, p) { try { if (window.gtag) window.gtag("event", ev, p || {}); } catch (e) { /* */ } }
  function wait(test, fn, fail) { var n = 0; (function go() { if (test()) return fn(); if (n++ < 150) setTimeout(go, 100); else if (fail) fail(); })(); }
  function ask(q) { wait(function () { return window.JT_ASK; }, function () { window.JT_ASK(q); }); }
  var ord = function (n) { return bnNum(n) + ({ 1: "ম", 2: "য়", 3: "য়", 4: "র্থ", 5: "ম", 6: "ষ্ঠ", 7: "ম", 8: "ম", 9: "ম", 10: "ম", 11: "শ", 12: "শ" }[n] || "ম"); };
  // IST calendar day of a moment
  var istParts = function (t) { var d = new Date(t + 330 * 6e4); return { y: d.getUTCFullYear(), m: d.getUTCMonth(), d: d.getUTCDate(), w: d.getUTCDay() }; };
  var istNoon = function (y, m, d) { return Date.UTC(y, m, d, 6, 30); };   // 12:00 IST
  var dmy = function (p) { return bnNum(p.d) + " " + MON[p.m] + " " + bnNum(p.y); };

  // ---------- Devanagari -> Bengali letters (for names the engines give in Hindi) ----------
  var VARGA = { k: "ক খ গ ঘ ঙ", c: "চ ছ জ ঝ ঞ", t: "ট ঠ ড ঢ ণ", d: "ত থ দ ধ ন", p: "প ফ ব ভ ম" };
  var NASAL = { k: "ঙ", c: "ঞ", t: "ণ", d: "ন", p: "ম" };
  function translit(s) {
    var out = "";
    for (var i = 0; i < s.length; i++) {
      var c = s.charCodeAt(i);
      var fix = { 0x0935: 0x09AC, 0x0933: 0x09B2, 0x0931: 0x09B0, 0x0929: 0x09A8, 0x0934: 0x09B7 };   // letters Bengali does not have
      out += fix[c] ? String.fromCharCode(fix[c]) : c >= 0x0900 && c <= 0x097F && c !== 0x0964 && c !== 0x0965 ? String.fromCharCode(c + 0x80) : s[i];
    }
    // anusvara before a stop of a varga becomes that varga's nasal + hasanta (জয়ন্তী, পঞ্চমী, সম্পূর্ণ); before k-varga it stays ং
    out = out.replace(/ং(?=([চ-ঞট-ণত-নপ-ম]))/g, function (m, nx) {
      for (var g in VARGA) if (g !== "k" && VARGA[g].indexOf(nx) >= 0) return NASAL[g] + "্";
      return m;
    });
    // য after a vowel or a consonant (not in a conjunct, not word-initial) is য়
    out = out.replace(/([^\s্(\-—,])য(?![়্])/g, "$1য়").replace(/^য়/, "য");
    return out;
  }
  var HI_WORD = [[/मार्गशीर्ष/g, "অগ্রহায়ণ"], [/भाद्रपद/g, "ভাদ্র"], [/श्रावण/g, "শ্রাবণ"], [/वृषभ/g, "বৃষ"], [/कर्क(?!ट)/g, "কর্কট"], [/\s*\((Aries|Taurus|Gemini|Cancer|Leo|Virgo|Libra|Scorpio|Sagittarius|Capricorn|Aquarius|Pisces)\)/g, ""],
    [/ तक\)/g, " পর্যন্ত)"], [/ तक/g, " পর্যন্ত"], [/उपरांत/g, "তারপর"], [/ के बाद /g, "-এর পরে "], [/बुधवार को अभिजित वर्जित/g, "বুধবারে অভিজিৎ বর্জিত"],
    [/आज चंद्रोदय नहीं/g, "আজ চন্দ্রোদয় নেই"], [/आज चंद्रास्त नहीं/g, "আজ চন্দ্রাস্ত নেই"], [/चौघड़िया/g, "চৌঘড়িয়া"], [/ मास \(पूर्णिमांत\)/g, ""], [/स्नान-दान/g, "স্নান-দান"], [/ व्रत/g, " ব্রত"]];
  function bnTime(h, mi, ap) {
    var H = (+h % 12) + (ap === "PM" ? 12 : 0), part = H < 4 ? "রাত" : H < 6 ? "ভোর" : H < 12 ? "সকাল" : H < 15 ? "দুপুর" : H < 18 ? "বিকেল" : H < 20 ? "সন্ধ্যা" : "রাত";
    return part + " " + bnNum((H % 12 || 12) + ":" + mi);
  }
  var NKH = ["अश्विनी","भरणी","कृत्तिका","रोहिणी","मृगशिरा","आर्द्रा","पुनर्वसु","पुष्य","आश्लेषा","मघा","पूर्वा फाल्गुनी","उत्तरा फाल्गुनी","हस्त","चित्रा","स्वाती","विशाखा","अनुराधा","ज्येष्ठा","मूल","पूर्वाषाढ़ा","उत्तराषाढ़ा","श्रवण","धनिष्ठा","शतभिषा","पूर्वा भाद्रपद","उत्तरा भाद्रपद","रेवती"];
  function hiToBn(s) {
    s = String(s || "").replace(/(\d{1,2}):(\d{2}) (AM|PM)/g, function (m, h, mi, ap) { return bnTime(h, mi, ap); })
      .replace(/\((\d{1,2}) (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\)/g, function (m, d, mo) { return "(" + bnNum(d) + " " + MON[MONEN[mo]] + ")"; });
    s = s.replace(/^[\u0900-\u097F ]+$/, function (x) { var i = NKH.indexOf(x.trim()); return i < 0 ? x : NK[i]; });
    HI_WORD.forEach(function (r) { s = s.replace(r[0], r[1]); });
    return translit(s);
  }

  // ---------- Bangla date (West Bengal panjika, Surya Siddhanta solar months) ----------
  function ssSun(t) {
    var D = Math.PI / 180, ah = t / 864e5 + 2440587.5 - 588465.5 + 75.77 / 360;
    var mean = ((ah * 4320000 / 1577917828) % 1) * 360, s = Math.sin((mean - (77 + 17 / 60)) * D);
    var mp = Math.asin((14 - (20 / 60) * Math.abs(s)) / 360 * s) / D;
    return ((mean - mp) % 360 + 360) % 360;
  }
  function sankrantiBefore(t) {   // last sign change of the SS Sun before moment t
    var s = Math.floor(ssSun(t) / 30), a = t - 33 * 864e5, b = t;
    while (b - a > 6e4) { var m = (a + b) / 2; if (Math.floor(ssSun(m) / 30) === s) b = m; else a = m; }
    return { t: b, sign: s };
  }
  function banglaDate(y, m, d) {   // civil date (IST) -> {d, m (0 Boishakh), y}
    var noon = istNoon(y, m, d), sk = sankrantiBefore(noon), p = istParts(sk.t);
    var first = Date.UTC(p.y, p.m, p.d) + 864e5, day = Math.round((Date.UTC(y, m, d) - first) / 864e5) + 1;
    if (day < 1) { sk = sankrantiBefore(sk.t - 864e5); p = istParts(sk.t); first = Date.UTC(p.y, p.m, p.d) + 864e5; day = Math.round((Date.UTC(y, m, d) - first) / 864e5) + 1; }
    var mon = sk.sign;
    // the year turns on 1 Boishakh (mid-April): Jan–Mar and April before it belong to the year before
    var yr = m < 3 || (m === 3 && mon !== 0) ? y - 594 : y - 593;
    return { d: day, m: mon, y: yr };
  }
  window.JTBangla = { date: banglaDate, translit: translit, hiToBn: hiToBn };

  // ---------- birth form (shared by the calculators) ----------
  function birthForm(box, o) {
    o = o || {};
    box.innerHTML = '<form class="bk-f" novalidate autocomplete="off">' +
      (o.name ? '<label>' + o.name + '<input name="n" maxlength="60"' + (o.nameHint ? ' placeholder="' + o.nameHint + '"' : "") + '></label>' : '<label>নাম <small>(ঐচ্ছিক)</small><input name="n" maxlength="60"></label>') +
      '<label>জন্মতারিখ<input name="d" type="date" required min="1900-01-01" max="2030-12-31"></label>' +
      (o.noPlace ? "" : '<label>জন্মসময়' + (o.timeOpt ? " <small>(জানা না থাকলে খালি রাখুন)</small>" : "") + '<input name="t" type="time"' + (o.timeOpt ? "" : " required") + '></label>' +
        '<label class="bk-pl">জন্মস্থান<input name="p" placeholder="শহরের নাম ইংরেজিতে, যেমন Kolkata" required><div class="bk-sug" role="listbox"></div></label>') +
      '<button type="submit">' + o.btn + '</button><p class="bk-err" role="alert"></p></form><div class="bk-out" aria-live="polite"></div>';
    var f = $("form", box), err = $(".bk-err", box), out = $(".bk-out", box), place = null;
    try { var me = JSON.parse(localStorage.getItem("jt_me") || "null"); if (me && me.dob) { f.d.value = me.dob; if (f.n && me.name && !o.name) f.n.value = me.name; if (f.t && me.time) f.t.value = me.time; if (f.p && me.place && !isNaN(+me.lat)) { f.p.value = me.place; place = { label: me.place, lat: +me.lat, lng: +me.lng }; } } } catch (e) { /* */ }
    if (f.p) {
      var sug = $(".bk-sug", box);
      f.p.addEventListener("input", function () {
        place = null; var q = f.p.value.trim();
        if (q.length < 2 || !window.BirthChartCalculator) { sug.innerHTML = ""; return; }
        var r = window.BirthChartCalculator.searchPlaces(q, 6);
        sug.innerHTML = r.map(function (x, i) { return '<button type="button" data-i="' + i + '">' + esc(x.label) + "</button>"; }).join("");
        sug.onclick = function (e) { var b = e.target.closest("[data-i]"); if (!b) return; place = r[+b.dataset.i]; f.p.value = place.label; sug.innerHTML = ""; };
      });
    }
    f.addEventListener("submit", function (e) {
      e.preventDefault(); err.textContent = "";
      if (!f.d.value) { err.textContent = "জন্মতারিখ লিখুন।"; return; }
      if (o.name && o.nameReq && !f.n.value.trim()) { err.textContent = "নাম লিখুন (ইংরেজি অক্ষরে)।"; return; }
      if (f.t && !o.timeOpt && !f.t.value) { err.textContent = "জন্মসময় লিখুন।"; return; }
      if (f.p) {
        if (!place && window.BirthChartCalculator && f.p.value.trim()) place = window.BirthChartCalculator.searchPlaces(f.p.value.trim(), 1)[0] || null;
        if (!place) { err.textContent = "তালিকা থেকে জন্মস্থান বাছুন।"; return; }
      }
      out.innerHTML = "<p>হিসাব হচ্ছে…</p>";
      var data = { name: f.n ? f.n.value.trim() : "", dob: f.d.value, time: f.t ? f.t.value : "", place: place ? place.label : "", lat: place ? place.lat : NaN, lng: place ? place.lng : NaN };
      var go = function () { try { o.run(out, data); out.scrollIntoView({ behavior: "smooth", block: "start" }); } catch (x) { out.innerHTML = '<p class="bk-err">হিসাব করা গেল না — আবার চেষ্টা করুন।</p>'; } };
      if (o.noPlace) go(); else wait(function () { return window.JTCalc && window.JTKP && window.JTKPX; }, go, function () { out.innerHTML = '<p class="bk-err">পাতা পুরো লোড হয়নি — আবার চেষ্টা করুন।</p>'; });
    });
  }
  function chart(o) { return window.JTCalc.chart({ dob: o.dob, time: o.time || "12:00", lat: o.lat, lng: o.lng, place: o.place }); }
  var askBtn = function (q, label) { return '<div class="bk-cta"><button type="button" data-ask="' + esc(q) + '">' + (label || "এ নিয়ে জ্যোতিষ এক্সপার্টকে প্রশ্ন করুন") + "</button></div>"; };
  document.addEventListener("click", function (e) { var b = e.target.closest && e.target.closest("[data-ask]"); if (b) { track("bn_ask", {}); ask(b.dataset.ask); } });

  // ---------- rashi page: today, this week, this month ----------
  function rashiPage(box) {
    var r = +box.dataset.rashi;
    wait(function () { return window.JTE && window.Astronomy; }, function () {
      var E = window.JTE, now = Date.now(), P = E.grahaPositions(new Date(now)), ms = E.signOf(P.Moon.lon), nk = Math.floor(P.Moon.lon / (360 / 27));
      var h = ((ms - r + 12) % 12) + 1, t = MOONTXT[h], tp = istParts(now);
      var html = '<div class="bk-card"><h3>আজ · ' + WD[tp.w] + ", " + dmy(tp) + "</h3>" +
        '<p class="rp-badge rp-' + (t[0] === "সাবধান" ? "w" : "ok") + '">' + t[0] + "</p><p>" + t[1] + "</p>" +
        '<p class="bk-note">চন্দ্র আজ ' + RS[ms - 1] + " রাশিতে (" + NK[nk] + " নক্ষত্র) — আপনার রাশি থেকে " + ord(h) + " ঘরে, যা " + HOUSE[h - 1] + "-এর ঘর।</p></div>";
      // week: Monday..Sunday of this week, the Moon at noon IST
      var mon0 = Date.UTC(tp.y, tp.m, tp.d) - ((tp.w + 6) % 7) * 864e5, rows = "", best = [];
      for (var i = 0; i < 7; i++) {
        var dd = new Date(mon0 + i * 864e5), p = { y: dd.getUTCFullYear(), m: dd.getUTCMonth(), d: dd.getUTCDate(), w: dd.getUTCDay() };
        var m2 = E.signOf(E.grahaPositions(new Date(istNoon(p.y, p.m, p.d))).Moon.lon), h2 = ((m2 - r + 12) % 12) + 1, t2 = MOONTXT[h2];
        if (t2[0] === "খুব শুভ" || t2[0] === "শুভ") best.push(WD[p.w]);
        var today = p.y === tp.y && p.m === tp.m && p.d === tp.d;
        rows += "<tr" + (today ? ' class="rp-today"' : "") + "><td><b>" + WD[p.w] + "</b><br><small>" + bnNum(p.d) + " " + MON[p.m] + "</small></td><td>" + RS[m2 - 1] + '</td><td><span class="rp-' + (t2[0] === "সাবধান" ? "w" : "ok") + '">' + t2[0] + "</span><br><small>" + t2[1] + "</small></td></tr>";
      }
      html += '<div class="bk-card"><h3>এই সপ্তাহ</h3><div class="bk-tw"><table class="bk-t"><thead><tr><th>দিন</th><th>চন্দ্র</th><th>ফল</th></tr></thead><tbody>' + rows + "</tbody></table></div>" +
        (best.length ? '<p class="bk-nat">এই সপ্তাহে নতুন কাজের জন্য ভালো দিন: <b>' + best.join(", ") + "</b>।</p>" : "") + "</div>";
      // month: where the slow planets are, and the sign changes this month
      var mrows = ["Sun", "Mars", "Mercury", "Venus", "Jupiter", "Saturn", "Rahu"].map(function (g) {
        var s = E.signOf(P[g].lon), hh = ((s - r + 12) % 12) + 1, good = GOOD[g].indexOf(hh) >= 0;
        return "<tr><td><b>" + GN[g] + "</b></td><td>" + RS[s - 1] + "<br><small>" + ord(hh) + " ঘর · " + HOUSE[hh - 1] + "</small></td><td><span class=\"rp-" + (good ? "ok" : "w") + "\">" + (good ? "অনুকূল" : "সাবধান") + "</span><br><small>" + PTXT[g][good ? 0 : 1] + "</small></td></tr>";
      }).join("");
      var first = Date.UTC(tp.y, tp.m, 1), last = Date.UTC(tp.y, tp.m + 1, 1), ev = [], PL = ["Sun", "Mars", "Mercury", "Venus", "Jupiter", "Saturn", "Rahu"];
      var sg = function (x) { var q = E.grahaPositions(new Date(x - 330 * 6e4)), o = {}; PL.forEach(function (g) { o[g] = E.signOf(q[g].lon); }); return o; };
      var prev = sg(first);
      for (var x = first + 864e5; x <= last; x += 864e5) {
        var cur = sg(x), q = istParts(x - 864e5);
        PL.forEach(function (g) { if (cur[g] !== prev[g]) ev.push({ t: x, txt: bnNum(q.d) + " " + MON[q.m] + " — " + GN[g] + " " + RS[cur[g] - 1] + " রাশিতে যাবেন (আপনার " + ord(((cur[g] - r + 12) % 12) + 1) + " ঘর)" }); });
        prev = cur;
      }
      ev.sort(function (a, b) { return a.t - b.t; });
      var sat = E.signOf(P.Saturn.lon), sh = ((sat - r + 12) % 12) + 1;
      var sade = sh === 12 ? "শনির সাড়েসাতির প্রথম পর্ব চলছে।" : sh === 1 ? "শনির সাড়েসাতির মাঝের পর্ব চলছে।" : sh === 2 ? "শনির সাড়েসাতির শেষ পর্ব চলছে।" : sh === 4 || sh === 8 ? "শনির ঢাইয়া (" + ord(sh) + " ঘর) চলছে।" : "";
      html += '<div class="bk-card"><h3>এই মাস · ' + MON[tp.m] + " " + bnNum(tp.y) + '</h3><div class="bk-tw"><table class="bk-t"><thead><tr><th>গ্রহ</th><th>কোথায়</th><th>ফল</th></tr></thead><tbody>' + mrows + "</tbody></table></div>" +
        (ev.length ? "<h4>এই মাসে রাশি পরিবর্তন</h4><ul class=\"bk-l\">" + ev.map(function (e) { return "<li>" + e.txt + "</li>"; }).join("") + "</ul>" : "") +
        (sade ? '<p class="bk-nat">⚠️ ' + sade + ' বিস্তারিত দেখুন: <a href="bn/sade-sati.html">সাড়েসাতি ক্যালকুলেটর</a>।</p>' : "") +
        '<p class="bk-note">গোচরের ফল চন্দ্ররাশি থেকে (ফলদীপিকা, অধ্যায় ২৬ অনুযায়ী, আমাদের ভাষায়)। নিজের পুরো কুণ্ডলীর দশা মিলিয়ে দেখলে ফল আরও নির্দিষ্ট হয়।</p></div>' +
        askBtn("আমার রাশি " + RS[r - 1] + "। এই সপ্তাহ আর এই মাস আমার কাজ, টাকা আর সম্পর্কে কেমন যাবে?", RS[r - 1] + " রাশির জন্য জ্যোতিষ এক্সপার্টকে প্রশ্ন করুন");
      box.innerHTML = html;
      track("bn_rashi", { r: r });
    });
  }

  // ---------- panjika ----------
  var CITY = { kolkata: ["কলকাতা", 22.5726, 88.3639], siliguri: ["শিলিগুড়ি", 26.7271, 88.3953], durgapur: ["দুর্গাপুর", 23.5204, 87.3119], asansol: ["আসানসোল", 23.6739, 86.9524], kharagpur: ["খড়্গপুর", 22.3460, 87.2320],
    agartala: ["আগরতলা", 23.8315, 91.2868], guwahati: ["গুয়াহাটি", 26.1445, 91.7362], silchar: ["শিলচর", 24.8333, 92.7789], delhi: ["দিল্লি", 28.6139, 77.2090], mumbai: ["মুম্বই", 19.0760, 72.8777], bengaluru: ["বেঙ্গালুরু", 12.9716, 77.5946] };
  function panjika(box) {
    var tp = istParts(Date.now()), iso = tp.y + "-" + String(tp.m + 1).padStart(2, "0") + "-" + String(tp.d).padStart(2, "0"), city = "kolkata";
    try { city = localStorage.getItem("jt_bn_city") || "kolkata"; if (!CITY[city]) city = "kolkata"; } catch (e) { /* */ }
    box.innerHTML = '<div class="kn-f pj-f"><div class="kn-r"><label class="kn-l" for="pjD">তারিখ</label><input id="pjD" type="date" name="d" class="kn-i" value="' + iso + '" min="1950-01-01" max="2050-12-31"></div><div class="kn-r"><label class="kn-l" for="pjC">শহর</label><select id="pjC" name="c" class="kn-i">' +
      Object.keys(CITY).map(function (k) { return '<option value="' + k + '"' + (k === city ? " selected" : "") + ">" + CITY[k][0] + "</option>"; }).join("") + '</select></div></div><div class="pj-out" aria-live="polite"><p>হিসাব হচ্ছে…</p></div>';
    var di = $("[name=d]", box), ci = $("[name=c]", box), out = $(".pj-out", box);
    // "08:05 PM (27 Dec)" -> "রাত ৮:০৫ (পরের দিন)"; "X (time तक), उपरांत Y" -> X with "time পর্যন্ত, তারপর Y" under the name
    var tw = function (x) { return String(x).replace(/(\d\d):(\d\d) (AM|PM)(?: \((\d+) [^)]*\))?/g, function (_, h, m, ap, d) { h = (+h % 12) + (ap === "PM" ? 12 : 0); return (h < 4 ? "রাত " : h < 12 ? "সকাল " : h < 15 ? "দুপুর " : h < 19 ? "বিকেল " : "রাত ") + bnNum(h % 12 || 12) + ":" + bnNum(m) + (d ? " (পরের দিন)" : ""); }); };
    var sp = function (x) { var q = tw(x).replace(/ \([^)]*চৌ.*\)| \(.*चौघड़िया\)/, "").split(" - "); if (q.length < 2) return hiToBn(q[0]); var u = q[0].split(" "), w = q[1].split(" "); return q[0] + " থেকে " + (u[0] === w[0] ? w.slice(1).join(" ") : q[1]); };
    var li = function (k, sm, v2) { return "<li><span><b>" + k + "</b>" + (sm ? "<small>" + sm + "</small>" : "") + "</span><span>" + v2 + "</span></li>"; };
    var limb = function (k, x) { var m = /^(.*?) \((.*?) तक\), उपरांत (.*)$/.exec(x); return m ? li(k, tw(m[2]) + " পর্যন্ত, তারপর " + hiToBn(m[3]), hiToBn(m[1])) : li(k, "", hiToBn(tw(x))); };
    function draw() {
      var v = (di.value || iso).split("-").map(Number), c = CITY[ci.value];
      try { localStorage.setItem("jt_bn_city", ci.value); } catch (e) { /* */ }
      var r = window.JTP.day(v[0], v[1], v[2], { lat: c[1], lng: c[2], tz: "Asia/Kolkata" }), p = r.p, bd = banglaDate(v[0], v[1] - 1, v[2]);
      var fest = (r.festivals || []).filter(function (x) { return /एकादशी|पूर्णिमा|अमावस्या|संक्रांति|प्रदोष|चतुर्थी|शिवरात्रि|अष्टमी/.test(x); }).map(hiToBn);
      var bf = (window.JT_BN_FEST || {})[di.value]; if (bf) fest.unshift(bf);
      var ul = function (h) { return '<ul class="rp-ls pc-l">' + h + "</ul>"; }, mn = /\((\d\d:\d\d [AP]M(?: \(\d+ [^)]*\))?) के बाद (.*?)\)$/.exec(p.moonSign);
      out.innerHTML = '<p class="rf-d">' + WD[r.dow] + ", " + bnNum(bd.d) + " " + BM[bd.m] + " " + bnNum(bd.y) + ' বঙ্গাব্দ</p><p class="pj-e">' + bnNum(v[2]) + " " + MON[v[1] - 1] + " " + bnNum(v[0]) + ", " + c[0] + "</p>" + (fest.length ? '<p id="pcVrat">' + fest.map(esc).join(", ") + "</p>" : "") +
        "<h2>পঞ্জিকা</h2>" + ul(limb("তিথি", p.tithi) + limb("নক্ষত্র", p.nakshatra) + limb("যোগ", p.yoga) + limb("করণ", p.karana) + li("চান্দ্র মাস ও পক্ষ", "অমান্ত", CM[r.raw.amanta] + ", " + hiToBn(p.paksha))) +
        "<h2>শুভ সময়</h2>" + ul(li("অমৃত বা শুভ সময়", "", sp(p.amritKaal)) + (r.dow === 3 ? li("অভিজিৎ মুহূর্ত", "বুধবার ধরা হয় না", "নেই") : li("অভিজিৎ মুহূর্ত", "দুপুরের সবচেয়ে ভালো সময়", sp(p.abhijitMuhurat))) + li("ব্রাহ্মমুহূর্ত", "পূজা ও পড়াশোনা", sp(p.brahmaMuhurat)) + li("গোধূলি", "", sp(p.godhuliMuhurat))) +
        "<h2>যে সময় এড়িয়ে চলবেন</h2>" + ul(li("রাহুকাল", "নতুন কাজ শুরু করা হয় না", sp(p.rahuKaal)) + li("যমগণ্ড", "", sp(p.yamaganda)) + li("গুলিক কাল", "", sp(p.gulikaKaal)) + li("কাল ও রোগ বেলা", hiToBn(p.varjyam.split(", ").map(function (z) { var q = z.split(" "); return q[0] + " " + sp(q.slice(1).join(" ")); }).join(", ")), "")) +
        "<h2>সূর্য ও চন্দ্র</h2>" + ul(li("সূর্যোদয়", "", tw(p.sunrise)) + li("সূর্যাস্ত", "", tw(p.sunset)) + li("চন্দ্রোদয়", "", hiToBn(tw(p.moonrise))) + li("চন্দ্রাস্ত", "", hiToBn(tw(p.moonset))) + li("চন্দ্ররাশি", mn ? tw(mn[1]) + "-এর পরে " + hiToBn(mn[2]) : "", hiToBn(p.moonSign.replace(/ \(.*/, ""))) + li("সূর্যরাশি", "", hiToBn(p.sunSign.replace(/ \(.*/, "")))) +
        '<p class="rp-sm rp-note">তিথি-নক্ষত্রের সময় আধুনিক (দৃক্) গণনায়, লাহিড়ী অয়নাংশে। বঙ্গাব্দের তারিখ পশ্চিমবঙ্গের পঞ্জিকার নিয়মে (সূর্যসিদ্ধান্তের সংক্রান্তি)। ছাপা পঞ্জিকার সঙ্গে তিথির সময়ে কয়েক মিনিট থেকে কিছু ঘণ্টার তফাত হতে পারে।</p>';
    }
    di.addEventListener("change", function () { wait(function () { return window.JTP; }, draw); });
    ci.addEventListener("change", function () { wait(function () { return window.JTP; }, draw); });
    wait(function () { return window.JTP && window.Astronomy; }, function () { draw(); track("bn_panjika", {}); }, function () { out.innerHTML = '<p class="bk-err">পাতা পুরো লোড হয়নি — আবার চেষ্টা করুন।</p>'; });
  }

  // ---------- manglik ----------
  var MG_CANCEL = { ownSign: "মঙ্গল নিজের রাশি বা উচ্চ রাশিতে আছেন", jupiterAspect: "মঙ্গলের ওপর বৃহস্পতির দৃষ্টি বা যুতি আছে", jupiterStar: "মঙ্গল বৃহস্পতির নক্ষত্রে আছেন", beneficKendra: "বৃহস্পতি বা শুক্র কেন্দ্রে (১, ৪, ৭, ১০ ঘরে) আছেন" };
  function manglik(box) {
    birthForm(box, { btn: "মঙ্গল দোষ দেখুন →", timeOpt: false, run: function (out, o) {
      var R = chart(o), M = R.X.manglik || {}, fr = M.from || {}, fl = M.flags || {};
      var lv = M.level === "none" ? ["মাঙ্গলিক নন", "ok", "আপনার কুণ্ডলীতে মঙ্গল দোষ নেই।"] : M.level === "mild" ? ["আংশিক মাঙ্গলিক", "w", "মঙ্গল দোষ আছে, তবে হালকা — পরিহারও আছে।"] : ["মাঙ্গলিক", "w", "কুণ্ডলীতে মঙ্গল দোষ আছে।"];
      var line = function (k, n) { return "<tr><td>" + k + "</td><td>" + ord(fr[n]) + ' ঘর</td><td><span class="rp-' + (fl[n] ? "w" : "ok") + '">' + (fl[n] ? "দোষ" : "দোষ নেই") + "</span></td></tr>"; };
      var cn = (M.cancel || []).map(function (c) { return "<li>" + (MG_CANCEL[c] || c) + "</li>"; }).join("");
      out.innerHTML = '<div class="bk-card"><h3>' + esc(o.name || "আপনার") + ' মঙ্গল দোষ</h3><div class="bk-big' + (lv[1] === "ok" ? " ok" : "") + '"><b>' + lv[0] + "</b><span>" + lv[2] + "</span></div>" +
        '<div class="bk-tw"><table class="bk-t"><thead><tr><th>কোথা থেকে</th><th>মঙ্গল</th><th>ফল</th></tr></thead><tbody>' + line("লগ্ন থেকে", "lagna") + line("চন্দ্র থেকে", "moon") + line("শুক্র থেকে", "venus") + "</tbody></table></div>" +
        (cn ? "<h4>দোষ কমায় যা (পরিহার)</h4><ul class=\"bk-l\">" + cn + "</ul>" : "") +
        '<p class="bk-nat"><b>মনে রাখুন:</b> মঙ্গল ১, ৪, ৭, ৮ বা ১২ ঘরে থাকলে মঙ্গল দোষ ধরা হয়। লগ্ন আর চন্দ্র থেকে দোষ বেশি গুরুত্বপূর্ণ, শুক্র থেকে কম। দুজনেই মাঙ্গলিক হলে দোষ কেটে যায় বলে ধরা হয়। বয়স ২৮ পেরোলে দোষের প্রভাব কমে — এমন মতও আছে।</p>' +
        '<p class="bk-note">বিয়ের আগে দুজনের কুণ্ডলী মিলিয়ে দেখুন: <a href="bn/kundali-milan.html">কোষ্ঠী মিলান</a>। ভয় পাওয়ার কিছু নেই — মঙ্গল দোষ মানে শুধু স্বভাবে তেজ ও তাড়াহুড়ো, যা বোঝাপড়ায় সামলানো যায়।</p></div>' +
        askBtn("আমার কুণ্ডলীতে মঙ্গল দোষ: " + lv[0] + "। বিয়ের জন্য এর মানে কী আর কী করা উচিত?");
      track("bn_manglik", { l: M.level });
    } });
  }

  // ---------- sade sati ----------
  var PH = { 1: "প্রথম পর্ব (উদয়)", 2: "মাঝের পর্ব (শিখর)", 3: "শেষ পর্ব (অস্ত)" };
  function sadesati(box) {
    birthForm(box, { btn: "সাড়েসাতি দেখুন →", timeOpt: true, run: function (out, o) {
      var R = chart(o), ms = R.P.Moon.sign, b = new Date(o.dob + "T00:00:00Z"), now = Date.now();
      var S = R.X.sadeSati(b, new Date(+b + 100 * 365.25 * 864e5)), on = null, nx = null, dh = null;
      S.episodes.forEach(function (e) { if (now >= +new Date(e.start) && now < +new Date(e.end)) on = e; else if (+new Date(e.start) > now && !nx) nx = e; });
      S.dhaiya.forEach(function (e) { if (now >= +new Date(e.start) && now < +new Date(e.end)) dh = e; });
      var ym = function (x) { var p = istParts(+new Date(x)); return MON[p.m] + " " + bnNum(p.y); };
      var cur = on ? (function () { var ph = on.phases.filter(function (q) { return now >= +new Date(q.start) && now < +new Date(q.end); })[0]; return "এখন সাড়েসাতি চলছে" + (ph ? " — " + PH[ph.ph] : "") + "। শেষ হবে " + ym(on.end) + "-এ।"; })()
        : dh ? "এখন শনির ঢাইয়া (" + ord(dh.h) + " ঘর) চলছে — " + ym(dh.end) + " পর্যন্ত।" : "এখন সাড়েসাতি বা ঢাইয়া চলছে না।" + (nx ? " পরের সাড়েসাতি শুরু " + ym(nx.start) + "-এ।" : "");
      var rows = S.episodes.map(function (e) {
        return "<tr" + (e === on ? ' class="rp-today"' : "") + "><td>" + ym(e.start) + " – " + ym(e.end) + "</td><td>" + e.phases.map(function (q) { return PH[q.ph] + ": " + ym(q.start) + " – " + ym(q.end) + " (শনি " + RS[q.sign - 1] + ")"; }).join("<br>") + "</td></tr>";
      }).join("");
      out.innerHTML = '<div class="bk-card"><h3>চন্দ্ররাশি: ' + RE[ms - 1] + " " + RS[ms - 1] + '</h3><div class="bk-big' + (on || dh ? "" : " ok") + '"><b>' + (on ? "সাড়েসাতি চলছে" : dh ? "ঢাইয়া চলছে" : "এখন নেই") + "</b><span>" + cur + "</span></div>" +
        "<h4>জীবনের সাড়েসাতি</h4><div class=\"bk-tw\"><table class=\"bk-t\"><thead><tr><th>সময়</th><th>পর্ব</th></tr></thead><tbody>" + rows + "</tbody></table></div>" +
        '<p class="bk-nat"><b>সাড়েসাতি কী?</b> শনি যখন চন্দ্ররাশির আগের ঘর, চন্দ্ররাশি আর পরের ঘর পেরোন — মোট প্রায় সাড়ে সাত বছর। এটা শুধু কষ্টের সময় নয়; পরিশ্রম, ধৈর্য আর নিয়ম মানলে এই সময় জীবনকে পাকা ভিতও দেয়। কুণ্ডলীতে শনি শুভ হলে ফল হালকা হয়।</p>' +
        (o.time ? "" : '<p class="bk-note">জন্মসময় দেননি — দুপুর ১২টা ধরে চন্দ্র নেওয়া হয়েছে। সেদিন চন্দ্ররাশি বদলালে ফল আলাদা হতে পারে।</p>') + "</div>" +
        askBtn("আমার চন্দ্ররাশি " + RS[ms - 1] + "। " + cur + " এই সময় আমার কী করা উচিত?");
      track("bn_sadesati", {});
    } });
  }

  // ---------- numerology ----------
  var NUM = {
    1: ["সূর্য", "নেতৃত্ব, আত্মবিশ্বাস আর নিজের পথ নিজে তৈরি করার ক্ষমতা।", "জেদ আর অহং কমালে মানুষ আরও কাছে আসে।"],
    2: ["চন্দ্র", "কোমল মন, কল্পনা আর মানুষের সঙ্গে মিলেমিশে চলার গুণ।", "অতিরিক্ত ভাবনা আর মন খারাপকে প্রশ্রয় দেবেন না।"],
    3: ["বৃহস্পতি", "জ্ঞান, শেখানোর ক্ষমতা আর আশাবাদ।", "সব কিছুতে উপদেশ দেওয়ার অভ্যাস কমান।"],
    4: ["রাহু", "পরিশ্রম, নিয়ম আর আলাদাভাবে ভাবার ক্ষমতা।", "হঠাৎ সিদ্ধান্ত আর একগুঁয়েমি থেকে সাবধান।"],
    5: ["বুধ", "বুদ্ধি, কথা বলার দক্ষতা, ব্যবসা আর নতুনত্বের টান।", "এক কাজে মন ধরে রাখা শিখুন।"],
    6: ["শুক্র", "সৌন্দর্য, শিল্প, ভালোবাসা আর সংসারের প্রতি যত্ন।", "আরাম আর খরচে লাগাম রাখুন।"],
    7: ["কেতু", "গভীর চিন্তা, গবেষণা আর আধ্যাত্মিক আগ্রহ।", "নিজেকে গুটিয়ে না রেখে মনের কথা বলুন।"],
    8: ["শনি", "ধৈর্য, দায়িত্ব আর দেরিতে হলেও পাকা সাফল্য।", "হতাশা এলে ছোট ছোট লক্ষ্য ঠিক করুন।"],
    9: ["মঙ্গল", "সাহস, উদ্যম আর মানুষের পাশে দাঁড়ানোর মন।", "রাগ আর তাড়াহুড়ো সামলান।"]
  };
  var CHAL = { A: 1, B: 2, C: 3, D: 4, E: 5, F: 8, G: 3, H: 5, I: 1, J: 1, K: 2, L: 3, M: 4, N: 5, O: 7, P: 8, Q: 1, R: 2, S: 3, T: 4, U: 6, V: 6, W: 6, X: 5, Y: 1, Z: 7 };
  var root = function (n) { while (n > 9) n = String(n).split("").reduce(function (a, d) { return a + +d; }, 0); return n; };
  function numerology(box) {
    birthForm(box, { btn: "সংখ্যা দেখুন →", noPlace: true, name: "নাম <small>(ইংরেজি অক্ষরে, যেমন Ankita Das)</small>", nameReq: true, run: function (out, o) {
      var dd = o.dob.split("-"), mul = root(+dd[2]), bh = root(dd.join("").split("").reduce(function (a, d) { return a + +d; }, 0));
      var letters = o.name.toUpperCase().replace(/[^A-Z]/g, ""), nsum = letters.split("").reduce(function (a, c) { return a + (CHAL[c] || 0); }, 0), na = nsum ? root(nsum) : 0;
      var card = function (t, n, sub) { return '<div class="nm-c"><small>' + t + "</small><b>" + bnNum(n) + "</b><span>" + NUM[n][0] + "</span><p>" + sub + "</p></div>"; };
      out.innerHTML = '<div class="bk-card"><h3>' + esc(o.name) + '</h3><div class="nm-g">' + card("মূলাঙ্ক (জন্মদিন)", mul, "আপনার স্বভাব") + card("ভাগ্যাঙ্ক (পুরো তারিখ)", bh, "জীবনের পথ") + (na ? card("নামাঙ্ক (নাম)", na, "নামের কম্পন") : "") + "</div>" +
        "<h4>মূলাঙ্ক " + bnNum(mul) + " — " + NUM[mul][0] + "</h4><p>" + NUM[mul][1] + " " + NUM[mul][2] + "</p>" +
        "<h4>ভাগ্যাঙ্ক " + bnNum(bh) + " — " + NUM[bh][0] + "</h4><p>" + NUM[bh][1] + " " + NUM[bh][2] + "</p>" +
        (na ? "<h4>নামাঙ্ক " + bnNum(na) + " — " + NUM[na][0] + "</h4><p>" + (na === mul || na === bh ? "নামাঙ্ক আপনার মূলাঙ্ক বা ভাগ্যাঙ্কের সঙ্গে মিলে যাচ্ছে — নাম আপনার স্বভাবকে আরও জোর দেয়।" : "নামাঙ্ক আলাদা — নাম আপনার স্বভাবে " + NUM[na][0] + "-এর গুণ যোগ করে: " + NUM[na][1]) + "</p>" : "") +
        '<p class="bk-note">নামাঙ্ক কাল্ডিয়ান পদ্ধতিতে (ইংরেজি বানান থেকে)। মূলাঙ্ক জন্মদিনের অঙ্ক যোগ করে, ভাগ্যাঙ্ক পুরো জন্মতারিখ যোগ করে এক অঙ্কে আনা হয়।</p></div>' +
        askBtn("আমার মূলাঙ্ক " + mul + ", ভাগ্যাঙ্ক " + bh + (na ? ", নামাঙ্ক " + na : "") + "। কাজ আর সম্পর্কে এর মানে কী?");
      track("bn_numerology", {});
    } });
  }

  // ---------- naam akshar ----------
  function naamAkshar(box) {
    birthForm(box, { btn: "নামের অক্ষর দেখুন →", timeOpt: false, run: function (out, o) {
      var C = window.JTCalc, R = chart(o), m = C.moonInfo(R.P), syl = translit(C.PADA[m.nak - 1][m.pada - 1]), all = C.RASHI_AKSHAR[m.sign - 1].map(translit);
      out.innerHTML = '<div class="bk-card"><h3>নামের প্রথম অক্ষর</h3><div class="bk-big ok"><b>' + syl + "</b><span>" + NK[m.nak - 1] + " নক্ষত্র, " + bnNum(m.pada) + " চরণ · " + RS[m.sign - 1] + " রাশি</span></div>" +
        "<p>প্রথা অনুযায়ী জন্মনক্ষত্রের চরণের অক্ষর দিয়ে নাম রাখা হয়। আপনার/শিশুর জন্য সবচেয়ে উপযুক্ত অক্ষর <b>" + syl + "</b>।</p>" +
        "<h4>" + RS[m.sign - 1] + " রাশির সব অক্ষর</h4><p class=\"na-l\">" + all.map(function (a) { return "<span" + (a === syl ? ' class="on"' : "") + ">" + a + "</span>"; }).join("") + "</p>" +
        "<h4>" + NK[m.nak - 1] + " নক্ষত্রের চার চরণ</h4><p class=\"na-l\">" + C.PADA[m.nak - 1].map(function (a, i) { var b2 = translit(a); return "<span" + (i + 1 === m.pada ? ' class="on"' : "") + ">" + bnNum(i + 1) + ": " + b2 + "</span>"; }).join("") + "</p>" +
        '<p class="bk-note">অক্ষরগুলো উচ্চারণ অনুযায়ী (যেমন "বা" মানে ব/ভ-এর কাছাকাছি শব্দ)। চন্দ্রের নক্ষত্র ঠিক পেতে সঠিক জন্মসময় আর স্থান দরকার।</p></div>' +
        askBtn("নক্ষত্র " + NK[m.nak - 1] + " চরণ " + m.pada + ", অক্ষর " + syl + "। এই অক্ষর দিয়ে কয়েকটি সুন্দর বাংলা নাম আর তাদের অর্থ বলুন।", "এই অক্ষরে নামের পরামর্শ নিন");
      track("bn_naam", {});
    } });
  }

  function start() {
    var map = { rashi: rashiPage, panjika: panjika, manglik: manglik, sadesati: sadesati, numerology: numerology, naam: naamAkshar };
    Array.prototype.forEach.call(document.querySelectorAll("[data-bnx]"), function (b) { var f = map[b.dataset.bnx]; if (f) f(b); });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
