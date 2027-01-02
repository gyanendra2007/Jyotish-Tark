/* Jyotish Tark: get my report again (hi, en, bn). 1) reports paid for on this phone (jt-buy-<order> kept by jt-checkout.js) open with one tap;
   2) otherwise order number + the mobile number used while paying (JTCheckout.lookup). Nothing is changed in the order. */
(function () {
  "use strict";
  var f = document.getElementById("mrForm"); if (!f) return;
  var $ = function (s) { return document.querySelector(s); }, G = document.documentElement.lang, EN = G === "en", BN = G === "bn", T = function (h, e, b) { return EN ? e : BN ? b : h; };
  var nb = function (x) { return BN ? String(x).replace(/\d/g, function (d) { return "০১২৩৪৫৬৭৮৯"[d]; }) : String(x); };
  var CO = window.JTCheckout, o = $("#mrOrder"), p = $("#mrPhone"), go = $("#mrGo"), er = $("#mrErr");
  var ga = function (n, d) { try { if (window.gtag) window.gtag("event", n, d || {}); } catch (e) { /* */ } };
  var NM = { vastu: ["वास्तु रिपोर्ट", "Vastu report", "বাস্তু রিপোর্ট"], hasta: ["हस्त रेखा रिपोर्ट", "Palm report", "হস্তরেখা রিপোর্ট"], hk: ["हाथ + कुंडली रिपोर्ट", "Hand + birth chart report", "হাত + কুণ্ডলী রিপোর্ট"], kp: ["KP रिपोर्ट", "KP report", "KP রিপোর্ট"], nm: ["अंक ज्योतिष रिपोर्ट", "Numerology report", "সংখ্যাতত্ত্ব রিপোর্ট"], sampurna: ["सम्पूर्ण कुंडली", "Full Kundali", "সম্পূর্ণ কুণ্ডলী"], upgrade: ["सम्पूर्ण कुंडली", "Full Kundali", "সম্পূর্ণ কুণ্ডলী"], prashna: ["प्रश्न रिपोर्ट", "Question report", "প্রশ্ন রিপোর্ট"], tarot: ["टैरो रिपोर्ट", "Tarot report", "ট্যারো রিপোর্ট"], mobile: ["मोबाइल नंबर रिपोर्ट", "Mobile number report", "মোবাইল নম্বর রিপোর্ট"], vp: ["आपका 2027", "Your 2027", "আপনার ২০২৭"], vivah: ["विवाह मिलान रिपोर्ट", "Marriage matching report", "বিবাহ মিলান রিপোর্ট"], milan: ["विवाह मिलान रिपोर्ट", "Marriage matching report", "বিবাহ মিলান রিপোর্ট"], prem: ["प्रेम जीवन रिपोर्ट", "Love life report", "প্রেম জীবন রিপোর্ট"], career: ["करियर रिपोर्ट", "Career report", "কেরিয়ার রিপোর্ট"], gochar: ["गुरु-शनि गोचर रिपोर्ट", "Jupiter–Saturn transit report", "বৃহস্পতি-শনি গোচর রিপোর্ট"], sadesati: ["साढ़ेसाती रिपोर्ट", "Sade Sati report", "সাড়েসাতি রিপোর্ট"], upay: ["उपाय रिपोर्ट", "Remedies report", "উপায় রিপোর্ট"], shiksha: ["शिक्षा रिपोर्ट", "Studies report", "শিক্ষা রিপোর্ট"], videsh: ["विदेश योग रिपोर्ट", "Going abroad report", "বিদেশ যোগ রিপোর্ট"], santan: ["संतान रिपोर्ट", "Children report", "সন্তান রিপোর্ট"], vsamay: ["विवाह समय रिपोर्ट", "Marriage timing report", "বিবাহ সময় রিপোর্ট"], gift: ["गिफ्ट कुंडली", "Gift kundali", "গিফট কুণ্ডলী"], family: ["परिवार वर्षफल 2027", "Family Varshphal 2027", "পরিবার বর্ষফল ২০২৭"], mahina: ["मेरा महीना", "My month", "আমার মাস"], mahinaek: ["मेरा महीना", "My month", "আমার মাস"], mahinaauto: ["मेरा महीना", "My month", "আমার মাস"], naam: ["शिशु नाम रिपोर्ट", "Baby name report", "শিশুর নাম রিপোর্ট"], muhurat: ["व्यक्तिगत मुहूर्त", "Personal muhurat", "ব্যক্তিগত মুহূর্ত"], calendar: ["दुकान का कैलेंडर", "Shop calendar", "দোকানের ক্যালেন্ডার"], kpack: ["सम्पूर्ण कुंडली + कॉल की बुकिंग", "Full Kundali + call booking", "সম্পূর্ণ কুণ্ডলী + কল বুকিং"], remedy: ["उपाय (संदेश)", "Remedies (message)", "উপায় (বার্তা)"], samay: ["जन्म समय सुधार", "Birth time correction", "জন্মসময় সংশোধন"] };
  ["calla", "callb", "callc", "videoa", "videob"].forEach(function (k) { NM[k] = ["कॉल की बुकिंग", "Call booking", "কল বুকিং"]; });
  var MO = T("जनवरी,फ़रवरी,मार्च,अप्रैल,मई,जून,जुलाई,अगस्त,सितंबर,अक्टूबर,नवंबर,दिसंबर", "January,February,March,April,May,June,July,August,September,October,November,December", "জানুয়ারি,ফেব্রুয়ারি,মার্চ,এপ্রিল,মে,জুন,জুলাই,আগস্ট,সেপ্টেম্বর,অক্টোবর,নভেম্বর,ডিসেম্বর").split(",");
  var RX = /^JT([A-Z]+?)(\d{12})[A-Z0-9]{4}/, url = function (k, id, lg) { var u = CO && CO.pageFor ? CO.pageFor(k, lg ? lg === "en" : EN) : ""; return u ? u + "?jtpaid=" + k + "&order_id=" + encodeURIComponent(id) : ""; };

  // ---------- paid for on this phone ----------
  var L = [];
  try { Object.keys(localStorage).forEach(function (x) { var id = x.indexOf("jt-buy-") === 0 ? x.slice(7) : "", m = RX.exec(id), k = m && m[1].toLowerCase(); if (k && NM[k] && url(k, id)) L.push({ id: id, k: k, t: m[2] }); }); } catch (e) { /* */ }
  L.sort(function (a, b) { return a.t < b.t ? 1 : -1; });
  if (L.length) {
    $("#mrHere").hidden = false;
    L.slice(0, 12).forEach(function (x) {
      var li = document.createElement("li"), a = document.createElement("a"), s = document.createElement("span"), b = document.createElement("b"), sm = document.createElement("small"), w = document.createElement("span");
      a.href = url(x.k, x.id); b.textContent = T.apply(null, NM[x.k]); sm.textContent = nb(+x.t.slice(4, 6)) + " " + MO[+x.t.slice(2, 4) - 1] + " " + nb("20" + x.t.slice(0, 2)) + " · " + x.id; w.textContent = T("खोलें", "Open", "খুলুন");
      s.appendChild(b); s.appendChild(sm); a.appendChild(s); a.appendChild(w); li.appendChild(a); a.setAttribute("data-bn-skip", ""); a.addEventListener("click", function () { ga("report_again", { how: "this_phone", product: x.k }); }); $("#mrList").appendChild(li);
    });
  }

  // ---------- order number + mobile number ----------
  function bad(el, m) { var e = el.closest(".kn-r").querySelector(".kn-e"); e.textContent = m; e.hidden = !m; if (m) el.setAttribute("aria-invalid", "true"); else el.removeAttribute("aria-invalid"); return m ? el : null; }
  var clean = function (v) { v = v.toUpperCase().replace(/\s+/g, ""); var m = /JT[A-Z]+\d{12}[A-Z0-9]{4}(?:-[A-Z])?/.exec(v); return m ? m[0] : v; };   // a whole SMS may be pasted
  function why(v) {
    if (!v) return T("ऑर्डर नंबर लिखिए।", "Write the order number.", "অর্ডার নম্বর লিখুন।");
    if (/^PAY_/.test(v)) return T("यह भुगतान का नंबर है। ऑर्डर नंबर JT से शुरू होता है।", "This is the payment number. The order number starts with JT.", "এটি পেমেন্ট নম্বর। অর্ডার নম্বর JT দিয়ে শুরু হয়।");
    if (/^\d{10,12}$/.test(v)) return T("यह UPI या मोबाइल नंबर लगता है। ऑर्डर नंबर JT से शुरू होता है।", "This looks like a UPI or mobile number. The order number starts with JT.", "এটি UPI বা মোবাইল নম্বর মনে হচ্ছে। অর্ডার নম্বর JT দিয়ে শুরু হয়।");
    return /^JT/.test(v) ? "" : T("ऑर्डर नंबर JT से शुरू होता है, दोबारा देखिए।", "The order number starts with JT. Please check it.", "অর্ডার নম্বর JT দিয়ে শুরু হয়, আবার দেখুন।");
  }
  function say(m, id) {
    er.textContent = m + " "; er.hidden = false; var a = document.createElement("a"); a.target = "_blank"; a.rel = "noopener"; a.textContent = T("WhatsApp पर मदद लें", "Get help on WhatsApp", "WhatsApp-এ সাহায্য নিন");
    a.href = "https://wa.me/919236491389?text=" + encodeURIComponent((EN ? "Hello, I need my report again. Order: " : "नमस्ते, मुझे अपनी रिपोर्ट दोबारा चाहिए। ऑर्डर: ") + id); er.appendChild(a);
  }
  [o, p].forEach(function (x) { x.addEventListener("input", function () { bad(x, ""); er.hidden = true; }); });
  o.addEventListener("change", function () { o.value = clean(o.value); });
  try { p.value = (JSON.parse(localStorage.getItem("jt_contact") || "{}") || {}).p || ""; } catch (e) { /* */ }
  var qs = new URLSearchParams(location.search).get("order"); if (qs) o.value = clean(qs);
  f.addEventListener("submit", function (e) {
    e.preventDefault(); er.hidden = true; var id = clean(o.value); o.value = id;
    var x = [bad(o, why(id)), bad(p, p.value.replace(/\D/g, "").length >= 8 ? "" : T("मोबाइल नंबर लिखिए।", "Write the mobile number.", "মোবাইল নম্বর লিখুন।"))].filter(Boolean)[0]; if (x) { x.focus(); return; }
    if (!CO || !CO.enabled()) { say(T("यह सुविधा अभी नहीं चल रही।", "This is not working right now.", "এই সুবিধা এখন চলছে না।"), id); return; }
    var w = go.textContent; go.disabled = true; go.textContent = T("ऑर्डर देख रहे हैं…", "Looking for the order…", "অর্ডার দেখা হচ্ছে…");
    CO.lookup(id, p.value.trim()).then(function (r) {
      var k = r && r.ok && r.paid && r.order ? r.order.product : "", u = k ? url(k, id, r.order.lang) : "";
      if (u) { ga("report_again", { how: "lookup", product: k }); location.href = u; return; }
      ga("report_again_fail", { why: (r && r.error) || "unpaid" });
      if (r && r.error === "phone") { bad(p, T("यह नंबर इस ऑर्डर से मेल नहीं खाता। वही नंबर लिखिए जो भुगतान के समय दिया था।", "This number does not match the order. Use the number you gave while paying.", "এই নম্বর অর্ডারের সঙ্গে মিলছে না। পেমেন্টের সময় দেওয়া নম্বরটি লিখুন।")); p.focus(); }
      else if (r && r.error === "not found") { bad(o, T("यह ऑर्डर नंबर नहीं मिला, दोबारा देखिए।", "This order number was not found. Please check it.", "এই অর্ডার নম্বর পাওয়া যায়নি, আবার দেখুন।")); o.focus(); }
      else say(T("इस ऑर्डर का भुगतान पूरा नहीं दिखता।", "The payment of this order does not look complete.", "এই অর্ডারের পেমেন্ট সম্পূর্ণ দেখাচ্ছে না।"), id);
    }).catch(function () { say(T("इंटरनेट की दिक्कत है, दोबारा कोशिश कीजिए।", "Internet problem, please try again.", "ইন্টারনেটের সমস্যা, আবার চেষ্টা করুন।"), id); }).then(function () { go.disabled = false; go.textContent = w; });
  });
})();
