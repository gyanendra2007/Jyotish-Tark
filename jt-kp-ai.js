/* Jyotish Tark — the page that opens just before a KP chart or report: four verdicts, Acharya Vedant's short summary,
   questions that open the chat, and "see the full report". The verdicts use the same rules as kp-report.js (judge, adPeriods),
   so the summary and the ₹99 report never disagree. JTKPAI.facts(o) is also what the KP expert reads in the chat.
   Rules: experts/kp.txt and "KP SUMMARY" in ai-prompt.txt. */
(function () {
  "use strict";
  var HP = { Sun: "सूर्य", Moon: "चंद्र", Mars: "मंगल", Mercury: "बुध", Jupiter: "गुरु", Venus: "शुक्र", Saturn: "शनि", Rahu: "राहु", Ketu: "केतु" };
  var MH = ["जनवरी", "फ़रवरी", "मार्च", "अप्रैल", "मई", "जून", "जुलाई", "अगस्त", "सितंबर", "अक्टूबर", "नवंबर", "दिसंबर"], ME = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  var YR = 365.25 * 864e5;
  var BN = document.documentElement.lang === "bn";   // Bengali page: facts go to the model in English, the answer is asked in Bengali
  var BP = { Sun: "সূর্য", Moon: "চন্দ্র", Mars: "মঙ্গল", Mercury: "বুধ", Jupiter: "বৃহস্পতি", Venus: "শুক্র", Saturn: "শনি", Rahu: "রাহু", Ketu: "কেতু" };
  var RL = function (en) { return "READING LANGUAGE: " + (BN ? "Bengali in Bengali script, simple everyday words, headings included" : en ? "English" : "Hindi in Devanagari, simple everyday words") + "\n"; };
  var inter = function (a, b) { return a.filter(function (x) { return b.indexOf(x) >= 0; }); };
  // cusp, helping houses, opposing houses (as in kp-report.js)
  var AREA = {
    marriage: [7, [2, 7, 11], [1, 6, 10], "विवाह", "Marriage", "💍"], love: [5, [5, 7, 11], [1, 6, 10], "प्रेम", "Love", "💗"], children: [5, [2, 5, 11], [1, 4, 10], "संतान", "Children", "👶"],
    work: [10, [2, 6, 10, 11], [5, 8, 12], "करियर", "Career", "💼"], money: [2, [2, 6, 11], [5, 8, 12], "धन", "Money", "💰"], home: [4, [4, 11, 12], [3, 5], "घर-संपत्ति", "Home, property", "🏠"],
    study: [4, [4, 9, 11], [3, 8, 12], "शिक्षा", "Studies", "🎓"], abroad: [12, [3, 9, 12], [4], "विदेश", "Abroad", "✈️"]
  };
  var WORD = { good: ["वादा है", "Promised"], mixed: ["वादा है, कुछ बाधा के साथ", "Promised, with some obstacles"], mid: ["सामान्य", "Moderate"], weak: ["अधिक प्रयास आवश्यक", "Needs more effort"] };
  function level(c, A) {
    var s = c.sig[c.cusps[A[0]].sub], p = inter(s.viaStar, A[1]), n = inter(s.viaStar, A[2]), lv = p.length && !n.length ? "good" : p.length ? "mixed" : inter(s.all, A[1]).length ? "mid" : "weak";
    if (lv === "weak" && inter(c.sig[c.cusps[A[0]].star].all, A[1]).length) lv = "mid";
    return { lv: lv, sub: c.cusps[A[0]].sub, via: s.viaStar, self: s.self, all: s.all };
  }
  var yes = function (lv) { return lv === "good" || lv === "mixed"; };
  // the sharpest weeks inside the good antardashas: the pratyantars whose lords carry THIS matter's houses best
  function fine(c, ads, pos, neg, from, to, max) {
    var out = [];
    ads.forEach(function (d) { d.pd.forEach(function (p) {
      var s = Math.max(+p.start, from), e = Math.min(+p.end, to); if (e - s < 12 * 864e5) return;
      var g = c.sig[p.lord], sub = c.sig[c.planets[p.lord].sub].all;
      var sc = inter(g.viaStar, pos).length * 2 + inter(g.self, pos).length - inter(g.viaStar, neg).length * 1.5 - inter(g.self, neg).length * 0.5 + (inter(sub, pos).length - inter(sub, neg).length) * 0.5;
      if (inter(g.all, pos).length) out.push({ p: p.lord, a: d.lord, s: new Date(s), e: new Date(e), sc: sc });
    }); });
    return out.sort(function (x, y) { return y.sc - x.sc || x.s - y.s; }).slice(0, max).sort(function (x, y) { return x.s - y.s; });
  }
  function read(o) {
    var K = window.JTKP, mk = function (dm) { return K.compute({ dob: o.dob, time: o.time, lat: +o.lat, lng: +o.lng, place: o.place, tzMins: o.tzMins, shiftMin: dm }); }, c = mk(0), L = c;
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
    var fruit = function (p, pos, neg) { var s = c.sig[c.planets[p].sub].all, d = inter(s, pos).length - inter(s, neg).length; return d > 0 ? 1 : d < 0 ? -1 : 0; };
    function periods(k, A) {
      var w = WIN[k], bonus = w[3] || function () { return 0; }, pos = k === "study" ? [6, 11, 9, 10] : A[1], neg = k === "study" ? [8, 12] : A[2], out = [];
      if (w[1] <= w[0]) return out;
      L.dasha.md.forEach(function (m) { m.ad.forEach(function (a) {
        if (+a.end < w[0] || +a.start > w[1]) return;
        var x = inter(c.sig[a.lord].all, pos).length, y = inter(c.sig[a.lord].viaStar, pos).length, z = inter(c.sig[m.lord].all, pos).length, n = inter(c.sig[a.lord].viaStar, neg).length, st = Math.max(+a.start, w[0]), mb = bonus(m.lord);
        if (!x || +a.end - st < 0.4 * YR) return;
        out.push({ m: m.lord, a: a.lord, s: new Date(st), e: a.end, sc: x + y + z * 0.5 + (z || mb > 0 ? 0 : -0.75) - n * 0.75 + bonus(a.lord) + mb * 0.5 + fruit(a.lord, pos, neg) + fruit(m.lord, pos, neg) * 0.5 });
      }); });
      var early = function (p, q) { return p.s - q.s; }, ok = out.filter(function (p) { return p.sc >= w[2]; }).sort(early).slice(0, 2);
      return ok.length ? ok : out.sort(function (p, q) { return q.sc - p.sc || p.s - q.s; }).slice(0, 2).sort(early);
    }
    // a cusp's sub lord moves on every few minutes: the same verdicts for a birth 2, 4 and 8 minutes earlier and later
    var near = {}; [2, 4, 8].forEach(function (m) { near[m] = [mk(-m), mk(m)]; });
    Object.keys(AREA).forEach(function (k) {
      var A = AREA[k], r = level(c, A); r.firm = 0;
      [2, 4, 8].every(function (m) { var same = near[m].every(function (x) { return yes(level(x, A).lv) === yes(r.lv); }); if (same) r.firm = m; return same; });
      r.per = periods(k, A);
      var pos = k === "study" ? [6, 11, 9, 10] : A[1], neg = k === "study" ? [8, 12] : A[2], ads = [];
      r.per.forEach(function (p) { L.dasha.md.forEach(function (m) { if (m.lord === p.m) m.ad.forEach(function (a) { if (a.lord === p.a && Math.abs(a.end - p.e) < 1000) ads.push(a); }); }); });
      r.fine = r.per.length ? fine(c, ads, pos, neg, +r.per[0].s, Infinity, 2) : [];
      R.a[k] = r;
    });
    // an antardasha that serves three matters or more is a good time in general, not "the time" of any one of them
    var cnt = {}; Object.keys(R.a).forEach(function (k) { R.a[k].per.forEach(function (p) { var id = p.m + "–" + p.a; cnt[id] = (cnt[id] || 0) + 1; }); });
    R.general = Object.keys(cnt).filter(function (x) { return cnt[x] >= 3; });
    R.loose = Object.keys(R.a).filter(function (k) { return R.a[k].firm < 4; }).length; R.count = Object.keys(R.a).length;
    return R;
  }
  var list = function (a, en) { return a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + (en ? " and " : " और ") + a[a.length - 1]; };
  // the reason, ready to copy: the model used to mix up whose houses are whose
  function reason(c, k, A, r, en) {
    var h = inter(r.via, A[1]), b = inter(r.via, A[2]), st = c.planets[r.sub].star, P = function (p) { return en ? p : HP[p]; };
    if (en) return "The sub lord of cusp " + A[0] + " is " + r.sub + "; through its star lord " + st + " it signifies houses " + list(r.via, 1) + (h.length ? "; of these " + list(h, 1) + (h.length > 1 ? " help" : " helps") + (b.length ? " and " + list(b, 1) + (b.length > 1 ? " oppose" : " opposes") : "") : "; none of these helps directly");
    return ["", "पहले", "दूसरे", "तीसरे", "चौथे", "पाँचवें", "छठे", "सातवें", "आठवें", "नौवें", "दसवें", "ग्यारहवें", "बारहवें"][A[0]] + " भाव के उप-स्वामी " + P(r.sub) + " हैं; अपने नक्षत्र स्वामी " + P(st) + " के ज़रिए वे भाव " + list(r.via) + " से जुड़े हैं" + (h.length ? "; इनमें " + list(h) + (h.length > 1 ? " मदद करते हैं" : " मदद करता है") + (b.length ? " और " + list(b) + (b.length > 1 ? " रुकावट देते हैं" : " रुकावट देता है") : "") : "; इनमें से कोई सीधी मदद नहीं करता");
  }
  function firmText(r, en) { return r.firm >= 8 ? (en ? "holds even if the birth time is 8 minutes off" : "जन्म समय 8 मिनट इधर-उधर हो, तब भी यही") : r.firm >= 4 ? (en ? "holds if the birth time is right to 4 minutes" : "समय 4 मिनट तक सही हो तो यही") : r.firm >= 2 ? (en ? "changes if the time is 4 minutes off" : "समय 4 मिनट बदले तो बदलता है") : (en ? "changes even with 2 minutes" : "समय 2 मिनट बदले तो भी बदलता है"); }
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
      var help = inter(r.via, A[1]).length, en = o.lang === "en" || BN;
      L.push("VERDICT " + A[4] + ": " + WORD[r.lv][1] + (yes(r.lv) && help === 1 ? " (only ONE of its helping houses: say 'a sign', never 'strong')" : "") + ". REASON (copy it, these are the only house numbers you may give for this matter): " + reason(c, k, A, r, en) +
        ". FIRMNESS: " + firmText(r, en) + ". Good antardashas ahead: " + (r.per.length ? r.per.map(function (x) { return x.m + "–" + x.a + " " + my(x.s) + " to " + my(x.e) + (R.general.indexOf(x.m + "–" + x.a) >= 0 ? " (a good period for many matters, not special to this one)" : ""); }).join("; ") : "none stands out") +
        (r.fine.length ? ". OWN TIME OF THIS MATTER inside them (give this one): " + r.fine.map(function (x) { return x.p + " pratyantar " + my(x.s) + " to " + my(x.e); }).join("; ") : ""));
    });
    if (R.now) L.push("Running now: " + R.now.md.lord + " mahadasha (to " + my(R.now.md.end) + "), " + R.now.ad.lord + " antardasha (to " + my(R.now.ad.end) + "), " + R.now.pd.lord + " pratyantar (to " + my(R.now.pd.end) + ")");
    L.push("Ruling planets at this moment: day " + rp.day + "; Moon sign " + rp.moonSign + ", star " + rp.moonStar + "; ascendant sign " + rp.lagnaSign + ", star " + rp.lagnaStar);
    if (!minor && (o.status || o.marital) === "married") L.push("The person is married: read the Marriage verdict as harmony at home, never as a coming marriage; do not bring up children unless asked.");
    L.push("BIRTH TIME: " + R.loose + " of the " + R.count + " verdicts above would change if the birth time were 4 minutes off." + (R.loose ? " Say so once when giving a verdict whose FIRMNESS is weak; the birth-time page is janm-samay-sudhaar.html, and a question chart (prashna-kundali.html) needs no birth time." : ""));
    if (minor) L.push("This is a child or teenager: speak of studies, nature and support from the family only; nothing about marriage, love or children.");
    return L.join("\n");
  }
  // o = form details, paid, next() = open the chart / report
  function show(o, paid, next, html) {
    var en = o.lang === "en", T = function (h, e) { return en ? e : h; }, R, F;
    try { R = read(o); F = facts(o, R); } catch (e) { return next(); }     // the report must open whatever happens here
    window.JT_KP_CTX = F; try { sessionStorage.setItem("jt-kp-ctx", F); } catch (e) { /* */ }
    var minor = R.age < 18, married = (o.status || o.marital) === "married";
    var keys = minor ? ["study", "work", "abroad", "home"] : R.age < 23 && !married ? ["study", "work", "marriage", "money"] : married ? ["work", "money", "home", "abroad"] : ["marriage", "work", "money", "home"];
    var pn = function (p) { return en ? p : HP[p]; }, my = function (d) { d = new Date(+d + 330 * 6e4); return (en ? ME : MH)[d.getUTCMonth()] + " " + d.getUTCFullYear(); };
    var Q = minor ? [T("मुझे पढ़ाई में किस विषय पर ध्यान देना चाहिए?", "Which subjects should I focus on?"), T("मेरे लिए कौन-सा करियर ठीक रहेगा?", "Which career would suit me?")]
      : married ? [T("मेरे काम में तरक्की कब होगी?", "When will I grow in my work?"), T("पैसा कब टिकेगा?", "When will my savings grow?"), T("अपना घर कब होगा?", "When will I have my own home?")]
        : [T("मेरी शादी का सबसे अच्छा समय कब है?", "When is my best time for marriage?"), T("मेरी नौकरी कब लगेगी?", "When will I get a job?"), T("पैसा कब सुधरेगा?", "When will my finances improve?")];
    var S = {
      lang: o.lang, persona: "kp", ev: "kp", next: next,
      h1: o.name ? o.name + T(" जी, आपकी KP कुंडली का सार", ", your KP chart in short") : T("आपकी KP कुंडली का सार", "Your KP chart in short"),
      sub: T("पहले काम की बातें पढ़ लीजिए, पूरी कुंडली नीचे के बटन से खुलेगी।", "Read the main points first. The full chart opens from the button below."),
      cards: keys.map(function (k) { var A = AREA[k], r = R.a[k]; return { i: A[5], t: en ? A[4] : A[3], v: WORD[r.lv][en ? 1 : 0], k: r.lv, s: firmText(r, en), f: r.firm }; }),
      now: R.now ? T("अभी <b>" + pn(R.now.md.lord) + "</b> की महादशा में <b>" + pn(R.now.ad.lord) + "</b> की अंतर्दशा चल रही है, " + my(R.now.ad.end) + " तक।", "You are in the <b>" + R.now.md.lord + "</b> mahadasha and <b>" + R.now.ad.lord + "</b> antardasha, until " + my(R.now.ad.end) + ".") + (R.loose ? "<br>🕐 " + T("KP में मिनट मायने रखते हैं: जन्म समय 4 मिनट बदले तो " + R.count + " में से " + R.loose + " फ़ैसले बदलते हैं। समय पक्का न हो तो नीचे वाली प्रश्न कुंडली बेहतर है।", "In KP minutes matter: if the birth time is 4 minutes off, " + R.loose + " of " + R.count + " verdicts change. If you are unsure of the time, use the question chart on this page.") : "") : "",
      askT: T("आचार्य वेदांत से पूछिए", "Ask Acharya Vedant"), qs: Q, btn: paid ? T("पूरी रिपोर्ट खोलें", "Open the full report") : T("मेरी KP कुंडली खोलें", "Open my KP chart"),
      ai: { fix: function (t) { return clean(t, F, true); }, mode: "kpsum", persona: "kp", ctx: RL(en) + F.replace(/^Ruling planets[^\n]*\n?/m, ""),
        title: T("🎯 आचार्य वेदांत का सार", "🎯 Acharya Vedant’s summary"), load: T("आपकी कुंडली पढ़ी जा रही है…", "Reading your chart…"),
        note: T("यह सार AI ने KP के पारंपरिक नियमों से लिखा है। समय केवल संकेत है, पक्की भविष्यवाणी नहीं।", "AI wrote this summary from traditional KP rules. The periods are indications, not certain predictions."),
        q: "Write the short summary of this KP chart. Areas shown above: " + keys.map(function (k) { return AREA[k][4]; }).join(", ") + "." }
    };
    // the free chart is shown on the page itself (jt-kp.js); a paid report keeps the summary screen
    try { if (!paid && window.JTKPForm && window.JTKPForm.result(o, S, R, html, next)) return; } catch (e) { console.warn("kp result:", e); }
    window.JTSaar.show(S);
  }
  // ---------- KP prashna: one question, one number from 1 to 249, no birth time ----------
  // cusp judged, helping, opposing houses. Judged for the site's own place (Lucknow), as KP does for the astrologer's place.
  var PQ = {
    marriage: [7, [2, 7, 11], [1, 6, 10], "विवाह या रिश्ता पक्का होना", "Marriage, a match being settled", "💍"], love: [5, [5, 7, 11], [1, 6, 10], "प्रेम", "Love", "💗"],
    job: [10, [2, 6, 10, 11], [5, 8, 12], "नौकरी या काम", "Job or work", "💼"], exam: [4, [4, 9, 11], [3, 8, 12], "परीक्षा, पढ़ाई", "Exam, studies", "🎓"],
    money: [2, [2, 6, 11], [5, 8, 12], "रुका पैसा, आमदनी", "Money due, income", "💰"], home: [4, [4, 11, 12], [3, 5], "घर, ज़मीन, वाहन", "House, land, vehicle", "🏠"],
    abroad: [12, [3, 9, 12], [4], "विदेश, दूर जाना", "Going abroad", "✈️"], lost: [11, [2, 6, 11], [8, 12], "खोई चीज़", "A lost thing", "🔑"]
  };
  var PW = { good: ["हाँ का संकेत", "Points to yes"], soft: ["हल्का हाँ का संकेत", "Leans to yes"], mixed: ["हाँ, पर रुकावट के साथ", "Yes, with some obstacles"], mid: ["अभी साफ़ नहीं", "Not clear yet"], weak: ["अभी नहीं का संकेत", "Points to not now"] };
  var LK = { lat: 26.85, lng: 80.95 };
  // the time a question names: "जून 2027 तक", "june tak", "in 2027", "इस साल" → its last moment
  var MRX = ["जनवरी|january|jan", "फ़रवरी|फरवरी|february|feb", "मार्च|march|mar", "अप्रैल|april|apr", "मई|may|mai", "जून|june|jun", "जुलाई|july|jul|julai", "अगस्त|august|aug|agast", "सितंबर|सितम्बर|september|sept|sep|sitambar", "अक्टूबर|अक्तूबर|october|oct|aktubar", "नवंबर|नवम्बर|november|nov", "दिसंबर|दिसम्बर|december|dec|disambar"];
  var MB = "জানুয়ারি,ফেব্রুয়ারি,মার্চ,এপ্রিল,মে,জুন,জুলাই,আগস্ট,সেপ্টেম্বর,অক্টোবর,নভেম্বর,ডিসেম্বর".split(",");
  function bnTime(q) {   // the time words of a Bengali question in the English forms read below
    q = q.normalize("NFC").replace(/[০-৯]/g, function (d) { return d.charCodeAt(0) - 2534; });
    MB.forEach(function (m, i) { var w = m.normalize("NFC").replace(/য\u09BC/g, "(?:য\u09BC|য়)"); q = q.replace(new RegExp("(^|[\\s,(])" + w + "(?:র|ের|তে|ে)?(?=[\\s,.?।)]|\\d|$)", "g"), "$1" + ME[i].toLowerCase()); });
    return q.replace(/(এ|এই) (বছর)(ের|ে)?/g, "this year").replace(/(আগামী|সামনের|পরের) (বছর)(ের|ে)?/g, "next year").replace(/(এ|এই) মাস(ের|ে)?/g, "this month").replace(/(আগামী|সামনের|পরের) মাস(ের|ে)?/g, "next month").replace(/(এ|এই) সপ্তাহ(ের|ে)?/g, "this week").replace(/মধ্যে|পর্যন্ত|আগে/g, "by");
  }
  function askedTime(q, when, en) {
    q = String(q || "").toLowerCase().replace(/[०-९]/g, function (d) { return d.charCodeAt(0) - 2406; });
    if (BN) q = bnTime(q);
    var ld = new Date(+when + 330 * 6e4), Y = ld.getUTCFullYear(), M = ld.getUTCMonth(), end = function (y, m) { return new Date(Date.UTC(y, m + 1, 1) - 330 * 6e4 - 1000); };
    var yr = (q.match(/(?:^|\D)(20[2-4]\d)(?!\d)/) || [])[1], mo = -1;
    MRX.forEach(function (r, i) { var m = q.match(new RegExp("(?:^|[\\s,(])(" + r + ")(?=[\\s,.?।)]|\\d|$)")); if (m && mo < 0 && (yr || !/^(may|mai|mar|jan)$/.test(m[1]))) mo = i; });
    var by = /तक|\btak\b|\bby\b|before|till|until|से पहले|se pehle/.test(q), out = function (e, t) { return { end: e, past: +e < +when, txt: t + (by && !en ? " तक" : "") }; };
    if (mo >= 0) { var y = yr ? +yr : mo < M ? Y + 1 : Y; return out(end(y, mo), (en ? ME : MH)[mo] + " " + y); }
    if (yr) return out(end(+yr, 11), yr);
    if (/इस (साल|वर्ष)|\bis sa+l\b|this year/.test(q)) return out(end(Y, 11), en ? "this year" : "इस साल");
    if (/अगले (साल|वर्ष)|\bagle sa+l\b|next year/.test(q)) return out(end(Y + 1, 11), en ? "next year" : "अगले साल");
    if (/इस (महीने|माह)|\bis mahine\b|this month/.test(q)) return out(end(Y, M), en ? "this month" : "इस महीने");
    if (/अगले (महीने|माह)|\bagle mahine\b|next month/.test(q)) return out(end(Y, M + 1), en ? "next month" : "अगले महीने");
    if (/इस (हफ़्ते|हफ्ते|सप्ताह)|\bis hafte\b|this week/.test(q)) return out(new Date(+when + 7 * 864e5), en ? "this week" : "इस हफ़्ते");
    return null;
  }
  function prashna(o) {   // { topic, n, q, when, lang }
    var K = window.JTKP, A = PQ[o.topic], when = new Date(o.when), c = K.horary(o.n, when, LK.lat, LK.lng), r = level(c, A), en = o.lang === "en";
    var st = c.planets[r.sub].star, late = !!c.planets[st].retro && st !== "Rahu" && st !== "Ketu", moon = c.sig.Moon.all, sincere = inter(moon, [A[0]].concat(A[1])).length > 0;
    var r11 = level(c, [11, A[1].concat([11]), [8, 12]]), far = o.topic === "lost" ? 0.33 : o.topic === "exam" ? 1 : 3, end = +when + far * YR, ads = [];
    c.dasha.md.forEach(function (m) { m.ad.forEach(function (a) { if (a.end > when && a.start < end) ads.push(a); }); });
    var per = fine(c, ads, A[1], A[2], +when, end, 2), rp = K.rulingPlanets(when, LK.lat, LK.lng);
    var ruling = [rp.day, rp.moonSign, rp.moonStar, rp.lagnaSign, rp.lagnaStar];
    var one = per.filter(function (x) { return ruling.indexOf(x.p) >= 0; }); if (one.length === 1) one[0].rp = true;   // only useful when it tells the two apart
    var my = function (d) { d = new Date(+d + 330 * 6e4); return (en ? ME : MH)[d.getUTCMonth()] + " " + d.getUTCFullYear(); };
    var say = per.map(function (x) { var a = my(x.s), b = my(x.e); return a === b ? a : a + (en ? " to " : " से ") + b; }), sayF = say, askF;
    if (BN) sayF = say.map(function (t) { MH.forEach(function (m, i) { t = t.split(m).join(ME[i]); }); return t.replace(" से ", " to "); });
    var show = r.lv === "good" && !yes(r11.lv) ? "soft" : r.lv;
    var ask = askedTime(o.q, when, en), lim = ask && ask.end, inside = !!ask && per.some(function (x) { return +x.s <= +lim; });
    askF = BN && ask ? askedTime(o.q, when, true) : ask;
    var L = ["KP CHART OF A QUESTION (prashna / horary; worked out by the website: number " + o.n + " of 249 gives the ascendant, planets at " + new Date(+when + 330 * 6e4).toISOString().slice(0, 16).replace("T", " ") + " IST, Placidus cusps, judged at Lucknow). It answers ONLY this one question; it is not a birth chart and says nothing about the person's nature or other matters.",
      "MATTER: " + A[4] + ". Question in the visitor's words: " + (String(o.q || "").replace(/\s+/g, " ").slice(0, 200) || "(not written)"),
      "Planets (house; star lord; sub lord; houses signified through star | by itself): " + K.PL.map(function (p) { var x = c.planets[p]; return p + " (" + x.house + "; " + x.star + "; " + x.sub + "; " + c.sig[p].viaStar.join(",") + " | " + c.sig[p].self.join(",") + ")"; }).join("; "),
      "VERDICT: " + PW[show][1] + (show === "soft" ? " (the matter's own cusp says yes, but the 11th cusp, which shows the wish fulfilled, is not clear: say both)" : "") + ". REASON (copy it, these are the only house numbers you may give): " + reason(c, o.topic, A, r, en || BN),
      late ? "DELAY: the star lord " + st + " is retrograde, which in a question chart means it comes late, not at once." : "",
      "FULFILMENT (11th cusp): " + PW[r11.lv][1],
      yes(r.lv) || r.lv === "mid" ? "TIME by the periods of the question chart: " + (say.length ? per.map(function (x, i) { return sayF[i] + " (" + x.p + " pratyantar" + (x.rp ? ", also a ruling planet now: the likelier one" : "") + ")"; }).join("; ") : "none stands out in the " + (far < 1 ? "next four months" : far === 1 ? "next year" : "next three years")) : "TIME: none is given, because the matter is not promised now.",
      ask ? "ASKED TIME: the question names " + askF.txt + ". " + (inside ? "A supportive time does fall inside it." : "NO supportive time falls inside it: the FIRST sentence must say so (" + (en || BN ? "not by then, later" : ask.txt + " नहीं, उसके बाद") + "), before any talk of yes.") : "",
      sincere ? "" : "The Moon does not show this matter: in KP that can mean the question was asked casually; say kindly that a number given with full attention, on another day, would be clearer."];
    return { c: c, show: show, ask: ask, inside: inside, r: r, r11: r11, A: A, per: per, say: say, far: far, late: late, sincere: sincere, facts: L.filter(String).join("\n") };
  }
  function showPrashna(o) {
    var en = o.lang === "en", T = function (h, e) { return en ? e : h; }, X = prashna(o), y = yes(X.r.lv);
    window.JT_KP_CTX = X.facts; try { sessionStorage.setItem("jt-kp-ctx", X.facts); } catch (e) { /* */ }
    window.JTSaar.show({
      lang: o.lang, persona: "kp", ev: "kpq", next: null, h1: T("आपके प्रश्न का उत्तर", "The answer to your question"),
      sub: (o.q ? "“" + o.q + "” · " : "") + T("अंक ", "Number ") + o.n,
      cards: [{ i: X.A[5], t: X.A[en ? 4 : 3], v: X.ask && !X.inside && X.r.lv !== "weak" ? T(X.ask.txt + " नहीं", "Not " + (/^(this|next)/.test(X.ask.txt) ? "" : "by ") + X.ask.txt) : PW[X.show][en ? 1 : 0], k: X.ask && !X.inside ? "mid" : X.show === "soft" ? "mixed" : X.show, s: X.ask && !X.inside && X.r.lv !== "weak" ? T("उसके बाद: ", "After that: ") + PW[X.show][en ? 1 : 0] : X.late ? T("देर से होने का संकेत", "It may come late") : "" },
        { i: "📅", t: T("अनुकूल समय", "Supportive time"), v: X.r.lv === "weak" ? T("अभी नहीं दिखता", "None shows now") : X.say[0] || (X.far < 1 ? T("अगले 4 महीनों में साफ़ नहीं", "Not clear in the next 4 months") : X.far === 1 ? T("अगले एक साल में साफ़ नहीं", "Not clear within a year") : T("तीन साल में साफ़ नहीं", "Not clear within three years")), k: y && X.say[0] ? "good" : "mid", s: X.r.lv !== "weak" && X.say[1] ? T("फिर ", "Then ") + X.say[1] : "" }],
      now: o.again ? T("यही प्रश्न आप आज पूछ चुके हैं, इसलिए उत्तर वही है। KP में एक बात एक ही बार पूछी जाती है।", "You asked this today, so the answer is the same. In KP a matter is asked only once.") : "",
      askT: T("आचार्य वेदांत से पूछिए", "Ask Acharya Vedant"), btn: T("ठीक है, बंद करें", "Done, close"),
      qs: [T("ये उत्तर कैसे निकला?", "How was this answer found?"), T("मुझे अभी क्या करना चाहिए?", "What should I do now?")].concat(X.r.lv === "good" ? [] : [T("रुकावट किस बात की है?", "What is the obstacle?")]),
      ai: { mode: "kpq", persona: "kp", ctx: RL(en) + X.facts, title: T("🎯 आचार्य वेदांत कहते हैं", "🎯 Acharya Vedant says"), load: T("प्रश्न कुंडली पढ़ी जा रही है…", "Reading the question chart…"),
        note: T("यह उत्तर AI ने KP के पारंपरिक नियमों से लिखा है। यह संकेत है, पक्की भविष्यवाणी नहीं।", "AI wrote this from traditional KP rules. It is an indication, not a certain prediction."), q: "Answer the visitor's question from this question chart.", fix: function (t) { return clean(t, X.facts, true).replace(/^\s*(नमस्ते|नमस्कार|Namaste|Hello)[^।.!\n]*[।.!]\s*/i, "").replace(/[^।\n]*(खुद-ब-खुद|ख़ुद-ब-ख़ुद|अपने आप आगे|सही समय का इंतज़ार)[^।\n]*।?/g, "").trim(); } }
    });
  }
  // ---------- last check of an answer: house numbers that are not that planet's, big words, stray labels, repeated links ----------
  function clean(t, ctx, linked) {
    var map = {}, m, re = /(Sun|Moon|Mars|Mercury|Jupiter|Venus|Saturn|Rahu|Ketu) \(\d+; (\w+); \w+; ([\d,]*) \| ([\d,]*)\)/g, N = function (x) { return x ? x.split(",").map(Number) : []; };
    while ((m = re.exec(ctx || ""))) map[m[1]] = { star: m[2], via: N(m[3]), all: N(m[3]).concat(N(m[4])) };
    // the same page is linked once, and the question chart by its own place on it; planets by their Hindi names
    t = String(t).replace(/\[([^\]]+)\]\(kp-astrology\.html[^)]*\)/g, function (all, x) { var h = /प्रश्न|prashna|question/i.test(x); if (linked && !h) return x; if (!h) linked = true; return "[" + x + "](" + (h ? "prashna-kundali.html" : "kp-astrology.html") + ")"; });
    [["वीनस", "शुक्र"], ["मर्करी", "बुध"], ["सैटर्न", "शनि"], ["जुपिटर", "गुरु"], ["मार्स", "मंगल"], ["मून", "चंद्र"]].forEach(function (x) { t = t.replace(new RegExp("(^|[\\s*(–-])" + x[0] + "(?=[\\s*)–।,-]|$)", "g"), "$1" + x[1]); });
    var bnT = /[\u0985-\u09B9]/.test(t);
    if (bnT) t = t.replace(/\b(Sun|Moon|Mars|Mercury|Jupiter|Venus|Saturn|Rahu|Ketu)\b(?![^\[]*\]\()/g, function (p) { return BP[p]; }).replace(/নিশ্চিতভাবে |অবশ্যই /g, "").replace(/পাকা (ইঙ্গিত|যোগ|প্রতিশ্রুতি)/g, "$1");
    else if (/[\u0900-\u097F]/.test(t)) t = t.replace(/\b(Sun|Moon|Mars|Mercury|Jupiter|Venus|Saturn|Rahu|Ketu)\b(?![^\[]*\]\()/g, function (p) { return HP[p]; });
    t = t.replace(/(का |एक )?सटीक (उत्तर|जवाब|संकेत)/g, function (a, x, y) { return (x || "") + y; }).replace(/स्थिति पक्की है/g, "स्थिति रहती है").replace(/साफ़ इशारा/g, "इशारा");
    t = t.replace(/[ \t]*\[[^\]\n]*(star lord|sub lord|houses?|VERDICT|REASON|FIRMNESS|FACTS)[^\]\n]*\](?!\()/gi, "").replace(/पक्का (संकेत|वादा|योग)/g, "$1").replace(/(बहुत )?(मज़बूत|मजबूत|प्रबल|स्पष्ट) (वादा|संकेत)/g, "$3").replace(/निश्चित रूप से |अवश्य ही /g, "").replace(/\b(very )?(strong|clear|definite) (promise|sign)/gi, "$3");
    t = t.replace(/योग पक्के हैं/g, "योग बनते हैं").replace(/पक्के हैं/g, "बनते हैं").replace(/पक्की है/g, "बनती दिखती है").replace(/ (और|व) पक्का है/g, " है").replace(/पक्का है/g, "बनता दिखता है").replace(/मरकरी( यानी बुध)?/g, "बुध").replace(/मुलाज़िमियत/g, "नौकरी");
    t = t.replace(/निश्चित (है|हैं)(?=[\s,।])/g, "संभव $1").replace(/[^।\n]*(?:यह|ये) फ़ैसला जन्म समय पर टिका है[^।\n]*8 मिनट[^।\n]*।[ \t]*/g, "");
    if (!Object.keys(map).length) return t;
    var names = {}; Object.keys(HP).forEach(function (p) { names[HP[p]] = p; names[p] = p; }); names["चंद्रमा"] = "Moon"; names["बृहस्पति"] = "Jupiter"; Object.keys(BP).forEach(function (p) { names[BP[p]] = p; });
    var nre = new RegExp(Object.keys(names).sort(function (a, b) { return b.length - a.length; }).join("|"), "g"), cut = 0;
    var out = t.split("\n").map(function (line) {
      if (/^\s*SUGGEST/i.test(line)) return line;
      return (line.match(/[^।?!.]+(?:[।?!]|\.(?!\d)|$)+\s*|\./g) || [line]).filter(function (s) {
        var ps = (s.match(nre) || []).map(function (x) { return names[x]; }), u = ps.filter(function (p, i) { return ps.indexOf(p) === i; });
        if (!u.length || !/(दर्शा|संकेत|जुड़|फल दे|कारक|ज़रिए|जरिए|माध्यम|যুক্ত|ইঙ্গিত|নির্দেশ|কারক|মাধ্যমে|ফল দে|signif|connect|link|through|houses?)/i.test(s)) return true;
        var body = s.replace(/[০-৯]/g, function (d) { return "০১২৩৪৫৬৭৮৯".indexOf(d); }).replace(/\d+\s*(ম|য়|য়|র্থ|ষ্ঠ|তম)?\s*(ভাব|ঘর)?(ের)?\s*(উপ-?\s?স্বামী|উপ-?\s?অধিপতি|সাব[- ]?লর্ড)/g, "").replace(/\d+\s*(বছর|মাস|মিনিট)/g, "").replace(/\d+\s*(वें|वे|रे|थे|ठे|ले|st|nd|rd|th)?\s*(भाव|घर|cusp|house)?\s*(के|का|की)?\s*(उप-?\s?स्वामी|sub[- ]?lord)/gi, "").replace(/(cusp|कस्प)\s*\d+/gi, "").replace(/(19|20)\d\d/g, "").replace(/\d+\s*(साल|वर्ष|महीन|मिनट|year|month|minute)/gi, "");
        var nums = (body.match(/\d+/g) || []).map(Number).filter(function (n) { return n >= 1 && n <= 12; }); if (!nums.length) return true;
        var f = map[u[0]], ok = /नक्षत्र|নক্ষত্র|star/i.test(s) && u.length > 1 && f && f.star === u[1] ? f.via : u.reduce(function (a, p) { return a.concat(map[p] ? map[p].all : []); }, []);
        var good = nums.every(function (n) { return ok.indexOf(n) >= 0; }); if (!good) cut++; return good;
      }).join("");
    }).join("\n").replace(/\n{3,}/g, "\n\n").trim();
    clean.cut = cut; return out.length > 80 ? out : t;
  }
  window.JTKPAI = { show: show, read: read, facts: facts, prashna: prashna, showPrashna: showPrashna, PQ: PQ, askedTime: askedTime, clean: clean };
})();
