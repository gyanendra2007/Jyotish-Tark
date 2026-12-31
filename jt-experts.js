/* Jyotish Tark — the named AI experts on pages (the same experts as in the site chat, jt-ai.js PERS).
   Loaded by jt-site.js on any page that has one of:
     <section data-jt-experts>          → the full "आज किससे पूछेंगे?" section (swipe cards on phones)
     <a data-jt-exp-strip href="#jhExperts"> → the small strip with their faces (hero)
     <div data-jt-expert="meera">       → one compact card for that topic's expert
   A card's question opens the chat with that expert chosen and asks it; Tara Didi's opens the tarot page.
   Shareable link: jyotishtark.in/?ask=meera opens the chat with that expert. No invented numbers on purpose. */
(function () {
  "use strict";
  var BN = document.documentElement.lang === "bn", BNX = window.JT_BN || {};
  var EN = document.documentElement.lang === "en" || /\/en\//.test(location.pathname), T = function (h, e) { return BN ? (BNX[e] || (window.JT_BNT && window.JT_BNT(e)) || e) : EN ? e : h; };
  var ROOT = (function () { var s = document.querySelector('script[src*="jt-site.js"]'); return s ? s.getAttribute("src").replace(/jt-site\.js.*$/, "") : ""; })();
  var X = {
    meera: { i: "💞", c: "#BE185D", n: ["आचार्या मीरा", "Acharya Meera"], s: ["मीरा जी", "Meera ji"], r: ["विवाह · प्रेम · मिलान · संतान", "Marriage · love · matching · children"],
      q: [["मेरी शादी किस साल होगी?", "Which year will I get married?"], ["क्या वो मुझसे सच्चा प्यार करता है?", "Does he truly love me?"], ["हमारी कुंडली कितनी मिलती है?", "How well do our charts match?"]] },
    arjun: { i: "☀️", c: "#C2410C", n: ["पंडित अर्जुन", "Pandit Arjun"], s: ["अर्जुन जी", "Arjun ji"], r: ["कुंडली · करियर · नौकरी · धन", "Kundali · career · jobs · money"],
      q: [["सरकारी नौकरी कब लगेगी?", "When will I get a government job?"], ["मेरे लिए कौन-सा करियर सही है?", "Which career suits me?"], ["धन लाभ कब होगा?", "When will money improve?"]] },
    devvrat: { i: "🕉️", c: "#B45309", n: ["गुरु देवव्रत", "Guru Devvrat"], s: ["गुरु जी", "Guru ji"], r: ["उपाय · मुहूर्त · साढ़ेसाती · गोचर", "Remedies · muhurat · Sade Sati · transits"],
      q: [["मेरी साढ़ेसाती कब ख़त्म होगी?", "When does my Sade Sati end?"], ["मेरे लिए सबसे सरल उपाय क्या है?", "What is the simplest remedy for me?"], ["गृह प्रवेश का शुभ मुहूर्त बताइए", "A good muhurat for griha pravesh"]] },
    tara: { i: "🃏", c: "#6D28D9", n: ["तारा दीदी", "Tara Didi"], s: ["तारा दीदी", "Tara Didi"], r: ["टैरो · हाँ या ना · आने वाले 3 महीने", "Tarot · yes or no · the next 3 months"],
      q: [["क्या मेरा एक्स वापस आएगा?", "Will my ex come back?"], ["इस नौकरी को स्वीकार करूँ या नहीं?", "Should I accept this job offer?"], ["अगले 3 महीने कैसे रहेंगे?", "How will the next 3 months go?"]] },
    num: { i: "🔢", c: "#1D4ED8", n: ["आचार्या अनन्या", "Acharya Ananya"], s: ["अनन्या जी", "Ananya ji"], r: ["अंक ज्योतिष · नाम · स्वभाव", "Numerology · name · nature"],
      q: [["क्या मेरे नाम की स्पेलिंग ठीक है?", "Is my name's spelling right for me?"], ["मेरा मूलांक मेरे बारे में क्या कहता है?", "What does my birth number say about me?"], ["मेरे लिए कौन-सा काम ठीक है?", "Which work suits me?"]] },
    kp: { i: "🎯", c: "#0F766E", n: ["आचार्य वेदांत", "Acharya Vedant"], s: ["वेदांत जी", "Vedant ji"], r: ["KP पद्धति · काम · धन · घर", "KP system · work · money · home"],
      q: [["मेरे लिए नौकरी ठीक है या व्यापार?", "Is a job or a business better for me?"], ["मेरी KP कुंडली में सबसे मज़बूत क्या है?", "What is strongest in my KP chart?"], ["अपने घर का योग कैसा है?", "How are the signs for my own home?"]] }
  };
  var ORDER = ["meera", "arjun", "num", "kp", "devvrat", "tara"];
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var CSS =
    ".jx{padding:30px 0 34px;background:radial-gradient(120% 70% at 50% 0%,#4A1230 0%,#2A0D1C 72%);color:#fff}.jx .jx-k{display:block;text-align:center;font-size:12px;letter-spacing:.14em;color:#F5D98B;font-weight:700}" +
    ".jx h2{margin:6px 0 4px;text-align:center;font-size:clamp(24px,5vw,34px);color:#FFF3D6!important}.jx .jx-sub{text-align:center;color:#EBD9C0!important;margin:0 0 18px;font-size:15px}" +
    ".jx-free{display:inline-block;background:#F5D98B;color:#4A1230!important;font-weight:800;border-radius:999px;padding:2px 10px;font-size:13px;white-space:nowrap}" +
    ".jx-row{display:grid;grid-template-columns:repeat(3,1fr);gap:14px}.jx-card{position:relative;display:flex;flex-direction:column;background:linear-gradient(180deg,#FFFBF2,#FFF2DA);color:#2B1810;border-radius:20px;padding:16px 15px;box-shadow:0 10px 26px rgba(0,0,0,.35)}" +
    ".jx-av{width:76px;height:76px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:36px;margin:0 auto 8px;box-shadow:0 0 0 4px #fff,0 0 0 6px #E8C77A,0 8px 22px rgba(0,0,0,.22)}" +
    ".jx-on{position:absolute;top:14px;right:14px;font-size:11.5px;color:#15803D;font-weight:700}.jx-n{text-align:center;font-size:19px;font-weight:800;color:#7A1F1F;margin:0}.jx-r{text-align:center;font-size:13px;color:#6B5444;margin:2px 0 10px}" +
    ".jx-q{display:block;width:100%;text-align:left;background:#fff;border:1px dashed #D9C7A3;border-radius:12px;padding:8px 10px;font:15px/1.4 Mukta,system-ui,sans-serif;color:#2B1810;margin:0 0 6px;cursor:pointer}.jx-q:hover{border-color:#B8892B;border-style:solid}" +
    ".jx-go{margin-top:auto;display:block;text-align:center;background:#7A1F1F;color:#fff!important;border:0;border-radius:12px;padding:11px;font:800 16px Mukta,system-ui,sans-serif;cursor:pointer;text-decoration:none}" +
    ".jx-call{margin-top:8px;display:block;width:100%;text-align:center;background:#fff;color:#15803D!important;border:2px solid #16A34A;border-radius:12px;padding:8px;font:800 15px Mukta,system-ui,sans-serif;cursor:pointer}.jx-call small{display:block;font-weight:600;font-size:12px;color:#166534}" +
    ".jx-note{text-align:center;font-size:12.5px;color:#C9A98A!important;margin:14px 0 0}" +
    "@media (max-width:900px){.jx-row{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;padding:4px 2px 6px;scrollbar-width:none}.jx-row::-webkit-scrollbar{display:none}.jx-card{flex:0 0 78%;scroll-snap-align:center}}" +
    ".jx-strip{display:inline-flex;align-items:center;gap:10px;margin:12px 0 4px;background:#fff;border:1.5px solid #E8C77A;border-radius:999px;padding:6px 14px 6px 6px;text-decoration:none!important;box-shadow:0 4px 14px rgba(122,31,31,.10)}" +
    ".jx-strip span{display:flex}.jx-strip i{width:30px;height:30px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-style:normal;font-size:15px;margin-left:-8px;box-shadow:0 0 0 2px #fff}.jx-strip i:first-child{margin-left:0}" +
    ".jx-strip b{font-size:14.5px;color:#7A1F1F!important}" +
    ".jx-one{display:flex;gap:14px;align-items:center;margin:22px auto;max-width:1120px;padding:14px 16px;border-radius:18px;background:linear-gradient(120deg,#FFF6E3,#FDEBD0);border:1.5px solid #E8C77A}" +
    ".jx-one .jx-av{width:58px;height:58px;font-size:28px;margin:0;flex:0 0 58px}.jx-one b{display:block;color:#7A1F1F;font-size:17px}.jx-one small{display:block;color:#6B5444;font-size:13px;margin-bottom:6px}" +
    ".jx-one .jx-qs{display:flex;flex-wrap:wrap;gap:6px}.jx-one .jx-q{width:auto;margin:0;border-radius:999px;padding:6px 12px;font-size:14px}";
  function css() { if (document.getElementById("jxCss")) return; var s = document.createElement("style"); s.id = "jxCss"; s.textContent = CSS; document.head.appendChild(s); }
  function track(ev, p) { try { if (window.gtag) window.gtag("event", ev, p || {}); } catch (e) { /* */ } }

  // open the chat with this expert (jt-ai.js reads window.JT_AI_PERSONA when it opens or asks)
  function ask(id, q) {
    track("expert_click", { persona: id, from: location.pathname });
    var tq = document.getElementById("ttAiQ");
    if (id === "tara" && tq) { if (q) { tq.value = q; tq.dispatchEvent(new Event("input", { bubbles: true })); } tq.scrollIntoView({ behavior: "smooth", block: "center" }); tq.focus(); return; }   // already on the tarot page
    if (id === "tara") { try { if (q) sessionStorage.setItem("jt-tarot-q", q); } catch (e) { /* */ } location.href = ROOT + (EN || BN ? "en/" : "") + "tarot.html#ttForm"; return; }
    window.JT_AI_PERSONA = id;
    if (window.JT_ASK) window.JT_ASK(q || "");
  }
  // open that expert's chat and the call screen on top (jt-ai.js reads JT_AI_CALLNOW)
  function call(id) {
    track("expert_call_click", { persona: id, from: location.pathname });
    window.JT_AI_CALLNOW = 1; window.JT_AI_PERSONA = id;
    if (window.JT_ASK) window.JT_ASK("");
  }
  function cardHTML(id, full) {
    var x = X[id], qs = x.q.slice(0, full ? 2 : 3);
    return '<div class="jx-card"><span class="jx-on">● ' + T("अभी उपलब्ध", "Available now") + '</span><div class="jx-av" style="background:' + x.c + '" aria-hidden="true">' + x.i + "</div>" +
      '<p class="jx-n">' + esc(T(x.n[0], x.n[1])) + '</p><p class="jx-r">' + esc(T(x.r[0], x.r[1])) + "</p>" +
      qs.map(function (q) { return '<button type="button" class="jx-q" data-x="' + id + '" data-q="' + esc(T(q[0], q[1])) + '">💬 “' + esc(T(q[0], q[1])) + "”</button>"; }).join("") +
      '<button type="button" class="jx-go" data-x="' + id + '" data-q="">' + esc(id === "tara" ? T("तारा दीदी से टैरो खुलवाएँ →", "Get a tarot reading →") : T(x.s[0] + " से पूछें →", "Ask " + x.s[1] + " →")) + "</button>" +
      (!/^(meera|arjun|devvrat)$/.test(id) ? "" : '<button type="button" class="jx-call" data-call="' + id + '">📞 ' + esc(T("कॉल पर बात करें", "Talk on a call")) + "<small>" + T("₹99 · 10 मिनट — पहली कॉल 2 मिनट मुफ़्त", "₹99 · 10 min — first call 2 min free") + "</small></button>") + "</div>";
  }
  function bind(root) {
    root.addEventListener("click", function (e) { var cb = e.target.closest("[data-call]"); if (cb) { e.preventDefault(); call(cb.getAttribute("data-call")); return; } var b = e.target.closest("[data-x]"); if (!b) return; e.preventDefault(); ask(b.getAttribute("data-x"), b.getAttribute("data-q")); });
  }
  function section(el) {
    el.classList.add("jx"); if (!el.id) el.id = "jhExperts";
    el.innerHTML = '<div class="jh-wrap"><span class="jx-k">' + T("ज्योतिष तर्क के विशेषज्ञ", "JYOTISH TARK'S EXPERTS") + "</span><h2>" + T("आज किससे पूछेंगे?", "Whom will you ask today?") + "</h2>" +
      '<p class="jx-sub">' + T("अपने सवाल के विशेषज्ञ चुनें", "Pick the expert for your question") + ' · <span class="jx-free">' + T("रोज़ 11 प्रश्न मुफ़्त", "11 free questions a day") + "</span></p>" +
      '<div class="jx-row">' + ORDER.map(function (id) { return cardHTML(id, true); }).join("") + "</div>" +
      '<p class="jx-note">' + T("आपकी कुंडली जोड़ने पर उत्तर आपकी अपनी कुंडली से आते हैं।", "Add your chart and the answers come from your own kundali.") + "</p></div>";
    bind(el);
  }
  function strip(el) {
    el.className = (el.className + " jx-strip").trim();
    el.innerHTML = "<span>" + ORDER.map(function (id) { return '<i style="background:' + X[id].c + '" aria-hidden="true">' + X[id].i + "</i>"; }).join("") + "</span><b>" + T("AI विशेषज्ञों से पूछें, रोज़ 11 प्रश्न मुफ़्त →", "Ask our AI experts, 11 free questions a day →") + "</b>";
    el.addEventListener("click", function () { track("expert_strip_click", {}); });
  }
  function one(el) {
    var id = el.getAttribute("data-jt-expert"), x = X[id]; if (!x) return;
    el.className = (el.className + " jx-one no-print").trim();
    el.innerHTML = '<div class="jx-av" style="background:' + x.c + '" aria-hidden="true">' + x.i + "</div><div><b>" + esc(T(x.n[0] + " से पूछें", "Ask " + x.n[1])) + "</b><small>" + esc(T(x.r[0], x.r[1])) + " · " + T("रोज़ 11 प्रश्न मुफ़्त", "11 free questions a day") + '</small><div class="jx-qs">' +
      x.q.map(function (q) { return '<button type="button" class="jx-q" data-x="' + id + '" data-q="' + esc(T(q[0], q[1])) + '">💬 ' + esc(T(q[0], q[1])) + "</button>"; }).join("") + "</div></div>";
    bind(el);
  }
  function start() {
    var secs = document.querySelectorAll("[data-jt-experts]"), strips = document.querySelectorAll("[data-jt-exp-strip]"), ones = document.querySelectorAll("[data-jt-expert]");
    if (secs.length || strips.length || ones.length) css();
    Array.prototype.forEach.call(secs, section); Array.prototype.forEach.call(strips, strip); Array.prototype.forEach.call(ones, one);
    // shareable link: ?ask=meera opens the chat with that expert
    var mc = location.search.match(/[?&]call=(meera|arjun|devvrat)\b/);   // jyotishtark.in/?call=arjun opens the call screen
    if (mc) { var tc = 0; (function goc() { if (window.JT_ASK) call(mc[1]); else if (tc++ < 40) setTimeout(goc, 150); })(); }
    var m = location.search.match(/[?&]ask=(meera|arjun|devvrat|tara|num|kp)\b/);
    if (m) { track("expert_link_open", { persona: m[1] }); var tries = 0; (function go() { if (m[1] === "tara") return ask("tara", ""); if (window.JT_ASK) ask(m[1], ""); else if (tries++ < 40) setTimeout(go, 150); })(); }
  }
  window.JTExperts = { ask: ask, call: call, X: X };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
