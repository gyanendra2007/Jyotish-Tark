/* Pages of the ₹49 tarot report, drawn on canvas (so Hindi and Bengali letters come out right), and a small PDF made of them.
   JTTarotPDF.pages(data) → Promise of canvases; JTTarotPDF.pdf(canvases) → Promise of a Blob. Used by malik-tarot.html.
   data: { name, q, lang, date (ms), cards: [{ i, rev } × 7], t: { SUMMARY, CARD1…7, STEP1…3 }, own } */
(function () {
  "use strict";
  var W = 1000, H = 1414, S = 1.5, X = 76, B = W - 2 * X, D = function () { return window.JT_TCARDS || []; };
  var L = {
    hi: { sans: "Mukta", serif: '"Tiro Devanagari Hindi"', brand: "ज्योतिष तर्क", title: "टैरो रिपोर्ट", q: "आपका सवाल", sum: "सीधा उत्तर", cards: "आपके सात कार्ड", rev: "उल्टा", step: "अब क्या करें", own: "ज्योतिषी की अपनी सलाह", by: "ज्ञानेंद्र सिंह तोमर", at: "ज्योतिषी, लखनऊ", page: "पेज", loc: "hi-IN-u-nu-latn",
      note: "सातों कार्ड ज्योतिषी ने निकाले हैं। उत्तर का पहला मसौदा AI की मदद से बना है, जिसे उन्होंने पढ़कर ठीक किया है। टैरो सोचने का सहारा है, पक्की भविष्यवाणी नहीं, और डॉक्टर, वकील या वित्त सलाहकार की जगह नहीं लेता।",
      pos: ["बीते समय का असर", "अभी की स्थिति", "जो दिख नहीं रहा", "रुकावट", "आसपास के लोग", "क्या करें", "आगे की दिशा"] },
    en: { sans: "Mukta", serif: '"Tiro Devanagari Hindi"', brand: "Jyotish Tark", title: "Tarot Report", q: "Your question", sum: "The clear answer", cards: "Your seven cards", rev: "reversed", step: "What to do now", own: "The astrologer's own advice", by: "Gyanendra Singh Tomar", at: "Astrologer, Lucknow", page: "Page", loc: "en-IN",
      note: "The astrologer drew all seven cards. The first draft of the answer was prepared with the help of AI; he has read and corrected it. Tarot is a help for thinking, not a certain prediction, and does not replace a doctor, a lawyer or a financial adviser.",
      pos: ["What shaped this", "Where things stand", "What is not seen", "The obstacle", "People around you", "What to do", "Where this is going"] },
    bn: { sans: '"Hind Siliguri"', serif: '"Tiro Bangla"', brand: "জ্যোতিষ তর্ক", title: "ট্যারো রিপোর্ট", q: "আপনার প্রশ্ন", sum: "সোজা উত্তর", cards: "আপনার সাতটি কার্ড", rev: "উল্টো", step: "এখন কী করবেন", own: "জ্যোতিষীর নিজের পরামর্শ", by: "জ্ঞানেন্দ্র সিং তোমর", at: "জ্যোতিষী, লখনউ", page: "পাতা", loc: "bn-IN",
      note: "সাতটি কার্ডই জ্যোতিষী নিজে তুলেছেন। উত্তরের প্রথম খসড়া AI-এর সাহায্যে তৈরি, যা তিনি পড়ে ঠিক করেছেন। ট্যারো ভাবনার সহায়, নিশ্চিত ভবিষ্যদ্বাণী নয়, আর ডাক্তার, উকিল বা আর্থিক উপদেষ্টার বিকল্প নয়।",
      pos: ["অতীতের প্রভাব", "এখনকার অবস্থা", "যা চোখে পড়ছে না", "বাধা", "আশপাশের মানুষ", "কী করবেন", "সামনের দিক"] }
  };
  function cname(c, lg) { return lg === "en" ? c.e : lg === "bn" ? (window.JT_BNW && window.JT_BNW[c.h]) || c.e : c.h; }
  function img(src) { return new Promise(function (y, n) { var i = new Image(); i.onload = function () { y(i); }; i.onerror = function () { n(new Error("picture " + src)); }; i.src = src; }); }
  function wrap(g, t, w) { var out = []; String(t || "").split(/\n+/).forEach(function (p) { var l = ""; p.trim().split(/\s+/).forEach(function (x) { var n = l ? l + " " + x : x; if (l && g.measureText(n).width > w) { out.push(l); l = x; } else l = n; }); if (l) out.push(l); }); return out; }
  function pages(d) {
    var l = L[d.lang] || L.hi, C = d.cards.map(function (x) { return D()[x.i]; }), sans = l.sans + ", sans-serif", serif = l.serif + ", serif";
    var all = JSON.stringify(d.t) + d.own + d.q + d.name + JSON.stringify(l) + C.map(function (c) { return cname(c, d.lang); }).join("");
    var fonts = document.fonts && document.fonts.load ? Promise.all(["400 40px " + l.serif, "500 32px " + l.sans, "700 32px " + l.sans].map(function (f) { return document.fonts.load(f, all).catch(function () { }); })) : Promise.resolve();
    return Promise.all([fonts, img("/logo.png"), img("/images/ui/gyanendra-namaste-360.webp")].concat(C.map(function (c) { return img("/images/tarot/" + c.s.slice(6, -5) + ".webp"); }))).then(function (r) {
      var logo = r[1], face = r[2], pic = r.slice(3), P = [], g, y;
      var F = function (w, s, se) { g.font = w + " " + s + "px " + (se ? serif : sans); };
      function page() {
        var c = document.createElement("canvas"); c.width = W * S; c.height = H * S; g = c.getContext("2d"); g.scale(S, S); P.push(c);
        g.fillStyle = "#FBF6EC"; g.fillRect(0, 0, W, H); g.strokeStyle = "#B8892B"; g.lineWidth = 3; g.strokeRect(26, 26, W - 52, H - 52); g.lineWidth = 1; g.strokeRect(34, 34, W - 68, H - 68);
        g.textBaseline = "alphabetic"; g.textAlign = "left"; y = 96;
      }
      var END = H - 100;
      function head(t) { if (y + 130 > END) page(); F(400, 42, true); g.fillStyle = "#7A1F1F"; g.fillText(t, X, y + 34); y += 66; }
      function text(t, o) {
        o = o || {}; var s = o.s || 31, h = Math.round(s * 1.56), x = o.x || X, w = o.w || B; F(o.b || 500, s); g.fillStyle = o.c || "#2B1810";
        wrap(g, t, w).forEach(function (ln) { if (y + h > END) { page(); F(o.b || 500, s); g.fillStyle = o.c || "#2B1810"; } g.fillText(ln, x, y + s); y += h; });
      }
      // ---- page 1: question, cards, the answer in short
      page(); g.drawImage(logo, W / 2 - 40, 62, 80, 80); g.textAlign = "center"; F(700, 24); g.fillStyle = "#6B5444"; g.fillText(l.brand + " · jyotishtark.in", W / 2, 176);
      F(400, 62, true); g.fillStyle = "#7A1F1F"; g.fillText(l.title, W / 2, 248); F(500, 28); g.fillStyle = "#4A3628";
      var dt = ""; try { dt = new Intl.DateTimeFormat(l.loc, { day: "numeric", month: "long", year: "numeric" }).format(new Date(d.date)); } catch (e) { /* */ }
      g.fillText(d.name + " · " + dt, W / 2, 294); g.textAlign = "left"; y = 324;
      F(500, 32); var ql = wrap(g, d.q, B - 56), qh = 74 + ql.length * 48; g.fillStyle = "#FFFFFF"; g.fillRect(X, y, B, qh); g.strokeStyle = "#D9C6A0"; g.lineWidth = 1.5; g.strokeRect(X, y, B, qh);
      F(700, 25); g.fillStyle = "#7A1F1F"; g.fillText(l.q, X + 28, y + 40); F(500, 32); g.fillStyle = "#2B1810"; ql.forEach(function (ln, i) { g.fillText(ln, X + 28, y + 86 + i * 48); }); y += qh + 34;
      var cw = (B - 6 * 12) / 7, ch = cw * 509 / 282;
      pic.forEach(function (p, i) { var x = X + i * (cw + 12); draw(p, x, y, cw, ch, d.cards[i].rev); g.textAlign = "center"; F(700, 24); g.fillStyle = "#7A1F1F"; g.fillText(d.lang === "bn" ? "১২৩৪৫৬৭"[i] : i + 1, x + cw / 2, y + ch + 32); g.textAlign = "left"; });
      y += ch + 62; head(l.sum); text(d.t.SUMMARY, { s: 36 });
      function draw(p, x, y0, w, h, rev) { g.save(); if (rev) { g.translate(x + w, y0 + h); g.rotate(Math.PI); g.drawImage(p, 0, 0, w, h); } else g.drawImage(p, x, y0, w, h); g.restore(); g.strokeStyle = "#B8892B"; g.lineWidth = 1; g.strokeRect(x, y0, w, h); }
      // ---- the seven cards
      page(); head(l.cards); y += 6;
      C.forEach(function (c, i) {
        var iw = 168, ih = iw * 509 / 282, tx = X + iw + 34, tw = B - iw - 34; F(500, 31); var n = wrap(g, d.t["CARD" + (i + 1)], tw).length, h = Math.max(ih, 96 + n * 48) + 34;
        if (y + h > END && y > 200) page();
        var y0 = y; draw(pic[i], X, y0, iw, ih, d.cards[i].rev);
        F(700, 25); g.fillStyle = "#6B5444"; g.fillText((d.lang === "bn" ? "১২৩৪৫৬৭"[i] : i + 1) + ". " + l.pos[i], tx, y0 + 26);
        F(400, 37, true); g.fillStyle = "#7A1F1F"; g.fillText(cname(c, d.lang) + (d.cards[i].rev ? " (" + l.rev + ")" : ""), tx, y0 + 72);
        y = y0 + 90; text(d.t["CARD" + (i + 1)], { x: tx, w: tw }); y = Math.max(y, y0 + ih) + 34;
      });
      // ---- what to do, his own advice
      var st = [1, 2, 3].map(function (k) { return d.t["STEP" + k]; }).filter(Boolean); F(500, 31); var need = 80 + st.reduce(function (a, t) { return a + wrap(g, t, B - 50).length * 48 + 12; }, 0);
      if (st.length) { if (y + need > END) page(); else y += 14; head(l.step); st.forEach(function (t, i) { F(700, 31); g.fillStyle = "#7A1F1F"; g.fillText((d.lang === "bn" ? "১২৩"[i] : i + 1) + ".", X, y + 31); text(t, { x: X + 50, w: B - 50 }); y += 12; }); }
      F(500, 32); var ol = wrap(g, d.own, B - 60).length * 50, oh = 66 + ol + 170; F(500, 22); var nl = wrap(g, l.note, B).length * 34;
      if (y + 24 + oh + 30 + nl > END) page(); else y += 24;
      if (oh < END - y) { g.fillStyle = "#FFFFFF"; g.fillRect(X, y, B, oh); g.strokeStyle = "#B8892B"; g.lineWidth = 2; g.strokeRect(X, y, B, oh); }
      F(400, 40, true); g.fillStyle = "#7A1F1F"; g.fillText(l.own, X + 30, y + 54); y += 72; text(d.own, { x: X + 30, w: B - 60, s: 32 }); y += 22;
      g.save(); g.beginPath(); g.arc(X + 84, y + 54, 54, 0, 7); g.clip(); var fw = 200, fh = fw * face.naturalHeight / face.naturalWidth; g.drawImage(face, X + 84 - fw / 2, y - 6, fw, fh); g.restore();
      F(700, 30); g.fillStyle = "#2B1810"; g.fillText(l.by, X + 160, y + 48); F(500, 25); g.fillStyle = "#6B5444"; g.fillText(l.at, X + 160, y + 84); y += 158;
      text(l.note, { s: 22, c: "#6B5444" });
      P.forEach(function (c, i) { var k = c.getContext("2d"); k.textAlign = "center"; k.font = "500 21px " + sans; k.fillStyle = "#6B5444"; k.fillText("jyotishtark.in · WhatsApp 92364 91389 · " + l.page + " " + (d.lang === "bn" ? String(i + 1 + "/" + P.length).replace(/\d/g, function (z) { return "০১২৩৪৫৬৭৮৯"[z]; }) : i + 1 + "/" + P.length), W / 2, H - 56); });
      return P;
    });
  }
  function pdf(cs) {
    return Promise.all(cs.map(function (c) { return new Promise(function (y, n) { c.toBlob(function (b) { b ? b.arrayBuffer().then(y, n) : n(new Error("picture")); }, "image/jpeg", 0.86); }); })).then(function (js) {
      var enc = new TextEncoder(), parts = [], len = 0, off = [], add = function (x) { var u = typeof x === "string" ? enc.encode(x) : new Uint8Array(x); parts.push(u); len += u.length; }, obj = function (n, h, data) { off[n] = len; add(n + " 0 obj\n" + h); if (data) { add("\nstream\n"); add(data); add("\nendstream"); } add("\nendobj\n"); };
      add("%PDF-1.4\n%\u00e2\u00e3\n"); obj(1, "<< /Type /Catalog /Pages 2 0 R >>"); obj(2, "<< /Type /Pages /Count " + js.length + " /Kids [" + js.map(function (x, i) { return 3 + i * 3 + " 0 R"; }).join(" ") + "] >>");
      js.forEach(function (j, i) {
        var a = 3 + i * 3, s = "q 595 0 0 842 0 0 cm /I Do Q";
        obj(a, "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /I " + (a + 1) + " 0 R >> >> /Contents " + (a + 2) + " 0 R >>");
        obj(a + 1, "<< /Type /XObject /Subtype /Image /Width " + cs[i].width + " /Height " + cs[i].height + " /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length " + j.byteLength + " >>", j);
        obj(a + 2, "<< /Length " + s.length + " >>", s);
      });
      var x = len, n = 3 + js.length * 3; add("xref\n0 " + n + "\n0000000000 65535 f \n"); for (var k = 1; k < n; k++) add(String(off[k]).padStart(10, "0") + " 00000 n \n");
      add("trailer\n<< /Size " + n + " /Root 1 0 R >>\nstartxref\n" + x + "\n%%EOF"); return new Blob(parts, { type: "application/pdf" });
    });
  }
  window.JTTarotPDF = { pages: pages, pdf: pdf, L: L, cname: cname };
})();
