/* Jyotish Tark — small helper for page tools that show one AI-written block (e.g. the "Mera 2027" card).
   Same backend, browser id, owner key and free / paid question count as the site chat.
   JTAIL.block(host, { mode, q, ctx, lang, title }) → shows a loader, then the text; removes itself quietly on any error.
   The rules for each mode live in ai-prompt.txt (e.g. "YEAR CARD"), so they can change without touching code. */
(function () {
  "use strict";
  var API = "https://script.google.com/macros/s/AKfycbw1dACJE9HKwOxwmsMlTJQWP3mQ2BsoIXme2FpHO1WnWut2O3_4slsNQkM1RlKCfgNr/exec";
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  var ABROAD = (function () { try { var z = Intl.DateTimeFormat().resolvedOptions().timeZone || ""; return !!z && !/^Asia\/(Kolkata|Calcutta|Kathmandu)$/.test(z); } catch (e) { return false; } })();
  var SID = (function () { var x = ls("jt-ai-sid"); if (!x) { x = Math.random().toString(36).slice(2, 12) + Date.now().toString(36); ls("jt-ai-sid", x); } return x || "anon"; })();
  function token() { try { var a = JSON.parse(ls("jt-acct") || "null"); return (a && a.token) || ""; } catch (e) { return ""; } }
  function orders() { try { return JSON.parse(ls("jt-aiq") || "[]").slice(-10); } catch (e) { return []; } }
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  function md(t) {
    var out = [], list = false;
    esc(t).split(/\n/).forEach(function (l) {
      l = l.replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>").replace(/\[([^\]]+)\]\([^)]*\)/g, "$1");
      var b = l.match(/^\s*(?:[-*•]|\d+[.)])\s+(.*)$/);
      if (b) { if (!list) { out.push("<ul>"); list = true; } out.push("<li>" + b[1] + "</li>"); return; }
      if (list) { out.push("</ul>"); list = false; }
      if (!l.trim()) return;
      if (/^#{1,4}\s/.test(l) || /^<b>[^<]{2,60}<\/b>:?$/.test(l.trim())) { out.push("<h4>" + l.trim().replace(/^#+\s*|^<b>|<\/b>:?$/g, "") + "</h4>"); return; }
      out.push("<p>" + l + "</p>");
    });
    if (list) out.push("</ul>");
    return out.join("");
  }
  function ask(o) {
    return fetch(API, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ action: "ai", mode: o.mode, q: o.q, ctx: o.ctx, lang: document.documentElement.lang === "bn" ? "bn" : /^(en|bn)$/.test(o.lang) ? o.lang : "hi", hist: [],
        page: location.pathname.split("/").slice(-2).join("/"), sid: SID, token: token(), aiq: orders(), owner: ls("jt-owner") || undefined, persona: o.persona, abroad: ABROAD || undefined, dost: ls("jt-dost") || undefined })
    }).then(function (r) { return r.json(); }).then(function (j) {
      if (j && j.dost) try { localStorage.removeItem("jt-dost"); if (j.dost === "ok") localStorage.setItem("jt-gift", "1"); } catch (e) { /* */ }
      if (!j || !j.ok || !j.text) throw new Error((j && j.error) || "no answer");
      return String(j.text).replace(/\n?[ \t]*\**SUGGEST\**:[\s\S]*$/i, "").replace(/\s*\[F\d+\]/g, "").replace(/[ \t]+([।,.])(?=\s|$)/g, "$1").trim();
    });
  }
  var CSS = ".jtl{margin:16px 0;padding:16px 18px;border:2px solid #E8C77A;border-radius:16px;background:linear-gradient(180deg,#FFFBF2,#FFF6E3)}" +
    ".jtl>b{display:block;font-size:18px;color:#7A1F1F;margin-bottom:6px}.jtl h4{margin:12px 0 4px;font-size:17px;color:#7A1F1F}.jtl p{margin:0 0 8px;line-height:1.7}.jtl ul{margin:0 0 8px 20px;line-height:1.7}" +
    ".jtl-load{display:flex;gap:10px;align-items:center;color:#6B5444}.jtl-load i{width:20px;height:20px;border-radius:50%;border:3px solid #E8DCC4;border-top-color:#B8892B;animation:jtlspin 1s linear infinite}" +
    "@keyframes jtlspin{to{transform:rotate(360deg)}}@media (prefers-reduced-motion:reduce){.jtl-load i{animation:none}}";
  // the text appears as if it were being typed; the box keeps its full height so that nothing below jumps
  function typeOut(box) {
    try { if (matchMedia("(prefers-reduced-motion: reduce)").matches) return; } catch (e) { return; }
    var w = document.createTreeWalker(box, NodeFilter.SHOW_TEXT), sp = [], n;
    while ((n = w.nextNode())) if (n.parentNode !== box.firstChild) sp.push(n);
    var all = [];
    sp.forEach(function (x) { var f = document.createDocumentFragment(); x.nodeValue.split(/(\s+)/).forEach(function (p) { if (!p) return; var s = document.createElement("span"); s.textContent = p; s.style.opacity = "0"; all.push(s); f.appendChild(s); }); x.parentNode.replaceChild(f, x); });
    var i = 0; (function step() { for (var k = 0; k < 2 && i < all.length; k++, i++) all[i].style.opacity = ""; if (i < all.length) setTimeout(step, 45); })();
  }
  function block(host, o) {
    if (!host || !window.fetch) return;
    if (!document.getElementById("jtlCss")) { var st = document.createElement("style"); st.id = "jtlCss"; st.textContent = CSS; document.head.appendChild(st); }
    var en = o.lang === "en";
    host.innerHTML = '<div class="jtl" aria-live="polite"><b>' + esc(o.title || "") + '</b><div class="jtl-load"><i></i><span>' +
      esc(o.load ? o.load : en ? "Writing your personal message…" : "आपका व्यक्तिगत संदेश लिखा जा रहा है…") + "</span></div></div>";
    var box = host.firstElementChild;
    ask(o).then(function (t) {
      if (o.fix) try { t = o.fix(t) || t; } catch (e) { /* as it came */ }
      if (document.documentElement.lang === "bn") t = t.replace(/^(#{1,5}[^\n(]*?)\s*\([A-Za-z][^)\n]*\)[ \t]*$/gm, "$1");   // "Heading (English heading)"
      var bn = document.documentElement.lang === "bn";   // Bengali page: the note is turned before it is cut into words, and a stray Latin "kundali" is written in Bengali
      if (bn) t = t.replace(/([\u0980-\u09FF])?kundali(?![\w-]*\.html)/gi, function (x, c) { return (c ? c + " " : "") + "কুণ্ডলী"; });
      // Hindi headings and mantras that the AI leaves in a Bengali answer: known words first, then letter by letter
      if (bn) t = t.replace(/ ?[\u0600-\u06FF]+/g, "").replace(/अवसर/g, "সুযোগ").replace(/सावधानी/g, "সাবধানতা").replace(/एक उपाय/g, "একটি উপায়").replace(/ॐ|ओम्/g, "ওঁ").replace(/व/g, "ব").replace(/य/g, function (c, i, x) { return x.charAt(i - 1) === "्" ? "য" : "য়"; }).replace(/(^|[^\u0900-\u097F\u0980-\u09FF])য়/g, "$1য").replace(/ळ/g, "ল").replace(/ऽ/g, "ঽ").replace(/[\u0901-\u0903\u0905-\u0939\u093C\u093E-\u094D\u0966-\u096F]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) + 0x80); });
      box.innerHTML = "<b>" + esc(o.title || "") + "</b>" + md(t) + (o.note ? '<p class="jtl-n">' + esc(bn && window.JT_BNR ? window.JT_BNR(o.note) : o.note) + "</p>" : "");
      if (o.type) typeOut(box);
      if (o.onDone) try { o.onDone(t); } catch (e) { /* */ }
      try { if (window.gtag) window.gtag("event", "ai_block", { mode: o.mode }); } catch (e) { /* */ }
    }).catch(function (e) { host.innerHTML = ""; if (o.onFail) try { o.onFail(e); } catch (x) { /* */ } });   // the page is complete without it
  }
  window.JTAIL = { block: block, ask: ask, abroad: ABROAD };
})();
