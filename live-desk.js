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
  // two shows, one desk: Hindi, or English for viewers all over the world (live-en.js, live-library-en.json). The choice is kept in this browser.
  // The third one is English tarot (live-tarot.js): no birth details, three cards for a question.
  var SEL = ls("jt_live_show"), TA = SEL === "tarot" && !!window.JTLiveTarot, EV = TA ? window.JTLiveTarot : window.JTLiveEn, EN = TA || (!!EV && SEL === "en"), SHOW = EN ? "en" : "hi", KY = TA ? "_tarot" : EN ? "_en" : "", EW = EN ? EV.W : null; SEL = TA ? "tarot" : SHOW;
  // Chrome slows the timers of a tab that is not in front, down to one a minute; a worker keeps time
  var wk = null, wn = 0, wf = {}; try { wk = new Worker(URL.createObjectURL(new Blob(["onmessage=function(e){setTimeout(function(){postMessage(e.data[0])},e.data[1])}"], { type: "text/javascript" }))); wk.onmessage = function (e) { var f = wf[e.data]; delete wf[e.data]; if (f) f(); }; } catch (e) { wk = null; }
  function later(f, ms) { if (!wk) return setTimeout(f, ms); wf[++wn] = f; wk.postMessage([wn, ms]); }
  // Two ways to run: here in Chrome with live-stage.html in a second window, or in the background inside Streamlabs (live-air.html as a Browser
  // Source: this same program, hidden, with the picture on top and the sound going straight into the stream; this desk is then only the remote control).
  var AIR = /live-air/.test(location.pathname), PASS = AIR ? location.hash.replace(/^#/, "").slice(0, 60) : "", RS = null; if (AIR) V.pass = PASS;
  var far = function () { return !AIR && ls("jt_live_where") === "bg"; }, can = function () { return AIR ? !!PASS : !!ls("jt-owner"); };
  function why1(e) { e = e || {}; return e.error ? String(e.error).slice(0, 80) : e.name === "SyntaxError" ? "Google ने अधूरा जवाब दिया" : e.name === "TimeoutError" ? "जवाब में बहुत देर" : e.name === "TypeError" ? "कनेक्शन नहीं हुआ" : String(e.message || "पता नहीं").slice(0, 80); }
  // a reading request that got no proper answer is asked once more by itself
  function api(action, x) { return api1(action, x).catch(function (e) { if (e && e.name && /^(list|state|air)$/.test(x && x.op)) return new Promise(function (r) { setTimeout(r, 1500); }).then(function () { return api1(action, x); }); throw e; }); }
  function api1(action, x) { return fetch(API, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, signal: AbortSignal.timeout(90000), body: JSON.stringify(Object.assign({ action: action, owner: ls("jt-owner") || undefined, key: ls("jt-wadmin-key") || undefined, pass: PASS || undefined }, x)) }).then(function (r) { return r.json(); }).then(function (r) { if (!r || !r.ok) throw r || {}; return r; }); }
  var line = function (op, x) { return api("liveline", Object.assign({ op: op, t: TA ? "tarot" : undefined }, x || {})); };

  var LINE = [], P = {}, open = true, form = false, on = false, paused = false, skip = false, ending = false, call = null, t0 = 0, now = null, spoken = 0, stage = null, stageAt = 0, scene = null, openEd = {}, LINK = TA ? "jyotishtark.in/en/live-tarot" : EN ? "jyotishtark.in/en/live" : "jyotishtark.in/live";
  var bc = window.BroadcastChannel ? new BroadcastChannel("jt-live") : null;
  if (bc) bc.onmessage = function (e) { if (e.data && e.data.t === "hello") { stageAt = Date.now(); if (scene) bc.postMessage({ t: "s", s: scene }); top(); } };
  var L3 = function (l, h, e, b) { return l === "en" ? e : l === "bn" ? b : h; };

  // ---------- the voice, played here; the stage window has no sound of its own
  var ac = null, an = null, src = null, drone = null;
  function audio() { if (ac) return ac.resume(); ac = new (window.AudioContext || window.webkitAudioContext)(); an = ac.createAnalyser(); an.fftSize = 512; an.connect(ac.destination);
    var d = new Uint8Array(512); setInterval(function () { if (!bc || !src) return; an.getByteTimeDomainData(d); var s = 0; for (var i = 0; i < 512; i++) s += Math.pow((d[i] - 128) / 128, 2); bc.postMessage({ t: "v", v: Math.sqrt(s / 512), p: el && el.duration ? el.currentTime / el.duration : 0 }); }, 80); return ac.resume(); }
  // a very quiet tanpura-like note under the voice, made here, nobody's recording
  function hum(yes) { if (!yes) { if (drone) { drone.g.gain.linearRampToValueAtTime(0, ac.currentTime + 1); var z = drone; setTimeout(function () { z.o.forEach(function (x) { x.stop(); }); }, 1200); drone = null; } return; }
    if (drone || !ac) return; var g = ac.createGain(), o = [130.8, 196, 261.6, 261.9].map(function (f, i) { var x = ac.createOscillator(), q = ac.createGain(), l = ac.createOscillator(), m = ac.createGain(); x.type = i ? "triangle" : "sine"; x.frequency.value = f; q.gain.value = 0.25; l.frequency.value = 0.09 + i * 0.05; m.gain.value = 0.18; l.connect(m); m.connect(q.gain); x.connect(q); q.connect(g); x.start(); l.start(); return x; }); g.gain.value = 0; g.gain.linearRampToValueAtTime(0.022, ac.currentTime + 2); g.connect(ac.destination); drone = { g: g, o: o }; }
  var el = null, over = null;
  function speed() { return Number(ls("jt_live_sp" + KY)) || (EN ? 1.05 : 1.2); }
  function play(a, slow) {
    return new Promise(function (y) {
      if (!a) return y(); if (!el) { el = new Audio(); el.preservesPitch = true; ac.createMediaElementSource(el).connect(an); }
      var u = URL.createObjectURL(a.blob), done = false; over = function () { if (done) return; done = true; src = over = null; el.onended = el.onerror = null; el.pause(); URL.revokeObjectURL(u); y(); };
      el.src = u; el.defaultPlaybackRate = el.playbackRate = slow ? 1 + (speed() - 1) * 0.4 : speed();   // a story is not hurried
      el.onended = el.onerror = over; src = el; var f = over; ac.resume(); el.play().catch(function (e) { console.error(e); f(); });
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
  function voice() { return EN ? ls("jt_live_voice" + KY) || ls("jt_tarot_reel_voice") || "Sulafat" : ls("jt_live_voice") || "Sadaltager"; }
  // one list for all voice work: the person who speaks next is made first, three pieces at a time
  // the show runs at any hour: no greeting that belongs to one time of the day, also not from the writer
  function hour0(t) { return String(t || "").replace(/(नमस्कार|नमस्ते)[,।\s]+(?:और\s+)?(?:शुभ (?:रात्रि|संध्या|प्रभात|दोपहर)|सुप्रभात)/g, "$1").replace(/शुभ (?:रात्रि|संध्या|प्रभात|दोपहर)|सुप्रभात|गुड (?:नाइट|मॉर्निंग|ईवनिंग|आफ्टरनून)/g, "नमस्कार").replace(/\b(g)ood (?:evening|morning|afternoon)\b/gi, function (m, g) { return g === "G" ? "Hello" : "hello"; }).replace(/\b(g)ood ?night\b/gi, function (m, g) { return g === "G" ? "Goodbye" : "goodbye"; }).replace(/\b(s)leep (?:well|tight)\b/gi, function (m, g) { return g === "S" ? "Take care" : "take care"; }); }
  function say(t, l, pr, keepIt, md) { t = spell(hour0(t), l); if (keepIt) { var key = "4|" + (md ? md + "|" : "") + (l === "en" ? "en2|" : "") + voice() + "|" + t; return old(key).then(function (a) { return a || say(t, l, pr, false, md).then(function (b) { save(key, b); return b; }); }); } return new Promise(function (y, n) { vq.push({ t: t, l: l || "hi", p: pr || 0, y: y, n: n, m: md }); vq.sort(function (a, b) { return b.p - a.p; }); pump(); }); }
  function pump() { while (vn < 4 && vq.length) (function (q) { vn++; var v = voice(); V.make(v, "devvrat", q.t, false, q.m || MODE[q.l]).then(function (a) { V.drop(v, "devvrat", q.t); VE = ""; q.y(pack(a)); }, function (e) { VE = String(e && e.message || "net").slice(0, 80); q.n(e); }).then(function () { vn--; pump(); }); })(vq.shift()); }   // sound is kept only with its person, or an evening would fill the memory
  function spell(t, l) { t = String(t || "").replace(/[“”"*_]/g, ""); if (l === "en") return window.JTLiveNames ? window.JTLiveNames(t) : t; if (l && l !== "hi") return t; var yr = function (y) { y = +y; var c = Math.floor(y / 100), r = y % 100, w = function (n) { return N[n] || (n < 100 ? TENS(n) : n); }; return c === 20 ? "दो हज़ार" + (r ? " " + w(r) : "") : c === 19 ? "उन्नीस सौ" + (r ? " " + w(r) : "") : y; }; return t.replace(/\b(19|20)\d\d\b/g, yr).replace(/\d+/g, function (n) { return N[+n] || TENS(+n); }); }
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
      line: k === 1 ? [asc ? sg(asc) + " rising" : "Moon chart", "Moon in " + sg(Q.Moon.sign), EV ? EV.NAK[Q.Moon.nak - 1] : "", d ? md + " period" : ""].filter(Boolean).join(" · ") : [asc ? L3(l, "लग्न ", "Lagna ", "লগ্ন ") + sg(asc) : L3(l, "चंद्र कुंडली", "Moon chart", "চন্দ্র কুণ্ডলী"), L3(l, "राशि ", "Moon sign ", "রাশি ") + sg(Q.Moon.sign), k === 1 && EV ? EV.NAK[Q.Moon.nak - 1] : k ? "" : J.NAK[Q.Moon.nak - 1] + " नक्षत्र", d ? L3(l, "दशा " + md + " में " + ad, "Dasha " + md + " / " + ad, "দশা " + md + " / " + ad) : ""].filter(Boolean).join(" · "),
      say: L3(l, (asc ? "आपकी कुंडली सामने है। लग्न है " + sg(asc) + ", और चंद्र राशि " + sg(Q.Moon.sign) + "। जन्म नक्षत्र है " + J.NAK[Q.Moon.nak - 1] + "।" : "आपने जन्म का समय नहीं दिया, इसलिए कुंडली चंद्रमा से देखते हैं। आपकी चंद्र राशि है " + sg(Q.Moon.sign) + "।") + (d ? md === ad ? " इस समय " + md + " की महादशा चल रही है, और अंतर्दशा भी उसी की है।" : " इस समय " + md + " की महादशा में " + ad + " की अंतर्दशा चल रही है।" : ""),
        (asc ? "Here is your chart. Your lagna is " + sg(asc) + ", and your Moon sign is " + sg(Q.Moon.sign) + "." : "The time of birth was not given, so we read the chart from the Moon. Your Moon sign is " + sg(Q.Moon.sign) + ".") + (d ? " You are running the main period of " + md + ", and the sub period of " + ad + "." : ""),
        (asc ? "আপনার কুণ্ডলী সামনে। লগ্ন " + sg(asc) + ", আর চন্দ্র রাশি " + sg(Q.Moon.sign) + "।" : "জন্মের সময় দেননি, তাই চন্দ্র থেকে দেখছি। আপনার চন্দ্র রাশি " + sg(Q.Moon.sign) + "।") + (d ? " এখন " + md + "-এর মহাদশায় " + ad + "-এর অন্তর্দশা চলছে।" : "")) };
  }
  // a question of life and death: never on the show, the owner writes to the person himself
  function care(q) { var w = G.careWord(q); if (w) return /^(मृत्यु|I don't give|মৃত্যুর)/.test(w) ? "death" : "self"; return G.kind(q); }
  var SAIDK = ["ANSWER", "YOU", "WHY1", "WHY2", "TIME", "DO", "UPAY", "SUM", "BYE"]; [1, 2, 3].forEach(function (n) { ["NOTE", "SEE", "MEAN", "LIFE", "DO"].forEach(function (k) { SAIDK.push(k + n); }); });
  function months(A, c, t) { if (!A._months) return []; var ok = A._months(c), n = new Date(); for (var i = -1; i < 14; i++) { var z = new Date(n.getFullYear(), n.getMonth() + i, 1); ok.push(z.getFullYear() + "-" + (z.getMonth() + 1)); } return SAIDK.concat("WHEN").filter(function (k) { return A._months(t[k] || "").some(function (m) { return ok.indexOf(m) < 0; }); }); }
  // "X sits in the N-th house" is compared with the chart itself; a line that puts a planet in a wrong house is not spoken
  var HN = ["पहले|प्रथम|প্রথম|first|1st", "दूसरे|द्वितीय|দ্বিতীয়|second|2nd", "तीसरे|तृतीय|তৃতীয়|third|3rd", "चौथे|चतुर्थ|চতুর্থ|fourth|4th", "पाँचवें|पांचवें|पंचम|পঞ্চম|fifth|5th", "छठे|छठवें|षष्ठ|ষষ্ঠ|sixth|6th", "सातवें|सप्तम|সপ্তম|seventh|7th", "आठवें|अष्टम|অষ্টম|eighth|8th", "नौवें|नवें|नवम|নবম|ninth|9th", "दसवें|दशम|দশম|tenth|10th", "ग्यारहवें|एकादश|একাদশ|eleventh|11th", "बारहवें|द्वादश|দ্বাদশ|twelfth|12th"];
  function places(t, hd) {
    var base = hd.asc || hd.moon, ho = function (p) { return (hd.pl[p] - base + 12) % 12 + 1; };
    var LOOK = { Mars: [4, 7, 8], Jupiter: [5, 7, 9], Saturn: [3, 7, 10], Rahu: [5, 7, 9], Ketu: [5, 7, 9] };
    return SAIDK.filter(function (k) {
      // the running mahadasha has to be the one we worked out
      if (/^SEE/.test(k) && hd.dasha && /महादशा|mahadasha|main period|মহাদশা/i.test(t[k] || "") && !HP[hd.dasha.md.lord].concat(hd.dasha.md.lord === "Jupiter" ? ["बृहस्पति", "গুরু"] : []).some(function (n) { return t[k].indexOf(n) >= 0; })) return true;
      // "Saturn looks at your seventh house": counted out on the chart as well
      if (/^SEE/.test(k) && /देख|दृष्टि|नज़र|দৃষ্টি|দেখ|aspect|look/i.test(t[k] || "") && !/स्वामी|मालिक|lord|অধিপতি/i.test(t[k])) {
        var hz = HN.map(function (x, i) { return new RegExp("(?:^|\\s)(?:" + x + ")\\s+(?:घर|भाव|ঘর|ভাব|house)", "i").test(t[k]) ? i + 1 : 0; }).filter(Boolean), pz = Object.keys(HP).filter(function (p) { return HP[p].some(function (n) { return new RegExp("(?:^|\\s)" + n + "(?![\\u0900-\\u09FFA-Za-z])").test(t[k]); }); });
        if (hz.length === 1 && pz.length === 1 && (LOOK[pz[0]] || [7]).indexOf((hz[0] - ho(pz[0]) + 12) % 12 + 1) < 0) return true;
      }
      return String(t[k] || "").split(/[।,.;!?]| पर (?=[^ ]+ (?:घर|भाव))/).some(function (c) {
        if (/देख|दृष्टि|नज़र|स्वामी|मालिक|दशा|गोचर|दान|पूजा|मंत्र|দৃষ্টি|দেখ|অধিপতি|দশা|গোচর|aspect|lord|period|transit/i.test(c)) return false;
        var hs = HN.map(function (x, i) { return new RegExp("(?:^|\\s)(?:" + x + ")\\s+(?:घर|भाव|ঘর|ভাব|house)", "i").test(c) ? i + 1 : 0; }).filter(Boolean); if (hs.length !== 1) return false;
        return Object.keys(HP).some(function (p) { return HP[p].some(function (n) { return new RegExp("(?:^|\\s)" + n + "(?![\\u0900-\\u09FFA-Za-z])").test(c); }) && ho(p) !== hs[0]; });
      }) || (/राहु और केतु|केतु और राहु|রাহু ও কেতু|Rahu and Ketu/.test(t[k] || "") && /घर में|भाव में|house/.test(t[k] || ""));
    });
  }
  var TL = { ANSWER: ["सीधा उत्तर", "The answer", "সোজা উত্তর"], YOU: ["आपका स्वभाव", "Your nature", "আপনার স্বভাব"], WHY1: ["क्या साथ दे रहा है", "What helps you", "কী সাহায্য করছে"], WHY2: ["क्या देर करा रहा है", "What slows it down", "কী দেরি করাচ্ছে"], TIME: ["तब तक क्या", "Until then", "ততদিন কী"], DO: ["इस हफ़्ते से", "From this week", "এই সপ্তাহ থেকে"], UPAY: ["छोटा उपाय", "A small remedy", "ছোট প্রতিকার"] };
  var PT = [["पहली बात", "First point", "প্রথম কথা"], ["दूसरी बात", "Second point", "দ্বিতীয় কথা"], ["तीसरी बात", "Third point", "তৃতীয় কথা"]];
  var BYE = { hi: ["{n} जी, ईश्वर आपका भला करे। पूरी कुंडली मुफ़्त में देखनी हो, तो ज्योतिष तर्क डॉट इन पर आइए।", "{n} जी, हिम्मत बनाए रखिए। और कोई सवाल हो, तो ज्योतिष तर्क डॉट इन पर पूछ लीजिए।", "{n} जी, आपके लिए हमारी शुभकामनाएँ। बाक़ी लोग भी अपनी कुंडली ज्योतिष तर्क डॉट इन पर मुफ़्त बना सकते हैं।"], en: ["{n}, our best wishes are with you. You can see your full chart free on jyotishtark dot in."], bn: ["{n}, ভালো থাকবেন। পুরো কুণ্ডলী বিনামূল্যে দেখুন জ্যোতিষ তর্ক ডট ইন-এ।"] };
  function draft(x, alt) {   // when the first try hangs, the same question goes once more to the other model
    return new Promise(function (y, n) { var left = 1, done = false, go = function (a) { return api("kundlidesk", Object.assign({ op: "draft" }, x, a ? { alt: 1 } : {})).then(function (r) { if (!done) { done = true; clearTimeout(tm); y(r); } }, function (e) { left--; if (!done && left < 1) { if (!tried) second(); else { done = true; n(e); } } }); }, tried = false, second = function () { if (tried || done) return; tried = true; clearTimeout(tm); left++; go(!alt); }, tm = setTimeout(second, 15000); go(alt); });
  }
  // tarot: the cards are drawn here once for each person, the writer gets them with their places; if it does not answer, our own book of the 78 cards speaks
  var CN = null; function strange(t, cs) { CN = CN || new RegExp("\\b(?:(?:Ace|Two|Three|Four|Five|Six|Seven|Eight|Nine|Ten|Page|Knight|Queen|King) of (?:Wands|Cups|Swords|Pentacles)|[Tt]he (?:Fool|Magician|High Priestess|Empress|Emperor|Hierophant|Lovers|Chariot|Hermit|Hanged Man|Devil|Tower))\\b", "g"); return Object.keys(t).filter(function (k) { return (t[k].match(CN) || []).some(function (n) { return !cs.some(function (c) { return c.e.toLowerCase() === n.toLowerCase(); }); }) || /https?:|www\.|[\u0900-\u09FF]/.test(t[k]); }); }
  function prepT(w, pr, old1) {
    var X = P[w.id] = { state: "write", w: w, name: first(w.name), q: clean(w.d.q) || "What do I need to know right now?", tries: (old1 && old1.tries || 0) + 1, segs: [], t: null, voice: function () { /* made below */ } }; w.lang = "en"; X.care = care(w.d.q);
    if (X.care === "self") { X.state = "self"; paint(); X.job = Promise.resolve(X); if (w.status !== "hold") set(w.id, "hold"); return X.job; }
    X.q = X.q.charAt(0).toUpperCase() + X.q.slice(1); X.show = X.care === "death" ? "A worry about the length of life" : X.q; X.draw = old1 && old1.draw || EV.draw(X.q, w.d.nums); if (X.care) X.draw.lean = ""; X.draw.cards.forEach(function (c) { TX.use("tc" + c.e); }); paint();
    var ask = { q: X.q, name: X.name, care: X.care, cards: X.draw.cards.map(function (c) { return { e: c.e, pos: c.pos, base: c.base }; }), tv: 3, lean: X.draw.lean, avoid: MEM.up.slice(-16).concat(MEM.by || []).join(" | ") }, best = null;
    var go = function (n) { return draft(ask, n === 1).then(function (r) { var odd = strange(r.s, X.draw.cards).concat(r.sure || []); if (!best || odd.length < best.odd.length) best = { s: r.s, odd: odd }; }, function (e) { console.warn("tarot text", e && e.error); }).then(function () { return (!best || best.odd.length) && n < 1 ? go(n + 1) : null; }); };
    X.job = go(0).then(function () {
      var t = best ? best.s : {}; if (best) best.odd.forEach(function (k) { t[k] = ""; }); if (X.care && !t.ANSWER) t.ANSWER = "The cards cannot decide this one, and they should not. What they show is where you can find strength, and the right person to ask is the one who knows your case."; X.t = t;
      ["LIFE1", "LIFE2", "LIFE3", "DO"].forEach(function (k) { if (t[k]) MEM.up.push(t[k].slice(0, 90)); }); if (t.BYE) MEM.by = (MEM.by || []).concat(t.BYE.slice(0, 80)).slice(-10); remember();
      X.segs = EV.segs(X.draw, t, { way: way, uniq: uniq, fresh: fresh, name: X.name, no: w.no, q: X.show + (/[.?!]$/.test(X.show) ? "" : "."), ex: !!w.example }); var ai1 = X.segs.map(function (g) { return g.k; }).indexOf("ANSWER"), tk2 = ai1 > 0 && once("think0", {}); if (tk2) X.segs.splice(ai1, 0, { k: "think", h: "", say: tk2, v: X.segs[ai1].v, gap: 600 }); voicer(X); X.state = "voice"; paint(); return X.voice(pr || 1);
    }).then(function () { if (X.state === "voice") X.state = "ok"; paint(); return X; }).catch(function (e) { console.error(e); X.state = "err"; X.at = Date.now(); X.err = e && (e.error || e.message) || ""; paint(); return X; });
    return X.job;
  }
  function prep(w, pr) {
    var X = P[w.id]; if (X && X.state !== "err") { if (pr) X.voice(pr); return X.job; }
    if (TA) return prepT(w, pr, X);
    X = (EN && (w.lang = "en"), P)[w.id] = { state: "chart", w: w, name: first(w.name), q: clean(w.d.q) || L3(w.lang, "मेरी कुंडली कैसी है?", "How is my chart?", "আমার কুণ্ডলী কেমন?"), tries: (X && X.tries || 0) + 1, segs: [], voice: function () { /* made below */ } }; var l = w.lang; X.care = care(w.d.q);
    if (X.care === "self") { X.state = "self"; paint(); X.job = Promise.resolve(X); if (w.status !== "hold") set(w.id, "hold"); return X.job; }
    paint();
    // about an illness the chat gives no chart facts at all; here the person's nature and strength are read, never the illness
    X.job = facts(w.d, X.care === "ill" ? "मेरा स्वभाव और मन की ताक़त कैसी है?" : X.q).then(function (f) {
      X.hd = head(w.d, l); X.state = "write"; paint();
      var ask = { mode: "free", lang: l, q: X.q, name: X.name, gender: w.d.gender, married: w.d.married, timed: !!w.d.time, expert: f.expert, ctx: f.ctx, care: X.care, tv: 1, avoid: MEM.up.slice(-12).concat(MEM.by || []).join(" | ") }; ask.tv = 2;
      // written up to three times; the one with the fewest mistakes against our own calculation is kept
      var go = function (n) { return draft(ask, n === 1).then(function (r) { var o = months(f.A, f.ctx, r.s).concat(places(r.s, X.hd)), u = r.sure || []; if (!X.t || o.length + u.length < X.odd.length + X.sure.length) { X.t = r.s; X.odd = o; X.sure = u; } }, function (e) { if (!X.t) throw e; }).then(function () { return X.odd.length + X.sure.length && n < 2 ? go(n + 1) : null; }); };
      X.t = null; return go(0);
    }).then(function () {
      // a month that our own calculation does not have is never spoken: the line is left out; in the main answer the owner has to look first
      X.odd.concat(X.sure).forEach(function (k) { if (k !== "ANSWER") X.t[k] = ""; var n = (k.match(/^(?:SEE|MEAN|LIFE)(\d)$/) || [])[1]; if (n) ["NOTE", "SEE", "MEAN", "LIFE", "DO"].forEach(function (z) { X.t[z + n] = ""; }); });   // a point with a mistake in it goes as a whole
      if (X.t.BYE) MEM.by = (MEM.by || []).concat(X.t.BYE.slice(0, 80)).slice(-14); if (X.t.UPAY) MEM.up.push(X.t.UPAY.slice(0, 90)); ["DO", "DO1", "DO2", "DO3"].forEach(function (z) { if (X.t[z]) MEM.up.push(X.t[z].slice(0, 90)); }); remember(); X.check = X.odd.concat(X.sure).indexOf("ANSWER") >= 0; build(X); X.state = X.check ? "check" : "voice"; paint(); X.voice(pr || 1); return X.check ? X : X.ready;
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
    var o = [], h = X.hd, w = X.w, t = h.pl, ho = function (p) { return (t[p] - h.asc + 12) % 12 + 1; }, K = X.care, q = X.q, put1 = function (after, k, ttl, v, x, body) { body = fresh(body); if (body.length > 20) o.push({ after: after, k: k, h: ttl, say: (way(v, x) + " " + body).trim() }); };
    if (K === "ill" || K === "death" || !LIB) return o;
    var n = LIB.nak[h.nak - 1], lg = h.asc && LIB.lagna[h.asc - 1];
    if (lg && lg.t) put1("chart", "lagna", J.RASHI[h.asc - 1] + " लग्न", "lagna", null, lg.t + (/नौकर|काम|करियर|job|naukri|career|business|दुकान/i.test(q) && lg.c ? " " + lg.c : ""));
    if (n && n.t) put1(lg ? "ANSWER" : "chart", "nak", J.NAK[h.nak - 1] + " नक्षत्र", "nak", { x: J.NAK[h.nak - 1] }, n.t);
    var top = /शादी|विवाह|रिश्त|प्यार|प्रेम|पति|पत्नी|shaadi|shadi|marri|love|vivah|rishta|pyar/i.test(q) ? [7, "love"] : /पैसा|पैसे|धन|कर्ज|क़र्ज़|कमाई|paisa|money|dhan|income|karz/i.test(q) ? [2, "money"] : /घर|मकान|ज़मीन|गाड़ी|makan|ghar|house|property/i.test(q) ? [4, ""] : /पढ़|परीक्षा|संतान|padh|exam|study|bacch/i.test(q) ? [5, ""] : /विदेश|foreign|videsh|abroad/i.test(q) ? [12, ""] : [10, "job"];
    if (h.asc) {
      var hs = (h.asc + top[0] - 2) % 12 + 1, lord = OWN[hs], sit = Object.keys(HP).filter(function (p) { return ho(p) === top[0]; }), done = {}, tell = function (after, p, lead) { if (!p || done[p]) return; done[p] = 1; var g = LIB.gb[p + ho(p)] || {}, x = fresh([g.s, top[1] && g[top[1]], g.g].filter(function (y, i, a) { return y && a.indexOf(y) === i; }).slice(0, 2).join(" ")); if (x) o.push({ after: after, k: "planet", h: HP[p][0] + ", " + HOU[ho(p)] + " घर में", say: lead() + " " + way("place", { p: HP[p][0], g: HOU[ho(p)] }) + " " + way("house", { a: ABOUT[ho(p)] }) + " " + way("rule") + " " + x }); };
      tell("WHY2", lord, function () { return way("lord", { h: HOU[top[0]], l: HP[lord][0] }); });
      if (sit[0]) tell("WHY2", sit[0], function () { return way("sit"); });
      if (h.dasha) tell("dasha", h.dasha.md.lord, function () { return way("md"); });
      tell("dasha", "Moon", function () { return way("moon"); });
    }
    var d = h.dasha; if (d) { var nx = d.md.ad[d.md.ad.indexOf(d.ad) + 1]; o.push({ after: "WHY2", k: "dasha", h: "आपकी दशा, तारीख़ के साथ", say: way("dasha") + " " + way("end", { a: HP[d.md.lord][0], x: when(d.md.end), b: HP[d.ad.lord][0], y: when(d.ad.end) }) + (nx ? " " + way("next", { c: HP[nx.lord][0] }) : "") }); }
    var g = sky(), a = (g.Saturn - h.moon + 12) % 12 + 1, b = (g.Jupiter - h.moon + 12) % 12 + 1;
    o.push({ after: "WHY2", k: "gochar", h: "इस समय का गोचर", say: way("gochar", { a: HOU[a] }) + " " + fresh(SAT[a]) + " " + way("jup", { b: HOU[b] }) + " " + fresh(JUP[b]) });
    // the pieces that follow the dasha line stand right behind it
    var late = o.filter(function (e) { return e.after === "dasha"; }); o = o.filter(function (e) { return e.after !== "dasha"; }); late.forEach(function (e) { e.after = "WHY2"; }); var i = o.map(function (e) { return e.k; }).indexOf("dasha"); o.splice.apply(o, [i + 1, 0].concat(late)); return o;
  }
  // the same in English, only used when fewer than two of the three points could be trusted
  function extraEn(X) {
    var h = X.hd, o = []; if (/^(ill|death)$/.test(X.care) || !LIB || !LIB.nak) return o; var add = function (k, t, say1) { say1 = fresh(say1); if (say1.length > 30) o.push({ after: "x", k: k, h: t, say: say1 }); }, ho = function (p) { return (h.pl[p] - h.asc + 12) % 12 + 1; }, d = h.dasha, md = d && d.md.lord;
    if (h.asc && LIB.lagna && LIB.lagna[h.asc - 1]) add("lagna", J.RASHI_EN[h.asc - 1] + " rising", way("lagna", null, "en") + " " + LIB.lagna[h.asc - 1].t);
    if (LIB.nak[h.nak - 1]) add("nak", EV.NAK[h.nak - 1], way("nak", { x: EV.NAK[h.nak - 1] }, "en") + " " + LIB.nak[h.nak - 1].t);
    if (md && h.asc) { var g = LIB.gb[md + ho(md)] || {}; add("planet", HP[md][1] + " in the " + EV.HOU[ho(md)] + " house", "The planet of your present years, " + HP[md][1] + ", stands in the " + EV.HOU[ho(md)] + " house, which is about " + EV.ABOUT[ho(md)] + ". " + (g.s || "") + " " + (g.g || "")); }
    if (d) { var mo = function (ms) { var z = new Date(ms); return EV.MONTH[z.getMonth()] + " " + z.getFullYear(); }; add("dasha", "Your period, with dates", way("dasha", null, "en") + " " + way("end", { a: HP[md][1], x: mo(d.md.end), b: HP[d.ad.lord][1], y: mo(d.ad.end) }, "en")); }
    return o;
  }
  function build(X) {
    var w = X.w, l = w.lang, k = l === "en" ? 1 : l === "bn" ? 2 : 0, ex = w.example, q = X.care === "death" ? L3(l, "आयु को लेकर मन में चिंता है", "a worry about the length of life", "আয়ু নিয়ে মনে চিন্তা আছে") : X.q, end = /[।.?!]$/.test(q) ? "" : k === 1 ? "." : "।"; X.show = q;
    var E1 = k === 1 && !!EV, own = !k || E1, HD = X.hd, dl = HD.dasha && [HD.dasha.md.lord, HD.dasha.ad.lord];   // own: this language has its own list of wordings
    X.segs = [{ k: "intro", h: L3(l, "स्वागत", "Welcome", "স্বাগত"), show: ex ? EN ? EW.exs : "समझाने के लिए बनाई गई कुंडली" : L3(l, "नमस्ते " + X.name + " जी", "Hello " + X.name, "নমস্কার " + X.name), say: ex ? way("exintro", { q: q + end }, l) : own ? way("intro", { no: w.no, n: X.name, q: q + end }, l) : "নম্বর " + w.no + "। " + X.name + ", নমস্কার, আপনাকে স্বাগত। আপনার প্রশ্ন, " + q + end },
      { k: "chart", h: L3(l, "आपकी कुंडली", "Your chart", "আপনার কুণ্ডলী"), say: !own || !HD.asc ? HD.say : (way("chart", null, l) + " " + way("fact", { l: (E1 ? J.RASHI_EN : J.RASHI)[HD.asc - 1], m: (E1 ? J.RASHI_EN : J.RASHI)[HD.moon - 1], n: (E1 ? EV.NAK : J.NAK)[HD.nak - 1] }, l) + (!dl ? "" : " " + (dl[0] === dl[1] ? E1 ? "The planet in charge of your life at present is " + HP[dl[0]][1] + ", in the long period and in the short one." : "अभी जीवन का जो दौर चल रहा है, उसे महादशा कहते हैं, और वह " + HP[dl[0]][0] + " का है।" : way("run", { a: HP[dl[0]][k], b: HP[dl[1]][k] }, l)))).trim() }];
    // the three points, each one explained in four steps: what is seen, what it means, how it looks in life, what to do
    var pts = [1, 2, 3].filter(function (n) { return X.t["SEE" + n] && X.t["MEAN" + n]; }), E = pts.length > 1 || k === 2 ? [] : k ? E1 ? extraEn(X) : [] : extra(X), put = function (n) { E.forEach(function (e) { if (e.after === n) X.segs.push(e); }); };
    put("chart"); if (l === SHOW) { var hz = pts.length ? houseOf(X.t["SEE" + pts[0]]) : 0, tk1 = hz ? once("think", { h: E1 ? EV.HOU[hz] : HOU[hz] }) : once("think0", {}); if (tk1) X.segs.push({ k: "think", h: "", say: tk1, gap: 500 }); }
    if (pts.length) {
      X.segs.push({ k: "ANSWER", h: TL.ANSWER[k], say: uniq(X.t.ANSWER) });
      pts.forEach(function (n, i) { ["SEE", "MEAN", "LIFE", "DO"].forEach(function (z, j) { var y = X.t[z + n]; if (y) X.segs.push({ k: z + n, h: PT[i][k], say: (z === "SEE" && own ? way("p" + (i + 1), null, l) + " " : "") + uniq(y), show: y, pt: { n: i + 1, step: j, note: X.t["NOTE" + n] || "", see: X.t["SEE" + n] }, gap: j === 3 ? 650 : 320 }); }); });
      if (X.t.SUM) X.segs.push({ k: "SUM", h: L3(l, "दो लाइन में", "In two lines", "দুই লাইনে"), say: (own ? way("sum", null, l) + " " : "") + uniq(X.t.SUM), show: X.t.SUM, gap: 500 });
      E.forEach(function (e) { if (e.after !== "chart") X.segs.push(e); });
    } else Object.keys(TL).forEach(function (f) { var y = fresh(X.t[f]); if (y || (f === "ANSWER" && (y = X.t[f]))) X.segs.push({ k: f, h: TL[f][k], say: y }); put(f); });
    var b = BYE[l] || BYE.hi; X.segs.push({ k: "bye", h: L3(l, "शुभकामनाएँ", "Best wishes", "শুভকামনা"), say: ex ? way("exbye", null, l) : X.t.BYE ? uniq(X.t.BYE) : own ? way("bye", { n: X.name }, l) : b[w.no % b.length].replace("{n}", X.name) }); X.segs = X.segs.filter(function (g) { return String(g.say || "").trim(); });
    voicer(X);
  }
  function houseOf(t) { var a = HN.map(function (x, i) { return new RegExp("(?:^|\\s)(?:" + x + ")\\s+(?:घर|भाव|ঘর|ভাব|house)", "i").test(t || "") ? i + 1 : 0; }).filter(Boolean); return a.length === 1 ? a[0] : 0; }
  function voicer(X) {
    var l = X.w.lang; X.voice = function (p) { X.ready = Promise.all(X.segs.map(function (s) { if (s.a) return s; if (s.job && s.p >= p) return s.job; if (s.job) { vq.forEach(function (z) { if (z.t === spell(s.say, l)) z.p = p; }); vq.sort(function (a, b) { return b.p - a.p; }); s.p = p; return s.job; } s.p = p; s.job = say(s.say, l, p).then(function (a) { s.a = a; return s; }); s.job.catch(function () { s.bad = true; }); return s.job; }).slice(0, 5)).then(function () { return X; }); return X.ready; };
  }

  // ---------- the picture
  // the new picture (live-new.js) is for the Hindi show; the old one stays as a choice
  function look() { return ls("jt_live_look") !== "old" ? "new" : ""; }
  function shown(x) { x = Object.assign({ host: host(), look: look(), tarot: TA ? 1 : 0, watch: ls("jt_live_watch") === "1" ? 1 : 0, catch: ls("jt_live_catch") === "0" ? 0 : 1, now: now && !now.example && now.no ? [now.no, first(now.name)] : null, lamps: lamps(), seen: YB && on ? YB.st.seen || 0 : 0, lamp: asks1() ? 1 : 0 }, x); var nx = LINE.filter(function (w) { return w.status === "wait" && !(now && now.id === w.id); }); scene = Object.assign({ ui: SHOW, fine: SHOWT.note.replace("{h}", host()), join: EN ? form && open ? EW.join : EW.free : form && open ? "चैट में लिखिए या" : "मुफ़्त कुंडली", shown: form && open ? LINK : "jyotishtark.in", next: nx.slice(0, 3).map(function (w) { return w.no + " " + first(w.name); }), more: nx.length > 3 ? EN ? EW.line.replace("{x}", nx.length) : "लाइन में कुल " + nx.length + " लोग" : "" }, GM && GM.strip() || {}, x); if (bc) bc.postMessage({ t: "s", s: scene }); }

  // ---------- nothing is said twice in one evening
  // every spoken sentence is remembered until the next noon; a line made from fixed parts takes the next wording, a sentence already heard is left out
  var VAR = {"intro": ["नंबर {no}। {n} जी, नमस्ते, आपका स्वागत है। आपका सवाल है, {q}",
    "अब बारी है नंबर {no} की। {n} जी, प्रणाम। आपने पूछा है, {q}",
    "{n} जी, नंबर {no} आपका है, आइए। सवाल यह है, {q}",
    "नंबर {no} पर हमारे साथ हैं {n} जी। इनके मन में बात है, {q}",
    "चलिए, नंबर {no}, {n} जी की कुंडली खोलते हैं। जानने की बात यह है, {q}",
    "{n} जी, राम राम। आपका नंबर {no} आ गया। आपने लिखा है, {q}",
    "अगला नंबर {no}, और नाम है {n}। इनका प्रश्न सुनिए, {q}",
    "नंबर {no}, {n} जी, धन्यवाद कि आपने इंतज़ार किया। आपका प्रश्न है, {q}",
    "{n} जी जुड़े हैं, नंबर {no}। बात यह पूछी है, {q}",
    "नंबर {no} की पर्ची मेरे सामने है, {n} जी के नाम की। सवाल है, {q}",
    "{n} जी, नमस्कार। नंबर {no} पर आपका सवाल आया है, {q}",
    "आगे बढ़ते हैं, नंबर {no}। {n} जी का मन इस बात में लगा है, {q}", "{n} जी, अब कान इधर दीजिए, नंबर {no} आपका ही है। आपने लिखा था, {q}", "पन्ना पलटते हैं, नंबर {no}। {n} जी का सवाल पढ़ता हूँ, {q}", "नंबर {no} पर बैठे हैं {n} जी। बड़ी सीधी बात पूछी है, {q}", "{n} जी, लाइव पर हैं न? नंबर {no} आ गया। सवाल दोहरा देता हूँ, {q}", "सब लोग {n} जी को नमस्ते कहिए, नंबर {no}। इनका सवाल है, {q}", "नंबर {no} की कुंडली सामने आ रही है। {n} जी जानना चाहते हैं, {q}", "{n} जी, आपकी बारी में देर हुई, पर अब पूरा ध्यान आप पर है। नंबर {no}, सवाल, {q}", "यह सवाल बहुतों के मन में होगा। नंबर {no}, {n} जी पूछते हैं, {q}", "नंबर {no}, {n} जी। चाय रख दीजिए और सुनिए, आपने पूछा था, {q}", "मेरी सूची में अब {n} जी हैं, नंबर {no}। लिखा है, {q}", "{n} जी, जय श्री कृष्ण। नंबर {no} के साथ आपका प्रश्न खोलते हैं, {q}", "किसकी बारी है? नंबर {no}, {n} जी की। और बात यह है, {q}"],
   "exintro": ["एक उदाहरण देखते हैं। यह किसी असली व्यक्ति की नहीं, समझाने के लिए बनाई गई कुंडली है। सवाल मान लीजिए, {q}",
    "अब सीखने के लिए एक बनाई हुई कुंडली लेते हैं, यह किसी की निजी कुंडली नहीं है। मान लीजिए कोई पूछे, {q}",
    "कुंडली कैसे पढ़ी जाती है, यह एक काल्पनिक उदाहरण से समझिए। प्रश्न रखते हैं, {q}",
    "चलिए अभ्यास के लिए एक नमूना कुंडली खोलते हैं, जन्म की जानकारी हमने ख़ुद चुनी है। सवाल यह रखते हैं, {q}",
    "ऐसा सवाल बहुत लोग पूछते हैं, इसलिए एक नमूने पर देखते हैं, असली व्यक्ति कोई नहीं। {q}",
    "एक और नमूना, सिर्फ़ समझने के लिए। सोचिए किसी ने पूछा, {q}"],
   "chart": ["आपकी कुंडली सामने है।",
    "यह रही कुंडली।",
    "कुंडली बन गई है, ध्यान से देखिए।",
    "ग्रह अपनी-अपनी जगह बैठ गए हैं।",
    "जन्म के समय का आसमान कुछ ऐसा था।",
    "कुंडली का नक़्शा खुल गया है।",
    "पहले एक नज़र पूरे चक्र पर डालते हैं।",
    "लीजिए, जन्म चक्र तैयार है।",
    "देखिए, जन्म के समय कौन सा ग्रह कहाँ था।",
    "चक्र बन चुका है, शुरू करते हैं।"],
   "lagna": ["पहले लग्न की बात।",
    "शुरुआत लग्न से करते हैं।",
    "लग्न यानी आप स्वयं, तो पहले वही।",
    "अब देखिए लग्न क्या कहता है।",
    "कुंडली की नींव लग्न है।",
    "लग्न से स्वभाव का पता चलता है।",
    "ज़रा लग्न पर रुकते हैं।",
    "सबसे पहला सुराग़ लग्न देता है।"],
   "nak": ["आपका जन्म नक्षत्र {x} है।",
    "चंद्रमा उस समय {x} नक्षत्र में था।",
    "नक्षत्र निकला {x}।",
    "अब नक्षत्र की ओर चलते हैं, वह है {x}।",
    "मन की बारीक़ बात नक्षत्र बताता है, और आपका नक्षत्र है {x}।",
    "{x}, यही आपका जन्म नक्षत्र है।",
    "एक और पहचान है आपकी, {x} नक्षत्र।",
    "जन्म {x} नक्षत्र में हुआ है।"],
   "lord": ["आपका सवाल {h} घर से जुड़ा है, और उसके स्वामी हैं {l}।",
    "यह सवाल {h} घर का है, जिसके मालिक {l} हैं।",
    "ऐसी बात {h} घर से देखी जाती है। वहाँ के स्वामी {l} हैं।",
    "इस प्रश्न की चाबी {h} घर में है, और वह {l} के हाथ में है।",
    "उत्तर {h} घर में छिपा है, और उसका भार {l} पर है।",
    "शास्त्र इस बात को {h} घर से जोड़ता है, और उसके अधिपति {l} हैं।",
    "जो आपने पूछा, उसे {h} घर में देखते हैं। स्वामी ग्रह हैं {l}।",
    "नज़र {h} घर पर रखिए, वहाँ के ज़िम्मेदार ग्रह हैं {l}।"],
   "sit": ["उसी सवाल के घर में एक और बात देखिए।",
    "उस घर में कौन बैठा है, यह भी देखते हैं।",
    "सवाल वाले घर में एक मेहमान भी है।",
    "वहीं एक ग्रह और दिख रहा है।",
    "अब उस घर के भीतर झाँकते हैं।",
    "उत्तर को एक और ग्रह छू रहा है।"],
   "md": ["अब महादशा के स्वामी को देखते हैं।",
    "जिस ग्रह का समय चल रहा है, वह कहाँ है, यह देखिए।",
    "इस दौर को चलाने वाला ग्रह ढूँढ़ते हैं।",
    "समय की बागडोर जिसके हाथ में है, उस पर आते हैं।",
    "दशा का फल उसके स्वामी की जगह से समझते हैं।",
    "अभी जिस ग्रह की चल रही है, ज़रा उससे मिलिए।"],
   "moon": ["मन के स्वामी को भी देखते हैं।",
    "अब चंद्रमा, यानी मन।",
    "भीतर की बात चंद्रमा से।",
    "मन किस ओर जाता है, यह चंद्र बताते हैं।",
    "भावनाओं का ग्रह भी देख लेते हैं।",
    "मन का हाल भी सुन लीजिए।"],
   "house": ["यह घर है, {a}।",
    "इस घर से देखते हैं, {a}।",
    "यहाँ की बात होती है, {a}।",
    "इसका विषय है, {a}।",
    "यह जगह जुड़ी है इनसे, {a}।",
    "यहाँ से झलकता है, {a}।"],
   "rule": ["शास्त्र का सामान्य फल यह है।",
    "पुरानी परंपरा इसका अर्थ यह बताती है।",
    "इसका आम मतलब समझिए।",
    "ऐसी स्थिति के बारे में कहा गया है।",
    "सीधे शब्दों में।",
    "इससे मोटे तौर पर यह दिखता है।",
    "अनुभव में इसका रूप ऐसा होता है।",
    "इसका असर ऐसा माना जाता है।"],
   "dasha": ["अब समय की घड़ी देखते हैं।",
    "तारीख़ों पर आते हैं।",
    "अब सवाल कब का।",
    "समय का हिसाब लगाते हैं।",
    "दशा का पन्ना खोलते हैं।",
    "अब बात कैलेंडर की।",
    "कौन सा दौर कब तक है, यह देखिए।",
    "समय का चक्र क्या कहता है, सुनिए।"],
   "gochar": ["आज आसमान में शनि आपकी चंद्र राशि से {a} घर में चल रहे हैं।",
    "इस समय शनि, आपकी राशि से गिनें तो, {a} घर में हैं।",
    "अभी के आसमान की बात करें, तो शनि आपकी राशि से {a} स्थान पर हैं।",
    "चलते हुए ग्रहों में शनि आपकी चंद्र राशि से {a} घर से गुज़र रहे हैं।",
    "गोचर में शनि का पड़ाव आपकी राशि से {a} घर है।",
    "शनि इन दिनों आपकी राशि से {a} घर में ठहरे हैं।"],
   "bye": ["{n} जी, ईश्वर आपका भला करे।",
    "{n} जी, हिम्मत बनाए रखिए, और नतीजा हमें बताइएगा।",
    "{n} जी, हमारी शुभकामनाएँ आपके साथ हैं।",
    "{n} जी, धन्यवाद, फिर मिलेंगे।",
    "{n} जी, मन लगाकर चलते रहिए।",
    "तो {n} जी, आज के लिए इतना ही।",
    "{n} जी, घर में सबको प्रणाम कहिए।",
    "{n} जी, छोटे क़दम भी आगे ही ले जाते हैं।",
    "{n} जी, आपका दिन अच्छा बीते।",
    "{n} जी, यह बात लिखकर रख लीजिए।",
    "{n} जी, भरोसा अपने काम पर रखिए।",
    "{n} जी, आपकी मेहनत रंग लाए।"],
   "exbye": ["ऐसे ही आपकी कुंडली भी देखी जा सकती है, बिल्कुल मुफ़्त।",
    "तो देखा, एक-एक घर जोड़कर उत्तर बनता है।",
    "यही तरीक़ा हम असली कुंडली पर भी अपनाते हैं।",
    "नमूना यहीं तक, असली मज़ा अपनी कुंडली में है।",
    "उम्मीद है पढ़ने का तरीक़ा थोड़ा समझ आया।",
    "इसी क्रम से आप अपनी कुंडली भी समझ सकते हैं।"],
   "rashi": ["कल का राशिफल सुनिए।",
    "अब आगे की राशियाँ।",
    "राशिफल की अगली कड़ी।",
    "और अब बची हुई राशियाँ।"],
   "kahani": ["एक कहानी सुनिए।",
    "अब थोड़ा रुककर एक कथा।",
    "पुरानी बात है, ध्यान से सुनिए।",
    "बच्चों को भी बुला लीजिए, कहानी है।"],
   "katha": ["अब सुनिए,",
    "कथा का समय है।",
    "मन शांत कीजिए।",
    "आज की कथा है,"],
   "fact": ["लग्न यानी आप ख़ुद, और वह {l} है। राशि यानी आपका मन, वह है {m}, नक्षत्र {n}।", "कुंडली में सबसे पहले दो चीज़ें देखते हैं। एक लग्न, जो शरीर और स्वभाव है, यहाँ {l}। दूसरी राशि, जो मन है, यहाँ {m}, {n} नक्षत्र।", "जन्म के समय पूर्व में {l} राशि उग रही थी, वही लग्न है, यानी आपका बाहर का रूप। चाँद {m} राशि के {n} नक्षत्र में था, यानी आपका भीतर का मन।", "{l} लग्न है, इससे स्वभाव समझते हैं। {m} राशि है, इससे मन समझते हैं। जन्म नक्षत्र {n} है।", "मन को {m} राशि चलाती है, नक्षत्र {n}। और दुनिया आपको जैसा देखती है, वह {l} लग्न से आता है।", "लोग राशि पूछते हैं, वह {m} है, {n} नक्षत्र के साथ। पर सवाल का जवाब लग्न से निकलता है, और वह {l} है।", "बाहर से आप {l} जैसे दिखते हैं, क्योंकि वही लग्न है। भीतर से {m} जैसे, क्योंकि चाँद वहीं था, {n} नक्षत्र में।", "जन्म का तारा {n} है, राशि {m}। और जिस राशि से घर गिने जाते हैं, वह {l} है, यानी लग्न।", "{l} लग्न समझिए घर का दरवाज़ा। {m} राशि समझिए घर का आँगन, जहाँ मन बैठता है, {n} की छाँव में।", "आपकी गाड़ी {l} है, यानी लग्न। उसे चलाने वाला मन {m} राशि का है, नक्षत्र {n}।", "पहला घर {l} से शुरू होता है, सारी गिनती वहीं से चलेगी। मन की राशि {m} है और तारा {n}।", "दो नाम याद रखिए, {l} और {m}। पहला आपका लग्न, दूसरा आपकी राशि। नक्षत्र {n} है।"],
   "run": ["अभी जीवन का बड़ा दौर, जिसे महादशा कहते हैं, {a} का है। उसके भीतर छोटा दौर {b} का चल रहा है।", "समय की बात करें तो {a} की महादशा है, यानी कई साल का बड़ा मौसम। उसमें {b} की अंतर्दशा है, यानी इन महीनों की हवा।", "इस समय कहानी {a} की चल रही है, और इसमें अभी का अध्याय {b} का है। ज्योतिष इसे महादशा और अंतर्दशा कहता है।", "{a} की महादशा में {b} की अंतर्दशा है। बड़ा दौर रास्ता दिखाता है, छोटा दौर बताता है कि अभी क्या होगा।", "घड़ी की तरह सोचिए। बड़ा काँटा {a} है, जो बरसों चलता है, और छोटा काँटा {b}, जो अभी घूम रहा है।", "महादशा यानी जिस ग्रह का समय चल रहा है, वह {a} है। साथ में {b} अपनी अंतर्दशा चला रहे हैं।", "इन बरसों की बागडोर {a} के हाथ में है, और इन महीनों की {b} के हाथ में।", "आप {a} के देश से गुज़र रहे हैं, और अभी जिस शहर में रुके हैं, वह {b} का है।", "जीवन की किताब में अभी {a} वाला खंड खुला है, और उसमें {b} वाला पाठ।", "बड़े मंच पर {a} हैं, और रोशनी इस समय {b} पर है। इसी को दशा कहते हैं।", "दशा के कैलेंडर में साल {a} का चल रहा है, और महीना {b} का।", "{a} ने इस दौर का विषय चुना है, और उस पर अभी {b} बोल रहे हैं।"],
   "p1": ["अब कारण समझते हैं।", "ऐसा क्यों, यह देखिए।", "पहली बात ध्यान से सुनिए।", "सबसे पहले वह, जो आपका साथ दे रहा है।", "चलिए, एक-एक करके समझते हैं।", "यह जवाब कहाँ से आया, देखते हैं।", "कुंडली में जो अच्छा है, पहले वही।", "अब नक़्शे पर आइए।"],
   "p2": ["अब दूसरी बात, जो रोक रही है।", "एक रुकावट भी है, उसे भी समझिए।", "अब वह बात, जिससे देर होती है।", "तस्वीर का दूसरा पहलू भी देखिए।", "अड़चन कहाँ है, यह भी जान लीजिए।", "अब थोड़ा सँभलने वाली बात।", "जो धीमा कर रहा है, वह यह है।", "इसके साथ एक और ग्रह बोल रहा है।"],
   "p3": ["तीसरी बात, अभी का समय।", "अब देखते हैं कि समय क्या कह रहा है।", "आख़िरी बात समय की है।", "अब सवाल यह कि अभी क्या चल रहा है।", "और अब, इन दिनों का हाल।", "समय को भी साथ रखकर देखिए।", "तीसरा सुराग़ दशा से मिलता है।", "अभी के मौसम की बात कर लेते हैं।"],
   "sum": ["पूरी बात दो लाइन में।", "घर पर बताना हो तो इतना कहिए।", "बस इतना याद रखिए।", "सब कुछ जोड़कर देखें तो।", "निचोड़ यह है।", "एक साँस में कहूँ तो।", "अगर एक ही बात ले जानी हो तो यह।", "छोटे में समझिए।"],
   "next": ["अगली बारी {c} की अंतर्दशा की है।", "उसके बाद {c} का समय आएगा।", "फिर कमान {c} के पास जाएगी।", "आगे {c} की अंतर्दशा लगेगी।", "इसके पीछे-पीछे {c} का दौर है।", "तब {c} की अंतर्दशा दस्तक देगी।"],
   "place": ["{p} {g} घर में बैठे हैं।", "कुंडली में {p} की जगह है {g} घर।", "{p} आपको {g} घर में मिलेंगे।", "देखिए, {p} {g} घर में हैं।", "{g} घर में {p} विराजमान हैं।", "{p} ने {g} घर में डेरा डाला है।", "यहाँ {p}, {g} घर में दिख रहे हैं।"],
   "jup": ["गुरु की बात करें, तो वे {b} घर में हैं।", "और गुरु {b} घर से गुज़र रहे हैं।", "वहीं गुरु का पड़ाव {b} घर है।", "गुरु इस समय {b} स्थान पर हैं।", "उधर गुरु {b} घर में चल रहे हैं।"],
   "end": ["{a} की महादशा {x} तक है। इसके अंदर {b} की अंतर्दशा {y} तक चलेगी।", "{x} तक {a} का बड़ा दौर है, और उसमें {b} का हिस्सा {y} तक।", "{b} का यह छोटा दौर {y} में पूरा होगा, जबकि {a} का बड़ा दौर {x} तक जाएगा।", "{y} तक {b} की अंतर्दशा रहेगी। बड़ी दशा {a} की है, जो {x} में बदलेगी।", "कैलेंडर में दो निशान लगाइए, {y}, जब {b} की अंतर्दशा पूरी होगी, और {x}, जब {a} की महादशा।"],
   "inv": ["अपनी कुंडली भी यहीं दिखाइए। लाइव चैट में अपना नाम, जन्म की तारीख़, समय, शहर और एक सवाल लिख दीजिए। चैट सबको दिखती है, इसलिए जो अपनी जानकारी निजी रखना चाहें, वे ज्योतिष तर्क डॉट इन, स्लैश लाइव पर भरें।",
    "जो अभी-अभी जुड़े हैं, उन्हें नमस्कार। यहाँ कुंडली देखकर कारण के साथ उत्तर मिलता है। सवाल पूछना आसान है, जन्म की जानकारी चैट में लिख दीजिए, नंबर लग जाएगा।",
    "किसी को चैट में जन्म तारीख़ लिखने में झिझक हो, तो कोई बात नहीं। स्क्रीन पर ऊपर जो पता है, वहाँ फ़ॉर्म भर दीजिए। वहाँ की तारीख़ और समय किसी दर्शक को नहीं दिखते।",
    "नौकरी, शादी, पढ़ाई या घर, कोई भी एक बात चैट में लिखिए। साथ में तारीख़, समय और शहर ज़रूर हो, तभी कुंडली बन पाएगी।",
    "लाइव पसंद आ रहा हो तो किसी ऐसे दोस्त को भेजिए जिसके मन में कोई उलझन है। उसका भी नंबर लग सकता है।",
    "एक तरीक़ा बता दूँ। चैट में ऐसे लिखिए, नाम, फिर बारह मई अट्ठानवे, सुबह साढ़े दस, कानपुर, और फिर अपना सवाल। बस, इतना काफ़ी है।",
    "जन्म का समय याद नहीं? फिर भी लिखिए, चंद्र राशि से बहुत कुछ देखा जा सकता है।",
    "चैनल को सब्सक्राइब कर लीजिए, हम यहीं मिलते रहते हैं। और आपका सवाल आज रह गया, तो अगले लाइव में सबसे पहले आएगा।",
    "आपकी जानकारी आपकी अपनी है। चैट में लिखना ज़रूरी नहीं, वेबसाइट वाला फ़ॉर्म भी उतना ही मुफ़्त है, और वहाँ आपका नंबर और इंतज़ार, दोनों दिखते हैं।",
    "घर में माँ, पिताजी या भाई-बहन साथ बैठे हैं? उनसे पूछकर उनका सवाल भी भेज दीजिए।",
    "चैट में किसी दूसरे की जन्म जानकारी उसकी अनुमति के बिना मत लिखिए। अपने लिए पूछिए, खुलकर पूछिए।",
    "कोई सवाल छोटा नहीं होता। जो बात मन को चैन नहीं दे रही, वही लिख दीजिए।",
    "दुबई, नेपाल, कनाडा, जहाँ से भी देख रहे हैं, चैट में शहर का नाम लिखिए। अच्छा लगता है जानकर कि कौन-कौन साथ है।",
    "लाइन लंबी हो तो भी घबराइए मत। तब तक कहानियाँ और राशिफल चलते रहेंगे, और बारी आने पर आपका नाम पुकारा जाएगा।"]};
  var eve = function () { return new Date(Date.now() - 432e5).toDateString(); }, MEM = (function () { try { var m = JSON.parse(ls("jt_lv_said" + KY)); if (m && m.d === eve()) return m; } catch (e) { /* a new evening */ } return { d: eve(), s: {}, u: {}, up: [] }; })(), memT = 0;
  function remember() { if (memT) return; memT = 1; later(function () { memT = 0; ls("jt_lv_said" + KY, JSON.stringify(MEM)); }, 1500); }
  function bone(x) { return String(x).replace(/[^\u0900-\u09FFA-Za-z0-9]+/g, "").toLowerCase(); }
  function fresh(t) { return (String(t || "").match(/[\u0900-\u09FF]/.test(t) ? /[^।?!]+[।?!]?/g : /(?:[^.?!]|\.(?=\d))+[.?!]?/g) || []).filter(function (y) { var k = bone(y); if (k.length < 14) return !!k; var h = 0; for (var i = 0; i < k.length; i++) h = (h * 31 + k.charCodeAt(i)) | 0; if (MEM.s[h]) return false; MEM.s[h] = 1; remember(); return true; }).join(" ").replace(/\s+/g, " ").trim(); }
  function uniq(t) { var f = fresh(t); return f || t; }
  // the next wording not used tonight; when all are used: small linking words are left out, the needed ones start again
  function way(k, x, l) {
    var e = EV && (l ? l === "en" : EN), a = e ? EV.V[k] : VAR[k]; k = (e ? "e_" : "") + k; var i = Number(ls("jt_lw_" + k)) || 0, n = 0; while (n < a.length && MEM.u["w" + k + (i + n) % a.length]) n++;
    if (n === a.length && /^(e_)?(rule|sit|md|moon|house|dasha|chart|lagna|nak|rashi|kahani|katha|p1|p2|p3|sum|bye|exbye)$/.test(k)) return ""; if (n === a.length) n = 0;
    i = (i + n) % a.length; ls("jt_lw_" + k, String((i + 1) % a.length)); MEM.u["w" + k + i] = 1; remember();
    return a[i].replace(/\{(\w+)\}/g, function (m, z) { return x && x[z] != null ? x[z] : ""; });
  }

  // ---------- when nobody is waiting
  var fi = 0, D = null;
  function day() {   // tomorrow's panchang: the show is at night
    if (D && D.at === new Date().toDateString()) return D; var T = window.JTP, X = window.JTReelText, t = T.todayIn("Asia/Kolkata"), z = new Date(Date.UTC(t[0], t[1] - 1, t[2] + 1)), a = [z.getUTCFullYear(), z.getUTCMonth() + 1, z.getUTCDate()], r = T.day(a[0], a[1], a[2], { hi: "लखनऊ", lat: 26.8467, lng: 80.9462, tz: "Asia/Kolkata" }), I = X.dayInfo(a, r.raw.sunrise, r.nakshatraIndex);
    D = { at: new Date().toDateString(), r: r, p: r.p, I: I, a: a, rows: J.RASHI.map(function (n, i) { var mh = (r.moonSignIndex - i + 12) % 12 + 1; return { n: n, why: "कल चाँद आपकी राशि से " + HOU[mh] + " घर में रहेगा। यह घर है, " + ABOUT[mh] + ", इसलिए ध्यान वहीं जाएगा।", say: X.row(i, (r.moonSignIndex - i + 12) % 12 + 1, I, ["", "", "", ""], ["", "", "", "", "", ""], null).say.replace(/आज/g, "कल") }; }) }; return D;
  }
  var EX = [["1996-08-14", "07:20", 26.45, 80.33, "Kanpur", "नौकरी में तरक़्क़ी कब मिलेगी?", "male"], ["1999-02-03", "21:45", 25.59, 85.14, "Patna", "मेरी शादी कब तक होगी?", "female"], ["1991-11-22", "13:10", 28.61, 77.21, "Delhi", "अपना काम शुरू करूँ या नौकरी करता रहूँ?", "male"], ["2001-05-09", "04:35", 26.91, 75.79, "Jaipur", "सरकारी नौकरी की तैयारी करूँ या नहीं?", "male"], ["1988-07-30", "18:05", 25.32, 82.97, "Varanasi", "अपना घर कब बनेगा?", "male"], ["1994-12-17", "10:50", 23.26, 77.41, "Bhopal", "पैसा टिकता क्यों नहीं?", "male"], ["1997-10-02", "06:15", 22.57, 88.36, "Kolkata", "लव मैरिज होगी या घर वालों की पसंद से?", "female"], ["1993-04-25", "15:40", 19.08, 72.88, "Mumbai", "विदेश जाने का योग है क्या?", "male"], ["2002-01-18", "23:05", 30.73, 76.78, "Chandigarh", "कौन सा करियर मेरे लिए ठीक रहेगा?", "female"], ["1985-09-07", "09:25", 21.15, 79.09, "Nagpur", "नौकरी बदलूँ या यहीं रहूँ?", "male"], ["1998-06-11", "12:30", 23.02, 72.57, "Ahmedabad", "दुकान खोलना कैसा रहेगा?", "male"], ["1990-03-29", "02:10", 17.39, 78.49, "Hyderabad", "क़र्ज़ का बोझ कब कम होगा?", "male"], ["2000-08-21", "17:55", 27.18, 78.01, "Agra", "पढ़ाई में मन क्यों नहीं लगता?", "female"], ["1992-01-06", "08:45", 31.63, 74.87, "Amritsar", "गाड़ी या ज़मीन, पहले क्या लूँ?", "male"], ["1995-05-16", "20:20", 20.3, 85.82, "Bhubaneswar", "पुराना रिश्ता वापस जुड़ेगा क्या?", "female"], ["1987-12-01", "05:50", 12.97, 77.59, "Bengaluru", "साझेदारी में काम करूँ या अकेले?", "male"]];
  if (EN) EX = EV.EX;
  function exam() { if (TA) { var j = Number(ls("jt_live_ex" + KY) || 0) % EX.length; return { id: "ex" + j + new Date().toDateString(), no: 0, name: "", lang: "en", example: true, status: "wait", d: { t: "tarot", q: EX[j] } }; } var i = Number(ls("jt_live_ex" + KY) || 0) % EX.length, e = EX[i]; return { id: "ex" + i + new Date().toDateString(), no: 0, name: "", lang: SHOW, example: true, status: "wait", d: { dob: e[0], time: e[1], lat: e[2], lng: e[3], place: e[4], q: e[5], gender: e[6], married: false } }; }
  // The programme that runs whenever no kundali is ready. A unit has pieces ("c"); the voice of the next pieces is always made ahead (keep), so it never falls silent.
  var PLAN = ["rashi", "kahani", "gyan", "invite", "example", "rashi", "nak", "katha", "panch", "jodi", "rashi", "invite", "gyan", "example", "rashi27", "kahani", "rashi", "jodi", "invite", "nak", "gyan", "katha"], PL = [], pi = 0, cnt = {};
  if (EN) PLAN = ["rashi", "kahani", "gyan", "invite", "example", "rashi", "nak", "katha", "sky", "gyan", "rashi", "invite", "example", "rashi27", "kahani", "rashi", "nak", "invite", "gyan", "example"];
  if (TA) PLAN = EV.PLAN;
  // ---------- talk with the chat, promotion and God's names (live-talk.js): short pieces with a clock of their own, so they also come when many people are waiting
  var SHOWT = window.JTLiveTalk[TA ? "tarot" : SHOW], EX2 = {}, exAt = {}, TQ = [], TJ = null, TR = [], GR0 = {}, HS = {}, RD = {}, LQ = null, GAP = { jaap: 330000, promo: 480000, sub: 480000, puchh: 230000 }, FUN = window.JTLiveFun ? window.JTLiveFun[EN ? "en" : "hi"] : null, afterP = 0; if (FUN) SHOWT = Object.assign({}, SHOWT, { sub: FUN.sub, promo: SHOWT.promo.filter(function (z) { return !/subscribe|सब्सक्राइब/i.test(z[0]); }) });
  // what the chat writes decides what comes next (live-suno.js)
  var SN = window.JTLiveSuno({ lang: SHOW, tarot: TA, items: function () { return LIB && LIB.items || []; }, used: function (id) { return !!MEM.u[id] || PL.some(function (z) { return z.id === id; }); }, sign: function (i) { return (EN ? J.RASHI_EN : J.RASHI)[i]; } }); SHOWT = Object.assign({}, SHOWT, { puchh: window.JTLiveSuno.puchh[TA ? "tarot" : SHOW] });
  var KIN = ["jaap", "promo", "sub", "puchh"];
  function pickT(k) {
    var a = SHOWT[k]; if (k === "jaap") { var d = new Date(Date.now() + 198e5).getUTCDay(); a = (SHOWT.jaap[d] || []).concat(SHOWT.jaap.x); }
    for (var i = 0, n = Number(ls("jt_lv_" + k + KY)) || 0; i < a.length; i++) { var j = k === "jaap" && SHOWT.jaap[0] ? (i ? 1 + (n + i - 1) % (a.length - 1) : 0) : (n + i) % a.length, id = k + a[j][0]; if (!MEM.u[id]) { MEM.u[id] = 1; remember(); ls("jt_lv_" + k + KY, String(n + 1)); return a[j]; } }
    return null;
  }
  // one of each kind is always ready with its voice; the first one can also fill a gap when the voice service is slow
  function stockT() { KIN.forEach(function (k) { var c = EX2[k]; if (c === 0 || (c && !c.bad)) return; var it = pickT(k); if (!it) { EX2[k] = 0; return; } c = EX2[k] = { h: "", q: it[0], say: it[1], keep: true }; voiced(c, 6); }); KIN.forEach(function (k) { if (EX2[k] && !EX2[k].a) voiced(EX2[k], 6); }); }
  function extraT(any) {
    var t = Date.now(), k = KIN.filter(function (z) { var w = t - (exAt[z] || (z === "promo" ? t0 - GAP.promo + 390000 : z === "sub" ? t0 - GAP.sub + 210000 : z === "puchh" ? t0 - GAP.puchh + 100000 : 0)); if (z === "puchh" && (!asks1() || TQ.length || TR.length || PL.some(function (u) { return u.asked; }))) return false; return EX2[z] && EX2[z].a && (any && (z !== "sub" || w > 200000) || w > GAP[z] || (z === "sub" && t - afterP < 20000 && w > 270000)); }).sort(function (a, b) { return (exAt[a] || 0) - (exAt[b] || 0); })[0]; if (!k) return null;
    var c = EX2[k]; EX2[k] = null; exAt[k] = t; if (PL[0] && PL[0].i) PL[0].broken = true;
    if (k === "puchh" || k === "jaap") LQ = { q: c.say, at: t }; if (k === "puchh") { if (YB) YB.post(c.q + (EN ? " Write it here." : " यहाँ लिखिए।")); return seg({ k: "chat", h: "", say: c.say, a: c.a, gap: 900 }, { kind: "chat", who: EN ? "Your turn, write in the chat" : "अब आप बोलिए, चैट में लिखिए", q: c.q }); }
    if (k === "sub") return subNow(c); return seg({ k: k, h: "", say: c.say, a: c.a, gap: k === "jaap" ? 900 : 200 }, { kind: k, who: k === "promo" ? "jyotishtark.in" : EN ? "Write it in the chat" : "चैट में लिखिए", q: c.q });
  }
  // asking to subscribe, with the real number of the channel and a goal, never an invented one
  function subNow(c) { var n = YB && YB.st.subs || 0, s0 = YB && YB.st.subs0 || 0, g = n ? [10, 25, 50, 75, 100, 150, 200, 300, 400, 500, 750, 1000, 1500, 2000, 3000, 5000, 7500, 10000, 25000, 50000, 100000].filter(function (z) { return z > n; })[0] : 0, W = FUN.subw, d = n - s0; bell(0.8); return seg({ k: "sub", h: d > 0 && s0 ? W.plus.replace("{d}", d) : "", say: c.say, a: c.a, gap: 900 }, { kind: "game", sub: W.btn, who: W.who, q: c.q, bars: g ? [{ t: W.t, n: n + " / " + g, w: n / g }] : [] }); }
  // somebody wrote in the chat: heard here (live-yt.js tells what it was), answered aloud with the name at the next pause
  function heard(e) {
    if (!on || ending || ls("jt_live_talk") === "0") return; var n = e.name ? clean(e.name) : ""; if (!n || n.length < 2 || n !== String(e.name).trim() || n === "मित्र" || n === "friend") n = EN ? "friend" : "मित्र"; n = n.split(" ").slice(0, 2).join(" ").replace(/^[a-z]/, function (c) { return c.toUpperCase(); });
    var w = e.who, l1 = GR0[w] = GR0[w] || {}, now0 = Date.now(), txt = clean(e.t || "").replace(/\d[\d\/:.\s-]{3,}\d/g, " ").trim().slice(0, 200); if ((l1.c || 0) > 40 || (e.k === "talk" && !txt)) return; if (l1[e.k] && e.k !== "talk" && now0 - l1[e.k] < 90000) return; l1[e.k] = now0; l1.c = (l1.c || 0) + 1;
    // two messages of one person that were not answered yet become one; nobody is passed over because he wrote a moment ago
    var pre = TQ.filter(function (z) { return z.who === w && z.k === "talk"; })[0]; if (e.k === "talk" && pre) { pre.t = (pre.t + ". " + txt).slice(-260); return talk(); }
    TQ.push({ who: w, n: n, k: e.k, t: txt, no: e.no, a: e.ahead, m: e.m, hq: e.hq, b: BK[w] || 0, at: now0, nb: e.k === "talk" ? Math.max(now0 + 1200, (l1.s || 0) + 20000) : 0 }); BK[w] = 0; if (TQ.length > 14) TQ.splice(0, TQ.length - 14); talk();
  }
  // tomorrow for one sign, from the calculation of the day
  function signFact(i) { if (!EN) { var r = day().rows[i]; return r.n + " राशि। " + r.why + " " + r.say; } var h = (day().r.moonSignIndex - i + 12) % 12 + 1, D1 = EV.D[h], dn = Math.floor(Date.now() / 864e5); return J.RASHI_EN[i] + ". " + EV.WHY[(i + dn) % EV.WHY.length].replace("{h}", EV.HOU[h]).replace("{c}", h).replace("{a}", EV.ABOUT[h]) + " " + D1[0][(dn + i) % 4] + " " + D1[1][(dn * 3 + i) % 4]; }
  // a subject from the chat goes to the front of the programme, with the name of the one who asked
  function front(u, n) {
    if (PL.some(function (z) { return z.id === u.id; }) || MEM.u[u.id] || PL.filter(function (z) { return z.asked; }).length > 2) return; u.i = 0; u.asked = 1; u.who = n === "मित्र" || n === "friend" || !n ? EN ? "From the chat" : "चैट से आई बात" : EN ? n + " asked" : n + " जी ने पूछा";
    var at = 0; PL.forEach(function (z, i) { if (z.asked && !z.i) at = i + 1; }); if (!at && PL[0] && PL[0].i) { if (PL[0].asked || (TA && PL[0].kind === "tarot")) at = 1; else PL[0].broken = true; } PL.splice(at, 0, u); u.c.slice(0, 2).forEach(function (c) { voiced(c, 24); });
  }
  function follow(sp, n, t) {
    if (!sp) return; if (sp.it) { var it = sp.it, st1 = /^(kahani|katha)$/.test(it.k); return front({ kind: it.k, id: it.k + it.t, q: it.t, c: it.c.map(function (y, i) { return { m: st1 && !EN ? "live_katha" : undefined, h: it.c.length > 1 ? i === it.c.length - 1 && st1 ? EN ? EW.lesson : "कथा की सीख" : EN ? EW.part.replace("{i}", i + 1).replace("{n}", it.c.length) : "भाग " + (i + 1) + " / " + it.c.length : "", say: (i || it.k === "nak" ? "" : it.t + (EN ? /\?$/.test(it.t) ? " " : ". " : /क्यों|कैसे/.test(it.t) && st1 ? "? " : "। ")) + y, show: y, keep: true }; }) }, n); }
    if (!sp.t || MEM.u["tell" + sp.t]) return; MEM.u["tell" + sp.t] = 1; remember(); var sk = TA ? null : sky(), S1 = EN ? J.RASHI_EN : J.RASHI, z = function (g) { return typeof g === "number" ? S1[(g + 11) % 12] : g; };
    api("ytbot", { op: "tell", ch: SHOW, show: TA ? "tarot" : "kundali", lang: SHOW, host: host(), topic: sp.t, n: n, t: String(t || "").slice(0, 200), sky: sk ? "Saturn in " + z(sk.Saturn) + ", Jupiter in " + z(sk.Jupiter) + " (sidereal, today)" : "" }).then(function (r) {
      if (!on || !r.c || !r.c.length) return; delete MEM.u["tell" + sp.t]; front({ kind: "gyan", id: "tell" + sp.t, q: sp.t, c: r.c.map(function (y, i) { return { h: r.c.length > 1 ? EN ? EW.part.replace("{i}", i + 1).replace("{n}", r.c.length) : "भाग " + (i + 1) + " / " + r.c.length : "", say: y }; }) }, n);
    }).catch(function () { /* the programme goes on */ });
  }
  // ---------- people: a lamp for everybody who writes, and who has been here before.
  // Kept in this browser only: the channel, the first name and the day of the last visit, for 30 days; never the birth details or the question
  var PPL = (function () { var o = {}; try { o = JSON.parse(ls("jt_lv_ppl" + KY)) || {}; } catch (e) { /* new */ } Object.keys(o).forEach(function (w) { if (Date.now() - o[w].at > 2592e6) delete o[w]; }); return o; })(), BK = {}, pplT = 0;
  function host() { return SHOWT.host(voice()); }
  function asks1() { return !!YB && on && !ending && /^(live|ready|nolive)$/.test(YB.st.state); }
  function lamps() { var L = MEM.lm || []; return { n: L.length, a: L.slice(-14).map(function (z) { return [z.i, z.n, z.c]; }) }; }
  // the name of one planet alone in the chat: it falls in the game under the show
  function grah(t) { if (EN) { if (!look() || ls("jt_live_catch") === "0") return ""; t = String(t || ""); if (!TA) return window.JTBirthday(t); var y = /^\s*([abc])(?: please)?[\s!.]*$/i.exec(t); return y ? y[1].toUpperCase() : /^\s*(?:(?:my|one|a|pull|draw|give me(?: a| my)?) )?card(?: please| for me| pls)?[\s!.]*$/i.test(t) ? "card" : ""; } if (!look() || ls("jt_live_catch") === "0") return ""; return String(window.JTRamBox(t) || ""); }
  // Ram Shalaka: the verse is also read out, each verse once in an evening and not more than one in a minute and a half
  function ramSay(e, box) { var r = window.JTRamVerse(box), M = MEM.rv = MEM.rv || {}; if (M[r.i] || Date.now() - (ramSay.t || 0) < 90000) return; M[r.i] = 1; ramSay.t = Date.now(); heard({ who: e.who, name: e.name, k: "ram", t: r.a + ", " + r.b + "। इसका संकेत यह है। " + r.h + "। " + r.d + "।" }); }
  function lit(e) {   // every message of the chat comes by here (live-yt.js)
    var n = clean(e.name || ""); if (n !== String(e.name || "").trim() || n === "मित्र" || n === "friend" || n.length < 2) n = ""; n = n.split(" ")[0].slice(0, 12).replace(/^[a-z]/, function (c) { return c.toUpperCase(); });
    var L = MEM.lm = MEM.lm || [], z = L.filter(function (y) { return y.w === e.who; })[0], k = "more"; if (z) { z.c++; if (n) z.n = n; } else {
      k = "new"; z = { w: e.who, i: L.length + 1, n: n, c: 1 }; L.push(z); var o = PPL[e.who]; if (o && n && o.d !== MEM.d) { BK[e.who] = o.c > 1 ? 2 : 1; k = "back"; } PPL[e.who] = { n: n, d: MEM.d, at: Date.now(), c: (o ? o.c : 0) + (o && o.d === MEM.d ? 0 : 1) }; if (!pplT) { pplT = 1; later(function () { pplT = 0; ls("jt_lv_ppl" + KY, JSON.stringify(PPL)); }, 3000); }
    }
    var gp = grah(e.t); if (!EN && gp) ramSay(e, Number(gp)); remember(); if (scene) scene.lamps = lamps(); if (bc) bc.postMessage({ t: "l", k: k, i: z.i, n: z.n, p: gp, heart: /[🙏❤🌸🌺🌹💐🪔💛🧡]|जय|jai |राधे|radhe|thank|धन्यवाद|love/iu.test(e.t || "") ? 1 : 0, lamps: lamps() });
  }
  // the next wording that was not used tonight, or nothing
  function once(k, x) { var a = SHOWT[k] || [], n = Number(ls("jt_lo_" + k + KY)) || 0; for (var i = 0; i < a.length; i++) { var j = (n + i) % a.length, id = "o" + k + j; if (MEM.u[id]) continue; MEM.u[id] = 1; remember(); ls("jt_lo_" + k + KY, String(j + 1)); return a[j].replace(/\{(\w)\}/g, function (m, z) { return x[z] == null ? "" : x[z]; }); } return ""; }
  function wayT(k, x) { var a = SHOWT[k], n = Number(ls("jt_lt_" + k + KY)) || 0; ls("jt_lt_" + k + KY, String((n + 1) % a.length)); return a[n % a.length].replace(/\{(\w)\}/g, function (m, z) { return x[z] == null ? "" : x[z]; }); }
  function talk() {
    if (TJ || TR.length > 2 || !TQ.length || !on) return; var t1 = Date.now(), f = TQ.filter(function (z) { return !z.nb || z.nb <= t1; })[0], set1, L = window.JTLiveTalk; if (!f) { if (!talk.w) { talk.w = 1; later(function () { talk.w = 0; talk(); }, 1500); } return; }
    var sp = /^(talk|want)$/.test(f.k) && !f.hq ? SN.find(f.t, f.k) : null, pl0 = f.k === "talk" && !sp && L.plain(f.t), same = function (z) { return z.k === "talk" && !z.b && (!z.nb || z.nb <= t1) && !!L.plain(z.t) === !!pl0; };
    if (f.k === "talk" && !f.b && !sp) { set1 = TQ.filter(function (z) { return z === f || (same(z) && !SN.find(z.t, "talk")); }).slice(0, 4); if (pl0) { var g = L.greet(f.t); set1 = set1.filter(function (z) { return L.greet(z.t) === g; }); } } else set1 = [f];
    TQ = TQ.filter(function (z) { return set1.indexOf(z) < 0; }); var ns = set1.map(function (z) { return z.n + (EN || z.n === "मित्र" ? "" : " जी"); }).filter(function (z, i, a) { return a.indexOf(z) === i; }), nm = ns.length > 1 ? ns.slice(0, -1).join(", ") + SHOWT.and + ns[ns.length - 1] : ns[0];
    var fact = sp && sp.rashi != null ? signFact(sp.rashi) : "", ttl = sp && (sp.it ? sp.it.t : sp.t) || "";
    var own = function () { return f.k === "ram" ? wayT("ram", { n: nm, s: f.t }) : f.k === "num" ? wayT("num", { n: f.n, k: f.no, a: f.a === 1 ? wayT("one", {}) : f.a ? wayT("later", { x: f.a }) : wayT("soon", {}) }) : f.k === "part" ? wayT("part", { n: f.n, m: f.m }) : f.k === "want" ? wayT("want", { n: f.n }) : fact ? nm + (EN ? ", here is your tomorrow. " : ", आपका कल। ") + fact : ttl ? nm + (EN ? ", let us talk about that right now." : ", आपने अच्छी बात छेड़ी, अभी इसी पर बात करते हैं।") : wayT("hello", { n: nm, g: L.greet(f.t) || SHOWT.gr }); };
    var bk = f.b ? wayT(f.b > 1 ? "reg" : "back", { n: f.n }) : "", own0 = own; if (bk) own = function () { return f.k === "talk" && pl0 ? bk : bk + " " + own0(); };
    var hist = function (z) { var h = (HS[z.who] || []).map(function (y) { return "they: " + y[0] + " / you: " + y[1]; }), d = YB && YB.idOf ? RD[YB.idOf(z.who)] : ""; return (d ? "their chart was read a short time ago: " + d + " || " : "") + h.join(" || "); };
    var cur = scene && scene.kind !== "idle" && scene.kind !== "chat" ? [scene.who, scene.q].join(", ").slice(0, 120) : "";
    TJ = (f.k === "talk" && !pl0 ? api("ytbot", { op: "reply", v: 2, host: host(), ch: SHOW, show: TA ? "tarot" : "kundali", lang: SHOW, list: set1.map(function (z) { return { n: z.n, t: z.t, h: hist(z).slice(-700) }; }), avoid: (MEM.rp || []).join(" | "), fact: fact, next: sp && !fact ? ttl : "", cur: cur, lq: LQ && t1 - LQ.at < 300000 ? LQ.q : "" }).then(function (r) { if (r.skip) { sp = null; fact = ""; return bk || null; } if (!r.t) return own(); if (r.c && YB && !f.hq) YB.chat(r.c); if (r.topic && !sp && set1.some(function (z) { return /[?？]|\b(kya|kyu|kyun|kyon|kaise|kab|kaun|batao|bataiye|bataye|sunao|sunaiye|matlab|what|why|how|when|which|tell|explain|about)\b|क्या|क्यों|कैसे|बताइए|बताओ|सुनाइए|सुनाओ|मतलब|के बारे/i.test(z.t); }) && !/स्वास्थ्य|बीमारी|रोग|मौसम|health|illness|weather/i.test(r.topic)) { sp = SN.find(r.topic, "talk"); if (!sp || sp.rashi != null) sp = { t: r.topic }; } return (bk ? bk + " " : "") + r.t; }, function () { return own(); }) : Promise.resolve(own())).then(function (t) {
      if (!t) return; t = clean(t); set1.forEach(function (z) { GR0[z.who].s = Date.now(); var h = HS[z.who] = HS[z.who] || []; h.push([z.t.slice(0, 160), t.slice(0, 200)]); if (h.length > 4) h.shift(); }); MEM.rp = (MEM.rp || []).concat(t.slice(0, 90)).slice(-8); remember(); if (sp && !fact) follow(sp, f.n, f.t);
      return say(t, SHOW, 30).then(function (a) { TR.push({ a: a, say: t, q: set1.length === 1 && f.t && /^(talk|want)$/.test(f.k) ? (EN ? "\u201c" : "“") + f.t.slice(0, 84) + (f.t.length > 84 ? "…" : "") + "”" : nm, w: nm, at: Date.now() }); });
    }).catch(function (e) { console.warn("talk", e); }).then(function () { TJ = null; later(talk, 400); });
  }
  function talkNow() { TR = TR.filter(function (r) { return Date.now() - r.at < 420000; }); if (!TR.length) return null; var r = TR.shift(); talk(); if (PL[0] && PL[0].i) PL[0].broken = true; return seg({ k: "chat", h: "", say: r.say, a: r.a }, { kind: "chat", who: r.w === r.q ? EN ? "Live chat" : "लाइव चैट से" : (EN ? "Live chat · " : "लाइव चैट · ") + r.w, q: r.q }).then(function () { talk(); }); }
  // ---------- a message of the owner himself: his picture on the screen, his words read out at the next pause
  var MQ = [], MST = "";
  function mine(t) {
    t = String(t || "").replace(/https?:\/\/\S+/g, "").replace(/\s+/g, " ").trim().slice(0, 260); if (t.length < 2 || !on || ending) return; var a = SHOWT.mine, n = Number(ls("jt_lo_mine" + KY)) || 0, m = { t: t, say: a[n % a.length].replace("{s}", t), tries: 0 }; ls("jt_lo_mine" + KY, String(n + 1)); MST = "making"; MQ.push(m);
    (function go() { say(m.say, SHOW, 40).then(function (b) { m.a = b; MST = "ready"; }, function () { if (m.tries++ < 2) return later(go, 2000); MQ = MQ.filter(function (z) { return z !== m; }); MST = "bad"; }); })();
  }
  function mineNow() { var m = MQ.filter(function (z) { return z.a; })[0]; if (!m) return null; MQ = MQ.filter(function (z) { return z !== m; }); if (PL[0] && PL[0].i) PL[0].broken = true; skip = false; bell(1); MST = "now"; return seg({ k: "mine", h: "", say: m.say, show: m.t, a: m.a, gap: 1200, min: 6000 }, { kind: "mine", who: SHOWT.mwho[1], q: SHOWT.mwho[0], h: SHOWT.mwho[2] }).then(function () { MST = "done"; }); }
  // ---------- how many are watching (YouTube's own number): a goal, and when it is reached the promised story comes at once
  var CR = { at: 0, g: 0 }, GX = null, GO1 = [5, 10, 15, 20, 30, 40, 50, 75, 100, 150, 200, 300, 500, 1000, 2000, 5000];
  function crowd() {
    var c = on && YB && YB.st.state === "live" ? YB.st.seen || 0 : 0; if (!c || !GX || ls("jt_live_game") === "0") return null; var view = function (g, q) { return { kind: "game", who: SHOWT.goalw, q: q.replace("{g}", g), bars: [{ t: SHOWT.goalt, n: c + " / " + g, w: Math.min(1, c / g), ok: c >= g ? true : null }] }; };
    if (CR.told && (CR.r || c >= CR.g)) { var st = CR.r ? 1 : GX.stories()[0]; if (!st) { CR.g = 0; CR.told = 0; return null; } if (!CR.r) { CR.r = 1; CR.txt = once("reach", { g: CR.g }); if (CR.txt) say(CR.txt, SHOW, 30).then(function (a) { CR.ra = a; }, function () { CR.r = 0; }); GX.queue(st); CR.u = PL.shift(); } if (!CR.ra || !CR.u || !CR.u.c[0] || !(CR.u.c[0].a || CR.u.c[0].bad)) return null;   // the story starts right behind the announcement
    var a = CR.ra, g = CR.g, t = CR.txt; CR.u.who = SHOWT.kept; PL.unshift(CR.u); CR = { at: Date.now(), g: 0 }; bell(1); return seg({ k: "game", h: "", say: t, a: a }, view(g, SHOWT.reachq)); }
    if (CR.told && c < CR.g) return null; if (c < 3 || Date.now() - t0 < 300000 || Date.now() - CR.at < 900000 || left() < 900) return null;
    if (!CR.g) { if (!GX.stories().length) { CR.at = Date.now(); return null; } CR.g = GO1.filter(function (z) { return z > c * 1.15 + 1; })[0] || 0; CR.txt = CR.g ? once("goal", { c: c, g: CR.g }) : ""; if (!CR.txt) { CR = { at: Date.now() + 9e6, g: 0 }; return null; } var me = CR; me.c = c; say(CR.txt, SHOW, 5).then(function (b) { me.a = b; }, function () { me.g = 0; me.at = Date.now(); }); return null; }
    if (!CR.a) return null; if (Math.abs(c - CR.c) > Math.max(1, c * 0.15) || c >= CR.g) { CR = { at: Date.now() - 840000, g: 0 }; return null; }   // the number has moved on: said again later with the right one
    CR.told = 1; var b2 = CR.a; CR.a = null; return seg({ k: "game", h: "", say: CR.txt, a: b2, gap: 500 }, view(CR.g, SHOWT.goalq));
  }
  // a small temple bell, made here
  function bell(v) { if (!ac || ls("jt_live_mu") === "0") return; [[1318, 0.05, 2.2], [2637, 0.02, 1.4], [3951, 0.009, 0.8]].forEach(function (z) { var o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime; o.frequency.value = z[0]; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(z[1] * v, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + z[2]); o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + z[2] + 0.05); }); }
  // the lamp at the beginning and one thought at the end
  // the new picture has no lamps: the same welcome, about what is really on the screen
  var RNW = { open: ["मेरा नाम {h} है, और आप ज्योतिष तर्क के लाइव में हैं। ऊपर आपकी कुंडली देखी जाएगी, और नीचे श्री रामशलाका प्रश्नावली है। मन में एक सवाल रखिए और चैट में राम लिखिए, रामचरितमानस की एक चौपाई उत्तर देगी। अब आज का संकल्प सुनिए। {s}", "मैं {h}, आपके साथ हूँ। कुंडली के लिए जन्म की जानकारी लिखिए, और छोटे से सवाल के लिए चैट में बस राम लिख दीजिए। नीचे के चक्र में आपकी चौपाई खुल जाएगी। आज के लिए एक संकल्प लेते हैं। {s}", "{h} की ओर से सबको नमस्कार। तुलसीदास जी की चौपाइयों का चक्र नीचे खुला है। जिसके मन में कोई बात अटकी हो, वह राम लिखकर देखे। और आज का संकल्प यह है। {s}"], close: ["आज चैट में {x} लोगों ने साथ दिया, आप सबका धन्यवाद। जाते-जाते आज की एक बात। {s}", "देखिए, आज {x} लोग हमसे चैट में जुड़े। आज की बात मन में रख लीजिए। {s}"], openq: ["आपका स्वागत है", "चलिए, शुरू करते हैं", "आज का संकल्प"], closeq: "आज की एक बात" };
  if (EN) RNW = { open: TA ? ["My name is {h}, and this is a free tarot live. Ask one question in the chat, and I draw three cards for you. And below there is a yes or no table, type A, B or C. Now a small promise for today. {s}", "I am {h}. Up here we read your questions, and down there the candles are burning. Type card, and you get one of your own. Here is the promise of the day. {s}", "This is {h}. While you wait for your turn, think of a yes or no question and pick a card below. One little promise first. {s}"] : ["My name is {h}, and here we read birth charts the Vedic way. Below you see two rings. Type your birthday, only day and month, and look if your sign stays the same. Now a small promise for today. {s}", "I am {h}. In Vedic astrology many people have another sign than they think. Type your birthday, like 5 August, and find out below. Here is the promise of the day. {s}", "This is {h}, good to have you. Send your birth date, time, city and one question, and I open your chart. While you wait, check your sign below. One small promise first. {s}"], close: ["{x} of you wrote in the chat today. Thank you. One thought to take home. {s}", "Today {x} people sat here with us. One last thought. {s}"], openq: ["Welcome in", "Let us begin", "The promise of the day"], closeq: "One thought to keep" };
  function rite(k, pr) { var NR = look() === "new", a = SHOWT[k === "open" ? "vow" : "last"], n = Number(ls("jt_lo_day" + k + KY)) || 0, L = (MEM.lm || []).length, w = k === "open" ? "open" : L > 2 ? "close" : "close0", b = NR && RNW[w] || SHOWT[w], t = b[n % b.length].replace("{h}", host()).replace("{x}", L).replace("{s}", a[n % a.length]); ls("jt_lo_day" + k + KY, String(n + 1));
    if (NR) { if (EN && ls("jt_live_catch") === "0") t = t.replace(/[^.]*\b(?:below|down there|Type card|Type your birthday)\b[^.]*\. ?/g, " "); t = t.replace(/[^।.!?]*दीय[^।.!?]*[।.!?]\s*/g, function (y) { return a[n % a.length].indexOf(y.trim()) >= 0 ? y : ""; }); if (ls("jt_live_catch") === "0") t = t.replace(/[^।.!?]*(?:नीचे|राम लिख|चौपाई|प्रश्नावली)[^।.!?]*[।.!?]\s*/g, ""); }
    if (k === "open" && !asks1()) t = t.replace(/[^।.!?]*(?:चैट|दीये बढ़ते|दीया जलता|पहला नाम|the chat|Whose will|Who is first|look for your lamp|appears right here)[^।.!?]*[।.!?]\s*/g, "");
    return say(t, SHOW, pr).then(function (z) { return { t: t, a: z, s: a[n % a.length], q: NR ? k === "open" ? RNW.openq[n % 3] : RNW.closeq : k === "open" ? SHOWT.openq[n % SHOWT.openq.length] : SHOWT.closeq }; }, function () { return null; }); }
  function riteNow(r) { if (!r || !on) return null; skip = false; bell(1); return seg({ k: "rite", h: "", say: r.t, a: r.a, gap: 900 }, { kind: "rite", who: host(), q: r.q }); }
  var TX = { way: way, uniq: uniq, fresh: fresh, used: function (id) { return !!MEM.u[id] || PL.some(function (z) { return z.id === id; }); }, use: function (id) { MEM.u[id] = 1; remember(); }, next: function (n) { var i = Number(ls("jt_lv_t_" + n)) || 0; ls("jt_lv_t_" + n, String(i + 1)); return i; } };
  function unitEn(kind) {
    if (TA) { TX.open = form && open; return EV.unit(kind, TX); }
    var ok1 = function (id) { return !MEM.u[id] && !PL.some(function (z) { return z.id === id; }); }, put = form && open, nx = function (n, len) { if (cnt[n] === undefined) cnt[n] = Number(ls("jt_lv_en_" + n)) || 0; var i = cnt[n]++; return [i % len, function () { ls("jt_lv_en_" + n, String(i + 1)); }]; }, d = day(), x;
    if (kind === "sky") { var ni = d.r.nakshatraIndex, nk = LIB && LIB.nak && LIB.nak[ni]; return !ok1("sky") ? null : { kind: "panch", id: "sky", who: EW.sky, q: "The Moon in " + J.RASHI_EN[d.r.moonSignIndex], rows: [["Moon sign", J.RASHI_EN[d.r.moonSignIndex]], ["Star", EV.NAK[ni]]], c: [{ h: "", say: "A look at the sky ahead of us. The Moon is in " + J.RASHI_EN[d.r.moonSignIndex] + ", near the star " + EV.NAK[ni] + ". " + (nk && nk.t ? nk.t.replace("People of this nakshatra are known for", "The mood of such a day is") .replace("The thing to work on is", "Watch out for") : "") }] }; }
    if (kind === "rashi") { x = nx("rashi", 4); if (!ok1("rashi" + x[0])) return null; var dn = Math.floor(Date.now() / 864e5); return { kind: kind, id: "rashi" + x[0], mark: x[1], who: EW.day, q: "", c: [0, 1, 2].map(function (z) { var i = x[0] * 3 + z, h = (d.r.moonSignIndex - i + 12) % 12 + 1, D = EV.D[h]; return { q: J.RASHI_EN[i], h: "", say: ((z ? "" : way("rashi") + " ") + J.RASHI_EN[i] + ". " + EV.WHY[(i + dn) % EV.WHY.length].replace("{h}", EV.HOU[h]).replace("{c}", h).replace("{a}", EV.ABOUT[h]).replace(/^./, function (c) { return c.toUpperCase(); }) + " " + D[0][(dn + i) % 4] + " " + D[1][(dn * 3 + i) % 4]) }; }) }; }
    if (kind === "invite") { x = nx("invite", put ? EV.V.inv.length : 1); if (!ok1("inv" + x[0])) return null; return { kind: kind, id: "inv" + x[0], mark: x[1], who: EW.ask[0], q: put ? EW.ask[1] : EW.own, c: [{ h: EW.freeh, say: put ? EV.V.inv[x[0]] : EW.ownsay, keep: true }] }; }
    var a = LIB && LIB.items ? LIB.items.filter(function (z) { return z.k === kind; }) : []; if (!a.length) return null; x = nx(kind, a.length); var it = a[x[0]]; if (!ok1(kind + it.t)) return null; var lead = /^(kahani|katha)$/.test(kind) ? way(kind) + " " + it.t + ". " : kind === "nak" ? "" : it.t + (/\?$/.test(it.t) ? " " : ". ");
    return { kind: kind, id: kind + it.t, mark: x[1], who: it.w, q: it.t, c: it.c.map(function (t, i) { return { h: it.c.length > 1 ? i === it.c.length - 1 && /^(katha|kahani)$/.test(kind) ? EW.lesson : EW.part.replace("{i}", i + 1).replace("{n}", it.c.length) : "", say: (i ? "" : lead) + t, show: t, keep: true }; }) };
  }
  function unit(kind) {
    if (EN) return unitEn(kind);
    var fit1 = function (id) { return !MEM.u[id] && !PL.some(function (z) { return z.id === id; }); }, d = day(), p = d.p, dt = N[d.a[2]] + " " + d.r.dateHindi.split(",")[1].trim().split(" ")[1], wd = d.r.dateHindi.split(",")[0], put = form && open, nx = function (n, len) { if (cnt[n] === undefined) cnt[n] = Number(ls("jt_lv_" + n)) || 0; var i = cnt[n]++; return [i % len, function () { ls("jt_lv_" + n, String(i + 1)); }]; }, x;
    if (kind === "panch") return !fit1("panch") ? null : { kind: kind, id: "panch", who: "कल के लिए", q: "कल का पंचांग", rows: [["तिथि", p.tithi.replace("उपरांत", "फिर")], ["नक्षत्र", p.nakshatra.replace("उपरांत", "फिर")], ["शुभ चौघड़िया", p.amritKaal], ["राहु काल", p.rahuKaal]], c: [{ h: d.r.dateHindi, say: "अब कल का पंचांग सुन लीजिए। कल " + wd + " है, " + dt + "। तिथि है " + V.limbSay(p.tithi) + "। नक्षत्र है " + V.limbSay(p.nakshatra) + "। शुभ चौघड़िया " + V.range(p.amritKaal) + ", और राहु काल " + V.range(p.rahuKaal) + "। ये समय लखनऊ के हैं।" }] };
    if (kind === "rashi") { x = nx("rashi", 4); if (!fit1("rashi" + x[0])) return null; return { kind: kind, id: "rashi" + x[0], mark: x[1], who: "कल का राशिफल, चंद्र राशि से", q: "", c: [0, 1, 2].map(function (i) { var r = d.rows[x[0] * 3 + i]; return { q: r.n + " राशि", h: d.r.dateHindi, say: (i ? "" : way("rashi") + " ") + r.n + " राशि। " + r.why + " " + r.say }; }) }; }
    if (kind === "invite") { x = nx("invite", put ? VAR.inv.length : 1); if (!fit1("inv" + x[0])) return null; return { kind: kind, id: "inv" + x[0], mark: x[1], who: "आप भी पूछिए", q: put ? "अपना नंबर लगाइए" : "अपनी कुंडली देखिए", c: [{ h: "बिल्कुल मुफ़्त", say: put ? VAR.inv[x[0]] : "अपनी जन्म कुंडली ज्योतिष तर्क डॉट इन पर मुफ़्त बनाइए। बस जन्म की तारीख़, समय और स्थान चाहिए।", keep: true }] }; }
    var a = LIB ? LIB.items.filter(function (z) { return z.k === kind; }) : []; if (!a.length) return null; x = nx(kind, a.length); var it = a[x[0]]; if (!fit1(kind + it.t)) return null; var lead = kind === "kahani" ? way("kahani") + " " + it.t + (/क्यों|कैसे/.test(it.t) ? "? " : "। ") : kind === "katha" ? way("katha") + " " + it.t + "। " : /^(gyan|rashi27)$/.test(kind) ? it.t + "। " : "";
    return { kind: kind, id: kind + it.t, mark: x[1], who: it.w, q: it.t, c: it.c.map(function (t, i) { return { m: /^(katha|kahani)$/.test(kind) ? "live_katha" : undefined, h: it.c.length > 1 ? (i === it.c.length - 1 && /^(katha|kahani)$/.test(kind) ? "कथा की सीख" : "भाग " + (i + 1) + " / " + it.c.length) : "", say: (i ? kind === "katha" && i % 2 && i < it.c.length - 1 ? aside(it.t) : "" : lead) + t, show: t, keep: kind !== "katha" || !(i % 2) }; }) };
  }
  // the storyteller turns to the listeners now and then
  function aside(t) { var a = SHOWT.aside, n = Number(ls("jt_lw_aside" + KY)) || 0; ls("jt_lw_aside" + KY, String((n + 1) % a.length)); return a[n % a.length].replace("{j}", window.JTLiveTalk.deity(t)) + " "; }
  function voiced(c, pr) { if (c.job || c.a) return; c.job = say(c.say, SHOW, pr || 0, c.keep, c.m).then(function (a) { c.a = a; }, function (e) { c.tries = (c.tries || 0) + 1; c.job = null; if (c.tries > 2) c.bad = true; console.warn("voice", e && e.message); }); }
  function stock() { var n = 0, sec = 0; PL.forEach(function (u) { if (u.c) u.c.forEach(function (c, i) { if (i >= u.i && c.a) { n++; sec += c.a.sec; } }); }); return { n: n, sec: sec / speed() }; }
  function keep(want) {
    var n = 0, guard = 0; PL = PL.filter(function (u) { return u.ex || u.i < u.c.length; });
    PL.forEach(function (u) { if (u.c) n += u.c.length - u.i; });
    while (n < want && guard++ < 70) { var k = PLAN[pi++ % PLAN.length], u; if (k === "example") { if (ls("jt_live_noex") === "1" || due().length || !on || PL.some(function (z) { return z.ex; })) continue; var e = exam(), xi = "ex" + (Number(ls("jt_live_ex" + KY) || 0) % EX.length); if (MEM.u[xi]) continue; MEM.u[xi] = 1; remember(); ls("jt_live_ex" + KY, (Number(ls("jt_live_ex" + KY) || 0) + 1) % EX.length); PL.push({ kind: k, ex: e }); prep(e, 1); continue; } u = unit(k); if (!u) continue; u.i = 0; PL.push(u); n += u.c.length; }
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
      if (skip || !on || !s.a) return; shown(Object.assign({ k: s.k, h: s.h, text: hour0(s.show || s.say), part: s.show && s.say ? Math.min(1, s.show.length / s.say.length) : 1, pt: s.pt || null }, s.v ? { tb: s.v, key2: s.note || "" } : {}, view)); if (s.fx && window.JTTarotFx) window.JTTarotFx.sounds(ac, an, [{ d: 9, fx: s.fx }]); var b0 = Date.now(); return play(s.a, s.slow).then(function () { return skip ? 0 : wait(Math.max(s.gap || 120, (s.min || 0) - (Date.now() - b0))); }); });
  }
  function each(a, f) { return a.reduce(function (p, x) { return p.then(function () { return f(x); }); }, Promise.resolve()); }
  function person(X) {
    var w = X.w, real = !w.example; now = w; skip = false; if (real) { set(w.id, "now"); beat(w.no); if (YB) YB.called(w.id); } top(); paint(); bell(0.7);
    var l = w.lang, who = real ? L3(l, "नंबर ", "Number ", "নম্বর ") + w.no + " · " + X.name : EN ? EW.ex : "उदाहरण कुंडली, असली व्यक्ति नहीं";
    return each(X.segs, function (s) { var m0 = !skip && /^(ANSWER|SEE\d|OPEN\d|SUM|bye)$/.test(s.k) ? mineNow() : null; return (m0 || Promise.resolve()).then(function () { return seg(s, { kind: "person", key: w.id, who: who, q: X.show, hd: X.hd, lang: l, when: TA ? s.lean || "" : /^(intro|chart|lagna|nak)$/.test(s.k) ? "" : String(X.t.WHEN || "").replace(/\s*\(.*$/, "") }); }); }).then(function () { now = null; skip = false; if (real && ending) { set(w.id, "wait"); } else if (real) { spoken++; RD[w.id] = (X.show + " -> " + (X.t.ANSWER || X.t.SUM || "")).replace(/[*_]/g, "").slice(0, 320); afterP = Date.now(); gone[w.id] = 1; set(w.id, "done"); LINE = LINE.filter(function (z) { return z.id !== w.id; }); delete P[w.id]; } top(); paint(); });
  }
  function piece(z) {
    var u = z.u, c = z.c; if (u.i === 1) { if (u.mark) u.mark(); if (u.id) { MEM.u[u.id] = 1; remember(); } } skip = false;
    var back = u.broken && u.i > 1; u.broken = false;
    return seg({ k: u.kind, h: c.h, say: c.say, show: c.show, a: c.a, job: c.job, v: c.v, note: c.note, fx: c.fx, min: c.min, gap: c.gap, slow: c.m === "live_katha" }, { kind: u.kind, who: (back ? EN ? EW.back : "आगे सुनिए · " : "") + u.who, q: c.q || u.q, rows: u.rows }).then(function () { if (skip) u.i = u.c.length; skip = false; c.a = null; });
  }
  function plain(o) { return seg({ k: o.kind, h: o.h, say: o.say, a: o.a }, { kind: o.kind, who: o.who, q: o.q, rows: o.rows }); }
  var HI3 = ["नमस्कार, ज्योतिष तर्क के लाइव में आपका स्वागत है। यहाँ वैदिक गणना से बनी कुंडली देखकर एक-एक करके आपके सवालों के उत्तर दिए जाते हैं। यह मार्गदर्शन है, कोई पक्का वादा नहीं। अपना नाम, जन्म की तारीख़, समय, शहर और सवाल लाइव चैट में लिख दीजिए। चैट सबको दिखती है, इसलिए जिन्हें अपनी जानकारी निजी रखनी हो, वे स्क्रीन पर लिखे वेबसाइट के पते पर भरें। चलिए, शुरू करते हैं।", "राम राम, सबको प्रणाम। ज्योतिष तर्क की आज की बैठक शुरू हो रही है। कुंडली सामने रखकर, कारण के साथ बात होगी। जो कहूँगा वह दिशा है, गारंटी नहीं। सवाल पूछने के लिए चैट में जन्म की तारीख़, समय, शहर और अपना प्रश्न लिखिए। चैट खुली होती है, तो जो सुरक्षा को लेकर सोच रहे हों, वे ऊपर दिए पते पर फ़ॉर्म भर दें। आइए, पहला पन्ना खोलते हैं।", "नमस्ते, और लाइव में आप सबका स्वागत। आज फिर एक-एक कुंडली खोलेंगे और उसे आसान भाषा में समझेंगे। भविष्य पत्थर की लकीर नहीं, इसलिए मेरी बात को सलाह की तरह लीजिए। अपनी जन्म जानकारी और एक सवाल चैट में डाल दीजिए। वहाँ सब पढ़ सकते हैं, इसलिए निजी रखना हो तो वेबसाइट वाला रास्ता चुनिए, वह भी मुफ़्त है। तो देर किस बात की।"], EN3 = ["आज का लाइव यहीं पूरा होता है। जिनका नंबर आज नहीं आया, उनका नंबर सुरक्षित है, अगले लाइव में सबसे पहले उन्हीं की कुंडली देखेंगे। तब तक अपनी कुंडली ज्योतिष तर्क डॉट इन पर मुफ़्त देखिए। नमस्कार।", "समय हो गया है, आज यहीं रुकते हैं। वेबसाइट पर जिनका नंबर बाकी है, वे अगले लाइव में सबसे आगे रहेंगे। साथ देने के लिए धन्यवाद। चैनल को सब्सक्राइब कर लीजिए, ताकि अगली बार सूचना मिल जाए। सबको प्रणाम।", "बातें तो और भी थीं, पर बाकी अगली बार। आज जो सुना, उसमें से एक काम ज़रूर कीजिए। लाइन में लगे लोग निश्चिंत रहें, उनका नंबर बना हुआ है। अपना ध्यान रखिए, फिर मिलेंगे।"], nth = Math.floor((Date.now() - 432e5) / 864e5); if (EN) { HI3 = EV.HELLO; EN3 = EV.END; } var HELLO = HI3[nth % HI3.length], END = EN3[nth % EN3.length];
  var due = function () { return LINE.filter(function (w) { return w.status === "wait"; }); }, left = function () { return (Number(ls("jt_live_min") || 75)) * 60 - (Date.now() - t0) / 1000; };
  function ready() { due().slice(0, 3).forEach(function (w, i) { var X = P[w.id]; if (X && X.state === "err" && (X.tries > 2 || Date.now() - X.at < 30000)) return; prep(w, 9 - i); }); }
  // the games with the chat (live-games.js) come between two pieces, about every five minutes, only when the YouTube chat is really being read
  var GM = null, gAt = 0;
  function games() {
    if (GM || !window.JTLiveGames || !LIB || !LIB.games) return; if (FUN && !LIB.games.chune) { LIB.games = Object.assign({}, LIB.games, { ya: FUN.ya, milke: FUN.milke }, TA ? {} : { chune: FUN.chune }, { ask: Object.assign({}, LIB.games.ask, FUN.ask) }); }
    GM = window.JTLiveGames(GX = { seen: function () { return YB && YB.st.seen || 0; }, burst: function () { bell(1); if (bc) bc.postMessage({ t: "b" }); }, key: TA ? "_t" : "", vote: TA ? { q: "What shall the cards answer?", tell: "Vote, what shall the cards answer next? ", end: ["The chat has decided: ", "You want to know this: ", "Most of you chose: "] } : null, say: function (t, pr) { return say(t, SHOW, pr); }, lang: SHOW, seg: seg, wait: wait, post: function (t) { if (YB) YB.post(t); }, live: function () { return on && !!YB && YB.st.state === "live" && ls("jt_live_game") !== "0"; },
      clean: function (n) { var c = clean(n); return n === "मित्र" || n === "friend" || c !== String(n).trim() || c.length < 2 ? "" : c.split(" ").slice(0, 2).join(" "); },
      show: function () { if (Date.now() - gAt < 900) return; gAt = Date.now(); if (scene) { if (scene.kind === "game" && GM._cur()) scene.bars = GM.bars(); Object.assign(scene, GM.strip() || {}); if (bc) bc.postMessage({ t: "s", s: scene }); } },
      stories: function () { if (TA) { var pk = EV.PICKS.filter(function (z) { return z[0].length < 33 && !TX.used("pick" + z[0]); }), oo = []; while (oo.length < 3 && pk.length) { var y = pk.splice(Math.floor(Math.random() * pk.length), 1)[0]; oo.push({ t: y[0], p: y }); } return oo; } var a = LIB.items.filter(function (z) { return /^(kahani|katha)$/.test(z.k) && z.t.length < 34 && !MEM.u[z.k + z.t] && !PL.some(function (u) { return u.id === z.k + z.t; }); }), k = a.filter(function (z) { return z.k === "kahani"; }), t = a.filter(function (z) { return z.k === "katha"; }), o = [], take = function (l) { if (l.length) o.push(l.splice(Math.floor(Math.random() * l.length), 1)[0]); }; take(k); take(t); take(k.length ? k : t); return o; },
      queue: function (it) { if (TA) { var tu = EV.pick(it.p, TX); tu.i = 0; tu.who = EW.vote; tu.c.slice(0, 3).forEach(function (c) { voiced(c, 18); }); PL.unshift(tu); return; } var id = it.k + it.t; if (PL.some(function (u) { return u.id === id; })) return; var u = { kind: it.k, id: id, who: EN ? EW.vote : "आपके वोट से", q: it.t, i: 0, c: it.c.map(function (t, i) { return { m: EN ? undefined : "live_katha", h: i === it.c.length - 1 ? EN ? EW.lesson : "कथा की सीख" : EN ? EW.part.replace("{i}", i + 1).replace("{n}", it.c.length) : "भाग " + (i + 1) + " / " + it.c.length, say: t, show: t, keep: true }; }) }; u.c.slice(0, 3).forEach(function (c) { voiced(c, 18); }); PL.unshift(u); },
      free: function () { var u = PL[0]; return !(u && u.c && u.i > 0 && u.i < u.c.length && /^(kahani|katha|tarot)$/.test(u.kind)); },   // a story is not broken off for a question
      why: function (i) { if (TA) return EV.why(i); if (!EN) return day().rows[i].why; var h = (day().r.moonSignIndex - i + 12) % 12 + 1; return "Tomorrow your theme is " + EV.ABOUT[h] + "."; } }, LIB.games);
  }
  function step() {
    if (!on) return Promise.resolve(); if (left() < 0) return finish(); ready();
    stockT(); var tk = mineNow() || talkNow() || extraT() || crowd(); if (tk) return tk; talk();
    games(); if (GM) { var gt = GM.turn((Number(ls("jt_live_gap")) || 3.3) * 60000, left()); if (gt) return gt; }
    keep(14); if (TA && PL[0] && PL[0].kind === "tarot" && PL[0].i > 0 && PL[0].i < PL[0].c.length) { var z0 = nextPiece(); if (z0 && z0.u) return piece(z0); }   // cards that lie on the table are read to the end
    var list = due(), c = call && list.filter(function (w) { return w.id === call; })[0], fit = function (w) { return P[w.id] && P[w.id].state === "ok"; }, pick = c && fit(c) ? c : list.filter(fit)[0];
    if (pick) { call = null; if (PL[0] && PL[0].i) PL[0].broken = true; return person(P[pick.id]); }
    var z = nextPiece(); if (z && z.ex) return person(z.ex).then(function () { delete P[z.ex.w.id]; }); if (z) return piece(z);
    // the voice service is slow or away: a short piece that has not been heard yet, never something from before
    var sp1 = extraT(true); if (sp1) return sp1;
    if (!scene || scene.kind !== "soon") shown({ kind: "soon", who: EN ? "Jyotish Tark" : "ज्योतिष तर्क", q: EN ? EW.soon : "अभी लौटते हैं", h: "", text: "" }); return wait(300);
  }
  function loop() { step().catch(function (e) { console.error(e); now = null; return wait(1500); }).then(function () { if (on) loop(); }); }
  var RT0 = null;
  function start(back) {
    if (far()) { GO = Date.now(); warn(""); top(); return order("start", cfg()).then(function () { top(); }); }
    if (!can()) return warn("आवाज़ सिर्फ़ मालिक मोड वाले Chrome में बनती है। वही Chrome खोलिए जिसमें रील बनाते हैं।");
    Promise.race([audio(), wait(5000).then(function () { if (ac.state !== "running") throw new Error("Streamlabs ने आवाज़ रोकी है: source पर right click, Interact, और तस्वीर पर एक क्लिक"); })]).then(function () { on = true; paused = false; ending = false; t0 = Date.now(); if (AIR) ls("jt_air_end", String(t0 + left() * 1000)); spoken = 0; warn(""); if (ls("jt_live_mu") !== "0") hum(true); top(); beat(0); ready(); shown({ kind: "idle", who: EN ? EW.hello : "नमस्कार", q: EN ? EW.live : "लाइव कुंडली", h: "", text: "" }); keep(14); if (back === true) return null; RT0 = rite("open", 19); return say(HELLO, SHOW, 20, true); })
      .then(function (a) { return a ? plain({ kind: "idle", who: EN ? EW.hello : "नमस्कार", q: EN ? EW.live : "लाइव कुंडली", h: "", say: HELLO, a: a }).then(function () { return Promise.race([RT0, wait(12000)]); }).then(riteNow) : null; }).then(loop)
      .catch(function (e) { console.error(e); on = false; hum(false); beat(-1); top(); warn("आवाज़ नहीं बनी (" + esc(e && e.message || "") + ")। एक मिनट बाद फिर शुरू कीजिए।"); });
  }
  function finish() { now = null; var b = GM ? GM.best() : []; if (GM) GM.drop(); if (!b.length) return finish1(); var t = "जाने से पहले, आज के सवालों के विजेता। " + (b[1] ? "सबसे ज़्यादा अंक, " + b.map(function (p) { return p.n; }).join(", फिर ") + "।" : "सबसे ज़्यादा अंक मिले " + b[0].n + " को।") + " सबको बधाई।"; if (EN) t = "Before we go, the best of the quiz today. " + (b[1] ? "In first place, " + b.map(function (p) { return p.n; }).join(", then ") + "." : "The winner is " + b[0].n + ".") + " " + EW.bravo + "."; return say(t, SHOW, 21).then(function (a) { skip = false; return seg({ k: "game", h: "", say: t, show: EN ? EW.bravo : "सबको बधाई", a: a }, { kind: "game", who: EN ? EW.win : "आज के विजेता", q: EN ? EW.quiz : "सवाल-जवाब", bars: b.map(function (p, i) { return { t: (i + 1) + ". " + p.n, n: p.p, w: p.p / b[0].p, ok: i ? null : true }; }) }); }, function () { /* without the names */ }).then(finish1); }
  function finish1() { now = null; top("समापन बोल रहे हैं"); var ed = say(END, SHOW, 20, true); ed.catch(function () { /* below */ }); return rite("close", 21).then(function (z) { skip = false; return riteNow(z); }).then(function () { return ed; }).then(function (a) { skip = false; return plain({ kind: "idle", who: EN ? EW.thanks : "धन्यवाद", q: EN ? EW.done : "फिर मिलेंगे", h: "", say: END, a: a }); }, function () { /* the picture is enough */ }).then(off); }
  function off() { if (AIR) ls("jt_air_end", "0"); on = false; paused = false; hush(); if (ac) hum(false); if (now && !now.example) set(now.id, "wait"); now = null; beat(-1); shown({ kind: "idle", who: EN ? EW.thanks : "धन्यवाद", q: EN ? EW.over : "आज का लाइव पूरा हुआ", h: "", text: "" }); top(); paint(); }
  function beat(n) { if (beat.no === undefined || n !== undefined) beat.no = n; line("beat", { on: beat.no >= 0, no: Math.max(0, beat.no) }).catch(function () { /* next minute */ }); }
  setInterval(function () { if (on) beat(); }, 90000);

  // ---------- the line
  var gone = {};
  function set(id, s) { var w = LINE.filter(function (z) { return z.id === id; })[0]; if (w) w.status = s; paint(); return line("set", { id: id, status: s }).catch(function (e) { if (s === "done") setTimeout(function () { line("set", { id: id, status: s }).catch(function () { /* */ }); }, 8000); else console.error(e); }); }
  function load() { return line("list").then(function (r) { open = r.open; LINE = r.list.filter(function (w) { return !gone[w.id]; }); LINE.forEach(function (w) { if (w.status === "now" && !(now && now.id === w.id)) w.status = "wait"; }); if (on) ready(); paint(); NF = 0; NE = ""; top(); warn("", "net"); return r; }).catch(function (e) { if (e && e.error === "key") return AIR ? null : login(); NF++; NE = why1(e); console.error("line", e); clearTimeout(load.t); load.t = setTimeout(load, 5000); if (NF > 1) warn("लोगों की लाइन अभी नहीं खुली (" + NE + ")। अपने-आप फिर कोशिश हो रही है, शो इसके बिना भी चलता रहेगा।", "net"); }); }
  var SAY = { chart: "कुंडली बन रही है", write: "उत्तर लिखा जा रहा है", voice: "आवाज़ बन रही है", ok: "तैयार", check: "उत्तर एक बार पढ़ लीजिए, फिर “ठीक है” दबाइए", err: "नहीं बना, फिर से बनाइए", self: "इसे लाइव पर मत लीजिए। यह व्यक्ति बहुत दुख में हो सकता है, उनसे ख़ुद बात कीजिए। टेली-मानस 14416 का नंबर दीजिए।" };
  function paint() {
    var o = $("#ldL"); if (!o) return; if (o.contains(document.activeElement) && document.activeElement.tagName === "TEXTAREA") return;
    var F = far(), Q = F && RS ? RS : null; o.innerHTML = LINE.map(function (w) { var X = F ? Q && Q.L && Q.L[w.id] ? { state: Q.L[w.id] } : null : P[w.id], cur = F ? !!(Q && Q.id === w.id) : !!(now && now.id === w.id), s = cur ? "अभी चल रही है" : X ? SAY[X.state] + (X.err ? " (" + X.err + ")" : "") : w.status === "hold" ? "रोका हुआ" : "इंतज़ार में", c = X && /^(ok)$/.test(X.state) ? " ok" : X && /^(check|err|self)$/.test(X.state) ? " bad" : "";
      return '<li data-id="' + esc(w.id) + '"><div class="ld-r"><span class="ld-no">' + w.no + "</span><div><b>" + esc(w.name) + "</b> " + esc(w.d.q) + '<span class="ld-st' + c + '">' + esc(s) + ((F ? Q && Q.call === w.id : call === w.id) ? ", अगला यही आएगा" : "") + (TA ? w.d.nums ? " · कार्ड नंबर " + w.d.nums.join(", ") : "" : w.d.time ? "" : " · जन्म समय नहीं दिया") + (w.by === "web" ? " · वेबसाइट से" : w.by === "yt" ? " · YouTube चैट से" : "") + '</span></div></div><div class="ld-a">' +
        (cur ? "" : (X && X.state === "self" ? "" : '<button type="button" data-do="call">अगला इन्हें बुलाइए</button>') + (X && X.t ? '<button type="button" data-do="see" aria-expanded="' + !!openEd[w.id] + '">उत्तर देखिए</button>' : !F && (!X || X.state === "err") ? '<button type="button" data-do="make">अभी तैयार कीजिए</button>' : "") + (X && X.state === "check" ? '<button type="button" data-do="fine">ठीक है</button>' : "") + '<button type="button" data-do="del">हटाइए</button>') + "</div>" +
        (X && X.t && openEd[w.id] ? '<div class="ld-t">' + (X.care && X.care !== "self" ? '<p class="kn-n">नाज़ुक सवाल है, इसलिए उत्तर सँभालकर लिखा गया है और समय नहीं बताया जाएगा।</p>' : "") + X.segs.map(function (g, i) { return '<label>' + esc(g.h) + '<textarea class="kn-i" rows="2" data-g="' + i + '">' + esc(g.say) + "</textarea></label>"; }).join("") + '<p class="kn-n">शब्द बदलेंगे तो उस हिस्से की आवाज़ फिर से बनेगी।</p></div>' : "") + "</li>"; }).join("") || '<li><p class="kn-n">लाइन ख़ाली है। नीचे से नंबर लगाइए। लाइव में तब तक पंचांग, राशिफल और उदाहरण कुंडली चलती रहेगी।</p></li>';
  }
  function act(e) {
    var b = e.target.closest("[data-do]"); if (!b) return; var id = b.closest("li").dataset.id, w = LINE.filter(function (z) { return z.id === id; })[0], X = P[id], k = b.dataset.do;
    if (far() && k === "call") { var off1 = RS && RS.call === id; order(off1 ? "nocall" : "call", id); if (!off1) line("set", { id: id, status: w.status === "hold" ? "wait" : "top" }).catch(function () { /* */ }); return; } if (far() && k === "fine") { order("fine", id); return; }
    if (k === "call") { call = call === id ? null : id; if (call) { if (w.status === "hold") set(id, "wait"); LINE = [w].concat(LINE.filter(function (z) { return z !== w; })); line("set", { id: id, status: "top" }).catch(function () { /* */ }); prep(w, 15); } }
    else if (k === "see") openEd[id] = !openEd[id]; else if (k === "make") { delete P[id]; prep(w, 8); }
    else if (k === "fine") fine(id);
    else if (k === "del") { if (!confirm(w.name + " का नंबर हटा दें?")) return; gone[id] = 1; LINE = LINE.filter(function (z) { return z !== w; }); delete P[id]; line("set", { id: id, status: "remove" }).catch(function () { /* */ }); }
    paint();
  }
  function edit(e) { var a = e.target; if (a.dataset.g == null) return; var X = P[a.closest("li").dataset.id], s = X.segs[+a.dataset.g]; s.say = a.value.trim(); s.a = s.job = null; if (X.t[s.k]) X.t[s.k] = s.say; if (!s.say) X.segs.splice(+a.dataset.g, 1); if (X.state === "check") return; X.state = "voice"; X.voice(9).then(function () { X.state = "ok"; paint(); }, function () { X.state = "err"; paint(); }); }

  // ---------- background mode: the desk sends orders, the show inside Streamlabs carries them out and tells how it stands
  function cfg() { return { show: SEL, min: ls("jt_live_min") || "75", sp: String(speed()), voice: voice(), mu: ls("jt_live_mu") || "1", noex: ls("jt_live_noex") || "0", yt: ls("jt_live_yt") || "1", game: ls("jt_live_game") || "1", look: ls("jt_live_look") || "new", watch: ls("jt_live_watch") || "0", catch: ls("jt_live_catch") || "1" }; }
  function setCfg(v) { if (!v) return; ls("jt_live_min", v.min); ls("jt_live_sp" + KY, v.sp); ls("jt_live_voice" + KY, v.voice); ls("jt_live_mu", v.mu); ls("jt_live_noex", v.noex); if (v.game) ls("jt_live_game", v.game); ["look", "watch", "catch"].forEach(function (k) { if (v[k]) ls("jt_live_" + k, v[k]); }); if (scene && v.look) { Object.assign(scene, { look: look(), watch: v.watch === "1" ? 1 : 0, catch: v.catch === "0" ? 0 : 1 }); if (bc) bc.postMessage({ t: "s", s: scene }); } if (v.yt && v.yt !== (ls("jt_live_yt") || "1")) { ls("jt_live_yt", v.yt); ytSync(); } if (el) el.playbackRate = speed(); if (on) hum(v.mu !== "0"); }
  // VER: the page inside Streamlabs tells its number, so the desk sees when an old one is still running there. GO: a start is under way
  var NF = 0, NE = "", VER = 27, GO = 0, VE = "", born = Date.now();
  function order(c, v) { return line("cmd", { c: c, v: v }).then(function () { warn(""); if (c !== "pause" && c !== "go" && c !== "start") top("भेज दिया, कुछ सेकंड में होगा"); setTimeout(peek, 4000); }, function () { GO = 0; top(); warn("आदेश नहीं पहुँचा, फिर दबाइए।"); }); }
  function stop() { paused = false; ending = true; t0 = -1e13; skip = true; hush(); }
  function pause(p) { paused = p; if (el) { if (paused) el.pause(); else if (src) el.play(); } top(); }
  function next1() { skip = true; paused = false; hush(); top(); }
  function callIn(id) { call = id; var w = LINE.filter(function (z) { return z.id === id; })[0]; if (w) { w.status = "wait"; LINE = [w].concat(LINE.filter(function (z) { return z !== w; })); prep(w, 15); } }
  function fine(id) { var X = P[id]; if (!X || X.state !== "check") return; X.state = "voice"; X.voice(8).then(function () { X.state = "ok"; paint(); }, function () { X.state = "err"; paint(); }); }
  function peek() { if (!far()) return; line("air", {}).then(function (r) { RS = r.st && r.age < 30 ? r.st : null; if (RS && hold && Date.now() < hold.t) RS.paused = hold.p; if (RS && !!RS.on !== !!peek.on) { peek.on = RS.on; load(); } top(); paint(); }).catch(function () { /* next time */ }); }
  var seen = 0, hold = null;
  function report() {
    var L = {}; LINE.forEach(function (w) { if (P[w.id]) L[w.id] = P[w.id].state; }); var k = stock(), e = $("#ldW"), z = now || {};
    line("air", { st: { v: VER, show: SEL, ve: VE, ek: e && !e.hidden ? e.dataset.k || "" : "", on: on, paused: paused, id: z.id || "", no: z.no || 0, name: first(z.name || ""), ex: !!z.example, title: scene ? scene.q || "" : "", kind: scene ? scene.kind : "", sec: Math.round(k.sec), left: on ? Math.max(0, Math.round(left() / 60)) : 0, spoken: spoken, mst: MST, seen: YB && YB.st.seen || 0, lit: (MEM.lm || []).length, L: L, call: call || "", yt: YB && { state: YB.st.state, n: YB.st.n, j: YB.st.j, err: YB.st.err }, err: e && !e.hidden ? e.textContent.slice(0, 200) : "" } }).then(function (r) {
      var q = r.cmds || []; if (!seen) { var old = Number(ls("jt_air_seen")) || 0, lastq = q[q.length - 1]; seen = lastq ? lastq.n : 1; ls("jt_air_seen", String(seen)); q = lastq && lastq.c === "start" && lastq.n > old && r.t - lastq.n < 90000 ? [lastq] : []; seen -= q.length; }   // "start" was pressed while this page was still opening: it is not lost
      q.forEach(function (m) { if (m.n <= seen) return; seen = m.n; ls("jt_air_seen", String(seen)); if (m.c === "fresh") { if (!on) location.reload(); return; } report.soon = 1; if (m.v && m.v.show && m.v.show !== SEL) { if (on) return; ls("jt_live_show", m.v.show); if (m.c === "start") ls("jt_air_go", JSON.stringify({ t: Date.now(), v: m.v })); location.reload(); return; } if (m.c === "start") { setCfg(m.v); if (!on) start(); } else if (m.c === "cfg") setCfg(m.v); else if (m.c === "stop") { if (on) stop(); } else if (m.c === "pause") pause(true); else if (m.c === "go") pause(false); else if (m.c === "skip") next1(); else if (m.c === "call") load().then(function () { callIn(m.v); }); else if (m.c === "nocall") call = null; else if (m.c === "fine") fine(m.v); else if (m.c === "load") load(); else if (m.c === "yt") ytSync(); else if (m.c === "mine") mine(m.v); });
    }).catch(function (e) { if (e && e.error === "key") shown({ kind: "soon", who: "ज्योतिष तर्क", q: "लिंक पुराना है", h: "", text: "कंट्रोल पेज से नया लिंक कॉपी करके यहाँ डालिए।" }); }).then(function () { later(report, report.soon ? 700 : on ? 3000 : Date.now() - born < 900000 ? 4000 : 8000); report.soon = 0; });
  }

  // ---------- the YouTube chat (live-yt.js); it works where the show runs, the desk shows how it stands
  function ytApi(op, d) { return api("ytbot", Object.assign({ op: op, ch: SHOW }, d || {})); }   // Hindi shows and English shows have their own channel
  var CH = EN ? "English" : "हिंदी", ytI = null, YB = window.JTLiveYT ? window.JTLiveYT({ lang: SHOW, tarot: TA ? EV : null, link: LINK, talk: function (e) { heard(e); }, seen: function (e) { if (on) lit(e); }, boss: function (t) { mine(t); }, api: function (op, d) { return ytApi(op, d); }, join: function (d) { return line("join", d); }, fix: function (id, d) { if (now && now.id === id) return Promise.reject({ error: "now" }); return line("edit", Object.assign({ id: id }, d)).then(function () { delete P[id]; return load(); }); }, line: due0, on: function () { return on && !ending; }, later: later, care: care, game: function (m) { return (!!GM && GM.hear(m)) || (!!grah(m.t) && !(EN && !TA && /\b(19|20)\d\d\b/.test(m.t)) && !(LQ && Date.now() - LQ.at < 120000 && /राम/.test(LQ.q))); }, done: function () { load(); }, alarm: function (n, t) { warn("YouTube चैट में " + n + " ने बहुत दुख की बात लिखी है: “" + t.slice(0, 120) + "”। चैट में 14416 का नंबर दे दिया है, आप भी उनसे बात कीजिए।"); } }) : null;
  function due0() { return LINE.filter(function (w) { return w.status === "wait"; }); }
  function ytSync() { if (!YB || far() || !can()) { if (YB) YB.stop(); return; } if (ls("jt_live_yt") === "0") return YB.stop(); ytApi("state").then(function (r) { YB.st.name = r.name; if (r.linked) YB.start(); else { YB.stop(); YB.st.state = "unlinked"; } }).catch(function () { later(ytSync, 30000); }); }
  function ytPaint() {
    var e = $("#ldY"); if (!e) return; var s = far() ? RS && RS.yt : YB && YB.st, i = ytI, k = !i ? "wait" : !i.ready ? "setup" : !i.linked ? "link" : ls("jt_live_yt") === "0" ? "off" : "on"; if (s && s.state === "unlinked" && k === "on") k = "link";
    $("#ldYs").textContent = k === "wait" ? "देख रहे हैं…" : k === "setup" ? "अभी जोड़ा नहीं गया है। नीचे के दो काम एक ही बार करने हैं।" : k === "link" ? CH + " चैनल अभी जुड़ा नहीं है। एक बार अनुमति दीजिए, फिर सब अपने-आप होगा।" : (i.own ? CH + " चैनल: " + i.name : "English का अलग चैनल अभी नहीं जुड़ा, इसलिए हिंदी वाला चलेगा: " + i.name) + (k === "off" ? "। अभी बंद है।" : !s ? "" : s.state === "live" ? "। चैट पढ़ रहे हैं, " + s.n + " मैसेज, " + s.j + " नंबर लगे।" : s.state === "nolive" ? "। YouTube पर लाइव अभी नहीं दिखा, देखते रहेंगे।" : s.state === "err" ? "। अभी दिक़्क़त है (" + s.err + "), फिर कोशिश होगी।" : "। लाइव शुरू होते ही चैट पढ़ेंगे।") + (s && s.err && s.state === "live" ? " जवाब नहीं गया (" + s.err + ")।" : "");
    $("#ldYh").hidden = k !== "setup"; $("[data-yl]").hidden = !(k === "link" || (i && i.linked && !i.own)); $("[data-yl]").textContent = CH + " YouTube चैनल जोड़िए"; $("#ldYc").hidden = !(k === "on" || k === "off"); $("[data-yo]").hidden = $("#ldYc").hidden || !i.own; $("[data-yo]").textContent = CH + " चैनल हटाइए"; $("#ldYb").hidden = !(i && i.linked); $("#ldYb").textContent = i && i.linked ? "Streamlabs में भी यही चैनल चुना हो: " + i.name + "।" + (i.hi && i.en ? " याद रखे हुए दोनों चैनल: हिंदी के लिए " + i.hi + ", English के लिए " + i.en + "।" : "") : ""; $("#ldYk").checked = k !== "off";
  }
  function ytState() { return ytApi("state").then(function (r) { ytI = r; ytPaint(); }).catch(function () { /* next time */ }); }
  function ytLink() {
    var b = $("[data-yl]"), say1 = function (t) { $("#ldYs").textContent = t; }; if (!window.google || !window.google.accounts) return say1("Google का बटन अभी नहीं खुला, पाँच सेकंड बाद फिर दबाइए।");
    window.google.accounts.oauth2.initCodeClient({ client_id: ytI.cid, scope: "https://www.googleapis.com/auth/youtube.force-ssl", ux_mode: "popup", select_account: true, error_callback: function () { say1("Google की खिड़की बंद हो गई। फिर दबाइए।"); }, callback: function (r) { if (!r.code) return say1("अनुमति नहीं मिली, फिर दबाइए।"); b.disabled = true; say1("जोड़ रहे हैं…"); ytApi("link", { code: r.code }).then(function () { return ytState(); }).then(function () { ytSync(); if (far()) order("yt"); }, function (e) { say1({ same: "यह चैनल दूसरी भाषा के शो के लिए पहले से जुड़ा है। फिर दबाइए और Google की खिड़की में " + CH + " वाला चैनल चुनिए।", scope: "YouTube वाले ख़ाने पर टिक नहीं लगा था। फिर दबाइए और टिक लगाइए।", nochannel: "इस खाते में YouTube चैनल नहीं मिला। चैनल वाला खाता चुनिए।", accessNotConfigured: "Google Cloud में YouTube Data API v3 अभी चालू नहीं है।", invalid_client: "GOOGLE_CLIENT_SECRET सही नहीं है, फिर से डालिए।", again: "Google ने पुरानी अनुमति दोहराई, वह हटा दी गई है। बटन एक बार फिर दबाइए।" }[e && e.error] || "नहीं जुड़ा" + (e && e.error ? " (" + e.error + ")" : "") + "। फिर दबाइए।"); }).then(function () { b.disabled = false; }); } }).requestCode();
  }

  // ---------- the page
  function warn(m, k) { var e = $("#ldW"); if (!e || (k && !m && e.dataset.k !== k)) return; e.textContent = m; e.hidden = !m; e.dataset.k = k || ""; }
  function stockSay() { var k = stock(); return "आवाज़ तैयार: " + (k.sec > 90 ? Math.round(k.sec / 60) + " मिनट" : Math.round(k.sec) + " सेकंड"); }
  var MSG = 0;
  function top(m) {
    var a = $("#ldN"); if (!a) return; var s = on ? Math.max(0, Math.round(left() / 60)) : 0;
    var F = far(), g = F ? RS || {} : { on: on, paused: paused, no: now && now.no, name: now && first(now.name), ex: now && now.example, spoken: spoken, left: s }, up = F ? !!RS : true, gone1 = GO ? Math.round((Date.now() - GO) / 1000) : 0;
    if (F && GO && RS && RS.on) GO = 0;
    if (F && GO && gone1 > 60) { GO = 0; warn("Streamlabs ने अभी शुरू नहीं किया। Streamlabs में Browser Source पर दाहिना क्लिक करके Refresh दबाइए, दस सेकंड रुकिए, फिर यहाँ शुरू कीजिए।"); }
    if (F && GO) m = "शुरू हो रहा है… " + gone1 + " सेकंड";
    var ms = F ? g.mst : MST, m9 = { making: "आवाज़ बन रही है।", ready: "तैयार है, अगले ठहराव पर सुनाया जाएगा।", now: "अभी सुनाया जा रहा है।", done: "सुना दिया।", bad: "आवाज़ नहीं बनी, फिर से भेजिए।" }[ms]; if (MSG && m9 && Date.now() - MSG > (F ? 6000 : 0)) $("#ldMs").textContent = m9;
    a.textContent = m || (!up ? "Streamlabs से अभी जुड़ा नहीं है" : !g.on ? F ? "Streamlabs जुड़ गया, लाइव बंद है" : "लाइव बंद है" : g.paused ? "रुका हुआ है" : g.ex ? TA ? "उदाहरण रीडिंग चल रही है" : "उदाहरण कुंडली चल रही है" : g.no ? "अभी नंबर " + g.no + ", " + g.name : F && g.title ? "चल रहा है: " + g.title : "लाइव चल रहा है");
    var had = F ? g.sec == null ? "" : " · आवाज़ तैयार: " + (g.sec > 90 ? Math.round(g.sec / 60) + " मिनट" : g.sec + " सेकंड") : " · " + stockSay();
    $("#ldS").textContent = !up ? "नीचे का लिंक Streamlabs में डालिए और उसे खुला रखिए। जुड़ते ही यहाँ दिखेगा।" : (g.on ? g.spoken + (TA ? " रीडिंग" : " कुंडली") + " हो गई · " + due().length + " इंतज़ार में · " + g.left + " मिनट बाकी" : due().length + " लोग लाइन में") + had;
    if (F && g.err && g.ek !== "net") { GO = 0; warn("Streamlabs से: " + g.err, "air"); } else if (F && RS && RS.v !== VER && !g.on) warn("Streamlabs में पुराना पेज चल रहा है। Browser Source पर दाहिना क्लिक करके Refresh दबाइए।", "air"); else if (F && g.ve && !(g.sec > 5)) warn("आवाज़ नहीं बन रही है (" + g.ve + ")। अपने-आप फिर कोशिश हो रही है।", "air"); else if (F && g.err) warn("Streamlabs से: " + g.err, "air"); else if (F) warn("", "air");
    if (F && RS && RS.v && RS.v < VER && !g.on && !top.f) { top.f = 1; order("fresh"); }
    $("[data-go]").hidden = !!g.on; $("[data-go]").disabled = !up || !!GO; $("[data-go]").textContent = GO ? "रुकिए…" : "लाइव शुरू कीजिए"; $("[data-stop]").hidden = !g.on; $("[data-pause]").hidden = !g.on; $("[data-pause]").textContent = g.paused ? "आगे चलाइए" : "रोकिए"; $("[data-skip]").hidden = !g.on; $("[data-stage]").hidden = F; $("#ldBg").hidden = !F;
    var o = $("#ldO"); if (o) o.checked = open; ytPaint();
  }
  setInterval(function () { top(); }, 5000); setInterval(function () { if (GO) top(); }, 1000); setInterval(function () { if ($("#ldL")) load(); }, 20000);
  function login() { R.innerHTML = '<form class="kn-f" id="ldK"><div class="kn-r"><label class="kn-l" for="ldKey">SMS_KEY</label><input id="ldKey" type="password" class="kn-i" autocomplete="current-password"><p class="kn-n">वही चाबी जो बाकी मालिक पेजों पर डालते हैं।</p></div><div class="gm-go"><button class="kn-btn">खोलिए</button></div></form>'; $("#ldK").addEventListener("submit", function (e) { e.preventDefault(); ls("jt-wadmin-key", $("#ldKey").value.trim()); draw(); load(); }); }
  var VO = [["Sadaltager", "ज्ञानी, ठहरी हुई"], ["Algieba", "मुलायम, गहरी"], ["Charon", "गंभीर"], ["Rasalgethi", "समझाने वाली"], ["Achird", "दोस्ताना"], ["Sulafat", "स्त्री, स्नेह भरी"], ["Gacrux", "स्त्री, परिपक्व"], ["Vindemiatrix", "स्त्री, कोमल"], ["Achernar", "स्त्री, मुलायम"]];
  function draw() {
    R.innerHTML = '<p class="ld-warn" id="ldW" role="alert" hidden></p><div class="ld-top"><p class="ld-now" id="ldN" role="status">लाइव बंद है</p><p class="ld-sub" id="ldS"></p><div class="ld-b"><button type="button" class="kn-btn" data-go>लाइव शुरू कीजिए</button><button type="button" class="kn-btn" data-pause hidden>रोकिए</button><button type="button" class="kn-btn line" data-skip hidden>यह छोड़कर अगला</button><button type="button" class="kn-btn stop" data-stop hidden>लाइव ख़त्म कीजिए</button><button type="button" class="kn-btn line" data-stage>लाइव स्क्रीन खोलिए</button></div><fieldset class="ld-wh"><legend>लाइव कहाँ चले</legend><label class="ld-ck"><input type="radio" name="ldWh" value="bg"> बैकग्राउंड में, Streamlabs के अंदर</label><label class="ld-ck"><input type="radio" name="ldWh" value="chrome"> Chrome की अलग खिड़की में</label></fieldset><div id="ldBg" hidden><p class="ld-sub">पहली बार: Streamlabs में पुराना Window Capture हटाइए। Sources, +, <b>Browser Source</b> चुनिए। URL में यह लिंक डालिए, Width <b>1080</b>, Height <b>1920</b>। फिर तस्वीर को पूरे फ़्रेम में खींच दीजिए।</p><div class="ld-b"><button type="button" class="kn-btn line" data-link>Streamlabs का लिंक कॉपी कीजिए</button><button type="button" class="kn-btn line" data-renew>लिंक बदलिए</button></div><p class="kn-n">यह लिंक किसी को मत दीजिए और स्क्रीनशॉट में मत दिखाइए। इससे लाइन में लगे लोगों की जन्म जानकारी खुल सकती है। ग़लती से दिख जाए तो “लिंक बदलिए” दबाइए।</p></div></div>' +
      '<fieldset class="ld-wh ld-top"><legend>कौन सा लाइव</legend><label class="ld-ck"><input type="radio" name="ldSh" value="hi"> हिंदी</label><label class="ld-ck"><input type="radio" name="ldSh" value="en"> English, दुनिया भर के दर्शकों के लिए</label><label class="ld-ck"><input type="radio" name="ldSh" value="tarot"> English Tarot, सवाल पर तीन कार्ड</label></fieldset><h2 class="ld-h">लाइन</h2><label class="ld-ck"><input type="checkbox" id="ldO"> लोग ख़ुद भी नंबर लगा सकते हैं</label><ol class="ld-l" id="ldL"></ol>' + ('<fieldset class="ld-wh ld-top"><legend>लाइव की तस्वीर</legend><label class="ld-ck"' + (EN ? ' style="display:none!important"' : "") + '><input type="checkbox" id="ldWt"> मैं अभी लाइव देख रहा हूँ (स्क्रीन पर आपका नाम हरे निशान के साथ दिखेगा)</label><label class="ld-ck"><input type="checkbox" id="ldCt"> नीचे ' + (TA ? "“YES or NO” वाली मेज़" : EN ? "“Is your sign still your sign?” वाला चक्र" : "“रामशलाका प्रश्नावली”") + ' चले</label><label class="ld-ck"><input type="checkbox" id="ldOl"> पुरानी तस्वीर, दीयों वाली</label></fieldset>') +
      '<section id="ldY"><h2 class="ld-h">YouTube चैट</h2><p class="ld-sub" id="ldYs" role="status">देख रहे हैं…</p><p class="kn-n" id="ldYb" hidden></p><ol id="ldYh" hidden><li><a href="https://console.cloud.google.com/apis/library/youtube.googleapis.com?project=815352371264" target="_blank" rel="noopener">YouTube Data API v3 का पेज</a> खोलिए और Enable दबाइए।</li><li><a href="https://console.cloud.google.com/auth/clients?project=815352371264" target="_blank" rel="noopener">Google Cloud, Clients</a> में वेबसाइट वाला client खोलिए, Add secret दबाइए और उसे कॉपी कीजिए। Apps Script में Project Settings, Script properties में <b>GOOGLE_CLIENT_SECRET</b> नाम से डालिए। यह चाबी किसी को मत भेजिए।</li></ol><div class="ld-b"><button type="button" class="kn-btn" data-yl hidden>YouTube चैनल जोड़िए</button><button type="button" class="kn-btn line" data-yo hidden>चैनल हटाइए</button></div><label class="ld-ck" id="ldYc" hidden><input type="checkbox" id="ldYk"> चैट ख़ुद पढ़े, नंबर लगाए और जवाब दे</label></section>' +
      '<section class="ld-me" id="ldM1"><h2 class="ld-h">मेरा संदेश</h2><div class="ld-mr"><img src="images/ui/gyanendra-namaste-360.webp" alt="" width="96" height="115"><div><p class="ld-sub">आपकी फ़ोटो स्क्रीन पर आएगी और आपके शब्द पढ़े जाएँगे।</p><label class="kn-l" for="ldMt">क्या कहना है</label><textarea id="ldMt" class="kn-i" rows="3" maxlength="260"></textarea></div></div><div class="ld-chips" id="ldMc"></div><div class="ld-b"><button type="button" class="kn-btn" data-mine>लाइव में सुनाइए</button></div><p class="kn-n" id="ldMs" role="status"></p><p class="kn-n">फ़ोन से भी हो जाएगा: अपने चैनल से लाइव चैट में <b>!</b> लगाकर लिखिए, जैसे <b>!आज सबका धन्यवाद</b></p></section>' +
      '<h2 class="ld-h">नंबर लगाइए</h2><form class="kn-f" id="ldF" novalidate autocomplete="off"><div class="kn-r"><label class="kn-l" for="ldRaw">मैसेज यहाँ चिपकाइए</label><textarea id="ldRaw" class="kn-i" rows="2" placeholder="YouTube चैट का मैसेज कॉपी करके यहाँ डालिए, जैसे: Rahul, 12/5/1998, 10:30 am, Kanpur, naukri kab lagegi?"></textarea><p class="kn-n" id="ldRn" role="status">नीचे के ख़ाने अपने-आप भर जाएँगे। या सीधे नीचे भरिए।</p></div><div class="kn-r"><label class="kn-l" for="ldQ">सवाल</label><textarea id="ldQ" class="kn-i" rows="2" maxlength="300"></textarea></div><div class="ld-two"><div class="kn-r"><label class="kn-l" for="ldName">नाम</label><input id="ldName" class="kn-i" maxlength="40"></div><fieldset class="kn-r" data-dmy><legend>जन्म तिथि</legend><div class="kn-d"><label><span>दिन</span><input data-d type="text" inputmode="numeric" maxlength="2" class="kn-i"></label><label><span>महीना</span><select data-m class="kn-i"><option value="">चुनें</option></select></label><label><span>साल</span><input data-y type="text" inputmode="numeric" maxlength="4" class="kn-i"></label></div><p class="kn-e" role="alert" hidden></p><input type="hidden" id="ldDob"></fieldset><div class="kn-r"><label class="kn-l" for="ldTime">जन्म समय <small>न हो तो ख़ाली</small></label><input id="ldTime" type="time" class="kn-i"></div><div class="kn-r"><label class="kn-l" for="ldPlace">जन्म का शहर</label><div class="gm-pl"><input id="ldPlace" class="kn-i" autocomplete="off" spellcheck="false" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="ldPl"><ul id="ldPl" role="listbox" hidden></ul></div></div><div class="kn-r"><label class="kn-l" for="ldSex">पुरुष या स्त्री</label><select id="ldSex" class="kn-i"><option value="">पता नहीं</option><option value="male">पुरुष</option><option value="female">स्त्री</option></select></div><div class="kn-r"><label class="kn-l" for="ldLang">उत्तर की भाषा</label><select id="ldLang" class="kn-i"><option value="hi">हिंदी</option><option value="en">English</option><option value="bn">বাংলা</option></select></div></div><p class="kn-e" id="ldE" role="alert" hidden></p><div class="gm-go"><button class="kn-btn">नंबर लगाइए</button><button type="button" class="kn-btn line" data-first>सबसे पहले बुलाइए</button></div></form>' +
      '<details class="ld-d"><summary>सेटिंग</summary><div class="ld-set"><label>कितनी देर<select id="ldMin" class="kn-i">' + [[15, "15 मिनट, जाँच के लिए"], [60, "1 घंटा"], [75, "1 घंटा 15 मिनट"], [90, "डेढ़ घंटा"]].map(function (x) { return '<option value="' + x[0] + '">' + x[1] + "</option>"; }).join("") + '</select></label><label>आवाज़<select id="ldV" class="kn-i">' + VO.map(function (x) { return '<option value="' + x[0] + '">' + x[1] + "</option>"; }).join("") + '</select></label><label>बोलने की रफ़्तार<select id="ldSp" class="kn-i">' + [[1, "सामान्य"], [1.05, "ज़रा तेज़"], [1.1, "थोड़ी तेज़"], [1.2, "तेज़"], [1.3, "और तेज़"], [1.45, "बहुत तेज़"]].map(function (x) { return '<option value="' + x[0] + '">' + x[1] + "</option>"; }).join("") + '</select></label><label class="ld-ck"><input type="checkbox" id="ldM"> पीछे हल्का सुर</label><label class="ld-ck"><input type="checkbox" id="ldX"> ख़ाली समय में उदाहरण कुंडली</label><label class="ld-ck"><input type="checkbox" id="ldG"> चैट के साथ खेल, सवाल और वोट, हर 3 से 4 मिनट</label></div></details>' +
      '<details class="ld-d"><summary>YouTube पर क्या लिखें</summary><div class="kn-r"><label class="kn-l" for="ldYt">टाइटल</label><textarea id="ldYt" class="kn-i" rows="2" readonly></textarea><label class="kn-l" for="ldYd">डिस्क्रिप्शन</label><textarea id="ldYd" class="kn-i" rows="9" readonly></textarea></div><div class="gm-go"><button type="button" class="kn-btn line" data-cp="ldYt">टाइटल कॉपी</button><button type="button" class="kn-btn line" data-cp="ldYd">डिस्क्रिप्शन कॉपी</button></div></details>' +
      '<details class="ld-d"><summary>लाइव कैसे चलाएँ</summary><ol><li>Streamlabs में Settings, Video: Base और Output दोनों <b>720x1280</b>, FPS 30। इससे लाइव खड़ा (9:16) जाएगा।</li><li>ऊपर “बैकग्राउंड में” चुनिए और लिंक को Browser Source में डालिए। यह एक ही बार करना है। Browser Source में “Shutdown source when not visible” और “Refresh when scene becomes active” बंद रखिए।</li><li>यहाँ “Streamlabs जुड़ गया” दिखे, तब Go Live दबाइए। टाइटल और डिस्क्रिप्शन ऊपर से कॉपी कीजिए।</li><li>यहाँ “लाइव शुरू कीजिए” दबाइए। बाकी अपने-आप चलेगा, बटन का असर 5 से 10 सेकंड में दिखता है।</li><li>Mixer में लाइव की आवाज़ Browser Source के नाम से आती है। <b>Desktop Audio और Mic बंद</b> रखिए, तब लैपटॉप की कोई और आवाज़ लाइव में नहीं जाएगी।</li><li>Streamlabs खुला रखिए। Chrome, यह पेज या कोई भी खिड़की बंद या छोटी कर सकते हैं।</li><li>YouTube Studio में “Altered content” पर “Yes” चुनिए, क्योंकि आवाज़ AI की है।</li></ol></details>';
    if (TA) { [$("#ldRaw").closest(".kn-r"), $("#ldF [data-dmy]"), $("#ldTime").closest(".kn-r"), $("#ldPlace").closest(".kn-r"), $("#ldSex").closest(".kn-r"), $("#ldLang").closest(".kn-r")].forEach(function (z) { z.hidden = true; }); }
    var f = $("#ldF"), pl = $("#ldPlace"); window.JTDmy.init(R); J.placeSearch(pl, $("#ldPl")); $("#ldL").addEventListener("click", act); $("#ldL").addEventListener("change", edit);
    $("[data-go]").addEventListener("click", function () { start(); }); $("[data-stop]").addEventListener("click", function () { if (confirm("लाइव ख़त्म करें? पहले समापन के शब्द बोले जाएँगे।")) { if (far()) order("stop"); else stop(); } });
    $("[data-pause]").addEventListener("click", function () { if (far()) { var p = !(RS && RS.paused); if (RS) RS.paused = p; hold = { p: p, t: Date.now() + 9000 }; order(p ? "pause" : "go"); } else pause(!paused); }); $("[data-skip]").addEventListener("click", function () { if (far()) order("skip"); else next1(); });
    var CHIP = EN ? ["Thank you all for being here. Your trust means a lot to me.", "If you have a question, do not be shy. Write it in the chat.", "If this helps you, please like the live and send it to one friend."] : ["आप सबका साथ देने के लिए दिल से धन्यवाद।", "मन में सवाल हो तो झिझकिए मत, चैट में लिख दीजिए।", "लाइव अच्छा लगे तो लाइक कीजिए और किसी एक अपने को भेजिए।", "डरिए मत, ज्योतिष रास्ता दिखाने के लिए है, डराने के लिए नहीं।"];
    CHIP.forEach(function (t) { var b = document.createElement("button"); b.type = "button"; b.textContent = t; b.addEventListener("click", function () { $("#ldMt").value = t; $("#ldMt").focus(); }); $("#ldMc").appendChild(b); });
    $("[data-mine]").addEventListener("click", function () { var t = $("#ldMt").value.trim(), F = far(); if (t.length < 2) { $("#ldMs").textContent = "पहले ऊपर अपनी बात लिखिए।"; return; } if (!(F ? RS && RS.on : on)) { $("#ldMs").textContent = "लाइव चल रहा हो, तभी सुनाया जा सकता है।"; return; } MSG = Date.now(); $("#ldMt").value = ""; if (F) { order("mine", t); $("#ldMs").textContent = "भेज दिया, अगले ठहराव पर सुनाया जाएगा।"; } else mine(t); });
    $("[data-stage]").addEventListener("click", function () { stage = window.open("live-stage.html", "jtlive", "popup,left=0,top=0,width=" + Math.round((screen.availHeight - 60) * 9 / 16) + ",height=" + (screen.availHeight - 60)); if (!stage) warn("Chrome ने नई खिड़की रोक दी। ऊपर पते की पट्टी में उसे Allow कीजिए।"); });
    var link = function (b, renew) { var o = b.textContent; line("pass", { renew: renew }).then(function (r) { var u = "https://jyotishtark.in/live-air.html#" + r.pass; return navigator.clipboard.writeText(u).then(function () { b.textContent = renew ? "नया लिंक कॉपी हो गया" : "कॉपी हो गया"; }, function () { window.prompt("यह लिंक कॉपी कीजिए", u); }); }).catch(function () { b.textContent = "नहीं हुआ, फिर दबाइए"; }).then(function () { setTimeout(function () { b.textContent = o; }, 2600); }); };
    $("[data-link]").addEventListener("click", function () { link(this, false); }); $("[data-renew]").addEventListener("click", function () { if (confirm("पुराना लिंक बंद हो जाएगा। नया लिंक Streamlabs में फिर से डालना होगा। बदलें?")) link(this, true); });
    R.querySelectorAll("[name=ldWh]").forEach(function (r) { r.checked = (r.value === "bg") === far(); r.addEventListener("change", function () { if (on) { r.checked = false; R.querySelector("[name=ldWh][value=chrome]").checked = true; warn("पहले चलता हुआ लाइव ख़त्म कीजिए, फिर बदलिए।"); return; } ls("jt_live_where", r.value); RS = null; ytSync(); warn(""); top(); paint(); peek(); }); });
    R.querySelectorAll("[name=ldSh]").forEach(function (q) { q.checked = q.value === SEL; q.addEventListener("change", function () { if (on || (RS && RS.on)) { R.querySelector("[name=ldSh][value=" + SEL + "]").checked = true; warn("पहले चलता हुआ लाइव ख़त्म कीजिए, फिर भाषा बदलिए।"); return; } ls("jt_live_show", q.value); location.reload(); }); });
    ["#ldMin", "#ldV", "#ldSp", "#ldM", "#ldX", "#ldG"].forEach(function (q) { $(q).addEventListener("change", function () { setTimeout(function () { if (far() && RS && RS.on) order("cfg", cfg()); }, 50); }); });
    [["#ldWt", "watch", "1", "0"], ["#ldCt", "catch", "1", "0"], ["#ldOl", "look", "old", "new"]].forEach(function (z) { var e = $(z[0]), v = ls("jt_live_" + z[1]) || (z[1] === "catch" ? "1" : z[1] === "look" ? "new" : "0"); e.checked = v === z[2]; e.addEventListener("change", function () { ls("jt_live_" + z[1], this.checked ? z[2] : z[3]); if (far()) { if (RS && RS.on) order("cfg", cfg()); } else setCfg(cfg()); }); });
    $("#ldO").addEventListener("change", function () { open = this.checked; line("open", { open: open }).catch(function () { warn("यह बदलाव सेव नहीं हुआ, फिर दबाइए।"); }); });
    $("#ldMin").value = ls("jt_live_min") || "75"; $("#ldMin").addEventListener("change", function () { ls("jt_live_min", this.value); top(); }); $("#ldV").value = voice(); $("#ldV").addEventListener("change", function () { ls("jt_live_voice" + KY, this.value); });
    $("#ldSp").value = String(speed()); $("#ldSp").addEventListener("change", function () { ls("jt_live_sp" + KY, this.value); if (el) el.playbackRate = speed(); }); $("#ldM").checked = ls("jt_live_mu") !== "0"; $("#ldM").addEventListener("change", function () { ls("jt_live_mu", this.checked ? "1" : "0"); if (on) hum(this.checked); }); $("#ldG").checked = ls("jt_live_game") !== "0"; $("#ldG").addEventListener("change", function () { ls("jt_live_game", this.checked ? "1" : "0"); }); $("#ldX").checked = ls("jt_live_noex") !== "1"; $("#ldX").addEventListener("change", function () { ls("jt_live_noex", this.checked ? "0" : "1"); });
    $("#ldYt").value = TA ? EV.title : EN ? "🔴 LIVE Vedic Astrology Reading | Ask One Question, Get Your Birth Chart Read Free" : "🔴 LIVE मुफ़्त कुंडली विश्लेषण | अपना सवाल पूछिए | ज्योतिष तर्क"; yd();
    R.querySelectorAll("[data-cp]").forEach(function (b) { b.addEventListener("click", function () { var t = $("#" + b.dataset.cp), o = b.textContent; navigator.clipboard.writeText(t.value).then(function () { b.textContent = "कॉपी हो गया"; setTimeout(function () { b.textContent = o; }, 1800); }, function () { t.select(); }); }); });
    $("#ldRaw").addEventListener("input", function () { if (this.value.trim().length < 12) return; var p = window.JTLiveParse(this.value), got = [];
      if (p.q) { $("#ldQ").value = p.q.slice(0, 300); got.push("सवाल"); if (/[\u0980-\u09FF]/.test(p.q)) $("#ldLang").value = "bn"; } if (p.name) { $("#ldName").value = p.name.slice(0, 40); got.push("नाम"); } if (p.dob) { $("#ldDob").value = p.dob; f.querySelector("[data-dmy]").jt.from(); got.push("तिथि"); } if (p.time) { $("#ldTime").value = p.time; got.push("समय"); } if (p.pick) { pl.value = p.pick.label; pl.dataset.lat = p.pick.lat; pl.dataset.lng = p.pick.lng; got.push("शहर"); } if (p.gender) $("#ldSex").value = p.gender;
      $("#ldRn").textContent = (got.length ? "भर गया: " + got.join(", ") + "। एक नज़र देख लीजिए।" : "इसमें से कुछ नहीं मिला, नीचे ख़ुद भरिए।") + (p.vague ? " समय सुबह का है या रात का, पूछ लीजिए।" : "") + (got.length && !p.pick ? " शहर सूची से चुनिए।" : ""); });
    var send = function (first1) { var e = $("#ldE"), bad = $("#ldQ").value.trim().length < 4 ? "सवाल लिखिए।" : !$("#ldName").value.trim() ? "नाम लिखिए।" : !TA && f.querySelector("[data-dmy]").jt.check(true) ? "जन्म तिथि देखिए।" : !TA && !pl.dataset.lat ? "शहर सूची में से चुनिए।" : ""; e.textContent = bad; e.hidden = !bad; if (bad) return; var b = f.querySelector("button.kn-btn"); b.disabled = true;
      line("join", { name: $("#ldName").value, dob: $("#ldDob").value, time: $("#ldTime").value, place: pl.value, lat: +pl.dataset.lat, lng: +pl.dataset.lng, gender: $("#ldSex").value, q: $("#ldQ").value, nums: TA ? EV.three($("#ldQ").value) : undefined, lang: $("#ldLang").value, top: first1 }).then(function (r) { f.reset(); delete pl.dataset.lat; $("#ldDob").value = ""; $("#ldRn").textContent = "नंबर " + r.no + " लग गया।"; if (far()) order(first1 ? "call" : "load", r.id); else if (first1) call = r.id; return load(); }).catch(function (x) { e.textContent = "नंबर नहीं लगा, फिर दबाइए।" + (x && x.error ? " (" + x.error + ")" : ""); e.hidden = false; }).then(function () { b.disabled = false; }); };
    $("[data-yl]").addEventListener("click", ytLink); $("[data-yo]").addEventListener("click", function () { if (confirm(CH + " चैनल की अनुमति हटा दें? फिर से जोड़ने तक चैट अपने-आप नहीं पढ़ी जाएगी।")) ytApi("off").then(function (r) { if (r && r.other === false) warn("Google ने दूसरे चैनल की अनुमति भी हटा दी। उस शो में जाकर उसे फिर से जोड़ दीजिए।"); ytState(); ytSync(); if (far()) order("yt"); }, function () { warn("नहीं हटा, फिर दबाइए।"); }); }); $("#ldYk").addEventListener("change", function () { ls("jt_live_yt", this.checked ? "1" : "0"); ytPaint(); ytSync(); if (far()) order("cfg", cfg()); });
    if (!AIR && !window.google) { var gs = document.createElement("script"); gs.src = "https://accounts.google.com/gsi/client"; gs.async = true; document.head.appendChild(gs); }
    f.addEventListener("submit", function (e) { e.preventDefault(); send(false); }); $("[data-first]").addEventListener("click", function () { send(true); }); paint(); top();
  }
  function yd() { var e = $("#ldYd"); if (e && TA) { e.value = EV.about(form ? LINK : ""); return; } if (e && EN) { e.value = "Ask one question and get your Vedic birth chart read live, free of charge. Every answer comes with the reason, in plain English.\n\n" + (form ? "👉 HOW TO ASK: write your name, date of birth, birth time, birth city and one question in the live chat, in any order.\n🔒 Everyone can read the chat. To keep your birth details private, use this form: https://" + LINK + "\n(On the screen we show only your first name, your question and the chart.)\n\n" : "") + "🎯 In between: a quiz, guess the planet, true or myth, and you vote for the next story.\n🪐 Free birth chart: https://jyotishtark.in/en/kundali-form\n\nThe readings and the voice are made with AI from real Vedic calculations. They are guidance, not a promise. For health, legal and money decisions please ask a doctor, a lawyer or an adviser.\n\n#vedicastrology #birthchart #astrologylive #jyotish #horoscope"; return; } if (e) e.value = "ज्योतिष तर्क पर आपकी जन्म कुंडली देखकर लाइव उत्तर मिलता है, बिल्कुल मुफ़्त।\n\n" + (form ? "👉 सवाल कैसे पूछें: नाम, जन्म तारीख़, समय, शहर और एक सवाल लाइव चैट में लिखिए।\n🔒 चैट सबको दिखती है। जानकारी निजी रखनी हो तो यहाँ भरिए: https://" + LINK + "\n(वहाँ की जन्म जानकारी दर्शकों को नहीं दिखती, स्क्रीन पर सिर्फ़ पहला नाम और सवाल आता है।)\n\n" : "") + "🪐 अपनी पूरी कुंडली मुफ़्त बनाइए: https://jyotishtark.in/kundali-form.html\n\nआवाज़ और उत्तर AI ने वैदिक गणना से तैयार किए हैं। यह मार्गदर्शन है, पक्का वादा नहीं। बीमारी, कोर्ट और निवेश के फ़ैसले डॉक्टर, वकील और जानकार से पूछकर लीजिए।\n\n#ज्योतिष #कुंडली #jyotish #kundali #live"; }
  addEventListener("beforeunload", function (e) { if (on && !AIR) { e.preventDefault(); e.returnValue = ""; } });
  draw(); load(); if (!AIR) ytState(); ytSync(); if (!AIR) { setInterval(peek, 3000); peek(); }
  (TA ? Promise.resolve(EV.LIB) : fetch(EN ? "live-library-en.json?v=2" : "live-library.json?v=7").then(function (r) { return r.json(); })).then(function (r) { LIB = r; if (AIR) { var end = Number(ls("jt_air_end")) || 0, go = null; try { go = JSON.parse(ls("jt_air_go")); } catch (e) { /* none */ } ls("jt_air_go", ""); if (go && Date.now() - go.t < 60000) { end = 0; setCfg(go.v); load().then(function () { if (!on) start(); }); } report(); if (end - Date.now() > 60000) load().then(function () { start(true); t0 = end - Number(ls("jt_live_min") || 75) * 60000; }); }
    if (can() && !far()) { say(HELLO, SHOW, 20, true).catch(function () { /* made at the start */ }); keep(24); } }).catch(function (e) { console.error(e); });   // opened a few minutes early, the page already has its first ten minutes of voice
  // the visitors' form appears on the screen only once it is really on the website
  fetch(TA ? "en/live-tarot.html" : EN ? "en/live.html" : "live.html", { method: "HEAD", cache: "no-store" }).then(function (r) { form = r.ok; yd(); }).catch(function () { /* stays off */ });
  window.JTLive = { games: function () { return GM; }, fresh: fresh, mem: function () { return MEM; }, stock: stock, unit: unit, PL: function () { return PL.map(function (u) { return u.ex ? "ex" : u.kind + " " + u.i + "/" + u.c.length + " " + u.q; }); }, state: function () { return { on: on, talking: !!src && !paused, now: now && now.no, line: LINE.map(function (w) { return [w.no, w.status, P[w.id] && P[w.id].state]; }), spoken: spoken, scene: scene, segs: now && P[now.id] && P[now.id].segs.map(function (s) { return s.say; }) }; }, spell: spell, clean: clean, care: care, places: places, _p: P };
})();
