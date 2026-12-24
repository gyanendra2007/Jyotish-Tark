/* Jyotish Tark: the KP page (hi + en). No calculation here, only:
   1. the form: day / month / year boxes feed the hidden #kpDob, every mistake is shown under its own field;
   2. the free result on the page: verdicts, dasha, chart, summary, tables (numbers come from kp-engine.js and kp-report.js);
   3. the ruling planets of this moment.
   Paying, promo codes and the PDF viewer stay in kp-page.js. Styles: jt-kundali.css, jt-report.css, jt-kp.css. */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); }, EN = document.documentElement.lang === "en", T = function (h, e) { return EN ? e : h; };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var ga = function (n, p) { try { if (window.gtag) window.gtag("event", n, p || {}); } catch (e) { /* */ } };
  var MON = T("जनवरी,फ़रवरी,मार्च,अप्रैल,मई,जून,जुलाई,अगस्त,सितंबर,अक्टूबर,नवंबर,दिसंबर", "January,February,March,April,May,June,July,August,September,October,November,December").split(",");
  var RA = ["मेष,वृषभ,मिथुन,कर्क,सिंह,कन्या,तुला,वृश्चिक,धनु,मकर,कुंभ,मीन".split(","), "Aries,Taurus,Gemini,Cancer,Leo,Virgo,Libra,Scorpio,Sagittarius,Capricorn,Aquarius,Pisces".split(",")];
  var GR = { Sun: "सूर्य", Moon: "चंद्र", Mars: "मंगल", Mercury: "बुध", Jupiter: "गुरु", Venus: "शुक्र", Saturn: "शनि", Rahu: "राहु", Ketu: "केतु" };
  var GO = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';
  var F, D, M, Y;

  // ---------- form ----------
  function compose() {
    var d = +D.value, m = +M.value, y = +Y.value, x = new Date(y, m - 1, d);
    if (!d || !m || !(y >= 1900) || x.getFullYear() !== y || x.getMonth() !== m - 1 || x.getDate() !== d || x > new Date()) return "";
    return y + "-" + ("0" + m).slice(-2) + "-" + ("0" + d).slice(-2);
  }
  function fromDob() { var m = /^(\d{4})-(\d\d)-(\d\d)$/.exec($("kpDob").value); if (m && compose() !== m[0]) { Y.value = m[1]; M.value = String(+m[2]); D.value = String(+m[3]); } }
  function toDob() { var v = compose(); $("kpDob").value = v; if (v) err("dob", ""); }
  function err(k, msg) {
    var e = $("kpE-" + k); e.textContent = msg; e.hidden = !msg;
    ({ name: ["kpName"], dob: ["kpD", "kpM", "kpY"], time: ["kpTime"], place: ["kpPlace"] })[k].forEach(function (id) { if (msg) $(id).setAttribute("aria-invalid", "true"); else $(id).removeAttribute("aria-invalid"); });
  }
  function timeText(t) {
    var p = /^(\d\d):(\d\d)/.exec(t || ""); if (!p) return "";
    var h = +p[1], c = (h % 12 || 12) + ":" + p[2];
    return EN ? c + (h < 12 ? " am" : " pm") : (h < 4 ? "रात " : h < 12 ? "सुबह " : h < 16 ? "दोपहर " : h < 20 ? "शाम " : "रात ") + c;
  }
  function timeNote() { var v = $("kpTime").value; if (v) err("time", ""); $("kpTimeN").textContent = v ? T("यानी ", "That is ") + timeText(v) : T("जितना सही मिनट पता हो, उतना अच्छा।", "The more exact the minute, the better."); }
  function placeNote() {
    var p = $("kpPlace"), ok = !!(p.dataset.lat && p.value.trim()), n = $("kpPlaceN");
    n.textContent = ok ? T("शहर चुन लिया गया", "City selected") : T("दो-तीन अक्षर लिखिए, फिर सूची में से चुनिए", "Type two or three letters, then choose from the list"); n.classList.toggle("ok", ok);
    if (ok) err("place", "");
  }
  function exactPlace() {
    var p = $("kpPlace"), q = p.value.trim().toLowerCase(), C = window.BirthChartCalculator; if (!q || p.dataset.lat || !C || !C.searchPlaces) return;
    var hit = C.searchPlaces(q, 10).filter(function (x) { return x.cityLower === q || x.label.toLowerCase() === q; });
    if (hit.length === 1) { p.value = hit[0].label; p.dataset.lat = hit[0].lat; p.dataset.lng = hit[0].lng; placeNote(); }
  }
  function check() {
    var bad = [], put = function (k, msg, id) { err(k, msg); if (msg) bad.push(id); }, p = $("kpPlace");
    if (!D.value && !Y.value) fromDob(); else toDob();
    exactPlace();
    put("name", $("kpName").value.trim() ? "" : T("अपना नाम लिखिए।", "Write your name."), "kpName");
    put("dob", $("kpDob").value ? "" : T("सही जन्म तिथि लिखिए, जैसे 21 मार्च 1994।", "Write the correct date of birth, for example 21 March 1994."), !+D.value ? "kpD" : !+M.value ? "kpM" : "kpY");
    put("time", $("kpTime").value ? "" : T("KP कुंडली के लिए जन्म समय ज़रूरी है।", "A KP kundali needs the birth time."), "kpTime");
    put("place", p.dataset.lat ? "" : p.value.trim() ? T("यह शहर सूची में से चुनिए। नाम न मिले तो पास का बड़ा शहर चुनिए।", "Choose this city from the list. If it is not there, choose the nearest bigger city.") : T("जन्म का शहर चुनिए।", "Choose the city of birth."), "kpPlace");
    if (bad.length) { edit(bad[0]); }
    return !bad.length;
  }
  function edit(id) {
    document.body.classList.remove("kp-done"); var f = $(id);
    f.focus({ preventScroll: true }); f.closest(".kn-r").scrollIntoView({ block: "center" });
  }
  function form() {
    F = $("kpForm"); D = $("kpD"); M = $("kpM"); Y = $("kpY"); if (!F || !D) return;
    M.insertAdjacentHTML("beforeend", MON.map(function (n, i) { return '<option value="' + (i + 1) + '">' + n + "</option>"; }).join(""));
    [D, M, Y].forEach(function (x) { x.addEventListener("input", toDob); x.addEventListener("change", toDob); });
    D.addEventListener("input", function () { if (/^(\d\d|[4-9])$/.test(D.value)) M.focus(); });
    $("kpDob").addEventListener("change", fromDob);
    $("kpName").addEventListener("input", function () { if (this.value.trim()) err("name", ""); });
    ["input", "change"].forEach(function (e) { $("kpTime").addEventListener(e, timeNote); });
    var late = function () { setTimeout(placeNote, 0); }, p = $("kpPlace");
    p.addEventListener("input", function () { err("place", ""); late(); }); p.addEventListener("keydown", late); $("kpPlaceList").addEventListener("mousedown", late);
    p.addEventListener("blur", function () { setTimeout(function () { exactPlace(); placeNote(); }, 200); });
    fromDob(); timeNote(); placeNote();
    var no = $("kpNoTime"); if (no) no.addEventListener("click", function () { ga("kp_no_time"); });
    var rep = document.querySelector('a[href$="#kp-paid"]'); if (rep) rep.addEventListener("click", function () { ga("kp_report_view", { from: "form" }); });
  }

  // ---------- free result ----------
  function tb(head, rows) { return '<table class="rp-tb"><thead><tr>' + head.map(function (h) { return '<th scope="col">' + h + "</th>"; }).join("") + "</tr></thead><tbody>" + rows.map(function (r) { return "<tr" + (r.now ? ' class="now"' : "") + ">" + r.map(function (c) { return "<td>" + c + "</td>"; }).join("") + "</tr>"; }).join("") + "</tbody></table>"; }
  // o = form details, S = the summary jt-kp-ai.js prepares, R = its reading, html = the free report (for its bhava chalit chart)
  function result(o, S, R, html, next) {
    var host = $("kpRes"), c = R && R.c, K = window.JTKP; if (!host || !c) return false;
    var en = o.lang === "en", L = function (h, e) { return en ? e : h; }, g = function (p) { return en ? p : GR[p]; }, sg = function (n) { return RA[en ? 1 : 0][n - 1]; };
    var MO = en ? "Jan,Feb,Mar,Apr,May,Jun,Jul,Aug,Sep,Oct,Nov,Dec".split(",") : "जनवरी,फ़रवरी,मार्च,अप्रैल,मई,जून,जुलाई,अगस्त,सितंबर,अक्टूबर,नवंबर,दिसंबर".split(",");
    var my = function (d) { d = new Date(+d + 330 * 6e4); return MO[d.getUTCMonth()] + " " + d.getUTCFullYear(); }, deg = function (x) { var m = Math.floor(x * 60 + 1e-6); return Math.floor(m / 60) + "°" + ("0" + m % 60).slice(-2) + "′"; };
    var p = o.dob.split("-"), chart = null, now = new Date();
    try { chart = [].filter.call(new DOMParser().parseFromString(html, "text/html").querySelectorAll("figure"), function (f) { return /Placidus|प्लेसिडस/.test(f.textContent) && f.querySelector("svg.nchart"); })[0]; } catch (e) { /* the page is complete without the chart */ }
    var det = function (k, name, body, open) { return '<details data-k="' + k + '"' + (open ? " open" : "") + "><summary>" + name + "</summary><div>" + body + "</div></details>"; };
    host.innerHTML = '<div class="kn"><div class="kn-top"><h2 tabindex="-1">' + esc(o.name) + L(" जी, आपकी KP कुंडली", ", your KP kundali") + '</h2><div class="kn-who"><p>' + esc([+p[2] + " " + MO[+p[1] - 1] + " " + p[0], timeText(o.time), o.place.split(",")[0]].join(", ")) + '</p><button type="button" class="kn-lk" data-kp="edit">' + L("विवरण बदलें", "Change details") + "</button></div>" +
      "<dl>" + S.cards.map(function (x) { return "<div><dt>" + esc(x.t) + '</dt><dd class="v-' + x.k + '">' + esc(x.v) + "<small>" + (x.f >= 4 ? L("समय " + x.f + " मिनट इधर-उधर हो, तब भी यही", "Same even if the time is " + x.f + " minutes off") : L("जन्म समय बिल्कुल सही हो, तभी", "Only if the birth time is exact")) + "</small></dd></div>"; }).join("") +
      (R.now ? "<div><dt>" + L("अभी की दशा", "Current dasha") + "</dt><dd>" + g(R.now.md.lord) + L(" में ", ", ") + g(R.now.ad.lord) + "<small>" + (en ? "until " + my(R.now.ad.end) : my(R.now.ad.end) + " तक") + "</small></dd></div>" : "") + "</dl>" +
      '<p class="kp-m">' + L("“वादा” यानी कुंडली में उस बात का योग। ये संकेत हैं, गारंटी नहीं।", "“Promised” means the chart shows that matter. These are indications, not guarantees.") + "</p></div>" +
      '<div class="rp-go"><button type="button" class="kn-btn" data-kp="pdf">' + L("पूरी KP कुंडली की PDF खोलें", "Open the full KP kundali PDF") + '</button><p class="rp-sm">' + L("मुफ़्त। फ़ोन में सेव कर सकते हैं।", "Free. You can save it on your phone.") + "</p></div>" +
      (chart ? '<figure class="kn-c kp-ch">' + chart.querySelector("svg").outerHTML + "<figcaption>" + L("KP भाव चलित कुंडली (प्लेसिडस भाव)", "KP bhava chalit chart (Placidus houses)") + "</figcaption></figure>" : "") +
      '<div class="kn-ai"><div data-ai></div><div class="kn-s"><h2>' + esc(S.askT) + '</h2><div class="kn-q">' + S.qs.concat([""]).map(function (q) { return '<button type="button" class="jh-btn" data-kq="' + esc(q) + '">' + esc(q || L("अपना सवाल लिखना है", "Write my own question")) + GO + "</button>"; }).join("") + "</div></div></div>" +
      '<div class="kn-s kp-tabs"><h2>' + L("ग्रह, भाव और सब-लॉर्ड", "Planets, houses and sub-lords") + "</h2>" +
      det("planets", L("ग्रह", "Planets"), tb([L("ग्रह", "Planet"), L("भाव", "House"), L("नक्षत्र स्वामी", "Star lord"), L("सब-लॉर्ड", "Sub-lord")], K.PL.map(function (x) { var q = c.planets[x]; return ["<b>" + g(x) + "</b><small>" + sg(q.sign) + " " + deg(q.deg) + (q.retro && x !== "Rahu" && x !== "Ketu" ? L(", वक्री", ", retrograde") : "") + "</small>", q.house, g(q.star), g(q.sub)]; })), true) +
      det("cusps", L("बारह भाव (कस्प)", "Twelve house cusps"), tb([L("भाव", "House"), L("आरंभ", "Starts at"), L("नक्षत्र स्वामी", "Star lord"), L("सब-लॉर्ड", "Sub-lord")], [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(function (h) { var q = c.cusps[h]; return [h, sg(q.sign) + "<small>" + deg(q.deg) + "</small>", g(q.star), g(q.sub)]; }))) +
      det("significators", L("कौन-सा ग्रह किन भावों का फल देता है", "Which houses each planet signifies"), tb([L("ग्रह", "Planet"), L("नक्षत्र स्वामी से (मज़बूत)", "Through its star lord (stronger)"), L("स्वयं", "By itself")], K.PL.map(function (x) { return ["<b>" + g(x) + "</b>", c.sig[x].viaStar.join(", ") || L("कोई नहीं", "none"), c.sig[x].self.join(", ") || L("कोई नहीं", "none")]; }))) +
      det("dasha", L("महादशा की तारीख़ें", "Mahadasha dates"), tb([L("महादशा", "Mahadasha"), L("आरंभ", "From"), L("समाप्ति", "To")], c.dasha.md.slice(0, 9).map(function (m, i) { var r = [(m.start <= now && now < m.end ? "<b>" + g(m.lord) + "</b><small>" + L("अभी चल रही है", "running now") + "</small>" : g(m.lord)), i ? my(m.start) : L("जन्म से", "Birth"), my(m.end)]; r.now = m.start <= now && now < m.end; return r; }))) + "</div>" +
      '<div class="kn-s"><h2>' + L("विस्तार से पढ़ना हो", "If you want to read in detail") + "</h2><p>" + L("विस्तृत KP रिपोर्ट में इसी कुंडली से विवाह, करियर, धन और आने वाले वर्षों का पूरा फल लिखा होता है।", "The detailed KP report writes out marriage, career, money and the years ahead from this same chart.") + '</p><button type="button" class="kn-lk" data-kp="paid">' + L("विस्तृत रिपोर्ट देखें", "See the detailed report") + "</button></div></div>";
    document.documentElement.classList.remove("jtx-on"); document.body.classList.add("kp-done"); ga("kp_summary");
    host.onclick = function (e) {
      var b = e.target.closest("[data-kp],[data-kq]"), n = 0; if (!b) return;
      if (b.dataset.kp === "edit") return edit("kpName");
      if (b.dataset.kp === "pdf") { ga("kp_summary_next"); return next(); }
      if (b.dataset.kp === "paid") { ga("kp_report_view", { from: "result" }); $("kp-paid").scrollIntoView({ block: "start" }); return; }
      ga("kp_summary_ask"); (function go() { if (window.JT_ASK) { window.JT_AI_PERSONA = S.persona; window.JT_ASK(b.dataset.kq); } else if (n++ < 40) setTimeout(go, 150); })();
    };
    host.addEventListener("toggle", function (e) { if (e.target.open && e.target.dataset.k !== "planets") ga("kp_table_open", { table: e.target.dataset.k }); }, true);
    if (S.ai && window.JTAIL) window.JTAIL.block(host.querySelector("[data-ai]"), Object.assign({ lang: en ? "en" : "hi", type: false }, S.ai, { title: String(S.ai.title || "").replace(/^[^\u0900-\u097FA-Za-z]+/, "") }));
    window.scrollTo(0, Math.max(0, host.getBoundingClientRect().top + window.scrollY - 84)); host.querySelector("h2").focus({ preventScroll: true });
    return true;
  }

  // ---------- ruling planets of this moment, for Lucknow ----------
  function ruling() {
    var box = $("kpNow"), n = 0; if (!box) return;
    (function w() {
      if (!(window.JTKP && window.BirthChartCalculator && typeof Astronomy !== "undefined")) { if (n++ < 80) setTimeout(w, 200); return; }
      try {
        var d = new Date(), r = window.JTKP.rulingPlanets(d, 26.85, 80.95), g = function (p) { return EN ? p : GR[p]; }, x = new Date(+d + 330 * 6e4), hm = ("0" + x.getUTCHours()).slice(-2) + ":" + ("0" + x.getUTCMinutes()).slice(-2);
        box.innerHTML = '<p class="rp-sm">' + T("लखनऊ, ", "Lucknow, ") + x.getUTCDate() + " " + MON[x.getUTCMonth()] + " " + x.getUTCFullYear() + ", " + timeText(hm) + "</p>" + tb([T("कहाँ से", "Taken from"), T("ग्रह", "Planet")], [[T("आज के वार का स्वामी", "Lord of the weekday"), g(r.day)], [T("चंद्र राशि का स्वामी", "Moon’s sign lord"), g(r.moonSign)], [T("चंद्र नक्षत्र का स्वामी", "Moon’s star lord"), g(r.moonStar)], [T("लग्न राशि का स्वामी", "Ascendant’s sign lord"), g(r.lagnaSign)], [T("लग्न नक्षत्र का स्वामी", "Ascendant’s star lord"), g(r.lagnaStar)]]) +
          '<button type="button" class="kn-lk">' + T("इस समय का फिर देखें", "Check again for this minute") + "</button>";
        box.querySelector("button").onclick = function () { ruling(); ga("kp_ruling_refresh"); };
      } catch (e) { /* the explanation stays */ }
    })();
  }
  window.JTKPForm = { check: check, result: result };
  function start() { form(); ruling(); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
