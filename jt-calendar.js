/* Jyotish Tark: shop calendar 2027 page (hi, en, bn). The buyer's own pages are drawn live while the name is typed (the same pages as the
   PDF, with a sample mark, inside a shadow root so that the site's theme does not touch them). Payment and the clean PDF: jt-p-calendar.js. */
(function () {
  "use strict";
  var S = window.JTStore, P = window.JTPCalendar, f = document.getElementById("clF"); if (!S || !P || !f) return;
  var $ = S.$, G = document.documentElement.lang, EN = G === "en", BN = G === "bn", T = function (h, e, b) { return EN ? e : BN ? b : h; }, KEY = "jt-cal";
  var s = $("#clS"), t = $("#clT"), a = $("#clA"), p = $("#clP"), IDS = { s: s, t: t, a: a, ph: p }, boxes = document.querySelectorAll(".cl-p");
  var col = function () { return (f.querySelector("[name=clC]:checked") || {}).value || "maroon"; };
  var get = function () { return { s: s.value.trim(), t: t.value.trim(), a: a.value.trim(), ph: p.value.trim(), c: col(), logo: P.logo() }; };

  function draw() {
    var x = get(); x.s = x.s || "आपकी दुकान का नाम"; x.a = x.a || "आपका पता"; x.ph = x.ph || "98XXXXXXXX";
    boxes.forEach(function (b) {
      var h = P.build(x, false, [+b.dataset.n]), r = b.shadowRoot || b.attachShadow({ mode: "open" });
      r.innerHTML = "<style>" + h.slice(h.indexOf("<style>") + 7, h.indexOf("</style>")) + ".w0{width:210mm;height:297mm;transform-origin:0 0;font-family:Mukta,'Noto Sans Devanagari',system-ui,sans-serif;color:#221;font-size:16px;line-height:normal;text-align:left}.p{margin:0}</style><div class='w0'>" + h.slice(h.indexOf("<body>") + 6, h.indexOf("</body>")) + "</div>";
    });
    fit();
  }
  function fit() { boxes.forEach(function (b) { var w = b.shadowRoot && b.shadowRoot.querySelector(".w0"); if (w) w.style.transform = "scale(" + b.clientWidth / w.offsetWidth + ")"; }); }
  var tm = 0, later = function () { clearTimeout(tm); tm = setTimeout(function () { draw(); }, 200); };
  function bad(el, m) { var e = el.closest(".kn-r").querySelector(".kn-e"); e.textContent = m; e.hidden = !m; if (m) el.setAttribute("aria-invalid", "true"); else el.removeAttribute("aria-invalid"); return m ? el : null; }
  function logoRow(m) { $("#clLm").textContent = m || (P.logo() ? T("लोगो लगा है। यह आपके फ़ोन में ही रहता है।", "The logo is added. It stays on your phone.", "লোগো লাগানো আছে। এটি আপনার ফোনেই থাকে।") : T("PNG या JPG। यह आपके फ़ोन में ही रहता है।", "PNG or JPG. It stays on your phone.", "PNG বা JPG। এটি আপনার ফোনেই থাকে।")); $("#clLx").hidden = !P.logo(); $("#clLt").textContent = P.logo() ? T("दूसरा लोगो चुनें", "Choose another logo", "অন্য লোগো বাছুন") : T("लोगो चुनें", "Choose a logo", "লোগো বাছুন"); }

  var k = S.ls.get(KEY); if (k) { Object.keys(IDS).forEach(function (i) { IDS[i].value = k[i] || ""; }); var r = f.querySelector('[name=clC][value="' + k.c + '"]'); if (r) r.checked = true; }
  f.addEventListener("input", function (e) { var x = get(); delete x.logo; S.ls.set(KEY, x); if (e.target.getAttribute("aria-invalid") && e.target.value.trim()) bad(e.target, ""); if (e.target.type !== "file") later(); });
  $("#clL").addEventListener("change", function (e) { var g = e.target.files[0]; if (!g) return; P.useLogo(g, function (ok) { logoRow(ok ? "" : T("यह फ़ाइल नहीं खुली। PNG या JPG चुनिए।", "This file did not open. Choose a PNG or JPG.", "ফাইলটি খোলা গেল না। PNG বা JPG বেছে নিন।")); draw(); S.ga("calendar_logo"); }); e.target.value = ""; });
  $("#clLx").addEventListener("click", function () { P.noLogo(); logoRow(); draw(); $("#clL").focus(); });

  function read() {
    var b = [bad(s, s.value.trim().length > 1 ? "" : T("दुकान का नाम लिखिए।", "Write the name of the shop.", "দোকানের নাম লিখুন।")), bad(a, a.value.trim() ? "" : T("पता लिखिए।", "Write the address.", "ঠিকানা লিখুন।")), bad(p, p.value.replace(/\D/g, "").length > 5 ? "" : T("फ़ोन नंबर लिखिए।", "Write the phone number.", "ফোন নম্বর লিখুন।"))].filter(Boolean)[0];
    if (b) { b.focus(); return null; } return get();
  }
  f.addEventListener("submit", function (e) {
    e.preventDefault(); var x = read(); if (!x) return; S.ga("calendar_preview");
    P.wait(function () {
      S.show(T("आपके कैलेंडर का नमूना", "Sample of your calendar", "আপনার ক্যালেন্ডারের নমুনা"), [{ label: "", html: P.build(x, false) }], { nopdf: 1, sub: T("14 पन्ने, नीचे तक देखिए। “नमूना” लिखा भुगतान के बाद हट जाता है।", "14 pages, scroll to see them all. The word “नमूना” (sample) goes away after payment.", "১৪ পাতা, নীচ পর্যন্ত দেখুন। “नमूना” (নমুনা) লেখাটি পেমেন্টের পরে চলে যায়।"), extra: '<button type="button" class="pst-b" data-buy>' + T("₹1,499 में साफ़ PDF लें", "Get the clean PDF, ₹1,499", "₹১,৪৯৯-এ পরিষ্কার PDF নিন") + "</button>",
        onOpen: function (v) { v.querySelector("[data-buy]").addEventListener("click", function () { P.pay(x); }); } });
    });
  });
  $("#clPay").addEventListener("click", function () { var x = read(); if (x) P.pay(x); });
  logoRow(); P.wait(draw); window.addEventListener("resize", fit); if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
})();
