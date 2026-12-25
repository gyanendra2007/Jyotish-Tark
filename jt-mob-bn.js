/* Jyotish Tark: the free number check in Bengali (bn/mobile-number-numerology.html). The numbers and the score come from
   numerology-tools.js (JT_NM.numCalc), so all three languages always agree; only the words are here.
   Form open / closed and the comparison: jt-mob.js. The paid report (Hindi or English): mobile-report.js. */
(function () {
  "use strict";
  var bd = function (s) { return String(s).replace(/\d/g, function (d) { return "০১২৩৪৫৬৭৮৯"[d]; }); };
  var ga = function (n, p) { try { if (window.gtag) window.gtag("event", n, p || {}); } catch (e) { /* */ } };
  var PL = ["", "সূর্য", "চন্দ্র", "বৃহস্পতি", "রাহু", "বুধ", "শুক্র", "কেতু", "শনি", "মঙ্গল"];
  var M = {
    1: ["নেতৃত্ব ও পরিচিতি", "সূর্যের এই নম্বর আত্মবিশ্বাস ও পরিচিতি দেয়। মানুষ আপনার কথা গুরুত্ব দিয়ে শোনে।", "নিজের ব্যবসা, প্রশাসন, ম্যানেজার, ডাক্তার", "অহংকার আর তাড়াহুড়ো এড়িয়ে চলুন।"],
    2: ["সহযোগিতা ও অনুভূতি", "চন্দ্রের এই নম্বর মানুষের সঙ্গে যোগাযোগ ও ভরসা বাড়ায়।", "সেবা, কাউন্সেলিং, শিল্প, হোটেল ও খাবার", "সিদ্ধান্ত নিতে দেরি করবেন না।"],
    3: ["জ্ঞান ও সম্মান", "বৃহস্পতির এই নম্বর পরামর্শ ও সম্মানের সঙ্গে জড়িত।", "শিক্ষক, উকিল, অর্থ, পরামর্শদাতা", "অন্যের জামিন হওয়া এড়িয়ে চলুন।"],
    4: ["পরিবর্তন ও নতুন ভাবনা", "রাহুর এই নম্বর নতুন ভাবনা ও যোগাযোগ দেয়, তবে ওঠানামাও থাকে।", "আইটি, প্রযুক্তি, সোশ্যাল মিডিয়া, গবেষণা", "সব লেনদেন লিখিত রাখুন।"],
    5: ["যোগাযোগ ও ব্যবসা", "বুধের এই নম্বর কথাবার্তা ও ব্যবসার জন্য সবচেয়ে জনপ্রিয় ধরা হয়।", "সেলস, মার্কেটিং, ব্যবসা, মিডিয়া, অনলাইন কাজ", "যতটা রাখতে পারবেন, ততটাই কথা দিন।"],
    6: ["আকর্ষণ ও সুখ", "শুক্রের এই নম্বর গ্রাহক ও সম্পর্কে মাধুর্য আনে।", "ফ্যাশন, বিউটি, ডিজাইন, হোটেল, গয়না", "বাড়তি খরচে লাগাম রাখুন।"],
    7: ["চিন্তা ও গবেষণা", "কেতুর এই নম্বর শান্ত ও ব্যক্তিগত কাজের জন্য ভালো।", "লেখালেখি, গবেষণা, বিজ্ঞান, আধ্যাত্মিকতা", "সেলস ও ব্যবসার জন্য ধীর ধরা হয়।"],
    8: ["পরিশ্রম ও ধৈর্য", "শনির এই নম্বর দেরিতে হলেও টেকসই ফল দেয়।", "আইন, শিল্প, নির্মাণ, রিয়েল এস্টেট", "তাড়াতাড়ি ফলের আশা করবেন না।"],
    9: ["উদ্যম ও সাহস", "মঙ্গলের এই নম্বর উদ্যম ও গতি দেয়।", "খেলা, নিরাপত্তা, জমি-বাড়ি, ইঞ্জিনিয়ারিং", "রাগের মাথায় কথা বলবেন না।"]
  };
  var MT = { good: ["খুব ভালো মিল", "good"], ok: ["ভালো মিল", "ok"], mid: ["সাধারণ মিল", "mid"] };
  function band(s) { return s >= 80 ? ["খুব অনুকূল", "good"] : s >= 62 ? ["অনুকূল", "good"] : s >= 45 ? ["সাধারণ", "ok"] : ["কম অনুকূল", "mid"]; }
  function why(l) {   // the lines of the score, in the words of numerology-tools.js (English)
    var m;
    if (l === "Base") return "ভিত্তি";
    if ((m = /^Total (\d+) vs birth number (\d+)/.exec(l))) return bd("যোগফল " + m[1] + " ও মূলাঙ্ক " + m[2]);
    if ((m = /^Total (\d+) vs life path (\d+)/.exec(l))) return bd("যোগফল " + m[1] + " ও ভাগ্যাঙ্ক " + m[2]);
    if ((m = /^Last digit (\d+)/.exec(l))) return bd("শেষ অঙ্ক " + m[1]);
    if (l === "Digit pairs") return "অঙ্কের জোড়া";
    if ((m = /^(\d+) zeros/.exec(l))) return bd("শূন্য " + m[1] + " বার");
    if ((m = /^Name number (\d+)/.exec(l))) return bd("নামাঙ্ক " + m[1]);
    if (l === "Chosen use") return "বেছে নেওয়া ব্যবহার";
    if ((m = /^Compound (\d+)/.exec(l))) return bd("যৌগিক সংখ্যা " + m[1]);
    return "মূলাঙ্ক ও ভাগ্যাঙ্ক দুটির সঙ্গেই সাধারণ মিল (সীমা)";
  }
  window.JTMobBn = { band: band, pl: function (n) { return PL[n] || ""; }, bd: bd };
  function show(e) {
    e.preventDefault();
    var f = document.getElementById("nmMobForm"), out = document.getElementById("nmMobOut"), N = window.JT_NM;
    var d = f.mob.value.replace(/[০-৯]/g, function (c) { return "০১২৩৪৫৬৭৮৯".indexOf(c); }).replace(/\D/g, "").replace(/^(91|880|0)(?=\d{10}$)/, "");
    if (d.length !== 10) { out.innerHTML = '<p class="nm-err" role="alert">১০ অঙ্কের মোবাইল নম্বর লিখুন।</p>'; f.mob.focus(); return; }
    var bad = f.dob.closest("[data-dmy]").jt.check(false); if (bad) { out.innerHTML = ""; bad.focus(); return; }
    var pur = f.purpose.value, x = N.withLang("en", function () { return N.numCalc(d, f.dob.value, f.nm.value, pur); }), r = x.r, m = M[r], s = x.score, b = s == null ? null : band(s), p = x.p;
    var chip = function (a) { var k = MT[N.withLang("en", function () { return N.match(a, r); }).k]; return '<span class="nm-chip nm-' + k[1] + '">' + k[0] + "</span>"; };
    var row = function (a, v) { return "<span><small>" + a + "</small>" + v + "</span>"; };
    var steps = x.total > 9 ? String(x.total).split("").join(" + ") + " = " + (function (t) { return t > 9 ? t + " → " + r : t; })(String(x.total).split("").reduce(function (a, c) { return a + +c; }, 0)) : "";
    var strip = x.D.map(function (a, i) { var n = x.D[i + 1]; return '<span class="nm-dg">' + a + "</span>" + (i < 9 ? '<span class="nm-lk nm-p' + (a && n ? N.pairKind(a, n) : 0) + '"></span>' : ""); }).join("");
    var en = x.pairs.filter(function (q) { return q.k === "e"; }).map(function (q) { return "" + q.a + q.b; }), miss = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter(function (q) { return !x.counts[q]; });
    var say = s == null ? "জন্মতারিখও লিখুন, তাহলে এই নম্বর আপনার সঙ্গে কতটা মেলে তাও দেখা যাবে।" : s >= 62 ? "এই নম্বর আপনার জন্য অনুকূল। বদলানোর দরকার নেই।" : s >= 45 ? "এই নম্বর ঠিক আছে। চালু নম্বর বদলানো জরুরি নয়।" : "এই নম্বর আপনার সঙ্গে কম মেলে। পরের বার নতুন নম্বর নিলে নিচের যোগফলগুলি বাছুন।";
    out.innerHTML = '<div class="nm-res nm-mobrep"><div class="nm-hero"><div class="nm-ring"><div><b>' + bd(r) + "</b><small>" + PL[r] + '</small></div></div><div class="nm-hero-t"><small>মোবাইল নম্বর ' + d.slice(0, 5) + " " + d.slice(5) + "</small><h3>" + m[0] + (b ? ' <span class="nm-chip nm-' + b[1] + '">' + bd(s + "/100") + " · " + b[0] + "</span>" : "") + '</h3><p class="nm-verdict">' + say + "</p></div></div>" +
      '<div class="nm-badges">' + row("মোট যোগফল", "<b>" + bd(x.total + (x.total > 9 ? " → " + r : "")) + "</b>") + (p ? row(bd("মূলাঙ্ক " + p.mulank + "-এর সঙ্গে"), chip(p.mulank)) + row(bd("ভাগ্যাঙ্ক " + p.bhagyank + "-এর সঙ্গে"), chip(p.bhagyank)) : "") + (x.nn ? row(bd("নামাঙ্ক " + x.nn.root + "-এর সঙ্গে"), chip(x.nn.root)) : "") + row("শেষ অঙ্ক", "<b>" + bd(x.last) + "</b>") + "</div>" +
      '<div class="nm-card"><h4>এই নম্বরের স্বভাব</h4><p>' + m[1] + '</p><div class="nm-two"><div><small>কোন কাজে ভালো</small><b>' + m[2] + "</b></div><div><small>খেয়াল রাখুন</small><b>" + m[3] + "</b></div></div></div>" +
      (x.cp ? '<div class="nm-card"><h4>যৌগিক সংখ্যা ' + bd(x.total) + "</h4><p>" + (x.cp[2] === "good" ? "কিরো পদ্ধতিতে এই যোগফল শুভ ধরা হয়।" : x.cp[2] === "care" ? "কিরো পদ্ধতিতে এই যোগফলে একটু সাবধান থাকতে বলা হয়। ভয়ের কিছু নেই।" : "কিরো পদ্ধতিতে এই যোগফল সাধারণ ধরা হয়।") + "</p></div>" : "") +
      '<div class="nm-card"><h4>অঙ্কগুলির পারস্পরিক বন্ধুত্ব</h4><div class="nm-strip">' + strip + '</div><p class="nm-small"><span class="nm-key nm-pf"></span>মিত্র <span class="nm-key nm-pn"></span>সম <span class="nm-key nm-pm"></span>মিশ্র <span class="nm-key nm-pe"></span>শত্রু</p><p>' + (en.length ? "এতে " + bd(en.length) + "টি শত্রু-জোড়া (" + bd(en.join(", ")) + ") আছে। বাকি নম্বর ভালো হলে এটি ছোট ব্যাপার।" : "এতে কোনো শত্রু-জোড়া নেই, এটি ভালো।") + (miss.length ? " এই নম্বরে " + bd(miss.join(", ")) + " নেই।" : "") + (x.counts[0] >= 3 ? " শূন্য " + bd(x.counts[0]) + " বার আছে। বেশি শূন্য প্রভাব কমায় বলে ধরা হয়।" : "") + "</p></div>" +
      (p ? '<div class="nm-card"><h4>আপনার জন্য সবচেয়ে ভালো যোগফল</h4><div class="nm-sugg">' + x.sugg.map(function (q) { return "<span" + (q === r ? ' class="on"' : "") + "><b>" + bd(q) + "</b><small>" + PL[q] + "</small></span>"; }).join("") + '</div><p class="nm-small">নতুন নম্বর নিলে এই যোগফলের, আর শেষে ০ নেই এমন নম্বর বাছুন।</p></div>' : "") +
      (s != null ? '<details class="nm-how"><summary>' + bd(s) + ' স্কোর কীভাবে হলো</summary><table class="nm-tbl">' + x.sc.map(function (q) { return "<tr><td>" + why(q[0]) + '</td><td style="text-align:right"><b>' + bd((q[1] > 0 ? "+" : "") + q[1]) + "</b></td></tr>"; }).join("") + '<tr><td><b>মোট</b></td><td style="text-align:right"><b>' + bd(s) + "</b></td></tr></table></details>" : "") +
      '<details class="nm-how"><summary>হিসাব</summary><p class="nm-ex">' + bd(x.D.join(" + ") + " = " + x.total + (steps ? ", " + steps : "")) + "</p></details>" +
      '<div class="nm-actions"><a class="nm-btn nm-wa" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent("আমার মোবাইল নম্বরের অঙ্ক: " + bd(x.total + " → " + r) + " (" + PL[r] + ")" + (s != null ? ", মিল " + bd(s + "/100") : "") + "। আপনিও দেখুন: https://jyotishtark.in/bn/mobile-number-numerology.html") + '">WhatsApp-এ শেয়ার করুন</a><button type="button" class="nm-btn nm-ghost" data-nm-again>আরেকটি নম্বর দেখুন</button></div><p class="nm-small">সংখ্যাতত্ত্বের সাধারণ ইঙ্গিত, নিশ্চয়তা নয়। আপনার নম্বর কোথাও সেভ হয় না।</p></div>';
    out.querySelector("[data-nm-again]").addEventListener("click", function () { f.mob.value = ""; f.mob.focus(); });
    ga("mobile_numerology", { kind: "mobile", root: r, score: s, lang: "bn" });
    if (window.JTMobileReport) window.JTMobileReport.after({ digits: d, dob: f.dob.value, name: f.nm.value, purpose: pur, score: s, r: r, lang: "bn" });
  }
  function start() { var f = document.getElementById("nmMobForm"); if (f) f.addEventListener("submit", show); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
