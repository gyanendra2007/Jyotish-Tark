/* Jyotish Tark: the chat packs. ₹11 for 1 day, ₹29 for 3 days, one payment, nothing renews; ₹99 for 14 days is offered only after a
   3-day (or longer) pack has ended. Sold after the 11 free questions of the day. 30 questions a day; Google sign-in. The older ₹1 + ₹99 auto-pay is no longer sold (29 Dec 2026),
   but those who have it keep it and can stop it on the account page.
   JTMember.info(fresh)          → what the server says (cached for a minute)
   JTMember.can()                → true when the visitor may ask now (free questions left today, a pack, a gift, older bought questions, the owner)
   JTMember.card(host, {q, why, done}) → the offer: sign in, choose a pack, pay. done() runs once the chat is open
   JTMember.account(host)        → the card on the account page
   The server (create / passOpen / passMore / memStop in tools/apps-script/Code.gs) decides the price and who may buy what. */
window.JTMember = window.JTMember || (function () {
  "use strict";
  var API = "https://script.google.com/macros/s/AKfycbw1dACJE9HKwOxwmsMlTJQWP3mQ2BsoIXme2FpHO1WnWut2O3_4slsNQkM1RlKCfgNr/exec";
  var EN = /\/en\//.test(location.pathname) || document.documentElement.lang === "en", BN = document.documentElement.lang === "bn", ROOT = location.pathname.replace(/(\/(?:en|bn))?\/[^\/]*$/, "/");
  function T(h, e, b) { return EN ? e : BN ? b || h : h; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { /* */ } return null; }
  function ga(n, p) { try { if (window.gtag) window.gtag("event", n, p || {}); } catch (e) { /* */ } }
  function step(s) { try { if (window.jtStep) window.jtStep(s, "member"); } catch (e) { /* */ } }
  function token() { try { return (JSON.parse(ls("jt-acct") || "null") || {}).token || ""; } catch (e) { return ""; } }
  function orders() { try { return JSON.parse(ls("jt-aiq") || "[]").slice(-10); } catch (e) { return []; } }
  function post(b) { return fetch(API, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(b) }).then(function (r) { return r.json(); }); }
  function mem(op, x) { return post(Object.assign({ action: "mem", op: op, token: token(), sid: ls("jt-ai-sid") || "", aiq: orders(), owner: ls("jt-owner") || undefined }, x || {})); }
  function load(src, ok) {
    if (ok()) return Promise.resolve();
    return new Promise(function (y, n) { var s = document.createElement("script"); s.src = src; s.async = true; s.onload = function () { y(); }; s.onerror = function () { n(new Error("load")); }; document.head.appendChild(s); });
  }
  var last = null, at = 0, forTok = "";
  function info(fresh, tara) {
    if (tara) return mem("info", { fresh: !!fresh, persona: "tara" });   // tarot has its own free questions
    if (!fresh && last && Date.now() - at < 60000 && forTok === token()) return Promise.resolve(last);
    var t = token();
    return mem("info", { fresh: !!fresh }).then(function (r) { if (r && r.ok) { last = r; at = Date.now(); forTok = t; } return r || {}; });
  }
  // 11 questions a day are free for everyone; the server counts them. out() notes that today's are used, until midnight Indian time
  function today() { return new Date(Date.now() + 330 * 6e4).toISOString().slice(0, 10); }
  function out() { last = null; ls("jt-free-out", today()); }
  function can() {
    if (ls("jt-free-out") !== today()) return Promise.resolve(true);
    if (!token() && !orders().length && !ls("jt-owner") && ls("jt-gift") !== "1" && ls("jt-refer-on") !== "1" && ls("jt-refq") !== "1") return Promise.resolve(false);
    return info().then(function (r) { return !r.ok || r.on === false || !!r.can; }, function () { return true; });   // no reply: the server decides on the question itself
  }
  function when(ms) {
    var d = new Date(ms + 330 * 6e4), H = ["जनवरी", "फ़रवरी", "मार्च", "अप्रैल", "मई", "जून", "जुलाई", "अगस्त", "सितंबर", "अक्टूबर", "नवंबर", "दिसंबर"], E = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"], B = ["জানুয়ারি", "ফেব্রুয়ারি", "মার্চ", "এপ্রিল", "মে", "জুন", "জুলাই", "আগস্ট", "সেপ্টেম্বর", "অক্টোবর", "নভেম্বর", "ডিসেম্বর"], m = d.getUTCMonth();
    return d.getUTCDate() + " " + T(H[m], E[m], B[m]);
  }
  var CSS = ".jtm{padding:16px;border:1px solid #D9C6A0;border-radius:8px;background:#fff;color:#2B1810;font:400 17px/1.55 Mukta,system-ui,sans-serif;text-align:left}.jtm *{box-sizing:border-box}" +
    ".jtm h4{margin:0 0 4px;font:400 24px/1.35 'Tiro Devanagari Hindi','Tiro Bangla',Georgia,serif;color:#7A1F1F}.jtm p{margin:0 0 10px;font-size:17px;line-height:1.55;color:#2B1810}.jtm .s{font-size:15px;color:#6B5444}" +
    ".jtm table{width:100%;margin:10px 0 12px;border-collapse:collapse}.jtm th,.jtm td{padding:9px 0;border-top:1px solid #E8DCC4;font-size:17px;line-height:1.45;text-align:left;vertical-align:top;color:#2B1810;background:none}.jtm th{width:33%;padding-right:12px;font-weight:400;color:#6B5444}.jtm td b{font-weight:600}" +
    ".jtm label.l{display:block;margin:0 0 4px;font-size:16px;font-weight:600}.jtm input[type=tel]{width:100%;min-height:48px;padding:0 12px;border:1px solid #A08A6C;border-radius:8px;background:#fff;color:#2B1810;font:400 17px Mukta,system-ui,sans-serif}" +
    ".jtm label.c{display:flex;gap:10px;align-items:flex-start;margin:12px 0;font-size:16px;line-height:1.5;cursor:pointer}.jtm label.c input{flex:none;width:22px;height:22px;margin:1px 0 0;accent-color:#7A1F1F}" +
    ".jtm .b{display:flex;align-items:center;justify-content:center;width:100%;min-height:50px;padding:8px 16px;border:1.5px solid #7A1F1F;border-radius:8px;background:#7A1F1F;color:#fff;font:600 18px/1.35 Mukta,system-ui,sans-serif;cursor:pointer}.jtm .b:disabled{opacity:.6}.jtm .b.o{margin-top:8px;background:none;color:#7A1F1F;font-size:17px}" +
    ".jtm .g{min-height:48px;margin:4px 0 8px}.jtm .e{min-height:0;margin:0;color:#B42318;font-size:16px}.jtm .e:not(:empty){margin:8px 0}.jtm a{color:#7A1F1F;font-weight:600}.jtm p.n{margin:14px 0 0}" +
    ".jtm [hidden]{display:none!important}.jtm .ps{margin:12px 0}.jtm label.p{display:flex;gap:12px;align-items:flex-start;margin:0 0 8px;padding:12px;border:1.5px solid #D9C6A0;border-radius:8px;cursor:pointer}.jtm label.p:has(input:checked){border-color:#7A1F1F;background:#FBF6EC}.jtm label.p input{flex:none;width:22px;height:22px;margin:4px 0 0;accent-color:#7A1F1F}.jtm label.p span{display:block;min-width:0}.jtm label.p b{display:block;font-size:18px;font-weight:600;line-height:1.4}.jtm label.p i{margin-right:8px;font-style:normal;font-size:22px;color:#7A1F1F}.jtm label.p small{display:block;margin-top:2px;font-size:15px;line-height:1.5;color:#4A3628}" +
    ".jtm p.gh{margin:4px 0 4px;font-weight:600}.jtm ul.gl{margin:0 0 14px;padding:0;list-style:none}.jtm ul.gl li{position:relative;padding:4px 0 4px 26px}.jtm ul.gl li:before{content:\"\";position:absolute;left:4px;top:10px;width:7px;height:12px;border:solid #7A1F1F;border-width:0 2.5px 2.5px 0;transform:rotate(42deg)}" +
    ".jtm ol{margin:0 0 12px;padding:0 0 0 22px;list-style:decimal}.jtm li{margin:0;padding:2px 0;font-size:17px;line-height:1.5;color:#2B1810}";
  function css() { if (document.getElementById("jtmCss")) return; var s = document.createElement("style"); s.id = "jtmCss"; s.textContent = CSS; document.head.appendChild(s); }
  function link(p) { return ROOT + (EN || BN ? "en/" : "") + p; }
  // what the visitor gets, first for the very question on the screen; only things the experts really do
  function gains(q, tarot) {
    q = String(q || "");
    var is = function (r) { return r.test(q); }, l = [];
    if (q) l.push(tarot ? T("इस सवाल पर कार्डों का सीधा संकेत, रुकावट की वजह और अब क्या करें", "What the cards say straight on this question, why it is stuck, and what to do now", "এই প্রশ্নে কার্ডের সোজা ইঙ্গিত, বাধার কারণ আর এখন কী করবেন")
      : is(/शादी|विवाह|shaa?di|vivah|byah|marri|বিয়ে|বিবাহ/i) ? T("शादी का संभावित समय, देरी हो तो उसकी वजह, और जीवनसाथी कैसा हो सकता है", "The likely time of marriage, the reason if it is delayed, and what your partner may be like", "বিয়ের সম্ভাব্য সময়, দেরি হলে তার কারণ, আর জীবনসঙ্গী কেমন হতে পারেন")
      : is(/प्यार|प्रेम|रिश्त|एक्स|pyaa?r|love|rishta|breakup|relationship|প্রেম|সম্পর্ক/i) ? T("आपके रिश्ते की असली स्थिति, अड़चन कहाँ है, और आने वाला समय कैसा है", "Where your relationship really stands, what holds it back, and how the coming time looks", "আপনার সম্পর্কের আসল অবস্থা, বাধা কোথায়, আর সামনের সময় কেমন")
      : is(/नौकरी|करियर|व्यापार|प्रमोशन|naukri|job|career|business|promotion|চাকরি|কেরিয়ার|ব্যবসা/i) ? T("नौकरी या काम का अनुकूल समय, कौन सा क्षेत्र आपके लिए ठीक है, और रुकावट की वजह", "The favourable time for a job or work, which field suits you, and what is in the way", "চাকরি বা কাজের অনুকূল সময়, কোন ক্ষেত্র আপনার জন্য ঠিক, আর বাধার কারণ")
      : is(/पैस|धन|कमाई|क़र्ज|कर्ज|paisa|paise|money|income|dhan|loan|টাকা|অর্থ|আয়/i) ? T("पैसों का अच्छा और संभलकर चलने वाला समय, और कमाई किस तरफ़ से बढ़ सकती है", "When money flows and when to be careful, and where your income can grow from", "টাকার ভালো সময় ও সাবধানে চলার সময়, আর আয় কোন দিক থেকে বাড়তে পারে")
      : is(/पढ़ाई|परीक्षा|padh?ai|study|studies|exam|পড়াশোনা|পরীক্ষা/i) ? T("पढ़ाई के लिए अनुकूल विषय और समय, और मन कहाँ भटकता है", "Subjects and times that favour your studies, and what distracts you", "পড়াশোনার জন্য অনুকূল বিষয় ও সময়, আর মন কোথায় সরে যায়")
      : T("इस सवाल का सीधा उत्तर, आपकी कुंडली से उसकी वजह के साथ", "A straight answer to this question, with the reason from your own chart", "এই প্রশ্নের সোজা উত্তর, আপনার কুণ্ডলী থেকে তার কারণসহ"));
    l.push(T("मन में जो शंका उठे, वहीं दोबारा पूछिए: रोज़ 30 प्रश्न तक", "Ask again right there whenever a doubt comes up: up to 30 questions a day", "মনে যে প্রশ্ন উঠবে, সেখানেই আবার জিজ্ঞেস করুন: রোজ 30টি পর্যন্ত"),
      T("शादी, नौकरी, पैसा, घर-परिवार: सब पर कुंडली, KP, अंक ज्योतिष और टैरो से उत्तर", "Marriage, job, money, home and family: answers from your chart, KP, numerology and tarot", "বিয়ে, চাকরি, টাকা, ঘর-পরিবার: সবেতে কুণ্ডলী, KP, সংখ্যাতত্ত্ব ও ট্যারো থেকে উত্তর"),
      T("आसान उपाय, कोई महँगी पूजा या रत्न का दबाव नहीं", "Simple remedies, with no push for costly pujas or gemstones", "সহজ উপায়, দামি পুজো বা রত্নের চাপ নেই"));
    return '<p class="gh">' + T("आपको क्या मिलेगा", "What you get", "আপনি কী পাবেন") + "</p><ul class=\"gl\">" + l.map(function (x) { return "<li>" + x + "</li>"; }).join("") + "</ul>";
  }
  // days, price and words of a pack; the server has the last word on the price
  var PACK = {
    chata: { d: 1, inr: 11, n: ["1 दिन", "1 day", "1 দিন"], t: ["एक सवाल का साफ़ उत्तर चाहिए हो तो।", "When you want a clear answer to one question.", "একটি প্রশ্নের স্পষ্ট উত্তর চাইলে।"] },
    chatd: { d: 3, inr: 29, n: ["3 दिन", "3 days", "3 দিন"], t: ["पूरी बात समझने और सोचकर दोबारा पूछने के लिए।", "Time to understand it fully, think, and ask again.", "পুরো বিষয়টি বুঝতে, ভেবে আবার জিজ্ঞেস করতে।"] },
    chatf: { d: 14, inr: 99, n: ["14 दिन", "14 days", "14 দিন"], t: ["बात आगे जारी रखें, जब भी मन में सवाल आए।", "Carry on, whenever a question comes to mind.", "কথা চালিয়ে যান, যখনই মনে প্রশ্ন আসে।"] } };
  function card(host, o) {
    css(); o = o || {}; var why = o.why || {};
    if (why.error === "day") {
      host.innerHTML = '<div class="jtm"><h4>' + T("आज के 30 प्रश्न पूरे हो गए", "Today's 30 questions are used", "আজকের 30টি প্রশ্ন শেষ") + "</h4><p>" + T("कल फिर 30 प्रश्न मिलेंगे। आपका यह सवाल यहीं लिखा रहेगा।", "You get 30 more tomorrow. This question stays here.", "কাল আবার 30টি প্রশ্ন পাবেন। এই প্রশ্নটি এখানেই থাকবে।") + "</p></div>";
      return;
    }
    var signed = !!token() && why.signed !== false, more = signed && !!(why.more || (last && forTok === token() && last.mem && last.mem.more)), LIST = more ? ["chatf", "chatd", "chata"] : ["chatd", "chata"];
    var pick = LIST.indexOf(o.pick) >= 0 ? o.pick : LIST[0];
    step("card"); ga("member_card", { signed: signed ? 1 : 0, more: more ? 1 : 0, from: o.from || "" });
    var opt = function (v) { var p = PACK[v]; return '<label class="p"><input type="radio" name="jtmW" value="' + v + '"' + (pick === v ? " checked" : "") + "><span><b><i>₹" + p.inr + "</i>" + T.apply(null, p.n) + "</b><small>" + T.apply(null, p.t) + "</small></span></label>"; };
    host.innerHTML = '<div class="jtm"><h4 tabindex="-1">' + (o.title || (o.q ? T("इस सवाल का पूरा उत्तर", "The full answer to this question", "এই প্রশ্নের পুরো উত্তর") : more ? T("बात आगे जारी रखें", "Carry on with your chat", "কথা চালিয়ে যান") : T("चैट कितने दिन की चाहिए?", "How many days of chat?", "কত দিনের চ্যাট চাই?"))) + "</h4><p>" + (o.lead || (o.q ? T("आज के 11 मुफ़्त प्रश्न हो चुके हैं। आपका सवाल सँभालकर रखा है, दोबारा लिखना नहीं है।", "Today's 11 free questions are used. Your question is kept, there is no need to write it again.", "আজকের 11টি বিনামূল্যের প্রশ্ন শেষ। আপনার প্রশ্ন রাখা আছে, আবার লিখতে হবে না।") : more ? T("आपका पिछला पैक पूरा हो गया है।", "Your last pack has ended.", "আপনার আগের প্যাক শেষ হয়েছে।") : T("सभी एक्सपर्ट से, रोज़ 30 प्रश्न तक।", "With every expert, up to 30 questions a day.", "সব এক্সপার্টের সঙ্গে, রোজ 30টি পর্যন্ত প্রশ্ন।"))) + "</p>" + gains(o.q, o.from === "tarot") + '<div class="ps" role="radiogroup" aria-label="' + T("चुनिए", "Choose", "বাছুন") + '">' + LIST.map(opt).join("") + "</div>" +
      "<p><b>" + T("एक बार का भुगतान।", "One payment.", "একবারের পেমেন্ট।") + "</b> " + T("अपने आप कुछ नहीं कटेगा, दिन पूरे होते ही चैट बंद।", "Nothing is ever charged by itself; the chat simply ends when the days are over.", "নিজে থেকে কিছু কাটবে না, দিন শেষ হলেই চ্যাট বন্ধ।") + "</p>" +
      (signed ? '<div data-w="once"></div>'
        : "<ol><li>" + T("Google से लॉगिन", "Sign in with Google", "Google দিয়ে লগইন") + "</li><li>" + T("UPI या कार्ड से भुगतान", "Pay by UPI or card", "UPI বা কার্ডে পেমেন্ট") + "</li><li>" + (o.q ? T("उत्तर यहीं मिलेगा", "The answer comes right here", "উত্তর এখানেই পাবেন") : T("चैट शुरू", "The chat opens", "চ্যাট শুরু")) + '</li></ol><div class="g" data-g></div><p class="e" role="alert"></p>') +
      (o.q ? '<p class="s n">' + T("जल्दी न हो तो कल फिर 11 प्रश्न मुफ़्त पूछ सकते हैं।", "If it can wait, you get 11 free questions again tomorrow.", "তাড়া না থাকলে কাল আবার 11টি প্রশ্ন বিনামূল্যে করতে পারবেন।") + "</p>" : "") +
      '<p class="s n">' + T("यहाँ AI ज्योतिषी उत्तर देता है। ", "An AI astrologer answers here. ", "এখানে AI জ্যোতিষী উত্তর দেয়। ") + '<a href="' + link("terms-of-service.html") + '" target="_blank" rel="noopener">' + T("शर्तें", "Terms", "শর্ত") + '</a>, <a href="' + link("refund.html") + '" target="_blank" rel="noopener">' + T("रिफंड", "Refunds", "রিফান্ড") + "</a></p></div>";
    host.querySelector(".ps").addEventListener("change", function (e) { pick = o.pick = e.target.value; ga("member_way", { way: pick }); if (host.__once) host.__once(); });
    var c = host.querySelector(".jtm"), er = c.querySelector(".e");
    var opened = function () { last = null; ga("member_open"); if (o.done) o.done(); else account(host); };
    if (!signed) {
      host.__once = null; var g = c.querySelector("[data-g]");
      load(ROOT + "jt-account.js?v=18", function () { return !!window.JTACC; }).then(function () {
        return window.JTACC.gsiButton(g, function (bad) {
          if (bad) { er.textContent = T("लॉगिन नहीं हो सका, फिर कोशिश करें।", "Couldn't sign in, please try again.", "লগইন হয়নি, আবার চেষ্টা করুন।"); card(host, o); return; }
          ga("member_signin"); g.innerHTML = '<p class="s">' + T("आपका खाता देख रहे हैं…", "Looking at your account…", "আপনার অ্যাকাউন্ট দেখছি…") + "</p>";
          info(true, o.from === "tarot" || o.tara).then(function (r) { if (r && r.can) return opened(); card(host, Object.assign({}, o, { why: { signed: true, more: !!(r && r.mem && r.mem.more) } })); }, function () { card(host, Object.assign({}, o, { why: { signed: true } })); });
        });
      }).catch(function () { er.textContent = T("Google का बटन नहीं खुला। यह पेज Chrome या Safari में खोलकर देखें।", "The Google button did not open. Please open this page in Chrome or Safari.", "Google বোতাম খোলেনি। পেজটি Chrome বা Safari-তে খুলে দেখুন।"); });
      return;
    }
    once(c.querySelector('[data-w="once"]'));
    // a pack: an ordinary payment, or the wallet when it holds enough
    function once(d) {
      d.innerHTML = '<form novalidate><label class="l" for="jtmO">' + T("मोबाइल नंबर", "Mobile number", "মোবাইল নম্বর") + '</label><input id="jtmO" name="p" type="tel" inputmode="numeric" autocomplete="tel" maxlength="14" value="' + esc(ls("jt-ph") || "") + '"><p class="e" role="alert"></p><button type="submit" class="b" style="margin-top:12px"></button><button type="button" class="b o" data-wal hidden></button></form>';
      var F = d.firstChild, E = F.querySelector(".e"), B = F.querySelector(".b"), W = F.querySelector("[data-wal]"), sure = false, money = last ? last.wallet : undefined;
      var days = function () { return PACK[pick].d; }, price = function () { return PACK[pick].inr; };
      host.__once = function () { sure = false; E.textContent = ""; B.textContent = T("₹" + price() + " देकर " + days() + " दिन लें", "Pay ₹" + price() + " for " + days() + (days() > 1 ? " days" : " day"), "₹" + price() + " দিয়ে " + days() + " দিন নিন"); W.hidden = !(money >= price()); W.textContent = T("वॉलेट से दें (₹" + money + " हैं)", "Pay from wallet (₹" + money + ")", "ওয়ালেট থেকে দিন (₹" + money + " আছে)"); };
      host.__once(); if (money === undefined) info(true).then(function (r) { money = r && r.wallet; if (r && r.mem && r.mem.more && !more && !B.disabled && !E.textContent) { o.why = { signed: true, more: true }; return card(host, o); } if (!E.textContent && !B.disabled) host.__once(); }, function () { /* the wallet is optional */ });
      var note = function (t, ok) { E.style.color = ok ? "#6B5444" : ""; E.textContent = t; }, stop = function (t) { B.disabled = W.disabled = false; note(t); };
      var no = T("भुगतान शुरू नहीं हो सका, कोई पैसा नहीं कटा। थोड़ी देर बाद फिर कोशिश करें।", "The payment could not start and nothing was charged. Please try again shortly.", "পেমেন্ট শুরু হয়নি, কোনো টাকা কাটেনি। একটু পরে আবার চেষ্টা করুন।");
      var phone = function () { var p = F.p.value.replace(/[०-९]/g, function (x) { return x.charCodeAt(0) - 0x966; }).replace(/[০-৯]/g, function (x) { return x.charCodeAt(0) - 0x9E6; }).replace(/\D/g, "").slice(-10); if (/^[6-9]\d{9}$/.test(p)) { ls("jt-ph", p); return p; } note(T("10 अंकों का भारतीय मोबाइल नंबर लिखें।", "Enter a 10-digit Indian mobile number.", "10 সংখ্যার ভারতীয় মোবাইল নম্বর লিখুন।")); F.p.focus(); return ""; };
      var bad = function (r) { if (r.error === "session") { try { localStorage.removeItem("jt-acct"); } catch (x) { /* */ } card(host, Object.assign({}, o, { why: { signed: false } })); return true; } if (r.error === "active") { opened(); return true; } if (r.error === "early") { o.pick = ""; last = null; card(host, Object.assign({}, o, { why: { signed: true } })); return true; } return false; };
      var order = function (p, wal) { return post({ action: "create", product: pick, phone: p, name: "", token: token(), lang: EN || BN ? "en" : "hi", wallet: wal || undefined, expect: wal ? price() : undefined }); };
      W.addEventListener("click", function () {
        var p = phone(); if (!p) return; if (!sure) { sure = true; note(T("वॉलेट से ₹" + price() + " कटेंगे। पक्का हो तो फिर दबाएँ।", "₹" + price() + " will be taken from your wallet. Press again to confirm.", "ওয়ালেট থেকে ₹" + price() + " কাটবে। নিশ্চিত হলে আবার চাপুন।"), true); return; }
        B.disabled = W.disabled = true; order(p, true).then(function (r) { r = r || {}; if (r.ok && r.paid) { ga("member_pass", { way: pick, wallet: 1 }); return opened(); } if (!bad(r)) stop(no); }).catch(function () { stop(T("इंटरनेट रुक गया। पेज दोबारा खोलकर देखें।", "The connection dropped. Reopen the page and look again.", "ইন্টারনেট থেমে গেছে। পেজ আবার খুলে দেখুন।")); });
      });
      F.addEventListener("submit", function (e) {
        e.preventDefault(); var p = phone(), way = pick; if (!p) return; B.disabled = W.disabled = true; note(T("भुगतान खुल रहा है…", "Opening the payment…", "পেমেন্ট খুলছে…"), true); step("buy"); ga("member_start", { way: way });
        Promise.all([order(p), load("https://checkout.razorpay.com/v1/checkout.js", function () { return !!window.Razorpay; })]).then(function (a) {
          var r = a[0] || {}, done = false, tries = 0; if (bad(r)) return; if (!r.ok || !r.rzp_order_id) return stop(no);
          var check = function (paid) {
            if (done) return; B.disabled = W.disabled = true; note(T("भुगतान की पुष्टि हो रही है…", "Confirming your payment…", "পেমেন্ট নিশ্চিত করা হচ্ছে…"), true);
            post({ action: "verify", order_id: r.order_id }).then(function (v) {
              if (v && v.ok && v.paid) { done = true; step("paid"); ga("purchase", { transaction_id: r.order_id, value: r.amount, currency: "INR", items: [{ item_name: way }] }); return opened(); }
              if (++tries < (paid ? 14 : 2)) return setTimeout(function () { check(paid); }, 4000);
              stop(paid ? T("भुगतान की पुष्टि में देर लग रही है। एक मिनट बाद पेज दोबारा खोलें; फिर भी न खुले तो WhatsApp +91 92364 91389 पर लिखें।", "Confirming is taking longer than usual. Reopen the page in a minute; if the chat still doesn't open, write on WhatsApp +91 92364 91389.", "নিশ্চিত হতে দেরি হচ্ছে। এক মিনিট পরে পেজটি আবার খুলুন; তবুও না খুললে WhatsApp +91 92364 91389-এ লিখুন।") : T("भुगतान पूरा नहीं हुआ। जब चाहें फिर कोशिश करें।", "The payment was not completed. Try again whenever you like.", "পেমেন্ট সম্পূর্ণ হয়নি। যখন ইচ্ছে আবার চেষ্টা করুন।"));
            }).catch(function () { if (++tries < 14) setTimeout(function () { check(paid); }, 4000); else stop(no); });
          };
          var rz = new window.Razorpay({ key: r.key_id, order_id: r.rzp_order_id, amount: Math.round(r.amount * 100), currency: "INR", name: "Jyotish Tark", description: T("चैट " + PACK[way].d + " दिन", "Chat, " + PACK[way].d + " day(s)", "Chat, " + PACK[way].d + " day(s)"), image: location.origin + "/logo.png", prefill: { contact: p }, notes: { order: r.order_id }, theme: { color: "#7A1F1F" },
            handler: function () { ga("rzp_success", { product: way }); check(true); }, modal: { ondismiss: function () { step("closed"); check(false); } } });
          rz.on("payment.failed", function () { step("failed"); }); step("pay"); note(""); rz.open();
        }).catch(function () { stop(no); });
      });
    }
  }
  // the account page: what runs, until when, and how to stop it
  function account(host) {
    css(); if (!token()) { host.innerHTML = ""; return; }
    host.innerHTML = '<div class="jtm"><p class="s" style="margin:0">' + T("सदस्यता देख रहे हैं…", "Loading your membership…", "সদস্যপদ দেখছি…") + "</p></div>";
    info(true).then(function (r) {
      if (!r || !r.ok || r.on === false) { host.innerHTML = ""; return; }
      var m = r.mem || {}, c;
      if (!m.active && !m.live) { card(host, { why: { signed: true, more: m.more }, lead: m.refund ? T("आपकी सदस्यता बंद है और ₹1 की वापसी दर्ज है।", "Your membership is closed and the ₹1 refund is on record.", "আপনার সদস্যপদ বন্ধ, ₹1 ফেরতও নথিভুক্ত।") : "" }); return; }
      host.innerHTML = '<div class="jtm"><h4>' + T("मेरी चैट", "My chat", "আমার চ্যাট") + "</h4><p>" +
        (m.live ? m.trial ? T("₹1 वाला दिन चल रहा है। ₹99 महीना " + when(m.trial_ends) + " से शुरू होगा।", "Your ₹1 day is running. ₹99 a month starts on " + when(m.trial_ends) + ".", "₹1-এর দিনটি চলছে। মাসে ₹99 শুরু হবে " + when(m.trial_ends) + " থেকে।") : m.status === "pending" ? T("इस महीने का ₹99 अभी नहीं मिला, बैंक फिर कोशिश करेगा।", "This month's ₹99 has not come through; the bank will try again.", "এই মাসের ₹99 এখনও আসেনি, ব্যাংক আবার চেষ্টা করবে।") : T("सदस्यता चल रही है, ₹99 महीना।", "Your membership is running, ₹99 a month.", "সদস্যপদ চলছে, মাসে ₹99।") + (m.next ? " " + T("अगला भुगतान " + when(m.next) + " को।", "Next payment on " + when(m.next) + ".", "পরের পেমেন্ট " + when(m.next) + ".") : "")
          : /^(wallet|pass)$/.test(m.status) ? T("आपकी चैट " + when(m.until) + " तक खुली है। अपने आप कुछ नहीं कटेगा।", "Your chat is open until " + when(m.until) + ". Nothing is charged by itself.", "আপনার চ্যাট " + when(m.until) + " পর্যন্ত চলবে। নিজে থেকে কিছু কাটবে না।")
          : T("ऑटो-पे बंद है, आगे पैसे नहीं कटेंगे। चैट " + when(m.until) + " तक चलेगी।", "Auto-pay is stopped and nothing more will be charged. The chat stays open until " + when(m.until) + ".", "অটো-পে বন্ধ, আর টাকা কাটবে না। চ্যাট " + when(m.until) + " পর্যন্ত চলবে।")) +
        "</p><p>" + T("आज के प्रश्न: " + m.used + " / " + m.limit, "Questions today: " + m.used + " of " + m.limit, "আজকের প্রশ্ন: " + m.used + " / " + m.limit) + "</p>" + '<p class="e" role="status"></p>' +
        (m.trial ? '<button type="button" class="b o" data-back>' + T("पसंद नहीं आया: बंद करें और ₹1 वापस लें", "Didn't like it: stop and get the ₹1 back", "পছন্দ হয়নি: বন্ধ করুন ও ₹1 ফেরত নিন") + "</button>" : "") +
        (m.live ? '<button type="button" class="b o" data-stop>' + T("ऑटो-पे बंद करें", "Stop auto-pay", "অটো-পে বন্ধ করুন") + "</button>" : "") + "</div>";
      c = host.querySelector(".jtm"); var er = c.querySelector(".e");
      c.addEventListener("click", function (e) {
        var b = e.target.closest("[data-back],[data-stop]"); if (!b) return; var back = b.hasAttribute("data-back");
        if (b.dataset.sure !== "1") { b.dataset.sure = "1"; b.textContent = back ? T("पक्का? चैट अभी बंद होगी। फिर दबाएँ", "Sure? The chat closes now. Press again", "নিশ্চিত? চ্যাট এখনই বন্ধ হবে। আবার চাপুন") : T("पक्का? बंद करने के लिए फिर दबाएँ", "Sure? Press again to stop", "নিশ্চিত? বন্ধ করতে আবার চাপুন"); return; }
        [].forEach.call(c.querySelectorAll("button"), function (x) { x.disabled = true; }); er.style.color = "#6B5444"; er.textContent = T("बंद कर रहे हैं…", "Stopping…", "বন্ধ করছি…");
        mem("stop", { back: back }).then(function (s) {
          last = null; ga("member_stop", { back: back ? 1 : 0 });
          if (!s || !s.ok) { er.style.color = ""; er.textContent = s && s.error === "manual" ? T("यह अपने आप बंद नहीं हो सका। हमें सूचना मिल गई है; अपने UPI ऐप के “AutoPay” में भी इसे बंद कर सकते हैं।", "It could not be stopped by itself. We have been told; you can also stop it under AutoPay in your UPI app.", "নিজে থেকে বন্ধ হয়নি। আমরা খবর পেয়েছি; আপনার UPI অ্যাপের AutoPay থেকেও বন্ধ করতে পারেন।") : T("अभी बंद नहीं हो सका, फिर कोशिश करें।", "Couldn't stop it just now, please try again.", "এখন বন্ধ করা গেল না, আবার চেষ্টা করুন।"); [].forEach.call(c.querySelectorAll("button"), function (x) { x.disabled = false; }); return; }
          c.innerHTML = "<h4>" + T("ऑटो-पे बंद हो गया", "Auto-pay is stopped", "অটো-পে বন্ধ হয়েছে") + "</h4><p>" + (back ? s.refund === "done" ? T("₹1 वापस भेज दिया है। बैंक में दिखने में 5 से 7 कामकाजी दिन लग सकते हैं।", "The ₹1 has been sent back. It can take 5 to 7 working days to show in your bank.", "₹1 ফেরত পাঠানো হয়েছে। ব্যাংকে দেখাতে 5 থেকে 7 কার্যদিবস লাগতে পারে।") : T("₹1 की वापसी हमारे पास दर्ज हो गई है, हम इसे हाथ से भेजेंगे।", "Your ₹1 refund is noted and we will send it by hand.", "₹1 ফেরতের অনুরোধ নথিভুক্ত হয়েছে, আমরা নিজে পাঠাব।") : T("आगे पैसे नहीं कटेंगे। चैट " + when(s.mem.until) + " तक चलती रहेगी।", "Nothing more will be charged. The chat stays open until " + when(s.mem.until) + ".", "আর টাকা কাটবে না। চ্যাট " + when(s.mem.until) + " পর্যন্ত চলবে।")) + "</p>";
        }).catch(function () { er.style.color = ""; er.textContent = T("इंटरनेट की समस्या, फिर कोशिश करें।", "Connection problem, please try again.", "ইন্টারনেটের সমস্যা, আবার চেষ্টা করুন।"); [].forEach.call(c.querySelectorAll("button"), function (x) { x.disabled = false; }); });
      });
    }).catch(function () { host.innerHTML = ""; });
  }
  return { info: info, can: can, out: out, card: card, account: account };
})();
