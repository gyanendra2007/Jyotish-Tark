/* Jyotish Tark — finds the small creases of the palm in the photo, on the visitor's device, and names minor lines and signs by plain geometry:
   a crease filter, thin lines linked to segments, then rules about place, direction, length and crossings. No guess of an AI is used.
   The palm lies in the common frame of palm-lines.js: middle finger base (0,0), wrist (0,1), thumb on the left. */
(function () {
  "use strict";
  var U = 700, X0 = -0.6, Y0 = -0.3, W = 868, H = 1008, N = W * H;   // pixels per unit of the frame
  function blur(a, sg) {
    var r = Math.ceil(sg * 2.6), k = new Float32Array(2 * r + 1), s = 0, i, x, y, j, q; for (i = -r; i <= r; i++) s += k[i + r] = Math.exp(-i * i / (2 * sg * sg)); for (i = 0; i < k.length; i++) k[i] /= s;
    var t = new Float32Array(N), o = new Float32Array(N);
    for (y = 0; y < H; y++) for (x = 0; x < W; x++) { q = 0; if (x >= r && x < W - r) for (i = -r, j = y * W + x - r; i <= r; i++, j++) q += a[j] * k[i + r]; else for (i = -r; i <= r; i++) { j = x + i; j = j < 0 ? -j : j >= W ? 2 * W - 2 - j : j; q += a[y * W + j] * k[i + r]; } t[y * W + x] = q; }
    for (y = 0; y < H; y++) { var c = y >= r && y < H - r; for (x = 0; x < W; x++) { q = 0; if (c) for (i = -r, j = (y - r) * W + x; i <= r; i++, j += W) q += t[j] * k[i + r]; else for (i = -r; i <= r; i++) { j = y + i; j = j < 0 ? -j : j >= H ? 2 * H - 2 - j : j; q += t[j * W + x] * k[i + r]; } o[y * W + x] = q; } }
    return o;
  }
  // large blurs on a quarter of the pixels are as good and much faster
  function wide(a, sg) { return blur(a, Math.min(sg, 26)); }
  // what belongs to the hand: the colour of the middle of the palm, without its border
  function skin(d) {
    var cb = new Float32Array(N), cr = new Float32Array(N), yy = new Float32Array(N), i, A = [], B = [], L = []; for (i = 0; i < N; i++) { var r = d[4 * i], g = d[4 * i + 1], b = d[4 * i + 2]; yy[i] = 0.3 * r + 0.59 * g + 0.11 * b; cb[i] = (b - yy[i]) / (yy[i] + 20); cr[i] = (r - yy[i]) / (yy[i] + 20); }
    for (var y = 0.15; y < 0.8; y += 0.03) for (var x = -0.15; x < 0.3; x += 0.03) { i = Math.round((y - Y0) * U) * W + Math.round((x - X0) * U); A.push(cb[i]); B.push(cr[i]); L.push(yy[i]); }
    var m = function (v) { v.sort(function (a, b) { return a - b; }); return v[v.length >> 1]; }, a0 = m(A), b0 = m(B), l0 = m(L), o = new Float32Array(N);
    for (i = 0; i < N; i++) o[i] = Math.abs(cb[i] - a0) < 0.17 && Math.abs(cr[i] - b0) < 0.19 && yy[i] > l0 * 0.3 && yy[i] < l0 * 1.75 ? 1 : 0; o = blur(o, 7); return o;
  }
  function ridge(d) {
    var g = new Float32Array(N), i, x, y; for (i = 0; i < N; i++) g[i] = 0.15 * d[4 * i] + 0.6 * d[4 * i + 1] + 0.25 * d[4 * i + 2];
    var m = blur(g, 11), e = new Float32Array(N), v = new Float32Array(N); for (i = 0; i < N; i++) { v[i] = g[i] - m[i]; e[i] = v[i] * v[i]; } e = wide(e, 26); for (i = 0; i < N; i++) v[i] = Math.max(-4, Math.min(4, v[i] / (Math.sqrt(e[i]) + 2.2)));
    var R = new Float32Array(N), T = new Float32Array(N);
    [1.7, 2.7].forEach(function (sg) { var q = blur(v, sg), k = Math.pow(sg, 1.6); for (y = 2; y < H - 2; y++) for (x = 2; x < W - 2; x++) { i = y * W + x; var a = k * (q[i + 1] + q[i - 1] - 2 * q[i]), b = k * (q[i + W] + q[i - W] - 2 * q[i]), c = k * (q[i + W + 1] + q[i - W - 1] - q[i + W - 1] - q[i - W + 1]) / 4, h = Math.sqrt((a - b) * (a - b) / 4 + c * c), l1 = (a + b) / 2 + h, l2 = (a + b) / 2 - h, r = l1 - 0.7 * Math.abs(l2); if (r > R[i]) { R[i] = r; T[i] = 0.5 * Math.atan2(2 * c, a - b); } } });   // T: direction across the crease
    return [R, T];
  }
  function at(R, x, y) { var a = Math.floor(x), b = Math.floor(y); if (a < 0 || b < 0 || a >= W - 1 || b >= H - 1) return 0; var u = x - a, v = y - b, i = b * W + a; return (R[i] * (1 - u) + R[i + 1] * u) * (1 - v) + (R[i + W] * (1 - u) + R[i + W + 1] * u) * v; }
  function px(p) { return [(p[0] - X0) * U, (p[1] - Y0) * U]; }
  function un(p) { return [p[0] / U + X0, p[1] / U + Y0]; }
  // thin lines -> segments, strongest first
  function link(R, T, S, q) {
    var hi = 0.42 * q, lo = 0.2 * q, P = new Uint8Array(N), list = [], i, x, y; for (y = 3; y < H - 3; y++) for (x = 3; x < W - 3; x++) { i = y * W + x; if (R[i] < lo || S[i] < 0.93) continue; var nx = Math.cos(T[i]), ny = Math.sin(T[i]); if (R[i] >= at(R, x + nx, y + ny) && R[i] > at(R, x - nx, y - ny)) { P[i] = 1; if (R[i] > hi) list.push(i); } }
    list.sort(function (a, b) { return R[b] - R[a]; }); var out = [], used = new Uint8Array(N);
    function walk(i, dx, dy) {
      var pts = [], miss = 0, cx = i % W, cy = (i / W) | 0; for (;;) { var best = -1, bs = 0; for (var r = 1; r <= 3 && best < 0; r++) for (var v = -r; v <= r; v++) for (var u = -r; u <= r; u++) { if (Math.max(Math.abs(u), Math.abs(v)) !== r) continue; var l = Math.hypot(u, v), co = (u * dx + v * dy) / l; if (co < 0.72) continue; var j = (cy + v) * W + cx + u; if (!P[j] || used[j]) continue; var ta = Math.abs(-Math.sin(T[j]) * dx + Math.cos(T[j]) * dy); if (ta < 0.75) continue; var s = R[j] * co * ta; if (s > bs) { bs = s; best = j; } }
        if (best < 0) break; cx = best % W; cy = (best / W) | 0; var tx = -Math.sin(T[best]), ty = Math.cos(T[best]); if (tx * dx + ty * dy < 0) { tx = -tx; ty = -ty; } dx = 0.75 * dx + 0.25 * tx; dy = 0.75 * dy + 0.25 * ty; var n = Math.hypot(dx, dy); dx /= n; dy /= n; pts.push([cx, cy]); for (var a = -1; a <= 1; a++) for (var b = -1; b <= 1; b++) used[(cy + a) * W + cx + b] = 1; if (pts.length > 1200) break; }
      return pts;
    }
    list.forEach(function (i) { if (used[i]) return; used[i] = 1; var tx = -Math.sin(T[i]), ty = Math.cos(T[i]), a = walk(i, tx, ty), b = walk(i, -tx, -ty), p = b.reverse().concat([[i % W, (i / W) | 0]], a); if (p.length >= 12) out.push(p); });
    return out;
  }
  function dir(p, e) { var n = p.length, k = Math.min(18, n - 1), a = e ? p[n - 1] : p[0], b = e ? p[n - 1 - k] : p[k], l = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1; return [(a[0] - b[0]) / l, (a[1] - b[1]) / l]; }
  // pieces of one crease are joined when the gap is small and the direction goes on
  function join(L) {
    var go = true; while (go) { go = false; outer: for (var i = 0; i < L.length; i++) for (var j = 0; j < L.length; j++) { if (i === j) continue; for (var e = 0; e < 2; e++) for (var f = 0; f < 2; f++) { var a = e ? L[i][L[i].length - 1] : L[i][0], b = f ? L[j][L[j].length - 1] : L[j][0], g = Math.hypot(a[0] - b[0], a[1] - b[1]); if (g > 26) continue; var d1 = dir(L[i], e), d2 = dir(L[j], f), al = -(d1[0] * d2[0] + d1[1] * d2[1]), on = g < 5 ? 1 : ((b[0] - a[0]) * d1[0] + (b[1] - a[1]) * d1[1]) / g; if (al < 0.88 || on < 0.85) continue; var A = e ? L[i] : L[i].slice().reverse(), B = f ? L[j].slice().reverse() : L[j]; L[i] = A.concat(B); L.splice(j, 1); go = true; break outer; } } }
    return L;
  }
  function near(P, p) { var m = 9; for (var i = 1; i < P.length; i++) { var a = P[i - 1], b = P[i], vx = b[0] - a[0], vy = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * vx + (p[1] - a[1]) * vy) / (vx * vx + vy * vy || 1))), d = Math.hypot(a[0] + t * vx - p[0], a[1] + t * vy - p[1]); if (d < m) m = d; } return m; }
  // cv: the palm laid in the frame (JTLines.cut with rect()), main: { heart: pts, ... } in the frame
  function segments(data, main, small) {
    var S = skin(data), RT = ridge(data), R = RT[0], T = RT[1], v = []; ["heart", "head", "life"].forEach(function (k) { (main[k] || []).forEach(function (p, i, a) { if (!i) return; for (var t = 0; t < 1; t += 0.1) { var q = px([a[i - 1][0] + t * (p[0] - a[i - 1][0]), a[i - 1][1] + t * (p[1] - a[i - 1][1])]), m = 0; for (var y = -5; y <= 5; y++) for (var x = -5; x <= 5; x++) m = Math.max(m, at(R, q[0] + x, q[1] + y)); v.push(m); } }); });
    v.sort(function (a, b) { return a - b; }); var q = Math.max(0.35, v.length ? v[v.length >> 1] : 0.8), L = join(link(R, T, S, q));
    return { q: q, skin: S, segs: L.map(function (p) {
      var n = p.length, s = 0, len = 0, c = []; p.forEach(function (a, i) { s += at(R, a[0], a[1]) / n; if (i) len += Math.hypot(a[0] - p[i - 1][0], a[1] - p[i - 1][1]); }); for (var i = 0; i < n; i += Math.max(1, Math.floor(n / 14))) c.push(un(p[i])); c.push(un(p[n - 1])); len /= U;
      var a = c[0], b = c[c.length - 1], on = {}; Object.keys(main).forEach(function (k) { if (!main[k]) return; var h = 0; c.forEach(function (z) { if (near(main[k], z) < 0.022) h++; }); on[k] = h / c.length; });
      return { p: c, len: len, s: s / q, ang: Math.atan2(b[1] - a[1], b[0] - a[0]) * 57.3, chord: Math.hypot(b[0] - a[0], b[1] - a[1]), main: on, on: Object.keys(on).some(function (k) { return on[k] > 0.55; }) };
    }).filter(function (z) { return z.len > (small || 0.05); }) };
  }
  // ---------- names by geometry ----------
  function dist(P, p) { var m = 9; for (var i = 1; i < P.length; i++) { var a = P[i - 1], b = P[i], vx = b[0] - a[0], vy = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * vx + (p[1] - a[1]) * vy) / (vx * vx + vy * vy || 1))), d = Math.hypot(a[0] + t * vx - p[0], a[1] + t * vy - p[1]); if (d < m) m = d; } return m; }
  function yAt(P, x) { var b = null; for (var i = 1; i < P.length; i++) { var p = P[i - 1], q = P[i]; if (x >= Math.min(p[0], q[0]) && x <= Math.max(p[0], q[0]) && p[0] !== q[0]) { var y = p[1] + (q[1] - p[1]) * (x - p[0]) / (q[0] - p[0]); if (b === null || y < b) b = y; } } return b; }
  function cross(P, Q) { for (var i = 1; i < P.length; i++) for (var j = 1; j < Q.length; j++) { var a = P[i - 1], b = P[i], c = Q[j - 1], d = Q[j], r = [b[0] - a[0], b[1] - a[1]], s = [d[0] - c[0], d[1] - c[1]], k = r[0] * s[1] - r[1] * s[0]; if (Math.abs(k) < 1e-9) continue; var t = ((c[0] - a[0]) * s[1] - (c[1] - a[1]) * s[0]) / k, u = ((c[0] - a[0]) * r[1] - (c[1] - a[1]) * r[0]) / k, e = 0.15; if (t >= -e && t <= 1 + e && u >= -e && u <= 1 + e) return [a[0] + t * r[0], a[1] + t * r[1]]; } return null; }
  function turn(a, b) { var d = Math.abs(a - b) % 180; return d > 90 ? 180 - d : d; }
  function inside(s, r, all) { var n = s.p.filter(function (p) { return p[0] >= r[0] && p[0] <= r[2] && p[1] >= r[1] && p[1] <= r[3]; }).length; return n / s.p.length >= (all || 0.7); }
  // g: segments(), m: main lines; gives [{ id, s: strength 0..1, L: [the creases that make it], age }]
  function signs(g, m) {
    var A = g.segs.filter(function (s) { return !s.on; }).map(function (s) { var a = s.ang; if (a > 90) a -= 180; if (a <= -90) a += 180; return { p: s.p, len: s.len, s: s.s, a: a, bow: s.len / Math.max(0.01, s.chord), main: s.main }; }), o = [], life = m.life || [[-0.34, 0.15], [-0.16, 0.22], [-0.05, 0.42], [0, 0.66], [-0.02, 0.88]], head = m.head, heart = m.heart;
    var pick = function (r, f) { return A.filter(function (s) { return inside(s, r) && f(s) && !s.p.every(function (p) { return p[1] < -0.12 + Math.max(0, p[0]) * 0.5; }); }).sort(function (a, b) { return b.s * b.len - a.s * a.len; }); };
    var put = function (id, L, k, age) { if (!L.length) return; var s = L.reduce(function (a, b) { return a + b.s; }, 0) / L.length; o.push({ id: id, s: Math.round(Math.min(1, s * (k || 1)) * 100) / 100, L: L.map(function (x) { return x.p; }), age: age }); };
    var upr = function (s) { return Math.abs(s.a) > 58; }, flat = function (s) { return Math.abs(s.a) < 36; };
    var hy = function (x) { var y = heart ? yAt(heart, x) : null; return y === null ? 0.1 + Math.max(0, x) * 0.62 : y; }, above = function (s, d) { return s.p.every(function (p) { return p[1] < hy(p[0]) - (d || 0); }); };
    // along and from the life line
    var L0 = [0]; for (var i = 1; i < life.length; i++) L0.push(L0[i - 1] + Math.hypot(life[i][0] - life[i - 1][0], life[i][1] - life[i - 1][1])); var T = L0[L0.length - 1];
    var on = function (p) { var b = 9, at0 = 0; for (var i = 1; i < life.length; i++) for (var t = 0; t <= 1; t += 0.1) { var d = Math.hypot(life[i - 1][0] + t * (life[i][0] - life[i - 1][0]) - p[0], life[i - 1][1] + t * (life[i][1] - life[i - 1][1]) - p[1]); if (d < b) { b = d; at0 = (L0[i - 1] + t * (L0[i] - L0[i - 1])) / T; } } return [b, at0]; };
    var age = function (f) { return f < 0.5 ? 72 * f : 36 + (f - 0.5) * 68; }, left = function (p) { var x = null; for (var i = 1; i < life.length; i++) { var a = life[i - 1], b = life[i]; if (p[1] >= Math.min(a[1], b[1]) && p[1] <= Math.max(a[1], b[1]) && a[1] !== b[1]) x = Math.max(x === null ? -9 : x, a[0] + (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1])); } return x === null ? 0 : x - p[0]; };
    // mounts
    var v = pick([0.1, -0.1, 0.3, 0.24], function (s) { return upr(s) && s.len > 0.06 && s.s > 0.5; }); if (v.length > 1) put("sun_v", v.slice(0, 4));
    v = pick([-0.1, -0.11, 0.09, 0.14], function (s) { return upr(s) && s.len > 0.075 && s.s > 0.5; }); if (v.length && v.length < 4) put("shani_v", v.slice(0, 1));
    v = pick([0.28, -0.02, 0.5, 0.33], function (s) { return Math.abs(s.a) > 48 && s.len > 0.055 && s.s > 0.42 && above(s); }); if (v.length > 2) put("budh_v", v.slice(0, 5));
    [["guru", [-0.42, -0.08, -0.13, 0.16]], ["sun", [0.08, -0.08, 0.31, 0.17]], ["mid", null]].forEach(function (z) {
      var C = z[1] ? pick(z[1], function (s) { return s.len > 0.055 && s.s > 0.5; }) : A.filter(function (s) { return s.len > 0.07 && s.s > 0.5 && heart && head && s.p.every(function (p) { var a = yAt(heart, p[0]), b = yAt(head, p[0]); return a !== null && b !== null && p[1] > a + 0.005 && p[1] < b - 0.005; }); }), bestC = null;
      for (var i = 0; i < C.length; i++) for (var j = i + 1; j < C.length; j++) { if (turn(C[i].a, C[j].a) < 42) continue; var q = cross(C[i].p, C[j].p); if (!q) continue; var ends = [C[i], C[j]].every(function (s) { var a = s.p[0], b = s.p[s.p.length - 1]; return Math.min(Math.hypot(a[0] - q[0], a[1] - q[1]), Math.hypot(b[0] - q[0], b[1] - q[1])) > 0.018; }); if (!ends) continue; var third = C.filter(function (s, k) { return k !== i && k !== j && turn(s.a, C[i].a) > 22 && turn(s.a, C[j].a) > 22 && dist(s.p, q) < 0.014; }); var w = (C[i].s + C[j].s) * (third.length ? 2 : 1); if (!bestC || w > bestC.w) bestC = { w: w, L: [C[i], C[j]].concat(third.slice(0, 1)) }; }
      if (!bestC) return; if (z[0] === "mid") put("mystic", bestC.L); else if (bestC.L.length > 2) put(z[0] + "_star", bestC.L); else if (z[0] === "guru") put("guru_cross", bestC.L);
    });
    [["sun_trn", [0.08, -0.08, 0.31, 0.2]], ["shani_tri", [-0.12, -0.11, 0.11, 0.15]], ["budh_tri", [0.27, -0.02, 0.5, 0.33]]].forEach(function (z) { var C = pick(z[1], function (s) { return s.len > 0.055 && s.len < 0.25 && s.s > 0.5; }).slice(0, 12); for (var i = 0; i < C.length; i++) for (var j = i + 1; j < C.length; j++) for (var k = j + 1; k < C.length; k++) { if (turn(C[i].a, C[j].a) < 28 || turn(C[j].a, C[k].a) < 28 || turn(C[i].a, C[k].a) < 28) continue; var a = cross(C[i].p, C[j].p), b = a && cross(C[j].p, C[k].p), c = b && cross(C[i].p, C[k].p); if (!c) continue; var q = [Math.hypot(a[0] - b[0], a[1] - b[1]), Math.hypot(b[0] - c[0], b[1] - c[1]), Math.hypot(a[0] - c[0], a[1] - c[1])]; if (Math.min.apply(null, q) > 0.03) { put(z[0], [C[i], C[j], C[k]]); return; } } });
    put("girdle", pick([-0.1, -0.1, 0.32, 0.12], function (s) { return s.len > 0.22 && s.s > 0.5 && Math.abs(s.a) < 50 && above(s, 0.03); }).slice(0, 1));
    put("solomon", pick([-0.45, -0.14, -0.08, 0.1], function (s) { return s.len > 0.14 && s.s > 0.5 && s.a < -8 && s.a > -62 && s.bow > 1.02 && s.p.every(function (p) { return p[1] > -0.055; }); }).slice(0, 1));
    // the long slanting line towards the little finger
    var bu = A.filter(function (s) { return s.len > 0.2 && s.s > 0.5 && s.a < -32 && s.a > -84 && inside(s, [0.02, 0.16, 0.52, 0.95], 0.85) && left(s.p[s.p.length >> 1]) < -0.12; }).sort(function (a, b) { return b.len * b.s - a.len * a.s; }).slice(0, 1);
    var bow = bu.length && bu[0].bow > 1.07 && bu[0].p[0][0] > 0.24; if (bow) put("intuit", bu); else put("budh", bu);
    if (bu.length && head && m.fate) { var a1 = cross(bu[0].p, head), a2 = cross(bu[0].p, m.fate), a3 = cross(head, m.fate); if (a1 && a2 && a3) put("money_tri", bu); }
    // outer lower palm: creases that come in from the edge
    var edge = function (y) { var x0 = 0.3, i, r = Math.round((y - Y0) * U) * W; for (i = Math.round((x0 - X0) * U); i < W - 2; i++) if (g.skin[r + i] < 0.5) break; return i / U + X0; };
    var tr = pick([0.12, 0.47, 0.66, 0.98], function (s) { return Math.abs(s.a) < 42 && s.len > 0.065 && s.s > 0.48; }).filter(function (s) { var e = s.p[0][0] > s.p[s.p.length - 1][0] ? s.p[0] : s.p[s.p.length - 1]; return edge(e[1]) - e[0] < 0.17; });
    var lo = tr.filter(function (s) { return s.len > 0.15; }); if (lo.length) put("tr_long", lo.slice(0, 1)); else if (tr.length > 1) put("tr_short", tr.slice(0, 4));
    var par = A.filter(function (s) { if (s.len < 0.13 || s.s < 0.45 || s.p[0][1] < 0.2 && s.p[s.p.length - 1][1] < 0.2) return false; var mid = s.p[s.p.length >> 1], f = on(mid)[1], i = 1; while (i < life.length - 1 && L0[i] / T < f) i++; var la = Math.atan2(life[i][1] - life[i - 1][1], life[i][0] - life[i - 1][0]) * 57.3; return turn(s.a, la) < 24 && left(mid) > 0.025 && left(mid) < 0.34 && Math.abs(s.a) > 40; }).sort(function (a, b) { return b.len * b.s - a.len * a.s; });
    var ma = par.filter(function (s) { return s.len > 0.26 && s.s < 0.95 && left(s.p[s.p.length >> 1]) < 0.17; }); if (ma.length) put("mars", ma.slice(0, 1)); var inf = par.filter(function (s) { return s !== ma[0]; }); if (inf.length) put("infl", inf.slice(0, 2));
    var ri = A.filter(function (s) { if (s.len < 0.08 || s.s < 0.5) return false; var a = s.p[0], b = s.p[s.p.length - 1], lowr = a[1] > b[1] ? a : b, top = lowr === a ? b : a, q = on(lowr); s.f = q[1]; return q[0] < 0.02 && q[1] > 0.2 && q[1] < 0.85 && top[0] > lowr[0] - 0.02 && Math.abs(s.a) > 34 && on(top)[0] > 0.035 && left(top) < 0; }).sort(function (a, b) { return b.s * b.len - a.s * a.len; }).slice(0, 2);
    if (ri.length) put("rise", ri, 1, ri.map(function (s) { return Math.round(age(s.f)); }));
    put("life_out", A.filter(function (s) { if (s.len < 0.13 || s.s < 0.5) return false; var a = s.p[0], b = s.p[s.p.length - 1], up = a[1] < b[1] ? a : b, dn = up === a ? b : a, q = on(up); return q[0] < 0.03 && q[1] > 0.45 && dn[0] > up[0] + 0.04 && left(dn) < -0.03; }).sort(function (a, b) { return b.s * b.len - a.s * a.len; }).slice(0, 1));
    put("wrist3", A.filter(function (s) { return s.len > 0.3 && s.s > 0.55 && Math.abs(s.a) < 22 && inside(s, [-0.5, 0.98, 0.5, 1.2], 0.85); }).sort(function (a, b) { return b.len - a.len; }).slice(0, 3));
    return o;
  }
  // two photos of one hand: what both show in the same place is sure; what only one shows must be strong
  function both(a, b) {
    if (!b) return a.filter(function (x) { return x.s >= 0.5; }); var used = {}, mid = function (x) { var p = x.L[0]; return p[p.length >> 1]; };
    var o = a.map(function (x) { var y = b.filter(function (z) { return z.id === x.id && Math.hypot(mid(z)[0] - mid(x)[0], mid(z)[1] - mid(x)[1]) < 0.13; })[0]; if (y) used[x.id] = 1; return { id: x.id, s: y ? Math.max(x.s, y.s) : x.s, L: x.L, age: x.age, M: x.M, cv: x.cv, two: y ? 1 : 0 }; }).filter(function (x) { return x.two || x.s >= 0.66; });
    b.forEach(function (y) { if (!a.some(function (x) { return x.id === y.id; }) && y.s >= 0.66) o.push({ id: y.id, s: y.s, L: y.L, age: y.age, M: y.M, cv: y.cv, two: 0 }); }); return o;
  }
  // the edge of the hand under the little finger, in a photo taken from the side. P: 21 joints. The same frame, laid on the line little finger base -> wrist
  function edgeM(P) {
    var f0 = [0.406, 0.196], v = [-0.406, 0.804], a = P[17], w = [P[0][0] - a[0], P[0][1] - a[1]], L = Math.hypot(w[0], w[1]), k = Math.hypot(v[0], v[1]) / L, t = [(P[2][0] + P[1][0]) / 2 - a[0], (P[2][1] + P[1][1]) / 2 - a[1]], flip = w[0] * t[1] - w[1] * t[0] < 0 ? -1 : 1;   // thumb on the left of the way down
    var ux = [w[0] / L, w[1] / L], n = [-ux[1] * flip, ux[0] * flip], vx = [v[0] / Math.hypot(v[0], v[1]), v[1] / Math.hypot(v[0], v[1])], nx = [-vx[1], vx[0]];
    // frame = f0 + k * ( (p-a).ux * vx + (p-a).n * (-/+) nx ), the thumb side goes to the left
    var A = k * (ux[0] * vx[0] + n[0] * nx[0]), B = k * (ux[1] * vx[0] + n[1] * nx[0]), C = k * (ux[0] * vx[1] + n[0] * nx[1]), D = k * (ux[1] * vx[1] + n[1] * nx[1]);
    return [[A, B, f0[0] - A * a[0] - B * a[1]], [C, D, f0[1] - C * a[0] - D * a[1]]];
  }
  function marriage(g) {
    var A = g.segs.map(function (s) { var a = s.ang; if (a > 90) a -= 180; if (a <= -90) a += 180; return { p: s.p, len: s.len, s: s.s, a: a, mid: s.p[s.p.length >> 1] }; }), flat = A.filter(function (s) { return Math.abs(s.a) < 40; }), box = function (s, r) { return s.mid[0] > r[0] && s.mid[0] < r[2] && s.mid[1] > r[1] && s.mid[1] < r[3]; };
    var h = flat.filter(function (s) { return s.len > 0.14 && s.s > 0.55 && box(s, [0.15, 0.24, 0.7, 0.52]); }).sort(function (a, b) { return b.s * b.len - a.s * a.len; })[0], hy = h ? Math.max.apply(null, h.p.map(function (p) { return p[1]; })) : 0.37, top = 0.06;
    var M = flat.filter(function (s) { return s !== h && s.len > 0.045 && s.len < 0.3 && s.s > 0.42 && Math.abs(s.a) < 32 && box(s, [0.42, 0.13, 0.9, hy - 0.035]) && s.p.every(function (p) { return p[1] > 0.1; }); }).sort(function (a, b) { return b.s * b.len - a.s * a.len; }).slice(0, 4); if (!M.length) return [];
    var m = M[0], f = (hy - m.mid[1]) / (hy - top), o = [{ id: M.length > 1 ? "mar_many" : "mar_one", s: m.s, L: M.map(function (x) { return x.p; }), n: M.length, aff: f < 0.42 ? "low" : f < 0.64 ? "mid" : "high" }]; if (m.len > 0.15) o.push({ id: "mar_long", s: m.s, L: [m.p] });
    var c = A.filter(function (s) { return Math.abs(s.a) > 55 && s.len < 0.14 && s.s > 0.42 && M.some(function (x) { return s.p.some(function (p) { return dist(x.p, p) < 0.02; }); }); }).slice(0, 4); if (c.length > 1) o.push({ id: "child", s: c[0].s, L: c.map(function (x) { return x.p; }) }); return o;
  }
  window.JTMarks = { both: both, edgeM: edgeM, marriage: marriage,  rect: [X0, Y0, X0 + W / U, Y0 + H / U], w: W, segments: segments, signs: signs, near: near };
})();
