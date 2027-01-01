/* Jyotish Tark — the advanced palm check on hast-rekha.html (hi, en, bn), for adults: ten parts of the hand, each enlarged from the visitor's own photo.
   The signs found are shown free with their places; the meanings come in the paid report (palm-signs.js, jt-hast-report.js). */
(function () {
  "use strict";
  var P = window.JTVP, A = window.JTPalmSigns, T = P.T, esc = P.esc, L = P.EN ? 1 : P.BN ? 2 : 0;
  function num(n) { return P.BN ? String(n).replace(/\d/g, function (d) { return "০১২৩৪৫৬৭৮৯"[d]; }) : n; }
  function at(V, p) { return [V[0] * p[0] + V[1] * p[1] + V[2], V[3] * p[0] + V[4] * p[1] + V[5]]; }
  function box(V, r) { var q = [[r[0], r[1]], [r[2], r[1]], [r[0], r[3]], [r[2], r[3]]].map(function (p) { return at(V, p); }), x = q.map(function (p) { return p[0]; }), y = q.map(function (p) { return p[1]; }), a = Math.max(0, Math.min.apply(null, x)), b = Math.max(0, Math.min.apply(null, y)); return [a, b, Math.min(640, Math.max.apply(null, x)) - a, Math.min(760, Math.max.apply(null, y)) - b]; }
  // without a photo: the drawn hand, seen in the same frame
  var DRAW = [52, 0, 41, 0, 50, 50];
  function zoom(host, m, r, hand, seen) {
    if (m) { var b = box(m.V, r), c = document.createElement("canvas"), z = 620 / b[2], s = m.src; c.width = 620; c.height = Math.round(b[3] * z); var x = c.getContext("2d"); x.imageSmoothingQuality = "high"; if (s) { var R = m.R, k = s.k; x.setTransform(z * R[0] * k, z * R[3] * k, z * R[1] * k, z * R[4] * k, z * (R[2] - b[0]), z * (R[5] - b[1])); x.drawImage(s.cv, 0, 0); host.appendChild(c); return; } }
    var q = [DRAW[0] * r[0] + DRAW[2], 50 * r[1] + 50, DRAW[0] * (r[2] - r[0]), 50 * (r[3] - r[1])]; if (hand === "right") q[0] = 84 - q[0] - q[2];
    host.innerHTML = '<svg viewBox="-12 0 108 104" aria-hidden="true">' + window.JTHastPic.whole(seen || {}, hand, "ink") + '<ellipse cx="' + (q[0] + q[2] / 2) + '" cy="' + (q[1] + q[3] / 2) + '" rx="' + q[2] * 0.5 + '" ry="' + q[3] * 0.5 + '" fill="#B8892B" fill-opacity=".18" stroke="#B3261E" stroke-width="1.2" stroke-dasharray="3 2"/></svg>';
  }
  // numbers on the picture, one for each sign; those that share a place stand side by side
  function pins(ids, V, r) { var used = []; return A.list(ids, P.lang).map(function (x, i) { var q = at(V, x.p), n = 0; while (used.some(function (u) { return Math.hypot(u[0] - q[0], u[1] - q[1]) < 2.1 * r; }) && n < 14) { n++; q = at(V, x.p); var a = n * 2.4; q = [q[0] + Math.cos(a) * r * (1.6 + n * 0.28), q[1] + Math.sin(a) * r * (1.6 + n * 0.28)]; } used.push(q); return '<g><circle cx="' + q[0].toFixed(1) + '" cy="' + q[1].toFixed(1) + '" r="' + r + '" fill="#7A1F1F" stroke="#FFF3D6" stroke-width="' + r * 0.17 + '"/><text x="' + q[0].toFixed(1) + '" y="' + (q[1] + r * 0.36).toFixed(1) + '" text-anchor="middle" fill="#FFF3D6" font-weight="700" font-size="' + r * 1.05 + '" font-family="system-ui,sans-serif">' + num(i + 1) + "</text></g>"; }).join(""); }
  function picture(ids, map, hand, seen) { if (map && map.img) return window.JTPalmMap.svg({ img: map.img, V: map.V, L: {} }, "", pins(ids, map.V, 17)); var V = hand === "right" ? [-52, 0, 43, 0, 50, 50] : DRAW; return '<svg viewBox="-12 0 108 110">' + window.JTHastPic.whole(seen || {}, hand, "ink") + pins(ids, V, 3.4) + "</svg>"; }
  // o: { host, map, hand, seen(), ratio, done(ids) }
  function start(o) {
    var pick = {}, n = 0, h = o.host;
    function intro() {
      h.innerHTML = '<section class="pa-in"><h3>' + T("एडवांस हस्त रेखा", "Advanced palm reading", "অ্যাডভান্স হস্তরেখা") + "</h3><p>" + T("विवाह, संतान, विदेश, धन और यात्रा की छोटी रेखाएँ, तारा, त्रिशूल, त्रिकोण, मछली जैसे चिह्न, और सातों पर्वत। हाथ की 10 जगह देखनी है, लगभग 3 मिनट।", "The small lines of marriage, children, living abroad, money and travel, signs such as star, trident, triangle and fish, and all seven mounts. Ten places on the hand, about 3 minutes.", "বিবাহ, সন্তান, বিদেশ, টাকা ও যাত্রার ছোট রেখা, তারা, ত্রিশূল, ত্রিকোণ, মাছের মতো চিহ্ন, আর সাতটি পর্বত। হাতের ১০টি জায়গা দেখতে হবে, প্রায় ৩ মিনিট।") + '</p><button type="button" class="kn-btn">' + T("एडवांस जाँच शुरू कीजिए", "Start the advanced check", "অ্যাডভান্স যাচাই শুরু করুন") + '</button><p class="kn-n">' + T("कौन से चिह्न मिले, यह मुफ़्त दिखेगा। उनका पूरा अर्थ रिपोर्ट में है।", "Which signs you have is shown free. Their full meaning is in the report.", "কোন চিহ্ন পাওয়া গেল, তা বিনামূল্যে দেখাবে। পুরো অর্থ রিপোর্টে আছে।") + "</p></section>";
      h.querySelector("button").addEventListener("click", function () { P.ga("palm_adv_start"); n = 0; ask(); });
    }
    function ask() {
      if (n >= A.Z.length) return end(); var z = A.Z[n];
      h.innerHTML = '<section class="pa-in"><p class="kn-n">' + num(n + 1) + " / " + num(A.Z.length) + '</p><div class="hr-bar"><i style="width:' + Math.round(100 * n / A.Z.length) + '%"></i></div><h3 tabindex="-1">' + esc(z[1][L]) + '</h3><div class="pa-z"></div><p>' + T("जो दिखे, उसे दबाइए। एक से ज़्यादा भी चुन सकते हैं।", "Tap what you see. You can choose more than one.", "যা দেখা যায়, তাতে টিপুন। একের বেশিও বাছতে পারেন।") + '</p><div class="pa-c" role="group">' + z[2].map(function (k) { return '<button type="button" data-k="' + k + '" aria-pressed="' + !!pick[k] + '">' + A.icon(k) + "<span>" + esc(A.I[k][4][L]) + "</span></button>"; }).join("") + '</div><button type="button" class="kn-btn" data-go="next"></button><div class="hr-nav"><button type="button" class="kn-lk" data-go="back">' + T("पीछे", "Back", "পিছনে") + "</button></div></section>";
      zoom(h.querySelector(".pa-z"), o.map, z[0], o.hand, o.seen()); word(); var t = h.querySelector("h3"); t.focus({ preventScroll: true }); var y = h.getBoundingClientRect().top; if (y < 60 || y > innerHeight / 2) h.scrollIntoView({ block: "start" });
    }
    function word() { h.querySelector('[data-go="next"]').textContent = A.Z[n][2].some(function (k) { return pick[k]; }) ? T("आगे", "Next", "পরেরটি") : T("इनमें से कुछ नहीं दिखता", "I see none of these", "এগুলোর কিছুই দেখি না"); }
    h.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return; var k = b.dataset.k;
      if (k) { pick[k] = !pick[k]; if (pick[k]) [["mar_one", "mar_many"]].forEach(function (g) { if (g.indexOf(k) >= 0) g.forEach(function (x) { if (x !== k) pick[x] = false; }); }); h.querySelectorAll("[data-k]").forEach(function (c) { c.setAttribute("aria-pressed", !!pick[c.dataset.k]); }); word(); }
      else if (b.dataset.go === "next") { n++; ask(); } else if (b.dataset.go === "back") { n--; if (n < 0) { n = 0; intro(); } else ask(); } else if (b.dataset.go === "again") { n = 0; ask(); } else if (b.dataset.go === "buy") { var v = document.querySelector("#hrBuy"); if (v) v.scrollIntoView({ block: "start" }); }
    });
    function end() {
      var ids = Object.keys(pick).filter(function (k) { return pick[k]; }).concat(A.fingers(o.ratio)), a = A.list(ids, P.lang); P.ga("palm_adv_done", { n: a.length }); o.done(ids);
      if (!a.length) { h.innerHTML = '<section class="pa-in"><h3 tabindex="-1">' + T("कोई ख़ास चिह्न नहीं मिला", "No special sign was found", "কোনো বিশেষ চিহ্ন পাওয়া যায়নি") + "</h3><p>" + T("यह आम बात है। साफ़ हाथ में मुख्य रेखाएँ ही सब कहती हैं, और वे ऊपर पढ़ी जा चुकी हैं।", "That is common. In a clear hand the main lines say it all, and they have been read above.", "এটা স্বাভাবিক। পরিষ্কার হাতে প্রধান রেখাই সব বলে, আর তা উপরে পড়া হয়েছে।") + '</p><div class="hr-nav"><button type="button" class="kn-lk" data-go="again">' + T("फिर देखिए", "Look again", "আবার দেখুন") + "</button></div></section>"; return; }
      var open = a.filter(function (x) { return !/^f_/.test(x.id); })[0] || a[0];
      h.innerHTML = '<section class="pa-in"><h3 tabindex="-1">' + T("आपके हाथ में " + a.length + (a.length === 1 ? " ख़ास निशान मिला" : " ख़ास निशान मिले"), a.length + (a.length === 1 ? " special mark" : " special marks") + " in your hand", "আপনার হাতে " + num(a.length) + "টি বিশেষ চিহ্ন") + '</h3><div class="pm-pic">' + picture(ids, o.map, o.hand, o.seen()) + '</div><ol class="pa-l">' + a.map(function (x, i) { return '<li><b class="pa-n">' + num(i + 1) + "</b>" + A.icon(x.id) + "<div><b>" + esc(x.name) + "</b><small>" + esc(x.group) + "</small>" + (x === open ? "<p>" + esc(x.say) + "</p>" : "") + "</div></li>"; }).join("") + "</ol>" + (a.length > 1 ? "<p>" + T("एक निशान का अर्थ ऊपर खुला है। बाक़ी " + (a.length - 1) + " का अर्थ, विवाह, संतान, विदेश, धन और पर्वत के अलग पन्नों के साथ, रिपोर्ट में है।", "The meaning of one mark is open above. The other " + (a.length - 1) + " are in the report, with separate pages on marriage, children, abroad, money and the mounts.", "একটি চিহ্নের অর্থ উপরে খোলা আছে। বাকি " + num(a.length - 1) + "টির অর্থ, বিবাহ, সন্তান, বিদেশ, টাকা ও পর্বতের আলাদা পাতা সহ, রিপোর্টে আছে।") + '</p><button type="button" class="kn-btn" data-go="buy">' + T("एडवांस रिपोर्ट देखिए", "See the advanced report", "অ্যাডভান্স রিপোর্ট দেখুন") + "</button>" : "") + '<div class="hr-nav"><button type="button" class="kn-lk" data-go="again">' + T("चुने हुए निशान बदलिए", "Change my choices", "বাছা চিহ্ন বদলান") + "</button></div></section>";
      h.querySelector("h3").focus({ preventScroll: true }); h.scrollIntoView({ block: "start" });
    }
    intro();
  }
  window.JTPalmAdv = { start: start, picture: picture };
})();
