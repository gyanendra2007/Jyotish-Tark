/* Jyotish Tark: the free kundali page (hi + en). Two jobs, no calculation:
   1. the form: day / month / year boxes and gender buttons feed the old fields (#userDob, #userGender), a birth place must be
      picked from the list, "time not known" gives a reading without lagna and houses;
   2. the result: after "jt:dossier-ready" the blocks written by kundali-engine.js are put in order (summary, one chart,
      12 closed chapters, tables for astrologers). Styles: jt-kundali.css. */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); }, EN = document.documentElement.lang === "en", T = function (h, e) { return EN ? e : h; };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var ga = function (n, p) { try { if (window.gtag) window.gtag("event", n, p || {}); } catch (e) { /* */ } };
  var F, D, M, Y, noTime = false;
  var MON = T("जनवरी,फ़रवरी,मार्च,अप्रैल,मई,जून,जुलाई,अगस्त,सितंबर,अक्टूबर,नवंबर,दिसंबर", "January,February,March,April,May,June,July,August,September,October,November,December").split(",");
  var RA = T("मेष,वृषभ,मिथुन,कर्क,सिंह,कन्या,तुला,वृश्चिक,धनु,मकर,कुंभ,मीन", "Aries,Taurus,Gemini,Cancer,Leo,Virgo,Libra,Scorpio,Sagittarius,Capricorn,Aquarius,Pisces").split(",");
  var NK = T("अश्विनी,भरणी,कृत्तिका,रोहिणी,मृगशिरा,आर्द्रा,पुनर्वसु,पुष्य,आश्लेषा,मघा,पूर्वा फाल्गुनी,उत्तरा फाल्गुनी,हस्त,चित्रा,स्वाति,विशाखा,अनुराधा,ज्येष्ठा,मूल,पूर्वाषाढ़ा,उत्तराषाढ़ा,श्रवण,धनिष्ठा,शतभिषा,पूर्वा भाद्रपद,उत्तरा भाद्रपद,रेवती",
    "Ashwini,Bharani,Krittika,Rohini,Mrigashira,Ardra,Punarvasu,Pushya,Ashlesha,Magha,Purva Phalguni,Uttara Phalguni,Hasta,Chitra,Swati,Vishakha,Anuradha,Jyeshtha,Mula,Purva Ashadha,Uttara Ashadha,Shravana,Dhanishta,Shatabhisha,Purva Bhadrapada,Uttara Bhadrapada,Revati").split(",");
  var GR = { Sun: "सूर्य", Moon: "चंद्र", Mars: "मंगल", Mercury: "बुध", Jupiter: "गुरु", Venus: "शुक्र", Saturn: "शनि", Rahu: "राहु", Ketu: "केतु" };
  var gr = function (k) { return EN ? k : GR[k] || k; };
  var CHEV = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#7A1F1F" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
  var GO = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#7A1F1F" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';
  var CH = [["personality", "स्वभाव", "Nature", "लग्न और चंद्र से आपका व्यक्तित्व", "Your personality from the lagna and Moon"],
    ["education", "शिक्षा", "Education", "पढ़ाई के विषय और अनुकूल समय", "Subjects and favourable periods"],
    ["career", "करियर", "Career", "काम का क्षेत्र और आगे बढ़ने का समय", "Field of work and times of growth"],
    ["wealth", "धन और संपत्ति", "Money and property", "कमाई, बचत, ज़मीन और वाहन", "Income, savings, land and vehicles"],
    ["luck", "भाग्य", "Fortune", "भाग्य भाव और इष्ट देव", "The house of fortune and your deity"],
    ["love", "मन और रिश्ते", "Feelings and relationships", "अपनों के साथ आपका व्यवहार", "How you are with those close to you"],
    ["partner", "विवाह", "Marriage", "जीवनसाथी, संभावित समय और मांगलिक जाँच", "Partner, likely period and Manglik check"],
    ["childbirth", "संतान", "Children", "संतान भाव और संभावित समय", "The house of children and likely period"],
    ["planets", "नौ ग्रह", "The nine planets", "हर ग्रह कहाँ बैठा है और क्या फल देता है", "Where each planet sits and what it gives"],
    ["lagnas", "योग, दोष और अष्टकवर्ग", "Yogas, doshas and ashtakavarga", "विशेष लग्न और बारह भाव", "Special lagnas and the twelve houses"],
    ["timephase", "दशा और जीवन के पड़ाव", "Dasha and life stages", "किस उम्र में किस ग्रह का समय", "Which planet's period at which age"],
    ["traps", "उपाय", "Remedies", "मंत्र, दान, नामाक्षर और रत्न", "Mantra, charity, name letter and gemstone"]];

  var DATE_ONLY = { personality: T("चंद्र और सूर्य से आपका व्यक्तित्व", "Your personality from the Moon and Sun"), luck: T("जन्म के गुरु से", "From Jupiter at your birth"), timephase: T("उम्र के अनुसार जीवन के चरण", "Stages of life by age") };

  // ---------- form ----------
  function fromDob() {                         // old field → day, month, year
    var m = /^(\d{4})-(\d\d)-(\d\d)$/.exec($("userDob").value); if (!m) return;
    if (compose() === m[0]) return;
    Y.value = m[1]; M.value = String(+m[2]); D.value = String(+m[3]);
  }
  function compose() {                         // day, month, year → "yyyy-mm-dd", or "" when it is not a real past date
    var d = +D.value, m = +M.value, y = +Y.value, x = new Date(y, m - 1, d);
    if (!d || !m || !(y >= 1900) || x.getFullYear() !== y || x.getMonth() !== m - 1 || x.getDate() !== d || x > new Date()) return "";
    return y + "-" + ("0" + m).slice(-2) + "-" + ("0" + d).slice(-2);
  }
  function toDob() {
    var v = compose(), h = $("userDob"); if (h.value === v) return;
    h.value = v; if (v) { err("dob", ""); h.dispatchEvent(new Event("change", { bubbles: true })); }
  }
  function genderIn() { var v = $("userGender").value, r = F.querySelector('input[name="knG"][value="' + v + '"]'); if (r) r.checked = true; }
  function timeText(t) {
    var p = /^(\d\d):(\d\d)/.exec(t || ""); if (!p) return "";
    var h = +p[1], c = (h % 12 || 12) + ":" + p[2];
    return EN ? c + (h < 12 ? " am" : " pm") : (h < 4 ? "रात " : h < 12 ? "सुबह " : h < 16 ? "दोपहर " : h < 20 ? "शाम " : "रात ") + c;
  }
  function timeNote() {
    var v = $("birthTime").value, n = $("knTimeN");
    $("knAcc").hidden = !v; $("timeAccuracy").disabled = !v; if (v) err("time", "");
    n.textContent = v ? T("यानी ", "That is ") + timeText(v) : ""; n.hidden = !v;
  }
  function setNoTime(on) {
    noTime = on; $("knTimeR").hidden = $("knPlaceR").hidden = on; $("knNoTime").setAttribute("aria-pressed", on);
    $("knNoTime").textContent = on ? T("समय पता है, लिखना है", "I know the time") : T("जन्म समय नहीं पता", "I don't know the birth time");
    $("knNoTimeN").hidden = !on;
    if (on) { $("birthTime").value = ""; timeNote(); err("time", ""); err("place", ""); }
  }
  function err(k, msg) {
    var e = $("knE-" + k), el = { name: ["userName"], dob: ["knD", "knM", "knY"], time: ["birthTime"], place: ["birthPlace"], gender: [], marital: ["spMarital"] }[k]; if (!e) return;
    e.textContent = msg; e.hidden = !msg;
    (el || []).forEach(function (id) { var x = $(id); if (!x) return; if (msg) x.setAttribute("aria-invalid", "true"); else x.removeAttribute("aria-invalid"); });
  }
  function exactPlace() {                      // a full name typed without tapping the list still counts, if only one place has it
    var p = $("birthPlace"), q = p.value.trim().toLowerCase(), C = window.BirthChartCalculator; if (!q || p.dataset.lat || !C || !C.searchPlaces) return;
    var hit = C.searchPlaces(q, 10).filter(function (x) { return x.cityLower === q || x.label.toLowerCase() === q; });
    if (hit.length === 1) { p.value = hit[0].label; p.dataset.lat = hit[0].lat; p.dataset.lng = hit[0].lng; placeNote(); }
  }
  function placeNote() {
    var p = $("birthPlace"), h = $("selectedCoordsHint"), ok = !!(p.dataset.lat && p.value.trim());
    h.textContent = ok ? T("शहर चुन लिया गया", "City selected") : T("दो-तीन अक्षर लिखिए, फिर सूची में से चुनिए", "Type two or three letters, then choose from the list"); h.classList.toggle("ok", ok);
    if (ok) err("place", "");
  }
  function check() {
    var paid = window.__jtWorkspace === "sampurna", bad = [];
    var put = function (k, msg, id) { err(k, msg); if (msg) bad.push(id); };
    toDob(); exactPlace();
    if (paid && $("spMarital")) put("marital", $("spMarital").value ? "" : T("वैवाहिक स्थिति चुनिए।", "Choose your marital status."), "spMarital");
    put("name", $("userName").value.trim() ? "" : T("अपना नाम लिखिए।", "Write your name."), "userName");
    put("gender", F.querySelector('input[name="knG"]:checked') ? "" : T("पुरुष, महिला या अन्य चुनिए।", "Choose male, female or other."), "knG1");
    put("dob", $("userDob").value ? "" : T("सही जन्म तिथि लिखिए, जैसे 21 मार्च 1994।", "Write the correct date of birth, for example 21 March 1994."), !+D.value ? "knD" : !+M.value ? "knM" : "knY");
    if (paid && noTime) setNoTime(false);
    if (!noTime) {
      put("time", $("birthTime").value ? "" : paid ? T("इस रिपोर्ट के लिए जन्म समय ज़रूरी है।", "This report needs the birth time.") : T("जन्म समय लिखिए, या नीचे “जन्म समय नहीं पता” दबाइए।", "Write the birth time, or tap “I don't know the birth time” below."), "birthTime");
      var p = $("birthPlace");
      put("place", p.dataset.lat ? "" : p.value.trim() ? T("यह शहर सूची में से चुनिए। नाम न मिले तो पास का बड़ा शहर चुनिए।", "Choose this city from the list. If it is not there, choose the nearest bigger city.") : T("जन्म का शहर चुनिए।", "Choose the city of birth."), "birthPlace");
    }
    if (bad.length) { var f = $(bad[0]); f.focus({ preventScroll: true }); f.closest(".kn-r, .kn-ms").scrollIntoView({ block: "center", behavior: "smooth" }); }
    return !bad.length;
  }
  function form() {
    F = $("lifeDossierForm"); D = $("knD"); M = $("knM"); Y = $("knY"); if (!F || !D) return false;
    M.insertAdjacentHTML("beforeend", MON.map(function (n, i) { return '<option value="' + (i + 1) + '">' + n + "</option>"; }).join(""));
    [D, M, Y].forEach(function (x) { x.addEventListener("input", toDob); x.addEventListener("change", toDob); });
    D.addEventListener("input", function () { if (/^(\d\d|[4-9])$/.test(D.value)) M.focus(); });
    $("userDob").addEventListener("change", fromDob);
    $("userName").addEventListener("input", function () { if (this.value.trim()) err("name", ""); });
    F.addEventListener("change", function (e) { if (e.target.name === "knG") { var s = $("userGender"); s.value = e.target.value; err("gender", ""); s.dispatchEvent(new Event("change", { bubbles: true })); } });
    $("userGender").addEventListener("change", genderIn);
    $("birthTime").addEventListener("input", timeNote); $("birthTime").addEventListener("change", timeNote);
    $("birthPlace").addEventListener("input", function () { err("place", ""); setTimeout(placeNote, 0); }); $("birthPlace").addEventListener("change", function () { setTimeout(placeNote, 0); });
    $("birthPlaceDropdown").addEventListener("mousedown", function () { setTimeout(placeNote, 0); });
    $("birthPlace").addEventListener("blur", function () { setTimeout(function () { exactPlace(); }, 200); });
    if ($("spMarital")) $("spMarital").addEventListener("change", function () { err("marital", ""); });
    $("knNoTime").addEventListener("click", function () { setNoTime(!noTime); if (noTime) ga("kundali_no_time"); else $("birthTime").focus(); });
    // first of all the submit listeners, so an unfinished form is not counted or sent
    window.addEventListener("submit", function (e) { if (e.target === F && !check()) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
    sync(); setTimeout(sync, 500);
    return true;
  }
  function sync() { fromDob(); timeNote(); placeNote(); }

  // ---------- result ----------
  function placeName() { return ($("birthPlace").value || "").split(",")[0].trim(); }
  function dateText(iso) { var p = String(iso).split("-"); return +p[2] + " " + (MON[+p[1] - 1] || "") + " " + p[0]; }
  function nice(root) {                        // Hindi page: "मकर (Capricorn)" → "मकर"
    if (EN || !root) return;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), n, re = /\s*\((?:Aries|Taurus|Gemini|Cancer|Leo|Virgo|Libra|Scorpio|Sagittarius|Capricorn|Aquarius|Pisces|Sun|Moon|Mars|Mercury|Jupiter|Venus|Saturn|Rahu|Ketu)\)/g;
    while ((n = w.nextNode())) { var v = n.nodeValue.replace(re, "").replace(/[A-Z][a-z]+(?: [A-Z][a-z]+)* \(([\u0900-\u097F ]+)\)/g, "$1"); if (v !== n.nodeValue) n.nodeValue = v; }
  }
  function toggle(a, on) { a.classList.toggle("open", on); a.querySelector(".kn-h button").setAttribute("aria-expanded", on); }
  function heading(a, no, name, sub, key) {
    var h = document.createElement("h3"); h.className = "kn-h";
    h.innerHTML = '<button type="button" class="jh-btn" aria-expanded="false"><i>' + no + "</i><span><b>" + name + "</b><small>" + sub + "</small></span>" + CHEV + "</button>";
    h.firstChild.addEventListener("click", function () {
      var on = !a.classList.contains("open"); toggle(a, on); if (on) ga("kundali_chapter_open", { chapter: key });
    });
    a.insertBefore(h, a.firstChild); a.classList.add("kn-art");
  }
  var built = false;
  function build() {
    if (built) return; built = true;
    var out = $("masterDossierOutput"), add = function (el) { out.appendChild(el); return el; };
    out.className = out.classList.contains("hidden") ? "hidden" : "";
    [].forEach.call(out.children, function (c) { c.classList.add("kn-old"); });
    var top = document.createElement("section"); top.className = "kn kn-top"; top.id = "knTop"; add(top);
    var li = document.createElement("div"); li.className = "kn kn-list"; li.id = "knList"; add(li);
    CH.forEach(function (c, i) {
      var a = $("chapter-" + c[0]); if (!a) return;
      [].forEach.call(a.children, function (d) { if (!d.classList.contains("chapter-body") && !d.querySelector(".chapter-body")) d.classList.add("kn-x"); });
      [].forEach.call(a.querySelectorAll(".chapter-body"), function (b) { b.classList.add("kn-t"); [].forEach.call(b.parentNode.children, function (s) { if (s !== b && b.parentNode !== a) s.classList.add("kn-x"); }); });
      a.classList.remove("kn-old"); heading(a, i + 1, T(c[1], c[2]), T(c[3], c[4]), c[0]); add(a);
    });
    var pro = document.createElement("section"); pro.id = "knPro"; pro.className = "kn-pro"; var box = document.createElement("div"); box.className = "kn-t"; pro.appendChild(box);
    ["calibrationBanner", "chartControlsBar", "vedicChartsContainer", "youtubeLiveTokenBar"].forEach(function (id) { var e = $(id); if (e) { e.classList.remove("kn-old"); box.appendChild(e); } });
    heading(pro, "", T("ज्योतिषियों के लिए", "For astrologers"), T("सभी वर्ग चार्ट, ग्रह अंश, पंचांग, षड्बल, चलित और 120 साल की दशा", "All divisional charts, degrees, panchang, shadbala, chalit and the 120-year dasha"), "tables"); add(pro);
    [].forEach.call(out.querySelectorAll(":scope > .kn-old"), function (c) { c.classList.add("kn-x"); });
    var bk = document.querySelector(".kf-bk"); if (bk) add(bk);
    var end = document.createElement("div"); end.className = "kn-end no-print";
    end.innerHTML = '<a class="kn-lk" href="' + T("", "en/") + 'consultation.html">' + T("ज्योतिषी से बात करनी है", "Talk to the astrologer") + '</a><button type="button" class="kn-lk" onclick="shareMyDossierOnWhatsApp()">' + T("WhatsApp पर भेजें", "Share on WhatsApp") + "</button>";
    add(end);
  }
  function edit(focus) {
    document.body.classList.remove("kn-done"); sync();
    var el = $(focus) || $("userName"); F.scrollIntoView({ block: "start" }); window.scrollBy(0, -80); setTimeout(function () { el.focus({ preventScroll: true }); }, 60);
  }
  // tap-to-read chart and life timeline (jt-explore.js): only hands over what the engine worked out
  function explore(ctx, ch) {
    var X = window.JTExplore, o = { asc: ch.Asc.d1 || ch.Asc.rashi, p: {}, sq: [20, 46, 400] }, ms = function (d) { return new Date(d).getTime(); }; if (!X) return;
    Object.keys(GR).forEach(function (k) { o.p[k] = { s: ch[k].d1 || ch[k].rashi, r: ch[k].retro }; });
    X.chart($("knChart"), o);
    var sq = ctx.dasha && ctx.dasha.fullSeq; if (!Array.isArray(sq) || !sq.length) return;
    o.birth = ms(sq[0].start); o.seq = sq.map(function (m) { return { l: m.lord, s: ms(m.start), e: ms(m.end), ad: (m.antardashas || []).map(function (a) { return { l: a.lord, s: ms(a.start), e: ms(a.end) }; }) }; });
    var el = document.createElement("div"); el.className = "kn-s"; el.id = "knLife"; $("knTop").appendChild(el); X.life(el, o);
  }
  // the coming years with their months (jt-varsh.js): dasha and ashtakavarga together
  function varsh() {
    var p = $("birthPlace"), el = document.createElement("div"); if (!window.JTVarsh || !p.dataset.lat) return; el.id = "knVarsh"; $("knTop").appendChild(el);
    window.JTVarsh.show(el, { dob: $("userDob").value, time: $("birthTime").value, lat: p.dataset.lat, lng: p.dataset.lng, place: p.value, g: $("userGender").value });
  }
  function result(ctx) {
    build(); fromDob(); genderIn();
    var c = ctx.chart, full = c.isFullChartMode, vd = ctx.vedicData, nm = /^seeker$/i.test(ctx.name) ? "" : ctx.name, rows = [];
    var conf = vd && vd.chart.Asc.lagnaConfidence, ad = ctx.dasha && ctx.dasha.adActive, end = ad && ad.end ? new Date(ad.end) : null;
    var row = function (k, v, s) { rows.push("<div><dt>" + k + "</dt><dd>" + v + (s ? "<small>" + s + "</small>" : "") + "</dd></div>"); };
    if (!full && c.moonShiftedSignThatDay) row(T("चंद्र राशि", "Moon sign"), RA[c.moonStartRashi - 1] + T(" या ", " or ") + RA[c.moonEndRashi - 1], T("उस दिन चंद्रमा ने राशि बदली थी, सही राशि जन्म समय से पता चलेगी", "The Moon changed sign that day; the birth time will tell which one is yours"));
    else row(T("चंद्र राशि", "Moon sign"), RA[c.Moon.d1 - 1]);
    row(T("जन्म नक्षत्र", "Birth star"), NK[c.Moon.nak - 1], full ? (c.Moon.pada ? T("चरण ", "Pada ") + c.Moon.pada : "") : T("जन्म समय के अनुसार बदल सकता है", "May change with the birth time"));
    if (full) row(T("लग्न", "Lagna"), RA[c.Asc.d1 - 1], conf === "exact" ? "" : T("जन्म समय अंदाज़े से है, इसलिए लग्न बदल सकता है", "The birth time is approximate, so the lagna may change"));
    else row(T("सूर्य राशि", "Sun sign"), RA[c.Sun.d1 - 1]);
    if (full && ctx.dasha && ctx.dasha.md) row(T("अभी की दशा", "Current dasha"), gr(ctx.dasha.md) + T(" में ", ", ") + gr(ctx.dasha.ad), end && !isNaN(end) ? T("", "until ") + MON[end.getMonth()] + " " + end.getFullYear() + T(" तक", "") : "");
    var top = $("knTop"), t = $("birthTime").value;
    top.innerHTML = '<h2 tabindex="-1">' + (nm ? esc(nm) + T(" जी, आपकी कुंडली", ", your kundali") : T("आपकी कुंडली", "Your kundali")) + '</h2><div class="kn-who"><p>' + esc([dateText(ctx.dob), full ? timeText(t) : "", full ? placeName() : ""].filter(Boolean).join(", ")) + '</p><button type="button" class="kn-lk" data-kn="edit">' + T("विवरण बदलें", "Change details") + "</button></div>" +
      (full ? "" : '<div class="kn-w"><p><b>' + T("यह कुंडली सिर्फ़ जन्म तिथि से बनी है।", "This reading uses only the date of birth.") + "</b> " + T("लग्न, भाव, दशा और विवाह-करियर के समय के लिए जन्म समय और शहर चाहिए।", "The lagna, houses, dasha and the timing of marriage and career need the birth time and city.") + '</p><button type="button" class="kn-lk" data-kn="time">' + T("जन्म समय जोड़ें", "Add the birth time") + "</button></div>") +
      "<dl>" + rows.join("") + "</dl>" + '<div class="kn-c" id="knChart"></div><div class="kn-ai" id="knAI"></div>';
    if (full && window.VedicChartAnalyzer) try { $("knChart").innerHTML = window.VedicChartAnalyzer.renderRoyalNorthIndianChart(vd ? vd.chart : c, { lang: EN ? "en" : "hi", userName: ctx.name, chartType: "D1" }); } catch (e) { $("knChart").remove(); }
    else $("knChart").remove();
    if (full) try { explore(ctx, vd ? vd.chart : c); } catch (e) { console.warn("explore:", e); }
    if (full) try { varsh(); } catch (e) { console.warn("varsh:", e); }
    var n = 0, out = $("masterDossierOutput");
    CH.forEach(function (x) { var a = $("chapter-" + x[0]); if (!a) return; toggle(a, false); if (a.style.display !== "none") a.querySelector(".kn-h i").textContent = ++n; a.querySelector(".kn-h small").textContent = (!full && DATE_ONLY[x[0]]) || T(x[3], x[4]); });
    $("knList").innerHTML = "<h2>" + T("विस्तार से पढ़ें", "Read in detail") + "</h2><p>" + T(n + " अध्याय। जो पढ़ना हो, उस पर दबाइए।", n + " chapters. Tap the one you want to read.") + "</p>";
    $("knPro").style.display = full ? "" : "none"; toggle($("knPro"), false);
    nice(out); setTimeout(function () { nice(out); }, 50);      // the charts are drawn once more after the event
    if (window.__jtWorkspace !== "sampurna") {
      document.body.classList.add("kn-done");
      setTimeout(function () { window.scrollTo(0, Math.max(0, top.getBoundingClientRect().top + window.scrollY - 84)); top.querySelector("h2").focus({ preventScroll: true }); }, 130);
    }
  }
  // jt-kundali-ai.js hands its summary here instead of opening a separate screen
  function saar(o) {
    var host = $("knAI"); if (!host) return false;
    host.innerHTML = "<div data-ai></div><div class='kn-s'><h2>" + esc(o.askT) + "</h2><div class='kn-q'>" + o.qs.concat([""]).map(function (q) { return '<button type="button" class="jh-btn" data-kq="' + esc(q) + '">' + esc(q || T("अपना सवाल लिखना है", "Write my own question")) + GO + "</button>"; }).join("") + "</div></div>";
    ga(o.ev + "_summary");
    host.onclick = function (e) {
      var b = e.target.closest("[data-kq]"), n = 0; if (!b) return; ga(o.ev + "_summary_ask");
      Promise.resolve(o.beforeAsk ? o.beforeAsk() : 0).catch(function () { /* */ }).then(function () { (function go() { if (window.JT_ASK) { window.JT_AI_PERSONA = o.persona; window.JT_ASK(b.dataset.kq); } else if (n++ < 40) setTimeout(go, 150); })(); });
    };
    if (o.ai && window.JTAIL) window.JTAIL.block(host.querySelector("[data-ai]"), Object.assign({ lang: o.lang, type: false }, o.ai, { title: String(o.ai.title || "").replace(/^[^\u0900-\u097FA-Za-z]+/, "") }));
    return true;
  }

  function openHash() { var a = /^#chapter-/.test(location.hash) && document.querySelector(location.hash); if (a && a.classList.contains("kn-art") && document.body.classList.contains("kn-done")) { toggle(a, true); a.scrollIntoView(); } }
  document.addEventListener("jt:dossier-ready", function (e) { try { result(e.detail || window.__jyotishLastCtx); } catch (x) { console.warn("kundali page:", x); document.body.classList.add("kn-done"); } });
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-kn]"); if (!b) return;
    if (b.dataset.kn === "edit") edit("userName");
    else if (b.dataset.kn === "time") { setNoTime(false); edit("birthTime"); }
    else if (b.dataset.kn === "free") { window.switchWorkspaceMode("instant"); window.scrollTo(0, 0); }
  });
  function start() {
    if (!form()) return;
    var sw = window.switchWorkspaceMode;
    window.switchWorkspaceMode = function (m) { sw(m); document.body.classList.toggle("kn-sp", window.__jtWorkspace === "sampurna"); if (window.__jtWorkspace === "sampurna" && noTime) setNoTime(false); };
    window.focusBirthTimeInput = function () { setNoTime(false); edit("birthTime"); };
    window.addEventListener("hashchange", openHash); buyBar();
  }
  // paid preview: the price button stays at hand until the real one is on the screen
  function buyBar() {
    var host = $("spPreviewHost"), bar, seen = false, inside = false; if (!host || !window.IntersectionObserver) return;
    bar = document.createElement("div"); bar.id = "knBuy"; bar.className = "no-print"; bar.hidden = true; bar.innerHTML = '<button type="button"></button>'; document.body.appendChild(bar);
    var pay = function () { return host.querySelector("#spPayBtn"); }, draw = function () { bar.hidden = !(inside && !seen && pay() && window.__jtWorkspace === "sampurna"); };
    bar.firstChild.addEventListener("click", function () { ga("preview_buy_bar"); pay().click(); });
    var end = new IntersectionObserver(function (es) { seen = es[es.length - 1].isIntersecting || es[es.length - 1].boundingClientRect.top < 0; draw(); });
    new IntersectionObserver(function (es) { inside = es[es.length - 1].isIntersecting; draw(); }, { rootMargin: "0px 0px -35% 0px" }).observe(host);
    new MutationObserver(function () { var p = pay(), pr = host.querySelector(".sp-cta .p"); end.disconnect(); if (p) { end.observe(p.closest(".sp-cta") || p); bar.firstChild.textContent = T("पूरी रिपोर्ट लें", "Get the full report") + (pr ? ", " + pr.textContent.trim() : ""); } draw(); }).observe(host, { childList: true });
  }
  window.JTKundali = { saar: saar, check: check };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
