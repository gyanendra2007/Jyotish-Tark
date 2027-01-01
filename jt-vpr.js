/* Jyotish Tark — shared by the two ₹199 reports (vastu-calculator.html, hast-rekha.html): offer card, payment, delivery, viewer with PDF, and one print design.
   Needs jt-vp.js and jt-checkout.js. A page gives: JTVPR.offer(host, o), JTVPR.deliver(product, build). Nothing is sold to anyone under 18. */
(function () {
  "use strict";
  var P = window.JTVP, T = P.T, esc = P.esc, PRICE = 199, WA = "https://wa.me/919236491389?text=";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  function num(n) { return P.BN ? String(n).replace(/\d/g, function (d) { return "০১২৩৪৫৬৭৮৯"[d]; }) : String(n); }
  function today() { var d = new Date(), M = T("जनवरी,फ़रवरी,मार्च,अप्रैल,मई,जून,जुलाई,अगस्त,सितंबर,अक्टूबर,नवंबर,दिसंबर", "January,February,March,April,May,June,July,August,September,October,November,December", "জানুয়ারি,ফেব্রুয়ারি,মার্চ,এপ্রিল,মে,জুন,জুলাই,আগস্ট,সেপ্টেম্বর,অক্টোবর,নভেম্বর,ডিসেম্বর").split(","); return num(d.getDate()) + " " + M[d.getMonth()] + " " + num(d.getFullYear()); }
  // ---------- print design ----------
  var CSS = "@page{size:A4;margin:0}*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}html{background:#E4DAC6;-webkit-text-size-adjust:none;text-size-adjust:none}body{margin:0;font:400 15px/1.65 'Mukta','Hind Siliguri',system-ui,sans-serif;color:#2B1810}" +
    ".pg{position:relative;width:210mm;height:297mm;margin:0 auto 12px;padding:20mm 17mm 20mm;background:#FFFDF7;break-after:page;overflow:hidden}.pg:last-child{break-after:auto}@media print{html{background:#fff}.pg{margin:0}}" +
    ".pg::before{content:'';position:absolute;inset:8mm;border:.3mm solid #D9BF85;pointer-events:none}.hd{display:flex;justify-content:space-between;font-size:12px;color:#8A6A3A;margin:-4mm 0 7mm}.ft{position:absolute;left:17mm;right:17mm;bottom:11mm;display:flex;justify-content:space-between;font-size:12px;color:#8A6A3A}" +
    "h1,h2,h3{font-family:'Tiro Devanagari Hindi','Tiro Bangla',Georgia,serif;font-weight:400;margin:0}h2{font-size:30px;line-height:1.3;color:#7A1F1F}h2 small{display:block;font:400 15px/1.55 'Mukta','Hind Siliguri',sans-serif;color:#6B5444;margin-top:3px}h2::after{content:'';display:block;width:26mm;height:.8mm;background:#C9A24B;margin:4mm 0 6mm}h3{font-size:20px;line-height:1.4;color:#7A1F1F;margin:6mm 0 2mm;break-after:avoid}p{margin:0 0 2.6mm}ul{margin:1mm 0 3mm;padding-left:5.5mm}li{margin:0 0 1.2mm}b{font-weight:600}" +
    ".cov{display:flex;flex-direction:column;align-items:center;text-align:center;padding:17mm 20mm 21mm;background:radial-gradient(circle at 50% 34%,#5E1B22 0,#3F1018 46%,#20070F 100%);color:#F3DDA0}.cov::before{display:none}.cov .bg{position:absolute;inset:0;width:100%;height:100%}.cov>*:not(.bg){position:relative}.cov .gap{height:156mm;flex:none}.cov .br{font-size:16px;letter-spacing:.03em;color:#E9C878}.cov h1{font-size:54px;line-height:1.2;color:#F4DC9B}.cov .sb{font-size:17px;color:#E3CB93;margin-top:2mm}.cov .nm{margin-top:10mm;font-family:'Tiro Devanagari Hindi','Tiro Bangla',Georgia,serif;font-size:30px;line-height:1.3;color:#FFF4D8}.cov .mt{font-size:15px;color:#E3CB93}.cov .bt{margin-top:auto;font-size:14px;color:#D9BA74}" +
    ".card{border:.3mm solid #E3D3AE;border-radius:3mm;background:#fff;padding:5mm 5.5mm;margin:0 0 4.5mm;break-inside:avoid}.card.hl{background:#FBF3DF;border-color:#D9BF85}.two{display:grid;grid-template-columns:1fr 1fr;gap:5mm}.ic{display:grid;grid-template-columns:27mm 1fr;gap:5mm;align-items:start}.ic svg,.ic img{display:block;width:27mm;height:auto;border-radius:2mm}.rm{position:relative}.rm svg{position:absolute;right:-2mm;bottom:-2mm;width:12.5mm}" +
    ".v{display:inline-block;padding:0 3mm;border-radius:5mm;font-size:13px;font-weight:600;line-height:1.75}.v.good{background:#E3F3E6;color:#166534}.v.ok{background:#F0E9DA;color:#5E4A36}.v.fix{background:#FBE4DF;color:#A3241C}.rt{display:flex;align-items:center;justify-content:space-between;gap:4mm}.rt b{font-size:19px;color:#2B1810}.do{margin-top:2mm;padding:2.5mm 4mm;border-left:1mm solid #C9A24B;background:#FBF6E9}" +
    "table{width:100%;border-collapse:collapse;font-size:14px}th,td{padding:2mm 2.5mm;border-bottom:.25mm solid #E8DCC4;text-align:left;vertical-align:top}th{color:#7A1F1F;font-weight:600;background:#FBF3DF}tr{break-inside:avoid}.ck{list-style:none;padding:0}.ck li{position:relative;padding-left:8.5mm;margin-bottom:2.4mm}.ck li::before{content:'';position:absolute;left:0;top:.9mm;width:4.4mm;height:4.4mm;border:.4mm solid #8A6A3A;border-radius:.8mm;background:#fff}.sm{font-size:13px;color:#6B5444}.c{text-align:center}";
  function foot(t, i) { return '<div class="ft"><span>' + T("ज्योतिष तर्क", "Jyotish Tark", "জ্যোতিষ তর্ক") + " · jyotishtark.in</span><span>" + esc(t) + " · " + num(i) + "</span></div>"; }
  // runs inside the report: every page is brought to exactly one sheet, a full one a little smaller, a thin one a little larger
  function fit() {
    function go() { [].forEach.call(document.querySelectorAll(".pg .in"), function (e) { var pg = e.parentNode, f = pg.querySelector(".ft"), z = 1.19; e.style.transformOrigin = "0 0"; do { z -= 0.03; e.style.width = (100 / z).toFixed(3) + "%"; e.style.transform = "scale(" + z.toFixed(3) + ")"; } while (e.getBoundingClientRect().bottom > f.getBoundingClientRect().top - 12 && z > 0.7); }); }
    go(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(go);
  }
  // o: { title, cover: html, pages: [html] }
  function doc(o) {
    return '<!DOCTYPE html><html lang="' + P.lang + '"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' + esc(o.title) + '</title><link href="https://fonts.googleapis.com/css2?family=Hind+Siliguri:wght@400;600;700&family=Mukta:wght@400;600;700&family=Tiro+Bangla&family=Tiro+Devanagari+Hindi&display=swap" rel="stylesheet"><style>' + CSS + (P.BN ? "body{font-family:'Hind Siliguri','Mukta',sans-serif}h1,h2,h3,.cov .nm{font-family:'Tiro Bangla','Tiro Devanagari Hindi',serif}" : "") + "</style></head><body>" +
      '<section class="pg cov">' + o.cover + "</section>" + o.pages.filter(Boolean).map(function (h, i) { return '<section class="pg"><div class="in">' + h + "</div>" + foot(o.title, i + 2) + "</section>"; }).join("") + "<script>(" + fit.toString() + ")()<\/script></body></html>";
  }
  function pic(n) { return location.origin + "/images/ui/" + n + ".webp"; }
  function cover(o) { return '<img class="bg" src="' + pic(o.img) + '" alt=""><div class="br">' + T("ज्योतिष तर्क", "Jyotish Tark", "জ্যোতিষ তর্ক") + "</div><div class=\"gap\"></div><h1>" + esc(o.h1) + '</h1><div class="sb">' + esc(o.sub) + '</div><div class="nm">' + esc(o.name) + '</div><div class="mt">' + esc(o.meta || today()) + '</div><div class="bt">' + T("ज्योतिषी ज्ञानेंद्र सिंह तोमर", "Astrologer Gyanendra Singh Tomar", "জ্যোতিষী জ্ঞানেন্দ্র সিং তোমর") + " · jyotishtark.in" + (o.oid ? "<br>" + T("ऑर्डर ", "Order ", "অর্ডার ") + esc(o.oid) : "") + "</div>"; }
  function h2(a, b) { return "<h2>" + esc(a) + (b ? "<small>" + esc(b) + "</small>" : "") + "</h2>"; }
  function md(t) { return String(t).split(/\n+/).map(function (l) { l = esc(l.replace(/\[([^\]]+)\]\([^)]*\)/g, "$1").trim()).replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>"); return l ? "<p>" + l.replace(/^(?:[-*•]|\d+[.)])\s+/, "• ") + "</p>" : ""; }).join(""); }
  // ---------- the viewer ----------
  function css() {
    if ($("#vprCss")) return; var s = document.createElement("style"); s.id = "vprCss";
    s.textContent = ".vpr-v{position:fixed;inset:0;z-index:2147483000;display:flex;flex-direction:column;background:#E4DAC6}.vpr-t{display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:10px 12px;background:#4A1010;color:#FFF4D8;font:600 17px/1.35 var(--jt-sans,Mukta,sans-serif)}.vpr-t b{flex:1 1 180px}.vpr-t small{display:block;font-weight:400;font-size:15px;color:#F3DDA0}.vpr-t button,.vpr-t a{min-height:46px;display:inline-flex;align-items:center;padding:8px 16px;border:1.5px solid #F1D99A;border-radius:8px;background:none;color:#FFF4D8!important;font:600 16px/1.2 inherit;font-family:inherit;text-decoration:none;cursor:pointer}.vpr-t button[data-pdf]{background:#F1D99A;color:#4A1010!important}.vpr-f{flex:1;min-height:0;position:relative;overflow:hidden}.vpr-v iframe{position:absolute;left:0;top:0;width:100%;height:100%;border:0;transform-origin:0 0}html.vpr-on{overflow:hidden}html.vpr-on .jt-ai,html.vpr-on .whatsapp-float{display:none!important}" +
      ".vpr-w{position:fixed;inset:0;z-index:2147482990;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(20,10,5,.78)}.vpr-w div{max-width:420px;padding:24px;border-radius:12px;background:#FFFDF7;color:#2B1810;text-align:center;font:400 17px/1.6 var(--jt-sans,Mukta,sans-serif)}" +
      "#main .vpr-o{margin-top:32px;border:1.5px solid #B8892B;border-radius:8px;overflow:hidden;background:#FFFFFF}.vpr-o .top{display:grid;grid-template-columns:112px minmax(0,1fr);gap:16px;padding:18px 16px;background:#4A1010}.vpr-o .top img{width:112px;height:149px;border-radius:4px;box-shadow:0 0 0 1px #A9843C}#main.rp .vpr-o .top h3{margin:0;color:#F4DC9B;font-size:22px}#main.rp .vpr-o .top p{margin-top:6px;color:#F3E3C0}#main.rp .vpr-o .top .pr{color:#FFFFFF;font-weight:600;font-size:24px}.vpr-o .in{padding:16px}#main .vpr-o ul{margin:0 0 14px;padding-left:20px;list-style:disc}#main .vpr-o li{margin-top:6px;font-size:17px;line-height:1.55;color:#4A3628}.vpr-o .kn-btn{margin-top:12px}.vpr-o .kn-lk{margin-top:12px}";
    document.head.appendChild(s);
  }
  function view(title, html, sample) {
    css(); var old = $(".vpr-v"); if (old) old.remove(); var v = document.createElement("div"); v.className = "vpr-v"; v.setAttribute("role", "dialog"); v.setAttribute("aria-label", title);
    v.innerHTML = '<div class="vpr-t"><b>' + esc(title) + "<small>" + (sample ? T("नमूना: यह एक काल्पनिक उदाहरण है", "Sample: an invented example", "নমুনা: এটি কাল্পনিক উদাহরণ") : T("PDF बटन दबाइए, फिर “Save as PDF” चुनिए", "Press PDF, then choose “Save as PDF”", "PDF বোতাম টিপুন, তারপর “Save as PDF” বাছুন")) + "</small></b>" + (sample ? "" : '<button type="button" data-pdf>' + T("PDF सहेजिए", "Save PDF", "PDF রাখুন") + "</button>") + '<button type="button" data-x>' + T("बंद कीजिए", "Close", "বন্ধ করুন") + '</button></div><div class="vpr-f"><iframe title="' + esc(title) + '"></iframe></div>';
    document.body.appendChild(v); document.documentElement.classList.add("vpr-on"); var fr = v.querySelector("iframe");
    // the report is laid out at its full width and the whole frame is made smaller: no browser has to enlarge or wrap its text
    var size = function () { if (!fr.isConnected) { removeEventListener("resize", size); return; } var w = fr.parentNode.clientWidth, h = fr.parentNode.clientHeight, W = 820, k = Math.min(1, w / W); fr.style.width = (k < 1 ? W : w) + "px"; fr.style.height = Math.ceil(h / k) + "px"; fr.style.transform = k < 1 ? "scale(" + k.toFixed(4) + ")" : "none"; };
    size(); addEventListener("resize", size);
    fr.srcdoc = html; v.querySelector("[data-x]").addEventListener("click", function () { v.remove(); document.documentElement.classList.remove("vpr-on"); }); v.querySelector("[data-x]").focus();
    var b = v.querySelector("[data-pdf]"); if (b) b.addEventListener("click", function () { P.ga("store_pdf", { t: title }); var w = null; try { w = window.open(URL.createObjectURL(new Blob([html], { type: "text/html" })), "_blank"); } catch (e) { w = null; } if (w) w.addEventListener("load", function () { setTimeout(function () { try { w.focus(); w.print(); } catch (e) { /* */ } }, 900); }); else { fr.contentWindow.focus(); fr.contentWindow.print(); } });
  }
  function busy(h) { css(); var o = $(".vpr-w"); if (!h) { if (o) o.remove(); return; } if (!o) { o = document.createElement("div"); o.className = "vpr-w"; o.setAttribute("role", "status"); document.body.appendChild(o); } o.innerHTML = "<div>" + h + "</div>"; }
  // the letter: the AI's first reading of the same facts; without it the rules' own words
  function letter(kind, facts, check, plain) {
    return (P.EU ? Promise.resolve({ ok: false }) : P.post({ action: "vpsay", kind: kind, ctx: facts, q: "", hist: [] }, 30000)).then(function (j) { if (!j.ok || !j.text) return plain; var t = j.text.replace(/[^।.!?\n]*\]\([^)]*\)[^।.!?\n]*[।.!?]?/g, ""); (check ? check(t) : []).forEach(function (s) { t = t.split(s).join(""); }); return t.length > 200 ? t : plain; }, function () { return plain; });
  }
  // ---------- buying ----------
  /* o: { host, product, title, lead, points: [..], art: svg, extra(): {...}, sample(): html, check(): "" or a message } */
  function offer(o) {
    css(); if (!window.JTCheckout || !window.JTCheckout.enabled()) { o.host.innerHTML = ""; return; }
    o.host.innerHTML = '<section class="vpr-o"><div class="top"><img src="images/ui/' + o.img + '.webp" alt="" width="112" height="149" data-nodark><div><h3>' + esc(o.title) + "</h3><p>" + esc(o.lead) + '</p><p class="pr">₹' + num(PRICE) + '</p></div></div><div class="in"><ul>' + o.points.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + '</ul><label class="kn-l" for="vprN">' + T("रिपोर्ट पर नाम", "Name on the report", "রিপোর্টে নাম") + '</label><input id="vprN" class="kn-i" type="text" maxlength="60" autocomplete="name"><p class="kn-e" role="alert" hidden></p><button type="button" class="kn-btn" data-buy>' + T("₹199 में पूरी रिपोर्ट लीजिए", "Get the full report for ₹199", "₹১৯৯-এ পুরো রিপোর্ট নিন") + '</button><p class="kn-n">' + T("एक बार का भुगतान। रिपोर्ट यहीं तुरंत खुलती है।", "One payment. The report opens here at once.", "একবারের পেমেন্ট। রিপোর্ট এখানেই সঙ্গে সঙ্গে খোলে।") + '</p><button type="button" class="kn-lk" data-sample>' + T("पहले नमूना देखिए", "See a sample first", "আগে নমুনা দেখুন") + "</button></div></section>";
    var n = o.host.querySelector("input"), er = o.host.querySelector(".kn-e"); n.value = P.ls("jt-vpr-n") || "";
    o.host.querySelector("[data-sample]").addEventListener("click", function () { P.ga(o.product + "_sample"); view(o.title, o.sample(), true); });
    o.host.querySelector("[data-buy]").addEventListener("click", function () {
      var v = n.value.trim(); er.hidden = v.length >= 2; if (v.length < 2) { er.textContent = T("नाम लिखिए।", "Write a name.", "নাম লিখুন।"); n.focus(); return; }
      var no = o.check ? o.check() : ""; if (no) { er.textContent = no; er.hidden = false; return; }
      P.ls("jt-vpr-n", v); var ex = Object.assign({ l: P.lang }, o.extra()); P.ls("jt-st-" + o.product, JSON.stringify({ n: v, x: ex })); P.ga(o.product + "_pay_click");
      window.JTCheckout.pay(o.product, { name: v, dob: "", time: "", place: "", gender: "", marital: "", lang: P.EN ? "en" : "hi", extra: ex }, { title: o.title, lang: P.EN ? "en" : "hi" });
    });
  }
  // after payment: ?jtpaid=…&order_id=…  build(extra, name, orderId) -> Promise of html
  function deliver(product, title, build) {
    var q = new URLSearchParams(location.search); if (q.get("jtpaid") !== product || !window.JTCheckout) return false;
    window.JTCheckout.confirm(product, function (so, oid) {
      var st = {}; try { st = JSON.parse(P.ls("jt-st-" + product) || "{}") || {}; } catch (e) { /* */ }
      var ex = so && so.extra && Object.keys(so.extra).length ? so.extra : st.x || {}, name = (so && so.name) || st.n || "";
      if (ex.l === "bn" && !P.BN) { location.replace((P.EN ? "" : "") + "bn/" + location.pathname.split("/").pop() + location.search); return; }
      busy("<b>" + T("रिपोर्ट बन रही है…", "Your report is being made…", "রিপোর্ট তৈরি হচ্ছে…") + "</b><br>" + T("लगभग 20 सेकंड।", "About 20 seconds.", "প্রায় ২০ সেকেন্ড।"));
      var bad = function (e) { console.error(e); busy("<b>" + T("रिपोर्ट अपने-आप नहीं बन सकी", "The report could not be made", "রিপোর্ট তৈরি করা গেল না") + "</b><br>" + T("आपका भुगतान सुरक्षित है। WhatsApp कीजिए, हम भेज देंगे।", "Your payment is safe. Write to us on WhatsApp and we will send it.", "আপনার পেমেন্ট সুরক্ষিত। WhatsApp করুন, আমরা পাঠিয়ে দেব।") + '<br><br><a class="kn-btn" style="color:#fff" target="_blank" rel="noopener" href="' + WA + encodeURIComponent(product + " " + oid) + '">WhatsApp</a>'); };
      try { build(ex, name, oid).then(function (html) { busy(); view(title, html); P.ga(product + "_opened"); ready(title, html); }).catch(bad); } catch (e) { bad(e); }
    }, P.EN ? "en" : "hi");
    return true;
  }
  // after closing the viewer the report can be opened again from the top of the page
  function ready(title, html) { var m = $("#main h1"); if (!m || $("#vprAgain")) return; var b = document.createElement("button"); b.type = "button"; b.id = "vprAgain"; b.className = "kn-btn"; b.style.marginTop = "18px"; b.textContent = T("अपनी रिपोर्ट खोलिए", "Open your report", "আপনার রিপোর্ট খুলুন"); b.addEventListener("click", function () { view(title, html); }); m.parentNode.insertBefore(b, m.nextSibling); }
  window.JTVPR = { doc: doc, cover: cover, h2: h2, md: md, view: view, offer: offer, deliver: deliver, letter: letter, pic: pic, num: num, today: today, PRICE: PRICE };
})();
