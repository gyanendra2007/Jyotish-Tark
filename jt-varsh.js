/* Jyotish Tark: the coming five years with their months, from the dasha (maha, antar, pratyantar) and the ashtakavarga bindus under Jupiter and Saturn
   together (hi, en, bn). Calculation: JTE.avYears in jt-engine.js; only words here. Needs the birth time and the city. Styles: jt-kundali.css (.vy). */
(function () {
  "use strict";
  if (window.JTVarsh) return;
  var G = document.documentElement.lang, I = /^bn/.test(G) ? 2 : /^en/.test(G) ? 1 : 0, T = function (h, e, b) { return [h, e, b][I]; }, YR = 365.25 * 864e5;
  var BASE = (document.currentScript && document.currentScript.src || "").replace(/jt-varsh\.js.*$/, "");
  var num = function (n) { return I === 2 ? String(n).replace(/\d/g, function (d) { return "০১২৩৪৫৬৭৮৯"[d]; }) : String(n); };
  var MO = T("जनवरी,फ़रवरी,मार्च,अप्रैल,मई,जून,जुलाई,अगस्त,सितंबर,अक्टूबर,नवंबर,दिसंबर", "January,February,March,April,May,June,July,August,September,October,November,December", "জানুয়ারি,ফেব্রুয়ারি,মার্চ,এপ্রিল,মে,জুন,জুলাই,আগস্ট,সেপ্টেম্বর,অক্টোবর,নভেম্বর,ডিসেম্বর").split(",");
  var mon = function (d) { return MO[new Date(+d + 198e5).getUTCMonth()]; }, span = function (w) { var a = mon(w.start), b = mon(w.end); return a === b ? a : T(a + " से " + b, a + " to " + b, a + " থেকে " + b); };
  var AR = { career: T("काम", "Work", "কাজ"), dhan: T("पैसा", "Money", "টাকা"), shiksha: T("पढ़ाई", "Studies", "পড়াশোনা") };
  var LV = [["धीमी रफ़्तार", "Slow pace", "ধীর গতি"], ["संतुलित", "Steady", "ভারসাম্যপূর্ণ"], ["तेज़ रफ़्तार", "Fast pace", "দ্রুত গতি"]];
  function js(src, have) { return new Promise(function (ok, no) { if (have()) return ok(); var s = document.createElement("script"); s.src = BASE + src; s.onload = ok; s.onerror = function () { s.remove(); no(new Error("net")); }; document.head.appendChild(s); }); }
  function load() { return Promise.all([js("astronomy.min.js?v=1", function () { return window.Astronomy; }), js("birth-chart-calculator.js?v=4", function () { return window.BirthChartCalculator; })]).then(function () { return js("jt-engine.js?v=7", function () { return window.JTE && window.JTE.avYears; }); }); }
  /* b: { dob "YYYY-MM-DD", time "HH:MM", lat, lng, place, g } */
  function years(b, n) {
    return load().then(function () {
      var d = b.dob.split("-").map(Number), t = b.time.split(":").map(Number), z = window.BirthChartCalculator.resolveHistoricalTzOffsetMinutes({ year: d[0], month: d[1], day: d[2], hour: t[0], minute: t[1], lat: +b.lat, lng: +b.lng, place: b.place });
      var c = window.JTE.buildChart(new Date(Date.UTC(d[0], d[1] - 1, d[2], t[0], t[1]) - z.tzMinutes * 6e4), +b.lat, +b.lng), age = (Date.now() - new Date(b.dob)) / YR;
      return window.JTE.avYears(c, new Date(), n || 5, age < 18 ? ["shiksha"] : ["career", "dhan"], { gender: b.g === "female" ? "female" : "male" });
    });
  }
  function row(k, a) {
    return '<div class="vy-a"><p><b>' + AR[k] + '</b><span class="vy-l l' + a.level + '"><i></i><i></i><i></i>' + LV[a.level][I] + "</span></p>" + (a.best || a.slow ? '<p class="vy-m">' + (a.best ? T("सबसे अच्छे महीने: ", "Best months: ", "সবচেয়ে ভালো মাস: ") + "<b>" + span(a.best) + "</b>" : "") + (a.slow ? (a.best ? "<br>" : "") + T("धीमे महीने: ", "Slower months: ", "ধীর মাস: ") + span(a.slow) : "") + "</p>" : "") + "</div>";
  }
  function show(host, b) {
    if (!host || !b || !/^\d{4}-\d\d-\d\d$/.test(b.dob || "") || !/^\d\d:\d\d/.test(b.time || "") || isNaN(parseFloat(b.lat)) || isNaN(parseFloat(b.lng))) return Promise.resolve(false);
    return years(b).then(function (Y) {
      host.innerHTML = '<div class="vy"><h2>' + T("अगले पाँच साल, महीनों के साथ", "The next five years, with their months", "পরের পাঁচ বছর, মাস সহ") + "</h2><p class='vy-n'>" + T("महादशा, अंतर्दशा, प्रत्यंतर और अष्टकवर्ग को मिलाकर। हर साल को आपके ही बाकी सालों से तौला गया है।", "From the mahadasha, antardasha, pratyantar and ashtakavarga together. Each year is weighed against your own other years.", "মহাদশা, অন্তর্দশা, প্রত্যন্তর ও অষ্টকবর্গ মিলিয়ে। প্রতিটি বছর আপনারই অন্য বছরগুলোর সঙ্গে তুলনা করা।") + "</p><ol>" +
        Y.map(function (r) { return '<li><h3>' + num(r.year) + "</h3><div>" + Object.keys(r.areas).map(function (k) { return row(k, r.areas[k]); }).join("") + "</div></li>"; }).join("") + "</ol><p class='vy-n'>" +
        T("धीमा साल बुरा नहीं होता; वह तैयारी, सीखने और बचत का समय है। यह पारंपरिक गणना है, गारंटी नहीं। जन्म समय जितना सही, महीने उतने सही।", "A slow year is not a bad one; it is for preparing, learning and saving. This is a traditional calculation, not a guarantee. The months are as right as the birth time.", "ধীর বছর খারাপ নয়; তা প্রস্তুতি, শেখা ও সঞ্চয়ের সময়। এটি প্রচলিত গণনা, নিশ্চয়তা নয়। জন্মসময় যত ঠিক, মাসও তত ঠিক।") + "</p></div>";
      try { if (window.gtag) window.gtag("event", "varsh_shown"); } catch (e) { /* */ }
      return true;
    }, function () { return false; });
  }
  window.JTVarsh = { show: show, years: years, span: span, level: function (n) { return LV[n][I]; } };
})();
