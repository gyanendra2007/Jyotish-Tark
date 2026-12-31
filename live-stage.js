/* live-stage.html: only shows what live-desk.html sends over (BroadcastChannel "jt-live"). No sound, no keys, no birth details here. */
(function () {
  "use strict";
  var $ = function (i) { return document.getElementById(i); }, st = $("st"), NS = "http://www.w3.org/2000/svg", cur = {}, lv = [], bc = null;
  function fit() { var k = Math.min(innerWidth / 1080, innerHeight / 1920); $("fit").style.transform = "scale(" + k + ") translate(-50%,-50%)"; }
  addEventListener("resize", fit); fit();

  // the North Indian chart: twelve fields, the first one at the top in the middle
  var F = [[300, 0, 450, 150, 300, 300, 150, 150], [0, 0, 300, 0, 150, 150], [0, 0, 150, 150, 0, 300], [0, 300, 150, 150, 300, 300, 150, 450], [0, 300, 150, 450, 0, 600], [0, 600, 150, 450, 300, 600], [150, 450, 300, 300, 450, 450, 300, 600], [300, 600, 450, 450, 600, 600], [450, 450, 600, 300, 600, 600], [300, 300, 450, 150, 600, 300, 450, 450], [450, 150, 600, 0, 600, 300], [300, 0, 600, 0, 450, 150]];
  var C = [[300, 140], [150, 45], [48, 150], [150, 290], [48, 450], [150, 560], [300, 440], [450, 560], [552, 450], [450, 290], [552, 150], [450, 45]], SG = [[300, 278], [150, 132], [126, 157], [270, 307], [126, 457], [150, 482], [300, 338], [450, 482], [474, 457], [330, 307], [474, 157], [450, 132]];
  var SH = { Sun: "सू", Moon: "चं", Mars: "मं", Mercury: "बु", Jupiter: "गु", Venus: "शु", Saturn: "श", Rahu: "रा", Ketu: "के" }, ORD = Object.keys(SH), SE = { Sun: "Su", Moon: "Mo", Mars: "Ma", Mercury: "Me", Jupiter: "Ju", Venus: "Ve", Saturn: "Sa", Rahu: "Ra", Ketu: "Ke" };
  function el(n, a, t) { var e = document.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); if (t != null) e.textContent = t; return e; }
  function chart(hd, slow, l) {
    var g = $("ch"), by = {}; g.textContent = "";
    F.forEach(function (p, i) { g.appendChild(el("polygon", { points: p.join(" "), "class": "hs", "data-h": i + 1 })); });
    g.appendChild(el("path", { "class": "ln", d: "M2 2H598V598H2ZM2 2L598 598M598 2L2 598M300 2L598 300L300 598L2 300Z" }));
    var base = hd.asc || hd.moon; for (var i = 0; i < 12; i++) g.appendChild(el("text", { x: SG[i][0], y: SG[i][1], "class": "rs" }, (base - 1 + i) % 12 + 1));
    ORD.forEach(function (p) { var h = (hd.pl[p] - base + 12) % 12 + 1; (by[h] = by[h] || []).push(p); });
    Object.keys(by).forEach(function (h) {
      var a = by[h], side = [3, 5, 9, 11].indexOf(+h) >= 0, dia = [1, 4, 7, 10].indexOf(+h) >= 0, per = side ? (a.length > 3 ? 2 : 1) : dia ? 3 : 4, rows = Math.ceil(a.length / per), dy = side ? 41 : 39;
      a.forEach(function (p, i) { var r = Math.floor(i / per), n = Math.min(per, a.length - r * per), gap = side ? 40 : 52, x = C[h - 1][0] + (i % per - (n - 1) / 2) * gap + (side && per === 2 ? (h < 6 ? 12 : -12) : 0), y = C[h - 1][1] + (r - (rows - 1) / 2) * dy + (dia ? 4 : 8);
        g.appendChild(el("text", { x: x, y: y, "class": "pl", "data-p": p }, (l === "en" ? SE : SH)[p])); });
    });
    // one planet after the other finds its place
    ORD.forEach(function (p, i) { var e = g.querySelector('[data-p="' + p + '"]'); if (!e) return; if (slow) setTimeout(function () { e.classList.add("in"); }, 500 + i * 480); else e.classList.add("in"); });
  }
  // the houses and planets that the spoken text names light up
  var PX = { Sun: /सूर्य|সূর্য|\bSun\b/, Moon: /चंद्र|चन्द्र|চন্দ্র|\bMoon\b/, Mars: /मंगल(?!वार)|মঙ্গল(?!বার)|\bMars\b/, Mercury: /बुध(?!वार)|বুধ(?!বার)|\bMercury\b/, Jupiter: /गुरु(?!वार)|बृहस्पति|বৃহস্পতি(?!বার)|\bJupiter\b/, Venus: /शुक्र(?!वार|िया)|শুক্র(?!বার)|\bVenus\b/, Saturn: /शनि(?!वार)|শনি(?!বার)|\bSaturn\b/, Rahu: /राहु|রাহু|\bRahu\b/, Ketu: /केतु|কেতু|\bKetu\b/ };
  var HX = ["पहल|लग्न|প্রথম|লগ্ন|first|1st", "दूसर|দ্বিতীয়|second|2nd", "तीसर|তৃতীয়|third|3rd", "चौथ|চতুর্থ|fourth|4th", "पाँचव|पांचव|पंचम|পঞ্চম|fifth|5th", "छठ|छठव|षष्ठ|ষষ্ঠ|sixth|6th", "सातव|सप्तम|সপ্তম|seventh|7th", "आठव|अष्टम|অষ্টম|eighth|8th", "नौव|नव[मे]|নবম|ninth|9th", "दसव|दशम|দশম|tenth|10th", "ग्यारहव|एकादश|একাদশ|eleventh|11th", "बारहव|द्वादश|দ্বাদশ|twelfth|12th"].map(function (x) { return new RegExp("(?:" + x + ")[^\\s।,.]*\\s+(?:भाव|घर|ঘর|ভাব|house)", "i"); });
  function glow(t, hd) {
    var hs = {}, g = $("ch"), base = hd.asc || hd.moon; t = t || "";
    ORD.forEach(function (p) { var on = PX[p].test(t), e = g.querySelector('[data-p="' + p + '"]'); if (e) e.classList.toggle("on", on); if (on) hs[(hd.pl[p] - base + 12) % 12 + 1] = 1; });
    HX.forEach(function (r, i) { if (r.test(t)) hs[i + 1] = 1; }); g.querySelectorAll(".hs").forEach(function (e) { e.classList.toggle("on", !!hs[e.getAttribute("data-h")]); });
  }
  // under the chart, in plain words: what the lit house and planet stand for
  var HM = [["आप ख़ुद", "yourself", "আপনি নিজে"], ["धन, परिवार", "money, family", "ধন, পরিবার"], ["हिम्मत, भाई-बहन", "courage, siblings", "সাহস, ভাইবোন"], ["घर, माँ, सुख", "home, mother", "ঘর, মা, সুখ"], ["पढ़ाई, संतान, प्रेम", "study, children, love", "পড়া, সন্তান, প্রেম"], ["नौकरी, मुक़ाबला", "job, competition", "চাকরি, প্রতিযোগিতা"], ["विवाह, साझेदारी", "marriage, partners", "বিবাহ, অংশীদারি"], ["अचानक बदलाव", "sudden changes", "হঠাৎ বদল"], ["भाग्य, पिता", "luck, father", "ভাগ্য, বাবা"], ["काम, नाम", "work, name", "কাজ, নাম"], ["कमाई, दोस्त", "income, friends", "আয়, বন্ধু"], ["ख़र्च, विदेश", "spending, abroad", "খরচ, বিদেশ"]];
  var PM = { Sun: ["सूर्य: मान, आत्मविश्वास", "Sun: respect, confidence", "সূর্য: মান, আত্মবিশ্বাস"], Moon: ["चंद्र: मन", "Moon: the mind", "চন্দ্র: মন"], Mars: ["मंगल: हिम्मत, जोश", "Mars: courage, drive", "মঙ্গল: সাহস, জোশ"], Mercury: ["बुध: बुद्धि, बोली", "Mercury: mind, speech", "বুধ: বুদ্ধি, কথা"], Jupiter: ["गुरु: ज्ञान, बड़ों का साथ", "Jupiter: wisdom, elders", "বৃহস্পতি: জ্ঞান, বড়দের সাথ"], Venus: ["शुक्र: प्रेम, सुख", "Venus: love, comfort", "শুক্র: প্রেম, সুখ"], Saturn: ["शनि: मेहनत, धैर्य", "Saturn: hard work, patience", "শনি: পরিশ্রম, ধৈর্য"], Rahu: ["राहु: बड़ी चाह", "Rahu: strong desire", "রাহু: বড় চাওয়া"], Ketu: ["केतु: भीतर की खोज", "Ketu: inner search", "কেতু: ভিতরের খোঁজ"] };
  function meaning(t, hd, l) {
    var k = l === "en" ? 1 : l === "bn" ? 2 : 0, base = hd.asc || hd.moon, ps = ORD.filter(function (p) { return PX[p].test(t); }), h = 0; HX.forEach(function (r, i) { if (!h && r.test(t)) h = i + 1; });
    if (!h && ps.length === 1) h = (hd.pl[ps[0]] - base + 12) % 12 + 1; var o = []; if (h) o.push((k === 1 ? "House " + h : k === 2 ? h + " নম্বর ঘর" : "पहला दूसरा तीसरा चौथा पाँचवाँ छठा सातवाँ आठवाँ नौवाँ दसवाँ ग्यारहवाँ बारहवाँ".split(" ")[h - 1] + " घर") + ": " + HM[h - 1][k]); ps.slice(0, h ? 1 : 2).forEach(function (p) { o.push(PM[p][k]); }); return o.join("  ·  ");
  }
  var ST = [["क्या दिखा", "मतलब", "जीवन में", "क्या करें"], ["We see", "Meaning", "In life", "What to do"], ["কী দেখা গেল", "মানে", "জীবনে", "কী করবেন"]];
  function put(e, t) { if (e.textContent === t) return; e.textContent = t; e.classList.remove("swap"); void e.offsetWidth; e.classList.add("swap"); }
  var LG = "";
  function frame(l) { if (LG === l) return; LG = l; var e = l === "en"; st.lang = l; st.querySelector(".br").textContent = e ? "Jyotish Tark" : "ज्योतिष तर्क"; st.querySelector(".ai").textContent = e ? "LIVE" : "लाइव"; st.querySelector(".note").textContent = e ? "Prepared with AI from Vedic calculations. Guidance, not a promise." : "उत्तर AI ने वैदिक गणना से तैयार किया है। यह मार्गदर्शन है, पक्का वादा नहीं।"; }
  // the tarot table: a deck that is really riffled on a canvas, then cards that are dealt face down and turned
  var BK = new Image(), RF = 0, TK = ""; BK.src = "images/tarot/back.svg";
  function deckDraw(move) {
    var c = $("dk"), g = c.getContext("2d"), F = window.JTTarotFx, t0 = performance.now(), w = 190, h = 343; cancelAnimationFrame(RF);
    (function go() { var t = (performance.now() - t0) / 1000, u = 0; if (move) u = t < 0.2 ? 0 : t < 2.4 ? (t - 0.2) / 2.2 : t < 2.5 ? 1 : t < 4.7 ? (t - 2.5) / 2.2 : 1;
      g.clearRect(0, 0, 984, 660); if (F) F.riffle(function (x, y, r) { g.save(); g.translate(x, y); g.rotate(r); g.shadowColor = "rgba(0,0,0,.35)"; g.shadowBlur = 8; if (BK.complete && BK.naturalWidth) g.drawImage(BK, -w / 2, -h / 2, w, h); else { g.fillStyle = "#7A1F1F"; g.fillRect(-w / 2, -h / 2, w, h); } g.restore(); }, 492, 350, w, u >= 1 ? 0 : u);
      if ((move && t < 4.8) || !BK.naturalWidth) RF = requestAnimationFrame(go); })();
  }
  function table(b) {
    var T = $("tb"), D = $("dk"), key = b.cards.map(function (c) { return c.e; }).join("|") || b.phase; D.hidden = !!b.cards.length; T.hidden = !b.cards.length;
    if (!b.cards.length) { T.textContent = ""; if (TK !== key || b.phase === "shuffle") deckDraw(b.phase === "shuffle"); TK = key; return; }
    if (TK !== key) { TK = key; T.textContent = ""; T.className = b.cards.length < 2 ? "one" : ""; b.cards.forEach(function (c, i) { var d = document.createElement("div"), p = document.createElement("span"), f = document.createElement("div"), a = document.createElement("img"), z = document.createElement("img"), n = document.createElement("b"); d.style.setProperty("--dx", (1 - i) * 325 + "px"); d.style.animationDelay = i * 0.2 + "s"; f.className = "fl"; a.src = "images/tarot/back.svg"; z.src = c.img; a.alt = z.alt = ""; f.append(a, z); d.append(p, f, n); T.appendChild(d); }); void T.offsetWidth; }
    b.cards.forEach(function (c, i) { var d = T.children[i]; d.classList.toggle("up", !!c.up); d.classList.toggle("at", !!c.at); d.children[0].textContent = c.pos || ""; d.children[0].className = b.nums ? "no" : ""; d.children[2].textContent = c.up ? c.e : ""; }); T.dataset.sel = b.cards.some(function (c) { return c.at; }) ? 1 : 0;
  }
  // the sky behind everything: stars that stay in place, and the wheel of the twelve signs turning very slowly
  (function () {
    var c = $("sk").getContext("2d"), r = 7, rnd = function () { r = (r * 16807) % 2147483647; return r / 2147483647; }; for (var i = 0; i < 170; i++) { var y = rnd() * rnd() * 1500, s = 0.8 + rnd() * 1.9; c.globalAlpha = 0.18 + rnd() * 0.5; c.fillStyle = rnd() < 0.3 ? "#FFD9A0" : "#F4E6E0"; c.beginPath(); c.arc(rnd() * 1080, y, s, 0, 7); c.fill(); }
    var w = $("wh2"); [478, 392, 300].forEach(function (q) { w.appendChild(el("circle", { r: q, fill: "none", stroke: "#F3B95B", "stroke-width": 1.6 })); });
    for (i = 0; i < 72; i++) w.appendChild(el("path", { d: "M0 " + (i % 6 ? -470 : -392) + "V-478", stroke: "#F3B95B", "stroke-width": 1.6, transform: "rotate(" + i * 5 + ")" }));
    for (i = 0; i < 12; i++) w.appendChild(el("text", { y: -412, "text-anchor": "middle", "font-size": 54, fill: "#F3B95B", transform: "rotate(" + (i * 30 + 15) + ")" }, String.fromCharCode(0x2648 + i) + "\uFE0E"));
  })();
  // the sentence that is spoken now stands out; p: how far the voice has come, part: which share of the voice belongs to the text on the screen
  var SN = [], sAt = -1;
  function sentences(t) { var x = $("tx"); if (x.dataset.t === t) return; x.dataset.t = t; x.textContent = ""; SN = []; sAt = -1; var a = t.match(/(?:[^।.?!]|\.(?=\d))+[।.?!]*\s*/g) || [t], n = 0; a.forEach(function (y) { var e = document.createElement("span"); e.textContent = y; x.appendChild(e); SN.push([e, n / t.length]); n += y.length; }); x.dataset.n = a.length; x.classList.remove("swap"); void x.offsetWidth; x.classList.add("swap"); }
  function spoken(p) { if (SN.length < 2 || !cur) return; var k = cur.part || 1, q = (p - (1 - k)) / k, at = 0; SN.forEach(function (z, i) { if (q >= z[1] - 0.012) at = i; }); if (at === sAt) return; sAt = at; SN.forEach(function (z, i) { z[0].className = i === at ? "on" : i < at ? "was" : ""; }); }
  // beside a chart or cards the words are as large as their room allows
  function grow() { var b = document.querySelector(".say"), x = $("tx"), z = st.lang === "en" ? 56 : 60; x.style.fontSize = ""; if (st.dataset.kind !== "person") return; x.style.lineHeight = 1.38; do { x.style.fontSize = z + "px"; z -= 2; } while (z > 26 && b.scrollHeight > b.clientHeight + 1); }
  var RX = [/मेष|Aries/, /वृषभ|Taurus/, /मिथुन|Gemini/, /कर्क|Cancer/, /सिंह राशि|Leo\b/, /कन्या|Virgo/, /तुला|Libra/, /वृश्चिक|Scorpio/, /धनु|Sagittarius/, /मकर|Capricorn/, /कुंभ|Aquarius/, /मीन|Pisces/];
  var FN = "";
  function show(s) {
    if (window.JTNew) { if (s.look === "new") { cur = s; return window.JTNew.show(s); } window.JTNew.hide(); }
    frame(s.ui || "hi"); if (s.fine && FN !== s.fine) { FN = s.fine; st.querySelector(".note").textContent = s.fine; }
    st.dataset.tb = s.tb ? 1 : 0; st.dataset.kk = s.k || ""; st.dataset.kx = s.kind || ""; if (s.tb) table(s.tb); else if (TK) { TK = ""; cancelAnimationFrame(RF); }
    var pt = s.pt, sp = $("sp"); st.dataset.pt = pt ? 1 : 0; put($("nt"), pt ? pt.note || "" : s.key2 || ""); sp.hidden = !pt; if (pt) { var w = ST[s.lang === "en" ? 1 : s.lang === "bn" ? 2 : 0]; for (var i = 0; i < 4; i++) { sp.children[i].textContent = w[i]; sp.children[i].className = i === pt.step ? "on" : i < pt.step ? "was" : ""; } }
    st.dataset.kind = s.tb ? "person" : s.kind || "idle"; st.dataset.long = (s.q || "").length > 26 ? 1 : 0; st.dataset.list = s.rows && s.rows.length ? 1 : 0;
    put($("who"), s.who || ""); put($("q"), s.q || ""); $("q").classList.toggle("long", (s.q || "").length > 78 && s.kind === "person");
    put($("h"), s.h || ""); sentences(s.text || ""); var n = (s.text || "").length; $("tx").className = (pt ? n > 210 ? " s" : n > 150 ? " m" : n < 90 ? " b" : "" : s.tb ? n > 285 ? " s" : n > 165 ? " m" : n < 80 ? " b" : "" : s.kind === "person" && n > 400 ? " s xs" : n > (s.kind === "person" ? 280 : 330) ? " s" : n > 230 ? " m" : n < 130 ? " b" : "");
    $("wh").hidden = !s.when; $("wh").textContent = s.when || ""; $("wh").dataset.l = s.tb ? "The cards lean: " : s.lang === "en" ? "Good time: " : s.lang === "bn" ? "ভালো সময়: " : "अच्छा समय: ";
    if (s.kind === "person" && s.hd) { if (cur.key !== s.key) { chart(s.hd, true, s.lang); } var see = pt ? pt.see : /^(chart|gochar|intro|SUM)$/.test(s.k) ? "" : s.text; glow(see, s.hd); var mn = pt ? meaning(see, s.hd, s.lang) : ""; put($("hd"), mn || s.hd.line); $("hd").dataset.m = mn ? 1 : 0; }
    var L = $("ls"), js = JSON.stringify(s.rows || []); if (L.dataset.j !== js) { L.dataset.j = js; L.textContent = ""; (s.rows || []).forEach(function (r) { var d = document.createElement("div"), a = document.createElement("span"), b = document.createElement("b"); a.textContent = r[0]; b.textContent = r[1]; d.append(a, b); L.appendChild(d); }); }
    var B = $("br"), bs = s.kind === "game" ? s.bars || [] : []; st.dataset.bars = bs.length ? 1 : 0; while (B.children.length > bs.length) B.lastChild.remove(); bs.forEach(function (b, i) { var d = B.children[i]; if (!d) { d = document.createElement("div"); d.append(document.createElement("i"), document.createElement("span"), document.createElement("b")); B.appendChild(d); } d.className = b.ok === true ? "ok" : b.ok === false ? "no" : ""; d.children[0].style.width = Math.round((b.w || 0) * 100) + "%"; d.children[1].textContent = b.t; d.children[2].textContent = b.n == null ? "" : b.n; });
    var N = $("nx"); N.textContent = ""; if (s.next && s.next.length) { N.append(LG === "en" ? "Next: " : "अगला: "); s.next.forEach(function (x, i) { var b = document.createElement("b"); b.textContent = x; if (i) N.append(", "); N.appendChild(b); }); if (s.more) { N.append(document.createElement("br"), s.more); } }
    var ri = s.kind === "rashi" || s.kind === "rashi27" ? RX.map(function (r) { return r.test(s.q || ""); }).indexOf(true) : -1; $("gl").textContent = ri < 0 ? "" : String.fromCharCode(0x2648 + ri) + "\uFE0E";
    $("sb").hidden = !s.sub; if (s.sub) $("sb").querySelector("b").textContent = s.sub;
    var me = s.kind === "mine"; $("me").hidden = !me; if (me) { $("m1").textContent = s.q || ""; $("m2").textContent = s.who || ""; $("m3").textContent = s.h || ""; }
    $("ho").textContent = s.host || ""; $("vw").hidden = !(s.seen > 2); $("vw").textContent = ui().wat.replace("{x}", s.seen || 0);
    cur = s; if (s.lamps) LP.set(s.lamps, ui()); LP.call(!!s.lamp, s.host || ""); band(); grow(); room();
  }
  // the lamps (live-lamps.js): the flame moves with the voice, everybody who writes in the chat gets a lamp of his own
  var LP = window.JTLamps($("gd"), $("wv")), UI = { hi: { ask: "चैट में नमस्ते लिखिए,", ask2: "आपका दीया जलेगा", lit: "{n} जी का दीया जला", bak: "{n} जी फिर साथ हैं", wat: "{x} साथ हैं", lamps: "{x} दीये जले", first: "चैट में लिखिए, यहाँ आपके नाम का दीया जलेगा" }, en: { ask: "Say hello in the chat,", ask2: "light your lamp", lit: "{n} lit a lamp", bak: "{n} is back", wat: "{x} here", lamps: "{x} lamps lit", first: "Say hello, and a lamp with your name is lit here" } };
  var TO = [], toT = 0, turn = 0;
  function ui() { return UI[LG === "en" ? "en" : "hi"]; }
  // the cream band: where to write, in turn with the call to light a lamp; for some seconds it names the person whose lamp was just lit
  function band() {
    var J = $("jo"), now = Date.now(), a = cur.join || "", b = cur.shown || "", k = ""; if (TO.length && now > toT) { var t = TO.shift(); toT = now + (TO.length > 2 ? 2200 : 3800); band.t = t; }
    if (now < toT && band.t) { a = band.t; b = ""; k = "lit"; } else if (cur.lamp && cur.kind !== "game" && turn % 3 === 2) { a = ui().ask; b = ui().ask2; k = "call"; }
    if (band.k !== a + b) { band.k = a + b; $("jn").textContent = a; $("ju").textContent = b; J.classList.remove("swap"); void J.offsetWidth; J.classList.add("swap"); J.dataset.k = k; }
  }
  setInterval(function () { turn++; }, 7000); setInterval(band, 400);
  // the garden of lamps takes the room that the words leave free
  function room() {
    var g = $("gd"), kd = st.dataset.kind; if (kd === "person") { g.hidden = true; st.dataset.gd = 0; LP.size(0); return; }
    var top0 = 0; ["tx", "br", "ls", "q", "me", "sb"].forEach(function (i) { var e = $(i); if (e.hidden || !e.offsetHeight) return; var y = 0, z = e; while (z && z !== st) { y += z.offsetTop; z = z.offsetParent; } top0 = Math.max(top0, y + e.offsetHeight); });
    var free = 1590 - top0, n = free > 660 ? 3 : free > 500 ? 2 : free > 330 ? 1 : 0; g.hidden = !n; if (n) { g.style.top = 1600 - [0, 330, 480, 630][n] - 100 - (n === 3 ? Math.min(110, (free - 660) / 2) : 0) + "px"; } st.dataset.gd = n; LP.size(n);
  }
  function got(m) {
    if (!m) return; if (m.t === "s") { $("st").classList.remove("off"); show(m.s); } else if (cur && cur.look === "new" && window.JTNew) { if (m.t === "l") window.JTNew.chat(m); } else if (m.t === "v") { LP.voice(m.v); if (m.p) spoken(m.p); }
    else if (m.t === "b") LP.rain();
    else if (m.t === "l") { LP.set(m.lamps, ui()); LP.spark(m.i, m.heart); if (m.n && (m.k === "new" || m.k === "back") && TO.length < 6) TO.push((m.k === "back" ? ui().bak : ui().lit).replace("{n}", m.n)); }
  }
  if (window.BroadcastChannel) { bc = new BroadcastChannel("jt-live"); bc.onmessage = function (e) { got(e.data); }; bc.postMessage({ t: "hello" }); }
  document.addEventListener("dblclick", function () { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen().catch(function () { /* */ }); });
  show({ kind: "idle", q: "थोड़ी देर में शुरू करते हैं", h: "", text: "", join: "मुफ़्त कुंडली", shown: "jyotishtark.in" });
  window.JTStage = { show: show };
})();
