/* Jyotish Tark: the ashtakavarga chapter of the PAID reports (hi, en), put into the finished report:
   dasha (maha, antar, pratyantar) and the bindus under Jupiter and Saturn together. Calculation: JTE.avYears / avPeak / avAt in jt-engine.js.
   JTVarsh.add(html, birth, kind) → Promise of the report with the chapter (after 8 seconds or an error: the report as it was)
   JTVarsh.ready() → Promise; then JTVarsh.now(html, birth, kind) does the same at once (for reports built one by one in a viewer)
   birth: { dob "YYYY-MM-DD", time "HH:MM", lat, lng, place, g } ; kind: sampurna, career, gochar, sadesati, upay, vsamay, santan, videsh, shiksha, kp, prem, vp, mahina, pair
   The free kundali does not use this file (owner's wish, 2 Jan 2027). */
(function () {
  "use strict";
  if (window.JTVarsh) return;
  var YR = 365.25 * 864e5, DAY = 864e5, BASE = (document.currentScript && document.currentScript.src || "").replace(/jt-varsh\.js.*$/, "");
  var MH = "जनवरी,फ़रवरी,मार्च,अप्रैल,मई,जून,जुलाई,अगस्त,सितंबर,अक्टूबर,नवंबर,दिसंबर".split(","), ME = "January,February,March,April,May,June,July,August,September,October,November,December".split(",");
  var RH = "मेष,वृषभ,मिथुन,कर्क,सिंह,कन्या,तुला,वृश्चिक,धनु,मकर,कुंभ,मीन".split(","), RE = "Aries,Taurus,Gemini,Cancer,Leo,Virgo,Libra,Scorpio,Sagittarius,Capricorn,Aquarius,Pisces".split(",");
  var AR = { career: ["काम और करियर", "Work and career"], dhan: ["धन", "Money"], shiksha: ["पढ़ाई", "Studies"], prem: ["रिश्ता", "Relationship"], vivah: ["विवाह और रिश्ता", "Marriage and relationship"] };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  function js(src, have) { return new Promise(function (ok, no) { if (have()) return ok(); var s = document.createElement("script"); s.src = BASE + src; s.onload = ok; s.onerror = function () { s.remove(); no(new Error("net")); }; document.head.appendChild(s); }); }
  function load() { return Promise.all([js("astronomy.min.js?v=1", function () { return window.Astronomy; }), js("birth-chart-calculator.js?v=4", function () { return window.BirthChartCalculator; })]).then(function () { return js("jt-engine.js?v=9", function () { return window.JTE && window.JTE.avYears; }); }); }
  var late = function (v) { return new Promise(function (ok) { setTimeout(function () { ok(v); }, 8000); }); };
  function ready() { return Promise.race([load().then(function () { return true; }), late(false)]).catch(function () { return false; }); }
  function chart(b) {
    var d = b.dob.split("-").map(Number), t = b.time.split(":").map(Number), z = window.BirthChartCalculator.resolveHistoricalTzOffsetMinutes({ year: d[0], month: d[1], day: d[2], hour: t[0], minute: t[1], lat: +b.lat, lng: +b.lng, place: b.place });
    return window.JTE.buildChart(new Date(Date.UTC(d[0], d[1] - 1, d[2], t[0], t[1]) - z.tzMinutes * 6e4), +b.lat, +b.lng);
  }
  var okB = function (b) { return b && /^\d{4}-\d\d-\d\d$/.test(b.dob || "") && /^\d\d:\d\d/.test(b.time || "") && !isNaN(parseFloat(b.lat)) && !isNaN(parseFloat(b.lng)); };

  /* the inside of the chapter: { t: title, s: small line, h: html } */
  function body(b, kind, L, x) {
    var E = window.JTE, T = function (h, e) { return L ? e : h; }, c = chart(b), G = { gender: b.g === "female" ? "female" : "male" }, now = new Date(), age = (Date.now() - new Date(b.dob)) / YR, M = L ? ME : MH;
    var ist = function (d) { return new Date(+d + 198e5); }, mon = function (d) { return M[ist(d).getUTCMonth()]; }, my = function (d) { return mon(d) + " " + ist(d).getUTCFullYear(); };
    var span = function (w) { if (!w) return "—"; var p = mon(w.start), q = mon(w.end); return p === q ? p : p + T(" से ", " to ") + q; }, full = function (w) { var p = my(w.start), q = my(w.end); return p === q ? p : p + T(" से ", " to ") + q; };
    var tab = function (head, rows) { return '<table class="grid tb"><thead><tr>' + head.map(function (q) { return "<th>" + q + "</th>"; }).join("") + "</tr></thead><tbody>" + rows.map(function (r) { return "<tr>" + r.map(function (q) { return "<td>" + q + "</td>"; }).join("") + "</tr>"; }).join("") + "</tbody></table>"; };
    var sub = T("महादशा, अंतर्दशा, प्रत्यंतर और अष्टकवर्ग को मिलाकर", "From the mahadasha, antardasha, pratyantar and ashtakavarga together");
    var end = '<p class="note sm">' + T("यह पारंपरिक गणना है, गारंटी नहीं। जन्म समय जितना सही होगा, महीने उतने सही होंगे। जहाँ यह तालिका और रिपोर्ट का कोई दूसरा हिस्सा एक ही महीने पर सहमत हों, उस महीने को ज़्यादा महत्व दीजिए; जहाँ अलग हों, उसे सामान्य मानिए।", "This is a traditional calculation, not a guarantee. The months are only as right as the birth time. Where this table and another part of the report agree on a month, give that month more weight; where they differ, take it as an ordinary one.") + "</p>";
    var how = "<p>" + T("दशा बताती है कि समय किस विषय का है; अष्टकवर्ग के बिंदु बताते हैं कि उस समय गुरु, शनि और तेज़ ग्रह कितना सहारा देते हैं। धीमे महीने बुरे नहीं होते; वे तैयारी, सीखने और बचत के लिए हैं।", "The dasha tells which matter a time belongs to; the ashtakavarga bindus tell how much Jupiter, Saturn and the faster planets support it then. The slower months are not bad; they are for preparing, learning and saving.") + "</p>";
    var years = function (areas, n) { var Y = E.avYears(c, now, n || 5, areas, G); return areas.map(function (k) { return "<h3>" + AR[k][L] + "</h3>" + tab([T("साल", "Year"), T("अच्छे महीने", "Good months"), T("धीमे महीने", "Slower months")], Y.map(function (r) { return ["<b>" + r.year + "</b>", "<b>" + span(r.areas[k].best) + "</b>", span(r.areas[k].slow)]; })); }).join(""); };
    var WORK = age < 18 ? ["shiksha"] : ["career", "dhan"];

    if (kind === "pair") {   // two people: how much support each chart gives to the Moon sign of the other
      var c2 = chart(x), a1 = E.avOf(c).sav, a2 = E.avOf(c2).sav, n1 = esc(b.name || T("वर", "Groom")), n2 = esc(x.name || T("वधू", "Bride")), R = L ? RE : RH, m1 = c.grahas.Moon.sign, m2 = c2.grahas.Moon.sign, lv = function (v) { return v >= 30 ? T("बहुत अच्छा सहारा", "very good support") : v >= 28 ? T("अच्छा सहारा", "good support") : v >= 25 ? T("सामान्य", "ordinary") : T("समझ और धैर्य से बनेगा", "grows with patience and understanding"); }, h7 = function (ch, s) { return s[((ch.ascSign + 5) % 12) + 1]; };
      return { t: T("अष्टकवर्ग से मेल", "The match by ashtakavarga"), s: T("एक की कुंडली दूसरे की राशि को कितना सहारा देती है", "How much support one chart gives to the other's Moon sign"), h: "<p>" + T("अष्टकवर्ग में हर राशि को कुल अंक मिलते हैं; औसत 28 है। अपने साथी की चंद्र राशि में ज़्यादा अंक हों, तो उसके साथ रहना सहज माना जाता है।", "In the ashtakavarga every sign gets a total of points; the mean is 28. Where the partner's Moon sign has more of them, living together is held to be easier.") + "</p>" +
        tab([T("किसकी कुंडली में", "In whose chart"), T("क्या देखा", "What is read"), T("अंक", "Points"), T("अर्थ", "Meaning")], [[n1, T(n2 + " की चंद्र राशि " + R[m2 - 1], R[m2 - 1] + ", the Moon sign of " + n2), "<b>" + a1[m2] + "</b>", lv(a1[m2])], [n2, T(n1 + " की चंद्र राशि " + R[m1 - 1], R[m1 - 1] + ", the Moon sign of " + n1), "<b>" + a2[m1] + "</b>", lv(a2[m1])], [n1, T("विवाह का घर (सातवाँ)", "the house of marriage (7th)"), "<b>" + h7(c, a1) + "</b>", lv(h7(c, a1))], [n2, T("विवाह का घर (सातवाँ)", "the house of marriage (7th)"), "<b>" + h7(c2, a2) + "</b>", lv(h7(c2, a2))]]) +
        '<p class="note sm">' + T("यह मिलान का एक अतिरिक्त पारंपरिक तरीका है; गुण मिलान और बाकी बातों के साथ पढ़िए। कम अंक रिश्ते को मना नहीं करते। यह कोई गारंटी नहीं है।", "This is one more traditional way of matching; read it with the gunas and the rest. Fewer points do not speak against a match. It is not a guarantee.") + "</p>" };
    }
    if (kind === "mahina") {   // one calendar month
      var Y1 = E.avYears(c, new Date(Date.UTC(x.y, 0, 1)), 1, WORK, G)[0], mid = new Date(Date.UTC(x.y, x.m - 1, 15)), inn = function (w) { return w && w.start <= mid && w.end >= mid; }, pl = function (p, nm) { var q = E.avAt(c, p, E.siderealLongitude(p, mid)); return [nm, (L ? RE : RH)[q.sign - 1], "<b>" + q.bindu + "</b> / 8", q.bindu >= 5 ? T("अच्छा सहारा", "good support") : q.bindu === 4 ? T("संतुलित", "balanced") : T("मेहनत ज़्यादा", "more effort")]; };
      return { t: T("अष्टकवर्ग से यह महीना", "This month by ashtakavarga"), s: sub, h: tab([T("विषय", "Matter"), T("इस महीने का सहारा", "Support this month")], WORK.map(function (k) { var a = Y1.areas[k]; return [AR[k][L], "<b>" + (inn(a.best) ? T("साल के सबसे अच्छे महीनों में", "among the best months of the year") : inn(a.slow) ? T("साल के धीमे महीनों में: तैयारी का समय", "among the slower months of the year: a time to prepare") : T("सामान्य", "ordinary")) + "</b>"]; })) + tab([T("ग्रह", "Planet"), T("राशि", "Sign"), T("बिंदु", "Bindus"), T("अर्थ", "Meaning")], [pl("Jupiter", T("गुरु", "Jupiter")), pl("Saturn", T("शनि", "Saturn"))]) + end };
    }
    if (kind === "vp") {   // the year 2027
      var V = WORK.concat(age >= 21 ? ["vivah"] : []), Y2 = E.avYears(c, new Date(Date.UTC(2027, 0, 1)), 1, V, G)[0];
      return { t: T("अष्टकवर्ग से 2027 के महीने", "The months of 2027 by ashtakavarga"), s: sub, h: how + tab([T("विषय", "Matter"), T("अच्छे महीने", "Good months"), T("धीमे महीने", "Slower months")], V.map(function (k) { return ["<b>" + AR[k][L] + "</b>", "<b>" + span(Y2.areas[k].best) + "</b>", span(Y2.areas[k].slow)]; })) + end };
    }
    if (/^(vsamay|santan|videsh|shiksha)$/.test(kind)) {   // inside the periods this report itself has named
      var W = (x || []).map(function (w) { return { start: new Date(w.s), end: new Date(w.e) }; }).filter(function (w) { return w.end - w.start > 50 * DAY; }).sort(function (p, q) { return p.start - q.start; }).slice(0, 4);
      if (!W.length) return null;
      var ak = kind === "vsamay" ? "vivah" : kind;
      return { t: T("दिए गए समय के भीतर सबसे मज़बूत महीने", "The strongest months inside the given periods"), s: sub, h: "<p>" + T("पिछले अध्याय में जो समय निकला, उसके भीतर भी हर महीना बराबर नहीं होता। नीचे वे महीने हैं जिनमें प्रत्यंतर दशा और गुरु-शनि के नीचे के बिंदु सबसे ज़्यादा साथ देते हैं।", "Inside the periods of the chapter before, the months are not all alike. Below are those in which the pratyantar and the bindus under Jupiter and Saturn help most.") + "</p>" + tab([T("समय", "Period"), T("सबसे मज़बूत महीने", "Strongest months")], W.map(function (w) { var k = E.avPeak(c, ak, w, G); return [full(w), "<b>" + (k ? full(k) : T("पूरा समय", "the whole period")) + "</b>"]; })) + end };
    }
    if (kind === "sadesati") {   // Saturn's own bindus in the signs of the seven and a half years
      var a = E.avOf(c), ms = c.grahas.Moon.sign, P = [[12, T("साढ़ेसाती, पहला चरण", "Sade Sati, first phase")], [1, T("साढ़ेसाती, दूसरा चरण", "Sade Sati, second phase")], [2, T("साढ़ेसाती, तीसरा चरण", "Sade Sati, third phase")], [4, T("ढैय्या, चौथा भाव", "Dhaiya, 4th house")], [8, T("ढैय्या, आठवाँ भाव", "Dhaiya, 8th house")]];
      return { t: T("अष्टकवर्ग से: कौन सा चरण कितना हल्का", "By ashtakavarga: how light each phase is"), s: T("शनि के अपने बिंदु, आपकी कुंडली में", "Saturn's own bindus in your chart"), h: "<p>" + T("साढ़ेसाती सबके लिए एक जैसी नहीं होती। जिस राशि में शनि को आपकी कुंडली से ज़्यादा बिंदु मिले हैं, वहाँ से गुज़रते समय दबाव कम और मेहनत का फल ज़्यादा माना जाता है।", "Sade Sati is not the same for everyone. Where your chart gives Saturn more bindus, his passage is held to press less and to reward work more.") + "</p>" + tab([T("चरण", "Phase"), T("राशि", "Sign"), T("शनि के बिंदु", "Saturn's bindus"), T("कुल अंक", "Total points"), T("अर्थ", "Meaning")], P.map(function (p) { var s = ((ms + p[0] - 2) % 12) + 1, v = a.bav.Saturn[s]; return [p[1], (L ? RE : RH)[s - 1], "<b>" + v + "</b> / 8", a.sav[s], v >= 5 ? T("हल्का; मेहनत का अच्छा फल", "light; work is well rewarded") : v === 4 ? T("संतुलित", "balanced") : T("मेहनत, धैर्य और बजट का समय", "a time for effort, patience and a budget")]; })) + years(WORK) + end };
    }
    return { t: T("अगले पाँच साल: अच्छे और धीमे महीने", "The next five years: good and slower months"), s: sub, h: how + years(kind === "prem" ? [age < 18 ? "shiksha" : "prem"] : WORK) + end };
  }

  /* put it into the finished report: three families of documents */
  function now(html, b, kind, x) {
    try {
      if (typeof html !== "string" || !okB(b) || !window.JTE || !window.JTE.avYears || (kind === "pair" && !okB(x))) return html;
      var L = /<html[^>]*lang="en"/.test(html) ? 1 : 0, q = body(b, kind, L, x), at, nt, n; if (!q) return html;
      if ((at = html.search(/<section class="ch close/)) > 0) {   // sampurna and the focused reports
        nt = html.indexOf('<li class="tnote">'); n = nt > 0 ? (html.slice(html.lastIndexOf("<ol", nt), nt).match(/<li>/g) || []).length + 1 : 0;
        var s = '<section class="ch np"><div class="chh"><span class="chn">' + (L ? "Chapter " : "अध्याय ") + n + "</span><h2>" + q.t + '</h2><p class="chs">' + q.s + "</p></div>" + q.h + "</section>";
        return nt > 0 ? html.slice(0, nt) + "<li>" + q.t + "</li>" + html.slice(nt, at) + s + html.slice(at) : html.slice(0, at) + s + html.slice(at);
      }
      if ((at = html.lastIndexOf('<section class="close"')) > 0) {   // kp, love, marriage match
        n = (html.match(/<section class="ch"><p class="chn"/g) || []).length + 1; var num = L ? n : String(n).replace(/\d/g, function (d) { return "०१२३४५६७८९"[d]; });
        var k = '<section class="ch"><p class="chn"><span>' + (L ? "Part " : "भाग ") + num + "</span><i>" + q.s + "</i></p><h2>" + q.t + "</h2>" + q.h + "</section>";
        nt = html.indexOf('<div class="tocg">'); var ol = nt > 0 ? html.indexOf("</ol></div>", nt) : -1;
        return ol > 0 && ol < at ? html.slice(0, ol) + "<li><span>" + num + "</span>" + q.t + "</li>" + html.slice(ol, at) + k + html.slice(at) : html.slice(0, at) + k + html.slice(at);
      }
      if ((at = html.lastIndexOf('<div class="pg">')) > 0) return html.slice(0, at) + '<div class="pg"><h2>' + q.t + '</h2><p class="sm">' + q.s + "</p>" + q.h + "</div>" + html.slice(at);   // varshphal, mera mahina
      return html;
    } catch (e) { console.warn("varsh:", e); return html; }
  }
  function add(html, b, kind, x) { return ready().then(function () { return now(html, b, kind, x); }); }
  window.JTVarsh = { ready: ready, now: now, add: add };
})();
