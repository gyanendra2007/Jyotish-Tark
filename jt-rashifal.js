/* Jyotish Tark: today's horoscope (hi, en, bn). The Moon's sign at sunrise in Lucknow (panchang-engine.js) counted from the reader's Moon sign
   gives the house; words are in jt-rashifal-data.js. ?rashi=mesh or the last chosen sign opens first. */
(function () {
  "use strict";
  var W = document.getElementById("rfAll"), P = window.JTP; if (!W || !P || !window.JT_RF) return;
  var $ = function (s) { return document.querySelector(s); }, G = document.documentElement.lang, EN = G === "en", BN = G === "bn", T = function (h, e, b) { return EN ? e : BN ? b : h; };
  var nb = function (x) { return BN ? String(x).replace(/\d/g, function (d) { return "০১২৩৪৫৬৭৮৯"[d]; }) : String(x); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var ga = function (n, d) { try { if (window.gtag) window.gtag("event", n, d || {}); } catch (e) { /* */ } };
  var SLUG = "mesh,vrishabh,mithun,kark,singh,kanya,tula,vrishchik,dhanu,makar,kumbh,meen".split(","), D = window.JT_RF[EN ? "en" : BN ? "bn" : "hi"];
  var R = T("मेष,वृषभ,मिथुन,कर्क,सिंह,कन्या,तुला,वृश्चिक,धनु,मकर,कुंभ,मीन", "Aries,Taurus,Gemini,Cancer,Leo,Virgo,Libra,Scorpio,Sagittarius,Capricorn,Aquarius,Pisces", "মেষ,বৃষ,মিথুন,কর্কট,সিংহ,কন্যা,তুলা,বৃশ্চিক,ধনু,মকর,কুম্ভ,মীন").split(",");
  var NAK = T("अश्विनी,भरणी,कृत्तिका,रोहिणी,मृगशिरा,आर्द्रा,पुनर्वसु,पुष्य,आश्लेषा,मघा,पूर्वाफाल्गुनी,उत्तराफाल्गुनी,हस्त,चित्रा,स्वाति,विशाखा,अनुराधा,ज्येष्ठा,मूल,पूर्वाषाढ़ा,उत्तराषाढ़ा,श्रवण,धनिष्ठा,शतभिषा,पूर्वाभाद्रपद,उत्तराभाद्रपद,रेवती", "Ashwini,Bharani,Krittika,Rohini,Mrigashira,Ardra,Punarvasu,Pushya,Ashlesha,Magha,Purva Phalguni,Uttara Phalguni,Hasta,Chitra,Swati,Vishakha,Anuradha,Jyeshtha,Mula,Purva Ashadha,Uttara Ashadha,Shravana,Dhanishta,Shatabhisha,Purva Bhadrapada,Uttara Bhadrapada,Revati", "অশ্বিনী,ভরণী,কৃত্তিকা,রোহিণী,মৃগশিরা,আর্দ্রা,পুনর্বসু,পুষ্যা,অশ্লেষা,মঘা,পূর্বফাল্গুনী,উত্তরফাল্গুনী,হস্তা,চিত্রা,স্বাতী,বিশাখা,অনুরাধা,জ্যেষ্ঠা,মূলা,পূর্বাষাঢ়া,উত্তরাষাঢ়া,শ্রবণা,ধনিষ্ঠা,শতভিষা,পূর্বভাদ্রপদ,উত্তরভাদ্রপদ,রেবতী").split(",");
  var WD = T("रविवार,सोमवार,मंगलवार,बुधवार,गुरुवार,शुक्रवार,शनिवार", "Sunday,Monday,Tuesday,Wednesday,Thursday,Friday,Saturday", "রবিবার,সোমবার,মঙ্গলবার,বুধবার,বৃহস্পতিবার,শুক্রবার,শনিবার").split(",");
  var MO = T("जनवरी,फ़रवरी,मार्च,अप्रैल,मई,जून,जुलाई,अगस्त,सितंबर,अक्टूबर,नवंबर,दिसंबर", "January,February,March,April,May,June,July,August,September,October,November,December", "জানুয়ারি,ফেব্রুয়ারি,মার্চ,এপ্রিল,মে,জুন,জুলাই,আগস্ট,সেপ্টেম্বর,অক্টোবর,নভেম্বর,ডিসেম্বর").split(",");
  var ORD = T("पहले,दूसरे,तीसरे,चौथे,पाँचवें,छठे,सातवें,आठवें,नौवें,दसवें,ग्यारहवें,बारहवें", "1st,2nd,3rd,4th,5th,6th,7th,8th,9th,10th,11th,12th", "প্রথম,দ্বিতীয়,তৃতীয়,চতুর্থ,পঞ্চম,ষষ্ঠ,সপ্তম,অষ্টম,নবম,দশম,একাদশ,দ্বাদশ").split(",");
  var SC = [86, 78, 92, 58, 76, 88, 90, 45, 89, 95, 97, 52];   // same grading of the houses as before; shown in words, not as a percentage
  var BASE = [9, 6, 5, 2, 1, 5, 6, 9, 3, 8, 8, 3], COL = [["लाल", "Red", "লাল", "#C62828"], ["सफ़ेद", "White", "সাদা", "#FFFFFF"], ["हरा", "Green", "সবুজ", "#2E7D32"], ["चाँदी जैसा सफ़ेद", "Silver white", "রুপালি সাদা", "#DDE1E6"], ["नारंगी", "Orange", "কমলা", "#EF8A17"], ["हल्का हरा", "Light green", "হালকা সবুজ", "#8BC9A0"], ["गुलाबी", "Pink", "গোলাপি", "#E58FB1"], ["मैरून", "Maroon", "মেরুন", "#7A1F1F"], ["केसरिया", "Saffron", "গেরুয়া", "#F2A900"], ["नीला", "Blue", "নীল", "#2F5FA8"], ["आसमानी", "Sky blue", "আকাশি", "#58B7D6"], ["पीला", "Yellow", "হলুদ", "#F5D547"]];
  var HD = [T("काम", "Work", "কাজ"), T("पैसा", "Money", "টাকা"), T("रिश्ते", "Relations", "সম্পর্ক"), T("अपना ख़याल", "Self-care", "নিজের যত্ন"), T("सरल उपाय", "Simple remedy", "সহজ উপায়")];
  var grade = function (h) { var s = SC[h]; return s >= 75 ? [T("अच्छा दिन", "Good day", "ভালো দিন"), "g"] : s >= 55 ? [T("सामान्य दिन", "Ordinary day", "সাধারণ দিন"), "m"] : [T("धीमे चलें", "Go slowly", "ধীরে চলুন"), "s"]; };
  function clock(hm) { var a = hm.split(":"), h = +a[0], t = nb((h % 12 || 12) + ":" + a[1]); return EN ? t + (h < 12 ? " am" : " pm") : (BN ? (h < 5 ? "রাত " : h < 12 ? "সকাল " : h < 16 ? "দুপুর " : h < 20 ? "সন্ধ্যা " : "রাত ") : h < 5 ? "रात " : h < 12 ? "सुबह " : h < 16 ? "दोपहर " : h < 20 ? "शाम " : "रात ") + t; }
  var pad = function (n) { return ("0" + n).slice(-2); }, iso = function (d) { return d.getUTCFullYear() + "-" + pad(d.getUTCMonth() + 1) + "-" + pad(d.getUTCDate()); };
  var today = function () { return new Date(Date.now() + 330 * 6e4).toISOString().slice(0, 10); };
  var key = today(), mine = -1, day = null, chg = "";
  try { var q = new URLSearchParams(location.search).get("rashi"), i = q ? SLUG.indexOf(q.replace("-rashi", "")) : -1; if (i >= 0) { mine = i; localStorage.setItem("jt_pinned_rashi", i); } else if (localStorage.getItem("jt_pinned_rashi") !== null) mine = +localStorage.getItem("jt_pinned_rashi"); } catch (e) { /* */ }
  if (!(mine >= 0 && mine < 12)) mine = -1;

  var house = function (r, m) { return (m - r + 12) % 12; };
  function full(r) {
    var h = house(r, day.moonSignIndex), d = D[h], dn = +key.slice(8), lucky = ((BASE[r] + dn + day.nakshatraIndex) % 9) + 1, c = COL[r];
    var later = ""; if (chg) { var h2 = (h + 1) % 12; later = '<p class="rf-l"><b>' + esc(T(clock(chg) + " के बाद: ", "After " + clock(chg) + ": ", clock(chg) + "-এর পরে: ")) + "</b>" + esc(D[h2][0]) + "</p>"; }
    return "<dl>" + HD.map(function (t, k) { return "<div><dt>" + t + "</dt><dd>" + esc(d[k + 1]) + "</dd></div>"; }).join("") + "</dl>" + later +
      '<p class="rf-x">' + T("शुभ अंक", "Lucky number", "শুভ সংখ্যা") + " <b>" + nb(lucky) + "</b> · " + T("शुभ रंग", "Lucky colour", "শুভ রং") + ' <i style="background:' + c[3] + ' !important"></i><b>' + T(c[0], c[1], c[2]) + "</b></p>" +
      '<p class="rf-w">' + T("चंद्र आपकी राशि से " + ORD[h] + " भाव में", "The Moon is in the " + ORD[h] + " house from your sign", "চন্দ্র আপনার রাশি থেকে " + ORD[h] + " ভাবে") + "</p>";
  }
  function plain(r) { var d = D[house(r, day.moonSignIndex)]; return R[r] + " " + T("राशिफल", "horoscope", "রাশিফল") + ", " + date(true) + "\n" + d[0] + "\n\n" + HD.map(function (t, k) { return t + ": " + d[k + 1]; }).join("\n"); }
  function date(short) { var d = new Date(key + "T00:00:00Z"); return (short ? "" : WD[d.getUTCDay()] + ", ") + nb(d.getUTCDate()) + " " + MO[d.getUTCMonth()] + (short ? "" : " " + nb(d.getUTCFullYear())); }

  function draw() {
    var a = key.split("-"); day = P.day(+a[0], +a[1], +a[2]);
    var m = /(\d\d):(\d\d) (AM|PM)(?! \()/.exec(day.p.moonSign.replace(/\(\d+ [^)]*\)/, "(")), nextDay = /\(\d+ /.test(day.p.moonSign); chg = m && !nextDay ? pad((+m[1] % 12) + (m[3] === "PM" ? 12 : 0)) + ":" + m[2] : "";
    var isT = key === today();
    $("#rfDate").textContent = date(); $("#rfToday").hidden = isT; $("#rfPick").value = key;
    $("#rfMoon").textContent = T("चंद्र " + R[day.moonSignIndex] + " राशि में, " + NAK[day.nakshatraIndex] + " नक्षत्र", "Moon in " + R[day.moonSignIndex] + ", " + NAK[day.nakshatraIndex] + " nakshatra", "চন্দ্র " + R[day.moonSignIndex] + " রাশিতে, " + NAK[day.nakshatraIndex] + " নক্ষত্র") + (chg ? T("। " + clock(chg) + " के बाद " + R[(day.moonSignIndex + 1) % 12] + " में", ". In " + R[(day.moonSignIndex + 1) % 12] + " after " + clock(chg), "। " + clock(chg) + "-এর পরে " + R[(day.moonSignIndex + 1) % 12] + " রাশিতে") : "");
    var ra = clock(day.w.rahu[0]), rb = clock(day.w.rahu[1]), xa = ra.split(" "), xb = rb.split(" ");
    $("#rfRahu").textContent = EN ? (xa[1] === xb[1] ? xa[0] : ra) + " to " + rb : ra + T(" से ", "", " থেকে ") + (xa[0] === xb[0] ? xb[1] : rb);
    $("#rfFest").parentNode.hidden = !day.hasFestival; $("#rfFest").textContent = day.hasFestival ? day.festivals.join(", ") : "";
    document.querySelectorAll("#rfSigns button").forEach(function (b, k) { b.setAttribute("aria-pressed", String(k === mine)); });
    var me = $("#rfMe"); me.hidden = mine < 0;
    if (mine >= 0) {
      var h = house(mine, day.moonSignIndex), g = grade(h);
      $("#rfMeH").textContent = T(R[mine] + (isT ? " राशि, आज" : " राशि, " + date(true)), R[mine] + (isT ? " today" : ", " + date(true)), R[mine] + (isT ? " রাশি, আজ" : " রাশি, " + date(true)));
      $("#rfMeB").innerHTML = '<p class="rf-1"><em class="rf-' + g[1] + '">' + g[0] + "</em>" + esc(D[h][0]) + "</p>" + full(mine);
      document.querySelectorAll("#rfMe a[data-r]").forEach(function (l) { var u = l.getAttribute("data-r"); l.href = (BN ? "bn/" : "") + SLUG[mine] + "-rashi.html" + u; });
      $("#rfMore").textContent = T(R[mine] + " राशि की पूरी जानकारी", "All about " + R[mine] + (EN ? " (in Hindi)" : ""), R[mine] + " রাশির সব কথা");
    }
    W.innerHTML = R.map(function (n, r) { var h = house(r, day.moonSignIndex), g = grade(h); return '<details data-r="' + r + '"><summary><span><b>' + n + '</b><small>' + esc(D[h][0]) + '</small></span><em class="rf-' + g[1] + '">' + g[0] + "</em></summary>" + full(r) + "</details>"; }).join("");
    if (!BN) document.title = T("आज का राशिफल (Aaj Ka Rashifal) " + date(true) + " " + key.slice(0, 4) + " — सभी 12 राशियाँ | Jyotish Tark", "Today’s Horoscope (Aaj Ka Rashifal) " + date(true) + " " + key.slice(0, 4) + " — all 12 signs | Jyotish Tark");
  }
  function choose(r, go) { mine = r; try { localStorage.setItem("jt_pinned_rashi", r); } catch (e) { /* */ } draw(); ga("rashifal_choose", { rashi: SLUG[r] }); if (go) $("#rfMe").scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); }
  $("#rfSigns").addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) choose([].indexOf.call(document.querySelectorAll("#rfSigns button"), b), true); });
  function go(k) { if (k < "2020-01-01" || k > "2035-12-31") return; key = k; draw(); }
  var step = function (n) { var d = new Date(key + "T00:00:00Z"); d.setUTCDate(d.getUTCDate() + n); go(iso(d)); };
  $("#rfPrev").addEventListener("click", function () { step(-1); }); $("#rfNext").addEventListener("click", function () { step(1); }); $("#rfToday").addEventListener("click", function () { go(today()); });
  $("#rfPick").addEventListener("change", function () { if (this.value) go(this.value); });

  // ---------- listen, send, picture for WhatsApp status ----------
  var say = $("#rfSay"); if (!("speechSynthesis" in window)) say.hidden = true;
  say.addEventListener("click", function () {
    var s = window.speechSynthesis, on = say.getAttribute("aria-pressed") === "true"; s.cancel(); say.setAttribute("aria-pressed", String(!on)); if (on) return;
    var u = new SpeechSynthesisUtterance(plain(mine)); u.lang = EN ? "en-IN" : BN ? "bn-IN" : "hi-IN"; u.rate = 0.95; u.onend = u.onerror = function () { say.setAttribute("aria-pressed", "false"); }; s.speak(u); ga("rashifal_listen", { rashi: SLUG[mine] });
  });
  $("#rfSend").addEventListener("click", function () { ga("rashifal_share", { how: "text" }); window.open("https://wa.me/?text=" + encodeURIComponent(plain(mine) + "\n\nhttps://jyotishtark.in/" + (EN ? "en/" : BN ? "bn/" : "") + "rashifal.html?rashi=" + SLUG[mine]), "_blank", "noopener"); });
  $("#rfPic").addEventListener("click", function () {
    var c = document.createElement("canvas"), x = c.getContext("2d"), d = D[house(mine, day.moonSignIndex)], y = 300, F = BN ? "'Hind Siliguri',Mukta,sans-serif" : "Mukta,sans-serif", S = BN ? "'Tiro Bangla',serif" : "'Tiro Devanagari Hindi',Georgia,serif"; c.width = 1080; c.height = 1920;
    var wrap = function (t, f, col, lh, w) { x.font = f; x.fillStyle = col; var l = ""; t.split(" ").forEach(function (z) { if (l && x.measureText(l + " " + z).width > w) { x.fillText(l, 90, y); y += lh; l = z; } else l = l ? l + " " + z : z; }); x.fillText(l, 90, y); y += lh; };
    x.fillStyle = "#FBF6EC"; x.fillRect(0, 0, 1080, 1920); x.strokeStyle = "#B8892B"; x.lineWidth = 4; x.strokeRect(40, 40, 1000, 1840);
    wrap(date(), "500 40px " + F, "#6B5444", 100, 900); wrap(R[mine] + " " + T("राशि", "", "রাশি"), "400 104px " + S, "#7A1F1F", 120, 900); wrap(d[0], "600 58px " + F, "#2B1810", 72, 900); y += 40;
    HD.forEach(function (t, k) { wrap(t, "600 40px " + F, "#7A1F1F", 54, 900); wrap(d[k + 1], "400 48px " + F, "#2B1810", 68, 900); y += 28; });
    x.font = "600 38px " + F; x.fillStyle = "#7A1F1F"; x.fillText("jyotishtark.in", 90, 1810);
    c.toBlob(function (b) {
      var n = "rashifal-" + SLUG[mine] + "-" + key + ".png", f = null; try { f = new File([b], n, { type: "image/png" }); } catch (e) { /* */ }
      ga("rashifal_share", { how: "picture" });
      if (f && navigator.canShare && navigator.canShare({ files: [f] })) { navigator.share({ files: [f] }).catch(function () { /* closed */ }); return; }
      var a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = n; a.click();
    }, "image/png");
  });
  draw(); setInterval(function () { var t = today(); if (t !== draw.t) { if (draw.t && key === draw.t) go(t); draw.t = t; } }, 60000); draw.t = today();
})();
