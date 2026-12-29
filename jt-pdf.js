/* PDF books on a phone. The files themselves were always fine, but a tap showed nothing: the phone saved them quietly.
   1. "Read" links open the book on this page (pdf.js, loaded only at that moment; files in /lib/pdfjs/).
   2. "Download" links download as before, and a strip at the bottom says so and offers to read it here.
   3. Inside apps like Instagram, where downloads are often blocked, the strip says that and offers Chrome.
   On a computer nothing changes except the strip. Loaded by jt-site.js. */
(function () {
  "use strict";
  if (window.JTPdf) return;
  var L = (document.documentElement.lang || "hi").slice(0, 2), UA = navigator.userAgent, PHONE = /Android|iPhone|iPad|iPod|Mobile/i.test(UA) || (navigator.maxTouchPoints > 1 && window.innerWidth < 1100),
    INAPP = /; wv\)|FBAN|FBAV|FB_IAB|Instagram|WhatsApp|Line\/|Snapchat|Twitter|LinkedInApp|GSA\//i.test(UA), ANDROID = /Android/i.test(UA), LIB = "/lib/pdfjs/", bar = null, box = null, timer = 0;
  function T(h, e, b) { return L === "en" ? e : L === "bn" ? b : h; }
  function ga(n, f) { try { if (typeof window.gtag === "function") window.gtag("event", n, { file: f }); } catch (e) { /* */ } }
  function el(t, css, txt) { var x = document.createElement(t); if (css) x.style.cssText = css; if (txt) x.textContent = txt; return x; }
  function ours(a) { try { var u = new URL(a.href, location.href); return u.origin === location.origin && /\.pdf$/i.test(u.pathname) ? u : null; } catch (e) { return null; } }
  function file(u) { return decodeURIComponent(u.pathname.split("/").pop()); }
  function title(u, a) { var h = a && a.closest && a.closest("section,article"), t = h && h.querySelector("h2,h3"); t = t ? t.textContent.replace(/[॥।]/g, "").replace(/\s+/g, " ").trim() : ""; return t && t.length < 70 ? t : file(u).replace(/\.pdf$/i, "").replace(/[_-]+/g, " "); }
  var BTN = "font:700 1rem/1.2 inherit;font-family:inherit;min-height:46px;padding:10px 16px;border-radius:12px;border:0;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center;justify-content:center;box-sizing:border-box;";
  function gone() { clearTimeout(timer); if (bar) { bar.remove(); bar = null; } }
  // the strip after a tap on "download"
  function strip(u, name) {
    gone(); bar = el("div", "position:fixed;left:10px;right:10px;bottom:calc(10px + env(safe-area-inset-bottom));z-index:2147483300;max-width:560px;margin:0 auto;background:#fffaf0;color:#2c1810;border:1px solid #d9b978;border-radius:16px;box-shadow:0 10px 34px rgba(0,0,0,.35);padding:14px 16px;font-family:Mukta,'Noto Sans Bengali',system-ui,sans-serif;font-size:1.02rem;line-height:1.5");
    bar.setAttribute("role", "status"); bar.setAttribute("data-jtpdf", "strip");
    var x = el("button", "float:right;margin:-6px -8px 0 8px;width:44px;height:44px;border:0;background:none;color:#5b4632;font-size:1.3rem;cursor:pointer", "✕"); x.type = "button"; x.setAttribute("aria-label", T("बंद करें", "Close", "বন্ধ করুন")); x.onclick = gone; bar.appendChild(x);
    bar.appendChild(el("b", "display:block", INAPP ? T("इस ऐप में डाउनलोड रुक सकता है", "Downloads may be blocked in this app", "এই অ্যাপে ডাউনলোড আটকে যেতে পারে") : T("PDF डाउनलोड हो रही है", "The PDF is downloading", "PDF ডাউনলোড হচ্ছে")));
    bar.appendChild(el("span", "display:block;margin:2px 0 10px", INAPP ? T("यहीं पढ़ लीजिए, या पेज को Chrome में खोलकर डाउनलोड कीजिए।", "Read it here, or open this page in your browser to download it.", "এখানেই পড়ুন, অথবা পেজটি Chrome-এ খুলে ডাউনলোড করুন।")
      : PHONE ? T("फ़ोन के “Files” या “Downloads” में मिलेगी।", "You will find it in “Files” or “Downloads” on your phone.", "ফোনের “Files” বা “Downloads”-এ পাবেন।") : T("ब्राउज़र के Downloads में मिलेगी।", "You will find it in your browser's downloads.", "ব্রাউজারের Downloads-এ পাবেন।")));
    var r = el("div", "display:flex;gap:8px;flex-wrap:wrap"), b = el("button", BTN + "background:#7a1f1f;color:#fff", T("यहीं पढ़ें", "Read it here", "এখানেই পড়ুন")); b.type = "button"; b.onclick = function () { gone(); open(u, name); }; r.appendChild(b);
    if (INAPP && ANDROID) { var c = el("a", BTN + "background:#fff;color:#7a1f1f;border:1px solid #7a1f1f", T("Chrome में खोलें", "Open in Chrome", "Chrome-এ খুলুন")); c.href = "intent://" + location.host + u.pathname + "#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=" + encodeURIComponent(u.href) + ";end"; r.appendChild(c); }
    bar.appendChild(r); document.body.appendChild(bar); timer = setTimeout(gone, 15000);
  }
  var libp = null;
  function lib() { return libp || (libp = new Promise(function (ok, no) { var s = document.createElement("script"); s.src = LIB + "pdf.min.js"; s.onload = function () { if (!window.pdfjsLib) return no(new Error("lib")); window.pdfjsLib.GlobalWorkerOptions.workerSrc = LIB + "pdf.worker.min.js"; ok(window.pdfjsLib); }; s.onerror = function () { libp = null; s.remove(); no(new Error("lib")); }; document.head.appendChild(s); })); }
  // the reader: whole screen, pages drawn only when they come near, phone's back button closes it
  function open(u, name, from) {
    if (box) return; ga("pdf_read", file(u));
    var doc = null, zoom = 1, dead = false, seen = null, old = document.documentElement.style.overflow, back = false;
    box = el("div", "position:fixed;inset:0;z-index:2147483400;background:#e9e2d4;display:flex;flex-direction:column;font-family:Mukta,'Noto Sans Bengali',system-ui,sans-serif;color:#2c1810"); box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true"); box.setAttribute("aria-label", name); box.setAttribute("data-jtpdf", "reader");
    var top = el("div", "display:flex;align-items:center;gap:6px;background:#5c1616;color:#fff;padding:6px 8px;padding-top:calc(6px + env(safe-area-inset-top))"), t = el("div", "flex:1;min-width:0"), n1 = el("b", "display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:1rem;line-height:1.35;color:#fff", name), n2 = el("span", "display:block;font-size:.88rem;line-height:1.3;color:#f3dfae", T("खुल रही है…", "Opening…", "খুলছে…"));
    t.appendChild(n1); t.appendChild(n2); top.appendChild(t);
    function tool(txt, lab, fn) { var b = el("button", "min-width:44px;height:44px;border:0;border-radius:10px;background:rgba(255,255,255,.14);color:#fff;font:700 1.05rem inherit;font-family:inherit;cursor:pointer", txt); b.type = "button"; b.setAttribute("aria-label", lab); b.onclick = fn; top.appendChild(b); return b; }
    tool("A+", T("बड़ा या छोटा करें", "Bigger or smaller", "বড় বা ছোট করুন"), function () { zoom = zoom >= 2 ? 1 : zoom + .5; if (doc) lay(); });
    var d = el("a", "min-width:44px;height:44px;border-radius:10px;background:#e9c878;color:#2c1810;font-weight:700;font-size:1.2rem;display:flex;align-items:center;justify-content:center;text-decoration:none", "⬇"); d.href = u.href; d.download = file(u); d.setAttribute("aria-label", T("डाउनलोड करें", "Download", "ডাউনলোড করুন")); top.appendChild(d);
    var x = tool("✕", T("बंद करें", "Close", "বন্ধ করুন"), function () { close(); });
    var body = el("div", "flex:1;overflow:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;padding:8px 0 30px"), list = el("div", "margin:0 auto"); body.appendChild(list); box.appendChild(top); box.appendChild(body); document.body.appendChild(box); document.documentElement.style.overflow = "hidden"; x.focus();
    function onpop() { back = true; close(); } function key(e) { if (e.key === "Escape") close(); }
    try { history.pushState({ jtpdf: 1 }, ""); } catch (e) { back = true; } window.addEventListener("popstate", onpop); document.addEventListener("keydown", key);
    function close() { if (dead) return; dead = true; window.removeEventListener("popstate", onpop); document.removeEventListener("keydown", key); window.removeEventListener("resize", rs); if (seen) seen.disconnect(); if (doc) doc.destroy(); box.remove(); box = null; document.documentElement.style.overflow = old; if (!back) try { history.back(); } catch (e) { /* */ } if (from && from.focus) try { from.focus({ preventScroll: true }); } catch (e) { /* */ } }
    function fail() { if (dead) return; n2.textContent = ""; list.textContent = ""; var p = el("div", "max-width:420px;margin:14vh auto 0;padding:0 20px;text-align:center;font-size:1.05rem;line-height:1.6"); p.appendChild(el("p", "", T("PDF यहाँ नहीं खुल सकी। इंटरनेट देखकर फिर कोशिश करें, या सीधे खोलें।", "The PDF could not be opened here. Check your internet and try again, or open the file directly.", "PDF এখানে খুলল না। ইন্টারনেট দেখে আবার চেষ্টা করুন, অথবা সরাসরি খুলুন।"))); var a = el("a", BTN + "background:#7a1f1f;color:#fff", T("PDF सीधे खोलें", "Open the file", "সরাসরি খুলুন")); a.href = u.href; a.setAttribute("data-plain", "1"); p.appendChild(a); list.appendChild(p); }
    function draw(w) {
      if (w._s === zoom || w._b || dead) return; w._b = true; var z = zoom;
      doc.getPage(w._n).then(function (p) {
        var cw = w.clientWidth, v0 = p.getViewport({ scale: 1 }), dpr = Math.min(window.devicePixelRatio || 1, 2), s = Math.min(cw * dpr / v0.width, 2400 / v0.width), v = p.getViewport({ scale: s }), c = document.createElement("canvas"); c.width = Math.floor(v.width); c.height = Math.floor(v.height); c.style.cssText = "width:100%;height:auto;display:block";
        w.style.aspectRatio = v0.width + " / " + v0.height; return p.render({ canvasContext: c.getContext("2d"), viewport: v }).promise.then(function () { if (dead) return; w.textContent = ""; w.appendChild(c); w._s = z; });
      }).catch(function () { /* the next scroll tries again */ }).then(function () { w._b = false; if (!dead && w._in && w._s !== zoom) draw(w); });
    }
    function lay() {
      var at = body.scrollTop / Math.max(1, body.scrollHeight), W = Math.min(body.clientWidth - 12, 860) * zoom; list.style.width = W + "px"; if (seen) seen.disconnect();
      seen = new IntersectionObserver(function (es) { es.forEach(function (e) { var w = e.target; w._in = e.isIntersecting; if (w._in) draw(w); else if (w._s) { w.textContent = ""; w._s = 0; } }); }, { root: body, rootMargin: "900px 0px" });
      [].forEach.call(list.children, function (w) { w._s = 0; seen.observe(w); }); body.scrollTop = at * body.scrollHeight;
    }
    var rt = 0; function rs() { clearTimeout(rt); rt = setTimeout(function () { if (doc && !dead) lay(); }, 250); } window.addEventListener("resize", rs);
    lib().then(function (P) { var g = P.getDocument({ url: u.href, isEvalSupported: false, disableAutoFetch: false }); g.onProgress = function (e) { if (e.total && !doc) n2.textContent = T("खुल रही है… ", "Opening… ", "খুলছে… ") + Math.min(100, Math.round(e.loaded / e.total * 100)) + "%"; }; return g.promise; })
      .then(function (q) {
        if (dead) { q.destroy(); return; } doc = q; return q.getPage(1).then(function (p) {
          var v = p.getViewport({ scale: 1 }), i, w; for (i = 1; i <= q.numPages; i++) { w = el("div", "width:100%;margin:0 auto 10px;background:#fff;box-shadow:0 1px 6px rgba(0,0,0,.2);aspect-ratio:" + v.width + " / " + v.height); w._n = i; list.appendChild(w); }
          var num = function () { var m = body.scrollTop + body.clientHeight * .4, k = 1; [].forEach.call(list.children, function (w) { if (w.offsetTop - body.offsetTop <= m) k = w._n; }); n2.textContent = T("पेज ", "Page ", "পৃষ্ঠা ") + k + " / " + q.numPages; }; body.addEventListener("scroll", num, { passive: true }); lay(); num();
        });
      }).catch(fail);
  }
  document.addEventListener("click", function (e) {
    if (e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey) return; var a = e.target.closest && e.target.closest("a[href]"); if (!a || a.hasAttribute("data-plain")) return; var u = ours(a); if (!u) return;
    var inside = box && box.contains(a), name = title(u, a);
    if (a.hasAttribute("download")) { ga("pdf_download", file(u)); if (inside) { if (INAPP) { e.preventDefault(); } var b0 = box; strip(u, name); if (bar && b0) { var rd = bar.querySelector("div button"); if (rd) rd.style.display = "none"; } } else if (INAPP) { strip(u, name); } else strip(u, name); return; }
    if (PHONE) { e.preventDefault(); open(u, name, a); }
  });
  window.JTPdf = { open: function (href, name) { open(new URL(href, location.href), name || "PDF"); } };
})();
