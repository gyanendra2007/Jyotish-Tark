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
  var T = function (h, e) { return EN ? e : h; };
  var ROOT = (window.JT_EN && window.JT_EN.root) || location.pathname.replace(/(\/en)?\/[^\/]*$/, "/");
  var BASE = (function () {
    var s = document.querySelector('script[src*="jt-ai.js"]') || document.querySelector('script[src*="jt-site.js"]');
    try { return new URL(".", s.src).href; } catch (e) { return location.origin + ROOT; }
  })();

  // ---------- state (this tab only; the chart summary stays in this browser) ----------
  function load(k, d) { try { var v = JSON.parse(sessionStorage.getItem(k) || "null"); return v == null ? d : v; } catch (e) { return d; } }
  function save(k, v) { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private mode */ } }
  var S = load("jt-ai", { hist: [], chart: null });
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
  function panchangReady() { return need([astro, [function () { return window.JTP; }, "panchang-engine.js?v=5"]]); }
  function chartReady() {
    return need([astro, [function () { return window.BirthChartCalculator; }, "birth-chart-calculator.js?v=2"],
      [function () { return window.JTKP; }, "kp-engine.js?v=3"], [function () { return window.JTKPX; }, "kp-extra.js?v=3"], [function () { return window.JTCalc; }, "jt-calc.js?v=4"]]);
  }
  // Jyotish Tark engine (jt-engine.js, built from the jyotish-tark-engine repo): yogas with cancellations and
  // book references, ashtakavarga, life-area verdicts and likely periods. Facts carry ids [F1]… that the AI cites.
  function engineReady() { return need([astro, [function () { return window.JTE; }, "jt-engine.js?v=1"]]); }
  var lastFacts = null;
  function engineFacts(q) {
    var e = S.chart && S.chart.eng; if (!e) return Promise.resolve("");
    return engineReady().then(function () {
      var ch = window.JTE.buildChart(new Date(e.utc), +e.lat, +e.lng);
      var f = window.JTE.buildContext(ch, { question: q, compact: true, areasIfNone: false, maxAreas: 2 }).facts;
      lastFacts = f;
      return "CHART FACTS (Jyotish Tark engine — Lahiri, whole-sign, Vimshottari; cite the id like [F12] after each claim you take from here):\n" +
        f.map(function (x) { return "[" + x.id + "] " + x.text; }).join("\n") + (e.noTime ? "\n(Birth time not given — 12:00 noon used, so the ascendant, houses and timing may be wrong.)" : "");
    }).catch(function () { lastFacts = null; return ""; });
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
  function context(q) {
    var parts = ["Now (IST): " + new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "full", timeStyle: "short" })];
    lastDraw = drawTarot();
    parts.push("TAROT — 3 cards shuffled and drawn by the website just now for this exact question (use ONLY under the QUICK TAROT rule): 1) Situation: " + lastDraw[0].c + (lastDraw[0].rev ? " (reversed)" : " (upright)") + "; 2) Hidden factor: " + lastDraw[1].c + (lastDraw[1].rev ? " (reversed)" : " (upright)") + "; 3) Outcome / advice: " + lastDraw[2].c + (lastDraw[2].rev ? " (reversed)" : " (upright)") + ".");
    return engineFacts(q).then(function (ef) {
      if (ef) parts.push(ef);
      else if (S.chart) parts.push("VISITOR'S OWN CHART (Lahiri, worked out by our engine; they added it themselves):\n" + S.chart.sum);
      return panchangReady();
    }).then(function () {
      var J = window.JTP, t = J.todayIn("Asia/Kolkata"), tm = new Date(Date.UTC(t[0], t[1] - 1, t[2] + 1));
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
    try { var cd = window.JTKP.currentDasha(c.dasha, now); if (cd) lines.push("Vimshottari dasha now: " + cd.md.lord + " mahadasha (till " + ym(cd.md.end) + "), " + cd.ad.lord + " antardasha (till " + ym(cd.ad.end) + ")"); } catch (e) { /* */ }
    try { var mg = X.manglik; lines.push("Mangal dosha: " + ({ none: "no", mild: "partial/mild", full: "yes" }[mg.level] || mg.level) + " (Mars in house " + mg.from.lagna + " from lagna, " + mg.from.moon + " from Moon, " + mg.from.venus + " from Venus" + (mg.cancel && mg.cancel.length ? "; " + mg.cancel.length + " reducing factor(s)" : "") + ")"); } catch (e) { /* */ }
    try {
      var ss = X.sadeSati(new Date(now.getTime() - 3 * 365.25 * 864e5), new Date(now.getTime() + 12 * 365.25 * 864e5)), t = now.getTime(), on = null, nx = null;
      ss.episodes.forEach(function (e) { if (t >= e.start && t < e.end) on = e; else if (e.start > t && !nx) nx = e; });
      lines.push("Shani sade sati: " + (on ? "running now (" + ym(on.start) + " – " + ym(on.end) + ")" : "not now" + (nx ? "; next " + ym(nx.start) + " – " + ym(nx.end) : "")));
      var dh = (ss.dhaiya || []).filter(function (d) { return t >= d.start && t < d.end; })[0];
      if (dh) lines.push("Shani dhaiya (Saturn " + dh.h + "th from Moon) running till " + ym(dh.end));
    } catch (e) { /* */ }
    return lines.join("\n");
  }

  // ---------- UI ----------
  var CSS = ".jt-ai{display:flex;flex-direction:column;gap:8px;font-family:Mukta,system-ui,sans-serif;color:#2B1810}" +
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
    ".jt-ai-f button:disabled{opacity:.55;cursor:default}.jt-ai-note{margin:0;font-size:12px;line-height:1.45;color:#7A6656}" +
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
  function bubble(who, html) { var d = document.createElement("div"); d.className = "jt-ai-m jt-ai-in " + (who === "u" ? "jt-ai-u" : "jt-ai-b"); d.innerHTML = html; log.appendChild(d); log.scrollTop = log.scrollHeight; return d; }
  function greet() {
    return md(T("नमस्ते 🙏 मैं ज्योतिष तर्क का AI सहायक हूँ। अपनी बात या परेशानी लिखिए — मैं बताऊँगा कि आपको क्या करना चाहिए। आज का पंचांग, त्योहार, सेवाएँ और दाम भी पूछ सकते हैं।" + (S.chart ? "\nआपकी कुंडली जुड़ी है — उसी के अनुसार बताऊँगा।" : "\nअपनी बात के लिए नीचे **✨ मेरी कुंडली जोड़ें** दबाएँ, तो आपकी कुंडली देखकर बताऊँगा।"),
      "Namaste 🙏 I'm the Jyotish Tark AI helper. Tell me what's on your mind and I'll tell you what you can do. You can also ask about today's panchang, festivals, services and prices." + (S.chart ? "\nYour chart is added — I'll answer from it." : "\nFor personal questions, press **✨ Add my chart** below and I'll look at your chart.")));
  }

  var TOPICS = [
    ["💼", "करियर व नौकरी", "Career & job", "मेरी कुंडली के अनुसार करियर और नौकरी के लिए मुझे क्या करना चाहिए?", "Going by my chart, what should I do for my career and job?", 1],
    ["💍", "विवाह व प्रेम", "Marriage & love", "मेरे विवाह और रिश्तों के बारे में मेरी कुंडली क्या कहती है?", "What does my chart say about my marriage and relationships?", 1],
    ["💰", "धन व व्यापार", "Money & business", "धन और व्यापार में बढ़त के लिए मुझे क्या करना चाहिए?", "What should I do to grow my money and business?", 1],
    ["🪐", "दशा व साढ़ेसाती", "Dasha & sade sati", "अभी मेरी कौन-सी दशा चल रही है और क्या साढ़ेसाती है?", "Which dasha am I running now, and is sade sati on?", 1],
    ["🌅", "आज का दिन", "Today", "आज कौन-सा काम शुभ है और राहुकाल कब है?", "What is good to do today, and when is Rahu kaal?", 0],
    ["🃏", "टैरो: रिश्ता लौटेगा?", "Tarot: will they return?", "टैरो से बताइए — क्या मेरा पुराना रिश्ता वापस आएगा?", "Tell me with tarot — will my past relationship come back?", 0]
  ];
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
  function today(box) {
    panchangReady().then(function () {
      var J = window.JTP, t = J.todayIn("Asia/Kolkata"), x = J.day(t[0], t[1], t[2]), p = x.p, first = function (v) { return String(v || "").split(",")[0]; };
      var fest = x.hasFestival && x.festivals.length ? x.festivals.slice(0, 2).join(", ") : "";
      box.innerHTML = EN
        ? '<b class="h">Today · ' + esc(x.dateEnglish) + " · Lucknow</b>" + (fest ? "<span>🎉 " + esc(fest) + "</span>" : "") +
          "<span>🌙 Moon in <b>" + esc((String(p.moonSign).match(/\(([^)]+)\)/) || [0, p.moonSign])[1]) + "</b> · sunrise " + esc(p.sunrise) + "</span><span>⛔ Rahu kaal <b>" + esc(p.rahuKaal) + "</b> · ✨ Abhijit " + esc(p.abhijitMuhurat) + '</span><a href="' + esc(ROOT + "panchang.html") + '">Full panchang →</a>'
        : '<b class="h">आज · ' + esc(x.dateHindi) + " · लखनऊ</b>" + (fest ? "<span>🎉 " + esc(fest) + "</span>" : "") +
          "<span>📿 तिथि: <b>" + esc(first(p.tithi)) + "</b></span><span>⭐ नक्षत्र: <b>" + esc(first(p.nakshatra)) + "</b></span><span>⛔ राहुकाल <b>" + esc(p.rahuKaal) + "</b> · ✨ अभिजित " + esc(p.abhijitMuhurat) + '</span><a href="' + esc(ROOT + "panchang.html") + '">पूरा पंचांग देखें →</a>';
    }).catch(function () { box.remove(); });
  }
  function welcome() {
    var d = document.createElement("div"); d.className = "jt-ai-wel";
    d.innerHTML = WHEEL + "<h3>" + T("नमस्ते 🙏 मैं ज्योतिष AI हूँ", "Namaste 🙏 I'm Jyotish AI") + "</h3><p>" +
      T("अपनी परेशानी या सवाल लिखिए — वैदिक ज्योतिष के हिसाब से बताऊँगा कि आपको क्या करना चाहिए। मुफ़्त, बिना लॉगिन।", "Tell me what's on your mind — I'll tell you what to do, going by Vedic astrology. Free, no login.") + "</p>" +
      '<div class="jt-ai-today" aria-live="polite"><span class="jt-ai-sk" style="width:55%"></span><span class="jt-ai-sk" style="width:85%"></span><span class="jt-ai-sk" style="width:70%"></span></div>' +
      '<p class="jt-ai-k">' + T("किस बारे में जानना है?", "What would you like to know?") + '</p><div class="jt-ai-topics">' +
      TOPICS.map(function (x, i) { return '<button type="button" data-tp="' + i + '"><i aria-hidden="true">' + x[0] + "</i>" + esc(T(x[1], x[2])) + "</button>"; }).join("") + "</div>" +
      (S.chart ? "" : '<button type="button" class="jt-ai-addc" data-k="chart"><i aria-hidden="true">✨</i><span><b>' + T("मेरी कुंडली जोड़ें — सटीक उत्तर पाएँ", "Add my chart — get answers for you") + "</b><small>" +
        T("लग्न, राशि, दशा, साढ़ेसाती देखकर उत्तर। नाम या फ़ोन नहीं माँगा जाता।", "Answers from your ascendant, sign, dasha and sade sati. No name or phone asked.") + "</small></span></button>");
    log.appendChild(d); today(d.querySelector(".jt-ai-today"));
  }
  var pendingQ = "";
  function topic(i) {
    var x = TOPICS[i]; if (!x) return; var q = T(x[3], x[4]);
    if (!x[5] || S.chart) return ask(q);
    pendingQ = q;
    bubble("b", md(T("यह आपकी कुंडली देखकर ठीक बता पाऊँगा — नीचे जन्म विवरण भरिए 👇", "I can answer this properly from your chart — fill in your birth details below 👇")) +
      '<div class="jt-ai-chips" style="margin-top:6px"><button type="button" data-q="' + esc(q) + '">' + T("बिना कुंडली के पूछें", "Ask without my chart") + "</button></div>");
    chartForm();
  }
  function reset() { S.hist = []; S.pro = 0; persist(); pendingQ = ""; }
  function acctToken() { try { var a = JSON.parse(localStorage.getItem("jt-acct") || "null"); return (a && a.token) || ""; } catch (e) { return ""; } }
  function chips() {
    var c = root.querySelector(".jt-ai-chips"), sug = !S.hist.length && window.JT_AI_SUGGEST ? window.JT_AI_SUGGEST().slice(0, 2) : [];
    c.innerHTML = sug.map(function (q) { return '<button type="button" data-q="' + esc(q) + '">💬 ' + esc(q) + "</button>"; }).join("") + ('<button type="button" data-q="' + esc(T("रिपोर्ट या कॉल का भुगतान कैसे करूँ?", "How do I pay for a report or a call?")) + '">💰 ' + T("भुगतान कैसे करें", "How to pay") + "</button>") + (S.chart ? '<button type="button" data-k="drop">🗑 ' + T("कुंडली हटाएँ", "Remove my chart") + "</button>" : '<button type="button" data-k="chart">✨ ' + T("मेरी कुंडली जोड़ें", "Add my chart") + "</button>") +
      (window.jtBotOpen && !EN ? '<button type="button" data-k="book">📞 ' + T("परामर्श बुक करें", "Book a consultation") + "</button>" : '<a href="' + esc(ROOT + "consultation.html") + '">📞 ' + T("परामर्श बुक करें", "Book a consultation") + "</a>") +
      '<a href="https://wa.me/919236491389?text=' + encodeURIComponent(T("नमस्ते 🙏 परामर्श / भुगतान के बारे में (jyotishtark.in से)", "Namaste 🙏 about a consultation / payment (from jyotishtark.in)")) + '" target="_blank" rel="noopener">💬 ' + T("WhatsApp: परामर्श व भुगतान", "WhatsApp: consultation & payment") + "</a>";
  }
  var hostEl = null;
  function mount(host, o) {
    css(); opts = o || {}; busy = false;
    if (hostEl) hostEl.removeEventListener("click", onClick);
    hostEl = host;
    host.innerHTML = (opts.back ? '<button type="button" class="jt-bot-back" data-ai="back">← ' + T("मुख्य मेनू", "Menu") + "</button>" : "") +
      '<div class="jt-ai"><div class="jt-ai-log" role="log" aria-live="polite"></div><div class="jt-ai-foot"><div class="jt-ai-chips"></div>' +
      '<form class="jt-ai-f" novalidate><label class="sr-only" for="jtAiQ" style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)">' + T("आपका प्रश्न", "Your question") + '</label>' +
      '<textarea id="jtAiQ" rows="1" maxlength="700" placeholder="' + esc(T("अपना प्रश्न लिखें…", "Type your question…")) + '"></textarea><button type="submit" aria-label="' + esc(T("भेजें", "Send")) + '">➤</button></form>' +
      '<p class="jt-ai-note">' + T("AI से गलती हो सकती है; बड़े फ़ैसलों से पहले ज्योतिषी से बात करें। नाम या फ़ोन न लिखें।", "AI can make mistakes; talk to the astrologer before big decisions. Don't type your name or phone.") + "</p></div></div>";
    root = host.querySelector(".jt-ai"); log = root.querySelector(".jt-ai-log"); ta = root.querySelector("textarea"); sendBtn = root.querySelector(".jt-ai-f button");
    if (host.classList && opts.full) host.classList.add("jt-ai-host");
    if (!S.hist.length) welcome();  // a returning visitor just sees the conversation, no second greeting
    S.hist.forEach(function (h) { bubble(h.r === "u" ? "u" : "b", h.r === "u" ? esc(h.t) : md(h.t)); });
    chips();
    root.querySelector(".jt-ai-f").addEventListener("submit", function (e) { e.preventDefault(); ask(ta.value); });
    ta.addEventListener("keydown", function (e) { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); ask(ta.value); } });
    ta.addEventListener("input", function () { ta.style.height = "auto"; ta.style.height = Math.min(ta.scrollHeight, 120) + "px"; });
    host.addEventListener("click", onClick);
    if (opts.q) ask(opts.q); else setTimeout(function () { try { ta.focus({ preventScroll: true }); } catch (e) { /* */ } }, 50);
  }
  function onClick(e) {
    var b = e.target.closest("[data-q],[data-k],[data-ai],[data-tp]"); if (!b) return;
    if (b.dataset.tp) return topic(+b.dataset.tp);
    if (b.dataset.ai === "back") { e.currentTarget.removeEventListener("click", onClick); hostEl = null; if (opts.back) opts.back(); return; }
    if (b.dataset.q) { if (pendingQ) { pendingQ = ""; var cf = log.querySelector(".jt-ai-card"); if (cf) cf.closest(".jt-ai-m").remove(); b.closest(".jt-ai-chips").remove(); } return ask(b.dataset.q); }
    var k = b.dataset.k;
    if (k === "book" && window.jtBotOpen) return window.jtBotOpen("book");
    if (k === "drop") { S.chart = null; persist(); chips(); bubble("b", md(T("आपकी कुंडली हटा दी गई।", "Your chart has been removed."))); return; }
    if (k === "chart") return chartForm();
  }
  function ask(q) {
    q = String(q || "").trim(); if (!q || busy) return;
    if (q.length > 700) q = q.slice(0, 700);
    busy = true; sendBtn.disabled = true; ta.value = ""; ta.style.height = "";
    bubble("u", esc(q));
    var wait = bubble("b", '<span class="jt-ai-dots" aria-label="' + esc(T("सोच रहा हूँ", "Thinking")) + '"><i></i><i></i><i></i></span>');
    var hist = S.hist.slice(-8);
    context(q).then(function (ctx) {
      return fetch(API, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ action: "ai", token: acctToken(), q: q, hist: hist, ctx: ctx, lang: EN ? "en" : "hi", page: location.pathname.split("/").slice(-2).join("/"), sid: SID }) });
    }).then(function (r) { return r.json(); }).then(function (j) {
      if (!j || !j.ok) throw new Error((j && j.error) || "no answer");
      // the AI cites engine facts as [F12]; check the ids, then hide them from the visitor
      var raw = j.text, cites = (raw.match(/F\d+/g) || []);
      if (lastFacts && cites.length) {
        var ids = {}; lastFacts.forEach(function (x) { ids[x.id] = 1; });
        var bad = cites.filter(function (c) { return !ids[c]; });
        if (bad.length) { try { if (window.gtag) window.gtag("event", "ai_bad_cite", { n: bad.length }); } catch (e) { /* */ } }
      }
      j.text = raw.replace(/\s*\[(?:F\d+[\s,;–-]*)+\]/g, "");
      var used = lastDraw && lastDraw.filter(function (x) { return j.text.indexOf(x.c) >= 0; }).length >= 2;
      wait.innerHTML = (used ? '<div class="jt-ai-tarot">' + lastDraw.map(function (x, i) { return '<span><i aria-hidden="true">🃏</i><b>' + esc(x.c) + "</b><small>" + [T("स्थिति", "Situation"), T("छिपा कारण", "Hidden factor"), T("परिणाम", "Outcome")][i] + (x.rev ? " · " + T("उल्टा", "reversed") : "") + "</small></span>"; }).join("") + "</div>" : "") + md(j.text) +
        (used ? '<p style="margin:6px 0 0;font-size:13px"><a href="' + esc(ROOT + "tarot.html") + '">' + T("🃏 ख़ुद पत्ते चुनकर पूरी टैरो रीडिंग करें →", "🃏 Pick your own cards for a full tarot reading →") + "</a></p>" : "");
      if (!S.pro && /(मेरा|मेरी|मेरे|मुझे|कब|शादी|विवाह|प्यार|प्रेम|नौकरी|करियर|रिश्त|पैसा|धन|\bmera|\bmeri|\bmere|mujhe|\bkab\b|shaadi|shadi|vivah|pyaar|pyar|love|\bex\b|boyfriend|girlfriend|naukri|job|career|rishta|paisa|money|will i|\bmy\b|\bwhen\b)/i.test(q)) {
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
      S.hist.push({ r: "u", t: q }, { r: "a", t: j.text }); persist(); chips();
      try { if (window.gtag) window.gtag("event", "ai_question", { page_location: location.href }); } catch (e) { /* */ }
    }).catch(function (err) {
      var m = String(err && err.message || "");
      wait.innerHTML = md(m === "slow-down" ? T("आपने कम समय में बहुत प्रश्न पूछे — कृपया थोड़ी देर बाद फिर पूछें।", "You've asked many questions in a short time — please try again a little later.")
        : m === "busy" ? T("अभी बहुत लोग पूछ रहे हैं — कृपया एक-दो मिनट बाद फिर पूछें।", "Many people are asking right now — please try again in a minute or two.")
          : m === "ai-off" ? T("AI सहायक अभी चालू हो रहा है — कृपया थोड़ी देर बाद पूछें। तब तक [मुफ़्त कुंडली](kundali-form.html) या [सभी टूल](jyotish-calculators.html) देखें।", "The AI helper is being switched on — please ask again a little later. Meanwhile see the [free kundali](kundali-form.html) or [all tools](jyotish-calculators.html).")
            : T("माफ़ कीजिए, अभी उत्तर नहीं मिल पाया। कृपया थोड़ी देर बाद फिर पूछें।", "Sorry, I couldn't get an answer just now. Please try again shortly."));
    }).then(function () { busy = false; sendBtn.disabled = false; log.scrollTop = log.scrollHeight; });
  }

  function useChart(o) {
    return chartReady().then(function () {
      S.chart = { sum: summary({ dob: o.dob, time: o.time || "12:00", lat: +o.lat, lng: +o.lng, place: o.place }) + (o.time ? "" : "\n(Birth time not given — 12:00 noon used, so the ascendant and houses may be wrong.)"), label: o.name || "", det: { name: o.name || "", dob: o.dob || "", time: o.time || "", place: o.place || "" } };
      if (lastUTC) S.chart.eng = { utc: new Date(lastUTC).toISOString(), lat: +o.lat, lng: +o.lng, noTime: !o.time };
      persist(); if (root && root.isConnected) chips();
    });
  }
  function chartForm() {
    var box = bubble("b", '<form class="jt-ai-card" novalidate><b>' + T("अपनी कुंडली जोड़ें", "Add your chart") + "</b>" +
      '<div class="row"><label>' + T("जन्म तिथि", "Date of birth") + '<input type="date" name="d" min="1900-01-01" max="2100-12-31" required></label><label>' + T("जन्म समय", "Time of birth") + '<input type="time" name="t"></label></div>' +
      '<label>' + T("जन्म स्थान", "Place of birth") + '<input name="p" autocomplete="off" placeholder="' + esc(T("शहर के 2–3 अक्षर, जैसे Luc", "2–3 letters of the city, e.g. Luc")) + '" role="combobox" aria-autocomplete="list" aria-expanded="false"></label><ul class="jt-ai-pl" role="listbox" hidden></ul>' +
      '<p class="jt-ai-err" role="alert"></p><div class="row"><button type="submit" class="jt-bot-send" style="margin:0">' + T("जोड़ें", "Add") + '</button><button type="button" data-x="1" class="jt-bot-back" style="margin:0">' + T("रहने दें", "Cancel") + "</button></div>" +
      "<small style=\"font-size:12px;color:#7A6656\">" + T("गणना आपके फ़ोन पर होती है। AI को केवल गणना का सार (लग्न, राशि, दशा…) जाता है — नाम या जन्म विवरण नहीं।", "It is worked out on your phone. Only the summary (ascendant, sign, dasha…) goes to the AI — not your name or birth details.") + "</small></form>");
    var f = box.querySelector("form"), inp = f.p, pl = f.querySelector(".jt-ai-pl"), err = f.querySelector(".jt-ai-err"), items = [];
    var ACC = window.JTACC && window.JTACC.signedIn() ? window.JTACC : null, saved = ACC ? ACC.charts() : [];
    if (saved.length) {
      var sv = document.createElement("div"); sv.className = "jt-ai-chips"; sv.style.margin = "4px 0 6px";
      sv.innerHTML = '<span style="font-size:13px;color:#7A6656;width:100%">' + T("आपकी सहेजी कुंडलियाँ:", "Your saved charts:") + "</span>" + saved.slice(0, 6).map(function (c, i) { return '<button type="button" data-sv="' + i + '">👤 ' + esc(c.name || c.dob) + "</button>"; }).join("");
      f.insertBefore(sv, f.children[1]);
      sv.addEventListener("click", function (e) { var b = e.target.closest("[data-sv]"); if (!b) return; useChart(saved[+b.dataset.sv]).then(done).catch(function () { err.textContent = T("गणना शुरू नहीं हो सकी — इंटरनेट जाँचकर फिर कोशिश करें।", "Couldn't start the calculation — check the connection and try again.");  }); });
    }
    if (ACC) { var lab = document.createElement("label"); lab.style.cssText = "display:flex;flex-direction:row;align-items:center;gap:6px;font-size:13.5px"; lab.innerHTML = '<input type="checkbox" name="sv" checked style="width:auto;min-height:0"> ' + T("मेरे खाते में सहेजें", "Save to my account"); f.insertBefore(lab, err); }
    var ready = chartReady();
    inp.addEventListener("input", function () {
      delete inp.dataset.lat; var q = inp.value.trim();
      ready.then(function () {
        items = q ? window.BirthChartCalculator.searchPlaces(q, 6) : [];
        pl.innerHTML = items.map(function (x, i) { return '<li role="option" data-i="' + i + '">' + esc(x.label) + "</li>"; }).join("");
        pl.hidden = !items.length; inp.setAttribute("aria-expanded", String(!!items.length));
      }).catch(function () { /* */ });
    });
    pl.addEventListener("mousedown", function (e) { var li = e.target.closest("li"); if (!li) return; e.preventDefault(); var x = items[+li.dataset.i]; inp.value = x.label; inp.dataset.lat = x.lat; inp.dataset.lng = x.lng; pl.hidden = true; });
    f.addEventListener("click", function (e) { if (e.target.dataset.x) { box.remove(); } });
    f.addEventListener("submit", function (e) {
      e.preventDefault(); err.textContent = "";
      if (!f.d.value) { err.textContent = T("जन्म तिथि भरें।", "Please enter the date of birth."); f.d.focus(); return; }
      if (!inp.dataset.lat) { err.textContent = T("जन्म स्थान सूची से चुनें।", "Please pick the place from the list."); inp.focus(); return; }
      var o = { dob: f.d.value, time: f.t.value, lat: +inp.dataset.lat, lng: +inp.dataset.lng, place: inp.value };
      if (ACC && f.sv && f.sv.checked) ACC.addChart({ name: T("मेरी कुंडली", "My chart"), rel: T("स्वयं", "Me"), dob: o.dob, time: o.time, place: o.place, lat: o.lat, lng: o.lng });
      useChart(o).then(done).catch(function () { err.textContent = T("गणना शुरू नहीं हो सकी — इंटरनेट जाँचकर फिर कोशिश करें।", "Couldn't start the calculation — check the connection and try again.");  });
    });
    function done() {
        box.remove(); chips();
        var addc = log.querySelector(".jt-ai-addc"); if (addc) addc.remove();
        if (pendingQ) { var pq = pendingQ; pendingQ = ""; bubble("b", md(T("✅ आपकी कुंडली जुड़ गई।", "✅ Your chart is added."))); return ask(pq); }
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

  window.JTAI = { mount: mount, reset: reset, useChart: useChart, ask: function (q) { if (root && root.isConnected) ask(q); }, floating: floating, _summary: summary, _md: md, _context: context };
})();
