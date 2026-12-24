/* Jyotish Tark — Bengali pages: free kundali (bn/kundali.html) and today's rashifal by the Moon's transit (bn/rashifal.html), koshthi milan (bn/kundali-milan.html).
   The kundali uses the same calculator as the rest of the site (JTCalc: Lahiri, whole-sign houses, Vimshottari);
   the rashifal reads the Moon's transit from each Moon sign (Phaladeepika ch.26) plus Saturn and Jupiter. */
(function () {
  "use strict";
  var RS = ["মেষ", "বৃষ", "মিথুন", "কর্কট", "সিংহ", "কন্যা", "তুলা", "বৃশ্চিক", "ধনু", "মকর", "কুম্ভ", "মীন"];
  var RE = ["♈", "♉", "♊", "♋", "♌", "♍", "♎", "♏", "♐", "♑", "♒", "♓"];
  var GN = { Sun: "সূর্য", Moon: "চন্দ্র", Mars: "মঙ্গল", Mercury: "বুধ", Jupiter: "বৃহস্পতি", Venus: "শুক্র", Saturn: "শনি", Rahu: "রাহু", Ketu: "কেতু" };
  var NK = ["অশ্বিনী", "ভরণী", "কৃত্তিকা", "রোহিণী", "মৃগশিরা", "আর্দ্রা", "পুনর্বসু", "পুষ্যা", "অশ্লেষা", "মঘা", "পূর্বফাল্গুনী", "উত্তরফাল্গুনী", "হস্তা", "চিত্রা", "স্বাতী", "বিশাখা", "অনুরাধা", "জ্যেষ্ঠা", "মূলা", "পূর্বাষাঢ়া", "উত্তরাষাঢ়া", "শ্রবণা", "ধনিষ্ঠা", "শতভিষা", "পূর্বভাদ্রপদ", "উত্তরভাদ্রপদ", "রেবতী"];
  var LAG = [   // a short, positive nature line for each ascendant (own words)
    "সাহসী, দ্রুত সিদ্ধান্ত নেন, নেতৃত্ব দিতে ভালোবাসেন।", "ধীর-স্থির, নির্ভরযোগ্য, সুন্দর জিনিস ও আরাম পছন্দ করেন।", "বুদ্ধিমান, কথায় পটু, নতুন কিছু শিখতে ভালোবাসেন।",
    "আবেগপ্রবণ, যত্নশীল, পরিবার ও ঘর আপনার কাছে সবার আগে।", "আত্মবিশ্বাসী, উদার, সম্মান ও দায়িত্ব দুটোই সামলাতে পারেন।", "গোছানো, খুঁটিনাটিতে নজর, কাজে নিখুঁত হতে চান।",
    "ভারসাম্যপূর্ণ, মিশুকে, ন্যায় ও সৌন্দর্যের প্রতি টান।", "গভীর চিন্তাশীল, দৃঢ়প্রতিজ্ঞ, সহজে হার মানেন না।", "আশাবাদী, জ্ঞানপিপাসু, ভ্রমণ ও ধর্মে আগ্রহ।",
    "পরিশ্রমী, বাস্তববাদী, ধৈর্য ধরে লক্ষ্যে পৌঁছান।", "স্বাধীনচেতা, ভিন্নভাবে ভাবেন, মানুষের ভালো চান।", "কোমল মনের, কল্পনাপ্রবণ, অন্যের কষ্ট বোঝেন।"];
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var bnNum = function (n) { return String(n).replace(/\d/g, function (d) { return "০১২৩৪৫৬৭৮৯"[d]; }); };
  var MON = ["জানুয়ারি", "ফেব্রুয়ারি", "মার্চ", "এপ্রিল", "মে", "জুন", "জুলাই", "আগস্ট", "সেপ্টেম্বর", "অক্টোবর", "নভেম্বর", "ডিসেম্বর"];
  var ym = function (d) { d = new Date(d); return MON[d.getUTCMonth()] + " " + bnNum(d.getUTCFullYear()); };
  function track(ev, p) { try { if (window.gtag) window.gtag("event", ev, p || {}); } catch (e) { /* */ } }
  function wait(test, fn) { var n = 0; (function go() { if (test()) return fn(); if (n++ < 120) setTimeout(go, 100); })(); }

  // ---------- free kundali ----------
  var GS = { Sun: "র", Moon: "চ", Mars: "ম", Mercury: "বু", Jupiter: "বৃ", Venus: "শু", Saturn: "শ", Rahu: "রা", Ketu: "কে" };
  function kundali(box) {     // styles: jt-kundali.css, the same as the Hindi and English kundali page
    var er = function (k) { return '<p class="kn-e" data-e="' + k + '" role="alert" hidden></p>'; };
    box.innerHTML = '<form class="kn-f" novalidate autocomplete="off">' +
      '<div class="kn-r"><label class="kn-l" for="bkN">নাম</label><input class="kn-i" id="bkN" name="n" maxlength="60"></div>' +
      '<fieldset class="kn-r"><legend>জন্মতারিখ</legend><div class="kn-d"><label><span>দিন</span><input class="kn-i" name="dd" type="text" inputmode="numeric" maxlength="2"></label><label><span>মাস</span><select class="kn-i" name="mm"><option value="">বাছুন</option>' + MON.map(function (m, i) { return '<option value="' + (i + 1) + '">' + m + "</option>"; }).join("") + '</select></label><label><span>সাল</span><input class="kn-i" name="yy" type="text" inputmode="numeric" maxlength="4"></label></div>' + er("d") + "</fieldset>" +
      '<div class="kn-r" data-r="t"><label class="kn-l" for="bkT">জন্মসময়</label><input class="kn-i" id="bkT" name="t" type="time">' + er("t") + "</div>" +
      '<div><button type="button" class="kn-lk" data-nt>জন্মসময় জানা নেই</button><p class="kn-n" data-ntn hidden style="margin-top:0">অসুবিধা নেই। রাশি ও গ্রহ দেখাব, লগ্ন ও ভাব নয়।</p></div>' +
      '<div class="kn-r"><label class="kn-l" for="bkP">জন্মের শহর</label><div style="position:relative"><input class="kn-i" id="bkP" name="p" spellcheck="false"><div class="place-autocomplete-list hidden" role="listbox"></div></div><p class="kn-n" data-pn>ইংরেজিতে দু-তিনটি অক্ষর লিখুন (যেমন Kol), তারপর তালিকা থেকে বাছুন</p>' + er("p") + "</div>" +
      '<div class="kn-r"><button type="submit" class="kn-btn">আমার কুণ্ডলী তৈরি করুন</button></div></form><div class="bk-out" aria-live="polite"></div>';
    var f = $("form", box), sug = $(".place-autocomplete-list", box), pn = $("[data-pn]", box), out = $(".bk-out", box), place = null, noT = false, found = [];
    var err = function (k, m) { var e = $('[data-e="' + k + '"]', box); e.textContent = m; e.hidden = !m; return m ? k : ""; };
    var pick = function (x) { place = x; f.p.value = x.label; sug.classList.add("hidden"); pn.textContent = "শহর বাছা হয়েছে"; pn.classList.add("ok"); err("p", ""); };
    f.p.addEventListener("input", function () {
      place = null; pn.classList.remove("ok"); pn.textContent = "তালিকা থেকে শহর বাছুন"; err("p", ""); var q = f.p.value.trim();
      found = q.length > 1 && window.BirthChartCalculator ? window.BirthChartCalculator.searchPlaces(q, 6) : [];
      sug.classList.toggle("hidden", !found.length);
      sug.innerHTML = found.map(function (x, i) { return '<div class="place-autocomplete-item" role="option" data-i="' + i + '">' + esc(x.label) + "</div>"; }).join("");
    });
    sug.addEventListener("mousedown", function (e) { var b = e.target.closest("[data-i]"); if (b) { e.preventDefault(); pick(found[+b.dataset.i]); } });
    f.p.addEventListener("blur", function () { setTimeout(function () { sug.classList.add("hidden"); }, 150); });
    $("[data-nt]", box).addEventListener("click", function () { noT = !noT; if (noT) f.t.value = ""; $('[data-r="t"]', box).hidden = noT; $("[data-ntn]", box).hidden = !noT; this.textContent = noT ? "জন্মসময় জানা আছে, লিখব" : "জন্মসময় জানা নেই"; err("t", ""); });
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      var d = +f.dd.value, m = +f.mm.value, y = +f.yy.value, x = new Date(y, m - 1, d), ok = d && m && y >= 1900 && x.getFullYear() === y && x.getMonth() === m - 1 && x <= new Date();
      if (!place && window.BirthChartCalculator) {   // a full name typed without tapping counts only when one city has it
        var q = f.p.value.trim().toLowerCase(), h = q ? window.BirthChartCalculator.searchPlaces(q, 10).filter(function (z) { return z.cityLower === q || z.label.toLowerCase() === q; }) : [];
        if (h.length === 1) pick(h[0]);
      }
      var bad = [err("d", ok ? "" : "ঠিক জন্মতারিখ লিখুন, যেমন ২১ মার্চ ১৯৯৪।"), err("t", noT || f.t.value ? "" : "জন্মসময় লিখুন, না জানলে নিচের বোতামটি চাপুন।"), err("p", place ? "" : "তালিকা থেকে জন্মের শহর বাছুন। না পেলে কাছের বড় শহর নিন।")].filter(String);
      if (bad.length) { var g = { d: f.dd, t: f.t, p: f.p }[bad[0]]; g.focus({ preventScroll: true }); g.closest(".kn-r").scrollIntoView({ block: "center", behavior: "smooth" }); return; }
      out.innerHTML = '<p class="kn-n">হিসাব হচ্ছে…</p>';
      wait(function () { return window.JTCalc && window.JTKP; }, function () {
        var o = { name: f.n.value.trim(), dob: y + "-" + ("0" + m).slice(-2) + "-" + ("0" + d).slice(-2), time: f.t.value, place: place.label, lat: place.lat, lng: place.lng };
        try { show(out, o, f); track("bn_kundali", {}); } catch (z) { out.innerHTML = '<p class="kn-e">হিসাব করা গেল না। আবার চেষ্টা করুন।</p>'; f.hidden = false; }
      });
    });
  }
  // North Indian chart: house h → sign number, planets
  function chartSvg(lag, by) {
    var N = [0, [150, 132], [75, 64], [62, 80], [134, 154], [62, 229], [75, 242], [150, 178], [225, 242], [238, 229], [168, 154], [238, 80], [225, 64]];
    var C = [0, [150, 74], [75, 32], [30, 78], [78, 154], [30, 228], [75, 278], [150, 232], [225, 278], [270, 228], [222, 154], [270, 78], [225, 32]], s = "";
    for (var h = 1; h <= 12; h++) {
      s += '<text x="' + N[h][0] + '" y="' + N[h][1] + '" font-size="11" fill="#6B5444">' + bnNum((lag + h - 2) % 12 + 1) + "</text>";
      var g = by[h] || [], n = h % 3 === 1 ? 3 : 2, L = []; for (var i = 0; i < g.length; i += n) L.push(g.slice(i, i + n).join(" "));
      L.forEach(function (t, i) { s += '<text x="' + C[h][0] + '" y="' + (C[h][1] + (i - (L.length - 1) / 2) * 17) + '" font-size="15" font-weight="600" fill="#2B1810">' + t + "</text>"; });
    }
    return '<svg viewBox="0 0 300 300" role="img" aria-label="লগ্ন কুণ্ডলী" style="max-width:440px;margin:0 auto"><rect x="1" y="1" width="298" height="298" fill="#FFFFFF" stroke="#7A1F1F" stroke-width="2"/><path d="M1 1L299 299M299 1L1 299M150 1L1 150L150 299L299 150Z" fill="none" stroke="#7A1F1F" stroke-width="1.4"/><g text-anchor="middle">' + s + "</g></svg>";
  }
  function show(out, o, f) {
    var r = window.JTCalc.chart({ dob: o.dob, time: o.time || "12:00", lat: o.lat, lng: o.lng, place: o.place }), c = r.c, P = r.P, X = r.X, now = new Date();
    var lag = c.cusps[1].sign, m = P.Moon, noTime = !o.time, by = {}, dp = o.dob.split("-");
    var rows = ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn", "Rahu", "Ketu"].map(function (g) {
      var p = P[g]; (by[X.rh[g]] = by[X.rh[g]] || []).push(GS[g]);
      return "<tr><td>" + GN[g] + (p.retro && g !== "Rahu" && g !== "Ketu" ? " <small>(বক্রী)</small>" : "") + "</td><td>" + RS[p.sign - 1] + " " + bnNum(Math.floor(p.deg)) + "°</td><td>" + (noTime ? "—" : bnNum(X.rh[g])) + "</td><td>" + NK[p.nak - 1] + (noTime ? "" : " " + bnNum(p.pada)) + "</td></tr>";
    }).join("");
    var cd = null; try { cd = window.JTKP.currentDasha(c.dasha, now); } catch (e) { cd = null; }
    var mg = X.manglik || {}, mgT = { none: "নেই", mild: "আংশিক (প্রতিকার/পরিহার আছে)", full: "আছে" }[mg.level] || "—";
    var ssT = "এখন চলছে না"; try {
      var ss = X.sadeSati(new Date(now - 10 * 365.25 * 864e5), new Date(+now + 12 * 365.25 * 864e5)), t = +now, on = null, nx = null;
      ss.episodes.forEach(function (e) { if (t >= +new Date(e.start) && t < +new Date(e.end)) on = e; else if (+new Date(e.start) > t && !nx) nx = e; });
      ssT = on ? "চলছে (" + ym(on.start) + " – " + ym(on.end) + ")" : "এখন নয়" + (nx ? "; পরেরটি " + ym(nx.start) + " থেকে" : "");
    } catch (e) { /* */ }
    var row = function (k, v, s) { return "<div><dt>" + k + "</dt><dd>" + v + (s ? "<small>" + s + "</small>" : "") + "</dd></div>"; };
    out.innerHTML = '<div class="kn kn-top"><h2 tabindex="-1">' + (o.name ? esc(o.name) + ", আপনার " : "আপনার ") + 'কুণ্ডলী</h2><div class="kn-who"><p>' + bnNum(+dp[2]) + " " + MON[+dp[1] - 1] + " " + bnNum(dp[0]) + (o.time ? ", " + bnNum(o.time) : "") + ", " + esc(o.place.split(",")[0]) + '</p><button type="button" class="kn-lk" data-bk="edit">বিবরণ বদলান</button></div>' +
      (noTime ? '<div class="kn-w"><p><b>এই কুণ্ডলী শুধু জন্মতারিখ থেকে তৈরি।</b> লগ্ন, ভাব, দশা ও মঙ্গল দোষের জন্য জন্মসময় দরকার। চন্দ্ররাশি ও নক্ষত্র দুপুর ১২টা ধরে।</p></div>' : "") + "<dl>" +
      row("চন্দ্ররাশি", RS[m.sign - 1]) + row("জন্মনক্ষত্র", NK[m.nak - 1], noTime ? "জন্মসময় অনুযায়ী বদলাতে পারে" : "পদ " + bnNum(m.pada)) +
      (noTime ? "" : row("লগ্ন", RS[lag - 1], LAG[lag - 1])) + (cd && !noTime ? row("চলতি দশা", GN[cd.md.lord] + ", " + GN[cd.ad.lord], ym(cd.ad.end) + " পর্যন্ত") : "") + (noTime ? "" : row("মঙ্গল দোষ", mgT)) + row("সাড়েসাতি", ssT) + "</dl>" +
      (noTime ? "" : '<div class="kn-c">' + chartSvg(lag, by) + "</div>") +
      '<div class="kn-s"><h2>নয় গ্রহ</h2><table class="bk-t"><thead><tr><th>গ্রহ</th><th>রাশি</th><th>ভাব</th><th>নক্ষত্র</th></tr></thead><tbody>' + rows + "</tbody></table></div>" +
      '<div class="kn-s"><button type="button" class="kn-btn" data-bk="ask">এই কুণ্ডলী নিয়ে প্রশ্ন করুন</button><button type="button" class="kn-lk" data-bk="call">পণ্ডিত অর্জুনের সঙ্গে কথা বলুন</button></div>' +
      '<p class="kn-s" style="margin-top:16px">পূর্ণ কুণ্ডলী চাই? ১৭ অধ্যায়ের PDF, ₹২৯৯ (ইংরেজি বা হিন্দিতে)। <a href="en/sampurna-kundali.html">নমুনা দেখুন</a></p></div>';
    f.hidden = true; document.body.classList.add("kn-done");
    out.onclick = function (e) {
      var b = e.target.closest("[data-bk]"); if (!b) return;
      if (b.dataset.bk === "edit") { f.hidden = false; out.innerHTML = ""; document.body.classList.remove("kn-done"); f.n.focus(); return; }
      var go = function () {
        if (b.dataset.bk === "call") { window.JT_AI_CALLNOW = 1; window.JT_AI_PERSONA = "arjun"; }
        window.JT_ASK(""); wait(function () { return window.JTAI && window.JTAI.useChart; }, function () {
          window.JTAI.useChart({ name: o.name, dob: o.dob, time: o.time, place: o.place, lat: o.lat, lng: o.lng }).then(function () { if (b.dataset.bk === "ask") window.JTAI.ask("আমার কুণ্ডলী দেখে বলুন — আমার স্বভাব কেমন আর এখনকার সময় কেমন যাচ্ছে?"); });
        });
      };
      wait(function () { return window.JT_ASK; }, go); track("bn_kundali_" + b.dataset.bk, {});
    };
    window.scrollTo(0, 0); $("h2", out).focus({ preventScroll: true });
  }

  // ---------- today's rashifal (Moon's transit from each Moon sign) ----------
  var MOONTXT = {   // Phaladeepika ch.26: the transit Moon from the natal Moon, in our own words
    1: ["শুভ", "মন ভালো থাকবে, প্রিয়জনের সঙ্গে সময় কাটবে; ভালো খাবার ও আরাম।"], 2: ["সাবধান", "খরচ বাড়তে পারে, কথায় সংযম রাখুন; টাকা লেনদেনে তাড়াহুড়ো নয়।"],
    3: ["শুভ", "সাহস ও উদ্যমে কাজ এগোবে; ভাইবোন বা বন্ধুর সাহায্য পাবেন।"], 4: ["সাবধান", "মন একটু অস্থির থাকতে পারে; বাড়ির কাজ ও বিশ্রামে মন দিন।"],
    5: ["সাধারণ", "চিন্তা ও দুশ্চিন্তা বাড়তে পারে; পড়াশোনা ও সৃজনশীল কাজে মন দিলে ভালো।"], 6: ["শুভ", "বাধা দূর হবে, প্রতিযোগিতায় জয়; শরীর-স্বাস্থ্য ভালো।"],
    7: ["শুভ", "সঙ্গী ও অংশীদারের সঙ্গে সম্পর্ক মধুর; মেলামেশা ও আনন্দ।"], 8: ["সাবধান", "হঠাৎ চিন্তা বা বাধা আসতে পারে; ঝুঁকির কাজ ও তর্ক এড়িয়ে চলুন।"],
    9: ["সাধারণ", "কাজে একটু দেরি হতে পারে; ধৈর্য রাখুন, বড়দের পরামর্শ নিন।"], 10: ["শুভ", "কাজে সাফল্য ও সম্মান; দায়িত্ব নিলে ভালো ফল।"],
    11: ["খুব শুভ", "লাভ, খুশির খবর ও বন্ধুর সাহায্য; ইচ্ছে পূরণের দিন।"], 12: ["সাবধান", "খরচ ও ক্লান্তি; ঘুম পুরো করুন, অযথা ভ্রমণ এড়ান।"] };
  var JUPGOOD = [2, 5, 7, 9, 11];
  var BSLUG = ["mesh", "vrishabh", "mithun", "kark", "singh", "kanya", "tula", "vrishchik", "dhanu", "makar", "kumbh", "meen"];
  function rashifal(box) {
    wait(function () { return window.JTE && window.Astronomy; }, function () {
      var now = new Date(), E = window.JTE, pos = E.grahaPositions(now), ms = E.signOf(pos.Moon.lon), nk = Math.floor(pos.Moon.lon / (360 / 27));
      var sat = E.signOf(pos.Saturn.lon), jup = E.signOf(pos.Jupiter.lon);
      var chg = null; for (var h = 1; h <= 24; h++) { var s2 = E.signOf(E.grahaPositions(new Date(+now + h * 3600e3)).Moon.lon); if (s2 !== ms) { chg = { h: h, s: s2 }; break; } }
      var d = now.toLocaleDateString("bn-IN", { timeZone: "Asia/Kolkata", weekday: "long", day: "numeric", month: "long", year: "numeric" });
      box.innerHTML = '<p class="br-top">📅 ' + esc(d) + " · আজ চন্দ্র " + RE[ms - 1] + " " + RS[ms - 1] + " রাশিতে, " + NK[nk] + " নক্ষত্রে" + (chg ? " (প্রায় " + bnNum(chg.h) + " ঘণ্টা পরে " + RS[chg.s - 1] + " রাশিতে যাবেন)" : "") + "।</p>" +
        '<div class="br-g">' + RS.map(function (n, i) {
          var r = i + 1, h = ((ms - r + 12) % 12) + 1, t = MOONTXT[h], sh = ((sat - r + 12) % 12) + 1, jh = ((jup - r + 12) % 12) + 1;
          var sade = sh === 12 || sh === 1 || sh === 2 ? "শনির সাড়েসাতি চলছে — ধৈর্য ও পরিশ্রমে ফল।" : sh === 4 || sh === 8 ? "শনির ঢাইয়া চলছে — স্বাস্থ্য ও কাজে সতর্কতা।" : sh === 3 || sh === 6 || sh === 11 ? "শনি অনুকূল — পরিশ্রমের ফল মিলবে।" : "";
          var guru = JUPGOOD.indexOf(jh) >= 0 ? "বৃহস্পতি অনুকূল — বড় কাজে সহায়তা।" : "";
          return '<div class="br-c"><b>' + RE[i] + " " + n + ' <span class="br-' + (t[0] === "সাবধান" ? "w" : "ok") + '">' + t[0] + "</span></b><p>" + t[1] + "</p>" + (sade || guru ? "<small>" + [sade, guru].filter(String).join(" ") + "</small>" : "") +
            '<a class="br-more" href="bn/' + BSLUG[i] + '-rashi.html">সাপ্তাহিক ও মাসিক →</a><button type="button" data-br="' + n + '">AI-কে জিজ্ঞেস করুন →</button></div>';
        }).join("") + "</div>";
      box.onclick = function (e) {
        var b = e.target.closest("[data-br]"); if (!b) return; track("bn_rashifal_ask", { rashi: b.dataset.br });
        var q = "আমার রাশি " + b.dataset.br + "। আজ ও এই সপ্তাহ আমার কেমন যাবে?";
        wait(function () { return window.JT_ASK; }, function () { window.JT_ASK(q); });
      };
    });
  }

  // ---------- koshthi milan (36 guna); scores come from the site's own ashtakoot (JTCalc), only the words are Bengali ----------
  var HB = { "ब्राह्मण": "ব্রাহ্মণ", "क्षत्रिय": "ক্ষত্রিয়", "वैश्य": "বৈশ্য", "शूद्र": "শূদ্র", "चतुष्पद": "চতুষ্পদ", "मानव": "মানব", "जलचर": "জলচর", "वनचर": "বনচর", "कीट": "কীট",
    "अश्व": "অশ্ব", "गज": "গজ", "मेष (बकरा)": "মেষ (ছাগল)", "सर्प": "সর্প", "श्वान": "শ্বান (কুকুর)", "मार्जार": "মার্জার (বিড়াল)", "मूषक": "মূষিক (ইঁদুর)", "गौ": "গো", "महिष": "মহিষ",
    "व्याघ्र": "ব্যাঘ্র", "मृग": "মৃগ (হরিণ)", "वानर": "বানর", "नकुल": "নকুল (বেজি)", "सिंह": "সিংহ", "देव": "দেব", "मनुष्य": "মনুষ্য (নর)", "राक्षस": "রাক্ষস", "आदि": "আদি", "मध्य": "মধ্য", "अंत्य": "অন্ত্য",
    "सूर्य": "সূর্য", "चंद्र": "চন্দ্র", "मंगल": "মঙ্গল", "बुध": "বুধ", "गुरु": "বৃহস্পতি", "शुक्र": "শুক্র", "शनि": "শনি" };
  var KN = [["বর্ণ", "কাজ ও অহংয়ের মিল"], ["বশ্য", "পারস্পরিক আকর্ষণ ও প্রভাব"], ["তারা", "ভাগ্য ও স্বাস্থ্যের সঙ্গ"], ["যোনি", "স্বভাব ও শারীরিক মিল"],
    ["গ্রহমৈত্রী", "চিন্তা ও মনের মিল"], ["গণ", "স্বভাব ও আচরণ"], ["ভকূট (রাশিকূট)", "ভালোবাসা, পরিবার ও সমৃদ্ধি"], ["নাড়ী", "স্বাস্থ্য ও সন্তান"]];
  function bnLabel(x) {
    var C = window.JTCalc, i;
    if (HB[x]) return HB[x];
    if ((i = C.NAK.indexOf(x)) >= 0) return NK[i];
    if ((i = C.RASHI.indexOf(x)) >= 0) return RS[i];
    return x;
  }
  function bnNote(t) {
    if (t.indexOf("दोनों की राशि एक") >= 0) return "নাড়ী দোষ আছে, তবে দুজনের রাশি এক আর নক্ষত্র আলাদা — শাস্ত্রে একে নাড়ী দোষের পরিহার ধরা হয়।";
    if (t.indexOf("नक्षत्र एक और राशि अलग") >= 0) return "নাড়ী দোষ আছে, তবে নক্ষত্র এক আর রাশি আলাদা — একে পরিহার ধরা হয়।";
    if (t.indexOf("चरण अलग") >= 0) return "নাড়ী দোষ আছে, তবে নক্ষত্র এক হলেও চরণ আলাদা — একে আংশিক পরিহার ধরা হয়।";
    if (t.indexOf("नाड़ी दोष (0/8)") >= 0) return "নাড়ী দোষ (০/৮) আছে। প্রথায় একে গুরুত্ব দিয়ে দেখা হয় — পুরো কোষ্ঠী মিলিয়ে অভিজ্ঞ জ্যোতিষীর পরামর্শ অবশ্যই নিন।";
    if (t.indexOf("भकूट दोष है, पर") >= 0) return "ভকূট দোষ আছে, তবে দুই রাশির অধিপতি এক বা পরস্পর মিত্র — একে ভকূট দোষের পরিহার ধরা হয়।";
    var m = t.match(/भकूट दोष \(([\d-]+)\)/);
    if (m) return "ভকূট দোষ (" + bnNum(m[1]) + ") আছে — পরিবার ও অর্থের বিষয়ে বোঝাপড়া ও ধৈর্য দরকার।";
    if (t.indexOf("गण दोष") >= 0) return "গণ দোষ আছে — স্বভাবে পার্থক্যের জন্য ধৈর্য আর খোলাখুলি কথা বলা জরুরি।";
    return "";
  }
  function person(k, t) {
    return '<fieldset class="bk-p"><legend>' + t + '</legend><div class="bk-f">' +
      '<label>নাম<input name="' + k + 'n" maxlength="60"></label>' +
      '<label>জন্মতারিখ <small>(জানা থাকলে)</small><input name="' + k + 'd" type="date" min="1900-01-01" max="2030-12-31"></label>' +
      '<label>জন্মসময় <small>(জানা থাকলে)</small><input name="' + k + 't" type="time"></label>' +
      '<label class="bk-pl">জন্মস্থান <small>(জানা থাকলে)</small><input name="' + k + 'p" placeholder="শহরের নাম ইংরেজিতে, যেমন Kolkata"><div class="bk-sug" role="listbox"></div></label></div></fieldset>';
  }
  function placeBox(inp, sug, set) {
    inp.addEventListener("blur", function () { setTimeout(function () { sug.innerHTML = ""; }, 250); });   // the list must not cover the button below
    inp.addEventListener("input", function () {
      set(null); var q = inp.value.trim();
      if (q.length < 2 || !window.BirthChartCalculator) { sug.innerHTML = ""; return; }
      var r = window.BirthChartCalculator.searchPlaces(q, 6);
      sug.innerHTML = r.map(function (x, i) { return '<button type="button" data-i="' + i + '">' + esc(x.label) + "</button>"; }).join("");
      sug.onclick = function (e) { var b = e.target.closest("[data-i]"); if (!b) return; set(r[+b.dataset.i]); inp.value = r[+b.dataset.i].label; sug.innerHTML = ""; };
    });
  }
  function milan(box) {
    box.innerHTML = '<form class="bk-m" novalidate autocomplete="off"><p style="margin:0 0 10px"><b>যা জানা আছে শুধু তাই লিখুন। শুধু নাম দিলেও চলবে।</b> জন্মতারিখ, সময় ও স্থান দিলে মিলান আরও সঠিক হবে।</p>' + person("b", "👨 পাত্র (ছেলে)") + person("g", "👩 পাত্রী (মেয়ে)") +
      '<button type="submit">কোষ্ঠী মিলান করুন →</button><p class="bk-err" role="alert"></p></form><div class="bk-out" aria-live="polite" style="scroll-margin-top:170px"></div>';
    var f = $("form", box), err = $(".bk-err", box), out = $(".bk-out", box), pl = { b: null, g: null }, pick = {}, last = "";
    ["b", "g"].forEach(function (k) { var inp = f[k + "p"]; placeBox(inp, inp.parentNode.querySelector(".bk-sug"), function (v) { pl[k] = v; }); });
    f.addEventListener("submit", function (e) {
      e.preventDefault(); err.textContent = "";
      var o = function (k) {
        if (!pl[k] && window.BirthChartCalculator && f[k + "p"].value.trim()) pl[k] = window.BirthChartCalculator.searchPlaces(f[k + "p"].value.trim(), 1)[0] || null;
        return { name: f[k + "n"].value.trim(), dob: f[k + "d"].value, time: f[k + "t"].value, place: pl[k] ? pl[k].label : "", lat: pl[k] ? pl[k].lat : NaN, lng: pl[k] ? pl[k].lng : NaN };
      }, a = o("b"), b = o("g"), key = a.name + "|" + b.name;
      if (key !== last) { pick = {}; last = key; }
      out.innerHTML = "<p>হিসাব হচ্ছে…</p>";
      wait(function () { return window.JTMilan && window.JTCalc && (!(a.dob && b.dob) || (window.JTKP && window.JTKPX)); }, function () {
        try {
          var r = window.JTMilan.resolve(a, b, pick);
          if (r.miss || r.needName || r.badName) {
            var w = r.needName || r.badName || (r.miss.length === 2 ? "" : r.miss[0]), who = w === "b" ? "পাত্রীর" : "পাত্রের"; out.innerHTML = "";
            err.textContent = r.badName ? who + " নাম পড়া গেল না — বাংলা বা ইংরেজিতে লিখুন।" : w ? who + " নামও লিখুন।" : "পাত্র ও পাত্রীর নাম লিখুন।"; f[(w === "b" ? "g" : "b") + "n"].focus(); return;
          }
          milanShow(out, a, b, r, pick, function () { f.requestSubmit ? f.requestSubmit() : f.querySelector("[type=submit]").click(); }, f); track("bn_milan", { level: r.level });
        } catch (x) { out.innerHTML = '<p class="bk-err">হিসাব করা গেল না — আবার চেষ্টা করুন।</p>'; }
      });
    });
  }
  function milanShow(out, a, b, r, pick, again, f) {
    var C = window.JTCalc, ma = r.ma, mb = r.mb, full = r.level === "full";
    var R = C.ashtakoot(ma, mb), tot = R.total, tt = tot % 1 ? bnNum(tot.toFixed(1)) : bnNum(tot);
    var na = a.name || "পাত্র", nb = b.name || "পাত্রী";
    var v = tot >= 32 ? ["উত্তম", "খুব ভালো মিল"] : tot >= 25 ? ["খুব ভালো", "ভালো মিল"] : tot >= 18 ? ["মধ্যম", "বিবাহযোগ্য বলে ধরা হয়"] : ["দুর্বল", "১৮-র কম — প্রথায় সুপারিশ করা হয় না"];
    var rows = R.K.map(function (k, i) {
      return "<tr><td><b>" + KN[i][0] + "</b><br><small>" + KN[i][1] + "</small></td><td>" + esc(bnLabel(k.b)) + "</td><td>" + esc(bnLabel(k.g)) + "</td><td><b>" + (k.s % 1 ? bnNum(k.s.toFixed(1)) : bnNum(k.s)) + "</b>/" + bnNum(k.max) + "</td></tr>";
    }).join("");
    var notes = R.notes.map(bnNote).filter(Boolean);
    var MG = function (m) { return { none: "মাঙ্গলিক নন", mild: "আংশিক মাঙ্গলিক" }[(m || {}).level] || "মাঙ্গলিক"; };
    var xa = (r.mga || {}).level !== "none", xb = (r.mgb || {}).level !== "none";
    var mgNote = xa === xb ? (xa ? "দুজনেই মাঙ্গলিক, তাই প্রথা অনুযায়ী দোষ একে অপরকে কাটিয়ে দেয়।" : "কারও মঙ্গল দোষ নেই।") : "একজন মাঙ্গলিক, অন্যজন নন — পুরো কোষ্ঠী দেখে পরিহার বিচার করা দরকার।";
    var bnA = window.JTBangla && window.JTBangla.translit ? window.JTBangla.translit : function (x) { return String(x).replace(/[ऀ-ॿ]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) + 0x80); }); };
    var ask = function (c, k, n) { return c.length < 2 ? "" : "<p>“" + esc(n) + "” কোন ধ্বনি দিয়ে শুরু?<br>" + c.map(function (x, i) { return '<button type="button" data-pk="' + k + '" data-i="' + i + '" aria-pressed="' + ((pick[k] || 0) === i) + '">' + esc(bnA(x.ak)) + "</button>"; }).join("") + "</p>"; };
    var lv = full ? "" : '<div class="jt-lv">' + (r.level === "date" ? "<p><b>জন্মতারিখ থেকে আনুমানিক মিলান</b></p><p>দুজনের জন্মসময় ও স্থান সম্পূর্ণ নেই, তাই এটি অনুমান, আর মঙ্গল দোষ দেখা হয়নি।</p>" :
      "<p><b>নাম দিয়ে মিলান</b></p><p>নামের প্রথম ধ্বনি থেকে নামরাশি: " + esc(na) + " (" + esc(bnA(ma.ak)) + ") ও " + esc(nb) + " (" + esc(bnA(mb.ak)) + ")। " + (r.mixed ? "একজনের জন্মতথ্য ছিল না, তাই দুজনকেই নাম দিয়ে মেলানো হয়েছে।" : "এটি প্রথম আভাস। আসল মিলান জন্মতথ্য থেকে হয়।") + "</p>" + ask(r.ca, "a", na) + ask(r.cb, "b", nb)) + '<p><button type="button" data-add>জন্মতথ্য দিয়ে সঠিক মিলান দেখুন</button></p></div>';
    out.innerHTML = '<div class="bk-card">' + lv + "<h3>" + esc(na) + " ❤ " + esc(nb) + '</h3>' +
      '<div class="bk-big' + (tot >= 18 ? " ok" : "") + '"><b>' + tt + "/৩৬</b><span>" + v[0] + " — " + v[1] + "</span></div>" +
      '<p class="bk-note">' + esc(na) + ": " + RS[ma.sign - 1] + " রাশি, " + NK[ma.nak - 1] + " নক্ষত্র · " + esc(nb) + ": " + RS[mb.sign - 1] + " রাশি, " + NK[mb.nak - 1] + " নক্ষত্র</p>" + '<div data-meera></div>' +
      '<div class="bk-tw"><table class="bk-t"><thead><tr><th>কূট</th><th>' + esc(na) + "</th><th>" + esc(nb) + "</th><th>গুণ</th></tr></thead><tbody>" + rows +
      '<tr><td colspan="3"><b>মোট</b></td><td><b>' + tt + "/৩৬</b></td></tr></tbody></table></div>" +
      "<h4>দোষ ও পরিহার</h4>" + (notes.length ? '<ul class="bk-l">' + notes.map(function (n) { return "<li>" + n + "</li>"; }).join("") + "</ul>" : "<p>✓ নাড়ী, ভকূট আর গণ — তিনটি বড় দোষের কোনোটিই নেই।</p>") +
      (full ? "<h4>মঙ্গল দোষ মিলান</h4><p>" + esc(na) + ": <b>" + MG(r.mga) + "</b> · " + esc(nb) + ": <b>" + MG(r.mgb) + "</b> — " + mgNote + "</p>" : "") +
      '<p class="bk-note"><b>গুণের প্রচলিত অর্থ:</b> ১৮-র কম — সুপারিশ নয় · ১৮–২৪ — সাধারণ · ২৫–৩২ — ভালো · ৩৩–৩৬ — উত্তম।</p>' +
      '<p class="bk-nat"><b>শুধু ৩৬ গুণই সব নয়।</b> বিয়ের জন্য দুজনের সপ্তম ভাব, দশা আর মঙ্গলের অবস্থানও দেখা দরকার।</p>' +
      '<p class="bk-note">হিসাব প্রচলিত অষ্টকূট সারণি থেকে (লাহিড়ী অয়নাংশে চন্দ্রের নক্ষত্র)। বিভিন্ন পঞ্জিকায় সামান্য পার্থক্য হতে পারে।</p></div>';
    out.onclick = function (e) {
      var p = e.target.closest("[data-pk]"); if (p) { pick[p.dataset.pk] = +p.dataset.i; return again(); }
      if (e.target.closest("[data-add]")) { var x = ["bd", "gd", "bt", "bp", "gt", "gp"].map(function (n) { return f[n]; }).filter(function (i) { return !i.value; })[0] || f.bd; x.scrollIntoView({ behavior: "smooth", block: "center" }); x.focus({ preventScroll: true }); }
    };
    window.JTMilan.summary(out.querySelector("[data-meera]"), { lang: "bn", level: r.level, total: tot, K: R.K.map(function (k, i) { return { k: KN[i][0], s: k.s, max: k.max, b: bnLabel(k.b), g: bnLabel(k.g) }; }), notes: notes,
      a: { n: na, r: RS[ma.sign - 1], k: NK[ma.nak - 1] }, b: { n: nb, r: RS[mb.sign - 1], k: NK[mb.nak - 1] }, mangal: full ? na + ": " + MG(r.mga) + "; " + nb + ": " + MG(r.mgb) : "" });
    out.scrollIntoView({ behavior: "smooth", block: "start" });
  }
  function start() { var k = $("[data-bn=kundali]"), r = $("[data-bn=rashifal]"), m = $("[data-bn=milan]"); if (k) kundali(k); if (r) rashifal(r); if (m) milan(m); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
