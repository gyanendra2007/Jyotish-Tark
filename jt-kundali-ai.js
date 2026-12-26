/* Jyotish Tark — the short page (jt-saar.js) that opens just before the free kundali: rashi, nakshatra, lagna, running dasha
   and Pandit Arjun's AI summary. On the kundali page jt-kundali.js shows it inside the page itself. Facts come from the same engine the chat uses (JTAI.factsFor). Not shown for the paid reports,
   for a chart typed in by hand, or again when the same kundali is only redrawn (language, view). */
(function () {
  "use strict";
  var last = "", $ = function (id) { return document.getElementById(id); }, val = function (id) { return ($(id) || {}).value || ""; };
  var EN_PAGE = /\/en\//.test(location.pathname);
  function details() {
    var p = $("birthPlace") || { dataset: {} };
    return { name: val("userName").trim(), dob: val("userDob"), time: val("birthTime").trim(), place: (p.value || "").trim(), lat: parseFloat(p.dataset.lat), lng: parseFloat(p.dataset.lng), gender: val("userGender") };
  }
  function ai() {     // the chat code holds the chart engine; load it if the page has not yet
    return window.JTAI ? Promise.resolve() : new Promise(function (ok, no) {
      var m = [].map.call(document.scripts, function (s) { return s.src; }).filter(function (s) { return /jt-ai\.js/.test(s); })[0], n = 0;
      if (!m) { var s = document.createElement("script"); s.src = (window.JT_BASE || "") + "jt-ai.js?v=151"; s.onerror = no; document.head.appendChild(s); }
      (function w() { if (window.JTAI) ok(); else if (n++ < 80) setTimeout(w, 150); else no(); })();
    });
  }
  document.addEventListener("jt:dossier-ready", function () {
    try {
      var q = new URLSearchParams(location.search), o = details(), man = $("enableChartToggle");
      if (!window.JTSaar || window.__jtWorkspace === "sampurna" || q.get("jtpaid") || q.get("jtadmin") || q.get("report") || (man && man.checked) || !o.dob) return;
      if (!o.time) { o.lat = 28.61; o.lng = 77.21; o.place = "India"; }     // only the date is known: planets are the same for all of India, houses are not used
      if (isNaN(o.lat)) return;
      var key = [o.name, o.dob, o.time, o.place].join("|"); if (key === last) return; last = key;
      var en = EN_PAGE || val("reportLang") === "en", T = function (h, x) { return en ? x : h; };
      var age = (Date.now() - new Date(o.dob)) / 31557600000, minor = age < 18;
      ai().then(function () { return window.JTAI.factsFor(o); }).then(function (R) {
        var nm = o.name && !/^seeker$/i.test(o.name) ? o.name : "", cards = [{ i: "🌙", t: T("चंद्र राशि", "Moon sign"), v: en ? R.moon[1] : R.moon[0] }, { i: "✨", t: T("जन्म नक्षत्र", "Birth star"), v: en ? R.nak[1] : R.nak[0] }];
        if (o.time) cards.push({ i: "🌅", t: T("लग्न", "Ascendant"), v: en ? R.asc[1] : R.asc[0] });
        cards.push({ i: "☀️", t: T("सूर्य राशि", "Sun sign"), v: en ? R.sun[1] : R.sun[0] });
        (window.JTKundali && window.JTKundali.saar ? window.JTKundali.saar : window.JTSaar.show)({
          lang: en ? "en" : "hi", persona: "arjun", ev: "kundali", cards: cards,
          h1: nm ? nm + T(" जी, आपकी कुंडली का सार", ", your kundali in short") : T("आपकी कुंडली का सार", "Your kundali in short"),
          sub: T("पहले काम की बातें पढ़ लीजिए, पूरी कुंडली नीचे के बटन से खुलेगी।", "Read the main points first. The full kundali opens from the button below."),
          now: R.dasha ? T("अभी <b>" + R.dasha.md[0] + "</b> की महादशा में <b>" + R.dasha.ad[0] + "</b> की अंतर्दशा चल रही है, " + (o.time ? "" : "लगभग ") + R.dasha.end[0] + " तक।", "You are in the <b>" + R.dasha.md[1] + "</b> mahadasha and <b>" + R.dasha.ad[1] + "</b> antardasha, until " + (o.time ? "" : "about ") + R.dasha.end[1] + ".") : "",
          askT: T("पंडित अर्जुन से पूछिए", "Ask Pandit Arjun"),
          qs: minor ? [T("पढ़ाई में किस विषय पर ध्यान देना चाहिए?", "Which subjects should I focus on?"), T("कौन-सा करियर ठीक रहेगा?", "Which career would suit me?")]
            : [T("मेरे लिए कौन-सा काम सबसे अच्छा है?", "Which work suits me best?"), T("मेरा अच्छा समय कब आएगा?", "When does my good time come?"), T("मुझे अभी कौन-सा उपाय करना चाहिए?", "Which remedy should I do now?")],
          btn: T("पूरी कुंडली देखें", "See my full kundali"),
          beforeAsk: function () { return window.JTAI.useChart(o); },     // the chat then answers from this kundali
          ai: { mode: "kundali", persona: "arjun", ctx: "READING LANGUAGE: " + (en ? "English" : "Hindi in Devanagari, simple everyday words") + "\nName: " + (nm || "not given") + "; age " + Math.floor(age) + (minor ? " (a minor: speak only of nature, studies and family support; nothing about marriage or love)" : "") + (o.time ? "" : "; birth time NOT given: do not speak of the ascendant or houses") + "\n" + R.facts,
            title: T("☀️ पंडित अर्जुन का सार", "☀️ Pandit Arjun’s summary"), load: T("आपकी कुंडली पढ़ी जा रही है…", "Reading your chart…"),
            note: T("यह सार AI ने आपकी कुंडली की गणना से लिखा है। यह मार्गदर्शन है, गारंटी नहीं।", "AI wrote this summary from your chart. It is guidance, not a guarantee."), q: "Write the short summary of this kundali." }
        });
      }).catch(function (x) { console.warn("kundali summary:", x); });
    } catch (x) { console.warn("kundali summary:", x); }
  });
})();
