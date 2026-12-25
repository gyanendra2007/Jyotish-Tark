/* Jyotish Tark: day / month / year boxes. Every [data-dmy] group feeds the hidden date field inside it (YYYY-MM-DD);
   el.jt.check(must) shows the mistake under the group and returns the box to correct. Used by the matching pages (hi, en, bn). */
(function () {
  "use strict";
  var G = document.documentElement.lang, T = function (h, e, b) { return G === "en" ? e : G === "bn" ? b : h; };
  var MON = T("जनवरी,फ़रवरी,मार्च,अप्रैल,मई,जून,जुलाई,अगस्त,सितंबर,अक्टूबर,नवंबर,दिसंबर", "January,February,March,April,May,June,July,August,September,October,November,December", "জানুয়ারি,ফেব্রুয়ারি,মার্চ,এপ্রিল,মে,জুন,জুলাই,আগস্ট,সেপ্টেম্বর,অক্টোবর,নভেম্বর,ডিসেম্বর").split(",");
  var BAD = T("सही जन्म तिथि लिखिए, जैसे 21 मार्च 1994।", "Write the correct date of birth, for example 21 March 1994.", "ঠিক জন্মতারিখ লিখুন, যেমন 21 মার্চ 1994।");
  function err(box, msg) { var e = box.querySelector(".kn-e"); if (e) { e.textContent = msg; e.hidden = !msg; } box.querySelectorAll(".kn-i").forEach(function (i) { if (msg) i.setAttribute("aria-invalid", "true"); else i.removeAttribute("aria-invalid"); }); }
  function group(box) {
    if (box.jt) return;
    var q = function (s) { return box.querySelector(s); }, D = q("[data-d]"), M = q("[data-m]"), Y = q("[data-y]"), H = q("input[type=hidden]");
    if (M.options.length < 3) M.insertAdjacentHTML("beforeend", MON.map(function (n, i) { return '<option value="' + (i + 1) + '">' + n + "</option>"; }).join(""));
    function from() { var m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(H.value); if (m) { Y.value = m[1]; M.value = String(+m[2]); D.value = String(+m[3]); err(box, ""); } }
    function to() {
      var d = +D.value, m = +M.value, y = +Y.value, x = new Date(y, m - 1, d), ok = d && m && y >= 1900 && x.getFullYear() === y && x.getMonth() === m - 1 && x.getDate() === d && x <= new Date();
      H.value = ok ? y + "-" + ("0" + m).slice(-2) + "-" + ("0" + d).slice(-2) : ""; if (ok) err(box, "");
    }
    [D, M, Y].forEach(function (i) { i.addEventListener("input", to); i.addEventListener("change", to); });
    D.addEventListener("input", function () { if (/^(\d\d|[4-9])$/.test(D.value)) M.focus(); });
    H.addEventListener("change", function () { if (!H.value) D.value = M.value = Y.value = ""; from(); });
    // data-keep: the same per-field memory jt-site.js uses for the visible boxes of a couple (jt_f:<id>, this browser only)
    var KEY = "jt_f:" + H.id;
    if (H.getAttribute("data-keep") === "me") { try { var me = JSON.parse(localStorage.getItem("jt_me") || "{}"); if (!H.value && /^\d{4}-\d\d-\d\d$/.test(me.dob)) H.value = me.dob; } catch (e) { /* */ } }   // the visitor's own details, filled by jt-site.js in the other boxes
    else if (H.hasAttribute("data-keep")) {
      try { var o = JSON.parse(localStorage.getItem(KEY) || "null"); if (!H.value && o && /^\d{4}-\d\d-\d\d$/.test(o.v)) H.value = o.v; } catch (e) { /* */ }
      [D, M, Y].forEach(function (i) { i.addEventListener("change", function () { if (H.value) try { localStorage.setItem(KEY, JSON.stringify({ v: H.value })); } catch (e) { /* */ } }); });
    }
    box.jt = { from: from, err: function (m) { err(box, m); }, check: function (must) {
      if (!D.value && !Y.value) from(); else to();
      var bad = (must || D.value || M.value || Y.value) && !H.value;
      err(box, bad ? BAD : "");
      return bad ? (!+D.value ? D : !+M.value ? M : Y) : null;
    } };
    from();
  }
  window.JTDmy = { init: function (root) { (root || document).querySelectorAll("[data-dmy]").forEach(group); } };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { window.JTDmy.init(); }); else window.JTDmy.init();
})();
