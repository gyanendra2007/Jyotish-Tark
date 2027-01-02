/* Jyotish Tark — a small photo editor (hi, en, bn): turn, straighten, cut, light, contrast and clarity. Works on the phone; the original stays as it was. */
(function () {
  "use strict";
  var P = window.JTVP, T = P.T;
  function cvs(w, h) { var c = document.createElement("canvas"); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; }
  // turned by quarter turns and a small angle, without empty corners. s: target size of the longer side
  function turned(src, q, a, s) {
    var k = Math.min(1, s / Math.max(src.width, src.height)), w = src.width * k, h = src.height * k, W = q % 2 ? h : w, H = q % 2 ? w : h, r = Math.abs(a) * Math.PI / 180, z = Math.max(Math.cos(r) + H / W * Math.sin(r), Math.cos(r) + W / H * Math.sin(r)), c = cvs(W, H), x = c.getContext("2d"); x.imageSmoothingQuality = "high"; x.translate(W / 2, H / 2); x.rotate(a * Math.PI / 180); x.scale(z, z); x.rotate(q * Math.PI / 2); x.drawImage(src, -w / 2, -h / 2, w, h); return c;
  }
  // light and contrast by one curve; clarity: every spot is set a little further apart from the light around it
  function tone(c, o) {
    if (!o.light && !o.con && !o.cla) return c; var W = c.width, H = c.height, x = c.getContext("2d"), D = x.getImageData(0, 0, W, H), d = D.data, m = null, i, k = o.cla / 100 * 0.9; if (k) { var s = cvs(Math.max(4, W / (Math.max(W, H) / 48)), Math.max(4, H / (Math.max(W, H) / 48))), y = s.getContext("2d"); y.imageSmoothingQuality = "high"; y.drawImage(c, 0, 0, s.width, s.height); var b = cvs(W, H), z = b.getContext("2d"); z.imageSmoothingQuality = "high"; z.drawImage(s, 0, 0, W, H); m = z.getImageData(0, 0, W, H).data; }
    var L = new Float32Array(256), g = Math.pow(2, -o.light / 60), f = 1 + o.con / 110; for (i = 0; i < 256; i++) L[i] = Math.max(0, Math.min(255, (255 * Math.pow(i / 255, g) - 128) * f + 128));
    for (i = 0; i < d.length; i += 4) { var e = m ? k * (0.3 * (d[i] - m[i]) + 0.59 * (d[i + 1] - m[i + 1]) + 0.11 * (d[i + 2] - m[i + 2])) : 0; for (var j = 0; j < 3; j++) d[i + j] = L[Math.max(0, Math.min(255, Math.round(d[i + j] + e)))]; } x.putImageData(D, 0, 0); return c;
  }
  // the values that bring the middle of the photo to a good light
  function auto(c) { var s = cvs(60, 60), x = s.getContext("2d"); x.drawImage(c, c.width * 0.2, c.height * 0.2, c.width * 0.6, c.height * 0.6, 0, 0, 60, 60); var d = x.getImageData(0, 0, 60, 60).data, L = []; for (var i = 0; i < d.length; i += 4) L.push(0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2]); L.sort(function (a, b) { return a - b; }); var m = Math.max(8, Math.min(247, L[L.length >> 1])), r = L[Math.floor(L.length * 0.95)] - L[Math.floor(L.length * 0.05)], g = Math.log(150 / 255) / Math.log(m / 255); return { light: Math.max(-60, Math.min(60, Math.round(-60 * Math.log(g) / Math.LN2))), con: Math.max(0, Math.min(40, Math.round((120 - r) * 0.5))), cla: 35 }; }
  /* o: { cv: full photo, done(file) } */
  function open(o) {
    var back = document.activeElement, V = { q: 0, a: 0, light: 0, con: 0, cla: 0 }, R = [0, 0, 1, 1], d = document.createElement("div"), ov = document.documentElement.style.overflow, base = null, bk = "", raf = 0, drag = null, B = [0, 0, 1, 1];
    var S = [["a", T("सीधा कीजिए", "Straighten", "সোজা করুন"), -20, 20], ["light", T("रोशनी", "Light", "আলো"), -60, 60], ["con", T("कंट्रास्ट", "Contrast", "কনট্রাস্ট"), -40, 60], ["cla", T("रेखाएँ उभारिए", "Bring out lines", "রেখা ফোটান"), 0, 100]];
    d.className = "je"; d.setAttribute("role", "dialog"); d.setAttribute("aria-modal", "true"); d.setAttribute("aria-label", T("फ़ोटो सुधारिए", "Edit the photo", "ছবি ঠিক করুন")); d.setAttribute("data-nodark", "");
    d.innerHTML = '<div class="je-v"><canvas></canvas><div class="je-c">' + ["nw", "ne", "sw", "se"].map(function (k) { return '<i data-c="' + k + '"></i>'; }).join("") + '</div></div><div class="je-t"><div class="je-q"><button type="button" data-e="l" aria-label="' + T("बाईं ओर घुमाइए", "Turn left", "বাঁ দিকে ঘোরান") + '">↺</button><button type="button" data-e="r" aria-label="' + T("दाईं ओर घुमाइए", "Turn right", "ডান দিকে ঘোরান") + '">↻</button><button type="button" data-e="auto">' + T("अपने आप", "Auto", "নিজে থেকে") + '</button><button type="button" data-e="0">' + T("पहले जैसी", "Reset", "আগের মতো") + "</button></div>" + S.map(function (s) { return "<label><span>" + s[1] + '</span><input type="range" data-v="' + s[0] + '" min="' + s[2] + '" max="' + s[3] + '" value="0"></label>'; }).join("") + '<div class="je-g"><button type="button" data-e="x">' + T("रहने दीजिए", "Cancel", "থাক") + '</button><button type="button" data-e="ok">' + T("लगाइए", "Apply", "লাগান") + "</button></div></div>";
    document.body.appendChild(d); document.documentElement.style.overflow = "hidden"; var box = d.querySelector(".je-v"), cv = box.querySelector("canvas"), cr = d.querySelector(".je-c");
    function draw() {
      raf = 0; var k = V.q + "," + V.a; if (k !== bk) { base = turned(o.cv, V.q, V.a, 800); bk = k; } cv.width = base.width; cv.height = base.height; cv.getContext("2d").drawImage(base, 0, 0); tone(cv, V);
      var W = box.clientWidth - 24, H = box.clientHeight - 24, z = Math.min(W / cv.width, H / cv.height), w = cv.width * z, h = cv.height * z; B = [(box.clientWidth - w) / 2, (box.clientHeight - h) / 2, w, h]; cv.style.cssText = "left:" + B[0] + "px;top:" + B[1] + "px;width:" + w + "px;height:" + h + "px"; place();
    }
    function place() { cr.style.cssText = "left:" + (B[0] + R[0] * B[2]) + "px;top:" + (B[1] + R[1] * B[3]) + "px;width:" + (R[2] - R[0]) * B[2] + "px;height:" + (R[3] - R[1]) * B[3] + "px"; }
    function paint() { if (!raf) raf = requestAnimationFrame(draw); }
    function set(n) { Object.keys(n).forEach(function (k) { V[k] = n[k]; var i = d.querySelector('[data-v="' + k + '"]'); if (i) i.value = n[k]; }); paint(); }
    d.addEventListener("input", function (e) { var k = e.target.dataset.v; if (k) { V[k] = +e.target.value; paint(); } });
    cr.addEventListener("pointerdown", function (e) { e.preventDefault(); try { cr.setPointerCapture(e.pointerId); } catch (x) { /* */ } drag = { c: e.target.dataset.c || "", x: e.clientX, y: e.clientY, r: R.slice() }; });
    cr.addEventListener("pointermove", function (e) { if (!drag) return; var u = (e.clientX - drag.x) / B[2], v = (e.clientY - drag.y) / B[3], r = drag.r, c = drag.c, m = 0.25; if (!c) { u = Math.max(-r[0], Math.min(1 - r[2], u)); v = Math.max(-r[1], Math.min(1 - r[3], v)); R = [r[0] + u, r[1] + v, r[2] + u, r[3] + v]; } else { R = r.slice(); if (/w/.test(c)) R[0] = Math.max(0, Math.min(r[2] - m, r[0] + u)); if (/e/.test(c)) R[2] = Math.min(1, Math.max(r[0] + m, r[2] + u)); if (/n/.test(c)) R[1] = Math.max(0, Math.min(r[3] - m, r[1] + v)); if (/s/.test(c)) R[3] = Math.min(1, Math.max(r[1] + m, r[3] + v)); } place(); });
    function up() { drag = null; } cr.addEventListener("pointerup", up); cr.addEventListener("pointercancel", up);
    function shut() { window.removeEventListener("resize", paint); document.removeEventListener("keydown", key); document.documentElement.style.overflow = ov; d.remove(); if (back && back.isConnected) back.focus({ preventScroll: true }); }
    function key(e) { if (e.key === "Escape") shut(); else if (e.key === "Tab") { var b = d.querySelectorAll("button,input"), f = b[0], l = b[b.length - 1]; if (e.shiftKey && document.activeElement === f) { e.preventDefault(); l.focus(); } else if (!e.shiftKey && document.activeElement === l) { e.preventDefault(); f.focus(); } } }
    d.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return; var k = b.dataset.e; if (k === "x") shut(); else if (k === "0") { R = [0, 0, 1, 1]; set({ q: 0, a: 0, light: 0, con: 0, cla: 0 }); } else if (k === "auto") set(auto(base)); else if (k === "l" || k === "r") { var r = R; R = k === "r" ? [1 - r[3], r[0], 1 - r[1], r[2]] : [r[1], 1 - r[2], r[3], 1 - r[0]]; V.q = (V.q + (k === "r" ? 1 : 3)) % 4; paint(); }
      else if (k === "ok") { b.disabled = true; b.textContent = T("बन रही है…", "Working…", "হচ্ছে…"); setTimeout(function () { var t = turned(o.cv, V.q, V.a, 3000), w = (R[2] - R[0]) * t.width, h = (R[3] - R[1]) * t.height, c = cvs(w, h); c.getContext("2d").drawImage(t, -R[0] * t.width, -R[1] * t.height); tone(c, V); c.toBlob(function (f) { shut(); if (f) { P.ga("palm_edit"); o.done(f); } }, "image/jpeg", 0.95); }, 30); }
    });
    window.addEventListener("resize", paint); document.addEventListener("keydown", key); draw(); d.querySelector("button").focus({ preventScroll: true });
  }
  window.JTPhotoEdit = { open: open };
})();
