/* Jyotish Tark — hast-rekha.html (hi, en, bn): photos of both hands from up to three angles; the page itself finds the lines and the small signs
   (palm-lines.js, palm-marks.js), enlarges each one on the visitor's photo and asks only "right?". Everything is measured on the phone. */
(function () {
  "use strict";
  var P = window.JTVP, T = P.T, esc = P.esc, A = window.JTPalmSigns, L = P.EN ? 1 : P.BN ? 2 : 0, BASE = "vendor/hands/";
  function num(n) { return P.BN ? String(n).replace(/\d/g, function (d) { return "০১২৩৪৫৬৭৮৯"[d]; }) : n; }
  var HN = { right: T("दायाँ हाथ", "Right hand", "ডান হাত"), left: T("बायाँ हाथ", "Left hand", "বাঁ হাত") };
  var KIND = { front: [T("सामने से", "From the front", "সামনে থেকে"), T("हथेली पूरी खुली", "Palm fully open", "তালু পুরো খোলা")], turn: [T("थोड़ा झुकाकर", "Tilted a little", "একটু কাত করে"), T("वही हाथ, दूसरे कोण से", "Same hand, another angle", "একই হাত, অন্য কোণ থেকে")], side: [T("किनारे से", "From the edge", "কিনারা থেকে"), T("छोटी उँगली के नीचे की ओर", "The side below the little finger", "কনিষ্ঠার নিচের দিক")] };
  var PIC = { front: '<path d="M24 40V18a4 4 0 0 1 8 0V34V10a4 4 0 0 1 8 0V34V12a4 4 0 0 1 8 0V36V18a4 4 0 0 1 8 0V48C56 62 50 70 40 70 30 70 26 64 22 56L13 42a4.5 4.5 0 0 1 8-4Z"/>', turn: '<g transform="rotate(14 40 44) translate(8 2) scale(.84 1)"><path d="M24 40V18a4 4 0 0 1 8 0V34V10a4 4 0 0 1 8 0V34V12a4 4 0 0 1 8 0V36V18a4 4 0 0 1 8 0V48C56 62 50 70 40 70 30 70 26 64 22 56L13 42a4.5 4.5 0 0 1 8-4Z"/></g><path d="M58 64q10-6 11-18m0 0-5 5m5-5 4 6"/>', side: '<path d="M33 70V46q-5-4-5-12V14a4 4 0 0 1 8 0V32V10a4 4 0 0 1 8 0V34q5 5 5 14-1 12-4 22Z"/><path d="M45 39h-6M45.500 44h-5" stroke="#B3261E" stroke-width="3"/>' };
  function js(src) { return new Promise(function (ok, no) { if (document.querySelector('script[data-s="' + src + '"]')) return ok(); var s = document.createElement("script"); s.src = src; s.dataset.s = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); }); }
  function canvasOf(file) { return new Promise(function (ok, no) { var u = URL.createObjectURL(file), im = new Image(); im.onload = function () { var mk = function (m) { var k = Math.min(1, m / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement("canvas"); c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k); c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); return c; }, c = mk(1500), g = c; if (Math.max(im.naturalWidth, im.naturalHeight) > 1600) { try { g = mk(2400); } catch (e) { g = c; } } c.hi = { cv: g, k: c.width / g.width }; URL.revokeObjectURL(u); ok(c); }; im.onerror = function () { URL.revokeObjectURL(u); no(new Error("image")); }; im.src = u; }); }
  function data(cv, M) { var c = window.JTLines.cut(cv.hi.cv, cv.hi.k, M, window.JTMarks.rect, window.JTMarks.w); return c.getContext("2d").getImageData(0, 0, c.width, c.height).data; }
  function gone(m) { Object.keys(m).forEach(function (k) { if (k !== "img") delete m[k]; }); }
  // what the joints say about thumb and fingers
  function build(J) { var d = function (a, b) { return Math.hypot(J[a][0] - J[b][0], J[a][1] - J[b][1]); }, t = (d(2, 3) + d(3, 4)) / d(0, 9), u = [J[4][0] - J[2][0], J[4][1] - J[2][1]], v = [J[9][0] - J[0][0], J[9][1] - J[0][1]], g = Math.acos((u[0] * v[0] + u[1] * v[1]) / (Math.hypot(u[0], u[1]) * Math.hypot(v[0], v[1]))) * 57.3; return { thumb: t >= 0.65 ? "large" : t <= 0.54 ? "small" : "medium", thumb_angle: g >= 50 ? "wide" : g <= 20 ? "narrow" : "medium" }; }

  /* o: { host, input, ready(): consent given, main(): "left"|"right", eraser, done({ main, hands }) } */
  function start(o) {
    var S = { right: {}, left: {} }, want = null, busy = false;
    o.host.innerHTML = ["right", "left"].map(function (h) { return '<div class="ps-h"><b>' + HN[h] + '</b><div class="ps-r">' + ["front", "turn", "side"].map(function (k) { return '<button type="button" data-h="' + h + '" data-k="' + k + '"><span class="ps-i"><svg viewBox="0 0 80 80" aria-hidden="true"><g fill="#FBEFD8" stroke="#7A1F1F" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"' + (h === "left" ? "" : ' transform="matrix(-1 0 0 1 80 0)"') + ">" + PIC[k] + '</g></svg></span><span>' + KIND[k][0] + "</span><small>" + KIND[k][1] + "</small></button>"; }).join("") + "</div></div>"; }).join("") +
      '<p class="kn-n">' + T("एक हाथ की सामने वाली फ़ोटो ज़रूरी है। बाक़ी जितनी देंगे, पढ़ना उतना पक्का। विवाह रेखा केवल किनारे वाली फ़ोटो में दिखती है।", "One front photo is needed. Each further photo makes the reading surer. The marriage line shows only in the photo from the edge.", "একটি হাতের সামনের ছবি দরকার। যত বেশি ছবি দেবেন, পড়া তত পাকা। বিবাহ রেখা শুধু কিনারার ছবিতেই দেখা যায়।") + '</p><p class="ps-m" aria-live="polite"></p><button type="button" class="kn-btn ps-go" disabled>' + T("मेरा हाथ पढ़िए", "Read my hand", "আমার হাত পড়ুন") + "</button>";
    var msg = o.host.querySelector(".ps-m"), go = o.host.querySelector(".ps-go");
    function say(t, bad) { msg.className = "ps-m" + (bad ? " kn-e" : " kn-n"); msg.innerHTML = t; }
    function wait(t) { msg.className = "ps-m"; msg.innerHTML = '<span class="vp-w"><i></i>' + t + "</span>"; }
    o.host.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b || busy) return;
      if (b === go) { finish(); return; }
      if (!o.ready()) { say(T("पहले ऊपर नियम व शर्तों पर सही का निशान लगाइए।", "First tick the box for the Terms above.", "আগে উপরে নিয়ম ও শর্তে টিক দিন।"), 1); return; }
      want = b; o.input.value = ""; o.input.click();
    });
    o.input.addEventListener("change", function () {
      var f = this.files && this.files[0], b = want; if (!f || !b) return; busy = true; go.disabled = true; var h = b.dataset.h, k = b.dataset.k, cv; wait(T("फ़ोटो नापी जा रही है। पहली बार 10 से 30 सेकंड लगते हैं…", "Measuring the photo. The first time takes 10 to 30 seconds…", "ছবি মাপা হচ্ছে। প্রথমবার ১০ থেকে ৩০ সেকেন্ড লাগে…"));
      var end = function (t, bad) { busy = false; go.disabled = !(S.right.front || S.left.front); say(t, bad); };
      canvasOf(f).then(function (c) { cv = c; return Promise.all([js("palm-lines.js?v=4"), js("palm-marks.js?v=1")]); }).then(function () { return window.JTLines.joints(cv, BASE).then(function (l) { return { l: l }; }, function (e) { P.ga("palm_joints_fail", { e: String(e && e.message).slice(0, 60) }); return { fail: 1 }; }); }).then(function (x) {
        if (x.fail && k === "front") { busy = false; o.byHand(cv, f, h); return; }
        if (!x.l) { end(k === "side" ? T("इस फ़ोटो में हाथ पहचान में नहीं आया। हाथ आधा घुमाइए, ताकि छोटी उँगली के नीचे का किनारा कैमरे की ओर हो और उँगलियाँ दिखती रहें।", "The hand was not recognised here. Turn it halfway, so that the edge below the little finger faces the camera and the fingers stay in view.", "এই ছবিতে হাত চেনা গেল না। হাত অর্ধেক ঘোরান, যাতে কনিষ্ঠার নিচের কিনারা ক্যামেরার দিকে থাকে আর আঙুল দেখা যায়।") : T("इस फ़ोटो में खुली हथेली नहीं दिखी। पाँचों उँगलियों के साथ, ऊपर से, रोशनी में फ़ोटो लीजिए।", "No open palm in this photo. Take it from above, in light, with all five fingers.", "এই ছবিতে খোলা তালু নেই। পাঁচ আঙুল সহ, উপর থেকে, আলোয় ছবি নিন।"), 1); return; }
        setTimeout(function () {
          try {
            var r = { cv: cv, J: x.l, file: f }, t = ""; if (k === "side") { r.M = window.JTMarks.edgeM(x.l); r.found = window.JTMarks.marriage(window.JTMarks.segments(data(cv, r.M), {}, 0.035)); r.found.forEach(function (q) { q.M = r.M; q.cv = cv; }); t = r.found.length ? T("किनारे की रेखाएँ मिल गईं।", "The lines on the edge were found.", "কিনারার রেখা পাওয়া গেছে।") : T("किनारे पर साफ़ रेखा नहीं दिखी। पास से, रोशनी में दूसरी फ़ोटो दे सकते हैं।", "No clear line on the edge. You can give another photo, closer and in light.", "কিনারায় স্পষ্ট রেখা দেখা যায়নি। কাছ থেকে, আলোয় আরেকটি ছবি দিতে পারেন।"); }
            else { r.r = window.JTLines.read(cv, x.l); r.main = {}; ["heart", "head", "life", "fate", "sun"].forEach(function (q) { var z = r.r.lines[q]; r.main[q] = z.on ? z.pts : null; }); r.found = window.JTMarks.signs(window.JTMarks.segments(data(cv, r.r.M), r.main), r.main); r.found.forEach(function (q) { q.M = r.r.M; q.cv = cv; }); t = r.r.hand === h ? T("फ़ोटो साफ़ है, नाप हो गई।", "The photo is clear and measured.", "ছবি স্পষ্ট, মাপা হয়ে গেছে।") : T("नाप हो गई। ध्यान दीजिए: यह फ़ोटो दूसरे हाथ जैसी लगती है।", "Measured. Please check: this looks like the other hand.", "মাপা হয়েছে। খেয়াল করুন: এটি অন্য হাতের মতো লাগছে।"); }
            S[h][k] = r; var q = document.createElement("canvas"), z = Math.max(150 / cv.width, 150 / cv.height); q.width = q.height = 150; q.getContext("2d").drawImage(cv, (150 - cv.width * z) / 2, (150 - cv.height * z) / 2, cv.width * z, cv.height * z); var i = b.querySelector(".ps-i"); i.innerHTML = ""; i.appendChild(q); b.classList.add("ok"); P.ga("palm_shot", { k: k, n: r.found.length }); end("✓ " + HN[h] + ", " + KIND[k][0] + ": " + t, r.r && r.r.hand !== h);
          } catch (e) { end(P.err("image"), 1); }
        }, 30);
      }).catch(function (e) { end(e && e.message === "image" ? P.err("image") : P.err("net"), 1); });
    });
    function finish() {
      var mh = o.main(); if (!S[mh].front) mh = mh === "left" ? "right" : "left"; if (!S[mh].front) return; busy = true; wait(T("रेखाएँ और चिह्न मिलाए जा रहे हैं…", "Putting lines and signs together…", "রেখা ও চিহ্ন মেলানো হচ্ছে…"));
      setTimeout(function () { var out = {}; ["right", "left"].forEach(function (h) { var x = S[h]; if (!x.front) return; var f = window.JTMarks.both(x.front.found, x.turn && x.turn.found); if (x.side) f = x.side.found.concat(f); out[h] = { shot: x.front, shape: x.front.r.shape, build: build(x.front.J), signs: f, aff: x.side && x.side.found.length ? x.side.found[0].aff : "", n: (x.turn ? 1 : 0) + (x.side ? 1 : 0) + 1 }; }); busy = false; msg.innerHTML = ""; o.done({ main: mh, hands: out, asked: o.main() }); }, 40);
    }
  }
  // one sign, enlarged from the photo it was found in, with the crease itself drawn on it
  function card(q) {
    var x0 = 9, y0 = 9, x1 = -9, y1 = -9; q.L.forEach(function (l) { l.forEach(function (p) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }); });
    var s = Math.max(0.26, (x1 - x0) * 1.7, (y1 - y0) * 1.7), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, r = [cx - s / 2, cy - s / 2, cx + s / 2, cy + s / 2], c = window.JTLines.cut(q.cv.hi.cv, q.cv.hi.k, q.M, r, 420), x = c.getContext("2d"), z = 420 / s;
    x.lineCap = x.lineJoin = "round"; [["rgba(255,255,255,.8)", 7], ["#C2185B", 3]].forEach(function (w) { x.strokeStyle = w[0]; x.lineWidth = w[1]; x.setLineDash(w[1] === 3 ? [] : []); q.L.forEach(function (l) { x.beginPath(); l.forEach(function (p, i) { x[i ? "lineTo" : "moveTo"]((p[0] - r[0]) * z, (p[1] - r[1]) * z); }); x.stroke(); }); }); return c;
  }
  // the visitor only agrees: o = { host, signs, done(kept) }
  function confirm(o) {
    var L0 = o.signs.slice(), off = {}; if (!L0.length) return o.done([]);
    o.host.innerHTML = '<h2 tabindex="-1">' + T("आपके हाथ में ये निशान मिले", "These marks were found in your hand", "আপনার হাতে এই চিহ্ন পাওয়া গেছে") + "</h2><p>" + T("हर निशान आपकी फ़ोटो पर बड़ा करके दिखाया है। जो ग़लत लगे, उसे दबाकर हटाइए।", "Each mark is shown enlarged on your own photo. Tap any that looks wrong to remove it.", "প্রতিটি চিহ্ন আপনার ছবিতে বড় করে দেখানো হয়েছে। যেটি ভুল মনে হয়, টিপে সরান।") + '</p><div class="ps-c">' + L0.map(function (q, i) { return '<button type="button" data-i="' + i + '" aria-pressed="true"><span class="ps-z"></span><b>' + esc(A.I[q.id][4][L]) + "</b><small>" + (q.two ? T("दोनों फ़ोटो में मिला", "Found in both photos", "দুই ছবিতেই পাওয়া গেছে") : q.s >= 0.75 ? T("साफ़ दिखा", "Clearly seen", "স্পষ্ট দেখা গেছে") : T("हल्का है, मिला लीजिए", "Faint: please check", "হালকা, মিলিয়ে নিন")) + "</small><em></em></button>"; }).join("") + '</div><button type="button" class="kn-btn ps-ok">' + T("बाक़ी सब सही है, आगे", "The rest is right, go on", "বাকি সব ঠিক, এগোন") + "</button>";
    var b = o.host.querySelectorAll(".ps-c button"); L0.forEach(function (q, i) { try { b[i].querySelector(".ps-z").appendChild(card(q)); } catch (e) { /* the name is enough */ } });
    var word = function (e, on) { e.querySelector("em").textContent = on ? T("✓ सही", "✓ Right", "✓ ঠিক") : T("✕ हटा दिया", "✕ Removed", "✕ সরানো হয়েছে"); e.setAttribute("aria-pressed", on); }; b.forEach(function (e) { word(e, true); e.addEventListener("click", function () { var i = e.dataset.i; off[i] = !off[i]; word(e, !off[i]); }); });
    o.host.querySelector(".ps-ok").addEventListener("click", function () { P.ga("palm_signs_ok", { n: L0.length, off: Object.keys(off).filter(function (k) { return off[k]; }).length }); o.done(L0.filter(function (q, i) { return !off[i]; })); });
    o.host.querySelector("h2").focus({ preventScroll: true }); o.host.scrollIntoView({ block: "start" });
  }
  window.JTPalmShots = { start: start, confirm: confirm, num: num };
})();
