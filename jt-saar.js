/* Jyotish Tark — "saar" screen: the short page that opens just before a long chart or report. Four facts, the expert's AI summary,
   questions that open the chat, and one button for the full chart. Used by jt-kp-ai.js (KP) and jt-kundali-ai.js (free kundali).
   JTSaar.show({ lang, h1, sub, cards:[{i,t,v,k}], now, ai:{mode,persona,ctx,title,load,note,q}|Promise, askT, qs, persona, btn, ev, beforeAsk(), next() }) */
(function () {
  "use strict";
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var CSS = "html.jtx-on .jtx-fab,html.jtx-on .whatsapp-float,html.jtx-on .jt-ad{display:none!important}.kps{position:fixed;inset:0;z-index:8990;overflow:auto;background-color:#FBF6EC;color:#2B1810;font-family:Mukta,system-ui,sans-serif;-webkit-overflow-scrolling:touch}.kps-w{max-width:640px;margin:0 auto;padding:18px 16px 120px}.kps h1{margin:0;font:400 27px/1.3 'Tiro Devanagari Hindi',serif;color:#7A1F1F}.kps-s{margin:4px 0 16px;font-size:16.5px;color:#5B463A}" +
    ".kps-g{display:grid;grid-template-columns:1fr 1fr;gap:10px}.kps-c{padding:12px 14px;border:1.5px solid #E8DCC4;border-radius:14px;background-color:#fff}.kps-c b{display:block;font-size:17.5px}.kps-c span{display:block;margin-top:2px;font-size:16px;font-weight:700;line-height:1.35}.kps-good{color:#166534}.kps-mixed{color:#92400E}.kps-mid{color:#5B463A}.kps-weak{color:#9A3412}" +
    ".kps-n{margin:14px 0 0;padding:12px 14px;border-radius:14px;background-color:#FFF4D6;font-size:16.5px;line-height:1.5}.kps-q{display:flex;flex-wrap:wrap;gap:8px;margin:4px 0 0}.kps-q button{min-height:46px;padding:8px 14px;border:1.5px solid #0F766E;border-radius:14px;background-color:#fff;color:#0F5E58;font:600 16px/1.35 Mukta,system-ui,sans-serif;text-align:left;cursor:pointer}.kps h2{margin:20px 0 10px;font:700 19px/1.35 Mukta,system-ui,sans-serif;color:#7A1F1F}" +
    ".kps-f{position:fixed;left:0;right:0;bottom:0;padding:12px 16px calc(12px + env(safe-area-inset-bottom));background-color:#FBF6EC;border-top:1px solid #E8DCC4}.kps-f button{display:block;width:100%;max-width:608px;min-height:54px;margin:0 auto;border:0;border-radius:14px;background-color:#7A1F1F;color:#fff;font:700 19px/1.3 Mukta,system-ui,sans-serif;cursor:pointer}.kps button:focus-visible{outline:3px solid #B8892B;outline-offset:2px}";
  function show(o) {
    var en = o.lang === "en";
    if (!document.getElementById("kpsCss")) { var st = document.createElement("style"); st.id = "kpsCss"; st.textContent = CSS; document.head.appendChild(st); }
    var old = document.querySelector(".kps"); if (old) old.remove();
    var v = document.createElement("div"); v.className = "kps"; v.setAttribute("role", "dialog"); v.setAttribute("aria-modal", "true"); v.setAttribute("aria-label", o.h1);
    v.innerHTML = '<div class="kps-w"><h1>' + esc(o.h1) + '</h1><p class="kps-s">' + esc(o.sub) + '</p><div class="kps-g">' +
      o.cards.map(function (c) { return '<div class="kps-c"><b>' + c.i + " " + esc(c.t) + '</b><span class="kps-' + (c.k || "mid") + '">' + esc(c.v) + "</span>" + (c.s ? '<small style="display:block;margin-top:4px;font-size:14px;line-height:1.35;color:#5B463A">' + esc(c.s) + "</small>" : "") + "</div>"; }).join("") + "</div>" +
      (o.now ? '<p class="kps-n">⏳ ' + o.now + "</p>" : "") + "<div data-ai></div><h2>" + esc(o.askT) + '</h2><div class="kps-q">' +
      o.qs.map(function (q) { return '<button type="button" data-kq="' + esc(q) + '">' + esc(q) + "</button>"; }).join("") + '<button type="button" data-kq="">' + (en ? "Write my own question" : "अपना सवाल लिखूँ") + "</button></div></div>" +
      '<div class="kps-f"><button type="button" data-next>' + esc(o.btn) + "</button></div>";
    document.body.appendChild(v); document.documentElement.classList.add("jtx-on");
    var ov = document.body.style.overflow; document.body.style.overflow = "hidden";
    var ga = function (n) { try { if (window.gtag) window.gtag("event", o.ev + n); } catch (e) { /* */ } }; ga("_summary");
    v.addEventListener("click", function (e) {
      if (e.target.closest("[data-next]")) { v.remove(); document.body.style.overflow = ov; document.documentElement.classList.remove("jtx-on"); ga("_summary_next"); return o.next && o.next(); }
      var b = e.target.closest("[data-kq]"); if (!b) return; var n = 0; ga("_summary_ask");
      Promise.resolve(o.beforeAsk ? o.beforeAsk() : 0).catch(function () { /* */ }).then(function () {
        (function go() { if (window.JT_ASK) { window.JT_AI_PERSONA = o.persona; window.JT_ASK(b.dataset.kq); } else if (n++ < 40) setTimeout(go, 150); })();
      });
    });
    Promise.resolve(o.ai).then(function (a) { if (a && window.JTAIL && v.isConnected) window.JTAIL.block(v.querySelector("[data-ai]"), Object.assign({ lang: en ? "en" : "hi", type: true }, a)); }).catch(function () { /* the page is complete without it */ });
    v.querySelector("[data-next]").focus({ preventScroll: true });
    return v;
  }
  window.JTSaar = { show: show };
})();
