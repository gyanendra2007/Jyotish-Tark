/* Jyotish Tark: the mobile number page (hi, en, bn). No calculation here (numerology-tools.js: JT_NM.numCalc), only:
   1. after a check the form closes and the result stands at the top; "check another number" opens it again;
   2. #nmCmp: up to 6 numbers side by side, for someone choosing a new SIM. Everything stays on the visitor's phone.
   Date boxes: jt-num.js. The paid report: mobile-report.js. Styles: jt-num.css. */
(function () {
  "use strict";
  var G = document.documentElement.lang, EN = G === "en", BN = G === "bn", T = function (h, e, b) { return EN ? e : BN ? b : h; }, bd = function (x) { return BN ? window.JTMobBn.bd(x) : x; }, $ = function (s, r) { return (r || document).querySelector(s); };
  var ga = function (n, p) { try { if (window.gtag) window.gtag("event", n, p || {}); } catch (e) { /* */ } };
  function setDob(f, v) { if (f && v && !f.dob.value) { f.dob.value = v; var b = f.dob.closest("[data-dmy]"); if (b.jt) b.jt.from(); } }
  function digits(s) { return s.replace(/[০-৯]/g, function (c) { return "০১২৩৪৫৬৭৮৯".indexOf(c); }).replace(/\D/g, "").replace(/^(91|0)(?=\d{10}$)/, ""); }
  function start() {
    var f = $("#nmMobForm"), out = $("#nmMobOut"), c = $("#nmCmp"), co = $("#nmCmpOut"); if (!f || !out) return;
    try { var me = JSON.parse(localStorage.getItem("jt_me") || "{}"); if (/^\d{4}-\d\d-\d\d$/.test(me.dob)) setDob(f, me.dob); } catch (e) { /* */ }
    f.addEventListener("submit", function () { setTimeout(function () {
      var r = $(".nm-res", out); if (!r) return;
      document.body.classList.add("mob-done"); setDob(c, f.dob.value);
      window.scrollTo(0, Math.max(0, out.getBoundingClientRect().top + window.scrollY - 84)); var h = $("h3", r); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
    }, 0); });
    out.addEventListener("click", function (e) { if (e.target.closest("[data-nm-again]")) { document.body.classList.remove("mob-done"); setTimeout(function () { out.innerHTML = ""; window.scrollTo(0, 0); }, 0); } }, true);
    document.querySelectorAll("[data-buy]").forEach(function (b) { b.addEventListener("click", function (e) {
      e.preventDefault(); var o = $("#mrOffer"); ga("mobile_report_view", { checked: !!o });
      if (o) { o.scrollIntoView({ block: "center" }); var n = $("#mrName"); if (n) n.focus({ preventScroll: true }); } else { document.body.classList.remove("mob-done"); window.scrollTo(0, 0); f.mob.focus({ preventScroll: true }); }
    }); });
    if (!c || !co) return;
    c.addEventListener("submit", function (e) {
      e.preventDefault();
      var box = c.nums.closest(".kn-r"), er = $(".kn-e", box), bad = [], list = [];
      c.nums.value.split(/[\n,;]+/).forEach(function (x) { if (!x.trim()) return; var d = digits(x); if (d.length !== 10) bad.push(x.trim().slice(0, 20)); else if (list.indexOf(d) < 0) list.push(d); });
      var msg = bad.length ? T("ये 10 अंकों के नहीं हैं: ", "These are not 10 digits: ", "এগুলি ১০ অঙ্কের নয়: ") + bad.join(", ") : list.length < 2 ? T("कम से कम दो नंबर लिखिए, हर लाइन में एक।", "Write at least two numbers, one on each line.", "অন্তত দুটি নম্বর লিখুন, প্রতি লাইনে একটি।") : "";
      er.textContent = msg; er.hidden = !msg; if (msg) { co.innerHTML = ""; c.nums.focus(); return; }
      var dm = c.dob.closest("[data-dmy]").jt.check(true); if (dm) { co.innerHTML = ""; dm.focus(); return; }
      var N = window.JT_NM, pur = f.purpose ? f.purpose.value : "personal";
      var rows = list.slice(0, 6).map(function (d) { var x = N.withLang(EN ? "en" : "hi", function () { return N.numCalc(d, c.dob.value, "", pur); }); return { d: d, x: x }; }).sort(function (a, b) { return b.x.score - a.x.score; });
      var pl = function (n) { return BN ? window.JTMobBn.pl(n) : N.withLang(EN ? "en" : "hi", function () { return N.pl(n); }); };
      co.innerHTML = "<h3 tabindex=\"-1\">" + T("आपके लिए क्रम", "In order, for you", "আপনার জন্য ক্রম") + "</h3><ol class=\"mob-l\">" + rows.map(function (r) {
        return "<li><span><b>" + r.d.slice(0, 5) + " " + r.d.slice(5) + "</b><small>" + T("कुल योग ", "Total ", "যোগফল ") + bd(r.x.total + " → " + r.x.r) + " (" + pl(r.x.r) + ")</small></span><span>" + bd(r.x.score) + "<small>/" + bd(100) + " " + (BN ? window.JTMobBn.band(r.x.score)[0] : r.x.band[0]) + "</small></span></li>";
      }).join("") + "</ol><p class=\"rp-sm\">" + (rows[0].x.score >= 62 ? T("सबसे ऊपर वाला नंबर आपके अंकों से सबसे ज़्यादा मेल खाता है।", "The number at the top matches your numbers best.", "সবচেয়ে উপরের নম্বরটি আপনার অঙ্কের সঙ্গে সবচেয়ে বেশি মেলে।") : T("इनमें से कोई बहुत अनुकूल नहीं है, पर ऊपर वाला बाक़ी से बेहतर है। और विकल्प हों तो उन्हें भी जाँचें।", "None of these is a strong match, but the top one is better than the rest. If you have more options, check them too.", "এর কোনোটিই খুব অনুকূল নয়, তবে উপরেরটি বাকিগুলির চেয়ে ভালো। আরও বিকল্প থাকলে সেগুলিও দেখুন।")) + (list.length > 6 ? T(" पहले 6 नंबर जाँचे गए।", " The first 6 numbers were checked.", " প্রথম ৬টি নম্বর দেখা হয়েছে।") : "") + "</p>";
      $("h3", co).focus({ preventScroll: true }); co.scrollIntoView({ block: "nearest" }); ga("mobile_compare", { n: rows.length, best: rows[0].x.score });
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
