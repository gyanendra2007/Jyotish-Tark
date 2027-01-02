/* Jyotish Tark — looks at a palm photo full screen (hi, en, bn): two fingers or the wheel enlarge, one finger moves, a double tap enlarges one place;
   the lines and signs can be switched on and off. Drawn from the full photo, so that real detail appears. */
(function () {
  "use strict";
  var P = window.JTVP, T = P.T, C = { heart: "#D42A1F", head: "#1668B8", life: "#17803B", fate: "#A32BB0", sun: "#C77700" };
  var icon = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.500 15.500 21 21M10.500 7.700v5.600M7.700 10.500h5.600"/></svg>';
  var button = '<button type="button" class="jz-b">' + icon + "<span>" + T("बड़ा करके देखिए", "Look closer", "বড় করে দেখুন") + "</span></button>";
  function ap(I, p) { return [I[0][0] * p[0] + I[0][1] * p[1] + I[0][2], I[1][0] * p[0] + I[1][1] * p[1] + I[1][2]]; }
  // o: { cv: full photo, k: working size / full size, M: working picture -> frame, L: main lines, signs: [{ L }], at: creases to go to, name }
  function open(o) {
    var back = document.activeElement, I = o.M && window.JTLines ? window.JTLines.inv(o.M) : null, on = true, d = document.createElement("div"), cv, x, W, H, D = Math.min(2, window.devicePixelRatio || 1), z = 1, z0 = 1, ox = 0, oy = 0, pts = {}, last = null, tap = 0, raf = 0;
    d.className = "jz"; d.setAttribute("role", "dialog"); d.setAttribute("aria-modal", "true"); d.setAttribute("aria-label", T("हथेली बड़ी करके", "The palm enlarged", "তালু বড় করে")); d.setAttribute("data-nodark", "");
    d.innerHTML = '<canvas></canvas><p class="jz-t"></p><button type="button" class="jz-x" aria-label="' + T("बंद कीजिए", "Close", "বন্ধ করুন") + '">✕</button><div class="jz-c"><button type="button" data-z="out" aria-label="' + T("छोटा", "Smaller", "ছোট") + '">−</button><button type="button" data-z="in" aria-label="' + T("बड़ा", "Larger", "বড়") + '">+</button>' + (I ? '<button type="button" data-z="ink" aria-pressed="true">' + T("रेखाएँ", "Lines", "রেখা") + "</button>" : "") + "</div>";
    d.querySelector(".jz-t").textContent = o.name || T("दो उँगलियों से बड़ा कीजिए", "Use two fingers to enlarge", "দুই আঙুলে বড় করুন");
    document.body.appendChild(d); var ov = document.documentElement.style.overflow; document.documentElement.style.overflow = "hidden"; cv = d.querySelector("canvas"); x = cv.getContext("2d");
    function fit() { W = d.clientWidth; H = d.clientHeight; cv.width = W * D; cv.height = H * D; z0 = Math.min(W / o.cv.width, H / o.cv.height); }
    function hold() { z = Math.max(z0, Math.min(z0 * 14, z)); var w = o.cv.width * z, h = o.cv.height * z; ox = w <= W ? (W - w) / 2 : Math.max(W - w, Math.min(0, ox)); oy = h <= H ? (H - h) / 2 : Math.max(H - h, Math.min(0, oy)); }
    function line(L, c, w) { [["rgba(255,255,255,.75)", w + 3], [c, w]].forEach(function (s) { x.strokeStyle = s[0]; x.lineWidth = s[1]; x.beginPath(); L.forEach(function (p, i) { var q = ap(I, p); x[i ? "lineTo" : "moveTo"](q[0] / o.k * z + ox, q[1] / o.k * z + oy); }); x.stroke(); }); }
    function draw() { raf = 0; hold(); x.setTransform(D, 0, 0, D, 0, 0); x.fillStyle = "#1C100A"; x.fillRect(0, 0, W, H); x.imageSmoothingQuality = "high"; x.drawImage(o.cv, ox, oy, o.cv.width * z, o.cv.height * z); if (I && on) { x.lineCap = x.lineJoin = "round"; Object.keys(C).forEach(function (k) { if (o.L && o.L[k]) line(window.JTLines.spline(o.L[k]), C[k], 2.4); }); (o.signs || []).forEach(function (s) { s.L.forEach(function (l) { line(l, "#C2185B", 2); }); }); } }
    function paint() { if (!raf) raf = requestAnimationFrame(draw); }
    function zoom(f, cx, cy) { var n = Math.max(z0, Math.min(z0 * 14, z * f)); f = n / z; ox = cx - (cx - ox) * f; oy = cy - (cy - oy) * f; z = n; paint(); }
    fit(); z = z0; hold();
    if (o.at && I) { var q = []; o.at.forEach(function (l) { l.forEach(function (p) { var a = ap(I, p); q.push([a[0] / o.k, a[1] / o.k]); }); }); var xs = q.map(function (p) { return p[0]; }), ys = q.map(function (p) { return p[1]; }), a = Math.min.apply(null, xs), b = Math.max.apply(null, xs), c = Math.min.apply(null, ys), e = Math.max.apply(null, ys); z = Math.max(z0, Math.min(z0 * 9, W * 0.5 / Math.max(60, b - a), H * 0.4 / Math.max(60, e - c))); ox = W / 2 - (a + b) / 2 * z; oy = H / 2 - (c + e) / 2 * z; }
    draw();
    function two() { var k = Object.keys(pts); return k.length < 2 ? null : [pts[k[0]], pts[k[1]]]; }
    cv.addEventListener("pointerdown", function (e) { e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (x) { /* */ } pts[e.pointerId] = [e.clientX, e.clientY]; var t = two(), n = Date.now(); last = t ? [Math.hypot(t[0][0] - t[1][0], t[0][1] - t[1][1]), (t[0][0] + t[1][0]) / 2, (t[0][1] + t[1][1]) / 2] : [0, e.clientX, e.clientY]; if (!t && n - tap < 300) { zoom(z > z0 * 3 ? z0 / z : 2.6, e.clientX, e.clientY); tap = 0; } else tap = n; });
    cv.addEventListener("pointermove", function (e) { if (!pts[e.pointerId]) return; pts[e.pointerId] = [e.clientX, e.clientY]; var t = two(), m = t ? [Math.hypot(t[0][0] - t[1][0], t[0][1] - t[1][1]), (t[0][0] + t[1][0]) / 2, (t[0][1] + t[1][1]) / 2] : [0, e.clientX, e.clientY]; ox += m[1] - last[1]; oy += m[2] - last[2]; if (Math.hypot(m[1] - last[1], m[2] - last[2]) > 3) tap = 0; if (t && last[0]) zoom(m[0] / last[0], m[1], m[2]); last = m; paint(); });
    function up(e) { delete pts[e.pointerId]; var k = Object.keys(pts); if (k.length) last = [0, pts[k[0]][0], pts[k[0]][1]]; } cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);
    cv.addEventListener("wheel", function (e) { e.preventDefault(); zoom(Math.exp(-e.deltaY * 0.0016), e.clientX, e.clientY); }, { passive: false });
    function size() { fit(); paint(); } function key(e) { if (e.key === "Escape") shut(); else if (e.key === "+" || e.key === "=") zoom(1.5, W / 2, H / 2); else if (e.key === "-") zoom(1 / 1.5, W / 2, H / 2); else if (e.key === "Tab") { var b = d.querySelectorAll("button"), f = b[0], l = b[b.length - 1]; if (e.shiftKey && document.activeElement === f) { e.preventDefault(); l.focus(); } else if (!e.shiftKey && document.activeElement === l) { e.preventDefault(); f.focus(); } } }
    function shut() { window.removeEventListener("resize", size); document.removeEventListener("keydown", key); document.documentElement.style.overflow = ov; d.remove(); cv.width = 1; if (back && back.focus) back.focus({ preventScroll: true }); }
    window.addEventListener("resize", size); document.addEventListener("keydown", key);
    d.addEventListener("click", function (e) { var b = e.target.closest("button"); if (!b) return; if (b.className === "jz-x") shut(); else if (b.dataset.z === "ink") { on = !on; b.setAttribute("aria-pressed", on); paint(); } else zoom(b.dataset.z === "in" ? 1.6 : 1 / 1.6, W / 2, H / 2); });
    d.querySelector(".jz-x").focus({ preventScroll: true }); P.ga("palm_zoom");
  }
  function bind(host, o) { var b = host.querySelector(".jz-b"); if (b) b.addEventListener("click", function (e) { e.stopPropagation(); open(o); }); }
  window.JTZoom = { open: open, button: button, icon: icon, bind: bind };
})();
