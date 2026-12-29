/* The YouTube chat of the live show, for live-desk.js: reads every message, finds name, date, time, city and question in it (live-parse.js),
   asks for what is missing, puts the person in the line and tells the number. The keys stay on the server (ytBot in Code.gs).
   JTLiveYT(x): x.api(op, data) → server, x.join(data) → number, x.line() → people waiting, x.on() → show running, x.later(f, ms), x.care(text), x.done() after a change */
(function () {
  "use strict";
  var L = { hi: 0, en: 1, bn: 2 }, SITE = "jyotishtark.in/live";
  var T = {
    all: ["{n} जी, अपना नाम, जन्म तारीख़, जन्म समय, जन्म का शहर और एक सवाल लिखिए। निजी रखना हो तो {u} पर भरें।", "{n}, please write your name, date of birth, birth time, birth city and one question. To keep it private use {u}", "{n}, নাম, জন্ম তারিখ, জন্ম সময়, জন্মের শহর আর একটি প্রশ্ন লিখুন। গোপন রাখতে চাইলে {u}"],
    part: ["{n} जी, बस {m} और लिख दीजिए, आपका नंबर लग जाएगा।", "{n}, please also write your {m}, then your number is set.", "{n}, শুধু {m} লিখে দিন, নম্বর লেগে যাবে।"],
    ampm: ["{n} जी, जन्म समय सुबह का है या रात का? एक शब्द में लिख दीजिए।", "{n}, is the birth time AM or PM?", "{n}, জন্ম সময় সকালের না রাতের? লিখে দিন।"],
    city: ["{n} जी, यह शहर सूची में नहीं मिला। पास के बड़े शहर का नाम लिखिए।", "{n}, I could not find this place. Please write the nearest big city.", "{n}, এই জায়গাটি পেলাম না। কাছের বড় শহরের নাম লিখুন।"],
    got: ["{n} जी, आपका नंबर {k} लग गया। आपसे पहले इंतज़ार में: {a}। लाइव पर बने रहिए।", "{n}, your number is {k}. People before you: {a}. Please stay on the live.", "{n}, আপনার নম্বর {k}। আপনার আগে {a} জন। লাইভে থাকুন।"],
    next: ["{n} जी, आपका नंबर {k} लग गया। अगली बारी आपकी है, सुनते रहिए।", "{n}, your number is {k} and you are next. Keep listening.", "{n}, আপনার নম্বর {k}, এরপরই আপনার পালা।"],
    wait: ["{n} जी, आपका नंबर {k} है। आपसे पहले बाकी: {a}।", "{n}, your number is {k}, {a} people before you.", "{n}, আপনার নম্বর {k}, আগে {a} জন বাকি।"],
    now: ["{n} जी, अब आपकी कुंडली शुरू हो रही है, सुनिए।", "{n}, your chart starts now, please listen.", "{n}, এখন আপনার কুণ্ডলী শুরু হচ্ছে, শুনুন।"],
    help: ["{n} जी, आपकी बात पढ़ी। आप अकेले नहीं हैं। अभी 14416 (टेली-मानस) पर बात कीजिए, मुफ़्त है, दिन-रात। किसी अपने को पास बुला लीजिए।", "{n}, I read your message. You are not alone. In India please call Tele-MANAS 14416 now, free, day and night, and have someone you trust stay with you.", "{n}, আপনার কথা পড়লাম। আপনি একা নন। এখনই 14416 (টেলি-মানস) নম্বরে কথা বলুন, বিনামূল্যে, দিনরাত। কাছের কাউকে পাশে ডাকুন।"]
  };
  var W = { dob: ["जन्म तारीख़", "date of birth", "জন্ম তারিখ"], time: ["जन्म समय (याद न हो तो “पता नहीं”)", "birth time (or “not known”)", "জন্ম সময় (না জানলে “জানি না”)"], place: ["जन्म का शहर", "birth city", "জন্মের শহর"], q: ["अपना सवाल", "question", "প্রশ্ন"], ampm: ["समय सुबह का है या रात का", "if the time is AM or PM", "সময় সকালের না রাতের"] };
  var ASKS = /[?？]|\b(mera|meri|mere|mujhe|hamara)\b.{0,24}\b(dekh\w*|bata\w*)|\b(shadi|shaadi|vivah|marriage|naukri|nokri|noukri|job|career|carrier|vyapar|abroad|paisa|money|love|pyar|business|exam|padhai|ghar|videsh|kundli|kundali|kundly|bhavishya|future|rashi|lagegi|hogi|hoga|milega|milegi)\b|शादी|विवाह|नौकरी|पैसा|कुंडली|करियर|प्यार|भविष्य|विदेश|বিয়ে|চাকরি|কুণ্ডলী|ভবিষ্যৎ/i;
  var NOTIME = /(time|samay|समय|टाइम|সময়)[^\n]{0,18}(nahi|nhi|nahin|नहीं|नही|not|unknown|জানি না|নেই)|pata nahi|pta nhi|pata nhi|nahi pata|पता नहीं|याद नहीं|yaad nahi|not known|don'?t know|জানি না/i;
  // cities as people type them in the chat: small letters, old names, Hindi and Bengali letters
  var AL = { banaras: "varanasi", benares: "varanasi", kashi: "varanasi", allahabad: "prayagraj", ilahabad: "prayagraj", bombay: "mumbai", calcutta: "kolkata", bangalore: "bengaluru", madras: "chennai", gurgaon: "gurugram", baroda: "vadodara", poona: "pune", dilli: "delhi", newdelhi: "delhi", vizag: "visakhapatnam", mysore: "mysuru", faizabad: "ayodhya", kathmandu: "kathmandu" };
  "दिल्ली:delhi नई_दिल्ली:delhi लखनऊ:lucknow कानपुर:kanpur वाराणसी:varanasi बनारस:varanasi काशी:varanasi प्रयागराज:prayagraj इलाहाबाद:prayagraj पटना:patna मुंबई:mumbai मुम्बई:mumbai कोलकाता:kolkata जयपुर:jaipur आगरा:agra मेरठ:meerut गोरखपुर:gorakhpur बरेली:bareilly अलीगढ़:aligarh मथुरा:mathura अयोध्या:ayodhya झाँसी:jhansi झांसी:jhansi ग्वालियर:gwalior भोपाल:bhopal इंदौर:indore इन्दौर:indore जबलपुर:jabalpur उज्जैन:ujjain रीवा:rewa सतना:satna सागर:sagar राँची:ranchi रांची:ranchi जमशेदपुर:jamshedpur धनबाद:dhanbad गया:gaya मुज़फ़्फ़रपुर:muzaffarpur मुजफ्फरपुर:muzaffarpur भागलपुर:bhagalpur दरभंगा:darbhanga रायपुर:raipur बिलासपुर:bilaspur नागपुर:nagpur पुणे:pune नासिक:nashik अहमदाबाद:ahmedabad सूरत:surat वडोदरा:vadodara राजकोट:rajkot जोधपुर:jodhpur उदयपुर:udaipur कोटा:kota अजमेर:ajmer बीकानेर:bikaner चंडीगढ़:chandigarh अमृतसर:amritsar लुधियाना:ludhiana जालंधर:jalandhar देहरादून:dehradun हरिद्वार:haridwar शिमला:shimla जम्मू:jammu नोएडा:noida ग़ाज़ियाबाद:ghaziabad गाजियाबाद:ghaziabad फ़रीदाबाद:faridabad फरीदाबाद:faridabad गुड़गाँव:gurugram गुरुग्राम:gurugram हैदराबाद:hyderabad बेंगलुरु:bengaluru बैंगलोर:bengaluru चेन्नई:chennai भुवनेश्वर:bhubaneswar गुवाहाटी:guwahati काठमांडू:kathmandu কলকাতা:kolkata হাওড়া:howrah দিল্লি:delhi শিলিগুড়ি:siliguri আসানসোল:asansol দুর্গাপুর:durgapur বর্ধমান:bardhaman মালদা:malda আগরতলা:agartala গুয়াহাটি:guwahati ঢাকা:dhaka চট্টগ্রাম:chittagong সিলেট:sylhet রাজশাহী:rajshahi খুলনা:khulna পাটনা:patna রাঁচি:ranchi মুম্বাই:mumbai".split(" ").forEach(function (z) { z = z.split(":"); AL[z[0].replace(/_/g, "").normalize("NFC")] = z[1]; });
  var ODD = /^(gaya|una|mau|sagar|गया|सागर|naam|name|time|place|date|city|born|birth|shaadi|shadi|sir|kab|mera|meri|love|life|govt|bari)$/i;   // also ordinary words, or people's names: a city only when it is said to be one
  function city(t) {
    var ws = t.normalize("NFC").replace(/[^\p{L}\p{M}]+/gu, " ").trim().split(" "), find = function (w) { var k = w.toLowerCase(), q = AL[k] || k, a = []; if (q.length < 3 || (/[^a-z]/.test(q))) return null; try { a = window.BirthChartCalculator.searchPlaces(q, 6); } catch (e) { /* */ } return a.filter(function (z) { return z.label.toLowerCase().split(/[,(]/)[0].replace(/[^a-z]/g, "") === q; })[0] || null; };
    for (var i = 0; i < ws.length; i++) { if (/^(village|vill|gaon|gram|गाँव|गांव|ग्राम)$/i.test(ws[i - 1] || "")) continue; var said = ws.length < 3 || /^(place|city|pob|sthan|janmsthan|janmasthan|in|at|from|स्थान|शहर|জন্মস্থান|শহর)$/i.test(ws[i - 1] || "") || /^(bihar|up|mp|bengal|rajasthan|himachal|uttar|madhya|india|बिहार|यूपी|एमपी|राजस्थान|भारत)$/i.test(ws[i + 1] || ""), two = ws[i + 1] ? find(ws[i] + ws[i + 1]) : null, h = two || (!ODD.test(ws[i]) || said ? find(ws[i]) : null); if (h && (i || ws.length < 3)) return { pick: h, w: two ? ws[i] + " " + ws[i + 1] : ws[i] }; }
    return null;
  }
  // nobody writes to a pattern: run-together numbers, the year first, "in the morning", a village with its district, a name anywhere, one word instead of a question
  var MO = "(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*", NOT = /^(kab|ka|ke|ki|ko|kya|hai|hu|hun|hoon|hoo|h|se|bhi|aur|and|is|my|me|mera|meri|mere|main|mai|sir|guruji|pandit|ji|bahut|very|not|born|janam|janm|date|dob|tob|pob|time|place|from|worried|married|single|job|naukri|shadi|shaadi|marriage|love|दिनांक|तारीख|जन्म|है|हूँ|हूं|मेरी|मेरा|मेरे|मैं|और|कब|का|की|के|সময়|আমার|আমি)$/i;
  var TOPIC = [[/shadi|shaadi|vivah|marriage|marrige|rishta|शादी|विवाह|रिश्ता|বিয়ে/i, "मेरी शादी के बारे में बताइए", "What about my marriage?", "আমার বিয়ে নিয়ে বলুন"], [/naukri|nokri|noukri|job|नौकरी|চাকরি/i, "मेरी नौकरी के बारे में बताइए", "What about my job?", "আমার চাকরি নিয়ে বলুন"], [/career|carrier|kaam|करियर|काम|ক্যারিয়ার/i, "मेरे करियर के बारे में बताइए", "What about my career?", "আমার ক্যারিয়ার নিয়ে বলুন"], [/paisa|money|dhan|पैसा|धन|টাকা/i, "पैसों के बारे में बताइए", "What about money?", "টাকা নিয়ে বলুন"], [/business|vyapar|dukan|व्यापार|दुकान|ব্যবসা/i, "मेरे व्यापार के बारे में बताइए", "What about my business?", "আমার ব্যবসা নিয়ে বলুন"], [/pyar|love|प्यार|प्रेम|প্রেম/i, "मेरे प्रेम संबंध के बारे में बताइए", "What about my love life?", "আমার প্রেম নিয়ে বলুন"], [/padhai|study|exam|पढ़ाई|परीक्षा|পড়া/i, "मेरी पढ़ाई के बारे में बताइए", "What about my studies?", "আমার পড়াশোনা নিয়ে বলুন"], [/videsh|abroad|foreign|विदेश|বিদেশ/i, "विदेश जाने के बारे में बताइए", "Will I go abroad?", "বিদেশ যাওয়া নিয়ে বলুন"]];
  function tidy(t) {
    return t.replace(/[०-९]/g, function (d) { return d.charCodeAt(0) - 2406; }).replace(/[০-৯]/g, function (d) { return d.charCodeAt(0) - 2534; })
      .replace(/(^|[^\d])([0-3]\d)([01]\d)((?:19|20)\d\d)(?!\d)/, "$1$2-$3-$4").replace(new RegExp("\\b((?:19|20)\\d\\d)[\\s,./-]+(" + MO + ")[\\s,./-]+(\\d{1,2})(?!\\d)", "i"), "$3 $2 $1")
      .replace(/\b(\d{1,2})([0-5]\d)\s*(am|pm)\b/gi, "$1:$2 $3").replace(/(^|[^\d:.\/-])(\d{1,2})\s([0-5]\d)\s*(am|pm|baje|bje|बजे)(?![a-z])/gi, "$1$2:$3 $4").replace(/\bin the (morning|evening|afternoon|night)\b/gi, "$1").replace(/\b(d\.?o\.?b|t\.?o\.?b|p\.?o\.?b|name|naam|place|time)\s*[-=]\s*/gi, "$1: ");
  }
  function called(t) {
    var m, rx = /(?:^|[^\p{L}\p{M}])(my name is|mera na+m|name is|na+m|name|myself|मेरा नाम|नाम|আমার নাম|নাম)(?:\s*:\s*|\s+)([\p{L}\p{M}]{2,20})(?:\s+([\p{L}\p{M}]{2,20}))?/giu; while ((m = rx.exec(t))) { if (!NOT.test(m[2])) return m[2] + (m[3] && !NOT.test(m[3]) && !ASKS.test(m[3]) && /^\s*(?:$|[,.\n;|]|hai|h\b|है|dob|d\.o|date|\d)/i.test(t.slice(m.index + m[0].length)) && !city(m[3]) ? " " + m[3] : ""); }
    m = t.match(/(?:^|[\s,])(?:main|mai|मैं|i am|i'm)\s+([\p{L}\p{M}]{3,20})\s*(?=,|\.|\n|hu\b|hoo?n\b|हूँ|हूं)/iu); return m && !NOT.test(m[1]) && !city(m[1]) ? m[1] : "";
  }
  function parse(t0) {
    var t = tidy(t0), o = parse1(t), nm = called(t), d = t.match(/(?:\b(?:dist(?:rict|t)?|jila|zila|jilla)\b|ज़िला|जिला|জেলা)\.?\s*[:-]?\s*([\p{L}\p{M}]{3,20})/iu), c = d && city("city " + d[1]);
    if (c) { o.pick = c.pick; o.place = c.w; } if (nm) o.name = nm; else if (o.name) { o.name = o.name.split(/\s+/).filter(function (w) { return !/^(born|janam|janm|जन्म)$/i.test(w); }).join(" "); if (NOT.test(o.name.split(" ")[0]) || ASKS.test(o.name)) o.name = ""; }
    // of a long message only the part that asks something is the question
    if (o.q) { var bits = o.q.split(/[,।.\n;|]+/).map(function (b) { return b.trim(); }).filter(function (b) { return b.length > 3; }), hit = bits.filter(function (b) { return ASKS.test(b); }); if (hit.length && hit.length < bits.length) o.q = hit.join(", "); o.q = o.q.replace(/^(?:\s*(?:sir|guru ?ji|pandit ?ji|namaste|pranam|jai \w+ \w+|please|plz|se hu|se hoon|morning|evening|nahi pata|pata nahi|\d+))+\s+/i, "").replace(/\p{Extended_Pictographic}/gu, "").replace(/\s+/g, " ").replace(/^[\s,।.]+/, "").trim(); }
    if ((o.dob || o.time) && (!o.q || (o.q.split(/\s+/).length < 3 && !/\?/.test(o.q)) || /\b(village|dist|gaon|vill)\b/i.test(o.q))) { var g = TOPIC.filter(function (z) { return z[0].test(t); })[0]; if (g) o.q = g[/[\u0980-\u09FF]/.test(t) ? 3 : 1]; }
    return o;
  }
  function parse1(t) {
    t = t.replace(/\b(\d{1,2})(\s*(?:st|nd|rd|th)?[\s,./-]*(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*[\s,./-]*)(\d{2})(?!\d|\s*[:.]\s*\d)/i, function (m, d, mo, y) { return d + mo + (+y > new Date().getFullYear() % 100 ? "19" : "20") + y; }).replace(/(\d)(am|pm)\b/gi, "$1 $2");
    var o = window.JTLiveParse(t); if (!o.pick) { var c = city(t); if (c) { o.pick = c.pick; o.place = c.w; if (o.name && o.name.toLowerCase() === c.w.toLowerCase()) o.name = ""; } }
    if (o.name) o.name = o.name.replace(/^(?:my name is|name|naam|मेरा नाम|नाम|নাম|dob|d\.?o\.?b\.?|sir|hello|hi)\s+/i, "").replace(/^(dob|sir|hello|hi|name|naam)$/i, "").replace(/\s+(hai|h|है)$/i, "").trim();
    if (o.q) { if (o.place && o.pick) o.q = o.q.replace(new RegExp("(?<![\\p{L}\\p{M}])(?:(?:place|city|pob|at|in|from)\\s+)?" + o.place.replace(/[^\p{L}\p{M} ]/gu, ".") + "(?![\\p{L}\\p{M}])(?:[\\s,]*(?:up|bihar|mp|india|बिहार)(?![\\p{L}\\p{M}]))?", "iu"), " "); o.q = o.q.replace(/^\s*(?:d\.?o\.?b\.?|born|place|time)\b|\b(?:born(?: on)?|place|dob)\s*$/gi, " ").replace(/\s+/g, " ").replace(/^[\s,.;:-]+|[\s,;:-]+$/g, ""); }
    return o;
  }
  window.JTLiveYTParse = parse;
  window.JTLiveYT = function (x) {
    var S = null, key = "jt_yt", busy = false, gen = 0, out = [], last = 0, st = { state: "off", n: 0, j: 0, err: "", name: "" };
    var eve = new Date(Date.now() - 432e5).toDateString(); try { S = JSON.parse(localStorage.getItem(key)); } catch (e) { /* new */ } if (!S || S.d !== eve) S = { d: eve, chat: "", page: "", seen: {}, sent: {}, ppl: {} };
    function save() { try { localStorage.setItem(key, JSON.stringify(S)); } catch (e) { /* the memory is enough */ } }
    function tongue(t) { return /[\u0980-\u09FF]/.test(t) ? "bn" : /[\u0900-\u097F]/.test(t) ? "hi" : /\b(when|will|what|should|how|which|my)\b/i.test(t) && !/\b(kab|mera|meri|mere|mujhe|hogi|hoga|kya|hai|kaisa|kaisi|lagegi|milegi|milega)\b/i.test(t) ? "en" : ""; }
    function nick(n) { return String(n || "").replace(/^@/, "").replace(/[-_.](?=\w*\d)\w{2,6}$/, "").replace(/\d+$/, "").replace(/[^\p{L}\p{M}\p{N} ]+/gu, " ").replace(/\s+/g, " ").trim().slice(0, 24) || "मित्र"; }
    function tell(p, k, o, first) { o = o || {}; var i = L[p.l || "hi"], t = T[k][i].replace("{u}", SITE).replace("{n}", p.name ? p.name.split(" ")[0] : p.nick); Object.keys(o).forEach(function (z) { t = t.replace("{" + z + "}", o[z]); }); if (!first && out.length > 14 && /^(all|part|wait)$/.test(k)) return; out[first ? "unshift" : "push"](t); }
    // one answer every five seconds at most, so that YouTube does not take the channel for a spammer
    function speak() { if (!out.length || Date.now() - last < 5000) return; last = Date.now(); var t = out.shift(); S.sent[t.slice(0, 60)] = 1; x.api("say", { t: t }).then(function (r) { S.sent[r.id] = 1; save(); }, function (e) { st.err = e && e.error || "net"; if (st.err === "rateLimitExceeded" || st.err === "net") { out.unshift(t); last = Date.now() + 15000; } }); }
    function lacks(p) { var a = []; if (!p.dob) a.push("dob"); if (!p.time && !p.notime) a.push("time"); if (!p.pick) a.push("place"); if (!p.q) a.push("q"); return a; }
    function part(d) { return /subah|savere|morning|\bam\b|सुबह|सवेरे|সকাল|ভোর/i.test(d) ? "am" : /raat|rat\b|sha+m|dopahar|evening|night|\bpm\b|रात|शाम|दोपहर|রাত|বিকেল|সন্ধ্যা|দুপুর/i.test(d) ? "pm" : ""; }
    function hear(m) {
      if (S.seen[m.id]) return; S.seen[m.id] = 1; if (S.sent[m.id] || S.sent[m.t.slice(0, 60)] || !m.who) return; st.n++;
      var p = S.ppl[m.who] = S.ppl[m.who] || { nick: nick(m.name), asks: 0 }, t = m.t.replace(/:[a-z0-9_-]+:/gi, " ").trim(), g = tongue(t); if (g) p.l = g; p.at = Date.now();
      if (x.care(t) === "self") { if (!p.help) { p.help = 1; tell(p, "help", null, true); } x.alarm(p.nick, t); return; }
      if (p.no) { var w = x.line(), i = w.map(function (z) { return z.id; }).indexOf(p.id); if (i >= 0) { if (/number|nambar|kitna|kab aa|baari|bari|नंबर|बारी|कब आएगा|নম্বর|পালা/i.test(t) && Date.now() - (p.said || 0) > 240000) { p.said = Date.now(); tell(p, i ? "wait" : "next", { k: p.no, a: i }); } return; } if (Date.now() - p.joined < 60000) return; S.ppl[m.who] = p = { nick: p.nick, l: p.l, asks: 0, at: Date.now(), before: 1 }; }
      var o = parse(t), open = p.dob || p.asks || p.q, tried = o.dob || (o.time && !o.vague) || (o.place && o.pick && open);
      if (!tried && !open && !ASKS.test(t)) return;   // only talking, greeting
      if (p.before && !o.dob) return;   // the same person a second time: only with new details
      if (o.dob) { p.dob = o.dob; if (o.name && o.name.length > 1 && !(o.pick && o.name === o.place)) p.name = o.name.replace(/\s+/g, " ").slice(0, 40); } else if (/(?:^|[\n,;])\s*(?:name|naam|नाम|নাম)\s*[:=-]/i.test(t) && o.name) p.name = o.name.slice(0, 40);
      if (o.time) { p.time = o.time; p.vague = !!o.vague; p.notime = false; } else if (NOTIME.test(t)) { p.notime = true; p.time = ""; p.vague = false; } if (p.vague && part(t)) { var h = +p.time.slice(0, 2), night = part(t) === "pm"; p.time = ("0" + (night ? h % 12 + 12 : h % 12)).slice(-2) + p.time.slice(2); if (/raat|\brat\b|रात|রাত|night/i.test(t) && h < 5) p.time = ("0" + h).slice(-2) + p.time.slice(2); if (/raat|\brat\b|रात|রাত|night/i.test(t) && h === 12) p.time = "00" + p.time.slice(2); p.vague = false; }
      if (o.pick) p.pick = { label: o.pick.label, lat: o.pick.lat, lng: o.pick.lng }; else if (o.place) p.lost = true;
      if (o.gender) p.gender = o.gender; if (o.q && o.q.length > 5 && !(NOTIME.test(o.q) && !ASKS.test(o.q))) p.q = o.q.slice(0, 300); else if (!p.q && !(NOTIME.test(t) && !ASKS.test(t)) && !o.dob && !o.time && !o.pick && (ASKS.test(t) || (open && lacks(p).join() === "q" && t.length > 3))) p.q = t.slice(0, 300);
      p.due = Date.now() + (lacks(p).length || p.vague ? 12000 : 0);   // people often write in two or three messages: a short wait before asking
    }
    function round() {
      Object.keys(S.ppl).forEach(function (w) {
        var p = S.ppl[w]; if (p.no || !p.due || p.due > Date.now() || p.busy) return; var a = lacks(p), quiet = Date.now() - p.at > 110000;
        if (p.dob && p.pick && quiet) { if (!p.q) p.q = p.l === "en" ? "What stands out in my chart?" : p.l === "bn" ? "আমার কুণ্ডলীতে বিশেষ কী আছে?" : "मेरी कुंडली में सबसे ख़ास बात क्या है?"; if (p.vague || !p.time) { p.time = ""; p.vague = false; p.notime = true; } a = lacks(p); }
        if (a.length || p.vague) {
          if (p.asks > 2) { p.due = quiet ? 0 : Date.now() + 30000; return; } if (p.asked === a.join() + !!p.vague + (p.lost ? p.at : "")) { p.due = Date.now() + 30000; return; }
          p.asked = a.join() + !!p.vague + (p.lost ? p.at : ""); p.asks++; p.due = Date.now() + 30000; var i = L[p.l || "hi"];
          if (a.length > 2 && !p.dob) tell(p, "all"); else if (!a.length) tell(p, "ampm"); else if (a.join() === "place" && p.lost) { p.lost = false; tell(p, "city"); } else tell(p, "part", { m: a.concat(p.vague ? ["ampm"] : []).map(function (k) { return W[k][i]; }).join(", ") }); return;
        }
        p.busy = true; x.join({ yt: w, name: p.name || p.nick, dob: p.dob, time: p.time || "", place: p.pick.label, lat: p.pick.lat, lng: p.pick.lng, gender: p.gender || "", q: p.q, lang: p.l || "hi" }).then(function (r) { p.no = r.no; p.id = r.id; p.joined = Date.now(); st.j++; tell(p, r.ahead ? "got" : "next", { k: r.no, a: r.ahead }); ["dob", "time", "pick", "q", "gender"].forEach(function (k) { delete p[k]; }); }, function (e) { if (e && e.error === "already") p.no = -1; else p.due = Date.now() + 20000; }).then(function () { p.busy = false; save(); x.done(); });
      });
    }
    function read(g) {
      if (g !== gen) return; if (!x.on()) { st.state = "ready"; return x.later(function () { read(g); }, 4000); }
      x.api("read", { chat: S.chat, page: S.page }).then(function (r) { st.err = ""; st.state = r.live ? "live" : "nolive"; if (!r.live) return 25000; S.chat = r.chat; S.page = r.page || S.page; (r.list || []).forEach(function (m) { try { hear(m); } catch (e) { console.error("chat", e); } }); save(); return Math.max(10000, r.wait || 0); }, function (e) { st.err = e && e.error || "net"; st.state = st.err === "link" ? "unlinked" : "err"; return st.err === "quota" ? 600000 : 20000; }).then(function (ms) { x.later(function () { read(g); }, ms); });
    }
    (function tick() { x.later(function () { if (busy) { round(); speak(); } tick(); }, 1500); })();
    return {
      st: st, start: function () { if (busy) return; busy = true; gen++; st.state = "ready"; read(gen); }, stop: function () { busy = false; gen++; out = []; st.state = "off"; },
      called: function (id) { if (!busy) return; Object.keys(S.ppl).forEach(function (w) { var p = S.ppl[w]; if (p.id === id && !p.told) { p.told = 1; tell(p, "now", null, true); } }); },
      _hear: hear, _s: function () { return S; }, _out: out
    };
  };
})();
