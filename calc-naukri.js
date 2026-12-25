/* Jyotish Tark — "सरकारी नौकरी कब लगेगी?" — career, government job and exam reading from the visitor's chart.
   The chart goes to the site's AI (jt-ai.js useChart → the engine's career facts), and Pandit Arjun writes the reading
   (mode "career", rules in ai-prompt.txt). The same chart stays in the site chat for follow-up questions. */
(function () {
  "use strict";
  const C = window.JTCalc, { $, esc } = C;
  const EN = /\/en\//.test(location.pathname), T = (h, e) => (EN ? e : h);
  C.css();
  const GOALS = [["sarkari", "सरकारी नौकरी (सामान्य)", "Government job (any)"], ["upsc", "UPSC / राज्य PCS", "UPSC / state PCS"], ["ssc", "SSC / रेलवे / बैंक", "SSC / railways / banks"],
    ["police", "पुलिस / सेना", "Police / defence"], ["teacher", "शिक्षक (TET / CTET)", "Teaching (TET / CTET)"], ["neet", "NEET / JEE / प्रवेश परीक्षा", "NEET / JEE / entrance exam"], ["private", "प्राइवेट नौकरी / प्रमोशन", "Private job / promotion"]];
  const host = $("#calcHost");
  host.innerHTML = `<form id="nkForm" class="jc-f" novalidate>
      ${C.fields("nk", { timeReq: false })}
      <label>${T("आप किसकी तैयारी कर रहे हैं?", "What are you preparing for?")}<select id="nkGoal">${GOALS.map((g) => `<option value="${g[0]}">${esc(T(g[1], g[2]))}</option>`).join("")}</select></label>
      <label>${T("लिंग", "Gender")}<select id="nkGender"><option value="male">${T("पुरुष", "Male")}</option><option value="female">${T("स्त्री", "Female")}</option></select></label>
      <div class="jc-full"><button class="jc-btn" type="submit">☀️ ${T("मेरी नौकरी के योग देखें", "See my job prospects")}</button><p class="jc-err" id="nkErr" hidden></p></div>
    </form><div id="nkRes" class="jc-res" aria-live="polite"></div>`;
  C.placeSearch($("#nkPlace"), $("#nkPlaceList"));

  function loadAI() {
    if (window.JTAI) return Promise.resolve();
    return new Promise((ok, no) => { const s = document.createElement("script"); s.src = (window.JT_BASE || "") + "jt-ai.js?v=123"; s.onload = () => (window.JTAI ? ok() : no(new Error("ai"))); s.onerror = () => no(new Error("ai")); document.head.appendChild(s); });
  }
  $("#nkForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const err = $("#nkErr"), r = C.read("nk", { place: true }), o = r.o;
    if (!o.dob || isNaN(o.lat)) { err.textContent = T("कृपया जन्मतिथि और जन्म स्थान (सूची से चुनें) भरें।", "Please fill the date of birth and pick the place of birth from the list."); err.hidden = false; return; }
    err.hidden = true;
    o.gender = $("#nkGender").value;
    const goal = GOALS.find((g) => g[0] === $("#nkGoal").value) || GOALS[0];
    const q = T(`मेरी ${goal[1]} कब लगेगी? मेरी कुंडली में नौकरी और परीक्षा के योग बताइए।`, `When will I get a ${goal[2].toLowerCase()}? Tell me the job and exam indications in my chart.`);
    $("#nkRes").innerHTML = `<div id="nkAI"></div><div class="jc-act" id="nkAct" hidden>
        <a class="jc-btn" href="career-report.html">📊 ${T("करियर रिपोर्ट — अगले 10 साल का समय ₹99", "Career report — the next 10 years ₹99")}</a>
        <a class="jc-btn l" href="kundali-form.html?report=shiksha">${T("शिक्षा रिपोर्ट ₹99", "Education report ₹99")}</a>
        <button class="jc-btn l" type="button" id="nkAsk">💬 ${T("पंडित अर्जुन से और पूछें", "Ask Pandit Arjun more")}</button></div>`;
    const done = () => { $("#nkAct").hidden = false; };
    C.track("calc_naukri", { goal: goal[0] });
    loadAI().then(() => window.JTAI.useChart(o)).then(() => window.JTAI._context(q)).then((ctx) => {
      window.JTAIL.block($("#nkAI"), { mode: "career", persona: "arjun", lang: EN ? "en" : "hi", q, title: T("☀️ पंडित अर्जुन — आपकी नौकरी और परीक्षा के योग", "☀️ Pandit Arjun — your job and exam prospects"),
        ctx: "READING LANGUAGE: " + (EN ? "English" : "Hindi in Devanagari") + ".\nGoal: " + goal[2] + (o.time ? "" : "\nBirth time not given.") + "\n" + ctx, onDone: done, onFail: () => {
          $("#nkAI").innerHTML = `<p class="jc-note">${T("अभी विस्तृत उत्तर नहीं बन सका। नीचे से पंडित अर्जुन से सीधे पूछें — आपकी कुंडली जुड़ चुकी है।", "The detailed reading couldn't be written just now. Ask Pandit Arjun below — your chart is already added.")}</p>`; done();
        } });
    }).catch(() => { $("#nkAI").innerHTML = `<p class="jc-err">${T("कुंडली नहीं बन सकी — इंटरनेट जाँचकर दोबारा कोशिश करें।", "Couldn't make the chart — check the internet and try again.")}</p>`; });
    $("#nkAsk").addEventListener("click", () => {
      if (window.JTAI && window.JTAI.setPersona) window.JTAI.setPersona("arjun");
      const f = T("मेरी नौकरी के लिए कौन-सा उपाय सबसे अच्छा रहेगा?", "Which remedy is best for my job?");
      if (window.JT_ASK) window.JT_ASK(f); else if (window.JTAI && window.JTAI.openFloating) window.JTAI.openFloating(f);
    });
    $("#nkRes").scrollIntoView({ behavior: "smooth", block: "start" });
  });
})();
