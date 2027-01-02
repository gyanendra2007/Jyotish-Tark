/* Jyotish Tark — a small neural network that tells which crease is which line of the palm (heart, head, life, fate, sun) and where it really ends.
   Own work: 236 thousand weights, trained only on invented palms drawn by a program, never on anybody's photo. It runs on the visitor's device, in the
   background thread; nothing is sent. In: the palm in the common frame of palm-lines.js, 192 x 208. Out: for each line a map of 96 x 104.
   Without this file palm-lines.js works as before (fixed courses). */
(function () {
  "use strict";
  var W = 192, H = 208, LAY = null, WT = "@@";
  var NAMES = ["heart", "head", "life", "fate", "sun"], MIN = { heart: 0.3, head: 0.22, life: 0.28, fate: 0.17, sun: 0.11 }, K2 = W / 1.12 / 2, GAPS = { heart: 6, head: 5, life: 13, fate: 6, sun: 5 };
  function load() {
    var s = atob(WT), u = new Uint8Array(s.length), i, o = 0, L = []; for (i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); WT = ""; var v = new DataView(u.buffer), n = u[o++];
    for (var l = 0; l < n; l++) { var a = u[o], b = u[o + 1], k = u[o + 2], st = u[o + 3], m = a * k * k; o += 4; var q = { a: a, b: b, k: k, s: st, w: new Float32Array(b * m), c: new Float32Array(b) }; for (i = 0; i < b; i++) { var z = v.getFloat32(o, true); q.c[i] = v.getFloat32(o + 4, true); o += 8; for (var j = 0; j < m; j++) q.w[i * m + j] = (u[o + j] << 24 >> 24) * z; o += m; } L.push(q); } return L;
  }
  // one layer: channels one after the other; the edge is filled with nothing, as in training
  function conv(x, w, h, q, last) {
    var W2 = Math.ceil(w / q.s), H2 = Math.ceil(h / q.s), r = q.k >> 1, pw = w + 2 * r, P = new Float32Array(q.a * pw * (h + 2 * r)), ps = pw * (h + 2 * r), o = new Float32Array(q.b * W2 * H2), c, d, y, i, n = W2 * H2, k2 = q.k * q.k;
    for (c = 0; c < q.a; c++) for (y = 0; y < h; y++) P.set(x.subarray((c * h + y) * w, (c * h + y + 1) * w), c * ps + (y + r) * pw + r);
    for (d = 0; d < q.b; d++) {
      var O = o.subarray(d * n, d * n + n); for (i = 0; i < n; i++) O[i] = q.c[d];
      for (c = 0; c < q.a; c++) { var t = (d * q.a + c) * k2, b = c * ps, g = q.w;
        if (q.k === 3) { var w0 = g[t], w1 = g[t + 1], w2 = g[t + 2], w3 = g[t + 3], w4 = g[t + 4], w5 = g[t + 5], w6 = g[t + 6], w7 = g[t + 7], w8 = g[t + 8]; for (y = 0; y < H2; y++) { var p0 = b + y * q.s * pw, p1 = p0 + pw, p2 = p1 + pw, e = y * W2, f = e + W2, s = q.s; for (; e < f; e++, p0 += s, p1 += s, p2 += s) O[e] += w0 * P[p0] + w1 * P[p0 + 1] + w2 * P[p0 + 2] + w3 * P[p1] + w4 * P[p1 + 1] + w5 * P[p1 + 2] + w6 * P[p2] + w7 * P[p2 + 1] + w8 * P[p2 + 2]; } }
        else for (i = 0; i < k2; i++) { var wt = g[t + i], iy = (i / q.k) | 0, ix = i % q.k; for (y = 0; y < H2; y++) { var z = b + (y * q.s + iy) * pw + ix, j = y * W2, l = j + W2; for (; j < l; j++, z += q.s) O[j] += wt * P[z]; } }
      }
      if (!last) for (i = 0; i < n; i++) if (O[i] < 0) O[i] = 0;
    }
    return { x: o, w: W2, h: H2, c: q.b };
  }
  function join(a, b) { // a, half the size, is doubled and laid under b
    var o = new Float32Array((a.c + b.c) * b.w * b.h), i = 0, c, x, y; for (c = 0; c < a.c; c++) for (y = 0; y < b.h; y++) { var s = (c * a.h + (y >> 1)) * a.w; for (x = 0; x < b.w; x++) o[i++] = a.x[s + (x >> 1)]; } o.set(b.x, i); return { x: o, w: b.w, h: b.h, c: a.c + b.c };
  }
  function blur(a, sg) { // replicated edges, like the training pictures
    var r = Math.max(1, Math.round(sg * 4)), k = [], s = 0, i, x, y, q, t = new Float32Array(W * H), o = new Float32Array(W * H); for (i = -r; i <= r; i++) { q = Math.exp(-i * i / (2 * sg * sg)); k.push(q); s += q; }
    for (y = 0; y < H; y++) for (x = 0; x < W; x++) { q = 0; for (i = -r; i <= r; i++) { var u = x + i; q += a[y * W + (u < 0 ? 0 : u >= W ? W - 1 : u)] * k[i + r]; } t[y * W + x] = q / s; }
    for (y = 0; y < H; y++) for (x = 0; x < W; x++) { q = 0; for (i = -r; i <= r; i++) { var v = y + i; q += t[(v < 0 ? 0 : v >= H ? H - 1 : v) * W + x] * k[i + r]; } o[y * W + x] = q / s; } return o;
  }
  // rgba: w wide, the frame from x = -0.5 to 0.62. Gives five maps of 0..1
  function maps(rgba, w) {
    if (!LAY) LAY = load(); var h = rgba.length / 4 / w, z = w / W, g = new Float32Array(W * H), x, y, i, j, X = new Float32Array(3 * W * H), n = W * H;
    for (y = 0; y < H; y++) { var y0 = Math.min(h - 1, y * z), y1 = Math.min(h, (y + 1) * z); if (y1 - y0 < 1) y1 = Math.min(h, y0 + 1); for (x = 0; x < W; x++) { var s = 0, t = 0, x0 = x * z, x1 = (x + 1) * z; for (j = Math.floor(y0); j < y1; j++) { var fy = Math.min(j + 1, y1) - Math.max(j, y0); if (fy <= 0) continue; for (i = Math.floor(x0); i < x1 && i < w; i++) { var f = fy * (Math.min(i + 1, x1) - Math.max(i, x0)), q = 4 * (j * w + i); if (f <= 0) continue; s += f * (0.15 * rgba[q] + 0.6 * rgba[q + 1] + 0.25 * rgba[q + 2]); t += f; } } g[y * W + x] = t ? s / t : g[Math.max(0, y - 1) * W + x]; } }
    var m = blur(g, 6), e = new Float32Array(n); for (i = 0; i < n; i++) { m[i] = g[i] - m[i]; e[i] = m[i] * m[i]; } e = blur(e, 15); for (i = 0; i < n; i++) { X[i] = Math.max(-4, Math.min(4, m[i] / (Math.sqrt(Math.max(0, e[i])) + 2.5))) / 2; X[n + i] = (i % W) / (W - 1) * 2 - 1; X[2 * n + i] = Math.floor(i / W) / (H - 1) * 2 - 1; }
    var at = 0, go = function (a, k, l) { for (; k--;) a = conv(a.x, a.w, a.h, LAY[at++], l); return a; }, a = go({ x: X, w: W, h: H, c: 3 }, 2), b = go(a, 2), c = go(b, 2), d = go(c, 3), u = go(join(d, c), 1); u = go(join(u, b), 1); u = go(join(u, a), 1); u = go(u, 1, 1);
    var o = [], N = u.w * u.h; for (i = 0; i < 5; i++) { var p = new Float32Array(N); for (j = 0; j < N; j++) p[j] = 1 / (1 + Math.exp(-u.x[i * N + j])); o.push(p); } return { m: o, w: u.w, h: u.h };
  }
  // the longest way along the bright cells of a map; a short dark stretch (a break in the line) may be crossed
  function way(p, w, h, k, GAP) {
    if (GAP == null) GAP = GAPS[k]; var ON = 0.34, n = w * h, i, best = -1, mass = 0, lab = new Int16Array(n), id = 0, size = [0];
    for (i = 0; i < n; i++) if (p[i] > ON && !lab[i]) { var st = [i], s = 0, c = 0; lab[i] = ++id; while (st.length) { var q = st.pop(), x = q % w, y = (q / w) | 0; s += p[q]; c++; for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) { var X = x + dx, Y = y + dy, t = Y * w + X; if (X >= 0 && Y >= 0 && X < w && Y < h && p[t] > ON && !lab[t]) { lab[t] = id; st.push(t); } } } size.push(c); if (s > mass) { mass = s; best = i; } }
    if (best < 0) return null;
    function sweep(a) { // cheapest ways from a; the end is where most bright way has been passed
      var D = new Float32Array(n).fill(1e9), L = new Float32Array(n), G = new Float32Array(n), F = new Int32Array(n).fill(-1), B = [[a]], far = a; D[a] = 0;
      for (var b = 0; b < B.length; b++) { var l = B[b]; if (!l) continue; for (var e = 0; e < l.length; e++) { var q = l[e]; if (Math.floor(D[q] * 2) !== b) continue; if (p[q] > ON && size[lab[q]] > 5 && L[q] > L[far]) far = q; var x = q % w, y = (q / w) | 0; for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) { var X = x + dx, Y = y + dy; if (!dx && !dy || X < 0 || Y < 0 || X >= w || Y >= h) continue; var t = Y * w + X, d = dx && dy ? 1.414 : 1, on = p[t] > ON, g = on ? 0 : G[q] + d; if (g > GAP) continue; var c = D[q] + d * (on ? 1.25 - p[t] : 4 - 2 * p[t]); if (c < D[t] - 1e-4) { D[t] = c; L[t] = L[q] + (on ? d : 0); G[t] = g; F[t] = q; var z = Math.floor(c * 2); (B[z] = B[z] || []).push(t); } } } }
      return { far: far, F: F, L: L[far] };
    }
    var a = sweep(best), b = sweep(a.far), P = [], q = b.far, m = 0, on = 0, C = []; while (q >= 0) { var x = q % w, y = (q / w) | 0, sx = 0, sy = 0, sw = 0; C.push([x, y, p[q] > ON]); for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) { var X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= w || Y >= h) continue; var v = p[Y * w + X]; v *= v; sx += v * X; sy += v * Y; sw += v; } P.push(sw > 0.05 ? [sx / sw, sy / sw] : [x, y]); if (p[q] > ON) { m += p[q]; on++; } q = b.F[q]; }
    // a break may only be crossed straight on: a jump to the side is another line
    if (GAP) for (var i1 = 1; i1 < C.length; i1++) if (!C[i1][2] && C[i1 - 1][2]) { var i2 = i1; while (i2 < C.length - 1 && !C[i2][2]) i2++; if (i2 - i1 < 2) continue; var u = C[Math.max(0, i1 - 8)], v1 = C[i1 - 1], v2 = C[i2], z1 = C[Math.min(C.length - 1, i2 + 7)], cs = function (a, b, c, d) { var x = b[0] - a[0], y = b[1] - a[1], X = d[0] - c[0], Y = d[1] - c[1]; return (x * X + y * Y) / (Math.hypot(x, y) * Math.hypot(X, Y) || 1); }; var TH = k === "life" ? 0.35 : 0.7; if (cs(u, v1, v1, v2) < TH || cs(v1, v2, v2, z1) < TH) return way(p, w, h, k, 0); }
    if (b.L / K2 < MIN[k]) return null; P = P.map(function (_, i) { var x = 0, y = 0, c = 0, r = Math.min(3, i, P.length - 1 - i); for (var j = i - r; j <= i + r; j++) { x += P[j][0]; y += P[j][1]; c++; } return [(x / c + 0.5) / K2 - 0.5, (y / c + 0.5) / K2 - 0.12]; });
    // the same direction as the fixed courses: heart from the outer edge, head and life from the thumb side, fate and sun from below
    var f = P[0], l = P[P.length - 1]; if (k === "heart" ? f[0] < l[0] : k === "head" ? f[0] > l[0] : k === "life" ? f[1] > l[1] : f[1] < l[1]) P.reverse(); return { pts: P, sure: m / on, len: b.L / K2 };
  }
  function find(rgba, w) { var M = maps(rgba, w), o = {}; NAMES.forEach(function (k, i) { o[k] = way(M.m[i], M.w, M.h, k); }); o.maps = M; return o; }
  self.JTPalmNet = { find: find, maps: maps };
})();
