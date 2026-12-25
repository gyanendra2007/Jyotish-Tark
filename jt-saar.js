/* Jyotish Tark — "saar" screen: the short page that opens just before a long chart or report. Four facts, the expert's AI summary,
   questions that open the chat, and one button for the full chart. Used by jt-kp-ai.js (KP) and jt-kundali-ai.js (free kundali).
   JTSaar.show({ lang, h1, sub, cards:[{i,t,v,k}], now, ai:{mode,persona,ctx,title,load,note,q}|Promise, askT, qs, persona, btn, ev, beforeAsk(), next() }) */
(function () {
  "use strict";
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var CSS = "html.jtx-on .jtx-fab,html.jtx-on .whatsapp-float,html.jtx-on .jt-ad{display:none!important}.kps{position:fixed;inset:0;z-index:8990;overflow:auto;background-color:#FBF6EC;color:#2B1810;font:400 17px/1.6 Mukta,system-ui,sans-serif;-webkit-overflow-scrolling:touch}.kps-w{max-width:600px;margin:0 auto;padding:24px 16px 120px}.kps h1{margin:0;font:400 28px/1.3 'Tiro Devanagari Hindi',serif;color:#2B1810}.kps-s{margin:6px 0 16px;color:#6B5444}" +
    ".kps-g{border-top:1px solid #E8DCC4}.kps-c{display:grid;grid-template-columns:124px minmax(0,1fr);gap:0 12px;padding:12px 0;border-bottom:1px solid #E8DCC4}.kps-c{grid-template-rows:auto 1fr}.kps-c b{grid-row:1/span 2;font-weight:400;color:#6B5444}.kps-c span{font-size:18px;font-weight:600;line-height:1.45}.kps-c small{grid-column:2;font-size:15px;line-height:1.5;color:#6B5444}.kps-good{color:#166534}.kps-mixed{color:#8A4B08}.kps-mid{color:#2B1810}.kps-weak{color:#9A3412}" +
    ".kps-n{margin:16px 0 0;line-height:1.6;color:#4A3628}.kps h2{margin:32px 0 8px;font:400 24px/1.35 'Tiro Devanagari Hindi',serif;color:#2B1810}.kps-q{border-top:1px solid #E8DCC4}.kps-q button{display:block;width:100%;min-height:52px;padding:10px 0;border:0;border-bottom:1px solid #E8DCC4;background:none;color:#7A1F1F;font:600 18px/1.4 Mukta,system-ui,sans-serif;text-align:left;cursor:pointer}" +
    ".kps .jtl{margin:28px 0 0;padding:0;border:0;border-radius:0;background:none}.kps .jtl>b{margin-bottom:8px;font:400 24px/1.35 'Tiro Devanagari Hindi',serif;color:#2B1810}.kps .jtl h4{color:#2B1810;font-size:18px}.kps .jtl p,.kps .jtl li{color:#4A3628}.kps .jtl .jtl-n{font-size:15px;color:#6B5444}" +
    ".kps-f{position:fixed;left:0;right:0;bottom:0;padding:12px 16px calc(12px + env(safe-area-inset-bottom));background-color:#FBF6EC;border-top:1px solid #E8DCC4}.kps-f button{display:block;width:100%;max-width:568px;min-height:52px;margin:0 auto;border:0;border-radius:8px;background-color:#7A1F1F;color:#fff;font:600 18px/1.3 Mukta,system-ui,sans-serif;cursor:pointer}.kps button:focus-visible{outline:3px solid #B8892B;outline-offset:2px}";
  var plain = function (x) { return String(x || "").replace(/^[^\u0900-\u097FA-Za-z]+/, ""); };      // titles came with an emoji in front
  function show(o) {
    var en = o.lang === "en";
    if (!document.getElementById("kpsCss")) { var st = document.createElement("style"); st.id = "kpsCss"; st.textContent = CSS; document.head.appendChild(st); }
    var old = document.querySelector(".kps"); if (old) old.remove();
    var v = document.createElement("div"); v.className = "kps"; v.setAttribute("role", "dialog"); v.setAttribute("aria-modal", "true"); v.setAttribute("aria-label", o.h1);
    v.innerHTML = '<div class="kps-w"><h1>' + esc(o.h1) + '</h1><p class="kps-s">' + esc(o.sub) + '</p><div class="kps-g">' +
      o.cards.map(function (c) { return '<div class="kps-c"><b>' + esc(c.t) + '</b><span class="kps-' + (c.k || "mid") + '">' + esc(c.v) + "</span>" + (c.s ? "<small>" + esc(c.s) + "</small>" : "") + "</div>"; }).join("") + "</div>" +
      (o.now ? '<p class="kps-n">' + o.now.replace(/🕐 /g, "") + "</p>" : "") + "<div data-ai></div><h2>" + esc(o.askT) + '</h2><div class="kps-q">' +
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
    Promise.resolve(o.ai).then(function (a) { if (a && window.JTAIL && v.isConnected) window.JTAIL.block(v.querySelector("[data-ai]"), Object.assign({ lang: en ? "en" : "hi", type: true }, a, { title: plain(a.title) })); }).catch(function () { /* the page is complete without it */ });
    v.querySelector("[data-next]").focus({ preventScroll: true });
    return v;
  }
  window.JTSaar = { show: show };
})();
