/* Jyotish Tark — vastu-calculator.html (hi, en, bn). Rooms are put on a map with north on top, by hand or from a photo; the rules are in vastu-engine.js. */
(function () {
  "use strict";
  var P = window.JTVP, V = window.JTVastu, T = P.T, esc = P.esc, L = P.EN ? 1 : P.BN ? 2 : 0, $ = function (s) { return document.querySelector(s); };
  var CELLS = ["NW", "N", "NE", "W", "C", "E", "SW", "S", "SE"], MAIN = ["kitchen", "pooja", "master", "bedroom", "kids", "toilet", "bath", "living", "dining", "stairs"], MORE = ["guest", "study", "store", "locker", "water", "tank", "electric", "septic", "parking", "basement", "balcony", "open"];
  var IC = { kitchen: "🔥", pooja: "🪔", master: "🛏️", bedroom: "🛏️", kids: "🧸", guest: "🧳", toilet: "🚽", bath: "🚿", dining: "🍽️", living: "🛋️", study: "📚", store: "📦", locker: "🔒", stairs: "🪜", water: "💧", tank: "🛢️", electric: "⚡", septic: "⚙️", parking: "🚗", basement: "⬇️", balcony: "🌤️", open: "🌿", shape: "📐", slope: "📐", head: "🛏️", vedha: "🚪" };
  var S = { rooms: [], door: {}, front: [] }, cur = "NE";
  try { var old = JSON.parse(P.ls("jt-vastu") || "null"); if (old && Array.isArray(old.rooms)) S = Object.assign(S, old); } catch (e) { /* */ }
  S.rooms = S.rooms.filter(function (r) { return V.rooms[r.t] && V.dirNames[r.dir]; });
  function cellOf(d) { return CELLS[{ C: 4, N: 1, NNE: 1, NE: 2, ENE: 2, E: 5, ESE: 5, SE: 8, SSE: 8, S: 7, SSW: 7, SW: 6, WSW: 6, W: 3, WNW: 3, NW: 0, NNW: 0 }[d]]; }
  function dn(d) { return V.dirNames[d][L]; }
  function sh(d) { return d === "C" ? T("बीच", "Centre", "মাঝখান") : cap(dn(d).replace(/^the /, "").split(" (")[0]); }
  function cap(s) { return P.EN ? s.charAt(0).toUpperCase() + s.slice(1) : s; }
  function num(n) { return P.BN ? String(n).replace(/\d/g, function (d) { return "০১২৩৪৫৬৭৮৯"[d]; }) : n; }
  function rn(t) { return cap(V.rooms[t].n[L].split(" (")[0]); }
  function save() { P.ls("jt-vastu", JSON.stringify(S)); }
  function inCell(c) { return S.rooms.filter(function (r) { return cellOf(r.dir) === c; }); }
  // ---------- the map ----------
  function map() {
    $("#vsMap").innerHTML = CELLS.map(function (c) {
      var rs = inCell(c); return '<button type="button" data-c="' + c + '" aria-pressed="' + (c === cur) + '"><b>' + esc(sh(c)) + "</b>" + (rs.length ? "<span>" + rs.map(function (r) { return '<i aria-hidden="true">' + IC[r.t] + "</i> " + esc(rn(r.t)); }).join("<br>") + "</span>" : '<em aria-hidden="true">+</em>') + "</button>";
    }).join("");
    $("#vsPick").innerHTML = "<h3>" + T(esc(dn(cur)) + " में क्या है?", "What is in the " + esc(dn(cur).replace(/^the /, "")) + "?", esc(dn(cur)) + "-এ কী আছে?") + '</h3><div class="vs-ch">' + chips(MAIN) + "</div><details" + (S.more ? " open" : "") + "><summary>" + T("और जगहें", "More places", "আরও জায়গা") + '</summary><div class="vs-ch">' + chips(MORE) + "</div></details>";
    var n = S.rooms.length; $("#vsN").textContent = n ? T(n + " जगहें चुनीं", n + (n === 1 ? " place chosen" : " places chosen"), num(n) + "টি জায়গা বাছা হয়েছে") : ""; $("#vsClear").hidden = !n;
  }
  function chips(l) { var h = inCell(cur); return l.map(function (t) { return '<button type="button" data-r="' + t + '" aria-pressed="' + h.some(function (r) { return r.t === t; }) + '"><i aria-hidden="true">' + IC[t] + "</i>" + esc(rn(t)) + "</button>"; }).join(""); }
  $("#vsMap").addEventListener("click", function (e) { var b = e.target.closest("[data-c]"); if (!b) return; cur = b.dataset.c; map(); $('#vsMap [data-c="' + cur + '"]').focus({ preventScroll: true }); var r = $("#vsPick").getBoundingClientRect(); if (r.top > innerHeight - 160) $("#vsPick").scrollIntoView({ block: "center", behavior: "smooth" }); });
  $("#vsPick").addEventListener("click", function (e) {
    var b = e.target.closest("[data-r]"); if (!b) return; var t = b.dataset.r, had = S.rooms.some(function (r) { return r.t === t && cellOf(r.dir) === cur; });
    S.more = !!($("#vsPick details") || {}).open;
    S.rooms = had ? S.rooms.filter(function (r) { return !(r.t === t && cellOf(r.dir) === cur); }) : S.rooms.concat({ t: t, dir: cur }); save(); map(); hideOut(); var x = $('#vsPick [data-r="' + t + '"]'); if (x) x.focus({ preventScroll: true });
  });
  $("#vsClear").addEventListener("click", function () { S = { rooms: [], door: {}, front: [] }; save(); map(); door(); extras(); hideOut(); });
  // ---------- the door: which wall, which of its eight parts ----------
  var CN = { E: ["NE", "SE"], S: ["SE", "SW"], W: ["SW", "NW"], N: ["NW", "NE"] };
  function door() {
    document.querySelectorAll('[name="vsDoor"]').forEach(function (r) { r.checked = r.value === (S.door.side || ""); });
    var w = $("#vsPart"), s = S.door.side; w.hidden = !s; if (!s) return;
    w.innerHTML = '<p class="kn-l">' + T("द्वार इस दीवार के किस हिस्से में है?", "In which part of this wall is the door?", "দরজা এই দেওয়ালের কোন অংশে?") + '</p><div class="vs-bar" role="group">' + [1, 2, 3, 4, 5, 6, 7, 8].map(function (i) { return '<button type="button" data-p="' + i + '" aria-pressed="' + (S.door.p === i) + '" aria-label="' + T("भाग ", "part ", "ভাগ ") + num(i) + '">' + num(i) + "</button>"; }).join("") + '</div><p class="vs-ends"><span>' + esc(sh(CN[s][0])) + T(" कोना", " corner", " কোণ") + "</span><span>" + esc(sh(CN[s][1])) + T(" कोना", " corner", " কোণ") + "</span></p>";
  }
  $("#vsDoor").addEventListener("change", function (e) { if (e.target.name === "vsDoor") { S.door = e.target.value ? { side: e.target.value } : {}; save(); door(); hideOut(); } });
  $("#vsPart").addEventListener("click", function (e) { var b = e.target.closest("[data-p]"); if (b) { S.door.p = S.door.p === +b.dataset.p ? 0 : +b.dataset.p; save(); door(); hideOut(); } });
  // ---------- plot, sleeping, in front of the door ----------
  function extras() { ["shape", "slope", "head"].forEach(function (k) { $("#vs_" + k).value = S[k] || ""; }); document.querySelectorAll('[name="vsFront"]').forEach(function (c) { c.checked = S.front.indexOf(c.value) >= 0; }); }
  $("#vsMore").addEventListener("change", function (e) { var t = e.target; if (t.name === "vsFront") S.front = [].slice.call(document.querySelectorAll('[name="vsFront"]:checked')).map(function (c) { return c.value; }); else S[t.id.slice(3)] = t.value; save(); hideOut(); });
  // ---------- the phone's compass ----------
  var cOn = 0, cBtn = $("#vsComp");
  function heading(e) { var h = typeof e.webkitCompassHeading === "number" ? e.webkitCompassHeading : e.absolute && typeof e.alpha === "number" ? 360 - e.alpha : null; if (h == null) return; cOn = 2; var d = V.dirs[Math.round(((h % 360) + 360) % 360 / 45) % 8 * 2]; $("#vsCompOut").innerHTML = T("फ़ोन का ऊपरी सिरा अभी <b>" + esc(dn(d)) + "</b> की ओर है।", "The top of your phone points <b>" + esc(dn(d)) + "</b>.", "ফোনের উপরের দিক এখন <b>" + esc(dn(d)) + "</b> দিকে।"); }
  cBtn.addEventListener("click", function () {
    var start = function () { cOn = 1; addEventListener("deviceorientationabsolute", heading); addEventListener("deviceorientation", heading); $("#vsCompOut").textContent = T("फ़ोन को हथेली पर सपाट रखिए…", "Hold the phone flat on your palm…", "ফোনটি হাতের তালুতে সমান করে রাখুন…"); setTimeout(function () { if (cOn < 2) $("#vsCompOut").textContent = T("इस फ़ोन से दिशा नहीं मिली। फ़ोन का कंपास ऐप खोलिए, या याद कीजिए: सुबह सूरज पूर्व से निकलता है।", "No direction from this device. Open the compass app, or remember: the sun rises in the east.", "এই ফোন থেকে দিক পাওয়া গেল না। কম্পাস অ্যাপ খুলুন, বা মনে করুন: সূর্য পূর্বে ওঠে।"); }, 2500); P.ga("vastu_compass"); };
    try { if (window.DeviceOrientationEvent && DeviceOrientationEvent.requestPermission) DeviceOrientationEvent.requestPermission().then(function (r) { if (r === "granted") start(); }, function () { /* said no */ }); else start(); } catch (x) { start(); }
  });
  // ---------- a photo of the plan ----------
  var box = $("#vsPhoto"), see = null, sent = "", upWas = "";
  if (P.EU) box.hidden = true;
  $("#vsOk").addEventListener("change", function () { $("#vsFileL").classList.toggle("off", !this.checked); $("#vsFile").disabled = !this.checked; });
  $("#vsFile").addEventListener("change", function () {
    var f = this.files && this.files[0], m = $("#vsPh"); this.value = ""; if (!f) return; m.innerHTML = '<p class="vp-w"><i></i>' + T("नक्शा पढ़ा जा रहा है…", "Reading the plan…", "নকশা পড়া হচ্ছে…") + "</p>";
    P.sendPhoto("vastu", f, 80000).then(function (j) {
      P.ga("vastu_photo", { ok: j.ok ? 1 : 0, why: j.error || "" });
      if (!j.ok) { m.innerHTML = '<p class="kn-e">' + (j.error === "no-plan" ? T("इस फ़ोटो में घर का नक्शा साफ़ नहीं दिखा। सीधी और रोशनी वाली फ़ोटो भेजिए, या नीचे ख़ुद चुन लीजिए।", "No clear floor plan in this photo. Send a straight, well-lit one, or choose by yourself below.", "এই ছবিতে বাড়ির নকশা স্পষ্ট নয়। সোজা ও আলোয় তোলা ছবি দিন, বা নিচে নিজে বেছে নিন।") : esc(P.err(j.error))) + "</p>"; return; }
      see = j; var up = V.fromPhoto(j), b = up ? up.up : ""; m.innerHTML = '<label class="kn-l" for="vsUp">' + T("नक्शे में ऊपर की ओर कौन सी दिशा है?", "Which direction is at the top of the plan?", "নকশার উপরের দিকে কোন দিক?") + '</label><select id="vsUp" class="kn-i"><option value="">' + T("चुनिए", "Choose", "বাছুন") + "</option>" + [0, 45, 90, 135, 180, 225, 270, 315].map(function (a) { return '<option value="' + a + '">' + esc(dn(V.dirs[a / 22.5])) + "</option>"; }).join("") + '</select><p class="kn-n">' + (up ? T("हमें लगा कि ऊपर <b>" + esc(dn(V.dirs[b / 22.5])) + "</b> है। नक्शे के N वाले तीर से मिलाकर चुनिए।", "It looks as if the top is <b>" + esc(dn(V.dirs[b / 22.5])) + "</b>. Check it with the N arrow on the plan and choose.", "মনে হচ্ছে উপরে <b>" + esc(dn(V.dirs[b / 22.5])) + "</b>। নকশার N তীরের সঙ্গে মিলিয়ে বাছুন।") : T("नक्शे पर N का निशान देखिए, या घर में सुबह के सूरज की ओर पूर्व मानिए।", "Look for an N on the plan, or take the morning sun as east.", "নকশায় N চিহ্ন দেখুন, বা সকালের সূর্যের দিককে পূর্ব ধরুন।")) + '</p><button type="button" class="kn-btn" id="vsUse" disabled>' + T(j.rooms.length + " कमरे नक्शे पर रखिए", "Put " + j.rooms.length + " rooms on the map", num(j.rooms.length) + "টি ঘর ম্যাপে বসান") + "</button>"; P.kept(m, j.pid);
    });
  });
  box.addEventListener("change", function (e) { if (e.target.id === "vsUp") $("#vsUse").disabled = e.target.value === ""; });
  box.addEventListener("click", function (e) {
    if (e.target.id !== "vsUse" || !see) return; upWas = $("#vsUp").value; var p = V.fromPhoto(see, +$("#vsUp").value);
    S.rooms = []; p.rooms.forEach(function (r) { var d = V.dirOf(r.x, r.y, p.up); if (!S.rooms.some(function (x) { return x.t === r.t && x.dir === d; })) S.rooms.push({ t: r.t, dir: d }); });
    S.door = p.door ? { side: p.door.side, p: Math.min(8, Math.floor(p.door.at * 8) + 1) } : {}; S.photo = 1; sent = ""; save(); map(); door(); hideOut();
    $("#vsPh").innerHTML = '<p class="kn-n ok">' + T("कमरे नीचे नक्शे पर आ गए। हर खाना एक बार देख लीजिए, ग़लत हो तो बदल दीजिए।", "The rooms are on the map below. Look at every square once and change what is wrong.", "ঘরগুলি নিচের ম্যাপে বসেছে। প্রতিটি খোপ একবার দেখুন, ভুল হলে বদলান।") + "</p>"; P.kept($("#vsPh"), see.pid); $("#vsMapH").scrollIntoView({ behavior: "smooth" });
  });
  // ---------- the result ----------
  function plan() { var p = { rooms: S.rooms, shape: S.shape, slope: S.slope, head: S.head, front: S.front }; if (S.door.side) p.door = S.door.p ? { side: S.door.side, at: (S.door.p - 0.5) / 8 } : { side: S.door.side }; return p; }
  function hideOut() { var o = $("#vsOut"); if (!o.hidden) { o.hidden = true; o.innerHTML = ""; } }
  var W = { good: [T("अच्छा", "good", "ভালো"), "✓"], ok: [T("साधारण", "ordinary", "সাধারণ"), "○"], fix: [T("सुधार", "to improve", "সংশোধন"), "!"] };
  function row(r) { return '<li class="' + r.v + '"><b><i aria-hidden="true">' + (IC[r.t] || "🚪") + "</i> " + esc(r.name || "") + '<span class="vs-v ' + r.v + '">' + W[r.v][0] + "</span></b><p>" + esc(r.text) + "</p>" + (r.todo ? '<p class="vs-do">' + esc(r.todo) + "</p>" : "") + "</li>"; }
  $("#vsGo").addEventListener("click", function () {
    var er = $("#vsErr"); er.hidden = S.rooms.length >= 2; if (S.rooms.length < 2) { er.textContent = T("कम से कम दो जगहें चुनिए, जैसे रसोई और शौचालय।", "Choose at least two places, for example kitchen and toilet.", "অন্তত দুটি জায়গা বাছুন, যেমন রান্নাঘর ও শৌচাগার।"); return; }
    if (see && see.pid && S.photo && sent !== see.pid) { sent = see.pid; P.choice(see.pid, { up: upWas, rooms: S.rooms, door: S.door }); }
    var p = plan(), j = V.judge(p, P.lang), o = $("#vsOut"), dot = P.EN ? "." : "।";
    var K = { door: T("मुख्य द्वार", "Main door", "প্রধান দরজা"), shape: T("भूखंड", "Plot", "জমি"), slope: T("ढलान", "Slope", "ঢাল"), head: T("सोने की दिशा", "Sleeping direction", "ঘুমের দিক"), vedha: T("द्वार के सामने", "In front of the door", "দরজার সামনে"), ext: "", cut: "" };
    var all = j.rooms.map(function (r) {
      var bs = r.best.join(", "), top = r.best.indexOf(r.where) >= 0, wh = r.where.replace(/^the /, ""), g = r.v === "good";
      var x = T(r.where + " में है। " + (g ? (top ? r.why + "।" : "यह भी अच्छी मानी गई जगह है।") : "इसके लिए अच्छी जगह: " + bs + "।"), "In the " + wh + ". " + (g ? (top ? cap(r.why) + "." : "This too is counted as a good place.") : "Good places for it: " + bs + "."), "জায়গা: " + r.where + "। " + (g ? (top ? r.why + "।" : "এটিও ভালো জায়গা ধরা হয়।") : "এর ভালো জায়গা: " + bs + "।"));
      return { t: r.t, v: r.v, w: r.w, name: cap(r.name), text: x + (r.today && !g ? " " + T("यह आज की प्रचलित मान्यता है।", "This is a practice of today.", "এটি আজকের প্রচলিত ধারণা।") : ""), todo: r.v === "fix" ? r.todo : "" }; })
      .concat(j.other.map(function (r) { return { t: r.k, v: r.v, w: 1, name: K[r.k] || "", text: P.BN ? num(r.t) : r.t, todo: r.v === "fix" ? r.todo : "" }; }));
    var g = function (v) { return all.filter(function (r) { return r.v === v; }).sort(function (a, b) { return b.w - a.w; }); }, fx = g("fix"), first = fx[0];
    o.hidden = false; o.innerHTML = '<h2 tabindex="-1">' + T(j.total + " में से " + j.good + " बातें अच्छी हैं", j.good + " of " + j.total + " points are good", num(j.total) + "টির মধ্যে " + num(j.good) + "টি বিষয় ভালো") + '</h2><p class="rp-lead">' + (first ? T("सबसे पहले <b>" + esc(first.name) + "</b> पर ध्यान दीजिए। तोड़-फोड़ की ज़रूरत नहीं है।", "Look at <b>" + esc(first.name) + "</b> first. Nothing has to be broken.", "প্রথমে <b>" + esc(first.name) + "</b> দেখুন। ভাঙাভাঙির দরকার নেই।") : T("कोई बड़ा सुधार नहीं चाहिए।", "Nothing important needs changing.", "বড় কোনো সংশোধন দরকার নেই।")) + "</p>" +
      '<div class="vs-map res" role="img" aria-label="' + T("घर का नक्शा, ऊपर उत्तर", "Map of the home, north on top", "বাড়ির ম্যাপ, উপরে উত্তর") + '">' + CELLS.map(function (c) { return "<div><b>" + esc(sh(c)) + "</b>" + j.rooms.filter(function (r) { return cellOf(r.dir) === c; }).map(function (r) { return '<span class="' + r.v + '">' + W[r.v][1] + " " + esc(rn(r.t)) + "</span>"; }).join("") + "</div>"; }).join("") + '</div><p class="vs-key"><span class="good">✓ ' + W.good[0] + '</span><span class="ok">○ ' + W.ok[0] + '</span><span class="fix">! ' + W.fix[0] + "</span></p>" +
      (fx.length ? "<h3>" + T("क्या सुधारें", "What to improve", "কী সংশোধন করবেন") + '</h3><ul class="vs-l">' + fx.map(row).join("") + "</ul>" : "") + (g("good").length ? "<h3>" + T("क्या अच्छा है", "What is good", "কী ভালো") + '</h3><ul class="vs-l">' + g("good").map(row).join("") + "</ul>" : "") + (g("ok").length ? "<details><summary>" + T("साधारण जगहें (" + g("ok").length + ")", "Ordinary places (" + g("ok").length + ")", "সাধারণ জায়গা (" + num(g("ok").length) + ")") + '</summary><ul class="vs-l">' + g("ok").map(row).join("") + "</ul></details>" : "") +
      '<div id="vsTalk"></div><div id="vsBuy"></div><p class="rp-sm vs-note">' + T("वास्तु एक परंपरा है, सिद्ध विज्ञान नहीं। दीवार, पिलर, गैस या बिजली का काम इंजीनियर या मिस्त्री से पूछकर ही करें।", "Vastu is a tradition, not proven science. Walls, pillars, gas and wiring are for an engineer or electrician.", "বাস্তু একটি ঐতিহ্য, প্রমাণিত বিজ্ঞান নয়। দেওয়াল, পিলার, গ্যাস বা বিদ্যুতের কাজ ইঞ্জিনিয়ার বা মিস্ত্রির পরামর্শে করুন।") + '</p><div class="gm-go"><a class="kn-btn" href="' + P.base() + 'consultation.html">' + T("ज्योतिषी से पूरे घर पर बात कीजिए", "Talk to the astrologer about the whole home", "জ্যোতিষীর সঙ্গে পুরো বাড়ি নিয়ে কথা বলুন") + '</a><button type="button" class="kn-lk" id="vsShare">' + T("परिणाम भेजिए", "Share the result", "ফল পাঠান") + "</button></div>";
    o.querySelector("h2").focus({ preventScroll: true }); o.scrollIntoView({ behavior: "smooth" }); P.ga("vastu_result", { rooms: S.rooms.length, fix: j.fix, photo: S.photo ? 1 : 0 });
    P.talk({ host: $("#vsTalk"), kind: "vastu", title: T("आपके घर की बात, आसान शब्दों में", "Your home in plain words", "আপনার বাড়ির কথা, সহজ ভাষায়"), facts: function () { return V.facts(p, P.lang); }, check: function (t) { return V.wrong(t, p, P.lang); },
      chips: [first ? T(first.name + " के लिए क्या करूँ?", "What should I do about the " + first.name.toLowerCase() + "?", first.name + " নিয়ে কী করব?") : T("घर में और क्या अच्छा कर सकते हैं?", "What else could be better?", "আর কী ভালো করা যায়?"), T("हम किराये पर रहते हैं, क्या करें?", "We live on rent. What can we do?", "আমরা ভাড়ায় থাকি, কী করব?"), T("पलंग और चूल्हा किस ओर रखें?", "Where should bed and stove go?", "খাট আর উনুন কোন দিকে রাখব?"), T("मुख्य द्वार पर क्या ध्यान रखें?", "What matters at the main door?", "প্রধান দরজায় কী খেয়াল রাখব?"), T("पढ़ाई की मेज़ कहाँ रखें?", "Where should the study desk go?", "পড়ার টেবিল কোথায় রাখব?"), T("भारी सामान कहाँ रखें?", "Where should heavy things go?", "ভারী জিনিস কোথায় রাখব?"), T("आईना कहाँ लगाएँ?", "Where should a mirror hang?", "আয়না কোথায় লাগাব?"), T("नया घर देखते समय क्या देखें?", "What should I look for in a new home?", "নতুন বাড়ি দেখার সময় কী দেখব?")] });
    if (window.JTVastuReport) window.JTVastuReport.offer($("#vsBuy"), p);
    $("#vsShare").addEventListener("click", function () { var t = T("मेरे घर का वास्तु: ", "Vastu of my home: ", "আমার বাড়ির বাস্তু: ") + o.querySelector("h2").textContent + "\n" + fx.map(function (r) { return "! " + r.name; }).join("\n"), u = location.origin + location.pathname, b = this; if (navigator.share) navigator.share({ text: t, url: u }).catch(function () { /* closed */ }); else if (navigator.clipboard) navigator.clipboard.writeText(t + "\n" + u).then(function () { b.textContent = T("कॉपी हो गया", "Copied", "কপি হয়েছে"); }); });
  });
  map(); door(); extras();
})();
