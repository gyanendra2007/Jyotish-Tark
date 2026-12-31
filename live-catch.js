/* "Grah Pakdo": planets fall, a golden plate catches them, Rahu must be dodged. It plays by itself under the live show (live-new.js): 200 points are the target, three hits by Rahu end the round. The player makes mistakes with a certain chance, more of them near the target; wins and losses are counted for the evening.
   Whoever writes the name of a planet in the chat lets it fall with his own name on it. JTCatch(canvas).drop("Jupiter", "Rahul"), .on(true|false), .state() */
window.JTCatch = function (cv) {
  "use strict";
  var g = cv.getContext("2d"), W = cv.width, H = cv.height, F = "Mukta,'Noto Sans Devanagari',sans-serif";
  var P = { Sun: ["सूर्य", "#FFB02E", "#E8590C"], Moon: ["चंद्र", "#F4F1FF", "#A9B4D8"], Mars: ["मंगल", "#FF6B57", "#B3211A"], Mercury: ["बुध", "#6EDB8F", "#1C8A45"], Jupiter: ["गुरु", "#FFD98A", "#C27A12"], Venus: ["शुक्र", "#FFC4EC", "#C2409A"], Saturn: ["शनि", "#8FA8FF", "#2C47A8"], Ketu: ["केतु", "#C9B08A", "#6F5430"], Rahu: ["राहु", "#3A3145", "#0C0812"] }, GOOD = Object.keys(P).slice(0, 7), VAL = { Sun: 5, Moon: 5, Mars: 5, Mercury: 5, Jupiter: 15, Venus: 10, Saturn: 10 }, GOAL = 200, win = 0, lose = 0, won = false, by = "", near = 0, conf = [];
  var it = [], pop = [], x = W / 2, vx = 0, score = 0, life = 3, over = 0, next = 0, last = 0, run = true, combo = 0, Q = [], hurt = 0, plan = 0, miss = 0, aim = W / 2, T = 0, note = null, dots = [], level = 1;
  var EVE = new Date(Date.now() - 432e5).toDateString(); try { var z0 = JSON.parse(localStorage.getItem("jt_catch_day")); if (z0 && z0.d === EVE) { win = z0.w || 0; lose = z0.l || 0; } } catch (e) { /* a new evening */ }
  function keep() { try { localStorage.setItem("jt_catch_day", JSON.stringify({ d: EVE, w: win, l: lose })); } catch (e) { /* */ } }
  // what stands over the game, one after the other
  var ASK = ["क्या 200 पूरे होंगे? “राहु” लिखकर रोकिए", "किसका राहु इसे हराएगा? चैट में लिखिए", "बचाना है तो “गुरु” लिखिए, 25 अंक मिलेंगे", "अपना ग्रह लिखिए, आपके नाम से गिरेगा", "हिम्मत है तो “राहु” भेजिए", "चैट की टीम बनाम थाली, आप किधर हैं?"];
  for (var i = 0; i < 46; i++) dots.push([Math.random() * W, Math.random() * H, 1 + Math.random() * 2.4, Math.random() * 6]);
  function add(k, n) { var r = k === "Rahu" || k === "Ketu" ? 66 : k === "Jupiter" ? 74 : 62; it.push({ k: k, n: n || "", r: r, x: 90 + Math.random() * (W - 180), y: -70, v: (235 + level * 26) * (0.82 + Math.random() * 0.42), a: Math.random() * 6, w: (Math.random() - 0.5) * (k === "Rahu" ? 230 : 110) }); }
  function ball(o) {
    var c = P[o.k], r = o.r, q = g.createRadialGradient(o.x - r * 0.35, o.y - r * 0.4, r * 0.1, o.x, o.y, r); q.addColorStop(0, c[1]); q.addColorStop(1, c[2]);
    if (o.k === "Sun") { g.save(); g.translate(o.x, o.y); g.rotate(T * 0.9); g.fillStyle = "#FFCF5A"; for (var i = 0; i < 12; i++) { g.rotate(Math.PI / 6); g.beginPath(); g.moveTo(-9, -r - 2); g.lineTo(0, -r - 20); g.lineTo(9, -r - 2); g.fill(); } g.restore(); }
    g.fillStyle = q; g.beginPath(); g.arc(o.x, o.y, r, 0, 6.3); g.fill();
    if (o.k === "Saturn" || o.k === "Jupiter") { g.strokeStyle = o.k === "Saturn" ? "#E6D3A1" : "rgba(150,84,10,.55)"; g.lineWidth = o.k === "Saturn" ? 9 : 7; g.beginPath(); if (o.k === "Saturn") g.ellipse(o.x, o.y, r * 1.6, r * 0.42, -0.3, -0.2, 3.35); else { g.moveTo(o.x - r * 0.9, o.y + 22); g.quadraticCurveTo(o.x, o.y + 36, o.x + r * 0.9, o.y + 22); } g.stroke(); }
    if (o.k === "Rahu" || o.k === "Ketu") { g.strokeStyle = o.k === "Rahu" ? "#FF3B30" : "#F0D9A8"; g.lineWidth = 6; g.beginPath(); g.arc(o.x, o.y, r + 5 + Math.sin(T * 7) * 4, 0, 6.3); g.stroke(); if (o.k === "Rahu") { g.fillStyle = "#FF3B30"; [-1, 1].forEach(function (s) { g.beginPath(); g.ellipse(o.x + s * 24, o.y - 20, 15, 9, s * 0.45, 0, 6.3); g.fill(); g.beginPath(); g.moveTo(o.x + s * 20, o.y - r + 6); g.lineTo(o.x + s * 40, o.y - r - 26); g.lineTo(o.x + s * 44, o.y - r + 20); g.fill(); }); } }
    g.textAlign = "center"; g.textBaseline = "middle"; g.font = "800 44px " + F; g.lineWidth = 8; g.strokeStyle = o.k === "Rahu" ? "#0C0812" : c[2]; g.fillStyle = "#FFFFFF"; var ty = o.k === "Rahu" ? o.y + 25 : o.y + 5; g.strokeText(c[0], o.x, ty); g.fillText(c[0], o.x, ty);
    if (o.n) { g.font = "800 30px " + F; var w = g.measureText(o.n).width + 28, nx = Math.max(w / 2 + 6, Math.min(W - w / 2 - 6, o.x)); g.fillStyle = "#F6B73C"; g.beginPath(); g.roundRect(nx - w / 2, o.y - r - 62, w, 42, 10); g.fill(); g.fillStyle = "#2A0D12"; g.fillText(o.n, nx, o.y - r - 38); }
  }
  var RH = 0.36, ERR = 0.36;   // how often it is too daring and does not dodge Rahu
  // the player: goes for the planet it can still reach, away from Rahu; now and then it reacts late, like everybody
  function think() {
    var py = H - 74, b = null, s0 = -1e9; it.forEach(function (o) { if (o.k === "Rahu" || o.k === "Ketu") return; var t = (py - o.y) / o.v, d = Math.abs(o.x - x); if (t < 0.05 || d / 780 > t + 0.12) return; var s = (VAL[o.k] || 10) * 2 + (o.n ? 45 : 0) - t * 30 - d * 0.03; if (s > s0) { s0 = s; b = o; } });
    var a = b ? b.x : aim; if (T > miss) it.forEach(function (o) { if (o.k !== "Rahu" && o.k !== "Ketu") return; if (o.dare === undefined) o.dare = Math.random() < ERR * (score > GOAL * 0.7 ? 1.5 : 1); var t = (py - o.y) / o.v; if (!o.dare && t > 0 && t < 0.95 && Math.abs(o.x - a) < 205) a = o.x > W / 2 ? o.x - 240 : o.x + 240; }); aim = Math.max(130, Math.min(W - 130, a));
  }
  function say(t, c, px, py) { pop.push({ t: t, c: c, x: Math.max(120, Math.min(W - 120, px)), y: py, l: 1 }); }
  function step(dt) {
    T += dt; level = 1 + Math.floor(score / 40); conf.forEach(function (c) { c[0] += c[2] * dt; c[1] += c[3] * dt; c[3] += 420 * dt; }); if (over) { if (T > over) { over = 0; life = 3; score = 0; combo = 0; it = []; conf = []; near = 0; by = ""; } return; }
    next -= dt; if (next < 0) { next = 1.0 - level * 0.05 + Math.random() * 0.45; if (Q.length) { var q = Q.shift(); add(q[0], q[1]); } else add(Math.random() < RH + level * 0.02 ? "Rahu" : GOOD[Math.floor(Math.random() * GOOD.length)]); }
    plan -= dt; if (plan < 0) { plan = 0.11; if (T > miss + 4 && Math.random() < 0.03) miss = T + 1.2; think(); }
    var d = aim - x; vx += (Math.max(-820, Math.min(820, d * 7)) - vx) * Math.min(1, dt * 11); x += vx * dt; hurt = Math.max(0, hurt - dt);
    it = it.filter(function (o) {
      o.y += o.v * dt; o.x += Math.sin(T * 2 + o.a) * o.w * dt; o.x = Math.max(60, Math.min(W - 60, o.x));
      if (o.y > H - 112 && o.y < H - 40 && Math.abs(o.x - x) < 135) {
        if (o.k === "Rahu" || o.k === "Ketu") { life--; hurt = 0.7; combo = 0; say(o.n ? o.n + " का " + P[o.k][0] + "!" : P[o.k][0] + "!", "#FF5A4F", o.x, o.y - 70); if (o.n) note = [o.n + " के " + P[o.k][0] + " ने पकड़ लिया", T + 4]; by = o.n; if (life < 1) { won = false; lose++; keep(); over = T + 5; } else if (!o.n) note = [life === 1 ? "आख़िरी दिल बचा है!" : "राहु लगा! दो दिल बचे", T + 2.5]; }
        else { combo++; var v = (VAL[o.k] || 5) + (o.n ? 10 : 0) + (combo % 8 ? 0 : 10); score += v; say("+" + v, "#FFE08A", o.x, o.y - 66); if (o.n) note = [o.n + " का " + P[o.k][0] + " पकड़ा, +" + v, T + 4]; else if (combo % 8 === 0) note = ["लगातार " + combo + "! 10 अंक और", T + 2.5]; if (score >= GOAL) { score = GOAL; won = true; win++; keep(); over = T + 6; for (var c = 0; c < 90; c++) conf.push([W / 2, H * 0.62, (Math.random() - 0.5) * 1100, -200 - Math.random() * 560, ["#F6B73C", "#FF6B57", "#6EDB8F", "#FFC4EC", "#8FA8FF"][c % 5], 8 + Math.random() * 12]); } else if (!near && score >= 160) { near = 1; note = ["बस " + (GOAL - score) + " और! अब रोक पाओगे?", T + 4]; } }
        return false; }
      if (o.y > H + 70) { if (o.k !== "Rahu" && o.k !== "Ketu") combo = 0; return false; } return true; });
    pop = pop.filter(function (p) { p.l -= dt * 0.9; p.y -= 60 * dt; return p.l > 0; });
  }
  function heart(cx, cy, on) { g.fillStyle = on ? "#FF5A4F" : "#5E262C"; g.beginPath(); g.moveTo(cx, cy + 17); g.bezierCurveTo(cx - 34, cy - 8, cx - 15, cy - 30, cx, cy - 10); g.bezierCurveTo(cx + 15, cy - 30, cx + 34, cy - 8, cx, cy + 17); g.fill(); }
  function draw() {
    g.fillStyle = "#1A0B2E"; g.fillRect(0, 0, W, H); dots.forEach(function (d) { g.globalAlpha = 0.35 + 0.35 * Math.sin(T * 1.6 + d[3]); g.fillStyle = "#F4E6E0"; g.beginPath(); g.arc(d[0], d[1], d[2], 0, 6.3); g.fill(); }); g.globalAlpha = 1;
    it.forEach(ball); var sh = hurt ? Math.sin(T * 60) * 9 * hurt : 0, px = x + sh, py = H - 58;
    g.fillStyle = "#8A4B0C"; g.beginPath(); g.ellipse(px, py + 14, 112, 36, 0, 0, Math.PI); g.fill(); g.fillStyle = hurt ? "#FF8A7A" : "#F6B73C"; g.beginPath(); g.ellipse(px, py + 6, 148, 31, 0, 0, 6.3); g.fill(); g.fillStyle = "#C27A12"; g.beginPath(); g.ellipse(px, py + 4, 120, 20, 0, 0, 6.3); g.fill();
    g.textAlign = "center"; g.textBaseline = "middle"; pop.forEach(function (p) { g.globalAlpha = Math.min(1, p.l * 2); g.font = "800 58px " + F; g.lineWidth = 11; g.strokeStyle = "#1A0B2E"; g.strokeText(p.t, p.x, p.y); g.fillStyle = p.c; g.fillText(p.t, p.x, p.y); }); g.globalAlpha = 1;
    // the head line of the game
    g.fillStyle = "#2B1048"; g.fillRect(0, 0, W, 74); g.textAlign = "left"; g.fillStyle = "#FFFFFF"; g.font = "800 38px " + F; g.fillText("ग्रह पकड़ो", 28, 42); g.fillStyle = "#4A2A70"; g.beginPath(); g.roundRect(218, 20, 250, 36, 18); g.fill(); g.fillStyle = score >= 160 ? "#FF8A3D" : "#F6B73C"; if (score > 0) { g.beginPath(); g.roundRect(218, 20, Math.max(36, 250 * score / GOAL), 36, 18); g.fill(); } g.font = "800 44px " + F; g.fillStyle = "#FFE08A"; g.fillText(score + " / " + GOAL, 488, 42);
    [0, 1, 2].forEach(function (i) { heart(722 + i * 56, 38, i < life); }); g.textAlign = "right"; g.font = "800 32px " + F; g.fillStyle = "#D9C6F2"; g.fillText("जीत " + win + " · हार " + lose, W - 24, 42);
    var m = note && T < note[1] ? note[0] : Math.floor(T / 8) % 2 ? ASK[Math.floor(T / 16) % ASK.length] : ""; if (m && !over) { g.textAlign = "center"; g.font = "800 34px " + F; var w = g.measureText(m).width + 44; g.fillStyle = "#FFF9EC"; g.beginPath(); g.roundRect(W / 2 - w / 2, 88, w, 56, 14); g.fill(); g.fillStyle = "#2A0D12"; g.fillText(m, W / 2, 118); }
    if (over) { g.fillStyle = "rgba(20,8,36,.93)"; g.fillRect(0, 74, W, H - 74); g.textAlign = "center"; g.fillStyle = "#FFE08A"; g.font = "800 66px " + F; g.fillText(won ? "200 पूरे! थाली जीत गई" : by ? by + " ने हरा दिया!" : "राहु ने " + score + " पर रोक दिया", W / 2, H / 2 - 30); g.fillStyle = "#FFFFFF"; g.font = "700 38px " + F; g.fillText("आज अब तक: थाली " + win + ", राहु " + lose, W / 2, H / 2 + 42); g.fillStyle = "#D9C6F2"; g.fillText(won ? "अब इसे कौन हराएगा? “राहु” लिखिए" : "क्या अब 200 पूरे होंगे?", W / 2, H / 2 + 104); conf.forEach(function (c) { g.fillStyle = c[4]; g.fillRect(c[0], c[1], c[5], c[5] * 0.6); }); }
  }
  function loop(ms) { requestAnimationFrame(loop); if (!run) { last = ms; return; } if (ms - last < 30) return; var dt = Math.min(0.06, (ms - last) / 1000); last = ms; step(dt); draw(); }
  requestAnimationFrame(loop);
  return { drop: function (k, n) { if (!P[k] || Q.length > 12) return; Q.push([k, String(n || "").slice(0, 12)]); if (next > 0.35) next = 0.2; }, on: function (v) { run = v; }, state: function () { return { score: score, life: life, win: win, lose: lose, t: T, n: it.length, over: !!over }; }, _err: function (e, r) { ERR = e; RH = r; }, _step: function (s) { for (var z = 0; z < s * 30; z++) step(1 / 30); draw(); } };
};
