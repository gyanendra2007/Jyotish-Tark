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
    if (!/^([a-z0-9-]+\.html(#[a-z0-9-]+)?|[a-z0-9_-]+\.pdf)$/i.test(u)) return "";   // our pages and our free PDF books
    return ROOT + u; // on English pages jt-site.js sends the click to the English copy when there is one
  }
  function md(t) {
    var lines = esc(t).split(/\n/), out = [], list = false;
    lines.forEach(function (l) {
      l = l.replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>").replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, function (m, a, u) {
        var h = href(u.replace(/&amp;/g, "&")); return h ? '<a href="' + esc(h) + '"' + (/^https:|\.pdf$/.test(h) ? ' target="_blank" rel="noopener"' : "") + ">" + a + "</a>" : a;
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
    return need([astro, [function () { return window.BirthChartCalculator; }, "birth-chart-calculator.js?v=4"],
      [function () { return window.JTKP; }, "kp-engine.js?v=4"], [function () { return window.JTKPX; }, "kp-extra.js?v=3"], [function () { return window.JTCalc; }, "jt-calc.js?v=8"]]);
  }
  // Jyotish Tark engine (jt-engine.js, built from the jyotish-tark-engine repo): yogas with cancellations and
  // book references, ashtakavarga, life-area verdicts and likely periods. Facts carry ids [F1]… that the AI cites.
  function engineReady() { return need([astro, [function () { return window.JTE; }, "jt-engine.js?v=11"]]); }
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
  // How old the person of the chart is (years), null when there is no birth date. A nine-year-old was once told a marriage time:
  // the engine only sees planets, so the age is checked here for every matter.
  // Where Saturn, Jupiter and Rahu stand, sign by sign, with every return by retrograde motion. The writer once told a visitor that
  // Saturn "will not come back to Pisces after June 2027"; it does (Oct 2027 – Feb 2028), and the visitor knew it.
  var skyMemo = null;
  function sky(E) {
    if (skyMemo) return skyMemo; var D = 864e5, o = {}, at = function (g, t) { return E.signOf(E.grahaPositions(new Date(t))[g].lon); };
    [["Saturn", -9, 12, 9], ["Jupiter", -1, 5, 6], ["Rahu", -1, 5, 12]].forEach(function (x) {
      var t = Date.now() + x[1] * 365.25 * D, end = Date.now() + x[2] * 365.25 * D, s = at(x[0], t), seg = [{ s: s, a: t }];
      for (t += x[3] * D; t <= end; t += x[3] * D) { var n = at(x[0], t); if (n === s) continue; var lo = t - x[3] * D, hi = t; while (hi - lo > D / 4) { var m = (lo + hi) / 2; if (at(x[0], m) === s) lo = m; else hi = m; } seg[seg.length - 1].b = hi; seg.push({ s: n, a: hi }); s = n; }
      seg[seg.length - 1].b = end; seg.forEach(function (g, i) { var pr = seg[i - 1]; g.back = !!pr && x[0] !== "Rahu" && pr.s === g.s % 12 + 1; g.again = !g.back && seg.slice(Math.max(0, i - 2), i).some(function (p) { return p.s === g.s; }); }); o[x[0]] = seg;
    }); return (skyMemo = o);
  }
  var HM12 = ["जनवरी", "फ़रवरी", "मार्च", "अप्रैल", "मई", "जून", "जुलाई", "अगस्त", "सितंबर", "अक्टूबर", "नवंबर", "दिसंबर"];
  function hym(t) { var d = new Date(t + 19800000); return HM12[d.getUTCMonth()] + " " + d.getUTCFullYear(); }
  function hdmy(t) { var d = new Date(t + 19800000); return d.getUTCDate() + " " + HM12[d.getUTCMonth()] + " " + d.getUTCFullYear(); }
  function dmy(t) { var d = new Date(t + 19800000); return d.getUTCDate() + " " + MON[d.getUTCMonth()].slice(0, 3) + " " + d.getUTCFullYear(); }
  function skyLines(E, ms, hs, SGN) {
    var K = sky(E), now = Date.now(), rel = function (s) { return (s - ms + 12) % 12 + 1; }, out = [], nm = { Saturn: "SHANI", Jupiter: "GURU", Rahu: "RAHU" };
    ["Saturn", "Jupiter", "Rahu"].forEach(function (g) {
      var L = K[g].filter(function (x) { return x.b > now; }).slice(0, g === "Saturn" ? 7 : 6);
      out.push(nm[g] + " CALENDAR (exact, sidereal): " + L.map(function (x) { return (x.a < now ? "now " : x.back ? "RETURNS by retrograde to " : x.again ? "direct again into " : "") + SGN[x.s] + " " + dmy(x.a) + " – " + dmy(x.b) + " (H" + hs(x.s) + " from lagna, " + rel(x.s) + " from Moon)"; }).join("; "));
    });
    var bk = K.Saturn.filter(function (x) { return x.back && x.b > now; })[0]; if (bk) out.push("SHANI RETURNS: " + SGN[bk.s] + " " + dmy(bk.a) + " – " + dmy(bk.b));
    var ep = []; K.Saturn.forEach(function (x) { var r = rel(x.s); if (r === 12 || r === 1 || r === 2) { if (!ep.length || x.a - ep[ep.length - 1].b > 400 * 864e5) ep.push({ a: x.a, b: x.b, p: [] }); ep[ep.length - 1].b = x.b; ep[ep.length - 1].p.push([r === 12 ? 1 : r === 1 ? 2 : 3, x]); } });
    var on = ep.filter(function (e) { return e.a <= now && e.b > now; })[0], pk = on ? on.p.filter(function (q) { return q[0] === 2; }).map(function (q) { return q[1]; }) : [];
    if (on) out.push("SADE SATI PHASES: " + on.p.map(function (q) { return "phase " + q[0] + (q[0] === 2 ? " (peak, over the Moon)" : "") + " " + dmy(q[1].a) + " – " + dmy(q[1].b) + (q[1].back ? " (again, by retrograde)" : q[1].again ? " (continues)" : ""); }).join("; ") + (pk.length > 1 && pk[pk.length - 1].b > now ? ". PEAK RETURNS: it is over for good only on " + dmy(pk[pk.length - 1].b) : ""));
    var dh = K.Saturn.filter(function (x) { return x.b > now && (rel(x.s) === 4 || rel(x.s) === 8); }).filter(function (x, i, l) { return x.s === l[0].s && x.a - l[0].a < 4 * 365 * 864e5; }), hv = "";
    if (pk.length && pk[pk.length - 1].b > now) hv = "; सबसे भारी दौर (शनि चंद्र राशि पर) " + pk.map(function (x, i) { return (i ? "फिर वक्री होकर दोबारा " : "") + hym(x.a) + " से " + hym(x.b) + " तक"; }).join(", ");
    return { out: out, peak: hv, dh: dh.length && dh[0].a <= now ? dh.map(function (x) { return hym(x.a) + " से " + hym(x.b); }).join(", फिर वक्री होकर दोबारा ") : "" };
  }
  // ---------- small periods: pratyantar, sookshma, the quick planets, the weeks and days ahead ----------
  var FINEQ = /प्रत्यंतर|प्रत्यन्तर|सूक्ष्म|हफ़्त|हफ्त|सप्ताह|महीन|माह|आज|कल(?=[\s?।,]|$)|दिन|तारीख|मुहूर्त|गोचर|दशा|pratyant|prayant|suks[h]?m|sooks[h]?m|\bhaft|\bweek|\bmonth|\bmahin|\baaj\b|\bkal\b|today|tomorrow|\bdays?\b|\bdin\b|\bdate\b|tareekh|tarikh|gochar|transit|dasha|সপ্তাহ|মাস|আজ|কাল|দিন|তারিখ|দশা|গোচর/i;
  var SMALLR = "SMALL PERIODS: mahadasha is above antardasha, antardasha above pratyantar, pratyantar above sookshma, and the transit shows when a period speaks; a small one never gives what the larger ones do not promise. Asked about a pratyantar or sookshma: name it with its dates from FACTS, what its lord rules in this chart, and what that brings in everyday words. Asked about a week or a day: the first sentence names the best one from WEEKS AHEAD / DAYS AHEAD with its dates, then why (Moon and star count, quick planets), then the weaker one, as convenience and not as fate. Never take a date from memory, and never give the end of a told period as the end of the antardasha: that is in DASHA NOW. With sookshma say once, in plain words, that it holds only if the birth time is right to the minute. No day or week for illness, an operation, an exam result, a court case, or money put at risk: never say that big money decisions, an investment, a loan or a trade should be made in that week, and do not ask about an investment. Good uses of a good week: starting a talk, meeting people, an application, clearing pending work.";
  function fineLines(E, ch, noTime) {
    var D = 864e5, now = Date.now(), GRS = ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn", "Rahu", "Ketu"], out = [], SN = ["", "Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo", "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces"];
    var asc = ch.ascSign || 0, sg = {}; GRS.forEach(function (g) { sg[g] = ch.grahas[g].sign || E.signOf(ch.grahas[g].lon); }); if (!asc) asc = sg.Moon;
    var H = function (s) { return (s - asc + 12) % 12 + 1; }, M = function (s) { return (s - sg.Moon + 12) % 12 + 1; }, own = function (g) { var o = []; for (var s = 1; s < 13; s++) if (E.SIGN_LORD[s] === g) o.push(H(s)); return o.length ? "rules H" + o.join(",") + ", in H" + H(sg[g]) : "in H" + H(sg[g]); };
    var moon = ch.grahas.Moon.lon, nk = Math.floor(moon / (40 / 3)), YR = { Ketu: 7, Venus: 20, Sun: 6, Moon: 10, Mars: 7, Rahu: 18, Jupiter: 16, Saturn: 19, Mercury: 17 }, OR = Object.keys(YR);
    if (!noTime) {
      var tree = E.vimshottari(new Date(ch.utc), moon, 3), pd = [];
      tree.forEach(function (m) { (m.children || []).forEach(function (x) { (x.children || []).forEach(function (p) { if (+p.end > now && pd.length < 8) pd.push({ m: m.lord, a: x.lord, p: p.lord, s: +p.start, e: +p.end }); }); }); });
      out.push("PRATYANTARS (3rd level): " + pd.map(function (p, i) { return (i ? "" : "now ") + p.m + "–" + p.a + "–" + p.p + " " + dmy(p.s) + " – " + dmy(p.e) + " (" + p.p + " " + own(p.p) + ")"; }).join("; "));
      var sd = []; pd.slice(0, 3).forEach(function (p) { var t = p.s, i0 = OR.indexOf(p.p); for (var i = 0; i < 9; i++) { var l = OR[(i0 + i) % 9], d = (p.e - p.s) * YR[l] / 120; if (t + d > now && sd.length < 9) sd.push({ p: p.p, l: l, s: t, e: t + d }); t += d; } });
      out.push("SOOKSHMA (4th level): " + sd.map(function (x, i) { return (i ? "" : "now ") + x.l + " in " + x.p + " pratyantar " + dmy(x.s) + " – " + dmy(x.e) + " (" + own(x.l) + ")"; }).join("; "));
      var HN = { Sun: "सूर्य", Moon: "चंद्र", Mars: "मंगल", Mercury: "बुध", Jupiter: "गुरु", Venus: "शुक्र", Saturn: "शनि", Rahu: "राहु", Ketu: "केतु" };
      if (pd[0] && sd[0]) out.push("SMALL NOW (said exactly like this, no other lord or date): अभी " + HN[pd[0].m] + " की महादशा में " + HN[pd[0].a] + " की अंतर्दशा है, उसके भीतर " + HN[pd[0].p] + " का प्रत्यंतर " + hdmy(pd[0].e) + " तक, और उसमें " + HN[sd[0].l] + " की सूक्ष्म दशा " + hdmy(sd[0].e) + " तक चल रही है");
      out.push("BIRTH-TIME CARE: for this chart one minute of error in the birth time moves every dasha date by about " + (13.18 / 1440 / (40 / 3) * YR[OR[nk % 9]] * 365.25).toFixed(1) + " days, so sookshma dates hold only when the birth time is right to the minute");
    }
    // the quick planets: where they are and when they change sign in the next ten weeks
    var pos = []; for (var i = 0; i <= 70; i++) pos.push(E.grahaPositions(new Date(now + i * D)));
    out.push("QUICK PLANETS (next 10 weeks): " + ["Sun", "Mars", "Mercury", "Venus"].map(function (g) {
      var s = E.signOf(pos[0][g].lon), o = [g + " now " + SN[s] + " (H" + H(s) + ", " + M(s) + " from Moon)"]; for (var i = 1; i <= 70; i++) { var n = E.signOf(pos[i][g].lon); if (n !== s) { var lo = now + (i - 1) * D, hi = now + i * D; while (hi - lo > D / 24) { var m = (lo + hi) / 2; if (E.signOf(E.grahaPositions(new Date(m))[g].lon) === s) lo = m; else hi = m; } o.push(SN[n] + " from " + dmy(hi) + " (H" + H(n) + ", " + M(n) + " from Moon)"); s = n; } } return o.join(", ");
    }).join("; "));
    // days: the Moon's place from the natal Moon (chandrabala) and the star counted from the birth star (tarabala), at sunrise
    var GD = { Sun: [3, 6, 10, 11], Mars: [3, 6, 11], Mercury: [2, 4, 6, 8, 10, 11], Venus: [1, 2, 3, 4, 5, 8, 9, 11, 12] }, d0 = Math.floor((now + 19800000) / D) * D - 19800000 + 6.5 * 36e5, day = [];
    for (i = 0; i < 35; i++) { var t = d0 + i * D, P = E.grahaPositions(new Date(t)), ml = P.Moon.lon, h = M(E.signOf(ml)), ta = ((Math.floor(ml / (40 / 3)) - nk + 27) % 27) % 9 + 1, cb = [1, 3, 6, 7, 10, 11].indexOf(h) >= 0, tb = [3, 5, 7].indexOf(ta) < 0; day.push({ t: t, v: cb && tb ? 1 : h === 8 || ta === 7 || !cb && !tb ? -1 : 0, f: Object.keys(GD).filter(function (g) { return GD[g].indexOf(M(E.signOf(P[g].lon))) >= 0; }) }); }
    var sh = function (t) { return dmy(t).replace(/ 20\d\d$/, ""); }, yr = dmy(d0).slice(-4), list = function (v) { return day.filter(function (x) { return x.v === v; }).map(function (x) { return sh(x.t); }).join(", "); };
    var wk = [0, 1, 2, 3, 4].map(function (w) { var a = day.slice(w * 7, w * 7 + 7), g = a.filter(function (x) { return x.v > 0; }).length, b = a.filter(function (x) { return x.v < 0; }).length, f = a[3].f; return { a: a[0].t, b: a[6].t, g: g, x: b, f: f, s: g - b + f.length * 1.5 }; }), rk = wk.slice().sort(function (p, q) { return q.s - p.s; });
    out.push("WEEKS AHEAD (counted from the natal Moon; best first): " + rk.map(function (w, i) { return (i === 0 ? "BEST " : i === 4 ? "WEAKEST " : "") + dmy(w.a) + " – " + dmy(w.b) + " (" + w.g + " good days, " + w.x + " weak; quick planets favourable: " + (w.f.join(", ") || "none") + ")"; }).join("; "));
    out.push("DAYS AHEAD from " + dmy(d0) + " (chandrabala + tarabala at sunrise): good " + list(1) + "; go slow " + list(-1));
    return out;
  }
  function ageAt(t) { var e = S.chart && S.chart.eng; return e && e.utc ? (+(t || Date.now()) - +new Date(e.utc)) / (365.25 * 864e5) : null; }
  function minAge(k) { var g = ((S.chart && S.chart.det) || {}).gender || ""; return { prem: 18, vivah: g === "female" && !(ageAt() < 18) ? 18 : 21, dhan: 18, career: 18, shiksha: 4, videsh: 16 }[k] || 0; }
  function ageLine() {
    var y = ageAt(); if (y == null) return ""; var n = Math.floor(y);
    return "AGE OF THIS PERSON: " + n + " years today" + (n < 18 ? ". UNDER 18 (a teenager, or a parent writing about a child). LOVE LIFE is answered from the chart in words for this age, from LOVE KEYS: how this heart is made (5th house and its lord, Moon, Venus), how they make friends and trust people, what hurts them, what to take care of; then the period from the lovetime verdict, which is after 18, with their age then. MARRIAGE: the period from the verdict, always after 21, with their age then. In both, what these years are for: studies, health, skills, friendships. Never say or hint that a girlfriend, boyfriend or relationship comes before 18, never call the running dasha good for love, no advice to propose, to meet someone or to hide anything from home, nothing about looks or the body. If an older person shows interest in them or presses them: tell a parent or teacher at once; in India Childline 1098 is free. Nothing for sale."
      : n < 21 ? ". Too young for marriage now: no marriage before the age of 21 (a woman 18) may be suggested." : ". When a period more than a year away is told, say also how old they will be then.");
  }
  function verdicts(E, ch, sg, asc, hs, AV, aspects, fromMoon) {
    var now = new Date(), to = new Date(+now + 12 * 365.25 * 864e5), out = [], MH = ["जनवरी", "फ़रवरी", "मार्च", "अप्रैल", "मई", "जून", "जुलाई", "अगस्त", "सितंबर", "अक्टूबर", "नवंबर", "दिसंबर"];
    var ist = function (d) { return new Date(+d + 330 * 6e4); }, my = function (d) { d = ist(d); return MH[d.getUTCMonth()] + " " + d.getUTCFullYear(); };
    var per = function (w) { var a = my(w.start), b = my(w.end); return a === b ? a : a + " से " + b; };
    // why that period: which antardasha it is and how its lord is tied to the house of the matter. Told with the date, so that no reason is made up
    var HN = ["पहले", "दूसरे", "तीसरे", "चौथे", "पाँचवें", "छठे", "सातवें", "आठवें", "नौवें", "दसवें", "ग्यारहवें", "बारहवें"], GN = { Sun: "सूर्य", Moon: "चंद्र", Mars: "मंगल", Mercury: "बुध", Jupiter: "गुरु", Venus: "शुक्र", Saturn: "शनि", Rahu: "राहु", Ketu: "केतु" };
    var WH = { lovetime: ["lovewhy", [5, 7], "Venus"], marriagetime: ["marriagewhy", [7], "Venus"], income: ["incomewhy", [11, 2], "Jupiter"], careertime: ["careerwhy", [10, 6], "Saturn"], studytime: ["studywhy", [5, 4, 9], "Mercury"], foreign: ["foreignwhy", [12, 9], "Rahu"] };
    var whyOf = function (k, d, fm) {   // fm: the way this period was counted, "lagna" or "moon"
      var p = String(d || "").match(/Sun|Moon|Mars|Mercury|Jupiter|Venus|Saturn|Rahu|Ketu/g) || [], w = WH[k]; if (p.length < 2) return "";
      var tie = function (g) {
        for (var f = fromMoon || k !== "lovetime" && fm !== "lagna" ? 1 : 0; f < 2; f++) {
          var b0 = f ? sg.Moon : asc, hh = function (x) { return (sg[x] - b0 + 12) % 12 + 1; }, pre = f ? "चंद्र राशि से " : "", o = [];
          w[1].forEach(function (h) {
            var l = E.SIGN_LORD[((b0 + h - 2) % 12) + 1], n = pre + HN[h - 1] + " घर";
            if (o.length > 1) return;
            if (l === g) o.push(n + " के मालिक हैं"); if (hh(g) === h) o.push(n + " में बैठे हैं");
            else if ((DR[g] || [7]).some(function (a) { return (hh(g) + a - 2) % 12 + 1 === h; })) o.push(n + " को देखते हैं");
            if (!o.length && l !== g && sg[l] === sg[g]) o.push(n + " के मालिक " + GN[l] + " के साथ बैठे हैं");
          });
          if (o.length) return GN[g] + " " + o.slice(0, 2).join(" और ");
        }
        return g === w[2] ? GN[g] + " इस बात के कारक ग्रह हैं" : "";
      };
      var t = [tie(p[1]), p[2] ? tie(p[2]) : "", tie(p[0])].filter(function (x, i, a) { return x && a.indexOf(x) === i; }).slice(0, 2);
      return w[0] + ": तब " + GN[p[0]] + " की महादशा में " + GN[p[1]] + " की अंतर्दशा रहेगी" + (t.length ? "; " + t.join("; ") : "");
    };
    // the sky of that period: where Jupiter and Saturn will stand and which house of the matter they reach. The period itself was
    // always chosen by dasha and this transit together; the writer was told the dasha only
    var RSH = ["", "मेष", "वृषभ", "मिथुन", "कर्क", "सिंह", "कन्या", "तुला", "वृश्चिक", "धनु", "मकर", "कुंभ", "मीन"], THS = { prem: [5, 7], vivah: [7], dhan: [11, 2], career: [10], shiksha: [4, 5, 9], videsh: [12, 9] };
    var goch = function (k, v) {
      try {
        var vc = v.core || v, low = k === "prem" || v.frame === "lagna", P = E.grahaPositions(new Date((+vc.start + +vc.end) / 2)), res = [];
        [["Jupiter", "गुरु", [1, 5, 7, 9]], ["Saturn", "शनि", [1, 3, 7, 10]]].forEach(function (g) {
          var s = E.signOf(P[g[0]].lon), see = function (from) { var h = (s - from + 12) % 12 + 1, t = THS[k].filter(function (x) { return g[2].some(function (d) { return (h + d - 2) % 12 + 1 === x; }); })[0]; return t ? [h, t] : null; };
          var b1 = low ? asc : sg.Moon, l = low ? see(asc) : null, m = l ? null : see(sg.Moon), z = l || m, pre = m ? "चंद्र राशि से " : "";
          var L0 = THS[k].map(function (x) { return E.SIGN_LORD[(b1 + x - 2) % 12 + 1]; }).filter(function (p) { return sg[p] && g[2].some(function (d) { return (s + d - 2) % 12 + 1 === sg[p]; }); })[0];
          if (z) res.push(g[1] + " " + RSH[s] + " राशि में, " + pre + HN[z[0] - 1] + " घर में रहेंगे" + (z[0] === z[1] ? ", यानी इसी बात के घर में" : " और " + pre + HN[z[1] - 1] + " घर को देखेंगे"));
          else if (L0) res.push(g[1] + " " + RSH[s] + " राशि में रहेंगे और " + (b1 === asc && !fromMoon ? "जन्म कुंडली में " : "चंद्र राशि से ") + HN[THS[k].filter(function (x) { return E.SIGN_LORD[(b1 + x - 2) % 12 + 1] === L0; })[0] - 1] + " घर के मालिक " + ({ Sun: "सूर्य", Moon: "चंद्र", Mars: "मंगल", Mercury: "बुध", Jupiter: "गुरु", Venus: "शुक्र", Saturn: "शनि" }[L0] || "") + " पर असर डालेंगे");
        });
        return res.length ? "; गोचर: तब " + res.join("; ") : "";
      } catch (e) { return ""; }
    };
    var wed = null;   // love is told from the time up to the marriage period: "love in 2030, marriage in 2028" was the answer for 3 charts in 10
    try { var y0 = ageAt(), m0 = minAge("vivah"); { var f0 = y0 != null && y0 < m0 ? new Date(+now + (m0 - y0) * 365.25 * 864e5) : now; wed = (E.clearWindows(ch, "vivah", f0, new Date(+f0 + 12 * 365.25 * 864e5), { max: 1 }) || [])[0] || null; } } catch (e) { wed = null; }
    [["lovetime", "prem"], ["marriagetime", "vivah"], ["income", "dhan"], ["careertime", "career"], ["studytime", "shiksha"], ["foreign", "videsh"]].forEach(function (x) {
      try {
        var yr = ageAt(), mn = minAge(x[1]); // under 18: love is told from 18 on, marriage from 21 on (fr below); the owner wants both answered from the chart
        var fr = yr != null && yr < mn ? new Date(+now + (mn - yr) * 365.25 * 864e5) : now;
        var w = E.clearWindows(ch, x[1], fr, fr === now ? to : new Date(+fr + 12 * 365.25 * 864e5), { max: 2 });
        if (x[1] === "prem" && wed && E.loveWindows) {
          var lw = E.loveWindows(ch, fr, fr === now ? to : new Date(+fr + 12 * 365.25 * 864e5), { max: 14 }).filter(function (v) { return v.start <= wed.end; }).sort(function (p, q) { return q.score - p.score || p.start - q.start; }).slice(0, 2);
          lw.forEach(function (v, n) { v.best = !n; }); w = lw.sort(function (p, q) { return p.start - q.start; });
        }
        if (x[1] === "vivah" && !w.length) out.push("marriagetime: सबसे मज़बूत अलग समय अगले 12 साल में नहीं निकला (कोई महीना या साल न बताएँ)");
        if (!w.length) return;
        var b = w.filter(function (v) { return v.best; })[0] || w[0], o = w.filter(function (v) { return v !== b && v.start > b.start; })[0];
        out.push(x[0] + ": सबसे अनुकूल समय " + per(b) + (o ? "; उसके बाद " + per(o) + " (अलग समय)" : ""));
        var y = whyOf(x[0], b.dasha, b.frame); if (y) {
          var pr = ""; try {
            var pn = String(b.dasha || "").match(/Sun|Moon|Mars|Mercury|Jupiter|Venus|Saturn|Rahu|Ketu/g) || [], in3 = [];
            if (!(S.chart && S.chart.eng && S.chart.eng.noTime)) E.vimshottari(new Date(ch.utc), ch.grahas.Moon.lon, 3).forEach(function (m) { if (m.lord !== pn[0]) return; (m.children || []).forEach(function (d2) { if (d2.lord !== pn[1]) return; (d2.children || []).forEach(function (p) { var s = Math.max(+p.start, +b.start), e = Math.min(+p.end, +b.end), l = whyOf(x[0], p.lord + " " + p.lord, b.frame).split("; ")[1]; if (e - s > 5 * 864e5 && l) in3.push([p.lord, s, e, l]); }); }); });
            if (in3.length) pr = "; प्रत्यंतर: इसके भीतर सबसे सहायक " + in3.sort(function (p, q) { return (q[2] - q[1]) - (p[2] - p[1]); }).slice(0, 2).sort(function (p, q) { return p[1] - q[1]; }).map(function (p) { return GN[p[0]] + " का, " + hdmy(p[1]) + " से " + hdmy(p[2]) + " तक"; }).join(", फिर ");
          } catch (e) { pr = ""; }
          out.push(y + goch(x[1], b) + pr);
        }
      } catch (e) { /* one area less */ }
    });
    try {   // the coming years: which of them carry one of the periods above (same rule: dasha and the transit of Jupiter and Saturn)
      var ya = ageAt(), KY = ya != null && ya < 18 ? ["shiksha"] : ["career", "dhan"].concat(ya != null && ya < 21 ? [] : ["vivah"]), NY = { career: "काम", dhan: "पैसा", shiksha: "पढ़ाई", vivah: "विवाह/रिश्ता" }, y9 = ist(now).getUTCFullYear(), AY = {};
      KY.forEach(function (k) { AY[k] = E.clearWindows(ch, k, now, to, { max: 40 }); });
      out.push("years: " + [0, 1, 2, 3, 4].map(function (n) { var a = Math.max(+now, Date.UTC(y9 + n, 0, 1) - 198e5), z = Date.UTC(y9 + n + 1, 0, 1) - 198e5 - 864e5; return (y9 + n) + " में " + KY.map(function (k) { var w = AY[k].map(function (v) { return { start: new Date(Math.max(+v.start, a)), end: new Date(Math.min(+v.end, z)) }; }).filter(function (v) { return v.end - v.start > 25 * 864e5; }); return NY[k] + ": " + (w.length ? "अनुकूल समय " + w.slice(0, 2).map(per).join(" और ") : k === "career" ? "सामान्य, काम का अलग से कोई मज़बूत महीना नहीं (पैसे के महीनों को काम के महीने न कहें)" : "सामान्य, अलग से कोई मज़बूत समय नहीं"); }).join("; "); }).join(" / "));
    } catch (e) { /* one verdict less */ }
    if (!fromMoon) try {   // own choice or through the family: the traditional ties of the 5th, the 7th, Venus and Rahu against those of Jupiter, the 2nd, 4th and 9th
      var K = function (h) { return E.SIGN_LORD[((asc + h - 2) % 12) + 1]; }, Hs = function (g) { return hs(sg[g]); }, tie2 = function (p, q) { return p === q || sg[p] === sg[q] || aspects(p, q) && aspects(q, p); }, l5 = K(5), l7 = K(7), lv = 0, fm = 0, wl = [], wf = [];
      if (l5 === l7 || tie2(l5, l7)) { lv += 2; wl.push("पाँचवें और सातवें घर के मालिकों का संबंध है"); } if (Hs(l5) === 7 || Hs(l7) === 5) { lv += 1.5; wl.push("प्रेम और विवाह के घर आपस में जुड़े हैं"); }
      if (Hs("Venus") === 5 || Hs("Venus") === 7) { lv += 1; wl.push("शुक्र " + HN[Hs("Venus") - 1] + " घर में हैं"); } if (Hs("Rahu") === 7 || Hs("Rahu") === 5 || sg.Rahu === sg.Venus) { lv += 1; wl.push("राहु का असर " + (Hs("Rahu") === 7 ? "सातवें घर पर" : Hs("Rahu") === 5 ? "पाँचवें घर पर" : "शुक्र पर") + " है"); } if (sg.Mars === sg.Venus) { lv += 1; wl.push("शुक्र और मंगल साथ बैठे हैं"); }
      if (Hs("Jupiter") === 7 || (DR.Jupiter || [5, 7, 9]).some(function (d) { return (Hs("Jupiter") + d - 2) % 12 + 1 === 7; })) { fm += 1.5; wf.push("गुरु का असर सातवें घर पर है"); } if ([2, 4, 9].indexOf(Hs(l7)) >= 0) { fm += 1.5; wf.push("सातवें घर के मालिक परिवार वाले " + HN[Hs(l7) - 1] + " घर में हैं"); } if (l7 !== K(9) && tie2(l7, K(9)) || l7 !== K(2) && tie2(l7, K(2))) { fm += 1; wf.push("सातवें घर के मालिक का संबंध परिवार या भाग्य के घर से है"); }
      out.push("lovemarriage: " + (lv - fm > 0.9 ? "अपनी पसंद से विवाह का झुकाव ज़्यादा; " + wl.slice(0, 2).join(", ") : fm - lv > 0.9 ? "परिवार के ज़रिए विवाह का झुकाव ज़्यादा; " + wf.slice(0, 2).join(", ") : "दोनों बातें साथ हैं: अपनी पसंद और परिवार की सहमति; " + (wl.concat(wf).length ? [wl[0], wf[0]].filter(Boolean).join(", ") : "किसी एक तरफ़ का मज़बूत संकेत नहीं")));
    } catch (e) { /* one verdict less */ }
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
      var sk = null; try { sk = skyLines(E, sg.Moon, function (s) { return (s - asc + 12) % 12 + 1; }, ["", "Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo", "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces"]); } catch (e) { sk = null; }
      if (s1) out.push("sadesati: हाँ, साढ़ेसाती चल रही है, " + hm(s1[1]) + " से " + hm(s1[2]) + " तक" + (sk ? sk.peak : ""));
      else if (s2) out.push("sadesati: नहीं, अभी साढ़ेसाती नहीं चल रही" + (dy ? "; हाँ, शनि की ढैया है, " + (sk && sk.dh ? sk.dh + " तक" : hm(dy[1]) + " तक") : ", ढैया भी नहीं") + (s2[1] ? "; अगली साढ़ेसाती " + hm(s2[1]) + " से, जब शनि चंद्र राशि से ठीक पहले वाली राशि में आएँगे" : ""));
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
    if (ageLine()) out.push(ageLine());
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
      if (!fromMoon && E.charaMarriageWindows && !(ageAt() < minAge("vivah"))) {
        var now0 = new Date(), w = E.charaMarriageWindows(ch, now0, new Date(now0.getTime() + 15 * 365.25 * 864e5), { min: 2 }).slice(0, 4);
        if (w.length) out.push("CHARA DASHA MARRIAGE WINDOWS (K.N. Rao's Jaimini method; confirm with the Vimshottari dasha and transits): " + w.map(function (x) { return new Date(x.start).toISOString().slice(0, 7) + " to " + new Date(x.end).toISOString().slice(0, 7) + " (" + SGN[x.md] + "–" + SGN[x.ad] + ")"; }).join("; "));
      }
    } catch (e) { /* */ }
    try {   // the 5th (affection), Moon (feeling) and Venus (karaka of love), as the traditional texts read them
      out.push("LOVE KEYS (how this person loves): " + houseFrom(asc, 5, "5th from lagna") + " | " + houseFrom(sg.Moon, 5, "5th from Moon") + " | Moon H" + hs(sg.Moon) + " " + SGN[sg.Moon] + " | Venus H" + hs(sg.Venus) + " " + SGN[sg.Venus] + (dig("Venus") ? " " + dig("Venus") : "") + " | with Venus: " + (GR.filter(function (g) { return g !== "Venus" && sg[g] === sg.Venus; }).join(", ") || "none"));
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
    try { skyLines(E, sg.Moon, hs, SGN).out.forEach(function (x) { out.push(x); }); } catch (e) { /* */ }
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
    var needMuh = MUH_RX.test(q);
    return engineReady().then(function () {
      var E = window.JTE;
      if (e) {
        ch = E.buildChart(new Date(e.utc), +e.lat, +e.lng);
        var use = e.noTime ? E.chandraChart(ch) : ch, a = null, b = null, L = ["Ketu", "Venus", "Sun", "Moon", "Mars", "Rahu", "Jupiter", "Saturn", "Mercury"], dashaOpen = false;
        if (e.noTime && e.u0 && e.u1) {
          a = E.buildChart(new Date(e.u0), +e.lat, +e.lng).grahas.Moon; b = E.buildChart(new Date(e.u1), +e.lat, +e.lng).grahas.Moon;
          dashaOpen = L[(a.nakshatra.id - 1) % 9] !== L[(b.nakshatra.id - 1) % 9];
        }
        // with an unknown time the birth dasha may be one of two: then nothing that depends on the dasha goes to the AI
        try { chartSheet(E, use, !!e.noTime).forEach(add); } catch (x) { /* the summary below still goes */ }
        if (full || FINEQ.test(q)) try { fineLines(E, ch, !!e.noTime).forEach(add); } catch (x) { /* the longer periods stand without them */ }
        if (!e.noTime) try { specialLagnas(E, ch, e.lat, e.lng).forEach(add); } catch (x) { /* optional */ }
        E.buildContext(use, { question: full ? "" : q, gender: det.gender || undefined, compact: true, areasIfNone: !!full, maxAreas: full ? 7 : 2 }).facts.forEach(function (x) {
          if (dashaOpen && /^(चल रही दशा|आगे की अंतर्दशा|अभी के दशा-स्वामी)|का समय:/.test(x.text)) return;
          if (ageAt() < 21 && /^[^:]{0,24}(विवाह|शादी|प्रेम|संतान|धन|करियर)[^:]{0,24}:/.test(x.text) && (ageAt() < 18 || /का समय:/.test(x.text))) return;   // the verdicts above know the age, these lines do not
          add(x.text);
        });
        if (a && b) {   // the Moon moves ~13° a day: say what the unknown time leaves open
          if (a.sign !== b.sign) add("चंद्र राशि पक्की नहीं: जन्म-दिन में चंद्र " + ["", "मेष", "वृषभ", "मिथुन", "कर्क", "सिंह", "कन्या", "तुला", "वृश्चिक", "धनु", "मकर", "कुंभ", "मीन"][a.sign] + " से " + ["", "मेष", "वृषभ", "मिथुन", "कर्क", "सिंह", "कन्या", "तुला", "वृश्चिक", "धनु", "मकर", "कुंभ", "मीन"][b.sign] + " में गया — राशि-आधारित बातें दोनों संभावनाओं के साथ कहें");
          if (a.nakshatra.id !== b.nakshatra.id) add("नक्षत्र व दशा पक्की नहीं: जन्म-दिन में नक्षत्र " + a.nakshatra.name + " से " + b.nakshatra.name + " हुआ" + (L[(a.nakshatra.id - 1) % 9] !== L[(b.nakshatra.id - 1) % 9] ? ", इसलिए जन्म-दशा " + L[(a.nakshatra.id - 1) % 9] + " या " + L[(b.nakshatra.id - 1) % 9] + " — दशा या दशा-आधारित वर्ष न बताएँ" : ""));
          else add("नक्षत्र पूरे दिन एक ही रहा, पर दशा की तारीख़ें कुछ महीने आगे-पीछे हो सकती हैं — वर्ष बताएँ, महीना नहीं");
        }
      }
      if (det.dob && (NUM_RX.test(q) || (e && e.noTime))) add(numerology(det.name, det.dob));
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
    var d = kpChart(); if (!d) return need([[function () { return window.JTKPAI; }, "jt-kp-ai.js?v=16"]]).catch(function () { /* only the answer check needs it */ }).then(function () { return S.chart ? "" : ses("jt-kp-ctx"); });
    return chartReady().then(function () { return need([[function () { return window.JTKPAI; }, "jt-kp-ai.js?v=16"]]); }).then(function () {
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
  // "मेरी पत्नी कैसी होगी?" is asked by someone who has none; "meri shadi ho chuki hai" by someone who has
  function maritalOf(all) {
    var st = ""; String(all).split(/\n|[।?!]/).forEach(function (t) {
      if (/(तलाक|डिवोर्स|tala+[kq]|divorce)( ho)? ?(हो)? ?(गया|चुका|gaya|gya|chuka|hua)|\b(divorced|divorcee|widow(er|ed)?)\b|तलाकशुदा|विधवा|विधुर|(पति|पत्नी|pati|patni|husband|wife).{0,16}(गुज़र|गुजर|देहांत|निधन|मृत्यु|dehant|nidhan|mrityu|guzar|passed away|death ho|nahi rahe)|বিধবা|ডিভোর্স হয়ে/i.test(t)) { st = "divorced"; return; }
      if (st === "divorced") return;
      if (/कैसी होगी|कैसा होगा|कौन होगा|कब मिल|कब आए|होने वाल|भविष्य|नाम क्या|kaisi hogi|kaisa hoga|kaun hoga|kab mil|kab aay?eg|hone wal|future|naam kya|will be|who will|what will|কেমন হবে/i.test(t)) return;
      if (/मेरी (पत्नी|बीवी|वाइफ)|मेरे (पति|हस्बैंड)|\bmeri (wife|patni|biwi)|\bmer[ea] (pati|husband)|\bmy (wife|husband)|(शादी|विवाह) (हो (चुकी|गई|गयी)|को .{0,12}(साल|महीने))|शादीशुदा|विवाहित (हूँ|हूं)|\bsh?aa?di (ho (chuki|gay?i|gyi)|ko .{0,12}(saal|sal|mahine))|sh?aa?di ?shuda|\bi('?m| am) married|got married|আমার (স্ত্রী|স্বামী|বউ|বর)|বিয়ে হয়ে গেছে/i.test(t) && !/(दोस्त|एक्स|उसकी|उसका|बहन|भाई|दीदी|बेट[ीे]|\bex\b|uski|uska|friend|\bdost|beh[ae]n|bahan|bhai|didi|\bbet[ie]\b|sister|brother|\bbf\b|\bgf\b)/i.test(t)) st = "married";
    }); return st;
  }
  // ---------- love and marriage: what kind of question it is decides what may be said ----------
  var RELW = "(?:बड़ी |छोटी |बड़े |छोटे |badi |chhoti |bade |chhote |elder |younger )?(?:बहन|दीदी|भाई|भैया|बेटे?ा?|बेटी|दोस्त|सहेली|कज़िन|कजिन|मामा|चाचा|मौसी|बुआ|भतीज[ाी]|भांज[ाी]|साली|साले|ननद|देवर|beh[ae]n|bahan|bahen|behn|didi|bhai|bhaiya|bet[aei]|dost|saheli|friend|cousin|sister|brother|son|daughter|niece|nephew|nanad|devar|বোন|ভাই|ছেলে|মেয়ে|বন্ধু)";
  var RX_OTHM = new RegExp("(?:मेर[ेीा]|हमार[ेीा]|\\bmer[eia]|\\bhamar[eia]|\\bmy|আমার) " + RELW + "(?:'s |র |এর | (?:की|के|का|को|ki|ke|ka|ko|kee|will|get|be|getting) )[^।?!\\n]{0,36}(?:शादी|विवाह|ब्याह|रिश्ता|sh?aa?di|byah|vivah|marri|married|rishta|বিয়ে)", "i");
  var RX_REL = new RegExp(RELW, "i"), RX_MINE = /मेर[ीाे]|मुझ|मैं |\bmer[iae]\b|\bmujh|\bmy\b|\bi\b|\bme\b|আমার|আমি/i;
  function relOf(q) { return (String(q).match(RX_REL) || [""])[0].toLowerCase().trim(); }
  var FAMMIND = /(घर ?वाले|घर वालों|परिवार|माता-?पिता|मम्मी|पापा|ससुराल वाले|ghar ?wal|gharwal|family|parents|mummy|papa).{0,40}(मान|राज़ी|राजी|\bma+n+(e|a|o)|\bma+n (jay|ja)|raa?zi|agree|accept)/i;
  var HEARTQ = /(वो|वह|उस(को|का|की|के|े)?|क्रश|बॉयफ्रेंड|गर्लफ्रेंड|\b(wo|woh|vo|us(e|ko|ka|ki|ke)|crush|boy ?friend|girl ?friend|bf|gf|he|she)\b|সে |ও ).{0,40}(प्यार (कर|है)|पसंद (कर|है)|(शादी|विवाह) कर(ेगा|ेगी|ना चाहत)|धोखा|सोचत|याद करत|pyaa?r (kar|h)|pasand (kar|h)|sh?aa?di kar(eg|na chah)|dhokh?a|cheat|soch(t|ti|ta)|yaad kar|\blove|\blike|marry|feel|miss|ভালোবাসে)|पैच ?अप|patch ?up|\b(does|is|will) (he|she)\b|एक ?तरफ़?ा|one ?side|ek ?tarfa/i;
  var DECIDE = /(मुझे|क्या मैं|mujhe|kya (mai|main|mein)|should i).{0,40}(शादी|विवाह|रिश्ता|प्रपोज़|ब्रेकअप|sh?aa?di|marry|rishta|propose|break ?up).{0,24}(चाहिए|करूँ|करूं|कर लू|लूँ|chahi|karu|kar lu|\?|$)/i;
  var DIVQ = /तलाक|डिवोर्स|tala+[kq]|divorce|(दो|दूसरी|2|do|dusri|doosri) (बार )?(शादी|विवाह|sh?aa?di|vivah|marriage)|second marriage|separat|ডিভোর্স/i;
  function loveKind(q) {
    var t = String(q || ""); if (!/./.test(t)) return "";
    if (RX_OTHM.test(t)) return "other"; if (RX_EX.test(t)) return ""; if (DIVQ.test(t)) return "divorce"; if (FAMMIND.test(t)) return "family"; if (DECIDE.test(t)) return "decide"; if (HEARTQ.test(t)) return "heart";
    if (/(नाम|\bnaa?m\b|\bname\b|अक्षर|\bletter\b|নাম).{0,24}(पति|पत्नी|जीवन|पार्टनर|pati|patni|husband|wife|partner|spouse)|(पति|पत्नी|पार्टनर|साथी|pati|patni|husband|wife|partner|spouse).{0,20}(नाम|\bnaa?m\b|\bname\b|अक्षर|letter)/i.test(t)) return "name";
    if (/(शादी|विवाह|sh?aa?di|vivah|marri).{0,24}(दिशा|शहर|disha|direction|city)|(दिशा|disha|direction|शहर|city).{0,24}(शादी|विवाह|sh?aa?di|vivah|marri)/i.test(t)) return "name";
    if (/अरेंज|arr?ange|लव मैरिज|love marriage|प्रेम विवाह|prem vivah|इंटरकास्ट|inter ?caste|অ্যারেঞ্জ/i.test(t)) return "type";
    if (/(पति|पत्नी|पार्टनर|साथी|दूल्हा|दुल्हन|ससुराल|\b(pati|patni|husband|wife|partner|sathi|spouse|sasural|dulha|dulhan|soulmate)\b|স্বামী|স্ত্রী).{0,24}(कैस|kais|kesa|kesi|how|like|nature|স্বভাব|কেমন)|what .{0,20}(partner|spouse|husband|wife)/i.test(t)) return "spouse";
    return "";
  }
  var LRULE = {
    divorce: "DIVORCE OR A SECOND MARRIAGE (above every other rule): a chart does not decide this; never say that a divorce or a second marriage will or will not happen, and give no month or year. First sentence: say that plainly and gently. Then one or two things from the chart on where friction comes from and what steadies the bond, then one real step (a calm talk, an elder, a counsellor). Do not frighten, sell nothing. If they mention being hit, threatened or harassed: safety comes first, in India women can call 181 (free) and 112 in danger.",
    family: "WHETHER THE FAMILY WILL AGREE is the family's decision, not in this chart: say so in the first sentence, no yes, no no, no month. Then what the chart shows about the visitor's own marriage house and family house (one or two placements), and two concrete steps to bring it up at home: who to tell first, what worry to answer.",
    decide: "THEY ASK WHETHER TO MARRY OR CHOOSE THIS PERSON. One chart cannot answer about two people: no yes, no no, no month. First sentence: say that both birth details are needed, kundali milan shows how the two fit ([कुंडली मिलान](kundali-milan.html), free). Then what this chart says they need in a partner (one or two placements) and three plain questions to ask themselves: respect, money, family.",
    heart: "ANOTHER PERSON'S HEART OR DECISION cannot be seen in this chart: say this kindly in the first sentence. Never say that the other person loves, does not love, thinks of, will marry, or cheats on the visitor; never explain why the other person behaves so. No month, no year, no report. Then what this chart shows about how the visitor loves and what they need (one or two placements), and one honest step: one clear message or question, respect a no.",
    name: "NAME, FIRST LETTER, DIRECTION OR CITY OF THE PARTNER: this is not worked out here and cannot be told with honesty. Say so in the first sentence without offering any letter, name, direction or place. Then what the chart does show about the partner's nature (two placements).",
    type: "OWN CHOICE OR THROUGH THE FAMILY: the first sentence is the lovemarriage verdict from FACTS in plain words, then its reasons, as a leaning and not as something fixed. Caste, religion or a named person is not in a chart: say so if they ask. No month unless they ask when.",
    spouse: "WHAT THE PARTNER WILL BE LIKE: from the 7th sign, its lord's house and sign, planets in or aspecting the 7th, and D9. Three or four concrete traits (temperament, work or background, how they talk, where they may meet), each tied to one placement, and one thing to take care of. No name, no letter, no exact looks or income. No month unless they ask when."
  };
  function loveRule(q, ctx) {
    if (loveKind(q) !== "type") ctx = ctx.replace(/ ?\blovemarriage: [^|\n]*\|?/g, " ");   // told only to those who ask
    var k = loveKind(q), drop = function (c) { return c.replace(/ ?\b(lovetime|marriagetime|lovewhy|marriagewhy): [^|\n]*\|?/g, " ").replace(/^.*(विवाह|प्रेम) का समय:.*$/gm, "").replace(/^\[F\d+\] CHARA DASHA MARRIAGE WINDOWS.*$/gm, ""); };
    if (k === "other") return ctx + "\nTHE CHART BELONGS TO SOMEONE CLOSE TO THE VISITOR, the one they ask about (they confirmed it): speak of that person (उनकी / their), not of the visitor.";
    if (LRULE[k]) return (/^(type|spouse|name)$/.test(k) && /कब|\bkab\b|when/i.test(q) ? ctx : drop(ctx)) + "\n" + LRULE[k];
    var tk = topicKeys(q) || [], n = tk.indexOf("marriagetime") >= 0 ? "marriagetime" : tk.indexOf("lovetime") >= 0 ? "lovetime" : "", v = n && (ctx.match(new RegExp("\\b" + n + ": ([^|\\n]*)")) || [])[1]; if (!v) return ctx;
    var now = new Date(), Y = now.getFullYear(), at = function (x) { var p = x.split("-"); return p[0] * 12 + +p[1]; }, W = v.split(";").map(function (s) { return monthsIn(s).map(at).sort(function (a, b) { return a - b; }); }).filter(function (m) { return m.length; }), what = n === "marriagetime" ? "marriage" : "love";
    var y = (q.replace(/[०-९]/g, function (d) { return d.charCodeAt(0) - 2406; }).match(/\b(20[2-6]\d)\b/) || [])[1] || (/इस साल|इसी साल|\bis(i)? sa+l|this year|এই বছর/i.test(q) ? Y : /अगले साल|agle sa+l|next year|আগামী বছর/i.test(q) ? Y + 1 : 0);
    if (y && !/के बाद|ke ba+d|after|से पहले|before/i.test(q)) {
      var inY = W.some(function (m) { return m[0] <= y * 12 + 12 && m[m.length - 1] >= y * 12 + 1; });
      ctx += "\nTHEY ASK ABOUT ONE YEAR, " + y + ": the first sentence answers for that year. " + (inY ? "A favourable period for " + what + " falls in it: say the signs support it, with its months, as a good chance and not a promise." : "No strong period for " + what + " falls in it: say honestly that " + y + " is not the strongest year, then name the period from the verdict. Do not say it is impossible.");
    }
    if (ageAt() != null && ageAt() < 21) ctx += "\nTHEY ARE UNDER 21: the period told is for grown-up life. Say their age at that time in the first or second sentence, say that there is nothing to hurry about, never that it may come earlier.";
    else if (W[0] && W[0][0] - (Y * 12 + now.getMonth() + 1) > 48) ctx += "\nTHE PERIOD IS FAR AWAY: say it gently, and say once that it is the strongest period, not the only one; things can move earlier through their own effort and the family's.";
    if (n === "marriagetime" && W.length > 1) ctx += "\nTWO PERIODS: tell both periods of the verdict, the nearer first, so that the visitor hears here what every report shows; neither is a fixed date. Say once in plain words that these are times in which the chances are better, not a promise (never ज़रूर, पक्का, तय है), and that a good match outside them is not to be refused.";
    if (!(ageAt() < 21) && /देरी|देर |लेट|\bder[ie]?\b|deri|delay|\blate\b/i.test(q)) ctx += "\nWHY THE DELAY: the first sentence says the reason from the chart (Saturn, the 7th lord or the running dasha, only as written in FACTS), then when it eases. If they are under 30, say that this is not late.";
    return ctx;
  }
  function told(q) {
    var a = S.hist.filter(function (h) { return h.r === "u"; }).map(function (h) { return h.t; }).concat(q).join(" \n "), o = [];
    var ms = maritalOf(a); if (ms === "married") o.push("is ALREADY MARRIED: never give a time for marriage or love beginning; speak of the couple they are"); if (ms === "divorced") o.push("is DIVORCED or separated for good (or widowed): never blame, never ask why; a marriage time in the facts means a new beginning, say it only if they ask");
    if (/मेरा (बेटा|बच्चा)|मेरी बेटी|मेरे बच्चे|\bmera (beta|bachcha)|\bmeri beti|\bmy (son|daughter|kids|children)/i.test(a)) o.push("has a child already");
    if (/नौकरी (चली गई|छूट गई|नहीं लग|नहीं मिल)|naukri (chali gayi|chhut|nahi (lag|mil))|lost my job|unemployed|बेरोज़गार|बेरोजगार/i.test(a)) o.push("has NO job now: do not speak as if they had one");
    if (/कर्ज़|कर्ज|उधार|\bkarz|\bloan|\bdebt|\bemi\b/i.test(a)) o.push("has a debt: no advice that needs spending, no report pushed in the answer about the debt");
    return o.length ? "THE VISITOR HAS TOLD YOU (keep to it in every answer): " + o.join("; ") + "." : "";
  }
  // serious illness: no chart at all goes to the AI; shares, crypto, betting: no periods
  // ---------- one matter, its own time: the dates of other matters do not even reach the AI ----------
  var TOPQ = [["child", /संतान|बच्चा|बच्चे (कब|होंगे)|santan|\bbaby\b|\bchild|সন্তান/i, []],
    ["foreign", /विदेश|वीज़ा|वीजा|videsh|abroad|foreign|visa|বিদেশ/i, ["foreign"]],
    ["love", /प्यार|प्रेम|गर्लफ्रेंड|बॉयफ्रेंड|लव(?! ?मैरिज)|क्रश|पैच ?अप|रिलेशनशिप|pyaa?r|\blove\b(?! ?marr)|\bgf\b|\bbf\b|girl ?friend|boy ?friend|\bcrush\b|patch ?up|relationship|prem\b|প্রেম(?! ?বিবাহ)|ভালোবাসা/i, ["lovetime"]],
    ["marriage", /शादी|विवाह|ब्याह|बियाह|रिश्ता|रिश्ते|जीवन ?साथी|लाइफ ?पार्टनर|दूल्हा|दुल्हन|पति(?=[\s?।,]|$)|पत्नी|ससुराल|मांगलिक|मंगल दोष|तलाक|मैरिज|लड़क[ाी] (कब|कैस)|लड़क[ाी] .{0,8}मिल|\bs[h]?h?aa?di\b|\bbyaa?h\b|vivah|marri|marrage|merriage|rishta|riste|jeevan ?sathi|life ?partner|\b(pati|patni|husband|wife|spouse|sasural|dulha|dulhan|soulmate)\b|mangli[kc]|mangal ?dosh|tala+k|tala+q|divorce|\bladk[ai] (kab|kais)|\bladk[ai]\b.{0,14}\bmil|বিয়ে|বিবাহ|স্বামী|স্ত্রী|মাঙ্গলিক/i, ["marriagetime"]],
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
    return ctx.replace(/ ?\b(lovetime|marriagetime|income|careertime|studytime|foreign): सबसे[^|\n]*(\||(?=\n)|$)/g, function (all, n) { return k.indexOf(n) >= 0 ? all : ""; })
      .replace(/ ?\b(love|marriage|income|career|study|foreign)why: तब[^|\n]*(\||(?=\n)|$)/g, function (all, n) { return k.indexOf({ love: "lovetime", marriage: "marriagetime", career: "careertime", study: "studytime" }[n] || n) >= 0 ? all : ""; });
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
  var YEARQ = /20\d\d|२०[०-९]{2}|২০[০-৯]{2}|साल|वर्ष|महीन|माह|भविष्य|आने वाला|आगे|कब|বছর|মাস|ভবিষ্যৎ|কবে|\b(years?|months?|saal|sal|varsh|mahin\w*|future|bhavishya|aage|kab|when)\b/i;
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
    // the months of the coming years only for a question about years, months or the future, never beside love or marriage
    var tkY = topicKeys(q) || []; if (!YEARQ.test(q) || tkY.some(function (k) { return /^(love|marriage|study|foreign)/.test(k); })) ctx = ctx.replace(/ ?\byears: 20\d\d[^|\n]*(\| ?|(?=\n)|$)/g, "");
    if (/शनि|साढ़े ?साती|ढैया|गोचर|वक्री|\bsha?ni\b|saturn|sade ?sati|saade ?saati|dhaiya|transit|gochar|retrograde|vakri|jupiter|\bguru\b|\brahu\b|শনি|সাড়ে ?সাতি|গোচর/i.test(q)) ctx += "\nTRANSIT QUESTION: take every date from SHANI / GURU / RAHU CALENDAR and SADE SATI PHASES, with the returns by retrograde; never say from memory when a planet moves or that it will not come back. If the visitor states something about a planet's movement, check it against the calendar first: if they are right, begin with 'You are right' (in their language) and give the exact dates; if an earlier answer of yours said otherwise, correct it plainly in one sentence. When the peak returns, the heavy part ends only after the return.";
    if (/^\[F\d+\] WEEKS AHEAD/m.test(ctx) && FINEQ.test(q)) ctx += "\n" + SMALLR;
    if (!RX_ILL.test(q) && !RX_DOUBT.test(q) && !RX_BOT.test(q) && !RX_BET.test(q)) ctx = loveRule(q, ctx);
    var t = told(q); if (t) ctx = ctx + "\n" + t; if (/ALREADY MARRIED|DIVORCED/.test(t) && !(/DIVORCED/.test(t) && /कब|\bkab\b|when/i.test(q))) ctx = ctx.replace(/ ?(lovetime|marriagetime|lovewhy|marriagewhy): [^|\n]*\|?/g, " ").replace(/^.*(विवाह|प्रेम) का समय:.*$/gm, "");
    if (RX_ILL.test(q)) return ctx.split("\n").filter(function (l) { return !/^\[F\d+\]|^CHART FACTS|^VISITOR'S OWN|^TAROT|प्रश्न कुंडली|^(Method|Ascendant|Moon sign|Sun sign|Planets|Vimshottari|Mangal)/.test(l); }).join("\n") + "\nILLNESS RULE (above every other rule): this is about a serious illness, an operation or a pregnancy. Give NO astrology: no planet, house, dasha, card, no good or bad period, no word on whether or when someone gets well. 80–140 words: feel with them, say plainly that the doctor's treatment comes first and that a chart cannot tell the outcome, then two or three real helps (go along to the doctor, write questions down, share the care, a second opinion, look after your own sleep). If they pray, one line on prayer for strength of mind, never as a cure. End with a gentle question about how they are holding up. SUGGEST: three caring everyday questions, none on dates.";
    var noChart = function (c) { return c.split("\n").filter(function (l) { return !/^\[F\d+\]|^CHART FACTS|^VISITOR'S OWN|^TAROT|प्रश्न कुंडली|^(Method|Ascendant|Moon sign|Sun sign|Planets|Vimshottari|Mangal)/.test(l); }).join("\n"); };
    if (RX_DOUBT.test(q)) return noChart(ctx) + "\nDOUBT RULE (above every other rule): the visitor doubts you or this site. No chart, no planet, no remark on their mind or their stars, no report, no pep talk. 70–120 words, calm: doubt is sensible. What can be checked: planet positions and dasha dates are arithmetic, and any other kundali software gives the same. What they mean is tradition; it is not scientifically proven. The free kundali, panchang and 11 questions a day cost nothing, prices are shown before paying. If money was paid and something went wrong, ask what happened and point to the WhatsApp payment help below the chat.";
    if (RX_BOT.test(q)) return noChart(ctx) + "\nWHO ARE YOU: say in one or two plain sentences that you are Jyotish Tark's AI astrologer, not a human; the chart is worked out by calculation and you explain it; for a human, astrologer Gyanendra Singh Tomar answers himself (written answer or a call). Then ask what they would like to know. No chart, no dates.";
    if (S.pfix === "tara" && /^TAROT/m.test(ctx)) return noChart(ctx.replace(/^TAROT/m, "CARDS")).replace(/^CARDS/m, "TAROT") + "\nCARDS ONLY: no kundali, planet, dasha, question chart or 'stars' in this answer.";
    if (RX_EX.test(q)) ctx = ctx.replace(/ ?(lovetime|marriagetime|lovewhy|marriagewhy): [^|\n]*\|?/g, " ").replace(/^.*(विवाह|प्रेम) का समय:.*$/gm, "") + "\nSOMEONE WHO LEFT: never say that the bond is not over, that they will return or when; nobody's heart can be read from the visitor's chart, say this early and kindly. Then, from the chart, only what helps the visitor now, and one step: one honest message at most, respect a no, lean on friends. No report.";
    if (RX_BET.test(q)) return ctx.split("\n").filter(function (l) { return !/का समय/.test(l) || /VERDICTS/.test(l); }).join("\n").replace(/ ?(income|careertime): [^|\n]*\|?/g, " ") + "\nMONEY-RISK RULE (above every other rule): never give a period, month or year for shares, crypto, trading, lottery or betting, never say yes or no to buying, never name a share, fund or sector. Say that a chart cannot tell the market. You may say in one line from the chart how they tend to handle risk. Then plain sense: only money they can afford to lose, no loan for it, emergency money first, ask a SEBI-registered adviser. For betting and lottery say kindly to stay away. 90–150 words.";
    return ctx;
  }
  function context(q, full) { return context0(q, full).then(function (c) { if (S.pfix !== "kp" && S.pfix !== "num") { c = guardFacts(q, c); var i0 = c.indexOf("CHART FACTS (cite"), L = c.split("\n"), ru = L.filter(function (l) { return /^(?:\[CHILD\]|[A-Z][A-Z' ,\/&-]{7,}(?:\([^)]*\))? ?[:.a-z]|THEY )/.test(l) && !/^(CHART FACTS|VISITOR'S|TODAY|TOMORROW|UPCOMING|TAROT|MAHADASHA|Method)/.test(l); }); if (i0 >= 0 && ru.length) c = "RULES FOR THIS QUESTION (above everything else):\n" + ru.join("\n") + "\n\n" + L.filter(function (l) { return ru.indexOf(l) < 0; }).join("\n"); } lastCtx = c; return c; }); }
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
    // only Tara reads cards; the Vedic and KP experts read the birth chart and nothing else (decided by the site owner, 26 Dec 2026)
    if (S.pfix === "tara" || /tarot|टैरो|\bcards?\b|कार्ड|ট্যারো/i.test(q)) parts.push("TAROT — 3 cards shuffled and drawn by the website just now for this exact question (use ONLY under the QUICK TAROT rule): 1) Situation: " + lastDraw[0].c + (lastDraw[0].rev ? " (reversed)" : " (upright)") + "; 2) Hidden factor: " + lastDraw[1].c + (lastDraw[1].rev ? " (reversed)" : " (upright)") + "; 3) Outcome / advice: " + lastDraw[2].c + (lastDraw[2].rev ? " (reversed)" : " (upright)") + ".");
    return engineFacts(q, full).then(function (ef) { return wishReady().catch(function () { /* optional */ }).then(function () { return ef; }); }).then(function (ef) {
      if (window.JTMood && q) parts = parts.concat(window.JTMood.lines(q, full ? [] : S.hist));
      if (ef) parts.push(ef); var wl = whoLine(); if (wl) parts.push(wl);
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
  var CSS = [
    ".jt-ai{position:relative;display:flex;flex-direction:column;gap:8px;font:400 17px/1.6 Mukta,system-ui,sans-serif;color:#2B1810}.jt-ai *,.jt-ai *::before,.jt-ai *::after{box-sizing:border-box}.jt-ai [hidden]{display:none!important}",
    ".jt-ai-host{display:flex;flex-direction:column;overflow:hidden!important;padding:0!important}.jt-ai-host>.jt-ai{flex:1;min-height:0;gap:0}",
    ".jt-ai-log{display:flex;flex-direction:column;gap:14px;max-height:min(52vh,430px);overflow-y:auto;overscroll-behavior:contain;outline:0}.jt-ai-host .jt-ai-log{flex:1;min-height:0;max-height:none;padding:20px 16px 24px;position:relative}",
    ".jt-ai-log>*{width:100%;max-width:680px;margin-left:auto;margin-right:auto}",
    ".jt-ai-in{animation:jtaiIn .25s ease-out}@keyframes jtaiIn{from{opacity:0}to{opacity:1}}",
    // first screen
    ".jt-ai .jt-ai-wel h3:focus,.jt-ai .jt-ai-log:focus,.jt-ai .jt-ai-m:focus{outline:0!important;box-shadow:none!important}.jt-ai .jt-ai-wel h3{margin:0;font:400 26px/1.35 'Tiro Devanagari Hindi','Tiro Bangla',Georgia,serif;color:#2B1810}.jt-ai .jt-ai-wel>p{margin:6px 0 0;font-size:17px;line-height:1.55;color:#4A3628}",
    ".jt-ai .jt-ai-qs{margin:16px 0 0;border-bottom:1px solid #E8DCC4}.jt-ai .jt-ai-qs button,.jt-ai .jt-ai-qs a{display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%;min-height:52px;margin:0;padding:8px 4px;border:0;border-top:1px solid #E8DCC4;border-radius:0;background:none;color:#2B1810;font:500 17px/1.4 Mukta,system-ui,sans-serif;text-align:left;text-decoration:none;cursor:pointer}",
    ".jt-ai .jt-ai-qs button::after,.jt-ai .jt-ai-qs a::after{content:'';flex:none;width:8px;height:8px;margin-right:4px;border-top:2px solid #7A1F1F;border-right:2px solid #7A1F1F;transform:rotate(45deg)}.jt-ai .jt-ai-qs button:hover,.jt-ai .jt-ai-qs a:hover{color:#7A1F1F}",
    ".jt-ai .jt-ai-qs small{display:block;font-size:15px;font-weight:400;line-height:1.45;color:#6B5444}.jt-ai .jt-ai-qs [aria-pressed=true]::after{width:7px;height:13px;border:0;border-right:2.5px solid #166534;border-bottom:2.5px solid #166534}",
    ".jt-ai .jt-ai-addc{display:flex;align-items:center;gap:12px;width:100%;min-height:52px;margin:16px 0 0;padding:9px 14px;border:1.5px solid #7A1F1F;border-radius:8px;background:none;color:#7A1F1F;font:600 17px/1.4 Mukta,system-ui,sans-serif;text-align:left;cursor:pointer}.jt-ai .jt-ai-addc svg{flex:none}.jt-ai .jt-ai-addc small{display:block;font-size:15px;font-weight:400;line-height:1.45;color:#4A3628}.jt-ai .jt-ai-addc:hover{background:#F3E9D6}.jt-ai .jt-ai-pick{margin:18px 0 6px}.jt-ai .jt-ai-pick h3{margin:0 0 6px;font-size:21px;line-height:1.4;color:#2B1810;outline:none}.jt-ai .jt-ai-pick p{margin:0;font-size:16px;line-height:1.55;color:#4A3628}.jt-ai .jt-ai-pick .jt-ai-addc{margin-top:10px}@media(max-width:359px){.jtx-hb[data-jtx-call]{padding:0}.jtx-hb[data-jtx-call] em{display:none}.jtx-ttl small{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}}",
    ".jt-ai .jt-ai-mine{margin:16px 0 0;font-size:16px;color:#4A3628}.jt-ai .jt-ai-lk{display:inline-flex;align-items:center;min-height:44px;margin:0;padding:0 2px;border:0;background:none;color:#7A1F1F;font:600 16px/1.4 Mukta,system-ui,sans-serif;text-decoration:underline;text-underline-offset:4px;cursor:pointer}",
    // conversation
    ".jt-ai-m{font-size:17px;line-height:1.65;overflow-wrap:break-word}.jt-ai .jt-ai-m p{margin:0 0 10px;font-size:17px;line-height:1.65;color:#2B1810}.jt-ai .jt-ai-m p:last-child{margin-bottom:0}.jt-ai-m ul{margin:4px 0 10px;padding-left:22px;list-style:disc}.jt-ai-m li{margin:4px 0}.jt-ai .jt-ai-m p a{color:#7A1F1F;font-weight:600;text-decoration:underline;text-underline-offset:3px}",
    ".jt-ai .jt-ai-m.jt-ai-u{width:fit-content;max-width:min(85%,560px);margin-right:0;padding:9px 14px;border-radius:8px;background:#EFE2CB;color:#2B1810}@media (min-width:760px){.jt-ai .jt-ai-m.jt-ai-u{margin-right:max(0px,calc((100% - 680px)/2))}}",
    ".jt-ai .jt-ai-ans b.jt-ai-lead{display:block;margin:0 0 8px;font-size:20px;line-height:1.45;font-weight:600;color:#2B1810}",
    ".jt-ai .jt-ai-who{margin:0 0 6px;font-size:15px;line-height:1.4;color:#6B5444}.jt-ai .jt-ai-who b{font-weight:600;color:#7A1F1F}.jt-ai .jt-ai-who .jt-ai-lk{font-size:15px;margin-left:6px}",
    ".jt-ai-dots{display:inline-flex;gap:5px;padding:6px 0}.jt-ai-dots i{width:7px;height:7px;border-radius:50%;background:#7A1F1F;animation:jtaiB 1.2s infinite}.jt-ai-dots i:nth-child(2){animation-delay:.15s}.jt-ai-dots i:nth-child(3){animation-delay:.3s}@keyframes jtaiB{0%,80%,100%{opacity:.25}40%{opacity:1}}",
    ".jt-ai .jt-ai-next .jt-ai-qs{margin-top:14px}.jt-ai .jt-ai-pro{margin:16px 0 0;padding:12px 0 0;border-top:1px solid #E8DCC4}.jt-ai .jt-ai-pro p{font-size:16px;line-height:1.55;color:#4A3628}",
    ".jt-ai .jt-ai-btn{display:inline-flex;align-items:center;justify-content:center;min-height:48px;padding:8px 16px;border:1.5px solid #7A1F1F;border-radius:8px;background:none;color:#7A1F1F;font:600 17px/1.35 Mukta,system-ui,sans-serif;text-decoration:none;cursor:pointer}",
    ".jt-ai .jt-fb{color:#6B5444!important}.jt-ai .jt-fb button{border:1px solid #A08A6C!important;border-radius:8px!important}",
    ".jt-ai .jt-ai-chips{display:flex;flex-wrap:wrap;gap:8px}.jt-ai .jt-ai-chips:empty{display:none}.jt-ai .jt-ai-chips button{min-height:44px;padding:6px 14px;border:1px solid #A08A6C;border-radius:8px;background:#fff;color:#2B1810;font:500 16px/1.4 Mukta,system-ui,sans-serif;text-align:left;cursor:pointer}",
    // question box
    ".jt-ai-host .jt-ai-foot{display:flex;flex-direction:column;gap:8px;padding:10px 16px max(10px,env(safe-area-inset-bottom));border-top:1px solid #E8DCC4;background:#fff}.jt-ai-foot>*{width:100%;max-width:680px;margin-left:auto!important;margin-right:auto!important}",
    ".jt-ai-f{display:flex;gap:8px;align-items:flex-end}.jt-ai .jt-ai-f textarea{flex:1;min-width:0;min-height:52px;max-height:130px;margin:0;padding:12px 14px;resize:none;border:1.5px solid #A08A6C!important;border-radius:8px;background:#fff;color:#2B1810;font:400 17px/1.5 Mukta,system-ui,sans-serif;box-shadow:none}.jt-ai .jt-ai-f textarea::placeholder{color:#6B5444;opacity:1}",
    ".jt-ai .jt-ai-f button[type=submit]{flex:none;display:inline-flex;align-items:center;justify-content:center;width:52px;min-width:52px;min-height:52px;padding:0;border:0;border-radius:8px;background:#7A1F1F;color:#fff;cursor:pointer}.jt-ai .jt-ai-f button:disabled{opacity:.6;cursor:default}.jt-ai .jt-ai-f .jtv.jtv{min-width:48px;min-height:52px;border:0;border-radius:8px;background:none}.jt-ai .jt-ai-f .jtv.jtv.on{background:#B3261E}",
    ".jt-ai .jt-ai-note{margin:0;font-size:15px;line-height:1.4;color:#6B5444}",
    ".jt-ai button:focus-visible,.jt-ai a:focus-visible,.jt-ai input:focus-visible,.jt-ai select:focus-visible,.jt-ai textarea:focus-visible{outline:3px solid #B8892B;outline-offset:2px}.jt-ai .jt-ai-qs button:focus-visible,.jt-ai .jt-ai-qs a:focus-visible{outline-offset:-3px}",
    // forms inside the chat: the same fields as the free kundali page
    ".jt-ai-card{display:grid;gap:16px;min-width:0;width:100%;padding:16px 0 4px;border-top:1px solid #E8DCC4}.jt-ai .jt-ai-card h4{margin:0;font:400 22px/1.4 'Tiro Devanagari Hindi','Tiro Bangla',Georgia,serif;color:#2B1810}.jt-ai .jt-ai-card p{margin:0;font-size:16px;line-height:1.55;color:#4A3628}.jt-ai-card fieldset{min-width:0;margin:0;padding:0;border:0}",
    ".jt-ai .jt-ai-card .l,.jt-ai .jt-ai-card legend{display:block;margin:0 0 6px;padding:0;font:600 17px/1.4 Mukta,system-ui,sans-serif;color:#2B1810}.jt-ai .jt-ai-card .h{margin:6px 0 0;font-size:15px;line-height:1.5;color:#6B5444}.jt-ai .jt-ai-card .d>label>span{display:block;font-size:15px;line-height:1.5;color:#6B5444}",
    ".jt-ai .jt-ai-card .i{display:block;width:100%;min-width:0;height:52px;margin:0;padding:0 14px;border:1.5px solid #A08A6C!important;border-radius:8px;background:#fff;color:#2B1810;font:400 18px/1.4 Mukta,system-ui,sans-serif;box-shadow:none;-webkit-appearance:none;appearance:none}.jt-ai .jt-ai-card .i[aria-invalid=true]{border-color:#B3261E!important}.jt-ai .jt-ai-card select.i{-webkit-appearance:auto;appearance:auto;padding-right:8px}",
    ".jt-ai-card .d{display:grid;grid-template-columns:68px minmax(0,1fr) 88px;gap:8px}.jt-ai-card .g{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}.jt-ai-card .g label{position:relative;display:block;margin:0}.jt-ai-card .g input{position:absolute;inset:0;width:100%;height:100%;margin:0;opacity:0;cursor:pointer}",
    ".jt-ai-card .g span{display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:48px;padding:4px;border:1.5px solid #A08A6C;border-radius:8px;background:#fff;color:#2B1810;font-size:17px;font-weight:500;line-height:1.35;text-align:center}.jt-ai-card .g input:checked+span{border-color:#7A1F1F;box-shadow:inset 0 0 0 1px #7A1F1F;color:#7A1F1F;font-weight:600}.jt-ai-card .g input:focus-visible+span{outline:3px solid #B8892B;outline-offset:2px}",
    ".jt-ai-card .two{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.jt-ai .jt-ai-card .c{display:flex;align-items:flex-start;gap:10px;margin:0;font:400 16px/1.5 Mukta,system-ui,sans-serif;color:#4A3628;cursor:pointer}.jt-ai .jt-ai-card .c input{flex:none;width:22px;height:22px;min-height:0;margin:1px 0 0;accent-color:#7A1F1F}",
    ".jt-ai .jt-ai-pl{list-style:none;max-height:220px;margin:4px 0 0;padding:0;overflow:auto;border:1.5px solid #A08A6C;border-radius:8px;background:#fff}.jt-ai .jt-ai-pl li{display:flex;align-items:center;min-height:48px;margin:0;padding:6px 14px;border-bottom:1px solid #E8DCC4;font-size:17px;line-height:1.4;color:#2B1810;cursor:pointer}.jt-ai .jt-ai-pl li:last-child{border-bottom:0}.jt-ai .jt-ai-pl li:hover,.jt-ai .jt-ai-pl li[aria-selected=true]{background:#F3E9D6}",
    ".jt-ai .jt-ai-m p.jt-ai-err{margin:0;font-size:16px;font-weight:600;line-height:1.45;color:#B3261E}.jt-ai .jt-ai-err:empty{display:none}",
    ".jt-ai .jt-ai-card .jt-bot-send{display:block;width:100%;min-height:52px;margin:0;padding:8px 16px;border:0;border-radius:8px;background:#7A1F1F;color:#fff;font:600 18px/1.35 Mukta,system-ui,sans-serif;cursor:pointer}.jt-ai .jt-ai-card .jt-bot-back{display:block;min-height:44px;margin:-6px auto 0;padding:0 12px;border:0;background:none;color:#7A1F1F;font:600 16px/1.4 Mukta,system-ui,sans-serif;text-decoration:underline;text-underline-offset:4px;cursor:pointer}",
    ".jt-ai-tarot{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:0 0 12px}.jt-ai-tarot span{display:flex;flex-direction:column;align-items:center;gap:2px;padding:10px 6px;border:1px solid #E8DCC4;border-radius:8px;background:#fff;text-align:center}.jt-ai-tarot b{font-size:15px;line-height:1.35;color:#2B1810}.jt-ai-tarot small{font-size:15px;line-height:1.35;color:#6B5444}",
    // the menu
    ".jt-ai-menu{position:absolute;inset:0;z-index:5;padding:16px 16px 28px;overflow-y:auto;overscroll-behavior:contain;background:#FBF6EC}.jt-ai-menu>*{max-width:680px;margin-left:auto!important;margin-right:auto!important}.jt-ai .jt-ai-menu h4{margin:24px 0 0;font:400 20px/1.4 'Tiro Devanagari Hindi','Tiro Bangla',Georgia,serif;color:#2B1810}.jt-ai .jt-ai-menu .jt-ai-qs{margin-top:8px}.jt-ai .jt-ai-menu>.jt-ai-qs:first-child{margin-top:0}",
    "html body .jt-ai.jt-ai.jt-ai .jt-ai-f textarea,html body .jt-ai.jt-ai.jt-ai .jt-ai-card .i{border-color:#A08A6C!important}html body .jt-ai.jt-ai.jt-ai .jt-ai-card .i[aria-invalid=true]{border-color:#B3261E!important}",
    "@media (prefers-reduced-motion:reduce){.jt-ai-in,.jt-ai-dots i{animation:none}}"
  ].join("");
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
  function meSig() { try { var m = JSON.parse(localStorage.getItem("jt_me") || "{}") || {}; return m.dob && m.lat != null && m.lat !== "" ? [m.dob, m.time || "", (+m.lat).toFixed(1), (+m.lng).toFixed(1)].join("|") : ""; } catch (e) { return ""; } }
  function chartSig() { var d = S.chart && S.chart.det; return d && d.dob ? [d.dob, d.time || "", (+d.lat).toFixed(1), (+d.lng).toFixed(1)].join("|") : ""; }
  // what was said about one chart is not carried over to another
  function ownTalk() { var g = chartSig(); if (g && S.hsig && S.hsig !== g && S.hist.length) { S.hist = []; S.answered = 0; S.pro = 0; } if (g) S.hsig = g; persist(); }
  // ---------- whose chart is it? ----------
  // Asked once with the first answer from a chart. Only a chart they call their own is spoken about as "you"; S.mine / S.whose hold its signature.
  function mineNow() { var g = chartSig(); return !!g && S.mine === g; }
  function whoBox() {
    var g = chartSig(); if (!g || S.mine === g || S.whose === g || S.pfix === "num" || S.pfix === "tara" || (S.whoN || {})[g] >= 2) return "";
    S.whoN = {}; S.whoN[g] = ((S.whoN0 === g && S.whoC) || 0) + 1; S.whoN0 = g; S.whoC = S.whoN[g];   // asked under two answers at most
    return '<div class="jt-ai-chq" data-no-en style="display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:0 0 12px"><span style="flex:1 1 100%;font-size:15px">' + T("यह कुंडली किसकी है?", "Whose chart is this?", "এই কুণ্ডলী কার?") + "</span>" +
      [["me", T("मेरी", "Mine", "আমার")], ["oth", T("किसी और की", "Someone else's", "অন্য কারও")]].map(function (x) { return '<button type="button" data-who="' + x[0] + '" style="min-height:44px;padding:6px 16px;border:1.5px solid #B9A88E;border-radius:12px;background:#fff;color:#2B1810;font:inherit;font-size:16px;cursor:pointer">' + x[1] + "</button>"; }).join("") + "</div>";
  }
  function whoTap(e) {
    var b = e.target.closest("[data-who]"); if (!b) return; var g = chartSig(), box = b.closest(".jt-ai-chq"); if (!g) return;
    if (b.dataset.who === "me") { S.mine = g; S.whose = ""; S.whoR = ""; } else { S.mine = ""; S.whose = g; S.whoR = ""; }
    persist(); ga("ai_whose_chart", { who: b.dataset.who });
    var d = (S.chart && S.chart.det) || {}, bd = b.dataset.who === "me" && window.JTWish && window.JTWish.once("bday", EN ? "en" : BN ? "bn" : "hi", "", d), on = bd && String(d.dob).slice(5) === new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(5, 10);
    box.innerHTML = "<span>" + (b.dataset.who === "me" ? (on ? esc(bd) + " 🎂 " : "") + T("ठीक है, अब उत्तर सीधे आपके बारे में होंगे।", "Thank you. The answers will now speak about you.", "ঠিক আছে, এখন উত্তর সরাসরি আপনাকে নিয়ে হবে।") : T("ठीक है, उत्तर उसी व्यक्ति के बारे में होंगे जिसकी यह कुंडली है।", "All right. The answers will be about the person this chart belongs to.", "ঠিক আছে, উত্তর সেই মানুষটিকে নিয়ে হবে যাঁর এই কুণ্ডলী।")) + "</span>";
  }
  function whoLine() {
    var g = chartSig(); if (!g) return "";
    return S.mine === g ? "WHOSE CHART: the visitor confirmed that it is their own. Speak to them as आप and let the NATURE KEYS guide your tone." :
      S.whose === g ? "WHOSE CHART: NOT the visitor's own" + (S.whoR ? "" : "; it belongs to somebody they ask about") + ". Say इनकी / उनकी, never आपकी कुंडली; do not describe the visitor from it." :
      "WHOSE CHART: not confirmed. Keep to the question; do not tell the visitor who they are from it. The page asks them by itself, so do not ask.";
  }
  function wishLine(q) { var w = window.JTWish && window.JTWish.once("chat", EN ? "en" : BN ? "bn" : "hi", q, mineNow() ? S.chart.det : null); return w ? '<p style="margin:0 0 10px"><b>' + esc(w) + "! 🙏</b></p>" : ""; }
  // whose chart the answer is read from: shown with the first answer from it, so a wrong date is seen at once
  function chartLine() {
    var g = chartSig(), d = (S.chart && S.chart.det) || {}; if (!g || S.shown === g || S.pfix === "num" || S.pfix === "tara") return ""; S.shown = g; persist();
    var p = d.dob.split("-"), MH = ["जनवरी", "फ़रवरी", "मार्च", "अप्रैल", "मई", "जून", "जुलाई", "अगस्त", "सितंबर", "अक्टूबर", "नवंबर", "दिसंबर"], ME = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"], MB = ["জানুয়ারি", "ফেব্রুয়ারি", "মার্চ", "এপ্রিল", "মে", "জুন", "জুলাই", "আগস্ট", "সেপ্টেম্বর", "অক্টোবর", "নভেম্বর", "ডিসেম্বর"];
    var h = d.time ? d.time.split(":") : null, tm = h ? ((+h[0] % 12) || 12) + ":" + h[1] + (+h[0] < 12 ? " AM" : " PM") : T("समय नहीं दिया", "time not given", "সময় দেওয়া হয়নি");
    var f = (lastFacts || []).map(function (x) { return x.text; }).join("\n"), la = (f.match(/from the lagna (\w+)/) || [])[1], LS = { Aries: ["मेष", "মেষ"], Taurus: ["वृषभ", "বৃষ"], Gemini: ["मिथुन", "মিথুন"], Cancer: ["कर्क", "কর্কট"], Leo: ["सिंह", "সিংহ"], Virgo: ["कन्या", "কন্যা"], Libra: ["तुला", "তুলা"], Scorpio: ["वृश्चिक", "বৃশ্চিক"], Sagittarius: ["धनु", "ধনু"], Capricorn: ["मकर", "মকর"], Aquarius: ["कुंभ", "কুম্ভ"], Pisces: ["मीन", "মীন"] }[la];
    return '<p class="jt-ai-note" style="margin:0 0 10px">' + T("कुंडली: ", "Chart: ", "কুণ্ডলী: ") + esc(+p[2] + " " + T(MH[p[1] - 1], ME[p[1] - 1], MB[p[1] - 1]) + " " + p[0] + ", " + tm + ", " + String(d.place || "").split(",")[0]) + (LS ? " · " + T(LS[0] + " लग्न", la + " ascendant", LS[1] + " লগ্ন") : "") + "</p>";
  }
  // love or marriage asked from a child's chart
  var WEDQ = /शादी|विवाह|ब्याह|मैरिज|जीवन ?साथी|पति(?=[\s?।,]|$)|पत्नी|\bs[h]?h?aa?di\b|\bbyaa?h\b|vivah|marri|marrage|\b(husband|wife|spouse|pati|patni|life ?partner)\b|বিয়ে|বিবাহ/i;
  function meChart() {   // one run at a time: the first question and the welcome both wait for the same chart
    var ms = meSig(); if (S.chart && (S.chart.me0 !== undefined || S.chart.auto) && ms && ms !== S.chart.me0 && ms !== chartSig()) { S.chart = null; S.noMe = 0; }   // new birth details were entered on another page: the old chart must not answer for them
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
    if (!id) return callPick();
    if (!S.chart) return meChart().then(function () { openCall2(id); });
    openCall2(id);
  }
  // no expert chosen yet: first ask whom to call. The one who answered last comes first; the chat itself stays as it is
  function callPick() {
    ga("call_pick_open");
    var old = log.querySelector(".jt-ai-pick"); if (old) old.remove();
    var ids = Object.keys(CALLP); if (CALLP[S.plast]) ids = [S.plast].concat(ids.filter(function (x) { return x !== S.plast; }));
    var d = document.createElement("div"); d.className = "jt-ai-pick jt-ai-in"; d.setAttribute("role", "group"); d.setAttribute("aria-label", T("किससे कॉल पर बात करनी है?", "Whom would you like to call?", "কার সঙ্গে কলে কথা বলবেন?"));
    d.innerHTML = '<h3 tabindex="-1">' + T("किससे कॉल पर बात करनी है?", "Whom would you like to call?", "কার সঙ্গে কলে কথা বলবেন?") + "</h3><p>" + CALLNOTE() + "</p>" + ids.map(function (id) {
      var P = PERS[id]; return '<button type="button" class="jt-ai-addc" data-callp="' + id + '">' + ICO.call + "<span>" + esc(T(P.n[0], P.n[1], BNX[P.n[1]])) + "<small>" + esc(T(P.r[0], P.r[1])) + "</small></span></button>";
    }).join("");
    log.appendChild(d); log.scrollTop = d.offsetTop - 12; var h = d.querySelector("h3"); try { h.focus({ preventScroll: true }); } catch (e) { h.focus(); }
  }
  function CALLNOTE() { return T("AI ज्योतिषी से आवाज़ में बात होगी। पहली कॉल के 2 मिनट मुफ़्त, फिर ₹11 प्रति मिनट या ₹99 में 10 मिनट।", "You talk aloud with an AI astrologer. First call: 2 minutes free, then ₹11 a minute or ₹99 for 10 minutes.", "AI জ্যোতিষীর সঙ্গে মুখে কথা হবে। প্রথম কলে ২ মিনিট বিনামূল্যে, তারপর প্রতি মিনিট ₹11 বা ₹99-এ ১০ মিনিট।"); }
  function openCall2(id) {
    try { if (window.gtag) window.gtag("event", "call_button", { persona: id }); } catch (e) { /* */ }
    script("jt-call.js?v=202612261790").then(function () {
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
  function aiTag() { return T("AI ज्योतिषी", "AI astrologer", "AI জ্যোতিষী"); }
  function whoHTML(id) { var p = PERS[id]; return p ? '<div class="jt-ai-who"><b>' + esc(T(p.n[0], p.n[1])) + "</b>, " + aiTag() + "</div>" : ""; }
  var ICO = {
    call: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 16.5v2.6a2 2 0 0 1-2.2 2A17.6 17.6 0 0 1 2.9 5.2 2 2 0 0 1 4.9 3h2.6a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1l-1 1a14.4 14.4 0 0 0 4.7 4.7l1-1a2 2 0 0 1 2.1-.5c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/></svg>',
    send: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M5.5 11.500 12 5l6.500 6.500"/></svg>'
  };
  // the chat window's header shows the chosen expert (restored to "Jyotish Expert" in the general chat)
  function headFor() {
    var el = root, hd = null; for (var i = 0; i < 6 && el && !hd; i++) { el = el.parentElement; hd = el && el.querySelector(".jtx-head"); }
    if (!hd) return;
    var b = hd.querySelector(".jtx-ttl b"), sm = hd.querySelector(".jtx-ttl small"), orb = hd.querySelector(".jtx-orb");
    if (!b || !sm || !orb) return;
    if (!hd.dataset.t0) { hd.dataset.t0 = b.textContent; hd.dataset.s0 = sm.innerHTML; hd.dataset.o0 = orb.innerHTML; }
    var P = S.pfix && PERS[S.pfix];
    var cb = hd.querySelector("[data-jtx-call]");
    if (!P || CALLP[S.pfix]) {   // the general chat can call too: it asks whom
      if (!cb) { cb = document.createElement("button"); cb.type = "button"; cb.className = "jtx-hb"; cb.setAttribute("data-jtx-call", ""); cb.innerHTML = ICO.call.replace(/22/g, "18") + "<em>" + T("कॉल", "Call", "কল") + "</em>";
        var nb = hd.querySelector('[data-jtx="menu"]'); if (nb && nb.parentNode) nb.parentNode.insertBefore(cb, nb); else hd.appendChild(cb);
        cb.addEventListener("click", function () { closeMenu(); openCall(); }); }
      cb.setAttribute("aria-label", P ? T(P.n[0] + " से कॉल करें", "Call " + P.n[1], "কল") : T("AI ज्योतिषी से कॉल पर बात करें", "Talk to an AI astrologer on a call", "AI জ্যোতিষীর সঙ্গে কলে কথা বলুন"));
    } else if (cb) cb.remove();
    if (P) { b.textContent = T(P.n[0], P.n[1]); sm.textContent = aiTag(); orb.textContent = T(P.n[0], P.n[1]).split(" ").slice(/^(tara)$/.test(S.pfix) ? 0 : 1)[0].match(/^.[\u093E-\u094C\u09BE-\u09CC]?/)[0]; }
    else { b.textContent = hd.dataset.t0; sm.innerHTML = hd.dataset.s0; orb.innerHTML = hd.dataset.o0; }
  }
  function ownKind() { return S.pfix === "num" || (S.pfix === "kp" && window.JT_KP_CTX); }   // these two read their own report, not the birth chart
  function persBar() { headFor(); }
  function bubble(who, html) { var d = document.createElement("div"); d.className = "jt-ai-m jt-ai-in " + (who === "u" ? "jt-ai-u" : "jt-ai-b"); d.innerHTML = html; log.appendChild(d); log.scrollTop = log.scrollHeight; return d; }
  function ga(ev, p) { try { if (window.gtag) window.gtag("event", ev, p || {}); } catch (e) { /* */ } }
  // an answer: its first sentence stands out, so the reply can be read at a glance
  function ansHTML(t, plain) {
    if (!plain && !/^\s*(?:\*\*|[-*•]|\d+[.)])/.test(t)) {
      t = t.replace(/^\s*((?:नमस्ते|नमस्कार|Namaste|Namaskar|Hello|নমস্কার)[^।!.\n]{0,24}[।!.])\s*(?=\S)/, "$1\n\n");
      t = t.replace(/(^|\n\n)((?:[^।?!.\n*\[]|\.(?=\S)){24,170}[।!.])[ \t]*(?=\S)(?![^\n]{0,3}$)/, function (all, a, x, at) { return at > 60 ? all : a + "**" + x + "** "; });
    }
    return '<div class="jt-ai-ans">' + md(t).replace(/^((?:<p>[^<]{0,50}<\/p>)?<p>)<b>([^<]{8,240})<\/b>/, plain ? "$&" : '$1<b class="jt-ai-lead">$2</b>') + "</div>";
  }
  function qRows(list, from) { return '<div class="jt-ai-qs">' + list.map(function (q) { return '<button type="button" data-q="' + esc(q) + '" data-from="' + from + '"><span>' + esc(q) + "</span></button>"; }).join("") + "</div>"; }
  var DMN = [["जनवरी", "January", "জানুয়ারি"], ["फ़रवरी", "February", "ফেব্রুয়ারি"], ["मार्च", "March", "মার্চ"], ["अप्रैल", "April", "এপ্রিল"], ["मई", "May", "মে"], ["जून", "June", "জুন"], ["जुलाई", "July", "জুলাই"], ["अगस्त", "August", "আগস্ট"], ["सितंबर", "September", "সেপ্টেম্বর"], ["अक्टूबर", "October", "অক্টোবর"], ["नवंबर", "November", "নভেম্বর"], ["दिसंबर", "December", "ডিসেম্বর"]];
  function dateWords(d) { var p = String(d || "").split("-"), m = DMN[+p[1] - 1]; return m ? +p[2] + " " + T(m[0], m[1], m[2]) + " " + p[0] : ""; }
  // the one line about the visitor's chart on the first screen
  function chartRow() {
    if (S.pfix === "num") return ownHave() ? "" : '<button type="button" class="jt-ai-addc" data-k="num"><span>' + T("मेरे अंक निकालें", "Work out my numbers", "আমার সংখ্যা বের করুন") + "<small>" + T("बस नाम और जन्म तिथि चाहिए।", "Only your name and date of birth.") + "</small></span></button>";
    if (S.pfix === "kp") return ownHave() ? "" : '<button type="button" class="jt-ai-addc" data-k="chart"><span>' + T("मेरी KP कुंडली बनाएँ", "Make my KP chart") + "<small>" + T("जन्म तिथि, सही समय और जगह चाहिए।", "Needs your date, exact time and place of birth.") + "</small></span></button>";
    if (S.chart) { var d = S.chart.det || {}, w = [d.name, dateWords(d.dob), String(d.place || "").split(",")[0]].filter(Boolean).join(", ");
      return '<p class="jt-ai-mine">' + T("आपकी कुंडली जुड़ी है", "Your chart is added", "আপনার কুণ্ডলী যোগ করা আছে") + (w ? ": " + esc(w) : "") + ' <button type="button" class="jt-ai-lk" data-k="chart">' + T("बदलें", "Change", "বদলান") + "</button></p>"; }
    return '<button type="button" class="jt-ai-addc" data-k="chart"><span>' + T("अपनी कुंडली जोड़ें", "Add your chart", "আপনার কুণ্ডলী যোগ করুন") + "<small>" + T("फिर उत्तर आपकी अपनी कुंडली से मिलेगा।", "Then the answer comes from your own chart.", "তাহলে উত্তর আসবে আপনার নিজের কুণ্ডলী থেকে।") + "</small></span></button>";
  }
  var FIRSTQ = [["मेरी शादी कब होगी?", "When will I get married?", "আমার বিয়ে কবে হবে?"], ["मेरी नौकरी कब लगेगी?", "When will I get a job?", "আমার চাকরি কবে হবে?"], ["पैसों की हालत कब सुधरेगी?", "When will my money situation improve?", "টাকাপয়সার অবস্থা কবে ভালো হবে?"], ["आज का दिन मेरे लिए कैसा है?", "How is today for me?", "আজকের দিনটা আমার কেমন যাবে?"]];
  function welcome() {
    var d = document.createElement("div"), P = S.pfix && PERS[S.pfix]; d.className = "jt-ai-wel";
    var page = P || !window.JT_AI_SUGGEST ? [] : window.JT_AI_SUGGEST().slice(0, 2), qs = P ? (NEXTQ[S.pfix] || []) : FIRSTQ;
    qs = (P ? [] : page).concat(qs.map(function (x) { return T(x[0], x[1], x[2]); })).slice(0, P ? 3 : 4);
    d.innerHTML = '<h3 tabindex="-1">' + (P ? T("मैं " + P.n[0] + " हूँ, पूछिए", "I'm " + P.n[1] + ", ask me", "আমি " + (BNX[P.n[1]] || P.n[1]) + ", জিজ্ঞেস করুন") : T("आप क्या जानना चाहते हैं?", "What would you like to know?", "আপনি কী জানতে চান?")) + "</h3>" + (P ? "" : "<p><b>" + T("कब होगा, देरी क्यों है और अब क्या करें: उत्तर आपकी अपनी कुंडली से।", "When it may happen, why it is late and what to do now: answers from your own chart.", "কবে হবে, দেরি কেন আর এখন কী করবেন: উত্তর আপনার নিজের কুণ্ডলী থেকে।") + "</b></p>") + "<p>" +
      (P ? esc(T(P.r[0], P.r[1])) + "<br>" : "") + T("यहाँ AI ज्योतिषी उत्तर देता है। ", "An AI astrologer answers here. ", "এখানে AI জ্যোতিষী উত্তর দেয়। ") + (S.pfix === "tara" ? T("टैरो के 11 प्रश्न रोज़ मुफ़्त, बिना लॉगिन।", "11 tarot questions a day are free, no login.", "ট্যারোর 11টি প্রশ্ন রোজ বিনামূল্যে, লগইন ছাড়া।") : T("रोज़ 11 प्रश्न मुफ़्त, बिना लॉगिन। उससे ज़्यादा पूछना हो तो ₹11 में 1 दिन या ₹29 में 3 दिन।", "11 questions a day are free, no login. To ask more: ₹11 for 1 day or ₹29 for 3 days.", "রোজ 11টি প্রশ্ন বিনামূল্যে, লগইন ছাড়া। আরও জিজ্ঞেস করতে চাইলে: 1 দিন ₹11, 3 দিন ₹29।")) + "</p>" +
      qRows(qs, "welcome") + '<div class="jt-ai-crow">' + chartRow() + "</div>" +
      (!P || CALLP[S.pfix] ? '<button type="button" class="jt-ai-addc" data-k="call" style="margin-top:10px">' + ICO.call + "<span>" + T("कॉल पर बात करें", "Talk on a call", "কলে কথা বলুন") + "<small>" + T("पहली कॉल के 2 मिनट मुफ़्त। फिर ₹11 प्रति मिनट, या ₹99 में 10 मिनट।", "First call: 2 minutes free. Then ₹11 a minute, or ₹99 for 10 minutes.", "প্রথম কলে ২ মিনিট বিনামূল্যে। তারপর প্রতি মিনিট ₹11, বা ₹99-এ ১০ মিনিট।") + "</small></span></button>" : "");
    log.appendChild(d);
    wishReady().then(function () { var w = d.isConnected && window.JTWish.today(EN ? "en" : BN ? "bn" : "hi", mineNow() ? S.chart.det : null); if (w && !S.hist.length) d.insertAdjacentHTML("afterbegin", '<p class="jt-ai-wish" data-no-en><b>' + esc(w) + "! 🙏</b></p>"); }).catch(function () { /* optional */ });
  }
  function wishReady() { return need([[function () { return window.JTWish; }, "jt-wish.js?v=1"], [function () { return window.JTMood; }, "jt-mood.js?v=2"]]); }
  // ---------- the menu: everything that is not a question ----------
  function menuEl() { return root && root.querySelector(".jt-ai-menu"); }
  function menuBtn(on) { var b = root && root.closest(".jtx-panel"); b = b && b.querySelector('[data-jtx="menu"]'); if (b) b.setAttribute("aria-expanded", String(!!on)); return b; }
  function closeMenu(focus) { var m = menuEl(); if (!m) return false; m.remove(); var b = menuBtn(false); if (focus && b) b.focus(); return true; }
  function toggleMenu() {
    if (!root || !root.isConnected) return;
    if (closeMenu(true)) return;
    var m = document.createElement("div"), row = function (k, t, sm) { return '<button type="button" data-k="' + k + '"><span>' + t + (sm ? "<small>" + sm + "</small>" : "") + "</span></button>"; }; m.className = "jt-ai-menu"; m.setAttribute("role", "group"); m.setAttribute("aria-label", T("मेनू", "Menu", "মেনু"));
    m.innerHTML = '<div class="jt-ai-qs">' + row("new", T("नई बातचीत", "New chat")) + (!S.pfix || CALLP[S.pfix] ? row("call", T("कॉल पर बात करें", "Talk on a call", "কলে কথা বলুন"), T("AI ज्योतिषी से, पहले 2 मिनट मुफ़्त", "With an AI astrologer, first 2 minutes free", "AI জ্যোতিষীর সঙ্গে, প্রথম ২ মিনিট বিনামূল্যে")) : "") +
      (ownKind() ? "" : S.chart ? row("chart", T("दूसरी कुंडली जोड़ें", "Use another chart", "অন্য কুণ্ডলী যোগ করুন")) + row("drop", T("कुंडली हटाएँ", "Remove my chart")) : row("chart", T("अपनी कुंडली जोड़ें", "Add your chart", "আপনার কুণ্ডলী যোগ করুন"))) + "</div>" +
      "<h4>" + T("किससे पूछें?", "Ask whom?") + '</h4><div class="jt-ai-qs">' + '<button type="button" data-pers="auto" aria-pressed="' + !S.pfix + '"><span>' + T("अपने आप चुनें", "Choose for me", "নিজে থেকে বেছে নিন") + "<small>" + T("सवाल के हिसाब से", "By the question you ask", "প্রশ্ন অনুযায়ী") + "</small></span></button>" +
      ["arjun", "meera", "devvrat", "num", "kp", "tara"].map(function (id) { var p = PERS[id]; return '<button type="button" data-pers="' + id + '" aria-pressed="' + (S.pfix === id) + '"><span>' + esc(T(p.n[0], p.n[1])) + "<small>" + esc(T(p.r[0], p.r[1])) + "</small></span></button>"; }).join("") + "</div>" +
      "<h4>" + T("मदद", "Help", "সাহায্য") + '</h4><div class="jt-ai-qs">' +
      (window.jtBotOpen && !EN && !BN ? row("book", T("परामर्श बुक करें", "Book a consultation"), "ज्ञानेंद्र जी से कॉल, ₹301 से") : '<a href="' + esc(ROOT + (EN || BN ? "en/" : "") + "consultation.html") + '"><span>' + T("परामर्श बुक करें", "Book a consultation") + "<small>" + T("ज्ञानेंद्र जी से कॉल, ₹301 से", "A call with Gyanendra ji, from ₹301", "জ্ঞানেন্দ্রজির সঙ্গে কল, ₹301 থেকে") + "</small></span></a>") +
      '<button type="button" data-q="' + esc(T("रिपोर्ट या कॉल का भुगतान कैसे करूँ?", "How do I pay for a report or a call?")) + '" data-from="menu"><span>' + T("भुगतान कैसे करें", "How to pay") + "</span></button>" +
      '<a href="https://wa.me/919236491389?text=' + encodeURIComponent(T("नमस्ते 🙏 भुगतान के बारे में (jyotishtark.in से)", "Namaste 🙏 about a payment (from jyotishtark.in)")) + '" target="_blank" rel="noopener"><span>' + T("WhatsApp: भुगतान में मदद", "WhatsApp: payment help") + "</span></a>" +
      row("refer", giftOn ? T("आपका इनाम आया है", "You have a gift") : T("दोस्त को भेजें, इनाम पाएँ", "Invite a friend, get a gift")) + "</div>";
    root.appendChild(m); menuBtn(true); ga("ai_menu_open"); m.querySelector("button").focus({ preventScroll: true });
    m.addEventListener("keydown", function (e) { if (e.key === "Escape") { e.stopPropagation(); closeMenu(true); } });
  }
  var giftOn = false;
  function reset() { S.hist = []; S.pro = 0; S.answered = 0; S.addAsked = 0; S.pfix = ""; S.plast = ""; persist(); }   // "New chat" returns to the general Jyotish Expert
  function acctToken() { try { var a = JSON.parse(localStorage.getItem("jt-acct") || "null"); return (a && a.token) || ""; } catch (e) { return ""; } }
  // after the chart changes: the first screen and the gift note say the new state
  function chips() {
    var r = root.querySelector(".jt-ai-crow"); if (r) r.innerHTML = chartRow();
    if (S.chart) [].forEach.call(log.querySelectorAll('.jt-ai-addc[data-k="chart"]'), function (b) { b.remove(); });
    var c = root.querySelector(".jt-ai-foot>.jt-ai-chips"); if (c) c.innerHTML = giftOn ? '<button type="button" data-k="refer">' + T("आपका इनाम आया है", "You have a gift") + "</button>" : "";
  }
  var hostEl = null;
  function mount(host, o) {
    css(); opts = o || {}; busy = false;
    if (hostEl) hostEl.removeEventListener("click", onClick);
    hostEl = host;
    host.innerHTML = (opts.back ? '<button type="button" class="jt-bot-back" data-ai="back">← ' + T("मुख्य मेनू", "Menu") + "</button>" : "") +
      '<div class="jt-ai" data-no-en><div class="jt-ai-log" role="log" aria-live="polite" tabindex="-1"></div><div class="jt-ai-foot"><div class="jt-ai-chips"></div>' +
      '<form class="jt-ai-f" novalidate><label class="sr-only" for="jtAiQ" style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)">' + T("आपका प्रश्न", "Your question") + '</label>' +
      '<textarea id="jtAiQ" rows="1" maxlength="700" placeholder="' + esc(T("अपना प्रश्न लिखें…", "Type your question…")) + '"></textarea><button type="submit" aria-label="' + esc(T("भेजें", "Send")) + '">' + ICO.send + '</button></form>' +
      '<p class="jt-ai-note">' + T("AI से गलती हो सकती है; बड़े फ़ैसलों से पहले ज्योतिषी से बात करें। नाम या फ़ोन न लिखें।", "AI can make mistakes; talk to the astrologer before big decisions. Don't type your name or phone.") + "</p></div></div>";
    root = host.querySelector(".jt-ai"); log = root.querySelector(".jt-ai-log"); ta = root.querySelector("textarea"); sendBtn = root.querySelector(".jt-ai-f button");
    script("jt-voice.js?v=3").then(function () { if (window.JTVoice) window.JTVoice.attach(ta, { lang: LANG, before: sendBtn }); }).catch(function () { /* typing still works */ });
    if (host.classList && opts.full) host.classList.add("jt-ai-host");
    takePagePersona();
    if (!S.hist.length) welcome();  // a returning visitor just sees the conversation, no second greeting
    var pw = ""; S.hist.forEach(function (h) { bubble(h.r === "u" ? "u" : "b", h.r === "u" ? esc(h.t) : (h.p && h.p !== pw ? whoHTML(h.p) : "") + ansHTML(h.t, h.k)); if (h.p) pw = h.p; });
    persBar();
    chips();
    root.querySelector(".jt-ai-f").addEventListener("submit", function (e) { e.preventDefault(); ask(ta.value); });
    ta.addEventListener("keydown", function (e) { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); ask(ta.value); } });
    ta.addEventListener("input", function () { ta.style.height = "auto"; ta.style.height = Math.min(ta.scrollHeight, 120) + "px"; });
    host.addEventListener("click", onClick);
    ga("chat_open", { from: opts.q ? "question" : "button", persona: S.pfix || "auto" });
    // on a phone the keyboard would cover the ready questions, so only a mouse or keyboard user lands in the box
    if (opts.q) ask(opts.q); else setTimeout(function () { try { (window.matchMedia && matchMedia("(hover: hover) and (pointer: fine)").matches ? ta : log.querySelector("h3") || log).focus({ preventScroll: true }); } catch (e) { /* */ } }, 50);
    maybeCall(); giftCheck();
    if (!S.chart && S.pfix !== "num" && !(S.pfix === "kp" && (window.JT_KP_CTX || opts.q))) meChart().then(function (ok) { if (ok && root && root.isConnected) { if (!root.querySelector(".jt-ai-crow")) bubble("b", md(T("इस ब्राउज़र में रखी जन्म जानकारी से आपकी कुंडली जोड़ दी है। बदलनी हो तो ऊपर मेनू में “कुंडली हटाएँ” दबाएँ।", "Your chart was added from the birth details saved in this browser. To change it, press “Remove my chart” in the menu above.", "এই ব্রাউজারে রাখা জন্মতথ্য থেকে আপনার কুণ্ডলী যোগ করা হয়েছে। বদলাতে উপরের মেনুতে “আমার কুণ্ডলী সরান” চাপুন।"))); chips(); } });
  }
  function onClick(e) {
    // report links inside answers: count which expert's suggestion was opened
    var lk = e.target.closest(".jt-ai-b a[href]");
    if (lk) { try { if (window.gtag) window.gtag("event", "ai_link_click", { link_url: lk.getAttribute("href"), persona: S.plast || "" }); } catch (x) { /* */ } }
    var pb = e.target.closest("[data-pers]");
    if (pb) {
      closeMenu();
      var id = pb.dataset.pers; if (id === "kp" || id === "num") { S.hist = []; S.pro = 0; }   // another system = a new conversation
      S.pfix = id === "auto" ? "" : id; if (S.pfix) S.plast = S.pfix; persist(); persBar();
      if (S.pfix) { if (!S.hist.length) { ga("ai_persona_pick", { persona: id }); mount(hostEl, Object.assign({}, opts, { q: "" })); return; } var P = PERS[S.pfix]; bubble("b", whoHTML(S.pfix) + md(T("नमस्ते 🙏 मैं " + P.n[0] + " हूँ — " + P.r[0] + " पर पूछिए।", "Namaste 🙏 I'm " + P.n[1] + " — ask me about " + P.r[1].toLowerCase() + ".", "নমস্কার 🙏 আমি " + (BNX[P.n[1]] || P.n[1]) + " — " + (BNX[P.r[1]] || P.r[1]) + " নিয়ে জিজ্ঞেস করুন।"))); }
      else if (!S.hist.length) mount(hostEl, Object.assign({}, opts, { q: "" }));
      try { if (window.gtag) window.gtag("event", "ai_persona_pick", { persona: id }); } catch (x) { /* */ }
      return;
    }
    var cp = e.target.closest("[data-callp]"); if (cp) { var ci = cp.dataset.callp; return S.chart ? openCall2(ci) : meChart().then(function () { openCall2(ci); }); }
    var b = e.target.closest("[data-q],[data-k],[data-ai]"); if (!b) return;
    if (b.dataset.ai === "back") { e.currentTarget.removeEventListener("click", onClick); hostEl = null; if (opts.back) opts.back(); return; }
    closeMenu();
    if (b.dataset.q) { ga("ai_suggest_tap", { from: b.dataset.from || "" }); return ask(b.dataset.q); }
    var k = b.dataset.k;
    if (k === "new") { reset(); return mount(hostEl, Object.assign({}, opts, { q: "" })); }
    if (k === "book" && window.jtBotOpen) return window.jtBotOpen("book");
    if (k === "drop") { S.chart = null; S.noMe = 1; persist(); chips(); bubble("b", md(T("आपकी कुंडली हटा दी गई।", "Your chart has been removed."))); return; }
    if (k === "chart") return chartForm();
    if (k === "num") return numForm();
    if (k === "call") return openCall();
    if (k === "refer") return openRefer();
  }
  // nobody reads a life without the person's details: they are asked for first, so no question is spent on it
  var reask = "";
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
  // a personal question needs the person's own chart (numerology: name and date of birth); a general one does not
  var RX_ME = /मेर[ाीे]|मुझ|हमार|अपन[ाीे]|(^|\s)(मैं|हम)(?=\s)|আমার|আমি|আমাকে|\b(my|me|mine|i|i'm|am i|mera|meri|mere|mujhe|mujhko|mujhse|main|mai|hamara|hamari|humari|apna|apni|amar|ami)\b/i;
  var RX_LIFE = /शादी|विवाह|नौकरी|जॉब|करियर|कैरियर|प्यार|प्रेम|रिश्त|एक्स|ब्रेकअप|संतान|बच्च|पैस|धन|कर्ज|व्यापार|बिज़?नेस|विदेश|परीक्षा|सफल|किस्मत|भाग्य|भविष्य|दिन कैसा|বিয়ে|চাকরি|প্রেম|টাকা|ভবিষ্যৎ|\b(shaa?di|vivah|marriage|marry|naukri|job|career|love|pyaa?r|relationship|ex|breakup|child|children|santan|money|paisa|loan|business|abroad|videsh|exam|luck|kismat|future|bhavishya)\b/i;
  var RX_WHEN = /कब|होगा|होगी|होंगे|मिलेग|आएग|आयेग|लगेग|बनेग|कैसा रहेगा|कैसी रहेगी|कैसा है|কবে|হবে|কেমন যাবে|\b(kab|hoga|hogi|milega|milegi|aayega|ayega|aayegi|lagegi|lagega|kaisa|kaisi|when|will|should)\b/i;
  var RX_GEN = /क्या (है|होता|होती|होते|हैं)|किसे कहते|मतलब|अर्थ|परिभाषा|कैसे (बनता|बनती|निकाल|देख|करते|पढ़)|विधि|कथा|कहानी|आरती|चालीसा|पंचांग|तिथि|राहु ?काल|चौघड़िया|एकादशी|त्योहार|मुहूर्त|वेबसाइट|साइट|भुगतान|कीमत|रिपोर्ट|লগইন|পঞ্জিকা|মানে|\b(what (is|are|does)|meaning|means|kya (hai|hota|hoti|hote|hain)|matlab|kaise (banta|nikal|karte)|vidhi|katha|aarti|chalisa|panchang|tithi|rahu ?kaal|ekadashi|festival|muhurat|website|payment|price|refund|membership|login|report|difference|how (is|are|does|do) )\b/i;
  function personal(q) { return RX_ILL.test(q) || RX_DOUBT.test(q) || typedBirth(q) ? false : RX_ME.test(q) && (RX_LIFE.test(q) || RX_WHEN.test(q) || /कुंडली|दशा|राशि|लग्न|योग|दोष|उपाय|kundali|kundli|chart|dasha|rashi|upay|remed/i.test(q)) || RX_LIFE.test(q) && RX_WHEN.test(q) && !RX_GEN.test(q); }
  function general(q) { return !RX_ME.test(q) && RX_GEN.test(q) || /^\s*(hi+|hello|hey|namaste|namaskar|pranam|नमस्ते|नमस्कार|प्रणाम|নমস্কার|ok|okay|thanks?|thank you|धन्यवाद|शुक्रिया|dhanyavaad|ধন্যবাদ)[\s!.।🙏]*$/i.test(q); }
  function member() { return need([[function () { return window.JTMember; }, "jt-member.js?v=7"]]).then(function () { return window.JTMember; }); }
  var meTried = 0, gating = 0;
  function gate(q) {   // true = the question waits for the birth details (or for the membership)
    var own = S.pfix === "kp" || S.pfix === "num", pid = pickPersona(q);
    if (pid === "tara" || window.JT_PAGE_CTX && !own) return false;
    if (own ? ownHave() || general(q) || RX_ILL.test(q) || /भुगतान|कीमत|दाम|payment|\bpay\b|price|refund|পেমেন্ট|দাম/i.test(q) : S.chart || !personal(q)) return false;
    if (S.pfix !== "num" && !S.chart && !S.noMe && !meTried) { meTried = 1; meChart().then(function () { ask(q); }, function () { ask(q); }); return true; }   // details already kept in this browser
    if (gating) return true;
    gating = 1; ta.value = ""; var lu = log.querySelectorAll(".jt-ai-u"); lu = lu[lu.length - 1]; if (!(lu && lu.textContent === q && reask === q)) bubble("u", esc(q)); reask = q;
    closeMenu(); var wl = log.querySelector(".jt-ai-wel"); if (wl) wl.remove();
    var wait = bubble("b", '<span class="jt-ai-dots"><i></i><i></i><i></i></span>');
    member().then(function (M) { return M.can(); }).catch(function () { return true; }).then(function (ok) {
      gating = 0; if (!ok && own) { payCard(wait, q); toStart(wait); return; }
      wait.innerHTML = whoHTML(pid) + md(S.pfix === "num" ? T("आपके अंक देखकर ही उत्तर दूँगी। नाम और जन्मतिथि भर दीजिए।", "I answer only from your own numbers. Please fill in your name and date of birth.", "আপনার সংখ্যা দেখেই উত্তর দেব। নাম ও জন্মতারিখ লিখুন।")
        : S.pfix === "kp" ? T("KP में उत्तर जन्म के सही समय से निकलता है। जन्म तिथि, समय और जगह भर दीजिए।", "KP works from the exact time of birth. Please fill in the date, time and place.", "KP-তে উত্তর আসে জন্মের সঠিক সময় থেকে। জন্মতারিখ, সময় ও জায়গা লিখুন।")
        : !ok ? T("इसका उत्तर आपकी कुंडली से निकलता है। जन्म विवरण भरिए, आपकी कुंडली इस सवाल पर क्या दिखाती है वह मुफ़्त देखिए।", "This is answered from your own chart. Fill in your birth details and see, free, what your chart shows on this question.", "এর উত্তর আপনার কুণ্ডলী থেকে বেরোয়। জন্মের তথ্য লিখুন, আপনার কুণ্ডলী এই প্রশ্নে কী দেখাচ্ছে তা বিনামূল্যে দেখুন।")
        : T("इसका उत्तर आपकी कुंडली देखकर ही मिलेगा। जन्म तिथि, समय और शहर भर दीजिए, उत्तर अपने आप आएगा।", "This is answered only from your chart. Please fill in your date, time and city of birth; the answer then comes by itself.", "এর উত্তর আপনার কুণ্ডলী দেখেই পাওয়া যাবে। জন্মতারিখ, সময় ও শহর লিখুন, উত্তর নিজে থেকেই আসবে।"));
      if (S.pfix === "num") numForm(q); else chartForm(q);
    });
    return true;
  }
  function needDetails(q) {
    var tb = typedBirth(q);
    if (tb && !(S.pfix === "num" ? S.num : S.chart)) {
      var before = S.hist.filter(function (h) { return h.r === "u" && !typedBirth(h.t); }).pop();
      ta.value = ""; bubble("u", esc(q));
      bubble("b", whoHTML(S.pfix) + md(T("जन्म विवरण मिल गया। सही कुंडली गणना से बनती है, इसलिए नीचे एक बार जाँचकर बटन दबाइए।", "Got your birth details. The chart has to be worked out properly, so please check them below and press the button.")));
      var nq = tb.only ? (before && before.t) || T("मेरी कुंडली की मुख्य बातें बताइए", "Tell me the main points of my chart") : q;
      reask = nq;
      if (S.pfix === "num") numForm(nq, tb); else chartForm(nq, tb);
      return true;
    }
    return gate(q);
  }
  // day, month, year: the same three boxes as on the free kundali page
  function dobHTML(v) {
    var p = /^\d{4}-\d{2}-\d{2}$/.test(v || "") ? v.split("-") : ["", "", ""];
    return "<fieldset><legend>" + T("जन्म तिथि", "Date of birth") + '</legend><div class="d"><label><span>' + T("दिन", "Day", "দিন") + '</span><input class="i" name="dd" inputmode="numeric" maxlength="2" autocomplete="bday-day" value="' + (+p[2] || "") + '"></label><label><span>' + T("महीना", "Month", "মাস") + '</span><select class="i" name="dm" autocomplete="bday-month"><option value="">' + T("चुनें", "Choose", "বাছুন") + "</option>" +
      DMN.map(function (m, i) { return '<option value="' + (i + 1) + '"' + (+p[1] === i + 1 ? " selected" : "") + ">" + T(m[0], m[1], m[2]) + "</option>"; }).join("") + '</select></label><label><span>' + T("साल", "Year", "সাল") + '</span><input class="i" name="dy" inputmode="numeric" maxlength="4" autocomplete="bday-year" value="' + p[0] + '"></label></div></fieldset>';
  }
  function dobOf(f) {   // "yyyy-mm-dd", or "" when it is not a real past date
    var n = function (x) { return +String(x.value).replace(/[०-९]/g, function (c) { return c.charCodeAt(0) - 0x966; }).replace(/[০-৯]/g, function (c) { return c.charCodeAt(0) - 0x9E6; }).trim(); };
    var d = n(f.dd), m = +f.dm.value, y = n(f.dy), x = new Date(y, m - 1, d), ok = y >= 1900 && m && d && x.getMonth() === m - 1 && x.getDate() === d && x <= new Date();
    [f.dd, f.dm, f.dy].forEach(function (e) { e.setAttribute("aria-invalid", String(!ok)); }); if (!ok) { (!(d >= 1 && d <= 31) ? f.dd : !m ? f.dm : !(y >= 1900) ? f.dy : f.dd).focus(); return ""; }
    return y + "-" + ("0" + m).slice(-2) + "-" + ("0" + d).slice(-2);
  }
  function numForm(q, tb) {
    var me = {}; try { me = JSON.parse(localStorage.getItem("jt_me") || "{}") || {}; } catch (e) { me = {}; }
    var v = S.num || { n: (S.chart && S.chart.det && S.chart.det.name) || me.name || "", d: (S.chart && S.chart.det && S.chart.det.dob) || me.dob || "" }; if (tb) v = { n: v.n, d: tb.d };
    var box = bubble("b", '<form class="jt-ai-card" novalidate><h4>' + T("अपने अंक निकालें", "Work out your numbers") + '</h4><div><label class="l" for="jaN">' + T("नाम (अंग्रेज़ी में, जैसा लोग बुलाते हैं)", "Name (in English letters, as people call you)") + '</label><input class="i" id="jaN" name="n" autocomplete="name" maxlength="60" value="' + esc(v.n || "") + '"></div>' + dobHTML(v.d) + '<p class="jt-ai-err" role="alert"></p><button type="submit" class="jt-bot-send">' + T("अंक देखें", "Show my numbers") + '</button><button type="button" data-x="1" class="jt-bot-back">' + T("रहने दें", "Cancel") + '</button><p class="h">' + T("नाम के अंक निकालने के लिए नाम और उसके अंक AI को जाते हैं।", "To read the name number, your name and its numbers go to the AI.") + "</p></form>");
    box.classList.add("jt-ai-wide"); var f = box.querySelector("form"), err = f.querySelector(".jt-ai-err");
    f.addEventListener("click", function (e) { if (e.target.dataset.x) { box.remove(); if (q) ta.value = q; } });
    f.addEventListener("submit", function (e) {
      e.preventDefault(); var dob = dobOf(f); if (!dob) { err.textContent = T("सही जन्म तिथि लिखिए, जैसे 21 मार्च 1994।", "Write the correct date of birth, for example 21 March 1994.", "সঠিক জন্মতারিখ লিখুন, যেমন 21 মার্চ 1994।"); return; }
      if (!/[a-z]{2}/i.test(f.n.value)) { err.textContent = T("नाम अंग्रेज़ी अक्षरों में लिखिए, जैसे Rahul Sharma।", "Write the name in English letters, for example Rahul Sharma.", "নাম ইংরেজি অক্ষরে লিখুন, যেমন Rahul Sharma।"); f.n.focus(); return; }
      S.num = { n: (f.n.value || "").trim(), d: dob }; window.JT_NUM_CTX = ""; persist(); box.remove(); chips(); var a = log.querySelector('.jt-ai-addc[data-k="num"]'); if (a) a.remove();
      if (q) return ask(q);
      bubble("b", md(T("आपके अंक तैयार हैं। अब पूछिए।", "Your numbers are ready. Now ask.")));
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
    t = t.replace(/(बात|रिश्ता|शादी|काम|नौकरी|सब) पक्क(?:ी|ा|े) (?:हो जाएगी|हो जाएगा|होगी|होगा|हो जायेगी)/g, "$1 बनने के अच्छे योग हैं");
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
  // the answer is read from its first line, with the question above it
  function toStart(el) { var p = el && el.previousElementSibling, a = p && p.classList.contains("jt-ai-u") ? p : el; if (a) log.scrollTop += a.getBoundingClientRect().top - log.getBoundingClientRect().top - 14; }
  var SELL = /₹|\$\s?\d|रिपोर्ट|রিপোর্ট|\breport\b|-report\.html|reports\.html|sampurna-kundali|consultation\.html|kundali-se-poochho|mera-2027/i;
  // nothing is sold in the first answer, unless that is what they asked about
  function noSale(t, q) {
    if (/रिपोर्ट|report|₹|price|कीमत|दाम|कितने (का|रुपय|पैसे)|भुगतान|payment|\bpay\b|refund|परामर्श|consult|appointment|book|কত টাকা|দাম|রিপোর্ট|পেমেন্ট/i.test(q)) return t;
    var gone = false, out = t.split("\n").map(function (l) {
      return (l.match(/(?:[^।?!.\n]|\.(?=\S))+[।?!.]*[*\s]*/g) || [l]).filter(function (x) { var d = SELL.test(x) || gone && /^\s*(इसमें|इस में|इससे|यह रिपोर्ट|उसमें|isme|ismein|isse|usme|it |this |এতে)/i.test(x); gone = d; return !d; }).join("");
    }).join("\n").replace(/\n{3,}/g, "\n\n").trim(); if ((out.match(/\*\*/g) || []).length % 2) out = out.replace(/\*\*/g, "");
    return out.length > 60 ? out : t;
  }
  // "what field are you applying in?" is the AI asking the visitor: no button for the visitor to press
  function askYou(t) {
    return /(^|\s)(आप(को|का|की|के|ने|से)?|আপনি|আপনার|aap(ko|ka|ki|ke|ne|se)?)(?=\s|$)/i.test(t) && !/मेर[ािीे]|मुझ|मैं|हमार|\bmer[aei]\b|\bmujh|\bmain\b|আমা|আমি/i.test(t) || /\byour?\b/i.test(t) && !/\b(i|my|me|mine)\b/i.test(t);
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
    closeMenu(); var wl = log.querySelector(".jt-ai-wel"); if (wl) wl.remove();
    [].forEach.call(log.querySelectorAll(".jt-ai-next,.jt-fb"), function (x) { if (x.className === "jt-ai-next" || x.querySelector("button")) x.remove(); });   // only the newest answer keeps its buttons
    busy = true; sendBtn.disabled = true; ta.value = ""; ta.style.height = "";
    var lu = log.querySelectorAll(".jt-ai-u"); lu = lu[lu.length - 1]; if (!(lu && lu.textContent === q && reask === q)) bubble("u", esc(q)); reask = "";
    var wait = bubble("b", '<span class="jt-ai-dots" aria-label="' + esc(T("सोच रहा हूँ", "Thinking")) + '"><i></i><i></i><i></i></span>');
    var hist = S.hist.slice(-8).map(function (h) { return { r: h.r, t: h.t }; });
    var fem = /^(meera|num|tara)$/.test(S.pfix || ""), wt = [T("आपकी बात पढ़ " + (fem ? "रही" : "रहा") + " हूँ…", "Reading what you wrote…", "আপনার কথা পড়ছি…"), T("सोचकर लिख " + (fem ? "रही" : "रहा") + " हूँ…", "Thinking it through…", "ভেবে লিখছি…"), T("बस, हो गया…", "Almost there…", "এই তো, হয়ে গেল…")];
    [2500, 6000, 11000].forEach(function (ms, i) { setTimeout(function () { var d = wait.querySelector(".jt-ai-dots"); if (!d) return; var w = wait.querySelector(".jt-ai-wt"); if (!w) { w = document.createElement("span"); w.className = "jt-ai-wt"; w.style.cssText = "display:block;margin-top:4px;font-size:16px;color:#4A3628"; w.setAttribute("aria-live", "polite"); wait.appendChild(w); } w.textContent = wt[i]; }, ms); });
    var pid = pickPersona(q), lastP = S.hist.filter(function (h) { return h.r === "a" && h.p; }).pop(), first = !S.hist.some(function (h) { return h.r === "a" && !h.k; }); S.plast = pid; persBar();
    // a chart from the saved birth details must be there BEFORE the first answer, or that answer speaks of somebody else's sky
    var own = S.pfix === "kp" || S.pfix === "num" ? Promise.resolve() : Promise.race([meChart(), new Promise(function (ok) { setTimeout(ok, 9000); })]);
    wishReady().catch(function () { /* optional */ });
    var truth = need([[function () { return window.JTTruth; }, "jt-truth.js?v=13"]]).catch(function () { /* the answer comes without this check */ });
    own.then(function () { return Promise.race([truth, new Promise(function (ok) { setTimeout(ok, 4000); })]); }).then(function () {
      if (S.pfix !== "num" && S.pfix !== "tara") { ownTalk(); if (!S.hist.length) hist = []; }
      if (S.chart && S.pfix !== "num" && S.pfix !== "tara") {
        var hers = S.whose && S.whose === chartSig(), oth = RX_OTHM.test(q);   // the chart of a sister answers only for that sister
        if (oth ? !(hers && S.whoR === relOf(q)) : hers && RX_MINE.test(q) && personal(q)) { var oe = new Error("other"); oe.other = oth ? 1 : 2; throw oe; }
      }
      return context(q); }).then(function (ctx) {
      // length: 150 to 250 words, longer when asked (decided by the site owner on 25 Dec 2026; askShape in Code.gs and LENGTH in ai-prompt.txt say it). Do not shorten.
      var body = { action: "ai", token: acctToken(), q: q, hist: hist, ctx: ctx, lang: LANG, page: location.pathname.split("/").slice(-2).join("/"), sid: SID, test: TEST, aiq: aiqOrders(), owner: OWNER || undefined, persona: pid, abroad: ABROAD || undefined, dost: dost() || undefined };
      var d = S.chart && S.chart.det; if (d && d.consent && !S.saved) body.save = { name: d.name || "", dob: d.dob || "", time: d.time || "", place: d.place || "", lat: d.lat, lng: d.lng, gender: d.gender || "" };
      body.rid = Math.random().toString(36).slice(2, 12) + Date.now().toString(36);   // sent again after a stall, the server knows it: written and counted once
      var go = function () {
        var ac = window.AbortController ? new AbortController() : null, tm;
        return Promise.race([fetch(API, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(body), signal: ac ? ac.signal : undefined }).then(function (r) { return r.json(); }),
          new Promise(function (ok, no) { tm = setTimeout(function () { no(new Error("slow")); if (ac) ac.abort(); }, 45000); })])   // never an endless wait
          .then(function (j) { clearTimeout(tm); return j; }, function (e) { clearTimeout(tm); throw e; });
      };
      var again = function () { return new Promise(function (ok) { setTimeout(ok, 1500); }).then(function () { body.tries = 2; return go(); }); };
      return go().then(function (j) { return j && !j.ok && /^(gemini 5|empty answer|no answer)/.test(j.error || "") ? again() : j; }, again)   // a hiccup: once more, quietly
        .then(function (j) {   // checked against the chart; a draft with a mistake is written once more (no question used)
          var f = []; try { if (j && j.ok) f = faults(j.text, q); } catch (e) { f = []; }
          if (!f.length) return j;
          if (TEST) console.log("JT-CUT redo: " + JSON.stringify(f));
          body.redo = { draft: j.text.slice(0, 3500), wrong: f.map(function (x) { return "- " + x[0].slice(0, 260) + "  → " + x[1].slice(0, 420); }).join("\n") }; delete body.save; delete body.rid; delete body.tries;
          try { if (window.gtag) window.gtag("event", "ai_redo", { n: f.length }); } catch (e) { /* */ }
          return Promise.race([go(), new Promise(function (ok) { setTimeout(function () { ok(null); }, 15000); })]).then(function (k) {
            if (k && k.ok && k.text && faults(k.text, q).length <= f.length) j.text = k.text;
            return j;
          }, function () { return j; });
        });
    }).then(function (j) {
      if (!j || !j.ok) { lastNo = j || {}; throw new Error((j && j.error) || "no answer"); }
      if (j.need) {   // the expert asks for the birth details: the form opens with the question kept
        wait.innerHTML = whoHTML(pid) + md(j.text || T("इसका उत्तर आपकी जन्म जानकारी देखकर ही मिलेगा।", "This is answered only from your birth details.", "এর উত্তর আপনার জন্মের তথ্য দেখেই পাওয়া যাবে।"));
        reask = q; if (S.pfix === "num") numForm(q); else chartForm(q); return;
      }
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
      if (LRULE[loveKind(q)] && !/कब|\bkab\b|when|কবে/i.test(q) && pid !== "num" && pid !== "tara") {   // divorce, name, nature of the partner, another's heart: no month unless they ask when
        var nd = j.text.replace(/(?:[^।?!.\n]|\.(?=\S))+[।?!.]*[ ]*/g, function (x) { return monthsIn(x).length ? "" : x; }).replace(/\n{3,}/g, "\n\n").trim(); if (nd.length > 120) j.text = (nd.match(/\*\*/g) || []).length % 2 ? nd.replace(/\*\*/g, "") : nd;
      }
      if (ageAt() != null && ageAt() < 18 && pid !== "tara" && pid !== "num" && /marriagetime|lovetime/.test((topicKeys(q) || []).join())) {   // whatever the writer put in: no month before 18 (love) or 21 (marriage)
        var lim = new Date(+new Date(S.chart.eng.utc) + (WEDQ.test(q) ? 21 : 18) * 365.25 * 864e5), lm = lim.getFullYear() * 12 + lim.getMonth(), kt = j.text.replace(/(?:[^।?!.\n]|\.(?=\S))+[।?!.]*[ ]*/g, function (x) { return monthsIn(x).some(function (m) { m = m.split("-"); return m[0] * 12 + +m[1] < lm; }) ? "" : x; }).replace(/\n{3,}/g, "\n\n").trim(); if (kt.length > 80) j.text = kt;
      }
      if (TEST && was.replace(/\W/g, "").slice(0, 20) !== j.text.replace(/\W/g, "").slice(0, 20) || TEST && was.slice(0, 30) !== j.text.slice(0, 30)) console.log("JT-CUT start: " + was.slice(0, 300));
      if (pid === "kp" && window.JTKPAI && window.JTKPAI.clean) j.text = window.JTKPAI.clean(j.text, lastKp, S.hist.some(function (h) { return h.r === "a" && /\]\(kp-astrology\.html/.test(h.t); }));
      var low = hurting(q) || RX_ILL.test(q) || RX_SELF.test(S.hist.map(function (h) { return h.r === "u" ? h.t : ""; }).join(" "));   // someone in pain: nothing is offered
      if (first || low) j.text = noSale(j.text, q);
      if (j.saved) S.saved = true;
      var used = lastDraw && lastDraw.filter(function (x) { return j.text.indexOf(x.c) >= 0; }).length >= 2;
      if (!wait.dataset.whoOn) { wait.dataset.whoOn = 1; wait.addEventListener("click", whoTap); }
      wait.innerHTML = (lastP && lastP.p === pid ? "" : whoHTML(pid)) + wishLine(q) + chartLine() + whoBox() + (used ? '<div class="jt-ai-tarot">' + lastDraw.map(function (x, i) { return '<span><b>' + esc(x.c) + "</b><small>" + [T("स्थिति", "Situation"), T("छिपा कारण", "Hidden factor"), T("परिणाम", "Outcome")][i] + (x.rev ? " · " + T("उल्टा", "reversed") : "") + "</small></span>"; }).join("") + "</div>" : "") + ansHTML(j.text, !!j.kind || used) +
        (used ? '<p style="margin-top:10px"><a href="' + esc(ROOT + "tarot.html") + '">' + T("ख़ुद पत्ते चुनकर पूरी टैरो रीडिंग करें", "Pick your own cards for a full tarot reading", "নিজে কার্ড বেছে পুরো ট্যারো রিডিং করুন") + "</a></p>" : "");
      wait.insertAdjacentHTML("beforeend", '<div class="jt-ai-next"></div>'); var nx = wait.lastChild;
      if (!S.pro && !(ageAt() != null && ageAt() < 18) && !first && !j.kind && !low && !SELL.test(j.text) && /(मेरा|मेरी|मेरे|मुझे|कब|शादी|विवाह|प्यार|प्रेम|नौकरी|करियर|रिश्त|पैसा|धन|\bmera|\bmeri|\bmere|mujhe|\bkab\b|shaadi|shadi|vivah|pyaar|pyar|love|\bex\b|boyfriend|girlfriend|naukri|job|career|rishta|paisa|money|will i|\bmy\b|\bwhen\b)/i.test(q)) {
        S.pro = 1;
        // the offer speaks the visitor's language: Hindi script or Hinglish → Hindi, else English
        var hiQ = /[ऀ-ॿ]/.test(q) || /\b(mera|meri|mere|mujhe|kab|hoga|hogi|kya|hai|kaise|shaadi|naukri|pyaar|kar|ki|ka)\b/i.test(q);
        var L2 = function (h, e) { return hiQ ? h : e; };
        var d = (S.chart && S.chart.det) || {}; if (!d.dob) { try { var me = JSON.parse(localStorage.getItem("jt_me") || "{}"); d = { name: me.name || "", dob: me.dob || "", time: me.time || "", place: me.place || "" }; } catch (e) { d = {}; } }
        var det = [d.name, d.dob, d.time, d.place].filter(Boolean).join(", ");
        var wmsg = L2("नमस्ते, मुझे ज्योतिषी से एक प्रश्न का लिखित उत्तर चाहिए (₹101)।\nप्रश्न: ", "Hello, I would like the astrologer’s written answer to one question (₹101).\nQuestion: ") + q.slice(0, 500) +
          "\n" + (det ? L2("मेरा जन्म विवरण: ", "My birth details: ") + det : L2("नाम, जन्म तिथि, समय, स्थान: ", "Name, date, time and place of birth: "));
        wait.insertAdjacentHTML("beforeend", '<div class="jt-ai-pro"><p>' + L2("यह AI का सामान्य उत्तर है। यही सवाल ज्योतिषी ज्ञानेंद्र सिंह तोमर से पूछें — वे खुद आपकी कुंडली देखकर 24 घंटे में WhatsApp पर लिखकर जवाब देंगे।", "This is a general AI answer. Ask the same question to astrologer Gyanendra Singh Tomar — he will read your chart himself and reply in writing on WhatsApp within 24 hours.") + '</p><a class="jt-ai-btn" target="_blank" rel="noopener" data-ai-pro href="https://wa.me/919236491389?text=' + encodeURIComponent(wmsg) + '">' + L2("WhatsApp पर पूछें, ₹101", "Ask on WhatsApp, ₹101") + "</a></div>");
        try { if (window.gtag) window.gtag("event", "ai_pro_offer", {}); } catch (e) { /* */ }
      }
      if (/^(sad|thanks|disagree)$/.test(j.kind || "")) sugg = [];
      else {   // questions the visitor would ask: not the AI's own question to them, nothing for sale, nothing already asked
        var askd = S.hist.map(function (h) { return h.r === "u" ? h.t : ""; }).concat(q), okq = function (t) { return askd.indexOf(t) < 0 && !SELL.test(t) && !askYou(t); };
        var kidQ = ageAt() != null && ageAt() < 18 && S.pfix !== "num" && S.pfix !== "tara";
        if (kidQ) sugg = [T("कौन सी पढ़ाई मेरे लिए अच्छी रहेगी?", "Which studies suit me?", "কোন পড়াশোনা আমার জন্য ভালো?"), T("आगे चलकर मेरा करियर किस तरफ़ होगा?", "Which way will my career go later?", "ভবিষ্যতে আমার কেরিয়ার কোন দিকে যাবে?")];
        sugg = sugg.filter(okq).slice(0, 2);
        if (!sugg.length && !low && !kidQ) sugg = (NEXTQ[pid] || NEXTQ.arjun).map(function (x) { return T(x[0], x[1]); }).filter(okq).slice(0, 2);
      }
      if (!S.chart && !j.kind && !low && !S.addAsked && S.pfix !== "num" && S.pfix !== "kp") {   // answered without a chart: offered once, under the answer
        S.addAsked = 1; nx.insertAdjacentHTML("beforeend", '<button type="button" class="jt-ai-addc" data-k="chart"><span>' + T("अपनी कुंडली जोड़ें", "Add your chart", "আপনার কুণ্ডলী যোগ করুন") + "<small>" + T("यह उत्तर आपकी जन्म तिथि के बिना है।", "This answer was given without your date of birth.", "এই উত্তর আপনার জন্মতারিখ ছাড়া দেওয়া।") + "</small></span></button>");
      }
      if (sugg.length) nx.insertAdjacentHTML("beforeend", qRows(sugg, "next"));
      if (typeof j.left === "number" && j.left <= 3) wait.insertAdjacentHTML("beforeend", '<p class="jt-ai-note" style="margin-top:6px">' + (j.mem ? T("आज के " + j.left + " प्रश्न बाक़ी हैं।", j.left + " questions left today.", "আজ আর " + j.left + "টি প্রশ্ন বাকি।") : j.left ? T("आज " + j.left + " मुफ़्त प्रश्न और।", j.left + " free question" + (j.left > 1 ? "s" : "") + " left today.", "আজ আরও " + j.left + "টি বিনামূল্যের প্রশ্ন।") : T("आज का आख़िरी मुफ़्त प्रश्न यही था। कल फिर 11 मिलेंगे।", "That was today's last free question. You get 11 more tomorrow.", "আজকের শেষ বিনামূল্যের প্রশ্ন এটিই ছিল। কাল আবার 11টি পাবেন।")) + "</p>");
      if (!j.kind && !low) need([[function () { return window.JTFB; }, "jt-fb.js?v=5"]]).then(function () { window.JTFB.api = API; window.JTFB.add(wait, { q: q, a: j.text, p: pid, lang: LANG, sid: SID, test: TEST }); }).catch(function () { /* optional */ });
      var gf = gift(j.dost); if (gf) wait.insertAdjacentHTML("beforeend", gf);
      S.answered = (S.answered || 0) + 1;
      if (S.answered === 2 && S.chart && S.chart.det && S.chart.det.consent && !S.evAsked) { S.evAsked = 1; eventCard(); }
      S.hist.push({ r: "u", t: q }, { r: "a", t: j.text, p: pid, k: j.kind || used ? 1 : undefined }); persist();
      try { if (window.gtag) window.gtag("event", "ai_question", { page_location: location.href }); } catch (e) { /* */ }
    }).catch(function (err) {
      if (err && err.other) {   // a sister's marriage was once read from the asker's own chart
        var od = S.chart.det.dob.split("-").reverse().join("/");
        var mineQ = err.other === 2;
        wait.innerHTML = whoHTML(pid) + md(mineQ ? T("अभी जो कुंडली जुड़ी है (" + od + "), वह आपने किसी और की बताई थी। आपका जवाब आपकी अपनी कुंडली से निकलेगा।", "The chart added now (" + od + ") is someone else's, as you told me. Your answer comes from your own chart.", "এখন যোগ করা কুণ্ডলীটি (" + od + ") আপনি অন্য কারও বলেছিলেন। আপনার উত্তর আপনার নিজের কুণ্ডলী থেকে আসবে।")
          : T("उनकी शादी का समय उन्हीं की कुंडली से निकलता है, आपकी से नहीं।\n\nअभी " + od + " वाली कुंडली जुड़ी है। यह किसकी है?", "Their marriage time comes from their own chart, not from yours.\n\nThe chart added now is for " + od + ". Whose is it?", "তাঁর বিয়ের সময় তাঁর নিজের কুণ্ডলী থেকেই বেরোয়, আপনারটা থেকে নয়।\n\nএখন " + od + " তারিখের কুণ্ডলী যোগ আছে। এটা কার?"));
        var bt = function (n, t) { return '<p style="margin:10px 0"><button type="button" class="jt-bot-send" data-oth="' + n + '">' + t + "</button></p>"; };
        wait.insertAdjacentHTML("beforeend", mineQ ? bt(3, T("अपना विवरण भरें", "Enter my details", "আমার তথ্য দিন")) + bt(4, T("यह कुंडली मेरी ही है", "This chart is mine", "এই কুণ্ডলী আমারই")) : bt(1, T("यह उन्हीं की है", "It is theirs", "এটা তাঁরই")) + bt(3, T("मेरी है, उनका विवरण भरना है", "It is mine, I will enter theirs", "এটা আমার, তাঁর তথ্য দেব")));
        wait.addEventListener("click", function (e) { var b = e.target.closest("[data-oth]"), v = b && b.dataset.oth; if (!b || busy) return; wait.remove(); reask = q; if (v === "1") { S.whose = chartSig(); S.whoR = relOf(q); persist(); ask(q); } else if (v === "4") { S.mine = chartSig(); S.whose = ""; persist(); ask(q); } else chartForm(q); });
        return;
      }
      var m = String(err && err.message || "");
      if (m === "pay" || m === "day") { member().then(function (M) { M.out(); }, function () { /* */ }); S.hist.push({ r: "u", t: q }); persist(); wait.innerHTML = ""; payCard(wait, q, lastNo); return; }
      wait.innerHTML = md(m === "slow-down" ? T("आपने कम समय में बहुत प्रश्न पूछे — कृपया थोड़ी देर बाद फिर पूछें।", "You've asked many questions in a short time — please try again a little later.")
        : m === "busy" ? T("अभी बहुत लोग पूछ रहे हैं — कृपया एक-दो मिनट बाद फिर पूछें।", "Many people are asking right now — please try again in a minute or two.")
          : m === "ai-off" ? T("AI सहायक अभी चालू हो रहा है — कृपया थोड़ी देर बाद पूछें। तब तक [मुफ़्त कुंडली](kundali-form.html) या [सभी टूल](jyotish-calculators.html) देखें।", "The AI helper is being switched on — please ask again a little later. Meanwhile see the [free kundali](kundali-form.html) or [all tools](jyotish-calculators.html).")
            : T("माफ़ कीजिए, अभी उत्तर नहीं मिल पाया। कृपया थोड़ी देर बाद फिर पूछें।", "Sorry, I couldn't get an answer just now. Please try again shortly."));
    }).then(function () { busy = false; sendBtn.disabled = false; toStart(wait); });
  }

  // ---------- bring a friend (jt-refer.js): both get 2 call minutes or 3 questions ----------
  function dost() { try { return localStorage.getItem("jt-dost") || ""; } catch (e) { return ""; } }
  function gift(r) {   // the server's word on the friend's link this visitor came by
    if (!r) return "";
    try { localStorage.removeItem("jt-dost"); if (r === "ok") localStorage.setItem("jt-gift", "1"); } catch (e) { /* */ }
    return r === "ok" ? '<div class="jt-ai-chips" style="margin-top:8px;flex-wrap:wrap"><button type="button" data-k="refer" style="flex:0 1 auto;text-align:left;white-space:normal">' + T("आपको और आपके दोस्त को इनाम मिला — अपना चुनें", "You and your friend each got a gift — choose yours") + "</button></div>" : "";
  }
  function openRefer(fn) { script("jt-refer.js?v=4").then(function () { window.JTRefer.open({ onSpent: fn }); }).catch(function () { /* */ }); }
  function giftCheck() {
    try { if (localStorage.getItem("jt-gift") !== "1" && localStorage.getItem("jt-refer-on") !== "1") return; } catch (e) { return; }
    script("jt-refer.js?v=4").then(function () { window.JTRefer.check(function () { giftOn = true; if (root && root.isConnected) chips(); }); }).catch(function () { /* */ });
  }

  // ---------- the membership card (jt-member.js); questions bought at ₹11 before 26 Dec 2026 still work ----------
  var lastNo = null;
  function aiqOrders() { try { return JSON.parse(localStorage.getItem("jt-aiq") || "[]").slice(-10); } catch (e) { return []; } }
  function aiqAdd(oid) { try { var a = aiqOrders(); if (a.indexOf(oid) < 0) a.push(oid); localStorage.setItem("jt-aiq", JSON.stringify(a.slice(-10))); } catch (e) { /* */ } }
  // a first look, free and without the model: what the visitor's own chart shows on the question (read from the same summary the experts get)
  function firstLook(q) {
    var HP = { Sun: "सूर्य", Moon: "चंद्र", Mars: "मंगल", Mercury: "बुध", Jupiter: "गुरु", Venus: "शुक्र", Saturn: "शनि", Rahu: "राहु", Ketu: "केतु" }, GB = { Sun: "সূর্য", Moon: "চন্দ্র", Mars: "মঙ্গল", Mercury: "বুধ", Jupiter: "বৃহস্পতি", Venus: "শুক্র", Saturn: "শনি", Rahu: "রাহু", Ketu: "কেতু" };
    var RH = "मेष,वृषभ,मिथुन,कर्क,सिंह,कन्या,तुला,वृश्चिक,धनु,मकर,कुंभ,मीन", RB = "মেষ,বৃষ,মিথুন,কর্কট,সিংহ,কন্যা,তুলা,বৃশ্চিক,ধনু,মকর,কুম্ভ,মীন", MHI = "जनवरी,फ़रवरी,मार्च,अप्रैल,मई,जून,जुलाई,अगस्त,सितंबर,अक्टूबर,नवंबर,दिसंबर".split(","), MBN = "জানুয়ারি,ফেব্রুয়ারি,মার্চ,এপ্রিল,মে,জুন,জুলাই,আগস্ট,সেপ্টেম্বর,অক্টোবর,নভেম্বর,ডিসেম্বর".split(",");
    var c = S.chart, s = c && c.sum || "", pl = {}, R0 = T(RH, RAS.join(), RB).split(","), G = function (k) { return T(HP[k], k, GB[k]); };
    if (!s || !q || S.pfix === "kp" || S.pfix === "num" || S.plast === "tara") return "";
    s.replace(/(Sun|Moon|Mars|Mercury|Jupiter|Venus|Saturn|Rahu|Ketu) ([A-Z][a-z]+) h(\d+)/g, function (_, p, r, h) { if (!pl[p]) pl[p] = [RAS.indexOf(r), +h]; });
    var asc = RAS.indexOf((s.match(/Ascendant \(lagna\): (\w+)/) || [])[1]), moon = RAS.indexOf((s.match(/Moon sign \(rashi\): (\w+)/) || [])[1]), d = s.match(/dasha now: (\w+) mahadasha \(till [^)]*\), (\w+) antardasha \(till (\w{3}) (\d{4})\)/), rows = [];
    if (moon < 0) return "";
    if (/Birth time not given/.test(s) || asc < 0) rows.push(T("चंद्र राशि: " + R0[moon], "Moon sign: " + R0[moon], "চন্দ্ররাশি: " + R0[moon]), T("जन्म समय न होने से लग्न और भाव नहीं देखे गए।", "Without a birth time the lagna and houses are not read.", "জন্মসময় না থাকায় লগ্ন ও ভাব দেখা হয়নি।"));
    else {
      var y = c.det && c.det.dob ? (Date.now() - new Date(c.det.dob)) / 31557600000 : 30;
      var t = y >= 18 && /शादी|विवाह|रिश्त|प्यार|प्रेम|पति|पत्नी|shaa?di|vivah|byah|rishta|pyaa?r|love|marri|husband|wife|spouse|বিয়ে|বিবাহ|প্রেম|স্বামী|স্ত্রী/i.test(q) ? 7 : /नौकरी|करियर|काम|व्यापार|प्रमोशन|naukri|job|career|business|promotion|vyapar|kaam|চাকরি|কেরিয়ার|ব্যবসা/i.test(q) && y >= 18 ? 10 : /पैस|धन|कमाई|क़र्ज|कर्ज|paisa|paise|money|income|dhan|loan|টাকা|অর্থ|আয়/i.test(q) ? 2 : y >= 18 && /संतान|बच्च|santaa?n|bacch|child|baby|সন্তান|বাচ্চা/i.test(q) ? 5 : /पढ़ाई|परीक्षा|शिक्षा|padh?ai|study|studies|exam|education|পড়াশোনা|পরীক্ষা/i.test(q) ? 5 : /घर|मकान|ज़मीन|property|house|ghar|makaa?n|বাড়ি|জমি/i.test(q) ? 4 : /विदेश|videsh|abroad|foreign|visa|বিদেশ/i.test(q) ? 12 : 1;
      var N = { 7: T("विवाह का घर (सातवाँ)", "House of marriage (7th)", "বিয়ের ঘর (সপ্তম)"), 10: T("काम का घर (दसवाँ)", "House of work (10th)", "কাজের ঘর (দশম)"), 2: T("धन का घर (दूसरा)", "House of money (2nd)", "টাকার ঘর (দ্বিতীয়)"), 5: T("विद्या और संतान का घर (पाँचवाँ)", "House of learning and children (5th)", "বিদ্যা ও সন্তানের ঘর (পঞ্চম)"), 4: T("मकान का घर (चौथा)", "House of home (4th)", "বাড়ির ঘর (চতুর্থ)"), 12: T("विदेश का घर (बारहवाँ)", "House of foreign lands (12th)", "বিদেশের ঘর (দ্বাদশ)"), 1: T("लग्न", "Lagna", "লগ্ন") }[t];
      var sg = (asc + t - 1) % 12, L = ["Mars", "Venus", "Mercury", "Moon", "Sun", "Mercury", "Venus", "Mars", "Jupiter", "Saturn", "Saturn", "Jupiter"][sg], at = pl[L], inn = Object.keys(pl).filter(function (k) { return pl[k][1] === t; });
      var OH = T("पहले,दूसरे,तीसरे,चौथे,पाँचवें,छठे,सातवें,आठवें,नौवें,दसवें,ग्यारहवें,बारहवें", "1st,2nd,3rd,4th,5th,6th,7th,8th,9th,10th,11th,12th", "প্রথম,দ্বিতীয়,তৃতীয়,চতুর্থ,পঞ্চম,ষষ্ঠ,সপ্তম,অষ্টম,নবম,দশম,একাদশ,দ্বাদশ").split(",");
      rows.push(N + ": " + R0[sg] + T(" राशि", "", " রাশি") + (inn.length ? T(", इसमें ", ", with ", ", এখানে ") + inn.map(G).join(", ") : ""));
      if (at) rows.push(T("इसका स्वामी " + G(L) + ", " + OH[at[1] - 1] + " घर में " + R0[at[0]] + " राशि में", "Its lord " + G(L) + ", in the " + OH[at[1] - 1] + " house in " + R0[at[0]], "এর অধিপতি " + G(L) + ", " + OH[at[1] - 1] + " ঘরে " + R0[at[0]] + " রাশিতে"));
      if (d && HP[d[1]] && HP[d[2]]) { var mi = MON.map(function (x) { return x.slice(0, 3); }).indexOf(d[3]); rows.push(T("अभी " + G(d[1]) + " की महादशा में " + G(d[2]) + " की अंतर्दशा, " + MHI[mi] + " " + d[4] + " तक", "Now " + G(d[1]) + " mahadasha, " + G(d[2]) + " antardasha, until " + MON[mi] + " " + d[4], "এখন " + G(d[1]) + " মহাদশায় " + G(d[2]) + " অন্তর্দশা, " + MBN[mi] + " " + d[4] + " পর্যন্ত")); }
    }
    ga("ai_first_look");
    return "<p><b>" + T("आपकी कुंडली इस सवाल पर यह दिखाती है", "What your chart shows on this question", "এই প্রশ্নে আপনার কুণ্ডলী যা দেখাচ্ছে") + "</b></p><ul>" + rows.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul><p>" + T("इन सबको मिलाकर आपके सवाल का सीधा उत्तर ज्योतिष एक्सपर्ट देते हैं।", "Our Jyotish Experts put these together into a straight answer to your question.", "এই সব মিলিয়ে আপনার প্রশ্নের সোজা উত্তর দেন জ্যোতিষ এক্সপার্ট।") + "</p>";
  }
  function payCard(host, q, why) {
    host.classList.add("jt-ai-wide");
    var look = ""; try { if (!why || why.error !== "day") look = firstLook(q); } catch (e) { look = ""; }
    if (look) { host.innerHTML = '<div class="jt-ai-look" style="margin-bottom:16px">' + look + "</div><div></div>"; host = host.lastElementChild; }
    member().then(function (M) {
      M.card(host, { q: q, why: why, from: "chat", tara: S.plast === "tara" || S.pfix === "tara", done: function () {
        host.innerHTML = md(T("चैट खुल गई 🙏 अब रोज़ 30 प्रश्न तक पूछ सकते हैं।", "Your chat is open 🙏 You can ask up to 30 questions a day.", "চ্যাট খুলেছে 🙏 এখন রোজ 30টি পর্যন্ত প্রশ্ন করতে পারেন।"));
        if (q) { if (S.hist.length && S.hist[S.hist.length - 1].t === q) S.hist.pop(); reask = q; busy = false; ask(q); }
      } });
    }).catch(function () { host.innerHTML = md(T("इंटरनेट की समस्या है, पेज दोबारा खोलकर पूछिए।", "Connection problem: please reopen the page and ask again.", "ইন্টারনেটের সমস্যা, পেজ আবার খুলে জিজ্ঞেস করুন।")); });
  }
  // after a payment the page comes back with ?order_id=…: remember it and re-ask the saved question
  (function () { try { var oid = new URLSearchParams(location.search).get("order_id") || ""; if (/^JTAIQ\d{12}[A-Z0-9]{4}$/.test(oid)) aiqAdd(oid); } catch (e) { /* */ } })();

  // ---------- optional: real life events help us check and improve the calculations ----------
  function eventCard() {
    var box = bubble("b", '<form class="jt-ai-card"><h4>' + T("गणना बेहतर बनाने में मदद करें (आपकी मर्ज़ी)", "Help us make the readings better (your choice)") + "</h4>" +
      "<p>" + T("आपके जीवन की कोई बड़ी घटना हो चुकी हो तो उसका महीना-साल बताएँ। इससे हम जाँचते हैं कि दशा-गोचर कितना सही बैठता है।", "If a major event has already happened in your life, share its month and year. We use it to check how well the dasha and transits fit.") + "</p>" +
      '<div><label class="l" for="jaEa">' + T("घटना", "Event") + '</label><select class="i" id="jaEa" name="a"><option value="vivah">' + T("विवाह", "Marriage") + '</option><option value="career">' + T("पहली नौकरी / बड़ा करियर बदलाव", "First job / big career change") + '</option><option value="videsh">' + T("विदेश जाना", "Going abroad") + '</option><option value="santan">' + T("संतान का जन्म", "Birth of a child") + '</option><option value="shiksha">' + T("बड़ी परीक्षा/दाख़िला", "Major exam / admission") + '</option><option value="dhan">' + T("घर/संपत्ति ख़रीदी", "Bought a home/property") + "</option></select></div>" + '<div><label class="l" for="jaEm">' + T("महीना-साल", "Month-year") + '</label><input class="i" id="jaEm" type="month" name="m" max="' + new Date().toISOString().slice(0, 7) + '"></div>' +
      '<p class="jt-ai-err" role="alert"></p><button type="submit" class="jt-bot-send">' + T("भेजें", "Send") + '</button><button type="button" data-x="1" class="jt-bot-back">' + T("रहने दें", "Skip") + "</button></form>");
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
      S.saved = false; S.chart.me0 = meSig();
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
  // the owner's desk (malik-kundali.html): the facts for one chart and one question, without touching the chat on this phone
  function deskFacts(o, q, pid) {
    var k = [S.chart, S.hist, S.pfix, S.plast, S.saved, lastCtx], back = function () { S.chart = k[0]; S.hist = k[1]; S.pfix = k[2]; S.plast = k[3]; S.saved = k[4]; lastCtx = k[5]; persist(); if (root && root.isConnected) chips(); };
    S.hist = []; S.pfix = /^(arjun|meera|devvrat)$/.test(pid) ? pid : "arjun";
    return useChart(o).then(function () { return context(q); }).then(function (c) { back(); return String(c || "").split("\n").filter(function (l) { return !/^(TODAY|TOMORROW|UPCOMING|TAROT|\(The next lines)/.test(l); }).join("\n"); }, function (x) { back(); throw x; });
  }
  function chartForm(q, tb) {
    var kp = S.pfix === "kp";
    var me = {}; try { me = JSON.parse(localStorage.getItem("jt_me") || "{}") || {}; } catch (e) { me = {}; }
    if (S.chart) me = {};   // another chart: start empty
    if (tb) me = { dob: tb.d, time: tb.t, name: me.name };
    ga("ai_chart_open", { from: q ? "answer" : "button" });
    var sex = function (v, t) { return '<label><input type="radio" name="g" value="' + v + '"' + ((me.gender || "") === v ? " checked" : "") + "><span>" + t + "</span></label>"; };
    var old = log.querySelector(".jt-ai-cform"); if (old) old.remove();
    var box = bubble("b", '<form class="jt-ai-card" novalidate><h4>' + T("अपनी कुंडली जोड़ें", "Add your chart", "আপনার কুণ্ডলী যোগ করুন") + "</h4>" + dobHTML(me.dob) +
      '<div><label class="l" for="jaT">' + T("जन्म समय", "Time of birth") + '</label><input class="i" id="jaT" type="time" name="t" value="' + esc(me.time || "") + '"><p class="h">' + (kp ? T("KP के लिए सही जन्म समय ज़रूरी है।", "KP needs the exact time of birth.") : T("समय नहीं पता तो खाली छोड़ दें। तब चंद्र राशि से बताएँगे।", "Don't know the time? Leave it empty. We then read from your Moon sign.", "সময় জানা না থাকলে খালি রাখুন। তখন চন্দ্র রাশি থেকে বলব।")) + "</p></div>" +
      '<div><label class="l" for="jaP">' + T("जन्म का शहर", "City of birth", "জন্মের শহর") + '</label><input class="i" id="jaP" name="p" autocomplete="off" autocapitalize="words" spellcheck="false" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="jaPl" value="' + esc(me.lat != null && me.lat !== "" && me.place || "") + '"><ul class="jt-ai-pl" id="jaPl" role="listbox" aria-label="' + esc(T("शहर", "Cities", "শহর")) + '" hidden></ul></div>' +
      "<fieldset><legend>" + T("आप", "You are", "আপনি") + '</legend><div class="g">' + sex("male", T("पुरुष", "Male")) + sex("female", T("महिला", "Female")) + sex("", T("नहीं बताना", "Prefer not", "বলতে চাই না")) + "</div></fieldset>" +
      '<div><label class="l" for="jaNm">' + T("नाम (चाहें तो)", "Name (if you like)", "নাম (ইচ্ছে হলে)") + '</label><input class="i" id="jaNm" name="n" autocomplete="given-name" maxlength="60" value="' + esc(me.name || "") + '"></div>' +
      '<label class="c"><input type="checkbox" name="ok"><span>' + T("मेरा जन्म विवरण ज्योतिष तर्क के पास सुरक्षित रखें, ताकि दोबारा न भरना पड़े और गणना बेहतर बने (आपकी मर्ज़ी)", "Keep my birth details with Jyotish Tark so I don't have to enter them again and the readings improve (your choice)", "আমার জন্মতথ্য জ্যোতিষ তর্কের কাছে রাখুন, যাতে আবার লিখতে না হয় এবং গণনা আরও ভালো হয় (আপনার ইচ্ছা)") + "</span></label>" +
      '<p class="jt-ai-err" role="alert"></p><button type="submit" class="jt-bot-send">' + T("कुंडली जोड़ें", "Add my chart") + '</button><button type="button" data-x="1" class="jt-bot-back">' + T("रहने दें", "Cancel") + "</button>" +
      '<p class="h">' + T("गणना आपके फ़ोन पर होती है। ऊपर का बॉक्स न चुनें तो AI को केवल गणना का सार जाता है, नाम या जन्म विवरण नहीं।", "It is worked out on your phone. Unless you tick the box, only the calculated summary goes to the AI, not your name or birth details.", "হিসাব আপনার ফোনেই হয়। উপরের বাক্সে টিক না দিলে AI-এর কাছে শুধু হিসাবের সারাংশ যায়, নাম বা জন্মতথ্য নয়।") + ' <a href="' + esc(ROOT + "privacy-policy.html") + '" target="_blank" rel="noopener">' + T("गोपनीयता", "Privacy") + "</a></p></form>");
    box.classList.add("jt-ai-cform");
    box.classList.add("jt-ai-wide");
    var f = box.querySelector("form"), inp = f.p, pl = f.querySelector(".jt-ai-pl"), err = f.querySelector(".jt-ai-err"), items = [];
    if (inp.value && !tb) { inp.dataset.lat = me.lat; inp.dataset.lng = me.lng; }
    var ACC = window.JTACC && window.JTACC.signedIn() ? window.JTACC : null;
    var saved = (ACC ? ACC.charts() : []).filter(function (c) { return c && c.dob && !isNaN(parseFloat(c.lat)); });
    var svLabel = function (c) { var d = String(c.dob || "").split("-").reverse().join("-"); return (c.name || c.rel || "") + (c.name || c.rel ? " · " : "") + d; };
    if (saved.length) {
      var sv = document.createElement("div"); sv.className = "jt-ai-chips"; 
      var svh = document.createElement("p"); svh.textContent = T("आपकी सहेजी कुंडलियाँ — एक चुनें:", "Your saved charts — pick one:");
      f.insertBefore(svh, f.children[1]);
      sv.innerHTML = saved.slice(0, 6).map(function (c, i) { return '<button type="button" data-sv="' + i + '">' + esc(svLabel(c)) + "</button>"; }).join("");
      f.insertBefore(sv, svh.nextSibling);
      sv.addEventListener("click", function (e) { var b = e.target.closest("[data-sv]"); if (!b) return; useChart(saved[+b.dataset.sv]).then(done).catch(function () { err.textContent = T("गणना शुरू नहीं हो सकी — इंटरनेट जाँचकर फिर कोशिश करें।", "Couldn't start the calculation — check the connection and try again.");  }); });
    }
    if (ACC) { var lab = document.createElement("label"); lab.className = "c"; lab.innerHTML = '<input type="checkbox" name="sv" checked><span>' + T("मेरे खाते में सहेजें", "Save to my account") + "</span>"; f.insertBefore(lab, err); }
    var ready = chartReady();
    if (tb) {                                                      // typed in the message: filled in here, the visitor checks it
      ready.then(function () {
        var AL = { bombay: "Mumbai", calcutta: "Kolkata", madras: "Chennai", banaras: "Varanasi", allahabad: "Prayagraj", bangalore: "Bengaluru", baroda: "Vadodara", poona: "Pune" };
        for (var i = tb.w.length - 1; i >= 0; i--) {
          var hit = window.BirthChartCalculator.searchPlaces(AL[tb.w[i]] || tb.w[i], 1)[0], city = hit && String(hit.label).split(",")[0].toLowerCase();
          if (hit && tb.w[i].length > 2 && city.indexOf((AL[tb.w[i]] || tb.w[i]).toLowerCase()) === 0) { inp.value = hit.label; inp.dataset.lat = hit.lat; inp.dataset.lng = hit.lng; break; }
        }
      }).catch(function () { /* they pick the place themselves */ });
    }
    var act = -1, tm = null, seq = 0;
    function paint() {
      pl.innerHTML = items.map(function (x, i) { return '<li role="option" id="jaO' + i + '" data-i="' + i + '" aria-selected="' + (i === act) + '">' + esc(x.label) + "</li>"; }).join("");
      pl.hidden = !items.length; inp.setAttribute("aria-expanded", String(!!items.length)); if (act >= 0) inp.setAttribute("aria-activedescendant", "jaO" + act); else inp.removeAttribute("aria-activedescendant");
    }
    function pick(x) { if (!x) return; inp.value = x.label; inp.dataset.lat = x.lat; inp.dataset.lng = x.lng; items = []; act = -1; paint(); inp.setAttribute("aria-invalid", "false"); err.textContent = ""; }
    // a city our own list does not have (a village, or the name typed in Hindi or Bengali)
    function far(q) {
      return fetch("https://nominatim.openstreetmap.org/search?format=json&limit=5&q=" + encodeURIComponent(q), { headers: { "Accept-Language": "en" } }).then(function (r) { return r.ok ? r.json() : []; }).then(function (a) {
        var seen = {}; return (a || []).map(function (x) {
          var p = String(x.display_name).split(",").map(function (t) { return t.trim(); }), own = window.BirthChartCalculator.searchPlaces(p[0], 1)[0];
          if (own && Math.abs(own.lat - x.lat) < 0.4 && Math.abs(own.lng - x.lon) < 0.4) return own;
          return { label: p.slice(0, 1).concat(p.slice(1).filter(function (t) { return !/^\d+$/.test(t); }).slice(-2)).join(", "), lat: +x.lat, lng: +x.lon };
        }).filter(function (x) { if (seen[x.label]) return false; seen[x.label] = 1; return true; });
      });
    }
    inp.addEventListener("input", function () {
      delete inp.dataset.lat; act = -1; var q = inp.value.trim(), my = ++seq; clearTimeout(tm);
      ready.then(function () {
        if (my !== seq) return; items = q ? window.BirthChartCalculator.searchPlaces(q, 6) : []; paint();
        if (!items.length && q.length > 2) tm = setTimeout(function () { far(q).then(function (a) { if (my === seq) { items = a; paint(); } }).catch(function () { /* the message on submit helps */ }); }, 600);
      }).catch(function () { /* */ });
    });
    inp.addEventListener("keydown", function (e) {
      if (!items.length) return;
      if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); act = (act + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length; paint(); }
      else if (e.key === "Enter") { e.preventDefault(); pick(items[act < 0 ? 0 : act]); }
      else if (e.key === "Escape") { e.stopPropagation(); items = []; paint(); }
    });
    pl.addEventListener("mousedown", function (e) { var li = e.target.closest("li"); if (!li) return; e.preventDefault(); pick(items[+li.dataset.i]); });
    f.addEventListener("click", function (e) { if (e.target.dataset.x) { box.remove(); if (q) ta.value = q; } });
    f.addEventListener("submit", function (e) {
      e.preventDefault(); err.textContent = "";
      var dob = dobOf(f); if (!dob) { err.textContent = T("सही जन्म तिथि लिखिए, जैसे 21 मार्च 1994।", "Write the correct date of birth, for example 21 March 1994.", "সঠিক জন্মতারিখ লিখুন, যেমন 21 মার্চ 1994।"); return; }
      if (kp && !f.t.value) { err.textContent = T("KP के लिए जन्म समय भरें।", "Please enter the time of birth for KP."); f.t.focus(); return; }
      if (!inp.dataset.lat && items[0] && String(items[0].label).split(",")[0].toLowerCase() === inp.value.trim().toLowerCase()) pick(items[0]);   // the full name typed, the list not tapped
      if (!inp.dataset.lat) { inp.setAttribute("aria-invalid", "true"); err.textContent = T("जन्म स्थान सूची से चुनें।", "Please pick the place from the list."); inp.focus(); return; }
      var o = { name: (f.n.value || "").trim(), gender: f.g.value, dob: dob, time: f.t.value, lat: +inp.dataset.lat, lng: +inp.dataset.lng, place: inp.value, consent: !!(f.ok && f.ok.checked) };
      if (ACC && f.sv && f.sv.checked) ACC.addChart({ name: T("मेरी कुंडली", "My chart"), rel: T("स्वयं", "Me"), dob: o.dob, time: o.time, place: o.place, lat: o.lat, lng: o.lng });
      useChart(o).then(done).catch(function () { err.textContent = T("गणना शुरू नहीं हो सकी — इंटरनेट जाँचकर फिर कोशिश करें।", "Couldn't start the calculation — check the connection and try again.");  });
    });
    function done() {
        ga("ai_chart_added", { from: q ? "answer" : "button" }); box.remove(); chips();
        var addc = log.querySelector('.jt-ai-addc[data-k="chart"]'); if (addc) addc.remove();
        S.whose = q && RX_OTHM.test(q) ? chartSig() : ""; S.whoR = S.whose ? relOf(q) : ""; persist();
        if (q) return ask(q);
        bubble("b", md(T("आपकी कुंडली जुड़ गई। अब पूछिए, उत्तर इसी से मिलेगा।", "Your chart is added. Ask now, the answer comes from it.", "আপনার কুণ্ডলী যোগ হয়েছে। এখন জিজ্ঞেস করুন, উত্তর এটা থেকেই আসবে।")));
    }
    setTimeout(function () { try { box.tabIndex = -1; box.style.outline = "0"; box.focus({ preventScroll: true }); toStart(box); } catch (e) { /* */ } }, 30);
  }

  window.JTAI = { setPersona: function (id) { S.pfix = PERS[id] ? id : ""; if (S.pfix) S.plast = S.pfix; persist(); if (root && root.isConnected) persBar(); }, mount: mount, reset: reset, useChart: useChart, factsFor: factsFor, deskFacts: deskFacts, _months: monthsIn, _pick: function (q) { for (var i = 0; i < PRX.length; i++) if (PRX[i][1].test(q)) return PRX[i][0]; return "arjun"; }, ask: function (q) { if (root && root.isConnected) ask(q); }, menu: toggleMenu, closeMenu: function () { return !!(root && root.isConnected && closeMenu(true)); }, _birth: typedBirth, _summary: summary, loveKind: loveKind, smallRule: SMALLR, loveRule: function (k) { return LRULE[k] || ""; }, marital: maritalOf, _md: md, _context: context };
})();
