/* Jyotish Tark — Bengali pages: free kundali (bn/kundali.html) and today's rashifal by the Moon's transit (bn/rashifal.html).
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
  function kundali(box) {
    box.innerHTML = '<form class="bk-f" novalidate autocomplete="off">' +
      '<label>নাম <small>(ঐচ্ছিক)</small><input name="n" maxlength="60"></label>' +
      '<label>জন্মতারিখ<input name="d" type="date" required min="1900-01-01" max="2030-12-31"></label>' +
      '<label>জন্মসময় <small>(জানা না থাকলে খালি রাখুন)</small><input name="t" type="time"></label>' +
      '<label class="bk-pl">জন্মস্থান<input name="p" placeholder="শহরের নাম ইংরেজিতে, যেমন Kolkata" required><div class="bk-sug" role="listbox"></div></label>' +
      '<button type="submit">কুণ্ডলী তৈরি করুন →</button><p class="bk-err" role="alert"></p></form><div class="bk-out" aria-live="polite"></div>';
    var f = $("form", box), sug = $(".bk-sug", box), err = $(".bk-err", box), out = $(".bk-out", box), place = null;
    f.p.addEventListener("input", function () {
      place = null; var q = f.p.value.trim();
      if (q.length < 2 || !window.BirthChartCalculator) { sug.innerHTML = ""; return; }
      var r = window.BirthChartCalculator.searchPlaces(q, 6);
      sug.innerHTML = r.map(function (x, i) { return '<button type="button" data-i="' + i + '">' + esc(x.label) + "</button>"; }).join("");
      sug.onclick = function (e) { var b = e.target.closest("[data-i]"); if (!b) return; place = r[+b.dataset.i]; f.p.value = place.label; sug.innerHTML = ""; };
    });
    f.addEventListener("submit", function (e) {
      e.preventDefault(); err.textContent = "";
      if (!f.d.value) { err.textContent = "জন্মতারিখ লিখুন।"; return; }
      if (!place) { var r = window.BirthChartCalculator ? window.BirthChartCalculator.searchPlaces(f.p.value.trim(), 1) : []; place = r[0] || null; }
      if (!place) { err.textContent = "তালিকা থেকে জন্মস্থান বাছুন।"; return; }
      out.innerHTML = "<p>হিসাব হচ্ছে…</p>";
      wait(function () { return window.JTCalc && window.JTKP; }, function () {
        var o = { name: f.n.value.trim(), dob: f.d.value, time: f.t.value, place: place.label, lat: place.lat, lng: place.lng };
        try { show(out, o); track("bn_kundali", {}); } catch (x) { out.innerHTML = '<p class="bk-err">হিসাব করা গেল না — আবার চেষ্টা করুন।</p>'; }
      });
    });
  }
  function show(out, o) {
    var r = window.JTCalc.chart({ dob: o.dob, time: o.time || "12:00", lat: o.lat, lng: o.lng, place: o.place }), c = r.c, P = r.P, X = r.X, now = new Date();
    var lag = c.cusps[1].sign, m = P.Moon, noTime = !o.time;
    var rows = ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn", "Rahu", "Ketu"].map(function (g) {
      var p = P[g]; return "<tr><td>" + GN[g] + (p.retro && g !== "Rahu" && g !== "Ketu" ? " <small>(বক্রী)</small>" : "") + "</td><td>" + RE[p.sign - 1] + " " + RS[p.sign - 1] + " " + bnNum(Math.floor(p.deg)) + "°</td><td>" + (noTime ? "—" : bnNum(X.rh[g])) + "</td><td>" + NK[p.nak - 1] + " " + bnNum(p.pada) + "</td></tr>";
    }).join("");
    var cd = null; try { cd = window.JTKP.currentDasha(c.dasha, now); } catch (e) { cd = null; }
    var mg = X.manglik || {}, mgT = { none: "নেই", mild: "আংশিক (প্রতিকার/পরিহার আছে)", full: "আছে" }[mg.level] || "—";
    var ssT = "এখন চলছে না"; try {
      var ss = X.sadeSati(new Date(now - 10 * 365.25 * 864e5), new Date(+now + 12 * 365.25 * 864e5)), t = +now, on = null, nx = null;
      ss.episodes.forEach(function (e) { if (t >= +new Date(e.start) && t < +new Date(e.end)) on = e; else if (+new Date(e.start) > t && !nx) nx = e; });
      ssT = on ? "চলছে (" + ym(on.start) + " – " + ym(on.end) + ")" : "এখন নয়" + (nx ? "; পরের সাড়েসাতি " + ym(nx.start) + " থেকে" : "");
    } catch (e) { /* */ }
    out.innerHTML = '<div class="bk-card"><h3>' + (o.name ? esc(o.name) + "-এর " : "আপনার ") + "কুণ্ডলী</h3>" +
      '<div class="bk-keys"><div><small>লগ্ন</small><b>' + (noTime ? "—" : RE[lag - 1] + " " + RS[lag - 1]) + "</b></div><div><small>চন্দ্ররাশি</small><b>" + RE[m.sign - 1] + " " + RS[m.sign - 1] + "</b></div><div><small>নক্ষত্র</small><b>" + NK[m.nak - 1] + " " + bnNum(m.pada) + "</b></div></div>" +
      (noTime ? '<p class="bk-note">জন্মসময় দেওয়া হয়নি — লগ্ন ও ভাব দেখানো হচ্ছে না; চন্দ্ররাশি দুপুর ১২টা ধরে।</p>' : '<p class="bk-nat">✨ ' + RS[lag - 1] + " লগ্ন: " + LAG[lag - 1] + "</p>") +
      '<table class="bk-t"><thead><tr><th>গ্রহ</th><th>রাশি</th><th>ভাব</th><th>নক্ষত্র·পদ</th></tr></thead><tbody>' + rows + "</tbody></table>" +
      '<ul class="bk-l">' + (cd ? "<li><b>চলতি দশা:</b> " + GN[cd.md.lord] + " মহাদশা (" + ym(cd.md.end) + " পর্যন্ত), " + GN[cd.ad.lord] + " অন্তর্দশা (" + ym(cd.ad.end) + " পর্যন্ত)</li>" : "") +
      "<li><b>মঙ্গল দোষ:</b> " + mgT + "</li><li><b>শনির সাড়েসাতি:</b> " + ssT + "</li></ul>" +
      '<div class="bk-cta"><button type="button" data-bk="ask">✨ এই কুণ্ডলী নিয়ে AI-কে জিজ্ঞেস করুন</button><button type="button" data-bk="call" class="g">📞 পণ্ডিত অর্জুনের সঙ্গে কথা বলুন</button></div>' +
      '<p class="bk-note">হিসাব আপনার ফোনেই হয়েছে। বিস্তারিত পূর্ণ কুণ্ডলী (১৭ অধ্যায়ের PDF) <a href="en/sampurna-kundali.html">এখানে</a>।</p></div>';
    out.onclick = function (e) {
      var b = e.target.closest("[data-bk]"); if (!b) return;
      var go = function () {
        if (b.dataset.bk === "call") { window.JT_AI_CALLNOW = 1; window.JT_AI_PERSONA = "arjun"; }
        window.JT_ASK(""); wait(function () { return window.JTAI && window.JTAI.useChart; }, function () {
          window.JTAI.useChart({ name: o.name, dob: o.dob, time: o.time, place: o.place, lat: o.lat, lng: o.lng }).then(function () { if (b.dataset.bk === "ask") window.JTAI.ask("আমার কুণ্ডলী দেখে বলুন — আমার স্বভাব কেমন আর এখনকার সময় কেমন যাচ্ছে?"); });
        });
      };
      wait(function () { return window.JT_ASK; }, go); track("bn_kundali_" + b.dataset.bk, {});
    };
    out.scrollIntoView({ behavior: "smooth", block: "start" });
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
            '<button type="button" data-br="' + n + '">আমার রাশির বিস্তারিত →</button></div>';
        }).join("") + "</div>";
      box.onclick = function (e) {
        var b = e.target.closest("[data-br]"); if (!b) return; track("bn_rashifal_ask", { rashi: b.dataset.br });
        var q = "আমার রাশি " + b.dataset.br + "। আজ ও এই সপ্তাহ আমার কেমন যাবে?";
        wait(function () { return window.JT_ASK; }, function () { window.JT_ASK(q); });
      };
    });
  }
  function start() { var k = $("[data-bn=kundali]"), r = $("[data-bn=rashifal]"); if (k) kundali(k); if (r) rashifal(r); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
