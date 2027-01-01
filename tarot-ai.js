/* Jyotish Tark — tarot page: the visitor writes their own question, draws cards in the studio,
   and the reading is written fresh for that question and those cards by the site's reading service
   (same backend and same free / ₹11 question count as the site chat). Follow-up questions about the
   same cards continue below the reading.
   Safety net: the studio's own written reading (tarot-ask.js) is always built first and kept hidden;
   it is shown whenever the service is off, busy, slow or out of free questions, so the free tool never breaks.
   Loaded after tarot-ask.js and before tarot-studio.js; the studio calls JT_TAROT_AI.enhance(). */
(function () {
  "use strict";
  var API = "https://script.google.com/macros/s/AKfycbw1dACJE9HKwOxwmsMlTJQWP3mQ2BsoIXme2FpHO1WnWut2O3_4slsNQkM1RlKCfgNr/exec";
  var KEEP = "jt-tarot-ai";                 // sessionStorage: the open reading, so it survives a payment redirect
  var en = function () { return window.JT_TAROT_LANG === "en"; };
  var T = function (h, e) { return en() ? e : h; };
  // Bengali page (/bn/): the page's own words are turned by bn-runtime.js; here only the language of the answer and of what goes into the question box
  var BNP = document.documentElement.lang === "bn", BNW = function (s) { return BNP && window.JT_BNR ? window.JT_BNR(s) : s; };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  function ss(k, v) { try { if (v === undefined) return sessionStorage.getItem(k); if (v === null) sessionStorage.removeItem(k); else sessionStorage.setItem(k, v); } catch (e) { return null; } }

  // same browser id, owner key and paid orders as the site chat, so the free count is shared
  var SID = (function () { var x = ls("jt-ai-sid"); if (!x) { x = Math.random().toString(36).slice(2, 12) + Date.now().toString(36); ls("jt-ai-sid", x); } return x || "anon"; })();
  var ABROAD = (function () { try { var z = Intl.DateTimeFormat().resolvedOptions().timeZone || ""; return !!z && !/^Asia\/(Kolkata|Calcutta|Kathmandu)$/.test(z); } catch (e) { return false; } })();
  function owner() { return ls("jt-owner") || undefined; }
  function token() { try { var a = JSON.parse(ls("jt-acct") || "null"); return (a && a.token) || ""; } catch (e) { return ""; } }
  function orders() { try { return JSON.parse(ls("jt-aiq") || "[]").slice(-10); } catch (e) { return []; } }
  function addOrder(oid) { var a = orders(); if (a.indexOf(oid) < 0) a.push(oid); ls("jt-aiq", JSON.stringify(a.slice(-10))); }

  // ---------- topic of a free-text question (used for the backup reading and the card headings) ----------
  var TOPIC_RX = [
    ["nazar", /nazar|नज़र|नजर|टोना|tona|jadu|जादू|black ?magic|बुरी|negativ|evil|নজর|জাদু|তুকতাক/i],
    ["marriage", /(?:\bladk[aei]\b|लड़क[ाेी]|ছেলে|মেয়ে).{0,24}(?:ghar|\b[wb]al|घर|वाल|বাড়ি)|shaadi|shadi|\bsh?aa?di\b|\brisht?e\b|\briste\b|शादी|विवाह|vivah|marriage|marry|rishta|रिश्ता आ|proposal|दुल्ह|husband|wife|pati|patni|पति|पत्नी|sasural|ससुराल|বিয়ে|বিবাহ|স্বামী|স্ত্রী|শ্বশুর|\bbiye\b|\bbie\b/i],
    ["love", /love|pyaar|pyar|प्यार|प्रेम|prem|\bex\b|एक्स|crush|gf|bf|girlfriend|boyfriend|relationship|रिश्त|breakup|ब्रेकअप|वापस आ|wapas|feel|महसूस|dil|दिल|ভালোবাস|প্রেম|প্রাক্তন|সম্পর্ক|\bbhalobas/i],
    ["career", /job|naukri|now?kri|naukari|नौकरी|career|करियर|promotion|interview|इंटरव्यू|boss|office|ऑफ़िस|salary|govt|sarkari|सरकारी|selection|চাকরি|কেরিয়ার|পদোন্নতি|অফিস|\bchakri\b/i],
    ["money", /pais[aeo]|पैस|आर्थिक|आमदनी|arthik|money|business|बिज़नेस|बिजनेस|व्यापार|vyapar|loan|लोन|karz|कर्ज़|कर्ज|profit|invest|dhan|धन|টাকা|ব্যবসা|ঋণ|\btaka\b|\bbyabsa\b/i],
    ["study", /exam|परीक्षा|pariksha|padhai|पढ़ाई|पढाई|result|रिज़ल्ट|college|कॉलेज|neet|jee|upsc|admission|study|পরীক্ষা|পড়াশোনা|কলেজ|ভর্তি/i],
    ["family", /family|परिवार|parivar|mummy|papa|माँ|पिता|bhai|भाई|behen|बहन|ghar me|घर में|saas|পরিবার|বাবা|মা |ভাই|বোন|বাড়ি/i]
  ];
  function topicOf(q) { for (var i = 0; i < TOPIC_RX.length; i++) if (TOPIC_RX[i][1].test(q)) return TOPIC_RX[i][0]; return "life"; }

  // ---------- question box (replaces the topic + ready-made question lists) ----------
  var EX = {
    hi: ["क्या वो मुझसे सच में प्यार करता है?", "क्या इस साल मेरी सरकारी नौकरी लगेगी?", "मेरा एक्स वापस आएगा या मुझे आगे बढ़ना चाहिए?", "क्या मुझे यह बिज़नेस शुरू करना चाहिए?", "मेरी शादी की बात आगे बढ़ेगी या नहीं?"],
    en: ["Does he really love me?", "Will I get a government job this year?", "Will my ex come back or should I move on?", "Should I start this business?", "Will my marriage talks move forward?"]
  };
  // one tap writes a ready question the visitor can change (typing is the hardest step on a phone)
  var TP = [["प्यार", "Love", "क्या वो मुझसे सच में प्यार करता है?", "Does this person really love me?"], ["एक्स", "Ex", "मेरा एक्स वापस आएगा या मुझे आगे बढ़ना चाहिए?", "Will my ex come back or should I move on?"],
    ["शादी", "Marriage", "मेरी शादी कब तक होगी?", "When will I get married?"], ["नौकरी", "Job", "मेरी नौकरी कब लगेगी?", "When will I get a job?"], ["पैसा", "Money", "मेरी पैसों की स्थिति कब सुधरेगी?", "When will my money situation improve?"]];
  var box, ta, exTimer, redraw = "";
  function syncState() {
    var A = window.JT_ASK; if (!A || !ta) return;
    var q = ta.value.replace(/\s+/g, " ").trim();
    A.state.q = "custom"; A.state.custom = q; A.state.topic = topicOf(q); A.state.person = null;
    ss("jt-tarot-q", q);
  }
  function eg(x) { return BNP ? "যেমন: " + BNW(x) : T("जैसे: ", "e.g. ") + x; }
  function labels() {
    if (!box) return;
    $(".tt-ai-lg", box).textContent = T("आपके मन में क्या सवाल है?", "What is on your mind?");
    TP.forEach(function (t, i) { var b = $$(".tt-tp", box)[i]; if (b) b.textContent = T(t[0], t[1]); });
    $("[data-other]", box).textContent = W3("कुछ और", "Something else", "অন্য কিছু"); $("[data-other]", box).setAttribute("data-no-en", "");
    $(".tt-ai-hint", box).textContent = T("हिंदी, English या meri shaadi kab hogi, जैसे चाहें लिखें।",
      "Write it the way you would say it to a friend.");
    var ex = EX[en() ? "en" : "hi"], i = 0;
    clearInterval(exTimer);
    ta.placeholder = eg(ex[0]);
    exTimer = setInterval(function () { if (document.activeElement !== ta && !ta.value) ta.placeholder = eg(ex[(++i) % ex.length]); }, 3500);
  }
  function mountAsk() {
    var A = window.JT_ASK, form = $("#ttForm"), tp = $("#ttTopics"), qs = $("#ttQs");
    if (!A || !form || !tp || !qs || $("#ttAiAsk")) return;
    tp.closest("fieldset").hidden = true; qs.closest("fieldset").hidden = true;
    var pb = $("#ttPersonBox"); if (pb) pb.classList.add("tt-ai-gone");
    box = document.createElement("fieldset");
    box.className = "tt-step"; box.id = "ttAiAsk";
    box.innerHTML = '<legend><span class="tt-ai-lg"></span></legend><div class="tt-tps">' + TP.map(function () { return '<button type="button" class="tt-tp" aria-pressed="false"></button>'; }).join("") + '<button type="button" class="tt-tp" data-other aria-pressed="false"></button></div>' +
      '<textarea id="ttAiQ" class="tt-ai-q" rows="3" maxlength="300" enterkeyhint="done"></textarea>' +
      '<p class="tt-ai-hint"></p>';
    tp.closest("fieldset").insertAdjacentElement("beforebegin", box);
    ta = $("#ttAiQ");
    if (window.JTVoice) window.JTVoice.attach(ta, { lang: en() ? "en" : BNP ? "bn" : "hi", label: BNW(T("बोलकर लिखें", "Speak instead")) });
    // a link from a tarot topic page (tarot.html?q=love_return) opens with that question written in
    var fromLink = A.state.q !== "custom" && /[?&]q=/.test(location.search) ? A.questionText() : "";
    ta.value = BNW(fromLink) || ss("jt-tarot-q") || "";
    ta.addEventListener("input", syncState); ta.setAttribute("aria-label", BNW(T("अपना सवाल लिखें", "Write your question")));
    var other = $("[data-other]", box), chips = $$(".tt-tp", box).filter(function (b) { return b !== other; }), els = false;
    var isTp = function (t) { return ta.value === t[2] || ta.value === BNW(t[2]) || ta.value === t[3]; };
    var mark = function () { chips.forEach(function (b, i) { b.setAttribute("aria-pressed", String(isTp(TP[i]))); }); other.setAttribute("aria-pressed", String(ta.value.trim() ? !TP.some(isTp) : els)); };
    ta.addEventListener("input", mark); mark();
    chips.forEach(function (b, i) { b.addEventListener("click", function () {
      var ready = !ta.value.trim() || TP.some(isTp);   // never over the visitor's own words
      els = false; if (ready) { ta.value = BNW(T(TP[i][2], TP[i][3])); syncState(); mark(); } else ta.focus();
      try { if (window.gtag) window.gtag("event", "tarot_topic_tap", { topic: TP[i][1] }); } catch (e) { /* */ }
    }); });
    other.addEventListener("click", function () {   // an empty box and the keyboard: their own question
      els = true; if (TP.some(isTp)) { ta.value = ""; syncState(); } mark(); ta.focus();
      ta.placeholder = W3("अपना सवाल यहाँ लिखें या बोलें", "Write or speak your own question here", "আপনার প্রশ্ন এখানে লিখুন বা বলুন"); clearInterval(exTimer);
      try { if (window.gtag) window.gtag("event", "tarot_topic_tap", { topic: "Other" }); } catch (e) { /* */ }
    });
    ta.addEventListener("keydown", function (e) { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); form.requestSubmit ? form.requestSubmit() : form.dispatchEvent(new Event("submit", { cancelable: true })); } });
    document.querySelectorAll(".tt-lang button").forEach(function (b) { b.addEventListener("click", function () { setTimeout(labels, 0); }); });
    var step1 = document.querySelector(".tt-steps li span"); if (step1) { step1.setAttribute("data-tt-hi", "प्रश्न लिखें"); step1.setAttribute("data-tt-en", "Write your question"); step1.textContent = T("प्रश्न लिखें", "Write your question"); }
    // the studio re-renders the hidden lists on language change; keep our question as the active one
    var orig = A.render; A.render = function () { orig.apply(A, arguments); syncState(); };
    labels(); syncState();
    form.addEventListener("submit", function (e) {
      var cw = care(ta.value), old = $("#ttCare"); if (old) old.remove();
      var od = cw ? null : redraw === ta.value.trim() ? null : askedBefore(ta.value, ($("#ttName") || {}).value);
      if (!cw && !od) { redraw = ""; return; }
      e.preventDefault(); e.stopImmediatePropagation();
      if (od) {
        var n = document.createElement("div"); n.id = "ttCare"; n.setAttribute("data-no-en", ""); n.className = "tt-panel tt-ai"; n.setAttribute("role", "status");
        n.innerHTML = "<p><b>" + esc(W3("यह सवाल पहले पूछा जा चुका है।", "This question has already been asked.", "এই প্রশ্নটি আগেই করা হয়েছে।")) + "</b></p><p>" + esc(W3("एक ही सवाल पर बार-बार कार्ड निकालने से हर बार अलग बात दिखती है और उलझन बढ़ती है। पहली बार के कार्ड ही इसका जवाब हैं।", "Drawing again and again for one question shows something different each time and only adds confusion. The first cards are the answer.", "একই প্রশ্নে বারবার কার্ড তুললে প্রতিবার আলাদা কথা আসে, তাতে দ্বিধা বাড়ে। প্রথমবারের কার্ডই এর উত্তর।")) + '</p><p><button type="button" class="tt-btn" data-old="1">' + esc(W3("पहला जवाब देखें", "See the first answer", "প্রথম উত্তর দেখুন")) + '</button></p><p><button type="button" class="tt-lk" data-new="1" style="min-height:44px;background:none;border:0;padding:0;font:inherit;text-decoration:underline;cursor:pointer;color:inherit">' + esc(W3("यह किसी और के लिए है, नए कार्ड निकालें", "This is for someone else, draw new cards", "এটি অন্য কারও জন্য, নতুন কার্ড তুলুন")) + "</button></p>";
        box.insertAdjacentElement("afterend", n); n.scrollIntoView({ block: "center" });
        n.querySelector("[data-old]").addEventListener("click", function () { n.remove(); reopen(od); });
        n.querySelector("[data-new]").addEventListener("click", function () { n.remove(); redraw = ta.value.trim(); form.requestSubmit ? form.requestSubmit() : form.dispatchEvent(new Event("submit", { cancelable: true })); });
        return;
      }
      var d = document.createElement("div"); d.id = "ttCare"; d.setAttribute("data-no-en", ""); d.className = "tt-panel tt-ai"; d.setAttribute("role", "alert"); d.innerHTML = md(cw); box.insertAdjacentElement("afterend", d); d.scrollIntoView({ block: "center" });
    }, true);
  }

  // ---------- markdown (bold, lists, mini-headings, links to our own pages only) ----------
  function href(u) {
    if (/^https:\/\/(www\.)?jyotishtark\.in\//.test(u)) return u;
    if (/^(\.\.\/)?(en\/)?[a-z0-9\-]+\.html([?#][\w=&\-#]*)?$/i.test(u)) return u;
    return "";
  }
  function md(t) {
    var out = [], list = false;
    esc(t).split(/\n/).forEach(function (l) {
      l = l.replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>").replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, function (m, a, u) { var h = href(u.replace(/&amp;/g, "&")); return h ? '<a href="' + esc(h) + '">' + a + "</a>" : a; });
      var b = l.match(/^\s*(?:[-*•]|\d+[.)])\s+(.*)$/);
      if (b) { if (!list) { out.push("<ul>"); list = true; } out.push("<li>" + b[1] + "</li>"); return; }
      if (list) { out.push("</ul>"); list = false; }
      if (!l.trim()) return;
      if (/^#{1,4}\s/.test(l)) { out.push("<h4>" + l.replace(/^#+\s*/, "") + "</h4>"); return; }
      if (/^<b>[^<]{2,80}<\/b>:?$/.test(l.trim())) { out.push("<h4>" + l.trim().replace(/^<b>|<\/b>:?$/g, "") + "</h4>"); return; }
      out.push("<p>" + l + "</p>");
    });
    if (list) out.push("</ul>");
    return out.join("");
  }
  function soften(t, p) {
    t = t.replace(/(इस बात का |का )?(पक्का |ठोस )?प्रमाण है/g, function (m, a) { return (a || "का ") + "संकेत है"; }).replace(/(पक्का|पक्के) (संकेत|इशारा)/g, "अच्छा $2").replace(/(पक्की|पूरी) संभावना/g, "अच्छी संभावना").replace(/निश्चित रूप से होगी/g, "होने के अच्छे संकेत हैं").replace(/निश्चित रूप से होगा/g, "होने के अच्छे संकेत हैं").replace(/(^|[\s*])(निश्चित रूप से|निश्चित ही|यक़ीनन|यकीनन),? /g, "$1")
      .replace(/(ज़रूर|जरूर|अवश्य) (मिलेगी|मिलेगा|मिलेंगे)/g, "मिलने की अच्छी संभावना है").replace(/(ज़रूर|जरूर|अवश्य) (होगी|होगा)/g, "होने की अच्छी संभावना है").replace(/पूरी तरह (से )?आपके पक्ष में (है|रहेगा|रहेगी)/g, "आपकी तरफ़ झुकता है").replace(/\b(will )(definitely|certainly|surely) /gi, "is likely to ").replace(/\b(definitely|certainly|undoubtedly),? /gi, "")
      .replace(/\d{1,3} ?% ?(की|के|का)? ?/g, "").replace(/ताश के (इन )?(पत्त)/g, "$1$2");
    // a "yes" in front of a sentence that says no
    return t.replace(/(^|\n|[।*] ?)(हाँ|हां), (?=[^।\n]*(संभावना[^।\n]{0,14}(कम|नहीं)|नतीजे पर नहीं|मिली-जुली|मिला-जुला))/g, "$1").replace(/(^|\n)Yes, (?=[^.\n]*(unlikely|not likely|low chance))/g, "$1");
  }
  function split(text, hard) {   // answer text + the SUGGEST follow-up questions
    var m = String(text || "").match(/\n?[ \t]*\**SUGGEST\**:\**([\s\S]*)$/i), sug = [];
    if (m) { sug = m[1].split("|").map(function (s) { return s.replace(/[*_]/g, "").trim(); }).filter(function (s) { return s && s.length < 80; }).slice(0, 3); text = text.slice(0, m.index); }
    text = String(text).replace(/तारत/g, "टैरो").replace(/बुद्ध ग्रह/g, "बुध ग्रह").replace(/غ/g, "ग").replace(/[\u0600-\u06FF]+/g, "");
    if (hard) {                                                    // nothing for sale under such an answer
      var kept = text.split("\n").filter(function (l) { return !/\]\([^)]*(report|sampurna|consultation|mera-2027|poochho)[^)]*\)|₹/.test(l); }).join("\n");
      text = kept.trim().length > text.length / 2 ? kept : text.replace(/\[([^\]]+)\]\([^)]*\)/g, "$1");
    }
    return { text: soften(String(text)).replace(/[ \t]*\[[^\]\n]{0,80}\](?!\()/g, "").trim(), sug: sug };   // [F1], [ ], [card: …]: labels, not links
  }

  // ---------- talking to the backend ----------
  // no answer in 25 seconds: the request is given up and sent once more. The server knows it by its number (rid), so an
  // answer that was already written comes back at once and is counted once.
  var LIMIT = 25000;
  function post(body) {
    var ac = window.AbortController ? new AbortController() : null, tm;
    return Promise.race([fetch(API, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(body), signal: ac ? ac.signal : undefined }).then(function (r) { return r.json(); }),
      new Promise(function (ok, no) { tm = setTimeout(function () { no(new Error("slow")); if (ac) ac.abort(); }, LIMIT); })])
      .then(function (j) { clearTimeout(tm); return j; }, function (e) { clearTimeout(tm); throw e; });
  }
  function newId() { return Math.random().toString(36).slice(2, 12) + Date.now().toString(36); }
  // a hiccup (network, a busy model): once more, quietly; a payment or limit answer is final
  function postTwice(body) {
    var again = function () { return new Promise(function (ok) { setTimeout(ok, 1200); }).then(function () { body.tries = 2; return post(body); }); };
    return post(body).then(function (j) { return j && !j.ok && /^(busy|gemini 5|empty answer|no answer)/.test(j.error || "") ? again() : j; }, again);
  }
  function ask(q, hist, ctx, lang, again, rid) {
    return postTwice({ action: "ai", rid: rid, mode: "tarot", again: again || undefined, q: q, hist: hist, ctx: ctx || R.ctx, lang: lang || R.lang, page: location.pathname.split("/").slice(-2).join("/"),
      sid: SID, test: ls("jt-test") || undefined, token: token(), aiq: orders(), owner: owner(), persona: "tara", abroad: ABROAD || undefined, dost: (function () { try { return localStorage.getItem("jt-dost") || undefined; } catch (e) { return undefined; } })() })
      .then(function (j) { if (j && j.dost) try { localStorage.removeItem("jt-dost"); if (j.dost === "ok") localStorage.setItem("jt-gift", "1"); } catch (e) { /* */ } if (!j || !j.ok) { var e = new Error((j && j.error) || "no answer"); e.free = j && j.free; throw e; } return j; });
  }

  // ---------- language, positions and a fresh draw for every new question ----------
  // Most visitors type Hindi in English letters, with any spelling, so both languages are counted; when the words do not
  // settle it, the language of the conversation so far stays (fallback).
  var HIW = /^(k[yi]+a+|kaya|kyu+n?|kyon|kab|kaha+n?|kais[aei]|kaun|kon|kitn[aei]|kis(ko|ka|ki|se|ne|liye)?|kuch|kuchh|koi|mer[aei]|mei?n?|mai|main|mujh?[eai]*|muj(he|se|ko)|ham|hum|ham[ae]r[aei]|ap|aap|ap[kn][aeiou]|aap[kn][aeio]|apn[aei]|tum|tumhar[aei]|tu|wo|woh|vo|voh|ye|yeh|yah|us(ka|ki|ke|ko|se|ne)?|un(ka|ki|ke|ko|se)|is(ka|ki|ke|ko|se|ne)|in(ka|ki|ke|ko|se)|h|hai+|hain|hei|hu|hun|hoon|ho|hog[aei]|hoga|hong[ei]|hua|hui|hue|hot[aei]|hona|honi|tha|thi|raha|rah[aei]|rhi|rha|rhe|kar|karu|karun|karo|karna|karni|karta|karti|karte|karega|karegi|karke|kiya|kar(e|en|enge)|jayeg[aei]|jaeg[aei]|jana|jata|jati|jate|gaya|gay[aei]|gyi|gya|aayeg[aei]|aaeg[aei]|ayeg[aei]|aat[aei]|aat|aana|ana|aaya|aayi|mileg[aei]|milna|mil|milta|chahiye|chaiye|chahie|chaht[aei]|sakt[aei]|sakhta|lag(eg[aei]|ta|ti|na)?|nahi+n?|nai|nhi|nah[ie]|mat|na|aur|or|ya|lekin|magar|par|pe|pas+|paas|pads|se|ko|ka|ki|ke|bhi|bhee|to|toh|hi|liye|liya|sath|saath|bahu?t|bohu?t|bhot|bahot|jyada|zyada|jaldi|abhi|ab|phir|fir|kabhi|sab|sabhi|acch?[aei]|ach+[aei]|sahi|galat|shadi|shaadi|sadi|saadi|vivah|byah|rist[aei]|risht[aei]|rishton?|naukri|nokri|pyar|pyaar|pati|patni|ladk[aei]|ladka|beta|beti|bacch?[aei]|paisa|paise|ghar|dil|zindagi|jindagi|jeevan|jivan|saal|sal|mahin[aei]|din|log|baat|bat|bata(o|iye|ye|do|na)?|likho|likhiye|bolo|boliye|pasand|wapas|vapas|dost|kaam|kam|samay|upay|dusr[aei]|doosr[aei]|pehl[aei]|pahl[aei]|namaste|ji)$/;
  var ENW = /^(the|a|an|i|im|my|mine|myself|am|are|was|were|will|would|should|shall|can|could|does|did|do|have|has|had|been|be|being|what|when|where|which|who|why|how|if|this|that|these|those|there|he|she|they|we|you|your|his|her|him|them|our|us|it|its|and|but|not|of|for|with|from|about|in|on|at|by|after|before|get|getting|got|go|going|come|coming|back|find|give|tell|know|think|feel|want|need|make|take|start|leave|ever|any|some|more|most|good|right|time|soon|really|still|again|next|now|please)$/;
  function langOf(q, fallback) {
    if (/[\u0980-\u09FF]/.test(q)) return "bn";
    if (/[\u0900-\u097F]/.test(q)) return "hi";
    var h = 0, e = 0;
    String(q).toLowerCase().replace(/[^a-z\s]/g, " ").split(/\s+/).forEach(function (w) { if (!w) return; if (HIW.test(w)) h++; if (ENW.test(w)) e++; });
    if (/^\s*(will|does|do|did|is|are|am|can|could|should|would|when|what|why|how|who|where)\b/i.test(q) && !/\b(hai|hain|kya|hoga|hogi|mera|meri|mere|mujhe|nahi|karu|raha|rahi)\b/i.test(q)) return "en";
    if (BNP) return e > h && !/\b(ami|amar|amake|tumi|tomar|apni|apnar|ache|achhe|hobe|kobe|keno|kemon|bhalo|biye|korbo|korbe|jabe|pabo|ki)\b/i.test(q) ? "en" : "bn";   // Bengali typed in English letters: answered in Bengali
    return h > e ? "hi" : e > h ? "en" : (fallback || "hi");
  }
  // "Hindi me likho", "in English please": the language asked for by name, and whether the message says nothing else
  function langAsked(q) {
    if (/^\s*(?:(?:in|please|pls|answer|reply|write)\s+)*(?:bengali|bangla|বাংলায়|বাংলা|बांग्ला|बंगाली)(?:\s+(?:me|mein|mai|please|te|likho|likhun|bolo|bolun|में|लिखो|লিখুন|বলুন|লেখো|বলো))*[\s.!।]*$/i.test(q)) return { l: "bn", only: true };
    var s = " " + String(q).toLowerCase().replace(/[^a-z\u0900-\u097F\s]/g, " ").replace(/\s+/g, " ") + " ";
    var hi = /( hind[ie]e? | hindhi |हिंदी|हिन्दी)/.test(s), eng = /( english | inglish | angre[zj]i |अंग्रेज़?ी|अंग्रेजी|इंग्लिश)/.test(s);
    if (hi === eng) return null;
    var rest = s.replace(/ (hindi|hinde|hindee|hindhi|english|inglish|angre[zj]i) /g, " ").replace(/हिंदी|हिन्दी|अंग्रेज़ी|अंग्रेजी|इंग्लिश/g, " ").split(/\s+/).filter(function (w) {
      return w && !/^(me|mei|mein|mai|main|m|in|to|ko|please|pls|plz|likho|likhiye|likhe|likhen|likhna|likh|lik|bolo|boliye|bol|bole|bataye|batao|bataiye|batayen|bata|do|dijiye|de|jawab|answer|reply|write|speak|tell|say|translate|language|bhasha|karo|kare|kijiye|kar|samjhao|samjhaiye|samjha|ji|mujhe|muje|mere|liye|ye|yeh|isko|ise|it|this|the|again|can|could|you|only|sirf|hi|में|मे|लिखो|लिखिए|लिखें|बोलो|बोलिए|बताओ|बताइए|बताएं|बताएँ|दो|दीजिए|जवाब|उत्तर|कृपया|मुझे|इसे|यह|करो|समझाओ|समझाइए)$/.test(w);
    });
    var says = / (me|mei|mein|mai|main|m|in|to|ko|please|pls|plz) |में|मे /.test(s) || !rest.length;
    return says && rest.length <= 4 && (rest.length === 0 || /likh|bol|bata|jawab|answer|reply|write|speak|लिख|बोल|बता|जवाब|उत्तर/.test(s)) ? { l: hi ? "hi" : "en", only: rest.length === 0 } : null;
  }
  var POS3 = { hi: ["अभी की स्थिति", "रुकावट", "परिणाम"], en: ["Where things stand", "The obstacle", "The outcome"], bn: ["এখনকার অবস্থা", "বাধা", "পরিণাম"] };
  function deck() { return (window.JT_TAROT && window.JT_TAROT.deck) || []; }
  function byId(id) { var d = deck(); for (var i = 0; i < d.length; i++) if (d[i].id === id) return d[i]; return null; }
  function rnd(n) { try { var a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] % n; } catch (e) { return Math.floor(Math.random() * n); } }
  function draw3() {
    var pool = deck().slice(), out = [];
    for (var i = 0; i < 3 && pool.length; i++) { var c = pool.splice(rnd(pool.length), 1)[0]; out.push({ card: c, reversed: rnd(100) < 25 }); }   // same 1-in-4 reversal as the studio
    return out;
  }
  function score(picked) {             // same weights as the studio's meter for 3 cards
    var w = [0.25, 0.30, 0.45], t = 0;
    picked.forEach(function (p, i) { var s = p.card.yesNoWeight || 50; if (p.reversed) s = s > 55 ? Math.max(25, s - 28) : Math.min(62, s + 14); t += s * w[i]; });
    return Math.min(98, Math.max(18, Math.round(t)));
  }
  function cname(c, lang) { var h = String(c.nameHi || c.nameEn).replace(/\s*\(.*$/, ""); return lang === "en" ? c.nameEn : lang === "bn" ? BNW(h) : h; }
  // short Bengali meaning of a card: the same card texts as the one-card pages (tarot-cards.js), turned by bn-runtime.js
  function bnCard(p) { var L = window.JT_TCARDS || [], n = p.card.nameEn; for (var i = 0; i < L.length; i++) if (L[i].e === n) return { m: BNW(p.reversed ? L[i].rh : L[i].uh), a: BNW(L[i].ah) }; return { m: "", a: "" }; }

  // ---------- the reading ----------
  // R = the open reading: {sig, q, name, lang, ctx, cards:[[name, rev]], thread:[{r,t}], sug, state:"wait|ok|fb|pay", pend}
  var R = null;
  function rule(q) { return window.JTGuard ? window.JTGuard.rule(q) : ""; }
  // health, court, debt, luck: the third card is not an "outcome"; nothing here may sound like a forecast
  var POSC = { hi: ["अभी मन की स्थिति", "क्या भारी लग रहा है", "ताक़त कहाँ से मिलेगी"], en: ["How you feel now", "What weighs on you", "Where strength can come from"], bn: ["এখন মনের অবস্থা", "কী ভারী লাগছে", "শক্তি কোথা থেকে আসবে"] };
  // a short follow-up without a subject of its own ("mann ki shanti ke liye kya karu") stays under the rule of the question before it
  function hardQ(q) { if (kind(q)) return q; if (!R || topicOf(q) !== "life") return ""; for (var i = R.thread.length - 1; i >= 0; i--) if (R.thread[i].r === "u" && !R.thread[i].same && R.thread[i].t !== q) return kind(R.thread[i].t) ? R.thread[i].t : ""; return ""; }
  function address(q) {
    var all = (R && R.q ? R.q + " " + R.thread.map(function (m) { return m.r === "u" ? m.t : ""; }).join(" ") + " " : "") + q;
    if (BNP && !/[\u0900-\u097F]/.test(q)) return "VISITOR: address as আপনি; Bengali verbs have no gender.";
    if (/\b(mere|mera|merey) (pati|husband|boyfriend|bf)\b|\bmy (husband|boyfriend|bf)\b|\b(chahti|karti|rahi|sakti) (hu|hun|hoon)\b|\b\w{2,}(u|oo|au)ngi\b|\b(pa|kar|ja|ho|reh|rah|ban|mil|bol|de|le|so)u?gi\b(?= (ke|ki|ya|kya|na|nahi|main|mai))|\b(\d+ (ko|tarikh)[^?]{0,12})?ladk[ae] (wale )?(mujhe )?d[eh]+k(h)?ne (aa?y[ae]|aa?yi)|मुझे देखने|(ऊँगी|ऊंगी|ूँगी|ूंगी)|मेरे पति|(चाहती|करती|रही|सकती) (हूँ|हूं)/i.test(all)) return "VISITOR: a woman (her own words show it).";
    if (/\bmeri (patni|wife|biwi|girlfriend|gf)\b|\bmy (wife|girlfriend|gf)\b|\b(chahta|karta|raha|sakta) (hu|hun|hoon)\b|मेरी पत्नी|(चाहता|करता|रहा|सकता) (हूँ|हूं)/i.test(all)) return "VISITOR: a man (his own words show it).";
    return "VISITOR: man or woman is not known, so write आप चाहते हैं / कर रहे हैं / चाहेंगे, never चाहती हैं / रही हैं / चाहेंगी.";
  }
  function kind(q) { return window.JTGuard ? window.JTGuard.kind(q) : ""; }
  function care(q) { return window.JTGuard ? window.JTGuard.careWord(q) : ""; }
  function cardCtx(info) {
    var bn = info.lang === "bn", hi = info.lang !== "en" && !bn, hq = hardQ(info.q || "");
    if (hq && info.picked.length === 3) info.pos = POSC[bn ? "bn" : hi ? "hi" : "en"];
    if (bn) info.pos = info.pos.map(BNW);
    var lines = ["READING LANGUAGE: " + (bn ? "Bengali in Bengali script — write the whole reply in Bengali, headings included" : hi ? "Hindi in Devanagari — write the whole reply in Hindi, headings included" : "English") + ".",
      (info.same === 3 ? "ASKED AGAIN, SAME CARDS — the visitor puts the same question once more; these are the cards of the first time and they stand. 80 to 130 words, no card headings, no new reading: say kindly that drawing again does not change it, give the same lean in one plain sentence, answer whatever is new in their words (when, a call, a message), and one thing to do while waiting" :
        info.same === 2 ? "NO NEW QUESTION — the visitor only acknowledged the last answer; these are the cards already read" :
        info.same ? "SAME QUESTION, SAME CARDS — the visitor only asked for the last answer in this language. Give the same reading of these same cards again, complete, in the READING LANGUAGE; same verdict, no comment about the language" :
        info.follow ? "NEW QUESTION, NEW DRAW — fresh cards drawn just now for this question only (read these, not earlier cards)" : "TAROT CARDS (drawn by the visitor just now") + ", in spread order; " + info.picked.length + "-card spread):"];
    info.picked.forEach(function (p, i) {
      var c = p.card, rev = !!p.reversed, clip = function (s) { s = String(s || "").replace(/\s+/g, " ").trim(); return s.length > 170 ? s.slice(0, 167) + "…" : s; };
      var mean = rev ? (hi ? c.reversedHi : c.reversedEn) || c.reversedEn : (hi ? c.uprightHi : c.uprightEn) || c.uprightEn;
      lines.push((i + 1) + ". Heading to use: " + info.pos[i] + " — " + cname(c, info.lang) + (rev ? (bn ? " (উল্টো)" : hi ? " (उल्टा)" : " (reversed)") : "") + " [card: " + c.nameEn + (rev ? ", reversed" : ", upright") + "]" +
        (c.element ? "; element " + c.element : "") + (c.grahaEn ? "; graha " + c.grahaEn : "") + "; meaning: " + clip(mean) +
        (c.feelingsEn && /love|marriage/.test(info.topic) ? "; feelings: " + clip(c.feelingsEn) : "") + (c.careerEn && /career|money/.test(info.topic) ? "; work: " + clip(c.careerEn) : ""));
    });
    var band = info.prob >= 72 ? "favourable" : info.prob >= 48 ? "mixed — possible with effort or conditions" : "unfavourable for now";
    if (!hq && !/pya+r kar|love me|loves me|प्यार कर|पसंद कर/i.test(info.q || "")) lines.push("Favourability meter shown on the page: " + info.prob + "% (" + band + ") — your answer must agree with it.");
    var qn = " " + String(info.q || "").toLowerCase() + " ";
    var heart = /pya+r kar|love me|loves me|प्यार कर|पसंद कर|yaad kar|याद कर|wapa?s aa|वापस आ|come back|(uske|unke|उसके|उनके) (dil|man|दिल|मन)|\bya+d (kar|aa?|to)|याद (आ|कर)|\b(crush|he|she|they)\b.{0,20}\b(likes?|loves?|miss(es)?|think(s|ing)?|feels?|want me)\b|feelings?\b|फीलिंग|(?:\b(wo|vo|woh|voh|us(ko|e|ka|ki|ke)|un(ko|ka|ki|ke|he)|ladk[aeio]+)\b|वो |वह |उस|उन|लड़क).{0,40}(\bsoch(?! rah[ia] h[uo])|सोच(?! (रही|रहा) हू)|pasand|पसंद|\bdil\b|दिल)|\b(mere|meri) (bare?|baare) (me|mein) .{0,12}soch|soch(ta|ti|te|) .{0,14}mere|मेरे बारे में/.test(qn);   // their love is no yes or no of the cards
    if (!heart && !hq && info.same !== 1 && /( ya | ye | या )(na|nahi|nhi|नहीं|ना|न)[ ?]|^ (kya|क्या) |हाँ| (haa?n?|hm|hn) (aa|a+y|ho|kar|bol|k[ae] )|\b(will|does|should|is|can)\b/.test(qn)) lines.push("YES/NO QUESTION: the first sentence of the answer part (सार) says plainly which way it leans, as the meter does: " + (info.prob >= 60 ? "towards YES" : info.prob >= 45 ? "open, neither yes nor no yet" : "towards NO for now") + "; then the one reason. Quick phone typing: 'hm / hn / ha aayegi, hogi' means 'हाँ आएगी, होगी', the other side saying yes.");
    if (/\b(me|mai|main|mein) .{0,24}soch rah[ia] h.{0,40}(b[ae]?ta|kya)|(main|मैं) .{0,20}सोच (रही|रहा) .{0,30}(बता|क्या)|what am i thinking/.test(qn) && !/\b(wo|vo|us|ladka|uske|mere bare)\b/.test(qn)) { heart = false; lines.push("THEY ASK YOU TO GUESS THEIR THOUGHT: say lightly in the first sentence of सार / The answer that cards do not read thoughts, so you will not guess; never state what they are thinking about. Then what these cards suggest for the coming weeks, and invite them to write the matter itself."); }
    if (heart) lines.push("ANOTHER PERSON'S HEART: cards cannot see it. Say this kindly in the FIRST SENTENCE OF सार / The answer (that part is shown on top), with no yes and no no there, never write that they do or do not love the visitor (not 'प्यार तो है' either); read the cards for the visitor's side, the mood between the two, and one honest thing to say or ask.");
    if (info.prev && !info.same) lines.push("EARLIER ANSWER ON THE SAME MATTER: to \"" + String(info.prev.q).slice(0, 160) + "\" the cards leaned " + (info.prev.p >= 60 ? "towards YES" : info.prev.p >= 45 ? "to an open, mixed result" : "towards NOT NOW") + ". That answer stands. These new cards only add to it (how, what to watch, who moves first). Never tell the opposite as if nothing had been said: if they look different, say in one sentence how the two fit together (for example: the talk is possible, but not by itself or not at once).");
    if (/\b(aaj|aj|kal|today|tomorrow|tonight|baje)\b|आज|कल |बजे|আজ|কাল/.test(qn)) lines.push("ONE DAY OR HOUR: cards show a direction over weeks, not a day or an hour. Say that in the first sentence of सार, then the lean for the coming weeks; no yes or no for today or tomorrow.");
    if (!hq && info.picked.length === 3) lines.push("CARD 2 IS THE OBSTACLE: tell only what this card HOLDS BACK, also when it is a beautiful card (then: too much of it, waiting for it, or its lack). Never read it as success, victory or good news.");
    if (!/kab|\bkb\b|कब|when|kitn[aei]|कितन|how long|kobe|কবে/.test(qn)) lines.push("They did not ask WHEN: leave the timing part out.");
    if (window.JTMood && !info.same) lines = lines.concat(window.JTMood.lines(info.q || "", R ? R.thread : []), "CARDS ONLY: their birth chart is not here, never say that a kundali, planet or dasha shows something.");
    lines.push("Topic (guessed from the words): " + info.topic + (info.name ? "; visitor's name: " + info.name : ""));
    lines.push(address(info.q || "")); if (hq) lines.push(rule(hq) + " In every part: no words like \"will improve\", \"in your favour\", \"good days are coming\"; no link to a report.");
    return lines.join("\n").slice(0, 6500);
  }
  // ---------- one question, one answer ----------
  // Somebody asked eight times in an hour whether the boy's family would say yes, and got eight different answers (46%, 81%,
  // "little hope" …). The first cards stand: a question is recognised by what it is about, in any spelling or script.
  var CONCEPT = { boy: /\bladk[ea]\b|\bladko\b|\blarke\b|लड़के|लड़का|ছেলে|\bboys?\b/, girl: /\bladki\b|लड़की|মেয়ে|\bgirls?\b/, home: /\bghar\b|घर|\b[wb]al[eo]n?\b|वाल[ेो]|परिवार|\bfamily\b|বাড়ি|পরিবার/, wed: /\bsh?aa?di\b|\bvivah\b|\bmarr\w+|शादी|विवाह|বিয়ে|\bbiye\b/, bond: /\brisht\w+|\brist[ae]\b|रिश्त|সম্পর্ক/,
    love: /pya+r|\blove\w*|प्यार|प्रेम|ভালোবাস/, ex: /\bex\b|एक्स|প্রাক্তন/, back: /wapa?s|\bback\b|वापस|ফিরে/, they: /\b(wo|woh|vo|voh|he|she|us|usk[aei]|usne)\b|वो |वह |उसक|उनक|উনি/, job: /nau?kri|\bjobs?\b|नौकरी|চাকরি/, gov: /sarkari|govt|government|सरकारी/, leave: /chh?od|badal|\bchange\b|switch|resign|छोड़|बदल|বদল/, promo: /promotion|प्रमोशन|पदोन्नति/, biz: /business|vyapa+r|dhand[ae]|dukan|बिज़नेस|बिजनेस|व्यापार|दुकान|ব্যবসা/,
    money: /pais[aeo]|\bmoney\b|पैस|आर्थिक|आमदनी|arthik|aamdani|financ|টাকা|আর্থিক/, exam: /exam|pariksha|result|परीक्षा|रिज़ल्ट|পরীক্ষা/, study: /padhai|admission|college|पढ़ाई|कॉलेज/, kin: /\bbehe?n\b|\bbhai\b|\bbet[ai]\b|\bsister\b|\bbrother\b|\bson\b|\bdaughter\b|बहन|भाई|बेट[ाी]|বোন|ভাই/, abroad: /videsh|abroad|visa|विदेश|वीज़ा/, start: /\bshuru kar|\bstart\b|शुरू कर/, meet: /mileg|\bmeet\b|\bfind\b|मिलेग/ };
  function keyOf(q) { q = String(q || "").toLowerCase().normalize("NFC").replace(/[.,!?।"']/g, " ").replace(/\s+/g, " ").trim() + " "; return Object.keys(CONCEPT).filter(function (k) { return new RegExp(CONCEPT[k].source.normalize("NFC")).test(q); }).join("+"); }
  function sameQ(a, b) {
    var x = function (s) { return String(s || "").toLowerCase().replace(/[^a-z\u0900-\u09ff]+/g, ""); }; if (!x(a) || !x(b)) return false; if (x(a) === x(b)) return true;
    return keyOf(a) && keyOf(a) === keyOf(b) && Math.max(a.split(/\s+/).length, b.split(/\s+/).length) < 17;
  }
  var OLD = "jt-tarot-old", DAYS = 3;
  function olds() { var a = []; try { a = JSON.parse(ls(OLD) || "[]"); } catch (e) { a = []; } return a.filter(function (o) { return o && o.R && Date.now() - o.t < DAYS * 864e5; }); }
  function keepOld() { if (!R || R.state !== "ok" || kind(R.q)) return; var a = olds().filter(function (o) { return o.R.sig !== R.sig; }), was = olds().filter(function (o) { return o.R.sig === R.sig; })[0]; a.push({ t: was ? was.t : Date.now(), R: Object.assign({}, R, { ctx: "" }) }); try { ls(OLD, JSON.stringify(a.slice(-6))); } catch (e) { /* full: fine */ } }
  function askedBefore(q, name) {
    if (kind(q)) return null; var nm = function (s) { return String(s || "").trim().toLowerCase(); };
    return olds().reverse().filter(function (o) { return !(nm(name) && nm(o.R.name) && nm(name) !== nm(o.R.name)) && [o.R.q].concat(o.R.thread.filter(function (m, i) { return i && m.r === "u" && !m.same; }).map(function (m) { return m.t; })).some(function (x) { return sameQ(x, q); }); })[0] || null;
  }
  var W3 = function (h, e, b) { return BNP ? b : T(h, e); };
  function showSaved(host) {
    host.innerHTML = '<section class="tt-panel tt-verdict"><div><p class="tt-q">“' + esc(R.q) + '”</p><h2>' + esc(BNW(T("आपके कार्ड", "Your cards"))) + "</h2><p>" +
      R.cards.map(function (c) { return esc(en() ? c[0] : BNW(c[1])) + (c[2] ? " <small>(" + esc(BNW(T("उल्टा", "reversed"))) + ")</small>" : ""); }).join(" · ") + "</p></div></section>";
    host.hidden = false;
  }
  function reopen(o) {
    var host = $("#ttReading"), tb = $("#ttTable"); if (!host) return; R = o.R; R.state = "ok"; R.pend = null; if (tb) tb.hidden = true;
    showSaved(host); paint(host); host.scrollIntoView({ block: "start" });
    try { if (window.gtag) window.gtag("event", "tarot_same_question"); } catch (e) { /* */ }
  }
  function save() { try { ss(KEEP, JSON.stringify(R)); } catch (e) { /* too big: fine */ } }

  var CSS = ".tt-ai-gone{display:none!important}.tt-ai-open #jtBotBtn,.tt-ai-open .jtx-fab{display:none!important}.tt-over.tt-over{margin:18px 0 8px;padding:14px 16px;border:1.5px solid #B8892B;border-radius:8px;background:#fff}.tt-over h3.tt-over-h{margin:0 0 4px;font:600 19px/1.4 var(--jt-sans,Mukta,system-ui,sans-serif);color:#7A1F1F}.tt-over p{margin:0;font-size:17px;line-height:1.6;color:#2B1810}.tt-ai .tt-over{margin-top:12px}.tt-ai-payhost{margin-top:18px}";   // the look is in tarot-studio.css

  function el(html) { var d = document.createElement("div"); d.innerHTML = html; return d.firstElementChild; }
  function chipsHTML(list) { return list.length ? '<div class="tt-ai-chips">' + list.map(function (s) { return '<button type="button" data-q="' + esc(s) + '">' + esc(s) + "</button>"; }).join("") + "</div>" : ""; }

  // draw the reading area from R (used for a fresh reading, a language switch, and after a payment redirect)
  // one quiet line of paid help under the answer, only where a report fits the question; the free kundali is always offered with it
  var OFFER = {
    marriage: ["vivah-samay-report.html", 99, "विवाह समय रिपोर्ट", "Marriage Timing Report", "जन्म विवरण से विवाह के अनुकूल समय", "favourable periods for marriage, from your birth details"],
    love: ["prem-report.html", 299, "प्रेम जीवन रिपोर्ट", "Love Life Report", "जन्म विवरण से आपका प्रेम-जीवन विस्तार से", "your love life in detail, from your birth details"],
    career: ["career-report.html", 99, "करियर रिपोर्ट", "Career Report", "जन्म विवरण से काम की दिशा और अनुकूल समय", "work direction and favourable periods, from your birth details"],
    study: ["shiksha-report.html", 99, "शिक्षा रिपोर्ट", "Education Report", "जन्म विवरण से पढ़ाई की दिशा और अनुकूल समय", "study direction and favourable periods, from your birth details"],
    y27: ["mera-2027.html", Date.now() < Date.parse("2027-01-06T00:00:00+05:30") ? 99 : 0, "आपका 2027", "Your 2027", "जन्म विवरण से आपके नए साल की झलक", "a look at your new year, from your birth details"]
  };
  function offerHTML() {
    var tp = R.thread.length ? "life" : topicOf(R.q); for (var i = R.thread.length - 1; i >= 0 && tp === "life"; i--) if (R.thread[i].r === "u" && !R.thread[i].same) tp = topicOf(R.thread[i].t);
    // nothing for sale under a question about illness, court, debt or fear; no "when will I marry" report for someone who speaks of a husband or wife
    var all = R.q + " " + R.thread.map(function (m) { return m.r === "u" ? m.t : ""; }).join(" "), hard = kind(all) || (window.JTGuard && window.JTGuard.kind(R.q));
    if (tp === "marriage" && /\bpati\b|patni|husband|\bwife\b|\bbiwi\b|sasural|पति|पत्नी|बीवी|ससुराल/i.test(all)) tp = "life";
    if (hard) return "";
    var o = tp === "nazar" ? null : OFFER[tp] || OFFER.y27, base = document.documentElement.lang === "en" ? "/en/" : BNP ? "/bn/" : "/", E2 = BNP ? "/en/" : base;
    var see = { marriage: 7, love: 7, career: 10, study: 5 }[tp], sees = { 7: W3("विवाह का घर", "the house of marriage", "বিয়ের ঘর"), 10: W3("काम का घर", "the house of work", "কাজের ঘর"), 5: W3("पढ़ाई का घर", "the house of learning", "পড়াশোনার ঘর") }[see];
    return '<div class="tt-ai-of"><b>' + esc(W3("समय जानना है? वह जन्म कुंडली से दिखता है", "Want to know the time? The birth chart shows that", "সময় জানতে চান? তা জন্মকুণ্ডলী থেকে দেখা যায়")) + "</b><p>" +
      esc(W3("कार्ड अभी का झुकाव बताते हैं। अपनी कुंडली मुफ़्त बनाइए: ", "Cards show how things lean now. Make your free kundali: ", "কার্ড এখনকার ঝোঁক দেখায়। বিনামূল্যে কুণ্ডলী বানান: ") + (sees ? sees + W3(" और चल रही दशा वहीं खुल जाएगी।", " and your running dasha open right there.", " ও চলতি দশা সেখানেই খুলবে।") : W3("आपके ग्रह और चल रही दशा वहीं दिख जाएगी।", "your planets and running dasha are shown right there.", "আপনার গ্রহ ও চলতি দশা সেখানেই দেখা যাবে।"))) + "</p>" +
      '<a class="tt-btn" data-of="free" href="' + base + (BNP ? "kundali" : "kundali-form") + ".html" + (see ? "?see=" + see : "") + '">' + esc(W3("मुफ़्त कुंडली बनाएँ", "Make my free kundali", "বিনামূল্যে কুণ্ডলী বানান")) + "</a>" +
      '<div class="tt-ai-lks">' + (o ? '<a class="tt-lk" data-of="' + o[0].replace(".html", "") + '" href="' + (o[0] === "mera-2027.html" ? E2 : base) + o[0] + '">' + esc(W3(o[2], o[3], o[3]) + (o[1] && !ABROAD ? ", ₹" + o[1] : "")) + "</a>" : "") + '<a class="tt-lk" data-of="talk" href="' + E2 + 'consultation.html">' + esc(W3("ज्योतिषी से बात, ₹301 से", "Talk to the astrologer, from ₹301", "জ্যোতিষীর সঙ্গে কথা, ₹301 থেকে")) + "</a></div></div>";
  }
  // the written answer, put in the order a worried person needs it: the short answer, when, what to do; the card-by-card part opens on a tap.
  // Same words, same prompt: only the order on the page changes. Anything that does not fit the pattern is shown as it came.
  function lay(m, picked, hard) {
    var intro = [], secs = [], cur = null;
    String(m).split("\n").forEach(function (l) {
      var h = l.match(/^\s*#{1,4}\s+(.+)$/) || l.match(/^\s*\*\*([^*]{2,90})\*\*:?\s*$/);
      if (h) { cur = { h: h[1].replace(/[*:]+/g, "").trim(), b: [] }; secs.push(cur); } else (cur ? cur.b : intro).push(l);
    });
    var is = function (rx) { for (var i = 0; i < secs.length; i++) if (rx.test(secs[i].h)) return secs.splice(i, 1)[0]; return null; };
    var cards = [], rest = [];
    if (hard || !picked.length) return md(m);
    var sum = is(/^(सार|सारांश|संक्षेप|निष्कर्ष|সার|সংক্ষেপ|সোজা কথা|মূল কথা|summary|in short|the short|overall|bottom line)/i), when = sum && is(/^(कब|समय|কবে|কখন|সময়|when|timing)/i);
    if (!sum || !sum.b.join("").trim()) return md(m);
    secs.forEach(function (x) { var p = picked.filter(function (c) { return x.h.indexOf(cname(c.card, "hi")) >= 0 || (BNP && x.h.indexOf(cname(c.card, "bn")) >= 0) || x.h.toLowerCase().indexOf(cname(c.card, "en").toLowerCase()) >= 0; })[0]; if (p) cards.push([x, p]); else rest.push(x); });
    if (!cards.length) return md(m);
    return '<div class="tt-sum">' + md(sum.b.join("\n")) + (when ? md(when.b.join("\n")) : "") + "</div>" +
      rest.map(function (x) { return "<h4>" + esc(x.h) + "</h4>" + md(x.b.join("\n")); }).join("") +
      '<details class="tt-full"><summary>' + esc(T("हर कार्ड का पूरा मतलब पढ़ें", "Read what each card says")) + "</summary>" +
      cards.map(function (c) { return '<section class="tt-cs"><div class="tt-mini" data-ci="' + esc(c[1].card.id) + '" data-rv="' + (c[1].reversed ? 1 : "") + '"></div><div><h4>' + esc(c[0].h.replace(/ [—–-] /, ": ")) + "</h4>" + md(c[0].b.join("\n")) + "</div></section>"; }).join("") + "</details>";
  }
  // while the answer is being written: what each drawn card stands for, so the wait is spent reading
  function cardList(d) {
    return '<ul class="tt-wait">' + turnPicked({ d: d }).map(function (p) { var c = p.card, e = R.lang === "en";
      if (BNP && !e) return "<li><b>" + esc(cname(c, "bn")) + (p.reversed ? " (উল্টো)" : "") + "</b> " + esc(bnCard(p).m) + "</li>";
      return "<li><b>" + esc(cname(c, R.lang)) + (p.reversed ? (e ? " (reversed)" : " (उल्टा)") : "") + "</b> " + esc(p.reversed ? (e ? c.reversedEn : c.reversedHi) : (e ? c.uprightEn : c.uprightHi)) + "</li>"; }).join("") + "</ul>";
  }
  function waitCards() { return R.thread.length > 1 || hardQ(R.q) ? "" : cardList(R.d); }
  function paint(host) {
    document.documentElement.classList.add("tt-ai-open");              // the site's floating chat button would cover the ask box
    var w = host.querySelector(".tt-ai");
    if (!w) { w = el('<section class="tt-panel tt-ai" data-no-en aria-live="polite"></section>');   /* data-no-en: already in its own language, the English page's word translator must leave it alone */ var v = host.querySelector(".tt-verdict"); if (v) v.insertAdjacentElement("afterend", w); else host.prepend(w); }
    var fb = host.querySelector(".tt-ai-fb");
    if (fb) fb.hidden = R.state !== "fb" && !R.slow && !(R.state === "pay" && R.thread.length < 2);
    w.hidden = R.state === "fb";
    // today's free full answers are used: the short meaning of the cards stays free and comes first, the offer after it
    var over = R.state === "pay" && R.thread.length < 2 && fb && !hardQ(R.q), nt = host.querySelector(".tt-over"), dayOut = R.why && R.why.error === "day";
    if (over) {
      if (!nt) { nt = el('<section class="tt-panel tt-over" data-no-en></section>'); fb.insertAdjacentElement("beforebegin", nt); }
      nt.innerHTML = dayOut ? "<p>" + esc(W3("आज के 30 पूरे उत्तर हो चुके हैं। नीचे इन कार्डों का छोटा मतलब है।", "Today's 30 full answers are used. The short meaning of these cards is below.", "আজকের 30টি পুরো উত্তর শেষ। নিচে এই কার্ডগুলির ছোট অর্থ।")) + "</p>" : "<h3 class=\"tt-over-h\">" + esc(W3("आज के 11 मुफ़्त पूरे उत्तर हो चुके हैं", "Today's 11 free full answers are used", "আজকের 11টি বিনামূল্যের পুরো উত্তর শেষ")) + "</h3><p>" + esc(W3("आपके सवाल में कोई गलती नहीं है, दोबारा पूछने की ज़रूरत नहीं। नीचे इन कार्डों का छोटा मतलब मुफ़्त है, और उसके बाद पूरा उत्तर पाने का तरीक़ा।", "Nothing is wrong with your question and there is no need to ask it again. The short meaning of these cards is free below, and after it, how to get the full answer.", "আপনার প্রশ্নে কোনো ভুল নেই, আবার জিজ্ঞেস করতে হবে না। নিচে এই কার্ডগুলির ছোট অর্থ বিনামূল্যে, তারপর পুরো উত্তর পাওয়ার উপায়।")) + "</p>";
      if (fb.nextElementSibling !== w) fb.insertAdjacentElement("afterend", w);
    } else if (nt) { nt.remove(); if (fb) fb.insertAdjacentElement("beforebegin", w); }
    var h = R.wish && !hardQ(R.q) ? "<p class=\"tt-ai-wish\"><b>" + esc(R.wish) + "! 🙏</b></p>" : "";
    R.thread.forEach(function (m, i) {
      if (m.r === "u" && i > 0) {
        h += '<p class="tt-ai-u">' + esc(m.t) + "</p>";
        if (m.d && !m.same) h += '<div class="tt-ai-draw"><span class="tt-ai-dl">' + esc(m.l === "en" ? "New cards for this question · Signs " : "इस प्रश्न के लिए नए कार्ड · संकेत ") + m.p + "%</span>" +
          '<div class="tt-minis">' + turnPicked(m).map(function (p, k) { return '<figure><div class="tt-mini" data-tc="' + i + ":" + k + '"></div><figcaption>' + esc(POS3[m.l][k]) + "<br><b>" + esc(cname(p.card, m.l)) + "</b>" + (p.reversed ? " <small>(" + esc(m.l === "en" ? "reversed" : "उल्टा") + ")</small>" : "") + "</figcaption></figure>"; }).join("") + "</div></div>";
      }
      if (m.r === "a") { var u = R.thread[i - 1] || {}; h += R.state === "care" && i === R.thread.length - 1 ? md(m.t) : lay(m.t, turnPicked(i === 1 ? { d: R.d } : u), hardQ(u.q0 || u.t || R.q)); }
    });
    if (R.state === "wait") h += '<div class="tt-ai-load"><i></i><span>' + esc(R.thread.length < 2 ? T("आपके सवाल के लिए रीडिंग लिखी जा रही है, करीब 15 सेकंड", "Writing the reading for your question, about 15 seconds") : T("उत्तर लिखा जा रहा है…", "Writing the answer…")) + "</span></div>" + waitCards();
    if (R.state === "pay" && R.pend && R.pend.d) h += '<p class="tt-ai-u">' + esc(R.pend.t) + "</p>" + (dayOut || hardQ(R.pend.t) ? "" : '<div class="tt-over"><h3 class="tt-over-h">' + esc(W3("आज के 11 मुफ़्त पूरे उत्तर हो चुके हैं", "Today's 11 free full answers are used", "আজকের 11টি বিনামূল্যের পুরো উত্তর শেষ")) + "</h3><p>" + esc(W3("सवाल में कोई गलती नहीं है। इस सवाल के लिए निकले कार्ड और उनका छोटा मतलब मुफ़्त है:", "Nothing is wrong with your question. The cards drawn for it and their short meaning are free:", "প্রশ্নে কোনো ভুল নেই। এই প্রশ্নের জন্য ওঠা কার্ড ও তাদের ছোট অর্থ বিনামূল্যে:")) + "</p></div>") + cardList(R.pend.d);
    if (R.state === "pay") h += '<div class="tt-ai-payhost"></div>' + offerHTML();
    if (R.state === "ok" || R.state === "err" || R.state === "care") {
      if (R.state === "err") h += '<p class="tt-ai-err">' + esc(R.err || "") + "</p>" + (R.pend ? '<p class="tt-ai-u">' + esc(R.pend.t) + '</p><p><button type="button" class="tt-btn" data-again="1">' + esc(W3("फिर कोशिश करें", "Try again", "আবার চেষ্টা করুন")) + "</button></p>" : "");
      if (R.state === "ok") h += offerHTML();
      h += '<div class="tt-ai-more"><h3>' + esc(T("कुछ और पूछना है?", "Anything else on your mind?")) + "</h3><p>" + esc(T("हर नए सवाल के लिए नए कार्ड निकलते हैं।", "New cards are drawn for every new question.")) + (typeof R.left !== "number" ? "" : " <b>" + esc(R.left > 0 ? W3(R.left === 1 ? "अभी 1 मुफ़्त पूरा उत्तर और मिलेगा।" : "अभी " + R.left + " मुफ़्त पूरे उत्तर और मिलेंगे।", R.left + " free full answer" + (R.left > 1 ? "s" : "") + " left.", "আরও " + R.left + "টি বিনামূল্যের পুরো উত্তর পাবেন।") : W3("यह आपका आख़िरी मुफ़्त पूरा उत्तर था। आगे कार्ड और उनका छोटा मतलब मुफ़्त रहेगा, पूरे उत्तर ₹11 में 1 दिन या ₹29 में 3 दिन।", "That was your last free full answer. Cards and their short meaning stay free; full answers are ₹11 for 1 day or ₹29 for 3 days.", "এটি আপনার শেষ বিনামূল্যের পুরো উত্তর ছিল। এরপর কার্ড ও তাদের ছোট অর্থ বিনামূল্যে থাকবে, পুরো উত্তর: 1 দিন ₹11, 3 দিন ₹29।")) + "</b>") + "</p>" + chipsHTML(R.sug || []) + '<form class="tt-ai-f"><textarea rows="1" maxlength="300" placeholder="' +
        esc(BNW(T("अपना सवाल लिखें", "Write your question"))) + '"></textarea><button type="submit">' + esc(T("पूछें", "Ask")) + "</button></form></div>";
    }
    w.innerHTML = h;
    w.querySelectorAll("[data-ci]").forEach(function (x) { var c = byId(x.getAttribute("data-ci")); if (c && window.JT_TAROT_FACE) x.appendChild(window.JT_TAROT_FACE(c, !!x.getAttribute("data-rv"), R.lang)); });
    w.querySelectorAll(".tt-full").forEach(function (d) { d.addEventListener("toggle", function () { try { if (d.open && window.gtag) window.gtag("event", "tarot_full_open"); } catch (e) { /* */ } }); });
    var ofb = $("#ttOffer"); if (ofb) { ofb.innerHTML = R.state === "fb" ? offerHTML() : ""; ofb.querySelectorAll("[data-of]").forEach(function (a) { a.addEventListener("click", function () { try { if (window.gtag) window.gtag("event", "tarot_offer_click", { offer: a.getAttribute("data-of") }); } catch (e) { /* */ } }); }); }
    w.querySelectorAll("[data-tc]").forEach(function (box) {
      var ij = box.getAttribute("data-tc").split(":"), m = R.thread[+ij[0]], p = m && turnPicked(m)[+ij[1]];
      if (p && window.JT_TAROT_FACE) { try { box.appendChild(window.JT_TAROT_FACE(p.card, p.reversed, m.l)); } catch (e) { /* names are shown anyway */ } }
      else box.textContent = "";
    });
    if (R.state === "pay") payCard(w.querySelector(".tt-ai-payhost"));
    if (R.state === "ok") {   // 👍 / 👎 under the newest answer
      var au = R.thread.filter(function (m) { return m.r === "a"; }).pop(), uu = R.thread.filter(function (m) { return m.r === "u"; }).pop(), at = w.querySelector(".jt-ai-chips, .tt-ai-chips, .tt-ai-more"), fh = document.createElement("div"), key = R.thread.length;
      if (au && au.t && R.fbn !== key) {
        if (at) at.insertAdjacentElement("beforebegin", fh); else w.appendChild(fh);
        fh.addEventListener("click", function () { R.fbn = key; });
        var put = function () { window.JTFB.api = API; window.JTFB.add(fh, { q: uu && uu.t, a: au.t, p: "tara", lang: R.lang, sid: SID, test: ls("jt-test") || undefined }); };
        if (window.JTFB) put(); else { var sc = document.createElement("script"); sc.src = (/\/(en|bn)\//.test(location.pathname) ? "../" : "") + "jt-fb.js?v=5"; sc.onload = put; document.head.appendChild(sc); }
      }
    }
    var ag = w.querySelector("[data-again]"); if (ag) ag.addEventListener("click", function () { var p = R.pend; if (p && R.state === "err") run(host, p.t, p); });
    var f = w.querySelector(".tt-ai-f");
    if (f) {
      var t = f.querySelector("textarea");
      if (window.JTVoice) window.JTVoice.attach(t, { lang: (R && R.lang) || (en() ? "en" : "hi"), before: f.querySelector("button") });
      f.addEventListener("submit", function (e) { e.preventDefault(); var q = t.value.trim(); if (q) follow(q, host); });
      t.addEventListener("keydown", function (e) { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); f.requestSubmit ? f.requestSubmit() : f.dispatchEvent(new Event("submit", { cancelable: true })); } });
    }
    w.querySelectorAll("[data-of]").forEach(function (a) { a.addEventListener("click", function () { try { if (window.gtag) window.gtag("event", "tarot_offer_click", { offer: a.getAttribute("data-of") }); } catch (e) { /* */ } }); });
    w.querySelectorAll("a[href]:not([data-of])").forEach(function (a) { a.addEventListener("click", function () { try { if (window.gtag) window.gtag("event", "ai_link_click", { link_url: a.getAttribute("href"), persona: "tara" }); } catch (e) { /* */ } }); });
    w.querySelectorAll("[data-q]").forEach(function (b) { b.addEventListener("click", function () { follow(b.getAttribute("data-q"), host, true); }); });
  }

  // a later question: {r:"u", t, d:[[cardId, reversed]...], p: meter %, l: language}; drawn once, kept through a payment
  var ACK = /^(?:ok+|okay|okk?ay|k|h+m+|(?:thik|theek|thk) ?(?:hai|he|h)?(?: ji)?|thanks?|thank ?(?:you|u)|thx|ty|dhanya?w?v?aa?d|shukriya|ac+h+a+(?: ji)?|nice|good|great|ठीक(?: है)?(?: जी)?|धन्यवाद|शुक्रिया|अच्छा(?: जी)?|ঠিক আছে|ধন্যবাদ|আচ্ছা|হুম)$/i;   // same list as Code.gs
  function newTurn(q, chip) {
    if (ACK.test(q.replace(/[\s.!,।]+/g, " ").trim()) && R.d && R.d.length) {   // "ok", "thanks": nothing asked, so no new cards
      return { r: "u", t: q, d: R.d, p: R.p, l: R.lang, same: 2, q0: q, pos: R.d.length === 3 ? null : R.pos };
    }
    var a = langAsked(q); if (a) R.force = a.l;                        // asked for by name: kept for the rest of the conversation
    var l = R.force || langOf(q, R.lang);
    R.lang = l;                                                        // the next short message ("ok", "haan") stays in this language
    if (a && a.only) {                                                 // only the language was asked for: same question, same cards
      for (var i = R.thread.length - 1; i > 0; i--) { var u = R.thread[i]; if (u.r === "u" && u.d && u.same !== 2) return { r: "u", t: q, d: u.d, p: u.p, l: l, same: 1, q0: u.q0 || u.t }; }
      if (R.d && R.d.length) return { r: "u", t: q, d: R.d, p: R.p, l: l, same: 1, q0: R.q, pos: R.d.length === 3 ? null : R.pos };
    }
    if (!chip) for (var j = R.thread.length - 1; j >= 0; j--) { var v = R.thread[j]; if (v.r === "u" && !v.same && sameQ(j ? v.t : R.q, q)) return { r: "u", t: q, d: v.d || R.d, p: v.d ? v.p : R.p, l: l, same: 3, q0: q, pos: v.d || R.d.length === 3 ? null : R.pos }; }
    var picked = draw3();
    return { r: "u", t: q, d: picked.map(function (p) { return [p.card.id, !!p.reversed]; }), p: score(picked), l: l };
  }
  // the answer before this one, when both are about one matter: its lean must not be turned round by the next draw
  function matter(a, b) { var x = topicOf(a), y = topicOf(b), us = R.thread.filter(function (m) { return m.r === "u" && !m.same; }).slice(-1)[0]; if (us && us.t) x = topicOf(us.t) === "life" ? x : topicOf(us.t); return y === "life" || x === y || (/love|marriage/.test(x) && /love|marriage/.test(y)); }
  function lastLean() { var us = R.thread.filter(function (m) { return m.r === "u" && !m.same; }), u = us[us.length - 1]; if (u && u.d && typeof u.p === "number") return { q: u.t, p: u.p }; return typeof R.p === "number" ? { q: R.q, p: R.p } : null; }
  function turnPicked(u) { return (u.d || []).map(function (x) { return { card: byId(x[0]), reversed: x[1] }; }).filter(function (p) { return p.card; }); }
  function run(host, q, turn, chip) {
    var first = R.thread.length === 0;
    var hist = R.thread.slice(-8).map(function (m) {
      var t = m.t; if (m.r === "u" && m.d) t += " [" + turnPicked(m).map(function (p) { return p.card.nameEn + (p.reversed ? " reversed" : ""); }).join(", ") + "]";
      return { r: m.r, t: t.slice(0, 900) };
    });
    var shown = first ? (R.name ? (R.lang === "en" ? "My name is " : "मेरा नाम ") + R.name + (R.lang === "en" ? ". " : " है। ") : "") + q : q;
    var ctx = R.ctx, lang = R.lang;
    if (!first) {
      turn = turn || newTurn(q, chip);
      var pk = turnPicked(turn);
      ctx = cardCtx({ picked: pk, pos: turn.pos || POS3[turn.l], prob: turn.p, topic: topicOf(turn.q0 || q), name: R.name, lang: turn.l, follow: true, same: turn.same, q: turn.q0 || q, prev: chip || turn.chip || matter(R.q, turn.q0 || q) ? lastLean() : null }); lang = turn.l;
      if (turn.same) shown = turn.q0;
      R.thread.push(turn);
    }
    R.state = "wait"; R.pend = first ? null : turn; paint(host);
    var me = R, keep = first ? R : turn; keep.rid = keep.rid || newId(); R.slow = 0;
    var note = function (ms, f) { return setTimeout(function () { if (R === me && R.state === "wait") f(); }, ms); };
    var say = function (h, e, b) { var sp = host.querySelector(".tt-ai-load span"); if (sp) sp.textContent = W3(h, e, b); };
    var t1 = note(11000, function () { say("जवाब लिखा जा रहा है, बस थोड़ी देर और…", "Still writing, just a little longer…", "উত্তর লেখা হচ্ছে, আর একটু সময়…"); });
    // the short reading of the same cards is ready on the page: nobody looks at a turning wheel for longer than this
    var t2 = note(18000, function () { say(first ? "पूरा जवाब आने में देर लग रही है। तब तक आपके कार्ड का छोटा मतलब नीचे पढ़ें।" : "आज जवाब आने में थोड़ी देर लग रही है। पेज खुला रखें।", first ? "The full answer is taking longer. Meanwhile, a short meaning of your cards is below." : "The answer is taking a little longer. Please keep the page open.", first ? "পুরো উত্তর আসতে দেরি হচ্ছে। ততক্ষণ নিচে আপনার কার্ডের ছোট অর্থ পড়ুন।" : "উত্তর আসতে একটু দেরি হচ্ছে। পাতাটি খোলা রাখুন।"); if (first) { R.slow = 1; var fb = host.querySelector(".tt-ai-fb"); if (fb) fb.hidden = false; } });
    ask(shown, hist, ctx, lang, !first && (turn.same === 1 || turn.same === 3), keep.rid).then(function (j) {
      clearTimeout(t1); clearTimeout(t2); if (R !== me) return;   // another reading was opened meanwhile
      R.slow = 0;
      var s = split(j.text, hardQ(q));
      if (first) { R.thread.push({ r: "u", t: q }); R.wish = window.JTWish ? window.JTWish.once("tarot", R.lang, q, null) : ""; }
      R.thread.push({ r: "a", t: s.text }); R.sug = s.sug; R.state = "ok"; R.pend = null; R.left = !j.mem && typeof j.left === "number" && j.left < 3 ? j.left : undefined; leftNote(R.left); save(); keepOld(); paint(host);
      try { if (window.gtag) window.gtag("event", first ? "tarot_ai_reading" : "tarot_ai_followup", { page_location: location.href }); } catch (e) { /* */ }
    }).catch(function (e) {
      clearTimeout(t1); clearTimeout(t2); if (R !== me) return; R.slow = 0;
      var m = String(e && e.message || "");
      if (!first) R.thread.pop();
      if (m === "pay" || m === "day") { if (!first) R.pend = turn; R.why = { error: m, signed: e.signed, more: e.more }; R.state = "pay"; if (m === "pay") leftNote(0); save(); paint(host); return; }
      if (first) { R.state = "fb"; R.pend = null; save(); paint(host); return; }    // backup reading, quietly
      R.state = "err"; R.pend = m === "slow-down" ? null : turn; R.err = m === "slow-down" ? T("आपने कम समय में बहुत प्रश्न पूछे — थोड़ी देर बाद फिर पूछें।", "Too many questions in a short time — please ask again a little later.")
        : W3("जवाब नहीं आ सका। आपका सवाल और कार्ड सुरक्षित हैं।", "The answer did not come through. Your question and cards are kept.", "উত্তর আসেনি। আপনার প্রশ্ন ও কার্ড রাখা আছে।"); paint(host);
    });
  }
  // the line under the "pick cards" button says how things stand before the next question is asked, not after
  function today() { return new Date(Date.now() + 330 * 6e4).toISOString().slice(0, 10); }   // the free answers are counted per day, Indian time
  function leftNote(n) {
    try { if (n === undefined) localStorage.removeItem("jt-tleft"); else localStorage.setItem("jt-tleft", n + "|" + today()); } catch (e) { /* */ }
    var p = document.querySelector(".tt-note[data-tt-hi]"); if (!p) return; p.dataset.h0 = p.dataset.h0 || p.dataset.ttHi; p.dataset.e0 = p.dataset.e0 || p.dataset.ttEn; p.dataset.t0 = p.dataset.t0 || p.textContent;
    var h = p.dataset.h0, e = p.dataset.e0, b = p.dataset.t0;
    if (n === 0) { h = "कार्ड और छोटा मतलब मुफ़्त। आज के 11 मुफ़्त पूरे उत्तर हो चुके हैं, कल फिर 11 मिलेंगे।"; e = "Cards and a short meaning are free. Today's 11 free full answers are used; you get 11 more tomorrow."; b = "কার্ড ও ছোট অর্থ বিনামূল্যে। আজকের 11টি বিনামূল্যের পুরো উত্তর শেষ, কাল আবার 11টি পাবেন।"; }
    else if (n > 0) { h = "मुफ़्त, बिना लॉगिन। " + n + (n === 1 ? " पूरा उत्तर और मिलेगा।" : " पूरे उत्तर और मिलेंगे।"); e = "Free, no login. " + n + " full answer" + (n > 1 ? "s" : "") + " left."; b = "বিনামূল্যে, লগইন ছাড়া। আরও " + n + "টি পুরো উত্তর পাবেন।"; }
    p.dataset.ttHi = h; p.dataset.ttEn = e; p.textContent = BNP ? b : en() ? e : h;
  }
  (function () { var v = null; try { v = localStorage.getItem("jt-tleft"); } catch (e) { /* */ } if (v !== null && /^[0-2]\|/.test(v) && v.split("|")[1] === today()) { var go = function () { leftNote(+v.charAt(0)); }; if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", go); else go(); } })();
  function follow(q, host, chip) {
    if (!R || R.state === "wait") return;
    var cw = care(q);
    if (cw) { R.thread.push({ r: "u", t: q }, { r: "a", t: cw }); R.sug = []; R.state = "care"; save(); paint(host); return; }   // someone in despair: no cards
    run(host, q, null, chip);
  }       // every new question gets its own fresh cards

  // ---------- after the free questions of the day: the site's chat membership (jt-member.js) ----------
  function payCard(host) {
    host.innerHTML = '<div class="tt-ai-mem"></div>'; var box = host.firstElementChild;
    var show = function () {
      window.JTMember.card(box, { q: R.q, why: R.why, from: "tarot", lead: W3("इन्हीं कार्डों से आपके सवाल का पूरा उत्तर: क्या हो रहा है, रुकावट कहाँ है और अब क्या करें। सवाल और कार्ड सँभालकर रखे हैं।", "The full answer from these same cards: what is happening, where it is stuck and what to do now. Your question and cards are kept.", "এই কার্ডগুলি থেকেই আপনার প্রশ্নের পুরো উত্তর: কী হচ্ছে, কোথায় আটকে আছে আর এখন কী করবেন। প্রশ্ন ও কার্ড রাখা আছে।"), done: retry });
    };
    if (window.JTMember) return show();
    var s = document.createElement("script"); s.src = (window.JT_BASE || "") + "jt-member.js?v=7"; s.onload = show; s.onerror = function () { box.textContent = T("इंटरनेट की समस्या है, पेज दोबारा खोलिए।", "Connection problem: please reopen the page."); }; document.head.appendChild(s);
  }
  function retry() { var host = $("#ttReading"); if (!R || !host) return; ss("jt-aiq-from", null); if (R.pend) run(host, R.pend.t, R.pend); else run(host, R.q); }
  function loadScript(src) {
    return new Promise(function (ok, no) {
      if (window.JTCheckout) return ok();
      var s = document.createElement("script"); s.src = (window.JT_BASE || "") + src; s.onload = function () { ok(); }; s.onerror = function () { no(new Error("load")); };
      document.head.appendChild(s);
    });
  }

  // called by tarot-studio.js each time it draws the reading area
  function enhance(host, info) {
    if (!host || !info || !info.picked || !info.picked.length || !window.fetch) return;
    var sig = info.q + "|" + info.picked.map(function (p) { return p.card.id + (p.reversed ? "r" : ""); }).join(",");
    // keep the studio's own reading as the hidden backup
    var fb = document.createElement("div"); fb.className = "tt-ai-fb"; fb.hidden = true;
    [".tt-analysis", ".tt-overall", ".tt-advice"].forEach(function (s) { var n = host.querySelector(s); if (n) fb.appendChild(n); });
    var nx = host.querySelector(".tt-next"); if (nx) nx.remove();          // ready-made question chips: not used any more
    var v = host.querySelector(".tt-verdict"); if (v) v.insertAdjacentElement("afterend", fb); else host.prepend(fb);
    if (R && R.sig === sig) { paint(host); return; }                      // same draw (e.g. language switch): no new request
    info.topic = topicOf(info.q);
    // a percentage has no place next to a question about health, a court case, a debt or sudden money
    if (kind(info.q) && v) { var mt = v.querySelector(".tt-meter"), vh = v.querySelector("h2"); if (mt) mt.remove(); if (vh) vh.textContent = T("आपके कार्ड", "Your cards");
      fb.innerHTML = '<p class="tt-panel">' + esc(T("ऐसी बात का फ़ैसला कार्ड से नहीं होता: सेहत के लिए डॉक्टर और क़ानूनी या पैसे के मामले में उसके जानकार से ज़रूर मिलें।", "Cards cannot decide a matter like this: please see a doctor about health, and a qualified adviser about law or money.")) + "</p>"; }
    var asked = langAsked(info.q);
    info.lang = asked ? asked.l : langOf(info.q, info.lang === "en" ? "en" : BNP ? "bn" : "hi");
    if (BNP) fb.innerHTML = info.picked.map(function (p) { var b = bnCard(p); return '<p class="tt-panel"><b>' + esc(cname(p.card, "bn")) + (p.reversed ? " (উল্টো)" : "") + "</b><br>" + esc(b.m) + " " + esc(b.a) + "</p>"; }).join("");   // backup when no answer comes
    if (info.picked.length === 3) info.pos = POS3[info.lang];
    R = { sig: sig, q: info.q, name: info.name || "", lang: info.lang, force: asked ? asked.l : "", d: info.picked.map(function (p) { return [p.card.id, !!p.reversed]; }), p: info.prob, pos: info.pos, ctx: cardCtx(info), thread: [], sug: [], state: "wait", pend: null,
      cards: info.picked.map(function (p) { return [p.card.nameEn, String(p.card.nameHi || "").replace(/\s*\(.*$/, ""), !!p.reversed]; }) };
    run(host, info.q);
  }

  // back from a payment page: rebuild the open reading and answer the question that was waiting
  function resume() {
    var p; try { p = new URLSearchParams(location.search); } catch (e) { return; }
    var oid = p.get("order_id") || "";
    if (p.get("jtpaid") !== "aiq" || !/^JTAIQ\d{12}[A-Z0-9]{4}$/.test(oid)) return;
    addOrder(oid); ss("jt-aiq-from", null);
    try { history.replaceState(null, "", location.pathname); } catch (e) { /* */ }
    var saved = null; try { saved = JSON.parse(ss(KEEP) || "null"); } catch (e) { saved = null; }
    var host = $("#ttReading"); if (!saved || !host) return;
    R = saved; window.JT_TAROT_LANG = R.lang;
    showSaved(host);
    setTimeout(function () { host.scrollIntoView({ block: "start" }); }, 300);
    if (R.pend && R.thread.length) run(host, R.pend.t, R.pend); else { R.thread = []; run(host, R.q); }
  }

  function start() {
    var st = document.createElement("style"); st.textContent = CSS; document.head.appendChild(st);
    mountAsk();
    resume();
  }
  window.JT_TAROT_AI = { enhance: enhance, topicOf: topicOf, langOf: langOf, langAsked: langAsked, split: split, _t: { ctx: cardCtx, same: sameQ, soften: soften }, state: function () { return R; } };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { setTimeout(start, 0); }); else setTimeout(start, 0);
})();
