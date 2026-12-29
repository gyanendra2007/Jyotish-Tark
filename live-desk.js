/* live-desk.html, only for the owner: runs the live kundali show by itself.
   The line of people comes from liveLine() in Code.gs. For the next two in the line the chart is worked out in this browser (JTAI.deskFacts, the same
   Vedic engine, rules and facts as the chat), kundliDesk() writes the answer, and reel-voice.js makes the voice, all before their turn, so there is no gap.
   The picture is live-stage.html in a second window; it only gets the first name, the question and the chart, never the birth details. */
(function () {
  "use strict";
  var R = document.getElementById("ldApp"); if (!R) return;
  var API = "https://script.google.com/macros/s/AKfycbw1dACJE9HKwOxwmsMlTJQWP3mQ2BsoIXme2FpHO1WnWut2O3_4slsNQkM1RlKCfgNr/exec", J = window.JTCalc, G = window.JTGuard, V = window.JTReelVoice, N = V.N;
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var ls = function (k, v) { try { if (v === undefined) return localStorage.getItem(k) || ""; localStorage.setItem(k, v); } catch (e) { /* */ } return ""; };
  var $ = function (s) { return R.querySelector(s); }, wait = function (ms) { return new Promise(function (r) { later(r, ms); }); };
  // Chrome slows the timers of a tab that is not in front, down to one a minute; a worker keeps time
  var wk = null, wn = 0, wf = {}; try { wk = new Worker(URL.createObjectURL(new Blob(["onmessage=function(e){setTimeout(function(){postMessage(e.data[0])},e.data[1])}"], { type: "text/javascript" }))); wk.onmessage = function (e) { var f = wf[e.data]; delete wf[e.data]; if (f) f(); }; } catch (e) { wk = null; }
  function later(f, ms) { if (!wk) return setTimeout(f, ms); wf[++wn] = f; wk.postMessage([wn, ms]); }
  function api(action, x) { return fetch(API, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, signal: AbortSignal.timeout(90000), body: JSON.stringify(Object.assign({ action: action, owner: ls("jt-owner") || undefined, key: ls("jt-wadmin-key") || undefined }, x)) }).then(function (r) { return r.json(); }).then(function (r) { if (!r || !r.ok) throw r || {}; return r; }); }
  var line = function (op, x) { return api("liveline", Object.assign({ op: op }, x || {})); };

  var LINE = [], P = {}, open = true, form = false, on = false, paused = false, skip = false, ending = false, call = null, t0 = 0, now = null, spoken = 0, stage = null, stageAt = 0, scene = null, openEd = {}, LINK = "jyotishtark.in/live";
  var bc = window.BroadcastChannel ? new BroadcastChannel("jt-live") : null;
  if (bc) bc.onmessage = function (e) { if (e.data && e.data.t === "hello") { stageAt = Date.now(); if (scene) bc.postMessage({ t: "s", s: scene }); top(); } };
  var L3 = function (l, h, e, b) { return l === "en" ? e : l === "bn" ? b : h; };

  // ---------- the voice, played here; the stage window has no sound of its own
  var ac = null, an = null, src = null, drone = null;
  function audio() { if (ac) return ac.resume(); ac = new (window.AudioContext || window.webkitAudioContext)(); an = ac.createAnalyser(); an.fftSize = 512; an.connect(ac.destination);
    var d = new Uint8Array(512); setInterval(function () { if (!bc || !src) return; an.getByteTimeDomainData(d); var s = 0; for (var i = 0; i < 512; i++) s += Math.pow((d[i] - 128) / 128, 2); bc.postMessage({ t: "v", v: Math.sqrt(s / 512) }); }, 80); return ac.resume(); }
  // a very quiet tanpura-like note under the voice, made here, nobody's recording
  function hum(yes) { if (!yes) { if (drone) { drone.g.gain.linearRampToValueAtTime(0, ac.currentTime + 1); var z = drone; setTimeout(function () { z.o.forEach(function (x) { x.stop(); }); }, 1200); drone = null; } return; }
    if (drone || !ac) return; var g = ac.createGain(), o = [130.8, 196, 261.6, 261.9].map(function (f, i) { var x = ac.createOscillator(), q = ac.createGain(), l = ac.createOscillator(), m = ac.createGain(); x.type = i ? "triangle" : "sine"; x.frequency.value = f; q.gain.value = 0.25; l.frequency.value = 0.09 + i * 0.05; m.gain.value = 0.18; l.connect(m); m.connect(q.gain); x.connect(q); q.connect(g); x.start(); l.start(); return x; }); g.gain.value = 0; g.gain.linearRampToValueAtTime(0.022, ac.currentTime + 2); g.connect(ac.destination); drone = { g: g, o: o }; }
  var el = null, over = null;
  function speed() { return Number(ls("jt_live_sp")) || 1.2; }
  function play(a) {
    return new Promise(function (y) {
      if (!a) return y(); if (!el) { el = new Audio(); el.preservesPitch = true; ac.createMediaElementSource(el).connect(an); }
      var u = URL.createObjectURL(a.blob), done = false; over = function () { if (done) return; done = true; src = over = null; el.onended = el.onerror = null; el.pause(); URL.revokeObjectURL(u); y(); };
      el.src = u; el.defaultPlaybackRate = el.playbackRate = speed(); el.onended = el.onerror = over; src = el; var f = over; ac.resume(); el.play().catch(function (e) { console.error(e); f(); });
      // never stuck: if the end is not reported, go on
      (function watch(t) { later(function () { if (done || over !== f) return; if (paused) return watch(t); if (t <= 0) return f(); watch(t - 1); }, 1000); })(Math.ceil(a.sec / speed()) + 4);
    });
  }
  function hush() { if (over) over(); }
  // long silences inside the voice are cut to a short breath, then it is kept as a small sound file
  function pack(a) {
    var d = a.data, r = a.rate, w = Math.round(r * 0.01), keep = 22, o = new Int16Array(d.length), n = 0, q = 0, i, k;
    for (i = 0; i + w <= d.length; i += w) { var m = 0; for (k = 0; k < w; k++) { var v = d[i + k]; if (v < 0) v = -v; if (v > m) m = v; } q = m < 0.012 ? q + 1 : 0; if (q > keep || (q && n === 0)) continue; for (k = 0; k < w; k++) o[n++] = Math.max(-1, Math.min(1, d[i + k])) * 32767; }
    var h = new DataView(new ArrayBuffer(44)), t = function (p, x) { for (var c = 0; c < x.length; c++) h.setUint8(p + c, x.charCodeAt(c)); }; t(0, "RIFF"); h.setUint32(4, 36 + n * 2, true); t(8, "WAVEfmt "); h.setUint32(16, 16, true); h.setUint16(20, 1, true); h.setUint16(22, 1, true); h.setUint32(24, r, true); h.setUint32(28, r * 2, true); h.setUint16(32, 2, true); h.setUint16(34, 16, true); t(36, "data"); h.setUint32(40, n * 2, true);
    return { blob: new Blob([h, o.subarray(0, n)], { type: "audio/wav" }), sec: n / r };
  }
  // stories and lessons are the same every time: their voice is kept in this browser, so a second evening needs no waiting
  var idb = null;
  function store() { return idb = idb || new Promise(function (y) { try { var r = indexedDB.open("jt-live", 1); r.onupgradeneeded = function () { r.result.createObjectStore("v"); }; r.onsuccess = function () { y(r.result); }; r.onerror = function () { y(null); }; } catch (e) { y(null); } }); }
  function old(k) { return store().then(function (d) { return d ? new Promise(function (y) { var q = d.transaction("v").objectStore("v").get(k); q.onsuccess = function () { y(q.result || null); }; q.onerror = function () { y(null); }; }) : null; }).catch(function () { return null; }); }
  function save(k, a) { store().then(function (d) { if (d) d.transaction("v", "readwrite").objectStore("v").put(a, k); }).catch(function () { /* the memory is enough */ }); }
  var MODE = { hi: "live", bn: "live_bn", en: "live_en" }, vq = [], vn = 0;
  function voice() { return ls("jt_live_voice") || "Sadaltager"; }
  // one list for all voice work: the person who speaks next is made first, three pieces at a time
  function say(t, l, pr, keepIt) { t = spell(t, l); if (keepIt) { var key = "2|" + voice() + "|" + t; return old(key).then(function (a) { return a || say(t, l, pr).then(function (b) { save(key, b); return b; }); }); } return new Promise(function (y, n) { vq.push({ t: t, l: l || "hi", p: pr || 0, y: y, n: n }); vq.sort(function (a, b) { return b.p - a.p; }); pump(); }); }
  function pump() { while (vn < 4 && vq.length) (function (q) { vn++; var v = voice(); V.make(v, "devvrat", q.t, false, MODE[q.l]).then(function (a) { V.drop(v, "devvrat", q.t); q.y(pack(a)); }, q.n).then(function () { vn--; pump(); }); })(vq.shift()); }   // sound is kept only with its person, or an evening would fill the memory
  function spell(t, l) { t = String(t || "").replace(/[“”"*_]/g, ""); if (l && l !== "hi") return t; var yr = function (y) { y = +y; var c = Math.floor(y / 100), r = y % 100, w = function (n) { return N[n] || (n < 100 ? TENS(n) : n); }; return c === 20 ? "दो हज़ार" + (r ? " " + w(r) : "") : c === 19 ? "उन्नीस सौ" + (r ? " " + w(r) : "") : y; }; return t.replace(/\b(19|20)\d\d\b/g, yr).replace(/\d+/g, function (n) { return N[+n] || TENS(+n); }); }
  var T60 = "साठ इकसठ बासठ तिरसठ चौंसठ पैंसठ छियासठ सड़सठ अड़सठ उनहत्तर सत्तर इकहत्तर बहत्तर तिहत्तर चौहत्तर पचहत्तर छिहत्तर सतहत्तर अठहत्तर उनासी अस्सी इक्यासी बयासी तिरासी चौरासी पचासी छियासी सतासी अट्ठासी नवासी नब्बे इक्यानवे बानवे तिरानवे चौरानवे पचानवे छियानवे सत्तानवे अट्ठानवे निन्यानवे".split(" ");
  function TENS(n) { return n < 60 ? N[n] : n < 100 ? T60[n - 60] : n < 1000 ? (n >= 200 ? N[Math.floor(n / 100)] + " " : "एक ") + "सौ" + (n % 100 ? " " + TENS(n % 100) : "") : String(n); }

  // ---------- getting one person ready
  var first = function (n) { var w = String(n || "").trim().split(/\s+/)[0] || ""; return /^(mr|mrs|ms|shri|smt|dr|श्री|श्रीमती|डॉ)\.?$/i.test(w) ? String(n).trim().split(/\s+/)[1] || w : w; };
  // nothing private and no dirty word on the screen or in the voice
  function clean(q) { return String(q || "").replace(/\S+@\S+/g, "").replace(/(https?:\/\/|www\.)\S+/gi, "").replace(/(?:\+?\d[\s-]?){8,}/g, "").replace(/\b(madarcho\w*|behe?ncho\w*|bh?osd\w*|chuti?y\w*|gaa?ndu?|randi|lauda|lund|bc|mc|fuck\w*|bitch\w*)\b/gi, "").replace(/मादरचो\S*|बहनचो\S*|भोसड\S*|चूति\S*|गांडू?|रंडी|लौड़ा|लंड/g, "").replace(/\s+(call|phone|mobile|whatsapp|no\.?|number|फ़ोन|फोन|नंबर|मोबाइल)\s*[:.\-]*\s*$/i, "").replace(/\s+/g, " ").trim(); }
  var aiJs = null, chain = Promise.resolve();
  function ai() { if (window.JTAI && window.JTAI.deskFacts) return Promise.resolve(window.JTAI); aiJs = aiJs || new Promise(function (y, n) { var s = document.createElement("script"); s.src = "jt-ai.js?v=177"; s.onload = function () { y(window.JTAI); }; s.onerror = function () { aiJs = null; n(new Error("ai")); }; document.head.appendChild(s); }); return aiJs; }
  var HP = { Sun: ["सूर्य", "Sun", "সূর্য"], Moon: ["चंद्र", "Moon", "চন্দ্র"], Mars: ["मंगल", "Mars", "মঙ্গল"], Mercury: ["बुध", "Mercury", "বুধ"], Jupiter: ["गुरु", "Jupiter", "বৃহস্পতি"], Venus: ["शुक्र", "Venus", "শুক্র"], Saturn: ["शनि", "Saturn", "শনি"], Rahu: ["राहु", "Rahu", "রাহু"], Ketu: ["केतु", "Ketu", "কেতু"] };
  var RB = "মেষ বৃষ মিথুন কর্কট সিংহ কন্যা তুলা বৃশ্চিক ধনু মকর কুম্ভ মীন".split(" ");
  // the chat's memory is shared, so the facts of two people are never worked out at the same moment
  function facts(o, q) { var job = chain.then(ai).then(function (A) { var x = A._pick(q); if (!/^(arjun|meera|devvrat)$/.test(x)) x = "arjun"; return A.deskFacts(o, q, x).then(function (c) { return { ctx: c, expert: x, A: A }; }); }); chain = job.catch(function () { /* the next one goes on */ }); return job; }
  function head(o, l) {
    var r = J.chart({ dob: o.dob, time: o.time || "12:00", lat: o.lat, lng: o.lng, place: o.place }), Q = r.P, d = null, pl = {}, k = l === "en" ? 1 : l === "bn" ? 2 : 0, sg = function (n) { return (k === 1 ? J.RASHI_EN : k === 2 ? RB : J.RASHI)[n - 1]; }; try { d = window.JTKP.currentDasha(r.c.dasha, new Date()); } catch (e) { /* */ }
    Object.keys(HP).forEach(function (p) { pl[p] = Q[p].sign; }); var asc = o.time ? r.c.cusps[1].sign : 0, md = d ? HP[d.md.lord][k] : "", ad = d ? HP[d.ad.lord][k] : "";
    return { asc: asc, moon: Q.Moon.sign, nak: Q.Moon.nak, pl: pl, dasha: d,
      line: [asc ? L3(l, "लग्न ", "Lagna ", "লগ্ন ") + sg(asc) : L3(l, "चंद्र कुंडली", "Moon chart", "চন্দ্র কুণ্ডলী"), L3(l, "राशि ", "Moon sign ", "রাশি ") + sg(Q.Moon.sign), k ? "" : J.NAK[Q.Moon.nak - 1] + " नक्षत्र", d ? L3(l, "दशा " + md + " में " + ad, "Dasha " + md + " / " + ad, "দশা " + md + " / " + ad) : ""].filter(Boolean).join(" · "),
      say: L3(l, (asc ? "आपकी कुंडली सामने है। लग्न है " + sg(asc) + ", और चंद्र राशि " + sg(Q.Moon.sign) + "। जन्म नक्षत्र है " + J.NAK[Q.Moon.nak - 1] + "।" : "आपने जन्म का समय नहीं दिया, इसलिए कुंडली चंद्रमा से देखते हैं। आपकी चंद्र राशि है " + sg(Q.Moon.sign) + "।") + (d ? md === ad ? " इस समय " + md + " की महादशा चल रही है, और अंतर्दशा भी उसी की है।" : " इस समय " + md + " की महादशा में " + ad + " की अंतर्दशा चल रही है।" : ""),
        (asc ? "Here is your chart. Your lagna is " + sg(asc) + ", and your Moon sign is " + sg(Q.Moon.sign) + "." : "The time of birth was not given, so we read the chart from the Moon. Your Moon sign is " + sg(Q.Moon.sign) + ".") + (d ? " You are running the main period of " + md + ", and the sub period of " + ad + "." : ""),
        (asc ? "আপনার কুণ্ডলী সামনে। লগ্ন " + sg(asc) + ", আর চন্দ্র রাশি " + sg(Q.Moon.sign) + "।" : "জন্মের সময় দেননি, তাই চন্দ্র থেকে দেখছি। আপনার চন্দ্র রাশি " + sg(Q.Moon.sign) + "।") + (d ? " এখন " + md + "-এর মহাদশায় " + ad + "-এর অন্তর্দশা চলছে।" : "")) };
  }
  // a question of life and death: never on the show, the owner writes to the person himself
  function care(q) { var w = G.careWord(q); if (w) return /^(मृत्यु|I don't give|মৃত্যুর)/.test(w) ? "death" : "self"; return G.kind(q); }
  function months(A, c, t) { if (!A._months) return []; var ok = A._months(c), n = new Date(); for (var i = -1; i < 14; i++) { var z = new Date(n.getFullYear(), n.getMonth() + i, 1); ok.push(z.getFullYear() + "-" + (z.getMonth() + 1)); } return ["ANSWER", "WHEN", "YOU", "WHY1", "WHY2", "TIME", "DO", "UPAY"].filter(function (k) { return A._months(t[k] || "").some(function (m) { return ok.indexOf(m) < 0; }); }); }
  // "X sits in the N-th house" is compared with the chart itself; a line that puts a planet in a wrong house is not spoken
  var HN = ["पहले|प्रथम|প্রথম|first|1st", "दूसरे|द्वितीय|দ্বিতীয়|second|2nd", "तीसरे|तृतीय|তৃতীয়|third|3rd", "चौथे|चतुर्थ|চতুর্থ|fourth|4th", "पाँचवें|पांचवें|पंचम|পঞ্চম|fifth|5th", "छठे|छठवें|षष्ठ|ষষ্ঠ|sixth|6th", "सातवें|सप्तम|সপ্তম|seventh|7th", "आठवें|अष्टम|অষ্টম|eighth|8th", "नौवें|नवें|नवम|নবম|ninth|9th", "दसवें|दशम|দশম|tenth|10th", "ग्यारहवें|एकादश|একাদশ|eleventh|11th", "बारहवें|द्वादश|দ্বাদশ|twelfth|12th"];
  function places(t, hd) {
    var base = hd.asc || hd.moon, ho = function (p) { return (hd.pl[p] - base + 12) % 12 + 1; };
    return ["ANSWER", "YOU", "WHY1", "WHY2", "TIME", "DO", "UPAY"].filter(function (k) {
      return String(t[k] || "").split(/[।,.;!?]| पर (?=[^ ]+ (?:घर|भाव))/).some(function (c) {
        if (/देख|दृष्टि|नज़र|स्वामी|मालिक|दशा|गोचर|दान|पूजा|मंत्र|দৃষ্টি|দেখ|অধিপতি|দশা|গোচর|aspect|lord|period|transit/i.test(c)) return false;
        var hs = HN.map(function (x, i) { return new RegExp("(?:^|\\s)(?:" + x + ")\\s+(?:घर|भाव|ঘর|ভাব|house)", "i").test(c) ? i + 1 : 0; }).filter(Boolean); if (hs.length !== 1) return false;
        return Object.keys(HP).some(function (p) { return HP[p].some(function (n) { return new RegExp("(?:^|\\s)" + n + "(?![\\u0900-\\u09FFA-Za-z])").test(c); }) && ho(p) !== hs[0]; });
      }) || (/राहु और केतु|केतु और राहु|রাহু ও কেতু|Rahu and Ketu/.test(t[k] || "") && /घर में|भाव में|house/.test(t[k] || ""));
    });
  }
  var TL = { ANSWER: ["सीधा उत्तर", "The answer", "সোজা উত্তর"], YOU: ["आपका स्वभाव", "Your nature", "আপনার স্বভাব"], WHY1: ["क्या साथ दे रहा है", "What helps you", "কী সাহায্য করছে"], WHY2: ["क्या देर करा रहा है", "What slows it down", "কী দেরি করাচ্ছে"], TIME: ["तब तक क्या", "Until then", "ততদিন কী"], DO: ["इस हफ़्ते से", "From this week", "এই সপ্তাহ থেকে"], UPAY: ["छोटा उपाय", "A small remedy", "ছোট প্রতিকার"] };
  var BYE = { hi: ["{n} जी, ईश्वर आपका भला करे। पूरी कुंडली मुफ़्त में देखनी हो, तो ज्योतिष तर्क डॉट इन पर आइए।", "{n} जी, हिम्मत बनाए रखिए। और कोई सवाल हो, तो ज्योतिष तर्क डॉट इन पर पूछ लीजिए।", "{n} जी, आपके लिए हमारी शुभकामनाएँ। बाक़ी लोग भी अपनी कुंडली ज्योतिष तर्क डॉट इन पर मुफ़्त बना सकते हैं।"], en: ["{n}, our best wishes are with you. You can see your full chart free on jyotishtark dot in."], bn: ["{n}, ভালো থাকবেন। পুরো কুণ্ডলী বিনামূল্যে দেখুন জ্যোতিষ তর্ক ডট ইন-এ।"] };
  function draft(x, alt) {   // when the first try hangs, the same question goes once more to the other model
    return new Promise(function (y, n) { var left = 1, done = false, go = function (a) { return api("kundlidesk", Object.assign({ op: "draft" }, x, a ? { alt: 1 } : {})).then(function (r) { if (!done) { done = true; clearTimeout(tm); y(r); } }, function (e) { left--; if (!done && left < 1) { if (!tried) second(); else { done = true; n(e); } } }); }, tried = false, second = function () { if (tried || done) return; tried = true; clearTimeout(tm); left++; go(!alt); }, tm = setTimeout(second, 15000); go(alt); });
  }
  function prep(w, pr) {
    var X = P[w.id]; if (X && X.state !== "err") { if (pr) X.voice(pr); return X.job; }
    X = P[w.id] = { state: "chart", w: w, name: first(w.name), q: clean(w.d.q) || L3(w.lang, "मेरी कुंडली कैसी है?", "How is my chart?", "আমার কুণ্ডলী কেমন?"), tries: (X && X.tries || 0) + 1, segs: [], voice: function () { /* made below */ } }; var l = w.lang; X.care = care(w.d.q);
    if (X.care === "self") { X.state = "self"; paint(); X.job = Promise.resolve(X); if (w.status !== "hold") set(w.id, "hold"); return X.job; }
    paint();
    // about an illness the chat gives no chart facts at all; here the person's nature and strength are read, never the illness
    X.job = facts(w.d, X.care === "ill" ? "मेरा स्वभाव और मन की ताक़त कैसी है?" : X.q).then(function (f) {
      X.hd = head(w.d, l); X.state = "write"; paint();
      var ask = { mode: "free", lang: l, q: X.q, name: X.name, gender: w.d.gender, married: w.d.married, timed: !!w.d.time, expert: f.expert, ctx: f.ctx, care: X.care, tv: 1 };
      // written up to three times; the one with the fewest mistakes against our own calculation is kept
      var go = function (n) { return draft(ask, n === 1).then(function (r) { var o = months(f.A, f.ctx, r.s).concat(places(r.s, X.hd)), u = r.sure || []; if (!X.t || o.length + u.length < X.odd.length + X.sure.length) { X.t = r.s; X.odd = o; X.sure = u; } }, function (e) { if (!X.t) throw e; }).then(function () { return X.odd.length + X.sure.length && n < 2 ? go(n + 1) : null; }); };
      X.t = null; return go(0);
    }).then(function () {
      // a month that our own calculation does not have is never spoken: the line is left out; in the main answer the owner has to look first
      X.odd.concat(X.sure).forEach(function (k) { if (k !== "ANSWER") X.t[k] = ""; });
      X.check = X.odd.concat(X.sure).indexOf("ANSWER") >= 0; build(X); X.state = X.check ? "check" : "voice"; paint(); X.voice(pr || 1); return X.check ? X : X.ready;
    }).then(function () { if (X.state === "voice") X.state = "ok"; paint(); return X; }).catch(function (e) { console.error(e); X.state = "err"; X.at = Date.now(); X.err = e && (e.error || e.message) || ""; paint(); return X; });
    return X.job;
  }
  // what our own pages say about this chart: lagna, nakshatra, the planets that matter for the question, the dasha with its dates, Saturn and Jupiter now
  var LIB = null, OWN = [0, "Mars", "Venus", "Mercury", "Moon", "Sun", "Mercury", "Venus", "Mars", "Jupiter", "Saturn", "Saturn", "Jupiter"], HOU = ["", "पहले", "दूसरे", "तीसरे", "चौथे", "पाँचवें", "छठे", "सातवें", "आठवें", "नौवें", "दसवें", "ग्यारहवें", "बारहवें"], ABOUT = ["", "आप स्वयं और आपका स्वभाव", "धन और परिवार", "हिम्मत और भाई-बहन", "घर, माँ और सुख", "पढ़ाई, संतान और बुद्धि", "नौकरी और मुक़ाबला", "विवाह और साझेदारी", "छिपी बातें और अचानक बदलाव", "भाग्य और पिता", "काम और नाम", "कमाई और दोस्त", "ख़र्च और विदेश"], MN = "जनवरी फ़रवरी मार्च अप्रैल मई जून जुलाई अगस्त सितंबर अक्टूबर नवंबर दिसंबर".split(" ");
  var SAT = ["", "साढ़ेसाती का बीच का भाग चल रहा है। ज़िम्मेदारी ज़्यादा लगेगी, पर जो काम नियम से करेंगे वह टिकेगा।", "साढ़ेसाती का आख़िरी भाग चल रहा है। पैसे और बोली, इन दो बातों को सँभालिए, रास्ता अब खुलने की ओर है।", "यह शनि के लिए अच्छी जगह मानी जाती है। मेहनत का फल और हिम्मत, दोनों मिलते हैं।", "इसे छोटी ढैय्या कहते हैं। घर और मन की शांति पर ध्यान दीजिए, जल्दी में घर बदलने का फ़ैसला मत लीजिए।", "पढ़ाई और बच्चों से जुड़े काम में धैर्य चाहिए, योजना लिखकर चलिए।", "यह शनि के लिए अच्छी जगह मानी जाती है। नौकरी और मुक़ाबले में मेहनत करने वाला आगे निकलता है।", "रिश्ते और साझेदारी में साफ़ बात रखिए, काग़ज़ पढ़कर ही हस्ताक्षर कीजिए।", "इसे भी ढैय्या कहते हैं। काम धीरे चलेगा, पर रुकिए मत, नया बड़ा जोखिम टालिए।", "भाग्य थोड़ा धीमा लगेगा, पिता और बड़ों की सलाह काम आएगी।", "काम का बोझ बढ़ेगा, और उसी से पहचान भी बनेगी।", "यह शनि के लिए सबसे अच्छी जगहों में है। रुकी कमाई और पुराने काम आगे बढ़ सकते हैं।", "साढ़ेसाती का पहला भाग चल रहा है। ख़र्च और भागदौड़ बढ़ती है, बचत की आदत अभी से डालिए।"];
  var JUP = ["", "सोच बड़ी होती है, नई ज़िम्मेदारी मिलती है, पर वज़न और ख़र्च दोनों सँभालिए।", "धन और परिवार के लिए यह अच्छा गोचर माना जाता है।", "भागदौड़ और छोटी यात्राएँ रहती हैं, हिम्मत से किया काम चलता है।", "घर के काम निकलते हैं, मन को आराम देना ज़रूरी है।", "पढ़ाई, संतान और नई समझ के लिए यह अच्छा गोचर माना जाता है।", "उधार और बहस से दूर रहिए, रोज़ का काम नियम से कीजिए।", "विवाह, साझेदारी और मेलजोल के लिए यह अच्छा गोचर माना जाता है।", "दिखावे से बचिए, जो जानते हैं उसे और गहरा कीजिए।", "भाग्य, पढ़ाई और यात्रा के लिए यह बहुत अच्छा गोचर माना जाता है।", "काम में बदलाव आ सकता है, जल्दी में कुछ मत छोड़िए।", "कमाई और इच्छाओं के लिए यह सबसे अच्छे गोचर में गिना जाता है।", "दान, यात्रा और अच्छे काम पर ख़र्च रहता है, बचत अलग रखिए।"];
  function sky() { if (sky.v && sky.d === new Date().toDateString()) return sky.v; var t = window.JTP.todayIn("Asia/Kolkata"), z = function (n) { return (n < 10 ? "0" : "") + n; }, c = J.chart({ dob: t[0] + "-" + z(t[1]) + "-" + z(t[2]), time: "12:00", lat: 26.8467, lng: 80.9462, place: "Lucknow" }).P; sky.d = new Date().toDateString(); return sky.v = { Saturn: c.Saturn.sign, Jupiter: c.Jupiter.sign }; }
  function when(ms) { var z = new Date(ms); return MN[z.getMonth()] + " " + z.getFullYear(); }
  function extra(X) {
    var o = [], h = X.hd, w = X.w, t = h.pl, ho = function (p) { return (t[p] - h.asc + 12) % 12 + 1; }, K = X.care, q = X.q, add = function (after, k, ttl, say) { if (say && say.length > 25) o.push({ after: after, k: k, h: ttl, say: say.replace(/\s+/g, " ").trim() }); };
    if (K === "ill" || K === "death" || !LIB) return o;
    var n = LIB.nak[h.nak - 1], lg = h.asc && LIB.lagna[h.asc - 1];
    if (lg && lg.t) add("chart", "lagna", J.RASHI[h.asc - 1] + " लग्न", "पहले लग्न की बात। " + lg.t);
    if (n && n.t) add(lg ? "ANSWER" : "chart", "nak", J.NAK[h.nak - 1] + " नक्षत्र", "आपका जन्म नक्षत्र " + J.NAK[h.nak - 1] + " है। " + n.t);
    var top = /शादी|विवाह|रिश्त|प्यार|प्रेम|पति|पत्नी|shaadi|shadi|marri|love|vivah|rishta|pyar/i.test(q) ? [7, "love"] : /पैसा|पैसे|धन|कर्ज|क़र्ज़|कमाई|paisa|money|dhan|income|karz/i.test(q) ? [2, "money"] : /घर|मकान|ज़मीन|गाड़ी|makan|ghar|house|property/i.test(q) ? [4, ""] : /पढ़|परीक्षा|संतान|padh|exam|study|bacch/i.test(q) ? [5, ""] : /विदेश|foreign|videsh|abroad/i.test(q) ? [12, ""] : [10, "job"];
    if (h.asc) {
      var hs = (h.asc + top[0] - 2) % 12 + 1, lord = OWN[hs], sit = Object.keys(HP).filter(function (p) { return ho(p) === top[0]; }), done = {}, tell = function (after, p, lead) { if (!p || done[p]) return; done[p] = 1; var g = LIB.gb[p + ho(p)] || {}, x = [g.s, top[1] && g[top[1]], g.g].filter(function (y, i, a) { return y && a.indexOf(y) === i; }).slice(0, 2).join(" "); if (x) add(after, "planet", HP[p][0] + ", " + HOU[ho(p)] + " घर में", lead + " " + HOU[ho(p)] + " घर में बैठे हैं। यह घर है, " + ABOUT[ho(p)] + "। शास्त्र का सामान्य फल यह है। " + x); };
      tell("WHY2", lord, "आपके सवाल का घर है " + HOU[top[0]].replace(/े$/, "ा").replace(/ें$/, "ाँ") + ", और उसके स्वामी हैं " + HP[lord][0] + "। " + HP[lord][0]);
      if (sit[0]) tell("WHY2", sit[0], "उसी सवाल के घर में एक और बात देखिए। " + HP[sit[0]][0]);
      if (h.dasha) tell("dasha", h.dasha.md.lord, "अब महादशा के स्वामी को देखते हैं। " + HP[h.dasha.md.lord][0]);
      tell("dasha", "Moon", "मन के स्वामी चंद्र");
    }
    var d = h.dasha; if (d) { var nx = d.md.ad[d.md.ad.indexOf(d.ad) + 1]; o.push({ after: "WHY2", k: "dasha", h: "आपकी दशा, तारीख़ के साथ", say: "अब समय की घड़ी देखते हैं। " + HP[d.md.lord][0] + " की महादशा " + when(d.md.end) + " तक है। इसके अंदर " + HP[d.ad.lord][0] + " की अंतर्दशा " + when(d.ad.end) + " तक चलेगी" + (nx ? ", और उसके बाद " + HP[nx.lord][0] + " की अंतर्दशा शुरू होगी।" : "।") }); }
    var g = sky(), a = (g.Saturn - h.moon + 12) % 12 + 1, b = (g.Jupiter - h.moon + 12) % 12 + 1;
    o.push({ after: "WHY2", k: "gochar", h: "इस समय का गोचर", say: "आज आसमान में शनि आपकी चंद्र राशि से " + HOU[a] + " घर में चल रहे हैं। " + SAT[a] + " और गुरु " + HOU[b] + " घर में हैं। " + JUP[b] });
    // the pieces that follow the dasha line stand right behind it
    var late = o.filter(function (e) { return e.after === "dasha"; }); o = o.filter(function (e) { return e.after !== "dasha"; }); late.forEach(function (e) { e.after = "WHY2"; }); var i = o.map(function (e) { return e.k; }).indexOf("dasha"); o.splice.apply(o, [i + 1, 0].concat(late)); return o;
  }
  function build(X) {
    var w = X.w, l = w.lang, k = l === "en" ? 1 : l === "bn" ? 2 : 0, ex = w.example, q = X.care === "death" ? L3(l, "आयु को लेकर मन में चिंता है", "a worry about the length of life", "আয়ু নিয়ে মনে চিন্তা আছে") : X.q, end = /[।.?!]$/.test(q) ? "" : k === 1 ? "." : "।"; X.show = q;
    X.segs = [{ k: "intro", h: L3(l, "स्वागत", "Welcome", "স্বাগত"), show: ex ? "समझाने के लिए बनाई गई कुंडली" : L3(l, "नमस्ते " + X.name + " जी", "Hello " + X.name, "নমস্কার " + X.name), say: ex ? "एक उदाहरण देखते हैं। यह किसी असली व्यक्ति की नहीं, समझाने के लिए बनाई गई कुंडली है। सवाल है, " + q + end : L3(l, "नंबर " + w.no + "। " + X.name + " जी, नमस्ते, आपका स्वागत है। आपका सवाल है, " + q + end, "Number " + w.no + ". Hello " + X.name + ", welcome. Your question is: " + q + end, "নম্বর " + w.no + "। " + X.name + ", নমস্কার, আপনাকে স্বাগত। আপনার প্রশ্ন, " + q + end) },
      { k: "chart", h: L3(l, "आपकी कुंडली", "Your chart", "আপনার কুণ্ডলী"), say: ex ? X.hd.say.replace("आपकी कुंडली सामने", "कुंडली सामने") : X.hd.say }];
    var E = k ? [] : extra(X), put = function (n) { E.forEach(function (e) { if (e.after === n) X.segs.push(e); }); };
    put("chart"); Object.keys(TL).forEach(function (f) { if (X.t[f]) X.segs.push({ k: f, h: TL[f][k], say: X.t[f] }); put(f); });
    var b = BYE[l] || BYE.hi; X.segs.push({ k: "bye", h: L3(l, "शुभकामनाएँ", "Best wishes", "শুভকামনা"), say: ex ? "ऐसे ही आपकी कुंडली भी देखी जा सकती है, बिल्कुल मुफ़्त।" : b[w.no % b.length].replace("{n}", X.name) });
    X.voice = function (p) { X.ready = Promise.all(X.segs.map(function (s) { if (s.a) return s; if (s.job && s.p >= p) return s.job; if (s.job) { vq.forEach(function (z) { if (z.t === spell(s.say, l)) z.p = p; }); vq.sort(function (a, b) { return b.p - a.p; }); s.p = p; return s.job; } s.p = p; s.job = say(s.say, l, p).then(function (a) { s.a = a; return s; }); s.job.catch(function () { s.bad = true; }); return s.job; }).slice(0, 5)).then(function () { return X; }); return X.ready; };
  }

  // ---------- the picture
  function shown(x) { var nx = LINE.filter(function (w) { return w.status === "wait" && !(now && now.id === w.id); }); scene = Object.assign({ join: form && open ? "अपना नंबर लगाइए" : "मुफ़्त कुंडली", shown: form && open ? LINK : "jyotishtark.in", next: nx.slice(0, 3).map(function (w) { return w.no + " " + first(w.name); }), more: nx.length > 3 ? "लाइन में कुल " + nx.length + " लोग" : "" }, x); if (bc) bc.postMessage({ t: "s", s: scene }); }

  // ---------- when nobody is waiting
  var fi = 0, D = null;
  function day() {   // tomorrow's panchang: the show is at night
    if (D && D.at === new Date().toDateString()) return D; var T = window.JTP, X = window.JTReelText, t = T.todayIn("Asia/Kolkata"), z = new Date(Date.UTC(t[0], t[1] - 1, t[2] + 1)), a = [z.getUTCFullYear(), z.getUTCMonth() + 1, z.getUTCDate()], r = T.day(a[0], a[1], a[2], { hi: "लखनऊ", lat: 26.8467, lng: 80.9462, tz: "Asia/Kolkata" }), I = X.dayInfo(a, r.raw.sunrise, r.nakshatraIndex);
    D = { at: new Date().toDateString(), r: r, p: r.p, I: I, a: a, rows: J.RASHI.map(function (n, i) { return { n: n, say: X.row(i, (r.moonSignIndex - i + 12) % 12 + 1, I, ["", "", "", ""], ["", "", "", "", "", ""], null).say.replace(/आज/g, "कल") }; }) }; return D;
  }
  var EX = [["1996-08-14", "07:20", 26.45, 80.33, "Kanpur", "नौकरी में तरक़्क़ी कब मिलेगी?"], ["1999-02-03", "21:45", 25.59, 85.14, "Patna", "मेरी शादी कब तक होगी?"], ["1991-11-22", "13:10", 28.61, 77.21, "Delhi", "अपना काम शुरू करूँ या नौकरी करता रहूँ?"], ["2001-05-09", "04:35", 26.91, 75.79, "Jaipur", "सरकारी नौकरी की तैयारी करूँ या नहीं?"], ["1988-07-30", "18:05", 25.32, 82.97, "Varanasi", "अपना घर कब बनेगा?"], ["1994-12-17", "10:50", 23.26, 77.41, "Bhopal", "पैसा टिकता क्यों नहीं?"]];
  function exam() { var i = Number(ls("jt_live_ex") || 0) % EX.length, e = EX[i]; return { id: "ex" + i + new Date().toDateString(), no: 0, name: "", lang: "hi", example: true, status: "wait", d: { dob: e[0], time: e[1], lat: e[2], lng: e[3], place: e[4], q: e[5], gender: i === 1 ? "female" : "male", married: false } }; }
  // The programme that runs whenever no kundali is ready. A unit has pieces ("c"); the voice of the next pieces is always made ahead (keep), so it never falls silent.
  var PLAN = ["rashi", "kahani", "gyan", "invite", "example", "rashi", "nak", "katha", "panch", "jodi", "rashi", "invite", "gyan", "example", "rashi27", "kahani", "rashi", "jodi", "invite", "nak", "gyan", "katha"], PL = [], SPARE = [], pi = 0, cnt = {};
  function unit(kind) {
    var d = day(), p = d.p, dt = N[d.a[2]] + " " + d.r.dateHindi.split(",")[1].trim().split(" ")[1], wd = d.r.dateHindi.split(",")[0], put = form && open, nx = function (n, len) { if (cnt[n] === undefined) cnt[n] = Number(ls("jt_lv_" + n)) || 0; var i = cnt[n]++; return [i % len, function () { ls("jt_lv_" + n, String(i + 1)); }]; }, x;
    if (kind === "panch") return { kind: kind, who: "कल के लिए", q: "कल का पंचांग", rows: [["तिथि", p.tithi.replace("उपरांत", "फिर")], ["नक्षत्र", p.nakshatra.replace("उपरांत", "फिर")], ["शुभ चौघड़िया", p.amritKaal], ["राहु काल", p.rahuKaal]], c: [{ h: d.r.dateHindi, say: "अब कल का पंचांग सुन लीजिए। कल " + wd + " है, " + dt + "। तिथि है " + V.limbSay(p.tithi) + "। नक्षत्र है " + V.limbSay(p.nakshatra) + "। शुभ चौघड़िया " + V.range(p.amritKaal) + ", और राहु काल " + V.range(p.rahuKaal) + "। ये समय लखनऊ के हैं।" }] };
    if (kind === "rashi") { x = nx("rashi", 4); return { kind: kind, mark: x[1], who: "कल का राशिफल, चंद्र राशि से", q: "", c: [0, 1, 2].map(function (i) { var r = d.rows[x[0] * 3 + i]; return { q: r.n + " राशि", h: d.r.dateHindi, say: (i ? "" : "कल का राशिफल सुनिए। ") + r.n + " राशि। " + r.say }; }) }; }
    if (kind === "invite") { x = nx("invite", put ? INV.length : 1); return { kind: kind, mark: x[1], who: "आप भी पूछिए", q: put ? "अपना नंबर लगाइए" : "अपनी कुंडली देखिए", c: [{ h: "बिल्कुल मुफ़्त", say: put ? INV[x[0]] : "अपनी जन्म कुंडली ज्योतिष तर्क डॉट इन पर मुफ़्त बनाइए। बस जन्म की तारीख़, समय और स्थान चाहिए।", keep: true }] }; }
    var a = LIB ? LIB.items.filter(function (z) { return z.k === kind; }) : []; if (!a.length) return null; x = nx(kind, a.length); var it = a[x[0]];
    return { kind: kind, mark: x[1], who: it.w, q: it.t, c: it.c.map(function (t, i) { return { h: it.c.length > 1 ? "भाग " + (i + 1) + " / " + it.c.length : "", say: (i ? "" : kind === "kahani" ? "एक कहानी सुनिए। " + it.t + (/क्यों|कैसे/.test(it.t) ? "? " : "। ") : kind === "katha" ? "अब सुनिए, " + it.t + "। " : kind === "gyan" ? it.t + "। " : kind === "rashi27" ? it.t + "। " : "") + t, show: t, keep: true }; }) };
  }
  var INV = ["अपनी कुंडली भी यहीं दिखाइए। ऊपर लिखे पते पर जाइए, ज्योतिष तर्क डॉट इन, स्लैश लाइव। अपनी जन्म की जानकारी और एक सवाल लिखिए, नंबर लग जाएगा, बिल्कुल मुफ़्त। जन्म की तारीख़ चैट में मत लिखिए, फ़ॉर्म में ही भरिए।", "जो अभी-अभी जुड़े हैं, उन्हें नमस्कार। मैं ज्योतिष तर्क का ए आई ज्योतिष हूँ। नौकरी, शादी, पढ़ाई, घर, कोई भी एक सवाल पूछिए। नंबर लगाने का पता स्क्रीन पर ऊपर है। वहाँ आपको यह भी दिखेगा कि आपसे पहले कितने लोग हैं।", "आपके मन में भी कोई सवाल अटका है? ऊपर लिखे पते पर नंबर लगाइए। स्क्रीन पर सिर्फ़ आपका पहला नाम और सवाल आता है, जन्म की तारीख़ किसी को नहीं दिखती।", "लाइव अच्छा लग रहा हो तो इसे किसी एक ऐसे दोस्त को भेज दीजिए जिसके मन में कोई सवाल है। और चैनल को सब्सक्राइब कर लीजिए, हम रोज़ रात यहीं मिलते हैं।"];
  function voiced(c, pr) { if (c.job || c.a) return; c.job = say(c.say, "hi", pr || 0, c.keep).then(function (a) { c.a = a; }, function (e) { c.tries = (c.tries || 0) + 1; c.job = null; if (c.tries > 2) c.bad = true; console.warn("voice", e && e.message); }); }
  function stock() { var n = 0, sec = 0; PL.forEach(function (u) { if (u.c) u.c.forEach(function (c, i) { if (i >= u.i && c.a) { n++; sec += c.a.sec; } }); }); return { n: n, sec: sec / speed() }; }
  function keep(want) {
    var n = 0, guard = 0; PL = PL.filter(function (u) { return u.ex || u.i < u.c.length; });
    PL.forEach(function (u) { if (u.c) n += u.c.length - u.i; });
    while (n < want && guard++ < 30) { var k = PLAN[pi++ % PLAN.length], u; if (k === "example") { if (ls("jt_live_noex") === "1" || due().length || !on || PL.some(function (z) { return z.ex; })) continue; var e = exam(); ls("jt_live_ex", (Number(ls("jt_live_ex") || 0) + 1) % EX.length); PL.push({ kind: k, ex: e }); prep(e, 1); continue; } u = unit(k); if (!u) continue; u.i = 0; PL.push(u); n += u.c.length; }
    var m = 0; PL.forEach(function (z) { if (z.c) z.c.forEach(function (c, i) { if (i >= z.i && m < want) { m++; voiced(c, want - m > 8 ? 2 : 0); } }); });
  }
  // the next piece that can be spoken this very moment
  function nextPiece() {
    for (var i = 0; i < PL.length; i++) { var u = PL[i]; if (u.ex) { var X = P[u.ex.id]; if (!X || /^(err|check|self)$/.test(X.state)) { PL.splice(i--, 1); continue; } if (X.state === "ok") { PL.splice(i, 1); return { ex: X }; } continue; }
      while (u.i < u.c.length && u.c[u.i].bad) u.i++; if (u.i >= u.c.length) { PL.splice(i--, 1); continue; }
      if (u.c[u.i].a) { if (i) { PL.splice(i, 1); PL.unshift(u); } return { u: u, c: u.c[u.i++] }; } }
    return null;
  }

  // ---------- the show
  function gate() { return paused ? wait(250).then(gate) : Promise.resolve(); }
  function seg(s, view) {
    keep(14);
    return gate().then(function () { if (!s.a && s.job && !s.bad) return Promise.race([s.job.catch(function () { /* left out */ }), wait(9000)]); }).then(function () {
      if (skip || !on || !s.a) return; shown(Object.assign({ k: s.k, h: s.h, text: s.show || s.say }, view)); return play(s.a).then(function () { return skip ? 0 : wait(120); }); });
  }
  function each(a, f) { return a.reduce(function (p, x) { return p.then(function () { return f(x); }); }, Promise.resolve()); }
  function person(X) {
    var w = X.w, real = !w.example; now = w; skip = false; if (real) { set(w.id, "now"); beat(w.no); } top(); paint();
    var l = w.lang, who = real ? L3(l, "नंबर ", "Number ", "নম্বর ") + w.no + " · " + X.name : "उदाहरण कुंडली, असली व्यक्ति नहीं";
    return each(X.segs, function (s) { return seg(s, { kind: "person", key: w.id, who: who, q: X.show, hd: X.hd, lang: l, when: /^(intro|chart|lagna|nak)$/.test(s.k) ? "" : String(X.t.WHEN || "").replace(/\s*\(.*$/, "") }); }).then(function () { now = null; skip = false; if (real && ending) { set(w.id, "wait"); } else if (real) { spoken++; gone[w.id] = 1; set(w.id, "done"); LINE = LINE.filter(function (z) { return z.id !== w.id; }); delete P[w.id]; } top(); paint(); });
  }
  function piece(z) {
    var u = z.u, c = z.c; if (u.mark && u.i === 1) u.mark(); skip = false;
    var back = u.broken && u.i > 1; u.broken = false;
    if (u.kind === "gyan" || u.kind === "nak") { SPARE.push(z); if (SPARE.length > 6) SPARE.shift(); }
    return seg({ k: u.kind, h: c.h, say: c.say, show: c.show, a: c.a }, { kind: u.kind, who: (back ? "आगे सुनिए · " : "") + u.who, q: c.q || u.q, rows: u.rows }).then(function () { if (skip) u.i = u.c.length; skip = false; if (SPARE.indexOf(z) < 0) c.a = null; });
  }
  function plain(o) { return seg({ k: o.kind, h: o.h, say: o.say, a: o.a }, { kind: o.kind, who: o.who, q: o.q, rows: o.rows }); }
  var HELLO = "नमस्कार, ज्योतिष तर्क के लाइव में आपका स्वागत है। मैं ज्योतिष तर्क का ए आई ज्योतिष हूँ। मैं वैदिक गणना से बनी कुंडली देखकर, एक-एक करके आपके सवालों के उत्तर दूँगा। यह मार्गदर्शन है, कोई पक्का वादा नहीं। तो चलिए, शुरू करते हैं।", END = "आज का लाइव यहीं पूरा होता है। जिनका नंबर आज नहीं आया, उनका नंबर सुरक्षित है, अगले लाइव में सबसे पहले उन्हीं की कुंडली देखेंगे। तब तक अपनी कुंडली ज्योतिष तर्क डॉट इन पर मुफ़्त देखिए। नमस्कार, शुभ रात्रि।";
  var due = function () { return LINE.filter(function (w) { return w.status === "wait"; }); }, left = function () { return (Number(ls("jt_live_min") || 75)) * 60 - (Date.now() - t0) / 1000; };
  function ready() { due().slice(0, 3).forEach(function (w, i) { var X = P[w.id]; if (X && X.state === "err" && (X.tries > 2 || Date.now() - X.at < 30000)) return; prep(w, 9 - i); }); }
  function step() {
    if (!on) return Promise.resolve(); if (left() < 0) return finish(); ready();
    keep(14); var list = due(), c = call && list.filter(function (w) { return w.id === call; })[0], fit = function (w) { return P[w.id] && P[w.id].state === "ok"; }, pick = c && fit(c) ? c : list.filter(fit)[0];
    if (pick) { call = null; if (PL[0] && PL[0].i) PL[0].broken = true; return person(P[pick.id]); }
    var z = nextPiece(); if (z && z.ex) return person(z.ex).then(function () { delete P[z.ex.w.id]; }); if (z) return piece(z);
    // the voice service is slow or away: something from before is told again rather than silence
    if (SPARE.length) { var o = SPARE.shift(); if (o.c.a) return piece({ u: Object.assign({}, o.u, { mark: null, i: 1, c: [o.c] }), c: o.c }); }
    if (!scene || scene.kind !== "soon") shown({ kind: "soon", who: "ज्योतिष तर्क", q: "अभी लौटते हैं", h: "", text: "" }); return wait(300);
  }
  function loop() { step().catch(function (e) { console.error(e); now = null; return wait(1500); }).then(function () { if (on) loop(); }); }
  function start() {
    if (!ls("jt-owner")) return warn("आवाज़ सिर्फ़ मालिक मोड वाले Chrome में बनती है। वही Chrome खोलिए जिसमें रील बनाते हैं।");
    audio().then(function () { on = true; paused = false; ending = false; t0 = Date.now(); spoken = 0; warn(""); if (ls("jt_live_mu") !== "0") hum(true); top(); beat(0); ready(); shown({ kind: "idle", who: "नमस्कार", q: "AI ज्योतिष लाइव", h: "", text: "" }); keep(14); return say(HELLO, "hi", 20, true); })
      .then(function (a) { return plain({ kind: "idle", who: "नमस्कार", q: "AI ज्योतिष लाइव", h: "", say: HELLO, a: a }); }).then(loop)
      .catch(function (e) { console.error(e); on = false; hum(false); beat(-1); top(); warn("आवाज़ नहीं बनी (" + esc(e && e.message || "") + ")। एक मिनट बाद फिर शुरू कीजिए।"); });
  }
  function finish() { now = null; top("समापन बोल रहे हैं"); return say(END, "hi", 20, true).then(function (a) { skip = false; return plain({ kind: "idle", who: "धन्यवाद", q: "कल फिर मिलेंगे", h: "", say: END, a: a }); }, function () { /* the picture is enough */ }).then(off); }
  function off() { on = false; paused = false; hush(); if (ac) hum(false); if (now && !now.example) set(now.id, "wait"); now = null; beat(-1); shown({ kind: "idle", who: "धन्यवाद", q: "आज का लाइव पूरा हुआ", h: "", text: "" }); top(); paint(); }
  function beat(n) { if (beat.no === undefined || n !== undefined) beat.no = n; line("beat", { on: beat.no >= 0, no: Math.max(0, beat.no) }).catch(function () { /* next minute */ }); }
  setInterval(function () { if (on) beat(); }, 90000);

  // ---------- the line
  var gone = {};
  function set(id, s) { var w = LINE.filter(function (z) { return z.id === id; })[0]; if (w) w.status = s; paint(); return line("set", { id: id, status: s }).catch(function (e) { if (s === "done") setTimeout(function () { line("set", { id: id, status: s }).catch(function () { /* */ }); }, 8000); else console.error(e); }); }
  function load() { return line("list").then(function (r) { open = r.open; LINE = r.list.filter(function (w) { return !gone[w.id]; }); LINE.forEach(function (w) { if (w.status === "now" && !(now && now.id === w.id)) w.status = "wait"; }); if (on) ready(); paint(); top(); warn("", "net"); return r; }).catch(function (e) { if (e && e.error === "key") return login(); warn("लाइन अभी नहीं खुली, इंटरनेट देखिए।", "net"); }); }
  var SAY = { chart: "कुंडली बन रही है", write: "उत्तर लिखा जा रहा है", voice: "आवाज़ बन रही है", ok: "तैयार", check: "उत्तर एक बार पढ़ लीजिए, फिर “ठीक है” दबाइए", err: "नहीं बना, फिर से बनाइए", self: "इसे लाइव पर मत लीजिए। यह व्यक्ति बहुत दुख में हो सकता है, उनसे ख़ुद बात कीजिए। टेली-मानस 14416 का नंबर दीजिए।" };
  function paint() {
    var o = $("#ldL"); if (!o) return; if (o.contains(document.activeElement) && document.activeElement.tagName === "TEXTAREA") return;
    o.innerHTML = LINE.map(function (w) { var X = P[w.id], s = now && now.id === w.id ? "अभी चल रही है" : X ? SAY[X.state] + (X.err ? " (" + X.err + ")" : "") : w.status === "hold" ? "रोका हुआ" : "इंतज़ार में", c = X && /^(ok)$/.test(X.state) ? " ok" : X && /^(check|err|self)$/.test(X.state) ? " bad" : "";
      return '<li data-id="' + esc(w.id) + '"><div class="ld-r"><span class="ld-no">' + w.no + "</span><div><b>" + esc(w.name) + "</b> " + esc(w.d.q) + '<span class="ld-st' + c + '">' + esc(s) + (call === w.id ? ", अगला यही आएगा" : "") + (w.d.time ? "" : " · जन्म समय नहीं दिया") + (w.by === "web" ? " · ख़ुद नंबर लगाया" : "") + '</span></div></div><div class="ld-a">' +
        (now && now.id === w.id ? "" : (X && X.state === "self" ? "" : '<button type="button" data-do="call">अगला इन्हें बुलाइए</button>') + (X && X.t ? '<button type="button" data-do="see" aria-expanded="' + !!openEd[w.id] + '">उत्तर देखिए</button>' : !X || X.state === "err" ? '<button type="button" data-do="make">अभी तैयार कीजिए</button>' : "") + (X && X.state === "check" ? '<button type="button" data-do="fine">ठीक है</button>' : "") + '<button type="button" data-do="del">हटाइए</button>') + "</div>" +
        (X && X.t && openEd[w.id] ? '<div class="ld-t">' + (X.care && X.care !== "self" ? '<p class="kn-n">नाज़ुक सवाल है, इसलिए उत्तर सँभालकर लिखा गया है और समय नहीं बताया जाएगा।</p>' : "") + X.segs.map(function (g, i) { return '<label>' + esc(g.h) + '<textarea class="kn-i" rows="2" data-g="' + i + '">' + esc(g.say) + "</textarea></label>"; }).join("") + '<p class="kn-n">शब्द बदलेंगे तो उस हिस्से की आवाज़ फिर से बनेगी।</p></div>' : "") + "</li>"; }).join("") || '<li><p class="kn-n">लाइन ख़ाली है। नीचे से नंबर लगाइए। लाइव में तब तक पंचांग, राशिफल और उदाहरण कुंडली चलती रहेगी।</p></li>';
  }
  function act(e) {
    var b = e.target.closest("[data-do]"); if (!b) return; var id = b.closest("li").dataset.id, w = LINE.filter(function (z) { return z.id === id; })[0], X = P[id], k = b.dataset.do;
    if (k === "call") { call = call === id ? null : id; if (call) { if (w.status === "hold") set(id, "wait"); LINE = [w].concat(LINE.filter(function (z) { return z !== w; })); line("set", { id: id, status: "top" }).catch(function () { /* */ }); prep(w, 15); } }
    else if (k === "see") openEd[id] = !openEd[id]; else if (k === "make") { delete P[id]; prep(w, 8); }
    else if (k === "fine") { X.state = "voice"; X.voice(8).then(function () { X.state = "ok"; paint(); }, function () { X.state = "err"; paint(); }); }
    else if (k === "del") { if (!confirm(w.name + " का नंबर हटा दें?")) return; gone[id] = 1; LINE = LINE.filter(function (z) { return z !== w; }); delete P[id]; line("set", { id: id, status: "remove" }).catch(function () { /* */ }); }
    paint();
  }
  function edit(e) { var a = e.target; if (a.dataset.g == null) return; var X = P[a.closest("li").dataset.id], s = X.segs[+a.dataset.g]; s.say = a.value.trim(); s.a = s.job = null; if (X.t[s.k]) X.t[s.k] = s.say; if (!s.say) X.segs.splice(+a.dataset.g, 1); if (X.state === "check") return; X.state = "voice"; X.voice(9).then(function () { X.state = "ok"; paint(); }, function () { X.state = "err"; paint(); }); }

  // ---------- the page
  function warn(m, k) { var e = $("#ldW"); if (!e || (k && !m && e.dataset.k !== k)) return; e.textContent = m; e.hidden = !m; e.dataset.k = k || ""; }
  function stockSay() { var k = stock(); return "आवाज़ तैयार: " + (k.sec > 90 ? Math.round(k.sec / 60) + " मिनट" : Math.round(k.sec) + " सेकंड"); }
  function top(m) {
    var a = $("#ldN"); if (!a) return; var s = on ? Math.max(0, Math.round(left() / 60)) : 0;
    a.textContent = m || (!on ? "लाइव बंद है" : paused ? "रुका हुआ है" : now ? now.example ? "उदाहरण कुंडली चल रही है" : "अभी नंबर " + now.no + ", " + first(now.name) : "लाइव चल रहा है");
    $("#ldS").textContent = on ? spoken + " कुंडली हो गई · " + due().length + " इंतज़ार में · " + s + " मिनट बाकी · " + stockSay() : due().length + " लोग लाइन में · " + stockSay();
    $("[data-go]").hidden = on; $("[data-stop]").hidden = !on; $("[data-pause]").hidden = !on; $("[data-pause]").textContent = paused ? "आगे चलाइए" : "रोकिए"; $("[data-skip]").hidden = !on;
    var o = $("#ldO"); if (o) o.checked = open;
  }
  setInterval(function () { top(); }, 5000); setInterval(function () { if ($("#ldL")) load(); }, 20000);
  function login() { R.innerHTML = '<form class="kn-f" id="ldK"><div class="kn-r"><label class="kn-l" for="ldKey">SMS_KEY</label><input id="ldKey" type="password" class="kn-i" autocomplete="current-password"><p class="kn-n">वही चाबी जो बाकी मालिक पेजों पर डालते हैं।</p></div><div class="gm-go"><button class="kn-btn">खोलिए</button></div></form>'; $("#ldK").addEventListener("submit", function (e) { e.preventDefault(); ls("jt-wadmin-key", $("#ldKey").value.trim()); draw(); load(); }); }
  var VO = [["Sadaltager", "ज्ञानी, ठहरी हुई"], ["Algieba", "मुलायम, गहरी"], ["Charon", "गंभीर"], ["Rasalgethi", "समझाने वाली"], ["Achird", "दोस्ताना"], ["Sulafat", "स्त्री, स्नेह भरी"], ["Gacrux", "स्त्री, परिपक्व"]];
  function draw() {
    R.innerHTML = '<p class="ld-warn" id="ldW" role="alert" hidden></p><div class="ld-top"><p class="ld-now" id="ldN" role="status">लाइव बंद है</p><p class="ld-sub" id="ldS"></p><div class="ld-b"><button type="button" class="kn-btn" data-go>लाइव शुरू कीजिए</button><button type="button" class="kn-btn" data-pause hidden>रोकिए</button><button type="button" class="kn-btn line" data-skip hidden>यह छोड़कर अगला</button><button type="button" class="kn-btn stop" data-stop hidden>लाइव ख़त्म कीजिए</button><button type="button" class="kn-btn line" data-stage>लाइव स्क्रीन खोलिए</button></div></div>' +
      '<h2 class="ld-h">लाइन</h2><label class="ld-ck"><input type="checkbox" id="ldO"> लोग ख़ुद भी नंबर लगा सकते हैं</label><ol class="ld-l" id="ldL"></ol>' +
      '<h2 class="ld-h">नंबर लगाइए</h2><form class="kn-f" id="ldF" novalidate autocomplete="off"><div class="kn-r"><label class="kn-l" for="ldRaw">मैसेज यहाँ चिपकाइए</label><textarea id="ldRaw" class="kn-i" rows="2" placeholder="जैसे: Rahul, 12/5/1998, 10:30 am, Kanpur, naukri kab lagegi?"></textarea><p class="kn-n" id="ldRn" role="status">नीचे के ख़ाने अपने-आप भर जाएँगे। या सीधे नीचे भरिए।</p></div><div class="kn-r"><label class="kn-l" for="ldQ">सवाल</label><textarea id="ldQ" class="kn-i" rows="2" maxlength="300"></textarea></div><div class="ld-two"><div class="kn-r"><label class="kn-l" for="ldName">नाम</label><input id="ldName" class="kn-i" maxlength="40"></div><fieldset class="kn-r" data-dmy><legend>जन्म तिथि</legend><div class="kn-d"><label><span>दिन</span><input data-d type="text" inputmode="numeric" maxlength="2" class="kn-i"></label><label><span>महीना</span><select data-m class="kn-i"><option value="">चुनें</option></select></label><label><span>साल</span><input data-y type="text" inputmode="numeric" maxlength="4" class="kn-i"></label></div><p class="kn-e" role="alert" hidden></p><input type="hidden" id="ldDob"></fieldset><div class="kn-r"><label class="kn-l" for="ldTime">जन्म समय <small>न हो तो ख़ाली</small></label><input id="ldTime" type="time" class="kn-i"></div><div class="kn-r"><label class="kn-l" for="ldPlace">जन्म का शहर</label><div class="gm-pl"><input id="ldPlace" class="kn-i" autocomplete="off" spellcheck="false" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="ldPl"><ul id="ldPl" role="listbox" hidden></ul></div></div><div class="kn-r"><label class="kn-l" for="ldSex">पुरुष या स्त्री</label><select id="ldSex" class="kn-i"><option value="">पता नहीं</option><option value="male">पुरुष</option><option value="female">स्त्री</option></select></div><div class="kn-r"><label class="kn-l" for="ldLang">उत्तर की भाषा</label><select id="ldLang" class="kn-i"><option value="hi">हिंदी</option><option value="en">English</option><option value="bn">বাংলা</option></select></div></div><p class="kn-e" id="ldE" role="alert" hidden></p><div class="gm-go"><button class="kn-btn">नंबर लगाइए</button><button type="button" class="kn-btn line" data-first>सबसे पहले बुलाइए</button></div></form>' +
      '<details class="ld-d"><summary>सेटिंग</summary><div class="ld-set"><label>कितनी देर<select id="ldMin" class="kn-i">' + [[15, "15 मिनट, जाँच के लिए"], [60, "1 घंटा"], [75, "1 घंटा 15 मिनट"], [90, "डेढ़ घंटा"]].map(function (x) { return '<option value="' + x[0] + '">' + x[1] + "</option>"; }).join("") + '</select></label><label>आवाज़<select id="ldV" class="kn-i">' + VO.map(function (x) { return '<option value="' + x[0] + '">' + x[1] + "</option>"; }).join("") + '</select></label><label>बोलने की रफ़्तार<select id="ldSp" class="kn-i">' + [[1, "सामान्य"], [1.1, "थोड़ी तेज़"], [1.2, "तेज़"], [1.3, "और तेज़"], [1.45, "बहुत तेज़"]].map(function (x) { return '<option value="' + x[0] + '">' + x[1] + "</option>"; }).join("") + '</select></label><label class="ld-ck"><input type="checkbox" id="ldM"> पीछे हल्का सुर</label><label class="ld-ck"><input type="checkbox" id="ldX"> ख़ाली समय में उदाहरण कुंडली</label></div></details>' +
      '<details class="ld-d"><summary>YouTube पर क्या लिखें</summary><div class="kn-r"><label class="kn-l" for="ldYt">टाइटल</label><textarea id="ldYt" class="kn-i" rows="2" readonly></textarea><label class="kn-l" for="ldYd">डिस्क्रिप्शन</label><textarea id="ldYd" class="kn-i" rows="9" readonly></textarea></div><div class="gm-go"><button type="button" class="kn-btn line" data-cp="ldYt">टाइटल कॉपी</button><button type="button" class="kn-btn line" data-cp="ldYd">डिस्क्रिप्शन कॉपी</button></div></details>' +
      '<details class="ld-d"><summary>लाइव कैसे चलाएँ</summary><ol><li>Streamlabs में Settings, Video खोलिए। Base और Output, दोनों में <b>720x1280</b> लिखिए, FPS 30। इससे लाइव खड़ा (9:16) जाएगा।</li><li>यहाँ “लाइव स्क्रीन खोलिए” दबाइए। लंबी खिड़की बाईं ओर खुलेगी। उसे वहीं रहने दीजिए।</li><li>Streamlabs में Sources के + से “Window Capture” चुनिए और “AI ज्योतिष लाइव” वाली Chrome खिड़की लीजिए। Capture Method में “Windows 10” चुनिए। ऊपर पते की पट्टी दिखे तो Alt दबाकर किनारा खींचिए, वह कट जाएगी। फिर तस्वीर को पूरे फ़्रेम में खींच दीजिए।</li><li>Mixer में “Desktop Audio” चालू और “Mic” बंद रखिए। बाकी टैब की आवाज़ें बंद रखिए, वे भी लाइव में जाती हैं।</li><li>Go Live दबाइए, YouTube चुनिए, टाइटल और डिस्क्रिप्शन ऊपर से कॉपी कीजिए।</li><li>यहाँ “लाइव शुरू कीजिए” दबाइए। बाकी अपने-आप चलेगा।</li><li>लाइव स्क्रीन को minimize मत कीजिए और दूसरी खिड़की से पूरा मत ढकिए, नहीं तो YouTube पर तस्वीर रुक सकती है।</li><li>YouTube Studio में “Altered content” पर “Yes” चुनिए, क्योंकि आवाज़ AI की है।</li></ol></details>';
    var f = $("#ldF"), pl = $("#ldPlace"); window.JTDmy.init(R); J.placeSearch(pl, $("#ldPl")); $("#ldL").addEventListener("click", act); $("#ldL").addEventListener("change", edit);
    $("[data-go]").addEventListener("click", start); $("[data-stop]").addEventListener("click", function () { if (confirm("लाइव ख़त्म करें? पहले समापन के शब्द बोले जाएँगे।")) { paused = false; ending = true; t0 = -1e13; skip = true; hush(); } });
    $("[data-pause]").addEventListener("click", function () { paused = !paused; if (el) { if (paused) el.pause(); else if (src) el.play(); } top(); }); $("[data-skip]").addEventListener("click", function () { skip = true; paused = false; hush(); top(); });
    $("[data-stage]").addEventListener("click", function () { stage = window.open("live-stage.html", "jtlive", "popup,left=0,top=0,width=" + Math.round((screen.availHeight - 60) * 9 / 16) + ",height=" + (screen.availHeight - 60)); if (!stage) warn("Chrome ने नई खिड़की रोक दी। ऊपर पते की पट्टी में उसे Allow कीजिए।"); });
    $("#ldO").addEventListener("change", function () { open = this.checked; line("open", { open: open }).catch(function () { warn("यह बदलाव सेव नहीं हुआ, फिर दबाइए।"); }); });
    $("#ldMin").value = ls("jt_live_min") || "75"; $("#ldMin").addEventListener("change", function () { ls("jt_live_min", this.value); top(); }); $("#ldV").value = voice(); $("#ldV").addEventListener("change", function () { ls("jt_live_voice", this.value); });
    $("#ldSp").value = String(speed()); $("#ldSp").addEventListener("change", function () { ls("jt_live_sp", this.value); if (el) el.playbackRate = speed(); }); $("#ldM").checked = ls("jt_live_mu") !== "0"; $("#ldM").addEventListener("change", function () { ls("jt_live_mu", this.checked ? "1" : "0"); if (on) hum(this.checked); }); $("#ldX").checked = ls("jt_live_noex") !== "1"; $("#ldX").addEventListener("change", function () { ls("jt_live_noex", this.checked ? "0" : "1"); });
    $("#ldYt").value = "🔴 LIVE मुफ़्त कुंडली विश्लेषण | AI ज्योतिष से अपना सवाल पूछिए | ज्योतिष तर्क"; yd();
    R.querySelectorAll("[data-cp]").forEach(function (b) { b.addEventListener("click", function () { var t = $("#" + b.dataset.cp), o = b.textContent; navigator.clipboard.writeText(t.value).then(function () { b.textContent = "कॉपी हो गया"; setTimeout(function () { b.textContent = o; }, 1800); }, function () { t.select(); }); }); });
    $("#ldRaw").addEventListener("input", function () { if (this.value.trim().length < 12) return; var p = window.JTLiveParse(this.value), got = [];
      if (p.q) { $("#ldQ").value = p.q.slice(0, 300); got.push("सवाल"); if (/[\u0980-\u09FF]/.test(p.q)) $("#ldLang").value = "bn"; } if (p.name) { $("#ldName").value = p.name.slice(0, 40); got.push("नाम"); } if (p.dob) { $("#ldDob").value = p.dob; f.querySelector("[data-dmy]").jt.from(); got.push("तिथि"); } if (p.time) { $("#ldTime").value = p.time; got.push("समय"); } if (p.pick) { pl.value = p.pick.label; pl.dataset.lat = p.pick.lat; pl.dataset.lng = p.pick.lng; got.push("शहर"); } if (p.gender) $("#ldSex").value = p.gender;
      $("#ldRn").textContent = (got.length ? "भर गया: " + got.join(", ") + "। एक नज़र देख लीजिए।" : "इसमें से कुछ नहीं मिला, नीचे ख़ुद भरिए।") + (p.vague ? " समय सुबह का है या रात का, पूछ लीजिए।" : "") + (got.length && !p.pick ? " शहर सूची से चुनिए।" : ""); });
    var send = function (first1) { var e = $("#ldE"), bad = $("#ldQ").value.trim().length < 4 ? "सवाल लिखिए।" : !$("#ldName").value.trim() ? "नाम लिखिए।" : f.querySelector("[data-dmy]").jt.check(true) ? "जन्म तिथि देखिए।" : !pl.dataset.lat ? "शहर सूची में से चुनिए।" : ""; e.textContent = bad; e.hidden = !bad; if (bad) return; var b = f.querySelector("button.kn-btn"); b.disabled = true;
      line("join", { name: $("#ldName").value, dob: $("#ldDob").value, time: $("#ldTime").value, place: pl.value, lat: +pl.dataset.lat, lng: +pl.dataset.lng, gender: $("#ldSex").value, q: $("#ldQ").value, lang: $("#ldLang").value, top: first1 }).then(function (r) { f.reset(); delete pl.dataset.lat; $("#ldDob").value = ""; $("#ldRn").textContent = "नंबर " + r.no + " लग गया।"; if (first1) call = r.id; return load(); }).catch(function (x) { e.textContent = "नंबर नहीं लगा, फिर दबाइए।" + (x && x.error ? " (" + x.error + ")" : ""); e.hidden = false; }).then(function () { b.disabled = false; }); };
    f.addEventListener("submit", function (e) { e.preventDefault(); send(false); }); $("[data-first]").addEventListener("click", function () { send(true); }); paint(); top();
  }
  function yd() { var e = $("#ldYd"); if (e) e.value = "ज्योतिष तर्क का AI ज्योतिष आपकी जन्म कुंडली देखकर लाइव उत्तर देता है, बिल्कुल मुफ़्त।\n\n" + (form ? "👉 अपना नंबर लगाइए: https://" + LINK + "\n(जन्म की तारीख़ चैट में मत लिखिए, फ़ॉर्म में भरिए। स्क्रीन पर सिर्फ़ पहला नाम और सवाल आता है।)\n\n" : "") + "🪐 अपनी पूरी कुंडली मुफ़्त बनाइए: https://jyotishtark.in/kundali-form.html\n\nआवाज़ और उत्तर AI ने वैदिक गणना से तैयार किए हैं। यह मार्गदर्शन है, पक्का वादा नहीं। बीमारी, कोर्ट और निवेश के फ़ैसले डॉक्टर, वकील और जानकार से पूछकर लीजिए।\n\n#ज्योतिष #कुंडली #jyotish #kundali #live"; }
  addEventListener("beforeunload", function (e) { if (on) { e.preventDefault(); e.returnValue = ""; } });
  draw(); load();
  fetch("live-library.json?v=1").then(function (r) { return r.json(); }).then(function (r) { LIB = r; if (ls("jt-owner")) { say(HELLO, "hi", 20, true).catch(function () { /* made at the start */ }); keep(24); } }).catch(function (e) { console.error(e); });   // opened a few minutes early, the page already has its first ten minutes of voice
  // the visitors' form appears on the screen only once it is really on the website
  fetch("live.html", { method: "HEAD", cache: "no-store" }).then(function (r) { form = r.ok; yd(); }).catch(function () { /* stays off */ });
  window.JTLive = { stock: stock, unit: unit, PL: function () { return PL.map(function (u) { return u.ex ? "ex" : u.kind + " " + u.i + "/" + u.c.length + " " + u.q; }); }, state: function () { return { on: on, talking: !!src && !paused, now: now && now.no, line: LINE.map(function (w) { return [w.no, w.status, P[w.id] && P[w.id].state]; }), spoken: spoken, scene: scene, segs: now && P[now.id] && P[now.id].segs.map(function (s) { return s.say; }) }; }, spell: spell, clean: clean, care: care, places: places, _p: P };
})();
