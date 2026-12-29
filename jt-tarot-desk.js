/* malik-tarot.html, only for the owner: paid tarot questions → seven cards → draft → his corrections and own advice → PDF → WhatsApp.
   Opens with the owner link (jt-owner) or the SMS_KEY that wallet-admin.html already keeps on this phone. Server: tarotDesk() in Code.gs. */
(function () {
  "use strict";
  var R = document.getElementById("tkApp"); if (!R) return;
  var API = "https://script.google.com/macros/s/AKfycbw1dACJE9HKwOxwmsMlTJQWP3mQ2BsoIXme2FpHO1WnWut2O3_4slsNQkM1RlKCfgNr/exec", D = window.JT_TCARDS, V = window.JTTarotPDF, G = window.JTGuard;
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var ls = function (k, v) { try { if (v === undefined) return localStorage.getItem(k) || ""; if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { /* */ } return ""; };
  var api = function (op, x) { return fetch(API, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, signal: window.AbortSignal && AbortSignal.timeout ? AbortSignal.timeout(170000) : undefined, body: JSON.stringify(Object.assign({ action: "tarotdesk", op: op, owner: ls("jt-owner") || undefined, key: ls("jt-wadmin-key") || undefined }, x || {})) }).then(function (r) { return r.json(); }); };
  var LN = { hi: "हिंदी", en: "English", bn: "বাংলা" }, KEYS = ["SUMMARY", "CARD1", "CARD2", "CARD3", "CARD4", "CARD5", "CARD6", "CARD7", "STEP1", "STEP2", "STEP3"], S = null, O = null, cs = null, blob = null;
  var DEMO = { hi: "क्या मुझे नई नौकरी की तैयारी अभी शुरू करनी चाहिए?", en: "Should I start preparing for a new job now?", bn: "আমি কি এখনই নতুন চাকরির প্রস্তুতি শুরু করব?" };
  var $ = function (s) { return R.querySelector(s); };

  function login(m) {
    R.innerHTML = '<form class="kn-f" id="tkL"><div class="kn-r"><label class="kn-l" for="tkK">SMS_KEY</label><input id="tkK" type="password" class="kn-i" autocomplete="current-password"><p class="kn-e" role="alert"' + (m ? "" : " hidden") + ">" + esc(m) + '</p><p class="kn-n">वही चाबी जो “UPI भुगतान” वाले मालिक पेज पर डालते हैं। यह सिर्फ़ इसी फ़ोन में रहती है।</p></div><div class="gm-go"><button class="kn-btn">खोलिए</button><button type="button" class="kn-btn line" data-demo>बिना चाबी अभ्यास कीजिए</button></div></form>';
    $("#tkL").addEventListener("submit", function (e) { e.preventDefault(); ls("jt-wadmin-key", $("#tkK").value.trim()); load(); });
    $("[data-demo]").addEventListener("click", function () { open(blank()); });
  }
  function load() {
    R.innerHTML = '<p class="rp-lead" role="status">खुल रहा है…</p>';
    api("list").then(function (r) { if (!r || !r.ok) { if (r && r.error === "key") { ls("jt-wadmin-key", null); return login(ls("jt-owner") ? "" : "चाबी सही नहीं है।"); } throw 0; } S = r; home(); })
      .catch(function () { R.innerHTML = '<p>सर्वर से जवाब नहीं आया।</p><div class="gm-go"><button class="kn-btn" type="button">दोबारा खोलिए</button></div>'; R.querySelector("button").addEventListener("click", load); });
  }
  function left(o) { var h = (o.paid + 864e5 - Date.now()) / 36e5; return h <= 0 ? '<b class="tk-late">समय निकल गया, अभी भेजिए</b>' : '<b' + (h < 6 ? ' class="tk-late"' : "") + ">" + (h >= 1 ? Math.floor(h) + " घंटे बाकी" : Math.ceil(h * 60) + " मिनट बाकी") + "</b>"; }
  function home() {
    var wait = S.list.filter(function (o) { return !o.done; }).sort(function (a, b) { return a.paid - b.paid; }), done = S.list.filter(function (o) { return o.done; });
    var row = function (o) { return '<li><button type="button" data-o="' + esc(o.id) + '"><span><b>' + esc(o.name) + "</b><small>" + esc(o.q) + "</small></span><span>" + (o.done ? "भेजी" : left(o) + (o.data ? "<small>मसौदा रखा है</small>" : "")) + "</span></button></li>"; };
    R.innerHTML = '<div class="pt-box"><p><b>बिक्री ' + (S.off ? "बंद है (आपने रोकी है)" : S.open ? "चालू है" : "अपने-आप रुकी है (" + S.max + " रिपोर्ट बाकी हैं)") + '</b></p><p><button type="button" class="kn-btn line" data-stock>' + (S.off ? "बिक्री चालू कीजिए" : "बिक्री रोकिए, जैसे परीक्षा के दिनों में") + "</button></p></div>" +
      '<section class="rp-s"><h2>बनानी है: ' + wait.length + "</h2>" + (wait.length ? '<ul class="tk-ls">' + wait.map(row).join("") + "</ul>" : "<p>अभी कोई रिपोर्ट बाकी नहीं है। नया ऑर्डर आते ही ईमेल भी आता है।</p>") + "</section>" +
      '<section class="rp-s"><h2>बिना ऑर्डर वाली रिपोर्ट</h2><p>अभ्यास के लिए, या जिसने WhatsApp पर पैसे दिए हों।</p><div class="gm-go"><button type="button" class="kn-btn line" data-new>नई रिपोर्ट</button></div></section>' +
      (done.length ? '<section class="rp-s"><h2>भेजी हुई</h2><ul class="tk-ls">' + done.slice(0, 30).map(row).join("") + "</ul></section>" : "");
    $("[data-stock]").addEventListener("click", function () { var b = this; b.disabled = true; api("stock", { off: !S.off }).then(function (r) { if (r && r.ok) load(); else b.disabled = false; }).catch(function () { b.disabled = false; }); });
    $("[data-new]").addEventListener("click", function () { open(blank()); });
    R.querySelectorAll("[data-o]").forEach(function (b) { b.addEventListener("click", function () { open(S.list.filter(function (o) { return o.id === b.dataset.o; })[0]); }); });
  }
  function blank() { return { id: "", name: "", phone: "", q: DEMO.hi, lang: "hi", paid: Date.now(), data: null }; }
  function open(o) {
    var loc = null; try { loc = o.id ? JSON.parse(ls("jt-tk-" + o.id) || "null") : null; } catch (e) { /* */ }
    var d = loc && (!o.data || (loc.at || 0) > (o.data.at || 0)) ? loc : o.data;
    O = { id: o.id, phone: o.phone, paid: o.paid, done: o.done, d: Object.assign({ name: o.name, q: o.q, lang: LN[o.lang] ? o.lang : "hi", date: Date.now(), cards: [], note: "", t: {}, own: "", read: false }, d || {}) }; cs = blob = null; edit(); window.scrollTo(0, 0);
  }
  function keep() { O.d.at = Date.now(); if (O.id) ls("jt-tk-" + O.id, JSON.stringify(O.d)); }
  function edit() {
    var d = O.d, L = V.L[d.lang], opt = '<option value="">कार्ड चुनिए</option>' + D.map(function (c, i) { return '<option value="' + i + '">' + esc(c.h + " · " + c.e) + "</option>"; }).join("");
    var hard = G ? (G.careWord(d.q) ? "self" : G.kind(d.q)) : "";
    R.innerHTML = '<p><button type="button" class="kn-lk" data-back>सब रिपोर्ट</button></p>' + (hard ? '<div class="pt-box tk-stop"><p><b>इस सवाल पर रिपोर्ट मत बनाइए।</b></p><p>' + (hard === "self" ? "यह व्यक्ति बहुत दुख में हो सकता है। पैसे लौटाइए और टेली-मानस 14416 का नंबर भेजिए।" : "बीमारी, कोर्ट, क़र्ज़ या सट्टे के सवाल पर हम रिपोर्ट नहीं बेचते। पैसे लौटाइए और साफ़ बता दीजिए।") + "</p></div>" : "") +
      '<div class="kn-f"><div class="kn-r"><label class="kn-l" for="tkN">नाम</label><input id="tkN" class="kn-i" maxlength="60" value="' + esc(d.name) + '"></div><div class="kn-r"><label class="kn-l" for="tkQ">सवाल</label><textarea id="tkQ" class="kn-i" rows="3" maxlength="600">' + esc(d.q) + "</textarea></div>" +
      '<fieldset class="kn-r"><legend>रिपोर्ट की भाषा</legend><div class="kn-g pt3">' + Object.keys(LN).map(function (k) { return '<label><input type="radio" name="tkLg" value="' + k + '"' + (d.lang === k ? " checked" : "") + "><span>" + LN[k] + "</span></label>"; }).join("") + "</div></fieldset>" +
      '<h2 class="tk-h">1. सात कार्ड निकालिए</h2><p class="kn-n">अपनी गड्डी से निकालकर यहाँ चुनिए, या बटन से एक-एक कार्ड यहीं निकालिए।</p><div class="gm-go"><button type="button" class="kn-btn line" data-draw>एक कार्ड निकालिए</button></div><ol class="tk-c">' +
      L.pos.map(function (p, i) { var c = d.cards[i], x = c && D[c.i]; return "<li>" + (x ? '<img src="/images/tarot/' + x.s.slice(6, -5) + '.webp" alt="" width="282" height="509"' + (c.rev ? ' class="rev"' : "") + ">" : '<span class="tk-e" aria-hidden="true">' + (i + 1) + "</span>") + '<div><label class="kn-l" for="tkC' + i + '">' + (i + 1) + ". " + esc(V.L.hi.pos[i]) + '</label><select id="tkC' + i + '" class="kn-i" data-c="' + i + '">' + opt + '</select><label class="tk-r"><input type="checkbox" data-v="' + i + '"' + (c && c.rev ? " checked" : "") + "> उल्टा आया</label></div></li>"; }).join("") + "</ol>" +
      '<div class="kn-r"><label class="kn-l" for="tkO">कार्ड देखकर आपको क्या लगा? <small>वैकल्पिक, मसौदा इसी हिसाब से बनेगा</small></label><textarea id="tkO" class="kn-i" rows="2" maxlength="500">' + esc(d.note) + "</textarea></div>" +
      '<h2 class="tk-h">2. मसौदा</h2><div class="gm-go"><button type="button" class="kn-btn" data-ai' + (hard ? " disabled" : "") + ">" + (!S ? "नमूना मसौदा देखिए" : d.t.SUMMARY ? "मसौदा फिर से बनवाइए" : "AI से मसौदा बनवाइए") + '</button></div><p class="kn-e" id="tkE" role="alert" hidden></p>' + (d.by ? '<p class="tk-by">' + d.by + "</p>" : "") + (d.sure && d.sure.length ? '<p class="pt-box tk-stop">इसमें पक्का वादा लिखा है, उसे नरम कीजिए (“ज़रूर मिलेगा” की जगह “मिल सकता है”): <b>' + d.sure.map(function (k) { return k === "SUMMARY" ? "सीधा उत्तर" : k[0] === "C" ? "कार्ड " + k.slice(-1) : "क़दम " + k.slice(-1); }).join(", ") + "</b></p>" : "") +
      '<div id="tkT">' + KEYS.map(function (k) { var n = +k.slice(-1), lb = k === "SUMMARY" ? "सीधा उत्तर" : k[0] === "C" ? n + ". " + V.L.hi.pos[n - 1] + (d.cards[n - 1] ? " · " + D[d.cards[n - 1].i].h : "") : "क़दम " + n; return '<div class="kn-r"><label class="kn-l" for="tk' + k + '">' + esc(lb) + '</label><textarea id="tk' + k + '" class="kn-i" data-t="' + k + '" rows="' + (k[0] === "S" && k !== "SUMMARY" ? 2 : 5) + '">' + esc(d.t[k]) + "</textarea></div>"; }).join("") + "</div>" +
      '<h2 class="tk-h">3. आपकी अपनी सलाह</h2><div class="kn-r"><label class="kn-l" for="tkW">यह आप ख़ुद लिखिए, इसी के लिए ग्राहक ने आपको चुना है</label><textarea id="tkW" class="kn-i" rows="5" maxlength="900">' + esc(d.own) + '</textarea></div><label class="tk-r"><input type="checkbox" id="tkOk"' + (d.read ? " checked" : "") + "> मैंने पूरा मसौदा पढ़कर ठीक कर लिया है</label>" +
      '<h2 class="tk-h">4. PDF बनाइए और भेजिए</h2><div class="gm-go"><button type="button" class="kn-btn" data-pdf>PDF बनाइए</button><button type="button" class="kn-btn line" data-save' + (O.id ? "" : " hidden") + '>अभी सेव करके रखिए</button></div><p class="kn-e" id="tkP" role="alert" hidden></p><div id="tkOut"></div></div>';
    d.cards.forEach(function (c, i) { if (c) $("#tkC" + i).value = c.i; });
    $("[data-back]").addEventListener("click", function () { keep(); if (S) load(); else login(""); });
    $("#tkN").addEventListener("input", function () { d.name = this.value; keep(); }); $("#tkQ").addEventListener("input", function () { d.q = this.value; keep(); }); $("#tkO").addEventListener("input", function () { d.note = this.value; keep(); }); $("#tkW").addEventListener("input", function () { d.own = this.value; keep(); }); $("#tkOk").addEventListener("change", function () { d.read = this.checked; keep(); });
    $("#tkQ").addEventListener("change", again);
    R.querySelectorAll("[name=tkLg]").forEach(function (r) { r.addEventListener("change", function () { if (!O.id && d.q === DEMO[d.lang]) d.q = DEMO[r.value]; d.lang = r.value; keep(); again(); }); });
    R.querySelectorAll("[data-c]").forEach(function (s) { s.addEventListener("change", function () { var i = +s.dataset.c, old = d.cards[i]; if (s.value !== "" && d.cards.some(function (c, k) { return c && k !== i && c.i === +s.value; })) { say("#tkE", ""); s.value = old ? old.i : ""; alert("यह कार्ड पहले ही चुना जा चुका है।"); return; } d.cards[i] = s.value === "" ? null : { i: +s.value, rev: !!(old && old.rev) }; keep(); again(); }); });
    R.querySelectorAll("[data-v]").forEach(function (s) { s.addEventListener("change", function () { var c = d.cards[+s.dataset.v]; if (c) { c.rev = s.checked; keep(); again(); } else s.checked = false; }); });
    R.querySelectorAll("[data-t]").forEach(function (s) { s.addEventListener("input", function () { d.t[s.dataset.t] = s.value; keep(); }); });
    $("[data-draw]").addEventListener("click", draw); $("[data-ai]").addEventListener("click", ai); $("[data-pdf]").addEventListener("click", make); $("[data-save]").addEventListener("click", function () { save(false, this); });
  }
  function again() { var y = window.scrollY; edit(); window.scrollTo(0, y); }
  function rnd(n) { var a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] % n; }
  function draw() {
    var d = O.d, k = [0, 1, 2, 3, 4, 5, 6].filter(function (i) { return !d.cards[i]; })[0]; if (k === undefined) return;
    var have = d.cards.filter(Boolean).map(function (c) { return c.i; }), deck = D.map(function (c, i) { return i; }).filter(function (i) { return have.indexOf(i) < 0; });
    d.cards[k] = { i: deck[rnd(deck.length)], rev: rnd(100) < 30 }; keep(); again(); $("[data-draw]").focus({ preventScroll: true });
  }
  function say(s, m) { var e = $(s); e.textContent = m; e.hidden = !m; }
  function full() { return [0, 1, 2, 3, 4, 5, 6].every(function (i) { return O.d.cards[i]; }); }
  // without a key: the server's fixed sample question and cards, to see what a draft looks like
  var PC = [["Ten of Wands"], ["Two of Swords"], ["The Moon"], ["Four of Pentacles", 1], ["Queen of Pentacles"], ["Page of Pentacles"], ["The Star"]], PQ = { hi: "क्या मुझे अभी नौकरी बदलनी चाहिए? काम बहुत बढ़ गया है पर तनख़्वाह वही है।", en: "Why is there distance between us these days?", bn: "আমি কি এখন নতুন ব্যবসা শুরু করব?" };
  function sample() {
    var d = O.d, b = $("[data-ai]"); b.disabled = true; b.textContent = "मसौदा बन रहा है, एक मिनट तक लग सकता है…"; say("#tkE", "");
    api("probe", { lang: d.lang }).then(function (r) { if (!r || !r.ok) throw r; d.t = r.s; d.sure = r.sure; d.by = r.by ? Math.round((r.ms || 0) / 1000) + " सेकंड · " + r.by : ""; d.q = PQ[d.lang]; d.name = d.name || "Ravi"; d.cards = PC.map(function (x) { return { i: D.findIndex(function (c) { return c.e === x[0]; }), rev: !!x[1] }; }); d.read = false; again(); })
      .catch(function (r) { b.disabled = false; b.textContent = "नमूना मसौदा देखिए"; say("#tkE", "नमूना अभी नहीं बना, थोड़ी देर बाद देखिए।" + (r && r.error ? " (" + r.error + ")" : "")); });
  }
  function ai() {
    if (!S) return sample();
    var d = O.d, b = $("[data-ai]"), L = V.L[d.lang], en = d.lang === "en"; if (!full()) return say("#tkE", "पहले सातों कार्ड चुनिए।"); if (d.q.trim().length < 5) return say("#tkE", "सवाल लिखिए।");
    if (d.t.SUMMARY && !window.confirm("अभी का मसौदा हट जाएगा। नया बनवाएँ?")) return;
    say("#tkE", ""); b.disabled = true; b.textContent = "मसौदा बन रहा है, एक मिनट तक लग सकता है…";
    api("draft", { name: d.name, q: d.q, lang: d.lang, note: d.note, cards: d.cards.map(function (c, i) { var x = D[c.i]; return { e: x.e, rev: c.rev, pos: V.L.en.pos[i], base: en ? (c.rev ? x.re : x.ue) : (c.rev ? x.rh : x.uh) }; }) })
      .then(function (r) { if (!r || !r.ok) throw r; d.t = r.s; d.sure = r.sure; d.by = r.by ? Math.round((r.ms || 0) / 1000) + " सेकंड · " + r.by : ""; d.read = false; keep(); again(); if (O.id) save(false); })
      .catch(function (r) { b.disabled = false; b.textContent = "AI से मसौदा बनवाइए"; say("#tkE", r && r.error === "key" ? "मसौदे के लिए पहले चाबी डालकर खोलिए।" : "मसौदा अभी नहीं बना। एक मिनट बाद फिर दबाइए, या नीचे ख़ुद लिखिए।"); }); void L;
  }
  function save(done, b) {
    if (b) { b.disabled = true; } keep();
    return api("save", { order_id: O.id, data: O.d, done: !!done || !!O.done }).then(function (r) { if (!r || !r.ok) throw 0; if (b) { b.disabled = false; b.textContent = done ? "पूरा हुआ" : "सेव हो गया"; } return true; }).catch(function () { if (b) b.disabled = false; say("#tkP", "सेव नहीं हुआ, इंटरनेट देखिए। लिखा हुआ इस फ़ोन में रखा है।"); return false; });
  }
  function make() {
    var d = O.d, b = $("[data-pdf]"), miss = KEYS.filter(function (k) { return !String(d.t[k] || "").trim(); });
    if (!full()) return say("#tkP", "पहले सातों कार्ड चुनिए।"); if (d.name.trim().length < 2) return say("#tkP", "नाम लिखिए।"); if (miss.length) return say("#tkP", "मसौदे के कुछ हिस्से ख़ाली हैं।");
    if (d.own.trim().length < 30) return say("#tkP", "अपनी सलाह लिखिए, कम से कम दो वाक्य। इसके बिना PDF नहीं बनती।"); if (!d.read) return say("#tkP", "पूरा पढ़कर “मैंने पढ़ लिया” पर टिक कीजिए।");
    say("#tkP", ""); b.disabled = true; b.textContent = "PDF बन रही है…"; d.date = d.date || Date.now();
    V.pages(d).then(function (p) { cs = p; return V.pdf(p); }).then(function (x) {
      blob = x; b.disabled = false; b.textContent = "PDF फिर से बनाइए"; var u = $("#tkOut"), ph = O.phone.replace(/\D/g, ""), to = ph.length === 10 ? "91" + ph : ph;
      var m = { hi: "नमस्ते " + d.name + " जी, मैं ज्योतिषी ज्ञानेंद्र सिंह तोमर, ज्योतिष तर्क से। आपकी टैरो रिपोर्ट तैयार है, PDF इसी चैट में भेज रहा हूँ। पढ़कर बताइए, कोई बात साफ़ न हो तो यहीं पूछ लीजिए।", en: "Hello " + d.name + ", this is astrologer Gyanendra Singh Tomar from Jyotish Tark. Your tarot report is ready; I am sending the PDF in this chat. Please read it, and ask me here if anything is not clear.", bn: "নমস্কার " + d.name + ", আমি জ্যোতিষ তর্ক থেকে জ্যোতিষী জ্ঞানেন্দ্র সিং তোমর। আপনার ট্যারো রিপোর্ট তৈরি, PDF এই চ্যাটেই পাঠাচ্ছি। পড়ে জানাবেন, কিছু স্পষ্ট না হলে এখানেই জিজ্ঞেস করুন।" }[d.lang];
      u.innerHTML = '<div class="gm-go"><a class="kn-btn" style="background:#166534" target="_blank" rel="noopener" href="https://wa.me/' + to + "?text=" + encodeURIComponent(m) + '">पहले WhatsApp पर संदेश भेजिए</a><button type="button" class="kn-btn" data-file>फिर PDF भेजिए</button>' + (O.id ? '<button type="button" class="kn-btn line" data-done>भेज दी, पूरा हुआ</button>' : "") + '</div><p class="kn-n">' + cs.length + " पेज। नीचे देख लीजिए।</p><div class=\"tk-pv\"></div>";
      cs.forEach(function (c, i) { c.setAttribute("role", "img"); c.setAttribute("aria-label", "पेज " + (i + 1)); u.querySelector(".tk-pv").appendChild(c); });
      u.querySelector("[data-file]").addEventListener("click", send); var z = u.querySelector("[data-done]"); if (z) z.addEventListener("click", function () { save(true, z).then(function (ok) { if (ok) { O.done = true; ls("jt-tk-" + O.id, null); load(); window.scrollTo(0, 0); } }); });
      if (O.id) save(false); u.scrollIntoView({ block: "start" });
    }).catch(function () { b.disabled = false; b.textContent = "PDF बनाइए"; say("#tkP", "PDF नहीं बनी। इंटरनेट देखकर फिर दबाइए।"); });
  }
  function send() {
    var n = "Jyotish-Tark-Tarot-" + (O.id ? O.id.slice(-4) : "report") + ".pdf", f = null; try { f = new File([blob], n, { type: "application/pdf" }); } catch (e) { /* */ }
    if (f && navigator.canShare && navigator.canShare({ files: [f] }) && /Android|iPhone|iPad/i.test(navigator.userAgent)) { navigator.share({ files: [f] }).catch(function () { /* closed */ }); return; }
    var u = URL.createObjectURL(blob), a = document.createElement("a"); a.href = u; a.download = n; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 60000);
  }
  if (ls("jt-owner") || ls("jt-wadmin-key")) load(); else login("");
})();
