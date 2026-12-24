/* Jyotish Tark — KP prashna on the KP page: topic, question, a number from 1 to 249 → JTKPAI.showPrashna().
   The same question within 24 hours keeps its first number and moment (KP: one matter is asked once). */
(function () {
  "use strict";
  var f = document.getElementById("kpqForm"); if (!f) return;
  var en = /^en/.test(document.documentElement.lang), T = function (h, e) { return en ? e : h; }, KEY = "jt-kpq", DAY = 864e5, topic = "", err = document.getElementById("kpqErr");
  function old() { try { return JSON.parse(localStorage.getItem(KEY) || "[]").filter(function (x) { return Date.now() - x.when < DAY; }); } catch (e) { return []; } }
  var norm = function (s) { return String(s || "").toLowerCase().replace(/[\s?।.,!]+/g, " ").trim(); };
  function say(t) { err.textContent = t; err.hidden = !t; }
  f.addEventListener("click", function (e) {
    var b = e.target.closest("[data-kpq]"); if (!b) return; topic = b.dataset.kpq; say("");
    f.querySelectorAll("[data-kpq]").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
  });
  f.addEventListener("submit", function (e) {
    e.preventDefault();
    var q = f.kpqText.value.trim(), raw = f.kpqNum.value.trim().replace(/[०-९]/g, function (d) { return d.charCodeAt(0) - 2406; }), n = Number(raw);
    if (!topic) return say(T("पहले ऊपर से विषय चुनिए।", "Please choose a topic first."));
    if (/(कब मर|मृत्यु|मौत|मर जा|आत्महत्या|जान दे|suicide|\bdie\b|death|\bkill)/i.test(q)) return say(T("इस विषय का उत्तर हम ज्योतिष से नहीं देते। अगर मन बहुत भारी है तो किसी अपने से या टेली-मानस 14416 पर अभी बात कीजिए।", "We do not answer this through astrology. If things feel very heavy, please talk to someone close to you, or in India call Tele-MANAS on 14416 now."));
    if (/(सट्टा|जुआ|लॉटरी|मटका|satta|matka|lottery|\bbet(s|ting)?\b|gambl|बीमारी|रोग|कैंसर|ऑपरेशन|गर्भ|pregnan|cancer|disease|surgery)/i.test(q)) return say(T("सेहत और सट्टे के सवाल यहाँ नहीं लिए जाते। सेहत के लिए डॉक्टर से मिलिए।", "Health and gambling questions are not taken here. For health, please see a doctor."));
    if (!/^\d+$/.test(raw) || n < 1 || n > 249) return say(T("1 से 249 के बीच कोई एक अंक लिखिए।", "Write one number between 1 and 249."));
    var at = window.JTKPAI && window.JTKPAI.askedTime && window.JTKPAI.askedTime(q, new Date(), en);
    if (at && at.past) return say(T(at.txt.replace(/ तक$/, "") + " तो बीत चुका है। सवाल में आगे का समय लिखिए, या समय हटा दीजिए।", at.txt + " has already passed. Please write a time ahead, or leave the time out."));
    say("");
    var list = old(), was = list.filter(function (x) { return x.topic === topic && norm(x.q) === norm(q); })[0], me = was || { topic: topic, q: q.slice(0, 200), n: n, when: Date.now() };
    if (!was) try { localStorage.setItem(KEY, JSON.stringify(list.concat(me).slice(-20))); } catch (x) { /* works without it */ }
    var t = 0; (function go() {
      if (window.JTKP && window.JTKPAI && window.JTSaar && typeof Astronomy !== "undefined") {
        try { window.JTKPAI.showPrashna({ topic: me.topic, q: me.q, n: me.n, when: me.when, lang: en ? "en" : "hi", again: !!was }); } catch (x) { say(T("कुंडली नहीं बन पाई। पेज दोबारा खोलकर कोशिश कीजिए।", "The chart could not be made. Please reload the page and try again.")); }
      } else if (t++ < 60) setTimeout(go, 150); else say(T("पेज पूरा नहीं खुला। इंटरनेट देखकर दोबारा कोशिश कीजिए।", "The page did not load fully. Please check your connection and try again."));
    })();
  });
})();
