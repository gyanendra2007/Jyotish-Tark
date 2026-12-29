/* Pages of the ₹101 written answer, drawn on canvas. JTKundaliPDF.pages(data) → Promise of canvases; the PDF itself is made by JTTarotPDF.pdf(canvases). Used by malik-kundali.html.
   data: { name, q, lang, date (ms), hd: { asc, pl: { Sun: sign … } }, t: { ANSWER, WHY1…3, NOW, AHEAD, CARE, STEP1…3, UPAY }, own } */
(function () {
  "use strict";
  var W = 1000, H = 1414, S = 1.5, X = 76, B = W - 2 * X;
  var L = {
    hi: { sans: "Mukta", serif: '"Tiro Devanagari Hindi"', brand: "ज्योतिष तर्क", title: "आपके प्रश्न का उत्तर", q: "आपका प्रश्न", ans: "सीधा उत्तर", chart: "आपकी लग्न कुंडली", why: "कुंडली में इसका कारण", hold: "जो बात रोक रही है", now: "अभी का समय", ahead: "अगले 12 महीने", care: "ध्यान रखने की बात", step: "अब क्या करें", upay: "सरल उपाय", own: "ज्योतिषी की अपनी सलाह", by: "ज्ञानेंद्र सिंह तोमर", at: "ज्योतिषी, लखनऊ", page: "पेज", loc: "hi-IN-u-nu-latn",
      pl: { Sun: "सू", Moon: "चं", Mars: "मं", Mercury: "बु", Jupiter: "गु", Venus: "शु", Saturn: "श", Rahu: "रा", Ketu: "के" },
      note: "गणना वैदिक पद्धति से है: लाहिड़ी अयनांश, विंशोत्तरी दशा। उत्तर का पहला मसौदा AI की मदद से बना है, जिसे ज्योतिषी ने पढ़कर ठीक किया है। बताया गया समय संभावित है, पक्की तारीख़ नहीं। यह उत्तर डॉक्टर, वकील या वित्त सलाहकार की जगह नहीं लेता।", notime: "जन्म समय नहीं दिया गया, इसलिए उत्तर चंद्र राशि से है।" },
    en: { sans: "Mukta", serif: '"Tiro Devanagari Hindi"', brand: "Jyotish Tark", title: "The Answer to Your Question", q: "Your question", ans: "The clear answer", chart: "Your lagna chart", why: "Why, from your chart", hold: "What is slowing it", now: "Where things stand now", ahead: "The next 12 months", care: "One thing to watch", step: "What to do now", upay: "Simple remedies", own: "The astrologer's own advice", by: "Gyanendra Singh Tomar", at: "Astrologer, Lucknow", page: "Page", loc: "en-IN",
      pl: { Sun: "Su", Moon: "Mo", Mars: "Ma", Mercury: "Me", Jupiter: "Ju", Venus: "Ve", Saturn: "Sa", Rahu: "Ra", Ketu: "Ke" },
      note: "Worked out by the Vedic method: Lahiri ayanamsa, Vimshottari dasha. The first draft of the answer was prepared with the help of AI; the astrologer has read and corrected it. Periods given are likely, not certain dates. This answer does not replace a doctor, a lawyer or a financial adviser.", notime: "No birth time was given, so the answer is read from the Moon sign." },
    bn: { sans: '"Hind Siliguri"', serif: '"Tiro Bangla"', brand: "জ্যোতিষ তর্ক", title: "আপনার প্রশ্নের উত্তর", q: "আপনার প্রশ্ন", ans: "সোজা উত্তর", chart: "আপনার লগ্ন কুণ্ডলী", why: "কুণ্ডলীতে এর কারণ", hold: "যা দেরি করাচ্ছে", now: "এখনকার সময়", ahead: "আগামী ১২ মাস", care: "খেয়াল রাখার কথা", step: "এখন কী করবেন", upay: "সহজ উপায়", own: "জ্যোতিষীর নিজের পরামর্শ", by: "জ্ঞানেন্দ্র সিং তোমর", at: "জ্যোতিষী, লখনউ", page: "পাতা", loc: "bn-IN",
      pl: { Sun: "র", Moon: "চ", Mars: "ম", Mercury: "বু", Jupiter: "বৃ", Venus: "শু", Saturn: "শ", Rahu: "রা", Ketu: "কে" },
      note: "হিসাব বৈদিক পদ্ধতিতে: লাহিড়ী অয়নাংশ, বিংশোত্তরী দশা। উত্তরের প্রথম খসড়া AI-এর সাহায্যে তৈরি, যা জ্যোতিষী পড়ে ঠিক করেছেন। বলা সময় সম্ভাব্য, নিশ্চিত তারিখ নয়। এই উত্তর ডাক্তার, উকিল বা আর্থিক উপদেষ্টার বিকল্প নয়।", notime: "জন্মসময় দেওয়া হয়নি, তাই উত্তর চন্দ্র রাশি থেকে।" }
  };
  // centres of the 12 houses of a North Indian chart (part of the width), and where its sign number stands
  var HC = [[.5, .24], [.25, .115], [.115, .25], [.25, .5], [.115, .75], [.25, .885], [.5, .76], [.75, .885], [.885, .75], [.75, .5], [.885, .25], [.75, .115]], HN = [[.5, .43], [.25, .205], [.205, .25], [.43, .5], [.205, .75], [.25, .795], [.5, .57], [.75, .795], [.795, .75], [.57, .5], [.795, .25], [.75, .205]];
  function img(src) { return new Promise(function (y, n) { var i = new Image(); i.onload = function () { y(i); }; i.onerror = function () { n(new Error("picture " + src)); }; i.src = src; }); }
  function wrap(g, t, w) { var out = []; String(t || "").split(/\n+/).forEach(function (p) { var l = ""; p.trim().split(/\s+/).forEach(function (x) { var n = l ? l + " " + x : x; if (l && g.measureText(n).width > w) { out.push(l); l = x; } else l = n; }); if (l) out.push(l); }); return out; }
  function pages(d) {
    var l = L[d.lang] || L.hi, sans = l.sans + ", sans-serif", serif = l.serif + ", serif", bnd = function (x) { return d.lang === "bn" ? String(x).replace(/\d/g, function (z) { return "০১২৩৪৫৬৭৮৯"[z]; }) : String(x); };
    var all = JSON.stringify(d.t) + d.own + d.q + d.name + JSON.stringify(l) + "0123456789০১২৩৪৫৬৭৮৯";
    var fonts = document.fonts && document.fonts.load ? Promise.all(["400 40px " + l.serif, "500 32px " + l.sans, "700 32px " + l.sans].map(function (f) { return document.fonts.load(f, all).catch(function () { }); })) : Promise.resolve();
    return Promise.all([fonts, img("/logo.png"), img("/images/ui/gyanendra-namaste-360.webp")]).then(function (r) {
      var logo = r[1], face = r[2], P = [], g, y, END = H - 100;
      var F = function (w, s, se) { g.font = w + " " + s + "px " + (se ? serif : sans); };
      function page() {
        var c = document.createElement("canvas"); c.width = W * S; c.height = H * S; g = c.getContext("2d"); g.scale(S, S); P.push(c);
        g.fillStyle = "#FBF6EC"; g.fillRect(0, 0, W, H); g.strokeStyle = "#B8892B"; g.lineWidth = 3; g.strokeRect(26, 26, W - 52, H - 52); g.lineWidth = 1; g.strokeRect(34, 34, W - 68, H - 68);
        g.textBaseline = "alphabetic"; g.textAlign = "left"; y = 96;
      }
      function text(t, o) {
        o = o || {}; var s = o.s || 31, h = Math.round(s * 1.56), x = o.x || X, w = o.w || B; F(o.b || 500, s); g.fillStyle = o.c || "#2B1810";
        wrap(g, t, w).forEach(function (ln) { if (y + h > END) { page(); F(o.b || 500, s); g.fillStyle = o.c || "#2B1810"; } g.fillText(ln, x, y + s); y += h; });
      }
      function sec(t, list, num) {   // a heading never stands alone at the foot of a page
        F(500, 31); if (y + 66 + Math.min(4, wrap(g, list[0], B).length) * 48 > END) page();
        F(400, 42, true); g.fillStyle = "#7A1F1F"; g.fillText(t, X, y + 34); y += 62;
        list.forEach(function (p, i) { if (num) { F(500, 31); if (y + Math.min(2, wrap(g, p, B - 50).length) * 48 > END) page(); F(700, 31); g.fillStyle = "#7A1F1F"; g.fillText(bnd(i + 1) + ".", X, y + 31); text(p, { x: X + 50, w: B - 50 }); } else text(p); y += 14; }); y += 16;
      }
      function chart(cx, cy, w) {
        var a = d.hd.asc; g.fillStyle = "#FFFFFF"; g.fillRect(cx, cy, w, w); g.strokeStyle = "#7A1F1F"; g.lineWidth = 2; g.strokeRect(cx, cy, w, w); g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + w, cy + w); g.moveTo(cx + w, cy); g.lineTo(cx, cy + w); g.moveTo(cx + w / 2, cy); g.lineTo(cx + w, cy + w / 2); g.lineTo(cx + w / 2, cy + w); g.lineTo(cx, cy + w / 2); g.closePath(); g.stroke();
        g.textAlign = "center"; g.textBaseline = "middle";
        for (var h = 0; h < 12; h++) {
          var sg = (a - 1 + h) % 12 + 1, inn = Object.keys(l.pl).filter(function (p) { return d.hd.pl[p] === sg; }).map(function (p) { return l.pl[p]; }), rows = []; while (inn.length) rows.push(inn.splice(0, inn.length > 3 ? 3 : 2).join(" "));
          F(500, 19); g.fillStyle = "#6B5444"; g.fillText(bnd(sg), cx + HN[h][0] * w, cy + HN[h][1] * w);
          F(700, 24); g.fillStyle = "#2B1810"; rows.forEach(function (x, i) { g.fillText(x, cx + HC[h][0] * w, cy + HC[h][1] * w + (i - (rows.length - 1) / 2) * 27); });
        }
        g.textAlign = "left"; g.textBaseline = "alphabetic";
      }
      // ---- page 1
      page(); g.drawImage(logo, W / 2 - 40, 62, 80, 80); g.textAlign = "center"; F(700, 24); g.fillStyle = "#6B5444"; g.fillText(l.brand + " · jyotishtark.in", W / 2, 176);
      F(400, 56, true); g.fillStyle = "#7A1F1F"; g.fillText(l.title, W / 2, 244); F(500, 28); g.fillStyle = "#4A3628";
      var dt = ""; try { dt = new Intl.DateTimeFormat(l.loc, { day: "numeric", month: "long", year: "numeric" }).format(new Date(d.date)); } catch (e) { /* */ }
      g.fillText(d.name + " · " + dt, W / 2, 292); g.textAlign = "left"; y = 324;
      F(500, 32); var ql = wrap(g, d.q, B - 56), qh = 74 + ql.length * 48; g.fillStyle = "#FFFFFF"; g.fillRect(X, y, B, qh); g.strokeStyle = "#D9C6A0"; g.lineWidth = 1.5; g.strokeRect(X, y, B, qh);
      F(700, 25); g.fillStyle = "#7A1F1F"; g.fillText(l.q, X + 28, y + 40); F(500, 32); g.fillStyle = "#2B1810"; ql.forEach(function (ln, i) { g.fillText(ln, X + 28, y + 86 + i * 48); }); y += qh + 34;
      F(400, 42, true); g.fillStyle = "#7A1F1F"; g.fillText(l.ans, X, y + 34); y += 62; text(d.t.ANSWER, { s: 35 }); y += 26;
      if (d.hd && d.hd.asc) { var cw = 400; if (y + cw + 60 > END) page(); F(700, 27); g.fillStyle = "#7A1F1F"; g.textAlign = "center"; g.fillText(l.chart, W / 2, y + 24); g.textAlign = "left"; chart(W / 2 - cw / 2, y + 42, cw); y += cw + 76; } else { text(l.notime, { s: 26, c: "#6B5444" }); y += 20; }
      // ---- reasons, time, steps
      sec(l.why, [d.t.WHY1, d.t.WHY2]); sec(l.hold, [d.t.WHY3]); sec(l.now, [d.t.NOW]); sec(l.ahead, [d.t.AHEAD]); sec(l.care, [d.t.CARE]); sec(l.step, [d.t.STEP1, d.t.STEP2, d.t.STEP3].filter(Boolean), true); sec(l.upay, [d.t.UPAY]);
      // ---- his own advice
      F(500, 32); var oh = 66 + wrap(g, d.own, B - 60).length * 50 + 170; F(500, 22); var nl = wrap(g, l.note, B).length * 34;
      if (y + oh + 30 + nl > END) page();
      if (oh < END - y) { g.fillStyle = "#FFFFFF"; g.fillRect(X, y, B, oh); g.strokeStyle = "#B8892B"; g.lineWidth = 2; g.strokeRect(X, y, B, oh); }
      F(400, 40, true); g.fillStyle = "#7A1F1F"; g.fillText(l.own, X + 30, y + 54); y += 72; text(d.own, { x: X + 30, w: B - 60, s: 32 }); y += 22;
      g.save(); g.beginPath(); g.arc(X + 84, y + 54, 54, 0, 7); g.clip(); var fw = 200, fh = fw * face.naturalHeight / face.naturalWidth; g.drawImage(face, X + 84 - fw / 2, y - 6, fw, fh); g.restore();
      F(700, 30); g.fillStyle = "#2B1810"; g.fillText(l.by, X + 160, y + 48); F(500, 25); g.fillStyle = "#6B5444"; g.fillText(l.at, X + 160, y + 84); y += 158;
      text(l.note, { s: 22, c: "#6B5444" });
      P.forEach(function (c, i) { var k = c.getContext("2d"); k.textAlign = "center"; k.font = "500 21px " + sans; k.fillStyle = "#6B5444"; k.fillText("jyotishtark.in · WhatsApp 92364 91389 · " + l.page + " " + bnd(i + 1 + "/" + P.length), W / 2, H - 56); });
      return P;
    });
  }
  window.JTKundaliPDF = { pages: pages, L: L };
})();
