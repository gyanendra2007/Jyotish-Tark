/* Jyotish Tark — the visitor's own palm photo with the lines on it (hi, en, bn): found by palm-lines.js, corrected by the visitor with a finger.
   Also draws the same picture for the report: JTPalmMap.svg(map). map = { img, V: frame -> picture, L: { heart: points | null, ... } } */
(function () {
  "use strict";
  var P = window.JTVP, T = P.T, esc = P.esc, W = 640, H = 760, NS = "http://www.w3.org/2000/svg";
  var LINE = { heart: ["#D42A1F", T("हृदय रेखा", "Heart line", "হৃদয় রেখা")], head: ["#1668B8", T("मस्तक रेखा", "Head line", "মস্তক রেখা")], life: ["#17803B", T("जीवन रेखा", "Life line", "জীবন রেখা")], fate: ["#A32BB0", T("भाग्य रेखा", "Fate line", "ভাগ্য রেখা")], sun: ["#C77700", T("सूर्य रेखा", "Sun line", "সূর্য রেখা")] }, KEYS = Object.keys(LINE);
  var PLAIN = { heart: [[0.5, 0.36], [0.33, 0.3], [0.2, 0.24], [0.08, 0.15], [-0.05, 0.06]], head: [[-0.34, 0.155], [-0.2, 0.17], [-0.05, 0.23], [0.09, 0.33], [0.2, 0.47]], life: [[-0.34, 0.15], [-0.16, 0.22], [-0.05, 0.42], [0, 0.66], [-0.02, 0.88]], fate: [[0.05, 0.9], [0.04, 0.7], [0.02, 0.45], [0, 0.25], [0, 0.1]], sun: [[0.19, 0.6], [0.19, 0.45], [0.18, 0.3], [0.17, 0.2], [0.17, 0.13]] };
  function at(V, p) { return [V[0] * p[0] + V[1] * p[1] + V[2], V[3] * p[0] + V[4] * p[1] + V[5]]; }
  function d(V, pts) { var q = pts.map(function (p) { return at(V, p); }), s = "M" + q[0].map(Math.round).join(" "); for (var i = 0; i < q.length - 1; i++) { var a = q[i - 1] || q[i], b = q[i], c = q[i + 1], e = q[i + 2] || c; s += "C" + [b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6, c[0], c[1]].map(function (v) { return Math.round(v * 10) / 10; }).join(" "); } return s; }
  function tag(V, k, pts) { var q = pts.map(function (p) { return at(V, p); }), e = k === "heart" ? q[0] : k === "head" ? q[q.length - 1] : k === "life" ? q.reduce(function (a, b) { return b[1] > a[1] ? b : a; }) : k === "fate" ? q.reduce(function (a, b) { return b[1] > a[1] ? b : a; }) : q.reduce(function (a, b) { return b[1] < a[1] ? b : a; }); return e; }
  // the nearest free height for a name: first further down, then further up, never outside the picture; a fixed number of tries, so it always ends
  function clear(used, x, y, w, h, lo, hi) {
    for (var i = 0; i <= 90; i++) { var v = y + 6 * (i < 46 ? i : 45 - i); if (i && (v < lo || v > hi)) continue; if (!used.some(function (u) { return Math.abs(u[1] - v) < h + 2 && Math.abs(u[0] - x) < (u[2] + w) / 2 + 2; })) return v; } return y;
  }
  function lines(m, sel, view) {
    var used = [], B = view || box(m), z = B[2] / W, lo = B[0], hi = B[0] + B[2]; return KEYS.map(function (k) { var p = m.L[k]; if (!p || (sel && sel !== k && view)) return ""; var x = d(m.V, p), c = LINE[k][0], g = '<g><path d="' + x + '" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="' + (6 * z).toFixed(1) + '" stroke-linecap="round" stroke-linejoin="round"/><path d="' + x + '" fill="none" stroke="' + c + '" stroke-width="' + (3.2 * z).toFixed(1) + '" stroke-linecap="round" stroke-linejoin="round"/>'; if (view) return g + "</g>";
      // the name stands beside the end of its line, never on it
      var e = tag(m.V, k, p), w = (LINE[k][1].length * 10 + 20) * Math.max(0.8, z), h = 28 * Math.max(0.8, z), left = at(m.V, [0.5, 0.3])[0] < at(m.V, [-0.3, 0.3])[0], up = k === "life" || k === "fate" || k === "sun", lx = up ? e[0] : e[0] + (left ? -1 : 1) * (w / 2 + 7), ly = up ? e[1] + (k === "sun" ? -h : h) : e[1]; lx = Math.max(lo + w / 2 + 3, Math.min(hi - w / 2 - 3, lx)); ly = Math.max(B[1] + h, Math.min(B[1] + B[3] - h / 2 - 3, ly)); ly = clear(used, lx, ly, w, h, B[1] + h, B[1] + B[3] - h / 2 - 3); used.push([lx, ly, w]);
      return g + '<rect x="' + (lx - w / 2).toFixed(1) + '" y="' + (ly - h / 2).toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + h.toFixed(1) + '" rx="' + (h / 2).toFixed(1) + '" fill="' + c + '"/><text x="' + lx.toFixed(1) + '" y="' + (ly + h * 0.22).toFixed(1) + '" text-anchor="middle" fill="#fff" font-size="' + (h * 0.66).toFixed(1) + '" font-weight="700" font-family="Noto Sans Devanagari,Noto Sans Bengali,system-ui,sans-serif">' + esc(LINE[k][1]) + "</text></g>"; }).join("");
  }
  function box(m) { return m.V.length > 9 ? m.V.slice(6, 10) : [0, 0, W, H]; }
  function svg(m, sel, extra, view) { return '<svg xmlns="' + NS + '" viewBox="' + (view || box(m)).join(" ") + '" role="img" aria-label="' + esc(T("आपकी हथेली, रेखाओं के साथ", "Your palm with its lines", "আপনার তালু, রেখা সহ")) + '"><image href="' + esc(m.img) + '" width="' + W + '" height="' + H + '" preserveAspectRatio="none"/>' + (sel === "none" ? "" : lines(m, sel, view)) + (extra || "") + "</svg>"; }
  // the photo turned upright and cut to the hand; the lines stay in the common frame
  // later: the JPEGs are made in the background and a promise comes back
  function make(canvas, J, r, later) {
    var I = r.I, w = window.JTLines.ap(I, [0, 1]), m = window.JTLines.ap(I, [0, 0]), vx = w[0] - m[0], vy = w[1] - m[1], l = Math.hypot(vx, vy), k = 315 / l, c = vy / l, s = vx / l, ox = W / 2 + (r.hand === "left" ? 24 : -24), oy = 372;
    // rotate so that middle finger -> wrist points straight down
    var R = [k * c, -k * s, ox - k * (c * m[0] - s * m[1]), k * s, k * c, oy - k * (s * m[0] + c * m[1])];
    // drawn from the full photo, large enough to stay sharp when enlarged; outside the photo its own colours run on softly
    var src = canvas.hi || { cv: canvas, k: 1 }, dot = document.createElement("canvas"); dot.width = 9; dot.height = 12; var dx = dot.getContext("2d"); dx.imageSmoothingQuality = "high"; dx.drawImage(canvas, 0, 0, 9, 12);
    var draw = function (Z) { var o = document.createElement("canvas"); o.width = W * Z; o.height = H * Z; var x = o.getContext("2d"); x.fillStyle = "#EFE6D6"; x.fillRect(0, 0, o.width, o.height); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = "high"; x.setTransform(R[0] * Z, R[3] * Z, R[1] * Z, R[4] * Z, R[2] * Z, R[5] * Z); x.globalAlpha = 0.55; x.drawImage(dot, -0.45 * canvas.width, -0.45 * canvas.height, 1.9 * canvas.width, 1.9 * canvas.height); x.globalAlpha = 1; x.drawImage(src.cv, 0, 0, canvas.width, canvas.height); return o; };
    // the part of the frame that the photo fills: a hand close to the camera leaves no empty border
    var cs = [[0, 0], [canvas.width, 0], [canvas.width, canvas.height], [0, canvas.height]].map(function (p) { return at(R, p); }), xs = cs.map(function (p) { return p[0]; }).sort(function (a, b) { return a - b; }), ys = cs.map(function (p) { return p[1]; }).sort(function (a, b) { return a - b; });
    var bx = Math.round(Math.max(0, (xs[0] + xs[1]) / 2)), by = Math.round(Math.max(0, (ys[0] + ys[1]) / 2)), B = [bx, by, Math.round(Math.min(W, (xs[2] + xs[3]) / 2)) - bx, Math.round(Math.min(H, (ys[2] + ys[3]) / 2)) - by]; if (B[2] < 300 || B[3] < 340) B = [0, 0, W, H];
    var V = [0, 1].map(function (i) { var a = R[3 * i], b = R[3 * i + 1], t = R[3 * i + 2]; return [a * I[0][0] + b * I[1][0], a * I[0][1] + b * I[1][1], a * I[0][2] + b * I[1][2] + t]; }); V = V[0].concat(V[1]).map(function (v) { return Math.round(v * 100) / 100; }).concat(B);
    var L = {}, all = {}; KEYS.forEach(function (k) { var q = r.lines[k]; all[k] = spread(q.pts) < 0.2 ? PLAIN[k] : q.pts; L[k] = q.on ? q.pts : null; });
    // a smaller copy for the report and the server: as large as the limits allow
    var SZ = [[2.3, 0.86], [2, 0.82], [1.7, 0.82], [1.6, 0.74], [1.4, 0.72], [1.2, 0.68], [1, 0.66]], o = { img: "", small: "", R: R, src: src, M: r.M, V: V, L: L, all: all, hand: r.hand, H: r.lines.H, sharp: r.sharp };
    if (!later) { o.img = draw(2.5).toDataURL("image/jpeg", 0.9); SZ.some(function (q) { o.small = draw(q[0]).toDataURL("image/jpeg", q[1]); return o.small.length < 345000; }); return o; }
    var jpg = function (q) { return new Promise(function (ok, no) { draw(q[0]).toBlob(function (b) { if (!b) return no(new Error("image")); var f = new FileReader(); f.onload = function () { ok(f.result); }; f.onerror = no; f.readAsDataURL(b); }, "image/jpeg", q[1]); }); };
    var next = function (i) { return jpg(SZ[i]).then(function (s) { o.small = s; return s.length < 345000 || i === SZ.length - 1 ? o : next(i + 1); }); };
    return jpg([2.5, 0.9]).then(function (s) { o.img = s; return next(0); });
  }
  function spread(p) { return Math.hypot(p[0][0] - p[p.length - 1][0], p[0][1] - p[p.length - 1][1]); }
  function pick(p) { var n = p.length; return n <= 5 ? p.slice() : [0, 1, 2, 3, 4].map(function (i) { return p[Math.round(i * (n - 1) / 4)]; }); }
  // the editor
  function edit(host, m, done) {
    var sel = "", h5 = null, bare = false, B0 = box(m), n = KEYS.filter(function (k) { return m.L[k]; }).length, num = function (v) { return P.BN ? String(v).replace(/\d/g, function (d) { return "০১২৩৪৫৬৭৮৯"[d]; }) : v; };
    host.innerHTML = '<h2 tabindex="-1">' + T("आपके हाथ में " + n + " मुख्य रेखाएँ दिखीं", n + " main lines found in your hand", "আপনার হাতে " + num(n) + "টি প্রধান রেখা দেখা গেছে") + "</h2><p>" + T("रेखा का नाम दबाइए, वह बड़ी होकर दिखेगी।", "Tap the name of a line to see it enlarged.", "রেখার নাম টিপুন, সেটি বড় হয়ে দেখাবে।") + '</p><div class="pm-keys" role="group"></div><div data-nodark class="pm-pic"></div><div class="pm-act"></div><button type="button" class="kn-btn pm-ok">' + T("रेखाएँ सही हैं, अर्थ बताइए", "The lines are right, tell me their meaning", "রেখা ঠিক আছে, অর্থ বলুন") + "</button>";
    var pic = host.querySelector(".pm-pic"), keys = host.querySelector(".pm-keys"), act = host.querySelector(".pm-act");
    // the part of the photo around one line, in the shape of the whole picture
    function view() { var q = (m.L[sel] || m.all[sel]).map(function (p) { return at(m.V, p); }), x = q.map(function (p) { return p[0]; }), y = q.map(function (p) { return p[1]; }), x0 = Math.min.apply(null, x) - 34, x1 = Math.max.apply(null, x) + 34, y0 = Math.min.apply(null, y) - 34, y1 = Math.max.apply(null, y) + 34, w = Math.min(B0[2], Math.max(x1 - x0, (y1 - y0) * B0[2] / B0[3], 230)), h = w * B0[3] / B0[2], cx = (x0 + x1) / 2, cy = (y0 + y1) / 2; return [Math.max(B0[0], Math.min(B0[0] + B0[2] - w, cx - w / 2)), Math.max(B0[1], Math.min(B0[1] + B0[3] - h, cy - h / 2)), w, h].map(function (v) { return Math.round(v * 10) / 10; }); }
    var vw = B0;
    function dots() { if (!sel || !m.L[sel] || bare) return ""; var z = vw[2] / W; h5 = pick(m.L[sel]); return h5.map(function (p, i) { var q = at(m.V, p); return '<g class="pm-h" data-i="' + i + '" transform="translate(' + q[0].toFixed(1) + " " + q[1].toFixed(1) + ')"><circle r="' + (38 * z).toFixed(1) + '" fill="transparent"/><circle r="' + (10 * z).toFixed(1) + '" fill="#fff" stroke="' + LINE[sel][0] + '" stroke-width="' + (4 * z).toFixed(1) + '"/></g>'; }).join(""); }
    function draw(same) {
      if (!same) vw = sel ? view() : B0; pic.innerHTML = svg(m, bare ? "none" : sel, dots(), sel ? vw : null) + '<button type="button" class="pm-eye" aria-pressed="' + bare + '">' + (bare ? T("रेखाएँ दिखाइए", "Show the lines", "রেখা দেখান") : T("सिर्फ़ फ़ोटो", "Photo only", "শুধু ছবি")) + "</button>" + (window.JTZoom && m.src ? window.JTZoom.button : "");
      keys.innerHTML = '<button type="button" data-k="" aria-pressed="' + !sel + '" style="--c:#7A1F1F">' + T("पूरा हाथ", "Whole hand", "পুরো হাত") + "</button>" + KEYS.map(function (k) { return '<button type="button" data-k="' + k + '" aria-pressed="' + (sel === k) + '" class="' + (m.L[k] ? "" : "no") + '" style="--c:' + LINE[k][0] + '"><i></i>' + esc(LINE[k][1]) + "<small>" + (m.L[k] ? "" : T("नहीं दिखी", "not seen", "দেখা যায়নি")) + "</small></button>"; }).join("");
      act.innerHTML = sel ? (m.L[sel] ? '<p class="kn-n">' + T("रेखा हटकर बनी हो तो सफ़ेद गोले को उँगली से सही जगह ले जाइए।", "If the line sits wrong, drag a white circle to the right place.", "রেখা সরে গেলে সাদা গোল চিহ্ন আঙুল দিয়ে ঠিক জায়গায় নিন।") + "</p>" : "") + '<button type="button" class="kn-lk">' + (m.L[sel] ? T("यह रेखा मेरे हाथ में नहीं है", "My hand does not have this line", "এই রেখা আমার হাতে নেই") : T("यह रेखा मेरे हाथ में है, जोड़िए", "My hand has this line, add it", "এই রেখা আমার হাতে আছে, যোগ করুন")) + "</button>" : ""; act.hidden = !sel;
    }
    pic.addEventListener("click", function (e) { if (e.target.closest(".jz-b") && m.src) { window.JTZoom.open({ cv: m.src.cv, k: m.src.k, M: m.M, L: m.L, signs: [] }); return; } if (e.target.closest(".pm-eye")) { bare = !bare; draw(1); } });
    draw();
    keys.addEventListener("click", function (e) { var b = e.target.closest("button"); if (!b) return; sel = sel === b.dataset.k ? "" : b.dataset.k; bare = false; draw(); });
    act.addEventListener("click", function (e) { if (!e.target.closest("button")) return; if (m.L[sel]) { m.all[sel] = m.L[sel]; m.L[sel] = null; } else m.L[sel] = m.all[sel]; draw(); });
    var drag = null, inv = function (x, y) { var V = m.V, q = V[0] * V[4] - V[1] * V[3]; x -= V[2]; y -= V[5]; return [(V[4] * x - V[1] * y) / q, (V[0] * y - V[3] * x) / q]; };
    pic.addEventListener("pointerdown", function (e) { var g = e.target.closest && e.target.closest(".pm-h"); if (!g) return; e.preventDefault(); drag = { i: +g.dataset.i, id: e.pointerId, g: g }; try { pic.setPointerCapture(e.pointerId); } catch (x) { /* */ } });
    pic.addEventListener("pointermove", function (e) { if (!drag || e.pointerId !== drag.id) return; var b = pic.firstChild.getBoundingClientRect(), x = vw[0] + Math.max(0, Math.min(1, (e.clientX - b.left) / b.width)) * vw[2], y = vw[1] + Math.max(0, Math.min(1, (e.clientY - b.top) / b.height)) * vw[3]; drag.p = inv(x, y); drag.g.setAttribute("transform", "translate(" + x.toFixed(1) + " " + y.toFixed(1) + ")"); var q = h5.slice(); q[drag.i] = drag.p; var ps = pic.querySelectorAll("path"), s = d(m.V, q); [0, 1].forEach(function (z) { if (ps[z]) ps[z].setAttribute("d", s); }); });
    function up() { if (!drag) return; var g = drag; drag = null; if (!g.p) return; h5[g.i] = g.p; if (m.H) { try { h5 = window.JTLines.snap(m.H, h5); } catch (e) { /* as drawn */ } } m.L[sel] = h5.map(function (p) { return p.map(function (v) { return Math.round(v * 1000) / 1000; }); }); m.touched = 1; draw(1); }
    pic.addEventListener("pointerup", up); pic.addEventListener("pointercancel", up);
    host.querySelector(".pm-ok").addEventListener("click", function () { done(m); });
  }
  // three points by hand, when the joints could not be found
  function three(host, canvas, done) {
    var ask = [T("कलाई के बीच में दबाइए, जहाँ हथेली शुरू होती है", "Tap the middle of the wrist, where the palm begins", "কবজির মাঝখানে টিপুন, যেখানে তালু শুরু"), T("अब तर्जनी की जड़ दबाइए", "Now tap the base of the index finger", "এবার তর্জনীর গোড়ায় টিপুন"), T("अब छोटी उँगली की जड़ दबाइए", "Now tap the base of the little finger", "এবার কনিষ্ঠার গোড়ায় টিপুন")], p = [];
    host.innerHTML = '<h2 tabindex="-1">' + T("हाथ की जगह बताइए", "Show where the hand is", "হাতের জায়গা দেখান") + '</h2><p class="pm-q" aria-live="polite"></p><div class="pm-pic pm-tap"></div>'; var q = host.querySelector(".pm-q"), b = host.querySelector(".pm-pic"); canvas.style.cssText = "display:block;width:100%;height:auto"; b.appendChild(canvas); q.textContent = "1/3: " + ask[0];
    canvas.addEventListener("click", function (e) { var r = canvas.getBoundingClientRect(); p.push([(e.clientX - r.left) * canvas.width / r.width, (e.clientY - r.top) * canvas.height / r.height]); var i = document.createElement("i"); i.style.left = (e.clientX - r.left) + "px"; i.style.top = (e.clientY - r.top) + "px"; b.appendChild(i); if (p.length < 3) q.textContent = (p.length + 1) + "/3: " + ask[p.length]; else done(p); });
  }
  // the picture stays on this device, for the report bought later
  function save(m) { P.ls("jt-palm-pic", JSON.stringify({ k: key(m), img: m.small || m.img })); }
  function key(m) { return m.V.join(","); }
  function saved(g) { try { var j = JSON.parse(P.ls("jt-palm-pic") || "null"); return j && String(j.k).replace(/^\d+:/, "") === key({ V: g.V, L: g.L }) ? j.img : ""; } catch (e) { return ""; } }
  window.JTPalmMap = { LINE: LINE, make: make, edit: edit, three: three, svg: svg, save: save, saved: saved };
})();
