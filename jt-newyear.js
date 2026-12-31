/* New Year 2027: for one day (1 January 2027, India time) every instant report costs ₹27. Loaded by jt-site.js until the day is over, then never again.
   Before the day: a countdown. On the day: a strip in the menu, the stars that draw 2027 on the home page, and the new price beside the old one everywhere.
   The price itself is decided by the server (Code.gs, NY) and by jt-checkout.js; this file only shows it. Dates and products: window.JT_NY in jt-site.js. */
(function () {
  "use strict";
  var N = window.JT_NY; if (!N || document.getElementById("nyCss") || !document.querySelector(".jt-header")) return;
  var P = location.pathname, LG = document.documentElement.lang === "bn" || /\/bn\//.test(P) ? "bn" : /\/en\//.test(P) || document.documentElement.lang === "en" ? "en" : "hi", I = LG === "bn" ? 2 : LG === "en" ? 1 : 0, ROOT = "/" + (LG === "hi" ? "" : LG + "/");
  var HOME = /^\/(?:(?:en|bn)\/)?(?:index\.html)?$/.test(P), CALM = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (/(admin|malik|live|reel|payment|offline)/.test(P)) return;
  var t = function (a) { return a[I]; }, live = function () { return N.on(); };
  var W = {
    bar: ["हर इंस्टेंट रिपोर्ट सिर्फ़", "Every instant report only", "প্রতিটি ইনস্ট্যান্ট রিপোর্ট মাত্র"],
    barS: ["इंस्टेंट रिपोर्ट", "Instant reports", "ইনস্ট্যান্ট রিপোর্ট"], barP: ["आज रात 12 बजे से", "From midnight tonight", "আজ রাত ১২টা থেকে"],
    starts: ["शुरू होने में", "starts in", "শুরু হতে বাকি"], ends: ["बाकी", "left", "বাকি"],
    h: ["नया साल 2027, हर इंस्टेंट रिपोर्ट ₹27", "New Year 2027: every instant report ₹27", "নতুন বছর ২০২৭, প্রতিটি ইনস্ট্যান্ট রিপোর্ট ₹২৭"],
    pre: ["आज रात 12 बजे से, सिर्फ़ एक दिन: 1 जनवरी 2027।", "From midnight tonight (India time), for one day only: 1 January 2027.", "আজ রাত ১২টা থেকে, শুধু এক দিন: ১ জানুয়ারি ২০২৭।"],
    now: ["सिर्फ़ आज, 1 जनवरी 2027 की रात 12 बजे तक।", "Today only, until midnight on 1 January 2027 (India time).", "শুধু আজ, ১ জানুয়ারি ২০২৭ রাত ১২টা পর্যন্ত।"],
    hms: [["घंटे", "मिनट", "सेकंड"], ["hours", "minutes", "seconds"], ["ঘণ্টা", "মিনিট", "সেকেন্ড"]],
    cta: ["₹27 में अपनी रिपोर्ट चुनिए", "Choose your report for ₹27", "₹২৭-এ আপনার রিপোর্ট বাছুন"], ctaP: ["पहले से चुन लीजिए, क्या लेना है", "Look at the reports now", "আগে থেকেই দেখে রাখুন"],
    no: ["फ़ोन या वीडियो कॉल, मुलाक़ात, चैट पैक, और हाथ से लिखे जवाब इसमें शामिल नहीं हैं।", "Calls with the astrologer, meetings, chat packs and answers written by hand are not included.", "জ্যোতিষীর সঙ্গে কল, সাক্ষাৎ, চ্যাট প্যাক এবং হাতে লেখা উত্তর এর মধ্যে নেই।"],
    sky: ["तारों से बना 2027। छूकर देखिए।", "2027 drawn in stars. Touch it.", "তারায় আঁকা ২০২৭। ছুঁয়ে দেখুন।"], was: ["पहले", "was", "আগে"], today: ["आज", "today", "আজ"]
  };
  // [page, page in Bengali, names, normal price]
  var R = [["sampurna-kundali", "", ["सम्पूर्ण कुंडली", "Full Kundali", "সম্পূর্ণ কুণ্ডলী"], 299], ["mera-2027", "", ["मेरा 2027", "My 2027", "আমার ২০২৭"], 99], ["vivah-milan-report", "", ["विवाह मिलान", "Marriage match", "বিবাহ মিলন"], 399], ["prem-report", "", ["प्रेम जीवन", "Love life", "প্রেম জীবন"], 299], ["career-report", "", ["करियर", "Career", "কেরিয়ার"], 99], ["gift-kundali", "", ["गिफ्ट कुंडली", "Gift Kundali", "উপহার কুণ্ডলী"], 499], ["numerology", "", ["अंक ज्योतिष", "Numerology", "সংখ্যাতত্ত্ব"], 199], ["shishu-naam-report", "", ["शिशु नाम", "Baby name", "শিশুর নাম"], 199], ["family-varshphal-2027", "", ["परिवार का 2027", "Family 2027", "পরিবারের ২০২৭"], 299], ["vyaktigat-muhurat", "", ["अपना मुहूर्त", "Your muhurat", "নিজের মুহূর্ত"], 251]];

  var css = document.createElement("style"); css.id = "nyCss"; css.textContent =
    ".ny-bar{position:relative;display:block;background:#2A0A1C;color:#FFF3D6;text-decoration:none;font:600 16px/1.3 Mukta,var(--jt-sans,sans-serif)}.ny-bar:hover{color:#fff}.ny-bar:focus-visible{outline:3px solid #F3B95B;outline-offset:-4px}" +
    ".ny-in{display:flex;align-items:center;justify-content:center;gap:14px;min-height:46px;padding:2px 14px 6px;max-width:1200px;margin:0 auto}.ny-yr{display:inline-flex;font:400 26px/32px 'Tiro Devanagari Hindi',Georgia,serif;color:#F3B95B;height:32px;overflow:hidden}.ny-yr i{font-style:normal}.ny-yr i:last-child{display:inline-block;animation:nyRoll 6s cubic-bezier(.7,0,.2,1) infinite}.ny-yr i:last-child span{display:block;height:32px}" +
    ".ny-27{display:inline-block;padding:0 9px;border-radius:6px;background:#F3B95B;color:#2A0A1C;font-weight:800;font-size:18px;line-height:27px}.ny-cd{font-variant-numeric:tabular-nums;color:#F0CFA0;white-space:nowrap}.ny-s1{display:none}" +
    ".ny-lt{position:absolute;left:0;right:0;top:100%;height:20px;pointer-events:none;overflow:hidden}.ny-lt svg{display:block;width:100%;height:20px}.ny-lt circle{animation:nyLamp 2.4s ease-in-out infinite}.ny-lt circle:nth-of-type(3n){animation-delay:-.8s}.ny-lt circle:nth-of-type(3n+1){animation-delay:-1.6s}" +
    "@keyframes nyRoll{0%,38%{transform:none}50%,92%{transform:translateY(-32px)}100%{transform:none}}@keyframes nyLamp{0%,100%{opacity:1}50%{opacity:.28}}" +
    ".hm .ny-box,.ny-box{position:relative;overflow:hidden;background:linear-gradient(#170713,#3B0F22 62%,#6A1E1C);color:#FFF3D6;font-family:Mukta,var(--jt-sans,sans-serif)}.ny-g{max-width:1088px;margin:0 auto;padding:18px 16px 26px;display:grid;gap:6px}.ny-sky{position:relative;height:210px;margin:0 -16px;touch-action:pan-y;cursor:crosshair}.ny-sky canvas{position:absolute;inset:0;width:100%;height:100%}" +
    ".hm .ny-box h2,.ny-box h2{margin:0;color:#FFF3D6;font:400 30px/1.25 'Tiro Devanagari Hindi',Georgia,serif;text-wrap:balance}.hm .ny-box p,.ny-box p{margin:8px 0 0;color:#EBCFB4;font-size:17px;line-height:1.55}.hm .ny-box p.ny-no{font-size:15px;color:#CDA994}" +
    ".ny-t{display:flex;gap:18px;margin:16px 0 0;font-variant-numeric:tabular-nums}.ny-t span{display:block;font-size:15px;color:#EBCFB4}.ny-t b{display:block;font:400 42px/1 'Tiro Devanagari Hindi',Georgia,serif;color:#F3B95B}.hm .ny-t b{font-weight:400}.ny-t div.k b{animation:nyTick .45s ease-out}@keyframes nyTick{0%{transform:translateY(-9px);opacity:.2}100%{transform:none;opacity:1}}" +
    ".hm .ny-box a.ny-go,.ny-go{display:inline-flex;align-items:center;justify-content:center;min-height:50px;margin-top:18px;padding:0 24px;border-radius:8px;background:#F3B95B;color:#2A0A1C;font-weight:800;font-size:18px;text-decoration:none}.ny-go:hover{background:#FFD080}" +
    ".ny-r{display:flex;gap:10px;margin:18px -16px 0;padding:2px 16px 8px;overflow-x:auto;scrollbar-width:none;scroll-snap-type:x proximity;scroll-padding-left:16px}.ny-r::-webkit-scrollbar{display:none}.hm .ny-r a,.ny-r a{flex:none;scroll-snap-align:start;min-width:128px;padding:10px 14px 9px;border:1px solid #8C4A45;border-radius:8px;color:#FFF3D6;text-decoration:none;font-size:16px;font-weight:600;line-height:1.35}.ny-r a:hover{border-color:#F3B95B}.ny-r a span{display:block;margin-top:3px;font-size:15px;color:#D9B29B;font-weight:400}.ny-r a b{color:#F3B95B;font-size:20px;font-weight:800}.ny-r a:focus-visible,.ny-go:focus-visible{outline:3px solid #fff;outline-offset:2px}" +
    ".ny-w s{opacity:.62;font-weight:400;font-size:.86em}.ny-w b{font-weight:800}" +
    "@media(min-width:900px){.ny-g{grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);column-gap:44px;align-items:center;padding:30px 16px 30px}.ny-sky{height:330px;margin:0}.ny-r{grid-column:1/-1}.hm .ny-box h2{font-size:38px}}" +
    "@media(max-width:700px){.ny-in{gap:9px;font-size:15px}.ny-s2,.ny-cw{display:none}.ny-s1{display:inline}.ny-yr{font-size:22px}}" +
    "@media(prefers-reduced-motion:reduce){.ny-yr i:last-child{animation:none;transform:translateY(-32px)}.ny-lt circle,.ny-t div.k b{animation:none}}@media print{.ny-bar,.ny-box{display:none!important}}";
  document.head.appendChild(css);

  // ---------- time ----------
  var two = function (n) { return (n < 10 ? "0" : "") + n; }, dg = function (s) { return I === 2 ? String(s).replace(/\d/g, function (d) { return "০১২৩৪৫৬৭৮৯"[d]; }) : String(s); };
  function left() { var s = Math.max(0, Math.floor(((live() ? N.end : N.start) - Date.now()) / 1000)); return [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60]; }

  // ---------- the strip in the menu ----------
  var bar = document.createElement("a"); bar.className = "ny-bar no-print"; bar.setAttribute("data-nodark", ""); bar.href = ROOT + "reports.html";
  var bulbs = "", x; for (x = 0; x < 60; x++) bulbs += '<circle cx="' + (x * 27 + 13) + '" cy="' + (x % 2 ? 12 : 9) + '" r="3.6" fill="' + ["#FFD27A", "#E8503A", "#FFF3D6"][x % 3] + '"/>';
  bar.innerHTML = '<span class="ny-in"><span class="ny-yr" aria-hidden="true"><i>2</i><i>0</i><i>2</i><i><span>6</span><span>7</span></i></span><span><span class="ny-s2">' + t(W.bar) + '</span><span class="ny-s1">' + t(W.barS) + '</span> <b class="ny-27" data-nodark style="background:#F3B95B;color:#2A0A1C">₹' + dg(27) + '</b></span><span class="ny-cd"><span class="ny-cw" data-w0></span> <span class="ny-c"></span> <span class="ny-cw" data-w1></span></span></span><span class="ny-lt" aria-hidden="true"><svg viewBox="0 0 1620 20" preserveAspectRatio="xMidYMin slice"><path d="M0 1' + Array(61).join("q13.5 9 27 0") + '" fill="none" stroke="#5E2B3A" stroke-width="1.6"/>' + bulbs + "</svg></span>";
  document.querySelector(".jt-header").appendChild(bar);
  bar.addEventListener("click", function () { ga("ny_bar"); });
  function ga(n) { try { gtag("event", n, { live: live() ? 1 : 0 }); } catch (e) { /* */ } }

  // ---------- the panel on the home page ----------
  var box = null, sky = null, hero = HOME && document.querySelector(".hm-hero");
  if (hero) {
    box = document.createElement("section"); box.className = "ny-box no-print"; box.setAttribute("data-nodark", ""); box.setAttribute("data-no-motion", ""); box.setAttribute("aria-labelledby", "nyH");
    box.innerHTML = '<div class="ny-g"><div class="ny-sky"><canvas role="img" aria-label="' + t(W.sky) + '"></canvas></div><div><h2 id="nyH">' + t(W.h) + '</h2><p class="ny-when"></p><div class="ny-t" role="timer">' + t(W.hms).map(function (h) { return "<div><b></b><span>" + h + "</span></div>"; }).join("") + '</div><a class="ny-go" data-nodark style="background:#F3B95B;color:#2A0A1C" href="' + ROOT + 'reports.html"></a></div>' +
      '<div class="ny-r">' + R.map(function (r) { return '<a href="' + ROOT + r[0] + '.html">' + t(r[2]) + "<span><s>₹" + dg(r[3]) + "</s> <b>₹" + dg(27) + "</b></span></a>"; }).join("") + '</div><p class="ny-no">' + t(W.no) + "</p></div>";
    hero.parentNode.insertBefore(box, hero); box.querySelector(".ny-go").addEventListener("click", function () { ga("ny_home"); });
    sky = stars(box.querySelector("canvas"));
  }

  // ---------- 2027 in stars ----------
  function stars(cv) {
    var c = cv.getContext("2d"), w = 0, h = 0, S = [], F = [], BG = [], ptr = null, T0 = performance.now(), vis = true, last = 0, seven = 0, nextF = 1500, RING = 0;
    var DPR = Math.min(2, window.devicePixelRatio || 1);
    function pts(txt, n) {   // places for n stars along the strokes of a number
      var o = document.createElement("canvas"); o.width = Math.round(w); o.height = Math.round(h); var g = o.getContext("2d", { willReadFrequently: true }), fs = Math.min(h * 0.74, w / 2.25); g.font = "700 " + fs + "px Georgia,'Times New Roman',serif"; g.textBaseline = "middle"; g.textAlign = "left"; g.fillStyle = "#fff";
      var wd = g.measureText("2027").width, x0 = (w - wd) / 2, pre = txt.length > 1 ? 0 : g.measureText("202").width; g.fillText(txt, x0 + pre, h * 0.52);
      var d = g.getImageData(0, 0, o.width, o.height).data, A = []; for (var y = 0; y < o.height; y += 2) for (var x = 0; x < o.width; x += 2) if (d[(y * o.width + x) * 4 + 3] > 140) A.push([x, y]);
      var out = [], k = Math.max(5, fs / 17); for (var tr = 0; tr < 9000 && out.length < n && A.length; tr++) { var p = A[Math.floor(Math.random() * A.length)], ok = true; for (var i = 0; i < out.length; i++) if (Math.abs(out[i][0] - p[0]) < k && Math.abs(out[i][1] - p[1]) < k) { ok = false; break; } if (ok) out.push(p); else if (tr % 900 === 899) k *= 0.86; } return out; }
    function size() {
      var r = cv.getBoundingClientRect(); if (!r.width || (Math.abs(r.width - w) < 2 && Math.abs(r.height - h) < 2)) return; w = r.width; h = r.height; cv.width = w * DPR; cv.height = h * DPR;
      var a = pts("202", 190), six = pts("6", 62), sv = pts("7", 62); S = a.map(function (p) { return star(p, p); });
      for (var i = 0; i < Math.max(six.length, sv.length); i++) S.push(star(six[i % six.length], sv[i % sv.length]));
      BG = []; for (i = 0; i < 70; i++) BG.push([Math.random() * w, Math.random() * h, 0.4 + Math.random() * 1.1, Math.random() * 6]);
    }
    function star(a, b) { var an = Math.random() * 6.28, r = Math.max(w, h) * (0.5 + Math.random() * 0.5); return { x: w / 2 + Math.cos(an) * r, y: h / 2 + Math.sin(an) * r, a: a, b: b, vx: 0, vy: 0, r: 0.9 + Math.random() * 1.7, p: Math.random() * 6, d: Math.random() * 900 }; }
    function burst(x, y, big) { var col = ["#FFD27A", "#FF7A4D", "#FFF3D6", "#F2A0B4"][Math.floor(Math.random() * 4)], n = big ? 64 : 40; for (var i = 0; i < n && F.length < 420; i++) { var a = i / n * 6.28, v = (big ? 150 : 100) * (0.55 + Math.random() * 0.5); F.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: 1, c: col }); } }
    function draw(ms) {
      if (!cv.isConnected) return; requestAnimationFrame(draw); if (!vis || document.hidden || ms - last < 30) return; var dt = Math.min(0.05, (ms - last) / 1000); last = ms; frame(ms, dt); }
    function frame(ms, dt) {
      var t1 = ms - T0; c.setTransform(DPR, 0, 0, DPR, 0, 0); c.clearRect(0, 0, w, h);
      // before the day the 6 turns into the 7 again and again; on the day it stays 2027
      seven = CALM || live() ? 1 : t1 % 9000 > 3600 && t1 % 9000 < 8400 ? 1 : 0;
      RING += dt * 0.05; c.save(); c.translate(w / 2, h * 0.52); c.rotate(RING); c.strokeStyle = "rgba(243,185,91,.2)"; c.lineWidth = 1; var R0 = Math.min(w * 0.47, h * 0.9); [R0, R0 * 0.86].forEach(function (q) { c.beginPath(); c.arc(0, 0, q, 0, 6.29); c.stroke(); }); c.fillStyle = "rgba(243,185,91,.42)"; c.font = Math.round(R0 * 0.1) + "px 'Segoe UI Symbol','Noto Sans Symbols',sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; for (var i = 0; i < 12; i++) { c.beginPath(); c.moveTo(0, -R0); c.lineTo(0, -R0 * 0.86); c.stroke(); c.rotate(0.2618); c.fillText(String.fromCharCode(0x2648 + i) + "\uFE0E", 0, -R0 * 0.93); c.rotate(0.2618); } c.restore();
      BG.forEach(function (b) { c.globalAlpha = 0.25 + 0.3 * Math.sin(ms / 900 + b[3]); c.fillStyle = "#F4DCD0"; c.fillRect(b[0], b[1], b[2], b[2]); }); c.globalAlpha = 1;
      S.forEach(function (s) { var g = seven ? s.b : s.a; if (CALM) { s.x = g[0]; s.y = g[1]; return; } if (t1 < s.d) return; var ax = (g[0] - s.x) * 26, ay = (g[1] - s.y) * 26; if (ptr) { var dx = s.x - ptr[0], dy = s.y - ptr[1], q = dx * dx + dy * dy; if (q < 3600) { var f = (1 - q / 3600) * 2600 / (Math.sqrt(q) + 6); ax += dx * f; ay += dy * f; } } s.vx = (s.vx + ax * dt) * 0.86; s.vy = (s.vy + ay * dt) * 0.86; s.x += s.vx * dt * 3.2; s.y += s.vy * dt * 3.2; });
      // thin lines between neighbours, like the drawings of the nakshatras
      c.strokeStyle = "rgba(255,210,122,.34)"; c.lineWidth = 0.9; c.beginPath(); var m = Math.max(12, h * 0.075); for (i = 0; i < S.length; i++) { var k = 0; for (var j = i + 1; j < S.length && k < 2; j++) { var ex = S[i].x - S[j].x, ey = S[i].y - S[j].y; if (ex * ex + ey * ey < m * m) { c.moveTo(S[i].x, S[i].y); c.lineTo(S[j].x, S[j].y); k++; } } } c.stroke();
      S.forEach(function (s) { var tw = 0.72 + 0.28 * Math.sin(ms / 420 + s.p); c.globalAlpha = tw; c.fillStyle = s.r > 2.1 ? "#FFFFFF" : "#FFD98F"; c.beginPath(); c.arc(s.x, s.y, s.r, 0, 6.29); c.fill(); if (s.r > 2.2) { c.globalAlpha = tw * 0.5; c.fillRect(s.x - 6, s.y - 0.4, 12, 0.8); c.fillRect(s.x - 0.4, s.y - 6, 0.8, 12); } }); c.globalAlpha = 1;
      if (!CALM && t1 > nextF) { nextF = t1 + (live() ? 1500 : 3400) + Math.random() * 1200; burst(w * (0.08 + Math.random() * 0.84), h * (0.1 + Math.random() * 0.3), Math.random() < 0.4); }
      F = F.filter(function (f) { return (f.l -= dt * 0.75) > 0; }); F.forEach(function (f) { f.vx *= 0.965; f.vy = f.vy * 0.965 + 42 * dt; f.x += f.vx * dt; f.y += f.vy * dt; c.globalAlpha = f.l; c.fillStyle = f.c; c.beginPath(); c.arc(f.x, f.y, 1.7, 0, 6.29); c.fill(); }); c.globalAlpha = 1;
    }
    size(); if (CALM) { frame(9000, 0.03); } else requestAnimationFrame(draw);
    window.addEventListener("resize", function () { size(); if (CALM) frame(9000, 0.03); });
    var at = function (e) { var r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    cv.addEventListener("pointermove", function (e) { ptr = at(e); }); ["pointerleave", "pointercancel", "pointerup"].forEach(function (n) { cv.addEventListener(n, function (e) { if (n !== "pointerup" || e.pointerType !== "mouse") ptr = null; }); });
    cv.addEventListener("click", function (e) { if (!CALM) { var p = at(e); burst(p[0], p[1], true); } });
    if ("IntersectionObserver" in window) new IntersectionObserver(function (e) { vis = e[0].isIntersecting; }).observe(cv);
    return { burst: function () { if (!CALM) for (var i = 0; i < 6; i++) setTimeout(function () { burst(w * (0.1 + Math.random() * 0.8), h * (0.1 + Math.random() * 0.4), true); }, i * 260); } };
  }

  // ---------- the day's price beside the old one, only where one price of an instant report stands alone ----------
  var AMT = /₹ ?(49|99|199|251|299|399|499|৪৯|৯৯|১৯৯|২৫১|২৯৯|৩৯৯|৪৯৯)(?![\d,০-৯]|\.\d)/, SKIPP = /(consultation|account|terms|shipping|cancellation|refund|privacy|partner|tarot|jyotish-expert|kundali-se-poochho|international|usa|wallet|my-report|panchang-calendar-kaise)/, NOT = /हर महीने(?! के शुभ)|every month|প্রতি মাস|प्रति|per |ऑटो|auto-?pay|अটো|सदस्यता|membership|14 ?(दिन|days?|দিন)|जनवरी|Jan|জানু|₹ ?11\b/i;
  var NOA = /(tarot|consultation|account|kundali-se-poochho|jyotish-expert)/, NOE = "s,script,style,textarea,select,input,.jco,.ny-box,.ny-bar,.ny-w,#jtUpi,[data-w],[data-chat],[class^=jtx],[class^=jtc-],[class^=jtm]";
  function swap(root) {
    if (!live()) return; line(); if (!root || !root.isConnected) return; var skip = SKIPP.test(P); var q = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), L = [], n; while ((n = q.nextNode())) if (n.nodeValue.length < 900 && n.nodeValue.indexOf("₹") >= 0) L.push(n);
    L.forEach(function (n) {
      var v = n.nodeValue, m = AMT.exec(v), e = n.parentElement; if (!m || !e || e.closest(NOE)) return;
      var c10 = v.replace(/₹99( में 10 मिनट| for 10 min)|(10 minutes for )₹99|₹৯৯(?=-এ ১০ মিনিট)/, function (x) { return x.replace(/₹[9৯]{2}/, "₹" + dg(27)); }); if (c10 !== v) { var z = document.createElement("span"); z.className = "ny-w"; z.dataset.o = v; z.textContent = c10; n.parentNode.replaceChild(z, n); return; }   // the 10-minute call
      if (skip) { var k = e.closest("a[href]"); if (!k || !REP.test(k.getAttribute("href"))) return; }   // on the other pages only the links to reports
      var many = (v.match(/₹/g) || []).length, jan = /(5|৫) (जनवरी|Jan|জানু)/.test(v);
      if (jan || many > 1 || v.length > 75) { long(n, v, many, jan); return; } var a = e.closest("a[href],button,li,tr,p,h1,h2,h3,summary,label"), near = a ? a.textContent : v; var own = a && a.tagName === "A" && /mera-(mahina|2027)/.test(a.getAttribute("href")); if (NOT.test(near.length < 220 && !own ? near : v)) return; if (a && a.tagName === "A" && NOA.test(a.getAttribute("href"))) return;
      var s = document.createElement("span"); s.className = "ny-w"; s.dataset.o = v; s.appendChild(document.createTextNode(v.slice(0, m.index))); var o = document.createElement("s"); o.textContent = m[0]; var b = document.createElement("b"); b.textContent = /[০-৯]/.test(m[0]) ? "₹২৭" : "₹27"; s.appendChild(o); s.appendChild(document.createTextNode(" ")); s.appendChild(b); s.appendChild(document.createTextNode(v.slice(m.index + m[0].length))); n.parentNode.replaceChild(s, n);
    });
  }
  // a sentence: every price in it, but only if all of them are prices of instant reports
  var REP = /(kundali-form|sampurna-kundali|report|mera-2027|mera-mahina|numerology|kp-astrology|gift-kundali|vyaktigat-muhurat|varshphal)[^\/]*\.html/;
  var EXC = /टैरो|tarot|ট্যারো|प्रश्न|सवाल|question|প্রশ্ন|कॉल|\bcalls?\b|কল |ज्योतिषी|astrologer|জ্যোতিষী|हर महीने(?! के शुभ)|every month|প্রতি মাসে|ऑटो|auto-?pay|অটো|सदस्यता|membership/i, ALL = new RegExp(AMT.source, "g");
  function long(n, v, many, jan) {
    var h; if (jan) h = t(["आज ", "Today ", "আজ "]) + "₹" + dg(27) + t(["। कल से: ", ". From tomorrow: ", "। কাল থেকে: "]) + v.trim();
    else { if (EXC.test(v) || (v.match(ALL) || []).length !== many) return; h = v.replace(ALL, function (x) { return /[০-৯]/.test(x) ? "₹২৭" : "₹27"; }); }
    var s = document.createElement("span"); s.className = "ny-w"; s.dataset.o = v; s.textContent = h; n.parentNode.replaceChild(s, n);
  }
  // the green line that lists several prices together: one sentence today
  function line() { var c = document.querySelector(".jt-cheap>span"); if (c && live() && !c.dataset.o) { c.dataset.o = c.innerHTML; c.innerHTML = t(["आज, 1 जनवरी 2027 को, हर इंस्टेंट रिपोर्ट", "Today, 1 January 2027, every instant report", "আজ, ১ জানুয়ারি ২০২৭, প্রতিটি ইনস্ট্যান্ট রিপোর্ট"]) + " <strong>₹" + dg(27) + "</strong>"; } }
  function back() { [].forEach.call(document.querySelectorAll(".ny-w"), function (s) { s.parentNode.replaceChild(document.createTextNode(s.dataset.o), s); }); var c = document.querySelector(".jt-cheap>span"); if (c && c.dataset.o) c.innerHTML = c.dataset.o; }

  // ---------- once a second ----------
  var was = null, old = [], mo = null, pend = 0;
  function tick() {
    if (Date.now() >= N.end) { bar.remove(); if (box) box.remove(); if (mo) mo.disconnect(); back(); clearInterval(iv); return; }
    var l = left(), on = live(); bar.querySelector(".ny-c").textContent = dg(l.map(two).join(":")); bar.querySelector("[data-w0]").textContent = on ? "" : t(W.starts); bar.querySelector("[data-w1]").textContent = on ? t(W.ends) : "";
    if (box) { [].forEach.call(box.querySelectorAll(".ny-t>div"), function (d, i) { if (old[i] === l[i]) return; old[i] = l[i]; d.firstChild.textContent = dg(two(l[i])); d.classList.remove("k"); void d.offsetWidth; d.classList.add("k"); }); }
    if (was !== on) {
      bar.querySelector(".ny-s1").textContent = t(on ? W.barS : W.barP); bar.querySelector(".ny-s2").textContent = on ? t(W.bar) : t(W.barP) + ", " + (I === 1 ? "every instant report" : t(W.bar));
      if (box) { box.querySelector(".ny-when").textContent = t(on ? W.now : W.pre); box.querySelector(".ny-go").textContent = t(on ? W.cta : W.ctaP); if (on && was === false && sky) sky.burst(); }
      if (on) { swap(document.body); if (window.MutationObserver) { mo = new MutationObserver(function () { if (!pend) { pend = 1; setTimeout(function () { pend = 0; swap(document.body); }, 250); } }); mo.observe(document.body, { childList: true, subtree: true, characterData: true }); } }
      was = on;
    }
  }
  var iv = setInterval(tick, 1000); tick();
})();
