/* jt-offer.js — Jyotish Tark 2-year anniversary offer (16 Dec 2026 00:00 – 23 Dec 2026 00:00 IST).
   Every PDF report ₹2 (visitors abroad: $1 ≈ ₹94, paid in ₹). The real price is set by the server;
   this file only tells visitors: a small chip at the bottom-left, and a one-time card after 20 seconds.
   Before the start it shows a "starts at midnight" teaser chip; after the end it does nothing. */
(function () {
  var START = Date.parse("2026-12-16T00:00:00+05:30"), END = Date.parse("2026-12-23T00:00:00+05:30");
  var now = Date.now(); if (now >= END || window.JT_OFFER_SHOWN) return; window.JT_OFFER_SHOWN = 1;
  var EN = (document.documentElement.lang || "").slice(0, 2) === "en" || /\/en\//.test(location.pathname);
  var T = function (h, e) { return EN ? e : h; };
  var abroad = (function () { try { var c = localStorage.getItem("jt_cur"); if (c === "USD") return true; if (c === "INR") return false; } catch (e) {} var tz = ""; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch (e) {} return !!tz && !/^Asia\/(Kolkata|Calcutta)$/.test(tz); })();
  var P = abroad ? "$1" : "₹2";
  // ---------- during the offer: every old price of an offer report on the page becomes "old struck → ₹2 / $1" ----------
  // A price is changed only when it clearly belongs to an offer report (its link, its name in the same block, or the
  // report sold on this page), so consultation / rudraksha / other prices that happen to match are never touched.
  (function livePrices() {
    if (now < START) return;
    var PR = { kp: [299, 19], nm: [299, 19], sampurna: [1101, 49], mobile: [199, 12], vp: [299, 19], vivah: [399, 24], prem: [299, 19] };
    var PG = { kp: /kp-astrology/, nm: /\/numerology\.html|^numerology\.html/, sampurna: /kundali-form|sampurna-kundali/, mobile: /mobile-number-numerology/, vp: /mera-2027|varshphal-2027/, vivah: /vivah-milan-report/, prem: /prem-report/ };
    var KW = { mobile: /मोबाइल|mobile/i, kp: /\bKP\b|केपी|के\.पी\./i, vp: /वर्षफल|2027|varshphal/i, vivah: /विवाह मिलान|marriage match|vivah/i, prem: /प्रेम|love/i, sampurna: /सम्पूर्ण|संपूर्ण|sampurna|complete kundali/i, nm: /अंक ज्योतिष|न्यूमरोलॉजी|numerology/i };
    var ORDER = ["mobile", "kp", "vp", "vivah", "prem", "sampurna", "nm"];
    var path = location.pathname, here = null;
    // pages with their own prices (consultation combos, rudraksha, wallet, partners): only linked report prices change
    var LINK_ONLY = /consultation|rudraksha|account|partner|offer\.html|admin/.test(path);
    for (var k in PG) if (PG[k].test(path)) { here = k; break; }
    var RX = /(₹\s?(1,101|1101|399|299|199)|\$\s?(49|24|19|12))(?!\d|,\d)/g;
    var NEW = abroad ? "$1" : "₹2";
    var SKIP = ".jt-ticker,.jof-ov,.jof-chip,.jco,.jt-op,[data-no-offer],script,style,textarea,input,select,noscript";
    function whose(val, usd, el) {
      var c = ORDER.filter(function (k) { return PR[k][usd ? 1 : 0] === val; });
      if (!c.length) return null;
      var a = el.closest("a[href]"), href = a ? a.getAttribute("href") : "";
      for (var i = 0; i < c.length; i++) if (href && PG[c[i]].test(href.replace(/^\.\.\//, "/").replace(/^(?!\/)/, "/"))) return c[i];
      if (LINK_ONLY) return null;
      var blk = el.closest("a,button,li,p,td,th,h1,h2,h3,h4,summary,label,.kp-price,.jco-p") || el, t = blk.textContent || "";
      for (var j = 0; j < c.length; j++) if (KW[c[j]].test(t)) return c[j];
      if (LINK_ONLY) return null;
      return here && c.indexOf(here) >= 0 ? here : null;
    }
    function fix(node) {
      var el = node.parentElement, txt = node.nodeValue;
      if (!el || !txt || !/[₹$]/.test(txt) || el.closest(SKIP)) return;
      RX.lastIndex = 0; if (!RX.test(txt)) return; RX.lastIndex = 0;
      var frag = document.createDocumentFragment(), last = 0, hit = false, m;
      while ((m = RX.exec(txt))) {
        var usd = m[1].charAt(0) === "$", val = parseInt((m[2] || m[3]).replace(",", ""), 10);
        if (!whose(val, usd, el)) continue;
        hit = true;
        frag.appendChild(document.createTextNode(txt.slice(last, m.index)));
        var sp = document.createElement("span"); sp.className = "jt-op"; sp.innerHTML = "<s>" + m[1] + "</s> <b>" + NEW + "</b>";
        frag.appendChild(sp); last = m.index + m[0].length;
      }
      if (!hit) return;
      frag.appendChild(document.createTextNode(txt.slice(last)));
      node.parentNode.replaceChild(frag, node);
    }
    function scan(root) {
      if (!root || Date.now() >= END) return;
      if (root.nodeType === 3) return fix(root);
      if (root.nodeType !== 1 || root.closest && root.closest(SKIP)) return;
      var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), list = [], n;
      while ((n = w.nextNode())) if (/[₹$]/.test(n.nodeValue)) list.push(n);
      list.forEach(fix);
    }
    var st = document.createElement("style");
    st.textContent = ".jt-op{white-space:nowrap}.jt-op s{opacity:.7;font-weight:500;text-decoration-thickness:2px}.jt-op b{font-weight:800}";
    function go() {
      document.head.appendChild(st); scan(document.body);
      var q = [], t = 0;
      new MutationObserver(function (ms) { ms.forEach(function (x) { if (x.type === "characterData") q.push(x.target); else [].forEach.call(x.addedNodes, function (a) { q.push(a); }); }); clearTimeout(t); t = setTimeout(function () { var l = q; q = []; l.forEach(function (a) { if (a.isConnected) scan(a); }); }, 60); })
        .observe(document.body, { childList: true, subtree: true, characterData: true });
    }
    if (document.body) go(); else document.addEventListener("DOMContentLoaded", go);
  })();

  var base = (function () { var b = document.querySelector("base"); if (b) return ""; return /\/en\//.test(location.pathname) ? "../" : ""; })();
  var OFFER_URL = base + (EN ? "en/offer.html" : "offer.html");
  if (/offer\.html$/.test(location.pathname)) OFFER_URL = "#reports";
  var SITE_URL = "https://jyotishtark.in/" + (EN ? "en/offer.html" : "offer.html");
  var LIST = [["sampurna-kundali.html", "📜", "सम्पूर्ण कुंडली", "Full Kundali", 1101], ["vivah-milan-report.html", "💍", "विवाह मिलान", "Marriage match", 399],
    ["prem-report.html", "💗", "प्रेम जीवन", "Love life", 299], ["kp-astrology.html", "🎯", "KP रिपोर्ट", "KP report", 299],
    ["numerology.html", "🔢", "अंक ज्योतिष", "Numerology", 299], ["mera-2027.html", "✨", "वर्षफल 2027", "Varshphal 2027", 299], ["mobile-number-numerology.html", "📱", "मोबाइल नंबर", "Mobile number", 199]];
  var shareText = T("🎉 Jyotish Tark के 2 साल पूरे! 16–22 दिसंबर तक हर ज्योतिष रिपोर्ट सिर्फ़ ₹2 में — सम्पूर्ण कुंडली (₹1,101), विवाह मिलान, प्रेम, KP, अंक ज्योतिष, वर्षफल 2027… और परामर्श कॉल के पहले 5 मिनट मुफ़्त। 👉 ",
    "🎉 Jyotish Tark turns 2! Until 22 December every astrology report is just ₹2 in India and $1 abroad — Full Kundali, marriage match, love life, KP, numerology, Varshphal 2027… and the first 5 minutes of a consultation call are free. 👉 ") + SITE_URL;

  var css = ".jof-chip{position:fixed;left:14px;bottom:16px;z-index:9990;display:flex;align-items:center;gap:8px;max-width:calc(100vw - 190px);padding:9px 14px 9px 10px;border-radius:999px;border:1.5px solid #E7C46A;background:#5A1414;color:#FDE7B0;font:600 14px/1.25 inherit;font-family:inherit;box-shadow:0 10px 26px rgba(74,15,18,.28);cursor:pointer;text-align:left}" +
    ".jof-chip b{color:#fff}.jof-chip i{font-style:normal;font-size:20px}.jof-chip small{display:block;font-weight:500;font-size:12px;color:#F1D99A}" +
    ".jof-ov{position:fixed;inset:0;z-index:10000;background:rgba(30,8,10,.62);display:flex;align-items:center;justify-content:center;padding:14px;opacity:0;transition:opacity .25s ease}.jof-ov.on{opacity:1}" +
    ".jof{position:relative;width:min(430px,100%);max-height:calc(100vh - 28px);overflow:auto;border-radius:24px;background:#FFFBF2;color:#3B2316;box-shadow:0 30px 70px rgba(0,0,0,.35);font-family:inherit}" +
    ".jof-top{position:relative;padding:22px 20px 18px;text-align:center;color:#FDE7B0;background:radial-gradient(circle at 15% 20%,rgba(231,196,106,.35) 0 2px,transparent 3px),radial-gradient(circle at 80% 30%,rgba(255,255,255,.35) 0 2px,transparent 3px),radial-gradient(circle at 60% 75%,rgba(231,196,106,.4) 0 2px,transparent 3px),radial-gradient(circle at 30% 85%,rgba(255,255,255,.25) 0 1.5px,transparent 2.5px),linear-gradient(160deg,#7A1F1F 0%,#4A0F12 70%);border-radius:24px 24px 0 0}" +
    ".jof-k{display:inline-block;padding:4px 12px;border-radius:999px;border:1px solid rgba(231,196,106,.6);font-size:12.5px;letter-spacing:.08em;font-weight:700}" +
    ".jof-h{margin:10px 0 2px;font-size:19px;font-weight:600;color:#fff}.jof-big{margin:2px 0 0;font-size:16px;color:#FDE7B0}.jof-big b{display:block;font-size:54px;line-height:1.05;font-weight:800;color:#FFD875;letter-spacing:-.01em}" +
    ".jof-x{position:absolute;top:10px;right:10px;width:40px;height:40px;border-radius:50%;border:0;background:rgba(255,255,255,.14);color:#fff;font-size:22px;line-height:1;cursor:pointer}" +
    ".jof-body{padding:14px 18px 18px}.jof-cd{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:0 0 12px}.jof-cd div{padding:8px 4px;border-radius:12px;background:#fff;border:1px solid #EADBC0;text-align:center}.jof-cd b{display:block;font-size:22px;color:#7A1F1F;font-variant-numeric:tabular-nums}.jof-cd small{font-size:11.5px;color:#7A6252}" +
    ".jof-when{margin:0 0 10px;text-align:center;font-size:13.5px;color:#6B4A3A}" +
    ".jof-l{list-style:none;margin:0 0 12px;padding:0;display:grid;grid-template-columns:1fr 1fr;gap:6px}.jof-l li{display:flex;align-items:center;gap:6px;padding:7px 9px;border-radius:10px;background:#fff;border:1px solid #F0E3CA;font-size:13.5px}.jof-l s{color:#9A8576;font-size:12px}.jof-l em{margin-left:auto;font-style:normal;font-weight:800;color:#15803D}" +
    ".jof-free{display:flex;gap:10px;align-items:center;margin:0 0 12px;padding:10px 12px;border-radius:12px;background:#ECFDF3;border:1px solid #A7E3BF;color:#14532D;font-size:14px}.jof-free i{font-style:normal;font-size:20px}" +
    ".jof-go{display:flex;align-items:center;justify-content:center;min-height:50px;border-radius:14px;background:#C2410C;color:#fff!important;font-weight:800;font-size:17px;text-decoration:none!important;margin:0 0 8px}" +
    ".jof-sh{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;min-height:46px;border-radius:14px;border:1.5px solid #25D366;background:#fff;color:#128C4B;font:700 15px inherit;font-family:inherit;cursor:pointer;text-decoration:none!important}" +
    ".jof-fine{margin:10px 0 0;font-size:11.5px;line-height:1.5;color:#8A6A55;text-align:center}" +
    "@media (prefers-reduced-motion:reduce){.jof-ov{transition:none}}@media (max-width:760px){.jof-chip{display:none}}";  // phones: the moving notice and the menu already show the offer
  var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

  function left() { var d = Math.max(0, (Date.now() < START ? START : END) - Date.now()); return [Math.floor(d / 864e5), Math.floor(d / 36e5) % 24, Math.floor(d / 6e4) % 60, Math.floor(d / 1e3) % 60]; }
  var pad = function (n) { return (n < 10 ? "0" : "") + n; };
  function ga(n, p) { try { if (window.gtag) gtag("event", n, p || {}); } catch (e) {} }

  // the small chip (no layout shift: it floats)
  var chip = document.createElement("button"); chip.type = "button"; chip.className = "jof-chip";
  function drawChip() {
    var l = left(), live = Date.now() >= START;
    chip.innerHTML = '<i aria-hidden="true">🎁</i><span>' + (live ? T("हर रिपोर्ट <b>" + P + "</b>", "Every report <b>" + P + "</b>") : T("आज रात 12 बजे से <b>" + P + "</b>", "From midnight IST: <b>" + P + "</b>")) +
      "<small>" + (live ? (l[0] ? T(l[0] + " दिन " + l[1] + " घंटे बाकी", l[0] + "d " + l[1] + "h left") : T(l[1] + " घंटे " + l[2] + " मिनट बाकी", l[1] + "h " + l[2] + "m left")) : T("2 साल पूरे होने की ख़ुशी में", "our 2-year anniversary")) + "</small></span>";
  }
  chip.addEventListener("click", function () { ga("offer_chip_click"); open(); });

  var ov = null, timer = 0;
  function open() {
    if (ov) return;
    var live = Date.now() >= START;
    ov = document.createElement("div"); ov.className = "jof-ov"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true"); ov.setAttribute("aria-labelledby", "jofH");
    ov.innerHTML = '<div class="jof"><div class="jof-top"><button type="button" class="jof-x" aria-label="' + T("बंद करें", "Close") + '">×</button>' +
      '<span class="jof-k">' + T("॥ 2 वर्ष पूर्ण · धन्यवाद ॥", "2 YEARS · THANK YOU") + "</span>" +
      '<p class="jof-h" id="jofH">' + T("Jyotish Tark की वर्षगाँठ का उपहार", "Jyotish Tark's anniversary gift") + "</p>" +
      '<p class="jof-big">' + T("हर विस्तृत रिपोर्ट सिर्फ़", "Every detailed report just") + "<b>" + P + "</b>" + (abroad ? T("(भारत में ₹2)", "(₹2 in India)") : T("(विदेश में $1)", "(abroad: $1)")) + "</p></div>" +
      '<div class="jof-body"><div class="jof-cd" aria-live="off">' + ["दिन|days", "घंटे|hours", "मिनट|min", "सेकंड|sec"].map(function (u) { u = u.split("|"); return "<div><b>00</b><small>" + T(u[0], u[1]) + "</small></div>"; }).join("") + "</div>" +
      '<p class="jof-when">' + (live ? T("ऑफ़र 22 दिसंबर रात 11:59 बजे (IST) तक", "Offer ends 22 Dec, 11:59 PM IST") : T("ऑफ़र 16 दिसंबर रात 12:00 बजे (IST) से शुरू", "Offer starts 16 Dec, 12:00 AM IST")) + "</p>" +
      '<ul class="jof-l">' + LIST.map(function (x) { return "<li><span aria-hidden=\"true\">" + x[1] + "</span>" + T(x[2], x[3]) + " <s>₹" + x[4].toLocaleString("en-IN") + "</s><em>" + P + "</em></li>"; }).join("") + "</ul>" +
      '<div class="jof-free"><i aria-hidden="true">📞</i><span>' + T("<b>बोनस:</b> ज्योतिषी जी से परामर्श कॉल के <b>पहले 5 मिनट मुफ़्त</b>", "<b>Bonus:</b> the <b>first 5 minutes</b> of a consultation call with the astrologer are <b>free</b>") + "</span></div>" +
      '<a class="jof-go" href="' + OFFER_URL + '">' + (live ? T("अपनी रिपोर्ट चुनें →", "Choose your report →") : T("ऑफ़र देखें →", "See the offer →")) + "</a>" +
      '<a class="jof-sh" href="https://wa.me/?text=' + encodeURIComponent(shareText) + '" target="_blank" rel="noopener"><span aria-hidden="true">📲</span>' + T("दोस्तों और परिवार को WhatsApp पर भेजें", "Share with friends on WhatsApp") + "</a>" +
      '<p class="jof-fine">' + T("सभी 7 PDF रिपोर्ट पर · परामर्श, रुद्राक्ष और एक प्रश्न (₹101) पर लागू नहीं · 23 दिसंबर से सामान्य दाम · ज्योतिष मार्गदर्शन है, गारंटी नहीं", "All 7 PDF reports · not on consultations, rudraksha or one question (₹101) · normal prices from 23 Dec · astrology is guidance, not a guarantee") + "</p></div></div>";
    document.body.appendChild(ov);
    var cd = ov.querySelectorAll(".jof-cd b"), tick = function () { var l = left(); for (var i = 0; i < 4; i++) cd[i].textContent = pad(l[i]); };
    tick(); timer = setInterval(tick, 1000);
    requestAnimationFrame(function () { ov && ov.classList.add("on"); });
    var x = ov.querySelector(".jof-x"); x.focus();
    x.addEventListener("click", close);
    ov.addEventListener("click", function (e) { if (e.target === ov) close(); });
    ov.querySelector(".jof-go").addEventListener("click", function () { ga("offer_popup_go"); if (OFFER_URL === "#reports") close(); });
    ov.querySelector(".jof-sh").addEventListener("click", function () { ga("offer_share", { where: "popup" }); });
    document.addEventListener("keydown", esc);
    ga("offer_popup_shown", { live: live });
  }
  function esc(e) { if (e.key === "Escape") close(); }
  function close() { if (!ov) return; clearInterval(timer); document.removeEventListener("keydown", esc); ov.remove(); ov = null; chip.focus(); }

  function start() {
    if (/offer\.html$/.test(location.pathname)) return;  // the offer page shows all of this itself
    drawChip(); document.body.appendChild(chip); setInterval(drawChip, 30000);
    // the card: once a day per visitor, 20 seconds after the page opens, not over a checkout or while typing
    var key = "jt_offer_seen", today = new Date().toDateString(), seen = ""; try { seen = localStorage.getItem(key) || ""; } catch (e) {}
    if (seen === today) return;
    var tries = 0;
    (function wait() {
      setTimeout(function () {
        var busy = document.querySelector(".jco, .jof-ov") || [].some.call(document.querySelectorAll("[aria-modal='true']"), function (el) { return el.getAttribute("aria-hidden") !== "true" && getComputedStyle(el).visibility !== "hidden" && el.getClientRects().length; }) || (document.activeElement && /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName));
        if (busy && tries++ < 6) return wait();
        if (busy) return;
        try { localStorage.setItem(key, today); } catch (e) {}
        open();
      }, tries ? 10000 : 20000);
    })();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
  window.JTOffer = { open: open };
})();
