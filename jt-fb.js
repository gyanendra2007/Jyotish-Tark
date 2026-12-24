/* Jyotish Tark — 👍 / 👎 under an AI answer (site chat and tarot page).
   JTFB.add(host, { q, a, p, lang, page, sid }): one vote per answer. On 👎 one tap for the reason.
   It goes to the "AI Feedback" sheet with the question and the start of the answer; no name, no birth details. */
(function () {
  "use strict";
  var API = (window.JT_ORDERS && window.JT_ORDERS.API) || "", BN = /[\u0980-\u09FF]/;
  var W = { ask: ["यह उत्तर काम का लगा?", "Was this answer useful?", "উত্তরটা কাজে লাগল?"], yes: ["हाँ", "Yes", "হ্যাঁ"], no: ["नहीं", "No", "না"], why: ["क्या कमी रही?", "What went wrong?", "কী সমস্যা ছিল?"], ty: ["धन्यवाद 🙏", "Thank you 🙏", "ধন্যবাদ 🙏"], ty2: ["बताने के लिए धन्यवाद। हम इसे ठीक करेंगे।", "Thank you for telling us. We will work on it.", "জানানোর জন্য ধন্যবাদ। আমরা এটা ঠিক করব।"] };
  var R = [["wrong", "बात मुझ पर सही नहीं बैठी", "It didn't fit me", "আমার সঙ্গে মেলেনি"], ["off", "सवाल का जवाब नहीं मिला", "My question wasn't answered", "প্রশ্নের উত্তর পাইনি"], ["hard", "समझ नहीं आया", "Hard to understand", "বুঝতে পারিনি"], ["lang", "भाषा ठीक नहीं थी", "Wrong language", "ভাষা ঠিক ছিল না"], ["long", "बहुत लंबा था", "Too long", "খুব লম্বা"]];
  var btn = "min-height:44px;min-width:44px;padding:6px 14px;border:1.5px solid #B9A88E;border-radius:12px;background:#FFFFFF;color:#2B1810;font:600 15px/1.3 inherit;font-family:inherit;cursor:pointer";
  function send(o, v, why) {
    try { fetch(window.JTFB.api || API, { method: "POST", keepalive: true, headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ action: "aifb", vote: v, why: why || "", q: String(o.q || "").slice(0, 500), a: String(o.a || "").slice(0, 900), persona: o.p || "", lang: o.lang || "", page: o.page || location.pathname.split("/").slice(-2).join("/"), sid: o.sid || "", test: o.test || undefined }) }).catch(function () { /* */ }); } catch (e) { /* */ }
    try { if (window.gtag) window.gtag("event", "ai_vote", { vote: v, why: why || "", persona: o.p || "" }); } catch (e) { /* */ }
  }
  function add(host, o) {
    if (!host || host.querySelector(".jt-fb")) return;
    var i = BN.test(o.a || "") ? 2 : /[\u0900-\u097F]/.test(o.a || "") ? 0 : 1, d = document.createElement("div");
    d.className = "jt-fb"; d.setAttribute("data-no-en", ""); d.setAttribute("role", "group"); d.setAttribute("aria-label", W.ask[i]);
    d.style.cssText = "display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:10px 0 2px;font-size:15px;color:#5B463A";
    d.innerHTML = "<span>" + W.ask[i] + '</span><button type="button" data-v="up" style="' + btn + '">👍 ' + W.yes[i] + '</button><button type="button" data-v="down" style="' + btn + '">👎 ' + W.no[i] + "</button>";
    d.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return; e.stopPropagation();
      if (b.dataset.v === "up") { send(o, "up"); d.textContent = W.ty[i]; return; }
      if (b.dataset.v === "down") {
        send(o, "down"); d.innerHTML = '<span style="flex:1 1 100%">' + W.why[i] + "</span>" + R.map(function (r) { return '<button type="button" data-w="' + r[0] + '" style="' + btn + '">' + r[i + 1] + "</button>"; }).join("");
        return;
      }
      if (b.dataset.w) { send(o, "why", b.dataset.w); d.textContent = W.ty2[i]; }
    });
    host.appendChild(d);
  }
  window.JTFB = { add: add };
})();
