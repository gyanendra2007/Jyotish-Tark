/* The joint report "hand + birth chart" (₹500, hast-rekha.html): its banner on every page, its line in the tools menu and in the footer. Loaded by jt-site.js.
   Big on the home page and on the palm page, one row above the footer everywhere else; never on the owner's, payment, account and policy pages.
   The picture shows what the report does: two circles, hand (nature) and chart (time). The price is that of jt-checkout.js / Code.gs (product hk). */
(function () {
  "use strict";
  var P = location.pathname, F = P.split("/").pop() || "index.html", LG = document.documentElement.lang === "bn" || /\/bn\//.test(P) ? 2 : /\/en\//.test(P) || document.documentElement.lang === "en" ? 1 : 0;
  if (document.getElementById("hkCss") || !document.querySelector(".jt-header") || /admin|malik|live-|reel|payment|offline|account|my-report|privacy|terms|refund|cancellation|shipping|disclaimer|checkout|orders|404|jyotishi-website/.test(F)) return;
  var t = function (a) { return a[LG]; }, U = "/" + ["", "en/", "bn/"][LG] + "hast-rekha.html", HAND = F === "hast-rekha.html", HOME = F === "index.html";
  var W = {
    name: ["हाथ + कुंडली रिपोर्ट", "Hand + birth chart report", "হাত + কুণ্ডলী রিপোর্ট"],
    h: ["स्वभाव आपका हाथ बताता है, समय आपकी कुंडली", "Your hand shows your nature, your chart the time", "স্বভাব বলে আপনার হাত, সময় বলে আপনার কুণ্ডলী"],
    p: ["अब दोनों एक ही रिपोर्ट में: आप कैसे काम करते हैं, पैसा और रिश्ते कैसे निभाते हैं, और आपके लिए कौन से साल अनुकूल माने जाते हैं।", "Now both in one report: how you work, how you handle money and relationships, and which years tradition holds to be favourable for you.", "এখন দুটোই এক রিপোর্টে: আপনি কীভাবে কাজ করেন, টাকা ও সম্পর্ক সামলান, আর কোন বছরগুলো আপনার জন্য অনুকূল ধরা হয়।"],
    l: [["काम और पैसा", "विवाह और रिश्ता", "विदेश", "क्या करें, हर विषय में"], ["Work and money", "Marriage and relationship", "Abroad", "What to do, in each matter"], ["কাজ ও টাকা", "বিবাহ ও সম্পর্ক", "বিদেশ", "কী করবেন, প্রতিটি বিষয়ে"]],
    inc: ["पूरी हस्त रेखा रिपोर्ट भी इसी में", "The full palm report is included", "পুরো হস্তরেখা রিপোর্টও এতে আছে"],
    go: ["हाथ की मुफ़्त जाँच से शुरू कीजिए", "Start with the free palm check", "হাতের ফ্রি যাচাই দিয়ে শুরু করুন"], go2: ["रिपोर्ट देखिए", "See the report", "রিপোর্ট দেখুন"],
    sam: ["नमूना रिपोर्ट देखिए (PDF, 25 पेज)", "See a sample report (PDF, 25 pages)", "নমুনা রিপোর্ট দেখুন (PDF, ২৫ পৃষ্ঠা)"],
    n: ["रिपोर्ट लेनी है या नहीं, मुफ़्त जाँच के बाद तय कीजिए। 18 साल से ऊपर के लिए।", "Decide about the report after the free check. For adults. From outside India, write to us on WhatsApp first.", "রিপোর্ট নেবেন কি না, ফ্রি যাচাইয়ের পরে ঠিক করুন। ১৮ বছরের ঊর্ধ্বে।"],
    hand: ["हाथ", "Hand", "হাত"], chart: ["कुंडली", "Chart", "কুণ্ডলী"], hs: ["स्वभाव, हुनर, रिश्तों का ढंग", "nature, skills, way in relationships", "স্বভাব, দক্ষতা, সম্পর্কের ধরন"], cs: ["दशा, गोचर, अनुकूल समय", "periods, transits, favourable times", "দশা, গোচর, অনুকূল সময়"],
    s: ["हाथ और कुंडली अब एक ही रिपोर्ट में", "Your hand and your chart, now in one report", "হাত ও কুণ্ডলী এখন এক রিপোর্টে"], sp: ["हाथ से स्वभाव, कुंडली से समय।", "The hand for your nature, the chart for time.", "হাত থেকে স্বভাব, কুণ্ডলী থেকে সময়।"]
  }, RS = LG === 2 ? "₹৫০০" : "₹500";
  var css = document.createElement("style"); css.id = "hkCss"; css.textContent =
    ".hk,.hk *{box-sizing:border-box}.hk{background:#2B0910;color:#FBEBD0;font-family:Mukta,'Hind Siliguri',var(--jt-sans,sans-serif);text-align:left}.hk.hk h2{margin:0;padding:0;border:0;text-align:left;color:#FFF3DC;font:400 32px/1.25 'Tiro Devanagari Hindi',Mukta,'Hind Siliguri',Georgia,serif;text-wrap:balance}.hk.hk.hk p{margin:12px 0 0!important;color:#EBCFAE!important;font-size:18px!important;line-height:1.6;max-width:34em}" +
    ".hk-i{max-width:1120px;margin:0 auto;padding:34px 20px 38px;display:grid;gap:26px}.hk-l{display:flex;flex-wrap:wrap;gap:4px 20px;margin:16px 0 0;padding:0;list-style:none;font-size:17px;font-weight:600;color:#FFF3DC}.hk-l li{margin:0;padding:0 0 0 18px;position:relative}.hk-l li:before{content:'';position:absolute;left:0;top:.62em;width:8px;height:8px;background:#E9B04A;transform:rotate(45deg)}" +
    ".hk-r{display:flex;align-items:baseline;flex-wrap:wrap;gap:2px 14px;margin-top:18px}.hk-r b{font-size:44px;line-height:1.1;font-weight:800;color:#F4C25B}.hk-r span{font-size:16px;color:#EBCFAE}.hk a.hk-b{display:inline-flex;align-items:center;justify-content:center;min-height:52px;margin-top:16px;padding:6px 24px;border-radius:8px;background:#F4C25B;color:#2B0910;font-size:18px;line-height:1.3;font-weight:800;text-decoration:none;text-align:center}.hk a.hk-b:hover{background:#FFD680}.hk a:focus-visible{outline:3px solid #fff;outline-offset:3px}.hk.hk.hk p.hk-n{font-size:15px!important;color:#D5B394!important}.hk .hk-sl a{display:inline-block;padding:8px 0;color:#F4C25B!important;font-weight:600;text-decoration:underline;text-underline-offset:4px}.hk-in{border-radius:12px;overflow:hidden;margin:28px 0}" +
    ".hk-a svg{display:block;width:100%;max-width:520px;height:auto;margin:0 auto}.hk-a text{font-family:Mukta,'Hind Siliguri',sans-serif}.hk-go .hk-c1{animation:hkL 1.1s cubic-bezier(.2,.8,.3,1) both}.hk-go .hk-c2{animation:hkR 1.1s cubic-bezier(.2,.8,.3,1) both}.hk-go .hk-x{animation:hkX .7s 1s ease-out both}@keyframes hkL{from{transform:translateX(-46px)}}@keyframes hkR{from{transform:translateX(46px)}}@keyframes hkX{from{opacity:0}}" +
    ".hk-s{max-width:1088px;margin:34px auto;width:calc(100% - 32px);border-radius:12px;overflow:hidden}.hk a.hk-sa{display:grid;grid-template-columns:96px minmax(0,1fr);gap:4px 16px;align-items:center;padding:16px;color:#FBEBD0;text-decoration:none}.hk-sa svg{width:96px;height:auto;display:block}.hk-sa strong{display:block;color:#FFF3DC;font-size:20px;line-height:1.3;font-weight:700}.hk-sa small{display:block;margin-top:2px;font-size:16px;line-height:1.45;color:#EBCFAE}.hk-sa em{grid-column:1/-1;display:flex;align-items:center;justify-content:center;gap:10px;min-height:46px;border-radius:8px;background:#F4C25B;color:#2B0910;font-style:normal;font-weight:800;font-size:17px}.hk-sa em b{font-size:21px}" +
    "@media(min-width:700px){.hk a.hk-sa{grid-template-columns:132px minmax(0,1fr) auto;padding:18px 24px;gap:0 24px}.hk-sa svg{width:132px}.hk-sa em{grid-column:auto;padding:0 20px}.hk-sa strong{font-size:23px}}@media(min-width:900px){.hk-i{grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:56px;align-items:center;padding:52px 20px}.hk.hk h2{font-size:40px}.hk-in .hk-i{gap:30px;padding:34px 26px}.hk.hk.hk-in h2{font-size:31px}}@media(prefers-reduced-motion:reduce){.hk *{animation:none!important}}@media print{.hk{display:none!important}}";
  document.head.appendChild(css);
  // the birth chart in its ring, drawn with the same gold line as the hand
  function chart(x, y, r, w) { var a = r * 0.58, k = function (i) { var g = i * Math.PI / 6; return "M" + (x + Math.cos(g) * r).toFixed(1) + " " + (y + Math.sin(g) * r).toFixed(1) + "L" + (x + Math.cos(g) * r * 0.88).toFixed(1) + " " + (y + Math.sin(g) * r * 0.88).toFixed(1); }, q = ""; for (var i = 0; i < 12; i++) q += k(i); return '<g fill="none" stroke="#DDA84C" stroke-width="' + w + '" stroke-linejoin="round"><circle cx="' + x + '" cy="' + y + '" r="' + r + '"/><circle cx="' + x + '" cy="' + y + '" r="' + r * 0.88 + '"/><path d="' + q + '"/><path d="M' + (x - a) + " " + (y - a) + "h" + 2 * a + "v" + 2 * a + "h" + -2 * a + "zl" + 2 * a + " " + 2 * a + "m0 " + -2 * a + "l" + -2 * a + " " + 2 * a + "M" + x + " " + (y - a) + "l" + a + " " + a + "l" + -a + " " + a + "l" + -a + " " + -a + 'z"/></g>'; }
  function hand(x, y, r) { return '<image href="/images/ui/hk-hand.webp" x="' + (x - r * 1.0) + '" y="' + (y - r * 1.0) + '" width="' + r * 2 + '" height="' + r * 2 + '" clip-path="url(#hkH)"/>'; }
  function art(full) {
    var d = '<defs><clipPath id="hkH"><circle cx="160" cy="150" r="132"/></clipPath></defs>', lens = '<path class="hk-x" d="M240 45.500A132 132 0 0 1 240 254.500A132 132 0 0 1 240 45.500Z" fill="#F4C25B" fill-opacity=".34" stroke="#F4C25B" stroke-width="3"/>';
    var two = '<g class="hk-c1">' + hand(160, 150, 132) + '<circle cx="160" cy="150" r="131" fill="none" stroke="#DDA84C" stroke-width="2.500"/></g><g class="hk-c2">' + chart(320, 150, 131, 2.5) + "</g>" + lens;
    if (!full) return '<svg viewBox="24 14 432 272" aria-hidden="true">' + d + two + "</svg>";
    var row = function (y, c, n, t2) { return '<circle cx="42" cy="' + (y - 7) + '" r="8" fill="' + c + '"/><text x="64" y="' + y + '" font-size="21" font-weight="700" fill="#FFF3DC">' + n + '<tspan font-weight="400" fill="#EBCFAE" font-size="19">  ' + t2 + "</tspan></text>"; };
    return '<svg viewBox="0 0 480 400" role="img" aria-label="' + t(W.hand) + " + " + t(W.chart) + '">' + d + two + row(338, "#C98A3A", t(W.hand), t(W.hs)) + row(380, "#F4C25B", t(W.chart), t(W.cs)) + "</svg>";
  }
  function hit(w) { try { if (window.gtag) window.gtag("event", "hk_banner", { where: w }); } catch (e) { /* */ } }
  function big() {
    var s = document.createElement("section"); s.className = "hk hk-g" + (HAND ? " hk-in" : ""); s.setAttribute("aria-label", t(W.name));
    s.innerHTML = '<div class="hk-i"><div><h2>' + t(W.h) + "</h2><p>" + t(W.p) + '</p><ul class="hk-l">' + t(W.l).map(function (x) { return "<li>" + x + "</li>"; }).join("") + '</ul><div class="hk-r"><b>' + RS + "</b><span>" + t(W.inc) + '</span></div><a class="hk-b" href="' + (HAND ? "" : U) + '#haath">' + t(W.go) + '</a><p class="hk-sl"><a href="/samples/hath-kundali-namuna-' + ["hi", "en", "bn"][LG] + '.pdf" target="_blank" rel="noopener">' + t(W.sam) + '</a></p><p class="hk-n">' + t(W.n) + '</p></div><div class="hk-a">' + art(true) + "</div></div>";
    s.querySelector("a").addEventListener("click", function () { hit(HOME ? "home" : "palm"); });
    if (window.IntersectionObserver) { var o = new IntersectionObserver(function (e) { if (e[0].isIntersecting) { s.classList.add("hk-go"); o.disconnect(); } }, { threshold: 0.3 }); o.observe(s); }
    return s;
  }
  function slim() {
    var s = document.createElement("aside"); s.className = "hk hk-s"; s.setAttribute("aria-label", t(W.name)); s.innerHTML = '<a class="hk-sa" href="' + U + '#haath">' + art(false) + "<span><strong>" + t(W.s) + "</strong><small>" + t(W.sp) + "</small></span><em><b>" + RS + "</b>" + t(W.go2) + "</em></a>";
    s.firstChild.addEventListener("click", function () { hit("page"); }); return s;
  }
  function put() {
    var a = HOME ? document.getElementById("hmNew") : HAND ? document.getElementById("haath") : null, f = document.querySelector("footer.jt-footer") || document.querySelector(".jt-footer");
    if (a) { a.parentNode.insertBefore(big(), a.nextSibling); } else if (f) f.parentNode.insertBefore(slim(), f);
    if (f && !f.querySelector(".hk-f")) { var l = f.querySelector('li a[href$="hast-rekha.html"]'); if (l) { var li = document.createElement("li"); li.className = "hk-f"; li.innerHTML = '<a href="' + U + '#haath">' + t(W.name) + " · " + RS + "</a>"; l.parentNode.parentNode.insertBefore(li, l.parentNode.nextSibling); } }
    document.querySelectorAll('a.jt-mt[href$="hast-rekha.html"]').forEach(function (m) { var n = m.cloneNode(true); n.href = U + "#haath"; n.className += " hk-m"; if (n.lastChild) { n.lastChild.textContent = t(W.name); } m.parentNode.insertBefore(n, m.nextSibling); });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", put); else put();
})();
