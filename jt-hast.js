/* Jyotish Tark — hast-rekha.html (hi, en, bn). One question at a time with pictures; a photo only marks a first guess. Meanings are in palm-engine.js. */
(function () {
  "use strict";
  var P = window.JTVP, H = window.JTPalm, T = P.T, esc = P.esc, L = P.EN ? 1 : P.BN ? 2 : 0, $ = function (s) { return document.querySelector(s); };
  function num(n) { return P.BN ? String(n).replace(/\d/g, function (d) { return "০১২৩৪৫৬৭৮৯"[d]; }) : n; }
  var UN = ["साफ़ नहीं दिखता", "Not clear", "স্পষ্ট নয়"], MID = ["बीच का", "In between", "মাঝামাঝি"];
  // feature: [question], [[value, label]...]
  var Q = {
    palm: [["हथेली कैसी है?", "What shape is the palm?", "তালু কেমন?"], [["square", "चौड़ाई और लंबाई बराबर", "As wide as it is long", "চওড়া ও লম্বা সমান"], ["long", "चौड़ाई से ज़्यादा लंबी", "Longer than wide", "চওড়ার চেয়ে লম্বা"]]],
    fingers: [["उँगलियाँ हथेली के मुक़ाबले कैसी हैं?", "How long are the fingers next to the palm?", "তালুর তুলনায় আঙুল কেমন?"], [["short", "छोटी", "Short", "ছোট"], ["medium"].concat(MID), ["long", "हथेली जितनी लंबी", "As long as the palm", "তালুর সমান লম্বা"]]],
    thumb: [["अँगूठा तर्जनी से सटाइए। कहाँ तक आता है?", "Hold the thumb against the index finger. How far does it reach?", "বুড়ো আঙুল তর্জনীর গায়ে রাখুন। কত দূর আসে?"], [["small", "उँगली की जड़ तक", "To the base of the finger", "আঙুলের গোড়া পর্যন্ত"], ["medium", "पहले पोर के बीच तक", "Halfway up the first section", "প্রথম পর্বের মাঝ পর্যন্ত"], ["large", "पहले जोड़ तक या ऊपर", "To the first joint or past it", "প্রথম গাঁট পর্যন্ত বা উপরে"]]],
    thumb_angle: [["हाथ ढीला छोड़िए। अँगूठा कितना खुलता है?", "Relax the hand. How far does the thumb open?", "হাত ঢিলে রাখুন। বুড়ো আঙুল কতটা খোলে?"], [["narrow", "हथेली के पास", "Close to the palm", "তালুর কাছে"], ["medium"].concat(MID), ["wide", "ख़ूब खुला", "Wide open", "বেশ খোলা"]]],
    cross: [["उँगलियों के नीचे कितनी लंबी आड़ी रेखाएँ हैं?", "How many long lines run across, below the fingers?", "আঙুলের নিচে কটি লম্বা আড়াআড়ি রেখা?"], [["two", "दो अलग रेखाएँ", "Two separate lines", "দুটি আলাদা রেখা"], ["one", "एक ही रेखा, आर-पार", "One line, side to side", "একটিই রেখা, এপার-ওপার"]]],
    heart_start: [["सबसे ऊपर वाली रेखा (हृदय रेखा) कहाँ तक जाती है?", "Where does the top line (heart line) reach?", "সবচেয়ে উপরের রেখা (হৃদয় রেখা) কোথায় যায়?"], [["jupiter", "तर्जनी के नीचे", "Under the index finger", "তর্জনীর নিচে"], ["between", "तर्जनी और मध्यमा के बीच", "Between index and middle", "তর্জনী ও মধ্যমার মাঝে"], ["saturn", "मध्यमा के नीचे", "Under the middle finger", "মধ্যমার নিচে"], ["fork", "सिरे पर शाखाएँ", "Branches at the end", "মাথায় শাখা"]]],
    heart_form: [["हृदय रेखा दिखती कैसी है?", "What does the heart line look like?", "হৃদয় রেখা দেখতে কেমন?"], [["deep", "गहरी, साफ़", "Deep and clear", "গভীর, পরিষ্কার"], ["thin", "पतली", "Thin", "সরু"], ["chained", "ज़ंजीर जैसी", "Like a chain", "শিকলের মতো"]]],
    head_start: [["बीच वाली रेखा (मस्तक रेखा) अँगूठे की ओर कहाँ से शुरू है?", "How does the middle line (head line) begin, on the thumb side?", "মাঝের রেখা (মস্তক রেখা) বুড়ো আঙুলের দিকে কীভাবে শুরু?"], [["joined_short", "जीवन रेखा को छूकर अलग", "Touches the life line, then parts", "জীবন রেখা ছুঁয়ে আলাদা"], ["joined_long", "दूर तक जुड़ी हुई", "Joined for some way", "অনেক দূর জোড়া"], ["apart", "शुरू से अलग", "Apart from the start", "শুরু থেকেই আলাদা"]]],
    head_slope: [["मस्तक रेखा किस ओर जाती है?", "Which way does the head line run?", "মস্তক রেখা কোন দিকে যায়?"], [["straight", "सीधी", "Straight", "সোজা"], ["slight", "थोड़ी झुकी", "Slightly down", "একটু ঢালু"], ["steep", "काफ़ी नीचे झुकी", "Well down", "অনেকটা নিচে"]]],
    head_length: [["मस्तक रेखा कितनी लंबी है?", "How long is the head line?", "মস্তক রেখা কত লম্বা?"], [["short", "बीच में ख़त्म", "Ends about the middle", "মাঝখানে শেষ"], ["medium"].concat(MID), ["long", "लगभग दूसरे किनारे तक", "Nearly to the other edge", "প্রায় অন্য ধার পর্যন্ত"]]],
    life_arc: [["अँगूठे के चारों ओर की रेखा (जीवन रेखा) कैसी घूमती है?", "How does the line around the thumb (life line) sweep?", "বুড়ো আঙুলের চারপাশের রেখা (জীবন রেখা) কেমন ঘোরে?"], [["close", "अँगूठे के पास", "Close to the thumb", "বুড়ো আঙুলের কাছে"], ["medium"].concat(MID), ["wide", "हथेली के बीच तक", "Out to mid-palm", "তালুর মাঝ পর্যন্ত"]]],
    life_form: [["जीवन रेखा दिखती कैसी है?", "What does the life line look like?", "জীবন রেখা দেখতে কেমন?"], [["deep", "गहरी", "Deep", "গভীর"], ["thin", "हल्की या ज़ंजीर जैसी", "Light or chained", "হালকা বা শিকলের মতো"]]],
    fate: [["मध्यमा की ओर जाती खड़ी रेखा (भाग्य रेखा) कहाँ से उठती है?", "Where does the upright line to the middle finger (fate line) rise?", "মধ্যমার দিকে যাওয়া খাড়া রেখা (ভাগ্য রেখা) কোথা থেকে ওঠে?"], [["wrist", "कलाई के पास, बीच से", "Middle, near the wrist", "কবজির কাছে, মাঝখান থেকে"], ["life", "जीवन रेखा के पास से", "Beside the life line", "জীবন রেখার পাশ থেকে"], ["moon", "छोटी उँगली की ओर, नीचे से", "Low on the little-finger side", "কড়ে আঙুলের দিকে, নিচ থেকে"], ["late", "हथेली के बीच से ऊपर", "From mid-palm up", "তালুর মাঝ থেকে উপরে"], ["none", "ऐसी रेखा नहीं है", "No such line", "এমন রেখা নেই"]]],
    sun: [["अनामिका के नीचे खड़ी रेखा (सूर्य रेखा) है?", "Is there an upright line under the ring finger (sun line)?", "অনামিকার নিচে খাড়া রেখা (সূর্য রেখা) আছে?"], [["present", "हाँ", "Yes", "হ্যাঁ"], ["no", "नहीं", "No", "না"]]] };
  var pid = "", pHand = "", S = { hand: "right", minor: false, seen: {}, guess: {} }, at = -1, keys = [];
  // ---------- the drawing: a left palm; the right one is its mirror ----------
  var HEART = { jupiter: "M70 66C56 69 38 66 30 53", between: "M70 66C58 69 44 66 36 50", saturn: "M70 66C60 68 48 65 42 54", fork: "M70 66C60 69 48 67 42 60M42 60L30 54M42 60L36 50M42 60L31 62" }, LIFE = { close: "M25 66C34 68 37 82 33 98", medium: "M25 66C40 68 45 82 40 98", wide: "M25 66C46 68 53 84 47 98" };
  var HEAD = { joined_short: "M25 66C38 68 50 74 62 79", joined_long: "M25 66C34 67 39 71 42 76Q52 79 63 84", apart: "M25 60C38 63 50 70 62 76", straight: "M25 66Q45 70 65 72", slight: "M25 66Q46 70 62 80", steep: "M25 66Q46 68 59 94", short: "M25 66Q36 68 46 73", medium: "M25 66Q44 69 57 77", long: "M25 66Q48 70 68 80" };
  var FATE = { wrist: "M45 98Q44 74 42 53", life: "M38 90Q42 74 42 53", moon: "M63 95Q49 78 42 53", late: "M44 74Q43 62 42 53" }, SUN = "M55 76Q54 64 53 54", ONE = "M25 62Q47 64 70 64";
  function pic(k, v) {
    var long = k === "palm" && v === "long", w = long ? 38 : 46, x0 = 47 - w / 2, top = 46, bot = k === "palm" && v === "square" ? 92 : 100, fl = k === "fingers" ? { short: 22, medium: 32, long: 41 }[v] : 32, ta0 = function (x) { return k === "thumb_angle" && x === "wide" ? 31 : 36; }, tl = k === "thumb" ? { small: 37, medium: 44, large: 52 }[v] : ta0(v) , ta = k === "thumb_angle" ? { narrow: -14, medium: -38, wide: -66 }[v] : k === "thumb" ? -6 : -40, fw = (w - 3) / 4, sh = "", i;
    var fh = [0.9, 1, 0.94, 0.74]; for (i = 0; i < 4; i++) sh += '<rect x="' + (x0 + i * (fw + 1)).toFixed(1) + '" y="' + (top - fl * fh[i]).toFixed(1) + '" width="' + fw.toFixed(1) + '" height="' + (fl * fh[i] + 12).toFixed(1) + '" rx="' + (fw / 2).toFixed(1) + '"/>';
    sh += '<rect x="' + x0 + '" y="' + top + '" width="' + w + '" height="' + (bot - top) + '" rx="10"/><rect x="' + (x0 - 1) + '" y="' + (84 - tl) + '" width="12" height="' + (tl + 6) + '" rx="6" transform="rotate(' + ta + " " + (x0 + 7) + ' 84)"/>';
    var heart = HEART.between, head = HEAD.slight, life = LIFE.medium, hot = "", dim = [], hw = 2.6, chain = "";
    if (k === "cross" && v === "one") { hot = ONE; dim = [life]; } else if (k === "cross") { hot = heart + HEAD.slight; dim = [life]; }
    else if (k === "heart_start") { hot = HEART[v]; dim = [head, life]; } else if (k === "heart_form") { hot = heart; dim = [head, life]; hw = v === "deep" ? 3.6 : 1.1; if (v === "chained") chain = "1"; }
    else if (/^head_/.test(k)) { hot = HEAD[v]; dim = [heart, life]; } else if (k === "life_arc") { hot = LIFE[v]; dim = [heart, head]; } else if (k === "life_form") { hot = life; dim = [heart, head]; hw = v === "deep" ? 3.6 : 1.1; }
    else if (k === "fate") { hot = FATE[v] || ""; dim = [heart, head, life]; } else if (k === "sun") { hot = v === "present" ? SUN : ""; dim = [heart, head, life]; } else if (k !== "palm") dim = [heart, head, life];
    var line = function (d, c, n, x) { return d ? '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + n + '" stroke-linecap="round" stroke-linejoin="round"' + (x || "") + "/>" : ""; };
    if (k === "thumb") chain = line("M" + (x0 + 1) + " 34h" + (fw - 2).toFixed(1), "#B3261E", 1.8); return '<svg viewBox="0 0 84 104" aria-hidden="true"><g' + (S.hand === "right" ? ' transform="matrix(-1 0 0 1 84 0)"' : "") + '><g fill="#F6E3CB" stroke="#8A6A4A" stroke-width="2.4">' + sh + '</g><g fill="#F6E3CB">' + sh + "</g>" + line(dim.join(""), "#C9A27C", 1.5) + (k === "thumb" ? chain : chain ? line(hot, "#B3261E", 4.6, ' stroke-dasharray="0.1 4.6"') + line(hot, "#F6E3CB", 2, ' stroke-dasharray="0.1 4.6"') : line(hot, "#B3261E", hw)) + "</g></svg>";
  }
  // the whole hand with every confirmed line, for the report: "ink" on paper, "gold" on the cover
  function whole(s, hand, look) {
    var g = look === "gold", k = s.cross === "one", c = g ? ["#F4DC9B", "#F4DC9B", "#F4DC9B", "#D9B45F"] : ["#B3261E", "#1F5F8B", "#1F7A3F", "#8A5A12"], P2 = function (d, col, w, ch) { return d ? '<path d="' + d + '" fill="none" stroke="' + col + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"' + (ch ? ' stroke-dasharray="1.6 1.9"' : "") + "/>" : ""; };
    var fl = { short: 24, medium: 32, long: 40 }[s.fingers] || 32, tl = { small: 31, medium: 36, large: 42 }[s.thumb] || 36, ta = { narrow: -16, medium: -38, wide: -58 }[s.thumb_angle] || -38, sh = "", i, fh = [0.9, 1, 0.94, 0.74];
    for (i = 0; i < 4; i++) sh += '<rect x="' + (24 + i * 11.75) + '" y="' + (46 - fl * fh[i]).toFixed(1) + '" width="10.75" height="' + (fl * fh[i] + 12).toFixed(1) + '" rx="5.4"/>';
    sh += '<rect x="24" y="46" width="46" height="54" rx="10"/><rect x="23" y="' + (84 - tl) + '" width="12" height="' + (tl + 6) + '" rx="6" transform="rotate(' + ta + ' 31 84)"/>';
    var hs = HEAD[s.head_start === "joined_long" ? "joined_long" : s.head_slope || s.head_length || "slight"], lf = LIFE[s.life_arc || "medium"], f = g ? "#4A1219" : "#F6E3CB";
    return "<g" + (hand === "right" ? ' transform="matrix(-1 0 0 1 84 0)"' : "") + '><g fill="' + f + '" stroke="' + (g ? "#E9C878" : "#8A6A4A") + '" stroke-width="' + (g ? 1.8 : 2) + '">' + sh + '</g><g fill="' + f + '">' + sh + "</g>" + (k ? P2(ONE, c[0], 1.7) : P2(HEART[s.heart_start || "between"], c[0], s.heart_form === "thin" ? 0.9 : 1.7, s.heart_form === "chained") + P2(hs, c[1], 1.7)) + P2(lf, c[2], s.life_form === "thin" ? 0.9 : 1.8) + P2(FATE[s.fate], c[3], 1.5) + (s.sun === "present" ? P2(SUN, c[3], 1.3) : "") + "</g>";
  }
  window.JTHastPic = { whole: whole, one: function (k, v, hand) { var h = S.hand; S.hand = hand; var x = pic(k, v); S.hand = h; return x; } };
  // ---------- the questions ----------
  function list() { return Object.keys(Q).filter(function (k) { return !(S.minor && H.table[k].love) && !(S.seen.cross === "one" && /^(heart|head)_/.test(k)); }); }
  if (!$("#hrStep")) return;   // the report alone
  var step = $("#hrStep"), start = $("#hrStart"), out = $("#hrOut");
  function show() {
    keys = list(); if (at >= keys.length) return result(); if (at < 0) { step.hidden = true; start.hidden = false; return; }
    var k = keys[at], q = Q[k], g = S.guess[k], had = S.seen[k]; start.hidden = true; out.hidden = true; step.hidden = false;
    step.innerHTML = '<p class="kn-n">' + num(at + 1) + " / " + num(keys.length) + '</p><div class="hr-bar"><i style="width:' + Math.round(100 * at / keys.length) + '%"></i></div><h2 tabindex="-1">' + esc(q[0][L]) + '</h2><div class="hr-p" role="group">' + q[1].map(function (o) { return '<button type="button" data-v="' + o[0] + '" aria-pressed="' + (had ? had === o[0] : g === o[0]) + '">' + pic(k, o[0]) + "<b>" + esc(o[L + 1]) + "</b>" + (g === o[0] ? '<em>' + T("फ़ोटो में ऐसा दिखा", "Seen in the photo", "ছবিতে এমন দেখা গেছে") + "</em>" : "") + "</button>"; }).join("") + '</div><div class="hr-nav"><button type="button" class="kn-lk" data-go="back">' + T("पीछे", "Back", "পিছনে") + '</button><button type="button" class="kn-lk" data-go="skip">' + esc(UN[L]) + "</button></div>";
    var h = step.querySelector("h2"); h.focus({ preventScroll: true }); if (step.getBoundingClientRect().top < 60 || step.getBoundingClientRect().top > innerHeight / 2) step.scrollIntoView({ block: "start" });
  }
  step.addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    if (b.dataset.go === "back") at--; else { var k = keys[at]; if (b.dataset.go === "skip") delete S.seen[k]; else S.seen[k] = b.dataset.v; if (k === "cross" && S.seen.cross === "one") Object.keys(S.seen).forEach(function (x) { if (/^(heart|head)_/.test(x)) delete S.seen[x]; }); at++; }
    show();
  });
  // adults only: the full report, and the other hand for a comparison
  var first = null;   // { h, s }: the hand read before this one
  function store() {
    if (S.minor || !window.JTHastReport) return; var b = $("#hrBuy"), keep = function (s) { var o = {}; Object.keys(s).forEach(function (k) { if (s[k] && s[k] !== "medium" && s[k] !== "no") o[k] = s[k]; }); return o; };
    var me = { h: S.hand, s: keep(S.seen) }, main = first || me, oth = first ? me : null; if (oth && oth.h === main.h) { main = me; oth = null; }
    window.JTHastReport.offer(b, function () { var x = { h: main.h, s: main.s }; if (oth) x.o = oth.s; return x; });
    if (!oth) { var a = document.createElement("p"); a.innerHTML = '<button type="button" class="kn-lk">' + T("दूसरा हाथ भी मिलाइए, रिपोर्ट में तुलना आएगी", "Match your other hand too; the report will compare them", "অন্য হাতও মেলান, রিপোর্টে তুলনা থাকবে") + "</button>"; b.insertBefore(a, b.firstChild); a.firstChild.addEventListener("click", function () { first = me; S.seen = {}; S.guess = {}; var h = me.h === "left" ? "right" : "left"; $('[name="hrHand"][value="' + h + '"]').checked = true; S.hand = h; at = 0; out.hidden = true; show(); step.scrollIntoView({ block: "start" }); }); }
    else { var d = document.createElement("p"); d.className = "kn-n ok"; d.textContent = T("दोनों हाथ जुड़ गए। रिपोर्ट में तुलना का पन्ना होगा।", "Both hands are in. The report will have a page comparing them.", "দুই হাত যুক্ত হয়েছে। রিপোর্টে তুলনার পাতা থাকবে।"); b.insertBefore(d, b.firstChild); }
  }
  function begin() { S.hand = ($('[name="hrHand"]:checked') || {}).value || "right"; at = 0; show(); P.ga("palm_start", { photo: Object.keys(S.guess).length ? 1 : 0 }); }
  $("#hrGo").addEventListener("click", function () { var a = $('[name="hrAge"]:checked'), er = $("#hrErr"); er.hidden = !!a; if (!a) { er.textContent = T("पहले उम्र चुनिए।", "Choose your age first.", "আগে বয়স বাছুন।"); return; } begin(); });
  $("#hrStart").addEventListener("change", function (e) { if (e.target.name === "hrAge") { S.minor = e.target.value === "m"; if (S.minor) Object.keys(H.table).forEach(function (k) { if (H.table[k].love) { delete S.seen[k]; delete S.guess[k]; } }); $("#hrPhoto").hidden = S.minor || P.EU; $("#hrErr").hidden = true; } });
  // ---------- a photo, adults only: marks a first guess ----------
  $("#hrPhoto").hidden = true;
  $("#vsOk").addEventListener("change", function () { $("#vsFileL").classList.toggle("off", !this.checked); $("#vsFile").disabled = !this.checked; });
  var WHY = { blurred: T("फ़ोटो धुंधली है।", "The photo is blurred.", "ছবি ঝাপসা।"), dark: T("फ़ोटो में रोशनी कम है।", "The photo is too dark.", "ছবিতে আলো কম।"), far: T("हाथ बहुत दूर है।", "The hand is too far away.", "হাত অনেক দূরে।"), folded: T("हथेली पूरी खुली नहीं है।", "The palm is not fully open.", "তালু পুরো খোলা নয়।"), partly: T("पूरी हथेली नहीं दिख रही।", "The whole palm is not in the photo.", "পুরো তালু দেখা যাচ্ছে না।"), lines: T("रेखाएँ साफ़ नहीं दिखीं।", "The lines are not clear.", "রেখা স্পষ্ট নয়।") };
  $("#vsFile").addEventListener("change", function () {
    var f = this.files && this.files[0], m = $("#vsPh"); this.value = ""; if (!f || S.minor) return; m.innerHTML = '<p class="vp-w"><i></i>' + T("हाथ देखा जा रहा है…", "Looking at the hand…", "হাত দেখা হচ্ছে…") + "</p>";
    P.sendPhoto("palm", f, 85000).then(function (j) {
      P.ga("palm_photo", { ok: j.ok ? 1 : 0, why: j.why || j.error || "" });
      if (!j.ok) { m.innerHTML = '<p class="kn-e">' + esc(j.error === "no-palm" ? T("इस फ़ोटो में खुली हथेली नहीं दिखी।", "No open palm in this photo.", "এই ছবিতে খোলা তালু নেই।") : j.error === "photo" ? WHY[j.why] || WHY.lines : P.err(j.error)) + " " + (/^(no-palm|photo)$/.test(j.error) ? T("दूसरी फ़ोटो भेजिए, या बिना फ़ोटो के शुरू कीजिए।", "Send another one, or start without a photo.", "আরেকটি ছবি দিন, বা ছবি ছাড়াই শুরু করুন।") : "") + "</p>"; return; }
      S.guess = j.seen || {}; if (/^(left|right)$/.test(j.hand)) { var r = $('[name="hrHand"][value="' + j.hand + '"]'); if (r) r.checked = true; }
      var n = Object.keys(S.guess).length; m.innerHTML = '<p class="kn-n ok">' + T(n + " बातें दिखीं। अब हर एक को अपने हाथ से मिलाकर चुनिए, फ़ोटो से ग़लती हो सकती है।", n + " things were seen. Now compare each with your own hand: a photo can mislead.", num(n) + "টি জিনিস দেখা গেছে। এবার প্রতিটি নিজের হাতের সঙ্গে মিলিয়ে বাছুন, ছবিতে ভুল হতে পারে।") + "</p>"; pid = j.pid || ""; pHand = j.hand; P.kept(m, pid);
    });
  });
  // ---------- the reading ----------
  function result() {
    if (pid && !first && (pHand === S.hand || pHand === "unclear")) { P.choice(pid, { hand: S.hand, seen: S.seen }); pid = ""; }
    step.hidden = true; var r = H.read(S.seen, P.lang, S.minor); out.hidden = false; start.hidden = true;
    var again = '<button type="button" class="kn-lk" id="hrAgain">' + T("दोबारा देखिए", "Start again", "আবার দেখুন") + "</button>";
    if (r.length < 3) { out.innerHTML = '<h2 tabindex="-1">' + T("अभी कम बातें दिखीं", "Too little to go on yet", "এখনও কম জিনিস দেখা গেছে") + "</h2><p>" + T("दिन की रोशनी में हाथ देखिए और कम से कम तीन बातें चुनिए।", "Look at the hand in daylight and choose at least three things.", "দিনের আলোয় হাত দেখুন আর অন্তত তিনটি জিনিস বাছুন।") + "</p><p>" + again + "</p>"; }
    else {
      out.innerHTML = '<h2 tabindex="-1">' + T("आपका हाथ क्या कहता है", "What your hand says", "আপনার হাত কী বলে") + '</h2><div id="hrTalk"></div><h3>' + T("एक-एक निशानी का अर्थ", "Each sign and its meaning", "প্রতিটি চিহ্নের অর্থ") + '</h3><ul class="vs-l hr-l">' + r.map(function (x) { return "<li>" + pic(x.k, x.v) + "<div><b>" + esc(x.name.charAt(0).toUpperCase() + x.name.slice(1)) + "</b><p>" + esc(x.say) + "</p></div></li>"; }).join("") + '</ul><div id="hrBuy"></div><p class="rp-sm vs-note">' + T("हस्त रेखा एक परंपरा है, सिद्ध विज्ञान नहीं। रेखाओं से उम्र, बीमारी या किसी घटना की तारीख़ नहीं बताई जा सकती।", "Palmistry is a tradition, not proven science. Lines do not show lifespan, illness or the date of an event.", "হস্তরেখা একটি ঐতিহ্য, প্রমাণিত বিজ্ঞান নয়। রেখা থেকে আয়ু, অসুখ বা কোনো ঘটনার তারিখ বলা যায় না।") + '</p><div class="gm-go"><a class="kn-btn" href="' + P.base() + (P.BN ? "kundali.html" : "kundali-form.html") + '">' + T("समय जानने के लिए मुफ़्त कुंडली", "Free birth chart, for timing", "সময় জানতে বিনামূল্যে কুণ্ডলী") + "</a>" + again + "</div>";
      var c = [T("मेरे लिए कैसा काम अच्छा है?", "What kind of work suits me?", "আমার জন্য কেমন কাজ ভালো?"), T("मेरी सबसे बड़ी ताक़त क्या है?", "What is my greatest strength?", "আমার সবচেয়ে বড় শক্তি কী?"), S.minor ? T("पढ़ाई में किस बात का ध्यान रखूँ?", "What should I mind in my studies?", "পড়াশোনায় কী খেয়াল রাখব?") : T("प्यार में मैं कैसा इंसान हूँ?", "What am I like in love?", "ভালোবাসায় আমি কেমন?")];
      var o = { hand: S.hand, minor: S.minor }; P.talk({ host: $("#hrTalk"), kind: "palm", title: T("सब मिलाकर", "All together", "সব মিলিয়ে"), facts: function () { return H.facts(S.seen, P.lang, o); }, check: H.wrong, chips: c }); P.ga("palm_result", { n: r.length }); store();
    }
    $("#hrAgain").addEventListener("click", function () { S.seen = {}; S.guess = {}; first = null; at = -1; $("#vsPh").innerHTML = ""; out.hidden = true; show(); start.scrollIntoView({ block: "start" }); });
    out.querySelector("h2").focus({ preventScroll: true }); out.scrollIntoView({ block: "start" });
  }
})();
