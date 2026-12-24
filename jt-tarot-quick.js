/* One-card tarot draw on the tarot intent pages (yes-no / love / ex-back / career / marriage).
   Card data: tarot-cards.js (generated). Reversed cards use the same yes/no rule as tarot-ask.js. Nothing is stored. */
(function () {
  "use strict";
  var R = document.getElementById("tqDraw"); if (!R) return;
  var EN = R.getAttribute("data-lang") === "en", CTX = R.getAttribute("data-ctx"), FULL = R.getAttribute("data-full");
  var T = function (h, e) { return EN ? e : h; }, P = EN ? "en/" : ""; // en pages carry <base href="../">
  var out = document.getElementById("tqOut"), btn = document.getElementById("tqBtn");
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function rnd(n) { try { var a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] % n; } catch (e) { return Math.floor(Math.random() * n); } }
  var V = [["हाँ", "Yes"], ["शायद / समय लगेगा", "Maybe / takes time"], ["अभी नहीं", "Not now"]];
  btn.addEventListener("click", function () {
    var D = window.JT_TCARDS; if (!D) return;
    var c = D[rnd(D.length)], rev = rnd(100) < 30;
    var w = rev ? (c.w > 55 ? Math.max(25, c.w - 28) : Math.min(62, c.w + 14)) : c.w, b = w >= 72 ? 0 : w >= 48 ? 1 : 2;
    var ctxLine = CTX === "love" || CTX === "ex" ? (EN ? c.fe : c.fh) : CTX === "career" ? (EN ? c.ce : c.ch) : "";
    // upright: the context line (or the upright meaning); reversed: the reversed meaning first, then the context
    var main = rev ? (EN ? c.re : c.rh) + (ctxLine ? " " + ctxLine : "") : (ctxLine || (EN ? c.ue : c.uh));
    var showVerdict = CTX === "yes" || CTX === "ex";
    out.innerHTML = '<div class="tq-top"><div class="tq-card' + (rev ? " rev" : "") + '"><img src="/images/tarot/' + c.s.slice(6, -5) + '.webp" alt="' + esc(EN ? c.e : c.h) + '" width="282" height="509"></div>' + "<div style=\"flex:1;min-width:220px\">" +
      "<p style=\"margin:0 0 6px\"><b style=\"font-size:1.15rem\">" + esc(EN ? c.e : c.h) + "</b> " + (EN ? "" : "(" + esc(c.e) + ") ") + "· " + (rev ? T("उल्टा", "reversed") : T("सीधा", "upright")) + "</p>" +
      (!showVerdict ? "" : '<p><span class="tq-v v' + b + '">' + esc(V[b][EN ? 1 : 0]) + "</span> · " + T("समय", "timing") + ": " + esc(EN ? c.te : c.th) + "</p>") +
      "<p>" + esc(main) + "</p>" + ((EN ? c.ae : c.ah) ? "<p><b>" + T("सलाह", "Advice") + ":</b> " + esc(EN ? c.ae : c.ah) + "</p>" : "") +
      '<p><a href="' + P + c.s + '">' + T("इस कार्ड का पूरा अर्थ →", "Full meaning of this card →") + '</a> · <a href="' + esc(FULL) + '">' + T("3 कार्ड की पूरी रीडिंग →", "Full 3-card reading →") + "</a></p></div></div>";
    btn.textContent = T("नया प्रश्न, नया कार्ड", "New question, new card");
    try { if (window.gtag) window.gtag("event", "tarot_quick_draw", { ctx: CTX }); } catch (e) { /* */ }
  });
})();
