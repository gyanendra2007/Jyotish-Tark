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
  function lines(m, sel) {
    var used = []; return KEYS.map(function (k) { var p = m.L[k]; if (!p) return ""; var x = d(m.V, p), e = tag(m.V, k, p), c = LINE[k][0], w = LINE[k][1].length * 11.5 + 24, lx = Math.max(w / 2 + 4, Math.min(W - w / 2 - 4, e[0] + (e[0] > W / 2 ? 40 : -40))), ly = Math.max(20, Math.min(H - 14, e[1] + (k === "life" || k === "fate" ? 34 : -6))); while (used.some(function (u) { return Math.abs(u[1] - ly) < 36 && Math.abs(u[0] - lx) < 140; })) ly += 36; used.push([lx, ly]);
      return '<g opacity="' + (sel && sel !== k ? 0.45 : 1) + '"><path d="' + x + '" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="7" stroke-linecap="round"/><path d="' + x + '" fill="none" stroke="' + c + '" stroke-width="3.6" stroke-linecap="round"/><rect x="' + (lx - w / 2).toFixed(0) + '" y="' + (ly - 18).toFixed(0) + '" width="' + w + '" height="32" rx="16" fill="' + c + '"/><text x="' + lx.toFixed(0) + '" y="' + (ly + 5).toFixed(0) + '" text-anchor="middle" fill="#fff" font-size="21" font-weight="700" font-family="Noto Sans Devanagari,Noto Sans Bengali,system-ui,sans-serif">' + esc(LINE[k][1]) + "</text></g>"; }).join("");
  }
  function svg(m, sel, extra) { return '<svg xmlns="' + NS + '" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="' + esc(T("आपकी हथेली, रेखाओं के साथ", "Your palm with its lines", "আপনার তালু, রেখা সহ")) + '"><image href="' + esc(m.img) + '" width="' + W + '" height="' + H + '" preserveAspectRatio="none"/>' + lines(m, sel) + (extra || "") + "</svg>"; }
  // the photo turned upright and cut to the hand; the lines stay in the common frame
  function make(canvas, J, r) {
    var I = r.I, w = window.JTLines.ap(I, [0, 1]), m = window.JTLines.ap(I, [0, 0]), vx = w[0] - m[0], vy = w[1] - m[1], l = Math.hypot(vx, vy), k = 315 / l, c = vy / l, s = vx / l, ox = W / 2 + (r.hand === "left" ? 24 : -24), oy = 372;
    // rotate so that middle finger -> wrist points straight down
    var R = [k * c, -k * s, ox - k * (c * m[0] - s * m[1]), k * s, k * c, oy - k * (s * m[0] + c * m[1])];
    var o = document.createElement("canvas"); o.width = W; o.height = H; var x = o.getContext("2d"); x.fillStyle = "#EFE6D6"; x.fillRect(0, 0, W, H); x.imageSmoothingQuality = "high"; x.setTransform(R[0], R[3], R[1], R[4], R[2], R[5]); x.drawImage(canvas, 0, 0);
    var V = [0, 1].map(function (i) { var a = R[3 * i], b = R[3 * i + 1], t = R[3 * i + 2]; return [a * I[0][0] + b * I[1][0], a * I[0][1] + b * I[1][1], a * I[0][2] + b * I[1][2] + t]; }); V = V[0].concat(V[1]).map(function (v) { return Math.round(v * 100) / 100; });
    var L = {}, all = {}; KEYS.forEach(function (k) { var q = r.lines[k]; all[k] = spread(q.pts) < 0.2 ? PLAIN[k] : q.pts; L[k] = q.on ? q.pts : null; });
    return { img: o.toDataURL("image/jpeg", 0.78), R: R, src: canvas.hi || { cv: canvas, k: 1 }, V: V, L: L, all: all, hand: r.hand, H: r.lines.H, sharp: r.sharp };
  }
  function spread(p) { return Math.hypot(p[0][0] - p[p.length - 1][0], p[0][1] - p[p.length - 1][1]); }
  function pick(p) { var n = p.length; return n <= 5 ? p.slice() : [0, 1, 2, 3, 4].map(function (i) { return p[Math.round(i * (n - 1) / 4)]; }); }
  // the editor
  function edit(host, m, done) {
    var sel = "", h5 = null;
    host.innerHTML = '<h2 tabindex="-1">' + T("आपके हाथ की रेखाएँ", "The lines of your hand", "আপনার হাতের রেখা") + "</h2><p>" + T("रेखा का नाम दबाइए। कोई रेखा हटकर बनी हो तो उसके गोले को उँगली से सही जगह ले जाइए।", "Tap the name of a line. If a line sits wrong, drag its circles to the right place.", "রেখার নাম টিপুন। কোনো রেখা সরে গেলে তার গোল চিহ্ন আঙুল দিয়ে ঠিক জায়গায় নিন।") + '</p><div class="pm-pic"></div><div class="pm-keys" role="group"></div><div class="pm-act"></div><button type="button" class="kn-btn pm-ok">' + T("रेखाएँ सही हैं, आगे चलिए", "The lines are right, go on", "রেখা ঠিক আছে, এগোন") + "</button>";
    var pic = host.querySelector(".pm-pic"), keys = host.querySelector(".pm-keys"), act = host.querySelector(".pm-act");
    function dots() { if (!sel || !m.L[sel]) return ""; h5 = pick(m.L[sel]); return h5.map(function (p, i) { var q = at(m.V, p); return '<g class="pm-h" data-i="' + i + '" transform="translate(' + q[0].toFixed(1) + " " + q[1].toFixed(1) + ')"><circle r="34" fill="transparent"/><circle r="11" fill="#fff" stroke="' + LINE[sel][0] + '" stroke-width="4.5"/></g>'; }).join(""); }
    function draw() {
      pic.innerHTML = svg(m, sel, dots());
      keys.innerHTML = KEYS.map(function (k) { return '<button type="button" data-k="' + k + '" aria-pressed="' + (sel === k) + '" style="--c:' + LINE[k][0] + '"><i></i>' + esc(LINE[k][1]) + "<small>" + (m.L[k] ? "" : T("नहीं दिखी", "not seen", "দেখা যায়নি")) + "</small></button>"; }).join("");
      act.innerHTML = sel ? '<button type="button" class="kn-lk">' + (m.L[sel] ? T("यह रेखा मेरे हाथ में नहीं है", "My hand does not have this line", "এই রেখা আমার হাতে নেই") : T("यह रेखा मेरे हाथ में है, जोड़िए", "My hand has this line, add it", "এই রেখা আমার হাতে আছে, যোগ করুন")) + "</button>" : ""; act.hidden = !sel;
    }
    draw();
    keys.addEventListener("click", function (e) { var b = e.target.closest("button"); if (!b) return; sel = sel === b.dataset.k ? "" : b.dataset.k; draw(); });
    act.addEventListener("click", function (e) { if (!e.target.closest("button")) return; if (m.L[sel]) { m.all[sel] = m.L[sel]; m.L[sel] = null; } else m.L[sel] = m.all[sel]; draw(); });
    var drag = null, inv = function (x, y) { var V = m.V, q = V[0] * V[4] - V[1] * V[3]; x -= V[2]; y -= V[5]; return [(V[4] * x - V[1] * y) / q, (V[0] * y - V[3] * x) / q]; };
    pic.addEventListener("pointerdown", function (e) { var g = e.target.closest && e.target.closest(".pm-h"); if (!g) return; e.preventDefault(); drag = { i: +g.dataset.i, id: e.pointerId, g: g }; try { pic.setPointerCapture(e.pointerId); } catch (x) { /* */ } });
    pic.addEventListener("pointermove", function (e) { if (!drag || e.pointerId !== drag.id) return; var b = pic.firstChild.getBoundingClientRect(), x = Math.max(0, Math.min(W, (e.clientX - b.left) * W / b.width)), y = Math.max(0, Math.min(H, (e.clientY - b.top) * H / b.height)); drag.p = inv(x, y); drag.g.setAttribute("transform", "translate(" + x.toFixed(1) + " " + y.toFixed(1) + ")"); var q = h5.slice(); q[drag.i] = drag.p; var ps = pic.querySelectorAll("path"), z = KEYS.filter(function (k) { return m.L[k]; }).indexOf(sel), s = d(m.V, q); if (ps[2 * z]) { ps[2 * z].setAttribute("d", s); ps[2 * z + 1].setAttribute("d", s); } });
    function up() { if (!drag) return; var g = drag; drag = null; if (!g.p) return; h5[g.i] = g.p; if (m.H) { try { h5 = window.JTLines.snap(m.H, h5); } catch (e) { /* as drawn */ } } m.L[sel] = h5.map(function (p) { return p.map(function (v) { return Math.round(v * 1000) / 1000; }); }); m.touched = 1; draw(); }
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
  function save(m) { P.ls("jt-palm-pic", JSON.stringify({ k: key(m), img: m.img })); }
  function key(m) { return JSON.stringify([m.V, m.L && m.L.life, m.L && m.L.heart]).length + ":" + m.V.join(","); }
  function saved(g) { try { var j = JSON.parse(P.ls("jt-palm-pic") || "null"); return j && j.k === key({ V: g.V, L: g.L }) ? j.img : ""; } catch (e) { return ""; } }
  window.JTPalmMap = { LINE: LINE, make: make, edit: edit, three: three, svg: svg, save: save, saved: saved };
})();
