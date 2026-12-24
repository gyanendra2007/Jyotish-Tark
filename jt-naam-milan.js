/* Jyotish Tark — matching with whatever the visitor knows (guna-milan-calculator, bn/kundali-milan; the name part also on naam-akshar-calculator).
   JTNaam.find(name)      name in English, Hindi, Bengali or another Indian script → [{ak, nak 1-27, pada, sign 1-12, deg}], best reading first
   JTMilan.resolve(A, B)  A/B = {name, dob, time, place, lat, lng} → what can be matched: "full" (both charts), "date" (Moon of the
                          birth day) or "name" (naam rashi). When one person has only a name, BOTH are matched by name: tradition
                          does not mix a birth nakshatra with a name nakshatra.
   JTMilan.summary(host, o)  Acharya Meera's short summary under the result + buttons that open the chat with this match in it. */
(function () {
  "use strict";
  var PADA = [["चू", "चे", "चो", "ला"], ["ली", "लू", "ले", "लो"], ["अ", "इ", "उ", "ए"], ["ओ", "वा", "वी", "वू"], ["वे", "वो", "का", "की"], ["कू", "घ", "ङ", "छ"], ["के", "को", "हा", "ही"], ["हू", "हे", "हो", "डा"], ["डी", "डू", "डे", "डो"], ["मा", "मी", "मू", "मे"], ["मो", "टा", "टी", "टू"], ["टे", "टो", "पा", "पी"], ["पू", "ष", "ण", "ठ"], ["पे", "पो", "रा", "री"], ["रू", "रे", "रो", "ता"], ["ती", "तू", "ते", "तो"], ["ना", "नी", "नू", "ने"], ["नो", "या", "यी", "यू"], ["ये", "यो", "भा", "भी"], ["भू", "धा", "फा", "ढा"], ["भे", "भो", "जा", "जी"], ["खी", "खू", "खे", "खो"], ["गा", "गी", "गू", "गे"], ["गो", "सा", "सी", "सू"], ["से", "सो", "दा", "दी"], ["दू", "थ", "झ", "ञ"], ["दे", "दो", "चा", "ची"]];
  var V = ["ा", "ी", "ू", "े", "ो"], LIST = [];
  PADA.forEach(function (row, n) { row.forEach(function (ak, p) {
    var lon = n * 40 / 3 + (p + 0.5) * 10 / 3;
    LIST.push({ ak: ak, nak: n + 1, pada: p + 1, sign: Math.floor(lon / 30) + 1, deg: lon % 30 });
  }); });
  var IND = { "अ": "अ", "आ": "अ", "इ": "इ", "ई": "इ", "उ": "उ", "ऊ": "उ", "ए": "ए", "ऐ": "ए", "ऍ": "ए", "ओ": "ओ", "औ": "ओ", "ऑ": "ओ" };
  var SAME = { "ब": "व", "श": "स", "ञ": "ज", "ङ": "ग", "ण": "न", "ळ": "ल" };       // letters read alike in the pada table
  var MAT = { "ा": "ा", "ि": "ी", "ी": "ी", "ृ": "ी", "ु": "ू", "ू": "ू", "े": "े", "ै": "े", "ॅ": "े", "ो": "ो", "ौ": "ो", "ॉ": "ो" };
  function get(ak) { return LIST.filter(function (x) { return x.ak === ak; })[0]; }
  function cv(c, v) {                       // consonant + long vowel → its pada; else the bare letter; else the nearest vowel of that letter
    c = SAME[c] || c; var x = get(c + v) || get(c); if (x) return x;
    var i = V.indexOf(v), best = null, bd = 9;
    LIST.forEach(function (y) { if (y.ak[0] !== c) return; var d = Math.abs(V.indexOf(y.ak[1]) - i); if (d < bd) { bd = d; best = y; } });
    return best;
  }
  function deva(s) {
    s = s.replace(/[़ंँः\u200c\u200d]/g, "");
    var c = s[0], i = 1;
    if (c === "ऋ") return [cv("र", "ी")];
    if (IND[c]) return [get(IND[c])];
    while (s[i] === "्" && s[i + 1]) i += 2;   // प्रिया → प + ि
    return [cv(c, MAT[s[i]] || "ा")];
  }
  var DI = [["chh", "छ"], ["ksh", "क"], ["gy", "ज"], ["jn", "ज"], ["gn", "ज"], ["ch", "च"], ["sh", "स"], ["kh", "ख"], ["gh", "घ"], ["th", "थठ"], ["dh", "धढ"], ["bh", "भ"], ["ph", "फ"], ["jh", "झ"],
    ["t", "तट"], ["d", "दड"], ["b", "व"], ["w", "व"], ["v", "व"], ["f", "फ"], ["z", "ज"], ["x", "ज"], ["j", "ज"], ["q", "क"], ["c", "क"], ["k", "क"], ["g", "ग"], ["h", "ह"], ["l", "ल"], ["m", "म"], ["n", "न"], ["p", "प"], ["r", "र"], ["s", "स"], ["y", "य"]];
  function vow(s) { return /^(ai|ae|e(?![ei]))/.test(s) ? 3 : /^(au|aw|ou|o(?!o))/.test(s) ? 4 : /^(i|e)/.test(s) ? 1 : /^(u|oo)/.test(s) ? 2 : 0; }
  function roman(s) {
    if (/^[aeiou]/.test(s)) { var v = vow(s), r = [get(["अ", "इ", "उ", "ए", "ओ"][v])]; if (v === 3 && s[0] === "e") r.push(get("इ")); return r; }
    for (var i = 0; i < DI.length; i++) if (s.indexOf(DI[i][0]) === 0) {
      var rest = s.slice(DI[i][0].length).replace(/^[^aeiou]+/, "");
      return DI[i][1].split("").map(function (c) { return cv(c, V[vow(rest)]); });
    }
    return [];
  }
  function find(name) {
    var s = String(name || "").normalize("NFC").trim().toLowerCase()
      .replace(/[\u0980-\u0d7f]/g, function (c) { return String.fromCharCode(0x0900 + (c.charCodeAt(0) & 0x7f)); })   // Indian scripts share one layout
      .replace(/^(श्रीमती|श्री|सुश्री|डॉ\.?|कु\.|shrimati|smt\.?|shri|sri|mr\.?|mrs\.?|ms\.?|miss|dr\.?|km\.?)\s+/, "").replace(/य़/g, "य");
    var d = s.replace(/[^\u0900-\u0963]/g, ""), l = s.replace(/[^a-z]/g, "");
    var out = d ? deva(d) : l ? roman(l) : [];
    return out.filter(function (x, i) { return x && out.indexOf(x) === i; });
  }
  window.JTNaam = { find: find };

  // ---------- what can be matched ----------
  function born(o) {
    var C = window.JTCalc; if (!o.dob) return null;
    if (o.time) {
      var ok = !isNaN(o.lat) && !isNaN(o.lng), r = C.chart(ok ? o : { name: o.name, dob: o.dob, time: o.time, place: "", lat: 26.8467, lng: 80.9462 });
      return { m: C.moonInfo(r.P), full: ok, mg: ok ? r.X.manglik : null, vague: false };
    }
    var d = C.dayMoon(o.dob); return { m: d.mid, full: false, mg: null, vague: d.nakChanges || d.signChanges };
  }
  // pick = {a: i, b: i}: which reading of an ambiguous spelling to use
  function resolve(A, B, pick) {
    pick = pick || {};
    var miss = []; if (!A.name && !A.dob) miss.push("a"); if (!B.name && !B.dob) miss.push("b");
    if (miss.length) return { miss: miss };
    if (A.dob && B.dob) {
      var x = born(A), y = born(B), f = x.full && y.full;
      return { level: f ? "full" : "date", ma: x.m, mb: y.m, mga: x.mg, mgb: y.mg, vague: [x.vague, y.vague] };
    }
    if (!A.name) return { needName: "a" }; if (!B.name) return { needName: "b" };
    var na = find(A.name), nb = find(B.name);
    if (!na.length) return { badName: "a" }; if (!nb.length) return { badName: "b" };
    return { level: "name", ma: na[pick.a || 0] || na[0], mb: nb[pick.b || 0] || nb[0], ca: na, cb: nb, mixed: !!(A.dob || B.dob) };
  }

  // ---------- Acharya Meera's summary ----------
  function summary(host, o) {
    var W = { hi: { t: "💞 आचार्या मीरा: आपके मिलान का सार", load: "मीरा जी आपका मिलान पढ़ रही हैं…", more: "💬 मीरा जी से और पूछें", note: "यह सार AI ने ऊपर के मिलान से लिखा है। यह मार्गदर्शन है, गारंटी नहीं।",
        q: ["हमारे रिश्ते में किस बात का सबसे ज़्यादा ध्यान रखें?", "कम गुण वाले कूट का उपाय क्या है?", "शादी से पहले और क्या देखना चाहिए?"] },
      en: { t: "💞 Acharya Meera: your match in short", load: "Meera ji is reading your match…", more: "💬 Ask Meera ji more", note: "AI wrote this summary from the match above. It is guidance, not a guarantee.",
        q: ["What should we take most care of in our relationship?", "What is the remedy for the low-scoring kootas?", "What else should be checked before marriage?"] },
      bn: { t: "💞 আচার্যা মীরা: আপনাদের মিলানের সারকথা", load: "মীরাজি আপনাদের মিলান পড়ছেন…", more: "💬 মীরাজিকে আরও জিজ্ঞেস করুন", note: "উপরের মিলান থেকে এই সারকথা AI লিখেছে। এটি পথনির্দেশ, নিশ্চয়তা নয়।",
        q: ["আমাদের সম্পর্কে কোন বিষয়ে সবচেয়ে বেশি খেয়াল রাখব?", "কম গুণের কূটের প্রতিকার কী?", "বিয়ের আগে আর কী দেখা দরকার?"] } }[o.lang];
    var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
    var HOW = { full: "birth date, time and place of both (exact Moon nakshatra)", date: "birth dates; time or place missing for at least one person, so the Moon nakshatra is an estimate", name: "ONLY the first sound of both names (naam rashi) — birth details were not given" };
    var side = function (n, m) { return n + ": " + m.r + ", " + m.k; };
    var ctx = ["READING LANGUAGE: " + { hi: "Hindi in Devanagari, simple everyday words", en: "English", bn: "Bengali in Bengali script, simple everyday words" }[o.lang],
      "MATCH THE VISITOR JUST MADE ON THIS PAGE (ashtakoot, 36 guna)", "Matched from: " + HOW[o.level], "Boy — " + side(o.a.n, o.a), "Girl — " + side(o.b.n, o.b), "Total: " + o.total + " points out of a maximum of 36",
      "Kootas: " + o.K.map(function (k) { return k.k + " " + k.s + "/" + k.max + " (" + k.b + " + " + k.g + ")"; }).join("; "),
      "Doshas and cancellations: " + (o.notes.length ? o.notes.join(" | ") : "no Nadi, Bhakoot or Gana dosha"), "Mangal dosha: " + (o.mangal || "not checked — it needs the birth time and place of both")].join("\n");
    window.JT_PAGE_CTX = ctx;                                    // the site chat reads this, so Meera ji knows the match being asked about
    host.innerHTML = '<div data-t></div><div class="jt-ml"><div class="jt-ml-q">' + W.q.map(function (q) { return '<button type="button" data-mq="' + esc(q) + '">' + esc(q) + "</button>"; }).join("") +
      '</div><button type="button" class="jt-ml-m" data-mq="">' + W.more + "</button></div>";
    if (!document.getElementById("jtMlCss")) { var st = document.createElement("style"); st.id = "jtMlCss"; st.textContent = ".jt-ml{margin:0 0 18px}.jt-ml-q{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 10px}.jt-ml-q button{min-height:44px;padding:8px 14px;border:1.5px solid #D9C6A0;border-radius:14px;background:#fff;color:#7A1F1F;font:600 16px/1.35 Mukta,system-ui,sans-serif;text-align:left;cursor:pointer}.jt-ml-m{width:100%;max-width:420px;min-height:52px;border:0;border-radius:12px;background:#BE185D;color:#fff;font:700 18px/1.3 Mukta,system-ui,sans-serif;cursor:pointer}.jt-ml button:focus-visible{outline:3px solid #B8892B;outline-offset:2px}.jt-lv{margin:0 0 14px;padding:12px 14px;border:1.5px solid #E8C77A;border-radius:14px;background:#FFFBF2;color:#2B1810;line-height:1.55}.jt-lv b{color:#7A1F1F}.jt-lv p{margin:0 0 8px}.jt-lv p:last-child{margin:0}.jt-lv button{min-height:44px;margin:0 8px 6px 0;padding:6px 16px;border:1.5px solid #D9C6A0;border-radius:12px;background:#fff;color:#7A1F1F;font:700 17px Mukta,system-ui,sans-serif;cursor:pointer}.jt-lv button[aria-pressed=true]{background:#7A1F1F;border-color:#7A1F1F;color:#fff}.jtl-n{font-size:14px;color:#6B5444}"; document.head.appendChild(st); }
    host.onclick = function (e) {
      var b = e.target.closest("[data-mq]"); if (!b) return; var n = 0;
      try { if (window.gtag) window.gtag("event", "milan_meera", { how: b.dataset.mq ? "question" : "open", level: o.level }); } catch (x) { /* */ }
      (function go() { if (window.JT_ASK) { window.JT_AI_PERSONA = "meera"; window.JT_ASK(b.dataset.mq); } else if (n++ < 40) setTimeout(go, 150); })();
    };
    var t = host.querySelector("[data-t]");
    if (window.JTAIL) window.JTAIL.block(t, { mode: "milan", persona: "meera", lang: o.lang, ctx: ctx, title: W.t, load: W.load, note: W.note, type: true, q: "Write the short summary of this match." });
  }
  window.JTMilan = { resolve: resolve, summary: summary };
})();
