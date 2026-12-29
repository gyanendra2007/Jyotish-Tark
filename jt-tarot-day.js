/* Card of the day (aaj-ka-tarot.html, en/, bn/): one of 78 cards a day, chosen by the visitor and kept only on this phone.
   Words: tarot-cards.js (Hindi / English; Bengali through bn-words.js) and tarot-money.js. */
(function () {
  "use strict";
  var P = document.getElementById("tdPick"), O = document.getElementById("tdOut"), D = window.JT_TCARDS, M = window.JT_TMONEY || {}; if (!P || !O || !D) return;
  var LG = document.documentElement.lang, EN = LG === "en", BN = LG === "bn", K = "jt-tarot-day";
  var T = function (h, e, b) { return EN ? e : BN ? b : h; };
  var W = function (h) { return BN && window.JT_BNW && window.JT_BNW[h] || h; };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var ga = function (n, p) { try { if (window.gtag) window.gtag("event", n, p || {}); } catch (e) { /* */ } };
  var day = function () { var d = new Date(); return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); };
  var nice = function () { try { return new Intl.DateTimeFormat(EN ? "en-IN" : BN ? "bn-IN" : "hi-IN-u-nu-latn", { day: "numeric", month: "long", year: "numeric" }).format(new Date()); } catch (e) { return ""; } };
  function rnd(n) { try { var a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] % n; } catch (e) { return Math.floor(Math.random() * n); } }
  function saved() { try { var o = JSON.parse(localStorage.getItem(K) || "null"); return o && o.d === day() && D[o.i] ? o.i : -1; } catch (e) { return -1; } }
  var URL0 = "https://jyotishtark.in/" + (EN ? "en/" : BN ? "bn/" : "") + "aaj-ka-tarot.html";
  // the card pages speak of a court decision and of success in wealth here: not in a line for everybody's day
  var CH = { Justice: ["काम साफ़ और लिखकर कीजिए। जो सही है उसी पर टिके रहिए।", "Keep your work clear and in writing. Stand by what is right.", "কাজ পরিষ্কার আর লিখে করুন। যা ঠিক, তাতেই থাকুন।"], "King of Pentacles": ["अपने अनुभव से काम सँभालिए, नतीजा धीरे पर मज़बूत बनता है।", "Lead your work with experience; results come slowly but hold well.", "নিজের অভিজ্ঞতায় কাজ সামলান, ফল ধীরে হলেও মজবুত হয়।"] };
  function words(c) {
    var h = CH[c.e], m = M[c.e] || [];
    return { name: EN ? c.e : W(c.h), main: EN ? c.ue : W(c.uh), rows: [[T("रिश्ते", "Relationships", "সম্পর্ক"), EN ? c.fe : W(c.fh)], [T("काम", "Work", "কাজ"), h ? h[EN ? 1 : BN ? 2 : 0] : EN ? c.ce : W(c.ch)], [T("पैसा", "Money", "টাকা"), m[EN ? 1 : BN ? 2 : 0] || ""], [T("आज की सलाह", "Advice for today", "আজকের পরামর্শ"), EN ? c.ae : W(c.ah)]].filter(function (r) { return r[1]; }) };
  }
  function show(i, fresh) {
    var c = D[i], w = words(c), src = "/images/tarot/" + c.s.slice(6, -5) + ".webp", pre = EN ? "en/" : BN ? "bn/" : "";
    P.hidden = true;
    var txt = T("आज मेरा टैरो कार्ड: ", "My tarot card today: ", "আজ আমার ট্যারো কার্ড: ") + w.name + "\n" + w.main + "\n\n" + T("आप भी अपना कार्ड निकालिए, मुफ़्त:", "Draw yours, free:", "আপনিও নিজের কার্ড তুলুন, বিনামূল্যে:") + "\n" + URL0 + "?s=wa";
    O.innerHTML = '<div class="td-res"><div class="td-img"><img src="' + src + '" alt="' + esc(w.name) + '" width="282" height="509"></div><div>' +
      '<h2 tabindex="-1">' + esc(w.name) + (EN ? "" : " <small>" + esc(c.e) + "</small>") + '</h2><p class="td-d">' + esc(nice()) + '</p><p class="td-m">' + esc(w.main) + '</p>' +
      '<dl class="td-l">' + w.rows.map(function (r) { return "<div><dt>" + esc(r[0]) + "</dt><dd>" + esc(r[1]) + "</dd></div>"; }).join("") + '</dl>' +
      '<div class="td-go"><a class="kn-btn wa" data-a="wa" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent(txt) + '">' + T("WhatsApp पर भेजें", "Send on WhatsApp", "WhatsApp-এ পাঠান") + '</a>' +
      '<button type="button" class="kn-btn line" data-a="pic">' + T("स्टेटस के लिए फ़ोटो", "Picture for your status", "স্ট্যাটাসের জন্য ছবি") + '</button></div>' +
      '<p class="td-ask"><a data-a="ask" href="' + pre + 'tarot.html">' + T("अपना सवाल पूछिए, मुफ़्त टैरो", "Ask your own question, free tarot", "নিজের প্রশ্ন করুন, বিনামূল্যে ট্যারো") + '</a><br><a href="' + pre + c.s + '">' + T("इस कार्ड का पूरा अर्थ", "Full meaning of this card", "এই কার্ডের পুরো অর্থ") + "</a></p></div></div>";
    O.hidden = false; O.querySelector('[data-a="pic"]').addEventListener("click", function () { pic(c, w, this); });
    O.querySelector('[data-a="wa"]').addEventListener("click", function () { ga("tarot_day_share", { how: "whatsapp" }); });
    O.querySelector('[data-a="ask"]').addEventListener("click", function () { ga("tarot_day_ask", {}); });
    if (fresh) { O.querySelector("h2").focus({ preventScroll: true }); O.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); }
  }
  function wrap(g, t, w) { var L = [], l = ""; String(t).split(/\s+/).forEach(function (x) { var n = l ? l + " " + x : x; if (g.measureText(n).width > w && l) { L.push(l); l = x; } else l = n; }); if (l) L.push(l); return L; }
  // a 1080 × 1920 picture with the card, for a WhatsApp or Instagram status
  function pic(c, w, btn) {
    var sans = BN ? '"Hind Siliguri"' : "Mukta", serif = BN ? '"Tiro Bangla"' : '"Tiro Devanagari Hindi"', all = w.name + w.main + w.rows.map(function (r) { return r.join(""); }).join("") + "ज्योतिष तर्क 0123", old = btn.textContent;
    btn.disabled = true; ga("tarot_day_share", { how: "picture" });
    var im = new Image(); im.src = "/images/tarot/" + c.s.slice(6, -5) + ".webp";
    var F = document.fonts && document.fonts.load ? Promise.all(["700 40px " + sans, "500 40px " + sans, "400 40px " + serif].map(function (f) { return document.fonts.load(f, all).catch(function () { }); })) : Promise.resolve();
    Promise.all([F, im.decode ? im.decode() : new Promise(function (y, n) { im.onload = y; im.onerror = n; })]).then(function () {
      var cv = document.createElement("canvas"), g = cv.getContext("2d"), y; cv.width = 1080; cv.height = 1920;
      g.fillStyle = "#5A1414"; g.fillRect(0, 0, 1080, 1920); g.strokeStyle = "#D9B25F"; g.lineWidth = 4; g.strokeRect(36, 36, 1008, 1848); g.lineWidth = 1.5; g.strokeRect(48, 48, 984, 1824);
      g.textAlign = "center"; g.fillStyle = "#F0D9A0"; g.font = "400 62px " + serif + ", serif"; g.fillText(T("आज का टैरो कार्ड", "My tarot card today", "আজকের ট্যারো কার্ড"), 540, 190); g.font = "500 36px " + sans + ", sans-serif"; g.fillText(nice(), 540, 250);
      g.drawImage(im, 540 - 250, 290, 500, 902); g.strokeRect(540 - 250, 290, 500, 902);
      g.fillStyle = "#FFFFFF"; g.font = "400 76px " + serif + ", serif"; g.fillText(w.name, 540, 1296);
      g.font = "500 50px " + sans + ", sans-serif"; y = 1384; wrap(g, w.main, 860).slice(0, 4).forEach(function (l) { g.fillText(l, 540, y); y += 70; });
      var a = w.rows[w.rows.length - 1]; y += 20; g.fillStyle = "#F0D9A0"; g.font = "700 42px " + sans + ", sans-serif"; g.fillText(a[0], 540, y); y += 58; g.fillStyle = "#FFFFFF"; g.font = "500 48px " + sans + ", sans-serif"; wrap(g, a[1], 860).slice(0, 4).forEach(function (l) { g.fillText(l, 540, y); y += 66; });
      g.fillStyle = "#F0D9A0"; g.font = "700 42px " + sans + ", sans-serif"; g.fillText(T("अपना कार्ड निकालिए: jyotishtark.in", "Draw yours: jyotishtark.in", "নিজের কার্ড তুলুন: jyotishtark.in"), 540, 1816);
      cv.toBlob(function (b) {
        btn.disabled = false; btn.textContent = old; if (!b) return;
        var f = null; try { f = new File([b], "aaj-ka-tarot.jpg", { type: "image/jpeg" }); } catch (e) { /* old browser */ }
        if (f && navigator.canShare && navigator.canShare({ files: [f] })) { navigator.share({ files: [f] }).catch(function () { /* closed */ }); return; }
        var u = URL.createObjectURL(b), l = document.createElement("a"); l.href = u; l.download = "aaj-ka-tarot.jpg"; document.body.appendChild(l); l.click(); l.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 60000);
      }, "image/jpeg", 0.9);
    }).catch(function () { btn.disabled = false; btn.textContent = old; });
  }
  var i0 = saved();
  if (i0 >= 0) show(i0, false);
  P.addEventListener("click", function (e) {
    if (!e.target.closest(".td-deck button")) return;
    var i = saved(); if (i < 0) { i = rnd(D.length); try { localStorage.setItem(K, JSON.stringify({ d: day(), i: i })); } catch (x) { /* private window: the card is not kept */ } }
    ga("tarot_day_draw", { lang: LG }); show(i, true);
  });
  // a page left open over midnight gets a new deck
  document.addEventListener("visibilitychange", function () { if (!document.hidden && saved() < 0 && P.hidden) { P.hidden = false; O.hidden = true; O.innerHTML = ""; } });
})();
