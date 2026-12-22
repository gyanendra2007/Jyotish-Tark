/* Shared by the demo websites for astrologers: puts the visitor's name/city from the link (?n=…&c=…) into the design,
   and gives each design real calculations (today's panchang, planet signs, birth nakshatra). */
window.DM = (function () {
  "use strict";
  var q = new URLSearchParams(location.search), D = document, clean = function (s, d) { s = (s || "").replace(/[<>]/g, "").trim().slice(0, 40); return s || d; };
  var B = D.body.dataset, n = clean(q.get("n"), B.name || "आपका नाम"), c = clean(q.get("c"), B.city || "आपका शहर"), WA = "919236491389";
  D.querySelectorAll("[data-n]").forEach(function (e) { e.textContent = n; }); D.querySelectorAll("[data-c]").forEach(function (e) { e.textContent = c; });
  if (q.get("n")) D.title = n + (q.get("c") ? ", " + c : "");
  var wa = function (t) { return "https://wa.me/" + WA + "?text=" + encodeURIComponent(t); };
  var want = "नमस्ते, मुझे ज्योतिषी वेबसाइट का “" + (B.design || "") + "” डिज़ाइन पसंद आया।" + (q.get("n") ? "\nनाम: " + n + "\nशहर: " + c : "") + "\nकृपया जानकारी दें।";
  D.querySelectorAll("[data-wa]").forEach(function (e) { e.href = wa(want); e.target = "_blank"; e.rel = "noopener"; });
  if (!q.has("shot") && !q.has("embed")) { var b = D.createElement("aside"); b.className = "dm-bar"; b.setAttribute("aria-label", "डेमो"); b.innerHTML = '<span>यह <b>डेमो वेबसाइट</b> है</span><a href="../jyotishi-website.html' + (q.get("n") ? "?n=" + encodeURIComponent(n) + "&c=" + encodeURIComponent(c) : "") + '">बाकी डिज़ाइन</a><a class="p" target="_blank" rel="noopener">यही चाहिए</a>'; b.querySelector(".p").href = wa(want); D.body.appendChild(b); }
  var RASHI = ["मेष", "वृषभ", "मिथुन", "कर्क", "सिंह", "कन्या", "तुला", "वृश्चिक", "धनु", "मकर", "कुंभ", "मीन"], NAK = ["अश्विनी", "भरणी", "कृत्तिका", "रोहिणी", "मृगशिरा", "आर्द्रा", "पुनर्वसु", "पुष्य", "आश्लेषा", "मघा", "पूर्वाफाल्गुनी", "उत्तराफाल्गुनी", "हस्त", "चित्रा", "स्वाति", "विशाखा", "अनुराधा", "ज्येष्ठा", "मूल", "पूर्वाषाढ़ा", "उत्तराषाढ़ा", "श्रवण", "धनिष्ठा", "शतभिषा", "पूर्वाभाद्रपद", "उत्तराभाद्रपद", "रेवती"];
  var norm = function (x) { return ((x % 360) + 360) % 360; }, A = function () { return window.Astronomy; };
  function ay(d) { var T = (d.getTime() / 864e5 + 2440587.5 - 2451545) / 36525, om = (125.04452 - 1934.136261 * T) * Math.PI / 180; return 23.853056 + (50.290966 * T * 100) / 3600 + 0.000111 * T * T - (17.2 * Math.sin(om)) / 3600; }
  function lon(p, d) { return norm(A().Ecliptic(A().GeoVector(A().Body[p], d, true)).elon - ay(d)); }
  function planets(d) { d = d || new Date(); var r = {}; ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn"].forEach(function (p) { r[p] = lon(p, d); }); var T = (d.getTime() / 864e5 + 2440587.5 - 2451545) / 36525; r.Rahu = norm(125.04452 - 1934.136261 * T - ay(d)); r.Ketu = norm(r.Rahu + 180); return r; }
  // birth Moon for a time in India (IST)
  function moon(dob, time) { var m = lon("Moon", new Date(dob + "T" + (time || "12:00") + ":00+05:30")); return { lon: m, sign: Math.floor(m / 30) + 1, nak: Math.floor(m / (40 / 3)) + 1, pada: Math.floor((m % (40 / 3)) / (10 / 3)) + 1, deg: m % 30 }; }
  function today(loc) { loc = loc || { lat: 26.8467, lng: 80.9462, tz: "Asia/Kolkata" }; var t = window.JTP.todayIn(loc.tz); return window.JTP.day(t[0], t[1], t[2], loc); }
  return { n: n, c: c, wa: wa, want: want, RASHI: RASHI, NAK: NAK, planets: planets, moon: moon, today: today, $: function (s) { return D.querySelector(s); }, $$: function (s) { return [].slice.call(D.querySelectorAll(s)); } };
})();
