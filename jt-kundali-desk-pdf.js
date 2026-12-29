/* Pages of the ₹101 written answer, drawn on canvas. JTKundaliPDF.pages(data) → Promise of canvases; the PDF itself is made by JTTarotPDF.pdf(canvases). Used by malik-kundali.html.
   data: { name, q, lang, date (ms), hd: { asc, pl: { Sun: sign … } }, t: { ANSWER, WHY1…3, NOW, AHEAD, CARE, STEP1…3, UPAY }, own } */
(function () {
  "use strict";
  var W = 1000, H = 1414, S = 1.5, X = 76, B = W - 2 * X;
  var L = {
    hi: { sans: "Mukta", serif: '"Tiro Devanagari Hindi"', brand: "ज्योतिष तर्क", title: "आपके प्रश्न का उत्तर", q: "आपका प्रश्न", ans: "सीधा उत्तर", chart: "आपकी लग्न कुंडली", why: "कुंडली में इसका कारण", hold: "जो देर करा रहा है", now: "अभी का समय", ahead: "अगले 12 महीने", care: "ध्यान रखने की बात", step: "अब क्या करें", upay: "सरल उपाय", own: "ज्योतिषी की अपनी सलाह", by: "ज्ञानेंद्र सिंह तोमर", at: "ज्योतिषी, लखनऊ", page: "पेज", loc: "hi-IN-u-nu-latn",
      pl: { Sun: "सू", Moon: "चं", Mars: "मं", Mercury: "बु", Jupiter: "गु", Venus: "शु", Saturn: "श", Rahu: "रा", Ketu: "के" },
      note: "गणना वैदिक पद्धति से है: लाहिड़ी अयनांश, विंशोत्तरी दशा। यह उत्तर ज्योतिषी ने ख़ुद पढ़कर और जाँचकर भेजा है। बताया गया समय संभावित है, पक्की तारीख़ नहीं। यह उत्तर डॉक्टर, वकील या पैसों के सलाहकार की जगह नहीं लेता।", when: "सबसे अच्छा समय", when2: "उसके बाद", lag: "लग्न", ras: "चंद्र राशि", das: "अभी की दशा", dfmt: "{m} में {a}", sample: "नमूना", snote: "यह नमूना है। नाम और सवाल काल्पनिक हैं, किसी असली ग्राहक के नहीं। बताया गया समय संभावित होता है, पक्की तारीख़ नहीं। उत्तर डॉक्टर, वकील या पैसों के सलाहकार की जगह नहीं लेता।", notime: "जन्म समय नहीं दिया गया, इसलिए उत्तर चंद्र राशि से है।" },
    en: { sans: "Mukta", serif: '"Tiro Devanagari Hindi"', brand: "Jyotish Tark", title: "Answer to Your Question", q: "Your question", ans: "The clear answer", chart: "Your lagna chart", why: "Why, from your chart", hold: "What is slowing it", now: "Where things stand now", ahead: "The next 12 months", care: "One thing to watch", step: "What to do now", upay: "Simple remedies", own: "The astrologer's own advice", by: "Gyanendra Singh Tomar", at: "Astrologer, Lucknow", page: "Page", loc: "en-IN",
      pl: { Sun: "Su", Moon: "Mo", Mars: "Ma", Mercury: "Me", Jupiter: "Ju", Venus: "Ve", Saturn: "Sa", Rahu: "Ra", Ketu: "Ke" },
      note: "Worked out by the Vedic method: Lahiri ayanamsa, Vimshottari dasha. The astrologer has read and checked this answer himself. Periods given are likely, not certain dates. This answer does not replace a doctor, a lawyer or a financial adviser.", when: "Best period", when2: "After that", lag: "Lagna (ascendant)", ras: "Moon sign", das: "Dasha now", dfmt: "{m}, sub-period {a}", sample: "SAMPLE", snote: "This is a sample. The name and the question are made up; they do not belong to a real customer. Periods are likely, not certain dates. The answer does not replace a doctor, a lawyer or a financial adviser.", notime: "No birth time was given, so the answer is read from the Moon sign." },
    bn: { sans: '"Hind Siliguri"', serif: '"Tiro Bangla"', brand: "জ্যোতিষ তর্ক", title: "আপনার প্রশ্নের উত্তর", q: "আপনার প্রশ্ন", ans: "সোজা উত্তর", chart: "আপনার লগ্ন কুণ্ডলী", why: "কুণ্ডলীতে এর কারণ", hold: "যা দেরি করাচ্ছে", now: "এখনকার সময়", ahead: "আগামী ১২ মাস", care: "খেয়াল রাখার কথা", step: "এখন কী করবেন", upay: "সহজ উপায়", own: "জ্যোতিষীর নিজের পরামর্শ", by: "জ্ঞানেন্দ্র সিং তোমর", at: "জ্যোতিষী, লখনউ", page: "পাতা", loc: "bn-IN",
      pl: { Sun: "র", Moon: "চ", Mars: "ম", Mercury: "বু", Jupiter: "বৃ", Venus: "শু", Saturn: "শ", Rahu: "রা", Ketu: "কে" },
      note: "হিসাব বৈদিক পদ্ধতিতে: লাহিড়ী অয়নাংশ, বিংশোত্তরী দশা। এই উত্তর জ্যোতিষী নিজে পড়ে ও যাচাই করে পাঠিয়েছেন। বলা সময় সম্ভাব্য, নিশ্চিত তারিখ নয়। এই উত্তর ডাক্তার, উকিল বা আর্থিক উপদেষ্টার বিকল্প নয়।", when: "সবচেয়ে ভালো সময়", when2: "তার পরে", lag: "লগ্ন", ras: "চন্দ্র রাশি", das: "এখনকার দশা", dfmt: "{m}-এর মধ্যে {a}", sample: "নমুনা", snote: "এটি নমুনা। নাম ও প্রশ্ন কাল্পনিক, কোনো আসল গ্রাহকের নয়। বলা সময় সম্ভাব্য, নিশ্চিত তারিখ নয়। এই উত্তর ডাক্তার, উকিল বা আর্থিক উপদেষ্টার বিকল্প নয়।", notime: "জন্মসময় দেওয়া হয়নি, তাই উত্তর চন্দ্র রাশি থেকে।" }
  };
  // centres of the 12 houses of a North Indian chart (part of the width), and where its sign number stands
  var HC = [[.5, .24], [.25, .115], [.115, .25], [.25, .5], [.115, .75], [.25, .885], [.5, .76], [.75, .885], [.885, .75], [.75, .5], [.885, .25], [.75, .115]], HN = [[.5, .43], [.25, .205], [.205, .25], [.43, .5], [.205, .75], [.25, .795], [.5, .57], [.75, .795], [.795, .75], [.57, .5], [.795, .25], [.75, .205]];
  function img(src) { return new Promise(function (y, n) { var i = new Image(); i.onload = function () { y(i); }; i.onerror = function () { n(new Error("picture " + src)); }; i.src = src; }); }
  function wrap(g, t, w) { var out = []; String(t || "").split(/\n+/).forEach(function (p) { var l = ""; p.trim().split(/\s+/).forEach(function (x) { var n = l ? l + " " + x : x; if (l && g.measureText(n).width > w) { out.push(l); l = x; } else l = n; }); if (l) out.push(l); }); return out; }
  var RA = { hi: "मेष,वृषभ,मिथुन,कर्क,सिंह,कन्या,तुला,वृश्चिक,धनु,मकर,कुंभ,मीन", en: "Aries,Taurus,Gemini,Cancer,Leo,Virgo,Libra,Scorpio,Sagittarius,Capricorn,Aquarius,Pisces", bn: "মেষ,বৃষ,মিথুন,কর্কট,সিংহ,কন্যা,তুলা,বৃশ্চিক,ধনু,মকর,কুম্ভ,মীন" };
  var GR = { hi: { Sun: "सूर्य", Moon: "चंद्र", Mars: "मंगल", Mercury: "बुध", Jupiter: "गुरु", Venus: "शुक्र", Saturn: "शनि", Rahu: "राहु", Ketu: "केतु" }, en: { Sun: "Sun", Moon: "Moon", Mars: "Mars", Mercury: "Mercury", Jupiter: "Jupiter", Venus: "Venus", Saturn: "Saturn", Rahu: "Rahu", Ketu: "Ketu" }, bn: { Sun: "রবি", Moon: "চন্দ্র", Mars: "মঙ্গল", Mercury: "বুধ", Jupiter: "বৃহস্পতি", Venus: "শুক্র", Saturn: "শনি", Rahu: "রাহু", Ketu: "কেতু" } };
  // d.sample: the word "sample" on every page, and a note that the person is not real
  function pages(d) {
    var lg = L[d.lang] ? d.lang : "hi", l = L[lg], sans = l.sans + ", sans-serif", serif = l.serif + ", serif", bnd = function (x) { return lg === "bn" ? String(x).replace(/\d/g, function (z) { return "০১২৩৪৫৬৭৮৯"[z]; }) : String(x); };
    var all = JSON.stringify(d.t) + d.own + d.q + d.name + JSON.stringify(l) + RA[lg] + JSON.stringify(GR[lg]) + "0123456789০১২৩৪৫৬৭৮৯";
    var fonts = document.fonts && document.fonts.load ? Promise.all(["400 40px " + l.serif, "500 32px " + l.sans, "700 32px " + l.sans].map(function (f) { return document.fonts.load(f, all).catch(function () { }); })) : Promise.resolve();
    return Promise.all([fonts, img("/logo.png"), img("/images/ui/gyanendra-namaste-360.webp")]).then(function (r) {
      var logo = r[1], face = r[2], P = [], g, y, END = H - 104, MR = "#7A1F1F", GD = "#B8892B", INK = "#2B1810", MU = "#5E4838", LN = "#E3D3B0", TS = 28;
      var F = function (w, s, se) { g.font = w + " " + s + "px " + (se ? serif : sans); };
      var tx = function (t, x, yy, c, al) { g.fillStyle = c; g.textAlign = al || "left"; g.fillText(t, x, yy); g.textAlign = "left"; };
      function box(x, yy, w, h, rad, fill, line, lw) { g.beginPath(); g.moveTo(x + rad, yy); g.arcTo(x + w, yy, x + w, yy + h, rad); g.arcTo(x + w, yy + h, x, yy + h, rad); g.arcTo(x, yy + h, x, yy, rad); g.arcTo(x, yy, x + w, yy, rad); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } if (line) { g.strokeStyle = line; g.lineWidth = lw || 1.5; g.stroke(); } }
      function page() {
        var c = document.createElement("canvas"); c.width = W * S; c.height = H * S; g = c.getContext("2d"); g.scale(S, S); P.push(c); g.textBaseline = "alphabetic"; g.textAlign = "left";
        g.fillStyle = "#FDFAF3"; g.fillRect(0, 0, W, H); g.fillStyle = MR; g.fillRect(0, 0, W, P.length > 1 ? 12 : 172); g.fillStyle = GD; g.fillRect(0, P.length > 1 ? 12 : 172, W, 4);
        if (P.length > 1) { F(500, 21); tx(d.name + " · " + l.title, X, 58, MU); if (d.sample) tx(l.sample, W - X, 58, MR, "right"); y = 84; }
      }
      var lines = function (t, s, w, b) { F(b || 500, s); return wrap(g, t, w); }, LH = function (s) { return Math.round(s * 1.58); };
      function text(t, o) { o = o || {}; var s = o.s || TS, h = LH(s), x = o.x || X; lines(t, s, o.w || B, o.b).forEach(function (ln) { if (y + h > END) { page(); } F(o.b || 500, s); tx(ln, x, y + s, o.c || INK); y += h; }); }
      function head(t) { F(400, 38, true); tx(t, X, y + 32, MR); g.fillStyle = GD; g.fillRect(X, y + 48, 54, 3); y += 66; }
      function sec(t, list, num) {   // a heading takes at least three lines of its text with it
        var pad = num ? 54 : 0; if (y + 66 + Math.min(3, lines(list[0], TS, B - pad).length) * LH(TS) > END) page();
        head(t);
        list.forEach(function (p, i) { var n = lines(p, TS, B - pad).length; if (y + Math.min(n, 3) * LH(TS) > END) page(); if (num) { g.beginPath(); g.arc(X + 18, y + 22, 18, 0, 7); g.fillStyle = MR; g.fill(); F(700, 22); tx(bnd(i + 1), X + 18, y + 30, "#FFFFFF", "center"); } text(p, { x: X + pad, w: B - pad }); y += 12; }); y += 14;
      }
      function card(t, body, fill, line) {   // one tinted box, never cut in two
        var n = lines(body, TS, B - 60).length, h = 74 + n * LH(TS) + 18; if (y + h > END) page();
        box(X, y, B, h, 14, fill, line); F(700, 26); tx(t, X + 30, y + 46, MR); var y0 = y; y += 62; text(body, { x: X + 30, w: B - 60 }); y = y0 + h + 28;
      }
      function chart(cx, cy, w) {
        var a = d.hd.asc; g.fillStyle = "#FFFFFF"; g.fillRect(cx, cy, w, w); g.strokeStyle = MR; g.lineWidth = 2; g.strokeRect(cx, cy, w, w); g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + w, cy + w); g.moveTo(cx + w, cy); g.lineTo(cx, cy + w); g.moveTo(cx + w / 2, cy); g.lineTo(cx + w, cy + w / 2); g.lineTo(cx + w / 2, cy + w); g.lineTo(cx, cy + w / 2); g.closePath(); g.stroke(); g.textBaseline = "middle";
        for (var h = 0; h < 12; h++) {
          var sg = (a - 1 + h) % 12 + 1, inn = Object.keys(l.pl).filter(function (p) { return d.hd.pl[p] === sg; }).map(function (p) { return l.pl[p]; }), rows = []; while (inn.length) rows.push(inn.splice(0, inn.length > 3 ? 3 : 2).join(" "));
          F(500, 18); tx(bnd(sg), cx + HN[h][0] * w, cy + HN[h][1] * w, MU, "center"); F(700, 23); rows.forEach(function (x, i) { tx(x, cx + HC[h][0] * w, cy + HC[h][1] * w + (i - (rows.length - 1) / 2) * 26, INK, "center"); });
        }
        g.textBaseline = "alphabetic";
      }
      // ---- page 1: who, the question, the answer and its time, the chart
      page(); g.save(); g.beginPath(); g.arc(X + 44, 86, 44, 0, 7); g.clip(); g.fillStyle = "#FDFAF3"; g.fillRect(X, 42, 88, 88); g.drawImage(logo, X + 2, 44, 84, 84); g.restore();
      F(400, 44, true); tx(l.title, X + 112, 84, "#FFFFFF"); F(500, 24); tx(l.brand + " · jyotishtark.in", X + 112, 124, "#F3DFB4");
      if (d.sample) { F(700, 24); var sw = g.measureText(l.sample).width + 36; box(W - X - sw, 22, sw, 42, 21, "#F3DFB4"); tx(l.sample, W - X - sw / 2, 51, MR, "center"); }
      var dt = ""; try { dt = new Intl.DateTimeFormat(l.loc, { day: "numeric", month: "long", year: "numeric" }).format(new Date(d.date)); } catch (e) { /* */ }
      y = 208; F(700, 28); tx(d.name, X, y + 28, INK); F(500, 24); tx(dt, W - X, y + 28, MU, "right"); y += 56;
      var ql = lines(d.q, 32, B - 60, 700), qh = 66 + ql.length * 48; box(X, y, B, qh, 14, "#F5EAD2"); F(700, 23); tx(l.q, X + 30, y + 40, MR); F(700, 32); ql.forEach(function (ln, i) { tx(ln, X + 30, y + 84 + i * 48, INK); }); y += qh + 34;
      head(l.ans); text(d.t.ANSWER, { s: 32 }); y += 18;
      var wh = [[l.when, d.t.WHEN], [l.when2, d.t.WHEN2]].filter(function (x) { return x[1]; });
      if (wh.length) { var gap = 20, ww = (B - gap * (wh.length - 1)) / wh.length, hh = 60 + Math.max.apply(null, wh.map(function (x) { return lines(x[1], 28, ww - 48, 700).length; })) * 42 + 14; if (y + hh > END) page(); wh.forEach(function (x, i) { var bx = X + i * (ww + gap); box(bx, y, ww, hh, 14, i ? "#FFFFFF" : MR, MR); F(500, 22); tx(x[0], bx + 24, y + 38, i ? MR : "#F3DFB4"); lines(x[1], 28, ww - 48, 700).forEach(function (ln, k) { tx(ln, bx + 24, y + 80 + k * 42, i ? INK : "#FFFFFF"); }); }); y += hh + 36; }
      if (d.hd && d.hd.asc) {
        var room = END - y, cw = room >= 400 ? 340 : 300; if (room < cw + 10) { page(); cw = 340; }
        chart(X, y, cw); var cx = X + cw + 44, cy = y + 8, rows = [[l.lag, RA[lg].split(",")[d.hd.asc - 1]], [l.ras, RA[lg].split(",")[(d.hd.moon || d.hd.pl.Moon) - 1]]]; if (d.hd.md) rows.push([l.das, l.dfmt.replace("{m}", GR[lg][d.hd.md]).replace("{a}", GR[lg][d.hd.ad])]);
        F(400, 34, true); tx(l.chart, cx, cy + 28, MR); cy += 58; rows.forEach(function (x) { g.fillStyle = LN; g.fillRect(cx, cy, W - X - cx, 1.5); F(500, 21); tx(x[0], cx, cy + 32, MU); F(700, 27); tx(x[1], cx, cy + 66, INK); cy += 86; }); y += cw + 40;
      } else { text(l.notime, { s: 24, c: MU }); y += 20; }
      // ---- reasons, time, steps
      sec(l.why, [d.t.WHY1, d.t.WHY2]); card(l.hold, d.t.WHY3, "#FFFFFF", GD); sec(l.now, [d.t.NOW]); sec(l.ahead, [d.t.AHEAD]); card(l.care, d.t.CARE, "#F5EAD2"); sec(l.step, [d.t.STEP1, d.t.STEP2, d.t.STEP3].filter(Boolean), true); sec(l.upay, [d.t.UPAY]);
      // ---- his own advice, with his picture
      var note = d.sample ? l.snote : l.note, ol = lines(d.own, 29, B - 60).length * LH(29), oh = 150 + ol + 26, nl = lines(note, 21, B).length * LH(21); if (y + oh + 20 + nl > H - 84) page(); END = H - 82;
      var y0 = y; box(X, y, B, oh, 16, "#FFFFFF", MR, 2); g.save(); g.beginPath(); g.arc(X + 78, y + 76, 48, 0, 7); g.clip(); var fw = 178, fh = fw * face.naturalHeight / face.naturalWidth; g.drawImage(face, X + 78 - fw / 2, y + 22, fw, fh); g.restore();
      F(400, 36, true); tx(l.own, X + 148, y + 66, MR); F(500, 24); tx(l.by + ", " + l.at, X + 148, y + 104, MU); y += 142; text(d.own, { x: X + 30, w: B - 60, s: 29 }); y = y0 + oh + 20; text(note, { s: 21, c: MU });
      P.forEach(function (c, i) { g = c.getContext("2d"); g.fillStyle = LN; g.fillRect(X, H - 78, B, 1.5); F(500, 21); tx("jyotishtark.in · WhatsApp 92364 91389", X, H - 42, MU); tx(l.page + " " + bnd(i + 1 + "/" + P.length), W - X, H - 42, MU, "right"); });
      return P;
    });
  }
  window.JTKundaliPDF = { pages: pages, L: L };
})();
