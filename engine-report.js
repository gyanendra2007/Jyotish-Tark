/* ==========================================================================
   Jyotish Tark — engine report (preview). Everything is worked out in this browser by jt-engine.js.
   The AI part is optional: it sends only the numbered chart facts (no name, no birth details) to our
   Apps Script, which asks Gemini in "report" mode; ids like [F12] are checked and then hidden.
   ========================================================================== */
(function () {
  "use strict";
  var API = "https://script.google.com/macros/s/AKfycbw1dACJE9HKwOxwmsMlTJQWP3mQ2BsoIXme2FpHO1WnWut2O3_4slsNQkM1RlKCfgNr/exec";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var esc = function (t) { return String(t == null ? "" : t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };

  var RASHI = ["", "मेष", "वृषभ", "मिथुन", "कर्क", "सिंह", "कन्या", "तुला", "वृश्चिक", "धनु", "मकर", "कुंभ", "मीन"];
  var GR = { Asc: "लग्न", Sun: "सूर्य", Moon: "चंद्र", Mars: "मंगल", Mercury: "बुध", Jupiter: "गुरु", Venus: "शुक्र", Saturn: "शनि", Rahu: "राहु", Ketu: "केतु" };
  var GS = { Asc: "ल", Sun: "सू", Moon: "चं", Mars: "मं", Mercury: "बु", Jupiter: "गु", Venus: "शु", Saturn: "श", Rahu: "रा", Ketu: "के" };
  var NK = ["", "अश्विनी", "भरणी", "कृत्तिका", "रोहिणी", "मृगशिरा", "आर्द्रा", "पुनर्वसु", "पुष्य", "आश्लेषा", "मघा", "पूर्वा फाल्गुनी", "उत्तरा फाल्गुनी", "हस्त", "चित्रा", "स्वाती", "विशाखा", "अनुराधा", "ज्येष्ठा", "मूल", "पूर्वाषाढ़ा", "उत्तराषाढ़ा", "श्रवण", "धनिष्ठा", "शतभिषा", "पूर्वा भाद्रपद", "उत्तरा भाद्रपद", "रेवती"];
  var PL = ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn", "Rahu", "Ketu"];
  var DIG = { uchcha: "उच्च", neecha: "नीच", moolatrikona: "मूलत्रिकोण", swa: "स्वराशि", other: "—" };
  var NAT = { yogakaraka: "योगकारक", benefic: "शुभ", malefic: "अशुभ", mixed: "मिश्र", node: "छाया ग्रह" };
  var VERD = { "dridh-shubh": ["दृढ़ शुभ", "ok"], mishrit: ["मिश्रित", "mid"], "dridh-kathin": ["धैर्य माँगने वाला", "low"] };
  var PHASE = { "sadeSati-1": "साढ़ेसाती — पहला चरण", "sadeSati-2": "साढ़ेसाती — दूसरा चरण", "sadeSati-3": "साढ़ेसाती — तीसरा चरण", "dhaiya-4": "ढैया (चौथा)", "dhaiya-8": "ढैया (आठवाँ)" };
  var AREA_ORDER = ["career", "vivah", "dhan", "shiksha", "prem", "santan", "videsh"];
  var MON = ["जन", "फ़र", "मार्च", "अप्रै", "मई", "जून", "जुला", "अग", "सित", "अक्टू", "नव", "दिस"];
  // engine notes are Hinglish ("Jupiter ki 7th bhava par drishti"); the printed report says them in Hindi
  var YN = { Gajakesari: "गजकेसरी", Shakata: "शकट", Sunapha: "सुनफा", Anapha: "अनफा", Durudhara: "दुरुधरा", Kemadruma: "केमद्रुम", Amala: "अमला", Budhaditya: "बुधादित्य", Ruchaka: "रुचक (पंच महापुरुष)", Bhadra: "भद्र (पंच महापुरुष)", Hamsa: "हंस (पंच महापुरुष)", Malavya: "मालव्य (पंच महापुरुष)", Shasha: "शश (पंच महापुरुष)",
    "Raja yoga (kendra–trikona)": "राजयोग (केंद्र–त्रिकोण)", "Dhana yoga": "धन योग", "Harsha (viparita)": "हर्ष (विपरीत राजयोग)", "Sarala (viparita)": "सरल (विपरीत राजयोग)", "Vimala (viparita)": "विमल (विपरीत राजयोग)", Saraswati: "सरस्वती", "Guru–Chandal": "गुरु–चांडाल", Manglik: "मांगलिक", "Kaal Sarp": "कालसर्प", "Shakata (Nabhasa, BPHS)": "शकट (नाभस, BPHS)" };
  function yname(n) { var m = /^Neecha (\w+)$/.exec(n); return m ? "नीच " + GR[m[1]] : YN[n] || n; }
  var DW = { uchcha: "उच्च", neecha: "नीच", swa: "स्वराशि", moolatrikona: "मूलत्रिकोण", other: "सामान्य" };
  function hi(t) {
    return String(t || "")
      .replace(/(\d+)(?:st|nd|rd|th) lord (\w+) (\d+)(?:st|nd|rd|th) mein/g, "भाव $1 का स्वामी $2 भाव $3 में")
      .replace(/(\d+)(?:st|nd|rd|th) lord (\w+) in (\d+)/g, "भाव $1 का स्वामी $2 भाव $3 में")
      .replace(/(\d+)(?:st|nd|rd|th) lord (\w+) (uchcha|neecha|swa|moolatrikona)/g, function (m, h, g, d) { return "भाव " + h + " का स्वामी " + g + " " + DW[d]; })
      .replace(/(\d+)(?:st|nd|rd|th) lord par Guru/g, "भाव $1 के स्वामी पर गुरु की दृष्टि/युति")
      .replace(/ ki (\d+)(?:st|nd|rd|th) bhava par drishti/g, " की दृष्टि भाव $1 पर")
      .replace(/ (\d+)(?:st|nd|rd|th) bhava mein/g, " भाव $1 में")
      .replace(/karak (\w+) (\d+)(?:st|nd|rd|th) mein/g, "कारक $1 भाव $2 में")
      .replace(/(\w+) (uchcha|neecha|swa|moolatrikona|other) in (\d+)/g, function (m, g, d, h) { return g + " " + DW[d] + ", भाव " + h + " में"; })
      .replace(/(\w+) (D\d+) mein (uchcha|neecha|swa|moolatrikona)/g, function (m, g, v, d) { return g + " " + v + " में " + DW[d]; })
      .replace(/karak (\w+) (uchcha|neecha|swa|moolatrikona)/g, function (m, g, d) { return "कारक " + g + " " + DW[d]; })
      .replace(/(\w+) neech in (\d+)/g, "$1 नीच, भाव $2 में")
      .replace(/(\d+)(?:st|nd|rd|th)/g, "$1")
      .replace(/\bkarak\b/g, "कारक").replace(/ ke saath /g, " के साथ ").replace(/ par Guru/g, " पर गुरु की दृष्टि/युति")
      .replace(/\blagna se\b/g, "लग्न से").replace(/\bChandra se\b/g, "चंद्र से").replace(/\bShukra se\b/g, "शुक्र से").replace(/ se /g, " से ")
      .replace(/\bGuru ki drishti\/yuti\b/g, "गुरु की दृष्टि/युति").replace(/\bMangal swarashi\/uchcha\b/g, "मंगल स्वराशि/उच्च")
      .replace(/\(yogakaraka\)/g, "(योगकारक)").replace(/\bChandra\b/g, "चंद्र").replace(/\bGuru\b/g, "गुरु")
      .replace(/\b(Sun|Moon|Mars|Mercury|Jupiter|Venus|Saturn|Rahu|Ketu)\b/g, function (m) { return GR[m]; })
      .replace(/\bmein\b/g, "में");
  }
  // join windows of the same dasha that touch or nearly touch (transit sign changes split them)
  function mergeWins(ws) {
    var by = ws.slice().sort(function (a, b) { return a.start - b.start; }), out = [];
    by.forEach(function (w) { var l = out[out.length - 1]; if (l && l.dasha === w.dasha && w.start - l.end <= 60 * 864e5) { if (w.end > l.end) l.end = w.end; l.adSignificant = l.adSignificant || w.adSignificant; } else out.push({ dasha: w.dasha, start: w.start, end: w.end, adSignificant: w.adSignificant }); });
    return out.sort(function (a, b) { return b.adSignificant - a.adSignificant || a.start - b.start; });
  }
  var ym = function (d) { d = new Date(d); return MON[d.getUTCMonth()] + " " + d.getUTCFullYear(); };
  var Y = 365.25 * 864e5;

  // ---------- loading ----------
  function script(src) {
    return new Promise(function (ok, no) {
      if (document.querySelector('script[data-src="' + src + '"]')) return ok();
      var s = document.createElement("script"); s.src = src; s.async = false; s.setAttribute("data-src", src);
      s.onload = ok; s.onerror = function () { no(new Error("load " + src)); }; document.head.appendChild(s);
    });
  }
  function ready() {
    var list = [[function () { return window.Astronomy; }, "astronomy.min.js?v=1"], [function () { return window.BirthChartCalculator; }, "birth-chart-calculator.js?v=4"],
      [function () { return window.JTKP; }, "kp-engine.js?v=4"], [function () { return window.JTE; }, "jt-engine.js?v=11"]];
    return list.reduce(function (p, x) { return p.then(function () { return x[0]() ? null : script(x[1]); }); }, Promise.resolve());
  }

  // ---------- North Indian chart ----------
  var HC = [null, [200, 112], [100, 50], [50, 100], [112, 200], [50, 300], [100, 350], [200, 288], [300, 350], [350, 300], [288, 200], [350, 100], [300, 50]];
  var NUM = [null, [200, 180], [100, 18], [18, 100], [180, 200], [18, 300], [100, 382], [200, 220], [300, 382], [382, 300], [220, 200], [382, 100], [300, 18]];
  function chartSvg(signOf, ascSign, title) {
    var byHouse = {}; Object.keys(signOf).forEach(function (g) { if (g === "Asc") return; var h = ((signOf[g] - ascSign + 12) % 12) + 1; (byHouse[h] = byHouse[h] || []).push(g); });
    var s = '<svg viewBox="0 0 400 400" role="img" aria-label="' + esc(title) + '"><rect x="2" y="2" width="396" height="396" fill="#FFFCF5" stroke="#7A1F1F" stroke-width="3"/>' +
      '<path d="M2 2L398 398M398 2L2 398M200 2L398 200L200 398L2 200Z" fill="none" stroke="#B8892B" stroke-width="2"/>';
    for (var h = 1; h <= 12; h++) {
      var sign = ((ascSign + h - 2) % 12) + 1;
      s += '<text x="' + NUM[h][0] + '" y="' + NUM[h][1] + '" class="n">' + sign + "</text>";
      var gs = byHouse[h] || [], c = HC[h];
      gs.forEach(function (g, i) {
        var row = Math.floor(i / 3), col = i % 3, n = Math.min(3, gs.length - row * 3);
        s += '<text x="' + (c[0] + (col - (n - 1) / 2) * 30) + '" y="' + (c[1] + row * 22 - (gs.length > 3 ? 8 : 0)) + '" class="g">' + GS[g] + "</text>";
      });
    }
    if (title) s += '<text x="200" y="208" class="t">' + esc(title) + "</text>";
    return s + "</svg>";
  }

  // ---------- report ----------
  function build(inp) {
    var E = window.JTE, utc = inp.utc, now = new Date();
    var c = E.buildChart(utc, inp.lat, inp.lng), G = c.grahas;
    var signs = {}; Object.keys(G).forEach(function (g) { signs[g] = G[g].sign; });
    var d9 = {}; Object.keys(G).forEach(function (g) { d9[g] = G[g].vargas.D9; });
    var mk = G.Moon.nakshatra;
    var out = [];

    // cover
    out.push('<section class="pg cover"><div class="om">ॐ</div><p class="brand">ज्योतिष तर्क</p><h1>जन्म कुंडली विश्लेषण</h1>' +
      '<p class="nm">' + esc(inp.name || "जातक") + "</p>" +
      '<p class="bd">' + esc(inp.dobText) + " · " + esc(inp.time || "समय नहीं दिया") + " · " + esc(inp.place) + "</p>" +
      '<div class="trio"><div><small>लग्न</small><b>' + RASHI[c.ascSign] + '</b></div><div><small>चंद्र राशि</small><b>' + RASHI[G.Moon.sign] + '</b></div><div><small>नक्षत्र</small><b>' + NK[mk.id] + " · " + mk.pada + "</b></div></div>" +
      '<p class="meth">लाहिड़ी अयनांश · पूर्ण-राशि भाव · विंशोत्तरी दशा · ग्रह-स्थिति Swiss Ephemeris से जाँची गई</p>' +
      (inp.time ? "" : '<p class="warn">जन्म-समय नहीं दिया गया — दोपहर 12:00 मानकर बनाई गई। लग्न, भाव और समय-अवधि पर भरोसा न करें।</p>') + "</section>");

    // charts + planets
    var rows = ["Asc"].concat(PL).map(function (g) {
      var x = G[g], fn = g === "Asc" ? null : E.functionalNature(c.ascSign, g), dg = g === "Asc" || g === "Rahu" || g === "Ketu" ? "—" : DIG[E.dignity(g, x.sign)];
      return "<tr><td>" + GR[g] + (x.retro && g !== "Rahu" && g !== "Ketu" ? " <i>(व)</i>" : "") + "</td><td>" + RASHI[x.sign] + "</td><td>" + Math.floor(x.deg) + "° " + Math.round((x.deg % 1) * 60) + "′</td><td>" + x.house + "</td><td>" + NK[x.nakshatra.id] + " " + x.nakshatra.pada + "</td><td>" + RASHI[x.vargas.D9] + "</td><td>" + dg + "</td><td>" + (fn ? NAT[fn.nature] || "" : "") + "</td></tr>";
    }).join("");
    out.push('<section class="pg"><h2>जन्म कुंडली</h2><div class="charts"><figure>' + chartSvg(signs, c.ascSign, "") + "<figcaption>लग्न कुंडली (D1)</figcaption></figure><figure>" + chartSvg(d9, G.Asc.vargas.D9, "") + "<figcaption>नवांश (D9)</figcaption></figure></div>" +
      '<table class="t"><thead><tr><th>ग्रह</th><th>राशि</th><th>अंश</th><th>भाव</th><th>नक्षत्र</th><th>नवांश</th><th>बल</th><th>इस लग्न के लिए</th></tr></thead><tbody>' + rows + "</tbody></table>" +
      '<p class="small">चर कारक: आत्मकारक ' + GR[c.karakas.AK] + ", अमात्यकारक " + GR[c.karakas.AmK] + ", दाराकारक " + GR[c.karakas.DK] + " (8-कारक पद्धति में दाराकारक " + GR[c.karakas8.DK] + ")। उपपद लग्न: " + RASHI[c.upapada] + "।</p></section>");

    // dasha
    var chain = E.runningAt(c.dasha, now);
    var md = c.dasha.map(function (m) { var st = E.periodStatus(m, now); return '<tr class="' + st + '"><td>' + GR[m.lord] + "</td><td>" + ym(m.start < utc ? utc : m.start) + "</td><td>" + ym(m.end) + "</td><td>" + ({ past: "बीत चुकी", running: "चल रही", upcoming: "आगे" })[st] + "</td></tr>"; }).join("");
    var cur = chain[0], ad = cur ? (cur.children || []).map(function (a) { var st = E.periodStatus(a, now); return '<tr class="' + st + '"><td>' + GR[cur.lord] + "–" + GR[a.lord] + "</td><td>" + ym(a.start) + "</td><td>" + ym(a.end) + "</td></tr>"; }).join("") : "";
    var sat = E.saturnCycles(G.Moon.sign, new Date(Math.max(+utc, now.getTime() - 12 * Y)), new Date(now.getTime() + 20 * Y)).filter(function (s) { return s.end > new Date(now.getTime() - 3 * Y); }).map(function (s) {
      return "<tr" + (s.start <= now && now < s.end ? ' class="running"' : "") + "><td>" + PHASE[s.phase] + "</td><td>" + RASHI[s.sign] + "</td><td>" + ym(s.start) + "</td><td>" + ym(s.end) + "</td></tr>";
    }).join("");
    out.push('<section class="pg"><h2>विंशोत्तरी दशा</h2><p>अभी: <b>' + chain.map(function (x) { return GR[x.lord]; }).join(" → ") + "</b>" + (cur ? " (महादशा " + ym(cur.start) + " से " + ym(cur.end) + " तक)" : "") + "</p>" +
      '<div class="two"><table class="t"><thead><tr><th>महादशा</th><th>से</th><th>तक</th><th></th></tr></thead><tbody>' + md + "</tbody></table>" +
      '<table class="t"><thead><tr><th>' + (cur ? GR[cur.lord] : "") + ' की अंतर्दशाएँ</th><th>से</th><th>तक</th></tr></thead><tbody>' + ad + "</tbody></table></div>" +
      '<h3>शनि: साढ़ेसाती और ढैया</h3><table class="t"><thead><tr><th>चरण</th><th>शनि राशि</th><th>से</th><th>तक</th></tr></thead><tbody>' + (sat || '<tr><td colspan="4">अगले 20 वर्षों में नहीं</td></tr>') + "</tbody></table></section>");

    // yogas
    var ys = E.findYogas(c).filter(function (y) { return y.present; }).map(function (y) {
      var st = y.cancelled ? ["भंग", "low"] : y.cancelledLenient ? ["विवादित — केवल उदार मत से भंग", "mid"] : y.cancelledModern ? ["विवादित — आधुनिक मत से निरस्त", "mid"] : ["सक्रिय", "ok"];
      var ref = y.refs ? [(y.refs.bphs || []).length ? "BPHS पृ. " + y.refs.bphs.join(", ") : "", (y.refs.phaladeepika || []).length ? "फलदीपिका पृ. " + y.refs.phaladeepika.join(", ") : "", y.refs.status === "not-in-bphs" ? "BPHS में नहीं (बाद की परंपरा)" : ""].filter(Boolean).join(" · ") : esc(y.source === "Muhurta texts (varies by tradition)" ? "मुहूर्त ग्रंथ (परंपरा अनुसार भिन्न)" : y.source || "");
      return '<tr><td><b>' + esc(yname(y.name)) + "</b>" + (y.detail ? '<br><small>' + esc(hi(y.detail)) + "</small>" : "") + (y.parihar && y.parihar.length ? '<br><small>परिहार: ' + esc(hi(y.parihar.join(", "))) + "</small>" : "") + '</td><td><span class="pill ' + st[1] + '">' + st[0] + "</span></td><td><small>" + ref + "</small></td></tr>";
    }).join("");
    var sav = E.savByHouse(E.ashtakavarga(signs).sav, c.ascSign).slice(1);
    var bars = sav.map(function (v, i) { return '<div class="bar"><i style="height:' + Math.round((v / 45) * 100) + '%" class="' + (v >= 28 ? "ok" : v < 25 ? "low" : "mid") + '"></i><b>' + v + "</b><small>" + (i + 1) + "</small></div>"; }).join("");
    out.push('<section class="pg"><h2>योग — ग्रंथ के प्रमाण सहित</h2><p class="small">हर योग के साथ उसका भंग (रद्द होना) भी जाँचा गया है। "विवादित" का अर्थ है कि ग्रंथों में मत अलग हैं।</p>' +
      '<table class="t"><thead><tr><th>योग</th><th>स्थिति</th><th>स्रोत</th></tr></thead><tbody>' + ys + "</tbody></table>" +
      '<h3>सर्वाष्टकवर्ग (भाव 1–12)</h3><div class="bars">' + bars + '</div><p class="small">28 या अधिक: उस भाव के विषय में सहज सहयोग; 25 से कम: अधिक प्रयास। कुल 337।</p></section>');

    // life areas
    var to = new Date(now.getTime() + 15 * Y);
    var facts = E.buildContext(c, { now: now, gender: inp.gender, compact: true }).facts;
    var areas = AREA_ORDER.map(function (k) {
      var a = E.analyzeArea(c, k, { gender: inp.gender }), v = VERD[a.verdict.label] || [a.verdict.label, "mid"];
      var top = a.factors.slice().sort(function (p, q) { return Math.abs(q.score) - Math.abs(p.score); }).slice(0, 4);
      var w = mergeWins(E.timingWindows(c, k, now, to, { gender: inp.gender })).slice(0, 3);
      return '<div class="area" data-area="' + k + '"><h3>' + a.label + ' <span class="pill ' + v[1] + '">' + v[0] + "</span></h3>" +
        '<ul class="f">' + top.map(function (f) { return '<li class="' + (f.score > 0 ? "p" : "n") + '">' + esc(hi(f.what)) + "</li>"; }).join("") + "</ul>" +
        '<p class="when"><b>संभावित अनुकूल अवधि (अगले 15 वर्ष):</b> ' + (w.length ? w.map(function (x) { return esc(x.dasha.replace(/[A-Za-z]+/g, function (p) { return GR[p] || p; })) + " · " + (ym(x.start) === ym(x.end) ? ym(x.start) : ym(x.start) + " – " + ym(x.end)); }).join("; ") : "इस अवधि में दशा और गुरु–शनि गोचर एक साथ स्पष्ट नहीं मिलते") + "</p>" +
        '<div class="ai" hidden></div></div>';
    }).join("");
    out.push('<section class="pg"><h2>जीवन के क्षेत्र</h2><p class="small">हर क्षेत्र को चार दृष्टियों से देखा गया है — लग्न से, चंद्र से, कारक ग्रह से और संबंधित वर्ग कुंडली से। तीन या अधिक दृष्टियाँ साथ दें तो "दृढ़ शुभ"। अवधि = दशा और गुरु–शनि के दोहरे गोचर का मेल; यह संभावना है, निश्चित तिथि नहीं।</p>' + areas + "</section>");

    // chara dasha
    var cd = E.charaDasha(c), cdNow = cd.filter(function (m) { return m.end > now; }).slice(0, 4).map(function (m) { return "<tr" + (m.start <= now ? ' class="running"' : "") + "><td>" + RASHI[m.sign] + "</td><td>" + m.years + " वर्ष</td><td>" + ym(m.start) + "</td><td>" + ym(m.end) + "</td></tr>"; }).join("");
    var warn = {}; c.warnings.forEach(function (w) { (warn[w.graha] = warn[w.graha] || []).push(w.varga); });
    var wl = Object.keys(warn).map(function (g) { return "<li>" + GR[g] + ": " + warn[g].join(", ") + "</li>"; }).join("");
    out.push('<section class="pg"><h2>जैमिनी चर दशा</h2><p class="small">के.एन. राव की पद्धति (Predicting through Jaimini\'s Chara Dasha) से। विंशोत्तरी के साथ दूसरी राय के रूप में।</p>' +
      '<table class="t"><thead><tr><th>राशि दशा</th><th>अवधि</th><th>से</th><th>तक</th></tr></thead><tbody>' + cdNow + "</tbody></table>" +
      '<h2>सावधानियाँ और पद्धति</h2>' + (wl ? '<p>इन वर्ग कुंडलियों में ग्रह राशि-सीमा के बहुत पास हैं; जन्म-समय में थोड़े अंतर से ये बदल सकते हैं, इसलिए इन पर पक्का निष्कर्ष नहीं दिया गया:</p><ul class="small">' + wl + "</ul>" : "<p>कोई ग्रह किसी वर्ग-सीमा के बहुत पास नहीं है।</p>") +
      '<p class="small">गणना: लाहिड़ी अयनांश, पूर्ण-राशि भाव, विंशोत्तरी दशा (365.25 दिन का वर्ष)। ग्रह-स्थिति Swiss Ephemeris से 302 परीक्षणों में जाँची गई; वर्ग कुंडलियाँ Jagannatha Hora से मिलाई गईं। योग-नियम बृहत् पराशर होरा शास्त्र और फलदीपिका से; चर दशा के.एन. राव से। समय-अवधियों को 34 प्रसिद्ध कुंडलियों की वास्तविक घटनाओं पर परखा गया है — विवाह के लिए ये संयोग से कुछ बेहतर हैं, नौकरी व विदेश के लिए अभी केवल संकेत मात्र।</p>' +
      '<p class="disc">ज्योतिष मार्गदर्शन है, गारंटी नहीं। स्वास्थ्य, कानून या धन के बड़े निर्णय के लिए उस क्षेत्र के विशेषज्ञ से सलाह लें। — ज्योतिष तर्क, jyotishtark.in</p></section>');

    return { html: out.join(""), facts: facts };
  }

  // ---------- AI paragraphs ----------
  var AREA_Q = { career: "करियर और कार्यक्षेत्र", vivah: "विवाह और जीवनसाथी", dhan: "धन", shiksha: "शिक्षा", prem: "प्रेम संबंध", santan: "संतान", videsh: "विदेश" };
  function sid() { try { var x = localStorage.getItem("jt-ai-sid"); if (!x) { x = Math.random().toString(36).slice(2, 12) + Date.now().toString(36); localStorage.setItem("jt-ai-sid", x); } return x; } catch (e) { return "anon"; } }
  function aiFor(area, chartIn) {
    var E = window.JTE, c = E.buildChart(chartIn.utc, chartIn.lat, chartIn.lng);
    var facts = E.buildContext(c, { question: AREA_Q[area] + " " + area, gender: chartIn.gender, compact: true, areasIfNone: false, maxAreas: 1 }).facts;
    var ctx = "CHART FACTS (Jyotish Tark engine — Lahiri, whole-sign, Vimshottari; cite the id like [F12] after each claim you take from here):\n" + facts.map(function (x) { return "[" + x.id + "] " + x.text; }).join("\n");
    var q = "इस कुंडली के " + AREA_Q[area] + " पर रिपोर्ट का एक अनुच्छेद लिखिए।";
    return fetch(API, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ action: "ai", mode: "report", q: q, hist: [], ctx: ctx, lang: "hi", page: "engine-report.html", sid: sid() }) })
      .then(function (r) { return r.json(); }).then(function (j) {
        if (!j || !j.ok) throw new Error((j && j.error) || "no answer");
        var ids = {}; facts.forEach(function (f) { ids[f.id] = 1; });
        var cites = j.text.match(/F\d+/g) || [], bad = cites.filter(function (x) { return !ids[x]; });
        return { text: j.text.replace(/\s*\[(?:F\d+[\s,;–-]*)+\]/g, "").trim(), cited: cites.length, bad: bad.length };
      });
  }

  // ---------- form ----------
  function init() {
    var f = $("#er-form"), out = $("#er-out"), err = $("#er-err"), inp = f.p, pl = $("#er-pl"), items = [];
    ready().catch(function () { err.textContent = "गणना की फ़ाइलें लोड नहीं हुईं — इंटरनेट जाँचकर पेज फिर खोलें।"; });
    inp.addEventListener("input", function () {
      delete inp.dataset.lat; var q = inp.value.trim();
      ready().then(function () { items = q.length >= 2 ? window.BirthChartCalculator.searchPlaces(q, 6) : []; pl.innerHTML = items.map(function (x, i) { return '<li data-i="' + i + '">' + esc(x.label) + "</li>"; }).join(""); pl.hidden = !items.length; });
    });
    pl.addEventListener("mousedown", function (e) { var li = e.target.closest("li"); if (!li) return; e.preventDefault(); var x = items[+li.dataset.i]; inp.value = x.label; inp.dataset.lat = x.lat; inp.dataset.lng = x.lng; pl.hidden = true; });
    f.addEventListener("submit", function (e) {
      e.preventDefault(); err.textContent = "";
      if (!f.d.value) { err.textContent = "जन्म तिथि भरें।"; return; }
      if (!inp.dataset.lat) { err.textContent = "जन्म स्थान सूची से चुनें।"; inp.focus(); return; }
      ready().then(function () {
        var o = { dob: f.d.value, time: f.t.value || "12:00", lat: +inp.dataset.lat, lng: +inp.dataset.lng, place: inp.value };
        var k = window.JTKP.compute(Object.assign({ ayanamsa: "lahiri" }, o));
        var d = new Date(f.d.value + "T00:00:00Z");
        var chartIn = { utc: new Date(k.birthUTC), lat: o.lat, lng: o.lng, gender: f.g.value || undefined, name: f.n.value.trim(), dobText: d.getUTCDate() + " " + MON[d.getUTCMonth()] + " " + d.getUTCFullYear(), time: f.t.value, place: inp.value };
        var r = build(chartIn);
        out.innerHTML = r.html; out.hidden = false; $("#er-tools").hidden = false;
        out.__chart = chartIn;
        out.scrollIntoView({ behavior: "smooth" });
      }).catch(function (x) { err.textContent = "रिपोर्ट नहीं बन सकी: " + (x && x.message || x); });
    });
    $("#er-print").addEventListener("click", function () { window.print(); });
    $("#er-ai").addEventListener("click", function () {
      var btn = this, chartIn = out.__chart; if (!chartIn) return;
      btn.disabled = true; btn.textContent = "AI व्याख्या लिख रहा है…";
      var boxes = Array.prototype.slice.call(out.querySelectorAll(".area"));
      boxes.reduce(function (p, box) {
        return p.then(function () {
          var el = box.querySelector(".ai"); el.hidden = false; el.innerHTML = '<p class="small">लिखा जा रहा है…</p>';
          return aiFor(box.getAttribute("data-area"), chartIn).then(function (r) {
            el.innerHTML = r.text.split(/\n+/).filter(Boolean).map(function (t) { return "<p>" + esc(t).replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>") + "</p>"; }).join("") + (r.bad ? '<p class="small warn">कुछ बातों का आधार नहीं मिला — इस अनुच्छेद को ज्योतिषी से जँचवाएँ।</p>' : "");
          }).catch(function (x) { el.innerHTML = '<p class="small warn">AI उत्तर नहीं मिला (' + esc(x.message) + ")। बाकी रिपोर्ट पूरी है।</p>"; });
        });
      }, Promise.resolve()).then(function () { btn.textContent = "✓ AI व्याख्या जुड़ गई"; });
    });
  }
  window.JTER = { build: build, chartSvg: chartSvg, aiFor: aiFor, hi: hi };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
