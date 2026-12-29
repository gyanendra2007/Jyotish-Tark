/* personal-tarot-reading.html (hi, en, bn): one question → checkout ("tarot", ₹49) → thank-you. The reading itself is written on malik-tarot.html.
   Illness, court, debt, betting and despair (jt-guard.js) are answered here and never sold a report. */
(function () {
  "use strict";
  var F = document.getElementById("ptForm"); if (!F) return;
  var LG = document.documentElement.lang, EN = LG === "en", BN = LG === "bn", CO = window.JTCheckout, G = window.JTGuard, $ = function (s) { return document.querySelector(s); };
  var T = function (h, e, b) { return EN ? e : BN ? b : h; }, WA = "https://wa.me/919236491389";
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var ga = function (n, p) { try { if (window.gtag) window.gtag("event", n, p || {}); } catch (e) { /* */ } };
  var q = $("#ptQ"), nm = $("#ptName"), box = $("#ptCare"), closed = false;
  // after payment everybody comes back to the Hindi or the English page: a Bengali buyer goes on to the Bengali one
  var paid = /[?&]jtpaid=tarot/.test(location.search);
  if (paid && LG === "hi") { try { if (localStorage.getItem("jt-tarot-lg") === "bn") { location.replace("/bn/personal-tarot-reading.html" + location.search); return; } } catch (e) { /* */ } }
  var NO = {
    ill: ["इस बात में डॉक्टर की सलाह सबसे पहले है। कार्ड यह नहीं बता सकते कि तबीयत कैसी रहेगी, इसलिए ऐसे सवाल पर हम टैरो रिपोर्ट नहीं बेचते।", "Here the doctor comes first. Cards cannot tell how someone's health will be, so we do not sell a tarot report for this question.", "এখানে ডাক্তারের পরামর্শই সবার আগে। কার্ড বলতে পারে না শরীর কেমন থাকবে, তাই এমন প্রশ্নে আমরা ট্যারো রিপোর্ট বিক্রি করি না।"],
    court: ["कोर्ट, तलाक या पुलिस का नतीजा कार्ड नहीं बता सकते, इसलिए ऐसे सवाल पर हम टैरो रिपोर्ट नहीं बेचते। अगला क़दम आपके वकील सबसे ठीक बता सकते हैं। घर में डर या मारपीट हो तो महिला हेल्पलाइन 181 और आपात नंबर 112 है।", "Cards cannot tell the result of a court, divorce or police matter, so we do not sell a tarot report for this question. Your lawyer can best explain the next step. If there is fear or violence at home, in India the women's helpline is 181 and the emergency number is 112.", "আদালত, বিবাহবিচ্ছেদ বা পুলিশের ফল কার্ড বলতে পারে না, তাই এমন প্রশ্নে আমরা ট্যারো রিপোর্ট বিক্রি করি না। পরের পদক্ষেপ আপনার উকিলই সবচেয়ে ভালো বলতে পারবেন। বাড়িতে ভয় বা মারধর থাকলে মহিলা হেল্পলাইন 181 আর জরুরি নম্বর 112।"],
    luck: ["शेयर, लॉटरी, सट्टा या अचानक धन के बारे में कार्ड नहीं बता सकते, इसलिए ऐसे सवाल पर हम टैरो रिपोर्ट नहीं बेचते।", "Cards cannot tell about shares, lotteries, betting or sudden money, so we do not sell a tarot report for this question.", "শেয়ার, লটারি, সাট্টা বা হঠাৎ টাকার কথা কার্ড বলতে পারে না, তাই এমন প্রশ্নে আমরা ট্যারো রিপোর্ট বিক্রি করি না।"],
    debt: ["क़र्ज़ की चिंता में हम आपसे और पैसे नहीं लेना चाहते, और कार्ड यह नहीं बता सकते कि क़र्ज़ कब उतरेगा। सबसे पहले सारे क़र्ज़ ब्याज के साथ लिखिए और बैंक से क़िस्त छोटी करने की बात कीजिए।", "When you are worried about debt we do not want to take more money from you, and cards cannot tell when a debt ends. First write down every loan with its interest, and ask the bank for smaller instalments.", "ঋণের চিন্তায় আমরা আপনার কাছ থেকে আরও টাকা নিতে চাই না, আর কার্ড বলতে পারে না ঋণ কবে মিটবে। আগে সব ঋণ সুদসহ লিখে ফেলুন, আর ব্যাংকের সঙ্গে কিস্তি ছোট করার কথা বলুন।"]
  }; NO.health = NO.ill;
  function bad(el, m) { var e = el.closest(".kn-r").querySelector(".kn-e"); e.textContent = m; e.hidden = !m; if (m) el.setAttribute("aria-invalid", "true"); else el.removeAttribute("aria-invalid"); return m ? el : null; }
  function care(t) {   // returns true when this question is not sold
    var c = G ? G.careWord(t) : "", k = G && !c ? G.kind(t) : "";
    if (!c && !k) { box.hidden = true; box.innerHTML = ""; return false; }
    var h = c ? esc(c).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").split(/\n\n+/).filter(function (x) { return !/^(चाहें तो मुझे|You can also write|চাইলে আমাকে)/.test(x); }) : [NO[k][EN ? 1 : BN ? 2 : 0]];
    box.innerHTML = h.map(function (x) { return "<p>" + x + "</p>"; }).join(""); box.hidden = false; box.focus({ preventScroll: true }); box.scrollIntoView({ block: "center" }); ga("tarot_report_refused", {}); return true;
  }
  function shut() { closed = true; $("#ptShut").hidden = false; F.querySelector("button[type=submit]").disabled = true; }
  q.addEventListener("input", function () { if (!box.hidden) { box.hidden = true; box.innerHTML = ""; } bad(q, ""); }); nm.addEventListener("input", function () { bad(nm, ""); });
  if (BN) F.querySelector('[name=ptL][value=bn]').checked = true;
  try { nm.value = localStorage.getItem("jt-tarot-nm") || ""; var p0 = new URLSearchParams(location.search).get("q"); if (p0) q.value = p0.slice(0, 400); } catch (e) { /* */ }
  F.addEventListener("submit", function (e) {
    e.preventDefault(); if (closed) return;
    var t = q.value.trim(), n = nm.value.trim(), f = null;
    if (n.length < 2) f = bad(nm, T("अपना नाम लिखिए।", "Write your name.", "আপনার নাম লিখুন।"));
    if (t.length < 8) f = bad(q, T("अपना सवाल थोड़ा खुलकर लिखिए।", "Write your question in a few words more.", "প্রশ্নটা আর একটু খুলে লিখুন।"));
    if (f) return f.focus();
    if (care(t)) return;
    var lg = F.querySelector("[name=ptL]:checked").value; try { localStorage.setItem("jt-tarot-lg", LG); localStorage.setItem("jt-tarot-nm", n); } catch (x) { /* */ }
    ga("tarot_report_start", { lang: lg });
    if (!CO || !CO.enabled()) { location.href = WA; return; }
    CO.pay("tarot", { name: n, lang: EN ? "en" : "hi", extra: { question: t, lang: lg } }, { nocode: true, title: T("टैरो रिपोर्ट", "Tarot report", "ট্যারো রিপোর্ট"),
      foot: T("सुरक्षित ऑनलाइन भुगतान। रिपोर्ट 24 घंटे में इसी WhatsApp नंबर पर आएगी।", "Secure online payment. The report comes to this WhatsApp number within 24 hours.", "নিরাপদ অনলাইন পেমেন্ট। রিপোর্ট ২৪ ঘণ্টার মধ্যে এই WhatsApp নম্বরে আসবে।") });
  });
  if (paid && CO) CO.confirm("tarot", function (o, oid) {
    var x = (o && o.extra) || {}, b = $("#ptThanks"), m = T("नमस्ते, मेरी टैरो रिपोर्ट के बारे में पूछना था। ऑर्डर: ", "Hello, I have a question about my tarot report. Order: ", "নমস্কার, আমার ট্যারো রিপোর্ট নিয়ে জানার ছিল। অর্ডার: ") + oid;
    b.innerHTML = "<h2 tabindex=\"-1\">" + T("आपका सवाल पहुँच गया, धन्यवाद", "Your question has reached us, thank you", "আপনার প্রশ্ন পৌঁছে গেছে, ধন্যবাদ") + "</h2>" + (x.question ? "<p><b>" + T("सवाल", "Question", "প্রশ্ন") + ":</b> " + esc(x.question) + "</p>" : "") +
      "<p>" + T("ज्योतिषी ज्ञानेंद्र सिंह तोमर 24 घंटे के भीतर रिपोर्ट की PDF आपके WhatsApp नंबर", "Astrologer Gyanendra Singh Tomar will send the report as a PDF within 24 hours to your WhatsApp number", "জ্যোতিষী জ্ঞানেন্দ্র সিং তোমর ২৪ ঘণ্টার মধ্যে রিপোর্টের PDF পাঠাবেন আপনার WhatsApp নম্বরে") + (o && o.phone ? " <b>" + esc(o.phone) + "</b>" : "") + T(" पर भेजेंगे।", ".", "।") + "</p>" +
      "<p>" + T("ऑर्डर नंबर", "Order number", "অর্ডার নম্বর") + ": <b data-bn-skip>" + esc(oid) + '</b></p><p><a class="kn-lk" target="_blank" rel="noopener" href="' + WA + "?text=" + encodeURIComponent(m) + '">' + T("नंबर ग़लत है या कुछ जोड़ना है? WhatsApp कीजिए", "Wrong number, or something to add? Write on WhatsApp", "নম্বর ভুল বা কিছু যোগ করার আছে? WhatsApp করুন") + "</a></p>";
    b.hidden = false; $("#form").hidden = true; b.querySelector("h2").focus({ preventScroll: true }); b.scrollIntoView({ block: "start" });
  }, EN ? "en" : "hi");
  else if (CO && CO.enabled()) CO.post("tarotopen", {}).then(function (r) { if (r && r.ok && r.open === false) shut(); }).catch(function () { /* the server says it again at checkout */ });
})();
