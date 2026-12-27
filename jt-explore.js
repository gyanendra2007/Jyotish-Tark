/* Jyotish Tark: tap-to-read kundali and the life timeline (free kundali pages, hi + en + bn).
   No calculation of its own: signs, houses and dasha dates come from the page that calls JTExplore.chart / JTExplore.life.
   Planet-in-house texts: jt-explore-<lang>.js (tools/explore/build.py). Houses are whole signs from the lagna. */
(function () {
  "use strict";
  if (window.JTExplore) return;
  var L = document.documentElement.lang, LG = /^bn/.test(L) ? "bn" : /^en/.test(L) ? "en" : "hi", I = { hi: 0, en: 1, bn: 2 }[LG];
  var T = function (h, e, b) { return [h, e, b][I]; }, V = 1;
  var BASE = (document.currentScript && document.currentScript.src || "").replace(/jt-explore\.js.*$/, "");
  var ga = function (n, p) { try { if (window.gtag) window.gtag("event", n, p || {}); } catch (e) { /* */ } };
  var num = function (n) { return I === 2 ? String(n).replace(/\d/g, function (d) { return "০১২৩৪৫৬৭৮৯"[d]; }) : String(n); };
  var PL = ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn", "Rahu", "Ketu"];
  var SLUG = { Sun: "surya", Moon: "chandra", Mars: "mangal", Mercury: "budh", Jupiter: "guru", Venus: "shukra", Saturn: "shani", Rahu: "rahu", Ketu: "ketu" };
  var BH = "pratham dwitiya tritiya chaturth pancham shashth saptam ashtam navam dasham ekadash dwadash".split(" ");
  var GR = T("सूर्य,चंद्र,मंगल,बुध,गुरु,शुक्र,शनि,राहु,केतु", "Sun,Moon,Mars,Mercury,Jupiter,Venus,Saturn,Rahu,Ketu", "সূর্য,চন্দ্র,মঙ্গল,বুধ,বৃহস্পতি,শুক্র,শনি,রাহু,কেতু").split(",");
  var gr = function (k) { return GR[PL.indexOf(k)]; };
  var bnOf = function (k) { var n = gr(k); return n + (/[িুূ]$/.test(n) ? "র" : "ের"); };
  var RA = T("मेष,वृषभ,मिथुन,कर्क,सिंह,कन्या,तुला,वृश्चिक,धनु,मकर,कुंभ,मीन", "Aries,Taurus,Gemini,Cancer,Leo,Virgo,Libra,Scorpio,Sagittarius,Capricorn,Aquarius,Pisces", "মেষ,বৃষ,মিথুন,কর্কট,সিংহ,কন্যা,তুলা,বৃশ্চিক,ধনু,মকর,কুম্ভ,মীন").split(",");
  var MON = T("जनवरी,फ़रवरी,मार्च,अप्रैल,मई,जून,जुलाई,अगस्त,सितंबर,अक्टूबर,नवंबर,दिसंबर", "January,February,March,April,May,June,July,August,September,October,November,December", "জানুয়ারি,ফেব্রুয়ারি,মার্চ,এপ্রিল,মে,জুন,জুলাই,আগস্ট,সেপ্টেম্বর,অক্টোবর,নভেম্বর,ডিসেম্বর").split(",");
  var LORD = ["Mars", "Venus", "Mercury", "Moon", "Sun", "Mercury", "Venus", "Mars", "Jupiter", "Saturn", "Saturn", "Jupiter"];
  var EX = { Sun: 1, Moon: 2, Mars: 10, Mercury: 6, Jupiter: 4, Venus: 12, Saturn: 7 }, ASP = { Mars: [4, 7, 8], Jupiter: [5, 7, 9], Saturn: [3, 7, 10], Rahu: [5, 7, 9], Ketu: [5, 7, 9] };
  // "seventh house" as a name, "in the seventh house", "of the seventh house"
  var HN = T("पहला,दूसरा,तीसरा,चौथा,पाँचवाँ,छठा,सातवाँ,आठवाँ,नौवाँ,दसवाँ,ग्यारहवाँ,बारहवाँ", "1st,2nd,3rd,4th,5th,6th,7th,8th,9th,10th,11th,12th", "প্রথম,দ্বিতীয়,তৃতীয়,চতুর্থ,পঞ্চম,ষষ্ঠ,সপ্তম,অষ্টম,নবম,দশম,একাদশ,দ্বাদশ").split(",");
  var HO = I ? HN : "पहले,दूसरे,तीसरे,चौथे,पाँचवें,छठे,सातवें,आठवें,नौवें,दसवें,ग्यारहवें,बारहवें".split(",");
  var AND = T(" और ", " and ", " ও "), join = function (a) { return a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + AND + a[a.length - 1]; };
  // name · what it covers · short theme for the timeline · the same for years before 18
  var H = [null].concat(T([
    ["आप ख़ुद", "आपका शरीर, स्वभाव और जीवन की शुरुआत", "ख़ुद पर ध्यान और नई शुरुआत", "स्वभाव और आत्मविश्वास"],
    ["धन और परिवार", "बचत, परिवार, वाणी और खान-पान", "पैसा, बचत और परिवार", "परिवार और बोलचाल"],
    ["साहस", "हिम्मत, भाई-बहन, लेखन और छोटी यात्राएँ", "अपनी मेहनत, भाई-बहन और छोटी यात्राएँ", "हिम्मत, भाई-बहन और दोस्त"],
    ["घर और माँ", "माँ, मकान, वाहन और मन का सुख", "घर, माँ और संपत्ति", "घर और माँ"],
    ["विद्या और संतान", "पढ़ाई, बुद्धि, संतान और प्रेम", "पढ़ाई, प्रेम और संतान", "पढ़ाई और रचनात्मक काम"],
    ["मुक़ाबला और सेवा", "नौकरी, प्रतियोगिता, क़र्ज़ और रोज़ का काम", "नौकरी, प्रतियोगिता और क़र्ज़", "प्रतियोगिता और अनुशासन"],
    ["विवाह और साझेदारी", "जीवनसाथी, साझेदार और लोगों से संबंध", "विवाह और साझेदारी", "दोस्ती और मेलजोल"],
    ["बदलाव और गहराई", "अचानक बदलाव, विरासत, शोध और छिपी बातें", "बदलाव, शोध और विरासत", "बदलाव और नई चीज़ों की समझ"],
    ["भाग्य और धर्म", "भाग्य, पिता, गुरु, ऊँची पढ़ाई और लंबी यात्राएँ", "भाग्य, पिता, गुरु और लंबी यात्राएँ", "पिता, शिक्षक और सीखना"],
    ["काम और नाम", "करियर, पद और समाज में पहचान", "करियर और पहचान", "ज़िम्मेदारी और पहचान"],
    ["लाभ और मित्र", "आमदनी, मित्र, बड़े भाई-बहन और इच्छाएँ", "आमदनी, मित्र और इच्छाएँ", "मित्र और इच्छाएँ"],
    ["ख़र्च और दूर देश", "ख़र्च, विदेश, एकांत और ध्यान", "ख़र्च, विदेश और एकांत", "कल्पना और एकांत"]
  ], [
    ["You", "your body, nature and the start of life", "yourself and new beginnings", "nature and confidence"],
    ["Money and family", "savings, family, speech and food", "money, savings and family", "family and speech"],
    ["Courage", "courage, brothers and sisters, writing and short journeys", "your own effort, siblings and short journeys", "courage, siblings and friends"],
    ["Home and mother", "mother, house, vehicles and peace of mind", "home, mother and property", "home and mother"],
    ["Learning and children", "studies, intellect, children and love", "studies, love and children", "studies and creative work"],
    ["Competition and service", "job, competition, loans and daily work", "job, competition and loans", "competition and discipline"],
    ["Marriage and partnership", "spouse, partners and dealings with people", "marriage and partnership", "friendship and getting along"],
    ["Change and depth", "sudden change, inheritance, research and hidden things", "change, research and inheritance", "change and understanding new things"],
    ["Fortune and dharma", "fortune, father, teachers, higher studies and long journeys", "fortune, father, teachers and long journeys", "father, teachers and learning"],
    ["Work and name", "career, position and standing in society", "career and recognition", "responsibility and recognition"],
    ["Gains and friends", "income, friends, elder siblings and wishes", "income, friends and wishes", "friends and wishes"],
    ["Spending and far lands", "spending, foreign lands, solitude and meditation", "spending, foreign lands and solitude", "imagination and solitude"]
  ], [
    ["আপনি নিজে", "আপনার শরীর, স্বভাব ও জীবনের শুরু", "নিজের দিকে মন ও নতুন শুরু", "স্বভাব ও আত্মবিশ্বাস"],
    ["টাকা ও পরিবার", "সঞ্চয়, পরিবার, কথা ও খাওয়াদাওয়া", "টাকা, সঞ্চয় ও পরিবার", "পরিবার ও কথাবার্তা"],
    ["সাহস", "সাহস, ভাইবোন, লেখালিখি ও ছোট যাত্রা", "নিজের পরিশ্রম, ভাইবোন ও ছোট যাত্রা", "সাহস, ভাইবোন ও বন্ধু"],
    ["ঘর ও মা", "মা, বাড়ি, গাড়ি ও মনের সুখ", "ঘর, মা ও সম্পত্তি", "ঘর ও মা"],
    ["বিদ্যা ও সন্তান", "পড়াশোনা, বুদ্ধি, সন্তান ও প্রেম", "পড়াশোনা, প্রেম ও সন্তান", "পড়াশোনা ও সৃজনশীল কাজ"],
    ["প্রতিযোগিতা ও সেবা", "চাকরি, প্রতিযোগিতা, ঋণ ও রোজকার কাজ", "চাকরি, প্রতিযোগিতা ও ঋণ", "প্রতিযোগিতা ও নিয়ম"],
    ["বিয়ে ও অংশীদারি", "জীবনসঙ্গী, অংশীদার ও মানুষের সঙ্গে সম্পর্ক", "বিয়ে ও অংশীদারি", "বন্ধুত্ব ও মেলামেশা"],
    ["বদল ও গভীরতা", "হঠাৎ বদল, উত্তরাধিকার, গবেষণা ও লুকোনো বিষয়", "বদল, গবেষণা ও উত্তরাধিকার", "বদল ও নতুন জিনিস বোঝা"],
    ["ভাগ্য ও ধর্ম", "ভাগ্য, বাবা, গুরু, উচ্চশিক্ষা ও দীর্ঘ যাত্রা", "ভাগ্য, বাবা, গুরু ও দীর্ঘ যাত্রা", "বাবা, শিক্ষক ও শেখা"],
    ["কাজ ও নাম", "কেরিয়ার, পদ ও সমাজে পরিচয়", "কেরিয়ার ও পরিচয়", "দায়িত্ব ও পরিচয়"],
    ["লাভ ও বন্ধু", "আয়, বন্ধু, বড় ভাইবোন ও ইচ্ছা", "আয়, বন্ধু ও ইচ্ছা", "বন্ধু ও ইচ্ছা"],
    ["খরচ ও দূর দেশ", "খরচ, বিদেশ, একান্ত ও ধ্যান", "খরচ, বিদেশ ও একান্ত", "কল্পনা ও একান্ত"]
  ]));
  var css = "#main p.jx-see,.jx-see{box-sizing:border-box;width:100%;grid-column:1/-1;margin:0 0 16px;padding:12px 14px;border:1.5px solid #B8892B;border-radius:8px;background:#FFFFFF;color:#2B1810;font-size:17px;line-height:1.55}" +
    ".jx{margin-top:16px;text-align:left}#main .jx h3{margin:0;font:400 24px/1.35 var(--jt-serif);color:#2B1810}#main .jx h4{margin:18px 0 0;font:600 18px/1.45 var(--jt-sans)!important;color:#2B1810}" +
    "#main .kn .jx p,#main .jx p{margin:6px 0 0;font-size:17px;line-height:1.65;color:#4A3628}#main .kn .jx p.s,#main .jx p.s{font-size:15px;line-height:1.55;color:#6B5444}.jx-h{fill:transparent;cursor:pointer;outline:none}.jx-h:hover{fill:rgba(184,137,43,.12)}.jx-h.on{fill:rgba(184,137,43,.24);stroke:#7A1F1F;stroke-width:3;stroke-linejoin:round}.jx-h:focus-visible{stroke:#C2410C;stroke-width:4}" +
    "#main .jx-g{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}#main .jx-g button,#main .jx-n button{box-sizing:border-box;min-height:44px;padding:8px 14px;border:1px solid #D9C7A3;border-radius:8px;background:#FFFFFF;color:#7A1F1F;font:600 16px/1.4 var(--jt-sans);cursor:pointer}#main .jx-g button[aria-pressed=true]{background:#7A1F1F;border-color:#7A1F1F;color:#FFFFFF}" +
    ".jx-p{margin-top:14px;padding:16px 0 20px;border-top:1px solid #E8DCC4;border-bottom:1px solid #E8DCC4}#main .kn .jx p.jx-c,#main .jx p.jx-c{margin-top:16px}#main .jx-n{display:flex;gap:8px;margin-top:18px}#main .jx-n button{flex:1;padding:8px 6px}#main .jx-n button:disabled{opacity:.45;cursor:default}" +
    ".jx-b{display:flex;height:40px;margin:22px 14px 0;border-radius:6px;overflow:hidden}.jx-b span{box-sizing:border-box;min-width:0;padding:0 1px;overflow:hidden;white-space:nowrap;text-align:center;font:600 13px/40px var(--jt-sans);color:#4A3628;background:#F3E9D6;border-right:1px solid #FBF6EC;cursor:pointer}.jx-b span:nth-child(even){background:#E8DCC4}.jx-b span.on{background:#7A1F1F;color:#FFFFFF}.jx-b span i{font-style:normal}" +
    "#main .jx input[type=range]{display:block;box-sizing:border-box;width:100%;height:44px;margin:0;padding:0;border:0;background:none;-webkit-appearance:none;appearance:none;cursor:pointer;touch-action:pan-y}.jx input[type=range]::-webkit-slider-runnable-track{height:4px;border-radius:2px;background:#B8892B}.jx input[type=range]::-moz-range-track{height:4px;border-radius:2px;background:#B8892B}.jx input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:28px;height:28px;margin-top:-12px;border:3px solid #FFFFFF;border-radius:50%;background:#7A1F1F;box-shadow:0 0 0 1px #7A1F1F}.jx input[type=range]::-moz-range-thumb{box-sizing:border-box;width:28px;height:28px;border:3px solid #FFFFFF;border-radius:50%;background:#7A1F1F;box-shadow:0 0 0 1px #7A1F1F}" +
    ".jx-n+p{margin-top:14px!important}#main .kn .jx p.jx-a,#main .jx p.jx-a{margin-top:16px;font:400 26px/1.35 var(--jt-serif);color:#2B1810}.jx-x{display:flex;justify-content:space-between;margin:0 14px;font-size:14px;color:#6B5444}@media print{.jx{display:none!important}.jx-h{display:none}}";
  function style() { if (document.getElementById("jxCss")) return; var s = document.createElement("style"); s.id = "jxCss"; s.textContent = css; document.head.appendChild(s); }
  var wait = null;
  function texts(fn) {
    if (window.JTExploreText) return fn();
    if (!wait) { wait = []; var s = document.createElement("script"); s.src = BASE + "jt-explore-" + LG + ".js?v=" + V; s.onload = s.onerror = function () { var w = wait; wait = null; w.forEach(function (f) { f(); }); }; document.head.appendChild(s); }
    wait.push(fn);
  }
  // o: { asc: 1-12, p: { Sun: { s: sign 1-12, r: retrograde } … } }
  function facts(o) {
    var house = function (k) { return (o.p[k].s - o.asc + 12) % 12 + 1; }, sign = function (h) { return (o.asc + h - 2) % 12 + 1; };
    return { house: house, sign: sign, lord: function (h) { return LORD[sign(h) - 1]; },
      own: function (k) { var a = [], h; for (h = 1; h <= 12; h++) if (LORD[sign(h) - 1] === k) a.push(h); return a; },
      sees: function (k) { return (ASP[k] || [7]).map(function (n) { return (house(k) + n - 2) % 12 + 1; }).sort(function (a, b) { return a - b; }); } };
  }
  var hin = function (h) { return T(HO[h - 1] + " घर", "the " + HN[h - 1] + " house", HN[h - 1] + " ঘর"); };
  var hlist = function (a) { return T(join(a.map(function (h) { return HO[h - 1]; })) + " घर", "the " + join(a.map(function (h) { return HN[h - 1]; })) + (a.length > 1 ? " houses" : " house"), join(a.map(function (h) { return HN[h - 1]; })) + " ঘর"); };
  function state(o, k) {
    var s = o.p[k].s, a = [];
    if (EX[k]) { if (s === EX[k]) a.push(T("उच्च, यानी सबसे बलवान राशि में", "exalted, its strongest sign", "উচ্চ, অর্থাৎ সবচেয়ে বলবান রাশিতে")); else if (s === (EX[k] + 5) % 12 + 1) a.push(T("नीच, यानी कमज़ोर राशि में", "debilitated, its weak sign", "নীচ, অর্থাৎ দুর্বল রাশিতে")); else if (LORD[s - 1] === k) a.push(T("अपनी राशि में, इसलिए मज़बूत", "in its own sign, so strong", "নিজের রাশিতে, তাই মজবুত")); }
    if (o.p[k].r && k !== "Rahu" && k !== "Ketu") a.push(T("वक्री", "retrograde", "বক্রী"));
    return a.join("; ");
  }
  var P = function (t, c) { return "<p" + (c ? ' class="' + c + '"' : "") + ">" + t + "</p>"; };
  function says(o, f, k) {
    var h = f.house(k), t = (window.JTExploreText || {})[k], st = state(o, k);
    return "<h4>" + T(gr(k) + ", " + RA[o.p[k].s - 1] + " राशि में", gr(k) + " in " + RA[o.p[k].s - 1], gr(k) + ", " + RA[o.p[k].s - 1] + " রাশিতে") + "</h4>" + (st ? P(st.charAt(0).toUpperCase() + st.slice(1) + T("।", ".", "।"), "s") : "") + (t ? P(t[h - 1]) : "") +
      P('<a href="' + T("", "en/", "bn/") + SLUG[k] + "-" + BH[h - 1] + '-bhav.html">' + T(gr(k) + " " + hin(h) + " में: पूरा पढ़ें", gr(k) + " in " + hin(h) + ": read more", hin(h) + "ে " + gr(k) + ": পুরোটা পড়ুন") + "</a>");
  }
  function housePanel(o, f, h) {
    var inn = PL.filter(function (k) { return f.house(k) === h; }), L = f.lord(h), at = f.house(L), see = PL.filter(function (k) { return f.house(k) !== h && f.sees(k).indexOf(h) >= 0; });
    var s = "<h3>" + T(HN[h - 1] + " घर: " + H[h][0], HN[h - 1] + " house: " + H[h][0], HN[h - 1] + " ঘর: " + H[h][0]) + "</h3>" + P(T("इस घर से देखते हैं: ", "This house shows ", "এই ঘর থেকে দেখা হয়: ") + H[h][1] + T("।", ".", "।"));
    s += P(T("आपकी कुंडली में यहाँ " + RA[f.sign(h) - 1] + " राशि है। इसका स्वामी " + gr(L) + " ", "In your chart " + RA[f.sign(h) - 1] + " falls here. Its lord, " + (/Sun|Moon/.test(L) ? "the " : "") + gr(L) + ", ", "আপনার কুণ্ডলীতে এখানে " + RA[f.sign(h) - 1] + " রাশি। এর অধিপতি " + gr(L) + " ") +
      (at === h ? T("इसी घर में बैठा है, जो इस घर के लिए मज़बूत बात है।", "sits in this very house, which makes the house strong.", "এই ঘরেই আছেন, যা এই ঘরের জন্য মজবুত দিক।") :
        T(hin(at) + " में बैठा है, इसलिए इस घर की बातें " + H[at][0] + " से जुड़ती हैं।", "sits in " + hin(at) + ", so the matters of this house are tied to " + H[at][0].toLowerCase().replace(/^you$/, "yourself") + ".", HN[at - 1] + " ঘরে আছেন, তাই এই ঘরের বিষয়গুলি এর সঙ্গে জুড়ে যায়: " + H[at][0] + "।")));
    s += inn.length ? inn.map(function (k) { return says(o, f, k); }).join("") : P(T("यहाँ कोई ग्रह नहीं है। यह सामान्य बात है और कोई कमी नहीं, ऐसे में स्वामी ग्रह को देखा जाता है।", "No planet sits here. That is normal and nothing is missing; in that case the lord is read.", "এখানে কোনো গ্রহ নেই। এটা স্বাভাবিক, কোনো ঘাটতি নয়; তখন অধিপতি গ্রহকে দেখা হয়।"));
    if (see.length) s += P(T("इस घर पर दृष्टि: ", "Planets that look at this house: ", "এই ঘরে দৃষ্টি: ") + join(see.map(gr)) + T("।", ".", "।"), "s");
    return s;
  }
  function planetPanel(o, f, k) {
    var h = f.house(k), own = f.own(k), node = k === "Rahu" || k === "Ketu", d = f.lord(h);
    return "<h3>" + T(gr(k) + " " + hin(h) + " में", gr(k) + " in " + hin(h), HN[h - 1] + " ঘরে " + gr(k)) + "</h3>" + P(T(HO[h - 1] + " घर से देखते हैं: ", "The " + HN[h - 1] + " house shows ", HN[h - 1] + " ঘর থেকে দেখা হয়: ") + H[h][1] + T("।", ".", "।")) + says(o, f, k) +
      P(node ? T(gr(k) + " किसी राशि का स्वामी नहीं है, इसलिए यह अपने घर के स्वामी " + gr(d) + " की बातें भी आगे लाता है।", gr(k) + " rules no sign, so it also brings forward the matters of " + gr(d) + ", the lord of its house.", gr(k) + " কোনো রাশির অধিপতি নয়, তাই যে ঘরে আছে তার অধিপতি " + bnOf(d) + " বিষয়ও সামনে আনে।") :
        T("आपकी कुंडली में यह " + hlist(own) + " का स्वामी है: " + own.map(function (x) { return H[x][0]; }).join(", ") + "।", "In your chart it rules " + hlist(own) + ": " + own.map(function (x) { return H[x][0].toLowerCase(); }).join("; ") + ".", "আপনার কুণ্ডলীতে এটি " + hlist(own) + "ের অধিপতি: " + own.map(function (x) { return H[x][0]; }).join(", ") + "।")) +
      P(T("यहाँ से इसकी दृष्टि " + hlist(f.sees(k)) + " पर है।", "From here it looks at " + hlist(f.sees(k)) + ".", "এখান থেকে এর দৃষ্টি: " + hlist(f.sees(k)) + "।"), "s");
  }
  // the twelve houses of the North Indian chart, in parts of the square
  var Q = [0, "2,0 1,1 2,2 3,1", "0,0 2,0 1,1", "0,0 1,1 0,2", "0,2 1,1 2,2 1,3", "0,2 1,3 0,4", "0,4 1,3 2,4", "2,4 1,3 2,2 3,3", "2,4 3,3 4,4", "4,4 3,3 4,2", "4,2 3,3 2,2 3,1", "4,2 3,1 4,0", "4,0 3,1 2,0"];
  function chart(host, o) {     // host holds the drawn chart; o.sq = [x, y, side] of its square
    var svg = host && host.querySelector("svg"); if (!svg || !o.asc || PL.some(function (k) { return !o.p[k] || !(o.p[k].s >= 1); })) return;
    style(); var f = facts(o), box = document.createElement("div"), polys = [], used = false; box.className = "jx no-print";
    svg.setAttribute("role", "group");
    for (var h = 1; h <= 12; h++) {
      var g = document.createElementNS("http://www.w3.org/2000/svg", "polygon");
      g.setAttribute("points", Q[h].split(" ").map(function (c) { c = c.split(","); return (o.sq[0] + c[0] * o.sq[2] / 4) + "," + (o.sq[1] + c[1] * o.sq[2] / 4); }).join(" "));
      g.setAttribute("class", "jx-h"); g.setAttribute("tabindex", "0"); g.setAttribute("role", "button"); g.setAttribute("aria-pressed", "false"); g.setAttribute("aria-label", T(HN[h - 1] + " घर, " + H[h][0], HN[h - 1] + " house, " + H[h][0], HN[h - 1] + " ঘর, " + H[h][0]));
      g.dataset.h = h; svg.appendChild(g); polys.push(g);
    }
    box.innerHTML = "<h3>" + T("छूकर समझिए", "Tap to understand", "ছুঁয়ে বুঝুন") + "</h3>" + P(T("ऊपर कुंडली के किसी घर पर दबाइए, उसका मतलब यहाँ खुलेगा।", "Tap any house in the chart above and its meaning opens here.", "উপরের কুণ্ডলীর যে কোনো ঘরে চাপুন, তার অর্থ এখানে খুলবে।")) + '<div class="jx-p" aria-live="polite" hidden></div>' + P(T("या ग्रह चुनिए:", "Or choose a planet:", "অথবা গ্রহ বাছুন:"), "jx-c") +
      '<div class="jx-g">' + PL.map(function (k) { return '<button type="button" aria-pressed="false" data-k="' + k + '">' + gr(k) + "</button>"; }).join("") + "</div>";
    host.parentNode.insertBefore(box, host.nextSibling);
    var out = box.querySelector(".jx-p");
    function pick(h, k) {
      polys.forEach(function (g) { var on = +g.dataset.h === (k ? f.house(k) : h); g.classList.toggle("on", on); g.setAttribute("aria-pressed", on); });
      [].forEach.call(box.querySelectorAll("[data-k]"), function (b) { b.setAttribute("aria-pressed", b.dataset.k === k); });
      texts(function () {
        out.innerHTML = (k ? planetPanel(o, f, k) : housePanel(o, f, h)) + P(T("यह हर ग्रह और घर का सामान्य अर्थ है। पूरा फल राशि, दृष्टि और दशा मिलाकर देखा जाता है।", "This is the general meaning of each planet and house. The full result is read together with sign, aspects and dasha.", "এটি প্রতিটি গ্রহ ও ঘরের সাধারণ অর্থ। পুরো ফল রাশি, দৃষ্টি ও দশা মিলিয়ে দেখা হয়।"), "s") +
          (k ? "" : '<div class="jx-n"><button type="button" data-go="' + (h === 1 ? 12 : h - 1) + '">' + T("पिछला घर", "Previous house", "আগের ঘর") + '</button><button type="button" data-go="' + (h === 12 ? 1 : h + 1) + '">' + T("अगला घर", "Next house", "পরের ঘর") + "</button></div>");
        out.hidden = false;
      });
      if (!used) { used = true; ga("kundali_tap", { lang: LG }); }
    }
    if (SEE) { used = true; if (/^\d/.test(SEE)) pick(+SEE); else pick(0, SEE); ga("kundali_see", { see: SEE }); }
    svg.addEventListener("click", function (e) { var g = e.target.closest(".jx-h"); if (g) { pick(+g.dataset.h); show(); } });
    svg.addEventListener("keydown", function (e) { var g = e.target.closest(".jx-h"); if (g && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); pick(+g.dataset.h); show(); } });
    box.addEventListener("click", function (e) { var b = e.target.closest("[data-k],[data-go]"); if (!b) return; if (b.dataset.k) pick(0, b.dataset.k); else pick(+b.dataset.go); show(); });
    // after a tap on the chart the text must be in sight, with as much of the chart as fits
    function show() { texts(function () { setTimeout(function () { var r = out.getBoundingClientRect(), need = r.top + 180 - innerHeight; if (need > 0) window.scrollBy({ top: need, behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth" }); else if (r.top < 80) window.scrollBy(0, r.top - 90); }, 30); }); }
  }
  // o as above, with birth (ms) and seq: [{ l: lord, s: ms, e: ms, ad: [{ l, s, e }] }]
  var YR = 365.25 * 864e5, when = function (t) { var d = new Date(t); return MON[d.getMonth()] + " " + num(d.getFullYear()); };
  function life(host, o) {
    if (!host || !o.asc || !o.seq || !o.seq.length || !o.birth) return;
    style(); var f = facts(o), now = Date.now(), span = Math.min(100, Math.max(80, Math.ceil((now - o.birth) / YR) + 10)), end = o.birth + span * YR, used = false, cur = null;
    var seq = o.seq.filter(function (m) { return m.e > o.birth && m.s < end; }), ads = []; seq.forEach(function (m) { m.ad.forEach(function (a) { if (a.e > o.birth && a.s < end) ads.push({ l: a.l, s: Math.max(a.s, o.birth), e: a.e, m: m }); }); });
    if (!ads.length) return;
    var themes = function (k, kid) { var a = [f.house(k)].concat(k === "Rahu" || k === "Ketu" ? f.own(f.lord(f.house(k))) : f.own(k)); return a.filter(function (x, i) { return a.indexOf(x) === i; }).map(function (x) { return H[x][kid ? 3 : 2]; }); };
    var box = document.createElement("section"); box.className = "jx no-print";
    box.innerHTML = "<h3>" + T("आपके जीवन की समयरेखा", "The timeline of your life", "আপনার জীবনের সময়রেখা") + "</h3>" + P(T("नीचे का गोला खिसकाइए और देखिए किस उम्र में किस ग्रह का समय है।", "Move the round button to see which planet's period runs at which age.", "নিচের গোল বোতামটি সরান, দেখুন কোন বয়সে কোন গ্রহের সময়।")) +
      '<div class="jx-b" aria-hidden="true">' + seq.map(function (m, i) { return '<span data-m="' + i + '" style="flex:' + ((Math.min(m.e, end) - Math.max(m.s, o.birth)) / YR).toFixed(3) + ' 1 0"><i>' + gr(m.l) + "</i></span>"; }).join("") + "</div>" +
      '<input type="range" min="0" max="' + span * 12 + '" step="1" aria-label="' + T("उम्र", "Age", "বয়স") + '"><div class="jx-x" aria-hidden="true"><span>' + T("जन्म", "Birth", "জন্ম") + "</span><span>" + T(num(span) + " वर्ष", num(span) + " years", num(span) + " বছর") + '</span></div><div data-o></div><div class="jx-n"><button type="button" data-s="-1">' + T("पिछली दशा", "Previous", "আগের দশা") + '</button><button type="button" data-s="0">' + T("आज", "Today", "আজ") + '</button><button type="button" data-s="1">' + T("अगली दशा", "Next", "পরের দশা") + "</button></div>" +
      P(T("दशा बताती है कि किन बातों का समय है, कोई घटना पक्की नहीं करती।", "A dasha tells which matters have their time; it does not fix any event.", "দশা বলে কোন বিষয়ের সময় চলছে, কোনো ঘটনা নিশ্চিত করে না।") + " " + '<a href="' + T("", "en/", "bn/") + 'sampurna-kundali.html">' + T("हर दशा विस्तार से सम्पूर्ण कुंडली में पढ़ें", "Read each dasha in detail in the Full Kundali Report", "প্রতিটি দশা বিস্তারে সম্পূর্ণ কুণ্ডলীতে পড়ুন") + "</a>", "s");
    host.innerHTML = ""; host.appendChild(box);
    var R = box.querySelector("input"), out = box.querySelector("[data-o]"), seg = box.querySelectorAll(".jx-b span");
    var at = function (t) { for (var i = 0; i < ads.length; i++) if (t < ads[i].e) return i; return ads.length - 1; };
    function draw(t, slide) {
      t = Math.min(end - 864e5, Math.max(o.birth, t)); var i = at(t), a = ads[i], age = Math.floor((t - o.birth) / YR + 1e-6), kid = age < 18, md = a.m; cur = t;
      if (!slide) R.value = Math.round((t - o.birth) / YR * 12);
      [].forEach.call(seg, function (s, n) { s.classList.toggle("on", seq[n] === md); });
      var isNow = now >= a.s && now < a.e, past = a.e <= now, same = md.l === a.l;
      R.setAttribute("aria-valuetext", T("उम्र " + num(age) + " वर्ष, " + when(t) + ", " + gr(md.l) + " में " + gr(a.l), "Age " + num(age) + ", " + when(t) + ", " + gr(md.l) + ", " + gr(a.l), "বয়স " + num(age) + ", " + when(t) + ", " + gr(md.l) + ", " + gr(a.l)));
      var rng = function (s, e) { return T(when(s) + " से " + when(e) + " तक", when(s) + " to " + when(e), when(s) + " থেকে " + when(e)); };
      out.innerHTML = P(T("उम्र " + num(age) + " वर्ष, " + when(t), "Age " + num(age) + ", " + when(t), "বয়স " + num(age) + ", " + when(t)), "jx-a") +
        "<h4>" + T(gr(md.l) + " की महादशा", gr(md.l) + " mahadasha", bnOf(md.l) + " মহাদশা") + "</h4>" + P(rng(Math.max(md.s, o.birth), md.e), "s") + P(T("बड़े समय की बातें: ", "Matters of the long period: ", "বড় সময়ের বিষয়: ") + themes(md.l, kid).join("; ") + T("।", ".", "।")) +
        "<h4>" + T("इसमें " + gr(a.l) + " की अंतर्दशा", gr(a.l) + " antardasha within it", "এর মধ্যে " + bnOf(a.l) + " অন্তর্দশা") + "</h4>" + P(rng(a.s, a.e) + (isNow ? T(" (अभी चल रही है)", " (running now)", " (এখন চলছে)") : ""), "s") +
        P(same ? T("दोनों समय " + gr(a.l) + " के हैं, इसलिए ऊपर की बातें सबसे साफ़ दिखती हैं।", "Both periods belong to " + gr(a.l) + ", so the matters above show most clearly.", "দুটি সময়ই " + bnOf(a.l) + ", তাই উপরের বিষয়গুলি সবচেয়ে স্পষ্ট দেখা যায়।") : T("इन महीनों में आगे रहने वाली बातें: ", "Matters in front during these months: ", "এই মাসগুলিতে সামনে থাকা বিষয়: ") + themes(a.l, kid).join("; ") + T("।", ".", "।")) +
        (past && age >= 8 ? P(T("यह समय बीत चुका है। याद कीजिए, क्या तब इनमें से कुछ हुआ था?", "This time has passed. Think back: did any of this happen then?", "এই সময় পেরিয়ে গেছে। মনে করুন, তখন এর কিছু হয়েছিল কি?"), "s") : "");
      box.querySelector('[data-s="-1"]').disabled = i === 0; box.querySelector('[data-s="1"]').disabled = i === ads.length - 1;
    }
    var first = function () { if (!used) { used = true; ga("kundali_timeline", { lang: LG }); } };
    R.addEventListener("input", function () { draw(o.birth + (+R.value) / 12 * YR, true); first(); });
    box.addEventListener("click", function (e) {
      var b = e.target.closest("[data-s],[data-m]"); if (!b) return; first();
      if (b.dataset.m) return draw(Math.max(seq[+b.dataset.m].s, o.birth) + 1000);
      var s = +b.dataset.s; if (!s) return draw(now); var a = ads[at(cur) + s]; if (a) draw(a.s + 1000);
    });
    draw(now);
    var names = function () { [].forEach.call(seg, function (s) { s.firstChild.style.visibility = s.firstChild.offsetWidth > s.clientWidth - 2 ? "hidden" : ""; }); };
    names(); window.addEventListener("resize", names); if (document.fonts && document.fonts.ready) document.fonts.ready.then(names);
  }
  // someone who came from "Saturn in the 7th house" or from a tarot answer: say above the form what will open for them
  var SEE = (location.search.match(/[?&]see=(\w+)/) || [])[1] || ""; if (!(PL.indexOf(SEE) >= 0 || (/^\d+$/.test(SEE) && +SEE >= 1 && +SEE <= 12))) SEE = "";
  function note() {
    var F = document.getElementById("lifeDossierForm") || document.querySelector("form [name=dd]"); if (F && F.form) F = F.form; if (!SEE || !F || document.querySelector(".jx-see")) return; style();
    var p = document.createElement("p"); p.className = "jx-see"; p.setAttribute("data-no-en", "");
    p.textContent = /^\d/.test(SEE) ? T("जन्म विवरण भरिए। आपकी कुंडली का " + HN[SEE - 1] + " घर (" + H[SEE][0] + ") और अभी चल रही दशा अपने आप खुलेंगे।", "Fill in your birth details. The " + HN[SEE - 1] + " house of your chart (" + H[SEE][0].toLowerCase() + ") and your running dasha will open by themselves.", "জন্মের তথ্য লিখুন। আপনার কুণ্ডলীর " + HN[SEE - 1] + " ঘর (" + H[SEE][0] + ") ও চলতি দশা নিজে থেকেই খুলবে।") :
      T("जन्म विवरण भरिए। आपकी कुंडली में " + gr(SEE) + " किस घर में है और उसका क्या मतलब है, यह अपने आप खुलेगा।", "Fill in your birth details. The house " + gr(SEE) + " sits in, and what it means for you, will open by itself.", "জন্মের তথ্য লিখুন। আপনার কুণ্ডলীতে " + gr(SEE) + " কোন ঘরে আছে আর তার অর্থ কী, তা নিজে থেকেই খুলবে।");
    F.insertBefore(p, F.firstChild);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", note); else note();
  if (SEE) (function () { var n = 0, t = setInterval(function () { note(); if (document.querySelector(".jx-see") || ++n > 30) clearInterval(t); }, 300); })();   // the Bengali form is drawn by its own script
  window.JTExplore = { chart: chart, life: life, facts: facts };
})();
