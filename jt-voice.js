/* Jyotish Tark — 🎤 speak instead of type. JTVoice.attach(textarea, { lang: "hi" | "en", before: element })
   puts a mic button next to a question box; speech goes into the box (Hindi → hi-IN, English → en-IN), live as it is heard.
   Uses the browser's own speech recognition (free; Chrome/Edge/Android, Safari 14.5+). Where it is missing, no button appears. */
(function () {
  "use strict";
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  var CSS = ".jtv.jtv{flex:0 0 auto;display:inline-flex;align-items:center;justify-content:center;min-width:46px;min-height:46px;border:1.5px solid #D9C7A3;border-radius:12px;background:#FFFBF2;color:#7A1F1F;font-size:16px;font-weight:600;gap:6px;cursor:pointer;padding:0 10px}" +
    ".jtv.jtv:hover{border-color:#B8892B}.jtv.jtv.on{background:#B91C1C;border-color:#B91C1C;color:#fff;animation:jtvp 1.2s ease-in-out infinite}" +
    "@keyframes jtvp{0%,100%{box-shadow:0 0 0 0 rgba(185,28,28,.45)}50%{box-shadow:0 0 0 8px rgba(185,28,28,0)}}@media (prefers-reduced-motion:reduce){.jtv.jtv.on{animation:none}}" +
    ".jtv-tip{font-size:13px;color:#B91C1C;margin:4px 2px 0;min-height:0}";
  var active = null;                                     // one microphone at a time
  function attach(ta, o) {
    if (!SR || !ta || ta.dataset.jtv) return null;
    o = o || {}; ta.dataset.jtv = "1";
    if (!document.getElementById("jtvCss")) { var st = document.createElement("style"); st.id = "jtvCss"; st.textContent = CSS; document.head.appendChild(st); }
    var en = o.lang === "en";
    var b = document.createElement("button");
    b.type = "button"; b.className = "jtv"; var idle = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3"/></svg>' + (o.label ? "<span>" + o.label + "</span>" : ""); b.innerHTML = idle;
    b.setAttribute("aria-label", en ? "Speak your question" : "बोलकर पूछें"); b.title = en ? "Speak your question" : "बोलकर पूछें";
    (o.before && o.before.parentNode ? o.before.parentNode.insertBefore(b, o.before) : ta.insertAdjacentElement("afterend", b));
    var tip = null;
    function say(msg) {
      if (!tip) { tip = document.createElement("p"); tip.className = "jtv-tip"; tip.setAttribute("role", "status"); (ta.closest("form") || ta.parentNode).insertAdjacentElement("afterend", tip); }
      tip.textContent = msg || "";
    }
    var rec = null, base = "", listening = false;
    function stop() { listening = false; b.classList.remove("on"); b.innerHTML = idle; b.setAttribute("aria-pressed", "false"); if (rec) { try { rec.stop(); } catch (e) { /* */ } } if (active === stop) active = null; }
    b.addEventListener("click", function () {
      if (listening) { stop(); return; }
      if (active) active();                              // stop any other box that is listening
      rec = new SR();
      rec.lang = o.lang === "bn" ? "bn-IN" : en ? "en-IN" : "hi-IN"; rec.interimResults = true; rec.continuous = false; rec.maxAlternatives = 1;
      base = ta.value.replace(/\s+$/, ""); if (base) base += " ";
      rec.onresult = function (ev) {
        var txt = "";
        for (var i = 0; i < ev.results.length; i++) txt += ev.results[i][0].transcript;
        ta.value = (base + txt).slice(0, Number(ta.getAttribute("maxlength")) || 700);
        ta.dispatchEvent(new Event("input", { bubbles: true }));
      };
      rec.onerror = function (ev) {
        var m = ev && ev.error;
        say(m === "not-allowed" || m === "service-not-allowed" ? (en ? "Please allow the microphone for this site in your browser." : "कृपया ब्राउज़र में इस साइट के लिए माइक की अनुमति दें।")
          : m === "no-speech" ? (en ? "Didn't hear anything — tap 🎤 and speak again." : "कुछ सुनाई नहीं दिया — 🎤 दबाकर फिर बोलें।")
          : m === "network" ? (en ? "Voice needs internet — please type instead." : "बोलने के लिए इंटरनेट चाहिए — कृपया लिखकर पूछें।") : "");
        stop();
      };
      rec.onend = function () { stop(); ta.focus(); };
      try { rec.start(); } catch (e) { say(en ? "Voice is not available here — please type." : "यहाँ बोलकर पूछना उपलब्ध नहीं है — कृपया लिखें।"); return; }
      listening = true; active = stop; say(en ? "Listening… speak now" : "सुन रहे हैं… अब बोलिए");
      b.classList.add("on"); b.textContent = o.label ? "⏹ " + (en ? "Stop" : "रोकें") : "⏹"; b.setAttribute("aria-pressed", "true");
      try { if (window.gtag) window.gtag("event", "voice_input", { page_location: location.href }); } catch (e) { /* */ }
    });
    ta.addEventListener("input", function () { if (!listening && tip && tip.textContent) say(""); });
    return b;
  }
  window.JTVoice = { attach: attach, supported: !!SR };
})();
