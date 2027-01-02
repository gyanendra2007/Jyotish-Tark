/* Jyotish Tark — finds the small creases of the palm in the photo, on the visitor's device, and names minor lines and signs by plain geometry:
   a crease filter, thin lines linked to segments, then rules about place, direction, length and crossings. No guess of an AI is used.
   The palm lies in the common frame of palm-lines.js: middle finger base (0,0), wrist (0,1), thumb on the left. */
(function () {
  "use strict";
  var FULL = [-0.62, -0.3, 0.64, 1.14], U, X0, Y0, W, H, N, SK = null;   // U: pixels per unit of the frame
  function view(r, u) { U = u; X0 = r[0]; Y0 = r[1]; W = Math.round((r[2] - r[0]) * u); H = Math.round((r[3] - r[1]) * u); N = W * H; }
  view(FULL, 900);
  // the second look: each part of the palm, enlarged from the full photo
  var ZU = 1350, ZONES = [["guru", [-0.45, -0.16, -0.06, 0.2]], ["sun", [-0.13, -0.16, 0.32, 0.22]], ["budh", [0.2, -0.05, 0.58, 0.38]], ["mid", [-0.2, 0.12, 0.34, 0.52]], ["shukra", [-0.4, 0.16, 0.04, 0.62]], ["chandra", [0.06, 0.44, 0.56, 0.92]], ["base", [-0.3, 0.56, 0.24, 1.0]]];
  function blur(a, sg) {
    var r = Math.ceil(sg * 2.6), k = new Float32Array(2 * r + 1), s = 0, i, x, y, j, q; for (i = -r; i <= r; i++) s += k[i + r] = Math.exp(-i * i / (2 * sg * sg)); for (i = 0; i < k.length; i++) k[i] /= s;
    var t = new Float32Array(N), o = new Float32Array(N);
    for (y = 0; y < H; y++) for (x = 0; x < W; x++) { q = 0; if (x >= r && x < W - r) for (i = -r, j = y * W + x - r; i <= r; i++, j++) q += a[j] * k[i + r]; else for (i = -r; i <= r; i++) { j = x + i; j = j < 0 ? -j : j >= W ? 2 * W - 2 - j : j; q += a[y * W + j] * k[i + r]; } t[y * W + x] = q; }
    for (y = 0; y < H; y++) { var c = y >= r && y < H - r; for (x = 0; x < W; x++) { q = 0; if (c) for (i = -r, j = (y - r) * W + x; i <= r; i++, j += W) q += t[j] * k[i + r]; else for (i = -r; i <= r; i++) { j = y + i; j = j < 0 ? -j : j >= H ? 2 * H - 2 - j : j; q += t[j * W + x] * k[i + r]; } o[y * W + x] = q; } }
    return o;
  }
  // large blurs are done on a picture a quarter as wide and high, then drawn up again
  function wide(a, sg) {
    var w = Math.ceil(W / 4), h = Math.ceil(H / 4), n = w * h, c = new Float32Array(n), x, y, i, j, q; for (y = 0; y < h; y++) for (x = 0; x < w; x++) { var s = 0, k = 0; for (j = 0; j < 4; j++) for (i = 0; i < 4; i++) { var X = 4 * x + i, Y = 4 * y + j; if (X < W && Y < H) { s += a[Y * W + X]; k++; } } c[y * w + x] = s / k; }
    var g = sg / 4, r = Math.ceil(g * 2.6), kr = new Float32Array(2 * r + 1), t = new Float32Array(n), o = new Float32Array(n), m = 0; for (i = -r; i <= r; i++) m += kr[i + r] = Math.exp(-i * i / (2 * g * g)); for (i = 0; i < kr.length; i++) kr[i] /= m;
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) { q = 0; for (i = -r; i <= r; i++) { j = x + i; j = j < 0 ? -j : j >= w ? 2 * w - 2 - j : j; q += c[y * w + j] * kr[i + r]; } t[y * w + x] = q; }
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) { q = 0; for (i = -r; i <= r; i++) { j = y + i; j = j < 0 ? -j : j >= h ? 2 * h - 2 - j : j; q += t[j * w + x] * kr[i + r]; } o[y * w + x] = q; }
    var out = new Float32Array(N); for (y = 0; y < H; y++) { var fy = Math.max(0, Math.min(h - 1.001, (y - 1.5) / 4)), y0 = fy | 0, v = fy - y0; for (x = 0; x < W; x++) { var fx = Math.max(0, Math.min(w - 1.001, (x - 1.5) / 4)), x0 = fx | 0, u = fx - x0, z = y0 * w + x0; out[y * W + x] = (o[z] * (1 - u) + o[z + 1] * u) * (1 - v) + (o[z + w] * (1 - u) + o[z + w + 1] * u) * v; } } return out;
  }
  // what belongs to the hand: the colour of the middle of the palm, without its border
  function skin(d) {
    var cb = new Float32Array(N), cr = new Float32Array(N), yy = new Float32Array(N), i, A = [], B = [], L = []; for (i = 0; i < N; i++) { var r = d[4 * i], g = d[4 * i + 1], b = d[4 * i + 2]; yy[i] = 0.3 * r + 0.59 * g + 0.11 * b; cb[i] = (b - yy[i]) / (yy[i] + 20); cr[i] = (r - yy[i]) / (yy[i] + 20); }
    if (!SK) for (var y = 0.15; y < 0.8; y += 0.03) for (var x = -0.15; x < 0.3; x += 0.03) { i = Math.round((y - Y0) * U) * W + Math.round((x - X0) * U); A.push(cb[i]); B.push(cr[i]); L.push(yy[i]); }
    var m = function (v) { v.sort(function (a, b) { return a - b; }); return v[v.length >> 1]; }, q0 = SK || (SK = [m(A), m(B), m(L)]), a0 = q0[0], b0 = q0[1], l0 = q0[2], o = new Float32Array(N);
    for (i = 0; i < N; i++) o[i] = Math.abs(cb[i] - a0) < 0.17 && Math.abs(cr[i] - b0) < 0.19 && yy[i] > l0 * 0.3 && yy[i] < l0 * 1.75 ? 1 : 0; // deep creases are darker and redder than the skin round them: such thin gaps belong to the hand (closing, on a quarter of the width and height)
    var qw = Math.ceil(W / 4), qh = Math.ceil(H / 4), a = new Uint8Array(qw * qh), x, run = function (src, v, r) { var t = new Uint8Array(src.length), u = new Uint8Array(src.length), X, Y, j; for (Y = 0; Y < qh; Y++) for (X = 0; X < qw; X++) { for (j = -r; j <= r; j++) if (X + j >= 0 && X + j < qw && src[Y * qw + X + j] === v) break; t[Y * qw + X] = j <= r ? v : 1 - v; } for (Y = 0; Y < qh; Y++) for (X = 0; X < qw; X++) { for (j = -r; j <= r; j++) if (Y + j >= 0 && Y + j < qh && t[(Y + j) * qw + X] === v) break; u[Y * qw + X] = j <= r ? v : 1 - v; } return u; };
    for (y = 0; y < qh; y++) for (x = 0; x < qw; x++) { var k9 = 0; for (i = 0; i < 16; i++) { var xx = 4 * x + (i & 3), yy9 = 4 * y + (i >> 2); if (xx < W && yy9 < H) k9 += o[yy9 * W + xx]; } a[y * qw + x] = k9 >= 6 ? 1 : 0; }
    a = run(run(a, 1, 4), 0, 4); for (y = 0; y < H; y++) for (x = 0; x < W; x++) if (a[(y >> 2) * qw + (x >> 2)]) o[y * W + x] = 1; o = wide(o, 9); return o;
  }
  // one look at the skin: g is a grey picture; light is made even, then dark creases are brought out at three widths
  function look(g) {
    var i, x, y, m = wide(g, 14), e = new Float32Array(N), v = new Float32Array(N); for (i = 0; i < N; i++) { v[i] = g[i] - m[i]; e[i] = v[i] * v[i]; } e = wide(e, 30); for (i = 0; i < N; i++) v[i] = Math.max(-4, Math.min(4, v[i] / (Math.sqrt(e[i]) + 1.6)));
    var R = new Float32Array(N), T = new Float32Array(N);
    [1.8, 2.8, 4.2].forEach(function (sg) { var q = blur(v, sg), k = Math.pow(sg, 1.6); for (y = 2; y < H - 2; y++) for (x = 2; x < W - 2; x++) { i = y * W + x; var a = k * (q[i + 1] + q[i - 1] - 2 * q[i]), b = k * (q[i + W] + q[i - W] - 2 * q[i]), c = k * (q[i + W + 1] + q[i - W - 1] - q[i + W - 1] - q[i - W + 1]) / 4, h = Math.sqrt((a - b) * (a - b) / 4 + c * c), l1 = (a + b) / 2 + h, l2 = (a + b) / 2 - h, r = l1 - 0.7 * Math.abs(l2); if (r > R[i]) { R[i] = r; T[i] = 0.5 * Math.atan2(2 * c, a - b); } } });
    return [R, T];
  }
  // the same skin is looked at three times: as it is, with the shadows lifted, and in the colour in which creases are darkest; what every look shows counts most
  function ridge(d, few, S) {
    var i, L = [function (r, g, b) { return 0.15 * r + 0.6 * g + 0.25 * b; }, function (r, g, b) { return 255 * Math.pow((0.3 * r + 0.6 * g + 0.1 * b) / 255, 0.55); }, function (r, g, b) { return 0.35 * g + 0.65 * b; }], R = null, T = null, top = null; if (few) L = L.slice(0, 2);
    L.forEach(function (f) { var g = new Float32Array(N); for (i = 0; i < N; i++) g[i] = f(d[4 * i], d[4 * i + 1], d[4 * i + 2]); if (S) { // what is not hand gets the colour of the skin beside it, so that the edge of the hand does not hide its creases
      var a = new Float32Array(N), c, w = new Float32Array(N); for (i = 0; i < N; i++) { w[i] = S[i] > 0.6 ? 1 : 0; a[i] = g[i] * w[i]; } a = wide(a, 16); c = wide(w, 16); for (i = 0; i < N; i++) if (!w[i]) g[i] = c[i] > 0.02 ? a[i] / c[i] : 120; }
      var k = look(g); if (!R) { R = k[0]; T = k[1]; top = new Float32Array(R); return; } for (i = 0; i < N; i++) { if (k[0][i] > top[i]) { top[i] = k[0][i]; T[i] = k[1][i]; } R[i] += k[0][i]; } });
    for (i = 0; i < N; i++) R[i] /= L.length; return [R, T];
  }
  function at(R, x, y) { var a = Math.floor(x), b = Math.floor(y); if (a < 0 || b < 0 || a >= W - 1 || b >= H - 1) return 0; var u = x - a, v = y - b, i = b * W + a; return (R[i] * (1 - u) + R[i + 1] * u) * (1 - v) + (R[i + W] * (1 - u) + R[i + W + 1] * u) * v; }
  function px(p) { return [(p[0] - X0) * U, (p[1] - Y0) * U]; }
  function un(p) { return [p[0] / U + X0, p[1] / U + Y0]; }
  // thin lines -> segments, strongest first
  function link(R, T, S, q, low) {
    var hi = 0.42 * q, lo = 0.2 * q, P = new Uint8Array(N), list = [], i, x, y; for (y = 3; y < H - 3; y++) for (x = 3; x < W - 3; x++) { i = y * W + x; if (R[i] < lo || S[i] < (low || 0.93)) continue; if (low && S[i] < 0.93 && Math.abs(Math.sin(T[i])) < 0.55) continue; var nx = Math.cos(T[i]), ny = Math.sin(T[i]); if (R[i] >= at(R, x + nx, y + ny) && R[i] > at(R, x - nx, y - ny)) { P[i] = 1; if (R[i] > hi) list.push(i); } }
    list.sort(function (a, b) { return R[b] - R[a]; }); var out = [], used = new Uint8Array(N);
    function walk(i, dx, dy) {
      var pts = [], miss = 0, cx = i % W, cy = (i / W) | 0; for (;;) { var best = -1, bs = 0; for (var r = 1; r <= 3 && best < 0; r++) for (var v = -r; v <= r; v++) for (var u = -r; u <= r; u++) { if (Math.max(Math.abs(u), Math.abs(v)) !== r) continue; var l = Math.hypot(u, v), co = (u * dx + v * dy) / l; if (co < 0.72) continue; var j = (cy + v) * W + cx + u; if (!P[j] || used[j]) continue; var ta = Math.abs(-Math.sin(T[j]) * dx + Math.cos(T[j]) * dy); if (ta < 0.75) continue; var s = R[j] * co * ta; if (s > bs) { bs = s; best = j; } }
        if (best < 0) break; cx = best % W; cy = (best / W) | 0; var tx = -Math.sin(T[best]), ty = Math.cos(T[best]); if (tx * dx + ty * dy < 0) { tx = -tx; ty = -ty; } dx = 0.75 * dx + 0.25 * tx; dy = 0.75 * dy + 0.25 * ty; var n = Math.hypot(dx, dy); dx /= n; dy /= n; pts.push([cx, cy]); for (var a = -1; a <= 1; a++) for (var b = -1; b <= 1; b++) used[(cy + a) * W + cx + b] = 1; if (pts.length > 1200) break; }
      return pts;
    }
    list.forEach(function (i) { if (used[i]) return; used[i] = 1; var tx = -Math.sin(T[i]), ty = Math.cos(T[i]), a = walk(i, tx, ty), b = walk(i, -tx, -ty), p = b.reverse().concat([[i % W, (i / W) | 0]], a); if (p.length >= 15) out.push(p); });
    return out;
  }
  function dir(p, e) { var n = p.length, k = Math.min(23, n - 1), a = e ? p[n - 1] : p[0], b = e ? p[n - 1 - k] : p[k], l = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1; return [(a[0] - b[0]) / l, (a[1] - b[1]) / l]; }
  // pieces of one crease are joined when the gap is small and the direction goes on
  function join(L) {
    var go = true; while (go) { go = false; outer: for (var i = 0; i < L.length; i++) for (var j = 0; j < L.length; j++) { if (i === j) continue; for (var e = 0; e < 2; e++) for (var f = 0; f < 2; f++) { var a = e ? L[i][L[i].length - 1] : L[i][0], b = f ? L[j][L[j].length - 1] : L[j][0], g = Math.hypot(a[0] - b[0], a[1] - b[1]); if (g > 34) continue; var d1 = dir(L[i], e), d2 = dir(L[j], f), al = -(d1[0] * d2[0] + d1[1] * d2[1]), on = g < 5 ? 1 : ((b[0] - a[0]) * d1[0] + (b[1] - a[1]) * d1[1]) / g; if (al < 0.88 || on < 0.85) continue; var A = e ? L[i] : L[i].slice().reverse(), B = f ? L[j].slice().reverse() : L[j]; L[i] = A.concat(B); L.splice(j, 1); go = true; break outer; } } }
    return L;
  }
  function near(P, p) { var m = 9; for (var i = 1; i < P.length; i++) { var a = P[i - 1], b = P[i], vx = b[0] - a[0], vy = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * vx + (p[1] - a[1]) * vy) / (vx * vx + vy * vy || 1))), d = Math.hypot(a[0] + t * vx - p[0], a[1] + t * vy - p[1]); if (d < m) m = d; } return m; }
  // cv: the palm laid in the frame (JTLines.cut with rect()), main: { heart: pts, ... } in the frame
  function segments(data, main, small) { view(FULL, 900); SK = null; return look1(data, main, small, 0); }
  // zones: [[rect, pixels], ...] in the order of ZONES; what both looks show is sure, what only the first showed counts less, what only the enlarged part shows must be clear
  function zoom(g, zones, main, step) {
    var add = [], seen = [], cov = function (s, L) { var h = 0; s.p.forEach(function (p) { if (L.some(function (t) { return dist(t.p, p) < 0.011; })) h++; }); return h / s.p.length; };
    zones.forEach(function (z, i) { if (step) step(i); view(z[0], ZU); var L = look1(z[1], main, 0.045, g.q).segs, r = z[0], IN = function (s) { return s.p.filter(function (p) { return p[0] > r[0] + 0.015 && p[0] < r[2] - 0.015 && p[1] > r[1] + 0.015 && p[1] < r[3] - 0.015; }).length / s.p.length > 0.6; }; seen.push([IN, L]); });
    view(FULL, 900);
    g.segs.forEach(function (s) { var z = seen.filter(function (q) { return q[0](s); }); if (!z.length) return; var c = Math.max.apply(null, z.map(function (q) { return cov(s, q[1]); })); s.two = c > 0.55; if (!s.two) s.s *= 0.6 + 0.4 * c; });
    seen.forEach(function (q) { q[1].forEach(function (t) { if (t.s > 0.62 && cov(t, g.segs) < 0.35 && cov(t, add) < 0.35) { t.two = true; add.push(t); } }); });
    g.segs = g.segs.concat(add); g.more = add.length; return g;
  }
  function look1(data, main, small, q9, low) {
    var ready = data.R ? data : null, S = low || (ready ? ready.S : skin(data)), RT = ready ? [ready.R, ready.T] : ridge(data, q9, low), R = RT[0], T = RT[1], v = []; ["heart", "head", "life"].forEach(function (k) { (main[k] || []).forEach(function (p, i, a) { if (!i) return; for (var t = 0; t < 1; t += 0.1) { var q = px([a[i - 1][0] + t * (p[0] - a[i - 1][0]), a[i - 1][1] + t * (p[1] - a[i - 1][1])]), m = 0; for (var y = -5; y <= 5; y++) for (var x = -5; x <= 5; x++) m = Math.max(m, at(R, q[0] + x, q[1] + y)); v.push(m); } }); });
    v.sort(function (a, b) { return a - b; }); var q = q9 || Math.max(0.35, (v.length ? v[v.length >> 1] : 0.8) * (ready ? 0.66 : 1)), L = join(link(R, T, S, q, low ? 0.5 : 0)), out = L.map(function (p) {
      var n = p.length, s = 0, len = 0, c = []; p.forEach(function (a, i) { s += at(R, a[0], a[1]) / n; if (i) len += Math.hypot(a[0] - p[i - 1][0], a[1] - p[i - 1][1]); }); for (var i = 0; i < n; i += Math.max(1, Math.floor(n / 14))) c.push(un(p[i])); c.push(un(p[n - 1])); len /= U;
      var a = c[0], b = c[c.length - 1], on = {}; Object.keys(main).forEach(function (k) { if (!main[k]) return; var h = 0; c.forEach(function (z) { if (near(main[k], z) < 0.022) h++; }); on[k] = h / c.length; });
      return { p: c, len: len, s: s / q, ang: Math.atan2(b[1] - a[1], b[0] - a[0]) * 57.3, chord: Math.hypot(b[0] - a[0], b[1] - a[1]), main: on, on: Object.keys(on).some(function (k) { return on[k] > 0.55; }) };
    }).filter(function (z) { return z.len > (small || 0.05); });
    // the fine even stripes of the skin (as on a finger print) are no lines: many neighbours, same direction, same distance
    out.forEach(function (z) { var m = z.p[z.p.length >> 1], n = 0; if (z.s > 0.72 || z.len > 0.22) return; out.forEach(function (w) { if (w === z || w.len > 0.25) return; var d = Math.abs(w.ang - z.ang) % 180; if (d > 90) d = 180 - d; if (d > 15) return; if (dist(w.p, m) < 0.034) n++; }); z.hatch = n >= 3; });
    return { q: q, skin: S, R: R, segs: out.filter(function (z) { return !z.hatch; }) };
  }
  // ---------- names by geometry ----------
  function dist(P, p) { var m = 9; for (var i = 1; i < P.length; i++) { var a = P[i - 1], b = P[i], vx = b[0] - a[0], vy = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * vx + (p[1] - a[1]) * vy) / (vx * vx + vy * vy || 1))), d = Math.hypot(a[0] + t * vx - p[0], a[1] + t * vy - p[1]); if (d < m) m = d; } return m; }
  function yAt(P, x) { var b = null; for (var i = 1; i < P.length; i++) { var p = P[i - 1], q = P[i]; if (x >= Math.min(p[0], q[0]) && x <= Math.max(p[0], q[0]) && p[0] !== q[0]) { var y = p[1] + (q[1] - p[1]) * (x - p[0]) / (q[0] - p[0]); if (b === null || y < b) b = y; } } return b; }
  function yAtN(P, x) { var y = yAt(P, x); return y === null ? P[P.length - 1][1] : y; }
  function cross(P, Q) { for (var i = 1; i < P.length; i++) for (var j = 1; j < Q.length; j++) { var a = P[i - 1], b = P[i], c = Q[j - 1], d = Q[j], r = [b[0] - a[0], b[1] - a[1]], s = [d[0] - c[0], d[1] - c[1]], k = r[0] * s[1] - r[1] * s[0]; if (Math.abs(k) < 1e-9) continue; var t = ((c[0] - a[0]) * s[1] - (c[1] - a[1]) * s[0]) / k, u = ((c[0] - a[0]) * r[1] - (c[1] - a[1]) * r[0]) / k, e = 0.15; if (t >= -e && t <= 1 + e && u >= -e && u <= 1 + e) return [a[0] + t * r[0], a[1] + t * r[1]]; } return null; }
  function turn(a, b) { var d = Math.abs(a - b) % 180; return d > 90 ? 180 - d : d; }
  function inside(s, r, all) { var n = s.p.filter(function (p) { return p[0] >= r[0] && p[0] <= r[2] && p[1] >= r[1] && p[1] <= r[3]; }).length; return n / s.p.length >= (all || 0.7); }
  function thin(p, n) { if (p.length <= n) return p; var o = []; for (var i = 0; i < n; i++) o.push(p[Math.round(i * (p.length - 1) / (n - 1))]); return o; }
  // the sun line: an upright crease that ends on the Sun mount (under the ring finger). Often only its upper end is there, above the heart line;
  // lower pieces that carry on in the same course belong to it. Gives points from below upwards, or null
  function sunline(g, m) {
    var up = function (s) { return s.p[0][1] > s.p[s.p.length - 1][1] ? s.p : s.p.slice().reverse(); }, C = g.segs.filter(function (s) { return turn(s.ang, 90) < 38 && s.s > 0.36 && !["heart", "head", "life"].some(function (k) { return m[k] && s.p.filter(function (p) { return dist(m[k], p) < 0.02; }).length > 0.5 * s.p.length; }) && !(m.fate && s.p.filter(function (p) { return dist(m.fate, p) < 0.028; }).length > 0.4 * s.p.length); }).map(function (s) { return { p: up(s), s: s.s, len: s.len }; });
    var best = null; C.forEach(function (a) {
      var t = a.p[a.p.length - 1], b = a.p[0]; if (t[0] < 0.1 || t[0] > 0.285 || t[1] > 0.15 + (t[0] - 0.2) * 0.4 || t[1] < -0.09 || b[1] < 0.06) return;
      var P = a.p.slice(), sum = a.s * a.len, len = a.len, used = [a], go = true; while (go) { go = false; var lo = P[0], n = Math.min(P.length - 1, 4), dx = lo[0] - P[n][0], dy = lo[1] - P[n][1], l = Math.hypot(dx, dy) || 1, nx = null, bs = 0; dx /= l; dy /= l; C.forEach(function (c) { if (used.indexOf(c) >= 0) return; var h = c.p[c.p.length - 1], gx = h[0] - lo[0], gy = h[1] - lo[1], gp = Math.hypot(gx, gy); if (gp > 0.1 || gy < -0.045 || c.p[0][1] < lo[1] + 0.04) return; var side = Math.abs(gx * dy - gy * dx); if (side > 0.03) return; var q = c.s * c.len / (1 + 8 * gp); if (q > bs) { bs = q; nx = c; } }); if (nx) { used.push(nx); P = nx.p.filter(function (p) { return p[1] > lo[1] - 0.005; }).concat(P); sum += nx.s * nx.len; len += nx.len; go = true; } }
      var mid = Math.abs(t[0] - 0.2), v = sum * (1 - 1.6 * mid); if (len > 0.095 && sum / len > 0.44 && (!best || v > best.v)) best = { v: v, p: P, s: sum / len, len: len };
    }); return best;
  }
  // g: segments(), m: main lines; gives [{ id, s: strength 0..1, L: [the creases that make it], age }]
  function signs(g, m) {
    var A = g.segs.filter(function (s) { return !s.on && !["heart", "head", "life", "fate", "sun"].some(function (k) { return m[k] && s.p.filter(function (p) { return dist(m[k], p) < 0.026; }).length > 0.6 * s.p.length; }); }).map(function (s) { var a = s.ang; if (a > 90) a -= 180; if (a <= -90) a += 180; return { p: s.p, len: s.len, s: s.s, a: a, bow: s.len / Math.max(0.01, s.chord), main: s.main }; }), o = [], life = m.life || [[-0.34, 0.15], [-0.16, 0.22], [-0.05, 0.42], [0, 0.66], [-0.02, 0.88]], head = m.head, heart = m.heart;
    var pick = function (r, f) { return A.filter(function (s) { return inside(s, r) && f(s) && !s.p.every(function (p) { return p[1] < -0.12 + Math.max(0, p[0]) * 0.5; }); }).sort(function (a, b) { return b.s * b.len - a.s * a.len; }); };
    var put = function (id, L, k, age, pt) { if (!L.length) return; var s = L.reduce(function (a, b) { return a + b.s; }, 0) / L.length; o.push({ id: id, s: Math.round(Math.min(1, s * (k || 1)) * 100) / 100, L: L.map(function (x) { return x.p; }), age: age, pt: pt }); };
    var upr = function (s) { return Math.abs(s.a) > 58; }, flat = function (s) { return Math.abs(s.a) < 36; };
    var hy = function (x) { var y = heart ? yAt(heart, x) : null; return y === null ? 0.1 + Math.max(0, x) * 0.62 : y; }, above = function (s, d) { return s.p.every(function (p) { return p[1] < hy(p[0]) - (d || 0); }); };
    // along and from the life line
    var L0 = [0]; for (var i = 1; i < life.length; i++) L0.push(L0[i - 1] + Math.hypot(life[i][0] - life[i - 1][0], life[i][1] - life[i - 1][1])); var T = L0[L0.length - 1];
    var on = function (p) { var b = 9, at0 = 0; for (var i = 1; i < life.length; i++) for (var t = 0; t <= 1; t += 0.1) { var d = Math.hypot(life[i - 1][0] + t * (life[i][0] - life[i - 1][0]) - p[0], life[i - 1][1] + t * (life[i][1] - life[i - 1][1]) - p[1]); if (d < b) { b = d; at0 = (L0[i - 1] + t * (L0[i] - L0[i - 1])) / T; } } return [b, at0]; };
    var age = function (f) { return f < 0.5 ? 72 * f : 36 + (f - 0.5) * 68; }, left = function (p) { var x = null; for (var i = 1; i < life.length; i++) { var a = life[i - 1], b = life[i]; if (p[1] >= Math.min(a[1], b[1]) && p[1] <= Math.max(a[1], b[1]) && a[1] !== b[1]) x = Math.max(x === null ? -9 : x, a[0] + (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1])); } return x === null ? 0 : x - p[0]; };
    // one end on a line, the other away from it: a branch. f: what the free end must be
    var bran = function (P, f) { return !P ? [] : A.filter(function (s) { var a = s.p[0], b = s.p[s.p.length - 1], x = dist(P, a), y = dist(P, b), o = x < y ? a : b, e = o === a ? b : a; s.meet = o; return Math.min(x, y) < 0.034 && Math.max(x, y) > 0.045 && f(o, e, s); }).sort(function (a, b) { return b.s * b.len - a.s * a.len; }); };
    var one = function (id, L) { L = L.slice(0, 1); if (L.length) put(id, L, 1, null, L[0].meet); };
    var hf = bran(head, function (o, e, s) { return o[0] > -0.06 && o[0] < 0.3 && e[0] > o[0] + 0.05 && e[1] > o[1] + 0.07 && e[1] > yAtN(head, e[0]) + 0.04 && s.len > 0.13 && s.s > 0.5; }); put("head_fork", hf.slice(0, 1));
    put("heart_fork", bran(heart, function (o, e, s) { return o[0] < 0.13 && e[0] < o[0] - 0.03 && e[1] < o[1] - 0.04 && e[1] > -0.07 && s.len > 0.08 && s.s > 0.5; }).slice(0, 1));
    put("heart_low", bran(heart, function (o, e, s) { return o[0] < 0.2 && e[0] < -0.17 && e[1] > 0.03 && s.len > 0.17 && s.s > 0.5; }).slice(0, 1));
    one("fate_sun", bran(m.fate, function (o, e, s) { return o[1] < 0.75 && e[0] > 0.11 && e[0] < 0.3 && e[1] < 0.16 && e[1] < o[1] - 0.1 && s.s > 0.5; }));
    one("fate_guru", bran(m.fate, function (o, e, s) { return o[1] < 0.75 && e[0] < -0.13 && e[1] < 0.1 && e[1] > -0.03 && s.bow < 1.08 && o[1] > 0.14 && s.len > 0.1 && s.s > 0.5; }));
    put("fate_two", m.fate ? A.filter(function (s) { if (hf[0] === s || s.len < 0.17 || s.s < 0.5 || Math.abs(s.a) < 55) return false; var d = s.p.map(function (p) { return dist(m.fate, p); }); return Math.max.apply(null, d) < 0.085 && Math.min.apply(null, d) > 0.016 && dist(life, s.p[s.p.length >> 1]) > 0.03; }).sort(function (a, b) { return b.s * b.len - a.s * a.len; }).slice(0, 1) : []);
    // a second line close beside the head line
    put("head_two", head ? A.filter(function (s) { if (s.len < 0.19 || s.s < 0.5 || s === hf[0]) return false; var d = s.p.map(function (p) { return dist(head, p); }), m = s.p[s.p.length >> 1]; return Math.abs(d[0] - d[d.length - 1]) < 0.022 && Math.max.apply(null, d) < 0.06 && Math.min.apply(null, d) > 0.012 && m[0] > -0.12 && turn(s.a, 35) < 32; }).sort(function (a, b) { return b.s * b.len - a.s * a.len; }).slice(0, 1) : []);
    // branches of the head line that rise towards a mount
    [["head_guru", -0.4, -0.13, 0.1], ["head_sun", 0.12, 0.3, 0.17], ["head_budh", 0.3, 0.52, 0.3]].forEach(function (z) { put(z[0], bran(head, function (o, e, s) { return o[0] > -0.28 && e[0] > z[1] && e[0] < z[2] && e[1] < z[3] && e[1] > -0.06 && e[1] < o[1] - 0.09 && s.len > 0.12 && s.s > 0.55 && s.bow < 1.12 && Math.abs(s.a) > 30; }).slice(0, 1)); });
    // a line that comes from the outer lower palm and meets the fate line: a person who enters the road of work and life
    one("moon_join", bran(m.fate, function (o, e, s) { return o[1] > 0.14 && o[1] < 0.82 && e[0] > o[0] + 0.08 && e[1] > o[1] + 0.09 && e[0] > 0.14 && s.len > 0.13 && s.s > 0.5 && s.bow < 1.14 && hf.indexOf(s) < 0; }));
    // from the wrist up into the Moon
    put("tr_wrist", A.filter(function (s) { var a = s.p[0], b = s.p[s.p.length - 1], lo = a[1] > b[1] ? a : b, hi = lo === a ? b : a; return s.len > 0.15 && s.s > 0.5 && lo[1] > 0.9 && lo[0] > -0.02 && hi[0] > 0.15 && hi[1] < 0.83 && s.bow < 1.15; }).sort(function (a, b) { return b.s * b.len - a.s * a.len; }).slice(0, 1));
    // mounts
    var v = pick([0.1, -0.1, 0.3, 0.24], function (s) { return upr(s) && s.len > 0.06 && s.s > 0.5; }); if (v.length > 1) put("sun_v", v.slice(0, 4)); else if (v.length === 1 && v[0].len > 0.1 && v[0].s > 0.6) put("sun_one", v);
    v = pick([-0.1, -0.11, 0.09, 0.14], function (s) { return upr(s) && s.len > 0.1 && s.s > 0.5; }); if (v.length && v.length < 4) put("shani_v", v.slice(0, 1));
    v = pick([0.28, -0.02, 0.5, 0.33], function (s) { return Math.abs(s.a) > 48 && s.len > 0.055 && s.s > 0.42 && above(s); }); if (v.length > 2) put("budh_v", v.slice(0, 5)); else if (v.length === 1 && v[0].len > 0.09 && v[0].s > 0.6) put("budh_one", v);
    v = pick([-0.38, -0.09, -0.14, 0.15], function (s) { return Math.abs(s.a) > 62 && s.len > 0.12 && s.s > 0.6; }); if (v.length === 1) put("guru_v", v);
    [["guru", [-0.42, -0.08, -0.13, 0.16]], ["sun", [0.08, -0.08, 0.31, 0.17]], ["mid", null]].forEach(function (z) {
      var C = z[1] ? pick(z[1], function (s) { return s.len > 0.055 && s.s > 0.5; }) : A.filter(function (s) { return s.len > 0.07 && s.s > 0.5 && heart && head && s.p.every(function (p) { var a = yAt(heart, p[0]), b = yAt(head, p[0]); return a !== null && b !== null && p[1] > a + 0.005 && p[1] < b - 0.005; }); }), bestC = null;
      for (var i = 0; i < C.length; i++) for (var j = i + 1; j < C.length; j++) { if (turn(C[i].a, C[j].a) < 42) continue; var q = cross(C[i].p, C[j].p); if (!q) continue; var ends = [C[i], C[j]].every(function (s) { var a = s.p[0], b = s.p[s.p.length - 1]; return Math.min(Math.hypot(a[0] - q[0], a[1] - q[1]), Math.hypot(b[0] - q[0], b[1] - q[1])) > 0.018; }); if (!ends) continue; var third = C.filter(function (s, k) { return k !== i && k !== j && turn(s.a, C[i].a) > 22 && turn(s.a, C[j].a) > 22 && dist(s.p, q) < 0.014; }); var w = (C[i].s + C[j].s) * (third.length ? 2 : 1); if (!bestC || w > bestC.w) bestC = { w: w, L: [C[i], C[j]].concat(third.slice(0, 1)) }; }
      if (!bestC) return; if (z[0] === "mid") put("mystic", bestC.L); else if (bestC.L.length > 2) put(z[0] + "_star", bestC.L); else if (z[0] === "guru") put("guru_cross", bestC.L);
    });
    [["sun_trn", [0.08, -0.08, 0.31, 0.2]], ["shani_tri", [-0.12, -0.11, 0.11, 0.15]], ["budh_tri", [0.27, -0.02, 0.5, 0.33]]].forEach(function (z) { var C = pick(z[1], function (s) { return s.len > 0.055 && s.len < 0.25 && s.s > 0.5; }).slice(0, 12); for (var i = 0; i < C.length; i++) for (var j = i + 1; j < C.length; j++) for (var k = j + 1; k < C.length; k++) { if (turn(C[i].a, C[j].a) < 28 || turn(C[j].a, C[k].a) < 28 || turn(C[i].a, C[k].a) < 28) continue; var a = cross(C[i].p, C[j].p), b = a && cross(C[j].p, C[k].p), c = b && cross(C[i].p, C[k].p); if (!c) continue; var q = [Math.hypot(a[0] - b[0], a[1] - b[1]), Math.hypot(b[0] - c[0], b[1] - c[1]), Math.hypot(a[0] - c[0], a[1] - c[1])]; if (Math.min.apply(null, q) > 0.03) { put(z[0], [C[i], C[j], C[k]]); return; } } });
    put("girdle", pick([-0.1, -0.1, 0.32, 0.12], function (s) { return s.len > 0.22 && s.s > 0.5 && Math.abs(s.a) < 50 && above(s, 0.03); }).slice(0, 1));
    put("solomon", pick([-0.45, -0.14, -0.08, 0.1], function (s) { return s.len > 0.14 && s.s > 0.5 && s.a < -8 && s.a > -62 && s.bow > 1.02 && Math.max(s.p[0][0], s.p[s.p.length - 1][0]) > -0.17 && Math.min(s.p[0][0], s.p[s.p.length - 1][0]) < -0.29 && s.p.every(function (p) { return p[1] > -0.055; }); }).slice(0, 1));
    // the long slanting line towards the little finger
    var bu = A.filter(function (s) { return s.len > 0.2 && s.s > 0.5 && s.a < -32 && s.a > -84 && inside(s, [0.02, 0.16, 0.52, 0.95], 0.85) && left(s.p[s.p.length >> 1]) < -0.12; }).sort(function (a, b) { return b.len * b.s - a.len * a.s; }).slice(0, 1);
    var bow = bu.length && bu[0].bow > 1.07 && bu[0].p[0][0] > 0.24; if (bow) put("intuit", bu); else put("budh", bu);
    if (bu.length && head && m.fate) { var a1 = cross(bu[0].p, head), a2 = cross(bu[0].p, m.fate), a3 = cross(head, m.fate); if (a1 && a2 && a3) put("money_tri", bu); }
    if (bu.length && head && m.life) { var g1 = cross(bu[0].p, head), lw = bu[0].p[0][1] > bu[0].p[bu[0].p.length - 1][1] ? bu[0].p[0] : bu[0].p[bu[0].p.length - 1]; if (g1 && on(lw)[0] < 0.07) put("tri_great", bu); }
    // outer lower palm: creases that come in from the edge
    var edge = function (y) { var x0 = 0.3, i, r = Math.round((y - Y0) * U) * W; for (i = Math.round((x0 - X0) * U); i < W - 2; i++) if (g.skin[r + i] < 0.5) break; return i / U + X0; };
    var tr = pick([0.12, 0.47, 0.66, 0.98], function (s) { return Math.abs(s.a) < 32 && s.len > 0.065 && s.s > 0.5 && s.bow < 1.12; }).filter(function (s) { var e = s.p[0][0] > s.p[s.p.length - 1][0] ? s.p[0] : s.p[s.p.length - 1]; var n = e === s.p[0] ? s.p[s.p.length - 1] : s.p[0]; return edge(e[1]) - e[0] < 0.085 && hf.indexOf(s) < 0 && (!head || dist(head, n) > 0.085); });
    var lo = tr.filter(function (s) { return s.len > 0.15; }); if (lo.length) put("tr_long", lo.slice(0, 1)); else if (tr.length > 1) put("tr_short", tr.slice(0, 4));
    var par = A.filter(function (s) { if (s.len < 0.13 || s.s < 0.45 || s.p[0][1] < 0.2 && s.p[s.p.length - 1][1] < 0.2) return false; var mid = s.p[s.p.length >> 1], f = on(mid)[1], i = 1; while (i < life.length - 1 && L0[i] / T < f) i++; var la = Math.atan2(life[i][1] - life[i - 1][1], life[i][0] - life[i - 1][0]) * 57.3; return turn(s.a, la) < 24 && left(mid) > 0.025 && left(mid) < 0.34 && Math.abs(s.a) > 40; }).sort(function (a, b) { return b.len * b.s - a.len * a.s; });
    var ma = par.filter(function (s) { return s.len > 0.2 && s.s < 0.95 && left(s.p[s.p.length >> 1]) < 0.13; }); if (ma.length) put("mars", ma.slice(0, 1)); var inf = par.filter(function (s) { return s !== ma[0] && s.s > 0.55 && left(s.p[s.p.length >> 1]) < 0.21 && s.p[s.p.length >> 1][1] < 0.68; }); if (inf.length) put("infl", inf.slice(0, 2));
    var ri = A.filter(function (s) { if (s.len < 0.08 || s.s < 0.5) return false; var a = s.p[0], b = s.p[s.p.length - 1], lowr = a[1] > b[1] ? a : b, top = lowr === a ? b : a, q = on(lowr); s.f = q[1]; return (!m.fate || s.p.filter(function (p) { return dist(m.fate, p) < 0.045; }).length < 0.4 * s.p.length) && q[0] < 0.02 && q[1] > 0.2 && q[1] < 0.85 && top[0] > lowr[0] - 0.02 && Math.abs(s.a) > 34 && on(top)[0] > 0.035 && left(top) < 0; }).sort(function (a, b) { return b.s * b.len - a.s * a.len; }).slice(0, 2);
    if (ri.length) put("rise", ri, 1, ri.map(function (s) { return Math.round(age(s.f)); }));
    put("life_out", A.filter(function (s) { if (s.len < 0.13 || s.s < 0.5) return false; var a = s.p[0], b = s.p[s.p.length - 1], up = a[1] < b[1] ? a : b, dn = up === a ? b : a, q = on(up); return (!m.fate || s.p.filter(function (p) { return dist(m.fate, p) < 0.045; }).length < 0.4 * s.p.length) && q[0] < 0.03 && q[1] > 0.45 && dn[0] > up[0] + 0.04 && left(dn) < -0.03; }).sort(function (a, b) { return b.s * b.len - a.s * a.len; }).slice(0, 1));
    put("wrist3", A.filter(function (s) { return s.len > 0.3 && s.s > 0.55 && Math.abs(s.a) < 22 && inside(s, [-0.5, 0.98, 0.5, 1.2], 0.85); }).sort(function (a, b) { return b.len - a.len; }).slice(0, 3));
    // one crease, one name (figures made of several lines may share theirs)
    var used = []; return o.filter(function (q) { if (/cross|star|tri|trn|mystic/.test(q.id) || q.L.length > 1) return true; if (used.indexOf(q.L[0]) >= 0) return false; used.push(q.L[0]); return true; });
  }
  // two photos of one hand: what both show in the same place is sure; what only one shows must be strong
  function both(a, b) {
    if (!b) return a.filter(function (x) { return x.s >= 0.55; }); var used = {}, mid = function (x) { var p = x.L[0]; return p[p.length >> 1]; };
    var o = a.map(function (x) { var y = b.filter(function (z) { return z.id === x.id && Math.hypot(mid(z)[0] - mid(x)[0], mid(z)[1] - mid(x)[1]) < 0.13; })[0]; if (y) used[x.id] = 1; return { id: x.id, s: y ? Math.max(x.s, y.s) : x.s, L: x.L, age: x.age, pt: x.pt, M: x.M, cv: x.cv, two: y ? 1 : 0 }; }).filter(function (x) { return x.two || x.s >= 0.66; });
    b.forEach(function (y) { if (!a.some(function (x) { return x.id === y.id; }) && y.s >= 0.66) o.push({ id: y.id, s: y.s, L: y.L, age: y.age, pt: y.pt, M: y.M, cv: y.cv, two: 0 }); }); return o;
  }
  // the edge of the hand under the little finger, in a photo taken from the side. P: 21 joints. The same frame, laid on the line little finger base -> wrist
  function edgeM(P) {
    var f0 = [0.406, 0.196], v = [-0.406, 0.804], a = P[17], w = [P[0][0] - a[0], P[0][1] - a[1]], L = Math.hypot(w[0], w[1]), k = Math.hypot(v[0], v[1]) / L, t = [(P[2][0] + P[1][0]) / 2 - a[0], (P[2][1] + P[1][1]) / 2 - a[1]], flip = w[0] * t[1] - w[1] * t[0] < 0 ? -1 : 1;   // thumb on the left of the way down
    var ux = [w[0] / L, w[1] / L], n = [-ux[1] * flip, ux[0] * flip], vx = [v[0] / Math.hypot(v[0], v[1]), v[1] / Math.hypot(v[0], v[1])], nx = [-vx[1], vx[0]];
    // frame = f0 + k * ( (p-a).ux * vx + (p-a).n * (-/+) nx ), the thumb side goes to the left
    var A = k * (ux[0] * vx[0] + n[0] * nx[0]), B = k * (ux[1] * vx[0] + n[1] * nx[0]), C = k * (ux[0] * vx[1] + n[0] * nx[1]), D = k * (ux[1] * vx[1] + n[1] * nx[1]);
    return [[A, B, f0[0] - A * a[0] - B * a[1]], [C, D, f0[1] - C * a[0] - D * a[1]]];
  }
  // the strip under the little finger up to the very edge of the hand, enlarged. top: y of the crease at the root of the little finger, heart: the heart line (or null)
  // the outline of the hand in the strip: the strongest change of colour from left to right, followed from row to row
  function outline(d) {
    var x0 = Math.round((0.43 - X0) * U), x1 = Math.round((0.66 - X0) * U), n = x1 - x0, c = new Float32Array(N), i, x, y, k, out = new Int16Array(H), G = new Float32Array(n * H), B = new Int8Array(n * H);
    for (k = 0; k < 3; k++) { for (i = 0; i < N; i++) c[i] = d[4 * i + k]; var b = blur(c, 2.5); for (y = 0; y < H; y++) for (x = 0; x < n; x++) { i = y * W + x + x0; G[y * n + x] += Math.abs(b[i + 4] - b[i - 4]); } }
    for (y = 0; y < H; y++) for (x = 0; x < n; x++) { var v = Math.min(70, G[y * n + x]) - x * 0.06; if (y) { var bs = -1e9, bk = 0; for (k = -2; k <= 2; k++) { if (x + k < 0 || x + k >= n) continue; var z = G[(y - 1) * n + x + k] - Math.abs(k) * 3; if (z > bs) { bs = z; bk = k; } } v += bs; B[y * n + x] = bk; } G[y * n + x] = v; }
    var e = 0; for (x = 1; x < n; x++) if (G[(H - 1) * n + x] > G[(H - 1) * n + e]) e = x; for (y = H - 1; y >= 0; y--) { out[y] = e + x0; e += B[y * n + e]; }
    return out;
  }
  var EDGE = [0.28, -0.06, 0.76, 0.56];
  function rim(g, data, heart, top, step, root) {
    if (step) step(); view(EDGE, ZU); var O = outline(data), Q = new Float32Array(N), yy, xx; for (yy = 0; yy < H; yy++) for (xx = 0; xx < W; xx++) Q[yy * W + xx] = xx < O[yy] - 32 ? 1 : xx < O[yy] - 5 ? 0.7 : 0; var eh = H, L = look1(data, {}, 0.03, g.q, Q).segs; view(FULL, 900);
    var a = heart && (heart[0][0] > heart[heart.length - 1][0] ? heart[0] : heart[heart.length - 1]), b = heart && (a === heart[0] ? heart[1] : heart[heart.length - 2]), slope = a ? Math.max(0, Math.min(0.9, (a[1] - b[1]) / Math.max(0.02, a[0] - b[0]))) : 0.4, hy = function (x) { return a ? a[1] + (x - a[0]) * slope * 0.6 : top + 0.3; };
    var M = L.map(function (s) { var t = s.ang; if (t > 90) t -= 180; if (t <= -90) t += 180; var e = s.p[0][0] > s.p[s.p.length - 1][0] ? s.p[0] : s.p[s.p.length - 1]; return { p: s.p, len: s.len, s: s.s, a: t, e: e, mid: s.p[s.p.length >> 1], chord: s.chord }; });
    var lim = function (y) { return O[Math.max(0, Math.min(eh - 1, Math.round((y - EDGE[1]) * ZU)))] / ZU + EDGE[0]; };
    // from the outer end inwards, as long as it runs across the edge and lies below the root of the finger
    M.forEach(function (s) { var P = s.p.slice(), n = 0; if (P[0][0] < P[P.length - 1][0]) P.reverse(); s.gap = lim(P[0][1]) - P[0][0]; while (n < P.length - 3 && lim(P[n][1]) - P[n][0] < 0.022) n++; while (n < P.length - 1) { var v = P[n], w = P[Math.min(P.length - 1, n + 3)], t = Math.atan2(v[1] - w[1], v[0] - w[0]) * 57.3; if (P[n + 1][1] < top + 0.1 || t > 62 || t < -35) break; n++; } P = P.slice(0, n + 1); s.P = P; var z9 = P[P.length - 1]; s.a2 = Math.atan2(P[0][1] - z9[1], P[0][0] - z9[0]) * 57.3; s.L = 0; P.forEach(function (p, i) { if (i) s.L += Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]); }); });
    // where it meets the edge: 0 at the joint of the finger, 1 at the heart line; the creases of the finger root lie above 0.45
    M.forEach(function (s) { s.f = (s.e[1] - top) / (hy(s.e[0]) - top); });
    var F = M.filter(function (s) { return s.L > 0.028 && s.L < 0.36 && s.s > 0.42 && s.f > 0.455 && s.f < 0.9 && s.gap < (Math.abs(s.a2) > 42 ? 0.016 : 0.05) && !(heart && s.P.some(function (p) { return dist(heart, p) < 0.035; })); }).map(function (s) { return { p: s.P, len: s.L, s: s.s, e: s.e, f: s.f, gap: s.gap, mid: s.P[s.P.length >> 1] }; }).sort(function (x, y) { return y.s * y.len - x.s * x.len; });
    // two strands of one crease count once
    F = F.filter(function (s, i) { return !F.slice(0, i).some(function (t) { return Math.abs(t.e[1] - s.e[1]) < 0.022; }); }); F = F.filter(function (s) { return s === F[0] || s.gap < 0.018 && s.s * s.len > 0.3 * F[0].s * F[0].len; }).slice(0, 4);
    g.rim = { top: top, hy: hy(0.5), n: M.length, M: M, O: O, F: F }; if (!F.length) return [];
    // its height between the heart line (0) and the root of the finger (1); the knuckle moves less with the spread of the finger than the crease does
    var m = F[0], h9 = hy(m.e[0]), f = root && h9 - root > 0.1 ? Math.min(1, Math.max(0, (h9 - m.e[1]) / (h9 - root) / 1.1)) : (1 - m.f) / 0.67, o = [{ id: F.length > 1 ? "mar_many" : "mar_one", s: Math.min(1, m.s), L: F.map(function (x) { return x.p; }), n: F.length, aff: f < 0.42 ? "low" : f < 0.64 ? "mid" : "high", age: Math.round(f < 0.42 ? 18 + f * 23.8 : f < 0.64 ? 28 + (f - 0.42) * 36.4 : 36 + (f - 0.64) * 33) }]; if (m.len > 0.16) o.push({ id: "mar_long", s: Math.min(1, m.s), L: [m.p] });
    var c = M.filter(function (s) { return Math.abs(s.a) > 60 && s.len < 0.13 && s.s > 0.5 && F.some(function (x) { return s.p.some(function (p) { return dist(x.p, p) < 0.014; }); }); }).slice(0, 4); if (c.length > 1) o.push({ id: "child", s: Math.min(1, c[0].s), L: c.map(function (x) { return x.p; }) }); return o;
  }
  function marriage(g) {
    var A = g.segs.map(function (s) { var a = s.ang; if (a > 90) a -= 180; if (a <= -90) a += 180; return { p: s.p, len: s.len, s: s.s, a: a, mid: s.p[s.p.length >> 1] }; }), flat = A.filter(function (s) { return Math.abs(s.a) < 40; }), box = function (s, r) { return s.mid[0] > r[0] && s.mid[0] < r[2] && s.mid[1] > r[1] && s.mid[1] < r[3]; };
    var h = flat.filter(function (s) { return s.len > 0.14 && s.s > 0.55 && box(s, [0.15, 0.24, 0.7, 0.52]); }).sort(function (a, b) { return b.s * b.len - a.s * a.len; })[0], hy = h ? Math.max.apply(null, h.p.map(function (p) { return p[1]; })) : 0.37, top = 0.06;
    var M = flat.filter(function (s) { return s !== h && s.len > 0.045 && s.len < 0.3 && s.s > 0.42 && Math.abs(s.a) < 32 && box(s, [0.42, 0.13, 0.9, hy - 0.035]) && s.p.every(function (p) { return p[1] > 0.1; }); }).sort(function (a, b) { return b.s * b.len - a.s * a.len; }).slice(0, 4); if (!M.length) return [];
    var m = M[0], f = (hy - m.mid[1]) / (hy - top), o = [{ id: M.length > 1 ? "mar_many" : "mar_one", s: m.s, L: M.map(function (x) { return x.p; }), n: M.length, aff: f < 0.42 ? "low" : f < 0.64 ? "mid" : "high" }]; if (m.len > 0.15) o.push({ id: "mar_long", s: m.s, L: [m.p] });
    var c = A.filter(function (s) { return Math.abs(s.a) > 55 && s.len < 0.14 && s.s > 0.42 && M.some(function (x) { return s.p.some(function (p) { return dist(x.p, p) < 0.02; }); }); }).slice(0, 4); if (c.length > 1) o.push({ id: "child", s: c[0].s, L: c.map(function (x) { return x.p; }) }); return o;
  }
  function depth(g, main) {
    var o = {}; Object.keys(main).forEach(function (k) { var P = main[k]; if (!P) return; var L = [0], i, t; for (i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); var B = [[], [], [], [], [], []], n = Math.max(12, Math.round(L[L.length - 1] * 150)); for (t = 0; t < n; t++) { var d = (t + 0.5) / n * L[L.length - 1]; for (i = 1; i < L.length - 1 && L[i] < d; i++); var u = (d - L[i - 1]) / (L[i] - L[i - 1] || 1), q = px([P[i - 1][0] + u * (P[i][0] - P[i - 1][0]), P[i - 1][1] + u * (P[i][1] - P[i - 1][1])]), m = 0; for (var y = -6; y <= 6; y++) for (var x = -6; x <= 6; x++) m = Math.max(m, at(g.R, q[0] + x, q[1] + y)); B[Math.floor(t * 6 / n)].push(m / g.q); }
      o[k] = B.map(function (b) { b.sort(function (a, c) { return a - c; }); var v = b[b.length >> 1]; return v < 0.35 ? 0 : v < 0.72 ? 1 : v < 1.12 ? 2 : 3; }).join(""); }); return o;
  }
  // m: { c: the whole palm, z: its parts enlarged, e: the edge enlarged, top }: first look, second look, edge, then the names
  function all(m, main, step) {
    step = step || function () {}; step("all"); var g = segments(m.c, main), sl = sunline(g, main); if (sl && (!main.sun || sl.len > 0.16)) main.sun = thin(sl.p, 13); var dp = depth(g, main); if (m.z && m.z.length) zoom(g, m.z, main, function (i) { step(ZONES[i][0]); });
    var o = signs(g, main); if (m.e) { step("edge"); o = rim(g, m.e, main.heart, m.top, null, m.root).concat(o); } o.dp = dp; return o;
  }
  // a photo from the side in which the knuckles still show: the same strip, without the rest
  function side(m) { return rim(segments(m.c, {}), m.e, m.heart, m.top); }
  // the creases of any picture: without a rect it is a close photo in its own pixels, with FULL it lies in the common frame
  function field(data, w, h) { if (w) { view([0, 0, w / 900, h / 900], 900); W = w; H = h; N = w * h; } else { view(FULL, 900); SK = null; } var k = ridge(data, 1), o = { R: k[0], T: k[1] }, one = w ? new Float32Array(N).fill(1) : (o.S = skin(data)), L = join(link(k[0], k[1], one, 0.8)).map(function (p) { var l = 0; for (var i = 1; i < p.length; i++) l += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); return { p: p, l: l, a: Math.atan2(p[p.length - 1][1] - p[0][1], p[p.length - 1][0] - p[0][0]) * 57.3, m: p[p.length >> 1] }; }).filter(function (z) { return z.l > 34; });
    o.L = L.filter(function (z) { if (z.l > 190) return true; var n = 0; L.forEach(function (q) { if (q !== z && q.l < 220 && turn(q.a, z.a) < 16 && Math.hypot(q.m[0] - z.m[0], q.m[1] - z.m[1]) < 34) n++; }); return n < 3; }); view(FULL, 900); return o; }
  self.JTMarks = { field: field, sunline: sunline, thin: thin, depth: depth, all: all, side: side, both: both, edgeM: edgeM, marriage: marriage, rim: rim, EDGE: EDGE,  rect: FULL, w: W, zones: ZONES, zu: ZU, zoom: zoom, segments: segments, signs: signs, near: near };
})();
