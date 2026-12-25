/* Jyotish Tark: KP prashna page (hi, en, bn): topic, question, a number from 1 to 249 → JTKPAI.showPrashna().
   The same question within 24 hours keeps its first number and moment (KP: one matter is asked once). */
(function () {
  "use strict";
  var f = document.getElementById("kpqForm"); if (!f) return;
  var G = document.documentElement.lang, en = G === "en", bn = G === "bn", T = function (h, e, b) { return en ? e : bn ? b : h; }, KEY = "jt-kpq", DAY = 864e5, qi = f.kpqText, ni = f.kpqNum, ex = document.getElementById("kpqEx");
  var ga = function (n, p) { try { if (window.gtag) window.gtag("event", n, p || {}); } catch (e) { /* */ } };
  function old() { try { return JSON.parse(localStorage.getItem(KEY) || "[]").filter(function (x) { return Date.now() - x.when < DAY; }); } catch (e) { return []; } }
  var norm = function (s) { return String(s || "").toLowerCase().replace(/[\s?।.,!]+/g, " ").trim(); };
  // two ready questions for each topic, asked the way KP can answer
  var EX = {
    marriage: T("क्या यह रिश्ता पक्का होगा?|मेरी शादी कब तय होगी?", "Will this match be settled?|When will my marriage be fixed?", "এই সম্বন্ধ কি পাকা হবে?|আমার বিয়ে কবে ঠিক হবে?"),
    love: T("क्या हमारा रिश्ता आगे बढ़ेगा?|क्या घरवाले मानेंगे?", "Will our relationship move forward?|Will the family agree?", "আমাদের সম্পর্ক কি এগোবে?|বাড়ির লোক কি রাজি হবেন?"),
    job: T("क्या यह नौकरी मिलेगी?|नई नौकरी कब मिलेगी?", "Will I get this job?|When will I get a new job?", "এই চাকরিটা কি পাব?|নতুন চাকরি কবে পাব?"),
    exam: T("क्या इस परीक्षा में सफलता मिलेगी?|क्या मनचाहे कॉलेज में दाख़िला मिलेगा?", "Will I pass this exam?|Will I get into the college I want?", "এই পরীক্ষায় কি সফল হব?|পছন্দের কলেজে কি ভর্তি হতে পারব?"),
    money: T("क्या रुका पैसा वापस मिलेगा?|पैसा कब मिलेगा?", "Will I get my money back?|When will the money come?", "আটকে থাকা টাকা কি ফেরত পাব?|টাকা কবে পাব?"),
    home: T("क्या यह घर हमें मिलेगा?|गाड़ी कब ले पाएँगे?", "Will we get this house?|When can we buy a vehicle?", "এই বাড়িটা কি আমরা পাব?|গাড়ি কবে কিনতে পারব?"),
    abroad: T("क्या वीज़ा मिल जाएगा?|विदेश कब जाना होगा?", "Will I get the visa?|When will I go abroad?", "ভিসা কি পাব?|বিদেশে কবে যাওয়া হবে?"),
    lost: T("क्या खोई चीज़ मिल जाएगी?|खोई चीज़ कब मिलेगी?", "Will I find what I lost?|When will I find it?", "হারানো জিনিস কি পাব?|হারানো জিনিস কবে পাব?")
  };
  function say(el, m) { var r = el.closest(".kn-r"), e = r.querySelector(".kn-e"); e.textContent = m; e.hidden = !m; if (m) { el.setAttribute("aria-invalid", "true"); el.focus(); } else el.removeAttribute("aria-invalid"); return false; }
  f.addEventListener("change", function (e) {
    if (e.target.name !== "kpqT") return; say(e.target, "");
    ex.innerHTML = ""; EX[e.target.value].split("|").forEach(function (q) { var b = document.createElement("button"); b.type = "button"; b.textContent = q; ex.appendChild(b); }); ex.hidden = false;
  });
  ex.addEventListener("click", function (e) { var b = e.target.closest("button"); if (!b) return; qi.value = b.textContent; say(qi, ""); ni.focus(); ga("kpq_example"); });
  qi.addEventListener("input", function () { say2(qi); }); ni.addEventListener("input", function () { say2(ni); });
  function say2(el) { var e = el.closest(".kn-r").querySelector(".kn-e"); e.hidden = true; e.textContent = ""; el.removeAttribute("aria-invalid"); }
  f.addEventListener("submit", function (e) {
    e.preventDefault();
    var tp = f.querySelector("[name=kpqT]:checked"), q = qi.value.trim(), raw = ni.value.trim().replace(/[०-९]/g, function (d) { return d.charCodeAt(0) - 2406; }).replace(/[০-৯]/g, function (d) { return d.charCodeAt(0) - 2534; }), n = Number(raw);
    if (/(कब मर|मृत्यु|मौत|मर जा|मरना|आत्महत्या|ख़?ुदकुशी|जान दे|जीना नहीं|जीने का मन|suicide|\bdie\b|\bdeath\b|\bkill|end my life|marna|মৃত্যু|মরে|মরতে|মারা যা|আত্মহত্যা|বাঁচতে চাই না)/i.test(q)) return say(qi, T("इस विषय का उत्तर हम ज्योतिष से नहीं देते। अगर मन बहुत भारी है तो किसी अपने से या टेली-मानस 14416 पर अभी बात कीजिए।", "We do not answer this through astrology. If things feel very heavy, please talk to someone close to you, or in India call Tele-MANAS on 14416 now.", "এই বিষয়ে আমরা জ্যোতিষ থেকে উত্তর দিই না। মন খুব ভারী লাগলে এখনই কাছের কারও সঙ্গে বা টেলি-মানস 14416 নম্বরে কথা বলুন।"));
    if (!tp) return say(f.querySelector("[name=kpqT]"), T("विषय चुनिए।", "Choose a topic.", "বিষয় বেছে নিন।"));
    if (q.length < 6) return say(qi, T("अपना सवाल लिखिए, या ऊपर दिए सवालों में से एक चुनिए।", "Write your question, or choose one of those above.", "নিজের প্রশ্ন লিখুন, বা উপরের একটি বেছে নিন।"));
    if (/(सट्ट|जुआ|जुए|लॉटरी|मटका|satta|matka|lottery|\bbet(s|ting)?\b|gambl|बीमारी|रोग|कैंसर|ऑपरेशन|गर्भ|सेहत|तबीयत|तबियत|इलाज|pregnan|cancer|disease|illness|surgery|my health|সাট্টা|জুয়া|লটারি|অসুখ|অসুস্থ|রোগ|ক্যান্সার|অপারেশন|গর্ভ|চিকিৎসা)/i.test(q.normalize("NFC"))) return say(qi, T("सेहत और सट्टे के सवाल यहाँ नहीं लिए जाते। सेहत के लिए डॉक्टर से मिलिए।", "Health and gambling questions are not taken here. For health, please see a doctor.", "স্বাস্থ্য ও জুয়ার প্রশ্ন এখানে নেওয়া হয় না। স্বাস্থ্যের জন্য ডাক্তার দেখান।"));
    var at = window.JTKPAI && window.JTKPAI.askedTime && window.JTKPAI.askedTime(q, new Date(), en || bn);
    if (at && at.past) return say(qi, T(at.txt.replace(/ तक$/, "") + " तो बीत चुका है। सवाल में आगे का समय लिखिए, या समय हटा दीजिए।", at.txt + " has already passed. Please write a time ahead, or leave the time out.", "প্রশ্নে লেখা সময় পেরিয়ে গেছে। সামনের সময় লিখুন, বা সময়টা বাদ দিন।"));
    if (!/^\d+$/.test(raw) || n < 1 || n > 249) return say(ni, T("1 से 249 के बीच कोई एक अंक लिखिए।", "Write one number between 1 and 249.", "১ থেকে ২৪৯-এর মধ্যে একটি সংখ্যা লিখুন।"));
    var er = document.getElementById("kpqErr"), b = f.querySelector("[type=submit]"), lab = b.textContent, topic = tp.value; er.hidden = true;
    var list = old(), was = list.filter(function (x) { return x.topic === topic && norm(x.q) === norm(q); })[0], me = was || { topic: topic, q: q.slice(0, 200), n: n, when: Date.now() };
    if (!was) try { localStorage.setItem(KEY, JSON.stringify(list.concat(me).slice(-20))); } catch (x) { /* works without it */ }
    var end = function (m) { b.disabled = false; b.textContent = lab; if (m) { er.textContent = m; er.hidden = false; } };
    b.disabled = true; b.textContent = T("कुंडली बन रही है…", "Making the chart…", "কুণ্ডলী তৈরি হচ্ছে…");
    var t = 0; (function go() {
      if (window.JTKP && window.JTKPAI && window.JTSaar && typeof Astronomy !== "undefined") {
        try { window.JTKPAI.showPrashna({ topic: me.topic, q: me.q, n: me.n, when: me.when, lang: en ? "en" : "hi", again: !!was }); end(); } catch (x) { console.error(x); end(T("कुंडली नहीं बन पाई। पेज दोबारा खोलकर कोशिश कीजिए।", "The chart could not be made. Please reload the page and try again.", "কুণ্ডলী তৈরি করা গেল না। পাতাটি আবার খুলে চেষ্টা করুন।")); }
      } else if (t++ < 60) setTimeout(go, 150); else end(T("पेज पूरा नहीं खुला। इंटरनेट देखकर दोबारा कोशिश कीजिए।", "The page did not load fully. Please check your connection and try again.", "পাতা পুরো খোলেনি। ইন্টারনেট দেখে আবার চেষ্টা করুন।"));
    })();
  });
})();
