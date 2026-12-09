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
  var WA = "919236491389";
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
  function panchangReady() { return need([astro, [function () { return window.JTP; }, "panchang-engine.js?v=4"]]); }
  function chartReady() {
    return need([astro, [function () { return window.BirthChartCalculator; }, "birth-chart-calculator.js?v=2"],
      [function () { return window.JTKP; }, "kp-engine.js?v=3"], [function () { return window.JTKPX; }, "kp-extra.js?v=3"], [function () { return window.JTCalc; }, "jt-calc.js?v=3"]]);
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
  function context(q) {
    var parts = ["Now (IST): " + new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "full", timeStyle: "short" })];
    if (S.chart) parts.push("VISITOR'S OWN CHART (Lahiri, worked out by our engine; they added it themselves):\n" + S.chart.sum);
    return panchangReady().then(function () {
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
  function summary(o) {
    var r = window.JTCalc.chart(o), c = r.c, X = r.X, P = r.P, now = new Date();
    var lag = c.cusps[1].sign, m = P.Moon, pada = Math.floor((((m.lon % (40 / 3)) + 40 / 3) % (40 / 3)) / (10 / 3)) + 1;
    var lines = ["Ascendant (lagna): " + RAS[lag - 1], "Moon sign (rashi): " + RAS[m.sign - 1] + "; birth nakshatra: " + NAK[m.nak - 1] + " pada " + pada, "Sun sign (sidereal): " + RAS[P.Sun.sign - 1]];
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
    ".jt-ai-log{display:flex;flex-direction:column;gap:8px;max-height:min(52vh,430px);overflow-y:auto;padding:2px 2px 4px;overscroll-behavior:contain}" +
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
    ".jt-aif-btn{position:fixed;right:16px;bottom:16px;z-index:9000;display:inline-flex;align-items:center;gap:8px;min-height:52px;padding:0 18px;border:0;border-radius:999px;background:#7A1F1F;color:#fff;font:700 16px Mukta,system-ui,sans-serif;box-shadow:0 8px 24px rgba(74,15,18,.3);cursor:pointer}" +
    ".jt-aif{position:fixed;right:16px;bottom:80px;z-index:9001;width:min(400px,calc(100vw - 24px));max-height:calc(100vh - 100px);display:flex;flex-direction:column;background:#fff;border:2px solid #B8892B;border-radius:18px;box-shadow:0 18px 50px rgba(43,24,16,.3);overflow:hidden}" +
    ".jt-aif-h{display:flex;align-items:center;gap:10px;padding:10px 12px;background:#7A1F1F;color:#fff}.jt-aif-h b{flex:1;font:700 16px Mukta,system-ui,sans-serif}.jt-aif-h button{width:40px;height:40px;border:0;border-radius:10px;background:rgba(255,255,255,.15);color:#fff;font-size:22px;cursor:pointer}" +
    ".jt-aif-b{padding:12px;overflow:auto}@media (max-width:480px){.jt-aif{right:8px;left:8px;width:auto;bottom:76px}}";
  var cssDone = false;
  function css() { if (cssDone) return; cssDone = true; var s = document.createElement("style"); s.textContent = CSS; document.head.appendChild(s); }

  var root = null, log = null, ta = null, sendBtn = null, busy = false, opts = {};
  function bubble(who, html) { var d = document.createElement("div"); d.className = "jt-ai-m " + (who === "u" ? "jt-ai-u" : "jt-ai-b"); d.innerHTML = html; log.appendChild(d); log.scrollTop = log.scrollHeight; return d; }
  function greet() {
    return md(T("नमस्ते 🙏 मैं ज्योतिष तर्क का AI सहायक हूँ। सेवाएँ, दाम, आज का पंचांग, आने वाले त्योहार, ज्योतिष के शब्द — कुछ भी पूछिए।" + (S.chart ? "\nआपकी कुंडली जुड़ी है — लग्न, राशि, दशा, मांगलिक या साढ़ेसाती भी पूछ सकते हैं।" : "\nअपनी कुंडली जोड़ें, तो उससे जुड़े आसान सवाल भी पूछ सकते हैं।"),
      "Namaste 🙏 I'm the Jyotish Tark AI helper. Ask about services, prices, today's panchang, upcoming festivals or any astrology term." + (S.chart ? "\nYour chart is added — you can also ask about your ascendant, Moon sign, dasha, Manglik or sade sati." : "\nAdd your chart and you can ask simple questions about it too.")));
  }
  function chips() {
    var c = root.querySelector(".jt-ai-chips"), wa = "https://wa.me/" + WA + "?text=" + encodeURIComponent(T("नमस्ते, jyotishtark.in से संपर्क कर रहा/रही हूँ।", "Hello, I found you on jyotishtark.in."));
    c.innerHTML = [
      '<button type="button" data-q="' + esc(T("आज का पंचांग बताइए", "What is today's panchang?")) + '">📅 ' + T("आज का पंचांग", "Today's panchang") + "</button>",
      '<button type="button" data-q="' + esc(T("अगले कुछ हफ़्तों के व्रत और त्योहार कौन से हैं?", "Which vrats and festivals are coming up?")) + '">🪔 ' + T("आने वाले त्योहार", "Upcoming festivals") + "</button>",
      '<button type="button" data-q="' + esc(T("मेरे लिए कौन सी रिपोर्ट या परामर्श ठीक रहेगा?", "Which report or consultation suits me?")) + '">📜 ' + T("कौन सी सेवा लूँ?", "Which service?") + "</button>",
      S.chart ? '<button type="button" data-k="drop">🗑 ' + T("कुंडली हटाएँ", "Remove my chart") + "</button>" : '<button type="button" data-k="chart">✨ ' + T("मेरी कुंडली जोड़ें", "Add my chart") + "</button>",
      (window.jtBotOpen && !EN ? '<button type="button" data-k="book">📞 ' + T("परामर्श बुक करें", "Book") + "</button>" : '<a href="' + esc(ROOT + "consultation.html") + '">📞 ' + T("परामर्श", "Consultation") + "</a>"),
      '<a href="' + esc(wa) + '" target="_blank" rel="noopener">💬 WhatsApp</a>'
    ].join("");
  }
  function mount(host, o) {
    css(); opts = o || {};
    host.innerHTML = (opts.back ? '<button type="button" class="jt-bot-back" data-ai="back">← ' + T("मुख्य मेनू", "Menu") + "</button>" : "") +
      '<div class="jt-ai"><div class="jt-ai-log" role="log" aria-live="polite"></div><div class="jt-ai-chips"></div>' +
      '<form class="jt-ai-f" novalidate><label class="sr-only" for="jtAiQ" style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)">' + T("आपका प्रश्न", "Your question") + '</label>' +
      '<textarea id="jtAiQ" rows="1" maxlength="700" placeholder="' + esc(T("अपना प्रश्न लिखें…", "Type your question…")) + '"></textarea><button type="submit" aria-label="' + esc(T("भेजें", "Send")) + '">➤</button></form>' +
      '<p class="jt-ai-note">' + T("AI सहायक से गलती हो सकती है — ज़रूरी फ़ैसलों के लिए ज्योतिषी से बात करें। सुधार के लिए प्रश्न सहेजे जाते हैं; नाम, फ़ोन या कोई निजी बात न लिखें।", "The AI helper can make mistakes — talk to the astrologer before important decisions. Questions are saved to improve answers; don't type your name, phone or anything private.") + "</p></div>";
    root = host.querySelector(".jt-ai"); log = root.querySelector(".jt-ai-log"); ta = root.querySelector("textarea"); sendBtn = root.querySelector(".jt-ai-f button");
    bubble("b", greet());
    S.hist.forEach(function (h) { bubble(h.r === "u" ? "u" : "b", h.r === "u" ? esc(h.t) : md(h.t)); });
    chips();
    root.querySelector(".jt-ai-f").addEventListener("submit", function (e) { e.preventDefault(); ask(ta.value); });
    ta.addEventListener("keydown", function (e) { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); ask(ta.value); } });
    ta.addEventListener("input", function () { ta.style.height = "auto"; ta.style.height = Math.min(ta.scrollHeight, 120) + "px"; });
    host.addEventListener("click", onClick);
    if (opts.q) ask(opts.q); else setTimeout(function () { try { ta.focus({ preventScroll: true }); } catch (e) { /* */ } }, 50);
  }
  function onClick(e) {
    var b = e.target.closest("[data-q],[data-k],[data-ai]"); if (!b) return;
    if (b.dataset.ai === "back") { e.currentTarget.removeEventListener("click", onClick); if (opts.back) opts.back(); return; }
    if (b.dataset.q) return ask(b.dataset.q);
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
      return fetch(API, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ action: "ai", q: q, hist: hist, ctx: ctx, lang: EN ? "en" : "hi", page: location.pathname.split("/").slice(-2).join("/"), sid: SID }) });
    }).then(function (r) { return r.json(); }).then(function (j) {
      if (!j || !j.ok) throw new Error((j && j.error) || "no answer");
      wait.innerHTML = md(j.text);
      S.hist.push({ r: "u", t: q }, { r: "a", t: j.text }); persist();
      try { if (window.gtag) window.gtag("event", "ai_question", { page_location: location.href }); } catch (e) { /* */ }
    }).catch(function (err) {
      var m = String(err && err.message || "");
      wait.innerHTML = md(m === "slow-down" ? T("आपने कम समय में बहुत प्रश्न पूछे — कृपया थोड़ी देर बाद पूछें, या [WhatsApp पर बात करें](https://wa.me/" + WA + ")।", "You've asked many questions in a short time — please try again a little later, or [chat on WhatsApp](https://wa.me/" + WA + ").")
        : m === "ai-off" ? T("AI सहायक अभी चालू नहीं है। तब तक [WhatsApp पर पूछें](https://wa.me/" + WA + ") या [सभी टूल देखें](jyotish-calculators.html)।", "The AI helper is not switched on yet. Meanwhile, [ask on WhatsApp](https://wa.me/" + WA + ") or [see all tools](jyotish-calculators.html).")
          : T("माफ़ कीजिए, अभी उत्तर नहीं मिल पाया। थोड़ी देर बाद फिर पूछें, या [WhatsApp पर पूछें](https://wa.me/" + WA + ")।", "Sorry, I couldn't get an answer just now. Please try again shortly, or [ask on WhatsApp](https://wa.me/" + WA + ")."));
    }).then(function () { busy = false; sendBtn.disabled = false; log.scrollTop = log.scrollHeight; });
  }

  function chartForm() {
    var box = bubble("b", '<form class="jt-ai-card" novalidate><b>' + T("अपनी कुंडली जोड़ें", "Add your chart") + "</b>" +
      '<div class="row"><label>' + T("जन्म तिथि", "Date of birth") + '<input type="date" name="d" min="1900-01-01" max="2100-12-31" required></label><label>' + T("जन्म समय", "Time of birth") + '<input type="time" name="t"></label></div>' +
      '<label>' + T("जन्म स्थान", "Place of birth") + '<input name="p" autocomplete="off" placeholder="' + esc(T("शहर के 2–3 अक्षर, जैसे Luc", "2–3 letters of the city, e.g. Luc")) + '" role="combobox" aria-autocomplete="list" aria-expanded="false"></label><ul class="jt-ai-pl" role="listbox" hidden></ul>' +
      '<p class="jt-ai-err" role="alert"></p><div class="row"><button type="submit" class="jt-bot-send" style="margin:0">' + T("जोड़ें", "Add") + '</button><button type="button" data-x="1" class="jt-bot-back" style="margin:0">' + T("रहने दें", "Cancel") + "</button></div>" +
      "<small style=\"font-size:12px;color:#7A6656\">" + T("गणना आपके फ़ोन पर होती है। AI को केवल गणना का सार (लग्न, राशि, दशा…) जाता है — नाम या जन्म विवरण नहीं।", "It is worked out on your phone. Only the summary (ascendant, sign, dasha…) goes to the AI — not your name or birth details.") + "</small></form>");
    var f = box.querySelector("form"), inp = f.p, pl = f.querySelector(".jt-ai-pl"), err = f.querySelector(".jt-ai-err"), items = [];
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
      var o = { dob: f.d.value, time: f.t.value || "12:00", lat: +inp.dataset.lat, lng: +inp.dataset.lng, place: inp.value };
      ready.then(function () {
        S.chart = { sum: summary(o) + (f.t.value ? "" : "\n(Birth time not given — 12:00 noon used, so the ascendant and houses may be wrong.)") }; persist();
        box.remove(); chips();
        bubble("b", md(T("✅ आपकी कुंडली जुड़ गई। अब पूछिए — जैसे “मेरा लग्न और राशि क्या है?” या “अभी कौन सी दशा चल रही है?”", "✅ Your chart is added. Now ask — e.g. “What are my ascendant and Moon sign?” or “Which dasha is running now?”")));
      }).catch(function () { err.textContent = T("गणना शुरू नहीं हो सकी — इंटरनेट जाँचकर फिर कोशिश करें।", "Couldn't start the calculation — check the connection and try again."); });
    });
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
    function open() { p.hidden = false; btn.setAttribute("aria-expanded", "true"); if (!mounted) { mounted = true; mount(body, {}); } else try { ta.focus(); } catch (e) { /* */ } }
    function close() { p.hidden = true; btn.setAttribute("aria-expanded", "false"); btn.focus(); }
    btn.addEventListener("click", function () { p.hidden ? open() : close(); });
    p.querySelector(".jt-aif-h button").addEventListener("click", close);
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !p.hidden) close(); });
  }

  window.JTAI = { mount: mount, floating: floating, _summary: summary, _md: md, _context: context };
})();
