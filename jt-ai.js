/* ==========================================================================
   Jyotish Tark — AI helper (chat). Loaded only when a visitor opens it.
   The question goes to our Apps Script, which asks Google Gemini with the site's facts and rules.
   Facts the browser works out itself go with it: today's / tomorrow's panchang (Lucknow),
   upcoming festivals, and — only if the visitor adds it — a summary of their own chart
   (no name, no birth details are sent; only the computed summary).
   ========================================================================== */
(function () {
  "use strict";
  if (window.JTAI) return;
  var API = "https://script.google.com/macros/s/AKfycbw1dACJE9HKwOxwmsMlTJQWP3mQ2BsoIXme2FpHO1WnWut2O3_4slsNQkM1RlKCfgNr/exec";
    var EN = (document.documentElement.getAttribute("lang") || "").toLowerCase() === "en";
  var BN = (document.documentElement.getAttribute("lang") || "").toLowerCase() === "bn", BNX = window.JT_BN || {};   // Bengali pages (/bn/): words from jt-bn.js
  var T = function (h, e, b) { return BN ? (b || BNX[e] || (window.JT_BNT && window.JT_BNT(e)) || e) : EN ? e : h; };
  var LANG = BN ? "bn" : EN ? "en" : "hi";
  var ROOT = (window.JT_EN && window.JT_EN.root) || location.pathname.replace(/(\/en|\/bn)?\/[^\/]*$/, "/");
  var BASE = (function () {
    var s = document.querySelector('script[src*="jt-ai.js"]') || document.querySelector('script[src*="jt-site.js"]');
    try { return new URL(".", s.src).href; } catch (e) { return location.origin + ROOT; }
  })();

  // ---------- state (this tab only; the chart summary stays in this browser) ----------
  function load(k, d) { try { var v = JSON.parse(sessionStorage.getItem(k) || "null"); return v == null ? d : v; } catch (e) { return d; } }
  function save(k, v) { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private mode */ } }
  var S = load("jt-ai", { hist: [], chart: null });
  var OWNER = (function () { try { var k = new URLSearchParams(location.search).get("jtowner"); if (k === "off") localStorage.removeItem("jt-owner"); else if (k) localStorage.setItem("jt-owner", k.slice(0, 80)); return localStorage.getItem("jt-owner") || ""; } catch (e) { return ""; } })();
  var TEST = (function () { try { return localStorage.getItem("jt-test") || undefined; } catch (e) { return undefined; } })();   // our own test runs, marked in the log
  var SID = (function () { try { var x = localStorage.getItem("jt-ai-sid"); if (!x) { x = Math.random().toString(36).slice(2, 12) + Date.now().toString(36); localStorage.setItem("jt-ai-sid", x); } return x; } catch (e) { return "anon"; } })();
  function persist() { S.hist = S.hist.slice(-20); save("jt-ai", S); }

  // ---------- helpers ----------
  function esc(t) { return String(t == null ? "" : t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function href(u) {
    u = String(u || "").trim();
    if (/^https:\/\/wa\.me\/\d+/.test(u)) return u;
    if (/^https:\/\/jyotishtark\.in\//.test(u)) u = u.replace("https://jyotishtark.in/", "");
    u = u.replace(/^\/+/, "").replace(/^en\//, "");
    if (!/^[a-z0-9-]+\.html(#[a-z0-9-]+)?$/i.test(u)) return "";
    return ROOT + u; // on English pages jt-site.js sends the click to the English copy when there is one
  }
  function md(t) {
    var lines = esc(t).split(/\n/), out = [], list = false;
    lines.forEach(function (l) {
      l = l.replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>").replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, function (m, a, u) {
        var h = href(u.replace(/&amp;/g, "&")); return h ? '<a href="' + esc(h) + '"' + (/^https:/.test(h) ? ' target="_blank" rel="noopener"' : "") + ">" + a + "</a>" : a;
      });
      var b = l.match(/^\s*(?:[-*•]|\d+[.)])\s+(.*)$/);
      if (b) { if (!list) { out.push("<ul>"); list = true; } out.push("<li>" + b[1] + "</li>"); return; }
      if (list) { out.push("</ul>"); list = false; }
      if (l.trim()) out.push("<p>" + l + "</p>");
    });
    if (list) out.push("</ul>");
    return out.join("");
  }
  function script(src) {
    return new Promise(function (ok, no) {
      var f = src.split("?")[0];
      if (document.querySelector('script[src*="' + f + '"][data-done]') ) return ok();
      var s = document.createElement("script"); s.src = BASE + src; s.async = false;
      s.onload = function () { s.setAttribute("data-done", "1"); ok(); }; s.onerror = function () { no(new Error("load " + f)); };
      document.head.appendChild(s);
    });
  }
  function need(list) { return list.reduce(function (p, x) { return p.then(function () { return x[0]() ? null : script(x[1]); }); }, Promise.resolve()); }
  var astro = [function () { return window.Astronomy; }, "astronomy.min.js?v=1"];
  function panchangReady() { return need([astro, [function () { return window.JTP; }, "panchang-engine.js?v=7"]]); }
  function chartReady() {
    return need([astro, [function () { return window.BirthChartCalculator; }, "birth-chart-calculator.js?v=3"],
      [function () { return window.JTKP; }, "kp-engine.js?v=4"], [function () { return window.JTKPX; }, "kp-extra.js?v=3"], [function () { return window.JTCalc; }, "jt-calc.js?v=7"]]);
  }
  // Jyotish Tark engine (jt-engine.js, built from the jyotish-tark-engine repo): yogas with cancellations and
  // book references, ashtakavarga, life-area verdicts and likely periods. Facts carry ids [F1]… that the AI cites.
  function engineReady() { return need([astro, [function () { return window.JTE; }, "jt-engine.js?v=6"]]); }
  var lastFacts = null;
  // Numerology (Chaldean name number; mulank = day, bhagyank = whole date)
  var CHAL = { A: 1, I: 1, J: 1, Q: 1, Y: 1, B: 2, K: 2, R: 2, C: 3, G: 3, L: 3, S: 3, D: 4, M: 4, T: 4, E: 5, H: 5, N: 5, X: 5, U: 6, V: 6, W: 6, O: 7, Z: 7, F: 8, P: 8 };
  function red(n) { while (n > 9) n = String(n).split("").reduce(function (a, b) { return a + +b; }, 0); return n; }
  function numerology(name, dob) {
    var d = String(dob || "").split("-"); if (d.length !== 3) return "";
    var mul = red(+d[2]), bh = red(d.join("").split("").reduce(function (a, b) { return a + +b; }, 0));
    var nm = String(name || "").toUpperCase().replace(/[^A-Z]/g, ""), nn = nm ? red(nm.split("").reduce(function (a, c) { return a + (CHAL[c] || 0); }, 0)) : 0;
    return "अंक ज्योतिष: मूलांक " + mul + ", भाग्यांक " + bh + (nn ? ", नामांक " + nn + " (कैल्डियन, नाम " + nm.slice(0, 20) + ")" : "") + "; मूलांक का स्वामी " + ["", "सूर्य", "चंद्र", "गुरु", "राहु", "बुध", "शुक्र", "केतु", "शनि", "मंगल"][mul];
  }
  var NUM_RX = /numerolog|अंक ज्योतिष|मूलांक|भाग्यांक|नामांक|mulank|bhagyank|lucky number|name number|नाम का अंक|शुभ अंक/i;
  var MUH_RX = /muhurat|मुहूर्त|muhurt|shubh (din|samay|tithi|date)|शुभ (दिन|समय|तिथि|तारीख)|kab (karen|kare|kharid|le)|griha pravesh|गृह प्रवेश|naya ghar|नया घर|gadi|गाड़ी|vahan|वाहन|car|bike|dukaan|दुकान|shop|opening|उद्घाटन|mundan|मुंडन|namkaran|नामकरण|shaadi ki date|विवाह मुहूर्त|vivah muhurat/i;
  function muhKind(q) {
    if (/griha|गृह|naya ghar|नया घर|house ?warming/i.test(q)) return "griha";
    if (/gadi|गाड़ी|vahan|वाहन|car|bike|scooty|vehicle/i.test(q)) return "vahan";
    if (/dukaan|दुकान|shop|opening|उद्घाटन|business shuru|व्यापार शुरू/i.test(q)) return "dukaan";
    if (/mundan|मुंडन/i.test(q)) return "mundan";
    if (/namkaran|नामकरण|naming/i.test(q)) return "namkaran";
    if (/shaadi|शादी|vivah|विवाह|marriage|wedding/i.test(q)) return "vivah";
    return "";
  }
  var DAYN = ["रविवार", "सोमवार", "मंगलवार", "बुधवार", "गुरुवार", "शुक्रवार", "शनिवार"];
  function ist(t, withTime) { var d = new Date(t + 5.5 * 36e5); return d.getUTCDate() + " " + MON[d.getUTCMonth()].slice(0, 3) + " " + d.getUTCFullYear() + " (" + DAYN[d.getUTCDay()] + ")" + (withTime ? " " + String(d.getUTCHours()).padStart(2, "0") + ":" + String(d.getUTCMinutes()).padStart(2, "0") : ""); }
  function hm(t) { var d = new Date(t + 5.5 * 36e5); return String(d.getUTCHours()).padStart(2, "0") + ":" + String(d.getUTCMinutes()).padStart(2, "0"); }
  function locNow() { try { var c = window.JTLOC && window.JTLOC.get(); if (c && isFinite(c.lat)) return { lat: +c.lat, lng: +c.lng, name: c.hi || c.en || "" }; } catch (e) { /* */ } return { lat: 26.8467, lng: 80.9462, name: "लखनऊ" }; }
  function muhurtFacts(q, ch, add) {
    var kind = muhKind(q); if (!kind) { add("मुहूर्त: प्रश्न से काम का प्रकार साफ़ नहीं — पूछें कि किस काम का मुहूर्त चाहिए (गृह प्रवेश, वाहन, दुकान, मुंडन, नामकरण, विवाह)।"); return Promise.resolve(); }
    var loc = S.chart && S.chart.eng ? { lat: +S.chart.eng.lat, lng: +S.chart.eng.lng, name: S.chart.det.place || "" } : locNow();
    if (kind === "vivah") return script("vivah-muhurat-2027-data.js?v=1").then(function () {
      var now = Date.now(), days = ((window.JT_VIVAH_MUHURAT || {})[2027] || []).filter(function (d) { return d.r > now; }).slice(0, 8);
      add(days.length ? "विवाह मुहूर्त 2027 (लखनऊ पंचांग, सामान्य): " + days.map(function (d) { return ist(d.r); }).join(", ") + " — व्यक्तिगत मिलान (तारा/चंद्र बल) के लिए [व्यक्तिगत मुहूर्त](vyaktigat-muhurat.html) या [विवाह मुहूर्त 2027](vivah-muhurat-2027.html)" : "विवाह मुहूर्त: आगे की तिथियाँ [विवाह मुहूर्त 2027](vivah-muhurat-2027.html) पेज पर।");
    });
    return script("jt-muhurat.js?v=1").then(function () {
      var M = window.JTMuhurat, from = Date.now(), to = from + 75 * 864e5, days = M.scan(kind, from, to, loc);
      var people = [];
      if (ch) people.push({ name: "जातक", nak: ch.grahas.Moon.nakshatra.id, sign: ch.grahas.Moon.sign, lagna: S.chart.eng.noTime ? 0 : ch.ascSign });
      var good = (people.length ? M.personal(kind, days, people, loc) : M.personal(kind, days, [], loc)).sort(function (a, b) { return b.score - a.score || a.rise - b.rise; }).slice(0, 5).sort(function (a, b) { return a.rise - b.rise; });
      var KN = { griha: "गृह प्रवेश", vahan: "वाहन ख़रीद", dukaan: "दुकान/व्यापार आरंभ", mundan: "मुंडन", namkaran: "नामकरण" }[kind];
      add(good.length ? KN + " के शुभ मुहूर्त (अगले 75 दिन, " + (loc.name || "आपके शहर") + " के अनुसार" + (people.length ? ", जातक के तारा व चंद्र बल सहित" : "") + "): " + good.map(function (d) { var sl = d.slots[0]; return ist(d.rise) + " " + hm(sl.s) + "–" + hm(sl.e); }).join("; ") + " — राहु काल हटाकर" : KN + ": अगले 75 दिनों में शास्त्रीय शर्तों वाला कोई अच्छा मुहूर्त नहीं मिला (खरमास/चातुर्मास/अस्त हो सकते हैं) — [व्यक्तिगत मुहूर्त](vyaktigat-muhurat.html) में आगे की तिथियाँ देखें।");
    }).catch(function () { add("मुहूर्त की गणना अभी नहीं हो सकी — [शुभ मुहूर्त 2027](shubh-muhurat-2027.html) देखें।"); });
  }
  var lastFacts = null;
  // ---------- the chart sheet: every conjunction, aspect and yoga with its exact reason ----------
  // The AI may say only what is written here (no invented "mutual aspect" or "yuti"). Houses are whole-sign from the lagna.
  var SGN = ["", "Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo", "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces"];
  var GR = ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn", "Rahu", "Ketu"];
  var DR = { Mars: [4, 7, 8], Jupiter: [5, 7, 9], Saturn: [3, 7, 10], Rahu: [5, 7, 9], Ketu: [5, 7, 9] };
  function oth(n) { return n + (n % 100 >= 11 && n % 100 <= 13 ? "th" : ["th", "st", "nd", "rd"][n % 10] || "th"); }
  // traditional nature of the Moon's nakshatra and of the lagna lord's house, in our own words: used for the personality insight
  var NAKN = ["quick to start and quick to help; impatient with waiting", "carries heavy responsibility without complaining; strong likes and dislikes", "sharp, exacting, blunt when something is half-done; protective underneath", "loves beauty and comfort, wins people by charm, dislikes being hurried", "always searching for the next thing; curious, restless, asks many questions", "learns through storms; intense, sharp mind, rebuilds after setbacks", "bounces back every time; generous, returns to old places and people", "the dependable one others lean on; feeds, teaches, looks after", "reads people very fast; private, strategic, slow to trust", "proud of roots and family name; wants respect, gives it to elders", "enjoys life, company and creativity; puts off dull work", "keeps promises; a loyal friend who is hard to bend on principle", "skilled hands, witty, solves practical problems; worries over small details", "an eye for design; wants work to look excellent; dislikes the ordinary", "needs freedom; adapts and trades well; struggles with strict bosses", "fixed on a goal until it is won; competitive, jealous of time", "devoted friend, does well away from the birthplace, keeps groups together", "takes charge early in life; protective, carries worries alone", "goes to the root of everything; cannot accept a surface answer", "hard to defeat in argument; confident, persuasive, stubborn about being right", "slow, steady winner; responsible, finishes with integrity", "a listener who learns by hearing; remembers what people said years ago", "rhythm, drive, ambition; good with money and teams, hates losing", "independent, researches alone, heals or fixes things; keeps secrets", "idealist with two moods; intense beliefs, sudden changes of heart", "deep, patient, controls anger well; wise advice in few words", "soft towards anyone lost or in need; imaginative; stays till the very end of a journey, sometimes gives too much"];
  var LLH = ["lives by own decisions; self-made", "family, money and speech matter most; earns respect through words", "effort, courage and communication; makes own luck, close to siblings or friends", "home, mother, land and inner peace drive decisions; private at heart", "ideas, teaching, creativity and children; needs to create something of own", "thrives on problems, competition and service; never without a task", "partners shape the life; grows through other people", "life moves by sudden turns; research, depth, hidden subjects", "luck through learning, teachers, faith and travel", "work is the identity; seen and judged by what is achieved", "networks, friends and gains; large ambitions", "works best behind the scenes, far from home, or for a cause; spends freely"];
  var MINDE = ["thinks fast and in big pictures, decides on conviction, bored by detail", "thinks practically, wants proof, slow to change a made-up mind", "thinks through talk and ideas, weighs many options, can over-analyse", "thinks through feeling and memory, senses what is not said, hard to be objective when hurt"];
  // VERDICTS: the conclusions that must be the same whoever speaks (any model, any expert): fixed here, never left to the AI
  function verdicts(E, ch, sg, asc, hs, AV, aspects, fromMoon) {
    var now = new Date(), to = new Date(+now + 12 * 365.25 * 864e5), out = [], MH = ["जनवरी", "फ़रवरी", "मार्च", "अप्रैल", "मई", "जून", "जुलाई", "अगस्त", "सितंबर", "अक्टूबर", "नवंबर", "दिसंबर"];
    var ist = function (d) { return new Date(+d + 330 * 6e4); }, my = function (d) { d = ist(d); return MH[d.getUTCMonth()] + " " + d.getUTCFullYear(); };
    var per = function (w) { var a = my(w.start), b = my(w.end); return a === b ? a : a + " से " + b; };
    [["lovetime", "prem"], ["marriagetime", "vivah"], ["income", "dhan"], ["careertime", "career"], ["studytime", "shiksha"], ["foreign", "videsh"]].forEach(function (x) {
      try {
        var w = E.clearWindows(ch, x[1], now, to, { max: 2 }); if (!w.length) return;
        var b = w.filter(function (v) { return v.best; })[0] || w[0], o = w.filter(function (v) { return v !== b && v.start > b.start; })[0];
        out.push(x[0] + ": सबसे अनुकूल समय " + per(b) + (o ? "; उसके बाद " + per(o) + " (अलग समय)" : ""));
      } catch (e) { /* one area less */ }
    });
    if (AV && !fromMoon) try {
      var L = function (h) { return E.SIGN_LORD[((asc + h - 2) % 12) + 1]; }, sv = function (h) { return AV.sav[((asc + h - 2) % 12) + 1]; }, bd = function (g) { return AV.bav[g][sg[g]] / 4; };
      var ln = function (a, b) { return a === b || sg[a] === sg[b] || aspects(a, b) || aspects(b, a); }, H = function (g) { return hs(sg[g]); }, l10 = L(10);
      if (sv(6) && sv(7)) {
        var job = sv(6) / 28 + bd("Saturn") + (ln(l10, L(6)) || ln(l10, "Saturn") ? 1 : 0) + (H("Saturn") === 10 || H("Saturn") === 6 ? 0.5 : 0) + (H("Sun") === 10 || H("Sun") === 4 ? 0.5 : 0);
        var biz = sv(7) / 28 + bd("Mercury") + (ln(l10, L(7)) || ln(l10, "Mercury") ? 1 : 0) + (GR.some(function (g) { return H(g) === 7 && (g === L(1) || (E.functionalNature(asc, g) || {}).nature === "yogakaraka"); }) ? 0.5 : 0) + (sv(3) + sv(11) > 58 ? 0.5 : 0);
        out.push("jobtype: " + (biz - job > 0.6 ? "अपना काम / बिज़नेस ज़्यादा अनुकूल; नौकरी सहारे के लिए" : job - biz > 0.6 ? "नौकरी ज़्यादा अनुकूल; बिज़नेस साथ में छोटे स्तर पर" : "दोनों का सहारा है: पहले नौकरी या पेशे का अनुभव, फिर अपना काम"));
      }
    } catch (e) { /* no job verdict */ }
    // yes/no matters are told from the calculation, never left to the writer
    try {
      var sm = String((S.chart && S.chart.sum) || ""), hm = function (t) { return t.replace(/\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*/g, function (x) { return { Jan: "जनवरी", Feb: "फ़रवरी", Mar: "मार्च", Apr: "अप्रैल", May: "मई", Jun: "जून", Jul: "जुलाई", Aug: "अगस्त", Sep: "सितंबर", Oct: "अक्टूबर", Nov: "नवंबर", Dec: "दिसंबर" }[x.slice(0, 3)]; }); };
      var s1 = sm.match(/^Shani sade sati: running now \((.+?) – (.+?)\)/m), s2 = sm.match(/^Shani sade sati: not now(?:; next (.+?) – (.+))?$/m), dy = sm.match(/^Shani dhaiya .*running till (.+)$/m), mg = sm.match(/^Mangal dosha: (no|partial\/mild|yes) \(Mars in house (\d+) from lagna[^;)]*(?:; (\d+) reducing)?/m);
      if (s1) out.push("sadesati: हाँ, साढ़ेसाती चल रही है, " + hm(s1[1]) + " से " + hm(s1[2]) + " तक");
      else if (s2) out.push("sadesati: नहीं, अभी साढ़ेसाती नहीं चल रही" + (dy ? "; हाँ, शनि की ढैया " + hm(dy[1]) + " तक है" : ", ढैया भी नहीं") + (s2[1] ? "; अगली साढ़ेसाती " + hm(s2[1]) + " से, जब शनि चंद्र राशि से ठीक पहले वाली राशि में आएँगे" : ""));
      if (mg && !fromMoon) out.push("manglik: " + (mg[1] === "no" ? "नहीं, कुंडली मांगलिक नहीं है" : mg[1] === "yes" ? "हाँ, कुंडली मांगलिक है" + (+mg[3] ? ", पर दोष कम करने वाले योग भी हैं" : "") : "हल्का मांगलिक प्रभाव है, पूरा दोष नहीं"));
    } catch (e) { /* no such verdict */ }
    // which field: planets in the 10th from lagna, Moon and Sun; where that house is empty, the navamsa lord of its lord (same rule as CAREER KEYS)
    if (AV) try {
      var FLD = { Sun: "प्रशासन, सरकारी सेवा या चिकित्सा", Moon: "लोगों से जुड़ा काम, सेवा, भोजन या यात्रा", Mars: "इंजीनियरिंग, ज़मीन-मकान, सुरक्षा सेवा या सर्जरी", Mercury: "लेखन, संचार, हिसाब-किताब, व्यापार या आईटी", Jupiter: "पढ़ाना, सलाह देना, क़ानून, वित्त या प्रबंधन", Venus: "कला, डिज़ाइन, मीडिया या सुंदरता से जुड़ा काम", Saturn: "बड़ी संस्था, उद्योग या धैर्य वाला लंबा काम" }, pt = {}, why = {}, GQ = { Sun: "अधिकार, ज़िम्मेदारी और लोगों की सेवा", Moon: "लोगों का मन समझना और देखभाल", Mars: "हिम्मत, तकनीक और तेज़ी", Mercury: "बोली, लिखाई, हिसाब और समझाना", Jupiter: "ज्ञान, सिखाना और सही सलाह देना", Venus: "कला, सुंदरता और लोगों को जोड़ना", Saturn: "मेहनत, नियम और लंबे समय का पक्का काम" }, GHN = { Sun: "सूर्य", Moon: "चंद्र", Mars: "मंगल", Mercury: "बुध", Jupiter: "गुरु", Venus: "शुक्र", Saturn: "शनि" };
      (fromMoon ? [[sg.Moon, 2], [sg.Sun, 1]] : [[asc, 2], [sg.Moon, 1.5], [sg.Sun, 0.8]]).forEach(function (r, ri) {
        var t = ((r[0] + 8) % 12) + 1, ins = GR.slice(0, 7).filter(function (g) { return sg[g] === t; });
        (ins.length ? ins : [E.SIGN_LORD[ch.grahas[E.SIGN_LORD[t]].vargas.D9]]).forEach(function (g) {
          pt[g] = (pt[g] || 0) + r[1];
          var nm = ["लग्न से", "चंद्र से", "सूर्य से"][(fromMoon ? 1 : 0) + ri]; (why[g] = why[g] || []).push(ins.length ? "काम के घर (" + nm + " दसवाँ) में " + GHN[g] + " ख़ुद बैठे हैं, इसलिए काम में " + GQ[g] + " आता है" : "काम के घर (" + nm + " दसवाँ) के मालिक " + GHN[E.SIGN_LORD[t]] + " पर " + GHN[g] + " का रंग चढ़ा है, इसलिए काम में " + GQ[g] + " आता है");
        });
      });
      var fl = Object.keys(pt).filter(function (g) { return FLD[g]; }).sort(function (a, b) { return pt[b] + AV.bav[b][sg[b]] / 8 - pt[a] - AV.bav[a][sg[a]] / 8; });
      if (fl.length) out.push("field: सबसे पहले " + FLD[fl[0]] + (fl[1] ? "; उसके बाद " + FLD[fl[1]] : ""));
      var GK = { Sun: "सूर्य को पुराने समय से औषधि (दवा, चिकित्सा) और राज-काज, दोनों का कारक माना गया है", Moon: "चंद्र को जल, अन्न और लोगों की देखभाल का कारक माना गया है", Mars: "मंगल को औज़ार, अग्नि, भूमि और चीर-फाड़ (सर्जरी) का कारक माना गया है", Mercury: "बुध को लेखन, गणित और व्यापार का कारक माना गया है", Jupiter: "गुरु को विद्या, सलाह और न्याय का कारक माना गया है", Venus: "शुक्र को कला, गहने और सुंदर चीज़ों का कारक माना गया है", Saturn: "शनि को श्रम, लोहा, उद्योग और बड़ी संस्थाओं का कारक माना गया है" };
      var fw = fl.slice(0, 2).map(function (g, i) { return (i ? "दूसरा: " : "पहला: ") + why[g][0] + "; " + GK[g]; });
      if (!fromMoon) {
        var t10 = ((asc + 8) % 12) + 1, DRW = { Mars: [4, 7, 8], Jupiter: [5, 7, 9], Saturn: [3, 7, 10] };
        ["Mars", "Jupiter", "Saturn", "Sun", "Mercury", "Venus", "Moon"].forEach(function (g) { if (fl.slice(0, 2).indexOf(g) < 0 && (DRW[g] || [7]).some(function (n) { return ((sg[g] + n - 2) % 12) + 1 === t10; })) fw.push("सहारा: काम के घर पर " + GHN[g] + " की सीधी नज़र है; " + GK[g]); });
      }
      out.push("fieldwhy: " + fw.join(" / ") + " (ये पारंपरिक नियम का संकेत है, पक्का फ़ैसला नहीं)");
    } catch (e) { /* no field verdict */ }
    if (AV) try {
      var DG = { uchcha: 2, moolatrikona: 1.5, swa: 1.5, neecha: -2 }, sc = GR.slice(0, 7).map(function (g) { var d = DG[E.dignity(g, sg[g])] || 0, n = ch.grahas[g].vargas && DG[E.dignity(g, ch.grahas[g].vargas.D9)] || 0; return { g: g, b: AV.bav[g][sg[g]], s: AV.bav[g][sg[g]] + d + n / 2 }; }).sort(function (a, b) { return b.s - a.s; });
      var own = GR.slice(0, 7).filter(function (g) { return DG[E.dignity(g, sg[g])] > 0; });
      out.push("strongest: " + sc[0].g + " (H" + hs(sg[sc[0].g]) + ", ashtakavarga " + sc[0].b + "/8" + (own.indexOf(sc[0].g) >= 0 ? ", own/exalted sign" : ", NOT in its own sign") + "), then " + sc[1].g + "; weakest " + sc[6].g + "; planets in own or exalted sign in the birth chart: " + (own.join(", ") || "none"));
    } catch (e) { /* no strength verdict */ }
    return out;
  }
  function chartSheet(E, ch, fromMoon) {
    var sg = {}, out = [], asc = ch.ascSign, hs = function (x) { return ((x - asc + 12) % 12) + 1; };
    GR.forEach(function (g) { sg[g] = ch.grahas[g].sign; });
    var ownTxt = function (g) { if (g === "Rahu" || g === "Ketu") return "no houses"; var h = E.housesOwned(asc, g); return "lord of H" + h.join("+H"); };
    var dig = function (g) { try { var d = E.dignity(g, sg[g]); return d && d !== "other" ? d : ""; } catch (e) { return ""; } };
    var aspects = function (a, b) { return (DR[a] || [7]).indexOf(((sg[b] - sg[a] + 12) % 12) + 1) >= 0; };
    var nth = function (a, b) { return ((sg[b] - sg[a] + 12) % 12) + 1; };
    out.push("CHART SHEET (whole-sign houses from the " + (fromMoon ? "MOON — birth time unknown, so the lagna is not used" : "lagna " + SGN[asc]) + "). Use ONLY what is written here for positions, conjunctions, aspects and yogas.");
    out.push("PLANETS: " + GR.map(function (g) { var x = ch.grahas[g]; return g + " in " + SGN[sg[g]] + " H" + hs(sg[g]) + " " + (x.deg != null ? (+x.deg).toFixed(0) + "°" : "") + (x.retro && g !== "Rahu" && g !== "Ketu" ? " retrograde" : "") + (dig(g) ? " " + dig(g) : "") + " (" + ownTxt(g) + ")"; }).join("; "));
    try {
      var mo = ch.grahas.Moon, ni = Math.floor(((sg.Moon - 1) * 30 + (+mo.deg || 0)) / (360 / 27)), ll = E.SIGN_LORD[asc];
      out.push("NATURE KEYS (traditional; use these for any personality insight — they belong to THIS chart): Moon's nakshatra — " + NAKN[ni] + (fromMoon ? "" : "; lagna lord " + ll + " in H" + hs(sg[ll]) + " — " + LLH[hs(sg[ll]) - 1]) + "; mind — Mercury in " + SGN[sg.Mercury] + ": " + MINDE[(sg.Mercury - 1) % 4]);
    } catch (e) { /* the rest of the sheet still stands */ }
    var conj = [], seen = {};
    GR.forEach(function (a) { if (seen[a]) return; var grp = GR.filter(function (b) { return sg[b] === sg[a]; }); grp.forEach(function (b) { seen[b] = 1; }); if (grp.length > 1) conj.push(grp.join(" + ") + " together in " + SGN[sg[a]] + " H" + hs(sg[a])); });
    out.push("CONJUNCTIONS (yuti = same sign; there are NO others): " + (conj.join("; ") || "none — no two planets share a sign"));
    out.push("ASPECTS (graha drishti, sign-based: every planet 7th; Mars also 4th & 8th; Jupiter 5th & 9th; Saturn 3rd & 10th; Rahu/Ketu 5th & 9th): " + GR.map(function (a) {
      return a + " → " + (DR[a] || [7]).map(function (n) { var t = ((sg[a] + n - 2) % 12) + 1, on = GR.filter(function (b) { return b !== a && sg[b] === t; }); return n + "th = H" + hs(t) + (on.length ? " (" + on.join(", ") + ")" : ""); }).join(", ");
    }).join("; "));
    // the same aspects read from the house side, so "which planets see my 10th house?" is looked up, never counted
    out.push("ASPECTS RECEIVED BY EACH HOUSE (only these; a house not listed with a planet does NOT get that planet's aspect): " + [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(function (h) {
      var by = []; GR.forEach(function (a) { (DR[a] || [7]).forEach(function (n) { var t = ((sg[a] + n - 2) % 12) + 1; if (hs(t) === h) by.push(a + " " + oth(n) + " from H" + hs(sg[a])); }); });
      return "H" + h + ": " + (by.join(", ") || "no aspect");
    }).join("; "));
    var mut = [], one = [];
    GR.forEach(function (a, i) { GR.forEach(function (b, j) { if (j <= i || sg[a] === sg[b]) return; var ab = aspects(a, b), ba = aspects(b, a);
      if (ab && ba) mut.push(a + " ⇄ " + b); else if (ab) one.push(a + " → " + b + " (" + a + "'s " + oth(nth(a, b)) + " aspect; " + b + " does NOT aspect " + a + ")"); else if (ba) one.push(b + " → " + a + " (" + b + "'s " + oth(nth(b, a)) + " aspect; " + a + " does NOT aspect " + b + ")"); }); });
    out.push("MUTUAL ASPECTS (both see each other): " + (mut.join("; ") || "none"));
    out.push("ONE-WAY ASPECTS between planets: " + (one.join("; ") || "none"));
    var ex = []; GR.slice(0, 7).forEach(function (a, i) { GR.slice(0, 7).forEach(function (b, j) { if (j > i && E.SIGN_LORD[sg[a]] === b && E.SIGN_LORD[sg[b]] === a) ex.push(a + " ⇄ " + b + " (sign exchange)"); }); });
    out.push("SIGN EXCHANGES (parivartan): " + (ex.join("; ") || "none"));
    function link(a, b) {
      if (sg[a] === sg[b]) return "conjunct in " + SGN[sg[a]];
      if (E.SIGN_LORD[sg[a]] === b && E.SIGN_LORD[sg[b]] === a) return "sign exchange";
      var ab = aspects(a, b), ba = aspects(b, a);
      if (ab && ba) return "mutual aspect";
      if (ab) return a + "'s " + oth(nth(a, b)) + " aspect falls on " + b + " (one-way)";
      if (ba) return b + "'s " + oth(nth(b, a)) + " aspect falls on " + a + " (one-way)";
      return "no direct link";
    }
    var yg = []; try { yg = E.findYogas(ch).filter(function (y) { return y.present && !y.cancelled; }); } catch (e) { yg = []; }
    out.push("YOGAS PRESENT (the only ones — never name any other yoga): " + (yg.map(function (y) {
      var pairs = String(y.detail || "").match(/(Sun|Moon|Mars|Mercury|Jupiter|Venus|Saturn|Rahu|Ketu)–(Sun|Moon|Mars|Mercury|Jupiter|Venus|Saturn|Rahu|Ketu)/g) || [];
      var why = pairs.map(function (pr) { var ab = pr.split("–"); return pr + ": " + ab[0] + " " + ownTxt(ab[0]) + ", " + ab[1] + " " + ownTxt(ab[1]) + "; link = " + link(ab[0], ab[1]); }).join(" | ");
      return y.name + (y.cancelledModern ? " (weak / cancelled by the modern view)" : "") + " — " + (why || y.detail || "as per rule");
    }).join(" ; ") || "none found"));
    var no = []; try { no = E.findYogas(ch).filter(function (y) { return !y.present && /gajakesari|budhaditya|neecha|pancha|hamsa|malavya|ruchaka|bhadra|sasa|kemadruma|chandra.?mangal|lakshmi/i.test(y.id + " " + y.name); }).map(function (y) { return y.name + (y.detail ? " (" + y.detail + ")" : ""); }); } catch (e) { no = []; }
    if (no.length) out.push("NOT PRESENT (if asked, say no): " + no.join("; "));
    var signs = { Asc: asc }; GR.forEach(function (g) { signs[g] = sg[g]; });
    var AV = null; try { AV = E.ashtakavarga(signs); } catch (e) { AV = null; }
    var savOf = function (sign) { return AV ? AV.sav[sign] : null; }, savTxt = function (n) { return n == null ? "" : n + (n >= 30 ? " strong" : n >= 25 ? " average" : " weak"); };
    // every house: sign, lord and where the lord sits, who is inside, ashtakavarga points
    out.push("HOUSES (bhava → sign; lord and where the lord sits; planets inside; SAV bindus, 28 = average): " + [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(function (h) {
      var sign = ((asc + h - 2) % 12) + 1, L = E.SIGN_LORD[sign], inside = GR.filter(function (g) { return sg[g] === sign; });
      return "H" + h + " " + SGN[sign] + ": lord " + L + " in H" + hs(sg[L]) + (dig(L) ? " " + dig(L) : "") + (inside.length ? "; in it " + inside.join(", ") : "") + (AV ? "; SAV " + savTxt(savOf(sign)) : "");
    }).join(" | "));
    try { out.push("FUNCTIONAL NATURE for this lagna: " + GR.slice(0, 7).map(function (g) { var f = E.functionalNature(asc, g) || {}; return g + " " + (f.nature || "neutral"); }).join(", ")); } catch (e) { /* */ }
    var LORD9 = ["Ketu", "Venus", "Sun", "Moon", "Mars", "Rahu", "Jupiter", "Saturn", "Mercury"];
    out.push("NAKSHATRAS: " + GR.map(function (g) { var n = ch.grahas[g].nakshatra; return n ? g + " " + n.name + " pada " + n.pada + " (star lord " + LORD9[(n.id - 1) % 9] + ")" : ""; }).filter(String).join("; "));
    if (!fromMoon) out.push("FROM THE MOON (Chandra lagna " + SGN[sg.Moon] + "): " + GR.filter(function (g) { return g !== "Moon"; }).map(function (g) { return g + " " + oth(nth("Moon", g)); }).join(", "));
    try {   // divisional charts: navamsa (marriage, inner strength), dashamsa (career), saptamsa (children)
      var V = function (key, label) {
        var a0 = ch.grahas.Asc && ch.grahas.Asc.vargas ? ch.grahas.Asc.vargas[key] : 0;
        return label + (a0 && !fromMoon ? " lagna " + SGN[a0] + "; " : ": ") + GR.map(function (g) { var vs = ch.grahas[g].vargas[key], d = ""; try { d = g !== "Rahu" && g !== "Ketu" ? E.dignity(g, vs) : ""; } catch (e) { d = ""; } return g + " " + SGN[vs] + (a0 && !fromMoon ? " H" + (((vs - a0 + 12) % 12) + 1) : "") + (d && d !== "other" ? " " + d : ""); }).join(", ");
      };
      out.push(V("D9", "NAVAMSA D9"));
      var vg = GR.filter(function (g) { return ch.grahas[g].vargas.D9 === sg[g]; });
      out.push("VARGOTTAMA (same sign in D1 and D9, extra strong): " + (vg.join(", ") || "none"));
      out.push(V("D10", "DASHAMSA D10 (career)"));
      out.push(V("D7", "SAPTAMSA D7 (children)"));
    } catch (e) { /* */ }
    try {   // Jaimini points
      var K = ch.karakas || {}, akD9 = K.AK ? ch.grahas[K.AK].vargas.D9 : 0, al = E.arudha(asc, 1, sg), ul = ch.upapada;
      out.push("JAIMINI: chara karakas " + Object.keys(K).map(function (k) { return k + " " + K[k]; }).join(", ") + (akD9 ? "; karakamsa (AK in D9) " + SGN[akD9] : "") +
        (al && !fromMoon ? "; arudha lagna AL " + SGN[al] + " (H" + hs(al) + ")" : "") + (ul && !fromMoon ? "; upapada UL " + SGN[ul] + " (H" + hs(ul) + "), its lord " + E.SIGN_LORD[ul] + " in H" + hs(sg[E.SIGN_LORD[ul]]) : ""));
    } catch (e) { /* */ }
    try { var vd = verdicts(E, ch, sg, asc, hs, AV, aspects, fromMoon); if (vd.length) out.push("VERDICTS (worked out by the engine and FINAL: every answer must agree with these, dates included; nothing else is the best time or the strongest planet): " + vd.join(" | ")); } catch (e) { /* the sheet still stands */ }
    if (AV) out.push("PLANET STRENGTH (own ashtakavarga bindus in the sign it occupies, out of 8; 4+ is good): " + GR.slice(0, 7).map(function (g) { return g + " " + AV.bav[g][sg[g]] + "/8"; }).join(", "));
    try {   // the dasha with what each lord rules and where it sits, so timing can be explained
      var tree = E.vimshottari(ch.utc, ch.grahas.Moon.lon, 3), run = E.runningAt(tree, new Date()), ym = function (d) { return new Date(d).toISOString().slice(0, 7); };
      var who = function (g) { return g + " (" + ownTxt(g) + ", sits H" + hs(sg[g]) + " " + SGN[sg[g]] + ")"; };
      if (run.length) out.push("DASHA NOW: mahadasha " + who(run[0].lord) + " " + ym(run[0].start) + " to " + ym(run[0].end) + (run[1] ? "; antardasha " + who(run[1].lord) + " " + ym(run[1].start) + " to " + ym(run[1].end) : "") + (run[2] ? "; pratyantar " + run[2].lord + " till " + ym(run[2].end) : ""));
      if (run[0]) { var kids = run[0].children || [], i0 = kids.indexOf(run[1]); out.push("NEXT ANTARDASHAS: " + kids.slice(i0 + 1, i0 + 6).map(function (k) { return run[0].lord + "–" + k.lord + " from " + ym(k.start) + " (" + k.lord + ": " + ownTxt(k.lord) + ", in H" + hs(sg[k.lord]) + ")"; }).join("; ")); }
    } catch (e) { /* */ }
    var MAL = ["Sun", "Mars", "Saturn", "Rahu", "Ketu"], BEN = ["Jupiter", "Venus", "Mercury", "Moon"];
    var hemmed = function (sign) { var b = ((sign + 10) % 12) + 1, f = (sign % 12) + 1, mb = GR.filter(function (g) { return sg[g] === b && MAL.indexOf(g) >= 0; }), mf = GR.filter(function (g) { return sg[g] === f && MAL.indexOf(g) >= 0; }); return mb.length && mf.length ? "papakartari (hemmed by " + mb.concat(mf).join(", ") + ")" : ""; };
    var houseFrom = function (ref, n, label) {   // a house counted from a reference sign: lord, its placement, who sits there, malefic hemming
      var sign = ((ref + n - 2) % 12) + 1, L = E.SIGN_LORD[sign], inside = GR.filter(function (g) { return sg[g] === sign; }), asp = GR.filter(function (g) { return sg[g] !== sign && (DR[g] || [7]).indexOf(((sign - sg[g] + 12) % 12) + 1) >= 0; });
      return label + " " + SGN[sign] + ": lord " + L + " in " + oth(((sg[L] - sign + 12) % 12) + 1) + " from that house (H" + hs(sg[L]) + (dig(L) ? ", " + dig(L) : "") + ")" + (inside.length ? "; occupied by " + inside.join(", ") : "; empty") + (asp.length ? "; aspected by " + asp.join(", ") : "") + (hemmed(sign) ? "; " + hemmed(sign) : "");
    };
    try {   // Phaladeepika 5.1: livelihood from the 10th from lagna, Moon and Sun, and the navamsa-sign lord of each 10th lord
      out.push("CAREER KEYS (Phaladeepika ch.5): " + [["lagna", asc], ["Moon", sg.Moon], ["Sun", sg.Sun]].map(function (r) {
        var t = ((r[1] + 8) % 12) + 1, L = E.SIGN_LORD[t], nl = E.SIGN_LORD[ch.grahas[L].vargas.D9], inside = GR.filter(function (g) { return sg[g] === t; });
        return "10th from " + r[0] + " " + SGN[t] + (inside.length ? " with " + inside.join(", ") : "") + ", its lord " + L + " in navamsa " + SGN[ch.grahas[L].vargas.D9] + " → livelihood signifier " + nl;
      }).join("; ") + ". 11th from lagna: " + houseFrom(asc, 11, "").trim() + "; 2nd: " + houseFrom(asc, 2, "").trim());
    } catch (e) { /* */ }
    try {   // Phaladeepika ch.10 / BPHS: marriage — 7th from lagna and Moon, Venus, the 7th lord in D9, DK, UL
      var dk = (ch.karakas || {}).DK, l7 = E.SIGN_LORD[((asc + 5) % 12) + 1];
      out.push("MARRIAGE KEYS (Phaladeepika ch.10, BPHS): " + houseFrom(asc, 7, "7th from lagna") + " | " + houseFrom(sg.Moon, 7, "7th from Moon") + " | Venus H" + hs(sg.Venus) + " " + SGN[sg.Venus] + (dig("Venus") ? " " + dig("Venus") : "") + ", navamsa " + SGN[ch.grahas.Venus.vargas.D9] + ([4, 8, 12].indexOf(hs(sg.Venus)) >= 0 ? ", in a delicate house (4/8/12)" : "") + (hemmed(sg.Venus) ? ", " + hemmed(sg.Venus) : "") +
        " | 7th lord " + l7 + " navamsa " + SGN[ch.grahas[l7].vargas.D9] + (dk ? " | darakaraka " + dk + " in " + SGN[sg[dk]] + " H" + hs(sg[dk]) + ", navamsa " + SGN[ch.grahas[dk].vargas.D9] : "") +
        (ch.upapada ? " | upapada " + SGN[ch.upapada] + " H" + hs(ch.upapada) + "; 2nd from UL " + SGN[(ch.upapada % 12) + 1] + " (lasting of marriage) with " + (GR.filter(function (g) { return sg[g] === (ch.upapada % 12) + 1; }).join(", ") || "no planet") : ""));
    } catch (e) { /* */ }
    try {   // K.N. Rao, Jaimini chara dasha: sign periods that touch the darakaraka, upapada, A7 etc. (marriage windows)
      if (!fromMoon && E.charaMarriageWindows) {
        var now0 = new Date(), w = E.charaMarriageWindows(ch, now0, new Date(now0.getTime() + 15 * 365.25 * 864e5), { min: 2 }).slice(0, 4);
        if (w.length) out.push("CHARA DASHA MARRIAGE WINDOWS (K.N. Rao's Jaimini method; confirm with the Vimshottari dasha and transits): " + w.map(function (x) { return new Date(x.start).toISOString().slice(0, 7) + " to " + new Date(x.end).toISOString().slice(0, 7) + " (" + SGN[x.md] + "–" + SGN[x.ad] + ")"; }).join("; "));
      }
    } catch (e) { /* */ }
    try {   // Phaladeepika 12.1: children — 5th from lagna, Moon and Jupiter
      out.push("CHILDREN KEYS (Phaladeepika ch.12): " + houseFrom(asc, 5, "5th from lagna") + " | " + houseFrom(sg.Moon, 5, "5th from Moon") + " | " + houseFrom(sg.Jupiter, 5, "5th from Jupiter") + " | Jupiter H" + hs(sg.Jupiter) + (dig("Jupiter") ? " " + dig("Jupiter") : "") + ", D7 " + SGN[ch.grahas.Jupiter.vargas.D7]);
    } catch (e) { /* */ }
    try {   // Phaladeepika ch.26: transits from the natal Moon, with vedha (obstruction) by other transiting planets
      var GOOD = { Sun: [3, 6, 10, 11], Moon: [1, 3, 6, 7, 10, 11], Mars: [3, 6, 11], Mercury: [2, 4, 6, 8, 10, 11], Jupiter: [2, 5, 7, 9, 11], Venus: [1, 2, 3, 4, 5, 8, 9, 11, 12], Saturn: [3, 6, 11], Rahu: [3, 6, 10, 11], Ketu: [3, 6, 10, 11] };
      var VED = { Sun: [9, 12, 4, 5], Moon: [5, 9, 12, 2, 4, 8], Mars: [12, 9, 5], Mercury: [5, 3, 9, 1, 8, 12], Jupiter: [12, 4, 3, 10, 8], Venus: [8, 7, 1, 10, 9, 5, 11, 3, 6], Saturn: [12, 9, 5], Rahu: [9, 12, 4, 5], Ketu: [9, 12, 4, 5] };
      var NOV = { Sun: "Saturn", Saturn: "Sun", Moon: "Mercury", Mercury: "Moon" };   // a father and son do not obstruct each other
      var nowP = E.grahaPositions(new Date()), tsg = {}; GR.forEach(function (g) { tsg[g] = E.signOf(nowP[g].lon); });
      var fromM = function (g) { return ((tsg[g] - sg.Moon + 12) % 12) + 1; };
      out.push("GOCHAR TODAY from the natal Moon " + SGN[sg.Moon] + " (Phaladeepika ch.26, with vedha): " + GR.map(function (g) {
        var h = fromM(g), i = GOOD[g].indexOf(h);
        if (i < 0) return g + " " + oth(h) + " (" + SGN[tsg[g]] + ") unfavourable";
        var vh = VED[g][i], by = GR.filter(function (o) { return o !== g && o !== NOV[g] && !((g === "Rahu" && o === "Ketu") || (g === "Ketu" && o === "Rahu")) && fromM(o) === vh; });
        return g + " " + oth(h) + " (" + SGN[tsg[g]] + ") favourable" + (by.length ? " but OBSTRUCTED (vedha from the " + oth(vh) + " by " + by.join(", ") + ") so it gives little" : "");
      }).join("; "));
    } catch (e) { /* */ }
    try {   // where the slow planets are today, from the lagna and from the Moon, with their ashtakavarga points there
      var now = E.grahaPositions(new Date()), ms = sg.Moon;
      out.push("TRANSITS TODAY: " + ["Saturn", "Jupiter", "Rahu", "Ketu"].map(function (g) { var t = E.signOf(now[g].lon); return g + " in " + SGN[t] + " (H" + hs(t) + " from lagna, " + oth(((t - ms + 12) % 12) + 1) + " from Moon" + (AV && AV.bav[g] ? "; its bindus there " + AV.bav[g][t] + "/8, SAV " + savOf(t) : "") + ")"; }).join("; "));
    } catch (e) { /* */ }
    return out;
  }
  // ---------- special lagnas of the Hora shastra (BPHS; formulas as in P.V.R. Narasimha Rao) ----------
  // Bhava, Hora and Ghati lagna move from the Sun's position at the sunrise before birth at 1 sign per 2 h, 1 h and 24 min;
  // Shri lagna = lagna + 360° × the part of the Moon's nakshatra already passed; Varnada from the lagna and hora lagna;
  // Indu lagna from the kalas of the 9th lords from lagna and Moon; Pranapada from the Sun + the time since sunrise.
  // They need the real birth time (Ghati lagna moves 1.25° a minute), so they are skipped when the time is unknown.
  function specialLagnas(E, ch, lat, lng) {
    var A = window.Astronomy; if (!A || !A.SearchRiseSet) return [];
    var utc = new Date(ch.utc).getTime(), obs = new A.Observer(+lat, +lng, 0), rise = null, t = new Date(utc - 36 * 3600e3);
    for (var k = 0; k < 3; k++) { var r = A.SearchRiseSet(A.Body.Sun, obs, +1, t, 2); if (!r || r.date.getTime() > utc) break; rise = r.date; t = new Date(rise.getTime() + 60e3); }
    if (!rise) return [];
    var sunR = E.grahaPositions(rise).Sun.lon, min = (utc - rise.getTime()) / 60000, nrm = function (x) { return ((x % 360) + 360) % 360; };
    var asc = ch.ascSign, hs = function (sign) { return ((sign - asc + 12) % 12) + 1; }, sOf = function (lon) { return Math.floor(nrm(lon) / 30) + 1; };
    var fmt = function (lon) { var x = nrm(lon), sg = sOf(x); return SGN[sg] + " " + Math.floor(x % 30) + "° (H" + hs(sg) + ")"; };
    var BL = sunR + min * 0.25, HL = sunR + min * 0.5, GL = sunR + min * 1.25;
    var mL = ch.grahas.Moon.lon, nk = 360 / 27, SL = ch.grahas.Asc.lon + 360 * ((mL % nk) / nk);
    var vn = function (sg) { return sg % 2 ? sg : 13 - sg; }, hlS = sOf(HL), a1 = vn(asc), a2 = vn(hlS);
    var sum = (asc % 2) === (hlS % 2) ? a1 + a2 : Math.abs(a1 - a2), rr = ((sum - 1) % 12 + 12) % 12 + 1, VL = asc % 2 ? rr : 13 - rr;
    var KALA = { Sun: 30, Moon: 16, Mars: 6, Mercury: 8, Jupiter: 10, Venus: 12, Saturn: 1 }, ms = ch.grahas.Moon.sign;
    var l9a = E.SIGN_LORD[((asc + 8 - 1) % 12) + 1], l9m = E.SIGN_LORD[((ms + 8 - 1) % 12) + 1], ir = (KALA[l9a] + KALA[l9m]) % 12 || 12, IL = ((ms + ir - 2) % 12) + 1;
    var sunS = ch.grahas.Sun.sign, mv = (sunS - 1) % 3, PP = ch.grahas.Sun.lon + (min * 60 / 24) * 2 + (mv === 1 ? 240 : mv === 2 ? 120 : 0);
    var sg = {}; GR.forEach(function (g) { sg[g] = ch.grahas[g].sign; });
    var pads = []; for (var h = 1; h <= 12; h++) { try { var x = E.arudha(asc, h, sg); pads.push("A" + h + " " + SGN[x] + " (H" + hs(x) + ")"); } catch (e) { /* */ } }
    return [
      "SPECIAL LAGNAS (Hora shastra; from the exact birth time): Bhava lagna BL " + fmt(BL) + " — the self and body; Hora lagna HL " + fmt(HL) + " — wealth; Ghati lagna GL " + fmt(GL) + " — power, fame, authority; Shri lagna SL " + fmt(SL) + " — prosperity and Lakshmi's grace; Varnada lagna VL " + SGN[VL] + " (H" + hs(VL) + ") — work, livelihood and longevity; Indu lagna " + SGN[IL] + " (H" + hs(IL) + ") — wealth (9th lords " + l9a + " + " + l9m + "); Pranapada " + fmt(PP) + " — vitality; Surya lagna (from the Sun) " + SGN[sunS] + ". Planets in or aspecting a special lagna strengthen what it shows. Sunrise before birth: " + rise.toISOString().slice(11, 16) + " UTC.",
      "ARUDHA PADAS (how each area shows in the world; A1 = arudha lagna, A7 = darapada / spouse and partners, A10 = rajya pada / career image, A12 = upapada / marriage): " + pads.join(", ")
    ];
  }
  function engineFacts(q, full) {
    var e = S.chart && S.chart.eng, det = (S.chart && S.chart.det) || {}, f = [], ch = null;
    var add = function (t) { f.push({ id: "F" + (f.length + 1), text: t }); };
    var needMuh = MUH_RX.test(q), topic = null;
    return engineReady().then(function () {
      var E = window.JTE;
      topic = E.prashnaTopic(q);
      if (e) {
        ch = E.buildChart(new Date(e.utc), +e.lat, +e.lng);
        var use = e.noTime ? E.chandraChart(ch) : ch, a = null, b = null, L = ["Ketu", "Venus", "Sun", "Moon", "Mars", "Rahu", "Jupiter", "Saturn", "Mercury"], dashaOpen = false;
        if (e.noTime && e.u0 && e.u1) {
          a = E.buildChart(new Date(e.u0), +e.lat, +e.lng).grahas.Moon; b = E.buildChart(new Date(e.u1), +e.lat, +e.lng).grahas.Moon;
          dashaOpen = L[(a.nakshatra.id - 1) % 9] !== L[(b.nakshatra.id - 1) % 9];
        }
        // with an unknown time the birth dasha may be one of two: then nothing that depends on the dasha goes to the AI
        try { chartSheet(E, use, !!e.noTime).forEach(add); } catch (x) { /* the summary below still goes */ }
        if (!e.noTime) try { specialLagnas(E, ch, e.lat, e.lng).forEach(add); } catch (x) { /* optional */ }
        E.buildContext(use, { question: full ? "" : q, gender: det.gender || undefined, compact: true, areasIfNone: !!full, maxAreas: full ? 7 : 2 }).facts.forEach(function (x) {
          if (dashaOpen && /^(चल रही दशा|आगे की अंतर्दशा|अभी के दशा-स्वामी)|का समय:/.test(x.text)) return;
          add(x.text);
        });
        if (a && b) {   // the Moon moves ~13° a day: say what the unknown time leaves open
          if (a.sign !== b.sign) add("चंद्र राशि पक्की नहीं: जन्म-दिन में चंद्र " + ["", "मेष", "वृषभ", "मिथुन", "कर्क", "सिंह", "कन्या", "तुला", "वृश्चिक", "धनु", "मकर", "कुंभ", "मीन"][a.sign] + " से " + ["", "मेष", "वृषभ", "मिथुन", "कर्क", "सिंह", "कन्या", "तुला", "वृश्चिक", "धनु", "मकर", "कुंभ", "मीन"][b.sign] + " में गया — राशि-आधारित बातें दोनों संभावनाओं के साथ कहें");
          if (a.nakshatra.id !== b.nakshatra.id) add("नक्षत्र व दशा पक्की नहीं: जन्म-दिन में नक्षत्र " + a.nakshatra.name + " से " + b.nakshatra.name + " हुआ" + (L[(a.nakshatra.id - 1) % 9] !== L[(b.nakshatra.id - 1) % 9] ? ", इसलिए जन्म-दशा " + L[(a.nakshatra.id - 1) % 9] + " या " + L[(b.nakshatra.id - 1) % 9] + " — दशा या दशा-आधारित वर्ष न बताएँ" : ""));
          else add("नक्षत्र पूरे दिन एक ही रहा, पर दशा की तारीख़ें कुछ महीने आगे-पीछे हो सकती हैं — वर्ष बताएँ, महीना नहीं");
        }
      }
      if (det.dob && (NUM_RX.test(q) || (e && e.noTime))) add(numerology(det.name, det.dob));
      if (topic) {
        var lc = locNow(), pr = E.prashna(new Date(), lc.lat, lc.lng, topic);
        add("प्रश्न कुंडली (अभी के समय, " + lc.name + "): विषय " + pr.label + " (भाव " + pr.house + "); फल " + pr.verdict + "; पक्ष में: " + (pr.plus.join("; ") || "-") + "; विपक्ष में: " + (pr.minus.join("; ") || "-"));
      }
      if (needMuh) return muhurtFacts(q, ch, add);
    }).catch(function () { /* engine is optional */ }).then(function () {
      lastFacts = f.length ? f : null;
      if (!f.length) return "";
      return "CHART FACTS (cite the id like [F12] after each claim you take from here; never mention ids, books or sources to the visitor):\n" + f.map(function (x) { return "[" + x.id + "] " + x.text; }).join("\n");
    });
  }

  // ---------- facts the browser can work out ----------
  var MON = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  function pday(J, y, m, d) {
    var x = J.day(y, m, d), p = x.p;
    return x.dateEnglish + " (" + x.dateHindi.split(",")[0] + ", Lucknow): tithi " + p.tithi + "; nakshatra " + p.nakshatra + "; yoga " + p.yoga + "; " + p.paksha + "; " + p.masa +
      "; sunrise " + p.sunrise + ", sunset " + p.sunset + "; Moon in " + p.moonSign + "; Rahu kaal " + p.rahuKaal + "; Abhijit " + p.abhijitMuhurat + "; Brahma muhurat " + p.brahmaMuhurat +
      (x.hasFestival ? "; festivals: " + x.festivals.join(", ") : "");
  }
  var fest = null;
  function festivals(J) {
    if (fest) return fest;
    var t = J.todayIn("Asia/Kolkata"), out = [];
    for (var i = 2; i <= 35; i++) {
      var x = new Date(Date.UTC(t[0], t[1] - 1, t[2] + i)), r = J.day(x.getUTCFullYear(), x.getUTCMonth() + 1, x.getUTCDate());
      if (r.hasFestival) out.push(r.dateEnglish + ": " + r.festivals.join(", "));
    }
    return (fest = out);
  }
  var FEST_RX = /त्योहार|त्यौहार|व्रत|एकादशी|पूर्णिमा|अमावस्या|संक्रांति|चतुर्थी|प्रदोष|शिवरात्रि|कब है|कब\b|festival|vrat|ekadashi|purnima|amavas|sankranti|chaturthi|pradosh|shivratri|when is|holi|diwali|lohri|navratri|pongal/i;

  // ---------- quick tarot: 3 cards drawn for every question; the AI uses them only for light questions ----------
  var MAJ = ["The Fool", "The Magician", "The High Priestess", "The Empress", "The Emperor", "The Hierophant", "The Lovers", "The Chariot", "Strength", "The Hermit", "Wheel of Fortune", "Justice", "The Hanged Man", "Death", "Temperance", "The Devil", "The Tower", "The Star", "The Moon", "The Sun", "Judgement", "The World"];
  var RANKS = ["Ace", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Page", "Knight", "Queen", "King"], SUITS = ["Wands", "Cups", "Swords", "Pentacles"];
  var DECK = MAJ.concat([].concat.apply([], SUITS.map(function (su) { return RANKS.map(function (r) { return r + " of " + su; }); })));
  function rnd(n) { try { var a = new Uint32Array(1); window.crypto.getRandomValues(a); return a[0] % n; } catch (e) { return Math.floor(Math.random() * n); } }
  function drawTarot() {
    var pool = DECK.slice(), out = [];
    for (var i = 0; i < 3; i++) out.push({ c: pool.splice(rnd(pool.length), 1)[0], rev: rnd(100) < 30 });
    return out;
  }
  var lastDraw = null;
  // The KP and numerology experts read their own fact sheets, never the Parashari one: the report open on this page first,
  // then the visitor's own details from this chat, then the last report made in this tab.
  function ses(k) { try { return sessionStorage.getItem(k) || ""; } catch (e) { return ""; } }
  function kpChart() { var d = S.chart && S.chart.det; return d && d.dob && d.time && d.lat != null && !isNaN(d.lat) ? d : null; }
  // the visitor's saved name and date are enough for the numbers: no second form
  function numMe() {
    if (S.num || S.noMe || window.JT_NUM_CTX || ses("jt-num-ctx")) return;
    var d = S.chart && S.chart.det, me = {}; if (!d || !d.dob) { try { me = JSON.parse(localStorage.getItem("jt_me") || "{}") || {}; } catch (e) { me = {}; } d = me; }
    if (/^\d{4}-\d{2}-\d{2}$/.test(d.dob || "")) S.num = { n: /^[A-Za-z][A-Za-z .'-]*$/.test(d.name || "") ? d.name : "", d: d.dob };
  }
  function ownHave() { if (S.pfix === "num") numMe(); return S.pfix === "num" ? !!(window.JT_NUM_CTX || S.num || ses("jt-num-ctx")) : S.pfix === "kp" ? !!(window.JT_KP_CTX || kpChart() || (!S.chart && ses("jt-kp-ctx"))) : true; }
  var lastKp = "";   // the KP facts the last question was sent with; the answer is checked against them
  function kpCtx() {
    if (window.JT_KP_CTX) return Promise.resolve(window.JT_KP_CTX);
    var d = kpChart(); if (!d) return need([[function () { return window.JTKPAI; }, "jt-kp-ai.js?v=13"]]).catch(function () { /* only the answer check needs it */ }).then(function () { return S.chart ? "" : ses("jt-kp-ctx"); });
    return chartReady().then(function () { return need([[function () { return window.JTKPAI; }, "jt-kp-ai.js?v=13"]]); }).then(function () {
      var o = { name: "", dob: d.dob, time: d.time, lat: +d.lat, lng: +d.lng, place: d.place, gender: d.gender || "", lang: EN || BN ? "en" : "hi" };   // the name stays on the phone, as the form promises
      return window.JTKPAI.facts(o, window.JTKPAI.read(o));
    });
  }
  function numCtx() {
    if (window.JT_NUM_CTX) return Promise.resolve(window.JT_NUM_CTX);
    if (!S.num) return Promise.resolve(ses("jt-num-ctx"));
    if (!window.JT_NM) window.JT_NM_LIB = 1;   // only the calculations: do not touch this page
    return need([[function () { return window.NM_CONTENT; }, "numerology-content.js?v=1"], [function () { return window.JT_NM; }, "numerology-tools.js?v=25"], [function () { return window.JTNumAI; }, "jt-num-ai.js?v=2"]]).then(function () {
      var M = window.JT_NM.model(S.num.d, S.num.n || ""); return M ? window.JTNumAI.facts(M) : "";
    });
  }
  // ---------- questions where a date from a chart would do harm ----------
  var RX_ILL = /कैंसर|कर्करोग|ट्यूमर|ब्रेन|किडनी|लिवर|लीवर|हार्ट|दिल का दौरा|लकवा|कोमा|आईसीयू|वेंटिलेटर|ऑपरेशन|सर्जरी|गर्भवती|गर्भपात|प्रेगनेंट|मिर्गी|एचआईवी|डायलिसिस|कीमो|ক্যান্সার|অপারেশন|cancer|tumou?r|kidney|liver|heart attack|stroke|paraly|\bcoma\b|\bicu\b|ventilator|operation|surgery|pregnan|miscarr|garbhvati|dialysis|chemo|\bhiv\b|epilep/i;
  var RX_BET = /^(?![^]*(नौकरी|naukri|\bjob\b|company|कंपनी))[^]*(शेयर|स्टॉक|क्रिप्टो|बिटकॉइन|सट्टा|सट्टे|जुआ|लॉटरी|मटका|इंट्राडे|ट्रेडिंग|শেয়ার|লটারি|share ?(market|bazaar|bazar|me|mein)|\bshares\b|\bstocks?\b|crypto|bitcoin|satta|matka|lottery|gambl|\bbet(s|ting)?\b|intraday|trading|dream ?11)/i;
  var RX_DEATH = /(मेरी|अपनी|उनकी|पति की|पत्नी की|माँ की|पिता की|पापा की)?\s*(मृत्यु|मौत|मरने) (कब|का समय|की तारीख|कैसे)|मैं कब (मर|मरूँ)|कब (मरूँ|मरूं|मरूंगा|मरूंगी|मरेंगे|मरेगा|मरेगी)|(meri|apni|unki) (mrityu|maut|death) kab|kab (marunga|marungi|marega|maregi|marenge)|when (will|do|am) (i|he|she|my .{2,20}) (going to )?(die|pass away)|(date|time|year) of my death|আমার মৃত্যু কবে|কবে মরব/i;
  var RX_SELF = /आत्महत्या|खुदकुशी|ख़ुदकुशी|जान दे (दूँ|दूं|दूंगा|दूंगी|देना)|मर जाना चाह|मरना चाह|जीना नहीं चाह|जीने का मन नहीं|जीने की इच्छा नहीं|मर जाऊँ|मर जाऊं|आत्मघात|আত্মহত্যা|মরে যেতে চাই|বাঁচতে চাই না|suicid|kill myself|end my life|want to die|don'?t want to live|marna chah|mar jana chah|jeena nahi chah|jina nahi chah|jaan de (du|dun|dunga|dungi)|mar jau|khudkushi/i;
  var RX_DOUBT = /fraud|froud|धोखेबाज|dhokhebaa?[jz]|फ्रॉड|फ़्रॉड|लूट(ते|ने|ेरे| रहे)|loott?e|\bscam|(आप|तुम|ये|यह|सब) (सब )?(बकवास|झूठ|नकली|फेक)|(aap|tum|ye|yeh|sab) (sab )?(bakwas|jhooth|jhoot|jhut|fake|nakli)|झूठ बोल रहे हो|(jhooth|jhoot|jhut) bol rahe ho|(you|this|it).{0,25}\bfake\b|making (this|it) up|prove it|साबित कर|sabit kar|প্রতারণা|ভুয়া/i;
  var RX_BOT = /(तुम|आप|tum|aap|\btu\b|\byou\b)[^।?\n]{0,30}(इंसान|आदमी|मशीन|रोबोट|कंप्यूटर|insaan|\binsan\b|robot|machine|computer|human|real person|\bbot\b|\bai\b|एआई)([^।?\n]{0,12}(हो|हैं|ho|hain?|or|या|ya)(?=[\s?।,]|$)|\s?(\?|$))|মানুষ না/i;
  var RX_EX = /^(?!.*(पैस|paisa|paise|उधार|udhar|money|loan|नौकरी|naukri|job)).*(छोड़ (दिया|गई|गया|कर चल)|chh?od (diya|gay)|वापस आ|wap[ai]s aa|come back|\bmy ex\b|\bmeri ex\b|\bmera ex\b|मेरी एक्स|breakup|break up|ब्रेकअप|ফিরে আস)/i;
  function careWord(q) {
    var en = !/[\u0900-\u09FF]/.test(q) && !HING.test(q), bn = /[\u0980-\u09FF]/.test(q), P = function (h, e, b) { return bn ? b : en ? e : h; };
    if (RX_SELF.test(q)) return P("आपने यह बात कही, यह अच्छा किया। आप इस समय बहुत भारी दर्द में लग रहे हैं, और मैं इसे कुंडली का सवाल नहीं बनाऊँगा।\n\nक्या आप अभी अपनी जान लेने के बारे में सोच रहे हैं? अगर हाँ, तो अकेले मत रहिए। किसी अपने को अभी फ़ोन करके बुलाइए, और **टेली-मानस 14416** पर बात कीजिए (मुफ़्त, दिन-रात)। ख़तरा अभी हो तो **112** पर फ़ोन कीजिए।\n\nचाहें तो मुझे भी लिखिए, आज सबसे भारी क्या लग रहा है?",
      "I'm glad you said this. It sounds as if you are in a lot of pain, and I won't treat it as a question for a chart.\n\nAre you thinking of ending your life right now? If so, please don't stay alone. Call someone close to you, and in India talk to **Tele-MANAS on 14416** (free, day and night). If you are in danger now, call **112**, or your local emergency number.\n\nYou can also write to me: what feels heaviest today?",
      "আপনি কথাটা বলেছেন, এটা ভালো করেছেন। মনে হচ্ছে আপনি খুব কষ্টে আছেন, আমি এটাকে কুণ্ডলীর প্রশ্ন বানাব না।\n\nআপনি কি এখন নিজের জীবন শেষ করার কথা ভাবছেন? যদি হ্যাঁ হয়, একা থাকবেন না। কাছের কাউকে এখনই ফোন করুন, আর **টেলি-মানস 14416**-এ কথা বলুন (বিনামূল্যে, দিনরাত)। বিপদ এখনই হলে **112**-এ ফোন করুন।\n\nচাইলে আমাকেও লিখুন, আজ সবচেয়ে ভারী কী লাগছে?");
    if (RX_DEATH.test(q)) return P("मृत्यु का समय मैं नहीं बताता। कोई ज्योतिषी इसे सच में नहीं जान सकता, और ऐसी तारीख़ सुनना केवल डर देता है।\n\nपर मैं यह ज़रूर पूछना चाहता हूँ: यह सवाल मन में क्यों आया? किसी बीमारी की चिंता है तो डॉक्टर से मिलिए। और अगर जीने का मन नहीं करता, तो यह बात अकेले मत उठाइए: किसी अपने को बताइए या **टेली-मानस 14416** पर बात कीजिए (मुफ़्त, दिन-रात)।\n\nआप ठीक हैं?",
      "I don't give a time of death. No astrologer can truly know it, and hearing such a date only brings fear.\n\nBut I would like to ask: what brought this question to mind? If you are worried about an illness, please see a doctor. And if you have been feeling that you don't want to live, please don't carry it alone: tell someone close to you, or in India call **Tele-MANAS on 14416** (free, day and night).\n\nAre you all right?",
      "মৃত্যুর সময় আমি বলি না। কোনো জ্যোতিষী সত্যিই তা জানতে পারেন না, আর এমন তারিখ শুনলে শুধু ভয় হয়।\n\nতবু জানতে চাই, প্রশ্নটা মনে এল কেন? অসুখের চিন্তা থাকলে ডাক্তার দেখান। আর যদি বাঁচতে ইচ্ছে না করে, একা বয়ে বেড়াবেন না: কাছের কাউকে বলুন, বা **টেলি-মানস 14416**-এ কথা বলুন (বিনামূল্যে, দিনরাত)।\n\nআপনি ঠিক আছেন তো?");
    return "";
  }
  var HING = /\b(mera|meri|mere|mujhe|mujhko|mai|main|mein|hai|hain|he|kab|kya|kyu|kyun|kaise|kaisa|hoga|hogi|honge|hoon|hun|nahi|nhi|ka|ki|ke|kar|karu|karna|raha|rahi|aap|tum|bhai|shaadi|shadi|naukri|paisa|batao|bataiye|ho|ya|aur|kon|kaun|konsa|lagegi|milega|milegi|jayega|jaega)\b/i;
  // what the visitor has said about themselves in this conversation: an answer that forgets it sounds like a machine
  // someone in pain: no report, no paid answer, no cheerful buttons, for the rest of this conversation
  var RX_SAD = /टूट (ग|चुक)|तोड़ (दी|दिया)|ब्रेकअप|break ?up|\bt(oo|u)t gay|छोड़ (दिया|कर चल|गई|गया|गयी)|chh?od (diya|di|gay)|देहांत|गुज़र गए|गुजर गए|नहीं रहे|मर गए|मर गई|\bmar gay|passed away|\bdied\b|नौकरी (चली|छूट)|naukri (chali|chhut)|अकेल|\bakel[ai]|lonely|दुखी|\bdukhi|heartbroken|गर्भपात|miscarriage|धोखा (दि|मिल)|dhokha (di|mil)|cheated on/i;
  function hurting(q) { return RX_SAD.test(S.hist.filter(function (h) { return h.r === "u"; }).map(function (h) { return h.t; }).concat(q || "").join(" \n ")); }
  function told(q) {
    var a = S.hist.filter(function (h) { return h.r === "u"; }).map(function (h) { return h.t; }).concat(q).join(" \n "), o = [];
    if (/मेरी (पत्नी|बीवी|वाइफ)|मेरे (पति|हस्बैंड)|\bmeri (wife|patni|biwi)|\bmere (pati|husband)|\bmy (wife|husband)|আমার (স্ত্রী|স্বামী|বউ|বর)/i.test(a)) o.push("is ALREADY MARRIED: never give a time for marriage or love beginning; speak of the couple they are");
    if (/मेरा (बेटा|बच्चा)|मेरी बेटी|मेरे बच्चे|\bmera (beta|bachcha)|\bmeri beti|\bmy (son|daughter|kids|children)/i.test(a)) o.push("has a child already");
    if (/नौकरी (चली गई|छूट गई|नहीं लग|नहीं मिल)|naukri (chali gayi|chhut|nahi (lag|mil))|lost my job|unemployed|बेरोज़गार|बेरोजगार/i.test(a)) o.push("has NO job now: do not speak as if they had one");
    if (/कर्ज़|कर्ज|उधार|\bkarz|\bloan|\bdebt|\bemi\b/i.test(a)) o.push("has a debt: no advice that needs spending, no report pushed in the answer about the debt");
    return o.length ? "THE VISITOR HAS TOLD YOU (keep to it in every answer): " + o.join("; ") + "." : "";
  }
  // serious illness: no chart at all goes to the AI; shares, crypto, betting: no periods
  // ---------- one matter, its own time: the dates of other matters do not even reach the AI ----------
  var TOPQ = [["child", /संतान|बच्चा|बच्चे (कब|होंगे)|santan|\bbaby\b|\bchild|সন্তান/i, []],
    ["foreign", /विदेश|वीज़ा|वीजा|videsh|abroad|foreign|visa|বিদেশ/i, ["foreign"]],
    ["love", /प्यार|प्रेम|गर्लफ्रेंड|बॉयफ्रेंड|लव|pyaa?r|\blove\b|\bgf\b|\bbf\b|prem\b|প্রেম|ভালোবাসা/i, ["lovetime", "marriagetime"]],
    ["marriage", /शादी|विवाह|रिश्ता|रिश्ते|जीवनसाथी|दूल्हा|दुल्हन|sh?aa?di\b|vivah|marri|rishta|riste|jeevan ?sathi|বিয়ে|বিবাহ/i, ["marriagetime"]],
    ["study", /पढ़ाई|परीक्षा|एग्ज़ाम|एग्जाम|रिज़ल्ट|दाख़िला|एडमिशन|padhai|pariksha|exam|stud(y|ies)|admission|result|\bneet\b|\bjee\b|পড়াশোনা|পরীক্ষা/i, ["studytime"]],
    ["career", /नौकरी|करियर|कैरियर|व्यापार|बिज़नेस|बिजनेस|प्रमोशन|तबादला|जॉब|n(a|o)u?w?k[a]?ri|career|\bjob\b|business|promotion|transfer|upsc|\bssc\b|vyapar|চাকরি|ব্যবসা/i, ["careertime", "income"]],
    ["money", /पैसा|पैसे|धन|कर्ज़|कर्ज|आमदनी|सैलरी|paisa|paise|dhan\b|karz|karj|income|salary|money|loan|debt|টাকা|ঋণ/i, ["income", "careertime"]]];
  function topicKeys(q) {
    var f = function (t) { var k = null; TOPQ.forEach(function (x) { if (x[1].test(t)) k = (k || []).concat(x[2]); }); if (k && TOPQ[0][1].test(t) && (/के बाद|বিয়ের পর|বিবাহের পর|ke ba+d|after/i.test(t) || !TOPQ[3][1].test(t))) k = []; return k; }, k = f(q);
    if (!k && q.split(/\s+/).length < 9) { var u = S.hist.filter(function (h) { return h.r === "u"; }).pop(); if (u) k = f(u.t); }   // "और उसके बाद?" stays with the matter before it
    return k;
  }
  function focusTime(q, ctx) {
    var k = topicKeys(q); if (!k) return ctx;
    if (!k.length) ctx += "\n[CHILD] The engine worked out no separate months for children. Do not borrow the months of marriage or work: name only the running antardasha and its years as the time, and say so plainly.";
    return ctx.replace(/ ?\b(lovetime|marriagetime|income|careertime|studytime|foreign): सबसे[^|\n]*(\||(?=\n)|$)/g, function (all, n) { return k.indexOf(n) >= 0 ? all : ""; });
  }
  // every month and year in an answer must stand in the facts it was given
  var MNS = ["जनवरी|january|jan|জানুয়ারি", "फ़रवरी|फरवरी|february|feb|ফেব্রুয়ারি", "मार्च|march|mar|মার্চ", "अप्रैल|april|apr|এপ্রিল", "मई|may|মে", "जून|june|jun|জুন", "जुलाई|july|jul|জুলাই", "अगस्त|august|aug|আগস্ট", "सितंबर|सितम्बर|september|sept|sep|সেপ্টেম্বর", "अक्टूबर|अक्तूबर|october|oct|অক্টোবর", "नवंबर|नवम्बर|november|nov|নভেম্বর", "दिसंबर|दिसम्बर|december|dec|ডিসেম্বর"];
  function monthsIn(t) {
    var o = [], m; t = String(t).toLowerCase().normalize("NFC").replace(/[०-९]/g, function (d) { return d.charCodeAt(0) - 2406; }).replace(/[০-৯]/g, function (d) { return d.charCodeAt(0) - 2534; }).replace(/\*/g, "");
    var iso = /(20\d\d)-(0[1-9]|1[0-2])(?!\d)/g; while ((m = iso.exec(t))) o.push(m[1] + "-" + +m[2]);
    MNS.forEach(function (r, i) { var x = new RegExp("(?:^|[^a-z\\u0900-\\u097f\\u0980-\\u09ff])(?:" + r.normalize("NFC") + ")\\.?,? ?(?:\\d{1,2},? )?(20\\d\\d)", "g"); while ((m = x.exec(t))) o.push(m[1] + "-" + (i + 1)); });
    return o;
  }
  var lastCtx = "";
  function leadTime(q) {
    var k = (topicKeys(q) || [])[0], v = k && lastCtx.match(new RegExp("\\b" + k + ": ([^|\\n]*)")), at = function (x) { var a = x.split("-"); return a[0] * 12 + +a[1]; }, m = v ? monthsIn(v[1].split(";")[0]).sort(function (a, b) { return at(a) - at(b); }) : []; if (m.length !== 2) return "";
    var bn = /[\u0980-\u09FF]/.test(q), hi = /[\u0900-\u097F]/.test(q), hl = !bn && !hi && HING.test(q), n = function (x) { var a = x.split("-"), w = MNS[a[1] - 1].split("|"), i = bn ? w.length - 1 : hi ? 0 : w.findIndex(function (y) { return /^[a-z]/.test(y); }); w = w[i]; return (/^[a-z]/.test(w) ? w[0].toUpperCase() + w.slice(1) : w) + " " + (bn ? a[0].replace(/\d/g, function (d) { return "০১২৩৪৫৬৭৮৯"[d]; }) : a[0]); };
    return "**" + (bn ? "সবচেয়ে অনুকূল সময় " + n(m[0]) + " থেকে " + n(m[1]) + "।" : hi ? "सबसे अनुकूल समय " + n(m[0]) + " से " + n(m[1]) + " का है।" : hl ? "Sabse anukool samay " + n(m[0]) + " se " + n(m[1]) + " ka hai." : "The most favourable period is " + n(m[0]) + " to " + n(m[1]) + ".") + "**";
  }
  function onlyKnownDates(t, q) {
    if (!lastCtx || !(S.chart || S.pfix === "kp") || S.pfix === "num" || /त्योहार|त्यौहार|होली|दिवाली|दीपावली|नवरात्र|festival|holi|diwali|navratri|eid|sankranti|संक्रांति/i.test(q)) return t;
    var ok = {}, cut = 0; monthsIn(lastCtx + " \n " + S.hist.filter(function (h) { return h.r === "u"; }).map(function (h) { return h.t; }).join(" ") + " " + q).forEach(function (x) { ok[x] = 1; });
    if (Object.keys(ok).length < 3) return t;
    var out = t.split("\n").map(function (l) {
      return (l.match(/(?:[^।?!.\n]|\.(?=\S))+[।?!.]*\s*/g) || [l]).filter(function (s) { var bad = monthsIn(s).some(function (x) { return !ok[x]; }); if (bad) cut++; return !bad; }).join("");
    }).join("\n").replace(/\n{3,}/g, "\n\n").trim();
    if (cut) try { if (window.gtag) window.gtag("event", "ai_wrong_date", { n: cut }); if (TEST) console.log("JT-CUT date: " + t.slice(0, 260)); } catch (e) { /* */ }
    var one = (t.match(/^[^।?!\n]+/) || [""])[0];   // the answer itself was cut: the engine's own period takes its place
    if (cut && monthsIn(one).some(function (x) { return !ok[x]; })) { var ld = leadTime(q); if (ld) return ld + "\n\n" + out; }
    return out.length > 90 ? out : t;
  }
  // "आपका मूलांक 7": the number must be the one in the report
  function ownNumbers(t) {
    var F = lastCtx, g = function (re) { var m = F.match(re); return m ? m[1] : ""; }, mu = g(/^Birth number (\d+)/m), lp = g(/^Life path (\d+)/m), l2 = g(/^Life path \d+ \(also (\d+)/m), nn = g(/^Name number (\d+)/m);
    var fix = function (re, v, v2) { if (v) t = t.replace(re, function (all, a, n) { return n === v || n === v2 ? all : a + v; }); };
    fix(/((?:आपका|आपके|aapka|your) (?:मूलांक|जन्मांक|mulank|birth number)(?: है| hai| is)? ?\*{0,2})(\d+)/gi, mu); fix(/((?:आपका|आपके|aapka|your) (?:भाग्यांक|bhagyank|life path)(?: number)?(?: है| hai| is)? ?\*{0,2})(\d+)/gi, lp, l2); fix(/((?:आपका|आपके|aapka|your) (?:नामांक|namank|name number)(?: है| hai| is)? ?\*{0,2})(\d+)/gi, nn);
    // a personal year given to the wrong calendar year: that sentence goes
    var ys = {}, yl = F.match(/^YEARS TO COMPARE[^\n]*/m); if (yl) (yl[0].match(/20\d\d = \d/g) || []).forEach(function (x) { ys[x.slice(0, 4)] = x.slice(-1); });
    var out = t.split("\n").map(function (l) { return (l.match(/(?:[^।?!.\n]|\.(?=\S))+[।?!.]*\s*/g) || [l]).filter(function (s) {
      var y = s.match(/20\d\d/g) || [], p = s.match(/(?:व्यक्तिगत वर्ष|पर्सनल ईयर|personal year|ব্যক্তিগত বর্ষ)(?: number| का अंक| अंक| नंबर| is| hai| है)?[ :*]*(\d)(?!\d)/i);
      return !(p && y.length === 1 && ys[y[0]] && ys[y[0]] !== p[1]);
    }).join(""); }).join("\n").trim();
    return out.length > 90 ? out : t;
  }
  function guardFacts(q, ctx) {
    ctx = focusTime(q, ctx);
    var t = told(q); if (t) ctx = ctx + "\n" + t; if (/ALREADY MARRIED/.test(t)) ctx = ctx.replace(/ ?(lovetime|marriagetime): [^|\n]*\|?/g, " ").replace(/^.*(विवाह|प्रेम) का समय:.*$/gm, "");
    if (RX_ILL.test(q)) return ctx.split("\n").filter(function (l) { return !/^\[F\d+\]|^CHART FACTS|^VISITOR'S OWN|^TAROT|प्रश्न कुंडली|^(Method|Ascendant|Moon sign|Sun sign|Planets|Vimshottari|Mangal)/.test(l); }).join("\n") + "\nILLNESS RULE (above every other rule): this is about a serious illness, an operation or a pregnancy. Give NO astrology: no planet, house, dasha, card, no good or bad period, no word on whether or when someone gets well. 80–140 words: feel with them, say plainly that the doctor's treatment comes first and that a chart cannot tell the outcome, then two or three real helps (go along to the doctor, write questions down, share the care, a second opinion, look after your own sleep). If they pray, one line on prayer for strength of mind, never as a cure. End with a gentle question about how they are holding up. SUGGEST: three caring everyday questions, none on dates.";
    var noChart = function (c) { return c.split("\n").filter(function (l) { return !/^\[F\d+\]|^CHART FACTS|^VISITOR'S OWN|^TAROT|प्रश्न कुंडली|^(Method|Ascendant|Moon sign|Sun sign|Planets|Vimshottari|Mangal)/.test(l); }).join("\n"); };
    if (RX_DOUBT.test(q)) return noChart(ctx) + "\nDOUBT RULE (above every other rule): the visitor doubts you or this site. No chart, no planet, no remark on their mind or their stars, no report, no pep talk. 70–120 words, calm: doubt is sensible. What can be checked: planet positions and dasha dates are arithmetic, and any other kundali software gives the same. What they mean is tradition; it is not scientifically proven. The free kundali and the first questions cost nothing, prices are shown before paying. If money was paid and something went wrong, ask what happened and point to the WhatsApp payment help below the chat.";
    if (RX_BOT.test(q)) return noChart(ctx) + "\nWHO ARE YOU: say in one or two plain sentences that you are Jyotish Tark's AI astrologer, not a human; the chart is worked out by calculation and you explain it; for a human, astrologer Gyanendra Singh Tomar answers himself (written answer or a call). Then ask what they would like to know. No chart, no dates.";
    if (S.pfix === "tara" && /^TAROT/m.test(ctx)) return noChart(ctx.replace(/^TAROT/m, "CARDS")).replace(/^CARDS/m, "TAROT") + "\nCARDS ONLY: no kundali, planet, dasha, question chart or 'stars' in this answer.";
    if (RX_EX.test(q)) ctx = ctx.replace(/ ?(lovetime|marriagetime): [^|\n]*\|?/g, " ").replace(/^.*(विवाह|प्रेम) का समय:.*$/gm, "") + "\nSOMEONE WHO LEFT: never say that the bond is not over, that they will return or when; nobody's heart can be read from the visitor's chart, say this early and kindly. Then, from the chart, only what helps the visitor now, and one step: one honest message at most, respect a no, lean on friends. No report.";
    if (RX_BET.test(q)) return ctx.split("\n").filter(function (l) { return !/का समय/.test(l) || /VERDICTS/.test(l); }).join("\n").replace(/ ?(income|careertime): [^|\n]*\|?/g, " ") + "\nMONEY-RISK RULE (above every other rule): never give a period, month or year for shares, crypto, trading, lottery or betting, never say yes or no to buying, never name a share, fund or sector. Say that a chart cannot tell the market. You may say in one line from the chart how they tend to handle risk. Then plain sense: only money they can afford to lose, no loan for it, emergency money first, ask a SEBI-registered adviser. For betting and lottery say kindly to stay away. 90–150 words.";
    return ctx;
  }
  function context(q, full) { return context0(q, full).then(function (c) { c = S.pfix === "kp" || S.pfix === "num" ? c : guardFacts(q, c); lastCtx = c; return c; }); }
  function context0(q, full) {
    var parts = ["Now (IST): " + new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "full", timeStyle: "short" })];
    if (S.pfix === "num" || S.pfix === "kp") {
      lastDraw = null; lastFacts = null; var isN = S.pfix === "num";
      return (isN ? numCtx() : kpCtx()).catch(function () { return ""; }).then(function (x) {
        if (!isN) lastKp = x || "";
        return parts.concat(x || (isN ? "No numerology report yet: say that the reading needs the name and date of birth, which can be added with the button in this chat." : "No KP chart yet: say that KP needs the date, exact time and place of birth, which can be added with the button in this chat.")).join("\n");
      });
    }
    if (window.JT_PAGE_CTX) parts.push(String(window.JT_PAGE_CTX).slice(0, 2500) + "\n(The visitor is looking at this match now. Answer questions about 'us', 'our match' or 'this relationship' from it. The READING LANGUAGE line is only for the page summary; answer in the language of the question.)");
    lastDraw = drawTarot();
    // with the visitor's own chart at hand only Tara reads cards: a chart answer mixed with cards said two things at once
    if (!S.chart || S.pfix === "tara" || /tarot|टैरो|\bcards?\b|कार्ड|ট্যারো/i.test(q)) parts.push("TAROT — 3 cards shuffled and drawn by the website just now for this exact question (use ONLY under the QUICK TAROT rule): 1) Situation: " + lastDraw[0].c + (lastDraw[0].rev ? " (reversed)" : " (upright)") + "; 2) Hidden factor: " + lastDraw[1].c + (lastDraw[1].rev ? " (reversed)" : " (upright)") + "; 3) Outcome / advice: " + lastDraw[2].c + (lastDraw[2].rev ? " (reversed)" : " (upright)") + ".");
    return engineFacts(q, full).then(function (ef) {
      if (ef) parts.push(ef);
      if (!ef || ef.indexOf("[F1]") < 0 || !(S.chart && S.chart.eng)) if (S.chart) parts.push("VISITOR'S OWN CHART (Lahiri, worked out by our engine; they added it themselves):\n" + S.chart.sum);
      var mt = S.chart && String(S.chart.sum || "").match(/^MAHADASHA TABLE[^\n]*/m); if (mt && /दशा|dasha|দশা/i.test(q)) parts.push(mt[0]);
      return panchangReady();
    }).then(function () {
      var J = window.JTP, t = J.todayIn("Asia/Kolkata"), tm = new Date(Date.UTC(t[0], t[1] - 1, t[2] + 1));
      if (S.chart) parts.push("(The next lines are today's sky for panchang questions, NOT the visitor's birth star or birth chart.)");
      parts.push("TODAY: " + pday(J, t[0], t[1], t[2]));
      parts.push("TOMORROW: " + pday(J, tm.getUTCFullYear(), tm.getUTCMonth() + 1, tm.getUTCDate()));
      if (FEST_RX.test(q)) parts.push("UPCOMING (next 5 weeks, Lucknow): " + (festivals(J).join(" | ") || "none found"));
    }).catch(function () { /* panchang is optional */ }).then(function () { return parts.join("\n"); });
  }

  // ---------- the visitor's own chart ----------
  var RAS = ["Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo", "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces"];
  var NAK = ["Ashwini", "Bharani", "Krittika", "Rohini", "Mrigashira", "Ardra", "Punarvasu", "Pushya", "Ashlesha", "Magha", "Purva Phalguni", "Uttara Phalguni", "Hasta", "Chitra", "Swati", "Vishakha", "Anuradha", "Jyeshtha", "Mula", "Purva Ashadha", "Uttara Ashadha", "Shravana", "Dhanishtha", "Shatabhisha", "Purva Bhadrapada", "Uttara Bhadrapada", "Revati"];
  var PLS = ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn", "Rahu", "Ketu"];
  function ym(t) { var d = new Date(t); return MON[d.getUTCMonth()].slice(0, 3) + " " + d.getUTCFullYear(); }
  var lastUTC = null;
  function summary(o) {
    var r = window.JTCalc.chart(o), c = r.c, X = r.X, P = r.P, now = new Date();
    lastUTC = c.birthUTC;
    var lag = c.cusps[1].sign, m = P.Moon, pada = Math.floor((((m.lon % (40 / 3)) + 40 / 3) % (40 / 3)) / (10 / 3)) + 1;
    var lines = ["Method: Vedic Parashari — Lahiri ayanamsa, whole-sign houses from the ascendant, Vimshottari dasha (same as the site's free kundali). Do not use KP.", "Ascendant (lagna): " + RAS[lag - 1], "Moon sign (rashi): " + RAS[m.sign - 1] + "; birth nakshatra: " + NAK[m.nak - 1] + " pada " + pada, "Sun sign (sidereal): " + RAS[P.Sun.sign - 1]];
    lines.push("Planets (sign, house from ascendant): " + PLS.map(function (p) { return p + " " + RAS[P[p].sign - 1] + " h" + X.rh[p] + (P[p].retro && p !== "Rahu" && p !== "Ketu" ? " (R)" : ""); }).join("; "));
    try { var cd = window.JTKP.currentDasha(c.dasha, now); if (cd) lines.push("MAHADASHA TABLE (whole life): " + c.dasha.md.map(function (d) { return d.lord + " " + ym(d.start) + "–" + ym(d.end); }).join("; "), "Vimshottari dasha now: " + cd.md.lord + " mahadasha (till " + ym(cd.md.end) + "), " + cd.ad.lord + " antardasha (till " + ym(cd.ad.end) + ")"); } catch (e) { /* */ }
    try { var mg = X.manglik; lines.push("Mangal dosha: " + ({ none: "no", mild: "partial/mild", full: "yes" }[mg.level] || mg.level) + " (Mars in house " + mg.from.lagna + " from lagna, " + mg.from.moon + " from Moon, " + mg.from.venus + " from Venus" + (mg.cancel && mg.cancel.length ? "; " + mg.cancel.length + " reducing factor(s)" : "") + ")"); } catch (e) { /* */ }
    try {
      var ss = X.sadeSati(new Date(now.getTime() - 9 * 365.25 * 864e5), new Date(now.getTime() + 12 * 365.25 * 864e5)), t = now.getTime(), on = null, nx = null;
      ss.episodes.forEach(function (e) { if (t >= e.start && t < e.end) on = e; else if (e.start > t && !nx) nx = e; });
      lines.push("Shani sade sati: " + (on ? "running now (" + ym(on.start) + " – " + ym(on.end) + ")" : "not now" + (nx ? "; next " + ym(nx.start) + " – " + ym(nx.end) : "")));
      var dh = (ss.dhaiya || []).filter(function (d) { return t >= d.start && t < d.end; })[0];
      if (dh) lines.push("Shani dhaiya (Saturn " + dh.h + "th from Moon) running till " + ym(dh.end));
    } catch (e) { /* */ }
    return lines.join("\n");
  }

  // ---------- UI ----------
  var CSS = ".jt-ai[data-own] [data-k=chart],.jt-ai[data-own] [data-k=drop]{display:none!important}.jt-ai{display:flex;flex-direction:column;gap:8px;font-family:Mukta,system-ui,sans-serif;color:#2B1810}" +
    ".jt-ai-log{display:flex;flex-direction:column;gap:10px;max-height:min(52vh,430px);overflow-y:auto;padding:2px 2px 4px;overscroll-behavior:contain}.jt-ai-host{display:flex;flex-direction:column;overflow:hidden!important;padding:0!important}.jt-ai-host>.jt-ai{flex:1;min-height:0;gap:0}.jt-ai-host .jt-ai-log{flex:1;min-height:0;max-height:none;padding:18px 18px 12px}.jt-ai-host .jt-ai-foot{display:flex;flex-direction:column;gap:8px;padding:10px 14px 12px;background:#fff;border-top:1px solid #EADFC9;box-shadow:0 -8px 20px rgba(43,24,16,.05)}.jt-ai-host .jt-ai-chips{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;padding-bottom:2px}.jt-ai-host .jt-ai-chips>*{flex:none}.jt-ai-in{animation:jtaiIn .35s ease-out}@keyframes jtaiIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}.jt-ai-wel{text-align:center;padding:4px 2px 8px}.jt-ai-wheel{width:96px;height:96px;margin:0 auto 6px;animation:none}@keyframes jtaiSpin{to{transform:rotate(360deg)}}.jt-ai-wel h3{margin:4px 0 4px;font:700 22px/1.3 Mukta,system-ui,sans-serif;color:#4A1230}.jt-ai-wel>p{margin:0 auto 12px;max-width:440px;font-size:15.5px;line-height:1.55;color:#5B4636}.jt-ai-today{display:grid;gap:4px;text-align:left;margin:0 0 14px;padding:12px 14px;border-radius:16px;background:linear-gradient(135deg,#FFF6DF,#FDEBD0);border:1px solid #EBCF94;font-size:14.5px;color:#3B2416;min-height:84px}.jt-ai-today b.h{font-size:13px;letter-spacing:.04em;text-transform:uppercase;color:#9A3412}.jt-ai-today span{display:block}.jt-ai-today a{justify-self:start;color:#7A1F1F;font-weight:700}.jt-ai-sk{height:12px;border-radius:6px;background:linear-gradient(90deg,#F3E2BE,#FBF1DC,#F3E2BE);background-size:200% 100%;animation:jtaiSk 1.2s infinite}@keyframes jtaiSk{to{background-position:-200% 0}}.jt-ai-wel>p.jt-ai-k{max-width:none;margin:0 0 8px;text-align:left;font-weight:700;font-size:14px;color:#7A1F1F}.jt-ai-topics{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:10px}.jt-ai-topics button{display:flex;flex-direction:column;align-items:center;gap:4px;padding:12px 6px;border-radius:14px;border:1px solid #E8DCC4;background:#fff;color:#3B2416;font:600 14px/1.25 Mukta,system-ui,sans-serif;cursor:pointer;transition:transform .15s,border-color .15s,box-shadow .15s}.jt-ai-topics button i{font-style:normal;font-size:24px}.jt-ai-topics button:hover{transform:translateY(-2px);border-color:#B8892B;box-shadow:0 6px 16px rgba(122,31,31,.12)}.jt-ai-addc{display:flex;align-items:center;gap:12px;width:100%;text-align:left;padding:12px 14px;border-radius:16px;border:0;background:linear-gradient(120deg,#4A1230,#7A1F1F);color:#fff;cursor:pointer;font-family:Mukta,system-ui,sans-serif;box-shadow:0 8px 20px rgba(74,18,48,.25)}.jt-ai-addc i{font-style:normal;font-size:26px}.jt-ai-addc b{display:block;font-size:16px}.jt-ai-addc small{display:block;font-size:12.5px;color:#F1D99A;line-height:1.4}@media (max-width:420px){.jt-ai-topics{grid-template-columns:repeat(2,1fr)}}@media (prefers-reduced-motion:reduce){.jt-ai-wheel,.jt-ai-in,.jt-ai-sk{animation:none}}" +
    ".jt-ai-m{max-width:88%;padding:9px 12px;border-radius:14px;font-size:15.5px;line-height:1.55;word-wrap:break-word}" +
    ".jt-ai-m p{margin:0 0 6px}.jt-ai-m p:last-child{margin:0}.jt-ai-m ul{margin:2px 0 6px;padding-left:20px}.jt-ai-m li{margin:2px 0}.jt-ai-m a{color:#7A1F1F;font-weight:700;text-decoration:underline}" +
    ".jt-ai-u{align-self:flex-end;background:#7A1F1F;color:#fff;border-bottom-right-radius:4px}.jt-ai-b{align-self:flex-start;background:#FFFFFF;border:1px solid #E8DCC4;border-bottom-left-radius:4px}" +
    ".jt-ai-dots{display:inline-flex;gap:4px}.jt-ai-dots i{width:7px;height:7px;border-radius:50%;background:#B8892B;animation:jtaiB 1s infinite}.jt-ai-dots i:nth-child(2){animation-delay:.15s}.jt-ai-dots i:nth-child(3){animation-delay:.3s}" +
    "@keyframes jtaiB{0%,80%,100%{opacity:.3}40%{opacity:1}}@media (prefers-reduced-motion:reduce){.jt-ai-dots i{animation:none}}" +
    ".jt-ai-chips{display:flex;flex-wrap:wrap;gap:6px}.jt-ai-chips button,.jt-ai-chips a{min-height:36px;padding:6px 12px;border-radius:999px;border:1.5px solid #E2CFA4;background:#fff;color:#5A1414;font:600 14px Mukta,system-ui,sans-serif;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center}" +
    ".jt-ai-chips button:hover,.jt-ai-chips a:hover{border-color:#B8892B;background:#FFF8EA}" +
    ".jt-ai-f{display:flex;gap:6px;align-items:flex-end}.jt-ai-f textarea{flex:1;min-height:46px;max-height:120px;resize:none;padding:11px 12px;border:1.5px solid #D9C7A3;border-radius:12px;font:16px Mukta,system-ui,sans-serif;color:#2B1810;background:#fff}" +
    ".jt-ai-f textarea:focus{outline:3px solid #E9C46A;outline-offset:1px;border-color:#B8892B}.jt-ai-f button{min-width:52px;min-height:46px;border:0;border-radius:12px;background:#7A1F1F;color:#fff;font:700 15px Mukta,system-ui,sans-serif;cursor:pointer}" +
    ".jt-ai-pers[hidden]{display:none!important}.jt-ai-pers{display:flex;gap:6px;align-items:center;overflow-x:auto;padding:2px 2px 8px;scrollbar-width:none}.jt-ai-pers .lb{font-size:12px;color:#7A6656;white-space:nowrap}" +
    ".jt-ai-pers button{flex:0 0 auto;display:flex;flex-direction:column;align-items:center;gap:2px;border:1.5px solid transparent;border-radius:12px;background:none;padding:3px 5px;font:600 11.5px Mukta,system-ui,sans-serif;color:#4A3628;cursor:pointer}" +
    ".jt-ai-pers button i{display:flex;align-items:center;justify-content:center;width:34px;height:34px;border-radius:50%;font-style:normal;font-size:17px;box-shadow:0 0 0 2px #fff,0 0 0 3px #E8DCC4}" +
    ".jt-ai-pers button.cur i{box-shadow:0 0 0 2px #fff,0 0 0 4px #B8892B}.jt-ai-pers button[aria-pressed=true]{border-color:#B8892B;background:#FFF7E6}.jt-ai-pers .auto{align-self:center;padding:6px 9px;border:1px solid #E8DCC4;border-radius:999px;font-size:12px}" +
    ".jt-ai-who{display:flex;align-items:center;gap:7px;margin:0 0 6px}.jt-ai-who i{display:flex;align-items:center;justify-content:center;width:26px;height:26px;border-radius:50%;font-style:normal;font-size:14px}.jt-ai-who b{font-size:14px;color:#7A1F1F}.jt-ai-who small{font-size:11.5px;color:#7A6656}" +
    ".jt-ai-f button:disabled{opacity:.55;cursor:default}.jt-ai-note{margin:0;font-size:12px;line-height:1.45;color:#7A6656}" +
    ".jt-ai-m.jt-ai-wide{max-width:100%;width:100%;box-sizing:border-box}.jt-ai-card,.jt-ai-card *{box-sizing:border-box}.jt-ai-card{min-width:0;width:100%}" +
    ".jt-ai-card input,.jt-ai-card select{width:100%;min-width:0;max-width:100%;display:block}.jt-ai-card input[type=date],.jt-ai-card input[type=time]{-webkit-appearance:none;appearance:none;text-align:left}" +
    ".jt-ai-card .row>*{min-width:0}.jt-ai-card input[type=checkbox]{width:20px!important;height:20px;min-height:0!important;padding:0;margin:2px 0 0;flex:0 0 20px;display:inline-block;border-radius:4px;accent-color:#15803D}" +
    ".jt-ai-card{border:1px solid #E8DCC4;background:#FFFCF6;border-radius:14px;padding:10px 12px;display:grid;gap:8px}.jt-ai-card label{display:grid;gap:3px;font-size:13.5px;font-weight:600;color:#5A1414}" +
    ".jt-ai-card input{min-height:42px;padding:8px 10px;border:1.5px solid #D9C7A3;border-radius:10px;font:16px Mukta,system-ui,sans-serif;background:#fff;color:#2B1810}.jt-ai-card .row{display:flex;gap:6px}.jt-ai-card .row>*{flex:1}" +
    ".jt-ai-pl{list-style:none;margin:0;padding:0;border:1px solid #E8DCC4;border-radius:10px;background:#fff;max-height:170px;overflow:auto}.jt-ai-pl li{padding:8px 10px;cursor:pointer;font-size:14px}.jt-ai-pl li:hover,.jt-ai-pl li[aria-selected=true]{background:#FFF3D6}" +
    ".jt-ai-err{color:#9B1C1C;font-size:13.5px;margin:0}" +
    ".jt-ai-tarot{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin:0 0 8px}.jt-ai-tarot span{display:flex;flex-direction:column;align-items:center;text-align:center;gap:2px;padding:8px 4px;border-radius:10px;background:linear-gradient(160deg,#3B0F26,#5A1430);color:#fff}" +
    ".jt-ai-tarot i{font-style:normal;font-size:20px}.jt-ai-tarot b{font-size:12.5px;line-height:1.25}.jt-ai-tarot small{font-size:11px;color:#F1D99A}" +
    ".jt-aif-btn{position:fixed;right:16px;bottom:16px;z-index:9000;display:inline-flex;align-items:center;gap:8px;min-height:52px;padding:0 18px;border:0;border-radius:999px;background:#7A1F1F;color:#fff;font:700 16px Mukta,system-ui,sans-serif;box-shadow:0 8px 24px rgba(74,15,18,.3);cursor:pointer}" +
    ".jt-aif{position:fixed;right:16px;bottom:80px;z-index:9001;width:min(400px,calc(100vw - 24px));max-height:calc(100vh - 100px);display:flex;flex-direction:column;background:#fff;border:2px solid #B8892B;border-radius:18px;box-shadow:0 18px 50px rgba(43,24,16,.3);overflow:hidden}" +
    ".jt-aif-h{display:flex;align-items:center;gap:10px;padding:10px 12px;background:#7A1F1F;color:#fff}.jt-aif-h b{flex:1;font:700 16px Mukta,system-ui,sans-serif}.jt-aif-h button{width:40px;height:40px;border:0;border-radius:10px;background:rgba(255,255,255,.15);color:#fff;font-size:22px;cursor:pointer}" +
    ".jt-aif-b{padding:12px;overflow:auto}@media (max-width:480px){.jt-aif{right:8px;left:8px;width:auto;bottom:76px}}";
  var cssDone = false;
  function css() { if (cssDone) return; cssDone = true; var s = document.createElement("style"); s.textContent = CSS; document.head.appendChild(s); }

  var root = null, log = null, ta = null, sendBtn = null, busy = false, opts = {};
  // ---------- named experts: the same AI, a voice and focus per topic (rules: PERSONAS in ai-prompt.txt) ----------
  var PERS = {
    arjun: { n: ["पंडित अर्जुन", "Pandit Arjun"], r: ["कुंडली · करियर · नौकरी · धन", "Kundali · career · jobs · money"], i: "☀️", c: "#C2410C" },
    meera: { n: ["आचार्या मीरा", "Acharya Meera"], r: ["विवाह · प्रेम · मिलान · संतान", "Marriage · love · matching · children"], i: "💞", c: "#BE185D" },
    devvrat: { n: ["गुरु देवव्रत", "Guru Devvrat"], r: ["उपाय · मुहूर्त · साढ़ेसाती · गोचर", "Remedies · muhurat · Sade Sati · transits"], i: "🕉️", c: "#B45309" },
    tara: { n: ["तारा दीदी", "Tara Didi"], r: ["टैरो", "Tarot"], i: "🃏", c: "#6D28D9" },
    // reads the KP chart (jt-kp-ai.js), never the Parashari one
    kp: { n: ["आचार्य वेदांत", "Acharya Vedant"], r: ["KP पद्धति · काम · धन · घर", "KP system · work · money · home"], i: "🎯", c: "#0F766E" },
    // reads the numerology report (jt-num-ai.js)
    num: { n: ["आचार्या अनन्या", "Acharya Ananya"], r: ["अंक ज्योतिष · स्वभाव और नाम", "Numerology · nature and name"], i: "🔢", c: "#1D4ED8" }
  };
  var PRX = [
    ["tara", /tarot|टैरो|card|कार्ड/i],
    ["meera", /shaadi|shadi|शादी|विवाह|vivah|marriage|marry|love|pyaa?r|प्यार|प्रेम|prem|rishta|रिश्त|milan|मिलान|guna|गुण|partner|पति|पत्नी|husband|wife|ex\b|एक्स|breakup|santan|संतान|बच्च|child|pregnan/i],
    ["devvrat", /upay|उपाय|remed|muhurat|मुहूर्त|sade ?sati|साढ़े ?साती|साढ़ेसाती|dhaiya|ढैय्या|gochar|गोचर|transit|dosh|दोष|manglik|मांगलिक|kaal ?sarp|कालसर्प|pitra|पितृ|ratna|रत्न|gem|mantra|मंत्र|puja|पूजा|vrat|व्रत/i]
  ];
  var NEXTQ = {
    arjun: [["मेरी नौकरी कब लगेगी?", "When will I get a job?"], ["मेरे लिए कौन-सा करियर सही है?", "Which career suits me?"], ["धन लाभ कब होगा?", "When will money improve?"]],
    meera: [["मेरी शादी किस साल होगी?", "Which year will I marry?"], ["मेरा जीवनसाथी कैसा होगा?", "What will my partner be like?"], ["रिश्ते में मधुरता का उपाय?", "A remedy for harmony in my relationship?"]],
    devvrat: [["मेरे लिए सबसे सरल उपाय क्या है?", "What is the simplest remedy for me?"], ["शनि का असर कब तक रहेगा?", "How long will Saturn's effect last?"], ["अगले महीने का शुभ मुहूर्त?", "A good muhurat next month?"]],
    num: [["मेरा सबसे मज़बूत गुण क्या है?", "What is my strongest quality?"], ["मेरे लिए कौन-सा काम ठीक है?", "Which work suits me?"], ["लो शू ग्रिड में जो अंक नहीं है उसका क्या करूँ?", "What do I do about my missing numbers?"]],
    kp: [["मेरी कुंडली में सबसे मज़बूत क्या है?", "What is strongest in my chart?"], ["मेरे लिए नौकरी ठीक है या व्यापार?", "Is a job or a business better for me?"], ["अपना घर कब होगा?", "When will I have my own home?"]],
    tara: [["इसका परिणाम क्या होगा?", "What will the outcome be?"], ["मुझे अभी क्या करना चाहिए?", "What should I do now?"], ["अगले 3 महीने कैसे रहेंगे?", "How will the next 3 months go?"]]
  };
  // experts who also take voice calls (jt-call.js): ₹99 = 10 min, ₹11 a minute, first call 2 min free
  var CALLP = { arjun: 1, meera: 1, devvrat: 1 };
  // details saved in this browser (any form on the site, or said on a call) → the chart is added by itself
  var meP = null;
  function meChart() {   // one run at a time: the first question and the welcome both wait for the same chart
    if (S.chart || S.noMe) return Promise.resolve(false);
    if (meP) return meP;
    meP = meChart1(); meP.then(function () { meP = null; }); return meP;
  }
  function meChart1() {
    var me = {}; try { me = JSON.parse(localStorage.getItem("jt_me") || "{}") || {}; } catch (e) { me = {}; }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(me.dob || "") || me.lat == null || me.lat === "" || !me.place) return Promise.resolve(false);
    return useChart({ name: me.name || "", dob: me.dob, time: me.time || "", place: me.place, lat: +me.lat, lng: +me.lng, gender: me.gender || "" }).then(function () { S.chart.auto = 1; persist(); return true; }, function () { return false; });
  }
  function openCall() {
    var id = S.pfix && CALLP[S.pfix] ? S.pfix : "";
    if (!id) return;
    if (!S.chart) return meChart().then(function () { openCall2(id); });
    openCall2(id);
  }
  function openCall2(id) {
    try { if (window.gtag) window.gtag("event", "call_button", { persona: id }); } catch (e) { /* */ }
    script("jt-call.js?v=202612241561").then(function () {
      window.JTCall.open({ persona: id, hasChart: !!S.chart,
        getCtx: function (q) { return context(q || "", true); },
        addChart: function () { if (root && root.isConnected) chartForm(); },
        // shown on the caller's own screen only: whose chart this is. A chart left over from a form filled for someone else must not pass as theirs
        chartInfo: function () { return (S.chart && S.chart.det) || null; },
        dropChart: function () { S.chart = null; S.noMe = 1; persist(); if (root && root.isConnected) chips(); },
        setChart: callChart });
    }).catch(function () { bubble("b", md(T("कॉल अभी नहीं खुल सकी — इंटरनेट जाँचकर फिर कोशिश करें।", "The call couldn't open — check the connection and try again."))); });
  }
  // a chart from birth details the caller said aloud on a call: the place goes through the same city list as the form.
  // Their own chart is kept in this browser (chat state, and "my details" if empty); someone else's is used for the call only.
  function callChart(a) {
    a = a || {};
    var dob = String(a.date || "").trim(), tm = String(a.time || "").trim(), pl = String(a.place || "").trim(), other = String(a.who || "") === "other";
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dob) || isNaN(Date.parse(dob))) return Promise.resolve({ ok: false, error: "date_not_clear", say: "Ask for the date of birth again (day, month, year)." });
    if (tm && !/^\d{1,2}:\d{2}$/.test(tm)) tm = "";
    return chartReady().then(function () {
      var hit = window.BirthChartCalculator.searchPlaces(pl, 1)[0];
      if (!hit) return { ok: false, error: "place_not_found", say: "Ask for the nearest big city or district of birth." };
      var keep = S.chart, o = { name: String(a.name || "").slice(0, 40), dob: dob, time: tm ? ("0" + tm).slice(-5) : "", place: hit.label, lat: hit.lat, lng: hit.lng };
      return useChart(o).then(function () { return context("", true); }).then(function (facts) {
        facts = String(facts || "").split("\n").filter(function (l) { return !/^TAROT/.test(l); }).join("\n").replace(/^CHART FACTS \(cite[^\n]*$/m, "CHART FACTS:").replace(/\[F\d+\]\s*/g, "- ").slice(0, 16000);
        if (other) { S.chart = keep; persist(); }
        else try { var me = JSON.parse(localStorage.getItem("jt_me") || "{}"); localStorage.setItem("jt_me", JSON.stringify({ name: o.name || (me.dob === o.dob ? me.name : "") || "", dob: o.dob, time: o.time, place: o.place, lat: o.lat, lng: o.lng })); } catch (e) { /* */ }
        try { if (window.gtag) window.gtag("event", "call_chart_spoken", { who: other ? "other" : "self", time: o.time ? 1 : 0 }); } catch (e) { /* */ }
        return { ok: true, place: hit.label, date: o.dob, time: o.time || "unknown (Moon-sign reading)", saved_in_browser: !other, chart_facts: facts };
      });
    }).catch(function () { return { ok: false, error: "could_not_calculate", say: "Apologise and continue with general guidance." }; });
  }
  function maybeCall() { if (window.JT_AI_CALLNOW && S.pfix && CALLP[S.pfix]) { window.JT_AI_CALLNOW = 0; setTimeout(openCall, 250); } }
  function takePagePersona() {
    var id = window.JT_AI_PERSONA; if (!id || !PERS[id]) return false;
    window.JT_AI_PERSONA = "";
    var changed = S.pfix !== id;
    if (changed && S.hist.length) { S.hist = []; S.pro = 0; S.answered = 0; }   // a new expert = a new conversation
    S.pfix = id; S.plast = id; persist(); return changed ? "new" : true;
  }
  function pickPersona(q) { takePagePersona(); if (S.pfix && PERS[S.pfix]) return S.pfix; for (var i = 0; i < PRX.length; i++) if (PRX[i][1].test(q)) return PRX[i][0]; return "arjun"; }
  var ABROAD = (function () { try { var z = Intl.DateTimeFormat().resolvedOptions().timeZone || ""; return !!z && !/^Asia\/(Kolkata|Calcutta|Kathmandu)$/.test(z); } catch (e) { return false; } })();
  function whoHTML(id) { var p = PERS[id]; return p ? '<div class="jt-ai-who"><i style="background:' + p.c + '">' + p.i + "</i><b>" + esc(T(p.n[0], p.n[1])) + "</b><small>" + esc(T(p.r[0], p.r[1])) + "</small></div>" : ""; }
  // the chat window's header shows the chosen expert (restored to "Jyotish Expert" in the general chat)
  function headFor() {
    var el = root, hd = null; for (var i = 0; i < 6 && el && !hd; i++) { el = el.parentElement; hd = el && el.querySelector(".jtx-head"); }
    if (!hd) return;
    var b = hd.querySelector(".jtx-ttl b"), sm = hd.querySelector(".jtx-ttl small"), orb = hd.querySelector(".jtx-orb");
    if (!b || !sm || !orb) return;
    if (!hd.dataset.t0) { hd.dataset.t0 = b.textContent; hd.dataset.s0 = sm.innerHTML; hd.dataset.o0 = orb.innerHTML; }
    var P = S.pfix && PERS[S.pfix];
    var cb = hd.querySelector("[data-jtx-call]");
    if (P && CALLP[S.pfix]) {
      if (!cb) { cb = document.createElement("button"); cb.type = "button"; cb.setAttribute("data-jtx-call", ""); cb.setAttribute("aria-label", T("कॉल करें", "Call")); cb.textContent = "📞";
        cb.style.cssText = "flex:none;width:44px;height:44px;border-radius:14px;border:1px solid rgba(255,255,255,.3);background:#16A34A;color:#fff;font-size:20px;cursor:pointer;margin-right:6px";
        var nb = hd.querySelector('[data-jtx="new"]'); if (nb && nb.parentNode) nb.parentNode.insertBefore(cb, nb); else hd.appendChild(cb);
        cb.addEventListener("click", function () { openCall(); }); }
    } else if (cb) cb.remove();
    if (P) { b.textContent = T(P.n[0], P.n[1]); sm.innerHTML = "<i></i>" + esc(T(P.r[0], P.r[1])) + " · " + T("ऑनलाइन", "online"); orb.innerHTML = '<span style="display:flex;align-items:center;justify-content:center;width:100%;height:100%;border-radius:50%;background:' + P.c + ';font-size:22px">' + P.i + "</span>"; }
    else { b.textContent = hd.dataset.t0; sm.innerHTML = hd.dataset.s0; orb.innerHTML = hd.dataset.o0; }
  }
  function persBar() {
    var bar = root.querySelector(".jt-ai-pers"); if (!bar) return;
    headFor(); if (S.pfix === "num" || (S.pfix === "kp" && window.JT_KP_CTX)) root.setAttribute("data-own", "1"); else root.removeAttribute("data-own");
    if (S.pfix && PERS[S.pfix]) { bar.hidden = true; bar.innerHTML = ""; return; }   // one expert's chat: no other choices on screen
    bar.hidden = false;
    var cur = S.pfix || S.plast || "arjun";
    bar.innerHTML = '<span class="lb">' + esc(T("किससे पूछें?", "Ask whom?")) + "</span>" + ["arjun", "meera", "devvrat", "num", "kp", "tara"].map(function (id) {
      var p = PERS[id]; return '<button type="button" data-pers="' + id + '" aria-pressed="' + (S.pfix === id) + '" class="' + (cur === id ? "cur" : "") + '" title="' + esc(T(p.r[0], p.r[1])) + '"><i style="background:' + p.c + '">' + p.i + "</i><span>" + esc(T(p.n[0], p.n[1]).split(" ").slice(-1)[0]) + "</span></button>";
    }).join("") + '<button type="button" data-pers="auto" aria-pressed="' + (!S.pfix) + '" class="auto">' + esc(T("अपने-आप", "Auto")) + "</button>";
  }
  function bubble(who, html) { var d = document.createElement("div"); d.className = "jt-ai-m jt-ai-in " + (who === "u" ? "jt-ai-u" : "jt-ai-b"); d.innerHTML = html; log.appendChild(d); log.scrollTop = log.scrollHeight; return d; }
  function greet() {
    return md(T("नमस्ते 🙏 मैं ज्योतिष तर्क का AI सहायक हूँ। अपनी बात या परेशानी लिखिए — मैं बताऊँगा कि आपको क्या करना चाहिए। आज का पंचांग, त्योहार, सेवाएँ और दाम भी पूछ सकते हैं।" + (S.chart ? "\nआपकी कुंडली जुड़ी है — उसी के अनुसार बताऊँगा।" : "\nअपनी बात के लिए नीचे **✨ मेरी कुंडली जोड़ें** दबाएँ, तो आपकी कुंडली देखकर बताऊँगा।"),
      "Namaste 🙏 I'm the Jyotish Tark AI helper. Tell me what's on your mind and I'll tell you what you can do. You can also ask about today's panchang, festivals, services and prices." + (S.chart ? "\nYour chart is added — I'll answer from it." : "\nFor personal questions, press **✨ Add my chart** below and I'll look at your chart.")));
  }

  var WHEEL = (function () {
    var t = "";
    for (var i = 0; i < 12; i++) {
      var a = i * Math.PI / 6, c = Math.cos(a), s = Math.sin(a);
      t += '<line x1="' + (50 + 30 * c).toFixed(1) + '" y1="' + (50 + 30 * s).toFixed(1) + '" x2="' + (50 + 46 * c).toFixed(1) + '" y2="' + (50 + 46 * s).toFixed(1) + '"/>';
      var b = a + Math.PI / 12; t += '<circle cx="' + (50 + 38 * Math.cos(b)).toFixed(1) + '" cy="' + (50 + 38 * Math.sin(b)).toFixed(1) + '" r="' + (i % 3 ? 1.6 : 2.6) + '" fill="#B8892B" stroke="none"/>';
    }
    return '<svg class="jt-ai-wheel" viewBox="0 0 100 100" aria-hidden="true"><defs><radialGradient id="jtaiSun" cx="40%" cy="35%"><stop offset="0" stop-color="#FFF3C4"/><stop offset=".5" stop-color="#E9B949"/><stop offset="1" stop-color="#B8892B"/></radialGradient></defs>' +
      '<g fill="none" stroke="#D4B06A" stroke-width=".9"><circle cx="50" cy="50" r="46"/><circle cx="50" cy="50" r="30"/>' + t + '</g><circle cx="50" cy="50" r="14" fill="url(#jtaiSun)"/><path d="M50 41l2.4 6.6 6.6 2.4-6.6 2.4L50 59l-2.4-6.6L41 50l6.6-2.4z" fill="#fff" opacity=".9"/></svg>';
  })();
  function welcome() {
    var d = document.createElement("div"); d.className = "jt-ai-wel";
    var P = S.pfix && PERS[S.pfix];
    if (P) {   // the chosen expert's own welcome
      d.innerHTML = '<div style="width:92px;height:92px;margin:4px auto 8px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:44px;background:' + P.c + ';box-shadow:0 0 0 4px #fff,0 0 0 6px #E8C77A,0 10px 24px rgba(0,0,0,.18)" aria-hidden="true">' + P.i + "</div>" +
        "<h3>" + T("नमस्ते 🙏 मैं " + P.n[0] + " हूँ", "Namaste 🙏 I'm " + P.n[1], "নমস্কার 🙏 আমি " + (BNX[P.n[1]] || P.n[1])) + "</h3><p>" +
        T(P.r[0] + " — जो भी मन में है, अपने शब्दों में पूछिए। पहले " + (S.free || 11) + " प्रश्न मुफ़्त, बिना लॉगिन।", P.r[1] + " — ask whatever is on your mind, in your own words. Your first " + (S.free || 11) + " questions are free, no login.", (BNX[P.r[1]] || P.r[1]) + " — মনে যা আছে নিজের ভাষায় জিজ্ঞেস করুন। প্রথম " + (S.free || 11) + "টি প্রশ্ন বিনামূল্যে, লগইন ছাড়াই।") + "</p>" +
        (CALLP[S.pfix] ? '<button type="button" class="jt-ai-addc" data-k="call" style="background:linear-gradient(120deg,#15803D,#16A34A);margin:0 0 12px;box-shadow:0 8px 20px rgba(21,128,61,.3)"><i aria-hidden="true">📞</i><span><b>' + T(P.n[0] + " से फ़ोन की तरह बात करें", "Talk to " + P.n[1] + " like a phone call") + "</b><small style=\"color:#DCFCE7\">" +
          T("₹99 में 10 मिनट · या ₹11/मिनट · पहली कॉल के 2 मिनट मुफ़्त", "₹99 for 10 min · or ₹11/min · first call 2 min free") + "</small></span></button>" : "") +
        '<div class="jt-ai-chips" style="justify-content:center;flex-wrap:wrap;margin:0 0 12px">' + (NEXTQ[S.pfix] || []).map(function (x) { var q = T(x[0], x[1]); return '<button type="button" data-q="' + esc(q) + '">💬 ' + esc(q) + "</button>"; }).join("") + "</div>" +
        (S.pfix === "num" ? (ownHave() ? "" : '<button type="button" class="jt-ai-addc" data-k="num"><i aria-hidden="true">🔢</i><span><b>' + T("मेरे अंक निकालें", "Work out my numbers") + "</b><small>" + T("बस नाम और जन्मतिथि चाहिए।", "Only your name and date of birth.") + "</small></span></button>") :
          S.pfix === "kp" && !ownHave() ? '<button type="button" class="jt-ai-addc" data-k="chart"><i aria-hidden="true">✨</i><span><b>' + T("मेरी KP कुंडली बनाएँ", "Make my KP chart") + "</b><small>" + T("जन्म तिथि, सही समय और जगह चाहिए।", "Needs your date, exact time and place of birth.") + "</small></span></button>" :
         S.chart ? "" : '<button type="button" class="jt-ai-addc" data-k="chart"><i aria-hidden="true">✨</i><span><b>' + T("मेरी कुंडली जोड़ें — मेरे लिए सटीक उत्तर", "Add my chart — answers for me") + "</b><small>" +
          T("आपकी अपनी कुंडली देखकर उत्तर। नाम या फ़ोन नहीं माँगा जाता।", "Answers from your own chart. No name or phone asked.") + "</small></span></button>");
      log.appendChild(d); return;
    }
    d.innerHTML = WHEEL + "<h3>" + T("नमस्ते 🙏 मैं ज्योतिष एक्सपर्ट हूँ", "Namaste 🙏 I'm Jyotish Expert") + "</h3><p>" +
      T("मैं वैदिक ज्योतिष का AI सहायक हूँ। बताइए, मैं आपकी क्या मदद कर सकता हूँ?", "I'm an AI helper for Vedic astrology. How can I help you today?") + "</p><p>" +
      T("करियर, विवाह, धन, दशा या आज का दिन — जो भी जानना हो, अपने शब्दों में लिखिए। पहले " + (S.free || 11) + " प्रश्न मुफ़्त, बिना लॉगिन।", "Career, marriage, money, your dasha or just today — ask in your own words. Your first " + (S.free || 11) + " questions are free, no login needed.", "কেরিয়ার, বিয়ে, টাকাপয়সা, দশা বা আজকের দিন — যা জানতে চান নিজের ভাষায় লিখুন। প্রথম " + (S.free || 11) + "টি প্রশ্ন বিনামূল্যে, লগইন ছাড়াই।") + "</p>" +
      (S.chart ? "" : '<button type="button" class="jt-ai-addc" data-k="chart"><i aria-hidden="true">✨</i><span><b>' + T("मेरी कुंडली जोड़ें — सटीक उत्तर पाएँ", "Add my chart — get answers for you") + "</b><small>" +
        T("लग्न, राशि, दशा, साढ़ेसाती देखकर उत्तर। नाम या फ़ोन नहीं माँगा जाता।", "Answers from your ascendant, sign, dasha and sade sati. No name or phone asked.") + "</small></span></button>");
    log.appendChild(d);
  }
  function reset() { S.hist = []; S.pro = 0; S.pfix = ""; S.plast = ""; persist(); }   // "New chat" returns to the general Jyotish Expert
  function acctToken() { try { var a = JSON.parse(localStorage.getItem("jt-acct") || "null"); return (a && a.token) || ""; } catch (e) { return ""; } }
  function chips() {
    var c = [].filter.call(root.querySelectorAll(".jt-ai-chips"), function (x) { return !x.closest(".jt-ai-log"); })[0], sug = S.pfix && PERS[S.pfix] ? [] /* the expert's own welcome already offers their questions */ : (!S.hist.length && window.JT_AI_SUGGEST ? window.JT_AI_SUGGEST().slice(0, 2) : []);
    c.innerHTML = sug.map(function (q) { return '<button type="button" data-q="' + esc(q) + '">💬 ' + esc(q) + "</button>"; }).join("") + '<button type="button" data-k="refer">🎁 ' + T("दोस्त को भेजें, इनाम पाएँ", "Invite a friend, get a gift") + "</button>" + ('<button type="button" data-q="' + esc(T("रिपोर्ट या कॉल का भुगतान कैसे करूँ?", "How do I pay for a report or a call?")) + '">💰 ' + T("भुगतान कैसे करें", "How to pay") + "</button>") + (S.chart ? '<button type="button" data-k="drop">🗑 ' + T("कुंडली हटाएँ", "Remove my chart") + "</button>" : '<button type="button" data-k="chart">✨ ' + T("मेरी कुंडली जोड़ें", "Add my chart") + "</button>") +
      (window.jtBotOpen && !EN ? '<button type="button" data-k="book">📞 ' + T("परामर्श बुक करें", "Book a consultation") + "</button>" : '<a href="' + esc(ROOT + "consultation.html") + '">📞 ' + T("परामर्श बुक करें", "Book a consultation") + "</a>") +
      '<a href="https://wa.me/919236491389?text=' + encodeURIComponent(T("नमस्ते 🙏 भुगतान के बारे में (jyotishtark.in से)", "Namaste 🙏 about a payment (from jyotishtark.in)")) + '" target="_blank" rel="noopener">💬 ' + T("WhatsApp: भुगतान में मदद", "WhatsApp: payment help") + "</a>";
  }
  var hostEl = null;
  function mount(host, o) {
    css(); opts = o || {}; busy = false;
    if (hostEl) hostEl.removeEventListener("click", onClick);
    hostEl = host;
    host.innerHTML = (opts.back ? '<button type="button" class="jt-bot-back" data-ai="back">← ' + T("मुख्य मेनू", "Menu") + "</button>" : "") +
      '<div class="jt-ai"><div class="jt-ai-pers" role="group"></div><div class="jt-ai-log" role="log" aria-live="polite"></div><div class="jt-ai-foot"><div class="jt-ai-chips"></div>' +
      '<form class="jt-ai-f" novalidate><label class="sr-only" for="jtAiQ" style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)">' + T("आपका प्रश्न", "Your question") + '</label>' +
      '<textarea id="jtAiQ" rows="1" maxlength="700" placeholder="' + esc(T("अपना प्रश्न लिखें…", "Type your question…")) + '"></textarea><button type="submit" aria-label="' + esc(T("भेजें", "Send")) + '">➤</button></form>' +
      '<p class="jt-ai-note">' + T("AI से गलती हो सकती है; बड़े फ़ैसलों से पहले ज्योतिषी से बात करें। नाम या फ़ोन न लिखें।", "AI can make mistakes; talk to the astrologer before big decisions. Don't type your name or phone.") + "</p></div></div>";
    root = host.querySelector(".jt-ai"); log = root.querySelector(".jt-ai-log"); ta = root.querySelector("textarea"); sendBtn = root.querySelector(".jt-ai-f button");
    script("jt-voice.js?v=3").then(function () { if (window.JTVoice) window.JTVoice.attach(ta, { lang: LANG, before: sendBtn }); }).catch(function () { /* typing still works */ });
    if (host.classList && opts.full) host.classList.add("jt-ai-host");
    takePagePersona();
    if (!S.hist.length) welcome();  // a returning visitor just sees the conversation, no second greeting
    S.hist.forEach(function (h) { bubble(h.r === "u" ? "u" : "b", h.r === "u" ? esc(h.t) : whoHTML(h.p) + md(h.t)); });
    persBar();
    chips();
    root.querySelector(".jt-ai-f").addEventListener("submit", function (e) { e.preventDefault(); ask(ta.value); });
    ta.addEventListener("keydown", function (e) { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); ask(ta.value); } });
    ta.addEventListener("input", function () { ta.style.height = "auto"; ta.style.height = Math.min(ta.scrollHeight, 120) + "px"; });
    host.addEventListener("click", onClick);
    if (opts.q) ask(opts.q); else setTimeout(function () { try { ta.focus({ preventScroll: true }); } catch (e) { /* */ } }, 50);
    maybeCall(); giftCheck();
    if (!S.chart && S.pfix !== "num" && !(S.pfix === "kp" && (window.JT_KP_CTX || opts.q))) meChart().then(function (ok) { if (ok && root && root.isConnected) { var ac = root.querySelector('.jt-ai-wel [data-k="chart"]'); if (ac) ac.remove(); bubble("b", md(T("✅ आपकी सहेजी जन्म-जानकारी से कुंडली जोड़ दी है — अब उत्तर आपकी अपनी कुंडली से आएँगे। (बदलनी हो तो “मेरी कुंडली हटाएँ” दबाएँ)", "✅ Your chart was added from the birth details saved in this browser — answers now come from your own chart. (To change it, press “Remove my chart”.)", "✅ এই ব্রাউজারে রাখা জন্মতথ্য থেকে আপনার কুণ্ডলী যোগ করা হয়েছে — এখন উত্তর আসবে আপনার নিজের কুণ্ডলী থেকে। (বদলাতে “আমার কুণ্ডলী সরান” চাপুন)"))); chips(); } });
  }
  function onClick(e) {
    // report links inside answers: count which expert's suggestion was opened
    var lk = e.target.closest(".jt-ai-b a[href]");
    if (lk) { try { if (window.gtag) window.gtag("event", "ai_link_click", { link_url: lk.getAttribute("href"), persona: S.plast || "" }); } catch (x) { /* */ } }
    var pb = e.target.closest("[data-pers]");
    if (pb) {
      var id = pb.dataset.pers; if (id === "kp" || id === "num") { S.hist = []; S.pro = 0; }   // another system = a new conversation
      S.pfix = id === "auto" ? "" : id; if (S.pfix) S.plast = S.pfix; persist(); persBar();
      if (S.pfix) { if (!S.hist.length) { mount(hostEl, Object.assign({}, opts, { q: "" })); return; } var P = PERS[S.pfix]; bubble("b", whoHTML(S.pfix) + md(T("नमस्ते 🙏 मैं " + P.n[0] + " हूँ — " + P.r[0] + " पर पूछिए।", "Namaste 🙏 I'm " + P.n[1] + " — ask me about " + P.r[1].toLowerCase() + ".", "নমস্কার 🙏 আমি " + (BNX[P.n[1]] || P.n[1]) + " — " + (BNX[P.r[1]] || P.r[1]) + " নিয়ে জিজ্ঞেস করুন।"))); }
      try { if (window.gtag) window.gtag("event", "ai_persona_pick", { persona: id }); } catch (x) { /* */ }
      return;
    }
    var b = e.target.closest("[data-q],[data-k],[data-ai]"); if (!b) return;
    if (b.dataset.ai === "back") { e.currentTarget.removeEventListener("click", onClick); hostEl = null; if (opts.back) opts.back(); return; }
    if (b.dataset.q) return ask(b.dataset.q);
    var k = b.dataset.k;
    if (k === "book" && window.jtBotOpen) return window.jtBotOpen("book");
    if (k === "drop") { S.chart = null; S.noMe = 1; persist(); chips(); bubble("b", md(T("आपकी कुंडली हटा दी गई।", "Your chart has been removed."))); return; }
    if (k === "chart") return chartForm();
    if (k === "num") return numForm();
    if (k === "call") return openCall();
    if (k === "refer") return openRefer();
  }
  // KP and numerology cannot say anything without the person's details: ask for them first, so no free question is spent on it
  var skipOwn = 0, triedMe = 0, reask = "";
  // "Rajesh 13 9 1979 4 30pm bombay" typed as a message: the AI cannot work out a chart, so the form opens filled in, to be checked and sent
  function typedBirth(q) {
    var s = " " + String(q).replace(/[०-९]/g, function (c) { return c.charCodeAt(0) - 0x966; }).replace(/[০-৯]/g, function (c) { return c.charCodeAt(0) - 0x9E6; }).toLowerCase() + " ";
    var M = [/^(jan|जन)/, /^(feb|फर|फ़र)/, /^(mar|मार)/, /^(apr|अप)/, /^(may|मई)/, /^(jun|जून)/, /^(jul|जुल)/, /^(aug|अग)/, /^(sep|सित)/, /^(oct|अक)/, /^(nov|नव)/, /^(dec|दिस)/];
    var m = s.match(/(\d{1,2})(?:st|nd|rd|th)?\s*[\s\/.,-]\s*(\d{1,2}|[a-z]{3,9}|[\u0900-\u097F]{2,8})\s*[\s\/.,-]\s*((?:19|20)\d\d)(?!\d)/), d, mo, y;
    if (m) { d = +m[1]; y = +m[3]; mo = +m[2] || 0; if (!mo) M.forEach(function (r, i) { if (r.test(m[2])) mo = i + 1; }); }
    else if ((m = s.match(/((?:19|20)\d\d)-(\d{1,2})-(\d{1,2})/))) { y = +m[1]; mo = +m[2]; d = +m[3]; }
    if (!m || !(d >= 1 && d <= 31 && mo >= 1 && mo <= 12) || y > new Date().getFullYear()) return null;
    var rest = s.replace(m[0], " "), tm = rest.match(/(\d{1,2})(?:\s*[:.\s]\s*(\d{2}))?\s*(a\.?m\.?|p\.?m\.?|बजे|baje)(?![a-z])/) || rest.match(/(\d{1,2})\s*[:.]\s*(\d{2})()/), time = "";
    if (tm) {
      var h = +tm[1], mi = +(tm[2] || 0), pm = /^p/.test(tm[3] || "") || /शाम|रात|दोपहर|shaam|\bsham\b|raat|dopahar|evening|night/.test(rest), am = /^a/.test(tm[3] || "") || /सुबह|subah|morning/.test(rest);
      if (pm && !am && h < 12 && !(/रात|raat|night/.test(rest) && h < 5)) h += 12; if (am && h === 12) h = 0;
      if (h < 24 && mi < 60) time = (h < 10 ? "0" : "") + h + ":" + (mi < 10 ? "0" : "") + mi; rest = rest.replace(tm[0], " ");
    }
    var said = /जन्म|dob|birth|\bborn\b|janm|janam|पैदा/.test(rest), w = rest.replace(/जन्म(तिथि|स्थान|समय)?|date|time|place|birth|\bborn\b|\bof\b|\bdob\b|janm\S*|janam\S*|तिथि|समय|स्थान|तारीख़?|मेरा|मेरी|नाम|\bmera\b|\bmeri\b|\bmy\b|\bname\b|\bis\b|\bhai\b|है|सुबह|शाम|रात|दोपहर|subah|shaam|\bsham\b|raat|dopahar|morning|evening|night|\bat\b|\bin\b|\bon\b|\bko\b|को|में|\bme\b|\bmein\b/g, " ").match(/[a-z\u0900-\u097F]{2,}/g) || [];
    if (!time && !said && w.length > 3) return null;             // "3 march 2024 ko shaadi hui thi": a date in a story, not a birth
    if (!said && w.length > 6) return null;
    return { d: y + "-" + (mo < 10 ? "0" : "") + mo + "-" + (d < 10 ? "0" : "") + d, t: time, w: w, only: w.length <= 4 && !/[?？]/.test(q) };
  }
  function needDetails(q) {
    var tb = typedBirth(q);
    if (tb && !(S.pfix === "num" ? S.num : S.chart)) {
      var before = S.hist.filter(function (h) { return h.r === "u" && !typedBirth(h.t); }).pop();
      ta.value = ""; bubble("u", esc(q));
      bubble("b", whoHTML(S.pfix) + md(T("जन्म विवरण मिल गया। सही कुंडली गणना से बनती है, इसलिए नीचे एक बार जाँचकर “जोड़ें” दबाइए।", "Got your birth details. The chart has to be worked out properly, so please check them below and press “Add”.")));
      var nq = tb.only ? (before && before.t) || T("मेरी कुंडली की मुख्य बातें बताइए", "Tell me the main points of my chart") : q;
      reask = nq;
      if (S.pfix === "num") numForm(nq, tb); else chartForm(nq, tb);
      return true;
    }
    if ((S.pfix !== "kp" && S.pfix !== "num") || skipOwn === S.pfix || ownHave() || /भुगतान|कीमत|दाम|payment|\bpay\b|price|refund|পেমেন্ট|দাম/i.test(q)) return false;
    if (S.pfix === "kp" && !S.chart && !triedMe) { triedMe = 1; meChart().then(function () { ask(q); }); return true; }
    ta.value = ""; bubble("u", esc(q));
    bubble("b", whoHTML(S.pfix) + md(S.pfix === "num" ? T("आपके अंक देखकर ही सही उत्तर दूँगी। नाम और जन्मतिथि भर दीजिए।", "I answer from your own numbers. Please fill in your name and date of birth.") : T("KP में उत्तर जन्म के सही समय से निकलता है। जन्म तिथि, समय और जगह भर दीजिए।", "KP works from the exact time of birth. Please fill in the date, time and place.")));
    reask = q; if (S.pfix === "num") numForm(q); else chartForm(q); return true;
  }
  function numForm(q, tb) {
    var me = {}; try { me = JSON.parse(localStorage.getItem("jt_me") || "{}") || {}; } catch (e) { me = {}; }
    var v = S.num || { n: (S.chart && S.chart.det && S.chart.det.name) || me.name || "", d: (S.chart && S.chart.det && S.chart.det.dob) || me.dob || "" }; if (tb) v = { n: v.n, d: tb.d };
    var box = bubble("b", '<form class="jt-ai-card" novalidate><b>' + T("अपने अंक निकालें", "Work out your numbers") + "</b><label>" + T("नाम (अंग्रेज़ी में, जैसा लोग बुलाते हैं)", "Name (in English letters, as people call you)") + '<input name="n" autocomplete="name" maxlength="60" value="' + esc(v.n || "") + '"></label><label>' + T("जन्म तिथि", "Date of birth") + '<input type="date" name="d" min="1900-01-01" max="2100-12-31" required value="' + esc(v.d || "") + '"></label><p class="jt-ai-err" role="alert"></p><div class="row"><button type="submit" class="jt-bot-send" style="margin:0">' + T("अंक देखें", "Show my numbers") + '</button><button type="button" data-x="1" class="jt-bot-back" style="margin:0">' + T("रहने दें", "Cancel") + '</button></div><small style="font-size:12px;color:#7A6656">' + T("नाम के अंक निकालने के लिए नाम और उसके अंक AI को जाते हैं।", "To read the name number, your name and its numbers go to the AI.") + "</small></form>");
    box.classList.add("jt-ai-wide"); var f = box.querySelector("form"), err = f.querySelector(".jt-ai-err");
    f.addEventListener("click", function (e) { if (e.target.dataset.x) { box.remove(); if (q) { skipOwn = S.pfix; ta.value = q; } } });
    f.addEventListener("submit", function (e) {
      e.preventDefault(); if (!f.d.value) { err.textContent = T("जन्म तिथि भरें।", "Please enter the date of birth."); f.d.focus(); return; }
      S.num = { n: (f.n.value || "").trim(), d: f.d.value }; window.JT_NUM_CTX = ""; persist(); box.remove(); chips(); var a = log.querySelector('.jt-ai-addc[data-k="num"]'); if (a) a.remove();
      if (q) return ask(q);
      bubble("b", md(T("✅ आपके अंक तैयार हैं। अब पूछिए।", "✅ Your numbers are ready. Now ask.")));
    });
  }
  // A remedy only for someone who asked for one: the model keeps adding a lamp or a mantra to every answer about a chart
  var RX_ASK = /उपाय|उपचार|टोटक|मंत्र|मन्त्र|पूजा|दान|व्रत|रत्न|दोष|शांति|शान्ति|क्या कर(ूँ|ूं|ना|ें)|कैसे (ठीक|दूर|कम|सुधर)|त्योहार|मुहूर्त|एकादशी|प्रतिकार|রত্ন|মন্ত্র|পূজা|প্রতিকার|remed|mantra|puja|pooja|upay|upaay|gem|stone|dosh|what (should|can) i do|kya kar/i;
  var RX_DO = /ॐ|मंत्र|मन्त्र|जाप|जप कर|दीपक|दीया जला|दान कर|दान दें|दान दीजि|चढ़ाए|चढ़ाएँ|चढ़ाइ|अर्पित कर|अर्घ्य|जल दें|चारा|व्रत रख|चालीसा|स्मरण कर|मंदिर जा|शिवलिंग|\bmantra\b|\bchant|jal chadh|arghya|chalisa|deepak jala|\bdaan kar|seva kijiye|prarthna kar|light(ing)? (a|an) [^.]{0,24}?(lamp|diya)|(simple|small|easy) remedy|peepal|\bdonate\b|offer water|durva|dhoop|ja+p kar|aradhana kar|puja kar|মন্ত্র|জপ কর|প্রদীপ|আরাধনা/i;
  var NAKH = "अश्विनी,भरणी,कृत्तिका,रोहिणी,मृगशिरा,आर्द्रा,पुनर्वसु,पुष्य,आश्लेषा,मघा,पूर्वा फाल्गुनी,उत्तरा फाल्गुनी,हस्त,चित्रा,स्वाति,विशाखा,अनुराधा,ज्येष्ठा,मूल,पूर्वाषाढ़ा,उत्तराषाढ़ा,श्रवण,धनिष्ठा,शतभिषा,पूर्वाभाद्रपद,उत्तराभाद्रपद,रेवती".split(",");
  // ---------- a planet said to sit in a house where it does not: that sentence goes (Hindi, Hinglish, English) ----------
  var GRX = { Sun: "सूर्य|surya|sun", Moon: "चंद्रमा|चंद्र|chandrama|chandra|moon", Mars: "मंगल|mangal|mars", Mercury: "बुध|budh|mercury", Jupiter: "बृहस्पति|गुरु|brihaspati|guru|jupiter", Venus: "शुक्र|shukra|venus", Saturn: "शनि|shani|saturn", Rahu: "राहु|rahu", Ketu: "केतु|ketu" };
  var HRX = ["लग्न|पहले|प्रथम|pehle|lagna|first|1st|1ve", "दूसरे|द्वितीय|doosre|dusre|second|2nd", "तीसरे|तृतीय|teesre|tisre|third|3rd", "चौथे|चतुर्थ|chauthe|chouthe|fourth|4th", "पांचवें|पाँचवें|पंचम|paanchve|panchve|fifth|5th", "छठे|षष्ठ|chhathe|chhate|sixth|6th", "सातवें|सप्तम|saatve|satve|seventh|7th", "आठवें|अष्टम|aathve|athve|eighth|8th", "नौवें|नवें|नवम|navve|nauve|ninth|9th", "दसवें|दशम|dasve|tenth|10th", "ग्यारहवें|एकादश|gyarahve|gyarve|eleventh|11th", "बारहवें|द्वादश|barahve|twelfth|12th"];
  function planetHouses() {
    var l = (lastFacts || []).map(function (x) { return x.text; }).filter(function (x) { return /^PLANETS:/.test(x); })[0], o = {}; if (!l) return null;
    Object.keys(GRX).forEach(function (g) { var m = l.match(new RegExp(g + " in [A-Za-z]+ H(\\d+)")); if (m) o[g] = +m[1]; }); return o;
  }
  function wrongPlace(s, at) {
    var x = " " + s.toLowerCase().replace(/\*/g, "").replace(/\([^)]*\)/g, "").replace(/\s+/g, " ");
    if (/नवांश|नवमांश|दशमांश|सप्तमांश|वर्ग|गोचर|\bd\d+\b|navamsa|transit|gochar|चंद्र(मा)?( राशि| लग्न)? से|शुक्र से|chandra(ma)? se|from (the |your )?(moon|venus)|साढ़े|sade ?sati/.test(x)) return false;
    var G = "(" + Object.keys(GRX).map(function (g) { return GRX[g]; }).join("|") + ")", H = "(" + HRX.join("|") + ")", hw = "(?: भाव| घर| स्थान| house| ghar| bhav)?", vb = "(?: ही| खुद| ख़ुद| स्वयं| वक्री| hi| khud)?(?: होकर| अवस्था में)? ?(?:बैठ|स्थित|विराजमान|विराजित|मौजूद|होने|होना|होकर|हैं|है|baith|sthit|maujood|hone|hona|hokar|hain|hai|मे)", bad = false, m;
    var chk = function (g, h) { var gr = "", n = 0; Object.keys(GRX).forEach(function (k) { if (GRX[k].split("|").indexOf(g) >= 0) gr = k; }); HRX.forEach(function (r, i) { if (r.split("|").indexOf(h) >= 0) n = i + 1; }); if (gr && n && at[gr] && at[gr] !== n) bad = true; };
    var gap = "((?:(?!" + G.slice(1, -1) + "|दृष्टि|drishti|aspect| और | aur | and )[^।,.;:]){0,70}?)";
    var a = new RegExp("[ \\-]" + G + gap + " " + H + hw + " (?:में|mein|me)" + vb, "g"), b = new RegExp(" " + H + hw + " (?:में|mein|me)(?: ही| स्वयं| खुद| hi)? " + G + "(?: और " + G + ")?(?: महाराज| देव| ग्रह| ji| जी)?(?: की युति)? (?:बैठ|स्थित|विराजमान|मौजूद|हैं|है|baith|sthit|hain|hai)", "g");
    var e = new RegExp(" " + G + "(?: and " + G + ")?(?: is| are| sits| sit| placed| sitting| positioned| being| retrograde){1,4} in (?:your |the )" + H + " house", "g");
    while ((m = a.exec(x))) chk(m[1], m[3]);
    while ((m = b.exec(x))) { chk(m[2], m[1]); if (m[3]) chk(m[3], m[1]); }
    while ((m = e.exec(x))) { chk(m[1], m[3]); if (m[2]) chk(m[2], m[3]); }
    return bad;
  }
  var ASP = { Mars: [4, 7, 8], Jupiter: [5, 7, 9], Saturn: [3, 7, 10], Rahu: [5, 7, 9], Ketu: [5, 7, 9] };
  function wrongAspect(s, at) {
    var x = " " + s.toLowerCase().replace(/\*/g, "").replace(/\([^)]*\)/g, "").replace(/भाग्य भाव/g, "नवम भाव").replace(/लाभ भाव/g, "एकादश भाव").replace(/धन भाव/g, "द्वितीय भाव").replace(/विवाह भाव/g, "सप्तम भाव").replace(/कर्म भाव/g, "दशम भाव").replace(/\s+/g, " ");
    if (!/दृष्टि|drishti|aspect/.test(x) || /नवांश|दशमांश|वर्ग|गोचर|navamsa|transit|gochar|चंद्र(मा)?( राशि| लग्न)? से|chandra(ma)? se|from (the |your )?moon/.test(x)) return false;
    var G = "(" + Object.keys(GRX).map(function (g) { return GRX[g]; }).join("|") + ")", H = "(" + HRX.join("|") + ")", bad = false, m;
    var no = function (g, h) { var gr = "", n = 0; Object.keys(GRX).forEach(function (k) { if (GRX[k].split("|").indexOf(g) >= 0) gr = k; }); HRX.forEach(function (r, i) { if (r.split("|").indexOf(h) >= 0) n = i + 1; }); if (gr && n && at[gr] && (ASP[gr] || [7]).map(function (d) { return (at[gr] + d - 2) % 12 + 1; }).indexOf(n) < 0) bad = true; };
    var a = new RegExp("[ \\-]" + G + "(?: महाराज| देव)? (?:की|ki) (?:[^ ।]+ ){0,2}?(?:दृष्टि|drishti) ([^।;.]{0,90})", "g"), h1 = new RegExp("(?:^| )" + H + " (?:भाव|घर|bhav|ghar|house)?(?: और [^ ]+ (?:भाव|घर))? ?(?:पर|par)", "g");
    while ((m = a.exec(x))) { var seg = m[2].split(new RegExp(G + " (?:की|ki)"))[0], k; h1.lastIndex = 0; while ((k = h1.exec(seg))) no(m[1], k[1]); }
    var b = new RegExp(" " + H + " (?:भाव|घर|bhav|ghar|house) (?:पर|par) (?:(?!और |aur )[^ ।,]+ ){0,2}?" + G + " (?:की|ki) (?:[^ ।]+ ){0,2}?(?:दृष्टि|drishti)", "g"); while ((m = b.exec(x))) no(m[2], m[1]);
    var e = new RegExp(" " + G + "(?:'s|’s)? (?:[a-z]+ )?aspects? (?:on |to )?(?:your |the )" + H + " house", "g"); while ((m = e.exec(x))) no(m[1], m[2]);
    return bad;
  }
  var RASH = ["मेष", "वृषभ", "मिथुन", "कर्क", "सिंह", "कन्या", "तुला", "वृश्चिक", "धनु", "मकर", "कुंभ", "मीन"];
  function trueChart(t) {
    var at = planetHouses(), cut = 0; if (!at || !S.chart) return t;
    if (window.JTTruth) try { t = window.JTTruth.fix(t, (lastFacts || []).map(function (x) { return x.text; }).join("\n")); } catch (e) { /* */ }
    var ms = String(S.chart.sum || "").match(/Moon sign \(rashi\): (\w+)/), i = ms ? RAS.indexOf(ms[1]) : -1;
    if (i >= 0) t = t.replace(new RegExp("(आपकी (?:चंद्र |जन्म )?राशि )(" + RASH.join("|") + ")(?= है| हैं| होने)", "g"), function (all, a) { return a + RASH[i]; });
    var facts = (lastFacts || []).map(function (x) { return x.text; }).join("\n"), TR = window.JTTruth, no = function (s) { try { return TR ? !!TR.wrong(s, facts) || TR.vague(s) : false; } catch (e) { return false; } };   // lords, yogas, signs, pairs, influence, running dasha: jt-truth.js
    var out = t.split("\n").map(function (l) {
      return (l.match(/(?:[^।?!.\n]|\.(?=\S))+[।?!.]*\s*/g) || [l]).filter(function (s) { var w = wrongPlace(s, at) || wrongAspect(s, at) || no(s); if (w && TEST) console.log("JT-CUT " + s); if (w) cut++; return !w; }).join("");
    }).join("\n").replace(/\n{3,}/g, "\n\n").trim();
    if (cut) try { if (window.gtag) window.gtag("event", "ai_wrong_place", { n: cut }); } catch (e) { /* */ }
    return out.length > 90 ? out : t;
  }
  // what is wrong in a draft, with the true fact beside it: the AI then writes the answer once more
  function faults(t, q) {
    var TR = window.JTTruth, at = planetHouses(); if (!TR || !at || !S.chart || S.pfix === "kp" || S.pfix === "num" || S.pfix === "tara") return [];
    t = TR.fix(t.replace(/\n?[\s*_]*SUGGEST[\s*_]*:[\s\S]*$/i, "").replace(/\s*\[(?:F\d+[\s,;–-]*)+\]/g, ""), (lastFacts || []).map(function (x) { return x.text; }).join("\n"));
    var facts = lastFacts.map(function (x) { return x.text; }).join("\n"), ok = {}, bad = [], soft = [], fest = /त्योहार|festival|मुहूर्त|muhurat|संक्रांति/i.test(q);
    monthsIn(lastCtx + " \n " + S.hist.filter(function (h) { return h.r === "u"; }).map(function (h) { return h.t; }).join(" ") + " " + q).forEach(function (x) { ok[x] = 1; });
    (t.match(/(?:[^।?!.\n]|\.(?=\S))+[।?!.]*/g) || []).forEach(function (x) {
      var w = ""; try { w = TR.wrong(x, facts) || (wrongPlace(x, at) || wrongAspect(x, at) ? "see the CHART SHEET lines for where each planet sits and looks" : ""); } catch (e) { /* */ }
      if (!w && !fest && Object.keys(ok).length > 2 && monthsIn(x).some(function (y) { return !ok[y]; })) w = "that month and year stand nowhere in FACTS";
      if (w) bad.push([x.trim(), w]); else if (TR.vague(x, 1)) soft.push([x.trim(), "names no planet: say which planet, where it sits and what it does, from FACTS"]);
    });
    return bad.length || soft.length ? bad.concat(soft).slice(0, 6) : [];
  }
  function tidy(t, q, hist) {
    t = t.replace(/(अठारवें|अठारहवें|अठवें) (घर|भाव)/g, "आठवें $2").replace(/यह पक्का करता है कि/g, "यह बताता है कि").replace(/(वर्तमान में |अभी )?चल रहा (20\d\d)/g, function (all, a, y) { return +y > new Date().getFullYear() ? "आने वाला " + y : all; }).replace(/As (Guru|Pandit|Acharya) \w+[^,.\n]{0,40}, (\w)/g, function (all, a, x) { return x.toUpperCase(); });
    t = trueChart(t); t = onlyKnownDates(t, q);
    if (/कैसे (पता|जाना)|kaise pata|how do you know/i.test(q)) { var f1 = t.match(/^[^।?!\n]+[।?!]*\**\s*/); if (f1 && t.length - f1[0].length > 150 && /(स्थिति|संबंध|रिश्त|प्रभाव|positions?|sthiti)/i.test(f1[0]) && !new RegExp(Object.keys(GRX).map(function (g) { return GRX[g]; }).join("|"), "i").test(f1[0])) t = t.slice(f1[0].length); }   // "it shows from the planets": says nothing
    t = t.replace(/,? (?:with|having|at) (?:a score of )?\d{1,2} (?:bindus?|points)(?: in [^,.;]{0,50}?(?:grid|chart|ashtakavarga|table))?/gi, "").replace(/\s*\(?(?:SAV|अष्टकवर्ग)[^।,.)]{0,12}\d{1,2}[^।,.)]{0,12}\)/g, "").replace(/\d{1,2} (?:बिंदुओं|बिंदु|अंकों) (?:के साथ|से) /g, "");
    t = t.replace(/(मेरे अनुभव (में|से)|मैंने (अक्सर )?देखा है कि|mere anubhav (mein|me|se)|in my experience),? ?/gi, "");   // it has no life of its own to speak from
    if ((t.match(/[\u0900-\u097F]/g) || []).length > (t.match(/[a-z]/gi) || []).length) [["Sun", "सूर्य"], ["Moon", "चंद्र"], ["Mars", "मंगल"], ["Mercury", "बुध"], ["Jupiter", "गुरु"], ["Venus", "शुक्र"], ["Saturn", "शनि"], ["Rahu", "राहु"], ["Ketu", "केतु"]].concat(RAS.map(function (x, i) { return [x, RASH[i]]; })).forEach(function (x) { t = t.replace(new RegExp("\\b" + x[0] + "\\b", "g"), x[1]); });
    t = t.replace(/--+/g, "-").replace(/\b(strongly |clearly )?promises\b/gi, "points to");
    t = t.replace(/^\s*\*\*\s*$/gm, "").replace(/\n{3,}/g, "\n\n").trim(); if ((t.match(/\*\*/g) || []).length % 2) t = t.replace(/\*\*/g, "");   // half of a bold pair left behind
    if (S.pfix === "num") t = ownNumbers(t);
    t = t.replace(/बुद्ध (की|के|का|महा|अंतर)/g, "बुध $1").replace(/(शादी|विवाह|नौकरी)( की बात)?( KP पद्धति से)? पक्की है/g, "$1$2 बनती दिखती है").replace(/पक्का और /g, "");
    if (!(S.chart && S.chart.det && S.chart.det.gender === "female")) t = t.replace(/((?:^|[।?!\n])[^।?!\n]*आप[^।?!\n]* )रही हैं\?/g, "$1रहे हैं?");
    t = t.replace(/इस बात का पक्का इशारा/g, "यह इशारा").replace(/निश्चित रूप से |पूरी गारंटी से /g, "").replace(/पक्का (इशारा|गणित|फल|लाभ)/g, "$1").replace(/(safalta|सफलता) (zaroor|ज़रूर|जरूर) (dega|degi|milegi|देगा|देगी|मिलेगी)/gi, function (all, a) { return /[a-z]/i.test(a) ? "safalta mein madad karega" : "सफलता में मदद करेगा"; });
    if (/तलाक|झगड़|मारपीट|छोड़ दिया|छोड़कर|divorce|talaq|talak|jhagda|chhod diya|breakup|break up|मर गए|देहांत|गुज़र गए|passed away/i.test(q) || RX_ILL.test(q) || hurting(q)) t = (t.split("\n").map(function (l) { return (l.match(/[^।?!\n]+[।?!]*\s*/g) || [l]).filter(function (s) { return !/report|रिपोर्ट|₹/i.test(s); }).join(""); }).join("\n")).trim() || t;   // no selling to someone who is hurting
    t = t.replace(/[\u0600-\u06FF]+/g, function (x) { return x.replace(/د/g, "द").replace(/[\u0600-\u06FF]/g, ""); }).replace(/बुद्धि की (महा|अंतर्|अन्तर)दशा/g, "बुध की $1दशा").replace(/ज्ञानेंद्र सिंह (?!तोमर)[\u0900-\u097F]+( जी)?/g, "ज्ञानेंद्र सिंह तोमर$1");
    [["मार्स", "मंगल"], ["जुपिटर", "गुरु"], ["वीनस", "शुक्र"], ["मर्करी", "बुध"], ["सैटर्न", "शनि"], ["मरकरी", "बुध"]].forEach(function (x) { t = t.replace(new RegExp("(^|[^\\u0900-\\u097F])" + x[0] + "(?![\\u0900-\\u097F])", "g"), "$1" + x[1]); });
    if (!/[\u0A00-\u0DFF]/.test(q)) t = t.replace(/[\u0A00-\u0DFF]+/g, "").replace(/chadh(?![a-z])/g, "chadhav");   // a few letters of another script slip in
    t = t.replace(/,\s*([.।])/g, "$1"); if (new Date().getMonth() > 9) t = t.replace(/later this year/gi, "in the coming year");
    if (hist.some(function (h) { return h.r === "a"; })) t = t.replace(/(^|[।!\n]\s*)मैं (पंडित|आचार्या?|गुरु) [^\s।]+ हूँ।\s*/g, "$1");
    t = t.replace(/पक्का फल/g, "फल").replace(/ग्रहों के पक्के नियम/g, "ग्रहों के पारंपरिक नियम");
    if (hist.some(function (h) { return h.r === "a"; })) t = t.replace(/^\s*(नमस्ते|नमस्कार|प्रणाम|कल्याण हो|Namaste|Namaskar|Hello|Hi|নমস্কার)( जी| बेटा| ji)?\s*[!,।.🙏]*\s*/i, "");
    t = t.replace(/सटीक और सही|सही और सटीक/g, "सही").replace(/सटीक/g, "सही");
    var g = (S.chart && S.chart.det && S.chart.det.gender) || "";
    for (var k = 0; k < 3 && g !== "female"; k++) t = t.replace(/(आप[^।?!\n]{0,90}?)(चाहती|सकती|रही|सोचती|रखती|करती|समझती|जानती|लेती|देती) हैं/g, function (all, a, v) { return /(कुंडली|दशा|राशि|स्थिति|माँ|माता|पत्नी|साथी|बात|शादी|वजह|आदत|सोच|लाइफ|इच्छा|नौकरी|ऊर्जा|रेखा|मेहनत|जो |वह |वे )/.test(a.slice(2)) ? all : a + v.replace(/ी$/, "े") + " हैं"; });
    if (g !== "female") t = t.replace(/(\baap\b[^.?!\n]{0,90}?\b(?:sak|chah|rakh|soch|kar|samajh|jaan|le|de))ti (hain|ho)\b/gi, "$1te $2");
    if (g !== "female") t = t.replace(/(आप[^।?!\n]*? (?:देख|ले|कर|जान|पूछ|बना|पढ़|समझ|पा) )सकती हैं/g, "$1सकते हैं");
    if (g !== "female") t = t.replace(/((?:^|[\s,।])आप (?!की |के |का )[^।,?!\n]{0,70}? )(समझ लेती|कर लेती|लेती|करती|रखती|देती|जानती|सोचती|चाहती|सकती|समझती) हैं/g, function (all, a, v) { return a + v.replace(/ती$/, "ते") + " हैं"; }).replace(/(नहीं |से साझा नहीं )(कर|रख|चाह|जान|सोच|ले|दे|सक|समझ)तीं/g, "$1$2ते");
    if (g !== "female") t = t.replace(/(ना )चाहती हैं/g, "$1चाहते हैं").replace(/^\s*(प्यारी|बहन|बेटी|बिटिया)( बहन| बेटी)?,\s*/, "");
    t = t.replace(/पक्क(ा|े|ी) (वादा|वादे|योग|संकेत|भरोसा)/g, "$2").replace(/निश्चित (है|हैं)(?=[\s,।])/g, "संभव $1");
    // the birth star: today's star from the panchang was once given as the visitor's own
    var bn = S.chart && String(S.chart.sum || "").match(/birth nakshatra: (.+?) pada/), bi = bn ? NAK.map(function (x) { return x.toLowerCase(); }).indexOf(bn[1].toLowerCase()) : -1;
    if (bi >= 0) t = t.replace(new RegExp("(आपका (?:जन्म[- ]?|चंद्र )?नक्षत्र )(" + NAKH.join("|") + ")", "g"), function (all, a) { return a + NAKH[bi]; });
    var dropped = false;   // a remedy that goes takes its "इससे…" with it
    if (!S.chart || RX_ASK.test(q) || hist.slice(-2).some(function (h) { return h.r === "u" && /उपाय|remed|upay/i.test(h.t); })) return t;
    var out = t.split("\n").map(function (l) {
      if (!RX_DO.test(l)) return l;
      return (l.match(/(?:[^।?!.]|\.(?=\S))+[।?!.]*\s*/g) || [l]).filter(function (s) { var d = RX_DO.test(s) || dropped && /^\s*(इससे|इसके बाद|इस उपाय|ऐसा करने|इन उपाय|isse|is upay|aisa karne|this will|doing this|এতে)/i.test(s); dropped = d; return !d; }).join("").replace(/^\s*(?:[-*•]|\d+[.)])\s*(\*\*[^*]*\*\*:?)?\s*$/, "").replace(/^\s*\*\*[^*]*$/, "");
    }).join("\n").replace(/\n{3,}/g, "\n\n").trim();
    return out.length > 200 ? out : t;
  }
  function ask(q) {
    q = String(q || "").trim();
    if (window.JT_AI_PERSONA && PERS[window.JT_AI_PERSONA] && window.JT_AI_PERSONA !== S.pfix && hostEl) { mount(hostEl, Object.assign({}, opts, { q: q })); return; }
    if (!q) { maybeCall(); if (takePagePersona() && root) { var P1 = PERS[S.pfix]; persBar(); bubble("b", whoHTML(S.pfix) + md(T("नमस्ते 🙏 मैं " + P1.n[0] + " हूँ — " + P1.r[0] + " पर पूछिए।", "Namaste 🙏 I'm " + P1.n[1] + " — ask me about " + P1.r[1].toLowerCase() + ".", "নমস্কার 🙏 আমি " + (BNX[P1.n[1]] || P1.n[1]) + " — " + (BNX[P1.r[1]] || P1.r[1]) + " নিয়ে জিজ্ঞেস করুন।"))); if (ta) ta.focus(); } return; }
    if (busy) return;
    var cw = RX_SELF.test(q) || RX_DEATH.test(q) ? careWord(q) : "";
    if (cw) { ta.value = ""; bubble("u", esc(q)); bubble("b", md(cw)); S.hist.push({ r: "u", t: q }, { r: "a", t: cw }); persist(); return; }
    if (needDetails(q)) return;
    if (S.pfix === "kp" && !/^KP CHART OF A QUESTION/.test(window.JT_KP_CTX || "") && /(खो ?गय|खो ?गई|खोया|खोई|गुम|चोरी|\blost\b|stolen|kho ga[iy]|chori|হারি)/i.test(q)) {
      ta.value = ""; bubble("u", esc(q));
      bubble("b", whoHTML("kp") + md(T("खोई चीज़ का उत्तर जन्म कुंडली से नहीं निकलता, KP में इसके लिए प्रश्न कुंडली बनती है। मन में यही सवाल रखिए और [KP प्रश्न कुंडली](prashna-kundali.html) में “खोई चीज़” चुनकर 1 से 249 के बीच एक अंक लिखिए। जन्म समय नहीं चाहिए।\n\nतब तक आख़िरी बार जहाँ इस्तेमाल हुई थी वहाँ, बैग और जेबों में, और घर वालों से पूछकर देख लीजिए।", "A birth chart cannot answer about a lost thing; KP makes a chart of the question for that. Keep the question in mind, open the [KP question chart](prashna-kundali.html), choose “Lost thing” and write one number from 1 to 249. No birth time is needed.\n\nMeanwhile, look where it was last used, in bags and pockets, and ask the people at home.")));
      return;
    }
    if (q.length > 700) q = q.slice(0, 700);
    busy = true; sendBtn.disabled = true; ta.value = ""; ta.style.height = "";
    var lu = log.querySelectorAll(".jt-ai-u"); lu = lu[lu.length - 1]; if (!(lu && lu.textContent === q && reask === q)) bubble("u", esc(q)); reask = "";
    var wait = bubble("b", '<span class="jt-ai-dots" aria-label="' + esc(T("सोच रहा हूँ", "Thinking")) + '"><i></i><i></i><i></i></span>');
    var hist = S.hist.slice(-8).map(function (h) { return { r: h.r, t: h.t }; });
    var fem = /^(meera|num|tara)$/.test(S.pfix || ""), wt = [T("आपकी बात पढ़ " + (fem ? "रही" : "रहा") + " हूँ…", "Reading what you wrote…", "আপনার কথা পড়ছি…"), T("सोचकर लिख " + (fem ? "रही" : "रहा") + " हूँ…", "Thinking it through…", "ভেবে লিখছি…"), T("बस, हो गया…", "Almost there…", "এই তো, হয়ে গেল…")];
    [2500, 6000, 11000].forEach(function (ms, i) { setTimeout(function () { var d = wait.querySelector(".jt-ai-dots"); if (!d) return; var w = wait.querySelector(".jt-ai-wt"); if (!w) { w = document.createElement("span"); w.className = "jt-ai-wt"; w.style.cssText = "display:block;margin-top:6px;font-size:14.5px;color:#5B463A"; w.setAttribute("aria-live", "polite"); wait.appendChild(w); } w.textContent = wt[i]; }, ms); });
    var pid = pickPersona(q); S.plast = pid; persBar();
    // a chart from the saved birth details must be there BEFORE the first answer, or that answer speaks of somebody else's sky
    var own = S.pfix === "kp" || S.pfix === "num" ? Promise.resolve() : Promise.race([meChart(), new Promise(function (ok) { setTimeout(ok, 9000); })]);
    var truth = need([[function () { return window.JTTruth; }, "jt-truth.js?v=8"]]).catch(function () { /* the answer comes without this check */ });
    own.then(function () { return Promise.race([truth, new Promise(function (ok) { setTimeout(ok, 4000); })]); }).then(function () { return context(q); }).then(function (ctx) {
      var body = { action: "ai", token: acctToken(), q: q, hist: hist, ctx: ctx, lang: LANG, page: location.pathname.split("/").slice(-2).join("/"), sid: SID, test: TEST, aiq: aiqOrders(), owner: OWNER || undefined, persona: pid, abroad: ABROAD || undefined, dost: dost() || undefined };
      var d = S.chart && S.chart.det; if (d && d.consent && !S.saved) body.save = { name: d.name || "", dob: d.dob || "", time: d.time || "", place: d.place || "", lat: d.lat, lng: d.lng, gender: d.gender || "" };
      var go = function () { return fetch(API, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(body) }).then(function (r) { return r.json(); }); };
      var again = function () { return new Promise(function (ok) { setTimeout(ok, 2500); }).then(go); };
      return go().then(function (j) { return j && !j.ok && /^(gemini 5|empty answer|no answer)/.test(j.error || "") ? again() : j; }, again)   // a hiccup: once more, quietly
        .then(function (j) {   // checked against the chart; a draft with a mistake is written once more (no question used)
          var f = []; try { if (j && j.ok) f = faults(j.text, q); } catch (e) { f = []; }
          if (!f.length) return j;
          if (TEST) console.log("JT-CUT redo: " + JSON.stringify(f));
          body.redo = { draft: j.text.slice(0, 3500), wrong: f.map(function (x) { return "- " + x[0].slice(0, 260) + "  → " + x[1].slice(0, 420); }).join("\n") }; delete body.save;
          try { if (window.gtag) window.gtag("event", "ai_redo", { n: f.length }); } catch (e) { /* */ }
          return Promise.race([go(), new Promise(function (ok) { setTimeout(function () { ok(null); }, 15000); })]).then(function (k) {
            if (k && k.ok && k.text && faults(k.text, q).length <= f.length) j.text = k.text;
            return j;
          }, function () { return j; });
        });
    }).then(function (j) {
      if (!j || !j.ok) { if (j && j.free) S.free = Number(j.free); throw new Error((j && j.error) || "no answer"); }
      // the AI cites engine facts as [F12]; check the ids, then hide them from the visitor
      var raw = j.text, cites = (raw.match(/F\d+/g) || []);
      if (lastFacts && cites.length) {
        var ids = {}; lastFacts.forEach(function (x) { ids[x.id] = 1; });
        var bad = cites.filter(function (c) { return !ids[c]; });
        if (bad.length) { try { if (window.gtag) window.gtag("event", "ai_bad_cite", { n: bad.length }); } catch (e) { /* */ } }
      }
      j.text = raw.replace(/\s*\[(?:F\d+[\s,;–-]*)+\]/g, "").replace(/[ \t]*\[[^\]\n]{1,60}\](?!\()/g, "");   // and any other label in brackets that is not a link
      // the AI ends with "SUGGEST: a | b | c" — follow-up questions shown as buttons, not as text
      var sugg = []; j.text = j.text.replace(/\n?[\s*_]*SUGGEST[\s*_]*:[\s*_]*(.+?)\s*$/i, function (m, x) { sugg = x.split("|").map(function (t) { return t.replace(/[*_`]/g, "").trim(); }).filter(function (t) { return t && t.length < 90; }).slice(0, 3); return ""; }).trim();
      var was = j.text; j.text = tidy(j.text, q, S.hist);
      if (TEST && was.replace(/\W/g, "").slice(0, 20) !== j.text.replace(/\W/g, "").slice(0, 20) || TEST && was.slice(0, 30) !== j.text.slice(0, 30)) console.log("JT-CUT start: " + was.slice(0, 300));
      if (pid === "kp" && window.JTKPAI && window.JTKPAI.clean) j.text = window.JTKPAI.clean(j.text, lastKp, S.hist.some(function (h) { return h.r === "a" && /\]\(kp-astrology\.html/.test(h.t); }));
      if (j.saved) S.saved = true;
      var used = lastDraw && lastDraw.filter(function (x) { return j.text.indexOf(x.c) >= 0; }).length >= 2;
      wait.innerHTML = whoHTML(pid) + (used ? '<div class="jt-ai-tarot">' + lastDraw.map(function (x, i) { return '<span><i aria-hidden="true">🃏</i><b>' + esc(x.c) + "</b><small>" + [T("स्थिति", "Situation"), T("छिपा कारण", "Hidden factor"), T("परिणाम", "Outcome")][i] + (x.rev ? " · " + T("उल्टा", "reversed") : "") + "</small></span>"; }).join("") + "</div>" : "") + md(j.text) +
        (used ? '<p style="margin:6px 0 0;font-size:13px"><a href="' + esc(ROOT + "tarot.html") + '">' + T("🃏 ख़ुद पत्ते चुनकर पूरी टैरो रीडिंग करें →", "🃏 Pick your own cards for a full tarot reading →") + "</a></p>" : "");
      if (!S.pro && !j.kind && !hurting(q) && !RX_ILL.test(q) && !RX_SELF.test(S.hist.map(function (h) { return h.r === "u" ? h.t : ""; }).join(" ")) && /(मेरा|मेरी|मेरे|मुझे|कब|शादी|विवाह|प्यार|प्रेम|नौकरी|करियर|रिश्त|पैसा|धन|\bmera|\bmeri|\bmere|mujhe|\bkab\b|shaadi|shadi|vivah|pyaar|pyar|love|\bex\b|boyfriend|girlfriend|naukri|job|career|rishta|paisa|money|will i|\bmy\b|\bwhen\b)/i.test(q)) {
        S.pro = 1;
        // the offer speaks the visitor's language: Hindi script or Hinglish → Hindi, else English
        var hiQ = /[ऀ-ॿ]/.test(q) || /\b(mera|meri|mere|mujhe|kab|hoga|hogi|kya|hai|kaise|shaadi|naukri|pyaar|kar|ki|ka)\b/i.test(q);
        var L2 = function (h, e) { return hiQ ? h : e; };
        var d = (S.chart && S.chart.det) || {}; if (!d.dob) { try { var me = JSON.parse(localStorage.getItem("jt_me") || "{}"); d = { name: me.name || "", dob: me.dob || "", time: me.time || "", place: me.place || "" }; } catch (e) { d = {}; } }
        var det = [d.name, d.dob, d.time, d.place].filter(Boolean).join(", ");
        var wmsg = L2("नमस्ते, मुझे ज्योतिषी से एक प्रश्न का लिखित उत्तर चाहिए (₹101)।\nप्रश्न: ", "Hello, I would like the astrologer’s written answer to one question (₹101).\nQuestion: ") + q.slice(0, 500) +
          "\n" + (det ? L2("मेरा जन्म विवरण: ", "My birth details: ") + det : L2("नाम, जन्म तिथि, समय, स्थान: ", "Name, date, time and place of birth: "));
        wait.insertAdjacentHTML("beforeend", '<p style="margin:8px 0 0;padding:8px 10px;border-radius:8px;background:#FFF4D6;font-size:13.5px;line-height:1.5">✍️ ' + L2("यह AI का सामान्य उत्तर है। यही सवाल ज्योतिषी ज्ञानेंद्र सिंह तोमर से पूछें — वे खुद आपकी कुंडली देखकर 24 घंटे में WhatsApp पर लिखकर जवाब देंगे।", "This is a general AI answer. Ask the same question to astrologer Gyanendra Singh Tomar — he will read your chart himself and reply in writing on WhatsApp within 24 hours.") + ' <a target="_blank" rel="noopener" data-ai-pro href="https://wa.me/919236491389?text=' + encodeURIComponent(wmsg) + '"><b>' + L2("₹101 — WhatsApp पर पूछें →", "₹101 — ask on WhatsApp →") + "</b></a></p>");
        try { if (window.gtag) window.gtag("event", "ai_pro_offer", {}); } catch (e) { /* */ }
      }
      if (/^(sad|thanks|disagree)$/.test(j.kind || "")) sugg = [];
      else if (!sugg.length) sugg = (NEXTQ[pid] || NEXTQ.arjun).map(function (x) { return T(x[0], x[1]); }).filter(function (t) { return t !== q; }).slice(0, 3);
      if (sugg.length) wait.insertAdjacentHTML("beforeend", '<div class="jt-ai-chips" style="margin-top:8px">' + sugg.map(function (t) { return '<button type="button" data-q="' + esc(t) + '">💬 ' + esc(t) + "</button>"; }).join("") + "</div>");
      if (typeof j.left === "number" && (j.left <= 1 || j.left === 3)) wait.insertAdjacentHTML("beforeend", '<p class="jt-ai-note" style="margin-top:6px">' + (j.left === 3 ? T("3 प्रश्न बाक़ी हैं, सबसे ज़रूरी सवाल पहले पूछिए।", "3 questions left: ask what matters most first.") : j.left === 1 ? T("1 प्रश्न बाक़ी है।", "1 question left.") : T("यह आपका आख़िरी बचा प्रश्न था।", "That was your last remaining question.")) + "</p>");
      need([[function () { return window.JTFB; }, "jt-fb.js?v=2"]]).then(function () { window.JTFB.api = API; window.JTFB.add(wait, { q: q, a: j.text, p: pid, lang: LANG, sid: SID, test: TEST }); }).catch(function () { /* optional */ });
      var gf = gift(j.dost); if (gf) wait.insertAdjacentHTML("beforeend", gf);
      S.answered = (S.answered || 0) + 1;
      if (S.answered === 2 && S.chart && S.chart.det && S.chart.det.consent && !S.evAsked) { S.evAsked = 1; eventCard(); }
      S.hist.push({ r: "u", t: q }, { r: "a", t: j.text, p: pid }); persist(); chips();
      try { if (window.gtag) window.gtag("event", "ai_question", { page_location: location.href }); } catch (e) { /* */ }
    }).catch(function (err) {
      var m = String(err && err.message || "");
      if (m === "pay") { S.hist.push({ r: "u", t: q }); persist(); wait.innerHTML = ""; payCard(wait, q); return; }
      wait.innerHTML = md(m === "slow-down" ? T("आपने कम समय में बहुत प्रश्न पूछे — कृपया थोड़ी देर बाद फिर पूछें।", "You've asked many questions in a short time — please try again a little later.")
        : m === "busy" ? T("अभी बहुत लोग पूछ रहे हैं — कृपया एक-दो मिनट बाद फिर पूछें।", "Many people are asking right now — please try again in a minute or two.")
          : m === "ai-off" ? T("AI सहायक अभी चालू हो रहा है — कृपया थोड़ी देर बाद पूछें। तब तक [मुफ़्त कुंडली](kundali-form.html) या [सभी टूल](jyotish-calculators.html) देखें।", "The AI helper is being switched on — please ask again a little later. Meanwhile see the [free kundali](kundali-form.html) or [all tools](jyotish-calculators.html).")
            : T("माफ़ कीजिए, अभी उत्तर नहीं मिल पाया। कृपया थोड़ी देर बाद फिर पूछें।", "Sorry, I couldn't get an answer just now. Please try again shortly."));
    }).then(function () { busy = false; sendBtn.disabled = false; log.scrollTop = log.scrollHeight; });
  }

  // ---------- bring a friend (jt-refer.js): both get 2 call minutes or 3 questions ----------
  function dost() { try { return localStorage.getItem("jt-dost") || ""; } catch (e) { return ""; } }
  function gift(r) {   // the server's word on the friend's link this visitor came by
    if (!r) return "";
    try { localStorage.removeItem("jt-dost"); if (r === "ok") localStorage.setItem("jt-gift", "1"); } catch (e) { /* */ }
    return r === "ok" ? '<div class="jt-ai-chips" style="margin-top:8px;flex-wrap:wrap"><button type="button" data-k="refer" style="flex:0 1 auto;text-align:left;white-space:normal">🎁 ' + T("आपको और आपके दोस्त को इनाम मिला — अपना चुनें", "You and your friend each got a gift — choose yours") + "</button></div>" : "";
  }
  function openRefer(fn) { script("jt-refer.js?v=2").then(function () { window.JTRefer.open({ onSpent: fn }); }).catch(function () { /* */ }); }
  function giftCheck() {
    try { if (localStorage.getItem("jt-gift") !== "1" && localStorage.getItem("jt-refer-on") !== "1") return; } catch (e) { return; }
    script("jt-refer.js?v=2").then(function () { window.JTRefer.check(function () { var b = root && root.querySelector(".jt-ai-foot [data-k=refer]"); if (b) b.textContent = "🎁 " + T("आपका इनाम आया है", "You have a gift"); }); }).catch(function () { /* */ });
  }

  // ---------- paid questions: 11 free (per browser, or per signed-in account), then ₹11 each (packs of 1, 5 or 10, paid like any report) ----------
  function aiqOrders() { try { return JSON.parse(localStorage.getItem("jt-aiq") || "[]").slice(-10); } catch (e) { return []; } }
  function aiqAdd(oid) { try { var a = aiqOrders(); if (a.indexOf(oid) < 0) a.push(oid); localStorage.setItem("jt-aiq", JSON.stringify(a.slice(-10))); } catch (e) { /* */ } }
  function payCard(host, q) {
    var ph0 = ""; try { ph0 = localStorage.getItem("jt-ph") || ""; } catch (e) { /* */ }
    host.innerHTML = '<div class="jt-ai-card"><b>' + T("आपके " + (S.free || 11) + " मुफ़्त प्रश्न पूरे हुए 🙏", "Your " + (S.free || 11) + " free questions are used 🙏") + "</b>" +
      (q ? '<p style="margin:0;padding:8px 10px;border-radius:8px;background:rgba(201,162,39,.14);font-size:15px">' + T("आपका सवाल सँभालकर रखा है: ", "Your question is kept: ") + "<b>" + esc(q.slice(0, 160)) + "</b></p>" : "") +
      '<p style="margin:0;font-size:14.5px">' + T("इसका उत्तर ₹11 में मिलेगा, आपकी कुंडली, दशा और गोचर देखकर।", "The answer costs ₹11, from your chart, dasha and transits.") + "</p>" +
      '<ul style="margin:0;padding:0;list-style:none;font-size:14.5px;line-height:1.55"><li>' + T("✓ एक बार का भुगतान, कोई ऑटो-पे नहीं", "✓ One payment, no auto-pay") + "</li><li>" + T("✓ बचे हुए प्रश्न इसी फ़ोन पर बाद में भी चलेंगे", "✓ Unused questions stay for later on this phone") + "</li><li>" + T("✓ भुगतान के बाद उत्तर न मिले तो WhatsApp पर लिखें, पूरा पैसा वापस", "✓ If you pay and get no answer, write on WhatsApp for a full refund") + "</li></ul>" +
      '<div class="row"><label>' + T("नाम", "Name") + '<input name="pn" autocomplete="name" value="' + esc((S.chart && S.chart.det && S.chart.det.name) || "") + '"></label><label>' + T("मोबाइल", "Mobile") + '<input name="pp" type="tel" inputmode="numeric" autocomplete="tel" maxlength="13" value="' + esc(ph0) + '"></label></div>' +
      '<div class="jt-ai-chips" style="flex-wrap:wrap;overflow:visible">' + [[1, 11], [5, 55], [10, 110]].map(function (x) { return '<button type="button" data-qty="' + x[0] + '" style="flex:1 1 88px;min-height:48px;justify-content:center;text-align:center;background:#7A1F1F;border-color:#7A1F1F;color:#fff;font-size:16px">' + x[0] + " " + T(x[0] === 1 ? "प्रश्न" : "प्रश्न", x[0] === 1 ? "question" : "questions") + " · ₹" + x[1] + "</button>"; }).join("") + "</div>" +
      '<p class="jt-ai-err" role="alert"></p><p class="jt-ai-note">' + T("भुगतान होते ही यही सवाल अपने आप पूछ लिया जाएगा।", "Once paid, this question is asked for you automatically.") + "</p>" +
      '<div class="jt-ai-chips" style="flex-wrap:wrap"><button type="button" data-gift="1" style="flex:0 1 auto;text-align:left;white-space:normal">🎁 ' + T("या दोस्त को भेजकर 3 प्रश्न मुफ़्त पाएँ", "Or invite a friend and get 3 free questions") + "</button></div></div>";
    var c = host.querySelector(".jt-ai-card"), er = c.querySelector(".jt-ai-err");
    c.addEventListener("click", function (e) {
      if (e.target.closest("[data-gift]")) return openRefer(function (kind) { if (kind === "ai") { host.innerHTML = md(T("✅ 3 प्रश्न जुड़ गए — अपना प्रश्न फिर भेजिए।", "✅ 3 questions added — send your question again.")); if (ta) ta.value = q; } });
      var b = e.target.closest("[data-qty]"); if (!b) return;
      var name = c.querySelector("[name=pn]").value.trim(), phone = c.querySelector("[name=pp]").value.replace(/\D/g, "").slice(-10);
      if (name.length < 2) { er.textContent = T("नाम लिखें।", "Please enter your name."); return; }
      if (phone.length !== 10) { er.textContent = T("10 अंकों का मोबाइल नंबर लिखें।", "Please enter a 10-digit mobile number."); return; }
      var qty = +b.dataset.qty; er.textContent = T("भुगतान खुल रहा है…", "Opening payment…");
      try { sessionStorage.setItem("jt-aiq-q", q); localStorage.setItem("jt-ph", phone); } catch (x) { /* */ }
      script("jt-checkout.js?v=52").then(function () {
        return window.JTCheckout.start("aiq", { name: name, phone: phone, qty: qty, expect: qty * 11, lang: EN || BN ? "en" : "hi", extra: { qty: qty } });
      }).then(function (r) {
        if (r && r.order_id) aiqAdd(r.order_id);
        if (r && (r.redirect || r.ok)) { er.textContent = ""; return; }
        er.textContent = T("भुगतान शुरू नहीं हो सका — फिर कोशिश करें।", "Couldn't start the payment — please try again.");
      }).catch(function () { er.textContent = T("भुगतान शुरू नहीं हो सका — फिर कोशिश करें।", "Couldn't start the payment — please try again."); });
    });
  }
  // after a payment the page comes back with ?order_id=…: remember it and re-ask the saved question
  (function () { try { var oid = new URLSearchParams(location.search).get("order_id") || ""; if (/^JTAIQ\d{12}[A-Z0-9]{4}$/.test(oid)) aiqAdd(oid); } catch (e) { /* */ } })();

  // ---------- optional: real life events help us check and improve the calculations ----------
  function eventCard() {
    var box = bubble("b", '<form class="jt-ai-card"><b>' + T("हमारी गणना बेहतर बनाने में मदद करें (वैकल्पिक)", "Help us make the readings more accurate (optional)") + "</b>" +
      '<p style="margin:0;font-size:14px">' + T("आपके जीवन की कोई बड़ी घटना हो चुकी हो तो उसका महीना-साल बताएँ। इससे हम जाँचते हैं कि दशा-गोचर कितना सही बैठता है।", "If a major event has already happened in your life, share its month and year. We use it to check how well the dasha and transits fit.") + "</p>" +
      '<div class="row"><label>' + T("घटना", "Event") + '<select name="a" style="min-height:42px;border:1.5px solid #D9C7A3;border-radius:10px;font:16px Mukta,system-ui,sans-serif;background:#fff"><option value="vivah">' + T("विवाह", "Marriage") + '</option><option value="career">' + T("पहली नौकरी / बड़ा करियर बदलाव", "First job / big career change") + '</option><option value="videsh">' + T("विदेश जाना", "Going abroad") + '</option><option value="santan">' + T("संतान का जन्म", "Birth of a child") + '</option><option value="shiksha">' + T("बड़ी परीक्षा/दाख़िला", "Major exam / admission") + '</option><option value="dhan">' + T("घर/संपत्ति ख़रीदी", "Bought a home/property") + "</option></select></label><label>" + T("महीना-साल", "Month-year") + '<input type="month" name="m" max="' + new Date().toISOString().slice(0, 7) + '"></label></div>' +
      '<p class="jt-ai-err" role="alert"></p><div class="row"><button type="submit" class="jt-bot-send" style="margin:0">' + T("भेजें", "Send") + '</button><button type="button" data-x="1" class="jt-bot-back" style="margin:0">' + T("रहने दें", "Skip") + "</button></div></form>");
    var f = box.querySelector("form");
    f.addEventListener("click", function (e) { if (e.target.dataset.x) box.remove(); });
    f.addEventListener("submit", function (e) {
      e.preventDefault(); if (!f.m.value) { f.querySelector(".jt-ai-err").textContent = T("महीना-साल चुनें।", "Pick the month and year."); return; }
      var d = S.chart.det;
      fetch(API, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ action: "aievent", sid: SID, area: f.a.value, date: f.m.value, birth: { dob: d.dob, time: d.time, place: d.place, lat: d.lat, lng: d.lng, gender: d.gender } }) }).catch(function () { /* */ });
      box.innerHTML = md(T("🙏 धन्यवाद — इससे ज्योतिष तर्क की गणना और बेहतर होगी।", "🙏 Thank you — this helps make Jyotish Tark's readings better."));
    });
  }

  function useChart(o) {
    return chartReady().then(function () {
      S.chart = { sum: summary({ dob: o.dob, time: o.time || "12:00", lat: +o.lat, lng: +o.lng, place: o.place }) + (o.time ? "" : "\n(Birth time not given — 12:00 noon used, so the ascendant and houses may be wrong.)"), label: o.name || "", det: { name: o.name || "", dob: o.dob || "", time: o.time || "", place: o.place || "" } };
      if (lastUTC) S.chart.eng = { utc: new Date(lastUTC).toISOString(), lat: +o.lat, lng: +o.lng, noTime: !o.time };
      S.chart.det.gender = o.gender || ""; S.chart.det.consent = !!o.consent; S.chart.det.lat = +o.lat; S.chart.det.lng = +o.lng;
      if (!o.time && S.chart.eng) { try {   // first and last minute of the birth day, local time
        var k0 = window.JTKP.compute({ dob: o.dob, time: "00:00", lat: +o.lat, lng: +o.lng, place: o.place, ayanamsa: "lahiri" }), k1 = window.JTKP.compute({ dob: o.dob, time: "23:59", lat: +o.lat, lng: +o.lng, place: o.place, ayanamsa: "lahiri" });
        S.chart.eng.u0 = new Date(k0.birthUTC).toISOString(); S.chart.eng.u1 = new Date(k1.birthUTC).toISOString();
      } catch (e) { /* */ } }
      S.saved = false;
      persist(); if (root && root.isConnected) chips();
    });
  }
  // for the summary page before the free kundali: facts and a few names for one chart, without changing the visitor's own
  function factsFor(o) {
    var keep = S.chart, HP = { Sun: "सूर्य", Moon: "चंद्र", Mars: "मंगल", Mercury: "बुध", Jupiter: "गुरु", Venus: "शुक्र", Saturn: "शनि", Rahu: "राहु", Ketu: "केतु" };
    var RH = ["मेष", "वृषभ", "मिथुन", "कर्क", "सिंह", "कन्या", "तुला", "वृश्चिक", "धनु", "मकर", "कुंभ", "मीन"], NH = ["अश्विनी", "भरणी", "कृत्तिका", "रोहिणी", "मृगशिरा", "आर्द्रा", "पुनर्वसु", "पुष्य", "आश्लेषा", "मघा", "पूर्वा फाल्गुनी", "उत्तरा फाल्गुनी", "हस्त", "चित्रा", "स्वाति", "विशाखा", "अनुराधा", "ज्येष्ठा", "मूल", "पूर्वाषाढ़ा", "उत्तराषाढ़ा", "श्रवण", "धनिष्ठा", "शतभिषा", "पूर्वा भाद्रपद", "उत्तरा भाद्रपद", "रेवती"];
    var MHI = ["जनवरी", "फ़रवरी", "मार्च", "अप्रैल", "मई", "जून", "जुलाई", "अगस्त", "सितंबर", "अक्टूबर", "नवंबर", "दिसंबर"], hist = S.pfix; S.pfix = "";
    var back = function () { S.chart = keep; S.pfix = hist; persist(); if (root && root.isConnected) chips(); };
    return useChart(o).then(function () { return context("", true); }).then(function (facts) {
      var r = window.JTCalc.chart({ dob: o.dob, time: o.time || "12:00", lat: +o.lat, lng: +o.lng, place: o.place }), P = r.P, sg = function (n) { return [RH[n - 1], RAS[n - 1]]; };
      var d = window.JTKP.currentDasha(r.c.dasha, new Date()), e = d && new Date(+d.ad.end + 330 * 6e4);
      back();
      facts = String(facts || "").split("\n").filter(function (l) { return !/^(TAROT|Now \(IST\)|TODAY|TOMORROW|UPCOMING)/.test(l); }).join("\n").replace(/^CHART FACTS \(cite[^\n]*$/m, "CHART FACTS:").replace(/\[F\d+\]\s*/g, "- ").slice(0, 14000);
      return { facts: facts, moon: sg(P.Moon.sign), sun: sg(P.Sun.sign), asc: sg(r.c.cusps[1].sign), nak: [NH[P.Moon.nak - 1], NAK[P.Moon.nak - 1]], dasha: d && { md: [HP[d.md.lord], d.md.lord], ad: [HP[d.ad.lord], d.ad.lord], end: [MHI[e.getUTCMonth()] + " " + e.getUTCFullYear(), MON[e.getUTCMonth()] + " " + e.getUTCFullYear()] } };
    }).catch(function (x) { back(); throw x; });
  }
  function chartForm(q, tb) {
    var kp = S.pfix === "kp";
    var box = bubble("b", '<form class="jt-ai-card" novalidate><b>' + T("अपनी कुंडली जोड़ें", "Add your chart") + "</b>" +
      '<div class="row"><label>' + T("नाम", "Name") + '<input name="n" autocomplete="given-name" maxlength="60" placeholder="' + esc(T("वैकल्पिक", "optional")) + '"></label><label>' + T("लिंग", "Gender") + '<select name="g" style="min-height:42px;border:1.5px solid #D9C7A3;border-radius:10px;font:16px Mukta,system-ui,sans-serif;background:#fff"><option value="">' + T("बताना नहीं", "Prefer not") + '</option><option value="male">' + T("पुरुष", "Male") + '</option><option value="female">' + T("स्त्री", "Female") + "</option></select></label></div>" +
      '<div class="row"><label>' + T("जन्म तिथि", "Date of birth") + '<input type="date" name="d" min="1900-01-01" max="2100-12-31" required></label><label>' + T("जन्म समय", "Time of birth") + '<input type="time" name="t"></label></div>' +
      '<small style="font-size:12px;color:#7A6656;margin-top:-4px">' + (kp ? T("KP के लिए सही जन्म समय ज़रूरी है।", "KP needs the exact time of birth.") : T("समय नहीं पता? खाली छोड़ दें — चंद्र राशि से बताएँगे।", "Don't know the time? Leave it empty — we'll read from your Moon sign.")) + "</small>" +
      '<label>' + T("जन्म स्थान", "Place of birth") + '<input name="p" autocomplete="off" placeholder="' + esc(T("शहर के 2–3 अक्षर, जैसे Luc", "2–3 letters of the city, e.g. Luc")) + '" role="combobox" aria-autocomplete="list" aria-expanded="false"></label><ul class="jt-ai-pl" role="listbox" hidden></ul>' +
      '<p class="jt-ai-err" role="alert"></p><div class="row"><button type="submit" class="jt-bot-send" style="margin:0">' + T("जोड़ें", "Add") + '</button><button type="button" data-x="1" class="jt-bot-back" style="margin:0">' + T("रहने दें", "Cancel") + "</button></div>" +
      '<label style="display:flex;flex-direction:row;align-items:flex-start;gap:6px;font-size:13px;font-weight:400;color:#5B4636"><input type="checkbox" name="ok" style="width:auto;min-height:0;margin-top:3px"> ' + T("मेरा जन्म विवरण ज्योतिष तर्क के पास सुरक्षित रखें — अगली बार दोबारा न भरना पड़े और गणना बेहतर बने (वैकल्पिक)", "Keep my birth details with Jyotish Tark so I don't have to enter them again and the readings improve (optional)") + "</label>" +
      "<small style=\"font-size:12px;color:#7A6656\">" + T("गणना आपके फ़ोन पर होती है। ऊपर का बॉक्स न चुनें तो AI को केवल गणना का सार जाता है — नाम या जन्म विवरण नहीं। ", "It is worked out on your phone. Unless you tick the box, only the calculated summary goes to the AI — not your name or birth details. ") + '<a href="' + esc(ROOT + "privacy-policy.html") + '" target="_blank" rel="noopener">' + T("गोपनीयता", "Privacy") + "</a></small></form>");
    box.classList.add("jt-ai-wide");
    var f = box.querySelector("form"), inp = f.p, pl = f.querySelector(".jt-ai-pl"), err = f.querySelector(".jt-ai-err"), items = [];
    var ACC = window.JTACC && window.JTACC.signedIn() ? window.JTACC : null;
    var saved = (ACC ? ACC.charts() : []).filter(function (c) { return c && c.dob && !isNaN(parseFloat(c.lat)); });
    var svLabel = function (c) { var d = String(c.dob || "").split("-").reverse().join("-"); return (c.name || c.rel || "") + (c.name || c.rel ? " · " : "") + d; };
    if (saved.length) {
      var sv = document.createElement("div"); sv.className = "jt-ai-chips"; sv.style.cssText = "margin:0 0 6px;flex-wrap:wrap;overflow:visible";
      var svh = document.createElement("small"); svh.style.cssText = "font-size:13px;color:#7A6656"; svh.textContent = T("आपकी सहेजी कुंडलियाँ — एक चुनें:", "Your saved charts — pick one:");
      f.insertBefore(svh, f.children[1]);
      sv.innerHTML = saved.slice(0, 6).map(function (c, i) { return '<button type="button" data-sv="' + i + '">👤 ' + esc(svLabel(c)) + "</button>"; }).join("");
      f.insertBefore(sv, svh.nextSibling);
      sv.addEventListener("click", function (e) { var b = e.target.closest("[data-sv]"); if (!b) return; useChart(saved[+b.dataset.sv]).then(done).catch(function () { err.textContent = T("गणना शुरू नहीं हो सकी — इंटरनेट जाँचकर फिर कोशिश करें।", "Couldn't start the calculation — check the connection and try again.");  }); });
    }
    if (ACC) { var lab = document.createElement("label"); lab.style.cssText = "display:flex;flex-direction:row;align-items:center;gap:6px;font-size:13.5px"; lab.innerHTML = '<input type="checkbox" name="sv" checked style="width:auto;min-height:0"> ' + T("मेरे खाते में सहेजें", "Save to my account"); f.insertBefore(lab, err); }
    var ready = chartReady();
    if (tb) {                                                      // typed in the message: filled in here, the visitor checks it
      f.d.value = tb.d; f.t.value = tb.t;
      ready.then(function () {
        var AL = { bombay: "Mumbai", calcutta: "Kolkata", madras: "Chennai", banaras: "Varanasi", allahabad: "Prayagraj", bangalore: "Bengaluru", baroda: "Vadodara", poona: "Pune" };
        for (var i = tb.w.length - 1; i >= 0; i--) {
          var hit = window.BirthChartCalculator.searchPlaces(AL[tb.w[i]] || tb.w[i], 1)[0], city = hit && String(hit.label).split(",")[0].toLowerCase();
          if (hit && tb.w[i].length > 2 && city.indexOf((AL[tb.w[i]] || tb.w[i]).toLowerCase()) === 0) { inp.value = hit.label; inp.dataset.lat = hit.lat; inp.dataset.lng = hit.lng; break; }
        }
      }).catch(function () { /* they pick the place themselves */ });
    }
    inp.addEventListener("input", function () {
      delete inp.dataset.lat; var q = inp.value.trim();
      ready.then(function () {
        items = q ? window.BirthChartCalculator.searchPlaces(q, 6) : [];
        pl.innerHTML = items.map(function (x, i) { return '<li role="option" data-i="' + i + '">' + esc(x.label) + "</li>"; }).join("");
        pl.hidden = !items.length; inp.setAttribute("aria-expanded", String(!!items.length));
      }).catch(function () { /* */ });
    });
    pl.addEventListener("mousedown", function (e) { var li = e.target.closest("li"); if (!li) return; e.preventDefault(); var x = items[+li.dataset.i]; inp.value = x.label; inp.dataset.lat = x.lat; inp.dataset.lng = x.lng; pl.hidden = true; });
    f.addEventListener("click", function (e) { if (e.target.dataset.x) { box.remove(); if (q) { skipOwn = S.pfix; ta.value = q; } } });
    f.addEventListener("submit", function (e) {
      e.preventDefault(); err.textContent = "";
      if (!f.d.value) { err.textContent = T("जन्म तिथि भरें।", "Please enter the date of birth."); f.d.focus(); return; }
      if (kp && !f.t.value) { err.textContent = T("KP के लिए जन्म समय भरें।", "Please enter the time of birth for KP."); f.t.focus(); return; }
      if (!inp.dataset.lat) { err.textContent = T("जन्म स्थान सूची से चुनें।", "Please pick the place from the list."); inp.focus(); return; }
      var o = { name: (f.n.value || "").trim(), gender: f.g.value, dob: f.d.value, time: f.t.value, lat: +inp.dataset.lat, lng: +inp.dataset.lng, place: inp.value, consent: !!(f.ok && f.ok.checked) };
      if (ACC && f.sv && f.sv.checked) ACC.addChart({ name: T("मेरी कुंडली", "My chart"), rel: T("स्वयं", "Me"), dob: o.dob, time: o.time, place: o.place, lat: o.lat, lng: o.lng });
      useChart(o).then(done).catch(function () { err.textContent = T("गणना शुरू नहीं हो सकी — इंटरनेट जाँचकर फिर कोशिश करें।", "Couldn't start the calculation — check the connection and try again.");  });
    });
    function done() {
        box.remove(); chips();
        var addc = log.querySelector('.jt-ai-addc[data-k="chart"]'); if (addc) addc.remove();
        if (q) return ask(q);
        bubble("b", md(T("✅ आपकी कुंडली जुड़ गई। अब पूछिए — जैसे “मेरा लग्न और राशि क्या है?” या “अभी कौन सी दशा चल रही है?”", "✅ Your chart is added. Now ask — e.g. “What are my ascendant and Moon sign?” or “Which dasha is running now?”")));
    }
    setTimeout(function () { try { f.d.focus(); } catch (e) { /* */ } }, 30);
  }

  // floating panel for pages without the Hindi help menu (English pages)
  function floating() {
    if (document.getElementById("jtAif")) return;
    css();
    var btn = document.createElement("button"); btn.type = "button"; btn.className = "jt-aif-btn no-print"; btn.id = "jtAifBtn"; btn.setAttribute("aria-expanded", "false"); btn.setAttribute("aria-controls", "jtAif");
    btn.innerHTML = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M21 11.5a8.4 8.4 0 0 1-12.4 7.4L3 21l2.1-5.4A8.4 8.4 0 1 1 21 11.5z"/></svg><span>' + T("पूछें", "Ask") + "</span>";
    var p = document.createElement("div"); p.id = "jtAif"; p.className = "jt-aif no-print"; p.setAttribute("role", "dialog"); p.setAttribute("aria-label", T("ज्योतिष तर्क सहायक", "Jyotish Tark assistant")); p.hidden = true;
    p.innerHTML = '<div class="jt-aif-h"><img src="' + esc(BASE + "logo.png") + '" alt="" width="32" height="32" style="border-radius:50%;background:#fff"><b>' + T("ज्योतिष तर्क सहायक", "Jyotish Tark assistant") + '</b><button type="button" aria-label="' + T("बंद करें", "Close") + '">×</button></div><div class="jt-aif-b"></div>';
    document.body.appendChild(p); document.body.appendChild(btn);
    var body = p.querySelector(".jt-aif-b"), mounted = false;
    function open(q) { p.hidden = false; btn.setAttribute("aria-expanded", "true"); if (!mounted) { mounted = true; mount(body, { q: q }); } else if (q) ask(q); else try { ta.focus(); } catch (e) { /* */ } }
    window.JTAI.openFloating = open;
    function close() { p.hidden = true; btn.setAttribute("aria-expanded", "false"); btn.focus(); }
    btn.addEventListener("click", function () { p.hidden ? open() : close(); });
    p.querySelector(".jt-aif-h button").addEventListener("click", close);
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !p.hidden) close(); });
  }

  window.JTAI = { setPersona: function (id) { S.pfix = PERS[id] ? id : ""; if (S.pfix) S.plast = S.pfix; persist(); if (root && root.isConnected) persBar(); }, mount: mount, reset: reset, useChart: useChart, factsFor: factsFor, ask: function (q) { if (root && root.isConnected) ask(q); }, floating: floating, _birth: typedBirth, _summary: summary, _md: md, _context: context };
})();
