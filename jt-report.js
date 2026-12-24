/* Jyotish Tark: report pages. A sample page opens large; two clicks are counted (sample page, start). */
(function () {
  "use strict";
  var EN = document.documentElement.lang === "en", box, img;
  var ga = function (n, p) { try { if (window.gtag) window.gtag("event", n, p || {}); } catch (e) { /* */ } };
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest(".rp-pg button"), go = e.target.closest && e.target.closest(".rp-btn");
    if (go) { ga("report_start", { page: location.pathname, place: go.getAttribute("data-at") || "" }); return; }
    if (!b) return;
    if (!box) {
      box = document.createElement("dialog"); box.className = "rp-lb"; box.innerHTML = '<button type="button">' + (EN ? "Close" : "बंद करें") + "</button><img alt=''>"; img = box.lastChild;
      document.body.appendChild(box); box.addEventListener("click", function () { box.close(); });
    }
    var i = b.querySelector("img"); img.src = i.currentSrc || i.src; img.alt = i.alt; box.showModal(); box.scrollTop = 0;
    ga("sample_page_open", { page: b.getAttribute("data-p") });
  });
})();
