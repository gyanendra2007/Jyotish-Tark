/* The lamps on the live screen (live-stage.html). JTLamps(garden, small): two canvases. The big flame follows the voice; around it every person
   who wrote in the chat has a small clay lamp with the first name, and an unlit lamp shows where the next one goes.
   set({n, a:[[number, name, messages]]}, words), spark(number, heart), voice(level), size(rows 0-3), call(bool: say how to light one) */
(function () {
  "use strict";
  window.JTLamps = function (gd, sm) {
    var g = gd.getContext("2d"), h = sm.getContext("2d"), L = [], total = 0, UI = {}, rows = 0, ask = false, lv = 0, aim = 0, at = 0, SP = [], born = {}, kick = {}, set0 = 0, max = 0, HO = "";
    // the glow is drawn once and then only copied
    var GL = document.createElement("canvas"); GL.width = GL.height = 256; (function () { var c = GL.getContext("2d"), r = c.createRadialGradient(128, 128, 4, 128, 128, 128); r.addColorStop(0, "rgba(255,196,92,.62)"); r.addColorStop(0.35, "rgba(240,140,50,.22)"); r.addColorStop(1, "rgba(200,80,20,0)"); c.fillStyle = r; c.fillRect(0, 0, 256, 256); })();
    // slots from the middle outwards: two rows of five below the big lamp, two on each side of it
    var S1 = [[318, 172], [666, 172], [118, 172], [866, 172]], S2 = [[492, 370], [295, 370], [689, 370], [98, 370], [886, 370]], S3 = [[492, 520], [295, 520], [689, 520], [98, 520], [886, 520]];
    function slots() { return rows > 2 ? S1.concat(S2, S3) : rows > 1 ? S1.concat(S2) : S1; }
    function flame(c, x, y, s, t, k, lean) {   // k: how high it burns
      var w = 13 * s, H = (44 + 30 * k) * s, sw = (Math.sin(t * 3.1 + x) * 2.4 + Math.sin(t * 7.3 + x * 2) * 1.2 + (lean || 0)) * s; c.drawImage(GL, x - 95 * s * (1 + k * 0.35), y - H * 0.55 - 95 * s * (1 + k * 0.35), 190 * s * (1 + k * 0.35), 190 * s * (1 + k * 0.35));
      [["#F08A24", 1, 1], ["#FFC24A", 0.68, 0.76], ["#FFF3C8", 0.36, 0.46]].forEach(function (z) { var a = w * z[1], b = H * z[2]; c.fillStyle = z[0]; c.beginPath(); c.moveTo(x + sw, y - b); c.bezierCurveTo(x + a * 0.5 + sw * 0.5, y - b * 0.6, x + a, y - b * 0.35, x + a * 0.72, y - 3 * s); c.quadraticCurveTo(x, y + 5 * s, x - a * 0.72, y - 3 * s); c.bezierCurveTo(x - a, y - b * 0.35, x - a * 0.5 + sw * 0.5, y - b * 0.6, x + sw, y - b); c.fill(); });
    }
    function clay(c, x, y, s, on) {
      c.beginPath(); c.moveTo(x - 46 * s, y); c.quadraticCurveTo(x - 34 * s, y + 32 * s, x, y + 32 * s); c.quadraticCurveTo(x + 34 * s, y + 32 * s, x + 46 * s, y); c.quadraticCurveTo(x, y + 13 * s, x - 46 * s, y); c.closePath();
      if (!on) { c.strokeStyle = "#8E4A3A"; c.lineWidth = 2.5; c.stroke(); c.beginPath(); c.ellipse(x, y, 46 * s, 9 * s, 0, 0, 7); c.stroke(); return; }
      c.fillStyle = "#B5532A"; c.fill(); c.beginPath(); c.ellipse(x, y, 46 * s, 9 * s, 0, 0, 7); c.fillStyle = "#7C2F18"; c.fill(); c.strokeStyle = "#E08A4A"; c.lineWidth = 2.5 * s; c.stroke();
    }
    function text(t, x, y, px, col, max) { g.font = "700 " + px + "px Mukta,'Hind Siliguri',sans-serif"; g.textAlign = "center"; g.fillStyle = col; while (px > 20 && g.measureText(t).width > max) { px -= 2; g.font = "700 " + px + "px Mukta,'Hind Siliguri',sans-serif"; } g.fillText(t, x, y); }
    function draw(ms) {
      requestAnimationFrame(draw); if (ms - at < 40) return; var dt = Math.min(0.2, (ms - at) / 1000); at = ms; var t = ms / 1000; lv += (aim - lv) * 0.45; aim *= 0.86; var k = Math.min(1, lv * 5);
      h.clearRect(0, 0, 260, 240); if (!rows) { clay(h, 130, 172, 0.85, true); flame(h, 130, 172, 0.85, t, k); } if (!rows) { SP = []; return; }
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 1080, 760); g.translate(48, 100); clay(g, 492, 176, 2, true); flame(g, 492, 178, 2, t, k);
      var s = slots(), a = L.slice(-s.length), first = a.length ? a[0][0] : 0;
      s.forEach(function (p, i) {
        // a person keeps the place as long as the lamp is on the screen
        var z = a.filter(function (y) { return (y[0] - 1) % s.length === i; })[0]; if (!z) { if (ask && i === (total % s.length)) { clay(g, p[0], p[1], 0.85, false); } return; }
        var id = z[0], age = born[id] ? (ms - born[id]) / 700 : 9, up = Math.min(1, age), big = 0.85 + Math.min(0.3, (z[2] - 1) * 0.05), q = kick[id] ? Math.max(0, 1 - (ms - kick[id]) / 1600) : 0; clay(g, p[0], p[1], big, true); flame(g, p[0], p[1] + 1, big * (0.25 + 0.75 * up), t + id, 0.15 + q * 0.8); if (z[1]) text(z[1], p[0], p[1] + 74, 32, q ? "#FFE3A6" : "#F6DFC0", 188);
      });
      if (HO) text(HO, 492, 282, 36, "#F3B95B", 300); if (!a.length && ask && UI.first) text(UI.first, 492, 338, 36, "#FFE3A6", 960);
      // small sparks rise from a lamp when its owner writes
      SP = SP.filter(function (o) { return (o.l -= dt) > 0; }); SP.forEach(function (o) { o.y -= o.v * dt; o.x += Math.sin(t * 3 + o.p) * 14 * dt; g.globalAlpha = Math.min(1, o.l * 1.2); if (o.h) petal(o.x, o.y, o.p + t); else { g.fillStyle = "#FFD27A"; g.beginPath(); g.arc(o.x, o.y, 3.4, 0, 7); g.fill(); } }); g.globalAlpha = 1;
    }
    function petal(x, y, r) { g.save(); g.translate(x, y); g.rotate(r); g.fillStyle = "#F0A53A"; g.beginPath(); g.moveTo(0, -11); g.quadraticCurveTo(10, 0, 0, 11); g.quadraticCurveTo(-10, 0, 0, -11); g.fill(); g.restore(); }
    requestAnimationFrame(draw);
    return {
      voice: function (v) { if (v > aim) aim = v; }, size: function (n) { rows = n; }, call: function (y, n) { ask = y; HO = n; },
      set: function (x, u) { UI = u || UI; if (!x) return; var old = L.map(function (z) { return z[0]; }); L = x.a || []; total = x.n || 0; if (set0) L.forEach(function (z) { if (old.indexOf(z[0]) < 0 && z[0] > max) born[z[0]] = performance.now(); }); L.forEach(function (z) { if (z[0] > max) max = z[0]; }); set0 = 1; },
      rain: function () { for (var n = 0; n < 90; n++) SP.push({ x: Math.random() * 984, y: -90 - Math.random() * 420, v: -(130 + Math.random() * 130), l: 4 + Math.random() * 2.5, p: Math.random() * 6, h: 1 }); },
      spark: function (i, heart) { var s = slots(), p = s[(i - 1) % s.length]; kick[i] = performance.now(); if (!rows || !p) return; for (var n = 0; n < (heart ? 16 : 7) && SP.length < 90; n++) SP.push({ x: p[0] + (Math.random() - 0.5) * 60, y: p[1] - 30, v: 50 + Math.random() * 90, l: 1.2 + Math.random() * 1.6, p: Math.random() * 6, h: heart }); }
    };

  };
})();
