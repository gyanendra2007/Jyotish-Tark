/* ==========================================================================
   Jyotish Tark — bring a friend (Dec 2026).
   Everyone has a link …/?dost=CODE. When a NEW friend who came by it gets a first AI answer (or talks on a call for
   30 seconds), both get one gift, exchanged for 2 call minutes OR 3 AI questions. All counting happens in Code.gs ("refer").
   JTRefer.open({ onSpent: fn(kind) })  — the sender's window: link, WhatsApp, gifts
   JTRefer.welcome()                    — what the friend sees after opening the link (called by jt-site.js)
   JTRefer.check(fn)                    — gives the number of unused gifts, at most one request per tab
   ========================================================================== */
(function () {
  "use strict";
  if (window.JTRefer) return;
  var API = "https://script.google.com/macros/s/AKfycbw1dACJE9HKwOxwmsMlTJQWP3mQ2BsoIXme2FpHO1WnWut2O3_4slsNQkM1RlKCfgNr/exec";
  var EN = (document.documentElement.getAttribute("lang") || "").toLowerCase() === "en";
  var T = function (h, e) { return EN ? e : h; };
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { return null; } }
  function sid() { var x = ls("jt-ai-sid"); if (!x) { x = Math.random().toString(36).slice(2, 12) + Date.now().toString(36); ls("jt-ai-sid", x); } return x; }
  function token() { try { var a = JSON.parse(ls("jt-acct") || "null"); return (a && a.token) || undefined; } catch (e) { return undefined; } }
  function post(op) {
    return fetch(API, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ action: "refer", op: op, sid: sid(), token: token() }) }).then(function (r) { return r.json(); });
  }
  function track(ev, p) { try { if (window.gtag) window.gtag("event", ev, p || {}); } catch (e) { /* */ } }
  function esc(t) { return String(t == null ? "" : t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  var CSS = ".jtrf{position:fixed;inset:0;z-index:2147483640;display:flex;align-items:center;justify-content:center;padding:14px;background:rgba(30,12,8,.6);font-family:Mukta,system-ui,sans-serif}" +
    ".jtrf-box{position:relative;box-sizing:border-box;width:min(440px,100%);max-height:calc(100vh - 28px);max-height:calc(100dvh - 28px);overflow-y:auto;padding:22px 18px 18px;border-radius:20px;border:1.5px solid #E2CFA4;background:#FFFDF8;color:#2B1810;box-shadow:0 24px 60px rgba(30,12,8,.45)}" +
    ".jtrf-box h2{margin:0 44px 6px 0;font:700 22px/1.35 Mukta,system-ui,sans-serif;color:#7A1F1F}.jtrf-box p{margin:0 0 12px;font-size:16px;line-height:1.55}" +
    ".jtrf-x{position:absolute;top:12px;right:12px;width:44px;height:44px;border:0;border-radius:50%;background:#F6EAD2;color:#5A1414;font-size:18px;cursor:pointer}" +
    ".jtrf-get{margin:0 0 14px;padding:12px;border-radius:14px;border:1.5px solid #15803D;background:#F0FDF4}.jtrf-get b{display:block;margin:0 0 8px;font-size:16.5px;color:#14532D}" +
    ".jtrf-two{display:grid;grid-template-columns:1fr 1fr;gap:8px}.jtrf-box .jtrf-b{display:flex;align-items:center;justify-content:center;gap:6px;box-sizing:border-box;width:100%;min-height:48px;padding:8px 12px;border-radius:12px;border:1.5px solid #D9C7A3;background:#FFFFFF;color:#5A1414;font:700 16px/1.3 Mukta,system-ui,sans-serif;text-align:center;text-decoration:none;cursor:pointer}" +
    ".jtrf-box .jtrf-b.wa{border-color:#15803D;background:#15803D;color:#FFFFFF}.jtrf-box .jtrf-b.go{border-color:#7A1F1F;background:#7A1F1F;color:#FFFFFF}.jtrf-b:disabled{opacity:.6}" +
    ".jtrf-link{margin:10px 0;padding:10px 12px;border:1px dashed #B8892B;border-radius:10px;background:#FFF8EA;font-size:14px;overflow-wrap:anywhere;user-select:all}" +
    ".jtrf-box .jtrf-s{margin:12px 0 0;font-size:14px;color:#6B5444}.jtrf-box .jtrf-m{min-height:1.4em;margin:8px 0 0;font-size:15px;font-weight:600;color:#14532D}.jtrf-box .jtrf-m.er{color:#9B1C1C}" +
    ".jtrf button:focus-visible,.jtrf a:focus-visible{outline:3px solid #C2410C;outline-offset:2px}";
  var ov = null, back = null;
  function close() { if (!ov) return; ov.remove(); ov = null; document.removeEventListener("keydown", key, true); try { if (back) back.focus(); } catch (e) { /* */ } }
  function key(e) { if (e.key === "Escape") { e.stopPropagation(); close(); } }
  function shell(title, html) {
    if (!document.getElementById("jtrfCss")) { var s = document.createElement("style"); s.id = "jtrfCss"; s.textContent = CSS; document.head.appendChild(s); }
    if (!ov) {
      back = document.activeElement; ov = document.createElement("div"); ov.className = "jtrf no-print"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true"); ov.setAttribute("aria-label", title);
      document.body.appendChild(ov); document.addEventListener("keydown", key, true);
      ov.addEventListener("click", function (e) { if (e.target === ov || e.target.closest(".jtrf-x")) close(); });
    }
    ov.innerHTML = '<div class="jtrf-box"><button type="button" class="jtrf-x" aria-label="' + T("बंद करें", "Close") + '">✕</button><h2>' + title + "</h2>" + html + "</div>";
    if (!ov.contains(document.activeElement)) try { ov.querySelector(".jtrf-x").focus({ preventScroll: true }); } catch (e) { /* */ }
    return ov.firstChild;
  }
  function mins(s) { var m = Math.floor(s / 60), x = s % 60; return (m ? m + T(" मिनट", " min") : "") + (x ? (m ? " " : "") + x + T(" सेकंड", " sec") : ""); }

  // ---------- the sender's window ----------
  function open(o) {
    o = o || {}; track("refer_open");
    var title = "🎁 " + T("दोस्त को भेजिए, दोनों को इनाम", "Invite a friend, you both get a gift");
    shell(title, "<p>" + T("जानकारी आ रही है…", "Loading…") + "</p>");
    post("info").then(function (r) { if (ov) draw(r, o, title); }).catch(function () { if (ov) draw(null, o, title); });
  }
  function draw(r, o, title, msg, bad) {
    if (!r || !r.code) { shell(title, "<p>" + T(r && r.error === "off" ? "यह सुविधा अभी बंद है।" : "अभी जानकारी नहीं आ सकी। इंटरनेट जाँचकर फिर खोलिए।", r && r.error === "off" ? "This is switched off right now." : "Couldn't load this. Check the connection and open it again.") + "</p>"); return; }
    ls("jt-gift", r.gifts > 0 ? "1" : null);
    var url = "https://jyotishtark.in/" + (EN ? "en/?" : "?lang=hi&") + "dost=" + r.code;
    var text = T("यह देखिए — ज्योतिष तर्क पर AI से अपनी कुंडली के प्रश्न पूछ सकते हैं, और फ़ोन की तरह बात भी कर सकते हैं। टैरो के 3 प्रश्न और पहली कॉल के 2 मिनट मुफ़्त हैं। इस लिंक से जाएँगे तो हम दोनों को एक इनाम मिलेगा: ",
      "Have a look — on Jyotish Tark you can ask an AI about your kundali, and even talk to it like a phone call. 3 tarot questions and the first 2 call minutes are free. If you use this link we both get a gift: ") + url;
    var b = shell(title,
      (r.gifts > 0 ? '<div class="jtrf-get"><b>' + T("आपके पास " + r.gifts + " इनाम है। क्या चाहिए?", "You have " + r.gifts + (r.gifts === 1 ? " gift" : " gifts") + ". Which would you like?") + '</b><div class="jtrf-two"><button type="button" class="jtrf-b" data-sp="call">📞 ' + T("2 मिनट कॉल", "2 call minutes") + '</button><button type="button" class="jtrf-b" data-sp="ai">💬 ' + T("3 AI प्रश्न", "3 AI questions") + "</button></div></div>" : "") +
      "<p>" + T("नया दोस्त आपके लिंक से आकर पहला प्रश्न पूछे या 30 सेकंड कॉल करे, तो आप दोनों को 1-1 इनाम: <b>2 मिनट कॉल</b> या <b>3 AI प्रश्न</b>, जो पसंद हो।", "When a new friend opens your link and asks a first question, or talks on a call for 30 seconds, you each get a gift: <b>2 call minutes</b> or <b>3 AI questions</b>, your choice.") + "</p>" +
      '<a class="jtrf-b wa" data-sh="wa" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent(text) + '">' + T("WhatsApp पर भेजें", "Send on WhatsApp") + "</a>" +
      '<div class="jtrf-link">' + esc(url) + '</div><button type="button" class="jtrf-b" data-sh="copy">' + T("लिंक कॉपी करें", "Copy the link") + "</button>" +
      '<p class="jtrf-m' + (bad ? " er" : "") + '" role="status">' + esc(msg || "") + "</p>" +
      '<p class="jtrf-s">' + (r.friends ? T("अब तक आए दोस्त: ", "Friends so far: ") + r.friends + (EN ? ". " : "। ") : "") +
      (r.sec > 0 ? T("इनाम के बचे मिनट: ", "Gift call time left: ") + mins(r.sec) + (EN ? ". " : "। ") : "") + (r.q > 0 ? T("इनाम के बचे प्रश्न: ", "Gift questions left: ") + r.q + (EN ? ". " : "। ") : "") +
      T("महीने में 10 दोस्तों तक इनाम मिलता है। जो पहले से यहाँ आ चुके हैं, वे नहीं गिने जाते।", "Gifts are given for up to 10 friends a month. People who have used the site's AI before are not counted.") + "</p>");
    b.onclick = function (e) {
      var s = e.target.closest("[data-sp]"), h = e.target.closest("[data-sh]"), m = b.querySelector(".jtrf-m");
      if (h) {
        track("refer_share", { how: h.dataset.sh }); ls("jt-refer-on", "1");
        if (h.dataset.sh === "copy") {
          var done = function (ok) { m.className = "jtrf-m" + (ok ? "" : " er"); m.textContent = ok ? T("लिंक कॉपी हो गया।", "Link copied.") : T("कॉपी नहीं हो सका। ऊपर लिंक दबाकर चुन लें।", "Couldn't copy. Press and hold the link above."); };
          try { navigator.clipboard.writeText(url).then(function () { done(true); }, function () { done(false); }); } catch (x) { done(false); }
        }
        return;
      }
      if (!s) return;
      var kind = s.dataset.sp;
      [].forEach.call(b.querySelectorAll("[data-sp]"), function (x) { x.disabled = true; });
      post(kind).then(function (n) {
        if (n && n.ok) { track("refer_spend", { kind: kind }); if (kind === "ai") ls("jt-refq", "1"); if (o.onSpent) try { o.onSpent(kind); } catch (x) { /* */ } }
        if (ov) draw(n, o, title, n && n.ok ? (kind === "ai" ? T("3 प्रश्न जुड़ गए। अगले प्रश्नों में ये अपने-आप काम आएँगे।", "3 questions added. They are used by themselves for your next questions.") : T("2 मिनट जुड़ गए। अगली कॉल में काम आएँगे।", "2 minutes added. They are ready for your next call.")) : T("इनाम नहीं बचा है।", "No gift left."), !(n && n.ok));
      }).catch(function () { draw(r, o, title, T("नहीं हो सका। इंटरनेट जाँचकर फिर दबाएँ।", "That didn't work. Check the connection and try again."), true); });
    };
  }

  // ---------- what the friend sees ----------
  function welcome() {
    track("refer_land");
    var b = shell("🙏 " + T("आपके दोस्त ने आपको यहाँ भेजा है", "A friend sent you here"),
      "<p>" + T("अपना पहला प्रश्न पूछिए या ज्योतिष एक्सपर्ट से कॉल पर बात कीजिए। टैरो के 3 प्रश्न और पहली कॉल के 2 मिनट मुफ़्त हैं।", "Ask your first question, or talk to Jyotish Expert on a call. 3 tarot questions and the first 2 call minutes are free.") + "</p><p>" +
      T("इसके बाद आप और आपके दोस्त, दोनों को 1-1 इनाम मिलेगा: 2 मिनट कॉल या 3 AI प्रश्न।", "After that you and your friend each get a gift: 2 call minutes or 3 AI questions.") + '</p><div class="jtrf-two"><button type="button" class="jtrf-b go" data-w="ask">💬 ' + T("प्रश्न पूछें", "Ask a question") + '</button><button type="button" class="jtrf-b" data-w="call">📞 ' + T("कॉल करें", "Make a call") + "</button></div>");
    b.onclick = function (e) {
      var w = e.target.closest("[data-w]"); if (!w) return; close(); var n = 0;
      (function go() { if (window.JT_ASK) { if (w.dataset.w === "call") { window.JT_AI_CALLNOW = 1; window.JT_AI_PERSONA = "arjun"; } window.JT_ASK(""); } else if (n++ < 60) setTimeout(go, 150); })();
    };
  }
  // someone who has shared the link: ask the server once per tab whether a gift arrived
  function check(fn) {
    if (ls("jt-gift") === "1") return fn(1);
    if (ls("jt-refer-on") !== "1") return;
    try { if (sessionStorage.getItem("jt-refer-ck")) return; sessionStorage.setItem("jt-refer-ck", "1"); } catch (e) { return; }
    post("info").then(function (r) { if (r && r.ok && r.gifts > 0) { ls("jt-gift", "1"); fn(r.gifts); } }).catch(function () { /* */ });
  }
  window.JTRefer = { open: open, welcome: welcome, check: check };
})();
