/* Jyotish Tark — the short page (jt-saar.js) that opens just before the numerology report, with Acharya Ananya's AI summary.
   Everything comes from JT_NM.model(), the same numbers the report shows. The chat reads the same facts (window.JT_NUM_CTX).
   Rules: experts/num.txt and "NUMEROLOGY SUMMARY" in ai-prompt.txt. numerology-tools.js sends "jt:num-ready" on a new report. */
(function () {
  "use strict";
  var N = [1, 2, 3, 4, 5, 6, 7, 8, 9], PE = { 1: "Sun", 2: "Moon", 3: "Jupiter", 4: "Rahu", 5: "Mercury", 6: "Venus", 7: "Ketu", 8: "Saturn", 9: "Mars" }, last = "", kept = null;
  var plain = function (h) { return String(h == null ? "" : h).replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim(); };
  // in December the coming year is the useful one, so the page speaks of that
  function year(M) { var J = window.JT_NM, y = new Date().getMonth() === 11 ? M.Y + 1 : M.Y; return { y: y, n: J.root(M.p.d + M.p.mo + J.root(y)) || 9 }; }
  function facts(M) {
    var J = window.JT_NM, C = window.NM_CONTENT || {}, p = M.p, D = C.DEEP[p.mulank].en, L = [], en = function (x) { return x ? plain(x[1]) : ""; };
    var age = Math.floor((Date.now() - new Date(p.y, p.mo - 1, p.d)) / 31557600000), miss = N.filter(function (n) { return !M.cnt[n]; }), rep = N.filter(function (n) { return M.cnt[n] >= 2; });
    L.push("NUMEROLOGY REPORT (worked out by the website; use only these numbers):");
    L.push("Name: " + (M.name || "not given") + "; age " + age + "; born on day " + p.d);
    L.push("Birth number " + p.mulank + " (" + PE[p.mulank] + "): " + plain(D.nat) + " Outside: " + plain(D.out) + " Inside: " + plain(D.inn));
    L.push("Life path " + p.lp + (p.lp !== p.bhagyank ? " (also " + p.bhagyank + ")" : "") + " (" + PE[p.bhagyank] + "): " + en(C.LIFE2 && (C.LIFE2[p.lp] || C.LIFE2[p.bhagyank])));
    var a = J.rel(p.mulank, p.bhagyank), b = J.rel(p.bhagyank, p.mulank);
    L.push("Birth number and life path: " + (p.mulank === p.bhagyank ? "the same, so this number is very strong" : a === "e" || b === "e" ? "their planets are not friendly: an inner pull between nature and direction" : a === "f" && b === "f" ? "friendly: nature supports the direction" : "neutral"));
    if (M.nn) L.push("Name number " + M.nn.root + " (total " + M.nn.comp + (M.ncp ? ", \"" + M.ncp[1] + "\": " + M.ncp[4] : "") + "): " + (M.ok && !(M.ncp && M.ncp[2] === "care") ? "suits the birth number or life path; no change needed" : "not the best match" + (M.sugg.length ? "; spelling options worked out by the site: " + M.sugg.map(function (x) { return x.full + " = " + x.root; }).join(", ") : "")));
    else L.push("Name number: no name given");
    L.push("Work: " + plain(D.career) + " " + plain(D.work)); L.push("Money: " + plain(D.money)); if (age >= 18) L.push("Love and marriage: " + plain(D.love)); L.push("Family: " + plain(D.family));
    L.push("Weak spots and fixes: " + D.weak.map(function (w) { return plain(w[0]) + " → " + plain(w[1]); }).join("; "));
    L.push("Friendly numbers: " + J.LUCKY[p.mulank].join(", ") + ". Colours: " + J.COLORS[p.mulank][1] + ". Days: " + J.DAYS[p.mulank][1]);
    L.push("Lo Shu grid (birth digits, life path" + (p.d > 9 ? ", birth number" : "") + "): present " + N.filter(function (n) { return M.cnt[n]; }).map(function (n) { return n + (M.cnt[n] > 1 ? " ×" + M.cnt[n] : ""); }).join(", ") + "; missing " + (miss.join(", ") || "none") + (rep.length ? "; repeated " + rep.join(", ") : ""));
    var full = J.PLANES.filter(function (x) { return x[0].every(function (n) { return M.cnt[n]; }); }); L.push("Complete lines: " + (full.map(function (x) { return x[2]; }).join(", ") || "none"));
    miss.slice(0, 4).forEach(function (n) { var R = C.LS && C.LS[n]; if (R && R.en) L.push("Missing " + n + ": " + R.en.map(plain).join(" | ").slice(0, 420)); });
    var Y1 = year(M); L.push("THEME YEAR (use this one in the summary): " + Y1.y + " is personal year " + Y1.n + ": " + en(C.PY2 && C.PY2[Y1.n]));
    if (Y1.y !== M.Y) L.push(M.Y + ", now ending, was personal year " + M.py + ".");
    var ys = [], fr = J.LUCKY[p.mulank], UP = { 1: 3, 8: 3, 6: 2, 3: 2, 5: 2, 2: 1, 4: 0, 7: 0, 9: 0 }; for (var y = Y1.y; y < Y1.y + 6; y++) { var pn = J.root(p.d + p.mo + J.root(y)) || 9; ys.push({ y: y, n: pn, s: UP[pn] + (fr.indexOf(pn) >= 0 ? 1.5 : 0) }); }
    var pick = function (o) { var r = []; o.forEach(function (n) { ys.forEach(function (x) { if (x.n === n) r.push(x.y); }); }); return r.slice(0, 2).join(", then ") || "none stands out"; };
    L.push("YEARS TO COMPARE (personal year, theme; * = friendly to the birth number): " + ys.map(function (x) { return x.y + " = " + x.n + (fr.indexOf(x.n) >= 0 ? "*" : "") + " (" + J.PM[x.n][1] + ")"; }).join("; "));
    var best = ys.slice().sort(function (a, b) { return b.s - a.s || a.y - b.y; });
    L.push("BEST OF THESE YEARS: overall " + best[0].y + ", then " + best[1].y + "; slower, for groundwork " + best[5].y + " | work, money " + pick([8, 1, 3]) + " | new start, own business " + pick([1, 5, 8]) + " | job change, travel " + pick([5, 1]) + " | marriage, home, family " + pick([6, 2]) + " | study, research " + pick([7, 3, 4]) + " | finishing old matters " + pick([9]));
    L.push("Coming months (personal month; good dates): " + M.months.slice(0, 12).map(function (m) { return J.MON.en[m.m - 1] + " " + m.y + " = " + m.pm + " (" + m.lucky.join(", ") + ")"; }).join("; "));
    if (age < 18) L.push("This is a child or teenager: speak of nature, studies and habits only; nothing about marriage, love or earning.");
    return L.join("\n");
  }
  function show(M, lang, next) {
    var J = window.JT_NM, en = lang === "en", T = function (h, e) { return en ? e : h; }, p = M.p, F;
    try { F = facts(M); } catch (e) { console.warn("numerology summary:", e); return; }
    window.JT_NUM_CTX = F; try { sessionStorage.setItem("jt-num-ctx", F); } catch (e) { /* */ }
    if (!window.JTSaar) return;
    var age = (Date.now() - new Date(p.y, p.mo - 1, p.d)) / 31557600000, minor = age < 18;
    J.withLang(en ? "en" : "hi", function () {
      var cards = [{ i: "🌟", t: T("मूलांक (स्वभाव)", "Birth number"), v: p.mulank + " · " + J.pl(p.mulank) }, { i: "🧭", t: T("भाग्यांक (दिशा)", "Life path"), v: p.lp + " · " + J.pl(p.bhagyank) }];
      if (M.nn) cards.push({ i: "✍️", t: T("नामांक (नाम)", "Name number"), v: M.nn.root + " · " + J.pl(M.nn.root) });
      cards.push({ i: "📅", t: T(year(M).y + " का विषय", "Theme of " + year(M).y), v: J.PM[year(M).n][en ? 1 : 0] });
      var S = {
        lang: en ? "en" : "hi", persona: "num", ev: "numerology", cards: cards, next: next,
        h1: M.name ? M.name + T(" जी, आपके अंकों का सार", ", your numbers in short") : T("आपके अंकों का सार", "Your numbers in short"),
        sub: T("पहले काम की बातें पढ़ लीजिए, पूरी रिपोर्ट नीचे के बटन से खुलेगी।", "Read the main points first. The full report opens from the button below."), now: "",
        askT: T("आचार्या अनन्या से पूछिए", "Ask Acharya Ananya"), btn: T("पूरी रिपोर्ट देखें", "See my full report"),
        qs: minor ? [T("पढ़ाई में मेरी ताकत क्या है?", "What is my strength in studies?"), T("मुझे कौन-सी आदत बनानी चाहिए?", "Which habit should I build?")]
          : [T("मेरे लिए कौन-सा काम सबसे अच्छा है?", "Which work suits me best?"), M.nn ? T("क्या मुझे नाम की स्पेलिंग बदलनी चाहिए?", "Should I change my name's spelling?") : T("मेरी सबसे बड़ी कमज़ोरी क्या है?", "What is my biggest weakness?"), T("साल " + year(M).y + " मेरे लिए किस काम का है?", "What is " + year(M).y + " good for?")],
        ai: { mode: "numsum", persona: "num", ctx: "READING LANGUAGE: " + (en ? "English" : document.documentElement.lang === "bn" ? "Bengali in Bengali script, simple everyday words" : "Hindi in Devanagari, simple everyday words") + "\n" + F,
          title: T("🔢 आचार्या अनन्या का सार", "🔢 Acharya Ananya’s summary"), load: T("आपके अंक पढ़े जा रहे हैं…", "Reading your numbers…"),
          note: T("यह सार AI ने आपकी अंक गणना से लिखा है। यह सोचने में मदद के लिए है, भविष्यवाणी नहीं।", "AI wrote this summary from your numbers. It is meant for reflection, not prediction."), q: "Write the short summary of this numerology report." }
      };
      // on the numerology page the summary and the questions stand inside the result
      var host = document.querySelector("#nmMainOut [data-numai]");
      if (!host || !window.JTAIL) { window.JTSaar.show(S); return; }
      host.innerHTML = '<div data-ai></div><div class="kn-s"><h2></h2><div class="kn-q"></div></div>'; host.querySelector("h2").textContent = S.askT;
      S.qs.concat([""]).forEach(function (q) {
        var b = document.createElement("button"); b.type = "button"; b.className = "jh-btn"; b.textContent = q || T("अपना सवाल लिखना है", "Write my own question");
        b.insertAdjacentHTML("beforeend", '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>');
        b.onclick = function () { var n = 0; try { if (window.gtag) window.gtag("event", "numerology_summary_ask"); } catch (e) { /* */ } (function go() { if (window.JT_ASK) { window.JT_AI_PERSONA = S.persona; window.JT_ASK(q); } else if (n++ < 40) setTimeout(go, 150); })(); };
        host.querySelector(".kn-q").appendChild(b);
      });
      try { if (window.gtag) window.gtag("event", "numerology_summary"); } catch (e) { /* */ }
      window.JTAIL.block(host.querySelector("[data-ai]"), Object.assign({ lang: S.lang, type: false }, S.ai, { title: S.ai.title.replace(/^[^\u0900-\u097FA-Za-z]+/, "") })); kept = host;
    });
  }
  document.addEventListener("jt:num-ready", function (e) {
    try { var d = e.detail || {}, key = [d.M.dob, d.M.name].join("|"); if (key === last) { var h = document.querySelector("#nmMainOut [data-numai]"); if (h && kept && h !== kept) h.replaceWith(kept); return; } last = key; kept = null; show(d.M, d.lang, d.next); } catch (x) { console.warn("numerology summary:", x); }
  });
  window.JTNumAI = { facts: facts, show: show };
})();
