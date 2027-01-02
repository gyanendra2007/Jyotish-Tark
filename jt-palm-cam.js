/* Jyotish Tark — the camera of the palm page (hi, en, bn): it waits until the palm is whole, near, lit, sharp and still, and then takes the photo by itself;
   after that a short video, from which the sharpest pictures are kept. Everything stays on the phone: the video itself is never stored or sent. */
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
  function grab(v) { var c = cvs(v.videoWidth, v.videoHeight); c.getContext("2d").drawImage(v, 0, 0, c.width, c.height); return c; }
  function blob(c) { return new Promise(function (ok, no) { c.toBlob(function (b) { if (b) ok(b); else no(new Error("image")); }, "image/jpeg", 0.95); }); }
  function wait(ms) { return new Promise(function (ok) { setTimeout(ok, ms); }); }
  // from each part of the time the sharpest picture; pictures much duller than the rest are left out
  function choose(B) { var L = B.filter(Boolean), m = Math.max.apply(null, [0].concat(L.map(function (b) { return b.s; }))); return L.filter(function (b) { return b.s > 0.5 * m; }).map(function (b) { return b.c; }); }

  /* o: { hand: "left"|"right", only: "video" or nothing, find(canvas): promise of the 21 joints, done({ photo, frames }), fail(text) } */
  function open(o) {
    var back = document.activeElement, d = document.createElement("div"), v, st = null, end = false, stage = o.only === "video" ? 2 : 1, hist = [], last = null, calm = 0, hand = null, fast = null, photo = null, t0 = Date.now(), wrong = 0, snap = false, looks = 0, ov = document.documentElement.style.overflow;
    d.className = "jc"; d.setAttribute("role", "dialog"); d.setAttribute("aria-modal", "true"); d.setAttribute("aria-label", T("हथेली का कैमरा", "Palm camera", "তালুর ক্যামেরা")); d.setAttribute("data-nodark", "");
    d.innerHTML = '<video playsinline muted autoplay></video><svg class="jc-h" viewBox="' + (o.hand === "left" ? 11 : 22) + ' 4 47 68" aria-hidden="true"><g fill="none" stroke="#FFF" stroke-width="1.100" stroke-dasharray="2.600 2"' + (o.hand === "left" ? "" : ' transform="matrix(-1 0 0 1 80 0)"') + '><path d="M24 40V18a4 4 0 0 1 8 0V34V10a4 4 0 0 1 8 0V34V12a4 4 0 0 1 8 0V36V18a4 4 0 0 1 8 0V48C56 62 50 70 40 70 30 70 26 64 22 56L13 42a4.5 4.5 0 0 1 8-4Z"/></g></svg><div class="jc-d" hidden><i></i></div><ol class="jc-s"><li>' + T("1. फ़ोटो", "1. Photo", "১. ছবি") + "</li><li>" + T("2. वीडियो", "2. Video", "২. ভিডিও") + '</li></ol><button type="button" class="jc-x" aria-label="' + T("बंद कीजिए", "Close", "বন্ধ করুন") + '">✕</button><div class="jc-b"><p aria-live="assertive">' + T("कैमरा खुल रहा है…", "Opening the camera…", "ক্যামেরা খুলছে…") + '</p><div class="jc-p"><i></i></div><button type="button" class="jc-o">' + T("ख़ुद खींचिए", "Take it myself", "নিজে তুলুন") + "</button></div>";
    document.body.appendChild(d); document.documentElement.style.overflow = "hidden"; v = d.querySelector("video"); v.muted = true; var say = d.querySelector(".jc-b p"), bar = d.querySelector(".jc-p i"), dot = d.querySelector(".jc-d"), own = d.querySelector(".jc-o"), li = d.querySelectorAll(".jc-s li"), sv = "";
    function tell(t) { if (t !== sv) { sv = t; say.textContent = t; } }
    function step(n) { stage = n; li[0].className = n === 1 ? "on" : "ok"; li[1].className = n === 2 ? "on" : ""; } step(stage);
    function shut() { if (end) return; end = true; if (st) st.getTracks().forEach(function (t) { t.stop(); }); v.srcObject = null; document.removeEventListener("keydown", key); document.removeEventListener("visibilitychange", hid); document.documentElement.style.overflow = ov; d.remove(); if (back && back.focus) back.focus({ preventScroll: true }); }
    function key(e) { if (e.key === "Escape") quit(); else if (e.key === "Tab") { e.preventDefault(); (document.activeElement === own ? d.querySelector(".jc-x") : own).focus(); } } function hid() { if (document.hidden) quit(); }
    // closed in the middle: a photo already taken is not lost
    function quit() { if (end) return; shut(); if (photo) o.done({ photo: photo, frames: [] }); else if (o.quit) o.quit(); }
    d.querySelector(".jc-x").addEventListener("click", quit); own.addEventListener("click", function () { snap = true; }); document.addEventListener("keydown", key); document.addEventListener("visibilitychange", hid); own.focus({ preventScroll: true });
    // the hand finder looks again and again, beside the picture
    function watch() {
      if (end || stage !== 1 || photo) return; var W = v.videoWidth, H = v.videoHeight, k = Math.min(1, 720 / Math.max(W, H)), c = cvs(W * k, H * k); c.getContext("2d").drawImage(v, 0, 0, c.width, c.height);
      o.find(c).then(function (J) {
        looks++; if (end) return; if (!J) hand = { t: Date.now(), no: 1 };
        else { var D = function (a, b) { return Math.hypot(J[a][0] - J[b][0], J[a][1] - J[b][1]); }, inn = [0, 5, 9, 13, 17, 8, 12, 16].every(function (i) { return J[i][0] > -0.03 * c.width && J[i][1] > -0.03 * c.height && J[i][0] < 1.03 * c.width && J[i][1] < 1.03 * c.height; }), x = (J[5][0] - J[0][0]) * (J[17][1] - J[0][1]) - (J[5][1] - J[0][1]) * (J[17][0] - J[0][0]), m = Math.min(c.width, c.height); var bad = (x < 0) !== (o.hand === "right"); wrong = bad ? wrong + 1 : 0; hand = { t: Date.now(), cut: !inn, far: D(0, 9) < 0.34 * m, tilt: D(5, 17) < 0.45 * D(0, 9), side: bad && wrong < 9 }; }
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
      else if (!skinOnly && hand.far) m = T("फ़ोन थोड़ा पास लाइए", "Bring the phone a little nearer", "ফোন একটু কাছে আনুন");
      else if (!skinOnly && hand.side) m = o.hand === "right" ? T("दाएँ हाथ की हथेली सामने कीजिए", "Show the palm of the right hand", "ডান হাতের তালু সামনে আনুন") : T("बाएँ हाथ की हथेली सामने कीजिए", "Show the palm of the left hand", "বাঁ হাতের তালু সামনে আনুন");
      else if (!skinOnly && hand.tilt) m = T("हथेली सीधी कैमरे की ओर कीजिए", "Turn the palm straight to the camera", "তালু সোজা ক্যামেরার দিকে করুন");
      else if (mv > 7) m = T("बस ऐसे ही, अब स्थिर रहिए", "Just like that, now hold still", "ঠিক এভাবে, এবার স্থির থাকুন");
      else if (q.sharp < 0.8 * top) m = T("साफ़ हो रहा है, स्थिर रहिए", "Focusing, hold still", "স্পষ্ট হচ্ছে, স্থির থাকুন");
      if (m) { calm = Math.max(0, calm - 2); tell(m); } else { calm++; tell(T("बढ़िया! फ़ोटो अपने आप खिंच रही है…", "Good! Taking the photo by itself…", "দারুণ! ছবি নিজে থেকেই উঠছে…")); } d.classList.toggle("good", !m); bar.style.width = Math.min(100, calm / 6 * 100) + "%";
      if (snap || calm >= 6) { shoot(top); return; } setTimeout(tick, 110);
    }
    // the sharpest of four pictures; where the phone gives a larger still photo that is just as sharp, that one
    function shoot() {
      var best = null, n = 0, auto = !snap; snap = false; photo = null; stage = 1.5;
      var one = function () { if (end) return; var q = look(v, v.videoWidth, v.videoHeight); if (!best || q.sharp > best.s) best = { s: q.sharp, c: grab(v) }; return ++n < 4 ? wait(90).then(one) : null; };
      Promise.resolve().then(one).then(function () {
        if (end || !window.ImageCapture || !window.createImageBitmap) return null; var tr = st.getVideoTracks()[0], ic; try { ic = new window.ImageCapture(tr); } catch (e) { return null; } if (!ic.takePhoto) return null;
        return Promise.race([ic.takePhoto().then(function (b) { return createImageBitmap(b).then(function (bm) { var a = Math.max(bm.width, bm.height), z = Math.max(best.c.width, best.c.height), k = z / a, c = cvs(bm.width * k, bm.height * k); if (k > 0.85 || (bm.width > bm.height) !== (best.c.width > best.c.height)) return null; var x = c.getContext("2d"); x.imageSmoothingQuality = "high"; x.drawImage(bm, 0, 0, c.width, c.height); return look(c, c.width, c.height).sharp > 0.75 * best.s ? b : null; }); }).catch(function () { return null; }), wait(3000).then(function () { return null; })]);
      }).then(function (big) { if (end) return null; return big || blob(best.c); }).then(function (b) { if (!b || end) return; photo = b; if (navigator.vibrate) { try { navigator.vibrate(70); } catch (e) { /* */ } } d.classList.add("flash"); setTimeout(function () { d.classList.remove("flash"); }, 260); P.ga("palm_cam_photo", { auto: auto ? 1 : 0 }); film(0); }).catch(function () { if (!end) { shut(); o.fail(T("फ़ोटो नहीं बन सकी। गैलरी से चुनकर देखिए।", "The photo could not be made. Try choosing one from the gallery.", "ছবি তৈরি হল না। গ্যালারি থেকে বেছে দেখুন।")); } });
    }
    // the video: the phone goes slowly from left to right, the palm stays where it is
    function film(again) {
      step(2); d.classList.remove("good"); own.hidden = true; bar.style.width = "0"; tell(again ? T("हाथ हिल गया। एक बार और: फ़ोन बिंदु के साथ, धीरे-धीरे", "The hand moved. Once more: the phone with the dot, slowly", "হাত নড়ে গেছে। আরেকবার: ফোন বিন্দুর সঙ্গে, ধীরে ধীরে") : T("हाथ वहीं रखिए। अब फ़ोन को बिंदु के साथ बाएँ से दाएँ ले जाइए", "Keep the hand where it is. Now move the phone with the dot, left to right", "হাত সেখানেই রাখুন। এবার ফোন বিন্দুর সঙ্গে বাঁ থেকে ডানে নিন")); dot.hidden = false; dot.style.setProperty("--x", "0%");
      wait(2400).then(function () {
        var B = [], t1 = Date.now(), run = function () {
          if (end) return; var t = Date.now() - t1, f = Math.min(1, t / LEN); bar.style.width = f * 100 + "%"; dot.style.setProperty("--x", f * 100 + "%"); if (t > 300) tell(T("धीरे-धीरे… वीडियो बन रहा है", "Slowly… the video is being made", "ধীরে ধীরে… ভিডিও হচ্ছে"));
          if (f >= 1) { var F = choose(B); if (F.length < 3 && !again) { film(1); return; } shut(); P.ga("palm_cam_video", { n: F.length }); o.done({ photo: photo, frames: F }); return; }
          if (v.videoWidth) { var q = look(v, v.videoWidth, v.videoHeight), i = Math.min(BINS - 1, Math.floor(f * BINS)); if (q.skin > 0.4 && q.light > 40 && (!B[i] || q.sharp > B[i].s * 1.05)) B[i] = { s: q.sharp, c: grab(v) }; } setTimeout(run, 90);
        }; run();
      });
    }
    var md = navigator.mediaDevices, ask = function (c) { return md.getUserMedia({ audio: false, video: c }); }; if (!md || !md.getUserMedia) { shut(); o.fail(T("इस ब्राउज़र में कैमरा नहीं खुलता। गैलरी से फ़ोटो चुनिए, या पेज Chrome या Safari में खोलिए।", "The camera does not open in this browser. Choose a photo from the gallery, or open the page in Chrome or Safari.", "এই ব্রাউজারে ক্যামেরা খোলে না। গ্যালারি থেকে ছবি বাছুন, বা পাতাটি Chrome বা Safari-তে খুলুন।")); return; }
    ask({ facingMode: { ideal: "environment" }, width: { ideal: 2560 }, height: { ideal: 1440 }, frameRate: { ideal: 30 } }).catch(function (e) { if (e && /NotAllowed|Security/.test(e.name)) throw e; return ask(true); }).then(function (s) {
      st = s; if (end) { s.getTracks().forEach(function (t) { t.stop(); }); return; } v.srcObject = s; var tr = s.getVideoTracks()[0], cap = tr.getCapabilities ? tr.getCapabilities() : {}; if (cap.focusMode && cap.focusMode.indexOf("continuous") >= 0) tr.applyConstraints({ advanced: [{ focusMode: "continuous" }] }).catch(function () { /* */ }); tr.addEventListener("ended", quit);
      return Promise.resolve(v.play()).catch(function () { /* autoplay goes on by itself */ }).then(function () { t0 = Date.now(); if (stage === 2) film(0); else { tick(); watch0(); } });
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
