/* Jyotish Tark — the page that opens just before a KP chart or report: four verdicts, Acharya Vedant's short summary,
   questions that open the chat, and "see the full report". The verdicts use the same rules as kp-report.js (judge, adPeriods),
   so the summary and the ₹99 report never disagree. JTKPAI.facts(o) is also what the KP expert reads in the chat.
   Rules: experts/kp.txt and "KP SUMMARY" in ai-prompt.txt. */
(function () {
  "use strict";
  var HP = { Sun: "सूर्य", Moon: "चंद्र", Mars: "मंगल", Mercury: "बुध", Jupiter: "गुरु", Venus: "शुक्र", Saturn: "शनि", Rahu: "राहु", Ketu: "केतु" };
  var MH = ["जनवरी", "फ़रवरी", "मार्च", "अप्रैल", "मई", "जून", "जुलाई", "अगस्त", "सितंबर", "अक्टूबर", "नवंबर", "दिसंबर"], ME = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  var YR = 365.25 * 864e5;
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var inter = function (a, b) { return a.filter(function (x) { return b.indexOf(x) >= 0; }); };
  // cusp, helping houses, opposing houses (as in kp-report.js)
  var AREA = {
    marriage: [7, [2, 7, 11], [1, 6, 10], "विवाह", "Marriage", "💍"], love: [5, [5, 7, 11], [1, 6, 10], "प्रेम", "Love", "💗"], children: [5, [2, 5, 11], [1, 4, 10], "संतान", "Children", "👶"],
    work: [10, [2, 6, 10, 11], [5, 8, 12], "करियर", "Career", "💼"], money: [2, [2, 6, 11], [5, 8, 12], "धन", "Money", "💰"], home: [4, [4, 11, 12], [3, 5], "घर-संपत्ति", "Home, property", "🏠"],
    study: [4, [4, 9, 11], [3, 8, 12], "शिक्षा", "Studies", "🎓"], abroad: [12, [3, 9, 12], [4], "विदेश", "Abroad", "✈️"]
  };
  var WORD = { good: ["प्रबल वादा", "Strong promise"], mixed: ["वादा है, कुछ बाधा के साथ", "Promised, with some obstacles"], mid: ["सामान्य", "Moderate"], weak: ["अधिक प्रयास आवश्यक", "Needs more effort"] };
  function read(o) {
    var K = window.JTKP, c = K.compute({ dob: o.dob, time: o.time, lat: +o.lat, lng: +o.lng, place: o.place }), L = K.compute({ dob: o.dob, time: o.time, lat: +o.lat, lng: +o.lng, place: o.place, ayanamsa: "lahiri" });
    var now = new Date(), age = (now - c.birthUTC) / YR, R = { c: c, age: age, now: K.currentDasha(L.dasha, now), a: {} };
    var birth = +c.birthUTC, at = function (n) { return Math.max(+now, birth + n * YR); }, by = function (n) { return birth + n * YR; }, occ = function (h) { return K.PL.filter(function (p) { return c.planets[p].house === h; }); };
    var in7 = occ(7), in4 = occ(4), c7 = c.cusps[7], c10 = c.cusps[10], c4 = c.cusps[4], own5 = c.cusps[5].signLord;
    // windows, extra weights and cut-offs exactly as in kp-report.js, so both name the same periods
    var WIN = {
      marriage: [at(21), Math.max(by(38), +now + 8 * YR), 2.5, function (a) { return a === c7.star || a === c7.sub ? 1.5 : in7.indexOf(a) >= 0 || a === "Venus" ? 1 : a === c7.signLord ? 0.5 : 0; }],
      love: [at(18), +now + 10 * YR, 1.5], children: [at(24), Math.max(by(42), +now), -0.5, function (a) { return a === own5 || a === "Jupiter" ? 1 : 0; }],
      work: [at(18), Math.min(at(18) + 20 * YR, by(62)), 2, function (a) { return a === c10.sub || a === c10.star ? 1 : 0; }], money: [at(18), at(18) + 25 * YR, 1.25],
      home: [at(22), at(22) + 20 * YR, 2, function (a) { return in4.indexOf(a) >= 0 || a === c4.sub ? 1 : 0; }], study: [at(14), Math.min(+now + 12 * YR, by(35)), 1.5], abroad: [at(16), at(16) + 20 * YR, 1.5]
    };
    function periods(k, A) {
      var w = WIN[k], bonus = w[3] || function () { return 0; }, pos = k === "study" ? [6, 11, 9, 10] : A[1], neg = k === "study" ? [8, 12] : A[2], out = [];
      if (w[1] <= w[0]) return out;
      L.dasha.md.forEach(function (m) { m.ad.forEach(function (a) {
        if (+a.end < w[0] || +a.start > w[1]) return;
        var x = inter(c.sig[a.lord].all, pos).length, y = inter(c.sig[a.lord].viaStar, pos).length, z = inter(c.sig[m.lord].all, pos).length, n = inter(c.sig[a.lord].viaStar, neg).length, st = Math.max(+a.start, w[0]), mb = bonus(m.lord);
        if (!x || +a.end - st < 0.4 * YR) return;
        out.push({ m: m.lord, a: a.lord, s: new Date(st), e: a.end, sc: x + y + z * 0.5 + (z || mb > 0 ? 0 : -0.75) - n * 0.75 + bonus(a.lord) + mb * 0.5 });
      }); });
      var early = function (p, q) { return p.s - q.s; }, ok = out.filter(function (p) { return p.sc >= w[2]; }).sort(early).slice(0, 2);
      return ok.length ? ok : out.sort(function (p, q) { return q.sc - p.sc || p.s - q.s; }).slice(0, 2).sort(early);
    }
    Object.keys(AREA).forEach(function (k) {
      var A = AREA[k], s = c.sig[c.cusps[A[0]].sub], p = inter(s.viaStar, A[1]), n = inter(s.viaStar, A[2]), lv = p.length && !n.length ? "good" : p.length ? "mixed" : inter(s.all, A[1]).length ? "mid" : "weak";
      if (lv === "weak" && inter(c.sig[c.cusps[A[0]].star].all, A[1]).length) lv = "mid";
      R.a[k] = { lv: lv, sub: c.cusps[A[0]].sub, via: s.viaStar, self: s.self, per: periods(k, A) };
    });
    return R;
  }
  function facts(o, R) {
    var c = R.c, P = window.JTKP.PL, my = function (d) { d = new Date(+d + 330 * 6e4); return ME[d.getUTCMonth()].slice(0, 3) + " " + d.getUTCFullYear(); };
    var rp = window.JTKP.rulingPlanets(new Date(), +o.lat, +o.lng), minor = R.age < 18;
    var L = ["KP CHART (worked out by the website: Krishnamurti ayanamsa, Placidus cusps, Vimshottari dasha). Use only this; never add Parashari or whole-sign readings.",
      "Name: " + (o.name || "not given") + "; age " + Math.floor(R.age) + "; gender " + (o.gender || "not given") + "; marital status " + (minor ? "a minor" : o.status || o.marital || "not given"),
      "Planets (house; star lord; sub lord; houses signified through star | by itself): " + P.map(function (p) { var x = c.planets[p]; return p + " (" + x.house + "; " + x.star + "; " + x.sub + "; " + c.sig[p].viaStar.join(",") + " | " + c.sig[p].self.join(",") + ")"; }).join("; "),
      "Cusps (sign lord, star lord, sub lord): " + [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(function (h) { var x = c.cusps[h]; return h + ": " + x.signLord + ", " + x.star + ", " + x.sub; }).join("; ")];
    Object.keys(AREA).forEach(function (k) {
      if (minor && /^(marriage|love|children)$/.test(k)) return;
      var A = AREA[k], r = R.a[k];
      L.push("VERDICT " + A[4] + ": " + WORD[r.lv][1] + " — cusp " + A[0] + " sub lord " + r.sub + " signifies through star " + r.via.join(",") + ", itself " + r.self.join(",") + " (helping " + A[1].join(",") + "; opposing " + A[2].join(",") + "). Best periods ahead: " + (r.per.length ? r.per.map(function (x) { return x.m + "–" + x.a + " " + my(x.s) + " to " + my(x.e); }).join("; ") : "none stands out"));
    });
    if (R.now) L.push("Running now: " + R.now.md.lord + " mahadasha (to " + my(R.now.md.end) + "), " + R.now.ad.lord + " antardasha (to " + my(R.now.ad.end) + "), " + R.now.pd.lord + " pratyantar (to " + my(R.now.pd.end) + ")");
    L.push("Ruling planets at this moment: day " + rp.day + "; Moon sign " + rp.moonSign + ", star " + rp.moonStar + "; ascendant sign " + rp.lagnaSign + ", star " + rp.lagnaStar);
    if (!minor && (o.status || o.marital) === "married") L.push("The person is married: read the Marriage verdict as harmony at home, never as a coming marriage; do not bring up children unless asked.");
    if (minor) L.push("This is a child or teenager: speak of studies, nature and support from the family only; nothing about marriage, love or children.");
    return L.join("\n");
  }
  var CSS = ".kps{position:fixed;inset:0;z-index:8990;overflow:auto;background-color:#FBF6EC;color:#2B1810;font-family:Mukta,system-ui,sans-serif;-webkit-overflow-scrolling:touch}.kps-w{max-width:640px;margin:0 auto;padding:18px 16px 120px}.kps h1{margin:0;font:400 27px/1.3 'Tiro Devanagari Hindi',serif;color:#7A1F1F}.kps-s{margin:4px 0 16px;font-size:16.5px;color:#5B463A}" +
    ".kps-g{display:grid;grid-template-columns:1fr 1fr;gap:10px}.kps-c{padding:12px 14px;border:1.5px solid #E8DCC4;border-radius:14px;background-color:#fff}.kps-c b{display:block;font-size:17.5px}.kps-c span{display:block;margin-top:2px;font-size:16px;font-weight:700;line-height:1.35}.kps-good{color:#166534}.kps-mixed{color:#92400E}.kps-mid{color:#5B463A}.kps-weak{color:#9A3412}" +
    ".kps-n{margin:14px 0 0;padding:12px 14px;border-radius:14px;background-color:#FFF4D6;font-size:16.5px;line-height:1.5}.kps-q{display:flex;flex-wrap:wrap;gap:8px;margin:4px 0 0}.kps-q button{min-height:46px;padding:8px 14px;border:1.5px solid #0F766E;border-radius:14px;background-color:#fff;color:#0F5E58;font:600 16px/1.35 Mukta,system-ui,sans-serif;text-align:left;cursor:pointer}.kps h2{margin:20px 0 10px;font:700 19px/1.35 Mukta,system-ui,sans-serif;color:#7A1F1F}" +
    ".kps-f{position:fixed;left:0;right:0;bottom:0;padding:12px 16px calc(12px + env(safe-area-inset-bottom));background-color:#FBF6EC;border-top:1px solid #E8DCC4}.kps-f button{display:block;width:100%;max-width:608px;min-height:54px;margin:0 auto;border:0;border-radius:14px;background-color:#7A1F1F;color:#fff;font:700 19px/1.3 Mukta,system-ui,sans-serif;cursor:pointer}.kps button:focus-visible{outline:3px solid #B8892B;outline-offset:2px}";
  // o = form details, paid, next() = open the chart / report
  function show(o, paid, next) {
    var en = o.lang === "en", T = function (h, e) { return en ? e : h; }, R, F;
    try { R = read(o); F = facts(o, R); } catch (e) { return next(); }     // the report must open whatever happens here
    if (!document.getElementById("kpsCss")) { var st = document.createElement("style"); st.id = "kpsCss"; st.textContent = CSS; document.head.appendChild(st); }
    window.JT_KP_CTX = F; try { sessionStorage.setItem("jt-kp-ctx", F); } catch (e) { /* */ }
    var minor = R.age < 18, married = (o.status || o.marital) === "married";
    var keys = minor ? ["study", "work", "abroad", "home"] : R.age < 23 && !married ? ["study", "work", "marriage", "money"] : married ? ["work", "money", "home", "abroad"] : ["marriage", "work", "money", "home"];
    var pn = function (p) { return en ? p : HP[p]; }, my = function (d) { d = new Date(+d + 330 * 6e4); return (en ? ME : MH)[d.getUTCMonth()] + " " + d.getUTCFullYear(); };
    var Q = minor ? [T("मुझे पढ़ाई में किस विषय पर ध्यान देना चाहिए?", "Which subjects should I focus on?"), T("मेरे लिए कौन-सा करियर ठीक रहेगा?", "Which career would suit me?")]
      : married ? [T("मेरे काम में तरक्की कब होगी?", "When will I grow in my work?"), T("पैसा कब टिकेगा?", "When will my savings grow?"), T("अपना घर कब होगा?", "When will I have my own home?")]
        : [T("मेरी शादी का सबसे अच्छा समय कब है?", "When is my best time for marriage?"), T("मेरी नौकरी कब लगेगी?", "When will I get a job?"), T("पैसा कब सुधरेगा?", "When will my finances improve?")];
    var v = document.createElement("div"); v.className = "kps"; v.setAttribute("role", "dialog"); v.setAttribute("aria-modal", "true"); v.setAttribute("aria-label", T("KP सारांश", "KP summary"));
    v.innerHTML = '<div class="kps-w"><h1>' + (o.name ? esc(o.name) + T(" जी, आपकी KP कुंडली का सार", ", your KP chart in short") : T("आपकी KP कुंडली का सार", "Your KP chart in short")) + '</h1><p class="kps-s">' + T("पहले काम की बातें पढ़ लीजिए, पूरी कुंडली नीचे के बटन से खुलेगी।", "Read the main points first. The full chart opens from the button below.") + "</p>" +
      '<div class="kps-g">' + keys.map(function (k) { var A = AREA[k], r = R.a[k]; return '<div class="kps-c"><b>' + A[5] + " " + (en ? A[4] : A[3]) + '</b><span class="kps-' + r.lv + '">' + WORD[r.lv][en ? 1 : 0] + "</span></div>"; }).join("") + "</div>" +
      (R.now ? '<p class="kps-n">⏳ ' + T("अभी <b>" + pn(R.now.md.lord) + "</b> की महादशा में <b>" + pn(R.now.ad.lord) + "</b> की अंतर्दशा चल रही है, " + my(R.now.ad.end) + " तक।", "You are in the <b>" + R.now.md.lord + "</b> mahadasha and <b>" + R.now.ad.lord + "</b> antardasha, until " + my(R.now.ad.end) + ".") + "</p>" : "") +
      '<div data-ai></div><h2>' + T("आचार्य वेदांत से पूछिए", "Ask Acharya Vedant") + '</h2><div class="kps-q">' + Q.map(function (q) { return '<button type="button" data-kq="' + esc(q) + '">' + esc(q) + "</button>"; }).join("") + '<button type="button" data-kq="">' + T("अपना सवाल लिखूँ", "Write my own question") + "</button></div></div>" +
      '<div class="kps-f"><button type="button" data-next>' + (paid ? T("पूरी रिपोर्ट खोलें", "Open the full report") : T("मेरी KP कुंडली खोलें", "Open my KP chart")) + "</button></div>";
    document.body.appendChild(v); document.documentElement.classList.add("jtx-on");
    var ga = function (n, p) { try { if (window.gtag) window.gtag("event", n, p || {}); } catch (e) { /* */ } };
    ga("kp_summary", { paid: paid ? 1 : 0 });
    v.addEventListener("click", function (e) {
      if (e.target.closest("[data-next]")) { v.remove(); ga("kp_summary_next"); return next(); }
      var b = e.target.closest("[data-kq]"); if (!b) return; var n = 0; ga("kp_summary_ask");
      (function go() { if (window.JT_ASK) { window.JT_AI_PERSONA = "kp"; window.JT_ASK(b.dataset.kq); } else if (n++ < 40) setTimeout(go, 150); })();
    });
    if (window.JTAIL) window.JTAIL.block(v.querySelector("[data-ai]"), { mode: "kpsum", persona: "kp", lang: en ? "en" : "hi", type: true, ctx: "READING LANGUAGE: " + (en ? "English" : "Hindi in Devanagari, simple everyday words") + "\n" + F.replace(/^Ruling planets[^\n]*\n?/m, ""), title: T("🎯 आचार्य वेदांत का सार", "🎯 Acharya Vedant’s summary"), load: T("आपकी कुंडली पढ़ी जा रही है…", "Reading your chart…"), note: T("यह सार AI ने ऊपर की KP गणना से लिखा है। यह मार्गदर्शन है, गारंटी नहीं।", "AI wrote this summary from the KP calculation. It is guidance, not a guarantee."), q: "Write the short summary of this KP chart. Areas shown above: " + keys.map(function (k) { return AREA[k][4]; }).join(", ") + "." });
    v.querySelector("[data-next]").focus({ preventScroll: true });
  }
  window.JTKPAI = { show: show, read: read, facts: facts };
})();
