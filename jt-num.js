/* Jyotish Tark: the numerology page (hi + en). No calculation here, only:
   1. day / month / year boxes: every [data-dmy] group feeds its hidden date field; mistakes are shown under the field;
   2. after a reading: the form closes, "change details" opens it again, the number check below gets the same details.
   Numbers, results, paying: numerology-tools.js. AI summary: jt-num-ai.js. Styles: jt-report.css, jt-kundali.css, jt-num.css. */
(function () {
  "use strict";
  var EN = document.documentElement.lang === "en", T = function (h, e) { return EN ? e : h; }, $ = function (s, r) { return (r || document).querySelector(s); };
  var ga = function (n, p) { try { if (window.gtag) window.gtag("event", n, p || {}); } catch (e) { /* */ } };
  var MON = T("जनवरी,फ़रवरी,मार्च,अप्रैल,मई,जून,जुलाई,अगस्त,सितंबर,अक्टूबर,नवंबर,दिसंबर", "January,February,March,April,May,June,July,August,September,October,November,December").split(",");
  function err(box, msg) { var e = $(".kn-e", box); e.textContent = msg; e.hidden = !msg; box.querySelectorAll(".kn-i").forEach(function (i) { if (msg) i.setAttribute("aria-invalid", "true"); else i.removeAttribute("aria-invalid"); }); }
  function group(box) {
    var D = $("[data-d]", box), M = $("[data-m]", box), Y = $("[data-y]", box), H = $("input[type=hidden]", box);
    M.insertAdjacentHTML("beforeend", MON.map(function (n, i) { return '<option value="' + (i + 1) + '">' + n + "</option>"; }).join(""));
    function from() { var m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(H.value); if (m) { Y.value = m[1]; M.value = String(+m[2]); D.value = String(+m[3]); err(box, ""); } }
    function to() {
      var d = +D.value, m = +M.value, y = +Y.value, x = new Date(y, m - 1, d), ok = d && m && y >= 1900 && x.getFullYear() === y && x.getMonth() === m - 1 && x.getDate() === d && x <= new Date();
      H.value = ok ? y + "-" + ("0" + m).slice(-2) + "-" + ("0" + d).slice(-2) : ""; if (ok) err(box, "");
    }
    [D, M, Y].forEach(function (i) { i.addEventListener("input", to); i.addEventListener("change", to); });
    D.addEventListener("input", function () { if (/^(\d\d|[4-9])$/.test(D.value)) M.focus(); });
    H.addEventListener("change", from);
    box.jt = { from: from, check: function (must) {
      if (!D.value && !Y.value) from(); else to();
      var any = D.value || M.value || Y.value, bad = (must || any) && !H.value;
      err(box, bad ? T("सही जन्म तिथि लिखिए, जैसे 21 मार्च 1994।", "Write the correct date of birth, for example 21 March 1994.") : "");
      return bad ? (!+D.value ? D : !+M.value ? M : Y) : null;
    } };
    from();
  }
  function stop(e, el) { e.preventDefault(); e.stopImmediatePropagation(); el.focus({ preventScroll: true }); (el.closest(".kn-r") || el).scrollIntoView({ block: "center" }); }
  function guard(form, must, extra) {
    if (!form) return;
    form.addEventListener("submit", function (e) {
      var first = null; form.querySelectorAll("[data-dmy]").forEach(function (b) { var x = b.jt.check(must); first = first || x; });
      if (extra) first = extra() || first;
      if (first) stop(e, first);
    }, true);
  }
  function edit(what) {
    document.body.classList.remove("nm-done"); var f = $("#nmMainForm"), el = what === "nm" ? f.nm : $("[data-d]", f);
    if (what === "nm") err(f.nm.closest(".kn-r"), T("विस्तृत रिपोर्ट के लिए अपना पूरा नाम लिखिए।", "Write your full name for the detailed report."));
    el.focus({ preventScroll: true }); el.closest(".kn-r").scrollIntoView({ block: "center" });
  }
  function start() {
    document.querySelectorAll("[data-dmy]").forEach(group);
    var f = $("#nmMainForm"), nb = f && f.nm.closest(".kn-r");
    guard(f, true, function () {
      var v = f.nm.value.trim(), bad = v && !/[A-Za-z]/.test(v);
      err(nb, bad ? T("नाम अंग्रेज़ी अक्षरों में लिखिए, जैसे Priya Sharma।", "Write the name in English letters, for example Priya Sharma.") : ""); return bad ? f.nm : null;
    });
    if (f) f.nm.addEventListener("input", function () { if (/[A-Za-z]/.test(f.nm.value)) err(nb, ""); });
    guard($("#nmMobForm"), false); guard($("#nmMilForm"), true);
    document.addEventListener("jt:num-ready", function (e) {
      var M = e.detail.M, m = $("#nmMobForm"), l = $("#nmMilForm"); document.body.classList.add("nm-done");
      [[m, "dob"], [l, "d1"]].forEach(function (x) { if (x[0] && !x[0][x[1]].value) { x[0][x[1]].value = M.dob; x[0][x[1]].closest("[data-dmy]").jt.from(); } });
      if (m && !m.nm.value) m.nm.value = M.name || "";
      var h = $("#nmMainOut h2"); if (h) { window.scrollTo(0, Math.max(0, $("#nmMainOut").getBoundingClientRect().top + window.scrollY - 84)); h.focus({ preventScroll: true }); }
    });
    var out = $("#nmMainOut");
    if (out) {
      out.addEventListener("click", function (e) { if (e.target.closest("[data-edit]")) edit(); if (e.target.closest("[data-toreport]")) { ga("nm_report_view", { from: "result" }); $("#nm-sample").scrollIntoView({ block: "start" }); } });
      out.addEventListener("toggle", function (e) { if (e.target.open && e.target.dataset && e.target.dataset.k && e.target.dataset.k !== "0") ga("nm_chapter_open", { chapter: e.target.dataset.k }); }, true);
    }
    document.querySelectorAll(".nm-toc a").forEach(function (a) { a.addEventListener("click", function () { ga("nm_jump", { to: a.hash }); }); });
  }
  window.JTNumPage = { edit: edit };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
