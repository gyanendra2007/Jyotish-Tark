/* Jyotish Tark: the baby name page (hi, en, bn). Letter, names and scores come from jt-p-naam(-en).js (JTPNaam.calc); here only the form,
   the free result (letter, how firm it is, names, shortlist, check of a name the family has in mind) and the way to the paid report.
   Field ids hold a digit on purpose: jt-site.js must not fill a parent's own birth details into the baby's form. */
(function () {
  "use strict";
  var G = document.documentElement.lang, EN = G === "en", BN = G === "bn", T = function (h, e, b) { return EN ? e : BN ? b : h; };
  var S = window.JTStore, C = window.JTCalc, $ = function (s) { return document.querySelector(s); }, f = $("#shForm"), out = $("#shRes"), esc = C.esc, R = null, O = null, liked = [];
  if (!f || !out) return;
  var bd = function (s) { return BN ? String(s).replace(/\d/g, function (d) { return "০১২৩৪৫৬৭৮৯"[d]; }) : String(s); };
  function clock(t) { var h = +t.slice(0, 2), x = (h % 12 || 12) + t.slice(2); return EN ? x + (h < 12 ? " AM" : " PM") : (h < 4 || h > 19 ? T("रात", "", "রাত") : h < 12 ? T("सुबह", "", "সকাল") : h < 16 ? T("दोपहर", "", "দুপুর") : T("शाम", "", "সন্ধ্যা")) + " " + x; }
  // Devanagari word in Bengali letters
  function bn(s) {
    var N = { "क": "ङ", "ख": "ङ", "ग": "ङ", "घ": "ङ", "च": "ञ", "छ": "ञ", "ज": "ञ", "झ": "ञ", "ट": "ण", "ठ": "ण", "ड": "ण", "ढ": "ण", "त": "न", "थ": "न", "द": "न", "ध": "न", "न": "न", "प": "म", "फ": "म", "ब": "म", "भ": "म", "म": "म" };
    s = s.normalize("NFD").replace(/ं(?=(.))/g, function (x, c) { return N[c] ? N[c] + "्" : x; }).replace(/ॐ/g, "ওঁ");
    return s.replace(/[\u0900-\u097F]/g, function (c, i) { if (c === "व") return "ব"; if (c === "।") return c; if (c === "य") return i === 0 || s[i - 1] === "्" || s[i - 1] === " " || s[i - 1] === "-" ? "য" : "য়"; return String.fromCharCode(c.charCodeAt(0) + 0x80); }).normalize("NFC");
  }
  var term = function (h) { if (!BN) return h; var x = h === "स्वाती" ? "স্বাতী" : window.JT_BNR ? window.JT_BNR(h) : h; return /[\u0900-\u0963]/.test(x) ? bn(x) : x; };
  var L = function (i, p) { var h = window.JTPNaam.PADA[i][p]; return EN ? C.PADA[i][p] + " (" + h + ")" : BN ? bn(h) : h; };
  var ORD = T("पहला,दूसरा,तीसरा,चौथा", "1st,2nd,3rd,4th", "প্রথম,দ্বিতীয়,তৃতীয়,চতুর্থ").split(",");
  var nm = function (x) { return EN ? x.e : BN ? { "आरव": "আরভ", "रूही": "রুহি", "रोशनी": "রোশনি" }[x.h] || bn(x.h) : x.h; }, mean = function (x) { return BN ? (window.JT_BABY_BN || {})[x.mn] || "" : x.mn; };

  // ---------- form ----------
  C.placeSearch($("#sh1Place"), $("#sh1PlaceList"));
  function bad(el, m) { var r = el.closest(".kn-r"), e = r.querySelector(".kn-e"); e.textContent = m; e.hidden = !m; if (m) el.setAttribute("aria-invalid", "true"); else el.removeAttribute("aria-invalid"); return m ? el : null; }
  function read() {
    var g = f.querySelector("[name=shG]:checked"), t = $("#sh1Time"), p = $("#sh1Place"), first = null, add = function (x) { if (x && !first) first = x; };
    add(bad(f.querySelector("[name=shG]"), g ? "" : T("चुनिए।", "Choose one.", "বেছে নিন।")));
    add(f.querySelector("[data-dmy]").jt.check(true));
    add(bad(t, t.value ? "" : T("जन्म समय लिखिए। अस्पताल के काग़ज़ में होता है।", "Write the time of birth. It is on the hospital paper.", "জন্মসময় লিখুন। হাসপাতালের কাগজে থাকে।")));
    add(bad(p, p.dataset.lat ? "" : T("शहर सूची में से चुनिए।", "Choose the city from the list.", "তালিকা থেকে শহর বেছে নিন।")));
    if (first) { first.focus(); return null; }
    return { dob: $("#sh1Dob").value, time: t.value, place: p.value.trim(), lat: +p.dataset.lat, lng: +p.dataset.lng, gender: g.value, surname: "" };
  }
  // the pada of a birth some minutes earlier or later
  function padaAt(o, dm) {
    var d = new Date(Date.parse(o.dob + "T" + o.time + ":00Z") + dm * 6e4).toISOString(), m = C.moonInfo(C.chart(Object.assign({}, o, { dob: d.slice(0, 10), time: d.slice(11, 16) })).P);
    return [m.nak - 1, m.pada - 1];
  }
  function firm(o, m) {
    var st = [5, 10, 20, 30];
    for (var i = 0; i < st.length; i++) for (var s = -1; s < 2; s += 2) { var a = padaAt(o, s * st[i]); if (a[0] !== m.nak - 1 || a[1] !== m.pada - 1) return { min: st[i], early: s < 0, l: L(a[0], a[1]) }; }
    return null;
  }

  // ---------- a name the family has in mind ----------
  var RO = [["chh", "छ"], ["ch", "च"], ["ksh", "क"], ["sh", "स"], ["kh", "ख"], ["gh", "घ"], ["jh", "झ"], ["th", "थठ"], ["dh", "धढ"], ["ph", "फ"], ["bh", "भ"], ["gy", "ग"], ["k", "क"], ["c", "क"], ["q", "क"], ["x", "क"], ["g", "ग"], ["j", "ज"], ["z", "ज"], ["t", "तट"], ["d", "दड"], ["n", "नण"], ["p", "प"], ["f", "फ"], ["b", "व"], ["v", "व"], ["w", "व"], ["m", "म"], ["y", "य"], ["r", "र"], ["l", "ल"], ["s", "स"], ["h", "ह"]];
  var norm = function (a) { return a.replace(/^ब/, "व").replace(/^श/, "स"); };
  function sounds(s) {   // possible [consonant-vowel] sounds of the first letter
    if (/[\u0980-\u09FF]/.test(s)) s = s.normalize("NFD").replace(/[\u0980-\u09FF]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 0x80); });
    if (/^[\u0900-\u097F]/.test(s)) return [norm(window.JTPNaam.ak(s.replace(/़/g, "")))];
    var w = s.toLowerCase().replace(/[^a-z]/g, ""), on = "", rest = w, i;
    for (i = 0; i < RO.length; i++) if (w.indexOf(RO[i][0]) === 0) { on = RO[i][1]; rest = w.slice(RO[i][0].length); break; }
    var v = /^(ai|ei|e(?!e))/.test(rest) ? "e" : /^(au|ou|o(?!o))/.test(rest) ? "o" : /^(ee|i)/.test(rest) ? "i" : /^(oo|u)/.test(rest) ? "u" : /^a/.test(rest) ? "a" : "x";
    if (/^[kghmdtv]ri/.test(w)) return [on + "-i", on + "-x"];   // Kriti (कृ) or Krishika (क्रि)
    return on ? on.split("").map(function (c) { return c + "-" + v; }) : v === "x" ? [] : ["-" + v];
  }
  function check(s) {
    var c = sounds(s), P = window.JTPNaam, ak = function (x) { return norm(P.ak(x)); }, all = [].concat.apply([], P.PADA).map(ak), n = R.m.nak - 1, ri = R.m.sign - 1, has = function (a) { return c.some(function (x) { return a.indexOf(x) >= 0; }); };
    if (!c.length) return null;
    var same = function (a) { return c.some(function (x) { return /-x$/.test(x) && a.some(function (y) { return y[0] === x[0]; }); }); }, ra = all.slice(ri * 9, ri * 9 + 9);
    var t = has([all[n * 4 + R.m.pada - 1]]) ? 1 : has(all.slice(n * 4, n * 4 + 4)) ? 2 : has(ra) || same(ra) ? 3 : 0, en = /[A-Za-z]/.test(s) ? P.num(s) : 0;
    return { t: t, n: en, rel: en ? P.rel(R.mul, en) + P.rel(R.bh, en) : -1 };
  }

  // ---------- result ----------
  function show() {
    var m = R.m, n = m.nak - 1, me = L(n, m.pada - 1), oth = [0, 1, 2, 3].filter(function (p) { return p !== m.pada - 1; }).map(function (p) { return L(n, p); });
    var rl = []; for (var i = 0; i < 9; i++) { var k = (m.sign - 1) * 9 + i, a = Math.floor(k / 4); if (a !== n) rl.push(L(a, k % 4)); }
    var pick = O.gender === "any" ? ["b", "g"].reduce(function (z, g) { return z.concat(R.L.filter(function (x) { return x.g === g; }).slice(0, 3)); }, []) : R.L.slice(0, 6), F = firm(O, m);
    var big = EN ? C.PADA[n][m.pada - 1] : me, d = O.dob.split("-"), row = function (a, b) { return "<div><dt>" + a + "</dt><dd>" + b + "</dd></div>"; };
    var MON = document.querySelector("#shForm [data-m]").options[+d[1]].text;
    out.innerHTML = '<div class="kn-top"><h2 tabindex="-1">' + T("नाम का अक्षर", "The name letter", "নামের অক্ষর") + '</h2><div class="kn-who"><p>' + bd(+d[2]) + " " + MON + " " + bd(d[0]) + ", " + bd(clock(O.time)) + ", " + esc(O.place.split(",")[0]) + '</p><button type="button" class="kn-lk" data-sh-edit>' + T("विवरण बदलें", "Change details", "তথ্য বদলান") + "</button></div></div>" +
      '<p class="sh-big">' + esc(big) + (EN ? "<small>" + window.JTPNaam.PADA[n][m.pada - 1] + "</small>" : "") + '</p>' +
      '<p class="gm-one">' + T(C.NAK[n] + " नक्षत्र, " + ORD[m.pada - 1] + " चरण। राशि " + C.RASHI[m.sign - 1] + "।", C.NAK[n] + " nakshatra, " + ORD[m.pada - 1] + " pada. Moon sign " + C.RASHI[m.sign - 1] + ".", term(C.NAK[n]) + " নক্ষত্র, " + ORD[m.pada - 1] + " চরণ। রাশি " + term(C.RASHI[m.sign - 1]) + "।") + "</p>" +
      '<dl class="sh-dl">' + row(T("इसी नक्षत्र के दूसरे अक्षर", "Other letters of this nakshatra", "এই নক্ষত্রের অন্য অক্ষর"), oth.join(", ")) + row(T("इसी राशि के अक्षर", "Letters of this sign", "এই রাশির অক্ষর"), rl.join(", ")) +
      row(T("जन्म समय का असर", "If the time is a little off", "জন্মসময়ের প্রভাব"), F ? T("समय " + F.min + " मिनट " + (F.early ? "पहले" : "बाद") + " का हो तो अक्षर “" + F.l + "” होगा। अस्पताल के काग़ज़ से समय मिला लें।", "If the birth was " + F.min + " minutes " + (F.early ? "earlier" : "later") + ", the letter would be “" + F.l + "”. Check the time on the hospital paper.", "সময় " + bd(F.min) + " মিনিট " + (F.early ? "আগে" : "পরে") + " হলে অক্ষর হবে “" + F.l + "”। হাসপাতালের কাগজ দেখে সময় মিলিয়ে নিন।") : T("समय 30 मिनट इधर-उधर हो, तब भी यही अक्षर रहेगा।", "Even if the time is 30 minutes off, the letter stays the same.", "সময় ৩০ মিনিট এদিক-ওদিক হলেও এই অক্ষরই থাকবে।")) + "</dl>" +
      '<section class="kn-s"><h2>' + T("इस अक्षर से कुछ नाम", "Some names to start with", "এই অক্ষরের কিছু নাম") + "</h2><p>" + T("जो पसंद आएँ उन्हें चुनिए, फिर परिवार को भेजिए।", "Pick the ones you like, then send them to the family.", "যেগুলি ভালো লাগে বেছে নিন, তারপর পরিবারকে পাঠান।") + '</p><ul class="gm-k sh-n">' + pick.map(function (x, i) {
        return "<li><span><b>" + esc(nm(x)) + "</b> " + (EN ? "" : '<span lang="en">' + esc(x.e) + "</span>") + "<small>" + esc(mean(x)) + (x.tier > 1 ? T(x.tier === 2 ? " · इसी नक्षत्र का अक्षर" : " · इसी राशि का अक्षर", x.tier === 2 ? " · letter of this nakshatra" : " · letter of this sign", x.tier === 2 ? " · এই নক্ষত্রের অক্ষর" : " · এই রাশির অক্ষর") : "") + '</small></span><button type="button" data-like="' + i + '" aria-pressed="false" aria-label="' + T(esc(nm(x)) + " चुनें", "Pick " + esc(nm(x)), esc(nm(x)) + " বেছে নিন") + '">' + T("चुनें", "Pick", "বাছুন") + "</button></li>";
      }).join("") + '</ul><div class="gm-go"><a class="kn-btn line" data-share target="_blank" rel="noopener">' + T("परिवार को WhatsApp पर भेजें", "Send to family on WhatsApp", "পরিবারকে WhatsApp-এ পাঠান") + "</a></div></section>" +
      '<section class="kn-s"><h2>' + T("मन में कोई नाम है?", "Have a name in mind?", "মনে কোনো নাম আছে?") + "</h2><p>" + T("लिखकर देखिए कि वह इस अक्षर, नक्षत्र या राशि से मिलता है या नहीं।", "Write it to see whether it goes with this letter, nakshatra or sign.", "লিখে দেখুন তা এই অক্ষর, নক্ষত্র বা রাশির সঙ্গে মেলে কি না।") + '</p><form class="kn-f sh-ck" id="shCk" novalidate><div class="kn-r"><label class="kn-l" for="shCkN">' + T("नाम, हिंदी या अंग्रेज़ी में", "Name, in English or Hindi", "নাম, বাংলা বা ইংরেজিতে") + '</label><div class="sh-ckr"><input id="shCkN" type="text" class="kn-i" maxlength="30" autocomplete="off" autocapitalize="words" spellcheck="false"><button type="submit" class="kn-btn line">' + T("जाँचें", "Check", "দেখুন") + '</button></div></div></form><div id="shCkO" aria-live="polite"></div></section>' +
      (window.JTPNaam.GM.indexOf(m.nak) >= 0 ? '<section class="kn-s"><h2>' + T("गण्डमूल नक्षत्र के बारे में", "About the Gandmool nakshatra", "গণ্ডমূল নক্ষত্র নিয়ে") + "</h2><p>" + T(C.NAK[n] + " को परंपरा में गण्डमूल कहते हैं। 27 में से 6 नक्षत्र ऐसे हैं, यानी यह आम बात है और डरने की ज़रूरत नहीं। कई परिवार जन्म के 27वें दिन एक छोटी शांति पूजा करवाते हैं।", C.NAK[n] + " is called a Gandmool nakshatra by tradition. 6 of the 27 are, so it is common and nothing to fear. Many families have a small shanti puja on the 27th day after birth.", term(C.NAK[n]) + " নক্ষত্রকে প্রথায় গণ্ডমূল বলে। ২৭টির মধ্যে ৬টি এমন, তাই এটি সাধারণ ব্যাপার, ভয়ের কিছু নেই। অনেক পরিবার জন্মের ২৭তম দিনে ছোট শান্তি পূজা করান।") + "</p></section>" : "");
    liked = []; out._p = pick; share();
    document.body.classList.add("rp-done"); $("#shBuy").hidden = false; $("#shFirst").hidden = true;
    window.scrollTo(0, Math.max(0, out.getBoundingClientRect().top + window.scrollY - 84)); out.querySelector("h2").focus({ preventScroll: true });
  }
  function share() {
    var P = out._p, X = liked.length ? liked.map(function (i) { return P[i]; }) : P, l = L(R.m.nak - 1, R.m.pada - 1), a = out.querySelector("[data-share]");
    a.href = "https://wa.me/?text=" + encodeURIComponent(T("शिशु के नाम का अक्षर: " + l + " (" + C.NAK[R.m.nak - 1] + " नक्षत्र)\n\n", "Letter for the baby’s name: " + l + " (" + C.NAK[R.m.nak - 1] + " nakshatra)\n\n", "শিশুর নামের অক্ষর: " + l + " (" + term(C.NAK[R.m.nak - 1]) + " নক্ষত্র)\n\n") +
      X.map(function (x) { return "• " + nm(x) + (EN ? "" : " (" + x.e + ")") + ": " + mean(x); }).join("\n") + T("\n\nआपको कौन-सा पसंद है?\n", "\n\nWhich one do you like?\n", "\n\nআপনার কোনটি ভালো লাগে?\n") + "https://jyotishtark.in/" + (EN ? "en/" : BN ? "bn/" : "") + "shishu-naam-report.html");
  }
  out.addEventListener("click", function (e) {
    var b = e.target.closest("[data-like]");
    if (b) { var i = +b.dataset.like, on = liked.indexOf(i) < 0; if (on) liked.push(i); else liked.splice(liked.indexOf(i), 1); b.setAttribute("aria-pressed", String(on)); b.textContent = on ? T("चुना", "Picked", "বাছা") : T("चुनें", "Pick", "বাছুন"); share(); S.ga("naam_like", { on: on }); return; }
    if (e.target.closest("[data-share]")) { S.ga("naam_share", { n: liked.length }); return; }
    if (e.target.closest("[data-sh-edit]")) { document.body.classList.remove("rp-done"); window.scrollTo(0, 0); }
  });
  out.addEventListener("submit", function (e) {
    e.preventDefault(); var i = $("#shCkN"), s = i.value.trim(), x = s && check(s), o = $("#shCkO"); if (!s) { i.focus(); return; }
    if (!x) { o.innerHTML = "<p>" + T("यह नाम पढ़ा नहीं जा सका। हिंदी या अंग्रेज़ी अक्षरों में लिखिए।", "This name could not be read. Write it in English or Hindi letters.", "এই নাম পড়া গেল না। বাংলা বা ইংরেজি অক্ষরে লিখুন।") + "</p>"; return; }
    var q = "“" + esc(s) + "” ", H = [T("राशि के अक्षरों से अलग है", "starts with another sound", "রাশির অক্ষরের থেকে আলাদা"), T("ठीक इसी चरण के अक्षर से है", "has the exact pada letter", "ঠিক এই চরণের অক্ষরের নাম"), T("इसी नक्षत्र के अक्षर से है", "has a letter of this nakshatra", "এই নক্ষত্রের অক্ষরের নাম"), T("इसी राशि के अक्षर से है", "has a letter of this sign", "এই রাশির অক্ষরের নাম")][x.t];
    var B = [T("यह भी चलता है। परंपरा में राशि का नाम पूजा और कुंडली के लिए अलग रखते हैं, और बुलाने का नाम परिवार अपनी पसंद से रखता है।", "This is fine too. By tradition the sign name is kept for puja and the kundali, and the everyday name is the family’s own choice.", "এটিও চলে। প্রথায় রাশির নাম পূজা ও কোষ্ঠীর জন্য আলাদা রাখা হয়, আর ডাকনাম পরিবার নিজের পছন্দে রাখে।"), T("परंपरा में यही पहली पसंद है।", "By tradition this is the first choice.", "প্রথায় এটিই প্রথম পছন্দ।"), T("परंपरा में यह भी अच्छा माना जाता है।", "By tradition this is good too.", "প্রথায় এটিও ভালো ধরা হয়।"), T("परंपरा में यह भी मान्य है।", "By tradition this is accepted.", "প্রথায় এটিও মান্য।")][x.t];
    o.innerHTML = '<p class="sh-v"><b>' + q + H + T("।", ".", "।") + "</b> " + B + "</p>" + (x.n ? '<p class="rp-sm">' + T("नामांक " + x.n + ", शिशु के मूलांक " + R.mul + " और भाग्यांक " + R.bh + " से मेल: " + (x.rel >= 3 ? "अच्छा" : x.rel === 2 ? "सामान्य" : "कम") + "।", "Name number " + x.n + ". Match with the baby’s birth number " + R.mul + " and life path " + R.bh + ": " + (x.rel >= 3 ? "good" : x.rel === 2 ? "average" : "low") + ".", bd("নামাঙ্ক " + x.n + ", শিশুর মূলাঙ্ক " + R.mul + " ও ভাগ্যাঙ্ক " + R.bh + "-এর সঙ্গে মিল: ") + (x.rel >= 3 ? "ভালো" : x.rel === 2 ? "সাধারণ" : "কম") + "।") + "</p>" : "");
    S.ga("naam_check", { t: x.t });
  });
  f.addEventListener("submit", function (e) {
    e.preventDefault(); var o = read(), er = $("#shErr"); if (!o) return; O = o; er.hidden = true;
    var b = f.querySelector("[type=submit]"), t = b.textContent; b.disabled = true; b.textContent = T("गणना हो रही है…", "Calculating…", "গণনা হচ্ছে…"); S.ga("naam_preview");
    var end = function () { b.disabled = false; b.textContent = t; }, no = function () { end(); er.textContent = T("पेज पूरा नहीं खुला। एक बार फिर कोशिश करें।", "The page did not load fully. Please try once more.", "পাতা পুরো খোলেনি। আরেকবার চেষ্টা করুন।"); er.hidden = false; };
    C.ready(function () { setTimeout(function () { try { R = window.JTPNaam.calc(o); end(); show(); } catch (x) { console.error(x); no(); } }, 30); }, no);
  });

  // details already written on the name letter page (jt-akshar.js), same tab only
  try { var pb = JSON.parse(sessionStorage.getItem("jt-baby") || "null"), pi = $("#sh1Place"); if (pb && pb.dob) { var hd = $("#sh1Dob"); hd.value = pb.dob; hd.dispatchEvent(new Event("change")); $("#sh1Time").value = pb.time; pi.value = pb.place; pi.dataset.lat = pb.lat; pi.dataset.lng = pb.lng; } } catch (x) { /* */ }

  // ---------- the paid report, in Hindi or English ----------
  $("#shBuy").addEventListener("submit", function (e) {
    e.preventDefault(); var p = $("#sh1Par"), lang = EN ? "en" : ($("[name=shLang]:checked") || {}).value || "hi"; if (bad(p, p.value.trim().length < 2 ? T("माता या पिता का नाम लिखिए।", "Write the name of the mother or father.", "মা বা বাবার নাম লিখুন।") : "")) { p.focus(); return; }
    var ex = { g: O.gender, sur: $("#sh1Sur").value.trim() }, o = Object.assign({}, O, { name: p.value.trim() }), title = lang === "en" ? "Baby Name Report" : "शिशु नाम रिपोर्ट", co = window.JTCheckout && window.JTCheckout.enabled() ? window.JTCheckout : null;
    S.ls.set("jt-st-naam", { o: o, extra: ex, t: Date.now() }); S.ga("naam_pay_click");
    if (!co) { location.href = S.wa(lang === "en" ? "Hello, I would like the Baby Name Report." : "नमस्ते, मुझे शिशु नाम रिपोर्ट चाहिए।"); return; }
    co.pay("naam", { name: o.name, dob: o.dob, time: o.time, place: o.place, lat: o.lat, lng: o.lng, gender: o.gender, marital: "", lang: lang, extra: ex }, { title: title, lang: lang, waNote: (lang === "en" ? "Baby: " : "शिशु: ") + { male: lang === "en" ? "boy" : "बेटा", female: lang === "en" ? "girl" : "बेटी", any: lang === "en" ? "both" : "दोनों के नाम" }[o.gender], onFree: function () {
      if (lang === "en" && !EN) { sessionStorage.setItem("jt-naam-free", "1"); location.href = "/en/shishu-naam-report.html"; } else window.JTPNaam.open(o, ex, ""); } });
  });
  try { if (EN && sessionStorage.getItem("jt-naam-free")) { sessionStorage.removeItem("jt-naam-free"); var z = S.ls.get("jt-st-naam"); if (z) C.ready(function () { window.JTPNaam.open(z.o, z.extra, ""); }); } } catch (x) { /* */ }
})();
