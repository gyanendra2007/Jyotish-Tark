/* Jyotish Tark: contact page (hi, en, bn). The message is written here and goes out from the visitor's own WhatsApp or mail app; nothing is stored. */
(function () {
  "use strict";
  var f = document.getElementById("ctForm"); if (!f) return;
  var $ = function (s) { return document.querySelector(s); }, G = document.documentElement.lang, EN = G === "en", BN = G === "bn", T = function (h, e, b) { return EN ? e : BN ? b : h; };
  var tp = $("#ctTopic"), n = $("#ct1Name"), m = $("#ctMsg"), hint = $("#ctHint"), mail = $("#ctMail");
  var ga = function (to) { try { if (window.gtag) window.gtag("event", "contact_action", { to: to, topic: tp.value }); } catch (e) { /* */ } };
  // what to write for each matter, and the page that answers it at once
  var H = {
    report: [T("ऑर्डर नंबर या भुगतान वाला मोबाइल नंबर भी लिखिए।", "Please add your order number or the mobile number you paid with.", "অর্ডার নম্বর বা যে মোবাইল নম্বর দিয়ে পেমেন্ট করেছেন সেটিও লিখুন।"), "my-report.html", T("रिपोर्ट ख़ुद दोबारा खोलें", "Open your report again yourself", "নিজেই রিপোর্ট আবার খুলুন")],
    pay: [T("राशि, तारीख़ और भुगतान का नंबर (UPI Ref) लिखिए। स्क्रीनशॉट WhatsApp में साथ भेजिए।", "Write the amount, the date and the payment number (UPI Ref). Attach the screenshot in WhatsApp.", "টাকার অঙ্ক, তারিখ ও পেমেন্ট নম্বর (UPI Ref) লিখুন। স্ক্রিনশট WhatsApp-এ সঙ্গে পাঠান।"), "refund.html", T("रिफ़ंड के नियम देखें", "See the refund rules", "রিফান্ডের নিয়ম দেখুন")],
    consult: [T("कुंडली पर बात के लिए कॉल बुक करनी होती है। यहाँ बुकिंग से जुड़ा सवाल पूछिए।", "To talk about your chart you need to book a call. Ask questions about booking here.", "কুণ্ডলী নিয়ে কথা বলতে কল বুক করতে হয়। এখানে বুকিং নিয়ে প্রশ্ন করুন।"), "consultation.html", T("शुल्क और बुकिंग देखें", "See fees and booking", "ফি ও বুকিং দেখুন")],
    other: ["", "", ""]
  };
  function draw() {
    var h = H[tp.value]; hint.hidden = !(h && h[0]); if (hint.hidden) return;
    hint.textContent = h[0] + " "; var a = document.createElement("a"), l = $('#fast a[href$="' + h[1] + '"]'); a.href = l ? l.getAttribute("href") : h[1]; a.textContent = h[2]; hint.appendChild(a);
  }
  function err(el, t) { var e = el.closest(".kn-r").querySelector(".kn-e"); e.textContent = t; e.hidden = !t; if (t) el.setAttribute("aria-invalid", "true"); else el.removeAttribute("aria-invalid"); }
  function text() {
    if (m.value.trim().length < 3) { err(m, T("अपनी बात लिखिए।", "Write your message.", "আপনার কথা লিখুন।")); m.focus(); return ""; } err(m, "");
    var o = tp.options[tp.selectedIndex], t = tp.value ? o.getAttribute(EN ? "data-en" : "data-hi") : "";
    return (EN ? "Hello Jyotish Tark," : "नमस्ते,") + (t ? "\n" + (EN ? "About: " : "विषय: ") + t : "") + "\n\n" + m.value.trim() + (n.value.trim() ? "\n\n" + (EN ? "Name: " : "नाम: ") + n.value.trim() : "") + "\n(jyotishtark.in)";
  }
  try { n.value = (JSON.parse(localStorage.getItem("jt_me") || "{}") || {}).name || ""; } catch (e) { /* */ }
  tp.addEventListener("change", draw); m.addEventListener("input", function () { if (m.value.trim()) err(m, ""); }); draw();
  function done(t) { var d = $("#ctDone"); d.textContent = t; d.hidden = false; }
  f.addEventListener("submit", function (e) {
    e.preventDefault(); var t = text(); if (!t) return; ga("whatsapp_form");
    var u = "https://wa.me/919236491389?text=" + encodeURIComponent(t), w = window.open(u, "_blank"); if (w) w.opener = null; else location.href = u;
    done(T("WhatsApp में संदेश तैयार है। वहाँ Send दबाइए, तभी हम तक पहुँचेगा।", "Your message is ready in WhatsApp. Tap Send there; only then does it reach us.", "WhatsApp-এ বার্তা তৈরি আছে। সেখানে Send চাপুন, তবেই আমাদের কাছে পৌঁছবে।"));
  });
  mail.addEventListener("click", function () {
    var t = text(); if (!t) return; ga("email_form");
    location.href = "mailto:contact@jyotishtark.in?subject=" + encodeURIComponent("Jyotish Tark" + (tp.value ? ": " + tp.options[tp.selectedIndex].getAttribute("data-en") : "")) + "&body=" + encodeURIComponent(t);
    done(T("ईमेल ऐप में संदेश तैयार है। वहाँ भेजें दबाइए।", "Your message is ready in your mail app. Send it from there.", "ইমেল অ্যাপে বার্তা তৈরি আছে। সেখান থেকে পাঠান।"));
  });
  document.addEventListener("click", function (e) { var a = e.target.closest && e.target.closest("[data-ct]"); if (a) ga(a.getAttribute("data-ct")); });
})();
