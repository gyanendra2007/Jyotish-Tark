/* Jyotish Tark: shop calendar 2027 page (hi, en, bn). Design, colour and size are chosen on real pictures; the buyer's own pages are drawn
   live with a sample mark (SVG inside a shadow root, so neither the theme nor the phone's text enlarging touches them). */
(function () {
  "use strict";
  var S = window.JTStore, P = window.JTPCalendar, G = window.JTCalDesign, f = document.getElementById("clF"); if (!S || !P || !G || !f) return;
  var $ = S.$, T = P.T, KEY = "jt-cal", s = $("#clS"), t = $("#clT"), a = $("#clA"), p = $("#clP"), IDS = { s: s, t: t, a: a, ph: p }, strip = $("#clPg"), zb = $("#clZ"), drawn = false;
  var val = function (n) { return (f.querySelector("[name=" + n + "]:checked") || {}).value; };
  var get = function () { return { s: s.value.trim(), t: t.value.trim(), a: a.value.trim(), ph: p.value.trim(), c: val("clC") || "maroon", d: val("clD") || "classic", z: val("clZ") || "", logo: P.pics.logo, pic: P.pics.pic }; };
  var full = function () { var x = get(); x.s = x.s || "आपकी दुकान का नाम"; x.a = x.a || "आपका पता"; x.ph = x.ph || "98XXXXXXXX"; return x; };
  var MO = [T("जनवरी", "January", "জানুয়ারি"), T("अक्टूबर", "October", "অক্টোবর")];

  function put(b, x, i) { var r = b.shadowRoot || b.attachShadow({ mode: "open" }); r.innerHTML = G.svg(x, i, true); }
  function sizes(keep) { var d = G.D[val("clD") || "classic"], c = d.z.indexOf(keep) < 0 ? d.z[0] : keep; zb.innerHTML = d.z.map(function (z) { return '<label><input type="radio" name="clZ" value="' + z + '"' + (z === c ? " checked" : "") + "><span>" + P.zn(z) + "</span></label>"; }).join(""); $("#clPw").hidden = !d.pic; }
  function names(x) { var n = G.count(x), q = G.show(x), C = T("मुखपृष्ठ", "Cover", "প্রচ্ছদ"), Y = T("साल की मुहूर्त सूची", "The year’s muhurat list", "সারা বছরের মুহূর্তের তালিকা"); return q.map(function (i) { return [i, n === 1 ? T("पूरा कैलेंडर", "The whole calendar", "পুরো ক্যালেন্ডার") : i === 0 ? C : n === 5 ? T(i === 1 ? "जनवरी से मार्च" : "अक्टूबर से दिसंबर", i === 1 ? "January to March" : "October to December", i === 1 ? "জানুয়ারি থেকে মার্চ" : "অক্টোবর থেকে ডিসেম্বর") : i === 13 ? Y : MO[i === 1 ? 0 : 1]]; }); }
  function draw() {
    var x = full(), m = G.dims(G.norm(x)), N = names(x);
    if (strip.dataset.n !== N.map(function (q) { return q[1]; }).join()) { strip.innerHTML = N.map(function (q) { return '<figure><span class="cl-p" data-n="' + q[0] + '" data-bn-skip role="img"></span><figcaption></figcaption></figure>'; }).join(""); strip.dataset.n = N.map(function (q) { return q[1]; }).join(); strip.scrollLeft = 0; }
    strip.classList.toggle("one", N.length === 1); strip.classList.toggle("land", m.W > m.H);
    strip.querySelectorAll("figure").forEach(function (g, i) { var b = g.firstChild; b.style.aspectRatio = m.W + " / " + m.H; b.setAttribute("aria-label", N[i][1]); g.lastChild.textContent = N[i][1]; put(b, x, N[i][0]); });
    var n = G.count(x); $("#clAll").textContent = n === 1 ? T("पूरा नमूना मुफ़्त देखें", "See the full sample free", "পুরো নমুনা বিনামূল্যে দেখুন") : T("पूरे " + n + " पन्ने मुफ़्त देखें", "See all " + n + " pages free", "পুরো " + (n === 14 ? "১৪" : "৫") + " পাতা বিনামূল্যে দেখুন");
    if (drawn) thumbs(x);
  }
  // the ten small pictures carry the buyer's own name and colour once something is typed or chosen
  var tq = 0; function thumbs(x) { var L = [].slice.call(f.querySelectorAll(".cl-d")), id = ++tq; (function step() { if (id !== tq || !L.length) return; var b = L.shift(), d = b.dataset.d, y = Object.assign({}, x, { d: d, z: "" }); put(b, y, G.count(y) === 1 ? 0 : 1); setTimeout(step, 30); })(); }
  var tm = 0, later = function (ms) { clearTimeout(tm); tm = setTimeout(draw, ms); };
  function bad(el, m) { var e = el.closest(".kn-r").querySelector(".kn-e"); e.textContent = m; e.hidden = !m; if (m) el.setAttribute("aria-invalid", "true"); else el.removeAttribute("aria-invalid"); return m ? el : null; }
  function rows(k, m) { var on = !!P.pics[k], q = k === "logo" ? ["#clLm", "#clLx", "#clLt"] : ["#clHm", "#clHx", "#clHt"], N = k === "logo";
    $(q[0]).textContent = m || (on ? (N ? T("लोगो लगा है। यह आपके फ़ोन में ही रहता है।", "The logo is added. It stays on your phone.", "লোগো লাগানো আছে। এটি আপনার ফোনেই থাকে।") : T("फ़ोटो लगी है। यह आपके फ़ोन में ही रहती है।", "The photo is added. It stays on your phone.", "ছবি লাগানো আছে। এটি আপনার ফোনেই থাকে।")) : N ? T("PNG या JPG। यह आपके फ़ोन में ही रहता है।", "PNG or JPG. It stays on your phone.", "PNG বা JPG। এটি আপনার ফোনেই থাকে।") : T("दुकान या अपने इष्ट देव की तस्वीर, इस डिज़ाइन में लगेगी। न लगाएँ तो मंदिर का चित्र रहेगा।", "Your shop or your deity, for this design. Without a photo the temple picture stays.", "দোকান বা ইষ্টদেবতার ছবি, এই ডিজাইনে বসবে। না দিলে মন্দিরের ছবি থাকবে।"));
    $(q[1]).hidden = !on; $(q[2]).textContent = N ? (on ? T("दूसरा लोगो चुनें", "Choose another logo", "অন্য লোগো বাছুন") : T("लोगो चुनें", "Choose a logo", "লোগো বাছুন")) : on ? T("दूसरी फ़ोटो चुनें", "Choose another photo", "অন্য ছবি বাছুন") : T("फ़ोटो चुनें", "Choose a photo", "ছবি বাছুন"); }

  // an order that came by WhatsApp opens in the same form
  var h = (location.hash.match(/^#o=([\w-]+)$/) || [])[1], k = (h && P.unpack(h)) || S.ls.get(KEY) || {}; if (h) history.replaceState(null, "", location.pathname + location.search);
  Object.keys(IDS).forEach(function (i) { IDS[i].value = k[i] || ""; }); [["clC", k.c], ["clD", k.d]].forEach(function (q) { var r = q[1] && f.querySelector("[name=" + q[0] + '][value="' + String(q[1]).replace(/\W/g, "") + '"]'); if (r) r.checked = true; }); sizes(k.z);
  var save = function () { var x = get(); delete x.logo; delete x.pic; S.ls.set(KEY, x); };
  f.addEventListener("input", function (e) { if (e.target.type === "file") return; if (e.target.name === "clD") { sizes(val("clZ")); S.ga("calendar_design", { d: e.target.value }); } save(); if (e.target.getAttribute("aria-invalid") && e.target.value.trim()) bad(e.target, ""); drawn = true; later(e.target.type === "radio" ? 0 : 350); });
  [["#clL", "logo", "#clLx"], ["#clH", "pic", "#clHx"]].forEach(function (q) {
    $(q[0]).addEventListener("change", function (e) { var g = e.target.files[0]; if (!g) return; P.usePic(q[1], g, function (ok) { rows(q[1], ok ? "" : T("यह फ़ाइल नहीं खुली। PNG या JPG चुनिए।", "This file did not open. Choose a PNG or JPG.", "ফাইলটি খোলা গেল না। PNG বা JPG বেছে নিন।")); drawn = true; draw(); S.ga("calendar_" + q[1]); }); e.target.value = ""; });
    $(q[2]).addEventListener("click", function () { P.noPic(q[1]); rows(q[1]); draw(); $(q[0]).focus(); });
  });

  // on WhatsApp the name is enough; for the PDF paid for here everything that is printed must be there
  function read(all) {
    var b = [bad(s, s.value.trim().length > 1 ? "" : T("दुकान का नाम लिखिए।", "Write the name of the shop.", "দোকানের নাম লিখুন।")), all && bad(a, a.value.trim() ? "" : T("पता लिखिए।", "Write the address.", "ঠিকানা লিখুন।")), all && bad(p, p.value.replace(/\D/g, "").length > 5 ? "" : T("फ़ोन नंबर लिखिए।", "Write the phone number.", "ফোন নম্বর লিখুন।"))].filter(Boolean)[0];
    if (b) { b.focus(); return null; } return get();
  }
  $("#clAll").addEventListener("click", function () { S.ga("calendar_preview", { d: val("clD") }); P.wait(function () { P.sample(full()); }); });
  f.addEventListener("submit", function (e) { e.preventDefault(); var x = read(false); if (!x) return; S.ga("calendar_whatsapp", { d: x.d, from: "form" }); var w = window.open(P.order(x), "_blank"); if (w) w.opener = null; else location.href = P.order(x); });
  $("#clPay").addEventListener("click", function () { var x = read(true); if (x) P.pay(x); });

  // the owner's own bar: clean PDF for a WhatsApp order (?malik opens it the first time)
  if (P.owner.has() || /[?&]malik\b/.test(location.search)) (function () {
    var o = document.createElement("div"); o.className = "cl-own"; f.insertBefore(o, f.querySelector(".gm-go"));
    function key(m) { o.innerHTML = '<p class="kn-l">मालिक</p><label class="kn-l" for="clK">SMS_KEY</label><input id="clK" type="password" class="kn-i" autocomplete="off"><p class="kn-e" role="alert"' + (m ? "" : " hidden") + ">" + m + '</p><button type="button" class="kn-btn line">खोलिए</button>'; o.querySelector("button").onclick = function () { P.owner.set($("#clK").value.trim()); btn(); }; }
    function btn() { o.innerHTML = '<p class="kn-l">मालिक</p><p class="kn-n">भुगतान मिल जाने के बाद ही बनाइए। WhatsApp पर आया लोगो या फ़ोटो पहले ऊपर लगाइए।</p><button type="button" class="kn-btn line">साफ़ PDF बनाइए</button>'; var b = o.querySelector("button"); b.onclick = function () { var x = read(false); if (!x) return; b.disabled = true; b.textContent = "देख रहे हैं…"; P.owner.check().then(function (ok) { if (!ok) return key("चाबी सही नहीं है।"); btn(); P.open({ s: x.s, t: x.t, a: x.a, ph: x.ph, c: x.c, d: x.d, z: x.z, l: x.logo ? 1 : 0, pc: x.pic && G.D[x.d].pic ? 1 : 0 }, ""); }, function () { btn(); o.querySelector(".kn-n").textContent = "जवाब नहीं आया। इंटरनेट देखकर दोबारा दबाइए।"; }); }; }
    if (P.owner.has()) btn(); else key("");
  })();
  rows("logo"); rows("pic"); if (k.s || k.d || k.c) drawn = true; P.wait(draw);
})();
