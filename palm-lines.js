/* Jyotish Tark — finds the lines of the palm in the visitor's own photo, on the visitor's own device (nothing is sent from here).
   1. 21 joints of the hand (MediaPipe Hands, Apache 2.0, files in vendor/hands) lay every palm into one common frame:
      middle finger base = (0,0), wrist = (0,1), thumb on the left. 2. In that frame each line runs near a known course; the darkest crease
      along that course is followed (ridge filter + dynamic programming). 3. The visitor sees the lines on the photo, drags or removes them.
   4. Two sizes: on a small picture (300 wide) the right crease is chosen; on a large one (760 wide), cut from the full photo, it is followed exactly
      and to its real ends. A hand that fills the photo or whose finger tips are cut off is looked for again with room around it.
   Since 2 Jan 2027 a small network (palm-net.js) says which crease is which line and where it ends; the fixed courses are only used without it. Numbers: tools/palm-net/README.md. */
(function () {
  "use strict";
  var IDX = [0, 1, 5, 9, 13, 17], T = [[0, 1], [-0.368, 0.802], [-0.247, 0.011], [0, 0], [0.215, 0.07], [0.406, 0.196]];
  var X0 = -0.5, Y0 = -0.12;
  var COURSE = {
    life: [[[[-0.36, 0.15], [-0.16, 0.215], [-0.05, 0.42], [0, 0.66], [-0.02, 0.9]], 22], [[[-0.36, 0.15], [-0.2, 0.21], [-0.12, 0.42], [-0.1, 0.66], [-0.12, 0.88]], 14]],
    heart: [[[[0.5, 0.37], [0.33, 0.31], [0.2, 0.24], [0.08, 0.15], [-0.03, 0.03]], 19], [[[0.5, 0.36], [0.33, 0.3], [0.17, 0.23], [0, 0.15], [-0.14, 0.08], [-0.22, 0.05]], 16], [[[0.47, 0.47], [0.32, 0.4], [0.16, 0.32], [0.02, 0.21], [-0.06, 0.09]], 15], [[[0.47, 0.45], [0.32, 0.39], [0.15, 0.31], [-0.02, 0.22], [-0.17, 0.12]], 14]],
    head: [[[[-0.36, 0.155], [-0.22, 0.17], [-0.09, 0.215], [0.06, 0.31], [0.2, 0.48], [0.26, 0.6]], 17], [[[-0.36, 0.155], [-0.2, 0.17], [-0.02, 0.235], [0.17, 0.33], [0.38, 0.43]], 15]],
    fate: [[[[0.05, 0.94], [0.04, 0.7], [0.02, 0.45], [0, 0.25], [0, 0.07]], 15], [[[0.26, 0.9], [0.17, 0.7], [0.08, 0.45], [0.02, 0.25], [0, 0.07]], 15]],
    sun: [[[[0.19, 0.75], [0.19, 0.5], [0.18, 0.3], [0.17, 0.12]], 13]] };
  // ---------- small linear algebra: least squares affine u = M [x y 1] ----------
  function solve3(A, b) { var m = A.map(function (r, i) { return r.concat([b[i]]); }), i, j, k; for (i = 0; i < 3; i++) { var p = i; for (j = i + 1; j < 3; j++) if (Math.abs(m[j][i]) > Math.abs(m[p][i])) p = j; var t = m[i]; m[i] = m[p]; m[p] = t; for (j = 0; j < 3; j++) if (j !== i) { var f = m[j][i] / m[i][i]; for (k = i; k < 4; k++) m[j][k] -= f * m[i][k]; } } return [m[0][3] / m[0][0], m[1][3] / m[1][1], m[2][3] / m[2][2]]; }
  function affine(P, Q) { var A = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], bx = [0, 0, 0], by = [0, 0, 0]; P.forEach(function (p, n) { var v = [p[0], p[1], 1]; for (var i = 0; i < 3; i++) { for (var j = 0; j < 3; j++) A[i][j] += v[i] * v[j]; bx[i] += v[i] * Q[n][0]; by[i] += v[i] * Q[n][1]; } }); return [solve3(A, bx), solve3(A, by)]; }
  function ap(M, p) { return [M[0][0] * p[0] + M[0][1] * p[1] + M[0][2], M[1][0] * p[0] + M[1][1] * p[1] + M[1][2]]; }
  function inv(M) { var a = M[0][0], b = M[0][1], c = M[0][2], d = M[1][0], e = M[1][1], f = M[1][2], q = a * e - b * d; return [[e / q, -b / q, (b * f - c * e) / q], [-d / q, a / q, (c * d - a * f) / q]]; }
  // ---------- pictures as Float32Array, S wide ----------
  function grid(S) {
  var K = S / 1.12, HH = Math.floor(1.2 * K), N = S * HH, F = S / 300;
  // a wide blur on a small copy of the picture
  function wide(a, sg) {
    var z = 4, w = Math.ceil(S / z), h = Math.ceil(HH / z), b = new Float32Array(w * h), o = new Float32Array(N), x, y, i, j, n, v, t = new Float32Array(w * h), r = Math.ceil(sg * 3 / z), k = [], u = 0;
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) { v = n = 0; for (j = y * z; j < Math.min(HH, y * z + z); j++) for (i = x * z; i < Math.min(S, x * z + z); i++) { v += a[j * S + i]; n++; } b[y * w + x] = v / n; }
    for (i = -r; i <= r; i++) { v = Math.exp(-i * i * z * z / (2 * sg * sg)); k.push(v); u += v; } for (i = 0; i < k.length; i++) k[i] /= u;
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) { v = 0; for (i = -r; i <= r; i++) v += b[y * w + Math.max(0, Math.min(w - 1, x + i))] * k[i + r]; t[y * w + x] = v; }
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) { v = 0; for (i = -r; i <= r; i++) v += t[Math.max(0, Math.min(h - 1, y + i)) * w + x] * k[i + r]; b[y * w + x] = v; }
    for (y = 0; y < HH; y++) { var fy = Math.max(0, Math.min(h - 1.001, (y + 0.5) / z - 0.5)), y0 = Math.floor(fy), dy = fy - y0; for (x = 0; x < S; x++) { var fx = Math.max(0, Math.min(w - 1.001, (x + 0.5) / z - 0.5)), x0 = Math.floor(fx), dx = fx - x0, q = y0 * w + x0; o[y * S + x] = (b[q] * (1 - dx) + b[q + 1] * dx) * (1 - dy) + (b[q + w] * (1 - dx) + b[q + w + 1] * dx) * dy; } }
    return o;
  }
  function blur(a, sg) {
    var r = Math.ceil(sg * 3), k = [], s = 0, i, x, y, j; for (i = -r; i <= r; i++) { var v = Math.exp(-i * i / (2 * sg * sg)); k.push(v); s += v; } for (i = 0; i < k.length; i++) k[i] /= s;
    var t = new Float32Array(N), o = new Float32Array(N), q;
    for (y = 0; y < HH; y++) for (x = 0; x < S; x++) { q = 0; for (i = -r; i <= r; i++) { j = x + i; if (j < 0) j = -j; if (j >= S) j = 2 * S - 2 - j; q += a[y * S + j] * k[i + r]; } t[y * S + x] = q; }
    for (y = 0; y < HH; y++) for (x = 0; x < S; x++) { q = 0; for (i = -r; i <= r; i++) { j = y + i; if (j < 0) j = -j; if (j >= HH) j = 2 * HH - 2 - j; q += t[j * S + x] * k[i + r]; } o[y * S + x] = q; }
    return o;
  }
  function hess(rgba) {
    var g = new Float32Array(N), i, x, y; for (i = 0; i < N; i++) g[i] = 0.15 * rgba[4 * i] + 0.6 * rgba[4 * i + 1] + 0.25 * rgba[4 * i + 2];
    var big = F > 1.5 ? wide : blur, m = big(g, 9 * F), d = new Float32Array(N), e = new Float32Array(N); for (i = 0; i < N; i++) { d[i] = g[i] - m[i]; e[i] = d[i] * d[i]; } e = big(e, 22 * F); for (i = 0; i < N; i++) d[i] = Math.max(-4, Math.min(4, d[i] / (Math.sqrt(e[i]) + 2.5)));
    return (F > 1.5 ? [1.5, 2.6, 4.2] : [1.4, 2.2, 3.2]).map(function (sg) { var q = blur(d, sg), k = Math.pow(sg, 1.6), a = new Float32Array(N), b = new Float32Array(N), c = new Float32Array(N); for (y = 1; y < HH - 1; y++) for (x = 1; x < S - 1; x++) { i = y * S + x; a[i] = k * (q[i + 1] + q[i - 1] - 2 * q[i]); b[i] = k * (q[i + S] + q[i - S] - 2 * q[i]); c[i] = k * (q[i + S + 1] + q[i - S - 1] - q[i + S - 1] - q[i - S + 1]) / 4; } return [a, b, c]; });
  }
  function resp(H, x, y, nx, ny) { x = Math.round(x); y = Math.round(y); if (x < 0) x = 0; if (x >= S) x = S - 1; if (y < 0) y = 0; if (y >= HH) y = HH - 1; var i = y * S + x, R = 0; for (var h = 0; h < 3; h++) { var a = H[h][0][i], b = H[h][1][i], c = H[h][2][i], ac = a * nx * nx + b * ny * ny + 2 * c * nx * ny, al = a * ny * ny + b * nx * nx - 2 * c * nx * ny, v = ac - 0.6 * Math.abs(al); if (v > R) R = v; } return R; }
  function px(p) { return [(p[0] - X0) * K, (p[1] - Y0) * K]; }
  function un(p) { return [p[0] / K + X0, p[1] / K + Y0]; }
  // a smooth curve through the points, one sample every 2 px
  function spline(P) {
    P = P.map(px); var n = P.length, E = [[2 * P[0][0] - P[1][0], 2 * P[0][1] - P[1][1]]].concat(P, [[2 * P[n - 1][0] - P[n - 2][0], 2 * P[n - 1][1] - P[n - 2][1]]]), o = [], i, t, j;
    for (i = 1; i < n; i++) for (t = 0; t < 1; t += 0.025) o.push([0, 1].map(function (q) { var a = E[i - 1][q], b = E[i][q], c = E[i + 1][q], d = E[i + 2][q]; return 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t); }));
    o.push(P[n - 1]); var out = [o[0]], acc = 0; for (i = 1; i < o.length; i++) { acc += Math.hypot(o[i][0] - o[i - 1][0], o[i][1] - o[i - 1][1]); if (acc >= 2) { out.push(o[i]); acc = 0; } } return out;
  }
  function strip(H, P, D, block, mu) {
    var C = spline(P), n = C.length, M = 2 * D + 1, R = new Float32Array(n * M), A = new Float32Array(n * M), B = new Int16Array(n * M), nr = [], i, j, k, lam = 0.05; mu = (mu || 0.35) * 0.5;
    for (i = 0; i < n; i++) {
      var a = C[Math.max(0, i - 1)], b = C[Math.min(n - 1, i + 1)], tx = b[0] - a[0], ty = b[1] - a[1], l = Math.hypot(tx, ty) || 1; var nx = -ty / l, ny = tx / l; nr.push([nx, ny]);
      for (j = 0; j < M; j++) { var x = C[i][0] + nx * (j - D), y = C[i][1] + ny * (j - D), v = resp(H, x, y, nx, ny), cs = 0.9394, sn = 0.3429; v = Math.max(v, 0.95 * resp(H, x, y, nx * cs - ny * sn, nx * sn + ny * cs), 0.95 * resp(H, x, y, nx * cs + ny * sn, -nx * sn + ny * cs)); v = Math.min(v, 1.6); if (block) { var xi = Math.round(x), yi = Math.round(y); if (xi >= 0 && yi >= 0 && xi < S && yi < HH && block[yi * S + xi]) v = 0; } R[i * M + j] = v; }
    }
    for (i = 0; i < n; i++) for (j = 0; j < M; j++) { var u = R[i * M + j] - mu * Math.pow((j - D) / D, 2); if (!i) { A[j] = u; continue; } var best = -1e9, arg = j; for (k = -2; k <= 2; k++) { var q = j - k; if (q < 0 || q >= M) continue; var z = A[(i - 1) * M + q] - lam * Math.pow(Math.abs(k), 1.5); if (z > best) { best = z; arg = q; } } A[i * M + j] = best + u; B[i * M + j] = arg; }
    var e = 0; for (j = 1; j < M; j++) if (A[(n - 1) * M + j] > A[(n - 1) * M + e]) e = j; var path = new Array(n); for (i = n - 1; i >= 0; i--) { path[i] = e; e = B[i * M + e]; }
    var r = path.map(function (p, i) { return R[i * M + p]; }), pts = path.map(function (p, i) { var s = 0, c = 0; for (var q = -3; q <= 3; q++) { var w = path[Math.max(0, Math.min(n - 1, i + q))]; s += w; c++; } var d = s / c - D; return [C[i][0] + nr[i][0] * d, C[i][1] + nr[i][1] * d]; });
    return { p: pts, r: r, m: r.reduce(function (a, b) { return a + b; }, 0) / n };
  }
  function soft(r, w) { return r.map(function (_, i) { var s = 0, c = 0; for (var q = -w; q <= w; q++) { s += r[Math.max(0, Math.min(r.length - 1, i + q))]; c++; } return s / c; }); }
  function seg(r, t) { var b = [-1, 0, 0], s = 0, c = 0; r.forEach(function (x, i) { if (c <= 0) { c = 0; s = i; } c += x - t; if (c > b[0]) b = [c, s, i]; }); return b; }
  function mask(o, pts, rad) { pts.forEach(function (p) { for (var y = -rad; y <= rad; y++) for (var x = -rad; x <= rad; x++) { var a = Math.round(p[0]) + x, b = Math.round(p[1]) + y; if (x * x + y * y <= rad * rad && a >= 0 && b >= 0 && a < S && b < HH) o[b * S + a] = 1; } }); return o; }
  function thin(pts, n) { var o = [], m = pts.length - 1; for (var i = 0; i < n; i++) { var p = un(pts[Math.round(i * m / (n - 1))]); o.push([Math.round(p[0] * 1000) / 1000, Math.round(p[1] * 1000) / 1000]); } return o; }
  function scaled(rgba) {
    var H = hess(rgba), z = [], x, y, a; for (y = Math.round(50 * F); y < 260 * F; y += Math.round(3 * F)) for (x = Math.round(60 * F); x < 240 * F; x += Math.round(3 * F)) { var v = 0; for (a = 0; a < 6; a++) v = Math.max(v, resp(H, x, y, Math.cos(a * Math.PI / 6), Math.sin(a * Math.PI / 6))); z.push(v); }
    z.sort(function (a, b) { return a - b; }); var q = Math.max(0.12, z[Math.floor(z.length * 0.9)]); H.forEach(function (h) { h.forEach(function (c) { for (var i = 0; i < N; i++) c[i] /= q; }); }); return H;
  }
  function trace(rgba) {
    var H = scaled(rgba), x, y;
    var out = {}, blank = function () { return new Uint8Array(N); };
    function best(k, block) { var b = null; COURSE[k].forEach(function (c) { var s = strip(H, c[0], c[1], block); if (!b || s.m > b.m) b = s; }); return b; }
    function keep(k, s, t, min) { var r = soft(s.r, 5), g = seg(r, t), n = g[2] - g[1] + 1, m = 0; for (var i = g[1]; i <= g[2]; i++) m += s.r[i] / n; out[k] = { pts: thin(s.p.slice(g[1], g[2] + 1), k === "sun" ? 5 : 7), way: n > 20 ? thin(s.p, 12) : null, core: [un(s.p[g[1]]), un(s.p[g[2]])], sure: Math.round(m * 100) / 100, on: n > 20 && m >= min }; return s.p; }
    var life = keep("life", best("life"), 0.8, 0.95), heart = keep("heart", best("heart"), 0.95, 0.95);
    var head = keep("head", best("head", mask(mask(blank(), heart, 7), life.filter(function (p) { return p[1] > (0.27 - Y0) * K; }), 6)), 0.95, 0.95);
    // a life line that ran along the head line is looked for again beside it, nearer to the thumb
    var hx = head.filter(function (p) { return p[0] > (-0.17 - X0) * K; }), same = life.filter(function (p) { return p[0] > (-0.13 - X0) * K && hx.some(function (q) { return Math.hypot(p[0] - q[0], p[1] - q[1]) < 5; }); }).length;
    if (same >= 4) { var old = out.life, l2 = strip(H, COURSE.life[1][0], COURSE.life[1][1], mask(blank(), hx, 6)), p2 = keep("life", l2, 0.5, 0.6); if (l2.m >= 1.05 && out.life.on && out.life.pts[6][1] - out.life.pts[0][1] > 0.2) { life = p2; head = keep("head", best("head", mask(mask(blank(), heart, 7), life.filter(function (p) { return p[1] > (0.27 - Y0) * K; }), 6)), 0.95, 0.95); } else out.life = old; }
    // the fate line: it may rise out of the lower part of the life line, and it is not a piece of the head line
    var fb = function (l) { return mask(mask(mask(blank(), l, 7), head, 2), heart, 2); }, along = function (q, c, d) { var n = q.p.filter(function (p) { return c.some(function (z) { return Math.hypot(z[0] - p[0], z[1] - p[1]) < d; }); }).length; return n / q.p.length; };
    var f1 = best("fate", fb(life)), f2 = best("fate", fb(life.filter(function (p) { return p[1] < (0.5 - Y0) * K; }))); if (along(f1, head, 7) > 0.22) f1.m *= 0.7; if (along(f2, head, 7) > 0.22) f2.m *= 0.7; if (along(f2, life, 6) > 0.5) f2.m = 0;
    var ft = f2.m > f1.m + 0.08 ? f2 : f1; keep("fate", ft, 0.85, 1.12);
    // what is left of it must not be the life line once more
    if (ft === f2 && out.fate.pts.filter(function (p) { var q = px(p); return life.some(function (z) { return Math.hypot(z[0] - q[0], z[1] - q[1]) < 7; }); }).length > 0.55 * out.fate.pts.length) keep("fate", f1, 0.85, 1.12); keep("sun", best("sun", mask(mask(blank(), head, 3), heart, 3)), 0.9, 1.15);
    // an upright line that has run into the heart line ends where it meets it
    var hp = out.heart.pts, near = function (p) { return hp.some(function (a, i) { var b = hp[i + 1]; if (!b) return false; var vx = b[0] - a[0], vy = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * vx + (p[1] - a[1]) * vy) / (vx * vx + vy * vy || 1))); return Math.hypot(a[0] + t * vx - p[0], a[1] + t * vy - p[1]) < 0.045; }); };
    if (out.heart.on) ["fate", "sun"].forEach(function (k) { var p = out[k].pts; while (p.length > 3 && near(p[p.length - 1]) && near(p[p.length - 2])) p.pop(); });
    out.H = H; return out;
  }
  // a line found on the small picture, followed on the large one: first to its exact place, then on past both ends while the crease goes on
  var MORE = { heart: [0.07, 0.07], head: [0.03, 0.17], life: [0.03, 0.12], fate: [0.02, 0.02], sun: [0.06, 0.04] };
  function follow(H, k, P, core) {
    var n = P.length, go = function (a, b, l) { var x = b[0] - a[0], y = b[1] - a[1], h = Math.hypot(x, y) || 1; return [b[0] + x / h * l, b[1] + y / h * l]; }, m = MORE[k], C = P.slice();
    var s0 = m[0], s1 = m[1]; C.unshift(go(P[Math.min(2, n - 1)], P[0], s0 / 2)); C.unshift(go(P[Math.min(2, n - 1)], P[0], s0)); C.push(go(P[Math.max(0, n - 3)], P[n - 1], s1 / 2)); C.push(go(P[Math.max(0, n - 3)], P[n - 1], s1));
    var s = strip(H, C, Math.round(7 * F), null, 0.5), r = soft(s.r, 9), L = s.p.length, near = function (q) { q = px(q); var b = 1e9, a = 0; s.p.forEach(function (p, i) { var d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (d < b) { b = d; a = i; } }); return a; }, a = near(core[0]), b = near(core[1]);
    if (b <= a) return null; var T1 = k === "fate" || k === "sun" ? 0.75 : 0.42, run = function (i, d) { var last = i, gap = 0; while (i >= 0 && i < L) { var p = s.p[i]; if (p[0] < 3 || p[1] < 3 || p[0] > S - 4 || p[1] > HH - 4) break; if (r[i] > T1) { last = i; gap = 0; } else if (++gap > 9 * F) break; i += d; } return last; };
    a = run(a, -1); b = run(b, 1); return s.p.slice(a, b + 1);
  }
  function fine(rgba, L0) {
    var H = scaled(rgba), o = {}; ["heart", "life", "head", "fate", "sun"].forEach(function (k) { var z = L0[k]; if (!z || !z.way) return; var p = follow(H, k, z.way, z.core); if (p && p.length > 20) o[k] = thin(p, k === "sun" ? 7 : 13); }); o.H = H; return o;
  }
  // the ways the network gives, laid exactly on the creases of the large picture
  function exact(rgba, L0) {
    var H = scaled(rgba), o = {}; ["heart", "head", "life", "fate", "sun"].forEach(function (k) { var z = L0[k]; if (!z) return; var q = z.pts, n = k === "sun" ? 6 : 12, C = []; for (var i = 0; i < n; i++) C.push(q[Math.round(i * (q.length - 1) / (n - 1))]); var s = strip(H, C, Math.round(5 * F), null, 0.8); o[k] = { pts: thin(s.p, k === "sun" ? 7 : 13), sure: Math.round(Math.min(1.6, s.m) * 100) / 100 }; }); o.H = H; return o;
  }
  // after a point was dragged: the crease nearest to the new course
  function snap(H, P) { var s = strip(H, P, Math.round(5 * F), null, 0.9); return thin(s.p, 13); }
  return { S: S, HH: HH, K: K, trace: trace, fine: fine, exact: exact, snap: snap, spline: function (P) { return spline(P).map(un); } };
  }
  var G1 = grid(300), G2 = null;
  // ---------- the hand ----------
  var HN = null, RDY = null;
  // in the background thread hands.js comes by importScripts, on the page by a script tag
  function load(src) { return new Promise(function (ok, no) { if (self.Hands) return ok(); if (typeof document === "undefined") { importScripts(src); return ok(); } var s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); }); }
  // pic: canvas or ImageBitmap; gives 21 points in its pixels, or null
  // started once, however often it is asked for
  function warm(base) {
    if (!RDY) { RDY = load(base + "hands.js").then(function () { HN = new self.Hands({ locateFile: function (f) { return base + f; } }); HN.setOptions({ staticImageMode: true, maxNumHands: 1, modelComplexity: 0, minDetectionConfidence: 0.4 }); return HN.initialize(); }); RDY.catch(function () { RDY = HN = null; }); }
    return RDY;
  }
  function ask(pic, base) {
    return warm(base).then(function () {
      var w = pic.width, h = pic.height; return new Promise(function (ok, no) { var t = setTimeout(function () { no(new Error("slow")); }, 45000); HN.onResults(function (r) { clearTimeout(t); var l = r.multiHandLandmarks && r.multiHandLandmarks[0]; ok(l ? l.map(function (p) { return [p.x * w, p.y * h]; }) : null); }); HN.send({ image: pic }).catch(function (e) { clearTimeout(t); RDY = HN = null; no(e); }); });
    }).then(function (l) { try { HN.reset(); } catch (e) { /* */ } return l; });
  }
  // the finder wants to see a whole hand with room around it: the photo is put on a wider sheet, its own edge colours carried outwards
  function room(cv, f) {
    var m = 900, k = m / (Math.max(cv.width, cv.height) * f), w = Math.round(cv.width * k), h = Math.round(cv.height * k), c = document.createElement("canvas"), W = Math.round(cv.width * k * f), H = Math.round(cv.height * k * f), x0 = Math.round((W - w) / 2), y0 = Math.round((H - h) / 2); c.width = W; c.height = H; var x = c.getContext("2d");
    x.fillStyle = "#9a938c"; x.fillRect(0, 0, W, H); x.imageSmoothingQuality = "high"; x.drawImage(cv, x0, y0, w, h); return { cv: c, back: function (p) { return [(p[0] - x0) / k, (p[1] - y0) / k]; } };
  }
  function good(P, cv) { if (!P) return false; var d = function (a, b) { return Math.hypot(P[a][0] - P[b][0], P[a][1] - P[b][1]); }, l = d(0, 9), w = d(5, 17), q = [0, 5, 9, 13, 17].filter(function (i) { return P[i][0] > -0.06 * cv.width && P[i][0] < 1.06 * cv.width && P[i][1] > -0.06 * cv.height && P[i][1] < 1.06 * cv.height; }).length; return q === 5 && w > 0.3 * l && w < 1.5 * l && l > 0.12 * Math.max(cv.width, cv.height); }
  // find(sheet): another way to ask, for the background thread
  function joints(canvas, base, find, sizes) {
    var F = sizes || [1, 1.35, 1.8, 2.4], i = 0, next = function () { if (i >= F.length) return null; var q = room(canvas, F[i++]); return (find ? find(q.cv) : ask(q.cv, base)).then(function (l) { l = l && l.map(q.back); return good(l, canvas) ? l : next(); }); };
    return Promise.resolve().then(next);
  }
  // an upright line ends where it has run into the heart line
  function trim(l) {
    if (!l.heart.on) return; var hp = l.heart.pts, near = function (p) { return hp.some(function (a, i) { var b = hp[i + 1]; if (!b) return false; var vx = b[0] - a[0], vy = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * vx + (p[1] - a[1]) * vy) / (vx * vx + vy * vy || 1))); return Math.hypot(a[0] + t * vx - p[0], a[1] + t * vy - p[1]) < 0.03; }); };
    ["fate", "sun"].forEach(function (k) { var p = l[k].pts; while (p.length > 3 && near(p[p.length - 1]) && near(p[p.length - 2])) p.pop(); });
  }
  // the lines from the two pictures of the palm (pixels only: runs in the background thread too)
  function classic(a, b) { var l = G1.trace(a); try { G2 = G2 || grid(760); var f = G2.fine(b, l); ["heart", "head", "life", "fate", "sun"].forEach(function (k) { if (f[k]) l[k].pts = f[k]; }); l.H = f.H; trim(l); } catch (e) { /* the small picture is enough */ } return l; }
  // with the network (palm-net.js): it says which crease is which line and where it ends; the exact place comes from the large picture
  function lines(a, b) {
    var N = null; try { N = self.JTPalmNet && self.JTPalmNet.find(a, 300); } catch (e) { N = null; }
    if (!N || (!N.heart && !N.head && !N.life)) return classic(a, b);
    G2 = G2 || grid(760); var f = G2.exact(b, N), l = {}; ["heart", "head", "life", "fate", "sun"].forEach(function (k) { var z = f[k], n = N[k]; l[k] = z ? { pts: z.pts, sure: z.sure, on: true, net: Math.round(n.sure * 100) / 100 } : { pts: FREE[k], sure: 0, on: false }; }); l.H = f.H; l.net = 1; return l;
  }
  // where a line that was not found is offered, if the visitor adds it himself
  var FREE = {}; Object.keys(COURSE).forEach(function (k) { var c = G1.spline(COURSE[k][0][0]), o = [], n = k === "sun" ? 5 : 7; for (var i = 0; i < n; i++) o.push(c[Math.round(i * (c.length - 1) / (n - 1))].map(function (v) { return Math.round(v * 1000) / 1000; })); FREE[k] = o; });
  // P: 21 joints, or [wrist, index base, little finger base] set by hand. a, b: the palm laid in the frame, small and large
  function frame(canvas, P) {
    var full = P.length === 21, M = full ? affine(IDX.map(function (i) { return P[i]; }), T) : affine(P, [T[0], T[2], T[5]]), hi = canvas.hi || { cv: canvas, k: 1 };
    var pic = function (S, src, k) { var K = S / 1.12, HH = Math.floor(1.2 * K), c = cut(src, k, M, [X0, Y0, X0 + 1.12, Y0 + HH / K], S, HH); return c.getContext("2d").getImageData(0, 0, S, HH).data; };
    return { M: M, I: inv(M), a: pic(300, canvas, 1), b: pic(760, hi.cv, hi.k) };
  }
  function result(f, P, l) {
    var w = P[0], m = ap(f.I, [0, 0]), i5 = ap(f.I, T[2]), i17 = ap(f.I, T[5]);
    // thumb side seen with the fingers up: on the left it is a left hand
    var ax = m[0] - w[0], ay = m[1] - w[1], bx = i17[0] - i5[0], by = i17[1] - i5[1], hand = ax * by - ay * bx > 0 ? "left" : "right";
    return { hand: hand, lines: l, M: f.M, I: f.I, sharp: l.heart.sure + l.life.sure, shape: P.length === 21 ? shape(P) : {} };
  }
  function read(canvas, P) { var f = frame(canvas, P); return result(f, P, lines(f.a, f.b)); }
  function shape(P) { var d = function (a, b) { return Math.hypot(P[a][0] - P[b][0], P[a][1] - P[b][1]); }, len = d(0, 9), f = (d(9, 10) + d(10, 11) + d(11, 12)) / len, w = d(5, 17) / len, fl = function (a) { return d(a, a + 1) + d(a + 1, a + 2) + d(a + 2, a + 3); }; return { i: Math.round(fl(5) / fl(13) * 1000) / 1000, t: Math.round(fl(17) / fl(13) * 1000) / 1000, f: Math.round(f * 100) / 100, w: Math.round(w * 100) / 100 }; }
  // one part of the palm, enlarged and laid in the common frame (thumb on the left, for both hands)
  function cut(src, k, M, r, w, h) { var z = w / (r[2] - r[0]), c = document.createElement("canvas"); c.width = w; c.height = h || Math.round(z * (r[3] - r[1])); var x = c.getContext("2d"); x.fillStyle = "#888"; x.fillRect(0, 0, c.width, c.height); x.imageSmoothingQuality = "high"; x.setTransform(M[0][0] * z * k, M[1][0] * z * k, M[0][1] * z * k, M[1][1] * z * k, (M[0][2] - r[0]) * z, (M[1][2] - r[1]) * z); x.drawImage(src, 0, 0); x.setTransform(1, 0, 0, 1, 0, 0); return c; }
  self.JTLines = { cut: cut, joints: joints, ask: ask, warm: warm, lines: lines, frame: frame, result: result, read: read, snap: function (H, P) { if (H[0][0].length > 2e5) G2 = G2 || grid(760); return (H[0][0].length > 2e5 ? G2 : G1).snap(H, P); }, ap: ap, inv: inv, spline: G1.spline, T: T };
})();
