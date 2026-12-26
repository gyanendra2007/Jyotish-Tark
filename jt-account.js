/* Jyotish Tark — optional account ("Continue with Google").
   No passwords. Google confirms the email; the backend gives a 90-day session token kept in localStorage "jt-acct".
   Everything on the site still works without an account. */
(function () {
  "use strict";
  if (window.JTACC) return;
  var API = "https://script.google.com/macros/s/AKfycbw1dACJE9HKwOxwmsMlTJQWP3mQ2BsoIXme2FpHO1WnWut2O3_4slsNQkM1RlKCfgNr/exec";
  var CLIENT_ID = "815352371264-hiiv378orre3n4btgl2pa5unap470c6k.apps.googleusercontent.com";
  var KEY = "jt-acct", EN = /\/en\//.test(location.pathname), ROOT = location.pathname.replace(/(\/(?:en|bn))?\/[^\/]*$/, "/");
  var T = function (h, e) { return EN ? e : h; };
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function get() { try { return JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) { return null; } }
  function set(v) { try { if (v) localStorage.setItem(KEY, JSON.stringify(v)); else localStorage.removeItem(KEY); } catch (e) { /* */ } try { window.dispatchEvent(new CustomEvent("jt-acct", { detail: v })); } catch (e) { /* */ } }
  function post(body) {
    return fetch(API, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(body) }).then(function (r) { return r.json(); });
  }
  function call(op, extra) {
    var a = get(); if (!a || !a.token) return Promise.resolve({ ok: false, error: "session" });
    return post(Object.assign({ action: "acct", op: op, token: a.token }, extra || {})).then(function (r) {
      if (r && r.error === "session") set(null);
      return r;
    });
  }
  function rashiLocal(v) { try { if (v === undefined) { var x = localStorage.getItem("jt_pinned_rashi"); return x == null || x === "" ? null : +x; } if (v === null) localStorage.removeItem("jt_pinned_rashi"); else localStorage.setItem("jt_pinned_rashi", String(v)); } catch (e) { return null; } }
  function syncIn(data) { if (data && data.rashi != null) rashiLocal(data.rashi); }
  var saveT = null, pending = {};
  function save(patch) {
    var a = get(); if (!a) return Promise.resolve({ ok: false });
    a.data = Object.assign({}, a.data || {}, patch); set(a);
    Object.assign(pending, patch);
    return new Promise(function (ok) {
      clearTimeout(saveT);
      saveT = setTimeout(function () { var p = pending; pending = {}; call("save", { data: p }).then(function (r) { if (r && r.ok) { var b = get(); if (b) { b.data = r.data; set(b); } } ok(r); }).catch(function () { ok({ ok: false }); }); }, 600);
    });
  }
  function charts() { var a = get(); return (a && a.data && a.data.charts) || []; }
  function addChart(c) {
    var list = charts().filter(function (x) { return !(x.dob === c.dob && x.time === c.time && x.place === c.place); });
    c.id = c.id || ("c" + Date.now().toString(36));
    list.unshift(c); return save({ charts: list.slice(0, 12) });
  }
  function removeChart(id) { return save({ charts: charts().filter(function (x) { return x.id !== id; }) }); }
  function loadGsi() {
    if (window.google && google.accounts && google.accounts.id) return Promise.resolve();
    return new Promise(function (ok, no) { var s = document.createElement("script"); s.src = "https://accounts.google.com/gsi/client"; s.async = true; s.onload = ok; s.onerror = no; document.head.appendChild(s); });
  }
  function login(credential) {
    return post({ action: "acct", op: "login", credential: credential }).then(function (r) {
      if (!r || !r.ok) return r || { ok: false };
      var local = rashiLocal();
      set({ token: r.token, user: r.user, data: r.data || {} });
      if (r.data && r.data.rashi != null) syncIn(r.data); else if (local != null) save({ rashi: local });
      try { if (window.gtag) gtag("event", "login", { method: "Google" }); } catch (e) { /* */ }
      return r;
    });
  }
  var WA = "919236491389";
  function gsiButton(el, done) {
    return loadGsi().then(function () {
      google.accounts.id.initialize({ client_id: CLIENT_ID, ux_mode: "popup", callback: function (resp) {
        el.innerHTML = '<span style="font-size:14px">' + T("जुड़ रहे हैं…", "Signing in…") + "</span>";
        login(resp.credential).then(function (r) { done(r && r.ok ? null : "signin"); }).catch(function () { done("network"); });
      } });
      el.innerHTML = "";
      google.accounts.id.renderButton(el, { theme: "filled_blue", size: "large", text: "continue_with", shape: "pill", locale: EN ? "en" : "hi", width: 280 });
    });
  }
  function money(cur, v) { v = Number(v) || 0; return cur === "USD" ? "$" + (v % 1 ? v.toFixed(2) : v) : "₹" + v.toLocaleString("en-IN"); }
  function logout() { var p = call("logout"); set(null); return p.catch(function () { /* */ }); }
  function signedIn() { var a = get(); return !!(a && a.token); }
  // refresh the profile quietly once a day
  (function () { var a = get(); if (!a) return; var day = new Date().toDateString(); if (a.seen === day) return; call("me").then(function (r) { if (r && r.ok) { var b = get(); if (b) { b.user = r.user; b.data = r.data; b.seen = day; set(b); syncIn(r.data); } } }).catch(function () { /* */ }); })();

  // ------------------------------------------------------------------ account page
  var CSS = ".ja{max-width:880px;margin:0 auto;padding:0 16px 40px;font-family:Mukta,system-ui,sans-serif;color:#2B1810}" +
    ".ja-card{background:#fff;border:1px solid #E8DCC4;border-radius:22px;padding:22px;margin:0 0 18px;box-shadow:0 10px 30px rgba(74,15,18,.06)}" +
    ".ja h2{font-family:'Tiro Devanagari Hindi',serif;font-weight:400;color:#5A1430;font-size:26px;margin:0 0 6px}.ja .mu{color:#7A6656;font-size:15px;margin:0 0 14px}" +
    ".ja-hero{text-align:center;padding:30px 22px;background:radial-gradient(circle at 80% 0,rgba(233,194,122,.28),transparent 50%),linear-gradient(150deg,#1E0B16,#3B0F26 55%,#5A1430);color:#F6E7C8;border:0}" +
    ".ja-hero h2{color:#fff;font-size:32px}.ja-hero p{color:#F3E2C0}.ja-ben{display:grid;grid-template-columns:repeat(2,1fr);gap:10px;margin:18px 0;text-align:left}" +
    ".ja-ben div{background:rgba(255,255,255,.08);border:1px solid rgba(241,217,154,.3);border-radius:14px;padding:12px 14px;font-size:15.5px;color:#fff}.ja-ben b{display:block;color:#F1D99A;font-size:16px}" +
    ".ja-g{display:flex;justify-content:center;min-height:48px;margin:6px 0 10px}.ja-small{font-size:13.5px;color:#E9D8B8;margin:6px auto 0;max-width:520px}.ja-small a{color:#F1D99A}" +
    ".ja-me{display:flex;align-items:center;gap:14px}.ja-me img,.ja-me .av{width:58px;height:58px;border-radius:50%;flex:none;background:#F3E2BE;display:grid;place-items:center;font-size:24px;color:#7A1F1F;font-weight:700;object-fit:cover}" +
    ".ja-me b{display:block;font-size:20px;color:#5A1430}.ja-me small{color:#7A6656}.ja-me .sp{flex:1}" +
    ".ja-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:44px;padding:0 16px;border-radius:12px;border:1.5px solid #B8892B;background:#fff;color:#7A1F1F;font:700 15px Mukta,system-ui,sans-serif;cursor:pointer;text-decoration:none}" +
    ".ja-btn.p{background:#7A1F1F;border-color:#7A1F1F;color:#fff}.ja-btn:disabled{opacity:.6}" +
    ".ja-list{display:grid;gap:10px}.ja-it{display:flex;align-items:center;gap:12px;padding:12px 14px;border:1px solid #EADFC9;border-radius:16px;background:#FFFCF6}" +
    ".ja-it .ic{flex:none;width:44px;height:44px;border-radius:12px;display:grid;place-items:center;background:#F6ECDA;font-size:22px}.ja-it .tx{flex:1;min-width:0}.ja-it b{display:block;color:#5A1430}.ja-it small{display:block;color:#7A6656;font-size:13.5px;overflow-wrap:anywhere}" +
    ".ja-it .ac{display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end}.ja-it .ja-btn{min-height:40px;padding:0 12px;font-size:14px}" +
    ".ja-f{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px}.ja-f label{display:flex;flex-direction:column;gap:4px;font-size:14px;font-weight:600;color:#5B4636}.ja-f .full{grid-column:1/-1}" +
    ".ja-f input,.ja-f select{font:inherit;font-size:16px;min-height:46px;border:1.5px solid #D9C6A0;border-radius:10px;padding:0 12px;background:#fff;width:100%;box-sizing:border-box}" +
    ".ja-pl{position:relative}.ja-pl ul{position:absolute;z-index:5;left:0;right:0;top:100%;margin:2px 0 0;padding:4px;list-style:none;background:#fff;border:1px solid #D9C6A0;border-radius:10px;box-shadow:0 10px 24px rgba(0,0,0,.12);max-height:220px;overflow:auto}" +
    ".ja-pl li{padding:9px 10px;border-radius:8px;cursor:pointer;font-weight:500}.ja-pl li:hover,.ja-pl li.on{background:#FBF1DC}" +
    ".ja-err{color:#B42318;font-size:14px;margin:6px 0 0;min-height:1em}.ja-ok{color:#15803D;font-size:14px;margin:6px 0 0}" +
    ".ja-rp{display:grid;grid-template-columns:repeat(6,1fr);gap:8px}.ja-rp button{display:flex;flex-direction:column;align-items:center;gap:2px;padding:6px 2px;border:1.5px solid transparent;border-radius:14px;background:#FBF6EC;cursor:pointer;font:600 13.5px Mukta,system-ui,sans-serif;color:#5A1430}" +
    ".ja-rp img{width:42px;height:42px;border-radius:50%}.ja-rp button[aria-pressed=true]{border-color:#B8892B;background:#FFF4DC}" +
    ".ja-empty{padding:14px;border:1px dashed #E0CFAF;border-radius:14px;color:#7A6656;font-size:15px;background:#FFFCF6}" +
    ".ja-sk{height:58px;border-radius:16px;background:linear-gradient(90deg,#F3E8D2,#FBF5EA,#F3E8D2);background-size:200% 100%;animation:jaSk 1.2s infinite}@keyframes jaSk{to{background-position:-200% 0}}" +
    ".ja details summary{cursor:pointer;font-weight:700;color:#7A1F1F;margin-top:12px}.ja-del{font-size:14px;color:#7A6656}.ja-del button{background:none;border:0;color:#B42318;text-decoration:underline;cursor:pointer;font:inherit}" +
    ".ja-bal{display:flex;flex-wrap:wrap;gap:10px;margin:0 0 8px}.ja-bt{flex:1 1 140px;padding:14px 16px;border-radius:16px;background:linear-gradient(135deg,#3B0F26,#7A1F1F);color:#fff}.ja-bt small{display:block;color:#F1D99A;font-size:13.5px;font-weight:600}.ja-bt b{font-size:30px;line-height:1.2}" +
    ".ja-wait{flex-basis:100%;margin:0;color:#9A3412;font-size:14.5px;font-weight:600}.ja-wid{margin:0 0 12px;font-size:14px;color:#7A6656}.ja-wid code{font-size:15px;font-weight:700;color:#5A1430;background:#FBF1DC;padding:2px 8px;border-radius:6px;user-select:all}" +
    ".ja-cur{display:flex;gap:8px;margin-bottom:8px}.ja-cur button,.ja-amts button{flex:1;min-height:44px;border-radius:12px;border:1.5px solid #E2CFA6;background:#fff;color:#5A1430;font:700 15px Mukta,system-ui,sans-serif;cursor:pointer}" +
    ".ja-cur button[aria-pressed=true],.ja-amts button[aria-pressed=true]{border-color:#7A1F1F;background:#FFF4DC}.ja-amts{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}" +
    ".ja-own{display:flex;flex-direction:column;gap:4px;margin-top:8px;font-size:14px;font-weight:600;color:#5B4636}.ja-own input{font:inherit;font-size:16px;min-height:46px;border:1.5px solid #D9C6A0;border-radius:10px;padding:0 12px}" +
    ".ja-how{margin:12px 0 0;padding-left:20px;color:#5B4636;font-size:14.5px;line-height:1.6}" +
    "@media (max-width:640px){.ja-amts{grid-template-columns:repeat(2,1fr)}.ja-ben{grid-template-columns:1fr}.ja-f{grid-template-columns:1fr}.ja-rp{grid-template-columns:repeat(4,1fr)}.ja-it{flex-wrap:wrap}.ja-it .ac{width:100%;justify-content:flex-start}.ja-me{flex-wrap:wrap}}";
  var RN = EN ? ["Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo", "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces"] : ["मेष", "वृषभ", "मिथुन", "कर्क", "सिंह", "कन्या", "तुला", "वृश्चिक", "धनु", "मकर", "कुंभ", "मीन"];
  var RK = ["mesh", "vrishabh", "mithun", "kark", "singh", "kanya", "tula", "vrishchik", "dhanu", "makar", "kumbh", "meen"];
  var REL = EN ? ["Me", "Husband / wife", "Son", "Daughter", "Mother", "Father", "Brother / sister", "Friend", "Other"] : ["स्वयं", "पति / पत्नी", "बेटा", "बेटी", "माता", "पिता", "भाई / बहन", "मित्र", "अन्य"];
  var ICON = { prem: "💗", vivah: "💍", sampurna: "📜", kp: "🔭", nm: "🔢", prashna: "🔮", mobile: "📱", vp: "✨" };

  function page(host) {
    if (!document.getElementById("jaCss")) { var st = document.createElement("style"); st.id = "jaCss"; st.textContent = CSS; document.head.appendChild(st); }
    host.classList.add("ja");
    signedIn() ? dash(host) : signin(host);
  }
  function signin(host, msg) {
    host.innerHTML = '<div class="ja-card ja-hero"><h2>' + T("अपना खाता", "Your account") + "</h2><p>" + T("एक टैप में Google से जुड़िए — कोई पासवर्ड नहीं।", "Join with Google in one tap — no password.") + '</p><div class="ja-ben">' +
      "<div><b>" + T("मेरी रिपोर्ट", "My reports") + "</b>" + T("खरीदी रिपोर्ट किसी भी फ़ोन पर, कभी भी दोबारा खोलें", "Open the reports you bought again, on any phone") + "</div>" +
      "<div><b>" + T("परिवार की कुंडलियाँ", "Family charts") + "</b>" + T("12 तक जन्म विवरण सहेजें — बार-बार फ़ॉर्म नहीं", "Save up to 12 birth details — no retyping") + "</div>" +
      "<div><b>" + T("ज्योतिष एक्सपर्ट", "Jyotish Expert") + "</b>" + T("सहेजी कुंडली से एक टैप में सवाल पूछें", "Ask about a saved chart in one tap") + "</div>" +
      "<div><b>" + T("मेरी राशि", "My sign") + "</b>" + T("आपकी राशि हर फ़ोन पर याद रहे", "Your sign remembered on every device") + "</div></div>" +
      '<div class="ja-g" id="jaG"><span class="ja-small">' + T("Google बटन लोड हो रहा है…", "Loading the Google button…") + "</span></div>" +
      '<p class="ja-err" id="jaE" role="alert">' + esc(msg || "") + "</p>" +
      '<p class="ja-small">' + T("हम Google से केवल आपका नाम, ईमेल और फ़ोटो लेते हैं। बिना खाते के भी सब मुफ़्त टूल, टैरो और राशिफल वैसे ही चलते हैं। ", "We get only your name, email and photo from Google. All free tools, tarot and horoscopes work without an account too. ") +
      '<a href="' + ROOT + (EN ? "en/" : "") + 'privacy-policy.html">' + T("गोपनीयता नीति", "Privacy policy") + "</a></p></div>";
    var box = host.querySelector("#jaG"), err = host.querySelector("#jaE");
    loadGsi().then(function () {
      google.accounts.id.initialize({ client_id: CLIENT_ID, ux_mode: "popup", callback: function (resp) {
        err.textContent = ""; box.innerHTML = '<span class="ja-small">' + T("जुड़ रहे हैं…", "Signing in…") + "</span>";
        login(resp.credential).then(function (r) { if (!r || !r.ok) signin(host, T("साइन इन नहीं हो सका — दोबारा कोशिश करें।", "Couldn't sign in — please try again.")); else dash(host); })
          .catch(function () { signin(host, T("इंटरनेट की समस्या — दोबारा कोशिश करें।", "Connection problem — please try again.")); });
      } });
      box.innerHTML = "";
      google.accounts.id.renderButton(box, { theme: "filled_blue", size: "large", text: "continue_with", shape: "rectangular", locale: EN ? "en" : document.documentElement.lang === "bn" ? "bn" : "hi", width: 280 });
    }).catch(function () { box.innerHTML = '<span class="ja-small">' + T("Google बटन नहीं खुल सका — इंटरनेट जाँचें या ब्राउज़र का ट्रैकिंग ब्लॉक हटाकर फिर कोशिश करें।", "The Google button couldn't load — check the connection or tracker blocking and try again.") + "</span>"; });
  }
  function dash(host) {
    var a = get(); if (!a) return signin(host);
    var u = a.user || {}, first = (u.name || u.email || "?").trim();
    host.innerHTML = '<div class="ja-card"><div class="ja-me">' + (u.photo ? '<img src="' + esc(u.photo) + '" alt="" referrerpolicy="no-referrer">' : '<span class="av">' + esc(first.charAt(0)) + "</span>") +
      "<div><b>" + (document.documentElement.lang === "bn" ? "নমস্কার, " : T("नमस्ते, ", "Namaste, ")) + esc(first.split(" ")[0]) + " </b><small>" + esc(u.email || "") + '</small></div><span class="sp"></span><button type="button" class="ja-btn" data-a="out">' + T("लॉग आउट", "Log out") + "</button></div></div>" +
      '<div id="jaW" style="margin:0 0 18px"></div><div id="jaM" style="margin:0 0 18px"></div>' +
      '<div class="ja-card"><h2>' + T("मेरी रिपोर्ट", "My reports") + '</h2><p class="mu">' + T("इस ईमेल से खरीदी गई रिपोर्ट, और जो ऑर्डर आपने जोड़े।", "Reports bought with this email, plus orders you added.") + '</p><div class="ja-list" id="jaO"><div class="ja-sk"></div></div>' +
      "<details><summary>" + T("पुराना ऑर्डर जोड़ें (दूसरे ईमेल या बिना ईमेल वाला)", "Add an older order (other email or none)") + '</summary><form class="ja-f" id="jaAt" novalidate><label>' + T("ऑर्डर नंबर", "Order number") + '<input name="o" placeholder="JT…" autocomplete="off"></label><label>' + T("भुगतान वाला मोबाइल नंबर", "Mobile number used to pay") + '<input name="p" type="tel" placeholder="98XXXXXXXX"></label><div class="full"><button class="ja-btn p" type="submit">' + T("जोड़ें", "Add") + '</button><p class="ja-err" role="alert"></p></div></form></details></div>' +
      '<div class="ja-card"><h2>' + T("मेरी कुंडलियाँ", "My charts") + '</h2><p class="mu">' + T("जन्म विवरण सहेजिए — फिर ज्योतिष एक्सपर्ट से एक टैप में पूछिए।", "Save birth details — then ask Jyotish Expert in one tap.") + '</p><div class="ja-list" id="jaC"></div>' +
      "<details id=\"jaAddD\"><summary>" + T("नई कुंडली जोड़ें", "Add a chart") + '</summary><form class="ja-f" id="jaAdd" novalidate><label>' + T("नाम", "Name") + '<input name="n" maxlength="60" autocomplete="off"></label><label>' + T("रिश्ता", "Relation") + '<select name="r">' + REL.map(function (x) { return "<option>" + x + "</option>"; }).join("") + "</select></label>" +
      "<label>" + T("जन्म तिथि *", "Date of birth *") + '<input name="d" type="date" min="1900-01-01" max="2100-12-31"></label><label>' + T("जन्म समय", "Time of birth") + '<input name="t" type="time"></label>' +
      '<label class="full ja-pl">' + T("जन्म स्थान *", "Place of birth *") + '<input name="p" autocomplete="off" placeholder="' + T("शहर के 2–3 अक्षर, जैसे Luc", "2–3 letters, e.g. Luc") + '" role="combobox" aria-expanded="false"><ul hidden role="listbox"></ul></label>' +
      '<div class="full"><button class="ja-btn p" type="submit">' + T("सहेजें", "Save") + '</button><p class="ja-err" role="alert"></p></div></form></details></div>' +
      '<div class="ja-card"><h2>' + T("मेरी राशि", "My sign") + '</h2><p class="mu">' + T("होम पेज पर “आपका आज” इसी राशि से दिखेगा — हर फ़ोन पर।", "“Your day today” on the home page uses this sign — on every device.") + '</p><div class="ja-rp" id="jaR"></div></div>' +
      '<p class="ja-del">' + T("खाता बंद करना है? ", "Want to close your account? ") + '<button type="button" data-a="del">' + T("खाता और सहेजा डेटा हटाएँ", "Delete my account and saved data") + '</button><span id="jaDel"></span></p>';
    charts_(); rashi_(); orders_(); attach_(); add_();
    (function () { var m = host.querySelector("#jaW"), go = function () { window.JTWallet.panel(m); }; if (window.JTWallet) return go(); var s = document.createElement("script"); s.src = ROOT + "jt-wallet.js?v=1"; s.onload = go; document.head.appendChild(s); })();
    (function () { var m = host.querySelector("#jaM"), go = function () { window.JTMember.account(m); }; if (window.JTMember) return go(); var s = document.createElement("script"); s.src = ROOT + "jt-member.js?v=2"; s.onload = go; document.head.appendChild(s); })();
    host.onclick = function (e) {
      var b = e.target.closest("[data-a]"); if (!b) return;
      var k = b.dataset.a;
      if (k === "out") logout().then(function () { signin(host); });
      else if (k === "del") { host.querySelector("#jaDel").innerHTML = " " + T("पक्का? यह वापस नहीं होगा।", "Sure? This can't be undone.") + ' <button type="button" data-a="del2">' + T("हाँ, हटाएँ", "Yes, delete") + "</button>"; }
      else if (k === "del2") call("delete").then(function (r) { if (r && r.error === "balance") { host.querySelector("#jaDel").textContent = " " + T("आपके वॉलेट में ₹" + r.balance + " हैं, इसलिए खाता नहीं हटाया। पहले उसे इस्तेमाल कर लें या हमें WhatsApp पर लिखें।", "Your wallet still has ₹" + r.balance + ", so the account was not deleted. Use it first, or write to us on WhatsApp."); return; } if (r && r.error === "autopay") { host.querySelector("#jaDel").textContent = " " + T("पहले सदस्यता का ऑटो-पे बंद नहीं हो सका, इसलिए खाता नहीं हटाया। थोड़ी देर बाद फिर कोशिश करें।", "The membership auto-pay could not be stopped, so the account was not deleted. Please try again later."); return; } set(null); rashiLocal(null); signin(host, T("आपका खाता और सहेजा डेटा हटा दिया गया।", "Your account and saved data were deleted.")); });
      else if (k === "rm") removeChart(b.dataset.id).then(charts_), charts_();
      else if (k === "ai") { var c = charts().filter(function (x) { return x.id === b.dataset.id; })[0]; if (c) askChart(c); }
      else if (k === "r") { var r = +b.dataset.r; rashiLocal(r); save({ rashi: r }); rashi_(); }
    };
    function charts_() {
      var list = charts(), box = host.querySelector("#jaC");
      box.innerHTML = list.length ? list.map(function (c) {
        return '<div class="ja-it"><span class="ic"></span><div class="tx"><b>' + esc(c.name || T("बिना नाम", "No name")) + (c.rel ? " · " + esc(c.rel) : "") + "</b><small>" + esc(fmtDate(c.dob)) + (c.time ? ", " + esc(c.time) : "") + " · " + esc(c.place) + "</small></div>" +
          '<div class="ac"><button type="button" class="ja-btn p" data-a="ai" data-id="' + esc(c.id) + '">' + T("ज्योतिष एक्सपर्ट से पूछें", "Ask the Jyotish Expert") + '</button><button type="button" class="ja-btn" data-a="rm" data-id="' + esc(c.id) + '" >' + T("हटाएँ", "Remove") + '</button></div></div>';
      }).join("") : '<p class="ja-empty">' + T("अभी कोई कुंडली सहेजी नहीं है। नीचे जन्म विवरण भरिए।", "No charts saved yet. Fill in the birth details below.") + "</p>";
      if (!list.length) host.querySelector("#jaAddD").open = true;
    }
    function rashi_() {
      var cur = rashiLocal();
      host.querySelector("#jaR").innerHTML = RN.map(function (n, i) { return '<button type="button" data-a="r" data-r="' + i + '" aria-pressed="' + (cur === i) + '"><img src="' + ROOT + "images/ui/rashi-" + RK[i] + '.webp" alt="" width="42" height="42" loading="lazy">' + n + "</button>"; }).join("");
    }
    function orders_(list) {
      var box = host.querySelector("#jaO");
      var draw = function (l) {
        box.innerHTML = l.length ? l.map(function (o) {
          var href = o.page ? ROOT + (EN && o.lang === "en" ? "en/" : "") + o.page + "?jtpaid=" + encodeURIComponent(o.product) + "&order_id=" + encodeURIComponent(o.id) : "";
          return '<div class="ja-it"><span class="ic">' + "" + '</span><div class="tx"><b>' + esc(o.title) + "</b><small>" + esc(o.name) + " · " + esc(fmtDate(o.date)) + " · " + esc(o.id) + "</small></div>" +
            (href ? '<div class="ac"><a class="ja-btn p" href="' + esc(href) + '">' + T("खोलें", "Open") + "</a></div>" : "") + "</div>";
        }).join("") : '<p class="ja-empty">' + T("इस ईमेल से कोई रिपोर्ट नहीं मिली। किसी और ईमेल या मोबाइल से ख़रीदी थी तो नीचे “पुराना ऑर्डर जोड़ें” से जोड़िए।", "No reports found for this email. Bought with another email or only a phone? Add it below with “Add an older order”.") + "</p>";
      };
      if (list) return draw(list);
      call("orders").then(function (r) { if (r && r.ok) draw(r.orders); else if (r && r.error === "session") signin(host, T("सत्र समाप्त हो गया — दोबारा साइन इन करें।", "Your session ended — please sign in again.")); else box.innerHTML = '<p class="ja-empty">' + T("रिपोर्ट की सूची अभी नहीं खुल सकी — थोड़ी देर बाद पेज खोलें।", "Couldn't load the list right now — reopen the page in a bit.") + "</p>"; })
        .catch(function () { box.innerHTML = '<p class="ja-empty">' + T("इंटरनेट की समस्या — पेज दोबारा खोलें।", "Connection problem — reopen the page.") + "</p>"; });
    }
    function attach_() {
      var f = host.querySelector("#jaAt"), er = f.querySelector(".ja-err");
      f.addEventListener("submit", function (e) {
        e.preventDefault(); er.textContent = "";
        var o = f.o.value.trim(), p = f.p.value.trim();
        if (!o || p.replace(/\D/g, "").length < 8) { er.textContent = T("ऑर्डर नंबर और मोबाइल नंबर भरें।", "Fill in the order number and mobile number."); return; }
        var btn = f.querySelector("button"); btn.disabled = true;
        call("attach", { order_id: o, phone: p }).then(function (r) {
          btn.disabled = false;
          if (r && r.ok) { f.reset(); f.closest("details").open = false; orders_(r.orders); return; }
          er.textContent = r && r.error === "phone" ? T("यह मोबाइल नंबर इस ऑर्डर से मेल नहीं खाता।", "This mobile number doesn't match the order.") : r && r.error === "not found" ? T("यह ऑर्डर नंबर नहीं मिला।", "Order number not found.") : T("इस ऑर्डर का भुगतान पूरा नहीं दिखता।", "This order doesn't show as paid.");
        }).catch(function () { btn.disabled = false; er.textContent = T("इंटरनेट की समस्या — दोबारा कोशिश करें।", "Connection problem — try again."); });
      });
    }
    function add_() {
      var f = host.querySelector("#jaAdd"), inp = f.p, ul = f.querySelector("ul"), er = f.querySelector(".ja-err"), items = [], ready = null;
      var calc = function () { return ready || (ready = window.BirthChartCalculator ? Promise.resolve() : new Promise(function (ok, no) { var s = document.createElement("script"); s.src = ROOT + "birth-chart-calculator.js?v=3"; s.onload = ok; s.onerror = no; document.head.appendChild(s); })); };
      inp.addEventListener("focus", calc);
      inp.addEventListener("input", function () {
        delete inp.dataset.lat; var q = inp.value.trim();
        calc().then(function () { items = q.length > 1 ? window.BirthChartCalculator.searchPlaces(q, 6) : []; ul.innerHTML = items.map(function (x, i) { return '<li role="option" data-i="' + i + '">' + esc(x.label) + "</li>"; }).join(""); ul.hidden = !items.length; inp.setAttribute("aria-expanded", String(!!items.length)); });
      });
      ul.addEventListener("mousedown", function (e) { var li = e.target.closest("li"); if (!li) return; e.preventDefault(); var x = items[+li.dataset.i]; inp.value = x.label; inp.dataset.lat = x.lat; inp.dataset.lng = x.lng; ul.hidden = true; });
      inp.addEventListener("blur", function () { setTimeout(function () { ul.hidden = true; }, 150); });
      f.addEventListener("submit", function (e) {
        e.preventDefault(); er.textContent = "";
        if (!f.d.value) { er.textContent = T("जन्म तिथि भरें।", "Enter the date of birth."); f.d.focus(); return; }
        if (!inp.dataset.lat) { er.textContent = T("जन्म स्थान सूची से चुनें।", "Pick the place from the list."); inp.focus(); return; }
        addChart({ name: f.n.value.trim(), rel: f.r.value, dob: f.d.value, time: f.t.value, place: inp.value, lat: +inp.dataset.lat, lng: +inp.dataset.lng }).then(function (r) { if (r && r.ok === false) er.textContent = T("सहेजा नहीं जा सका — दोबारा कोशिश करें।", "Couldn't save — try again."); });
        f.reset(); delete inp.dataset.lat; f.closest("details").open = false; charts_();
      });
    }
  }
  function fmtDate(d) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(d || "")); return m ? m[3] + "-" + m[2] + "-" + m[1] : String(d || ""); }
  function askChart(c) {
    var q = T("मेरी कुंडली (" + (c.name || "") + ") की मुख्य बातें बताइए — अभी कौन-सी दशा चल रही है और क्या ध्यान रखूँ?", "Tell me the main points of this chart (" + (c.name || "") + ") — which dasha is running now and what should I keep in mind?");
    if (!(window.JTAI && window.JTAI.useChart) && window.JT_ASK) window.JT_ASK("");
    var n = 0;
    (function wait() {
      if (window.JTAI && window.JTAI.useChart) return window.JTAI.useChart(c).then(function () { if (window.JT_ASK) window.JT_ASK(q); });
      if (++n < 75) setTimeout(wait, 200);
    })();
  }

  window.JTACC = { gsiButton: gsiButton, money: money, get: get, signedIn: signedIn, call: call, save: save, charts: charts, addChart: addChart, removeChart: removeChart, login: login, logout: logout, page: page, askChart: askChart };
  var h = document.getElementById("jtAccount"); if (h) page(h);
})();
