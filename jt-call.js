/* ==========================================================================
   Jyotish Tark — voice call with an expert (Pandit Arjun, Acharya Meera, Guru Devvrat).
   Loaded only when a visitor presses 📞. Plans: ₹99 = 10 minutes, or ₹11 a minute (packs);
   the first call from a browser gets 2 free minutes. Unused minutes stay for the next call.
   How it works: our Apps Script checks the minutes and gives a short-lived Google token; the browser
   then talks to Google's live voice model directly (mic → 16 kHz PCM, voice ← 24 kHz PCM).
   The Apps Script measures the time itself (start → heartbeats → end), so the bill is fair both ways.
   window.JTCall.open({ persona, hasChart, getCtx: () => Promise<string>, addChart: fn })
   ========================================================================== */
(function () {
  "use strict";
  if (window.JTCall) return;
  var API = "https://script.google.com/macros/s/AKfycbw1dACJE9HKwOxwmsMlTJQWP3mQ2BsoIXme2FpHO1WnWut2O3_4slsNQkM1RlKCfgNr/exec";
  var WS = "wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContentConstrained?access_token=";
  var EN = (document.documentElement.getAttribute("lang") || "").toLowerCase() === "en";
  var BN = (document.documentElement.getAttribute("lang") || "").toLowerCase() === "bn", BNX = window.JT_BN || {};
  var T = function (h, e, b) { return BN ? (b || BNX[e] || (window.JT_BNT && window.JT_BNT(e)) || e) : EN ? e : h; };
  var BASE = (function () { var s = document.querySelector('script[src*="jt-call.js"]') || document.querySelector('script[src*="jt-site.js"]'); try { return new URL(".", s.src).href; } catch (e) { return location.origin + "/"; } })();
  var P = {
    arjun: { n: ["पंडित अर्जुन", "Pandit Arjun"], s: ["अर्जुन जी", "Arjun ji"], r: ["कुंडली · करियर · नौकरी · धन", "Kundali · career · jobs · money"], i: "☀️", c: "#C2410C" },
    meera: { n: ["आचार्या मीरा", "Acharya Meera"], s: ["मीरा जी", "Meera ji"], r: ["विवाह · प्रेम · मिलान · संतान", "Marriage · love · matching · children"], i: "💞", c: "#BE185D" },
    devvrat: { n: ["गुरु देवव्रत", "Guru Devvrat"], s: ["गुरु जी", "Guru ji"], r: ["उपाय · मुहूर्त · साढ़ेसाती · गोचर", "Remedies · muhurat · Sade Sati · transits"], i: "🕉️", c: "#B45309" }
  };
  var PACKS = [5, 15, 30];   // ₹11 a minute

  // ---------- small helpers ----------
  function esc(t) { return String(t == null ? "" : t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function lsGet(k, d) { try { var v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* private mode */ } }
  function calls() { try { return JSON.parse(lsGet("jt-calls", "[]")).slice(-10); } catch (e) { return []; } }
  function addCall(oid) { if (!/^JTAI(CALL|MIN)\d{12}[A-Z0-9]{4}$/.test(oid)) return; var a = calls(); if (a.indexOf(oid) < 0) a.push(oid); lsSet("jt-calls", JSON.stringify(a.slice(-10))); }
  function sid() { var x = lsGet("jt-ai-sid", ""); if (!x) { x = Math.random().toString(36).slice(2, 12) + Date.now().toString(36); lsSet("jt-ai-sid", x); } return x; }
  function acct() { try { var a = JSON.parse(lsGet("jt-acct", "null")); return (a && a.token) || ""; } catch (e) { return ""; } }
  function who() { return { dost: lsGet("jt-dost", "") || undefined, sid: sid(), owner: lsGet("jt-owner", "") || undefined, token: acct() || undefined, calls: calls(), lang: BN ? "bn" : EN ? "en" : "hi" }; }
  var TESTRUN; try { TESTRUN = localStorage.getItem("jt-test") || undefined; } catch (e) { /* */ }
  function post(action, extra) {
    return fetch(API, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(Object.assign({ action: action, test: TESTRUN }, who(), extra || {})) })
      .then(function (r) { return r.json(); });
  }
  function beacon(action, extra) {
    var body = JSON.stringify(Object.assign({ action: action }, who(), extra || {}));
    try { if (navigator.sendBeacon && navigator.sendBeacon(API, new Blob([body], { type: "text/plain;charset=utf-8" }))) return; } catch (e) { /* */ }
    try { fetch(API, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: body, keepalive: true }); } catch (e) { /* */ }
  }
  function track(ev, p) { try { if (window.gtag) window.gtag("event", ev, p || {}); } catch (e) { /* */ } }
  function script(src) {
    return new Promise(function (ok, no) {
      if (document.querySelector('script[data-jtc="' + src + '"]')) return ok();
      var s = document.createElement("script"); s.src = BASE + src; s.async = true; s.setAttribute("data-jtc", src);
      s.onload = function () { ok(); }; s.onerror = function () { s.remove(); no(new Error(src)); }; document.head.appendChild(s);
    });
  }
  function mmss(sec) { sec = Math.max(0, Math.round(sec)); return Math.floor(sec / 60) + ":" + ("0" + (sec % 60)).slice(-2); }
  function minsText(sec) {
    var m = Math.floor(sec / 60), s = sec % 60;
    if (BN) return (m ? m + " মিনিট" : "") + (s ? (m ? " " : "") + s + " সেকেন্ড" : "");
    return EN ? (m ? m + " min" : "") + (s ? (m ? " " : "") + s + " sec" : "") : (m ? m + " मिनट" : "") + (s ? (m ? " " : "") + s + " सेकंड" : "");
  }
  function b64(buf) { var u = new Uint8Array(buf), s = "", CH = 0x8000; for (var i = 0; i < u.length; i += CH) s += String.fromCharCode.apply(null, u.subarray(i, i + CH)); return btoa(s); }
  function unb64(t) { var s = atob(t), u = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u.buffer; }

  // ---------- look ----------
  var CSS =
    ".jtc{position:fixed;inset:0;z-index:2147483600;display:flex;align-items:stretch;justify-content:center;background:rgba(20,6,12,.55);font-family:Mukta,system-ui,sans-serif}" +
    ".jtc-box{position:relative;width:100%;max-width:460px;display:flex;flex-direction:column;overflow-y:auto;background:#4D1A1D;color:#F9EFDC;padding:max(16px,env(safe-area-inset-top)) 18px max(18px,env(safe-area-inset-bottom))}" +
    ".jtc-box>*{flex:none}" +   // the box scrolls: a part must never shrink under its own text
    "@media (min-width:520px){.jtc{align-items:center}.jtc-box{max-height:94vh;border-radius:8px}}" +
    ".jtc-x{position:absolute;top:max(12px,env(safe-area-inset-top));right:12px;width:44px;height:44px;border-radius:8px;border:0;background:none;color:#fff;font-size:20px;cursor:pointer}" +
    ".jtc-av{flex:none;width:80px;height:80px;border-radius:50%;margin:20px auto 12px;display:flex;align-items:center;justify-content:center;background:#F3E2C0;color:#651A1B;font:400 38px/1 'Tiro Devanagari Hindi','Tiro Bangla',Georgia,serif;position:relative}" +
    ".jtc-av.talk::after{content:'';position:absolute;inset:-14px;border-radius:50%;border:3px solid #F5D98B;animation:jtcP 1.1s ease-out infinite}@keyframes jtcP{from{opacity:.9;transform:scale(.92)}to{opacity:0;transform:scale(1.18)}}" +
    ".jtc h2{margin:0;text-align:center;font-size:24px;font-weight:400;font-family:'Tiro Devanagari Hindi','Tiro Bangla',Georgia,serif;color:#F9EFDC}.jtc .jtc-r{margin:2px 0 0;text-align:center;font-size:16px;color:#EBD9C0}" +
    ".jtc-hon{margin:10px auto 0;text-align:center;font-size:15px;color:#C9A98A;max-width:360px}" +
    ".jtc-card{margin:14px 0 0;padding:16px;border-radius:8px;background:#FFFFFF;color:#2B1810}" +
    ".jtc-card h3{margin:0 0 10px;font-size:18px;color:#2B1810}.jtc-card p{margin:0 0 8px;font-size:15px;line-height:1.5;color:#5B4636}" +
    ".jtc-go{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;margin:16px 0 0;padding:15px;border:0;border-radius:8px;background:#F3E2C0;color:#4D1A1D;font:600 19px Mukta,system-ui,sans-serif;cursor:pointer}" +
    ".jtc-go[disabled]{opacity:.6;cursor:wait}.jtc-bal{margin:10px 0 0;text-align:center;font-size:15px;color:#F5D98B;font-weight:700}" +
    ".jtc-plan{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;margin:0 0 8px;padding:12px 14px;border-radius:8px;border:1.5px solid #A08A6C;background:#fff;color:#2B1810;font:600 17px Mukta,system-ui,sans-serif;cursor:pointer;text-align:left}" +
    ".jtc-plan b{font-size:18px;color:#7A1F1F}.jtc-plan small{display:block;font-size:15px;color:#6B5444;font-weight:400}.jtc-plan.best{border-color:#7A1F1F}" +
    ".jtc-tag{display:inline-block;margin-left:6px;padding:1px 8px;border-radius:4px;background:#7A1F1F;color:#fff;font-size:15px;font-weight:700;vertical-align:2px}" +
    ".jtc-packs{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 8px}.jtc-packs button{flex:1 1 30%;min-height:48px;padding:8px 4px;border-radius:8px;border:1.5px solid #A08A6C;background:#fff;color:#2B1810;font:600 16px Mukta,system-ui,sans-serif;cursor:pointer}" +
    ".jtc-row{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:0 0 8px}.jtc-row label{display:flex;flex-direction:column;gap:3px;font-size:15px;color:#4A3628;min-width:0}" +
    ".jtc-row input{width:100%;box-sizing:border-box;min-width:0;height:48px;padding:0 12px;border-radius:8px;border:1.5px solid #A08A6C;font:17px Mukta,system-ui,sans-serif;background:#fff;color:#2B1810;-webkit-appearance:none;appearance:none}" +
    ".jtc-err{min-height:1em;margin:4px 0 0;color:#B3261E;font-size:16px;font-weight:600}.jtc-box>.jtc-err{color:#FCA5A5;text-align:center}" +
    ".jtc-chart{display:flex;align-items:center;gap:10px;margin:12px 0 0;padding:10px 12px;border-radius:8px;background:rgba(255,255,255,.08);font-size:16px;line-height:1.45;color:#F9EFDC}.jtc-chart>span{flex:1;min-width:0}.jtc-chart b{display:block}.jtc-chart button{margin-left:auto;flex:none;min-height:44px;padding:6px 12px;border-radius:8px;border:1px solid #EBD9C0;background:none;color:#F9EFDC;font:600 16px Mukta,system-ui,sans-serif;cursor:pointer}" +
    ".jtc-st{margin:6px 0 0;text-align:center;font-size:15px;color:#EBD9C0;min-height:1.4em}.jtc-tm{margin:4px 0 0;text-align:center;font:800 40px/1 Mukta,system-ui,sans-serif;letter-spacing:.02em;color:#fff;font-variant-numeric:tabular-nums}.jtc-tm.low{color:#FCA5A5}" +
    ".jtc-wait{margin:12px 0 0;padding:12px 14px;border-radius:8px;border:1px solid rgba(233,194,122,.45);background:rgba(233,194,122,.1);text-align:left}.jtc-wait[hidden]{display:none}.jtc-wait small{display:block;color:#EBD9C0;font-size:15px}.jtc-wait b{display:block;color:#fff;font-size:16.5px;line-height:1.45;margin:2px 0 8px}.jtc-wait span{display:block;color:#F5D98B;font-size:15px}.jtc-wait i{display:block;height:3px;border-radius:3px;margin:9px 0 0;background:linear-gradient(90deg,transparent,#E9C27A,transparent);background-size:45% 100%;background-repeat:no-repeat;animation:jtcw 1.5s linear infinite}@keyframes jtcw{from{background-position:-80% 0}to{background-position:180% 0}}@media (prefers-reduced-motion:reduce){.jtc-wait i{animation:none}}" +
    ".jtc-cap{flex:1;min-height:120px;margin:16px 0 0;padding:12px 14px;border-radius:8px;background:rgba(0,0,0,.22);font-size:17px;line-height:1.55;overflow-y:auto}.jtc-cap p{margin:0 0 8px}.jtc-cap .u{color:#EBD9C0;font-size:16px}" +
    ".jtc-ctl{display:flex;justify-content:center;gap:28px;margin:16px 0 4px}.jtc-ctl button{width:68px;height:68px;border-radius:50%;border:0;font-size:28px;cursor:pointer;color:#fff}" +
    ".jtc-mute{background:rgba(255,255,255,.16)}.jtc-mute[aria-pressed=true]{background:#fff;color:#4D1A1D}.jtc-end{background:#B3261E}" +
    ".jtc-ctl small{display:block;text-align:center;font-size:15px;color:#EBD9C0;margin-top:4px}" +
    ".jtc-sum{text-align:center}.jtc-sum .big{font:800 30px Mukta,system-ui,sans-serif;color:#fff;margin:8px 0 0}.jtc-btns{display:grid;gap:8px;margin:16px 0 0}" +
    ".jtc-btn2{min-height:48px;padding:9px 12px;border-radius:8px;border:1.5px solid #EBD9C0;background:transparent;color:#F9EFDC;font:600 17px Mukta,system-ui,sans-serif;cursor:pointer}" +
    ".jtc-save{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:10px 0 0}.jtc-save button{min-height:48px;border-radius:8px;border:1.5px solid #EBD9C0;background:none;color:#F9EFDC;font:600 16px Mukta,system-ui,sans-serif;cursor:pointer}" +
    ".jtc details{margin:14px 0 0;text-align:left;background:rgba(0,0,0,.2);border-radius:8px;padding:10px 12px}.jtc summary{cursor:pointer;font-weight:700;color:#F5D98B}.jtc details p{font-size:16px;line-height:1.5;margin:8px 0 0}" +
    ".jtc-live{display:block;width:max-content;max-width:100%;margin:10px auto 0;padding:0;font-size:16px;font-weight:600}.jtc-live.ok{color:#86EFAC}.jtc-live.no{color:#FCA5A5}.jtc-live.mid{color:#FDE68A}" +
    ".jtc-btn2.full{display:block;width:100%;margin:10px 0 0}" +
    ".jtc-keep{display:flex;align-items:flex-start;gap:10px;min-height:44px;margin:14px 0 0;font-size:15px;line-height:1.5;color:#EBD9C0;text-align:left;cursor:pointer}.jtc-keep,.jtc-keep span{color:#EBD9C0!important}.jtc-keep input{flex:none;width:22px;height:22px;margin:1px 0 0;accent-color:#E9C46A}" +
    ".jtc-note{margin:12px 0 0;text-align:center;font-size:15px;color:#EBD9C0}" +
    "html.jtd body .jtc .jtc-av,html.jtd body .jtc .jtc-go{background:#F3E2C0!important;color:#4D1A1D!important}" +
    "@media (prefers-reduced-motion:reduce){.jtc-av.talk::after{animation:none;opacity:.8}}";
  function css() { if (document.getElementById("jtcCss")) return; var s = document.createElement("style"); s.id = "jtcCss"; s.textContent = CSS; document.head.appendChild(s); }

  // ---------- state ----------
  var ov = null, box = null, O = {}, C = null;   // C = the live call
  function close() {
    if (C && !C.over) return;   // the end button finishes a live call first
    if (ov) ov.remove(); ov = null; document.documentElement.style.overflow = "";
  }
  function shell() {
    css();
    if (!ov) {
      ov = document.createElement("div"); ov.className = "jtc"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true");
      ov.innerHTML = '<div class="jtc-box"></div>'; document.body.appendChild(ov); box = ov.firstChild;
      document.documentElement.style.overflow = "hidden";
      ov.addEventListener("click", function (e) { if (e.target === ov) close(); });
    }
    return box;
  }
  function head(p) {
    return '<button type="button" class="jtc-x" data-c="x" aria-label="' + T("बंद करें", "Close") + '">✕</button>' +
      '<div class="jtc-av" aria-hidden="true">' + esc((T(p.n[0], p.n[1]).split(" ")[1] || "J").match(/^.[\u093E-\u094C\u09BE-\u09CC]?/)[0]) + "</div><h2>" + esc(T(p.n[0], p.n[1])) + '</h2><p class="jtc-r">' + esc(T(p.r[0], p.r[1])) + "</p>";
  }

  // ---------- screen 1: minutes and plans ----------
  function open(o) {
    O = o || {}; var p = P[O.persona]; if (!p) return;
    if (C && !C.over) return;
    C = null;
    track("call_open", { persona: O.persona });
    var b = shell();
    b.innerHTML = head(p) + '<p class="jtc-st">' + T("जानकारी आ रही है…", "Checking your minutes…") + "</p>";
    b.onclick = onClick;
    post("callinfo").then(function (r) { plans(r); }).catch(function () { plans({ ok: false, error: "net" }); });
  }
  var lastInfo = null;
  function chartLine() {
    var d = O.chartInfo && O.chartInfo(); if (!d || !d.dob) return "";
    var p = d.dob.split("-"), t = String(d.time || "").split(":"), h = +t[0];
    var M = T("जनवरी,फ़रवरी,मार्च,अप्रैल,मई,जून,जुलाई,अगस्त,सितंबर,अक्टूबर,नवंबर,दिसंबर", "Jan,Feb,Mar,Apr,May,Jun,Jul,Aug,Sep,Oct,Nov,Dec").split(",");
    var tm = t.length < 2 ? T("समय नहीं दिया", "time not given") : T(h < 4 ? "रात " : h < 12 ? "सुबह " : h < 16 ? "दोपहर " : h < 19 ? "शाम " : "रात ", "") + (h % 12 || 12) + ":" + t[1] + T("", h < 12 ? " AM" : " PM");
    return [d.name, +p[2] + " " + M[+p[1] - 1] + " " + p[0], tm, String(d.place || "").split(",")[0]].filter(String).join(" · ");
  }
  function plans(info, msg) {
    var p = P[O.persona], b = shell(), sec = info && info.ok ? Math.round(info.seconds || 0) : 0;
    var buyer = {}; try { buyer = JSON.parse(lsGet("jt-call-buyer", "{}")) || {}; } catch (e) { buyer = {}; }
    if (info && info.error === "off") { b.innerHTML = head(p) + '<div class="jtc-card"><p>' + T("कॉल सेवा अभी बंद है। आप चैट में अपना प्रश्न लिख सकते हैं।", "Calls are switched off right now. You can type your question in the chat.") + "</p></div>"; return; }
    var can = sec >= 20 || (info && info.owner);
    var freeOnly = !!(info && !info.owner && sec && info.paid === false), busy = !!(info && info.busy), fbusy = !!(info && info.freeBusy && freeOnly);
    var live = !info || !info.ok ? "" : busy ? '<span class="jtc-live no">● ' + T(p.s[0] + " अभी दूसरी कॉल पर हैं", p.s[1] + " is on another call") + "</span>" :
      fbusy ? '<span class="jtc-live mid">● ' + T("AI एक्सपर्ट · मुफ़्त लाइन अभी भरी है", "AI expert · free line is full right now") + "</span>" : '<span class="jtc-live ok">● ' + T("AI एक्सपर्ट · अभी उपलब्ध", "AI expert · available now") + "</span>";
    var wait = '<button type="button" class="jtc-go" data-c="again">' + T("थोड़ी देर में फिर देखें", "Check again in a while") + "</button>" +
      '<button type="button" class="jtc-btn2 full" data-c="done">' + T("तब तक चैट में पूछें", "Meanwhile, ask in the chat") + "</button>";
    lastInfo = info;
    var chart = O.hasChart ? '<div class="jtc-chart"><span>' + (chartLine() ? T("उत्तर इस कुंडली से आएँगे: ", "Answers will come from this chart: ", "এই কুণ্ডলী থেকে উত্তর আসবে: ") + "<b>" + esc(chartLine()) + "</b>" : T("आपकी कुंडली जुड़ी है — उत्तर उसी से आएँगे।", "Your chart is added — answers come from it.")) + "</span>" + (O.dropChart ? '<button type="button" data-c="notmine">' + T("यह मेरी नहीं है", "Not mine", "এটা আমার নয়") + "</button>" : "") + "</div>" :
      '<div class="jtc-chart"><span>' + T("कुंडली नहीं जुड़ी — अपने बारे में सटीक उत्तर के लिए पहले जोड़ें।", "No chart yet — add it first for answers about you.") + "</span>" + (O.addChart ? '<button type="button" data-c="chart">' + T("कुंडली जोड़ें", "Add chart") + "</button>" : "") + "</div>";
    b.innerHTML = head(p) + chart +
      live +
      (can && busy ? '<p class="jtc-bal">' + T("सभी लाइनें अभी व्यस्त हैं — आमतौर पर 5–10 मिनट में खाली हो जाती हैं।", "All lines are busy — they usually free up in 5–10 minutes.") + "</p>" + wait :
       can && fbusy ? '<p class="jtc-bal">' + T("मुफ़्त मिनट तब मिलते हैं जब लाइन खाली हो। अभी तुरंत बात करनी हो तो नीचे से मिनट लें।", "Free minutes are given when a line is free. To talk right now, get minutes below.") + "</p>" + wait :
       can ? '<p class="jtc-bal">' + (info.owner ? T("मालिक मोड — बिना सीमा", "Owner mode — no limit") : info.free && info.free >= sec ? T("पहली कॉल के " + minsText(sec) + " मुफ़्त 🎁", "Your first call: " + minsText(sec) + " free 🎁").replace(" 🎁", "") : T("आपके पास " + minsText(sec) + " बाकी", "You have " + minsText(sec) + " left")) + "</p>" +
        '<button type="button" class="jtc-go" data-c="start">' + T(p.s[0] + " से बात शुरू करें", "Start the call with " + p.s[1]) + "</button>" +
        '<label class="jtc-keep"><input type="checkbox" data-keep' + (lsGet("jt-call-keep", "") === "1" ? " checked" : "") + "><span>" + T("मेरी बातचीत के शब्द AI सुधारने के लिए रख सकते हैं। नाम और जन्म की जानकारी हटाकर; आवाज़ कभी नहीं रखी जाती।", "You may keep the words of my call to improve the AI, with my name and birth details removed. The sound is never kept.", "AI আরও ভালো করতে আমার কথাগুলো রাখতে পারেন। নাম ও জন্মের তথ্য বাদ দিয়ে; আওয়াজ কখনও রাখা হয় না।") + "</span></label>" + '<p class="jtc-note">' + T("ईयरफ़ोन लगाकर, शांत जगह से बात करें — आवाज़ साफ़ रहेगी।", "Use earphones in a quiet spot for the clearest sound.", "ইয়ারফোন লাগিয়ে শান্ত জায়গা থেকে কথা বলুন — আওয়াজ পরিষ্কার থাকবে।") + "</p>" : busy ? wait : "") +
      (info && info.freeOver && !can ? '<p class="jtc-bal">' + T("आज की मुफ़्त कॉलें पूरी हो गई हैं। आपके 2 मुफ़्त मिनट बचे हुए हैं, कल फिर देखें। अभी चैट में पूछ सकते हैं।", "Today's free calls are all used. Your 2 free minutes are still yours, please look again tomorrow. You can ask in the chat now.", "আজকের ফ্রি কলগুলো শেষ। আপনার ২ ফ্রি মিনিট রয়ে গেছে, কাল আবার দেখুন। এখন চ্যাটে জিজ্ঞেস করতে পারেন।") + '</p><button type="button" class="jtc-go" data-c="done">' + T("चैट में पूछें", "Ask in the chat", "চ্যাটে জিজ্ঞেস করুন") + "</button>" : "") +
      '<p class="jtc-err" role="alert">' + esc(msg || (info && info.ok === false && info.error === "net" ? T("इंटरनेट जाँचें और फिर खोलें।", "Check the connection and open again.") : "")) + "</p>" +
      '<div class="jtc-card"><h3>' + (can ? T("और मिनट लें", "Get more minutes") : T("कॉल के लिए मिनट चुनें", "Choose minutes for the call")) + "</h3>" +
      '<button type="button" class="jtc-plan best" data-buy="aicall" data-q="10"><span><b>' + (NY27() ? "<s>₹99</s> ₹27" : "₹99") + '</b> · ' + T("10 मिनट", "10 minutes") + '<span class="jtc-tag">' + T("सबसे बढ़िया", "Best value") + "</span><small>" + T("एक पूरी बातचीत — आराम से", "One full, relaxed conversation") + "</small></span><span>→</span></button>" +
      '<p style="margin:4px 0 6px;font-weight:700;color:#7A1F1F">' + T("या ₹11 प्रति मिनट:", "Or ₹11 a minute:") + "</p>" +
      '<div class="jtc-packs">' + PACKS.map(function (m) { return '<button type="button" data-buy="aimin" data-q="' + m + '">' + m + " " + T("मिनट", "min") + "<br>₹" + m * 11 + "</button>"; }).join("") + "</div>" +
      '<div class="jtc-row"><label>' + T("नाम", "Name") + '<input name="cn" autocomplete="name" value="' + esc(buyer.n || "") + '"></label><label>' + T("मोबाइल", "Mobile") + '<input name="cp" type="tel" inputmode="numeric" autocomplete="tel" maxlength="13" value="' + esc(buyer.p || "") + '"></label></div>' +
      '<div data-w></div><p class="jtc-err jtc-berr" role="alert"></p><p style="margin:0;font-size:15px">' + T("मिनट सेकंड के हिसाब से कटते हैं; बचे हुए मिनट अगली कॉल में काम आते हैं।", "Minutes are counted by the second; unused minutes stay for your next call.") + "</p></div>" +
      '<button type="button" class="jtc-btn2 full" data-c="refer">' + T("दोस्त को भेजें, 2 मिनट मुफ़्त पाएँ", "Invite a friend, get 2 free minutes") + "</button>" + "";
    walletLine();
  }
  function NY27() { return !!(window.JT_NY && window.JT_NY.on("aicall")); }   // the New Year price
  // the wallet line under the minutes: shown to a signed-in visitor with money in the wallet
  var WB = 0;
  function walletLine() {
    WB = 0; var h = box && box.querySelector("[data-w]"); if (!h || !lsGet("jt-acct", "")) return;
    script("jt-wallet.js?v=2").then(function () { return window.JTWallet.bal(true); }).then(function (x) {
      if (!(x > 0) || !h.isConnected) return; WB = x;
      h.innerHTML = '<label class="jtc-keep"><input type="checkbox" data-wal checked><span>' + T("वॉलेट से दें (₹" + x + " हैं)", "Pay from your wallet (₹" + x + " in it)", "ওয়ালেট থেকে দিন (₹" + x + " আছে)") + "</span></label>";
    }).catch(function () { /* */ });
  }
  function buy(btn) {
    var b = box, er = b.querySelector(".jtc-berr"), name = b.querySelector("[name=cn]").value.trim(), phone = b.querySelector("[name=cp]").value.replace(/\D/g, "").slice(-10);
    if (name.length < 2) { er.textContent = T("नाम लिखें।", "Please enter your name."); return; }
    if (phone.length !== 10) { er.textContent = T("10 अंकों का मोबाइल नंबर लिखें।", "Please enter a 10-digit mobile number."); return; }
    lsSet("jt-call-buyer", JSON.stringify({ n: name, p: phone }));
    var product = btn.dataset.buy, qty = +btn.dataset.q, amt = product === "aicall" ? NY27() ? 27 : 99 : qty * 11;
    try { sessionStorage.setItem("jt-call-from", JSON.stringify({ path: location.pathname, p: O.persona })); } catch (e) { /* */ }
    var tick = b.querySelector("[data-wal]"), wal = !!(tick && tick.checked);
    if (wal && WB < amt) { er.textContent = T("वॉलेट में ₹" + WB + " हैं। कम मिनट चुनें, या टिक हटाकर ऑनलाइन दें।", "Your wallet has ₹" + WB + ". Choose fewer minutes, or untick it to pay online.", "ওয়ালেটে ₹" + WB + " আছে। কম মিনিট বাছুন, বা টিক তুলে অনলাইনে দিন।"); return; }
    if (wal && btn.dataset.sure !== "1") { [].forEach.call(b.querySelectorAll("[data-sure]"), function (x) { x.removeAttribute("data-sure"); }); btn.dataset.sure = "1"; er.textContent = T("वॉलेट से ₹" + amt + " कटेंगे। पक्का हो तो वही बटन फिर दबाएँ।", "₹" + amt + " will be taken from your wallet. Press the same button again to confirm.", "ওয়ালেট থেকে ₹" + amt + " কাটবে। নিশ্চিত হলে একই বোতাম আবার চাপুন।"); return; }
    if (wal && buy.busy) return; buy.busy = wal;
    er.textContent = wal ? T("वॉलेट से दे रहे हैं…", "Paying from your wallet…", "ওয়ালেট থেকে দেওয়া হচ্ছে…") : T("भुगतान खुल रहा है…", "Opening payment…");
    track("call_buy_click", { product: product, minutes: product === "aicall" ? 10 : qty });
    script("jt-checkout.js?v=57").then(function () {
      return window.JTCheckout.start(product, { name: name, phone: phone, qty: qty, expect: amt, wallet: wal, token: wal ? window.JTWallet.token() : undefined, lang: EN || BN ? "en" : "hi", extra: product === "aicall" ? { min: 10 } : { min: qty } });
    }).then(function (r) {
      buy.busy = false; if (r && r.order_id) addCall(r.order_id);
      if (r && r.wallet) return open(O);
      if (wal) { btn.removeAttribute("data-sure"); er.textContent = r && r.error === "network" ? T("इंटरनेट रुक गया। दोबारा दबाने से पहले यह खिड़की बंद करके खोलें और मिनट देख लें।", "The connection dropped. Close and reopen this window to see your minutes before pressing again.") : T("वॉलेट से भुगतान नहीं हुआ, कोई पैसा नहीं कटा।", "The wallet payment did not go through; nothing was taken.", "ওয়ালেট থেকে পেমেন্ট হয়নি, কোনো টাকা কাটেনি।"); return; }
      if (r && (r.redirect || r.ok)) { er.textContent = T("भुगतान पूरा होते ही आप यहीं लौटेंगे और कॉल शुरू कर सकेंगे।", "After paying you come back here and can start the call."); return; }
      er.textContent = T("भुगतान शुरू नहीं हो सका — फिर कोशिश करें।", "Couldn't start the payment — please try again.");
    }).catch(function () { er.textContent = T("भुगतान शुरू नहीं हो सका — फिर कोशिश करें।", "Couldn't start the payment — please try again."); });
  }
  function onClick(e) {
    var t = e.target.closest("[data-c],[data-buy]"); if (!t) return;
    if (t.dataset.buy) return buy(t);
    var c = t.dataset.c;
    if (c === "x") { if (C && !C.over) return end("user"); return close(); }
    if (c === "notmine") { if (C && !C.over) return; O.dropChart(); O.hasChart = false; plans(lastInfo, ""); return; }
    if (c === "chart") { if (C && !C.over) return; close(); if (O.addChart) O.addChart(); return; }
    if (c === "start") { var kp = box && box.querySelector("[data-keep]"); if (kp) lsSet("jt-call-keep", kp.checked ? "1" : ""); return start(t); }
    if (c === "tkeep") return keepTalk(t);
    if (c === "end") return end("user");
    if (c === "mute") { if (!C) return; C.muted = !C.muted; t.setAttribute("aria-pressed", String(C.muted)); var sm = t.parentNode.querySelector("small.m"); if (sm) sm.textContent = C.muted ? T("माइक बंद", "Muted") : T("माइक", "Mic"); return; }
    if (c === "refer") { script("jt-refer.js?v=4").then(function () { window.JTRefer.open({ onSpent: function (k) { if (k === "call" && ov && !(C && !C.over)) open(O); } }); }).catch(function () { /* */ }); return; }
    if (c === "again") return open(O);
    if (c === "done") return close();
    if (c === "tsave" || c === "tcopy" || c === "tshare") return saveTalk(c.slice(1), t);
  }

  // ---------- screen 2: the live call ----------
  var WORKLET = "class M extends AudioWorkletProcessor{constructor(){super();this.r=sampleRate/16000;this.p=0;this.s=0;this.c=0;this.o=new Int16Array(1600);this.n=0}" +
    "process(i){var x=i[0]&&i[0][0];if(!x)return true;for(var k=0;k<x.length;k++){this.s+=x[k];this.c++;this.p+=1;if(this.p>=this.r){this.p-=this.r;var v=this.s/this.c;this.s=0;this.c=0;v=v<-1?-1:v>1?1:v;" +
    "this.o[this.n++]=v<0?v*32768:v*32767;if(this.n===1600){var lv=0;for(var j=0;j<1600;j+=4){var a=this.o[j]<0?-this.o[j]:this.o[j];if(a>lv)lv=a}this.port.postMessage({b:this.o.buffer,lv:lv/32768},[this.o.buffer]);this.o=new Int16Array(1600);this.n=0}}}return true}}registerProcessor('jt-mic',M);";
  function callScreen() {
    var p = P[O.persona], b = shell();
    b.innerHTML = head(p) + '<p class="jtc-st" aria-live="polite">' + T("जुड़ रहा है…", "Connecting…") + '</p><p class="jtc-tm" aria-label="' + T("बचा समय", "Time left") + '">' + mmss(C.allowed) + "</p>" +
      '<div class="jtc-wait" hidden></div><div class="jtc-cap" aria-live="polite"></div>' +
      '<div class="jtc-ctl"><div><button type="button" class="jtc-mute" data-c="mute" aria-pressed="false" aria-label="' + T("माइक बंद/चालू", "Mute") + '">🎙️</button><small class="m">' + T("माइक", "Mic") + '</small></div>' +
      '<div><button type="button" class="jtc-end" data-c="end" aria-label="' + T("कॉल समाप्त करें", "End call") + '">📞</button><small>' + T("समाप्त", "End") + "</small></div></div>" +
      '<p class="jtc-note">' + T("बोलकर पूछिए — बीच में टोक भी सकते हैं।", "Just speak — you can interrupt any time.") + "</p>";
    C.el = { st: b.querySelector(".jtc-st"), tm: b.querySelector(".jtc-tm"), cap: b.querySelector(".jtc-cap"), wait: b.querySelector(".jtc-wait"), av: b.querySelector(".jtc-av") };
  }
  function status(t) { if (C && C.el) C.el.st.textContent = t; }
  function start(btn) {
    if (C && !C.over) return;
    btn.disabled = true;
    var p = P[O.persona], ctx = null;
    // the audio parts must be created inside this tap (phones allow sound only after a tap)
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); ctx.resume(); } catch (e) { ctx = null; }
    if (!ctx || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { btn.disabled = false; box.querySelector(".jtc-err").textContent = T("यह ब्राउज़र कॉल नहीं चला सकता — Chrome या Safari का नया संस्करण इस्तेमाल करें।", "This browser can't make the call — please use a recent Chrome or Safari."); return; }
    C = { ctx: ctx, over: false, muted: false, playEnd: 0, srcs: [], handle: "", tries: 0, live: false, ever: false, lines: [], ai: "", me: "", noteSent: false, noteDue: false, turnDone: true,
      notes: {}, asks: {}, told: {}, teased: 0, ready: [], full: "", stat: { notes: 0, nms: 0, nerr: "", fast: 0, slow: 0, fail: 0, ms: 0, by: {} } };
    status(T("माइक की अनुमति दें…", "Allow the microphone…"));
    navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1, voiceIsolation: true } }).then(function (stream) {
      C.stream = stream;
      btn.textContent = T("जुड़ रहा है…", "Connecting…");
      var ctxP = O.hasChart && O.getCtx ? Promise.race([O.getCtx(), new Promise(function (ok) { setTimeout(function () { ok(""); }, 9000); })]).catch(function () { return ""; }) : Promise.resolve("");
      return ctxP.then(function (facts) {
        // on a call nothing is cited aloud: drop the [F12] ids and the citing note
        facts = String(facts || "").split("\n").filter(function (l) { return !/^TAROT/.test(l); }).join("\n")
          .replace(/^CHART FACTS \(cite[^\n]*$/m, "CHART FACTS:").replace(/\[F\d+\]\s*/g, "- ").slice(0, 18000);
        C.facts0 = facts;
        // not the same first remark in every call: one of the traits is picked for today
        var nk = facts.match(/NATURE KEYS[^:]*: ([^\n]*)/), tr = nk ? nk[1].split(";").map(function (x) { return x.trim(); }).filter(function (x) { return x.length > 12; }) : [];
        var wish = window.JTWish && window.JTWish.once("call", EN ? "en" : BN ? "bn" : "hi", "", null);
        return post("callstart", { persona: O.persona, ctx: (wish ? "GREETING TODAY: " + wish + "\n" : "") + hiLines(voiceFacts(facts).split("\n")).join("\n") + (tr.length ? "\nTHE FIRST INSIGHT of this call is this trait, in your own everyday words: " + tr[Math.floor(Math.random() * tr.length)].replace(/^.*?—\s*/, "") : "") });
      });
    }).then(function (r) {
      if (!r || !r.ok) {
        stopMedia();
        var m = r && r.error === "freeover" ? "" : r && r.error === "pay" ? T("मिनट खत्म हो गए हैं — नीचे से मिनट लें।", "No minutes left — please get minutes below.") : r && r.error === "busy" ? T(p.s[0] + " अभी दूसरी कॉल पर हैं — 5–10 मिनट में फिर कोशिश करें। कोई पैसा नहीं कटा।", p.s[1] + " is on another call — please try in 5–10 minutes. Nothing was charged.") :
          r && r.error === "busyfree" ? T("मुफ़्त लाइन अभी भरी है — थोड़ी देर में फिर देखें, या तुरंत बात के लिए नीचे से मिनट लें।", "The free line is full — check again soon, or get minutes below to talk right away.") :
          T("कॉल अभी नहीं जुड़ पाई — थोड़ी देर बाद फिर कोशिश करें।", "The call couldn't connect — please try again a little later.") + (r && r.detail ? " (" + r.detail + ")" : "");
        C.over = true; post("callinfo").then(function (i) { plans(i, m); }).catch(function () { plans({ ok: true, seconds: 0 }, m); }); return;
      }
      C.id = r.call_id; C.token = r.token; C.setup = r.setup; C.allowed = r.seconds; C.t0 = Date.now();
      C.best = 0;   // the stronger free models took over a minute on real calls: the quick one, given time to think, writes them all C.su = r.su;
      if (!window.JTTruth) script("jt-truth.js?v=13").catch(function () { /* the call goes on without this check */ });
      book(C.facts0);   // the reading notes start at once, while the voice line connects
      track("call_start", { persona: O.persona, free: r.free ? 1 : 0, chart: O.hasChart ? 1 : 0 });
      if (O.hasChart && chartLine()) C.lines.push(["", "✅ " + T("कुंडली", "Chart", "কুণ্ডলী") + ": " + chartLine(), 1]);   // on this screen and in the saved file; never sent to the AI
      callScreen(); mic(); connect(false);
      C.timer = setInterval(tick, 1000);
      C.hb = setInterval(heartbeat, 20000);
      try { if (navigator.wakeLock) navigator.wakeLock.request("screen").then(function (w) { C.wake = w; }).catch(function () { /* */ }); } catch (e) { /* */ }
      window.addEventListener("pagehide", onHide);
    }).catch(function (e) {
      stopMedia(); C.over = true;
      var denied = e && (e.name === "NotAllowedError" || e.name === "SecurityError");
      btn.disabled = false; btn.textContent = "" + T(p.s[0] + " से बात शुरू करें", "Start the call with " + p.s[1]);
      var er = box.querySelector(".jtc-err"); if (er) er.textContent = denied ? T("माइक की अनुमति नहीं मिली — ब्राउज़र की सेटिंग में इस साइट को माइक दें, फिर दोबारा दबाएँ।", "The microphone was blocked — allow it for this site in the browser settings, then tap again.") : T("कॉल शुरू नहीं हो सकी — इंटरनेट जाँचकर फिर कोशिश करें।", "Couldn't start the call — check the connection and try again.");
    });
  }
  // microphone → 16 kHz 16-bit PCM in 100 ms pieces
  function mic() {
    var ctx = C.ctx, src = ctx.createMediaStreamSource(C.stream);
    function onChunk(buf, lv) {
      if (!C || C.over || !C.live || !C.ws || C.ws.readyState !== 1) return;
      var talking = ctx.currentTime < C.playEnd - 0.05;
      // noise gate on top of the browser's noise suppression: learn the room's background level (fan, traffic, TV hum)
      // and pass on only sound clearly above it; a short hang-over keeps the ends of words. While the expert speaks,
      // the caller must speak clearly for 0.2 s to interrupt, so the speaker's echo or a passing noise does not cut the expert off.
      var fl = C.floor == null ? 0.02 : C.floor;
      var up = C.hot > 0 || talking ? 0.003 : 0.01;   // learns fast in pauses, slowly while sound goes through (a steady TV is learned in ~8 s)
      C.floor = lv < fl ? fl * 0.7 + lv * 0.3 : fl * (1 - up) + Math.min(lv, 0.2) * up;
      var thr = Math.min(0.12, Math.max(0.03, C.floor * 3));
      if (talking) { C.loud = lv >= Math.max(0.14, thr) ? (C.loud || 0) + 1 : 0; if (C.loud >= 2) C.hot = 5; else if (C.hot > 0) C.hot--; }
      else { if (lv >= thr) C.hot = 5; else if (C.hot > 0) C.hot--; C.loud = 0; }
      var open = !C.muted && C.hot > 0, prev = C.prev;
      C.prev = buf.slice(0);
      if (open && !C.wasOpen && prev) C.ws.send(JSON.stringify({ realtimeInput: { audio: { data: b64(prev), mimeType: "audio/pcm;rate=16000" } } }));   // the soft start of the first word
      C.wasOpen = open;
      if (!open) buf = new Int16Array(buf.byteLength / 2).buffer;
      C.ws.send(JSON.stringify({ realtimeInput: { audio: { data: b64(buf), mimeType: "audio/pcm;rate=16000" } } }));
    }
    if (ctx.audioWorklet && window.AudioWorkletNode) {
      var url = URL.createObjectURL(new Blob([WORKLET], { type: "application/javascript" }));
      ctx.audioWorklet.addModule(url).then(function () {
        var n = new AudioWorkletNode(ctx, "jt-mic"); n.port.onmessage = function (e) { onChunk(e.data.b, e.data.lv); };
        var g = ctx.createGain(); g.gain.value = 0; src.connect(n); n.connect(g); g.connect(ctx.destination); C.node = n; C.src = src;
      }).catch(oldMic);
    } else oldMic();
    function oldMic() {   // older Safari: the same work on the main thread
      var sp = ctx.createScriptProcessor(4096, 1, 1), r = ctx.sampleRate / 16000, pos = 0, s = 0, c = 0, o = new Int16Array(1600), n = 0;
      sp.onaudioprocess = function (e) {
        var x = e.inputBuffer.getChannelData(0);
        for (var k = 0; k < x.length; k++) { s += x[k]; c++; pos += 1; if (pos >= r) { pos -= r; var v = s / c; s = 0; c = 0; v = v < -1 ? -1 : v > 1 ? 1 : v; o[n++] = v < 0 ? v * 32768 : v * 32767;
          if (n === 1600) { var lv = 0; for (var j = 0; j < 1600; j += 4) lv = Math.max(lv, Math.abs(o[j])); onChunk(o.buffer, lv / 32768); o = new Int16Array(1600); n = 0; } } }
      };
      var g = ctx.createGain(); g.gain.value = 0; src.connect(sp); sp.connect(g); g.connect(ctx.destination); C.node = sp; C.src = src;
    }
  }
  // The voice runs on without breathing. Where it already falls silent between phrases (0.12 s and more), the silence is
  // made longer; inside words nothing is touched. SLOW = a touch slower on top (a change of pitch too small to notice).
  var SLOW = 0.95, GAP = 0.3;
  function breathe(pcm, rate) {
    var F = Math.round(rate / 100), n = pcm.length, cuts = [], i, j, v = C.vad = C.vad || { pk: 600, run: 0, done: false };
    for (i = 0; i < n; i += F) {
      var e = 0, m = Math.min(F, n - i); for (j = 0; j < m; j++) e += pcm[i + j] * pcm[i + j];
      var r = Math.sqrt(e / m); v.pk = Math.max(r, v.pk * 0.9985, 300);
      if (r < v.pk * 0.05) { v.run += m / rate; if (v.run >= 0.12 && !v.done) { v.done = true; cuts.push(i + m); } } else { v.run = 0; v.done = false; }
    }
    var g = Math.round(GAP * rate), out = new Float32Array(n + cuts.length * g), o = 0, k = 0;
    for (i = 0; i < n; i++) { out[o++] = pcm[i] / 32768; if (cuts[k] === i + 1) { k++; o += g; } }
    if (C.stat) { C.stat.said = (C.stat.said || 0) + n / rate; C.stat.gaps = (C.stat.gaps || 0) + cuts.length; }
    return out;
  }
  function play(b64data, mime) {
    var ctx = C.ctx, rate = +(String(mime || "").match(/rate=(\d+)/) || [0, 24000])[1] || 24000;
    var pcm = new Int16Array(unb64(b64data)); if (!pcm.length) return;
    var data = breathe(pcm, rate), buf = ctx.createBuffer(1, data.length, rate);
    buf.getChannelData(0).set(data);
    var s = ctx.createBufferSource(); s.buffer = buf; s.playbackRate.value = SLOW; s.connect(ctx.destination);
    var at = Math.max(ctx.currentTime + 0.03, C.playEnd); s.start(at); C.playEnd = at + buf.duration / SLOW;
    C.srcs.push(s); s.onended = function () { var k = C.srcs.indexOf(s); if (k >= 0) C.srcs.splice(k, 1); };
  }
  // awaaz.html: one voice says a fixed text, through the same breathing and pace as a call
  function sample(voice, persona, text, tell) {
    if (C && !C.over && !C.sample) return;
    if (C && C.sample) stopSample();
    var ctx = new (window.AudioContext || window.webkitAudioContext)(), me = C = { sample: true, over: false, ctx: ctx, srcs: [], playEnd: 0, stat: {}, lines: [], ai: "" };
    if (ctx.resume) ctx.resume(); tell("load");
    post("voicetest", { voice: voice, persona: persona }).then(function (r) {
      if (C !== me) return;
      if (!r || !r.ok) return tell("err", r && r.error);
      var ws = me.ws = new WebSocket(WS + encodeURIComponent(r.token)), began = false;
      var got = function (t) {
        var m; try { m = JSON.parse(t); } catch (e) { return; } if (C !== me) return;
        if (m.setupComplete) ws.send(JSON.stringify({ clientContent: { turns: [{ role: "user", parts: [{ text: text }] }], turnComplete: true } }));
        var sc = m.serverContent; if (!sc) return;
        ((sc.modelTurn || {}).parts || []).forEach(function (p) { if (p.inlineData && p.inlineData.data) { if (!began) { began = true; tell("play"); } play(p.inlineData.data, p.inlineData.mimeType); } });
        if (sc.turnComplete) { try { ws.close(); } catch (e) { /* */ } setTimeout(function () { if (C === me) { stopSample(); tell("end"); } }, Math.max(0, me.playEnd - ctx.currentTime) * 1000 + 150); }
      };
      ws.onopen = function () { ws.send(JSON.stringify({ setup: r.setup })); };
      ws.onmessage = function (e) { if (typeof e.data === "string") got(e.data); else if (e.data && e.data.text) e.data.text().then(got); };
      ws.onclose = function (e) { if (C === me && !began) tell("err", "closed " + e.code + " " + String(e.reason || "").slice(0, 120)); };
    }).catch(function () { if (C === me) tell("err", "net"); });
  }
  function stopSample() { var c = C; if (!c || !c.sample) return; hush(); c.over = true; try { c.ws && c.ws.close(); } catch (e) { /* */ } try { c.ctx.close(); } catch (e) { /* */ } C = null; }
  function hush() { C.srcs.forEach(function (s) { try { s.stop(); } catch (e) { /* */ } }); C.srcs = []; C.playEnd = 0; }
  // the speech-to-text (and now and then the text model) slips into Urdu letters in a Hindi call: show the same words in Devanagari
  var UR = { "جو": "जो", "کے": "के", "کا": "का", "کی": "की", "کو": "को", "سے": "से", "میں": "में", "ہے": "है", "ہیں": "हैं", "ہوں": "हूँ", "ہو": "हो", "ہی": "ही", "بھی": "भी", "اور": "और", "نے": "ने", "پر": "पर", "یہ": "ये", "وہ": "वो", "کہ": "कि", "تو": "तो", "تھا": "था", "تھی": "थी", "تھے": "थे", "نہیں": "नहीं", "کیا": "क्या", "آپ": "आप", "آپکی": "आपकी", "آپکے": "आपके", "میرا": "मेरा", "میری": "मेरी", "میرے": "मेरे", "مجھے": "मुझे", "اب": "अब", "ابھی": "अभी", "اس": "इस", "ان": "इन", "ایک": "एक", "لیے": "लिए", "لئے": "लिए", "دینے": "देने", "کرنے": "करने", "ہونے": "होने", "کر": "कर", "گا": "गा", "گی": "गी", "گے": "गे", "رہا": "रहा", "رہی": "रही", "رہے": "रहे", "بہت": "बहुत", "کب": "कब", "کیسے": "कैसे", "کیوں": "क्यों", "اچھا": "अच्छा", "ہاں": "हाँ", "جی": "जी", "ساتھ": "साथ", "بات": "बात", "وقت": "वक़्त", "کام": "काम", "شادی": "शादी", "زندگی": "ज़िंदगी", "تک": "तक", "یا": "या", "مگر": "मगर", "لیکن": "लेकिन", "سب": "सब", "کچھ": "कुछ", "کوئی": "कोई", "شکریہ": "शुक्रिया" };
  var UL = { "ا": "ा", "آ": "आ", "ب": "ब", "پ": "प", "ت": "त", "ٹ": "ट", "ث": "स", "ج": "ज", "چ": "च", "ح": "ह", "خ": "ख़", "د": "द", "ڈ": "ड", "ذ": "ज़", "ر": "र", "ڑ": "ड़", "ز": "ज़", "ژ": "झ़", "س": "स", "ش": "श", "ص": "स", "ض": "ज़", "ط": "त", "ظ": "ज़", "ع": "", "غ": "ग़", "ف": "फ़", "ق": "क़", "ک": "क", "ك": "क", "گ": "ग", "ل": "ल", "م": "म", "ن": "न", "ں": "ं", "و": "ो", "ہ": "ह", "ه": "ह", "ة": "त", "ی": "ी", "ي": "ी", "ئ": "", "ے": "े", "ء": "" };
  var UH = { "بھ": "भ", "پھ": "फ", "تھ": "थ", "ٹھ": "ठ", "جھ": "झ", "چھ": "छ", "دھ": "ध", "ڈھ": "ढ", "ڑھ": "ढ़", "کھ": "ख", "گھ": "घ" };
  function unUrdu(w) {
    w = w.replace(/[\u064B-\u0652\u0670]/g, "").replace(/ي/g, "ی").replace(/ك/g, "ک");
    if (UR[w]) return UR[w];
    var o = w.replace(/.ھ/g, function (m) { return UH[m] || m; }).replace(/[\u0600-\u06FF]/g, function (c) { return UL[c] == null ? "" : UL[c]; });
    return o.replace(/^ा/, "अ").replace(/^ी/, "य").replace(/^ो/, "व").replace(/^े/, "ए").replace(/([ािीुूेैोौ])ी/g, "$1ई").replace(/([ािीुूेैोौ])ो/g, "$1व").replace(/([ािीुूेैोौ])े/g, "$1ए");
  }
  function tidy(t) {
    t = String(t || "");
    if (!EN) t = t.replace(/۔/g, "।").replace(/،/g, ",").replace(/؟/g, "?");
    if (!EN && !BN) t = t.replace(/[\u0600-\u06FF]+/g, unUrdu);
    return t.replace(/([।?!])(?=[^\s।?!"'”’)\d])/g, "$1 ").replace(/ {2,}/g, " ");
  }
  function caption() {
    if (!C.el) return;
    var h = C.lines.slice(-6).map(function (l) { return '<p class="' + l[0] + '">' + esc(l[1]) + "</p>"; }).join("");
    if (C.me) h += '<p class="u">' + esc(tidy(C.me)) + "</p>";
    if (C.ai) h += "<p>" + esc(tidy(C.ai)) + "</p>";
    C.el.cap.innerHTML = h; C.el.cap.scrollTop = C.el.cap.scrollHeight;
  }
  function connect(resume, plain) {
    var ws; try { ws = new WebSocket(WS + encodeURIComponent(C.token)); } catch (e) { return fail(); }
    var mine = { ok: false };
    C.ws = ws; C.live = false;
    ws.onopen = function () {
      var setup = plain ? { model: C.setup.model, sessionResumption: {} } : JSON.parse(JSON.stringify(C.setup));
      if (resume && C.handle) setup.sessionResumption = { handle: C.handle };
      ws.send(JSON.stringify({ setup: setup }));
    };
    ws.onmessage = function (ev) {
      if (ws !== C.ws) return;
      if (typeof ev.data === "string") onMsg(ev.data, mine, resume); else if (ev.data && ev.data.text) ev.data.text().then(function (t) { onMsg(t, mine, resume); });
    };
    ws.onclose = function (ev) {
      if (ws !== C.ws || C.over) return;
      C.live = false;
      if (!mine.ok && !C.ever && !plain && (ev.code === 1007 || ev.code === 1008)) return connect(false, true);   // Google refused a setting: try the plainest set-up once
      if (C.ever && C.handle && left() > 5 && C.tries < 4) { C.tries++; status(T("दोबारा जुड़ रहा है…", "Reconnecting…")); return setTimeout(function () { if (!C.over) connect(true, plain); }, 600); }
      if (!C.ever) return fail();
      end("drop");
    };
    ws.onerror = function () { /* onclose follows */ };
  }
  function onMsg(txt, mine, resume) {
    var m; try { m = JSON.parse(txt); } catch (e) { return; }
    if (m.usageMetadata) { C.u = m.usageMetadata; C.un = (C.un || 0) + 1; }   // the last one of a turn holds that turn's full count
    if (m.setupComplete) {
      mine.ok = true; C.live = true; C.tries = 0;
      if (!C.ever) {
        C.ever = true; status(T("जुड़ गए — " + P[O.persona].s[0] + " बोल रहे हैं…", "Connected — " + P[O.persona].s[1] + " is speaking…"));
        C.ws.send(JSON.stringify({ clientContent: { turns: [{ role: "user", parts: [{ text: "[The call is connected. Greet the caller once in one short line, introduce yourself and warmly ask their name. Follow the OPENING rule.]" }] }], turnComplete: true } }));
        heartbeat();
      } else status(T("बोलिए…", "Speak…"));
    }
    if (m.sessionResumptionUpdate && m.sessionResumptionUpdate.resumable && m.sessionResumptionUpdate.newHandle) C.handle = m.sessionResumptionUpdate.newHandle;
    if (m.toolCall && m.toolCall.functionCalls) { m.toolCall.functionCalls.forEach(tool); return; }
    if (m.goAway && C.handle) { var old = C.ws; connect(true); setTimeout(function () { try { old.close(); } catch (e) { /* */ } }, 300); return; }
    var sc = m.serverContent; if (!sc) return;
    if (sc.interrupted) { C.mid = ""; C.drop = false; hush(); if (C.ai) { C.lines.push(["", tidy(C.ai) + " …"]); C.ai = ""; } }
    if (sc.inputTranscription && sc.inputTranscription.text) { C.me += sc.inputTranscription.text; C.heard = Date.now(); caption(); cutIn(sc.inputTranscription.text); }   // real words, not room noise
    if (sc.outputTranscription && sc.outputTranscription.text) { if (C.me) { C.lines.push(["u", tidy(C.me)]); C.me = ""; } C.ai += sc.outputTranscription.text; caption(); }
    if (sc.modelTurn && sc.modelTurn.parts) {
      C.turnDone = false; C.partAt = 0;
      sc.modelTurn.parts.forEach(function (pt) { if (pt.inlineData && pt.inlineData.data && !C.drop) play(pt.inlineData.data, pt.inlineData.mimeType); });
    }
    if (sc.turnComplete) {
      meter();
      C.turnDone = !(C.partAt && Date.now() - C.partAt < 9000);
      if (C.me) { C.lines.push(["u", tidy(C.me)]); C.me = ""; }
      if (C.ai) { C.lines.push(["", tidy(C.ai)]); C.ai = ""; }
      caption(); C.drop = false; tongue(); if (!slip()) { rescue(); lateAsk(); owed(); }
    }
  }
  // Google makes the speech faster than it is heard, so a question asked over the playing voice used to wait behind the rest of
  // the old answer, or got lost in it. Real words of the caller (not "हाँ", "अच्छा", nor the voice's own echo) stop the playing.
  var ASKS = /[?？]|कब|क्या|कौन|कैस|किस|कहाँ|कहां|क्यों|क्यूं|कितन|बताओ|बताइ|रुको|रुकिए|सुनो|\b(kab|kya|kaun|kon|kais|kis|kaha|kyu|kyo|kitn|bata|ruk|when|what|why|how|which|wait|stop)/i;
  function cutIn(piece) {
    var playing = C.ctx.currentTime < C.playEnd - 0.3; if (!playing && !C.mid) return;
    C.mid = (C.mid || "") + piece;
    var t = tidy(C.mid).trim(), said = norm(C.lines.slice(-3).filter(function (l) { return !l[0]; }).map(function (l) { return l[1]; }).join(" ") + " " + C.ai);
    if (t.split(/\s+/).length < 3 || !ASKS.test(t) || said.indexOf(norm(t).replace(/[?।]/g, "").trim()) >= 0) return;
    if (playing) { hush(); C.stat.cutin = (C.stat.cutin || 0) + 1; C.drop = !C.turnDone; C.ready.length && (C.ready = []); }
  }
  // an English caller on the Hindi page: the voice kept to Hindi, so it is told once, and once more if they change back
  // three words in Roman letters are English, unless they are Hindi written in Roman letters ("lekin main bahut pareshan hun")
  function isEng(u) {
    u = String(u || ""); if ((u.match(/[a-z']{2,}/gi) || []).length < 3 || /[\u0900-\u09FF]/.test(u)) return false;
    return (u.match(/\b(mera|meri|mere|mujhe|mujhse|hai|hain|hun|hoon|hu|ho|hoga|hogi|kya|kab|kaise|kaisa|kyun|kyu|kyon|kaun|nahi|nahin|nhi|aur|lekin|bahut|bohot|aap|aapka|aapki|tum|batao|bataiye|karun|karu|karna|karta|karti|raha|rahi|tha|thi|ko|ka|ki|ke|se|mein|bhi|toh|abhi|shaadi|shadi|naukri|haan|ji|koi|kisi|sab|kuch|yeh|woh|accha|achha|theek)\b/gi) || []).length < 2;
  }
  function tongue() {
    if (EN || BN) return;
    var u = C.lines.filter(function (l) { return l[0] === "u"; }).slice(-1)[0]; if (!u) return;
    var e = isEng(u[1]), h = /[\u0900-\u097F]/.test(u[1]) && u[1].split(/\s+/).length > 2;
    if (e && !C.engOn || h && C.engOn) {
      C.engOn = e;
      try { C.ws.send(JSON.stringify({ clientContent: { turns: [{ role: "user", parts: [{ text: e ? "[NOTE: the caller speaks English. From your next turn on speak only warm, plain English, the goodbye too, until they speak Hindi. Do not mention this note.]" : "[NOTE: the caller speaks Hindi now. Speak Hindi again.]" }] }], turnComplete: false } })); } catch (x) { /* */ }
    }
  }
  function lateAsk() {
    var q = tidy(C.mid || "").trim(), at = Date.now(); C.mid = "";
    if (!q || q.split(/\s+/).length < 3 || !ASKS.test(q)) return;
    C.lateAt = at;
    setTimeout(function () {   // the voice has not turned to it by itself
      if (!C || C.over || !C.live || C.lateAt !== at || !C.turnDone || C.ctx.currentTime < C.playEnd - 0.05) return;
      try { C.ws.send(JSON.stringify({ clientContent: { turns: [{ role: "user", parts: [{ text: "[The caller asked this while you were still speaking, and has not been answered: " + q + "] Answer exactly this now. If it is about their chart, call consult_chart first." }] }], turnComplete: true } })); C.turnDone = false; } catch (e) { /* */ }
    }, 1800);
  }
  // if the voice still asks for details it already has, it is put right at once and answers the question that was asked
  function rescue() {
    var L = C.lines, a = L[L.length - 1]; if (!a || a[0] || !C.full || (C.resc || 0) >= 2) return;
    if (!/जन्म|birth|জন্ম/i.test(a[1]) || !/(बता सक|बताइए|बताएँ|बताएं|चाहिए|दोबारा|दे सकते|could you|can you|please (tell|share)|need your|বলুন|বলতে পার)/i.test(a[1])) return;
    var other = /उनक|उनकी|उसक|पत्नी|पति|साथी|दोस्त|भाई|बहन|माँ|पिता|बेट|बच्च|partner|wife|husband|friend|her |his |son|daughter|স্ত্রী|স্বামী|বন্ধু/i, us = L.filter(function (l) { return l[0] === "u"; }).map(function (l) { return l[1]; });
    if (other.test(a[1]) || other.test(us.slice(-2).join(" "))) return;
    if (C.wrong || /स्क्रीन|screen/i.test(a[1]) || us.slice(-3).some(function (u) { return /^\s*(नहीं|नही|no\b|nahi)|मेरी नहीं|मेरा नहीं|ग़लत|गलत|किसी और|दूसरे की|not mine|wrong/i.test(u); })) { C.wrong = 1; return; }   // the chart on file is not theirs: the voice is right to ask
    var q = us.filter(function (u) { return u.length > 12 && !/(19|20)\d\d|पहले ही|दे दिया|बता दिया|already/.test(u) && /[?？]|कब|कौन|क्या|कैस|किस|कहाँ|कहां|when|what|which|how/i.test(u); }).slice(-1)[0] || "";
    C.resc = (C.resc || 0) + 1; C.stat.resc = C.resc;
    try { C.ws.send(JSON.stringify({ clientContent: { turns: [{ role: "user", parts: [{ text: "[NOTE FROM THE WEBSITE: the caller's own chart is already on file, so no birth details are needed. Say in one short warm line that their kundali is in front of you" + (q ? ", then call consult_chart for their question: " + q : ", then give THE FIRST INSIGHT or ask what they would like to know") + "]" }] }], turnComplete: true } })); C.turnDone = false; } catch (e) { /* */ }
  }
  // the expert asks the browser to cast the chart from details the caller said aloud
  function saidBirth(a) {
    var u = norm(C.lines.filter(function (l) { return l[0] === "u"; }).map(function (l) { return l[1]; }).join(" ") + " " + (C.me || "")).toLowerCase().replace(/[०-९]/g, function (d) { return d.charCodeAt(0) - 2406; }).replace(/[০-৯]/g, function (d) { return d.charCodeAt(0) - 2534; });
    var m = String(a.date || "").match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/); if (!m) return true;   // a malformed date is refused later, with its own message
    if (new Date(+m[1], +m[2] - 1, +m[3]) > new Date(Date.now() - 864e5) && !/(आज|today|कल|नवजात|newborn|আজ)/.test(u)) return false;
    var mon = ["जनवरी|jan|জানু", "फ़रवरी|फरवरी|feb|ফেব্রু", "मार्च|mar|মার্চ", "अप्रैल|apr|এপ্রিল", "मई|may|মে", "जून|jun|জুন", "जुलाई|jul|জুলাই", "अगस्त|aug|আগস্ট", "सितंबर|सितम्बर|sep|সেপ্টে", "अक्टूबर|अक्तूबर|oct|অক্টো", "नवंबर|नवम्बर|nov|নভে", "दिसंबर|दिसम्बर|dec|ডিসে"];
    var said = new RegExp(norm(mon[+m[2] - 1] || "x")).test(u), nums = (u.match(/\d+/g) || []).map(Number), y = nums.indexOf(+m[1]) >= 0 || nums.indexOf(+m[1] % 100) >= 0, d = nums.indexOf(+m[3]) >= 0;
    var words = /उन्नीस|दो हज़ार|दो हजार|nineteen|two thousand|twenty|সাল/.test(u);   // numbers written out in words
    return said || y && d || words;
  }
  function tool(fc) {
    var reply = function (res) { try { if (C && !C.over && C.ws && C.ws.readyState === 1) C.ws.send(JSON.stringify({ toolResponse: { functionResponses: [{ id: fc.id, name: fc.name, response: res }] } })); } catch (e) { /* */ } };
    // old turns drop out of the voice's memory on a long call: every answer reminds it that the chart is here
    if (fc.name === "consult_chart") return consult(fc, function (res) { reply(C && C.full ? Object.assign({}, res, { chart_on_file: "yes — never ask for birth details again" }) : res); });
    if (fc.name !== "set_birth_details" || !O.setChart) return reply({ ok: false, error: "not_available" });
    // the voice once made up a birth date (today's) after a plain "yes": a chart is cast only from what the caller really said
    if (!saidBirth(fc.args || {})) {
      C.stat.fake = (C.stat.fake || 0) + 1;
      return reply({ ok: false, error: "the_caller_has_not_said_these_details", how_to_use: C.full && !C.wrong ? "Their chart is already in front of you and stays as it is. Do not mention birth details or this step. Carry on: THE FIRST INSIGHT if it has not been given, then what is on their mind." : "Never make up a date, time or place. Ask the caller, in one warm line, for their date of birth, the time (morning or night) and the town." });
    }
    status(T("कुंडली बन रही है…", "Casting your chart…", "কুণ্ডলী তৈরি হচ্ছে…"));
    O.setChart(fc.args || {}).then(function (res) {
      var same = !!(res && res.ok && C.full && planetsOf(res.chart_facts) && planetsOf(res.chart_facts) === planetsOf(C.full));   // told aloud, but this chart was loaded already
      if (res && res.ok) { C.other = res.saved_in_browser === false ? res.chart_facts : ""; book(res.chart_facts); O.hasChart = true; C.wrong = 0; if (C.me) { C.lines.push(["u", tidy(C.me)]); C.me = ""; } C.lines.push(["", "✅ " + T("कुंडली जुड़ गई", "Chart added", "কুণ্ডলী যোগ হয়েছে") + " — " + res.date + ", " + (res.time.indexOf(":") > 0 ? res.time + ", " : "") + res.place, 1]); caption(); }
      reply(res && res.ok ? Object.assign({}, res, { chart_facts: planetsOf(C.facts0) && planetsOf(C.facts0) === planetsOf(res.chart_facts) ? "The same chart you already have: use the CHART FACTS from your instructions." : hiLines(voiceFacts(res.chart_facts).split("\n")).join("\n"), note: planetsOf(C.facts0) === planetsOf(res.chart_facts) ? undefined : "This chart replaces any chart in your instructions: use only this one from now on." }) : res || { ok: false });
    }, function () { reply({ ok: false, error: "could_not_calculate" }); });
  }
  // The voice model gets only the basics of the chart; every real answer comes through consult_chart. With the full list in
  // hand it used to read raw lines aloud (D24, "mishrit") instead of a worked-out answer.
  function voiceFacts(f) {
    f = String(f || ""); if (f.length < 200 || !/CHART SHEET/.test(f)) return f;
    // of the small dashas the voice holds only the running one, so that it never guesses
    var HG = { Sun: "सूर्य", Moon: "चंद्र", Mars: "मंगल", Mercury: "बुध", Jupiter: "गुरु", Venus: "शुक्र", Saturn: "शनि", Rahu: "राहु", Ketu: "केतु" };
    var pm = f.match(/^- PRATYANTARS[^:]*: now (\w+)–(\w+)–(\w+) .*? – (\d+ \w+ \d+)/m), sm = f.match(/^- SOOKSHMA[^:]*: now (\w+) in \w+ pratyantar .*? – (\d+ \w+ \d+)/m), run = pm ? ["- RUNNING NOW (these four are different things; never swap them): महादशा " + HG[pm[1]] + "; अंतर्दशा " + HG[pm[2]] + "; प्रत्यंतर " + HG[pm[3]] + ", till " + pm[4] + (sm ? "; सूक्ष्म दशा " + HG[sm[1]] + ", till " + sm[2] : "")] : [];
    return run.concat(f.split("\n")).filter(function (l) { return /^- RUNNING NOW|^(Now|CHART FACTS|TODAY)|CHART SHEET|^- (AGE OF THIS|SHANI CALENDAR|SHANI RETURNS|SADE SATI PHASES|PLANETS|NATURE KEYS|VERDICTS|PLANET STRENGTH|CONJUNCTIONS|ASPECTS RECEIVED|YOGAS PRESENT|DASHA NOW|NEXT ANTARDASHAS|लग्न)|जन्म-समय अज्ञात/.test(l); }).map(function (l) { return /VERDICTS/.test(l) ? l.replace(/\b(lovetime|marriagetime|income|careertime|studytime|foreign): [^|\n]*(\| ?|$)/g, "").replace(/\b(love|marriage|income|career|study|foreign)why: [^|\n]*(\| ?|$)/g, "").replace(/\byears: [^|\n]*(\| ?|$)/g, "") : l; }).join("\n");   // no periods here: with them at hand it answered "does she love me?" with a month
  }
  // consult_chart: a broad question on a topic is answered at once from the reading written while the call started; a
  // specific question, a challenge or a second question on the same topic goes to the backend with everything already said.
  var TOPIC = { nature: /^(स्वभाव|nature|স্বভাব)/i, strengths: /^(तारीफ़|तारीफ|strength|praise|genuine|প্রশংসা)/i, career: /^(करियर|career|ক্যারিয়ার|কর্ম)/i, money: /^(धन|money|wealth|ধন|অর্থ)/i,
    marriage: /^(विवाह|marriage|বিবাহ)/i, studies: /^(पढ़ाई|studies|education|পড়াশোনা)/i, health: /^(सेहत|health|স্বাস্থ্য)/i, family: /^(परिवार|family|পরিবার)/i,
    now: /^(अभी का समय|the present|present|now|current|এখন)/i, future: /^(आने वाले|coming|next|আগামী)/i, yogas: /^(ख़ास योग|खास योग|special yoga|yoga|বিশেষ যোগ)/i, lagnas: /^(विशेष लग्न|special lagna|বিশেষ লগ্ন)/i, teasers: /^(दिलचस्प|interesting|আকর্ষণীয়)/i,
    jobtype: /^\[?jobtype/i, field: /^\[?field/i, govtjob: /^\[?govtjob/i, income: /^\[?income/i, lovetime: /^\[?lovetime/i, marriagetime: /^\[?marriagetime/i, spouse: /^\[?spouse/i, foreign: /^\[?foreign/i, manglik: /^\[?manglik/i, sadesati: /^\[?sadesati/i };
  var norm = function (t) { return String(t).normalize ? String(t).normalize("NFC") : String(t); };
  // ---- last check before anything is spoken ----
  // a trait said once in the call is not said again; an aspect the chart does not have is cut; dates just told are not opened with again
  var TRAIT = [/बड़े (पिक्चर|विज़न|विजन|लक्ष्य|नज़रिए|स्तर पर सोच)|बड़ी तस्वीर|(छोटी-छोटी|छोटी छोटी|बारीक) (बातों|डिटेल|चीज़ों)[^।]*(उलझ|ऊब|पसंद नहीं)/, /कल्पनाशील|कल्पनाशक्ति/, /शत-?प्रतिशत देने|ज़रूरत(ों)? से ज़्यादा (कर|दे)|आख़िर तक साथ|बहुत कुछ करने की भावना/, /आंतरिक शांति|मन की शांति/, /नेतृत्व/, /भावुक|संवेदनशील/];
  var GH = { "सूर्य": "Sun", "चंद्रमा": "Moon", "चंद्र": "Moon", "मंगल": "Mars", "बुध": "Mercury", "गुरु": "Jupiter", "बृहस्पति": "Jupiter", "शुक्र": "Venus", "शनि": "Saturn", "राहु": "Rahu", "केतु": "Ketu" };
  var HN = ["लग्न|पहले|प्रथम", "धन|दूसरे|द्वितीय", "तीसरे|तृतीय|पराक्रम", "चौथे|चतुर्थ|सुख", "पांचवें|पाँचवें|पंचम", "छठे|षष्ठ", "सातवें|सप्तम|विवाह", "आठवें|अष्टम", "नौवें|नवें|नवम|भाग्य", "दसवें|दशम|करियर|कर्म", "ग्यारहवें|एकादश|लाभ|आय", "बारहवें|द्वादश|व्यय"];
  function badAspect(s) {
    s = norm(s);
    if (!/दृष्टि/.test(s) || /चंद्र[^।,]{0,25} से/.test(s)) return false;
    var l = String(C.full || "").match(/^- ASPECTS RECEIVED[^\n]*?\): ([^\n]*)/m); if (!l) return false;
    var hs = "(" + norm(HN.join("|")) + ")", gs = "(" + norm(Object.keys(GH).join("|")) + ")";
    var a = s.match(new RegExp(gs + " की [^।,]{0,22}?" + hs + "( भाव| घर)? पर[^।,]{0,18}दृष्टि")), b = a ? null : s.match(new RegExp(hs + "( भाव| घर)? पर [^।,]{0,14}?" + gs + " की [^।,]{0,18}दृष्टि"));
    // "शनि … उन पर बुध की दृष्टि": the aspect is on a planet, so its house is looked up
    var pp = !a && !b && (s.match(new RegExp(gs + "[^।]{0,60}?(?:उन|इन) पर (?:भी |सीधे )?" + gs + " की [^।,]{0,14}दृष्टि")) || s.match(new RegExp(gs + " पर (?:भी |सीधे )?" + gs + " की [^।,]{0,14}दृष्टि")));
    if (pp) {
      var e1 = "", e2 = ""; for (var kk in GH) { if (norm(kk) === pp[1]) e1 = GH[kk]; if (norm(kk) === pp[2]) e2 = GH[kk]; }
      var ph = planetsOf(C.full).match(new RegExp(e1 + " in [A-Za-z]+ H(\\d+)")), rw = ph && l[1].split("; ").filter(function (x) { return x.indexOf("H" + ph[1] + ":") === 0; })[0];
      return !!(e1 && e2 && e1 !== e2 && rw && rw.indexOf(e2 + " ") < 0);
    }
    var g = a ? a[1] : b && b[3], hw = a ? a[2] : b && b[1]; if (!g || !hw) return false;
    var n = 0, gr = ""; HN.forEach(function (x, i) { if (norm(x).split("|").indexOf(hw) >= 0) n = i + 1; });
    for (var k in GH) if (norm(k) === g) gr = GH[k];
    var row = l[1].split("; ").filter(function (x) { return x.indexOf("H" + n + ":") === 0; })[0];
    return !!(n && gr && row && row.indexOf(gr + " ") < 0);
  }
  // who rules what is taken from the chart, never from the writer's memory; "9th aspect" and the like are left out of speech
  var ES = ["लग्नेश", "द्वितीयेश|धनेश", "तृतीयेश", "चतुर्थेश|सुखेश", "पंचमेश", "षष्ठेश", "सप्तमेश", "अष्टमेश", "नवमेश|भाग्येश", "दशमेश|कर्मेश", "एकादशेश|लाभेश", "द्वादशेश|व्ययेश"];
  var HO = ["पहले", "दूसरे", "तीसरे", "चौथे", "पाँचवें", "छठे", "सातवें", "आठवें", "नौवें", "दसवें", "ग्यारहवें", "बारहवें"];
  // a planet put in a house it is not in: the sentence goes
  function badPlace(s) {
    s = norm(s); if (/दृष्टि|नवांश|नवमांश|दशमांश|वर्ग कुंडली|गोचर/.test(s)) return false;
    var pl = planetsOf(C.full); if (!pl) return false;
    var hs = "(" + norm(HN.join("|")) + ")", gs = "(" + norm(Object.keys(GH).join("|")) + ")", bad = false;
    var chk = function (g, h) {
      var gr = ""; for (var k in GH) if (norm(k) === g) gr = GH[k];
      var m = pl.match(new RegExp(gr + " in [A-Za-z]+ H(\\d+)")), n = 0; HN.forEach(function (x, i) { if (norm(x).split("|").indexOf(h) >= 0) n = i + 1; });
      if (m && n && +m[1] !== n) bad = true;
    };
    var m, a = new RegExp(hs + "( भाव| घर)? में (?:ही |ख़ुद |खुद |स्वयं )?(?:बैठे|बैठा|स्थित|विराजमान|मौजूद)(?: हुए)? (?:देवगुरु |हैं |है )?" + gs, "g"), b = new RegExp(gs + "(?: महाराज| देव| ग्रह)?(?: आपके| आपकी कुंडली के| आपकी कुंडली में| का)? " + hs + "( भाव| घर)? में (?:ही )?(?:बैठ|स्थित|विराजमान|मौजूद|हैं|है|होना|होने)", "g");
    var fromMoon = function (i) { return /चंद्र[^।,]{0,25} से/.test(s.slice(Math.max(0, i - 45), i)); };
    while ((m = a.exec(s))) if (!fromMoon(m.index)) chk(m[3], m[1]);
    while ((m = b.exec(s))) if (!fromMoon(m.index)) chk(m[1], m[2]);
    var c = new RegExp(hs + "( भाव| घर)? में (?:ही |ख़ुद |खुद |स्वयं )?" + gs + "(?: महाराज| देव| ग्रह)? (?:बैठ|स्थित|विराजमान|मौजूद|हैं|है)", "g");
    while ((m = c.exec(s))) if (!fromMoon(m.index)) chk(m[3], m[1]);
    return bad;
  }
  // planets said to sit together that do not
  function badPair(s) {
    s = norm(s); if (/दृष्टि|नवांश|नवमांश|दशमांश|महादशा|अंतर्दशा|गोचर/.test(s)) return false;
    var pl = planetsOf(C.full); if (!pl) return false;
    var gs = "(" + norm(Object.keys(GH).join("|")) + ")", at = function (g) { for (var k in GH) if (norm(k) === g) { var m = pl.match(new RegExp(GH[k] + " in [A-Za-z]+ H(\\d+)")); return m ? m[1] : ""; } return ""; }, bad = false;
    var two = function (x, y) { if (x !== y && at(x) && at(y) && at(x) !== at(y)) bad = true; };
    var m = s.match(new RegExp(gs + " और " + gs + "( का| की| के)? ?(दोनों )?(एक साथ|साथ में|साथ बैठ|युति|मेल)")); if (m) two(m[1], m[2]);
    m = s.match(new RegExp(gs + " के साथ " + gs)); if (m) two(m[1], m[2]);
    m = s.match(new RegExp(gs + "[^।]{0,60}?(?:उनके|इनके) साथ (?:ही )?" + gs)); if (m && s.indexOf(m[0]) >= 0) two(m[1], m[2]);
    return bad;
  }
  // words that would fit anybody, and the names of books, are not worth a caller's minute
  var EMPTY = /धैर्य (रख|बनाए)|जल्दबाज़?ी (न |ना |से बच|करने से)|चिंता (न|मत|ना) |मेहनत[^।]{0,25}(जारी|लगन|करते रह)|सब (कुछ )?(अच्छा|ठीक) होगा|समय आने पर|महत्वपूर्ण (निर्णय|फ़ैसला|फैसला) (है|होता)|सकारात्मक बदलाव|काग़?ज़?[^।]{0,45}(तैयार|पूरे|पूरी|इकट्ठ|सँभाल|संभाल|रखिए)|दस्तावेज|रिकॉर्ड पूरे|योग्यताओं की सूची|नमस्ते,? मैं|आपके हाथ में है|निर्भर कर(ता|ेगा)|लोग आपको[^।]*(लेकिन|पर|मगर)[^।]*(अपनों|भीतर|अंदर)/;
  // paperwork is office advice, not astrology: out even when a graha or a year stands in the same sentence
  function empty(s) { s = norm(s); if (new RegExp(norm("काग़ज़ात|कागज़ात|कागजात|काग़ज़|कागज़|कागज|दस्तावेज")).test(s)) return true; if (/लोग आपको/.test(s) && new RegExp(norm("(लेकिन|मगर)[^।]*(अपनों|भीतर|अंदर)")).test(s)) return true; return new RegExp(norm(EMPTY.source)).test(s) && !new RegExp(norm("भाव|घर के|लग्न|नवांश|दशा|" + Object.keys(GH).join("|"))).test(s) && !/20\d\d/.test(s); }
  // years in words or Devanagari digits hid a repeated date from the check
  var YW = { "छब्बीस": 26, "सत्ताईस": 27, "सत्ताइस": 27, "अट्ठाईस": 28, "अट्ठाइस": 28, "अठ्ठाईस": 28, "उनतीस": 29, "तीस": 30, "इकतीस": 31, "बत्तीस": 32, "तैंतीस": 33, "तेंतीस": 33, "चौंतीस": 34, "पैंतीस": 35, "छत्तीस": 36, "सैंतीस": 37, "अड़तीस": 38 };
  function years(t) {
    t = norm(t).replace(/[०-९]/g, function (d) { return "०१२३४५६७८९".indexOf(d); });
    var map = {}; Object.keys(YW).forEach(function (k) { map[norm(k)] = YW[k]; });
    return t.replace(new RegExp(norm("दो हज़ार ") + "(" + Object.keys(map).sort(function (a, b) { return b.length - a.length; }).join("|") + ")", "g"), function (all, w) { return "20" + map[w]; })
      .replace(new RegExp("(" + norm("जनवरी|फ़रवरी|फरवरी|मार्च|अप्रैल|मई|जून|जुलाई|अगस्त|सितंबर|अक्टूबर|नवंबर|दिसंबर") + ") (?:" + norm("सन") + " )?(" + Object.keys(map).sort(function (a, b) { return b.length - a.length; }).join("|") + ")(?=[\\s,।]|$)", "g"), function (all, mo, w) { return mo + " 20" + map[w]; }).replace(new RegExp(norm("फरवरी"), "g"), norm("फ़रवरी"));
  }
  // the writer's set phrases: fine once, a tic by the third answer
  function vary(t) {
    var said = norm(C.lines.filter(function (l) { return !l[0]; }).map(function (l) { return l[1]; }).join(" ") + " " + C.ai);
    t = norm(t);
    if (new RegExp(norm("सबसे बड़ा इशारा")).test(said)) t = t.replace(new RegExp(norm("(देखिए|देखिये),? ([^\\s,]+ जी,? )?सबसे बड़ा इशारा (ये|यह) है कि "), "g"), "").replace(new RegExp(norm("सबसे बड़ा इशारा (ये|यह) है कि "), "g"), "");
    else return t;
    var n = (said.match(new RegExp(norm("एक काम कीजिए"), "g")) || []).length, alt = ["इस बीच, ", "मेरी राय में, ", "अभी के लिए, ", "और हाँ, "];
    if (n) t = t.replace(new RegExp(norm("(तब तक|अभी|इस बीच|बस)?,? ?(आप )?(बस )?एक काम कीजिए ?[:,;]? ?(कि )?")), alt[n % alt.length]);
    if (new RegExp(norm("दूसरी बात")).test(said)) t = t.replace(new RegExp(norm("दूसरी बात,? ?")), ["साथ ही, ", "इसके अलावा, ", "और एक चीज़, "][n % 3]);
    return t.replace(/^\s*(देखिए|देखिये),? /, n % 2 ? "" : "$1, ");
  }
  function noBook(t) { return t.replace(/(बृहत् ?पाराशर[^।,\s]*( होरा शास्त्र)?|फल[ा]?दीपिका|सारावली|जातक पारिजात|शास्त्रों?|ग्रंथों?|नियमों)( के नियमों)? (के अनुसार|के हिसाब से|में (कहा|लिखा|बताया) (गया )?है कि),? ?/g, "")
    .replace(/(भी )?(पूरे )?[^\s,।]+ बिंदु(ओं)?( पाकर| के साथ| मिलने से| होने से| हैं और)/g, "").replace(/ (और|तथा) (आपका|आपकी|आपके|इसका|उसका)(?:(?! और )[^,।]){0,60}(स्कोर|बिंदु)(?:(?! और )[^,।]){0,30}(है|हैं)(?=[,।])/g, "").replace(/पक्का (मौका|मौक़ा|रिश्ता)/g, "अच्छा $1"); }
  function lords(t) {
    t = norm(t).replace(new RegExp(norm("(अपनी )?(तीसरी|चौथी|पांचवीं|पाँचवीं|पांचवी|पाँचवी|सातवी|नौवी|पंचम|सातवीं|सप्तम|आठवीं|नौवीं|नवम|दसवीं) (पूर्ण )?दृष्टि"), "g"), function (all) { return /^अपनी/.test(all) ? "अपनी दृष्टि" : "दृष्टि"; });
    var own = {}, gs = norm(Object.keys(GH).join("|")), pl = planetsOf(C.full);
    Object.keys(GH).forEach(function (k) { var m = pl.match(new RegExp(GH[k] + " in [^;]*?lord of (H[\\dH+]+)")); own[norm(k)] = m ? m[1].match(/\d+/g).map(Number) : []; });
    if (!pl) return t;
    var name = function (g) { return own[g].map(function (n) { return HO[n - 1]; }).join(" और ") + " घर के स्वामी " + g; };
    var idx = function (L, w) { for (var i = 0; i < 12; i++) if (norm(L[i]).split("|").indexOf(w) >= 0) return i + 1; return 0; };
    var es = norm(ES.join("|")), hs = norm(HN.join("|"));
    return (t.match(/[^।?!\n]+[।?!\n]*\s*/g) || [t]).map(function (s) {
      if (/चंद्र[^।,]{0,25} से/.test(s)) return s;   // counted from the Moon: another set of lords
      s = s.replace(new RegExp("((?:" + es + ")(?:(?: और | व |, )(?:" + es + "))*) (" + gs + ")(?= )(?! के साथ)", "g"), function (all, e, g) {
        return !own[g].length || e.split(/ और | व |, /).every(function (w) { return own[g].indexOf(idx(ES, w)) >= 0; }) ? all : name(g);
      });
      return s.replace(new RegExp("(" + hs + ")(?: भाव| घर) के स्वामी (" + gs + ")(?= )(?! के साथ)", "g"), function (all, h, g) { return !own[g].length || own[g].indexOf(idx(HN, h)) >= 0 ? all : name(g); });
    }).join("");
  }
  // jt-truth.js: lords, yogas, signs, influence, running dasha (all languages), and months that stand nowhere in the chart lines
  function untrue(s) {
    var TR = window.JTTruth; if (!TR || !C || !C.full) return "";
    try {
      var w = TR.wrong(s, C.full); if (w) return w;
      var ok = C.months || (C.months = {}); if (C.monthsOf !== C.full) { C.monthsOf = C.full; C.months = ok = {}; TR.months(C.full).forEach(function (x) { ok[x] = 1; }); }
      if (Object.keys(ok).length < 3) return "";
      TR.months(years(C.lines.filter(function (l) { return l[0] === "u"; }).map(function (l) { return l[1]; }).join(" ") + " " + C.me)).forEach(function (x) { ok[x] = 1; });
      return TR.months(EN || BN ? s : years(s)).some(function (x) { return !ok[x]; }) ? "that month is not in the chart lines. " + String(C.full.match(/VERDICTS[^\n]*?\): ([^\n]*)/) || "").split(" | ").filter(function (x) { return /time:|income:|foreign:/.test(x); }).map(function (x) { return x.replace(/^.*?((?:love|marriage|career|study)time|income|foreign):/, "$1:"); }).join(" | ") : "";
    } catch (e) { return ""; }
  }
  function known(facts) { var TR = window.JTTruth; if (TR && C && facts) { untrue(""); TR.months(facts).forEach(function (x) { (C.months = C.months || {})[x] = 1; }); } return facts; }
  function truthful(t) {
    var parts = t.match(/(?:[^।?!.\n]|\.(?=\S))+[।?!.\n]*\s*/g) || [t], keep = parts.filter(function (s) { return !untrue(s); }).join("").trim();
    C.stat.cut = (C.stat.cut || 0) + (keep.length < t.length - 5 ? 1 : 0); return keep.length > 80 ? keep : t;
  }
  // what the voice said in its own words is checked too; a slip is put right by the expert in the next breath
  function slip() {
    var L = C.lines, a = L[L.length - 1]; if (!a || a[0] || a[2] || !C.full || C.other || C.mid || C.ready.length || (C.fixed || 0) >= 2 || left() < 25) return false;
    var hit = "", why = ""; (a[1].match(/(?:[^।?!.\n]|\.(?=\S))+[।?!.]*/g) || []).some(function (s) { why = /[?]\s*$/.test(s) || /(चंद्र|चन्द्र|chandra|moon|নবাংশ|नवांश|नवमांश|दशमांश|गोचर)/i.test(s) ? "" : untrue(s);   // aloud, only plain claims about the birth chart are put right: a wrong correction is worse than none
      if (why) hit = s.trim(); return !!why; });
    if (!hit) return false;
    C.fixed = (C.fixed || 0) + 1; C.stat.slip = C.fixed;
    try { C.ws.send(JSON.stringify({ clientContent: { turns: [{ role: "user", parts: [{ text: "[NOTE, not from the caller: one thing you just said does not agree with their chart: \"" + hit.slice(0, 300) + "\" The chart says: " + why.slice(0, 700) + " Put just this right in ONE short, natural sentence, as a careful person corrects a slip (" + (EN ? "\"Let me correct one thing…\"" : BN ? "\"একটা কথা ঠিক করে দিই…\"" : "\"एक बात ठीक कर दूँ…\"") + "), then stop and let them speak. Never mention this note.]" }] }], turnComplete: true } })); C.turnDone = false; } catch (e) { return false; }
    return true;
  }
  // a chart gives signs, not certainties: the strongest words of the writer are brought down to that
  function soft(t) {
    t = String(t || ""); var r = function (a, b) { t = t.replace(new RegExp(a, "g"), b); };
    r("(?:यह |ये |इस बात को )?सुनिश्चित (?:करते हैं|कर रहे हैं)", "इस ओर इशारा करते हैं"); r("(?:यह |ये |इस बात को )?सुनिश्चित (?:करती है|कर रही है)", "इस ओर इशारा करती है"); r("(?:यह |ये |इस बात को )?सुनिश्चित (?:करता है|कर रहा है)", "इस ओर इशारा करता है");
    r("(शादी|विवाह|रिश्ते|नौकरी) के पक्के होने का", "$1 का"); r("पक्का योग", "अच्छा योग"); r("(लाभ|फ़ायदा|फायदा) पक्का (?:बनता )?है", "$1 का अच्छा योग है"); r("बहुत (?:ही )?सुरक्षित(?: और शुभ)?", "अच्छा"); r("(?:बेहद|बहुत ही) शानदार", "अच्छा"); r("(?:निश्चित रूप से|निश्चित तौर पर|अवश्य ही?|यक़ीनन|यकीनन) ", "");
    return t.replace(/[^।?!\n]+[।?!]*/g, function (s) { return /दशा|यदि|अगर|जब /.test(s) ? s : s.replace(/(बन|मिल)ेंगे(?=[\s।,]|$)/g, "$1 सकते हैं").replace(/(बन|मिल)ेगा(?=[\s।,]|$)/g, "$1 सकता है").replace(/(बन|मिल)ेगी(?=[\s।,]|$)/g, "$1 सकती है"); });
  }
  function fresh(t, short) {
    t = soft(t); t = String(t || "").replace(/(बात|रिश्ता|शादी|काम|नौकरी|सब) पक्क(?:ी|ा|े) (?:हो जाएगी|हो जाएगा|होगी|होगा|हो जायेगी)/g, "$1 बनने के अच्छे योग हैं");
    t = t.replace(/(^|[,;:।]\s*)[^,;:।]*(?:सुधार|ठीक कर)[^,;:।]{0,14}के बजाय\s*/g, "$1");   // "do not repair it, do something new" is no advice for someone who wants it back
    t = tidy(t); if (EN || BN || !/[\u0900-\u097F]/.test(t)) return truthful(t); if (window.JTTruth && C.full) try { t = window.JTTruth.fix(t, C.full); } catch (e) { /* */ } t = vary(years(lords(noBook(t)))); short = years(short || "");
    var said = norm(C.lines.filter(function (l) { return !l[0]; }).map(function (l) { return l[1]; }).join(" ") + " " + C.ai);
    var res = TRAIT.map(function (re) { return new RegExp(norm(re.source)); }), used = res.map(function (re) { return re.test(said); });
    var dates = (norm(short || "").match(/[^\s;]+ 20\d\d/g) || []), cut = 0, parts = t.match(/[^।?!\n]+[।?!]*\s*/g) || [t];
    var put = function (x) { var m = norm(x).match(new RegExp(norm("(सूर्य|चंद्र|मंगल|बुध|गुरु|बृहस्पति|शुक्र|शनि)(?:देव| देव)?[^।,]{0,16}?(पहले|दूसरे|तीसरे|चौथे|पाँचवें|पांचवें|छठे|सातवें|आठवें|नौवें|दसवें|ग्यारहवें|बारहवें) (?:घर|भाव) में"))); return m ? m[1] + m[2] : ""; };
    var told = {}; (said.match(/[^।?!,]+/g) || []).forEach(function (x) { var k = put(x); if (k) told[k] = 1; });
    parts = parts.map(function (s) {
      var k = put(s.split(",")[0]); if (!k || !told[k]) return s;
      var r = s.replace(/^[^,।]*,\s*(?:(?:और )?(?:मतलब|यानी|इसलिए|जिससे|तो|जिसका मतलब है|जो (?:ये |यह )?(?:इशारा करते हैं|बताता है|दिखाता है))(?: ये| यह)?(?: है)?(?: कि)?\s*,?\s*)?/, ""); cut++;
      return r !== s && r.length > 25 ? r : "";
    }).filter(Boolean); if (!parts.length) parts = [t];
    // the short answer without dates (fields, job first or business first) is not opened with again either
    var bits = dates.length ? [] : norm(short || "").split(/[,;:]| या /).map(function (x) { return x.trim(); }).filter(function (x) { return x.length > 3; });
    var said2 = function (ns, i) { return i < 2 && bits.length > 1 && bits.filter(function (x) { return ns.indexOf(x) >= 0; }).length >= 2 && !/भाव|घर (में|के)/.test(ns); };
    // the month they hope for ("शायद मार्च में") must not come back as something the chart shows
    var MO = "जनवरी|फ़रवरी|फरवरी|मार्च|अप्रैल|मई|जून|जुलाई|अगस्त|सितंबर|अक्टूबर|नवंबर|दिसंबर".split("|").map(norm), sx = norm(stories()), hope = MO.filter(function (m) { return sx.indexOf(m) >= 0; });
    var echo = function (ns) { return hope.some(function (m) { return new RegExp("(^|\\s)" + m + "(?=[\\s,।]|$)(?!\\s*(20\\d\\d|दो हज़ार))").test(ns); }) && new RegExp(norm("मोड़|रंग|फल|लाभ|कमाई|आमदनी|शुरू होग|चालू|बढ़ेग|खुलेग|मोनेटाइज|मिलेग|बेहतर|अनुकूल|के बजाय")).test(ns); };
    var lone = single();   // "you are choosy" is no comfort to someone who was turned down
    var keep = parts.filter(function (s, i) {
      var ns = norm(s), again = res.map(function (re) { return re.test(ns); });
      var drop = C.noDate && parts.length > 2 && window.JTTruth && window.JTTruth.months(s).length > 0 || echo(ns) || lone && /सोच.{0,3}समझ ?कर|हर किसी (से|को|पर)|जल्दी किसी (से|को|पर)|चुनिंदा|(प्रेम|रिश्त).{0,24}(बहुत )?गंभीर/.test(ns) || badAspect(s) || badPlace(s) || badPair(s) || !!untrue(s) || !!(window.JTTruth && window.JTTruth.vague(s)) || empty(s) || said2(ns, i) || again.some(function (x, j) { return x && used[j]; }) || (dates.length && function (y) { return y && (i < 2 || y.length > 1 && !new RegExp(norm(Object.keys(GH).join("|") + "|दशा")).test(ns)) && y.every(function (d) { return dates.indexOf(d) >= 0; }); }(ns.match(/[^\s;]+ 20\d\d/g)));
      if (!drop && i > 1 && i === parts.length - 1 && /[?]\s*$/.test(s)) drop = true;   // the closing question comes separately
      if (drop) cut++; else again.forEach(function (x, j) { if (x) used[j] = true; });
      return !drop;
    }).join("").trim();
    if (cut) keep = keep.replace(/^(दूसरी|तीसरी) बात( ये है कि| यह है कि)?,? ?/, "");   // the first reason was cut: do not open with "secondly"
    C.stat.cut = (C.stat.cut || 0) + cut;
    return keep.length > 220 ? keep : parts.filter(function (s) { return !badAspect(s) && !badPlace(s) && !badPair(s) && !untrue(s); }).join("").trim() || t;
  }
  // closing questions that make people talk: used when the writer gives a yes/no question or none
  var QS = {
    love: ["अभी कोई है मन में, या दिल फ़िलहाल ख़ाली है?", "पहल आप करते हैं, या सामने वाले का इंतज़ार करते हैं?"],
    marriage: ["घर में रिश्ते की बात चल रही है, या मन में पहले से कोई है?", "आप अपनी पसंद से शादी करना चाहेंगे, या घर वालों की पसंद भी चलेगी?", "शादी को लेकर जल्दी घर वालों को है या आपको?"],
    work: ["अभी आप पढ़ाई कर रहे हैं, नौकरी, या अपना कुछ काम?", "आजकल काम में सबसे ज़्यादा क्या खटकता है?", "नौकरी में आपके लिए बड़ी बात क्या है: पैसा, ठहराव, या मन का काम?"],
    money: ["पैसा आता कम है, या आकर टिकता नहीं?", "अभी सबसे बड़ा ख़र्च किस बात का है?"],
    any: ["ये बात कब से मन में चल रही है?", "इस बारे में घर वाले क्या कहते हैं?"] };
  var QG = { lovetime: "love", marriage: "marriage", marriagetime: "marriage", spouse: "marriage", manglik: "marriage", career: "work", jobtype: "work", field: "work", govtjob: "work", studies: "work", money: "money", income: "money" };
  function closing(k, tp) {
    C.asked = C.asked || {}; k = tidy(k || "").trim();
    var key = function (x) { return norm(x).replace(/[ँं़,।?:\s]/g, "").replace(/ये/g, "यह"); }, heard = key(C.lines.filter(function (l) { return !l[0]; }).map(function (l) { return l[1]; }).join(" ") + C.ai);
    if (k && heard.indexOf(key(k)) >= 0) k = "";
    if (k && ANYONE.test(k) && (single() || C.anyone)) k = ""; if (k && ANYONE.test(k)) C.anyone = 1;   // "is there someone?" is asked once in a call, never after a no
    if (EN || BN || C.eng) return k;
    if (k && !C.asked[k] && !/^([^\s,]+ जी,?\s*)?क्या\s|(^|[\s,])क्या\s+(आप|कभी|यह|ये|इस|अभी|घर|परिवार|लोग|कोई|वो|वह)/.test(k)) { C.asked[k] = 1; return k; }
    if (hurtCall() || C.lines.some(function (x) { return x[0] === "u" && /^(share|pulled|sad|heart|alone)$/.test(moodOf(x[1])); })) return "";   // they have a story: the question comes from that
    if (/^\d+$/.test(C.kid) && C.kid < 18) return ""; if (stories()) return "";   // they told their own situation: the question comes from that, not from the ready list
    var l = (QS[QG[tp]] || []).concat(QS.any).filter(function (x) { return !C.asked[x] && heard.indexOf(key(x)) < 0 && !(ANYONE.test(x) && (single() || C.anyone)); }); if (!l.length) return "";
    var own = (QS[QG[tp]] || []).filter(function (x) { return l.indexOf(x) >= 0; }), from = own.length ? own : l, one = from[Math.floor(Math.random() * from.length)]; C.asked[one] = 1; return one;
  }
  function takeNotes(txt, strong) {
    var cur = "", N = C.notes, seen = {};
    norm(txt).split("\n").forEach(function (l) {
      var t = l.replace(/^[\s#*•-]*(\d{1,2}[.)]\s+)?/, "").trim(), k = "", head = t.split(/[:：]/)[0];
      if (t && head.length < 45) for (var x in TOPIC) if (TOPIC[x].test(head) || new RegExp(norm(TOPIC[x].source), "i").test(head)) { k = x; break; }
      if (k && !seen[k]) {
        seen[k] = 1; cur = !N[k] || (strong && !C.told[k] && k !== "teasers") ? k : "";
        if (cur) N[k] = t.slice(head.length).replace(/^[:：\s]+/, "");
        return;
      }
      var ak = t.match(/^ASK\s*[:：]\s*(.+)$/i); if (ak) { if (cur) C.asks[cur] = ak[1]; return; }
      if (cur && t) N[cur] += (N[cur] ? "\n" : "") + t;
    });
  }
  // the closing question: about THIS person, tied to the answer
  var ASKH = function (k) { return "Then close with exactly one personal question" + (k ? ", in these words (only fit the grammar to a woman caller): " + k : " of your own that follows from what THEY told you in this call (their exam, the shop, the person they lost), or, if they told you nothing, about where they stand in this matter now") + " — said warmly, as if you have read them; not one already asked in this call, never yes/no filler. Then listen."; };
  // it used to get a finished paragraph and "speak this fully", and read it out like a newsreader (8 letters a second)
  var HOW = "These are your NOTES, not a script: do NOT read them out. Explain them to the caller the way you would to someone sitting across from you: SLOWLY, one small thought at a time, in short everyday sentences of your own. Say a point, let it land with a real pause, then say what it means for them (\"मतलब ये कि…\", \"यूँ समझिए…\"), then the next. Join the thoughts so that each follows from the one before and the caller sees WHY it is so. Speak as a learned, affectionate guruji (शनिदेव, शुक्रदेव, देवगुरु बृहस्पति … विराजमान हैं). Slow down and stress the main word; say every month with its year. Keep every planet, house and date exactly as noted, add no astrology fact, and leave out anything you already said in this call. ";
  // What did the caller just do: ask, tell, agree, disagree? Only a question about their life goes to the chart.
  var ASKW = /[?？]|कब|क्या|कैस|कौन|किस|क्यों|क्यूं|क्यूँ|कहाँ|कहां|कितन|चाहिए|बताइ|बताओ|बता दी|सकता|सकती|होगा|होगी|मिलेग|लगेग|आएग|करूँ|करूं|কবে|কি |কী|কেন|কেমন|কোন|\b(kab|kya|kaise|kaisa|kaun|kon|kis|kyu|kyun|kitna|chahiye|bata|batao|btao|bataiye|hoga|hogi|milega|lagegi|when|what|why|how|which|will|should|can|could|does|is|are)\b/i;
  var SADW = /टूट (ग|चुक)|तोड़ (दी|दिया)|ब्रेकअप|break ?up|छोड़ (दिया|कर चल|गई|गया|गयी)|देहांत|गुज़र ग|गुजर ग|नहीं रहे|नहीं रहीं|मर ग|passed away|\bdied\b|नौकरी (चली|छूट)|lost my|फेल हो ग|अकेला|अकेली|lonely|दुखी|heartbroken|गर्भपात|miscarriage|धोखा (दि|मिल)|बीमार|अस्पताल|hospital/i;
  var HEARTW = /प्यार करत|पसंद करत|love(s)? me|like(s)? me|(उसके|उनके) (मन|दिल)|याद करत|छोड़ (देगा|देगी|देंगे)|वापस (आएग|आयेग)|बात (क्यों |क्यूँ )?नहीं कर|come back|ভালোবাসে/i;
  var PULLW = /(घर ?वाले|घर के लोग|परिवार|पापा|पिता|मम्मी|माँ|family|parents|father|mother).{0,50}(बोल|कह|चाह|दबाव|ज़ोर|मना|मान|want|say|told|force|pressure)/i;
  // no partner, or turned down: not a question about one particular person's heart
  var ALONEW = /(कोई|किसी) (भी )?(रिश्ता|रिलेशन|लड़की|लड़का|गर्लफ्रेंड|बॉयफ्रेंड|पार्टनर).{0,14}नह|(लव ?लाइफ़?|love ?life).{0,14}(नहीं|नही|nahi|nhi)|(^|\s)(न|ना|na) (तो |to )?(मेरी |meri )?(कोई |koi )?(लव ?लाइफ|love ?life)|पसंद नहीं (किया|करत|आय|आत)|pasand nahi (kiy|kart|aay)|सिंगल|\bsingle\b|रिजेक्ट|reject|(लड़की|लड़के|सब|उन्हों|उस)(ने)? मना कर|अकेलापन|(no|never had a|don't have a) (relationship|girlfriend|boyfriend|partner|love life)/i;
  function alone(u) { return new RegExp(norm(ALONEW.source), "i").test(norm(tidy(u || ""))); }
  var ANYONE = /कोई है|कोई ऐसा|ऐसा कोई|किसी को पसंद|ऐसे किसी|पहले से कोई|किसी .{0,24}(सोच|महसूस)|रिश्ता कैसा|आप दोनों|जब सब.{0,12}(ठीक|अच्छा) था/;
  function single() {   // they said so, or answered "no" when asked whether there is someone
    for (var i = 0; i < C.lines.length; i++) { var l = C.lines[i], p = C.lines[i - 1]; if (l[0] !== "u") continue; if (alone(l[1])) return true;
      if (p && !p[0] && ANYONE.test(p[1].slice(-160)) && /^(जी )?(नहीं|नही|कोई नहीं|no\b)/i.test(l[1])) return true; }
    return alone(C.me);
  }
  function hurtCall() { return SADW.test(C.lines.filter(function (l) { return l[0] === "u"; }).map(function (l) { return l[1]; }).join(" \n ") + " " + (C.me || "")); }
  function moodOf(u) {
    u = norm(tidy(u || "")).trim(); var w = u.split(/\s+/).length, N0 = function (r) { return new RegExp(norm(r.source), r.flags).test(u); };
    if (!u || w > 60) return "";
    if (N0(HEARTW) && N0(ASKW) && !alone(u)) return "heart";
    if (N0(ASKW)) return "";
    if (alone(u)) return "alone";
    if (N0(SADW)) return "sad"; if (N0(PULLW)) return "pulled";
    if (w <= 14 && N0(/^(जी )?(नहीं|नही|ना |ग़लत|गलत|ऐसा (तो )?नहीं|no\b|not\b|না)/i)) return "disagree";
    if (w <= 8 && N0(/^(हाँ|हां|जी|सही|बिल्कुल|बिलकुल|सच|एकदम|अरे|वाह|yes|right|true|exactly|হ্যাঁ|ঠিক)/i)) return "agree";
    return w >= 4 && !N0(/नाम |my name|जन्म|बजकर|\d{4}/i) ? "share" : "";   // a name or a date of birth is not a story
  }
  var NOCALL = " Never say \"अब आप क्या जानना चाहेंगे\", \"मैं समझ सकता हूँ\", \"स्वाभाविक है\" or anything a call centre says. Two to four short spoken sentences, then stop and listen.";
  var VOICE = {
    sad: "They told you something painful and asked nothing. Lower your voice. Say what hurts, plainly, in your own words; let it be hard. No planet, no period, no reason why, nothing against the person they lost, no \"हिम्मत रखिए\". One gentle question, or let them choose: to talk about it, or to see the time ahead.",
    pulled: "Someone at home wants one thing and they may want another. Do not say who is right. One fair sentence on what each way would give THIS person, then ask what their own heart says. No planet needed, no advice yet.",
    alone: "They have NO partner, or people they liked said no. Name in one plain line how that feels to them (liking someone and hearing no; seeing others in pairs). Then one honest thing that answers THIS story, not a compliment and not a saying. Never ask about a past relationship, about \"when it was good\", or whether there is somebody. Never explain it as \"you choose carefully\". No planet, no \"focus on work\", no \"चिंता मत कीजिए\". Then one question that moves them on: does it stop before the talk begins, or after a friendship has formed?",
    share: "They are telling you about their life, not asking the chart. Show that you understood by naming the ONE part that matters most; never list back what they said, never \"यह जानकर अच्छा लगा\", never ask about their \"चुनौती\" or \"अनुभव\". Give them one useful remark of your own first; then the ONE question about it that you need answered before you can guide them (which stage, since when, what they want themselves).",
    disagree: "It does not fit them: take their word at once and lightly (\"अच्छा! यहाँ मैं चूक गया/चूक गई\"), without defending or praising the opposite, and ask with real interest how it is then.",
    agree: "They agree. Be pleased for a second, add ONE small thing in daily life that follows from it, and ask about that.",
    heart: "They ask about ANOTHER person's heart. Say first, kindly: nobody can see another person's heart in a chart, neither in the caller's nor in that person's. Give no love period and no reason for the other one's silence. Then one line on how the caller loves (from chart_lines, in everyday words), one simple, dignified thing they could say to that person, and one question about the two of them." };
  // the subject of a question from its own words, Hindi in either script: the voice once filed "love life kab" under "a fact of the chart"
  function topicOf(u) {
    u = norm(tidy(u || "")); var t = function (r) { return new RegExp(norm(r.source), "i").test(u); }, when = t(/कब|कितने (साल|दिन)|\b(kab|when)\b/);
    if (t(/ग्रह|दशा|लग्न|नक्षत्र|राशि|कौन.?सा योग|भाव में|घर में|\b(gra?h|graha|dasha|lagna?|nakshatra|rashi|planet|yog|yoga)\b/)) return "";
    if (t(/शादी|विवाह|\b(sh?aa?di|vivah|marriage|married)\b/)) return when ? "marriagetime" : "marriage";
    if (t(/लव|प्यार|प्रेम|गर्लफ्रेंड|बॉयफ्रेंड|रिलेशन|\b(love|pyaa?r|relationship|girlfriend|boyfriend|gf|bf)\b/)) return "lovetime";
    if (t(/नौकरी|करियर|कैरियर|\b(naukri|job|career)\b/)) return "career";
    if (t(/पैस[ाेो]|धन |कमाई|आमदनी|मोनेटाइज|\b(paisa|paise|paiso|paison|dhan|income|money|kamai|moneti[sz]\w*)\b/)) return "income";
    if (t(/पढ़ाई|परीक्षा|एग्ज़ाम|एग्जाम|\b(padhai|exam|study|studies)\b/)) return "studies";
    return t(/विदेश|\b(videsh|foreign|abroad)\b/) ? "foreign" : "";
  }
  var DOW = /क्या (करूँ|करूं|करु|करना चाहिए|कर सकता|कर सकती|किया जाए)|\bkya (karu|karun|karoon|karna chahiye|kar sakt|kiya jaye)|what (should|can) i do/i;
  // "how can you be so sure?": the honest answer needs no writer and no waiting
  var DOUBT = /(इतना|इतनी|इतने) (पक्का|पक्के|यक़ीन|यकीन|श्योर|sure|confiden)|पक्का कैसे|(कैसे|क्यों) (मान|यक़ीन|यकीन|भरोसा|विश्वास)|गारंटी|सबूत|साबित कर|(सच में|वाकई|वाक़ई) (ऐसा )?(होगा|सही)|झूठ|\b(itna|itni) (pakka|sure|yakeen|confiden\w*)|pakka kaise|kaise (maan|yakeen|bharosa)|guarantee|proof|how (can|are) you (be )?so sure/i;
  function doubt(u) { return new RegExp(norm(DOUBT.source), "i").test(norm(tidy(u || ""))); }
  // a short follow-up about one planet ("बुधदेव का क्या रिलेशन है?") stays inside the matter being talked about
  var PLN = { "बुध": /बुध(?!वार)|बुद्ध ?देव|\bbudh/i, "शुक्र": /शुक्र(?!वार)|\bshukr/i, "मंगल": /मंगल(?!वार)|\bmangal/i, "गुरु": /गुरु ?देव|बृहस्पति|गुरु (का|की|के|ग्रह)|\bguru (ka|ki|ke|grah)/i, "शनि": /शनि(?!वार)|\bshani/i, "सूर्य": /सूर्य|\bsurya/i, "चंद्र": /चंद्र|चन्द्र|\bchandra/i, "राहु": /राहु|\brahu/i, "केतु": /केतु|\bketu/i };
  function planetAsk(u) {
    var us = C.lines.filter(function (l) { return l[0] === "u"; }).map(function (l) { return l[1]; }).filter(function (x) { return x !== tidy(u); }), prev = us[us.length - 1] || "", w = tidy(u).split(/\s+/).length;
    if (!C.lastTp || w > 12 || !new RegExp(norm("क्या|कैस|रिलेशन|संबंध|सम्बन्ध|रिश्ता|असर|मतलब|रोल") + "|\\b(kya|kaise|relation|asar|matlab|role)\\b", "i").test(norm(u))) return "";
    var find = function (t) { return Object.keys(PLN).filter(function (k) { return new RegExp(norm(PLN[k].source), "i").test(norm(t)); })[0] || ""; };
    return find(u) || (w < 7 && prev.split(/\s+/).length < 5 && !topicOf(u.replace(/रिलेशन|रिश्ता|relation/gi, "")) ? find(prev) : "");
  }
  var TPN = { lovetime: "प्रेम", marriagetime: "विवाह", marriage: "विवाह", spouse: "जीवनसाथी", income: "कमाई", money: "कमाई", career: "काम", careertime: "काम", field: "काम के क्षेत्र", studies: "पढ़ाई", foreign: "विदेश" };
  // What a caller wants without asking it as a question: they name a subject ("आज का सवाल पैसों से है"), hand the turn over
  // ("पहले आप कुछ बताओ"), or tell their own situation. Each of these gets a reading, never one more question back.
  var TELLME = /(तुम|आप|पहले|कुछ|ही).{0,24}(बताओ|बताइए|बताइये|बता दो|बोलो|बताएँ)|\b(tum|aap|pehle|kuch|hi)\b.{0,24}\b(batao|btao|bataiye|bata do|bolo)\b|you tell me|tell me something/i,
    REALQ = /[?？]|कब|क्या|कैस|कौन|किस|क्यों|क्यूँ|कितन|चाहिए|\b(kab|kya|kaise|kaun|kis|kyu|kyun|kitna|chahiye)\b/i,   // "फिर होगा शायद" is a plan, not a question
    SUBJ = /सवाल|प्रश्न|पूछ|जानना|रिलेटेड|बारे|लेकर|\b(sawa+l|question|puchh?na|jan+a|related|bare|baare|lekar|about)\b/i;
  function talkTp() { for (var i = C.lines.length - 1; i >= 0; i--) if (C.lines[i][0] === "u" && topicOf(C.lines[i][1])) return topicOf(C.lines[i][1]); return C.lastTp || ""; }
  function wants(u) {
    u = tidy(u || "").trim(); var n = norm(u), w = u.split(/\s+/).length, t = function (r) { return new RegExp(norm(r.source), "i").test(n); }, md = moodOf(u);
    if (!u || EN || BN || C.eng || !C.full || noise(u) || /^(sad|pulled|heart)$/.test(md) || hurtCall() || /जन्म|बजकर/.test(u)) return null;
    var own = topicOf(u), tp = own || talkTp();
    if (t(TELLME) && w < 16) return { k: "tell", tp: tp || "now", q: u + (own || !tp ? "" : " (" + tp + ")") };
    if (own && w < 13 && t(SUBJ) && !new RegExp(norm(ASKW.source), "i").test(n)) return { k: "subject", tp: own, q: u + " मेरी कुंडली इस बारे में क्या कहती है, और अच्छा समय कब है?" };
    if (w > 8 && !t(REALQ) && (C.storyN || 0) < 2) { tp = single() ? "lovetime" : talkTp0(u) || own; if (tp) return { k: "story", tp: tp, q: "मेरी बात ये है: " + u + " इस हिसाब से मेरी कुंडली क्या कहती है, और मैं क्या करूँ?" }; }
    return null;
  }
  // the subject they came with stands above a word that happens to be in the story ("पढ़ाई कर रहा हूँ" in a talk about money)
  function talkTp0(u) { for (var i = C.lines.length - 1; i >= 0; i--) if (C.lines[i][0] === "u" && C.lines[i][1] !== tidy(u) && topicOf(C.lines[i][1])) return topicOf(C.lines[i][1]); return C.lastTp || ""; }
  function stories() { return C.lines.filter(function (l) { return l[0] === "u" && l[1].split(/\s+/).length > 8 && !/जन्म|बजकर/.test(l[1]); }).map(function (l) { return l[1]; }).concat(C.me && C.me.split(/\s+/).length > 8 ? [tidy(C.me)] : []).slice(-3).join(" / ").slice(0, 600); }
  function noise(u) { u = tidy(u || "").replace(/[\s.,!?।…-]/g, ""); return !!u && (u.length < 2 || /^[a-z]{1,2}$/i.test(u) && !/^(ok|ji|ha|na|no|hi|ya)$/i.test(u)); }
  // A question the voice answered out of its own head, or a story heard twice with nothing given from the chart: the real
  // answer is worked out all the same and told in the next pause.
  // pratyantar, sookshma, a good week or day: only the writer has those dates
  var FINE = /प्रत्यंतर|प्रत्यन्तर|सूक्ष्म|(कौन|अच्छ|शुभ|बेहतर|सही).{0,14}(हफ़्त|हफ्त|सप्ताह|दिन|तारीख)|(हफ़्त|हफ्त|सप्ताह|दिन|तारीख).{0,14}(अच्छ|शुभ|बेहतर)|\b(pratyantar|sookshma|sukshma|sukshm)|\b(kaun ?sa|accha|achha|shubh)\b.{0,14}\b(haft\w*|week|din|day)\b/i;
  function fine(u) { return new RegExp(norm(FINE.source), "i").test(norm(tidy(u || ""))); }
  function owed() {
    if (!C || C.over || !C.full || C.ready.length || C.busyC || EN || BN || C.eng || left() < 35 || (C.owe || 0) >= 4) return;
    var L = C.lines, us = [], i, u; for (i = L.length - 1; i >= 0; i--) if (L[i][0] === "u") us.push(i);
    if (!us.length || C.asked1 === us[0] || (C.consU || 0) >= us[0] + 1) return;   // this line has had its answer
    u = L[us[0]][1]; var before = L[us[0] - 1]; if (before && /स्क्रीन|शुभ नाम|जन्म (तिथि|का समय)/.test(before[1]) || noise(u) || moodOf(u) === "heart" || hurtCall() && !/yesno/.test(((window.JTMood && window.JTMood.form(u)) || {}).k || "")) return;   // a "no" of the voice's own is never left standing
    if (!C.other && window.JTAI && window.JTAI.loveKind && window.JTAI.loveKind(u) === "other") return;   // a sister's marriage: never from the caller's own chart
    var ask = new RegExp(norm(ASKW.source), "i").test(norm(u)), tp = ask ? topicOf(u) || (DOW.test(norm(u)) ? (single() ? "lovetime" : C.lastTp || "") : fine(u) ? "now" : "") : "", q = u;
    var wa = tp ? null : wants(u); if (wa) { tp = wa.tp; q = wa.q; if (wa.k === "story") C.storyN = (C.storyN || 0) + 1; }
    if (!tp && !ask && single() && !C.loveOwed && us.length > 1 && u.split(/\s+/).length > 4 && !noise(L[us[1]][1])) { C.loveOwed = 1; tp = "lovetime"; q = "मेरी बात ये है: " + L[us[1]][1] + " " + u + " मेरी कुंडली इस बारे में क्या कहती है, और मैं क्या करूँ?"; }
    if (!tp) return;
    C.asked1 = us[0]; C.owe = (C.owe || 0) + 1; C.stat.owed = C.owe;
    consult({ args: { question: q, topic: tp, kind: "specific" }, owe: 1 }, function () { /* it is told from C.ready */ });
  }
  function consult(fc, reply) {
    var a = fc.args || {}, q = String(a.question || "").trim().slice(0, 900), tp = String(a.topic || "other"), N = C.notes;
    if (!q) return reply({ ok: false, error: "empty_question" });
    var owe = !!fc.owe;
    var r0 = reply;
    var me0 = C.lines.filter(function (l) { return l[0] === "u"; }).slice(-1)[0], lastU = C.me || (me0 && me0[1]) || "", lastA = C.lines.filter(function (l) { return !l[0] && !l[2]; }).slice(-1)[0];
    var eng = !EN && isEng(lastU);
    if (eng) { C.eng = 1; reply = function (x) { r0(x && x.how_to_use ? Object.assign({}, x, { how_to_use: "THE CALLER SPEAKS ENGLISH: say all of this in warm, plain, spoken English, with no Hindi sentence. " + x.how_to_use.replace(/say exactly this one line: "[^"]*"/, "say in English, in one short line, that you are now looking at the reason behind it") }) : x); }; }
    else C.eng = 0;
    if (!owe && noise(lastU)) return reply({ ok: true, how_to_use: "Their voice did not come through (only \"" + tidy(lastU) + "\" was heard). Say only this, warmly: \"आवाज़ थोड़ी कट गई, एक बार फिर कहिए?\" Nothing about the chart, nothing about their nature." });
    if (!owe && doubt(lastU) && C.lines.length > 4) {
      C.doubt = (C.doubt || 0) + 1; C.stat.chat = (C.stat.chat || 0) + 1; var lw = verdictOf(WHYK[C.lastTp] || "-").replace(/; (गोचर|प्रत्यंतर):.*$/, "").replace(/^तब /, "");
      return reply({ ok: true, they_said: lastU.slice(0, 200), how_to_use: C.doubt > 1 && lw ? "They still doubt it, and that is fair. In 2 or 3 short sentences: say again that it is not certain; then only the one sign it rests on: " + lw + ". Say they may take it as a hint and judge by their own life. No dates again, no selling, no question whether they want to know more."
        : "They ask how you can be so sure. Be honest and light, no defending, 4 short sentences, in this order, in your own spoken words: (1) \"सही पूछा, पक्का तो मैं भी नहीं कह " + (herself() ? "सकती" : "सकता") + "\"; (2) where the planets stand and when a dasha begins and ends is arithmetic, anyone can check it; (3) what that time will bring is a sign from tradition, not proven science; (4) so take the time told as the strongest hint, not as a fixed date; their own choice counts more. Do NOT repeat any month or year, no planets, never सुनिश्चित, पक्का योग or सुरक्षित. End with one light question: which part made them doubt." });
    }
    var kid = null; try { var ci = C.other ? null : O.chartInfo && O.chartInfo(); if (ci && ci.dob) kid = Math.floor((Date.now() - Date.parse(ci.dob)) / (365.25 * 864e5)); } catch (e) { kid = null; }
    var wedQ = /शादी|विवाह|ब्याह|मैरिज|पति(?=[\s?।,]|$)|पत्नी|जीवन ?साथी|sh?aa?di|vivah|marri|husband|wife/i.test(lastU), young = (C.kid = kid) !== null && kid >= 0 && kid < 18;
    var AI = window.JTAI || {}, lk = AI.loveKind && !owe ? AI.loveKind(lastU) : "", allU = C.lines.filter(function (l) { return l[0] === "u"; }).map(function (l) { return l[1]; }).concat(lastU).join("\n"), wedd = AI.marital ? AI.marital(allU) : "";
    if (lk === "other" && !C.other) return reply({ ok: true, they_said: lastU.slice(0, 200), how_to_use: "They ask about the marriage of someone else (a sister, a son, a friend). The chart on the screen is the caller's own: give NO time and nothing from it. Say in one or two short sentences that this comes from that person's own chart, and ask for that person's date, time and place of birth." });
    if (lk === "other") lk = ""; if (/^(divorce|family|decide|name|type|spouse)$/.test(lk)) tp = lk === "spouse" ? "spouse" : "marriage";
    var lrule = lk && lk !== "heart" ? AI.loveRule(lk).replace(/\[([^\]]+)\]\([^)]*\)/g, "$1") + " " : wedd === "married" && /^(love|marriage)/.test(tp) ? "The caller is ALREADY MARRIED: no time for a marriage or for love beginning. Speak of the couple they are: what steadies the bond, what to take care of. " : ""; if (lrule && /time$/.test(tp)) tp = "marriage";
    var pl = owe ? "" : planetAsk(lastU); if (pl) { tp = C.lastTp; q = (TPN[tp] || "इस बात") + " के मामले में " + pl + " का क्या संबंध है? (" + lastU + ")"; }
    var tq = pl ? "" : topicOf(lastU) || (DOW.test(norm(lastU)) && single() ? "lovetime" : ""); if (tq && /^(chartfact|nature|strengths|other|now|future)$/.test(tp)) tp = tq;
    var wa = owe || pl ? null : lastA && /स्क्रीन|शुभ नाम/.test(lastA[1]) ? null : wants(lastU); if (wa) { tp = wa.tp; q = wa.q; if (wa.k === "story") C.storyN = (C.storyN || 0) + 1; }
    var md = owe || wa || pl ? "" : lastA && /स्क्रीन|screen/i.test(lastA[1]) ? "" : moodOf(lastU);
    // "no" to a question of ours is an answer, not a complaint about the reading
    if (md === "disagree" && lastA && /[?？]\s*$/.test(lastA[1]) && !/(सही|ठीक|लगा|बैठ|है ना|right)[^?]*[?？]\s*$/.test(lastA[1])) md = ANYONE.test(lastA[1].slice(-160)) ? "alone" : "share";
    if (md === "agree" && !(lastA && /[?？।.!]\s*$/.test(lastA[1]))) md = "";
    if (md) {
      C.stat.chat = (C.stat.chat || 0) + 1;
      return reply({ ok: true, they_said: lastU.slice(0, 300), chart_lines: md === "heart" ? hiLines(houseLines("lovetime").slice(0, 2)) : undefined, how_to_use: VOICE[md] + NOCALL });
    }
    if (!owe && !wa && !pl && !EN && !BN && lastU && lastA && /[?？]\s*$/.test(lastA[1]) && !new RegExp(norm(ASKW.source), "i").test(norm(lastU)) && !/उपाय|चाहता|चाहती/.test(lastU)) {
      C.stat.chat = (C.stat.chat || 0) + 1;
      return reply({ ok: true, how_to_use: "The caller was only answering your own question (they said: " + lastU.slice(0, 200) + "). This is not a chart question. React like a person to exactly what they said, believe it, and take it one step further with them: a small remark or the next natural question about it." + NOCALL });
    }
    if (!owe) C.consU = C.lines.length + (C.me ? 1 : 0);   // from here on the line gets a real answer
    var late = /इतनी देर|इतने (साल|दिन)|इतना (लेट|समय|वक्त)|देर क्यों|देर से क्यों|देर क्यूं|itni de[re]+|so late|why so long|that late/i.test(norm(lastU + " " + q)), noOne = /^(love|marriage|spouse|other)/.test(tp) && single();
    if (late && !WHYK[tp] && C.lastTp) tp = C.lastTp;
    if (young) noOne = false;
    var todo = !young && DOW.test(norm(lastU + " " + q)) && /^(love|marriage|spouse)/.test(tp);
    var story = !!(wa && wa.k === "story"), sts = stories();
    var care = (young ? "This person is " + kid + " years old. " + (wedQ ? "Marriage: only as grown-up life, after 21, with their age then. " : /^love/.test(tp) ? "Love life: from the chart, in words for this age: how their heart is made (5th house and its lord, Moon, Venus), how they trust and make friends, what hurts them, one thing to take care of; then the period given, which is after 18, with their age then. Never that a girlfriend or boyfriend comes before 18, never that the running dasha is good for love. " : "") + "These years are for studies, health, skills and friends. No advice to propose, meet someone or hide anything from home, no question about somebody they like. " : "") + lrule + (pl ? "They ask ONLY how " + pl + " is tied to " + (TPN[tp] || "this matter") + ". Three or four short sentences: first where it sits and which houses it rules, then in plain words what that does in THIS matter, from the lagna and from the Moon only where it touches this matter. Nothing about other areas of life, no period, no advice. If it has little to do with the matter, say so honestly. " : "") + (sts ? "THEIR OWN SITUATION, in their words: «" + sts + "». The answer is about exactly this: take up the things they named one by one, briefly, each with what the time ahead means for it (which one carries the income, which is groundwork for now), and one step for one of them. Never list their situation back to them. What a company, a platform, an examiner or an office will decide is not in a chart: a date they gave is their own hope, not a period of the chart: never say that things turn, open or pay from that month on. The step must help what they are trying to do; never tell them to leave aside, instead of repairing it, the thing they want back (a channel, an exam, a shop). " : "") + (todo ? "They ask WHAT TO DO. This order stands above the shape: sentences 1 and 2 are the step itself, a thing they can do this week (with whom, where, what to say), fitted to what they told you; if friendships stop there, the step is about saying their interest early, lightly and clearly, and taking a no with grace. Sentences 3 to 5: the one or two placements that show this way (the house a partner comes through and its master). Last: from which month it gets easier, only if not told yet. " : "") + (noOne ? "The caller has NO partner now and may have been turned down. Speak to that: no question about a past relationship or whether there is somebody, no \"you are choosy\", no \"focus on work\". Do not explain away the other people. " : "") + (hurtCall() ? "The caller is hurting (read what they told you). The first sentence is soft and carries that; nothing against the person they lost; no cheerful lines, no \"focus on work\". " : "") + (/क्या (करूँ|करूं|करना चाहिए)|चाहिए क्या|should i|what should i do|बंद कर (दूँ|दूं)|छोड़ (दूँ|दूं)/i.test(norm(lastU + " " + q)) ? "This is a DECISION: say plainly what you would do in their place, one clear way, with the month at which you would look again. It must agree with the verdict jobtype and take seriously what THEY want, not only what others want. " : "") + (late ? "They ask why the EVENT is so late in their life. Say which antardashas run before it (NEXT ANTARDASHAS) and what each of those years is good for, by month and year; and honestly that the period told is the strongest one, not the only possible one. Do not frighten, call nothing a block. " : "");
    // the topic decides which short answer is given: plain wording wins over the model's guess
    if (/साढ़े ?साती|sade ?sati|সাড়ে ?সাতি/i.test(norm(q)) || norm(q).indexOf(norm("साढ़े")) >= 0) tp = "sadesati";
    else if (norm(q).indexOf(norm("मांगलिक")) >= 0 || /manglik/i.test(q)) tp = "manglik";
    else if (/^(career|jobtype|other|govtjob)$/.test(tp) && /(फील्ड|फ़ील्ड|क्षेत्र|कौन.?सा करियर|which (field|career))/i.test(q)) tp = "field";
    else if (/^(career|field|other)$/.test(tp) && /नौकरी.{0,12}(या|कि).{0,12}(बिज|व्यापार|व्यवसाय|अपना काम)|job or (a )?business/i.test(q)) tp = "jobtype";
    else if (/^(marriage|other)$/.test(tp) && /(शादी|विवाह).{0,14}कब|कब.{0,14}(शादी|विवाह)/.test(q)) tp = "marriagetime";
    else if (/^(marriage|marriagetime|other)$/.test(tp) && /(लव|प्यार|प्रेम).{0,20}कब/.test(q)) tp = "lovetime";
    if ((EN || BN) && a.kind === "broad" && N[tp] && N[tp].length > 230 && !C.told[tp]) {
      C.told[tp] = 1; C.used = C.used || {}; C.used[tp] = 1; C.stat.fast++;
      return reply({ ok: true, answer: fresh(N[tp]), how_to_use: HOW + ASKH(closing(C.asks[tp], tp)) });
    }
    if (fine(lastU) && !pl) { tp = "now"; a = Object.assign({}, a, { kind: "specific" }); }
    var md = window.JTMood && window.JTMood.mood(lastU); if (md) care = "THE FEELING IN THEIR WORDS: " + md.say + " " + care;
    if (fine(lastU) && !pl && AI.smallRule) care = AI.smallRule + " " + care;
    // a plain fact of the chart needs no writer: the lines themselves are the answer
    if (tp === "chartfact" && C.full) {
      C.stat.fast++;
      var fl = C.full.split("\n").filter(function (l) { return /^- (PLANETS|CONJUNCTIONS|ASPECTS|YOGAS PRESENT|NAKSHATRAS|PLANET STRENGTH|VERDICTS|DASHA NOW|NEXT ANTARDASHAS|SPECIAL LAGNAS|JAIMINI|NAVAMSA|DASHAMSA|लग्न|शनि चरण)/.test(l); });
      return reply({ ok: true, chart_lines: hiLines(fl), how_to_use: "Answer their exact question from these lines and nothing else: 3 to 5 short, unhurried spoken sentences, the fact first, then what it means for them in daily life. Say a planet is in its own sign or strongest only if VERDICTS says so. Never speak bindus, scores, /8 or अष्टकवर्ग. Tie it to something concrete in their life, not a general meaning of the house. " + ASKH(closing("", tp)) });
    }
    C.noDate = !!lrule && !/कब|\bkab\b|when/i.test(lastU);   // divorce, name, nature of the partner, own choice: no period unless they ask when
    var lead = lrule ? "" : verdictOf(tp); if (lead && toldDates(lead)) lead = "";
    var short = todo || story || pl || lrule ? "" : verdictOf(tp);
    var sn = !EN && !BN && !C.eng && !C.other && fine(lastU) && /प्रत्यंतर|प्रत्यन्तर|सूक्ष्म|pratyantar|s(oo|u)k?shma?/i.test(norm(lastU)) && !/अगल|इसके बाद|agl/i.test(lastU) && (C.full.match(/SMALL NOW[^:]*: ([^\n]*)/) || [])[1]; if (sn) short = sn + "। सूक्ष्म दशा की तारीख तभी पक्की मानिए जब जन्म का समय मिनट तक सही हो।";   // worked out, never written by a model
    // "Saturn comes back to Pisces after June 2027, doesn't it?": yes first, then the dates
    var rb = tp === "sadesati" && short && !EN && !BN && !C.eng && /फिर|दोबारा|दुबारा|वापस|लौट|वक्री|phir|fir|dobara|wapas|again|return/i.test(lastU) && short.match(/फिर वक्री होकर दोबारा (.+? से .+? तक)/); if (rb) short = "जी हाँ, आप सही कह रहे हैं। शनि वक्री होकर " + rb[1] + " दोबारा आपकी चंद्र राशि में रहेंगे। भारी दौर उसके बाद ही पूरी तरह हटेगा";
    // "will I marry in 2030?": that year is answered first, then the stronger period
    var yq = short && !EN && !BN && !C.eng && !/के बाद|से पहले|ke ba+d/i.test(lastU) && (lastU.match(/\b(20[2-6]\d)\b/) || [])[1]; if (!yq && short && !EN && !BN && !C.eng) yq = /इस साल|इसी साल|\bis sa+l/i.test(lastU) ? new Date().getFullYear() : /अगले साल|agle sa+l/i.test(lastU) ? new Date().getFullYear() + 1 : 0;
    var af = window.JTMood && window.JTMood.form(lastU), yin = true; if (af) care = "ANSWER FORM ASKED BY THE CALLER (above every rule on length): " + af.say + " " + care;
    if (yq && window.JTTruth) {
      var ymo = short.split(";").map(function (s) { return window.JTTruth.months(s).map(function (m) { m = m.split("-"); return m[0] * 12 + +m[1]; }).sort(function (a, b) { return a - b; }); }).filter(function (m) { return m.length; });
      if (ymo.length) { yin = ymo.some(function (m) { return m[0] <= yq * 12 + 12 && m[m.length - 1] >= yq * 12 + 1; }); short = yq + (yin ? " में अच्छे संकेत हैं। " : " सबसे मज़बूत साल नहीं दिखता। ") + short; care = "They asked about the year " + yq + "; this has just been answered. The reasons you give now belong to the period in the short answer, not to " + yq + (yin ? ". " : "; do not say which dasha runs in " + yq + ". ") + care; }
    }
    // "only yes or no": that and the best time, nothing after it
    if (af && af.k === "yesno" && short && !young && !owe && !EN && !BN && !C.eng && /^(career|marriage|marriagetime|love|lovetime|money)$/.test(tp) && window.JTTruth && window.JTTruth.months(short).length) {
      var best = (short.replace(/^.*?। /, "").replace(/; (गोचर|प्रत्यंतर):.*$/, "").split(/;|।/)[0] || "").trim();
      C.told[tp] = 1; return reply({ ok: true, short_answer: sayYears((yq && !yin ? yq + " में नहीं की तरफ़ झुकाव है। " : "हाँ की तरफ़ झुकाव है। ") + best + "।"), how_to_use: "They asked for only yes or no. Say exactly this short_answer and stop: no reason, no advice, no question." });
    }
    if (/why the EVENT is so late/.test(care) && short) { care += "Already told, do not say it again: " + short; short = lateLine(tp, short); }
    if (WHYK[tp]) C.lastTp = tp;
    if (/^This is a DECISION|This is a DECISION/.test(care) && short) { care += "The verdict jobtype or period, to agree with but not to recite: " + short; short = ""; }   // a ready-made verdict is no answer to "should I close it?"
    C.told[tp] = 1; C.stat.slow++;
    var t0 = Date.now(), over = false, early = false, lastErr = "";
    waitOn(q, tp);
    var hist = C.lines.concat(C.ai ? [["", C.ai]] : []).slice(-24).filter(function (l) { return !l[2]; }).map(function (l) { return { r: l[0] === "u" ? "u" : "a", t: l[1] }; });
    var ctx = C.other ? Promise.resolve(C.other) : O.getCtx ? Promise.race([Promise.resolve(O.getCtx(q)), new Promise(function (ok) { setTimeout(function () { ok(""); }, 6000); })]).catch(function () { return ""; }) : Promise.resolve("");
    // two writers: the stronger model at once, the quicker one 2.5 s later; the first good answer is used
    function ask(tier, part) {
      if (tier === "quick") sent++;
      return ctx.then(function (facts) { if (!C.other) known(facts); return post("callthink", { call_id: C.id, q: q, cg: callerSex(), tier: tier, part: part || 1, care: care || undefined, lang: C.eng ? "en" : undefined, short: short + (!late && !todo && !pl && !lrule && verdictOf(WHYK[tp] || "-") ? " | THE REASON TO GIVE FIRST (not told yet), in plain words, with this planet named: " + verdictOf(WHYK[tp]) : ""), ctx: String(facts || "").replace(/\[F\d+\]\s*/g, "- "), hist: hist }); })
        .then(function (r) { if (tier === "strong") strongIn = 1; got(r); }, function () { if (tier === "strong") strongIn = 1; got(null); });
    }
    function got(r) {
      if (over || !C || C.over) return;
      if (!(r && r.ok) && held) r = held;
      if (!r || !r.ok) { lastErr = (r && r.error) || "network"; if (++back < sent + strong) return; if (sent < 2) { clearTimeout(q2); ask("quick", sent ? 2 : 1); return; } }
      if (r && r.ok && strong && /lite/.test(r.by || "") && !strongIn && early && Date.now() - t0 < 11000) {   // the stronger one may still come
        if (!held) { held = r; setTimeout(function () { if (!over) { strongIn = 1; got(held); } }, Math.max(0, 11000 - (Date.now() - t0))); } return;
      }
      over = true; clearTimeout(qt); clearTimeout(q2); clearTimeout(cap); clearTimeout(cover);
      C.stat.ms = Math.max(C.stat.ms, Date.now() - t0); if (r && r.by) C.stat.by[r.by] = (C.stat.by[r.by] || 0) + 1;
      if (r && r.ok) {
        if (!early && !owe) { waitOff(); return reply({ ok: true, notes: points(fresh(r.answer)), how_to_use: HOW + ASKH(closing(r.ask, tp)) }); }
        C.ready.push({ q: q, a: r.answer, n: r.ask || "", s: short, tp: tp, owe: owe, lead: (todo || story) ? lead : "" });   // cleaned when it is spoken: more may have been said by then
      } else {
        C.stat.fail++;
        var nt = own(tp), ls = hiLines(houseLines(tp)); C.stat.err = lastErr;
        if (!early && !owe) { waitOff(); return reply(nt ? { ok: true, notes: points(fresh(nt)), how_to_use: HOW + ASKH(closing("", tp)) } : { ok: true, chart_lines: ls, how_to_use: FROM + ASKH(closing("", tp)) }); }
        C.ready.push({ q: q, a: nt, n: "", s: short, tp: tp, lines: ls, owe: owe, lead: "" });
      }
    }
    var quick = 0, q2 = 0, sent = 0, back = 0, strong = 0, strongIn = 0, held = null;
    function hedge() { quick = 1; ask("quick"); q2 = setTimeout(function () { if (!over && sent < 2) ask("quick", 2); }, 4000); }
    var cap = setTimeout(function () { if (!over) { lastErr = lastErr || "slow"; sent = 9; back = 99; got(null); } }, 18000);
    // the stronger model: only for paying callers (and the owner), and only the first two worked-out questions of a call
    var qt = 0;
    if (C.best > 0) { C.best--; strong = 1; ask("strong"); qt = setTimeout(function () { if (!over && !quick) hedge(); }, 2500); }
    else hedge();
    // no silence: where the engine already has the verdict it is told at once; otherwise, after 3.5 s, one true thing.
    // Either way the expert says the full answer is on its way, and asks nothing until it has been given.
    var brg = EN || BN ? "" : (bridge().match(/"([^"]+)"/) || [])[1] || "";
    var LATER = (brg && short && !C.eng ? " Its last sentence \"" + brg + "\" is said word for word and is the end of your turn; nothing in its place, nothing after it." : " Then " + (brg ? "say exactly this one line: \"" + brg + "\"" : bridge())) + " Stop there: no question, no reasons, no remedy, do not repeat their question back. Never announce the answer in other words (कारणों को समझ रहा हूँ, पूरी बात जल्द ही आपके सामने होगी, विस्तार से चर्चा कर रहा हूँ, कारणों को स्पष्ट कर रहा हूँ): nobody talks like that.";
    var cover = setTimeout(function () {
      if (over || !C || C.over || owe) return;
      early = true; C.stat.cover = (C.stat.cover || 0) + 1;
      C.turnDone = false; C.partAt = Date.now();   // the voice is about to say this: the full answer must not cut in before it has
      reply(short ? { ok: true, partial: true, short_answer: sayYears(short).replace(/ \(अलग समय\)/g, "") + (late ? "" : ageNote(short)) + (EN || BN || C.eng ? "" : String(sayYears(short) + (late ? "" : ageNote(short))).match(/[।?!]\s*$/) ? " " + brg : "। " + brg), how_to_use: (hurtCall() ? "The caller is hurting: begin with one soft sentence that shows you remember what they told you, then the time. " : "") + "Give this short answer now, unhurried, in one or two warm sentences, dates exactly as written, and their age at that time too if it is there, without \"आपकी कुंडली के अनुसार\"."+ LATER }
        : lk === "divorce" && !C.eng && !EN && !BN ? { ok: true, partial: true, how_to_use: "Say exactly these lines, softly, and stop: \"देखिए, तलाक या दूसरी शादी होगी या नहीं, ये कोई कुंडली तय नहीं करती, ये इंसान के अपने हाथ में होता है। एक पल, देख" + (herself() ? "ती" : "ता") + " हूँ कि आपकी कुंडली रिश्ते को सँभालने के बारे में क्या कहती है।\"" }
        : (todo || story) && !C.eng && !EN && !BN ? { ok: true, partial: true, how_to_use: "Say exactly this one line and stop: \"" + (story && !todo ? (O.persona === "meera" || O.persona === "tara" ? "अच्छा… तो इसी हिसाब से देखती हूँ, एक पल।" : "अच्छा… तो इसी हिसाब से देखता हूँ, एक पल।") : O.persona === "meera" || O.persona === "tara" ? "अच्छा… एक पल, देखती हूँ कि आपकी कुंडली इसके लिए रास्ता कहाँ से दिखाती है।" : "अच्छा… एक पल, देखता हूँ कि आपकी कुंडली इसके लिए रास्ता कहाँ से दिखाती है।") + "\"" }
        : { ok: true, partial: true, chart_lines: hiLines(houseLines(tp)), how_to_use: "Tell one plain thing these chart_lines show about their question, in one sentence, only what is written there, no verdict and nothing discouraging." + LATER });
    }, short ? 50 : lk === "divorce" ? 100 : (todo || story) && !C.eng && !EN && !BN ? 900 : 5000);
  }
  var FROM = "Explain this to the caller from these chart_lines only: 4 to 6 warm spoken sentences on why the chart says so and what it means in daily life. Hindi names for planets and signs. Never say that you cannot see it. ";
  // the prepared reading on this topic, if it has not been told yet
  function own(tp) {
    var N = C.notes || {}, g = { lovetime: ["lovetime", "marriage"], marriagetime: ["marriagetime", "marriage"], spouse: ["spouse", "marriage"], jobtype: ["jobtype", "career"], field: ["field", "career"], govtjob: ["govtjob", "career"], income: ["income", "money"], career: ["career", "field"], money: ["money", "income"] }[tp] || [tp];
    C.used = C.used || {};
    for (var i = 0; i < g.length; i++) if (N[g[i]] && N[g[i]].length > 150 && !C.used[g[i]]) { C.used[g[i]] = 1; return N[g[i]]; }
    return "";
  }
  function bridge() {
    if (EN || BN) return "ONE short line that you are now looking into the reasons and the full answer follows — in fresh words each time.";
    var f = O.persona === "meera" || O.persona === "tara", l = ["ऐसा क्यों है, ये भी " + (f ? "बताती" : "बताता") + " हूँ।", "एक पल, इसकी वजह देख " + (f ? "लेती" : "लेता") + " हूँ।", "अब ज़रा इसका कारण देखते हैं।", "नवांश से भी मिला " + (f ? "लेती" : "लेता") + " हूँ।", "रुकिए, इसके पीछे की बात भी " + (f ? "बताती" : "बताता") + " हूँ।", "इसकी जड़ कुंडली में कहाँ है, वो देखते हैं।", "चलिए, इसे थोड़ा खोलकर देखते हैं।"];
    C.br = (C.br == null ? Math.floor(Math.random() * l.length) : C.br + 1);
    return "say exactly this one line: \"" + l[C.br % l.length] + "\"";
  }
  // the voice once read 2026 as "छियानवे": it gets the year in words
  var YSAY = { 25: "पच्चीस", 26: "छब्बीस", 27: "सत्ताईस", 28: "अट्ठाईस", 29: "उनतीस", 30: "तीस", 31: "इकतीस", 32: "बत्तीस", 33: "तैंतीस", 34: "चौंतीस", 35: "पैंतीस", 36: "छत्तीस", 37: "सैंतीस", 38: "अड़तीस" };
  function sayYears(t) { return EN || BN || C.eng ? t : String(t).replace(/20(\d\d)(?!\d)/g, function (all, y) { return YSAY[+y] ? "दो हज़ार " + YSAY[+y] : all; }); }
  function points(t) {
    if (EN || BN) return t; t = sayYears(t);
    return (t.match(/[^।?!\n]+[।?!]*/g) || [t]).map(function (x) { return x.trim(); }).filter(Boolean).map(function (x) {
      // cause and effect apart, so there is no ready sentence to read out
      return "• " + norm(x).replace(new RegExp(norm("^(देखिए|देखिये),? |^(दूसरी बात|साथ ही|इसके अलावा),? ")), "").replace(new RegExp(norm(",? (जिससे|जिसका मतलब है कि|इसलिए|जिसका असर ये होता है कि) "), "g"), "\n   असर: ").replace(new RegExp(norm(",? (क्योंकि) "), "g"), "\n   वजह: ").replace(/[।]$/, "");
    }).join("\n");
  }
  var WHYK = { field: "fieldwhy", marriage: "marriagewhy", marriagetime: "marriagewhy", lovetime: "lovewhy", money: "incomewhy", income: "incomewhy", career: "careerwhy", studies: "studywhy", foreign: "foreignwhy" };
  // "you will be about 28 then": worked out here, said only for a period more than a year and a half away
  function ageNote(short) {
    var d = null; try { d = C.other ? null : O.chartInfo && O.chartInfo(); } catch (e) { d = null; }
    var m = window.JTTruth && window.JTTruth.months(short).sort(function (x, y) { x = x.split("-"); y = y.split("-"); return x[0] * 12 + +x[1] - y[0] * 12 - y[1]; })[0], b = d && /^(\d{4})-(\d\d)/.exec(d.dob || ""); if (!m || !b) return "";
    var y = +m.split("-")[0], mo = +m.split("-")[1], now = new Date(); if ((y - now.getFullYear()) * 12 + mo - now.getMonth() < 18) return "";
    var a = y - b[1] - (mo < +b[2] ? 1 : 0); return a > 17 && a < 75 ? (EN || C.eng ? " You will be about " + a + " then." : BN ? " তখন আপনার বয়স প্রায় " + a + " হবে।" : "। तब आपकी उम्र क़रीब " + a + " साल होगी।") : "";
  }
  // "why so late?" is answered at once and straight: the age first, then which dasha it is, and that it is not the only time
  function lateLine(tp, short) {
    var why = verdictOf(WHYK[tp]).replace(/; (गोचर|प्रत्यंतर):.*$/, "").replace(/^तब /, ""), a = +((ageNote(short).match(/\d+/) || [])[0] || 0); if (!why || EN || BN || C.eng) return "";
    return (a && a <= 30 && /^(marriage|love)/.test(tp) ? a + " साल की उम्र आजकल देर नहीं मानी जाती। " : "") + "इस बात के लिए सबसे मज़बूत दशा उसी समय आती है: " + why.replace(/[।;\s]+$/, "") + "। उससे पहले कुछ नहीं हो सकता, ऐसा नहीं है; बस सबसे मज़बूत समय वही है";
  }
  function verdictOf(tp) {
    var key = { marriage: "marriagetime", money: "income", career: "careertime", studies: "studytime" }[tp] || tp, l = String(C.full || "").match(/^- VERDICTS[^\n]*?\): ([^\n]*)/m);
    if (!l) return "";
    var hit = l[1].split(" | ").filter(function (x) { return x.indexOf(key + ": ") === 0; })[0];
    return hit ? hit.slice(key.length + 2) : "";
  }
  // the chart lines behind a topic, for the first remarks while the full answer is written
  var HS = { career: [10, 6], jobtype: [10, 7], field: [10, 5], govtjob: [10, 6], money: [2, 11], income: [11, 2], marriage: [7], marriagetime: [7], spouse: [7], lovetime: [5, 7], studies: [4, 5], health: [1, 6], family: [4, 2], foreign: [12, 9], manglik: [7, 1], nature: [1, 4] };
  function houseLines(tp) {
    var f = String(C.full || ""), out = [], h = f.match(/^- HOUSES[^\n]*/m), p = f.match(/^- PLANETS[^\n]*/m);
    (HS[tp] || [1, 9]).forEach(function (n) { var m = h && h[0].match(new RegExp("H" + n + " [^|]*")); if (m) out.push(m[0].replace(/; SAV[^|]*/, "").trim()); });
    if (p) out.push(p[0].slice(2));
    return out;
  }
  // on screen meanwhile: their question, so it is not forgotten, and what is being looked at
  function waitOn(q, tp) {
    status(T("आपके सवाल पर कुंडली पढ़ी जा रही है…", "Reading your chart for this question…", "আপনার প্রশ্নের জন্য কুণ্ডলী দেখা হচ্ছে…"));
    var w = C.el && C.el.wait; if (!w) return;
    var hs = HS[tp] || [], me = C.lines.filter(function (l) { return l[0] === "u"; }).slice(-1)[0], show = tidy(C.me || (me && me[1]) || q);
    var st = (hs.length ? [T(hs.join(" और ") + " नंबर के घर और उनके स्वामी देखे जा रहे हैं", "Looking at house " + hs.join(" and ") + " and their lords", hs.join(" ও ") + " নম্বর ঘর ও তার অধিপতি দেখা হচ্ছে")] : [])
      .concat([T("चंद्र राशि से वही बात मिलाई जा रही है", "Checking the same from the Moon sign", "চন্দ্ররাশি থেকে মিলিয়ে দেখা হচ্ছে"), T("नवांश और बाक़ी वर्ग कुंडलियाँ देखी जा रही हैं", "Checking the navamsa and other divisional charts", "নবাংশ ও অন্য বর্গ কুণ্ডলী দেখা হচ্ছে"), T("चल रही दशा और गोचर से समय निकाला जा रहा है", "Working out the timing from dasha and transits", "দশা ও গোচর থেকে সময় বের করা হচ্ছে"), T("आपका जवाब तैयार हो रहा है", "Your answer is being put together", "আপনার উত্তর তৈরি হচ্ছে")]);
    w.innerHTML = "<small>" + T("आपका सवाल", "Your question", "আপনার প্রশ্ন") + "</small><b>" + esc(show.slice(0, 160)) + "</b><span></span><i></i>"; w.hidden = false;
    var sp = w.querySelector("span"), n = 0; sp.textContent = st[0]; clearInterval(C.waitT);
    C.waitT = setInterval(function () { if (!C || C.over) return; n = Math.min(n + 1, st.length - 1); sp.textContent = st[n]; }, 2600);
  }
  function waitOff() { if (!C) return; clearInterval(C.waitT); if (C.el && C.el.wait) C.el.wait.hidden = true; status(T("बोलिए…", "Speak…")); }
  function toldDates(s) { var said = C.lines.map(function (l) { return l[0] ? "" : l[1]; }).join(" "), y = String(s).match(/20(\d\d)/); return !y || said.indexOf("20" + y[1]) >= 0 || said.indexOf(YSAY[+y[1]] || "~") >= 0; }
  function left() { return C.allowed - (Date.now() - C.t0) / 1000; }
  function tick() {
    if (!C || C.over) return;
    var l = left(), talking = C.ctx.currentTime < C.playEnd - 0.05;
    C.el.tm.textContent = mmss(l); C.el.tm.classList.toggle("low", l <= 60);
    C.el.av.classList.toggle("talk", talking);
    if (C.live && C.ever && (talking || !C.el.wait || C.el.wait.hidden)) status(talking ? T(P[O.persona].s[0] + " बोल रहे हैं…", P[O.persona].s[1] + " is speaking…") : T("आप बोलिए… 🎙️", "Your turn — speak… 🎙️"));
    if (l <= (C.allowed > 200 ? 62 : 38) && !C.noteSent && C.allowed > 90) C.noteDue = true;   // on the free two minutes "one minute left" came at half time and cut the talk short
    // the "one minute left" note goes in a pause, so it never cuts the expert off mid-sentence
    if (C.noteDue && !C.noteSent && C.live && C.turnDone && !talking) {
      C.noteSent = true;
      try { C.ws.send(JSON.stringify({ clientContent: { turns: [{ role: "user", parts: [{ text: C.allowed > 200 ? "[TIME] 1 minute left" : "[TIME] half a minute left" }] }], turnComplete: false } })); } catch (e) { /* */ }
    }
    // a full answer that was still being written when the expert began to talk: spoken in the next real pause
    if (talking) C.spoke = Date.now();
    if (C.ready.length && C.live && (C.turnDone || Date.now() - Math.max(C.partAt || 0, C.spoke || 0) > 9000) && !talking && Date.now() - Math.max(C.heard || 0, C.spoke || 0) > 700) {
      var rd = C.ready.shift(), say;
      if (rd.a && !rd.done) { rd.a = fresh(rd.a, rd.s); rd.n = closing(rd.n, rd.tp); rd.done = 1; }
      say = (C.eng ? "[THE CALLER SPEAKS ENGLISH: answer in plain spoken English]\n" : "") + (rd.a ? "[FULL ANSWER to the caller's question: " + rd.q + "]\n" + points(rd.a) + "\n[" + HOW + (rd.owe ? "They asked or told you this a moment ago and you have not given them anything from their chart yet. Come to it naturally in half a sentence (\"और आपकी उस बात पर कुंडली क्या कहती है, सुनिए…\")" + (rd.s && !toldDates(rd.s) ? ", say the time first: " + sayYears(rd.s) : "") + ", then the reasons and the one step. " : rd.lead ? "You have only said that you are looking. Go straight into it, no greeting; somewhere in it say this time exactly: " + sayYears(rd.lead) + ". " : "You gave the short answer a moment ago: do not greet, do not restate the question or that short answer, go straight on to the reasons. ") + ASKH(rd.n) + "]"
        : "[FULL ANSWER to the caller's question: " + rd.q + "]\nCHART LINES: " + (rd.lines || []).join("; ") + "\n[" + FROM + "Do not greet and do not repeat the short answer. " + ASKH(closing("", rd.tp)) + "]");
      C.turnDone = false; waitOff();
      try { C.ws.send(JSON.stringify({ clientContent: { turns: [{ role: "user", parts: [{ text: say }] }], turnComplete: true } })); } catch (e) { C.turnDone = true; C.ready.unshift(rd); }
    }
    if (l <= 0) end("time");
  }
  // the reading: a long, explained reading of the chart, written in two halves while the call starts, kept in this page
  // only and handed to the voice topic by topic through consult_chart
  // English names in the chart lines came out as "मरकरी", "सैटर्न": on a Hindi call the lines go in Hindi
  var HW = { Sun: "सूर्य", Moon: "चंद्र", Mars: "मंगल", Mercury: "बुध", Jupiter: "गुरु", Venus: "शुक्र", Saturn: "शनि", Rahu: "राहु", Ketu: "केतु", Aries: "मेष", Taurus: "वृषभ", Gemini: "मिथुन", Cancer: "कर्क", Leo: "सिंह", Virgo: "कन्या", Libra: "तुला", Scorpio: "वृश्चिक", Sagittarius: "धनु", Capricorn: "मकर", Aquarius: "कुंभ", Pisces: "मीन" };
  function hiLines(l) { return EN || BN ? l : l.map(function (x) { return x.replace(/\b(Sun|Moon|Mars|Mercury|Jupiter|Venus|Saturn|Rahu|Ketu|Aries|Taurus|Gemini|Cancer|Leo|Virgo|Libra|Scorpio|Sagittarius|Capricorn|Aquarius|Pisces)\b/g, function (w) { return HW[w]; }); }); }
  function herself() { return O.persona === "meera" || O.persona === "tara"; }   // the expert speaks as a woman
  function callerSex() {
    var g = String(((O.chartInfo && O.chartInfo()) || {}).gender || "").toLowerCase(); if (/^(f|w|महिला|स्त्री)/.test(g)) return "f"; if (/^m/.test(g)) return "m";
    var u = norm(C.lines.filter(function (l) { return l[0] === "u"; }).map(function (l) { return l[1]; }).join(" ") + " " + (C.me || ""));
    return /(रही हूँ|रही हूं|ती हूँ|ती हूं|गई हूँ|गई हूं|करूँगी|करूंगी|चाहूँगी)/.test(u) ? "f" : /(रहा हूँ|रहा हूं|ता हूँ|ता हूं|गया हूँ|गया हूं|करूँगा|करूंगा)/.test(u) ? "m" : "";
  }
  function planetsOf(f) { var m = String(f || "").match(/^(?:- |\[F\d+\]\s*)?PLANETS:[^\n]*/m); return m ? m[0].replace(/^(- |\[F\d+\]\s*)/, "") : ""; }
  function book(facts) {
    if (C.full && planetsOf(facts) && planetsOf(facts) === planetsOf(C.full)) return;   // the same chart again: its reading is already here
    C.notes = {}; C.asks = {}; C.told = {}; C.teased = 0;
    if (!facts || String(facts).length < 200 || C.over || !C.id) return;
    C.full = String(facts);
    var id = C.id, gen = C.gen = (C.gen || 0) + 1, t0 = Date.now(), have = {};
    // written by the quick models (500 free runs a day each); the stronger one has only 20 a day and is kept for real questions
    var get = function (part, tier) {
      post("callbook", { call_id: id, part: part, tier: tier, cg: callerSex(), ctx: C.full.replace(/\[F\d+\]\s*/g, "- ") }).then(function (r) {
        if (!C || C.over || C.id !== id || C.gen !== gen) return;
        if (r && r.ok && r.notes) { takeNotes(r.notes, tier === "strong"); if (!have[part]) { have[part] = 1; C.stat.notes++; C.stat.nms = Date.now() - t0; } }
        else { C.stat.nerr = String((r && r.error) || "none").slice(0, 60); }
      }).catch(function () { if (C) C.stat.nerr = "network"; });
    };
    // in Hindi every answer is written fresh; the ten ready answers are the safety net
    get(3, "quick"); if (EN || BN) { get(1, "quick"); get(2, "quick"); }
  }
  function heartbeat() {
    if (!C || C.over || !C.id) return;
    post("calltick", { call_id: C.id, live: C.ever }).then(function (r) {
      if (!C || C.over) return;
      if (r && r.ok === false) return end("server");
      if (r && r.ok && r.left + 3 < left()) C.allowed -= (left() - r.left);   // the server's clock wins
    }).catch(function () { /* the next one tries again */ });
  }
  function onHide() { if (C && !C.over && C.id) { beacon("callend", { call_id: C.id }); C.beaconed = true; } }
  function stopMedia() {
    try { if (C.stream) C.stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) { /* */ }
    try { if (C.node) C.node.disconnect(); if (C.src) C.src.disconnect(); } catch (e) { /* */ }
  }
  function fail() { if (!C || C.over) return; end("fail"); }
  function end(why) {
    if (!C || C.over) return;
    C.over = true; C.endT = Date.now();
    clearInterval(C.timer); clearInterval(C.waitT); clearInterval(C.hb); window.removeEventListener("pagehide", onHide);
    try { if (C.ws) { var w = C.ws; C.ws = null; w.close(); } } catch (e) { /* */ }
    hush(); stopMedia();
    try { if (C.wake) C.wake.release(); } catch (e) { /* */ }
    setTimeout(function () { try { C && C.ctx && C.ctx.close(); } catch (e) { /* */ } }, 200);
    if (C.me) C.lines.push(["u", tidy(C.me)]); if (C.ai) C.lines.push(["", tidy(C.ai)]);
    var spent = Math.round((Date.now() - C.t0) / 1000), lines = C.lines.slice();
    track("call_end", { persona: O.persona, why: why, seconds: spent });
    summary(why, spent, lines, null);
    if (lsGet("jt-call-keep", "") === "1" && lines.some(function (l) { return l[0] === "u"; })) keepTalk(null);
    if (C.id && !C.beaconed) post("callend", { call_id: C.id, fail: why === "fail" && !C.ever, stat: statText() }).then(function (r) { if (r && r.dost) { try { localStorage.removeItem("jt-dost"); if (r.dost === "ok") localStorage.setItem("jt-gift", "1"); } catch (e) { /* */ } } if (ov && r && r.ok) summary(why, r.used, lines, r.seconds); }).catch(function () { /* */ });
  }
  // what the voice line would cost on Google's paid plan (dollars per million tokens, December 2026: input text 0.75,
  // input audio 3, output audio 12, output text 4.5). Every turn is billed for the whole context, so turns are summed.
  function meter() {
    var u = C && C.u; if (!u) return; C.u = null;
    var sum = function (l, re) { return (l || []).reduce(function (n, x) { return n + (re.test(x.modality || "") ? +x.tokenCount || 0 : 0); }, 0); };
    var ia = sum(u.promptTokensDetails, /AUDIO/), it = Math.max(0, (+u.promptTokenCount || 0) - ia), ot = +u.responseTokenCount || +u.candidatesTokenCount || 0, od = u.responseTokensDetails || u.candidatesTokensDetails, oa = od ? sum(od, /AUDIO/) : ot;
    C.stat.turns = (C.stat.turns || 0) + 1; C.stat.usd = (C.stat.usd || 0) + (it * 0.75 + ia * 3 + oa * 12 + Math.max(0, ot - oa) * 4.5) / 1e6; if ((+u.promptTokenCount || 0) > (C.stat.top || 0)) { C.stat.top = +u.promptTokenCount; C.stat.topd = "text " + it + ", audio " + ia + ", " + C.un + " reports"; }
    C.stat.last = +u.promptTokenCount || 0; C.un = 0;
  }
  // how the answers were made (counts and times only, never words): for the call log and the owner's saved file
  function statText() { var x = C.stat, ln = Math.round((C.endT || Date.now()) - C.t0) / 6e4; return "length " + ln.toFixed(1) + " min, notes " + x.notes + "/3 in " + Math.round(x.nms / 1000) + "s" + (x.nerr ? " (" + x.nerr + ")" : "") + ", from notes " + x.fast + ", brought back " + (x.owed || 0) + ", worked out " + x.slow + " (slowest " + Math.round(x.ms / 1000) + "s" + Object.keys(x.by).map(function (k) { return ", " + k + " ×" + x.by[k]; }).join("") + "), spoke while waiting " + (x.cover || 0) + ", failed " + x.fail + (x.err ? " (" + String(x.err).slice(0, 40) + ")" : "") + (x.turns ? "; voice " + x.turns + " turns, largest context " + x.top + " (" + x.topd + "), last " + x.last + ", setup " + (C.su == null ? "?" : C.su) + ", cut " + (x.cut || 0) + ", about $" + x.usd.toFixed(3) + " at paid rates ($" + (x.usd / Math.max(0.5, ln)).toFixed(3) + " a minute), put right " + (x.resc || 0) + ", chat " + (x.chat || 0) + ", cut in " + (x.cutin || 0) + ", breaths " + (x.gaps || 0) + " in " + Math.round(x.said || 0) + " s of speech" : ""); }
  // ---------- screen 3: after the call ----------
  // the conversation as plain text: saved as a .txt file, copied or shared — it stays on the caller's own device
  var LAST = null;
  function talkText(lines) {
    var p = P[O.persona], d = new Date(), pad = function (n) { return ("0" + n).slice(-2); };
    var when = d.getDate() + "/" + (d.getMonth() + 1) + "/" + d.getFullYear() + ", " + pad(d.getHours()) + ":" + pad(d.getMinutes());
    return T("ज्योतिष तर्क — " + p.s[0] + " से बातचीत", "Jyotish Tark — conversation with " + p.s[1], "জ্যোতিষ তর্ক — " + p.s[0] + "-এর সঙ্গে কথা") + "\n" + when + "\n\n" +
      lines.map(function (l) { return (l[0] ? T("आप", "You", "আপনি") : T(p.s[0], p.s[1])) + ": " + l[1]; }).join("\n\n") + "\n\n— jyotishtark.in\n" + (lsGet("jt-owner", "") && C ? "[owner check: " + statText() + "]\n" : "");
  }
  // The words of a call go to the site's sheet only with the caller's yes. Name, birth details, phone numbers are taken out here, in the browser.
  var LASTID = "", MONX = /जनवरी|फ़रवरी|फरवरी|मार्च|अप्रैल|मई|जून|जुलाई|अगस्त|सितंबर|सितम्बर|अक्टूबर|अक्तूबर|नवंबर|नवम्बर|दिसंबर|दिसम्बर|january|february|march|april|\bmay\b|june|july|august|september|october|november|december|জানুয়ারি|ফেব্রুয়ারি|মার্চ|এপ্রিল|জুন|জুলাই|আগস্ট|সেপ্টেম্বর|অক্টোবর|নভেম্বর|ডিসেম্বর/i;
  function cleanTalk(lines) {
    var L = lines.filter(function (l) { return !l[2]; }).map(function (l) { return [l[0] === "u" ? "u" : "a", String(l[1] || "")]; }), names = {}, asked = 0;
    var NOT = /^(गुरु|पंडित|आचार्य|आचार्या|माता|पिता|माँ|हाँ|हां|जी|भाई|बहन|दीदी|हनुमान|शिव|राम|गणेश|लक्ष्मी|विष्णु|कृष्ण|दुर्गा|सरस्वती|शनि|सूर्य|नमस्ते|अच्छा|ज्ञानेंद्र जी से)$/;
    var add = function (w) { w = w.replace(/[^\u0900-\u097F\u0980-\u09FFA-Za-z]/g, ""); if (w.length > 1 && !NOT.test(w) && !/^(मेरा|नाम|है|मैं|हूँ|my|name|is|am|this|it|hi|hello|yes|जी|मेरी|बोल|रहा|रही|the)$/i.test(w)) names[w] = 1; };
    L.forEach(function (l) {
      if (l[0] === "a") { if (/शुभ नाम|आपका नाम|your (good )?name|নাম/i.test(l[1])) asked = 1; (l[1].match(/([^\s,।!?]+) जी(?=[\s,।!?]|$)/g) || []).forEach(function (x) { add(x.replace(/ जी$/, "")); }); }
      else if (asked === 1) { asked = 2; if (l[1].split(/\s+/).length < 9 && !/[?]|कैसे|कब|क्या/.test(l[1])) l[1].split(/\s+/).forEach(add); }
      var m = l[1].match(/(?:मेरा नाम|my name is|i am|আমার নাম)\s+([^\s,।.!?]+)(?:\s+([^\s,।.!?]+))?/i); if (m && l[0] === "u" && asked < 3 && !/preparing|working|not|a$/i.test(m[1])) { add(m[1]); if (m[2] && !/^(है|हूँ|and|है।)$/.test(m[2])) add(m[2]); }
    });
    [((lastBuyer() || {}).n || ""), (function () { try { return ((O.chartInfo && O.chartInfo()) || {}).name || ""; } catch (e) { return ""; } })()].forEach(function (n) { String(n).split(/\s+/).forEach(add); });
    var ks = Object.keys(names).sort(function (a, b) { return b.length - a.length; }), re = ks.length ? new RegExp("(^|[^\\u0900-\\u097F\\u0980-\\u09FFA-Za-z])(?:" + ks.join("|") + ")(?![\\u0900-\\u097F\\u0980-\\u09FFA-Za-z])", "gi") : null;
    return L.map(function (l) {
      var t = l[1].replace(/[^।?!\n]+[।?!]*/g, function (s) {   // a sentence that holds a birth date, time or place
        var y = /(19\d\d|200\d|201\d)|उन्नीस सौ|nineteen/i.test(s);
        return y && (MONX.test(s) || /\d{1,2}\s*[\/.-]\s*\d{1,2}/.test(s) || /जन्म|born|birth/i.test(s)) || l[0] === "u" && /बजकर|\d+\s*(बजे|am\b|pm\b)/i.test(s) && /\d/.test(s) ? " (जन्म की जानकारी) " : s;
      }).replace(/(?:\+?\d[\s-]?){10,13}/g, "(नंबर) ");
      if (l[0] === "u" && t.indexOf("(जन्म की जानकारी)") >= 0) t = "(जन्म की जानकारी) " + (t.match(/[^।?!]*[?]/g) || []).join(" ").replace(/\(जन्म की जानकारी\)/g, "");   // the town is often said in the next breath
      if (re) t = t.replace(re, "$1(नाम)").replace(re, "$1(नाम)").replace(/\(नाम\)( \(नाम\))+/g, "(नाम)");
      return [l[0], t.replace(/\s+/g, " ").trim()];
    }).filter(function (l) { return l[1]; });
  }
  function lastBuyer() { try { return JSON.parse(lsGet("jt-call-buyer", "{}")); } catch (e) { return {}; } }
  function keepTalk(btn) {
    if (!LAST || !LAST.length || !LASTID) return;
    var say = function (m) { var n = box && box.querySelector(".jtc-kept"); if (n) n.textContent = m; if (btn) btn.remove(); };
    return post("calltalk", { call_id: LASTID, agree: true, lines: cleanTalk(LAST) }).then(function (r) { if (r && r.ok) say(T("धन्यवाद। बातचीत नाम और जन्म की जानकारी हटाकर भेज दी गई।", "Thank you. The conversation was sent, without your name and birth details.", "ধন্যবাদ। নাম ও জন্মের তথ্য বাদ দিয়ে কথোপকথন পাঠানো হয়েছে।")); }).catch(function () { /* stays on the phone */ });
  }
  function saveTalk(kind, btn) {
    if (!LAST || !LAST.length) return;
    var txt = talkText(LAST), done = function (m) { var o = btn.textContent; btn.textContent = m; setTimeout(function () { btn.textContent = o; }, 2200); };
    if (kind === "save") {
      try {
        var d = new Date(), name = "jyotish-tark-call-" + d.getFullYear() + ("0" + (d.getMonth() + 1)).slice(-2) + ("0" + d.getDate()).slice(-2) + "-" + ("0" + d.getHours()).slice(-2) + ("0" + d.getMinutes()).slice(-2) + ".txt";
        var url = URL.createObjectURL(new Blob(["\ufeff" + txt], { type: "text/plain;charset=utf-8" })), a = document.createElement("a");
        a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
        done("✓ " + T("फ़ाइल सेव हुई", "File saved", "ফাইল সেভ হয়েছে"));
      } catch (e) { kind = "copy"; }
      track("call_talk_save", { how: "file" });
    }
    if (kind === "share") {
      if (navigator.share) { navigator.share({ title: T("ज्योतिष तर्क — बातचीत", "Jyotish Tark — conversation"), text: txt }).catch(function () { /* closed */ }); track("call_talk_save", { how: "share" }); return; }
      kind = "copy";
    }
    if (kind === "copy") {
      var ok = function () { done("✓ " + T("कॉपी हो गई", "Copied", "কপি হয়েছে")); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(ok, function () { /* */ });
      else { var ta = document.createElement("textarea"); ta.value = txt; document.body.appendChild(ta); ta.select(); try { document.execCommand("copy"); ok(); } catch (e) { /* */ } ta.remove(); }
      track("call_talk_save", { how: "copy" });
    }
  }
  function summary(why, used, lines, leftSec) {
    var p = P[O.persona], b = shell(); LAST = lines; LASTID = (C && C.id) || ""; var yes = lsGet("jt-call-keep", "") === "1", told = lines.some(function (l) { return l[0] === "u"; });
    var title = why === "fail" ? T("लाइन अभी व्यस्त है 🙏", "The line is busy right now 🙏") : why === "time" ? T("आपके मिनट पूरे हुए 🙏", "Your minutes are used up 🙏") : why === "drop" ? T("कॉल कट गई", "The call dropped") : T("कॉल समाप्त 🙏", "Call ended 🙏");
    b.innerHTML = head(p) + '<div class="jtc-sum"><p class="big">' + title + "</p>" +
      (why === "fail" ? '<p class="jtc-st">' + T(P[O.persona].s[0] + " अभी दूसरी कॉल पर हैं। कोई पैसा नहीं कटा — 5–10 मिनट में फिर कोशिश करें।", P[O.persona].s[1] + " is on another call. Nothing was charged — please try again in 5–10 minutes.") + "</p>" : '<p class="jtc-st">' + T("बातचीत: ", "Talked: ") + esc(minsText(Math.max(0, Math.round(used || 0))) || "0") + "</p>") +
      (leftSec != null ? '<p class="jtc-bal">' + (leftSec >= 20 ? T("बचे हुए: " + minsText(leftSec), "Left: " + minsText(leftSec)) : T("आपके मिनट खत्म", "No minutes left")) + "</p>" : "") +
      (lines.length ? "<details><summary>" + T("बातचीत पढ़ें", "Read the conversation") + "</summary>" + lines.map(function (l) { return "<p" + (l[0] ? ' style="color:#C9A98A"' : "") + "><b>" + (l[0] ? T("आप", "You") : esc(T(p.s[0], p.s[1]))) + ":</b> " + esc(l[1]) + "</p>"; }).join("") + "</details>" +
        '<div class="jtc-save"><button type="button" data-c="tsave">' + T("बातचीत सेव करें", "Save the conversation", "কথোপকথন সেভ করুন") + '</button>' +
        '<button type="button" data-c="' + (navigator.share ? "tshare" : "tcopy") + '">' + (navigator.share ? "📤 " + T("भेजें / नोट्स में रखें", "Send / keep in notes", "পাঠান / নোটে রাখুন") : "📋 " + T("कॉपी करें", "Copy", "কপি করুন")) + "</button></div>" +
        '<p class="jtc-note">' + (yes && told ? "" : T("बातचीत सिर्फ़ आपके फ़ोन में सेव होती है, हमारे पास नहीं।", "The conversation is saved only on your device, not with us.", "কথোপকথন শুধু আপনার ফোনে সেভ হয়, আমাদের কাছে নয়।")) + "</p>" +
        (told && LASTID && !yes ? '<button type="button" class="jtc-btn2 full" data-c="tkeep">' + T("AI सुधारने के लिए यह बातचीत भेजें", "Send this conversation to improve the AI", "AI আরও ভালো করতে এই কথোপকথন পাঠান") + '</button><p class="jtc-note">' + T("नाम और जन्म की जानकारी हटाकर जाएगी, आवाज़ नहीं।", "It goes without your name and birth details, and without the sound.", "নাম ও জন্মের তথ্য বাদ দিয়ে যাবে, আওয়াজ নয়।") + "</p>" : "") + '<p class="jtc-note jtc-kept" role="status"></p>' : "") +
      '<div class="jtc-btns"><button type="button" class="jtc-go" data-c="again">' + T("फिर से बात करें", "Talk again") + '</button><button type="button" class="jtc-btn2" data-c="refer">' + (lsGet("jt-gift", "") === "1" ? T("आपका इनाम आया है — चुनें", "You have a gift — choose it") : T("दोस्त को भेजें, दोनों को इनाम", "Invite a friend, both get a gift")) + '</button><button type="button" class="jtc-btn2" data-c="done">' + T("चैट पर लौटें", "Back to the chat") + "</button></div></div>";
  }

  window.JTCall = { sample: sample, stopSample: stopSample, voices: function (a) { return post("voiceset", a || {}); },  open: open, addOrder: addCall, isLive: function () { return !!(C && !C.over); } };
})();
