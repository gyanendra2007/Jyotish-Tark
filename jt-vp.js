/* Jyotish Tark — shared by the Vastu and the palm page: talk to the server, prepare a photo, the AI reading and the questions after it.
   The verdicts come from vastu-engine.js / palm-engine.js on the phone; without the AI the page is still complete. */
(function () {
  "use strict";
  var API = "https://script.google.com/macros/s/AKfycbw1dACJE9HKwOxwmsMlTJQWP3mQ2BsoIXme2FpHO1WnWut2O3_4slsNQkM1RlKCfgNr/exec";
  var L = document.documentElement.lang, EN = L === "en", BN = L === "bn", lang = EN ? "en" : BN ? "bn" : "hi";
  function T(h, e, b) { return EN ? e : BN ? b : h; }
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { return null; } }
  var SID = ls("jt-ai-sid"); if (!SID) { SID = Math.random().toString(36).slice(2, 12) + Date.now().toString(36); ls("jt-ai-sid", SID); }
  var TZ = ""; try { TZ = Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch (e) { /* */ }
  var EU = /^Europe\/(?!Moscow|Istanbul|Minsk|Kaliningrad|Samara|Volgograd|Saratov|Kiev|Kyiv)/.test(TZ);   // the free AI plan may not be used there
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function ga(n, o) { try { if (window.gtag) window.gtag("event", n, o || {}); } catch (e) { /* */ } }
  function base() { return EN ? "en/" : BN ? "bn/" : ""; }
  function md(t) {
    var out = [], list = false;
    esc(t).split(/\n/).forEach(function (l) {
      l = l.replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>").replace(/\[([^\]]+)\]\((consultation|kundali-form)\.html\)/g, function (m, a, p) { return '<a href="' + base() + p + '.html">' + a + "</a>"; }).replace(/\[([^\]]+)\]\([^)]*\)/g, "$1");
      var b = l.match(/^\s*(?:[-*•]|\d+[.)])\s+(.*)$/);
      if (b) { if (!list) { out.push("<ul>"); list = true; } out.push("<li>" + b[1] + "</li>"); return; }
      if (list) { out.push("</ul>"); list = false; }
      if (l.trim()) out.push("<p>" + l.replace(/^#+\s*/, "") + "</p>");
    });
    if (list) out.push("</ul>"); return out.join("");
  }
  function post(o, ms) {
    var ac = window.AbortController ? new AbortController() : null, t = setTimeout(function () { if (ac) ac.abort(); }, ms || 40000), a = {}; try { a = JSON.parse(ls("jt-acct") || "{}") || {}; } catch (e) { /* */ }
    var q = []; try { q = JSON.parse(ls("jt-aiq") || "[]").slice(-10); } catch (e) { /* */ }
    return fetch(API, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, signal: ac ? ac.signal : undefined, body: JSON.stringify(Object.assign({ sid: SID, token: a.token || "", aiq: q, owner: ls("jt-owner") || undefined, test: ls("jt-test") || undefined, lang: lang, tz: TZ, page: location.pathname.split("/").slice(-2).join("/") }, o)) })
      .then(function (r) { return r.json(); }).then(function (j) { clearTimeout(t); return j || { ok: false }; }, function (e) { clearTimeout(t); return { ok: false, error: "net" }; });
  }
  // a photo from the phone: made small, and its hidden data (place, time, phone) is left behind, because only the drawn pixels are kept
  function shrink(file, max, q) {
    return new Promise(function (ok, no) {
      var u = URL.createObjectURL(file), im = new Image();
      im.onload = function () { var k = Math.min(1, max / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement("canvas"); c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k); var x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u); ok(c.toDataURL("image/jpeg", q || 0.85)); };
      im.onerror = function () { URL.revokeObjectURL(u); no(new Error("image")); }; im.src = u;
    });
  }
  // the visitor has agreed to the terms (terms-of-service.html#photo): a large copy is read by the AI, a small one is kept to improve the software
  function sendPhoto(kind, file, ms, own) {
    return shrink(file, 1400).then(function (img) { return (own ? Promise.resolve(own) : shrink(file, 1000, 0.72).then(function (s) { return s.length > 350000 ? shrink(file, 760, 0.62) : s; })).then(function (s) { return post({ action: "vpsee", kind: kind, consent: true, save: "t1", img: img, small: s }, ms); }); }, function () { return { ok: false, error: "image" }; });
  }
  function choice(pid, data) { if (pid) post({ action: "vpphoto", op: "set", pid: pid, data: data }, 20000); }
  // under the photo: its number and a button that deletes it
  function kept(host, pid) {
    if (!pid) return; var p = document.createElement("p"); p.className = "kn-n"; p.innerHTML = T("सहेजी गई फ़ोटो: ", "Photo kept: ", "রাখা ছবি: ") + esc(pid) + ' <button type="button" class="kn-lk">' + T("हटाइए", "Delete it", "মুছুন") + "</button>"; host.appendChild(p);
    p.querySelector("button").addEventListener("click", function () { var b = this; b.disabled = true; post({ action: "vpphoto", op: "del", pid: pid }, 20000).then(function (j) { if (j.ok) p.textContent = T("फ़ोटो ज्योतिष तर्क से हट गई।", "The photo has been deleted from Jyotish Tark.", "ছবি জ্যোতিষ তর্ক থেকে মুছে গেছে।"); else { b.disabled = false; b.textContent = T("नहीं हटी, फिर दबाइए", "Not deleted, press again", "মোছেনি, আবার টিপুন"); } }); });
  }
  var ERR = {
    busy: T("अभी बहुत लोग पूछ रहे हैं। एक मिनट बाद फिर कोशिश कीजिए।", "Many people are asking right now. Please try again in a minute.", "এখন অনেকে জিজ্ঞেস করছেন। এক মিনিট পরে আবার চেষ্টা করুন।"),
    day: T("आज की 2 फ़ोटो पूरी हो चुकी हैं। कल फिर भेज सकते हैं, या नीचे ख़ुद चुन लीजिए।", "Today's 2 photos are used up. You can send another tomorrow, or choose by yourself below.", "আজকের ২টি ছবি হয়ে গেছে। কাল আবার পাঠাতে পারেন, বা নিচে নিজে বেছে নিন।"),
    net: T("इंटरनेट रुक गया लगता है। फिर कोशिश कीजिए।", "The connection seems to have stopped. Please try again.", "ইন্টারনেট থেমে গেছে মনে হচ্ছে। আবার চেষ্টা করুন।") };
  function err(e) { return ERR[e] || (e === "slow-down" ? ERR.busy : e === "image" || e === "too-big" ? T("यह फ़ोटो नहीं खुल रही। JPG या PNG फ़ोटो चुनिए।", "This photo does not open. Please choose a JPG or PNG.", "এই ছবি খুলছে না। JPG বা PNG ছবি বাছুন।") : ERR.busy); }
  // the reading and the question box: o = { host, kind, facts(): string, chips: [..], check(text): [wrong sentences], title }
  function talk(o) {
    var hist = [], busy = false, left = o.chips.slice(), norm = function (x) { return String(x).replace(/[\s?।.!]/g, ""); }, chipsHtml = function () { return left.slice(0, 3).map(function (c) { return '<button type="button">' + esc(c) + "</button>"; }).join(""); };
    if (EU) { o.host.innerHTML = ""; return; }
    o.host.innerHTML = '<section class="vp-ai" aria-live="polite"><h3>' + esc(o.title) + '</h3><div class="vp-out"></div></section><form class="vp-ask" novalidate><label for="vpQ">' + T("अपना सवाल पूछिए", "Ask your question", "আপনার প্রশ্ন করুন") + '</label><div class="vp-chips">' + chipsHtml() +
      '</div><input id="vpQ" class="kn-i" type="text" maxlength="300" autocomplete="off"><button type="submit" class="kn-btn">' + T("पूछिए", "Ask", "জিজ্ঞেস করুন") + '</button><p class="kn-n">' + T("उत्तर AI लिखता है, नियम तय हैं।", "AI writes the answer; the rules are fixed.", "উত্তর AI লেখে, নিয়ম নির্দিষ্ট।") + "</p></form>";
    var out = o.host.querySelector(".vp-out"), f = o.host.querySelector("form"), inp = f.querySelector("input"), go = f.querySelector(".kn-btn");
    function wait(el) { el.innerHTML = '<p class="vp-w"><i></i>' + T("लिखा जा रहा है…", "Writing…", "লেখা হচ্ছে…") + "</p>"; }
    function say(el, q, fix) {
      return post({ action: "vpsay", kind: o.kind, ctx: o.facts(), q: q, hist: hist, fix: fix }, 45000).then(function (j) {
        if (!j.ok) { el.innerHTML = q ? "<p>" + (j.error === "pay" ? T("आज के मुफ़्त सवाल पूरे हो गए। कल फिर पूछ सकते हैं, या ", "Today's free questions are used up. You can ask again tomorrow, or see the pack for ", "আজকের বিনামূল্যের প্রশ্ন শেষ। কাল আবার জিজ্ঞেস করতে পারেন, বা ") + '<a href="' + base() + 'jyotish-expert.html">' + T("यहाँ पैक देखिए", "more questions", "এখানে প্যাক দেখুন") + "</a>" + T("।", ".", "।") : esc(err(j.error))) + "</p>" : ""; if (!q && el.closest(".vp-ai")) el.closest(".vp-ai").hidden = true; return; }
        var t = j.text, bad = o.check ? o.check(t) : [];
        if (bad.length && !fix && !q) return say(el, q, bad);   // one more try; what is still wrong is cut out
        bad.forEach(function (s) { t = t.split(s).join(""); });
        t = t.replace(/[^।.!?\n]*\]\(consultation\.html\)[^।.!?\n]*[।.!?]?/g, "")   // the page has its own button
          .replace(/[^।!?\n]*(ज्योतिष तर्क|Jyotish Tark|jyotishtark\.in|জ্যোতিষ তর্ক)[^।!?\n]*(स्वागत|welcome|স্বাগত)[^।!?\n]*[।!?.]?/gi, "").replace(/ज्योतिष तर्का/g, "ज्योतिष तर्क").replace(/\s*\(jyotishtark\.in\)/gi, "")
          .replace(/([.।!?])(?:[ \t]*[.।])+(?=\s|$)/g, "$1").replace(/([a-z]\.)([A-Z])/g, "$1 $2").replace(/\n{3,}/g, "\n\n").trim();
        if (o.polish) t = o.polish(t);
        el.innerHTML = md(t); hist.push({ r: "u", t: q || "my reading" }, { r: "a", t: t }); hist = hist.slice(-8);
      });
    }
    wait(out); say(out, "");
    function askNow(q) {
      q = String(q || "").trim(); if (!q || busy) return; busy = true; left = left.filter(function (c) { return norm(c) !== norm(q); }); f.querySelector(".vp-chips").innerHTML = chipsHtml(); go.disabled = true; var d = document.createElement("div"); d.className = "vp-qa"; d.innerHTML = '<p class="vp-q">' + esc(q) + '</p><div class="vp-out"></div>'; o.host.insertBefore(d, f); var el = d.lastChild; wait(el); inp.value = ""; ga(o.kind + "_question");
      say(el, q).then(function () { busy = false; go.disabled = false; });
    }
    f.addEventListener("submit", function (e) { e.preventDefault(); askNow(inp.value); });
    f.querySelector(".vp-chips").addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) askNow(b.textContent); });
  }
  window.JTVP = { T: T, lang: lang, EN: EN, BN: BN, EU: EU, ls: ls, esc: esc, ga: ga, post: post, shrink: shrink, sendPhoto: sendPhoto, choice: choice, kept: kept, err: err, talk: talk, base: base };
})();
