/* Jyotish Tark: gift kundali page (hi, en, bn). The gift page is written first and seen live, then the birth details, then one pay button.
   The page printed in the report is made by sampurna-auto.js (giftCover) in the language of the report. What is typed stays on this phone. */
(function () {
  "use strict";
  var S = window.JTStore, f = document.getElementById("gfForm"); if (!S || !f) return;
  var C = S.C, $ = S.$, esc = S.esc, G = document.documentElement.lang, EN = G === "en", BN = G === "bn", T = function (h, e, b) { return EN ? e : BN ? b : h; }, KEY = "jt-gift-page";
  // words of the gift page: Hindi or English, as the report
  var OCC = { bday: ["जन्मदिन की हार्दिक शुभकामनाएँ", "Happy birthday"], baby: ["नन्हे मेहमान के आगमन की बधाई", "Congratulations on the new arrival"], wed: ["विवाह की मंगल कामनाएँ", "Best wishes on the wedding"], home: ["गृह प्रवेश की शुभकामनाएँ", "Best wishes for the new home"], ny: ["नववर्ष 2027 की शुभकामनाएँ", "Best wishes for the new year 2027"], any: ["शुभकामनाओं सहित", "With best wishes"] };
  var MSG = {
    bday: [["ईश्वर आपको लंबी आयु और ख़ुशियाँ दें।", "May God give you a long life and much happiness."], ["आने वाला साल आपके लिए नई ख़ुशियाँ लाए।", "May the year ahead bring you new joys."]],
    baby: [["नन्हे मेहमान को ढेर सारा प्यार और आशीर्वाद।", "Lots of love and blessings to the little one."], ["बड़े होकर इसे पढ़ना, हम सब तुम्हें बहुत चाहते हैं।", "Read this when you grow up. We all love you very much."]],
    wed: [["आप दोनों का साथ हमेशा बना रहे।", "May you always have each other."], ["नए जीवन की शुरुआत पर ढेर सारा आशीर्वाद।", "Many blessings as you begin a new life."]],
    home: [["नए घर में सुख, शांति और बरकत रहे।", "May your new home be full of peace and plenty."], ["यह घर हँसी और अपनों से भरा रहे।", "May this home be full of laughter and loved ones."]],
    ny: [["नया साल आपके और परिवार के लिए शुभ हो।", "May the new year be good for you and your family."], ["2027 में आपके मन की बात पूरी हो।", "May your heart’s wish come true in 2027."]],
    any: [["ईश्वर आपको सदा ख़ुश रखें।", "May God always keep you happy."], ["आपके लिए दिल से एक छोटी सी भेंट।", "A small gift for you, from the heart."]]
  };
  var occ = function () { return (f.querySelector("[name=gfO]:checked") || {}).value || "bday"; }, lang = function () { return (f.querySelector("[name=gfLang]:checked") || {}).value || (EN ? "en" : "hi"); };
  var nm = $("#gf1Name"), fr = $("#gfFrom"), ms = $("#gfMsg"), tm = $("#gf1Time"), pl = $("#gf1Place"), sx = $("#gf1Sex"), mr = $("#gf1Mar"), dmy = f.querySelector("[data-dmy]");
  C.placeSearch(pl, $("#gf1PlaceList"));

  function draw() {
    var en = lang() === "en", i = en ? 1 : 0, v = function (x) { return x.value.trim(); };
    $("#gfPrev").setAttribute("lang", en ? "en" : "hi");
    $("#gfPrev").innerHTML = '<p class="g1">' + (en ? "॥ Shri Ganeshaya Namah ॥" : "॥ श्री गणेशाय नमः ॥") + "</p><p>" + OCC[occ()][i] + '</p><p class="g2">' + (en ? "This birth chart is a gift, with love, for" : "यह जन्म कुंडली सप्रेम भेंट") + '</p><p class="g3">' + esc(v(nm) || (en ? "Their name" : "उनका नाम")) + "</p>" + (en ? "" : '<p class="g2">को</p>') + (v(ms) ? '<p class="g4">' + esc(v(ms)) + "</p>" : "") + '<p class="g2">' + (en ? "With love from" : "सप्रेम") + '</p><p class="g5">' + esc(v(fr) || (en ? "Your name" : "आपका नाम")) + "</p>";
    $("#gfMarR").hidden = occ() === "baby";
    var who = v(nm);   // asking the family for the birth time is the hard part of this gift
    $("#gfAsk").href = "https://wa.me/?text=" + encodeURIComponent(T("नमस्ते! एक छोटे से सरप्राइज़ के लिए " + (who ? who + " की " : "") + "जन्म तिथि, सही जन्म समय और जन्म का शहर बता दीजिए।", "Hello! For a small surprise, please tell me " + (who ? who + "’s " : "the ") + "date of birth, exact time of birth and city of birth.", "নমস্কার! একটি ছোট সারপ্রাইজের জন্য " + (who ? who + "-এর " : "") + "জন্মতারিখ, ঠিক জন্মসময় আর জন্মের শহর জানাবেন।"));
  }
  // only when the occasion or the language changes, or a tap on a message would lose its button
  function msgs() { var en = lang() === "en", i = en ? 1 : 0; $("#gfReady").innerHTML = MSG[occ()].map(function (m) { return '<button type="button" lang="' + (en ? "en" : "hi") + '">' + m[i] + "</button>"; }).join(""); }
  function keep() { S.ls.set(KEY, { o: occ(), n: nm.value, f: fr.value, m: ms.value, l: lang(), d: $("#gf1Dob").value, t: tm.value, p: pl.value, la: pl.dataset.lat, ln: pl.dataset.lng, s: sx.value, r: mr.value }); }
  function bad(el, m) { var e = el.closest(".kn-r").querySelector(".kn-e"); e.textContent = m; e.hidden = !m; if (m) el.setAttribute("aria-invalid", "true"); else el.removeAttribute("aria-invalid"); return m ? el : null; }

  function fine(el) { if (el.getAttribute("aria-invalid") && el !== pl && !el.closest("[data-dmy]") && el.value.trim()) bad(el, ""); }

  var k = S.ls.get(KEY);
  if (k) {
    var r = f.querySelector('[name=gfO][value="' + k.o + '"]'); if (r) r.checked = true; r = f.querySelector('[name=gfLang][value="' + k.l + '"]'); if (r) r.checked = true;
    nm.value = k.n || ""; fr.value = k.f || ""; ms.value = k.m || ""; tm.value = k.t || ""; sx.value = k.s || ""; mr.value = k.r || "single";
    if (k.d) { $("#gf1Dob").value = k.d; dmy.jt.from(); } if (k.p && k.la) { pl.value = k.p; pl.dataset.lat = k.la; pl.dataset.lng = k.ln; }
  }
  // a ready message follows the language and the occasion; the giver's own words are never touched
  var ready = function (x) { return Object.keys(MSG).some(function (o) { return MSG[o].some(function (m) { return m.indexOf(x) >= 0; }); }); };
  f.addEventListener("change", function (e) {
    if ((e.target.name === "gfO" || e.target.name === "gfLang") && ready(ms.value.trim())) { var j = 0, x = ms.value.trim(); Object.keys(MSG).forEach(function (o) { MSG[o].forEach(function (m, n) { if (m.indexOf(x) >= 0) j = n; }); }); ms.value = MSG[occ()][j][lang() === "en" ? 1 : 0]; }
    if (e.target.name) msgs();
    fine(e.target); draw(); keep();
  });
  f.addEventListener("input", function (e) { fine(e.target); draw(); keep(); });
  $("#gf1PlaceList").addEventListener("mousedown", function () { setTimeout(function () { if (pl.dataset.lat) bad(pl, ""); keep(); }, 60); });
  pl.addEventListener("blur", function () { setTimeout(function () { if (pl.dataset.lat) bad(pl, ""); keep(); }, 250); });
  $("#gfReady").addEventListener("click", function (e) { var b = e.target.closest("button"); if (!b) return; ms.value = b.textContent; draw(); keep(); S.ga("gift_ready_message", { occ: occ() }); });
  $("#gfAsk").addEventListener("click", function () { S.ga("gift_ask_family"); });
  msgs(); draw();

  f.addEventListener("submit", function (e) {
    e.preventDefault();
    var b = [bad(nm, nm.value.trim() ? "" : T("उनका नाम लिखिए।", "Write their name.", "তাঁর নাম লিখুন।")), bad(fr, fr.value.trim().length > 1 ? "" : T("अपना नाम लिखिए।", "Write your name.", "নিজের নাম লিখুন।")), dmy.jt.check(true), bad(tm, tm.value ? "" : T("जन्म समय लिखिए।", "Write the time of birth.", "জন্মসময় লিখুন।")), bad(pl, pl.dataset.lat ? "" : T("शहर सूची में से चुनिए।", "Choose the city from the list.", "তালিকা থেকে শহর বেছে নিন।")), bad(sx, sx.value ? "" : T("एक चुनिए।", "Choose one.", "একটি বেছে নিন।"))].filter(Boolean)[0];
    if (b) { b.focus(); return; }
    keep();
    var en = lang() === "en", gift = { from: fr.value.trim().slice(0, 60), msg: ms.value.trim().slice(0, 220), occ: OCC[occ()][en ? 1 : 0] }, title = en ? "Gift Kundali" : "गिफ्ट कुंडली", co = window.JTCheckout && window.JTCheckout.enabled() ? window.JTCheckout : null;
    S.ga("gift_pay_click");
    if (!co) { location.href = S.wa(en ? "Hello, I would like a Gift Kundali." : "नमस्ते, मुझे गिफ्ट कुंडली चाहिए।"); return; }
    co.pay("gift", { name: nm.value.trim(), dob: $("#gf1Dob").value, time: tm.value, place: pl.value.trim(), lat: parseFloat(pl.dataset.lat), lng: parseFloat(pl.dataset.lng), gender: sx.value, marital: occ() === "baby" ? "single" : mr.value, lang: en ? "en" : "hi", extra: { gift: gift } },
      { title: title, lang: en ? "en" : "hi", waNote: en ? "Gift: " + gift.occ + "\nFrom: " + gift.from + "\nMessage: " + gift.msg : "भेंट: " + gift.occ + "\nदेने वाले: " + gift.from + "\nसंदेश: " + gift.msg });
  });
})();
