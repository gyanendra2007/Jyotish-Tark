/* A pasted message → name, date, time, place, question. The same reader as on malik-kundali.html (jt-kundali-desk.js): change it there first, then here. */
(function () {
  "use strict";
  var MN = [/^jan|^जन|^জান/i, /^feb|^फ[़]?र|^ফেব/i, /^mar|^मार्च|^মার্চ/i, /^apr|^अप्रै|^এপ্রি/i, /^may|^मई|^মে/i, /^jun|^जून|^জুন/i, /^jul|^जुल|^জুল/i, /^aug|^अग|^আগ/i, /^sep|^सित|^সেপ/i, /^oct|^अक्|^অক্টো/i, /^nov|^नव|^নভে/i, /^dec|^दिस|^ডিসে/i];
  function parse(raw) {
    var t = String(raw || "").normalize("NFC").replace(/[०-९]/g, function (d) { return d.charCodeAt(0) - 2406; }).replace(/[০-৯]/g, function (d) { return d.charCodeAt(0) - 2534; }).replace(/[*_]/g, " "), o = {}, m, p2 = function (n) { return ("0" + n).slice(-2); };
    var set = function (y, mo, d) { y = +y; if (y < 100) y += y > new Date().getFullYear() % 100 ? 1900 : 2000; var x = new Date(y, mo - 1, d); if (x.getMonth() === mo - 1 && y > 1899 && x <= new Date()) o.dob = y + "-" + p2(mo) + "-" + p2(d); };
    var mon = function (w) { for (var i = 0; i < 12; i++) if (MN[i].test(w)) return i + 1; return 0; };
    if ((m = t.match(/\b(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})\b/))) set(m[1], +m[2], +m[3]);
    else if ((m = t.match(/\b(\d{1,2})\s*[-/.\s]\s*(\d{1,2})\s*[-/.\s]\s*(\d{4}|\d{2})\b(?!\s*[:.]\s*\d)/))) set(m[3], +m[2], +m[1]);
    else if ((m = t.match(/\b(\d{1,2})(?:st|nd|rd|th)?[\s,./-]*([A-Za-z]{3,9}|[\u0900-\u09FF]{2,12})[\s,./-]*(\d{4})\b/)) && mon(m[2])) set(m[3], mon(m[2]), +m[1]);
    else if ((m = t.match(/\b([A-Za-z]{3,9})\s*(\d{1,2})(?:st|nd|rd|th)?,?\s*(\d{4})\b/)) && mon(m[1])) set(m[3], mon(m[1]), +m[2]);
    else m = null;
    if (m) t = t.replace(m[0], " \n ");
    m = null; Array.from(t.matchAll(/(?:(सुबह|सवेरे|प्रातः?|दोपहर|शाम|रात|subah|savere|morning|dopahar|dopeher|afternoon|sha+m|evening|raat|rat|night|সকাল|ভোর|দুপুর|বিকেল|সন্ধ্যা|রাত)[^\d\n]{0,8})?\b(\d{1,2})(?:\s*[:.]\s*(\d{2}))?(?:\s*[:.]\s*\d{2})?\s*(a\.?m\b|p\.?m\b|बजे|baje|bje|টা|टা)?\.?(?:[^\S\n]*(सुबह|दोपहर|शाम|रात|morning|afternoon|evening|night|subah|dopahar|sha+m|raat|সকাল|দুপুর|বিকেল|সন্ধ্যা|রাত))?/ig)).some(function (y) { if ((y[3] || y[4]) && +y[2] < 24) m = y; return m; });   // "like no.2, time 4:23am": the 2 is not the time
    if (m && (m[3] || m[4]) && +m[2] < 24) {
      var h = +m[2], w = (m[1] || m[5] || "").toLowerCase(), ap = (m[4] || "").toLowerCase();
      if (/^p/.test(ap)) { if (h < 12) h += 12; } else if (/^a/.test(ap)) { if (h === 12) h = 0; }
      else if (/शाम|sha+m|evening|বিকেল|সন্ধ্যা/.test(w)) { if (h < 12) h += 12; } else if (/दोपहर|dop|afternoon|দুপুর/.test(w)) { if (h < 6) h += 12; } else if (/रात|ra+t|night|রাত/.test(w)) { if (h === 12) h = 0; else if (h > 5 && h < 12) h += 12; } else if (!w && h < 13) o.vague = true;
      o.time = p2(h) + ":" + (m[3] || "00"); t = t.replace(m[0], " \n ");
    }
    var lab = function (rx) { var a = t.match(new RegExp("(?:^|[\\n,;|])[ \\t]*(?:" + rx + ")[ \\t]*[:=\\-–][ \\t]*([^\\n]+)", "i")); if (!a) return ""; t = t.replace(a[0], "\n"); return a[1].trim(); };
    m = t.match(/(?:मेरा नाम|mera na+m|my name is|আমার নাম)\s*[:\-–]?\s*([A-Za-z\u0900-\u09FF]+(?:\s+(?!है|हैं|hai|hain|and|aur|और|जन्म|জন্ম)[A-Za-z\u0900-\u09FF]+)?)(?:\s*(?:है|हैं|hai|hain)(?=[\s,।.]|$))?/i); if (m) { o.name = m[1]; t = t.replace(m[0], "\n"); }
    o.q = lab("question|ques|sawa+l|sava+l|prash?na?|मेरा सवाल|मेरा प्रश्न|सवाल|प्रश्न|প্রশ্ন"); o.place = lab("place of birth|birth ?place|birth ?city|place|pob|p\\.o\\.b|ja?na?m ?stha+n|ja?na?m ?bhoomi|city|जन्म ?स्थान|जन्म का शहर|स्थान|शहर|জন্মস্থান|স্থান|শহর"); o.name = o.name || lab("full name|name|na+m|मेरा नाम|नाम|নাম").replace(/[^A-Za-z\u0900-\u09FF .]/g, " ").trim().slice(0, 60);
    // "place Kanpur job kab lagegi", "place - Lumding, Assam, business or job ...": what comes after the place is the question
    if (o.place && !o.q) { var pp = o.place.split(/[,।|]/), at = pp.findIndex(function (z, i) { return i && (z.trim().split(/\s+/).length > 3 || /\b(kab|kya|kaise|kaisa|hog[aie]|mileg[ai]|lageg[ai]|shaa?di|job|naukri|career|business|marriage|love|paisa)\b|कब|क्या|शादी|नौकरी|करियर/i.test(z)); }); if (at > 0) { t += "\n" + pp.slice(at).join(", "); o.place = pp.slice(0, at).join(","); } var pw = /^(.*?)[\s-]+((?:\S+\s+)?(?:kab|kya|kaise|shaa?di|job|naukri|career|business|marriage|love|paisa|meri|mera|mujhe|when|will|कब|क्या|शादी|नौकरी|मेरी|मेरा)(?=\s|$).*)$/i.exec(o.place); if (pw && pw[1].trim().length > 2) { var w0 = pw[2].split(/\s+/), ky = /^(kab|kya|kaise|shaa?di|job|naukri|career|business|marriage|love|paisa|meri|mera|mujhe|when|will|कब|क्या|शादी|नौकरी|मेरी|मेरा)$/i; o.place = pw[1].trim(); if (!ky.test(w0[0])) o.place += " " + w0.shift(); t += "\n" + w0.join(" "); } }
    if (/\b(female|girl|lady)\b|महिला|स्त्री|लड़की|মহিলা|মেয়ে/i.test(raw)) o.gender = "female"; else if (/\b(male|boy)\b|पुरुष|लड़का|পুরুষ|ছেলে/i.test(raw)) o.gender = "male";
    var bits = t.replace(/\b(d\.?o\.?b|t\.?o\.?b|date of birth|time of birth|birth ?date|birth ?time|time|date|gender|sex|male|female|ja?na?m ?tithi|ja?na?m ?samay)\b\.?|जन्म ?तिथि|जन्म ?तारीख|जन्म ?समय|जन्म|समय|तारीख|জন্ম ?তারিখ|জন্ম ?সময়|সময়|তারিখ/gi, " ").split(/[\n,;|]+/).map(function (x) { return x.replace(/^[\s:=\-–.]+|[\s:=\-–]+$/g, ""); }).filter(function (x) { return /[A-Za-z\u0900-\u09FF]{2}/.test(x); });
    var near = function (x) { var a = []; try { a = window.BirthChartCalculator.searchPlaces(x, 6); } catch (e) { /* */ } var k = x.toLowerCase().replace(/[^a-z\u0900-\u09ff]/g, ""); return a.filter(function (z) { return z.label.toLowerCase().split(/[,(]/)[0].replace(/[^a-z\u0900-\u09ff]/g, "") === k; })[0]; };
    if (o.place) { var ws = o.place.split(/[,(]/)[0].trim(); o.pick = near(ws) || near(ws.split(/\s+/)[0]); }
    else for (var i = 0; i < bits.length && !o.pick; i++) if (bits[i].split(/\s+/).length < 3 && !(i === 0 && !o.name && bits.length > 2)) { o.pick = near(bits[i]); if (o.pick) { o.place = bits[i]; bits.splice(i, 1); } }
    if (!o.pick && !o.place) bits.join(" ").split(/[\s।?.]+/).some(function (w) { if (w.length > 2 && /^[A-Z\u0900-\u09FF]/.test(w)) { o.pick = near(w); if (o.pick) o.place = w; } return o.pick; });
    if (!o.q) { var qs = bits.filter(function (x) { return /[?？]/.test(x) || x.split(/\s+/).length > 3; }); o.q = qs.join(", ") || ""; bits = bits.filter(function (x) { return qs.indexOf(x) < 0; }); }
    if (!o.name && bits[0] && bits[0].split(/\s+/).length < 4) o.name = bits[0];
    o.q = o.q.replace(/\s+/g, " ").trim(); return o;
  }
  window.JTLiveParse = parse;
})();
