/* Jyotish Tark: one chapter for the PAID kundali reports (Sampurna, gift, career, transit; hi, en): the good and the slower months of the coming five years,
   from the dasha (maha, antar, pratyantar) and the ashtakavarga bindus under Jupiter and Saturn together. Calculation: JTE.avYears in jt-engine.js.
   Loaded only by sampurna-auto.js after the payment; the free pages and the chat do not use it (owner's wish, 2 Jan 2027). */
(function () {
  "use strict";
  if (window.JTVarsh) return;
  var EN = document.documentElement.lang === "en", T = function (h, e) { return EN ? e : h; }, YR = 365.25 * 864e5;
  var BASE = (document.currentScript && document.currentScript.src || "").replace(/jt-varsh\.js.*$/, "");
  var MO = T("जनवरी,फ़रवरी,मार्च,अप्रैल,मई,जून,जुलाई,अगस्त,सितंबर,अक्टूबर,नवंबर,दिसंबर", "January,February,March,April,May,June,July,August,September,October,November,December").split(",");
  var mon = function (d) { return MO[new Date(+d + 198e5).getUTCMonth()]; }, span = function (w) { if (!w) return "—"; var a = mon(w.start), b = mon(w.end); return a === b ? a : a + T(" से ", " to ") + b; };
  var AR = { career: T("काम और करियर", "Work and career"), dhan: T("धन", "Money"), shiksha: T("पढ़ाई", "Studies") };
  function js(src, have) { return new Promise(function (ok, no) { if (have()) return ok(); var s = document.createElement("script"); s.src = BASE + src; s.onload = ok; s.onerror = function () { s.remove(); no(new Error("net")); }; document.head.appendChild(s); }); }
  function load() { return Promise.all([js("astronomy.min.js?v=1", function () { return window.Astronomy; }), js("birth-chart-calculator.js?v=4", function () { return window.BirthChartCalculator; })]).then(function () { return js("jt-engine.js?v=8", function () { return window.JTE && window.JTE.avYears; }); }); }
  /* b: { dob "YYYY-MM-DD", time "HH:MM", lat, lng, place, g } -> years */
  function years(b) {
    return load().then(function () {
      var d = b.dob.split("-").map(Number), t = b.time.split(":").map(Number), z = window.BirthChartCalculator.resolveHistoricalTzOffsetMinutes({ year: d[0], month: d[1], day: d[2], hour: t[0], minute: t[1], lat: +b.lat, lng: +b.lng, place: b.place });
      var c = window.JTE.buildChart(new Date(Date.UTC(d[0], d[1] - 1, d[2], t[0], t[1]) - z.tzMinutes * 6e4), +b.lat, +b.lng);
      return window.JTE.avYears(c, new Date(), 5, (Date.now() - new Date(b.dob)) / YR < 18 ? ["shiksha"] : ["career", "dhan"], { gender: b.g === "female" ? "female" : "male" });
    });
  }
  /* the finished report (html) with the chapter before the closing page and one more line in the contents */
  function add(html, b) {
    return years(b).then(function (Y) {
      var at = html.search(/<section class="ch close/), nt = html.indexOf('<li class="tnote">'); if (at < 0 || nt < 0) return html;
      var n = (html.slice(html.lastIndexOf("<ol", nt), nt).match(/<li>/g) || []).length + 1, K = Object.keys(Y[0].areas), title = T("अगले पाँच साल: अच्छे और धीमे महीने", "The next five years: good and slower months");
      var ch = '<section class="ch np"><div class="chh"><span class="chn">' + T("अध्याय ", "Chapter ") + n + "</span><h2>" + title + '</h2><p class="chs">' + T("महादशा, अंतर्दशा, प्रत्यंतर और अष्टकवर्ग को मिलाकर", "From the mahadasha, antardasha, pratyantar and ashtakavarga together") + "</p></div>" +
        '<p class="intro">' + T("दशा बताती है कि समय किस विषय का है; अष्टकवर्ग के बिंदु बताते हैं कि उस समय गुरु, शनि और तेज़ ग्रह कितना सहारा देते हैं। दोनों को मिलाकर हर साल के सबसे अच्छे और सबसे धीमे महीने नीचे हैं। पूरे साल का फल पिछले अध्यायों में है; यह तालिका उस साल के भीतर सही महीना चुनने के लिए है।", "The dasha tells which matter a time belongs to; the ashtakavarga bindus tell how much Jupiter, Saturn and the faster planets support it then. Taken together they give the best and the slowest months of every year below. The result of a whole year is in the earlier chapters; this table is for choosing the month inside it.") + "</p>" +
        K.map(function (k) { return "<h3>" + AR[k] + '</h3><table class="grid"><thead><tr><th>' + T("साल", "Year") + "</th><th>" + T("अच्छे महीने", "Good months") + "</th><th>" + T("धीमे महीने", "Slower months") + "</th></tr></thead><tbody>" + Y.map(function (r) { var a = r.areas[k]; return "<tr><td><b>" + r.year + '</b></td><td class="g">' + span(a.best) + '</td><td class="c">' + span(a.slow) + "</td></tr>"; }).join("") + "</tbody></table>"; }).join("") +
        '<div class="yg"><h4>' + T("इसे कैसे काम में लें", "How to use it") + "</h4><p>" + (K[0] === "shiksha" ? T("अच्छे महीनों में कठिन विषय, परीक्षा की तैयारी और नए कोर्स रखिए। धीमे महीनों में दोहराना और आराम, दोनों ज़रूरी हैं।", "Keep hard subjects, exam work and new courses for the good months. In the slower months revise, and rest as well.") : T("अच्छे महीनों में आवेदन, बातचीत, नया काम या बड़ी ख़रीद की योजना रखिए। धीमे महीने बुरे नहीं होते; वे तैयारी, सीखने और बचत के लिए हैं।", "Plan applications, talks, new work or a large purchase for the good months. The slower months are not bad; they are for preparing, learning and saving.")) + "</p></div>" +
        '<p class="note">' + T("यह पारंपरिक गणना है, गारंटी नहीं। जन्म समय जितना सही होगा, महीने उतने सही होंगे।", "This is a traditional calculation, not a guarantee. The months are only as right as the birth time.") + "</p></section>";
      return html.slice(0, nt) + "<li>" + title + "</li>" + html.slice(nt, at) + ch + html.slice(at);
    });
  }
  window.JTVarsh = { years: years, add: add };
})();
