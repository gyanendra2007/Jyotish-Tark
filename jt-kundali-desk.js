/* malik-kundali.html, only for the owner: birth details + one question → a short answer to say on his free live video, or a full written answer for the ₹101 question.
   The chart is worked out in this browser by the same Vedic engine and facts as the chat (JTAI.deskFacts); only those facts, the question and the first name go to the server (kundliDesk() in Code.gs).
   Opens with the owner link (jt-owner) or the SMS_KEY that the other owner pages keep on this phone. */
(function () {
  "use strict";
  var R = document.getElementById("kdApp"); if (!R) return;
  var API = "https://script.google.com/macros/s/AKfycbw1dACJE9HKwOxwmsMlTJQWP3mQ2BsoIXme2FpHO1WnWut2O3_4slsNQkM1RlKCfgNr/exec", G = window.JTGuard, V = window.JTKundaliPDF;
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var ls = function (k, v) { try { if (v === undefined) return localStorage.getItem(k) || ""; if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { /* */ } return ""; };
  var api = function (op, x) { return fetch(API, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, signal: window.AbortSignal && AbortSignal.timeout ? AbortSignal.timeout(170000) : undefined, body: JSON.stringify(Object.assign({ action: "kundlidesk", op: op, owner: ls("jt-owner") || undefined, key: ls("jt-wadmin-key") || undefined }, x || {})) }).then(function (r) { return r.json(); }); };
  var $ = function (s) { return R.querySelector(s); }, LN = { hi: "हिंदी", en: "English", bn: "বাংলা" }, S = null, O = null, run = 0, cs = null, blob = null, LIST = "jt-kd-list";
  var PK = ["ANSWER", "WHY1", "WHY2", "WHY3", "NOW", "AHEAD", "CARE", "STEP1", "STEP2", "STEP3", "UPAY"], PN = { ANSWER: "सीधा उत्तर", WHY1: "पहला कारण", WHY2: "दूसरा कारण", WHY3: "जो देर करा रहा है", NOW: "अभी का समय", AHEAD: "अगले 12 महीने", WHEN: "समय", WHEN2: "दूसरा समय", YOU: "आपका स्वभाव", CARE: "ध्यान रखने की बात", STEP1: "क़दम 1", STEP2: "क़दम 2", STEP3: "क़दम 3", UPAY: "सरल उपाय", TIME: "समय", DO: "क्या करें", ASK: "पूछिए", COMMENT: "कमेंट" };
  var SURE = { high: "मज़बूत: कई संकेत एक ही बात कहते हैं", medium: "मध्यम: दिशा साफ़ है, समय को संकेत मानकर बोलिए", low: "कमज़ोर: संकेत कम हैं, नरमी से बोलिए" };
  var list = function () { try { var a = JSON.parse(ls(LIST) || "[]"); return Array.isArray(a) ? a : []; } catch (e) { return []; } };
  function keep() { if (!O || O.demo) return; O.at = Date.now(); var a = list().filter(function (x) { return x.id !== O.id; }); a.unshift(O); ls(LIST, JSON.stringify(a.slice(0, 60))); }
  function say(s, m) { var e = $(s); if (e) { e.textContent = m; e.hidden = !m; } }
  function top() { window.scrollTo(0, 0); var h = R.querySelector("h2"); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } }

  function login(m) {
    document.body.classList.remove("kd-in");
    R.innerHTML = '<form class="kn-f" id="kdL"><div class="kn-r"><label class="kn-l" for="kdK">SMS_KEY</label><input id="kdK" type="password" class="kn-i" autocomplete="current-password"><p class="kn-e" role="alert"' + (m ? "" : " hidden") + ">" + esc(m) + '</p><p class="kn-n">वही चाबी जो टैरो वाले मालिक पेज पर डालते हैं। यह सिर्फ़ इसी फ़ोन में रहती है।</p></div><div class="gm-go"><button class="kn-btn">खोलिए</button><button type="button" class="kn-btn line" data-demo>बिना चाबी नमूना देखिए</button></div></form>';
    $("#kdL").addEventListener("submit", function (e) { e.preventDefault(); ls("jt-wadmin-key", $("#kdK").value.trim()); load(); });
    $("[data-demo]").addEventListener("click", demo);
  }
  function load() {
    R.innerHTML = '<p class="rp-lead" role="status">खुल रहा है…</p>';
    api("list").then(function (r) { if (!r || !r.ok) { if (r && r.error === "key") { ls("jt-wadmin-key", null); return login(ls("jt-owner") ? "" : "चाबी सही नहीं है।"); } throw 0; } S = r; home(); })
      .catch(function () { R.innerHTML = '<p>सर्वर से जवाब नहीं आया।</p><div class="gm-go"><button class="kn-btn" type="button">दोबारा खोलिए</button></div>'; R.querySelector("button").addEventListener("click", load); });
  }

  // ---------- a pasted message: date, time, place, name and question are picked out; he checks them before pressing the button
  var MN = [/^jan|^जन|^জান/i, /^feb|^फ[़]?र|^ফেব/i, /^mar|^मार्च|^মার্চ/i, /^apr|^अप्रै|^এপ্রি/i, /^may|^मई|^মে/i, /^jun|^जून|^জুন/i, /^jul|^जुल|^জুল/i, /^aug|^अग|^আগ/i, /^sep|^सित|^সেপ/i, /^oct|^अक्|^অক্টো/i, /^nov|^नव|^নভে/i, /^dec|^दिस|^ডিসে/i];
  function parse(raw) {
    var t = String(raw || "").normalize("NFC").replace(/[०-९]/g, function (d) { return d.charCodeAt(0) - 2406; }).replace(/[০-৯]/g, function (d) { return d.charCodeAt(0) - 2534; }).replace(/[*_]/g, " "), o = {}, m, p2 = function (n) { return ("0" + n).slice(-2); };
    var set = function (y, mo, d) { y = +y; if (y < 100) y += y > new Date().getFullYear() % 100 ? 1900 : 2000; var x = new Date(y, mo - 1, d); if (x.getMonth() === mo - 1 && y > 1899 && x <= new Date()) o.dob = y + "-" + p2(mo) + "-" + p2(d); };
    var mon = function (w) { for (var i = 0; i < 12; i++) if (MN[i].test(w)) return i + 1; return 0; };
    if ((m = t.match(/\b(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})\b/))) set(m[1], +m[2], +m[3]);
    else if ((m = t.match(/\b(\d{1,2})\s*[-/.\s]\s*(\d{1,2})\s*[-/.\s]\s*(\d{4}|\d{2})\b(?!\s*[:.]\s*\d)/))) set(m[3], +m[2], +m[1]);
    else if ((m = t.match(/\b(\d{1,2})(?:st|nd|rd|th)?[\s,./-]*([A-Za-z]{3,9}|[\u0900-\u09FF]{2,12})[\s,./-]*(\d{4})\b/)) && mon(m[2])) set(m[3], mon(m[2]), +m[1]);
    else if ((m = t.match(/\b([A-Za-z]{3,9})\s*(\d{1,2})(?:st|nd|rd|th)?,?\s*(\d{4})\b/)) && mon(m[1])) set(m[3], mon(m[1]), +m[2]);
    else m = null;
    if (m) t = t.replace(m[0], " \n ");
    m = null; Array.from(t.matchAll(/(?:(सुबह|सवेरे|प्रातः?|दोपहर|शाम|रात|subah|savere|morning|dopahar|dopeher|afternoon|sha+m|evening|raat|rat|night|সকাল|ভোর|দুপুর|বিকেল|সন্ধ্যা|রাত)[^\d\n]{0,8})?\b(\d{1,2})(?:\s*[:.]\s*(\d{2}))?(?:\s*[:.]\s*\d{2})?\s*(a\.?m\b|p\.?m\b|बजे|baje|bje|টা|टা)?\.?(?:[^\S\n]*(सुबह|दोपहर|शाम|रात|morning|afternoon|evening|night|subah|dopahar|sha+m|raat|সকাল|দুপুর|বিকেল|সন্ধ্যা|রাত))?/ig)).some(function (y) { if ((y[3] || y[4]) && +y[2] < 24) m = y; return m; });   // "like no.2, time 4:23am": the 2 is not the time
    if (m && (m[3] || m[4]) && +m[2] < 24) {
      var h = +m[2], w = (m[1] || m[5] || "").toLowerCase(), ap = (m[4] || "").toLowerCase();
      if (/^p/.test(ap)) { if (h < 12) h += 12; } else if (/^a/.test(ap)) { if (h === 12) h = 0; }
      else if (/शाम|sha+m|evening|বিকেল|সন্ধ্যা/.test(w)) { if (h < 12) h += 12; } else if (/दोपहर|dop|afternoon|দুপুর/.test(w)) { if (h < 6) h += 12; } else if (/रात|ra+t|night|রাত/.test(w)) { if (h === 12) h = 0; else if (h > 5 && h < 12) h += 12; } else if (!w && h < 13) o.vague = true;
      o.time = p2(h) + ":" + (m[3] || "00"); t = t.replace(m[0], " \n ");
    }
    var lab = function (rx) { var a = t.match(new RegExp("(?:^|[\\n,;|])[ \\t]*(?:" + rx + ")[ \\t]*[:=\\-–][ \\t]*([^\\n]+)", "i")); if (!a) return ""; t = t.replace(a[0], "\n"); return a[1].trim(); };
    m = t.match(/(?:मेरा नाम|mera na+m|my name is|আমার নাম)\s*[:\-–]?\s*([A-Za-z\u0900-\u09FF]+(?:\s+(?!है|हैं|hai|hain|and|aur|और|जन्म|জন্ম)[A-Za-z\u0900-\u09FF]+)?)(?:\s*(?:है|हैं|hai|hain)(?=[\s,।.]|$))?/i); if (m) { o.name = m[1]; t = t.replace(m[0], "\n"); }
    o.q = lab("question|ques|sawa+l|sava+l|prash?na?|मेरा सवाल|मेरा प्रश्न|सवाल|प्रश्न|প্রশ্ন"); o.place = lab("place of birth|birth ?place|birth ?city|place|pob|p\\.o\\.b|ja?na?m ?stha+n|ja?na?m ?bhoomi|city|जन्म ?स्थान|जन्म का शहर|स्थान|शहर|জন্মস্থান|স্থান|শহর"); o.name = o.name || lab("full name|name|na+m|मेरा नाम|नाम|নাম").replace(/[^A-Za-z\u0900-\u09FF .]/g, " ").trim().slice(0, 60);
    if (/\b(female|girl|lady)\b|महिला|स्त्री|लड़की|মহিলা|মেয়ে/i.test(raw)) o.gender = "female"; else if (/\b(male|boy)\b|पुरुष|लड़का|পুরুষ|ছেলে/i.test(raw)) o.gender = "male";
    var bits = t.replace(/\b(d\.?o\.?b|t\.?o\.?b|date of birth|time of birth|birth ?date|birth ?time|time|date|gender|sex|male|female|ja?na?m ?tithi|ja?na?m ?samay)\b\.?|जन्म ?तिथि|जन्म ?तारीख|जन्म ?समय|जन्म|समय|तारीख|জন্ম ?তারিখ|জন্ম ?সময়|সময়|তারিখ/gi, " ").split(/[\n,;|]+/).map(function (x) { return x.replace(/^[\s:=\-–.]+|[\s:=\-–]+$/g, ""); }).filter(function (x) { return /[A-Za-z\u0900-\u09FF]{2}/.test(x); });
    var near = function (x) { var a = []; try { a = window.BirthChartCalculator.searchPlaces(x, 6); } catch (e) { /* */ } var k = x.toLowerCase().replace(/[^a-z\u0900-\u09ff]/g, ""); return a.filter(function (z) { return z.label.toLowerCase().split(/[,(]/)[0].replace(/[^a-z\u0900-\u09ff]/g, "") === k; })[0]; };
    if (o.place) { var ws = o.place.split(/[,(]/)[0].trim(); o.pick = near(ws) || near(ws.split(/\s+/)[0]); }
    else for (var i = 0; i < bits.length && !o.pick; i++) if (bits[i].split(/\s+/).length < 3 && !(i === 0 && !o.name && bits.length > 2)) { o.pick = near(bits[i]); if (o.pick) { o.place = bits[i]; bits.splice(i, 1); } }
    if (!o.pick && !o.place) bits.join(" ").split(/[\s।?.]+/).some(function (w) { if (w.length > 2 && /^[A-Z\u0900-\u09FF]/.test(w)) { o.pick = near(w); if (o.pick) o.place = w; } return o.pick; });
    if (!o.q) { var qs = bits.filter(function (x) { return /[?？]/.test(x) || x.split(/\s+/).length > 3; }); o.q = qs.join(", ") || ""; bits = bits.filter(function (x) { return qs.indexOf(x) < 0; }); }
    if (!o.name && bits[0] && bits[0].split(/\s+/).length < 4) o.name = bits[0];
    o.q = o.q.replace(/\s+/g, " ").trim(); return o;
  }

  // ---------- first screen: orders, the form, earlier people
  function blank() { return { id: "L" + Date.now(), o: {}, q: "", lang: "hi", phone: "" }; }
  function home() {
    O = null; run++; document.body.classList.remove("kd-in"); var L = list(), wait = S.list.filter(function (x) { return !x.done; }).sort(function (a, b) { return a.paid - b.paid; }), hit = L.filter(function (x) { return x.mark === "yes"; }).length, miss = L.filter(function (x) { return x.mark === "no"; }).length;
    var old = L.filter(function (x) { return !x.order || S.list.some(function (y) { return y.id === x.id && y.done; }); });
    R.innerHTML = (wait.length ? '<section class="rp-s"><h2>₹101 के सवाल बाकी: ' + wait.length + '</h2><ul class="kd-ls">' + wait.map(function (x) { var h = (x.paid + 864e5 - Date.now()) / 36e5; return '<li><button type="button" data-ord="' + esc(x.id) + '"><span><b>' + esc(x.name) + "</b><small>" + esc(x.q || "सवाल नहीं लिखा") + "</small></span><span>" + (h > 0 ? Math.ceil(h) + " घंटे बाकी" : "आज ही भेजिए") + "</span></button></li>"; }).join("") + "</ul></section>" : "") +
      '<div id="kdForm"></div>' +
      (old.length ? '<section class="rp-s"><h2>पिछले लोग</h2>' + (hit + miss ? "<p>आपने जाँचा: " + hit + " सही बैठे, " + miss + " नहीं बैठे।</p>" : "") + '<ul class="kd-ls">' + old.slice(0, 40).map(function (x) { return '<li><button type="button" data-old="' + esc(x.id) + '"><span><b>' + esc(x.o.name || "बिना नाम") + "</b><small>" + esc(x.q) + "</small></span><span>" + (x.paid ? "₹101" : "लाइव") + (x.mark ? "<small>" + (x.mark === "yes" ? "सही बैठा" : "नहीं बैठा") + "</small>" : "") + '</span></button></li>'; }).join("") + '</ul><p class="kn-n">यह सूची सिर्फ़ इसी फ़ोन में है। <button type="button" class="kn-lk" data-clear>सूची मिटाइए</button></p></section>' : "");
    form(blank());
    R.querySelectorAll("[data-ord]").forEach(function (b) { b.addEventListener("click", function () { order(S.list.filter(function (x) { return x.id === b.dataset.ord; })[0]); }); });
    R.querySelectorAll("[data-old]").forEach(function (b) { b.addEventListener("click", function () { O = list().filter(function (x) { return x.id === b.dataset.old; })[0]; cs = blob = null; if (O.paid) paid(); else if (O.free) live(); else edit(); top(); }); });
    var c = $("[data-clear]"); if (c) c.addEventListener("click", function () { if (window.confirm("पूरी सूची मिट जाएगी, वापस नहीं आएगी। मिटाएँ?")) { ls(LIST, null); home(); } });
  }
  function order(x) {
    var loc = list().filter(function (y) { return y.id === x.id; })[0], sv = x.data; O = loc && (!sv || (loc.at || 0) >= (sv.at || 0)) ? loc : sv || { id: x.id, order: true, phone: x.phone, q: x.q, lang: LN[x.lang] ? x.lang : "hi", o: { name: x.name, dob: x.dob, time: x.time, place: x.place, lat: x.lat, lng: x.lng, gender: x.gender, married: x.married } };
    cs = blob = null; if (O.paid) paid(); else edit(); top();
  }
  function edit() { document.body.classList.remove("kd-in"); R.innerHTML = '<p><button type="button" class="kn-lk" data-back>सब लोग</button></p><div id="kdForm"></div>'; $("[data-back]").addEventListener("click", load); form(O); }

  function form(X) {
    var o = X.o, box = $("#kdForm");
    box.innerHTML = '<form class="kn-f" id="kdF" novalidate autocomplete="off"><h2 class="kd-h1">' + (X.order ? esc(o.name) + " का सवाल" : "नया सवाल") + "</h2>" +
      (X.order ? "" : '<div class="kn-r"><label class="kn-l" for="kdRaw">मैसेज यहाँ चिपकाइए</label><textarea id="kdRaw" class="kn-i" rows="3" placeholder="जैसे: Rahul, 12/5/1998, 10:30 am, Kanpur, naukri kab lagegi?"></textarea><p class="kn-n" id="kdRn" role="status">नीचे के ख़ाने अपने-आप भर जाएँगे। या सीधे नीचे भरिए।</p></div>') +
      '<div class="kn-r"><label class="kn-l" for="kdQ">सवाल</label><textarea id="kdQ" class="kn-i" rows="2" maxlength="600">' + esc(X.q) + '</textarea><p class="kn-e" role="alert" hidden></p></div>' +
      '<div class="kn-r"><label class="kn-l" for="kdName">नाम</label><input id="kdName" type="text" class="kn-i" maxlength="60" value="' + esc(o.name) + '"><p class="kn-e" role="alert" hidden></p></div>' +
      '<fieldset class="kn-r" data-dmy><legend>जन्म तिथि</legend><div class="kn-d"><label><span>दिन</span><input data-d type="text" inputmode="numeric" maxlength="2" class="kn-i"></label><label><span>महीना</span><select data-m class="kn-i"><option value="">चुनें</option></select></label><label><span>साल</span><input data-y type="text" inputmode="numeric" maxlength="4" class="kn-i"></label></div><p class="kn-e" role="alert" hidden></p><input type="hidden" id="kdDob" value="' + esc(o.dob) + '"></fieldset>' +
      '<div class="kd-two"><div class="kn-r"><label class="kn-l" for="kdTime">जन्म समय</label><input id="kdTime" type="time" class="kn-i" value="' + esc(o.time) + '"><p class="kn-n">पता न हो तो ख़ाली छोड़िए।</p></div><div class="kn-r"><label class="kn-l" for="kdPlace">जन्म का शहर</label><div class="gm-pl"><input id="kdPlace" type="text" class="kn-i" autocomplete="off" spellcheck="false" placeholder="जैसे Lucknow" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="kdPlaceList" value="' + esc(o.place) + '"><ul id="kdPlaceList" role="listbox" hidden></ul></div><p class="kn-e" role="alert" hidden></p></div></div>' +
      '<div class="kd-two"><div class="kn-r"><label class="kn-l" for="kdSex">पुरुष या स्त्री <small>पता हो तो</small></label><select id="kdSex" class="kn-i"><option value="">पता नहीं</option><option value="male">पुरुष</option><option value="female">स्त्री</option></select></div><div class="kn-r"><label class="kn-l" for="kdLang">उत्तर की भाषा</label><select id="kdLang" class="kn-i">' + Object.keys(LN).map(function (k) { return '<option value="' + k + '">' + LN[k] + "</option>"; }).join("") + "</select></div></div>" +
      '<label class="kd-ok"><input type="checkbox" id="kdMar"' + (o.married ? " checked" : "") + "> विवाहित हैं</label>" +
      '<div class="gm-go">' + (X.order ? '<button type="button" class="kn-btn" data-go="paid">लिखित उत्तर बनाइए</button>' : '<button type="submit" class="kn-btn" data-go="free">लाइव उत्तर, मुफ़्त</button><button type="button" class="kn-btn line" data-go="paid">लिखित उत्तर, ₹101</button>') + "</div></form>";
    var pl = $("#kdPlace"), f = $("#kdF"); $("#kdSex").value = o.gender || ""; $("#kdLang").value = X.lang; if (!isNaN(parseFloat(o.lat))) { pl.dataset.lat = o.lat; pl.dataset.lng = o.lng; }
    window.JTDmy.init(box); window.JTCalc.placeSearch(pl, $("#kdPlaceList"));
    var er = function (el, m) { var e = el.closest(".kn-r").querySelector(".kn-e"); if (e) { e.textContent = m; e.hidden = !m; } if (m) el.setAttribute("aria-invalid", "true"); else el.removeAttribute("aria-invalid"); return m ? el : null; };
    var raw = $("#kdRaw"); if (raw) raw.addEventListener("input", function () {
      if (raw.value.trim().length < 12) return; var p = parse(raw.value), got = [];
      if (p.q) { $("#kdQ").value = p.q; got.push("सवाल"); if (/[\u0980-\u09FF]/.test(p.q)) $("#kdLang").value = "bn"; } if (p.name) { $("#kdName").value = p.name; got.push("नाम"); } if (p.dob) { $("#kdDob").value = p.dob; f.querySelector("[data-dmy]").jt.from(); got.push("तिथि"); }
      if (p.time) { $("#kdTime").value = p.time; got.push("समय"); } if (p.pick) { pl.value = p.pick.label; pl.dataset.lat = p.pick.lat; pl.dataset.lng = p.pick.lng; got.push("शहर"); } else if (p.place) { pl.value = p.place; delete pl.dataset.lat; } if (p.gender) $("#kdSex").value = p.gender;
      $("#kdRn").textContent = (got.length ? "भर गया: " + got.join(", ") + "। एक नज़र देख लीजिए।" : "इसमें से कुछ नहीं मिला, नीचे ख़ुद भरिए।") + (p.vague ? " समय सुबह का है या रात का, यह नहीं लिखा, पूछ लीजिए।" : "") + (got.length && !p.pick ? " शहर नीचे सूची से चुनिए।" : "");
    });
    var go = function (mode) {
      var b = [er($("#kdQ"), $("#kdQ").value.trim().length > 3 ? "" : "सवाल लिखिए।"), f.querySelector("[data-dmy]").jt.check(true), er(pl, pl.dataset.lat ? "" : "शहर सूची में से चुनिए।")].filter(Boolean)[0]; if (b) { b.focus(); return; }
      if (!O || O !== X) O = X; O.q = $("#kdQ").value.trim(); O.lang = $("#kdLang").value; O.o = { name: $("#kdName").value.trim(), dob: $("#kdDob").value, time: $("#kdTime").value, place: pl.value.trim(), lat: +pl.dataset.lat, lng: +pl.dataset.lng, gender: $("#kdSex").value, married: $("#kdMar").checked }; O.hd = null; O.ctx = "";
      if (mode === "free") { O.free = null; live(); } else { if (!O.paid) O.paid = { t: {}, own: "", note: "", read: false }; paid(); } top();
    };
    f.addEventListener("submit", function (e) { e.preventDefault(); go(X.order ? "paid" : "free"); }); f.querySelector("[data-go=paid]").addEventListener("click", function () { go("paid"); });
  }

  // ---------- chart and facts, in this browser
  var wantAI = null;
  function ai() { if (window.JTAI && window.JTAI.deskFacts) return Promise.resolve(window.JTAI); wantAI = wantAI || new Promise(function (y, n) { var s = document.createElement("script"); s.src = "jt-ai.js?v=215"; s.onload = function () { y(window.JTAI); }; s.onerror = function () { wantAI = null; n(new Error("ai")); }; document.head.appendChild(s); }); return wantAI; }
  function facts(X) {
    if (X.ctx && X.hd) return Promise.resolve(X.ctx);
    return ai().then(function (A) { X.expert = A._pick(X.q); if (!/^(arjun|meera|devvrat)$/.test(X.expert)) X.expert = "arjun"; return A.deskFacts(X.o, X.q, X.expert); }).then(function (c) {
      var r = window.JTCalc.chart({ dob: X.o.dob, time: X.o.time || "12:00", lat: X.o.lat, lng: X.o.lng, place: X.o.place }), P = r.P, J = window.JTCalc, d = null, pl = {}; try { d = window.JTKP.currentDasha(r.c.dasha, new Date()); } catch (e) { /* */ }
      ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn", "Rahu", "Ketu"].forEach(function (p) { pl[p] = P[p].sign; });
      var HP = { Sun: "सूर्य", Moon: "चंद्र", Mars: "मंगल", Mercury: "बुध", Jupiter: "गुरु", Venus: "शुक्र", Saturn: "शनि", Rahu: "राहु", Ketu: "केतु" };
      X.hd = { moon: P.Moon.sign, md: d ? d.md.lord : "", ad: d ? d.ad.lord : "", asc: X.o.time ? r.c.cusps[1].sign : 0, pl: pl, line: [X.o.time ? "लग्न " + J.RASHI[r.c.cusps[1].sign - 1] : "जन्म समय नहीं", "राशि " + J.RASHI[P.Moon.sign - 1], J.NAK[P.Moon.nak - 1] + " नक्षत्र", d ? "दशा " + HP[d.md.lord] + " में " + HP[d.ad.lord] : ""].filter(Boolean).join(" · ") }; X.ctx = c; return c;
    });
  }
  // the AI is sometimes slow: after 12 seconds (written answer: 30) the same question is sent once more, to the other model first, and the quicker answer is used
  function ask(op, x, mode) {
    return new Promise(function (y, n) {
      var open = 0, done = false, sent = 0, bad = null, tm;
      var go = function () { if (done || sent > 1) return; sent++; open++; api(op, Object.assign({ alt: sent > 1 ? 1 : undefined }, x)).then(function (r) { if (!r || !r.ok) throw r; if (!done) { done = true; clearTimeout(tm); y(r); } }).catch(function (e) { open--; bad = e || bad; if (done) return; if (sent < 2 && !(e && /^(key|limit|care|empty|off)$/.test(e.error))) { clearTimeout(tm); go(); } else if (!open) { done = true; clearTimeout(tm); n(bad); } }); };
      go(); tm = setTimeout(go, mode === "paid" ? 30000 : 12000);
    });
  }
  function send(X, mode) {
    if (X.demo) return ask("probe", { mode: mode, lang: X.lang, topic: X.demo }, mode);
    return facts(X).then(function (c) { var e = $("#kdHd"); if (e && O === X) e.textContent = X.hd.line; return ask("draft", { mode: mode, lang: X.lang, q: X.q, name: (X.o.name || "").split(/\s+/)[0], gender: X.o.gender, married: !!X.o.married, timed: !!X.o.time, expert: X.expert, ctx: c, note: mode === "paid" ? X.paid.note : "", care: X.care || "" }, mode); });
  }
  // months that the engine never named
  function strange(X, t) { var A = window.JTAI, c = X.ctx; if (!A || !A._months || !c) return []; var ok = A._months(c), n = new Date(); for (var i = -1; i < 14; i++) { var z = new Date(n.getFullYear(), n.getMonth() + i, 1); ok.push(z.getFullYear() + "-" + (z.getMonth() + 1)); } return Object.keys(t).filter(function (k) { return !/^(BASIS|RULES|SURE)$/.test(k) && A._months(t[k]).some(function (m) { return ok.indexOf(m) < 0; }); }); }
  function warn(D) { var n = function (a) { return a.map(function (k) { return PN[k] || "कारण"; }).join(", "); }; return (D.sure && D.sure.length ? '<p class="pt-box kd-stop">यहाँ पक्का वादा लिखा है, नरमी से बोलिए (“हो सकता है”): <b>' + n(D.sure) + "</b></p>" : "") + (D.odd && D.odd.length ? '<p class="pt-box kd-stop">यहाँ लिखा महीना हमारी गणना में नहीं है, उसे हटाइए या मत बोलिए: <b>' + n(D.odd) + "</b></p>" : ""); }
  function owns(t, by) { return '<details class="kd-own"><summary>सिर्फ़ आपके लिए: आधार और भरोसा</summary><p><b>भरोसा:</b> ' + esc(SURE[t.SURE] || "") + "</p><p><b>कुंडली का आधार:</b> " + esc(t.BASIS) + "</p>" + (t.RULES ? "<p><b>नियम:</b> " + esc(t.RULES) + "</p>" : "") + (by ? "<p>" + esc(by) + "</p>" : "") + "</details>"; }
  function head(X) { return '<p><button type="button" class="kn-lk" data-back>' + (X.demo ? "वापस" : "सब लोग") + '</button></p><h2 class="kd-h1">' + esc(X.o.name || "सवाल") + '</h2><p class="kd-q">' + esc(X.q) + '</p><p class="kd-hd" id="kdHd">' + esc(X.hd ? X.hd.line : "") + "</p>"; }
  function mark(X) { return '<div class="kd-mark"><span>सुनकर उन्होंने कहा:</span><button type="button" data-mk="yes" aria-pressed="' + (X.mark === "yes") + '">सही बैठा</button><button type="button" data-mk="no" aria-pressed="' + (X.mark === "no") + '">नहीं बैठा</button></div>'; }
  function common(X) {
    $("[data-back]").addEventListener("click", function () { keep(); if (S) load(); else login(""); window.scrollTo(0, 0); });
    R.querySelectorAll("[data-mk]").forEach(function (b) { b.addEventListener("click", function () { X.mark = X.mark === b.dataset.mk ? "" : b.dataset.mk; keep(); R.querySelectorAll("[data-mk]").forEach(function (z) { z.setAttribute("aria-pressed", String(z.dataset.mk === X.mark)); }); }); });
  }
  // questions that are not answered from a chart
  function hard(X) { if (!G || X.demo) return ""; X.care = ""; if (G.careWord(X.q)) return "self"; var k = G.kind(X.q); if (k === "ill") return "ill"; X.care = k; return ""; }

  // ---------- free, for the live video
  function live() {
    var X = O, me = ++run, h = hard(X), D = X.free; document.body.classList.add("kd-in");
    if (h) {
      R.innerHTML = head(X) + '<div class="pt-box kd-stop"><p><b>' + (h === "self" ? "इसे लाइव पर मत पढ़िए।" : "बीमारी, ऑपरेशन या गर्भ का सवाल है, कुंडली से उत्तर मत दीजिए।") + "</b></p><p>" + (h === "self" ? "यह व्यक्ति बहुत दुख में हो सकता है। उन्हें अलग से मैसेज कीजिए, नीचे लिखा भेज सकते हैं।" : "यह बोलिए: “मैं आपके लिए प्रार्थना करता हूँ। इलाज में डॉक्टर की बात सबसे ऊपर है, कुंडली से मैं इसका नतीजा नहीं बताऊँगा।”") + "</p></div>" + (h === "self" ? '<div class="kd-live">' + G.careWord(X.q).replace(/\*\*/g, "").split(/\n+/).map(function (p) { return "<p>" + esc(p) + "</p>"; }).join("") + '</div><div class="gm-go"><button type="button" class="kn-btn" data-copy>लिखा कॉपी कीजिए</button></div>' : "") + '<div class="gm-go"><button type="button" class="kn-btn line" data-next>अगला व्यक्ति</button></div>';
      common(X); $("[data-next]").addEventListener("click", next); var c = $("[data-copy]"); if (c) c.addEventListener("click", function () { copy(c, G.careWord(X.q).replace(/\*\*/g, "")); }); return;
    }
    if (!D) {
      R.innerHTML = head(X) + '<p class="kd-wait" role="status">उत्तर बन रहा है, 10 से 20 सेकंड। तब तक ऊपर का सवाल और राशि पढ़कर सुनाइए।</p><p class="kn-e" id="kdE" role="alert" hidden></p><div class="gm-go" hidden><button type="button" class="kn-btn" data-re>फिर से बनाइए</button></div>'; common(X);
      $("[data-re]").addEventListener("click", live);
      send(X, "free").then(function (r) { if (!r || !r.ok) throw r; X.free = { t: r.s, sure: r.sure, odd: strange(X, r.s), by: Math.round((r.ms || 0) / 1000) + " सेकंड · " + (r.by || "") }; keep(); if (me === run) { live(); } })
        .catch(function (x) { if (me !== run) return; console.error(x); R.querySelector(".kd-wait").hidden = true; R.querySelector(".gm-go").hidden = false; say("#kdE", x && x.error === "limit" ? "नमूने की सीमा पूरी हो गई, कुछ घंटे बाद देखिए।" : "उत्तर अभी नहीं बना। एक बार फिर दबाइए।" + (x && x.error ? " (" + x.error + ")" : "")); });
      return;
    }
    var t = D.t, box = function (k, l, c) { return t[k] ? '<div class="kd-b' + (c ? " " + c : "") + '"><h3>' + l + "</h3><p>" + esc(t[k]) + "</p></div>" : ""; };
    R.innerHTML = head(X) + warn(D) + '<div class="kd-live" lang="' + X.lang + '">' + (t.ASK ? '<div class="kd-first"><h3>पहले यह पूछिए</h3><p>' + esc(t.ASK) + "</p></div>" : "") +
      '<div class="kd-ans"><p>' + esc(t.ANSWER) + "</p>" + (t.WHEN ? '<p class="kd-when"><span>सबसे अच्छा समय</span><b>' + esc(t.WHEN) + "</b></p>" : "") + "</div>" +
      box("YOU", "आपका स्वभाव") + '<div class="kd-pair">' + box("WHY1", "क्या साथ दे रहा है", "ok") + box("WHY2", "क्या देर करा रहा है", "no") + "</div>" + box("TIME", "तब तक क्या") + box("DO", "इस हफ़्ते से") + box("UPAY", "छोटा उपाय") + "</div>" +
      '<div class="gm-go"><button type="button" class="kn-btn" data-next>अगला व्यक्ति</button><button type="button" class="kn-btn line" data-copy>कमेंट कॉपी कीजिए</button></div>' + owns(t, D.by) + (X.demo ? "" : mark(X)) +
      '<div class="gm-go"><button type="button" class="kn-btn line" data-re>दूसरा उत्तर बनवाइए</button>' + (X.care ? "" : '<button type="button" class="kn-btn line" data-paid>इनका ₹101 वाला उत्तर बनाइए</button>') + "</div>";
    common(X); $("[data-next]").addEventListener("click", next); $("[data-copy]").addEventListener("click", function () { copy(this, t.COMMENT); });
    $("[data-re]").addEventListener("click", function () { X.free = null; live(); top(); }); var q = $("[data-paid]"); if (q) q.addEventListener("click", function () { X.paid = X.paid || { t: {}, own: "", note: "", read: false }; paid(); top(); });
  }
  function next() { keep(); if (S) home(); else login(""); window.scrollTo(0, 0); var r = $("#kdRaw"); if (r) r.focus(); }
  function copy(b, t) { var o = b.textContent, ok = function () { b.textContent = "कॉपी हो गया"; setTimeout(function () { b.textContent = o; }, 1800); }; if (navigator.clipboard) navigator.clipboard.writeText(t).then(ok, function () { window.prompt("कॉपी कीजिए", t); }); else window.prompt("कॉपी कीजिए", t); }

  // ---------- ₹101, the written answer
  function step(n, t, p) { return '<h2 class="kd-h"><i aria-hidden="true">' + n + "</i>" + t + "</h2>" + (p ? '<p class="kn-n">' + p + "</p>" : ""); }
  function grow(a) { a.style.height = "auto"; a.style.height = a.scrollHeight + 4 + "px"; }
  function paid() {
    var X = O, D = X.paid, h = hard(X), t = D.t, stop = h || X.care;
    document.body.classList.add("kd-in"); R.innerHTML = head(X) + (stop ? '<div class="pt-box kd-stop"><p><b>इस सवाल का ₹101 वाला उत्तर मत बनाइए।</b></p><p>' + (h === "self" ? "यह व्यक्ति बहुत दुख में हो सकता है। पैसे लिए हों तो लौटाइए और टेली-मानस 14416 का नंबर भेजिए।" : "बीमारी, कोर्ट, क़र्ज़ या सट्टे के सवाल पर हम पैसे नहीं लेते। पैसे लिए हों तो लौटाइए और साफ़ बता दीजिए।") + "</p></div>" :
      '<div class="kn-f">' + step(1, t.ANSWER ? "उत्तर तैयार है" : "उत्तर बनवाइए", "") + '<div class="kn-r"><label class="kn-l" for="kdNote">कुंडली देखकर आपको क्या लगा? <small>वैकल्पिक, उत्तर इसी हिसाब से बनेगा</small></label><textarea id="kdNote" class="kn-i" rows="2" maxlength="500">' + esc(D.note) + '</textarea></div><div class="gm-go"><button type="button" class="kn-btn' + (t.ANSWER ? " line" : "") + '" data-ai>' + (t.ANSWER ? "उत्तर फिर से बनवाइए" : "AI से मसौदा बनवाइए") + '</button></div><p class="kn-e" id="kdE" role="alert" hidden></p>' +
      (t.ANSWER ? warn(D) + owns(t, D.by) + step(2, "पढ़िए और ठीक कीजिए", "किसी भी बात पर दबाइए और बदल दीजिए।") + '<div class="kd-two">' + ["WHEN", "WHEN2"].map(function (k) { return '<div class="kn-r"><label class="kn-l" for="kd' + k + '">' + (k === "WHEN" ? "सबसे अच्छा समय" : "उसके बाद का समय") + ' <small>न हो तो ख़ाली</small></label><input id="kd' + k + '" class="kn-i" maxlength="60" data-t="' + k + '" value="' + esc(t[k]) + '"></div>'; }).join("") + '</div><div class="kd-ed">' + PK.map(function (k) { return '<div class="kd-e"><label for="kd' + k + '">' + PN[k] + '</label><textarea id="kd' + k + '" data-t="' + k + '" rows="2">' + esc(t[k]) + "</textarea></div>"; }).join("") + "</div>" +
        step(3, "अपनी सलाह लिखिए", "दो-तीन वाक्य, आपके अपने शब्दों में। PDF में आपकी फ़ोटो के साथ छपेगी।") + '<div class="kn-r"><label class="kn-l" for="kdOwn">आपकी सलाह</label><textarea id="kdOwn" class="kn-i" rows="5" maxlength="900">' + esc(D.own) + '</textarea></div><label class="kd-ok"><input type="checkbox" id="kdOk"' + (D.read ? " checked" : "") + "> मैंने पूरा पढ़कर ठीक कर लिया है</label>" + step(4, "PDF बनाकर भेजिए", "") +
        '<div class="gm-go"><button type="button" class="kn-btn" data-pdf>PDF बनाइए</button>' + (X.order ? '<button type="button" class="kn-btn line" data-save>अभी सेव करके रखिए</button>' : "") + '</div><p class="kn-e" id="kdP" role="alert" hidden></p><div id="kdOut"></div>' + (X.demo ? "" : mark(X)) : "") + "</div>");
    common(X); if (stop) return;
    $("#kdNote").addEventListener("input", function () { D.note = this.value; keep(); }); $("[data-ai]").addEventListener("click", draft); if (!t.ANSWER) return;
    R.querySelectorAll("[data-t]").forEach(function (a) { if (a.tagName === "TEXTAREA") grow(a); a.addEventListener("input", function () { t[a.dataset.t] = a.value; keep(); if (a.tagName === "TEXTAREA") grow(a); }); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { R.querySelectorAll(".kd-e textarea").forEach(grow); });
    $("#kdOwn").addEventListener("input", function () { D.own = this.value; keep(); }); $("#kdOk").addEventListener("change", function () { D.read = this.checked; keep(); }); $("[data-pdf]").addEventListener("click", make);
    var s = $("[data-save]"); if (s) s.addEventListener("click", function () { save(false, s); });
  }
  function draft() {
    var X = O, D = X.paid, me = ++run, b = $("[data-ai]"); if (D.t.ANSWER && !X.demo && !window.confirm("अभी का उत्तर हट जाएगा। नया बनवाएँ?")) return;
    say("#kdE", ""); b.disabled = true; b.textContent = "उत्तर लिखा जा रहा है, एक मिनट तक लग सकता है…";
    send(X, "paid").then(function (r) { if (!r || !r.ok) throw r; D.t = r.s; D.sure = r.sure; D.odd = strange(X, r.s); D.by = Math.round((r.ms || 0) / 1000) + " सेकंड · " + (r.by || ""); D.read = false; keep(); if (X.order) save(false, null, X); if (me === run) { var y = window.scrollY; paid(); window.scrollTo(0, y); } })
      .catch(function (x) { if (me !== run) return; console.error(x); b.disabled = false; b.textContent = "AI से मसौदा बनवाइए"; say("#kdE", x && x.error === "limit" ? "नमूने की सीमा पूरी हो गई, कुछ घंटे बाद देखिए।" : "उत्तर अभी नहीं बना। एक मिनट बाद फिर दबाइए।" + (x && x.error ? " (" + x.error + ")" : "")); });
  }
  function save(done, b, X) {
    X = X || O; if (b) b.disabled = true; var c = Object.assign({}, X, { ctx: "" }); if (X === O) keep();
    return api("save", { order_id: X.id, data: c, done: !!done }).then(function (r) { if (!r || !r.ok) throw 0; if (b) { b.disabled = false; b.textContent = "सेव हो गया"; } return true; }).catch(function () { if (b) b.disabled = false; say("#kdP", "सेव नहीं हुआ, इंटरनेट देखिए। लिखा हुआ इस फ़ोन में रखा है।"); return false; });
  }
  function make() {
    var X = O, D = X.paid, b = $("[data-pdf]"), nm = X.o.name || "", miss = PK.filter(function (k) { return !String(D.t[k] || "").trim(); });
    if (miss.length) return say("#kdP", "ख़ाली है: " + miss.map(function (k) { return PN[k]; }).join(", ")); if (nm.length < 2) return say("#kdP", "नाम नहीं है। वापस जाकर नाम लिखिए।");
    if (D.own.trim().length < 30) return say("#kdP", "अपनी सलाह लिखिए, कम से कम दो वाक्य। इसके बिना PDF नहीं बनती।"); if (!D.read) return say("#kdP", "पूरा पढ़कर “मैंने पढ़ लिया” पर टिक कीजिए।");
    say("#kdP", ""); b.disabled = true; b.textContent = "PDF बन रही है…";
    V.pages({ name: nm, q: X.q, lang: X.lang, date: Date.now(), hd: X.hd, t: D.t, own: D.own }).then(function (p) { cs = p; return window.JTTarotPDF.pdf(p); }).then(function (z) {
      blob = z; b.disabled = false; b.textContent = "PDF फिर से बनाइए"; var u = $("#kdOut"), ph = String(X.phone || "").replace(/\D/g, ""), to = ph.length === 10 ? "91" + ph : ph;
      var m = { hi: "नमस्ते " + nm + " जी, मैं ज्योतिषी ज्ञानेंद्र सिंह तोमर, ज्योतिष तर्क से। आपके प्रश्न का उत्तर तैयार है, PDF इसी चैट में भेज रहा हूँ। पढ़कर बताइए, कोई बात साफ़ न हो तो यहीं पूछ लीजिए।", en: "Hello " + nm + ", this is astrologer Gyanendra Singh Tomar from Jyotish Tark. The answer to your question is ready; I am sending the PDF in this chat. Please read it, and ask me here if anything is not clear.", bn: "নমস্কার " + nm + ", আমি জ্যোতিষ তর্ক থেকে জ্যোতিষী জ্ঞানেন্দ্র সিং তোমর। আপনার প্রশ্নের উত্তর তৈরি, PDF এই চ্যাটেই পাঠাচ্ছি। পড়ে জানাবেন, কিছু স্পষ্ট না হলে এখানেই জিজ্ঞেস করুন।" }[X.lang];
      u.innerHTML = '<div class="gm-go"><a class="kn-btn" style="background:#166534" target="_blank" rel="noopener" href="https://wa.me/' + to + "?text=" + encodeURIComponent(m) + '">पहले WhatsApp पर संदेश भेजिए</a><button type="button" class="kn-btn" data-file>फिर PDF भेजिए</button>' + (X.order ? '<button type="button" class="kn-btn line" data-done>भेज दी, पूरा हुआ</button>' : "") + '</div><p class="kn-n">' + cs.length + ' पेज। नीचे देख लीजिए।</p><div class="kd-pv"></div>';
      cs.forEach(function (c, i) { c.setAttribute("role", "img"); c.setAttribute("aria-label", "पेज " + (i + 1)); u.querySelector(".kd-pv").appendChild(c); });
      u.querySelector("[data-file]").addEventListener("click", file); var q = u.querySelector("[data-done]"); if (q) q.addEventListener("click", function () { save(true, q).then(function (ok) { if (ok) { load(); window.scrollTo(0, 0); } }); });
      if (X.order) save(false); u.scrollIntoView({ block: "start" });
    }).catch(function (x) { console.error(x); b.disabled = false; b.textContent = "PDF बनाइए"; say("#kdP", "PDF नहीं बनी। इंटरनेट देखकर फिर दबाइए।"); });
  }
  function file() {
    var n = "Jyotish-Tark-Uttar-" + O.id.slice(-4) + ".pdf", f = null; try { f = new File([blob], n, { type: "application/pdf" }); } catch (e) { /* */ }
    if (f && navigator.canShare && navigator.canShare({ files: [f] }) && /Android|iPhone|iPad/i.test(navigator.userAgent)) { navigator.share({ files: [f] }).catch(function () { /* closed */ }); return; }
    var u = URL.createObjectURL(blob), a = document.createElement("a"); a.href = u; a.download = n; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 60000);
  }

  // without a key: the server's fixed sample chart and questions
  function demo() {
    R.innerHTML = '<p><button type="button" class="kn-lk" data-b>वापस</button></p><div class="kn-f"><h2 class="kd-h1">नमूना देखिए</h2><p>एक बनी-बनाई कुंडली और सवाल। अपने सवालों के लिए चाबी डालकर खोलिए।</p><div class="kd-two"><div class="kn-r"><label class="kn-l" for="kdDq">सवाल</label><select id="kdDq" class="kn-i"><option value="job">मेरी सरकारी नौकरी कब लगेगी?</option><option value="shadi">मेरी शादी कब होगी, लव होगी या अरेंज?</option></select></div><div class="kn-r"><label class="kn-l" for="kdDl">उत्तर की भाषा</label><select id="kdDl" class="kn-i">' + Object.keys(LN).map(function (k) { return '<option value="' + k + '">' + LN[k] + '</option>'; }).join("") + '</select></div></div><div class="gm-go"><button type="button" class="kn-btn" data-dg="free">लाइव उत्तर, मुफ़्त</button><button type="button" class="kn-btn line" data-dg="paid">लिखित उत्तर, ₹101</button></div></div>';
    $("[data-b]").addEventListener("click", function () { login(""); });
    R.querySelectorAll("[data-dg]").forEach(function (b) { b.addEventListener("click", function () { var q = $("#kdDq"); O = { id: "demo", demo: q.value, q: q.options[q.selectedIndex].text, lang: $("#kdDl").value, o: { name: "राहुल", time: "10:30" }, hd: { moon: 8, md: "Mercury", ad: "Rahu", asc: 4, pl: { Sun: 1, Moon: 8, Mars: 1, Mercury: 1, Jupiter: 11, Venus: 12, Saturn: 1, Rahu: 5, Ketu: 11 }, line: "लग्न कर्क · राशि वृश्चिक · अनुराधा नक्षत्र · दशा बुध में राहु" }, paid: b.dataset.dg === "paid" ? { t: {}, own: "", note: "", read: false } : null }; if (O.paid) paid(); else live(); top(); }); });
  }
  window.JTKDesk = { parse: parse };
  if (ls("jt-owner") || ls("jt-wadmin-key")) load(); else login("");
})();
