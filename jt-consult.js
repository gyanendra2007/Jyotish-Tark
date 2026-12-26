/* Jyotish Tark: consultation page (hi, en, bn). One list of calls, the caller's details on the page, then the common booking box
   (JTUPIBox in jt-site.js: free times from the server, WhatsApp number, payment). The next free time shown at the top is real; without one the line stays hidden. */
(function () {
  "use strict";
  var f = document.getElementById("cnForm"); if (!f) return;
  var $ = function (s) { return document.querySelector(s); }, G = document.documentElement.lang, EN = G === "en", BN = G === "bn", T = function (h, e, b) { return EN ? e : BN ? b : h; };
  var nb = function (x) { return BN ? String(x).replace(/\d/g, function (d) { return "০১২৩৪৫৬৭৮৯"[d]; }) : String(x); };
  var PL = { a15: [301, "ऑडियो कॉल · 15 मिनट", "Audio call · 15 minutes", "অডিও কল · ১৫ মিনিট", "calla"], a30: [501, "ऑडियो कॉल · 30 मिनट", "Audio call · 30 minutes", "অডিও কল · ৩০ মিনিট", "callb"], a60: [901, "ऑडियो कॉल · 1 घंटा", "Audio call · 1 hour", "অডিও কল · ১ ঘণ্টা", "callc"], v30: [1101, "वीडियो कॉल · 30 मिनट", "Video call · 30 minutes", "ভিডিও কল · ৩০ মিনিট", "videoa"], v60: [2101, "वीडियो कॉल · 1 घंटा", "Video call · 1 hour", "ভিডিও কল · ১ ঘণ্টা", "videob"], k30: [1101, "सम्पूर्ण कुंडली + ज्योतिषी की जाँच + 30 मिनट कॉल", "Full Kundali + astrologer’s review + 30-minute call", "সম্পূর্ণ কুণ্ডলী + জ্যোতিষীর পর্যালোচনা + ৩০ মিনিটের কল", "kpack"], rem: [199, "उपाय (केवल WhatsApp संदेश द्वारा, कॉल नहीं)", "Remedies (WhatsApp message)", "উপায় (WhatsApp বার্তা)", "remedy"] };
  var cur = function () { return (f.querySelector("[name=cnP]:checked") || {}).value || "a15"; }, rs = function (v) { return "₹" + nb(Number(v).toLocaleString("en-IN")); };
  var ga = function (n, d) { try { if (window.gtag) window.gtag("event", n, d || {}); } catch (e) { /* */ } };
  var name = $("#cn1Name"), dmy = f.querySelector("[data-dmy]"), dob = $("#cn1Dob"), tm = $("#cn1Time"), pl = $("#cn1Place"), tp = $("#cnTopic"), q = $("#cnQ");
  var open = false;   // true once the server has shown free times; without opened hours the page must not promise a choice
  function draw() {
    var k = cur(); $("#cnGo").textContent = k === "rem" ? T("उपाय मँगवाएँ, ", "Get the remedies, ", "উপায় আনান, ") + rs(199) : (open ? T("समय चुनकर बुक करें, ", "Choose a time and book, ", "সময় বেছে বুক করুন, ") : T("कॉल बुक करें, ", "Book the call, ", "কল বুক করুন, ")) + rs(PL[k][0]);
    $("#cnNote").textContent = k === "rem" ? T("अगले बॉक्स में WhatsApp नंबर और भुगतान। लिखित उपाय WhatsApp पर आते हैं, इसमें कॉल नहीं होती।", "The next box asks for your WhatsApp number and payment. Written remedies come on WhatsApp; there is no call.", "পরের বক্সে WhatsApp নম্বর ও পেমেন্ট। লিখিত উপায় WhatsApp-এ আসে, এতে কল হয় না।") : open ? T("अगले बॉक्स में ख़ाली समय, WhatsApp नंबर और भुगतान। भुगतान होते ही बुकिंग पक्की।", "The next box shows the free times and asks for your WhatsApp number and payment. The booking is confirmed as soon as you pay.", "পরের বক্সে খালি সময়, WhatsApp নম্বর ও পেমেন্ট। পেমেন্ট হলেই বুকিং নিশ্চিত।") : T("अगले बॉक्स में WhatsApp नंबर और भुगतान। फिर ज्योतिषी जी आपकी सुविधा से समय तय करते हैं।", "The next box asks for your WhatsApp number and payment. Then the astrologer fixes a time that suits you.", "পরের বক্সে WhatsApp নম্বর ও পেমেন্ট। তারপর জ্যোতিষী আপনার সুবিধামতো সময় ঠিক করেন।");
  }
  function hash(first) {   // consultation.html#plan-k30: that call is chosen already (links on report pages)
    var m = /^#plan-([a-z]+\d*)$/.exec(location.hash), r = m && f.querySelector('[name=cnP][value="' + m[1] + '"]'); if (!r) return;
    r.checked = true; draw(); setTimeout(function () { $("#plan").scrollIntoView({ block: "start" }); }, first ? 120 : 0);
  }
  // the visitor's own saved details; what is typed here is not written back
  var me = {}; try { me = JSON.parse(localStorage.getItem("jt_me") || "{}") || {}; } catch (e) { /* */ }
  name.value = me.name || ""; tm.value = me.time || ""; pl.value = me.place || "";
  if (/^\d{4}-\d\d-\d\d$/.test(me.dob || "")) { dob.value = me.dob; if (dmy.jt) dmy.jt.from(); }
  function bad(el, m) { var e = el.closest(".kn-r").querySelector(".kn-e"); e.textContent = m; e.hidden = !m; if (m) el.setAttribute("aria-invalid", "true"); else el.removeAttribute("aria-invalid"); return m ? el : null; }
  name.addEventListener("input", function () { if (name.value.trim()) bad(name, ""); });
  f.addEventListener("change", function (e) { if (e.target.name === "cnP") { draw(); ga("consult_choose", { plan: cur() }); } });

  f.addEventListener("submit", function (e) {
    e.preventDefault();
    var b = [bad(name, name.value.trim().length > 1 ? "" : T("अपना नाम लिखिए।", "Write your name.", "নিজের নাম লিখুন।")), dmy.jt.check(true)].filter(Boolean)[0]; if (b) { b.focus(); return; }
    var k = cur(), p = PL[k], n = name.value.trim(), d = dob.value.split("-").reverse().join("-"), o = tp.options[tp.selectedIndex], topic = tp.value ? o.getAttribute("data-" + (EN ? "en" : "hi")) || o.textContent : "", qs = q.value.trim(), pr = "₹" + p[0].toLocaleString("en-IN");
    ga("consult_plan", { plan: k, topic: tp.value }); ga("generate_lead", { lead_type: k, currency: "INR" });
    var msg = EN ? "Hello, I have paid " + pr + " for: " + p[2] + "\nName: " + n + "\nDate of birth: " + d + (tm.value ? "\nTime of birth: " + tm.value : "") + (pl.value.trim() ? "\nPlace of birth: " + pl.value.trim() : "") + (topic ? "\nTopic: " + topic : "") + (qs ? "\nQuestion: " + qs : "")
      : "नमस्ते, मैंने " + p[1] + " के लिए " + pr + " UPI से भेजे हैं (स्क्रीनशॉट साथ में)।\nनाम: " + n + "\nजन्म तिथि: " + d + (tm.value ? "\nजन्म समय: " + tm.value : "") + (pl.value.trim() ? "\nजन्म स्थान: " + pl.value.trim() : "") + (topic ? "\nविषय: " + topic : "") + (qs ? "\nप्रश्न: " + qs : "") + "\n(jyotishtark.in से)";
    if (window.JTUPIBox) window.JTUPIBox({ amount: p[0], title: T(p[1], p[2], p[3]), msg: msg, note: "JT " + k, svc: k, name: n }); else location.href = "https://wa.me/919236491389?text=" + encodeURIComponent(msg);
  });
  draw(); hash(true); window.addEventListener("hashchange", function () { hash(false); });

  // ---------- the next free time (India time) ----------
  function add(u, k) { return window[k] ? Promise.resolve() : new Promise(function (ok, no) { var s = document.createElement("script"); s.src = u; s.onload = ok; s.onerror = no; document.head.appendChild(s); }); }
  function when(ms) {
    var I = 330 * 6e4, z = function (t) { return new Date(t + I); }, d = z(ms), day = function (t) { return z(t).toISOString().slice(0, 10); }, h = d.getUTCHours(), c = nb((h % 12 || 12) + ":" + ("0" + d.getUTCMinutes()).slice(-2));
    var MO = T("जनवरी,फ़रवरी,मार्च,अप्रैल,मई,जून,जुलाई,अगस्त,सितंबर,अक्टूबर,नवंबर,दिसंबर", "January,February,March,April,May,June,July,August,September,October,November,December", "জানুয়ারি,ফেব্রুয়ারি,মার্চ,এপ্রিল,মে,জুন,জুলাই,আগস্ট,সেপ্টেম্বর,অক্টোবর,নভেম্বর,ডিসেম্বর").split(",");
    var D = day(ms) === day(Date.now()) ? T("आज", "today", "আজ") : day(ms) === day(Date.now() + 864e5) ? T("कल", "tomorrow", "আগামীকাল") : nb(d.getUTCDate()) + " " + MO[d.getUTCMonth()];
    return EN ? D + ", " + c + (h < 12 ? " am" : " pm") : D + ", " + (BN ? (h < 12 ? "সকাল " : h < 15 ? "দুপুর " : h < 20 ? "সন্ধ্যা " : "রাত ") : h < 12 ? "सुबह " : h < 16 ? "दोपहर " : h < 20 ? "शाम " : "रात ") + c;
  }
  var B = window.JT_BASE || "";
  setTimeout(function () {
    add(B + "jt-checkout.js?v=52", "JTCheckout").then(function () { return add(B + "jt-slots.js?v=2", "JTSlots"); }).then(function () { return window.JTSlots.load("calla"); }).then(function (t) {
      if (!t || !t.length) return; open = true; draw(); var x = $("#cnNext"); x.textContent = T("अगला ख़ाली समय: ", "Next free time: ", "পরের খালি সময়: ") + when(Math.min.apply(null, t)) + T(" (भारतीय समय)", " (India time)", " (ভারতীয় সময়)"); x.hidden = false;
    }).catch(function () { /* the line stays hidden */ });
  }, 600);
})();
