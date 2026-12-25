/* Jyotish Tark: list of all calculators. "What do you have?" shows only the tools that can work with it. */
(function () {
  "use strict";
  var f = document.querySelector(".ck-f"), o = document.getElementById("ckO"), L = document.documentElement.lang; if (!f) return; f.hidden = false;
  var G = [].slice.call(document.querySelectorAll(".ck-g")), ga = function (n, p) { try { if (window.gtag) window.gtag("event", n, p); } catch (e) { /* */ } };
  function show(v) {
    var n = 0, ok = v === "t" ? ["t", "d"] : [v];   // with the time and city, the tools that need only the date work too
    G.forEach(function (g) { var k = 0; [].forEach.call(g.querySelectorAll("li"), function (li) { var y = !v || li.dataset.n.split(" ").some(function (x) { return ok.indexOf(x) >= 0; }); li.hidden = !y; if (y) { k++; n++; } }); g.hidden = !k; });
    o.textContent = (L === "bn" ? String(n).replace(/\d/g, function (d) { return "০১২৩৪৫৬৭৮৯"[d]; }) : n) + (L === "en" ? " calculators" : L === "bn" ? "টি ক্যালকুলেটর" : " कैलकुलेटर");
  }
  f.addEventListener("change", function (e) { show(e.target.value); ga("tools_filter", { have: e.target.value || "all" }); });
  var c = f.querySelector("input:checked"); if (c && c.value) show(c.value);   // choice kept by the browser on "back"
  document.getElementById("main").addEventListener("click", function (e) { var a = e.target.closest("a[href]"); if (a) ga("tool_open", { tool: a.getAttribute("href").replace(/^(en|bn)\//, "").replace(/\.html.*/, "") }); });
})();
