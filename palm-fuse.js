/* Jyotish Tark — several photos of one hand become one picture of its creases. Runs on the visitor's device, in the background thread (palm-work.js).
   1. The first photo shows the whole palm and carries the common frame (palm-lines.js). 2. A close photo has no joints to go by, so its creases are laid
   over the creases of the whole palm: every turn, size and place is tried on a coarse map, the best ones are refined. 3. What is left of bending is taken
   out patch by patch. 4. The crease fields are added as directions: what lies in the same place with the same direction in several photos grows, shadows
   and skin texture cancel out. */
(function () {
  "use strict";
  var K = self.JTMarks, F = K.rect, U = 900, W = Math.round((F[2] - F[0]) * U), H = Math.round((F[3] - F[1]) * U), NB = 8;
  // points along the creases of a field, every `step` pixels; a long, strong crease weighs more than a short one
  function points(f, step) {
    var o = []; f.L.forEach(function (z) { var wt = Math.min(1, 0.25 + z.l / 260), d = step / 2; for (var i = 1; i < z.p.length; i++) { d += Math.hypot(z.p[i][0] - z.p[i - 1][0], z.p[i][1] - z.p[i - 1][1]); if (d < step) continue; d = 0; var x = z.p[i][0], y = z.p[i][1], q = y * f.w + x; o.push([x, y, f.T[q], Math.min(1.2, f.R[q]) * wt]); } }); return o;
  }
  // a map of crease strength for each of NB directions, 1/z of the size, softened by sg cells
  function chan(pts, w, h, z, sg) {
    var cw = Math.ceil(w / z) + 2, ch = Math.ceil(h / z) + 2, C = [], b, i; for (b = 0; b < NB; b++) C.push(new Float32Array(cw * ch)); var r = Math.ceil(sg * 2.2);
    pts.forEach(function (p) { var t = p[2] / Math.PI * NB, b0 = Math.floor(t), u = t - b0, s = Math.min(1, p[3]), cx = p[0] / z, cy = p[1] / z; [[b0, 1 - u], [b0 + 1, u]].forEach(function (q) { var m = C[((q[0] % NB) + NB) % NB]; for (var y = Math.max(0, Math.floor(cy) - r); y <= Math.min(ch - 1, Math.floor(cy) + r); y++) for (var x = Math.max(0, Math.floor(cx) - r); x <= Math.min(cw - 1, Math.floor(cx) + r); x++) { var d = ((x - cx) * (x - cx) + (y - cy) * (y - cy)) / (2 * sg * sg), v = q[1] * s * Math.exp(-d); if (v > m[y * cw + x]) m[y * cw + x] = v; } }); });
    return { C: C, w: cw, h: ch, z: z };
  }
  // how well the points lie on the map under A: [a b c; d e f], point -> map of the palm
  function score(A, pts, m) {
    var s = 0, n = 0, wt = 0; for (var i = 0; i < pts.length; i++) { var p = pts[i], x = A[0] * p[0] + A[1] * p[1] + A[2], y = A[3] * p[0] + A[4] * p[1] + A[5], w = Math.min(1, p[3]); wt += w; if (x < 0 || y < 0 || x >= (m.w - 2) * m.z || y >= (m.h - 2) * m.z) continue; var c = Math.cos(p[2]), e = Math.sin(p[2]), tx = -e, ty = c, ux = A[0] * tx + A[1] * ty, uy = A[3] * tx + A[4] * ty, t = Math.atan2(-ux, uy); t = (t / Math.PI * NB % NB + NB) % NB; var b = Math.floor(t), u = t - b, q = Math.floor(y / m.z) * m.w + Math.floor(x / m.z); s += w * ((1 - u) * m.C[b % NB][q] + u * m.C[(b + 1) % NB][q]); n += w; }
    return wt ? s / wt : 0;
  }
  // climb: turn, size, place, then skew, as long as the creases fit better
  function climb0(pts, cx, cy, w, h, A, m, st, full) { var mid = function (A) { return [A[0] * cx + A[1] * cy + A[2], A[3] * cx + A[4] * cy + A[5]]; }; var b = score(A, pts, m), go = true, n = 0; while (go && n++ < 60) { go = false; var o = mid(A), T = []; [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) { T.push([A[0], A[1], A[2] + d[0] * st, A[3], A[4], A[5] + d[1] * st]); }); var r = st / (0.35 * (w + h) / 2 * Math.hypot(A[0], A[3])); [[r, 0, 0, 0], [-r, 0, 0, 0], [0, r, 0, 0], [0, -r, 0, 0]].concat(full ? [[0, 0, r, 0], [0, 0, -r, 0], [0, 0, 0, r], [0, 0, 0, -r]] : []).forEach(function (d) { var c = Math.cos(d[0]), e = Math.sin(d[0]), g = 1 + d[1], B = [g * (c + d[2]), g * (-e + d[3]), g * (e + d[3]), g * (c - d[2])], a0 = B[0] * A[0] + B[1] * A[3], a1 = B[0] * A[1] + B[1] * A[4], a3 = B[2] * A[0] + B[3] * A[3], a4 = B[2] * A[1] + B[3] * A[4]; T.push([a0, a1, o[0] - a0 * cx - a1 * cy, a3, a4, o[1] - a3 * cx - a4 * cy]); }); var bi = -1; T.forEach(function (t, i) { var v = score(t, pts, m); if (v > b + 1e-5) { b = v; bi = i; } }); if (bi >= 0) { A = T[bi]; go = true; } } return [b, A]; }
  // a whole palm whose joints are known: from the joints to the exact place
  function settle(f, w, h, P, A) { f.w = w; var pts = points(f, 12).filter(function (p) { var x = A[0] * p[0] + A[1] * p[1] + A[2], y = A[3] * p[0] + A[4] * p[1] + A[5]; return x > 130 && x < W - 90 && y > 280 && y < H - 90; }), cx = 0, cy = 0; if (pts.length < 40) return A; pts.forEach(function (p) { cx += p[0] / pts.length; cy += p[1] / pts.length; }); [[14, 3.2, 24], [8, 2.4, 9], [4, 2, 4]].forEach(function (q) { var m = chan(P, W, H, q[0], q[1]); A = climb0(pts, cx, cy, w, h, A, m, q[2], 1)[1]; }); return A; }
  // f: field of the close photo, w x h; P: points of the whole palm; mir: the frame is a mirror image of the photo. hint: [x, y] in the frame, where the part should lie
  function place(f, w, h, P, mir, hint) {
    f.w = w; var pts = points(f, 12).sort(function (a, b) { return b[3] - a[3]; }).slice(0, 460), few = pts.filter(function (p, i) { return i < 360 && i % 2 === 0; }), c1 = chan(P, W, H, 12, 1.1), c2 = chan(P, W, H, 5, 1.2), c3 = chan(P, W, H, 3, 1.1), L = [], sg = mir ? -1 : 1, cx = w / 2, cy = h / 2, i; if (pts.length < 40) return null;
    for (var k = 0; k < 11; k++) { var s = 0.5 * Math.pow(1.16, k); for (var a = 0; a < 30; a++) { var c = Math.cos(a * Math.PI / 15) * s, e = Math.sin(a * Math.PI / 15) * s, A0 = [c * sg, -e, 0, e * sg, c, 0], q = few.map(function (p) { var x = A0[0] * (p[0] - cx) + A0[1] * (p[1] - cy), y = A0[3] * (p[0] - cx) + A0[4] * (p[1] - cy), tx = -Math.sin(p[2]), ty = Math.cos(p[2]), t = Math.atan2(-(A0[0] * tx + A0[1] * ty), A0[3] * tx + A0[4] * ty); return [x / 12, y / 12, ((Math.round(t / Math.PI * NB) % NB) + NB) % NB, Math.min(1, p[3])]; }), wt = q.reduce(function (z, p) { return z + p[3]; }, 0), M0 = c1, bw = M0.w, bh = M0.h;
      for (var ty9 = 12; ty9 < bh - 8; ty9 += 2) for (var tx9 = 8; tx9 < bw - 8; tx9 += 2) { if (hint && Math.hypot(tx9 * 12 - hint[0], ty9 * 12 - hint[1]) > hint[2]) continue; var v = 0; for (i = 0; i < q.length; i++) { var x9 = (q[i][0] + tx9) | 0, y9 = (q[i][1] + ty9) | 0; if (x9 >= 0 && y9 >= 0 && x9 < bw && y9 < bh) v += q[i][3] * M0.C[q[i][2]][y9 * bw + x9]; } v /= wt; if (L.length < 60 || v > L[L.length - 1][0]) { L.push([v, [A0[0], A0[1], tx9 * 12 - A0[0] * cx - A0[1] * cy, A0[3], A0[4], ty9 * 12 - A0[3] * cx - A0[4] * cy]]); L.sort(function (u, z) { return z[0] - u[0]; }); if (L.length > 60) L.pop(); } } } }
    var mid = function (A) { return [A[0] * cx + A[1] * cy + A[2], A[3] * cx + A[4] * cy + A[5]]; };
    var climb = function (A, m, st, full) { return climb0(pts, cx, cy, w, h, A, m, st, full); };
    var D = []; L.forEach(function (q) { var o = mid(q[1]); if (!D.some(function (d) { var z = mid(d[1]); return Math.hypot(z[0] - o[0], z[1] - o[1]) < 50 && Math.abs(Math.atan2(d[1][3], d[1][0]) - Math.atan2(q[1][3], q[1][0])) < 0.15 && Math.abs(Math.hypot(d[1][0], d[1][3]) / Math.hypot(q[1][0], q[1][3]) - 1) < 0.1; })) D.push(q); }); D = D.slice(0, 16);
    D = D.map(function (q) { var z = climb(q[1], c2, 14); return climb(z[1], c2, 5); }).sort(function (a, b) { return b[0] - a[0]; }).slice(0, 7).map(function (q) { var z = climb(q[1], c2, 4, 1); z = climb(z[1], c3, 2, 1); return z; }).sort(function (a, b) { return b[0] - a[0]; });
    var b = D[0], o9 = mid(b[1]), alt = D.filter(function (d) { var z = mid(d[1]); return Math.hypot(z[0] - o9[0], z[1] - o9[1]) > 60 || Math.hypot(d[1][0] - b[1][0], d[1][3] - b[1][3]) > 0.25; })[0];
    return { all: D.filter(function (d, i) { var z = mid(d[1]); return !D.slice(0, i).some(function (e) { var y = mid(e[1]); return Math.hypot(z[0] - y[0], z[1] - y[1]) < 25 && Math.hypot(d[1][0] - e[1][0], d[1][3] - e[1][3]) < 0.12; }); }), A: b[1], s: b[0], margin: alt ? b[0] - alt[0] : b[0], n: pts.length };
  }
  // the palm bends: every patch of the close photo may move a little by itself. Gives the shift at the knots of a grid, 90 px apart. pts: points of the photo
  var G = 90, GX = Math.ceil(W / G) + 1, GY = Math.ceil(H / G) + 1, MAPS = {};
  function bend(p8, A, P, key) {
    var pts = p8.map(function (p) { var tx = -Math.sin(p[2]), ty = Math.cos(p[2]), t = Math.atan2(-(A[0] * tx + A[1] * ty), A[3] * tx + A[4] * ty); t = (t / Math.PI * NB % NB + NB) % NB; var b = Math.floor(t); return [A[0] * p[0] + A[1] * p[1] + A[2], A[3] * p[0] + A[4] * p[1] + A[5], b % NB, t - b, Math.min(1, p[3])]; }).filter(function (p) { return p[0] > 0 && p[1] > 0 && p[0] < W && p[1] < H; }), D = [new Float32Array(GX * GY), new Float32Array(GX * GY)];
    [[45, 5, 5, 190, 10], [24, 3, 3, 140, 7], [12, 2, 2, 105, 4]].forEach(function (c) {
      var m = MAPS[c[1]] || (MAPS[c[1]] = chan(P, W, H, 3, c[1])), N = GX * GY, x0 = D[0].slice(), y0 = D[1].slice(), wt = new Float32Array(N), gx, gy, lx = (m.w - 2) * 3, ly = (m.h - 2) * 3;
      for (gy = 0; gy < GY; gy++) for (gx = 0; gx < GX; gx++) { var cx = gx * G, cy = gy * G, i = gy * GX + gx, near = pts.filter(function (p) { return Math.hypot(p[0] + D[0][i] - cx, p[1] + D[1][i] - cy) < c[3]; }), all = near.length; if (all < 12) continue; if (all > 150) { var ev = all / 150; near = near.filter(function (p, k) { return Math.floor(k / ev) !== Math.floor((k - 1) / ev); }); }
        var b = [-1, 0, 0], sum = 0, cnt = 0, W9 = 0; near.forEach(function (p) { W9 += p[4]; }); for (var v = -c[0]; v <= c[0]; v += c[2]) for (var u = -c[0]; u <= c[0]; u += c[2]) { var q = 0; for (var k = 0; k < near.length; k++) { var z = near[k], X = z[0] + D[0][i] + u, Y = z[1] + D[1][i] + v; if (X < 0 || Y < 0 || X >= lx || Y >= ly) continue; var o = ((Y / 3) | 0) * m.w + ((X / 3) | 0); q += z[4] * ((1 - z[3]) * m.C[z[2]][o] + z[3] * m.C[(z[2] + 1) % NB][o]); } q = q / W9 * (1 - 0.25 * (u * u + v * v) / (c[0] * c[0])); sum += q; cnt++; if (q > b[0]) b = [q, u, v]; } x0[i] += b[1]; y0[i] += b[2]; wt[i] = Math.min(1, all / 40) * Math.max(0, Math.min(1.5, b[0] / (sum / cnt + 1e-6) - 1)); }
      var dx = x0.slice(), dy = y0.slice(); for (i = 0; i < N; i++) if (!wt[i]) { dx[i] = D[0][i]; dy[i] = D[1][i]; }
      for (var r = 0; r < 4 * c[4]; r++) { var nx = dx.slice(), ny = dy.slice(); for (gy = 0; gy < GY; gy++) for (gx = 0; gx < GX; gx++) { var j = gy * GX + gx, sx = 0, sy = 0, n = 0; [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) { var x = gx + d[0], y = gy + d[1]; if (x < 0 || y < 0 || x >= GX || y >= GY) return; sx += dx[y * GX + x]; sy += dy[y * GX + x]; n++; }); var w = wt[j]; nx[j] = (sx / n + w * x0[j]) / (1 + w); ny[j] = (sy / n + w * y0[j]) / (1 + w); } dx = nx; dy = ny; }
      D = [dx, dy];
    });
    return D;
  }
  function shift(D, x, y) { var a = Math.max(0, Math.min(GX - 1.001, x / G)), b = Math.max(0, Math.min(GY - 1.001, y / G)), i = a | 0, j = b | 0, u = a - i, v = b - j, k = j * GX + i, f = function (m) { return (m[k] * (1 - u) + m[k + 1] * u) * (1 - v) + (m[k + GX] * (1 - u) + m[k + GX + 1] * u) * v; }; return [f(D[0]), f(D[1])]; }
  // crease fields are kept small: strength and direction in one byte each
  var COS = new Float32Array(256), SIN = new Float32Array(256); for (var c9 = 0; c9 < 256; c9++) { COS[c9] = Math.cos(c9 * Math.PI / 128); SIN[c9] = Math.sin(c9 * Math.PI / 128); }
  function pack(f, w, h) { f.w = w; var n = w * h, r = new Uint8Array(n), t = new Uint8Array(n); for (var i = 0; i < n; i++) { r[i] = Math.min(255, f.R[i] * 156); t[i] = Math.round(f.T[i] / Math.PI * 256) & 255; } return { r: r, t: t, w: w, h: h, p: points(f, 8) }; }
  function turnOf(A) { return { th: Math.round(Math.atan2(A[3], A[0]) / Math.PI * 256) & 255, mir: A[0] * A[4] - A[1] * A[3] < 0 }; }
  function back(A) { var d = A[0] * A[4] - A[1] * A[3]; return [A[4] / d, -A[1] / d, -A[3] / d, A[0] / d]; }
  // base: field of the whole palm { R, T, S }; list: [{ r, t, w, h, A, D }]. Gives one field
  function merge(base, list) {
    var n = W * H, C = new Float32Array(n), E = new Float32Array(n), Q = new Float32Array(n), i, x, y; for (i = 0; i < n; i++) { var r = Math.min(1.6, base.R[i]), t = 2 * base.T[i]; C[i] = r * Math.cos(t); E[i] = r * Math.sin(t); Q[i] = 1; }
    list.forEach(function (o) {
      var A = o.A, B = back(A), z = turnOf(A), D0 = o.D[0], D1 = o.D[1], ow = o.w, oh = o.h, R = o.r, T = o.t;
      for (y = 2; y < H - 2; y++) { var gb = Math.min(GY - 1.001, y / G), gj = gb | 0, gv = gb - gj; for (x = 2; x < W - 2; x++) {
        var ga = x / G, gi = ga | 0, gu = ga - gi, k = gj * GX + gi, a0 = (1 - gu) * (1 - gv), a1 = gu * (1 - gv), a2 = (1 - gu) * gv, a3 = gu * gv, X = x - A[2] - (D0[k] * a0 + D0[k + 1] * a1 + D0[k + GX] * a2 + D0[k + GX + 1] * a3), Y = y - A[5] - (D1[k] * a0 + D1[k + 1] * a1 + D1[k + GX] * a2 + D1[k + GX + 1] * a3), u = B[0] * X + B[1] * Y, v = B[2] * X + B[3] * Y; if (u < 8 || v < 8 || u > ow - 9 || v > oh - 9) continue;
        var j = (v | 0) * ow + (u | 0), fu = u - (u | 0), fv = v - (v | 0), e = Math.min(1, Math.min(u, v, ow - u, oh - v) / 50), s = 0, q = 0, m, w4, l; for (l = 0; l < 4; l++) { m = l === 0 ? j : l === 1 ? j + 1 : l === 2 ? j + ow : j + ow + 1; w4 = (l & 1 ? fu : 1 - fu) * (l > 1 ? fv : 1 - fv) * R[m] / 156; var g = (z.mir ? z.th - T[m] : T[m] + z.th) & 255; s += w4 * COS[g]; q += w4 * SIN[g]; }
        i = y * W + x; C[i] += e * s; E[i] += e * q; Q[i] += e; } }
    });
    var R9 = new Float32Array(n), T9 = new Float32Array(n); for (i = 0; i < n; i++) { R9[i] = Math.hypot(C[i], E[i]) / Math.pow(Q[i], 0.68); T9[i] = 0.5 * Math.atan2(E[i], C[i]); } return { R: R9, T: T9, S: base.S, Q: Q };
  }
  // in how many photos is this crease there? p: its points in the common frame. Gives [photos that show it, photos that hold this part of the palm]
  function witness(base, list, p, part) {
    var L = [], i; for (i = 1; i < p.length; i++) { var a = p[i - 1], b = p[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / 0.012)), t = Math.atan2(-(b[0] - a[0]), b[1] - a[1]); for (var k = 0; k < n; k++) L.push([(a[0] + (b[0] - a[0]) * k / n - F[0]) * U, (a[1] + (b[1] - a[1]) * k / n - F[1]) * U, t]); } if (!L.length) return [0, 0];
    var see = function (at) { var hit = 0, in9 = 0; L.forEach(function (q) { var nx = Math.cos(q[2]), ny = Math.sin(q[2]), ok = 0, had = false; for (var d = -6; d <= 6; d++) { var r = at(q[0] + nx * d, q[1] + ny * d, q[2]); if (r < 0) continue; had = true; if (r > ok) ok = r; } if (had) { in9++; if (ok > 0.2) hit++; } }); return in9 > (part || 0.7) * L.length ? [hit / in9 > 0.6 ? 1 : 0, 1] : [0, 0]; };
    var o = see(function (x, y, t) { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= W || y >= H) return -1; var i = y * W + x; return Math.abs(Math.cos(base.T[i] - t)) > 0.85 ? base.R[i] : 0; });
    list.forEach(function (c) { var B = back(c.A), z = turnOf(c.A), r = see(function (x, y, t) { var q = shift(c.D, x, y), X = x - q[0] - c.A[2], Y = y - q[1] - c.A[5], u = (B[0] * X + B[1] * Y) | 0, v = (B[2] * X + B[3] * Y) | 0; if (u < 4 || v < 4 || u > c.w - 5 || v > c.h - 5) return -1; var i = v * c.w + u, g = ((z.mir ? z.th - c.t[i] : c.t[i] + z.th) & 255) * Math.PI / 256; return Math.abs(Math.cos(g - t)) > 0.85 ? c.r[i] / 156 : 0; }); o[0] += r[0]; o[1] += r[1]; }); return o;
  }
  // the merged creases drawn as a picture (dark lines on light skin), for the tracer of the main lines. r: rect of the frame, w, h: pixels
  function draw(f, r, w, h) { var o = new Uint8ClampedArray(w * h * 4), z = w / (r[2] - r[0]); for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) { var X = (x / z + r[0] - F[0]) * U, Y = (y / z + r[1] - F[1]) * U, v = 200; if (X > 1 && Y > 1 && X < W - 2 && Y < H - 2) { var i = (Y | 0) * W + (X | 0), u = X - (X | 0), t = Y - (Y | 0), q = (f.R[i] * (1 - u) + f.R[i + 1] * u) * (1 - t) + (f.R[i + W] * (1 - u) + f.R[i + W + 1] * u) * t; v = 205 - 110 * Math.min(1.3, q); } var j = 4 * (y * w + x); o[j] = o[j + 1] = o[j + 2] = v; o[j + 3] = 255; } return o; }
  // ---------- the photos of one hand, kept until the hand is read ----------
  var HAND = {};
  // the whole palm, laid in the frame. key: which hand
  function open(key, c) { var f = K.field(c); f.w = W; HAND[key] = { f: { R: f.R, T: f.T, S: f.S }, P: points(f, 9), L: {} }; MAPS = {}; MAPS.key = key; return 1; }
  // the picture of the whole palm is kept; its creases are only worked out when a second photo comes
  function hold(key, c) { HAND[key] = { c: c, L: {} }; return 1; }
  function own(key) { if (HAND[key] && !HAND[key].f) open(key, HAND[key].c); if (MAPS.key !== key) { MAPS = {}; MAPS.key = key; } return HAND[key]; }
  function resize(d, w, h, z) { var W2 = Math.round(w * z), H2 = Math.round(h * z), o = new Uint8ClampedArray(W2 * H2 * 4), n = Math.max(1, Math.round(1 / z)); for (var y = 0; y < H2; y++) for (var x = 0; x < W2; x++) { var s = [0, 0, 0]; for (var j = 0; j < n; j++) for (var i = 0; i < n; i++) { var u = Math.min(w - 1.01, Math.max(0, (x + (i + 0.5) / n) / z - 0.5)), v = Math.min(h - 1.01, Math.max(0, (y + (j + 0.5) / n) / z - 0.5)), a = u | 0, b = v | 0, fu = u - a, fv = v - b, q = 4 * (b * w + a); for (var c = 0; c < 3; c++) s[c] += (d[q + c] * (1 - fu) + d[q + 4 + c] * fu) * (1 - fv) + (d[q + 4 * w + c] * (1 - fu) + d[q + 4 * w + 4 + c] * fu) * fv; } q = 4 * (y * W2 + x); for (c = 0; c < 3; c++) o[q + c] = s[c] / (n * n); o[q + 3] = 255; } return { d: o, w: W2, h: H2 }; }
  // one more photo of this hand. o: { d: pixels, w, h, A: from the joints (or null), mir, hint }. It is kept only when its place on the palm is beyond doubt
  function add(key, slot, o) {
    var B = own(key); if (!B) throw new Error("nobase"); delete B.L[slot]; var f = K.field(o.d, o.w, o.h), fin = function (A) { var z = Math.sqrt(Math.abs(A[0] * A[4] - A[1] * A[3])), d = o; if (z < 0.8 || z > 1.3) { d = resize(o.d, o.w, o.h, z); f = K.field(d.d, d.w, d.h); A = [A[0] / z, A[1] / z, A[2], A[3] / z, A[4] / z, A[5]]; } A = settle(f, d.w, d.h, B.P, A); f.w = d.w; var q = pack(f, d.w, d.h); q.A = A; q.z = d === o ? 1 : z; return q; };
    var m = 0, how = "j", r = null, test = function (A) { var q = fin(A); q.D = bend(q.p, q.A, B.P); q.c = agree(B, q); return q; };
    if (o.A) r = test(o.A); if (!r || r.c < TRUST.a && !o.whole) { how = "p"; var d0 = o, best = null; [620, 820].forEach(function (mn) { if (best && best.c > 0.45) return; var z = mn / Math.min(d0.w, d0.h); o = Math.abs(z - 1) < 0.08 ? d0 : Object.assign({}, d0, resize(d0.d, d0.w, d0.h, z)); z = o.w / d0.w; f = K.field(o.d, o.w, o.h); var f1 = f, p = place(f, o.w, o.h, B.P, o.mir, o.hint); if (!p) return; p.all.forEach(function (q) { f = f1; var b = test(q[1]); b.s0 = q[0]; b.z *= z; if (!best || b.c > best.c) { m = b.c - (best ? best.c : 0); best = b; } else m = Math.min(m, best.c - b.c); }); }); o = d0; if (best && (!r || best.c > r.c)) r = best; }
    if (!r || r.c < TRUST.a || how === "p" && r.c < TRUST.p) return { ok: false, c: r && r.c, m: m, s0: r && r.s0 };
    r.p = null; B.L[slot] = r; return { ok: true, how: how, c: r.c, s0: r.s0, m: m, A: r.A.map(function (v, i) { return i === 2 || i === 5 ? v : v * r.z; }), D: [Array.from(r.D[0]), Array.from(r.D[1])] };
  }
  // how well a placed photo agrees with the palm: the share of the strong creases of the palm that it shows in their place, less what a wrong place would show
  function agree(B, c) {
    var I = back(c.A), z = turnOf(c.A), P = B.top || (B.top = B.P.filter(function (p) { return p[0] > 130 && p[0] < W - 110 && p[1] > 270 && p[1] < H - 110; }).sort(function (a, b) { return b[3] - a[3]; }).slice(0, 700)), rate = function (ox, oy) { var n = 0, h = 0; P.forEach(function (p) { var q = shift(c.D, p[0], p[1]), nx = Math.cos(p[2]), ny = Math.sin(p[2]), had = 0, ok = 0; for (var d = -4; d <= 4 && !ok; d++) { var X = p[0] + ox + nx * d - q[0] - c.A[2], Y = p[1] + oy + ny * d - q[1] - c.A[5], u = (I[0] * X + I[1] * Y) | 0, v = (I[2] * X + I[3] * Y) | 0; if (u < 4 || v < 4 || u > c.w - 5 || v > c.h - 5) continue; had = 1; var i = v * c.w + u, g = ((z.mir ? z.th - c.t[i] : c.t[i] + z.th) & 255) * Math.PI / 256; if (c.r[i] > 31 && Math.abs(Math.cos(g - p[2])) > 0.87) ok = 1; } n += had; h += ok; }); return n < 60 ? -1 : h / n; };
    var a = rate(0, 0), o = 0; if (a < 0) return 0; var k = 0; [[36, 0], [-36, 0], [0, 36], [0, -36], [60, 60], [-60, 60], [60, -60], [-60, -60]].forEach(function (q) { var v = rate(q[0], q[1]); if (v >= 0) { o += v; k++; } }); return a - o / Math.max(1, k);
  }
  var TRUST = { a: 0.2, p: 0.35 };
  // a photo that holds all of this sign: how far it must be moved so that the sign lies in the middle of its crease
  function where(k, c, L) { var I = back(c.A), n = 0, h = 0, sx = 0, sy = 0; L.forEach(function (l) { l.forEach(function (p) { var x = (p[0] - F[0]) * U, y = (p[1] - F[1]) * U, q = shift(c.D, x, y), X = x - q[0] - c.A[2], Y = y - q[1] - c.A[5], u = I[0] * X + I[1] * Y, v = I[2] * X + I[3] * Y; n++; if (u > 12 && v > 12 && u < c.w - 12 && v < c.h - 12) { h++; sx += q[0]; sy += q[1]; } }); }); return h === n ? [k, sx / n / U, sy / n / U] : null; }
  function drop(key, slot) { var B = HAND[key]; if (B) { if (slot) delete B.L[slot]; else delete HAND[key]; } return 1; }
  // everything together. o: { main, found: what the first photo showed by itself }
  function join(key, o, step) {
    var B = own(key), list = Object.keys(B.L).map(function (k) { return B.L[k]; }), f = merge(B.f, list), pic = function (S) { var k = S / 1.12, h = Math.floor(1.2 * k); return draw(f, [-0.5, -0.12, 0.62, -0.12 + h / k], S, h); }; if (step) step("join");
    var l = self.JTLines.lines(pic(300), pic(760)), main = {}; ["heart", "head", "life", "fate", "sun"].forEach(function (k) { main[k] = l[k].on ? l[k].pts : null; });
    var g = K.segments(f, main), sl = K.sunline(g, main), W9 = function (P) { return witness(B.f, list, P); }; if (sl && (!main.sun || sl.len > 0.16)) main.sun = K.thin(sl.p, 13);
    // an upright line that one photo only suggested must be there in the others too
    ["fate", "sun"].forEach(function (k) { if (!main[k]) return; var w = W9(main[k]); if (w[1] > 1 && w[0] < 2) main[k] = null; }); ["heart", "head", "life"].forEach(function (k) { if (!main[k] && o.main[k]) main[k] = o.main[k]; });
    Object.keys(main).forEach(function (k) { l[k].on = !!main[k]; if (main[k]) l[k].pts = main[k]; });
    var mid = function (x) { var p = x.L[0]; return p[p.length >> 1]; }, A = K.signs(g, main), all = A.concat((o.found || []).filter(function (x) { return !/^(mar_|child)/.test(x.id) && !A.some(function (y) { return y.id === x.id; }); })), out = [];
    all.forEach(function (x) { var n = 9, of = 0; x.L.forEach(function (p) { var w = W9(p); n = Math.min(n, w[0]); of = Math.max(of, w[1]); }); x.n9 = n; x.of = of; if (of > 1 ? n >= 2 : x.s >= 0.55) { x.two = n >= 2 ? 1 : 0; x.s = Math.min(1, x.s + 0.08 * Math.max(0, n - 1)); out.push(x); } });
    out.forEach(function (x) { x.at = Object.keys(B.L).map(function (k) { return where(k, B.L[k], x.L); }).filter(Boolean); });
    var seen = {}; Object.keys(main).forEach(function (k) { if (main[k]) seen[k] = witness(B.f, list, main[k], 0.25); });
    return { lines: l, main: main, found: out, dp: K.depth(g, main), seen: seen, n: list.length + 1 };
  }
  self.JTFuse = { points: points, chan: chan, score: score, place: place, bend: bend, settle: settle, merge: merge, draw: draw, pack: pack, shift: shift, open: open, hold: hold, add: add, drop: drop, join: join, hands: HAND, TRUST: TRUST, W: W, H: H };
})();
