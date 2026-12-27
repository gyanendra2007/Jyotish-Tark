/* Jyotish Tark on the home screen (loaded on every page by jt-site.js). No app store: the browser installs the site itself.
   - adds the manifest of the page's language and registers sw.js (only an offline page, see there);
   - a line in the mobile menu, and one quiet offer after the visitor has got something (a kundali, a tarot or chat answer), at most once in 30 days;
   - iPhone has no install button, so there the two steps in Safari are shown. */
(function () {
  "use strict";
  if (window.JTApp) return;
  var D = document, L = D.documentElement.lang, I = /^bn/.test(L) || /^\/bn\//.test(location.pathname) ? 2 : /^en/.test(L) || /^\/en\//.test(location.pathname) ? 1 : 0, T = function (h, e, b) { return [h, e, b][I]; };
  var ga = function (n, p) { try { if (window.gtag) window.gtag("event", n, p || {}); } catch (e) { /* */ } };
  var ls = function (k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { /* */ } return null; };
  var ua = navigator.userAgent, inApp = window.matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
  var ios = /iPhone|iPod|iPad/.test(ua) && /Safari\//.test(ua) && !/CriOS|FxiOS|EdgiOS|Instagram|FBAN|FBAV|GSA\//.test(ua);
  if (!D.querySelector('link[rel="manifest"]')) { var m = D.createElement("link"); m.rel = "manifest"; m.href = "/app-" + ["hi", "en", "bn"][I] + ".webmanifest"; D.head.appendChild(m); }
  if (navigator.serviceWorker && (location.protocol === "https:" || location.hostname === "localhost")) navigator.serviceWorker.register("/sw.js").catch(function () { /* the site works without it */ });
  window.JTApp = { inApp: inApp, install: install };
  if (inApp) { try { if (!sessionStorage.getItem("jt-app-o")) { sessionStorage.setItem("jt-app-o", "1"); ga("app_open"); } } catch (e) { /* */ } return; }
  var ev = null, box = null;
  window.addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); ev = e; menu(); });
  window.addEventListener("appinstalled", function () { ga("app_installed"); ls("jt-app-no", "9999999999999"); ev = null; close(); var a = D.getElementById("jtAppM"); if (a) a.remove(); });
  function css() {
    if (D.getElementById("jtAppCss")) return; var s = D.createElement("style"); s.id = "jtAppCss";
    s.textContent = ".jt-appm{box-sizing:border-box;display:flex;align-items:center;gap:12px;width:100%;min-height:56px;margin:14px 0 0;padding:8px 12px;border:1.5px solid #E2CFA6;border-radius:8px;background:#FFFFFF;color:#7A1F1F;font:600 17px/1.35 Mukta,system-ui,sans-serif;text-align:left;cursor:pointer}.jt-appm img{width:38px;height:38px;border-radius:8px;flex:none}.jt-appm small{display:block;font-weight:400;font-size:15px;color:#6B5444}" +
      ".jt-app{position:fixed;left:0;right:0;bottom:0;z-index:9400;box-sizing:border-box;max-width:520px;margin:0 auto;padding:18px 16px calc(16px + env(safe-area-inset-bottom));border:1px solid #D9C6A0;border-bottom:0;border-radius:12px 12px 0 0;background:#FFFFFF;box-shadow:0 -8px 30px rgba(43,24,16,.18);color:#2B1810;font:400 17px/1.5 Mukta,system-ui,sans-serif}" +
      ".jt-app .h{display:flex;gap:14px;align-items:center}.jt-app .h img{width:56px;height:56px;border-radius:12px;border:1px solid #E8DCC4;flex:none}.jt-app b.t{display:block;font:400 22px/1.35 'Tiro Devanagari Hindi','Tiro Bangla',Georgia,serif;color:#7A1F1F}.jt-app p{margin:4px 0 0;font-size:16px;line-height:1.5;color:#4A3628}.jt-app ol{margin:12px 0 0;padding-left:22px;list-style:decimal}.jt-app li{padding:3px 0}" +
      ".jt-app .r{display:flex;gap:10px;margin-top:14px}.jt-app button{flex:1;min-height:48px;padding:8px 12px;border:1.5px solid #7A1F1F;border-radius:8px;background:#7A1F1F;color:#FFFFFF;font:600 17px/1.3 Mukta,system-ui,sans-serif;cursor:pointer}.jt-app button.o{background:none;color:#7A1F1F}@media print{.jt-app{display:none}}";
    D.head.appendChild(s);
  }
  function close() { if (box) { box.remove(); box = null; } }
  function sheet(from) {
    css(); close(); box = D.createElement("div"); box.className = "jt-app no-print"; box.setAttribute("role", "dialog"); box.setAttribute("aria-label", T("ज्योतिष तर्क ऐप", "Jyotish Tark app", "জ্যোতিষ তর্ক অ্যাপ"));
    box.innerHTML = '<div class="h"><img src="/images/app/icon-192.png" alt="" width="56" height="56"><div><b class="t">' + T("ज्योतिष तर्क अपने फ़ोन पर रखें", "Keep Jyotish Tark on your phone", "জ্যোতিষ তর্ক ফোনে রাখুন") + "</b><p>" + T("राशिफल, पंचांग और आपकी कुंडली एक बार दबाते ही। मुफ़्त, Play Store की ज़रूरत नहीं।", "Horoscope, panchang and your kundali in one tap. Free, no app store needed.", "রাশিফল, পঞ্জিকা ও আপনার কুণ্ডলী এক চাপেই। বিনামূল্যে, Play Store লাগবে না।") + "</p></div></div>" +
      (ev ? "" : !ios ? "<ol><li>" + T("यह पेज Chrome में खोलें (Instagram या Facebook के अंदर नहीं लगता)", "Open this page in Chrome (it cannot be installed from inside Instagram or Facebook)", "পেজটি Chrome-এ খুলুন (Instagram বা Facebook-এর ভিতর থেকে ইনস্টল হয় না)") + "</li><li>" + T("ऊपर <b>⋮</b> दबाएँ और <b>Add to Home screen</b> या <b>Install app</b> चुनें", "Tap <b>⋮</b> at the top and choose <b>Add to Home screen</b> or <b>Install app</b>", "উপরে <b>⋮</b> চাপুন, <b>Add to Home screen</b> বা <b>Install app</b> বাছুন") + "</li></ol>" : "<ol><li>" + T("Safari में नीचे <b>Share</b> (ऊपर तीर वाला चौकोर) दबाएँ", "In Safari tap <b>Share</b> (the square with an arrow up)", "Safari-তে <b>Share</b> (উপরে তীর দেওয়া চৌকো) চাপুন") + "</li><li>" + T("<b>Add to Home Screen</b> चुनें, फिर <b>Add</b>", "Choose <b>Add to Home Screen</b>, then <b>Add</b>", "<b>Add to Home Screen</b> বাছুন, তারপর <b>Add</b>") + "</li></ol>") +
      '<div class="r">' + (ev ? '<button type="button" data-y>' + T("ऐप लगाएँ", "Install", "অ্যাপ ইনস্টল করুন") + '</button><button type="button" class="o" data-n>' + T("अभी नहीं", "Not now", "এখন নয়") + "</button>" : '<button type="button" class="o" data-n>' + T("ठीक है", "OK", "ঠিক আছে") + "</button>") + "</div>";
    D.body.appendChild(box); ga("app_offer", { from: from });
    box.addEventListener("click", function (e) { var b = e.target.closest("button"); if (!b) return; if (b.hasAttribute("data-y")) return ask(from); ls("jt-app-no", String(Date.now() + 30 * 864e5)); close(); });
  }
  function ask(from) {
    var x = ev; if (!x) return; ev = null; close(); x.prompt();
    x.userChoice.then(function (r) { ga("app_choice", { from: from, choice: r && r.outcome }); ls("jt-app-no", String(Date.now() + 30 * 864e5)); if (r && r.outcome === "accepted") { var a = D.getElementById("jtAppM"); if (a) a.remove(); } }).catch(function () { /* */ });
  }
  function install(from) { if (ev) ask(from || "menu"); else if (ios) sheet(from || "menu"); }
  function menu() {
    var n = D.getElementById("mobileNav"); if (!n || D.getElementById("jtAppM") || !(ev || ios)) return; css();
    var b = D.createElement("button"); b.type = "button"; b.id = "jtAppM"; b.className = "jt-appm";
    b.innerHTML = '<img src="/images/app/icon-192.png" alt="" width="38" height="38"><span>' + T("ऐप लगाएँ", "Install the app", "অ্যাপ ইনস্টল করুন") + "<small>" + T("मुफ़्त, सीधे इसी वेबसाइट से", "Free, straight from this website", "বিনামূল্যে, সরাসরি এই ওয়েবসাইট থেকে") + "</small></span>";
    b.addEventListener("click", function () { install("menu"); }); var c = n.querySelector(".jt-mh") || n.querySelector(".jt-cta"); if (c && c.parentNode === n) n.insertBefore(b, c); else n.appendChild(b);
  }
  if (D.readyState === "loading") D.addEventListener("DOMContentLoaded", menu); else menu();
  // jyotishtark.in/?lang=hi&app=1, the link to share: the install card opens by itself
  if (/[?&]app=1\b/.test(location.search)) { var n0 = 0, t0 = setInterval(function () { if (ev || ios || ++n0 > 12) { clearInterval(t0); sheet("link"); } }, 500); }
  // the offer: 25 seconds after something useful is on the screen, never over the chat, a payment or a form being filled
  var seen = 0, tm = setInterval(function () {
    if (+(ls("jt-app-no") || 0) > Date.now()) return clearInterval(tm);
    if (!seen) { if (D.body.classList.contains("kn-done") || D.querySelector(".tt-ai .tt-ai-more, .jt-ai-ans")) seen = Date.now(); return; }
    var a = D.activeElement, busy = D.hidden || D.documentElement.classList.contains("jtx-open") || D.querySelector(".razorpay-container[style*='block'],.jco,.jtm") || a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName);
    if (Date.now() - seen < 25000 || busy || !(ev || ios)) return; clearInterval(tm); sheet("result");
  }, 2500);
})();
