/* Jyotish Tark — the camera of the palm page (hi, en, bn): it waits until the hand is whole, LARGE in the picture, lit, sharp and still, and takes the photo by itself;
   then the palm alone, twice as large (by the zoom of the camera: most phones cannot focus nearer than 15 to 25 cm), and at the end a short video, from which
   the sharpest pictures are kept. Everything stays on the phone: the video itself is never stored or sent. */
(function () {
  "use strict";
  var P = window.JTVP, T = P.T, LEN = 6500, BINS = 6;
  function cvs(w, h) { var c = document.createElement("canvas"); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; }
  var K1 = cvs(1, 1), K2 = cvs(1, 1);
  function px(c, src, sx, sy, sw, sh, w, h) { if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } var x = c.getContext("2d", { willReadFrequently: true }); x.drawImage(src, sx, sy, sw, sh, 0, 0, w, h); return x.getImageData(0, 0, w, h).data; }
  // what one picture is like in its middle, where the palm is: light, burnt-out spots, sharpness at full size, share of skin colour, a tiny copy to see movement
  function look(src, W, H) {
    var n = Math.min(360, W, H) & ~1, d = px(K1, src, (W - n) / 2, (H - n) / 2, n, n, n, n), g = new Float32Array(n * n), i, x, y, hot = 0, s = 0, k = 0, m = 0; for (i = 0; i < n * n; i++) { g[i] = 0.3 * d[4 * i] + 0.59 * d[4 * i + 1] + 0.11 * d[4 * i + 2]; m += g[i]; if (g[i] > 247) hot++; } m /= n * n;
    for (y = 2; y < n - 2; y += 2) for (x = 2; x < n - 2; x += 2) { i = y * n + x; s += Math.abs(4 * g[i] - g[i - 2] - g[i + 2] - g[i - 2 * n] - g[i + 2 * n]); k++; }
    var q = 24, e = px(K2, src, W * 0.2, H * 0.25, W * 0.6, H * 0.5, q, q), t = [], sk = 0; for (i = 0; i < q * q; i++) { var r = e[4 * i], v = e[4 * i + 1], b = e[4 * i + 2]; t.push(0.3 * r + 0.59 * v + 0.11 * b); if (r > 45 && r > v * 1.04 && r > b * 1.12) sk++; }
    return { light: m, hot: hot / n / n, sharp: s / k / (m + 20) * 100, skin: sk / q / q, tiny: t };
  }
  function moved(a, b) { var s = 0; if (!a || !b) return 99; for (var i = 0; i < a.length; i++) s += Math.abs(a[i] - b[i]); return s / a.length; }
  // a picture of the video; m: its longest side, so that six of them do not fill the memory of the phone
  function grab(v, m) { var k = Math.min(1, (m || 1e5) / Math.max(v.videoWidth, v.videoHeight)), c = cvs(v.videoWidth * k, v.videoHeight * k); c.getContext("2d").drawImage(v, 0, 0, c.width, c.height); return c; }
  // only the hand with a little room around it: the palm is then large on the page too. J: the 21 joints, in parts of width and height
  function crop(src, W, H, J) {
    if (!J) return null; var xs = J.map(function (p) { return p[0] * W; }), ys = J.map(function (p) { return p[1] * H; }), x0 = Math.min.apply(null, xs), x1 = Math.max.apply(null, xs), y0 = Math.min.apply(null, ys), y1 = Math.max.apply(null, ys), r = 0.2 * Math.max(x1 - x0, y1 - y0);
    x0 = Math.max(0, x0 - r); y0 = Math.max(0, y0 - r); x1 = Math.min(W, x1 + r); y1 = Math.min(H, y1 + r); if ((x1 - x0) * (y1 - y0) > 0.85 * W * H || x1 - x0 < 300) return null; var c = cvs(x1 - x0, y1 - y0); c.getContext("2d").drawImage(src, x0, y0, x1 - x0, y1 - y0, 0, 0, c.width, c.height); return c;
  }
  function blob(c) { return new Promise(function (ok, no) { c.toBlob(function (b) { if (b) ok(b); else no(new Error("image")); }, "image/jpeg", 0.95); }); }
  function wait(ms) { return new Promise(function (ok) { setTimeout(ok, ms); }); }
  // from each part of the time the sharpest picture; pictures much duller than the rest are left out
  function choose(B) { var L = B.filter(Boolean), m = Math.max.apply(null, [0].concat(L.map(function (b) { return b.s; }))); return L.filter(function (b) { return b.s > 0.5 * m; }).map(function (b) { return b.c; }); }

  /* o: { hand: "left"|"right", only: "video" or nothing, find(canvas): promise of the 21 joints, done({ photo, frames }), fail(text) } */
  function open(o) {
    var back = document.activeElement, d = document.createElement("div"), v, st = null, end = false, stage = o.only === "video" ? 2 : 1, hist = [], last = null, calm = 0, hand = null, fast = null, photo = null, t0 = Date.now(), wrong = 0, snap = false, looks = 0, ov = document.documentElement.style.overflow, TR = null, Z = null, nearF = null;
    d.className = "jc"; d.setAttribute("role", "dialog"); d.setAttribute("aria-modal", "true"); d.setAttribute("aria-label", T("हथेली का कैमरा", "Palm camera", "তালুর ক্যামেরা")); d.setAttribute("data-nodark", "");
    d.innerHTML = '<video playsinline muted autoplay></video><svg class="jc-h" viewBox="' + (o.hand === "left" ? 7 : 9) + ' 4 64 80" aria-hidden="true"><g fill="none" stroke="#FFF" stroke-width="1.300" stroke-dasharray="3.200 2.400"' + (o.hand === "left" ? "" : ' transform="matrix(-1 0 0 1 80 0)"') + '><path d="M9.6 45.1Q9.6 45.5 9.7 46.1Q9.8 46.8 10.1 47.3Q10.4 47.9 15.9 54.4Q21.3 61.0 26.1 67.3Q30.9 73.5 33.4 76.5Q35.9 79.5 36.2 79.8Q36.6 80.2 37.1 80.5Q37.7 80.8 38.3 80.9Q38.9 81.0 45.4 81.0Q51.9 81.0 52.6 80.9Q53.3 80.8 53.9 80.5Q54.4 80.2 54.8 79.8Q55.2 79.3 57.8 75.3Q60.3 71.2 60.6 70.7Q60.8 70.2 62.1 64.3Q63.5 58.4 63.3 52.2Q63.0 46.0 66.0 37.1Q68.9 28.3 69.0 27.7Q69.1 27.2 69.0 26.8Q68.9 26.4 68.8 26.1Q68.6 25.8 68.4 25.5Q68.1 25.2 67.9 25.0Q67.6 24.8 67.3 24.7Q66.9 24.5 66.5 24.5Q66.1 24.4 65.8 24.5Q65.5 24.5 65.2 24.6Q64.9 24.7 64.6 24.9Q64.2 25.2 63.9 25.7Q63.5 26.2 61.0 32.0Q58.4 37.8 58.1 38.0Q57.9 38.3 57.5 38.4Q57.1 38.4 56.6 38.3Q56.1 38.2 55.9 38.0Q55.6 37.8 55.4 37.6Q55.3 37.3 55.2 37.0Q55.2 36.6 56.3 25.3Q57.5 14.1 57.4 13.6Q57.3 13.2 57.2 12.9Q57.0 12.6 56.8 12.4Q56.6 12.1 56.3 11.8Q55.9 11.5 55.3 11.3Q54.7 11.1 54.4 11.1Q54.1 11.1 53.6 11.2Q53.2 11.2 52.9 11.4Q52.6 11.5 52.2 11.8Q51.9 12.1 51.7 12.4Q51.5 12.7 51.3 13.1Q51.2 13.5 49.4 23.2Q47.7 32.9 47.5 33.2Q47.3 33.4 47.0 33.6Q46.7 33.8 46.4 33.8Q46.1 33.9 45.8 33.7Q45.4 33.6 45.2 33.4Q45.0 33.2 44.9 32.8Q44.8 32.5 43.7 20.9Q42.6 9.2 42.4 8.6Q42.1 8.1 41.6 7.6Q41.1 7.2 40.8 7.1Q40.5 6.9 40.1 6.8Q39.7 6.8 39.0 6.8Q38.4 6.9 37.9 7.2Q37.5 7.4 37.1 7.7Q36.8 8.1 36.6 8.5Q36.3 8.9 36.2 9.4Q36.1 9.8 36.3 23.1Q36.5 36.3 36.5 36.7Q36.4 37.1 36.1 37.3Q35.9 37.6 35.6 37.7Q35.2 37.8 34.9 37.8Q34.6 37.8 34.3 37.6Q34.0 37.4 33.8 37.2Q33.6 36.9 30.7 27.4Q27.7 18.0 27.4 17.4Q27.2 16.9 26.8 16.5Q26.5 16.2 26.1 16.0Q25.7 15.8 25.2 15.7Q24.8 15.6 24.4 15.6Q24.0 15.6 23.6 15.7Q23.1 15.9 22.7 16.2Q22.3 16.4 22.0 16.8Q21.7 17.1 21.5 17.6Q21.3 18.0 21.3 18.4Q21.2 18.7 21.3 19.2Q21.3 19.6 24.0 31.7Q26.8 43.8 26.9 44.3Q27.1 44.8 27.5 45.5Q27.9 46.3 27.9 47.5Q27.8 48.8 27.7 49.2Q27.5 49.5 27.3 49.7Q27.1 49.9 26.9 50.0Q26.7 50.1 26.4 50.1Q26.1 50.1 25.9 50.0Q25.6 49.9 20.5 46.3Q15.4 42.6 14.8 42.3Q14.1 42.0 13.7 41.9Q13.4 41.9 12.9 41.9Q12.4 42.0 12.1 42.1Q11.7 42.2 11.4 42.4Q11.0 42.6 10.7 42.9Q10.5 43.2 10.2 43.5Q9.9 43.9 9.8 44.3Q9.7 44.7 9.6 45.1Z"/></g></svg><div class="jc-d" hidden><i></i></div><ol class="jc-s"><li>' + T("1. फ़ोटो", "1. Photo", "১. ছবি") + "</li><li>" + T("2. पास से", "2. Close", "২. কাছ থেকে") + "</li><li>" + T("3. वीडियो", "3. Video", "৩. ভিডিও") + '</li></ol><button type="button" class="jc-x" aria-label="' + T("बंद कीजिए", "Close", "বন্ধ করুন") + '">✕</button><div class="jc-b"><p aria-live="assertive">' + T("कैमरा खुल रहा है…", "Opening the camera…", "ক্যামেরা খুলছে…") + '</p><div class="jc-p"><i></i></div><button type="button" class="jc-o">' + T("ख़ुद खींचिए", "Take it myself", "নিজে তুলুন") + "</button></div>";
    document.body.appendChild(d); document.documentElement.style.overflow = "hidden"; v = d.querySelector("video"); v.muted = true; var say = d.querySelector(".jc-b p"), bar = d.querySelector(".jc-p i"), dot = d.querySelector(".jc-d"), own = d.querySelector(".jc-o"), li = d.querySelectorAll(".jc-s li"), sv = "";
    function tell(t) { if (t !== sv) { sv = t; say.textContent = t; } }
    function step(n) { stage = n; var a = n === 1 ? 0 : n === 2 ? 2 : 1; [0, 1, 2].forEach(function (i) { li[i].className = i < a ? "ok" : i === a ? "on" : ""; }); d.classList.toggle("near", n === 1.7); } step(stage);
    function shut() { if (end) return; end = true; if (st) st.getTracks().forEach(function (t) { t.stop(); }); v.srcObject = null; document.removeEventListener("keydown", key); document.removeEventListener("visibilitychange", hid); document.documentElement.style.overflow = ov; d.remove(); if (back && back.focus) back.focus({ preventScroll: true }); }
    function key(e) { if (e.key === "Escape") quit(); else if (e.key === "Tab") { e.preventDefault(); (document.activeElement === own ? d.querySelector(".jc-x") : own).focus(); } } function hid() { if (document.hidden) quit(); }
    // closed in the middle: a photo already taken is not lost
    function quit() { if (end) return; shut(); if (photo) o.done({ photo: photo, frames: nearF ? [nearF] : [] }); else if (o.quit) o.quit(); }
    d.querySelector(".jc-x").addEventListener("click", quit); own.addEventListener("click", function () { snap = true; }); document.addEventListener("keydown", key); document.addEventListener("visibilitychange", hid); own.focus({ preventScroll: true });
    // the hand finder looks again and again, beside the picture
    function watch() {
      if (end || stage !== 1 || photo) return; var W = v.videoWidth, H = v.videoHeight, k = Math.min(1, 720 / Math.max(W, H)), c = cvs(W * k, H * k); c.getContext("2d").drawImage(v, 0, 0, c.width, c.height);
      o.find(c).then(function (J) {
        looks++; if (end) return; if (!J) hand = { t: Date.now(), no: 1 };
        else { var D = function (a, b) { return Math.hypot(J[a][0] - J[b][0], J[a][1] - J[b][1]); }, inn = [0, 5, 9, 13, 17, 8, 12, 16].every(function (i) { return J[i][0] > -0.03 * c.width && J[i][1] > -0.03 * c.height && J[i][0] < 1.03 * c.width && J[i][1] < 1.03 * c.height; }), x = (J[5][0] - J[0][0]) * (J[17][1] - J[0][1]) - (J[5][1] - J[0][1]) * (J[17][0] - J[0][0]), m = Math.min(c.width, c.height); var bad = (x < 0) !== (o.hand === "right"); wrong = bad ? wrong + 1 : 0; hand = { t: Date.now(), cut: !inn, J: J.map(function (p) { return [p[0] / c.width, p[1] / c.height]; }), far: D(0, 9) < (cap() ? 0.46 : 0.42) * m, tilt: D(5, 17) < 0.45 * D(0, 9), side: bad && wrong < 9 }; }
        return wait(60).then(watch);
      }, function () { fast = true; });
    }
    function tick() {
      if (end || stage !== 1 || photo) return; if (!v.videoWidth) { setTimeout(tick, 120); return; }
      var q = look(v, v.videoWidth, v.videoHeight), now = Date.now(), mv = moved(last, q.tiny); last = q.tiny; hist.push([now, q.sharp]); hist = hist.filter(function (h) { return now - h[0] < 3500; }); var top = Math.max.apply(null, hist.map(function (h) { return h[1]; })), fresh = hand && now - hand.t < 2600, skinOnly = fast || (!looks && now - t0 > 15000), m = "";
      if (q.light < 55) m = T("अँधेरा है: खिड़की या लैंप के पास आइए", "Too dark: move near a window or lamp", "অন্ধকার: জানালা বা আলোর কাছে আসুন");
      else if (q.hot > 0.1) m = T("हथेली पर चमक है: थोड़ा घूमिए", "Glare on the palm: turn a little", "তালুতে ঝলক: একটু ঘুরুন");
      else if (skinOnly ? q.skin < 0.55 : !fresh || hand.no) m = !looks && !skinOnly ? T("हथेली को ढाँचे में रखिए। तैयारी हो रही है…", "Put the palm in the outline. Getting ready…", "তালু কাঠামোয় রাখুন। প্রস্তুতি চলছে…") : T("खुली हथेली को ढाँचे में लाइए", "Bring your open palm into the outline", "খোলা তালু কাঠামোয় আনুন");
      else if (!skinOnly && hand.cut) m = T("फ़ोन थोड़ा दूर कीजिए, पूरा हाथ दिखे", "Move the phone back a little: show the whole hand", "ফোন একটু দূরে নিন, পুরো হাত দেখা যাক");
      else if (!skinOnly && hand.far) m = T("फ़ोन पास लाइए: हाथ से पूरी स्क्रीन भर जाए", "Bring the phone nearer: the hand should fill the screen", "ফোন কাছে আনুন: হাত দিয়ে পুরো পর্দা ভরুক");
      else if (!skinOnly && hand.side) m = o.hand === "right" ? T("दाएँ हाथ की हथेली सामने कीजिए", "Show the palm of the right hand", "ডান হাতের তালু সামনে আনুন") : T("बाएँ हाथ की हथेली सामने कीजिए", "Show the palm of the left hand", "বাঁ হাতের তালু সামনে আনুন");
      else if (!skinOnly && hand.tilt) m = T("हथेली सीधी कैमरे की ओर कीजिए", "Turn the palm straight to the camera", "তালু সোজা ক্যামেরার দিকে করুন");
      else if (mv > 7) m = T("बस ऐसे ही, अब स्थिर रहिए", "Just like that, now hold still", "ঠিক এভাবে, এবার স্থির থাকুন");
      else if (q.sharp < 0.8 * top) m = T("साफ़ हो रहा है, स्थिर रहिए", "Focusing, hold still", "স্পষ্ট হচ্ছে, স্থির থাকুন");
      if (m) { calm = Math.max(0, calm - 2); tell(m); } else { calm++; tell(T("बढ़िया! फ़ोटो अपने आप खिंच रही है…", "Good! Taking the photo by itself…", "দারুণ! ছবি নিজে থেকেই উঠছে…")); } d.classList.toggle("good", !m); bar.style.width = Math.min(100, calm / 6 * 100) + "%";
      if (snap || calm >= 6) { shoot(top); return; } setTimeout(tick, 110);
    }
    // the sharpest of four pictures; where the phone gives a larger still photo that is just as sharp, that one
    function shoot() {
      var best = null, n = 0, auto = !snap, JJ = hand && hand.J; snap = false; photo = null; stage = 1.5;
      var one = function () { if (end) return; var q = look(v, v.videoWidth, v.videoHeight); if (!best || q.sharp > best.s) best = { s: q.sharp, c: grab(v) }; return ++n < 4 ? wait(90).then(one) : null; };
      Promise.resolve().then(one).then(function () {
        if (end || !window.ImageCapture || !window.createImageBitmap) return null; var tr = st.getVideoTracks()[0], ic; try { ic = new window.ImageCapture(tr); } catch (e) { return null; } if (!ic.takePhoto) return null;
        return Promise.race([ic.takePhoto().then(function (b) { return createImageBitmap(b).then(function (bm) { var a = Math.max(bm.width, bm.height), z = Math.max(best.c.width, best.c.height), k = z / a, c = cvs(bm.width * k, bm.height * k); if (k > 0.85 || (bm.width > bm.height) !== (best.c.width > best.c.height)) return null; var x = c.getContext("2d"); x.imageSmoothingQuality = "high"; x.drawImage(bm, 0, 0, c.width, c.height); return look(c, c.width, c.height).sharp > 0.75 * best.s ? b : null; }); }).catch(function () { return null; }), wait(3000).then(function () { return null; })]);
      }).then(function (big) {
        if (end) return null; if (!JJ) return big || blob(best.c); if (!big) return blob(crop(best.c, best.c.width, best.c.height, JJ) || best.c);
        return createImageBitmap(big).then(function (bm) { var c = crop(bm, bm.width, bm.height, JJ); return c ? blob(c) : big; }).catch(function () { return big; });
      }).then(function (b) { if (!b || end) return; photo = b; if (navigator.vibrate) { try { navigator.vibrate(70); } catch (e) { /* */ } } d.classList.add("flash"); setTimeout(function () { d.classList.remove("flash"); }, 260); P.ga("palm_cam_photo", { auto: auto ? 1 : 0, w: v.videoWidth, z: cap() ? 1 : 0 }); near(); }).catch(function () { if (!end) { shut(); o.fail(T("फ़ोटो नहीं बन सकी। गैलरी से चुनकर देखिए।", "The photo could not be made. Try choosing one from the gallery.", "ছবি তৈরি হল না। গ্যালারি থেকে বেছে দেখুন।")); } });
    }
    // the zoom of the camera, where the browser gives it
    function cap() { if (Z === null) { Z = false; try { var q = TR && TR.getCapabilities ? TR.getCapabilities().zoom : null; if (q && q.max >= 1.8 * Math.max(1, q.min)) Z = q; } catch (e) { Z = false; } } return Z; }
    function zoom(f) { var q = cap(); if (!q) return Promise.resolve(false); var z = Math.max(q.min, Math.min(q.max, f)); return TR.applyConstraints({ advanced: [{ zoom: z }] }).then(function () { return wait(450); }).then(function () { return true; }, function () { return false; }); }
    // the palm alone, as large as the picture: taken by itself when only skin is seen, sharp and still. Gives up after 14 seconds
    function near() {
      step(1.7); d.classList.remove("good"); own.hidden = false; snap = false; bar.style.width = "0"; var t1 = Date.now(), ok = 0, top = 0, B = null, z9 = false; tell(T("हाथ वहीं रखिए…", "Keep the hand there…", "হাত সেখানেই রাখুন…"));
      zoom(2).then(function (z) { z9 = z; last = null; loop(); });
      function loop() {
        if (end) return; var q = look(v, v.videoWidth, v.videoHeight), mv = moved(last, q.tiny), age = Date.now() - t1, m = ""; last = q.tiny; top = Math.max(top * 0.97, q.sharp);
        if (q.light < 50) m = T("अँधेरा है: रोशनी में आइए", "Too dark: move into light", "অন্ধকার: আলোয় আসুন"); else if (q.hot > 0.12) m = T("हथेली पर चमक है: थोड़ा घूमिए", "Glare on the palm: turn a little", "তালুতে ঝলক: একটু ঘুরুন"); else if (q.skin < 0.93) m = z9 ? T("हथेली का बीच का हिस्सा चौखट में लाइए", "Bring the middle of the palm into the frame", "তালুর মাঝখানটা কাঠামোয় আনুন") : T("फ़ोन पास लाइए: सिर्फ़ हथेली दिखे, उँगलियाँ नहीं", "Bring the phone nearer: only the palm, not the fingers", "ফোন কাছে আনুন: শুধু তালু, আঙুল নয়"); else if (mv > 8) m = T("बस, अब स्थिर रहिए", "Good, now hold still", "ব্যস, এবার স্থির থাকুন"); else if (q.sharp < 0.8 * top) m = T("साफ़ हो रहा है। न हो तो फ़ोन ज़रा दूर कीजिए", "Focusing. If it stays blurred, move back a little", "স্পষ্ট হচ্ছে। না হলে ফোন একটু দূরে নিন");
        if (!m && (!B || q.sharp > B.s)) B = { s: q.sharp, c: grab(v, 2600) }; ok = m ? Math.max(0, ok - 1) : ok + 1; tell(m || T("बढ़िया! पास की फ़ोटो खिंच रही है…", "Good! Taking the close photo…", "দারুণ! কাছের ছবি উঠছে…")); d.classList.toggle("good", !m); bar.style.width = Math.min(100, ok / 7 * 100) + "%";
        if (ok >= 7 || snap || age > 14000) { if (snap && !B) B = { s: q.sharp, c: grab(v, 2600) }; snap = false; nearF = B && B.c; P.ga("palm_cam_near", { ok: B ? 1 : 0, z: z9 ? 1 : 0 }); if (B) { d.classList.add("flash"); setTimeout(function () { d.classList.remove("flash"); }, 260); } zoom(1).then(function () { if (!end) film(0); }); return; } setTimeout(loop, 110);
      }
    }
    // the video: the phone goes slowly from left to right, the palm stays where it is
    function film(again) {
      step(2); d.classList.remove("good"); own.hidden = true; bar.style.width = "0"; tell(again ? T("हाथ हिल गया। एक बार और: फ़ोन बिंदु के साथ, धीरे-धीरे", "The hand moved. Once more: the phone with the dot, slowly", "হাত নড়ে গেছে। আরেকবার: ফোন বিন্দুর সঙ্গে, ধীরে ধীরে") : T("हाथ वहीं रखिए। अब फ़ोन को बिंदु के साथ बाएँ से दाएँ ले जाइए", "Keep the hand where it is. Now move the phone with the dot, left to right", "হাত সেখানেই রাখুন। এবার ফোন বিন্দুর সঙ্গে বাঁ থেকে ডানে নিন")); dot.hidden = false; dot.style.setProperty("--x", "0%");
      wait(2400).then(function () {
        var B = [], t1 = Date.now(), run = function () {
          if (end) return; var t = Date.now() - t1, f = Math.min(1, t / LEN); bar.style.width = f * 100 + "%"; dot.style.setProperty("--x", f * 100 + "%"); if (t > 300) tell(T("धीरे-धीरे… वीडियो बन रहा है", "Slowly… the video is being made", "ধীরে ধীরে… ভিডিও হচ্ছে"));
          if (f >= 1) { var F = choose(B); if (F.length < 3 && !again) { film(1); return; } shut(); P.ga("palm_cam_video", { n: F.length }); o.done({ photo: photo, frames: nearF ? [nearF].concat(F) : F }); return; }
          if (v.videoWidth) { var q = look(v, v.videoWidth, v.videoHeight), i = Math.min(BINS - 1, Math.floor(f * BINS)); if (q.skin > 0.4 && q.light > 40 && (!B[i] || q.sharp > B[i].s * 1.05)) B[i] = { s: q.sharp, c: grab(v, 2200) }; } setTimeout(run, 90);
        }; run();
      });
    }
    var md = navigator.mediaDevices, ask = function (c) { return md.getUserMedia({ audio: false, video: c }); }; if (!md || !md.getUserMedia) { shut(); o.fail(T("इस ब्राउज़र में कैमरा नहीं खुलता। गैलरी से फ़ोटो चुनिए, या पेज Chrome या Safari में खोलिए।", "The camera does not open in this browser. Choose a photo from the gallery, or open the page in Chrome or Safari.", "এই ব্রাউজারে ক্যামেরা খোলে না। গ্যালারি থেকে ছবি বাছুন, বা পাতাটি Chrome বা Safari-তে খুলুন।")); return; }
    ask({ facingMode: { ideal: "environment" }, width: { ideal: 3840 }, height: { ideal: 2160 }, frameRate: { ideal: 30 } }).catch(function (e) { if (e && /NotAllowed|Security/.test(e.name)) throw e; return ask(true); }).then(function (s) {
      st = s; if (end) { s.getTracks().forEach(function (t) { t.stop(); }); return; } v.srcObject = s; var tr = TR = s.getVideoTracks()[0], cp = tr.getCapabilities ? tr.getCapabilities() : {}; if (cp.focusMode && cp.focusMode.indexOf("continuous") >= 0) tr.applyConstraints({ advanced: [{ focusMode: "continuous" }] }).catch(function () { /* */ }); tr.addEventListener("ended", quit);
      return Promise.resolve(v.play()).catch(function () { /* autoplay goes on by itself */ }).then(function () { t0 = Date.now(); if (stage === 2) film(0); else { var go1 = function () { tick(); watch0(); }; /* a little zoom from the start: the hand is large while the phone stays where it can focus */ if (cap()) zoom(1.3).then(go1); else go1(); } });
    }).catch(function (e) { if (end) return; shut(); P.ga("palm_cam_fail", { e: String(e && e.name).slice(0, 40) }); o.fail(e && /NotAllowed|Security/.test(e.name) ? T("कैमरे की इजाज़त नहीं मिली। ब्राउज़र की सेटिंग में इस साइट को कैमरा दीजिए, या गैलरी से फ़ोटो चुनिए।", "The camera was not allowed. Allow it for this site in the browser settings, or choose a photo from the gallery.", "ক্যামেরার অনুমতি মেলেনি। ব্রাউজারের সেটিংসে এই সাইটকে ক্যামেরা দিন, বা গ্যালারি থেকে ছবি বাছুন।") : T("कैमरा नहीं खुला। गैलरी से फ़ोटो चुनिए।", "The camera did not open. Choose a photo from the gallery.", "ক্যামেরা খোলেনি। গ্যালারি থেকে ছবি বাছুন।")); });
    function watch0() { if (end) return; if (!v.videoWidth) { setTimeout(watch0, 100); return; } watch(); }
    P.ga("palm_cam_open");
  }
  // a video from the gallery: the same choice of the sharpest pictures
  function frames(file) {
    return new Promise(function (ok, no) {
      var v = document.createElement("video"), u = URL.createObjectURL(file), fin = function (e, F) { clearTimeout(tm); v.removeAttribute("src"); v.load(); URL.revokeObjectURL(u); if (e) no(e); else ok(F); }, tm = setTimeout(function () { fin(new Error("image")); }, 60000); v.muted = true; v.playsInline = true; v.preload = "auto"; v.onerror = function () { if (v.getAttribute("src")) fin(new Error("image")); };
      v.onloadeddata = function () { v.onloadeddata = null; var L = Math.min(30, v.duration || 0), n = BINS * 5, i = 0, B = []; if (!(L > 0) || !v.videoWidth) { fin(new Error("image")); return; } v.onseeked = function () { var q = look(v, v.videoWidth, v.videoHeight), b = Math.floor(i / 5); if (!B[b] || q.sharp > B[b].s) B[b] = { s: q.sharp, c: grab(v) }; if (++i >= n) fin(null, choose(B)); else v.currentTime = L * (i + 0.5) / n; }; v.currentTime = L * 0.5 / n; }; v.src = u; v.load();
    });
  }
  window.JTPalmCam = { open: open, frames: frames, blob: blob };
})();
