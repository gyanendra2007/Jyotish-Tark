/* The part under the owner's WhatsApp line in the Hindi show (live-new.js): Shri Ram Shalaka Prashnavali, the table of 225 letters from the Ramcharitmanas.
   Somebody keeps a question in mind and writes "राम" in the chat (or "राम 57" for a certain box). From that box every ninth letter lights up, and together they are one of nine verses with its traditional answer.
   The table was checked: from each of the first nine boxes every ninth letter spells its verse (the table has a few old spellings, such as उघरें for उघरहिं; the verse is shown as in the book). The answers are the traditional ones, worded softly: guidance, no forecast. */
(function () {
  "use strict";
  var C = ["सु","प्र","उ","बि","हो","मु","ग","ब","सु","नु","बि","घ","धि","इ","द","र","रु","फ","सि","सि","रें","बस","है","मं","ल","न","ल","य","न","अं","सुज","सो","ग","सु","कु","म","स","ग","त","न","ई","ल","धा","बे","नो","त्य","र","न","कु","जो","म","रि","र","र","अ","की","हो","सं","रा","य","पु","सु","थ","सी","जे","इ","ग","म","सं","क","रे","हो","स","स","नि","त","र","त","र","स","हुँ","ह","ब","ब","प","चि","स","हिं","स","तु","म","का","ा","र","र","मा","मि","मी","म्हा","ा","जा","हू","हीं","ा","जू","ता","रा","रे","री","हृ","का","फ","खा","जि","ई","र","रा","पू","द","ल","नि","को","मि","गो","न","मु","जि","यँ","ने","मनि","क","ज","प","स","ल","हि","रा","मि","स","रि","ग","द","न्मु","ख","म","खि","जि","जि","त","जं","सिं","ख","नु","न","को","मि","निज","र्क","ग","धु","ध","सु","का","स","र","गु","ब","म","अ","रि","नि","म","ल","ा","न","ढ़","ती","न","क","भ","ना","पु","व","अ","ा","र","ल","का","ए","तु","र","न","नु","वै","थ","सि","हूँ","सु","म्ह","रा","र","स","स","र","त","न","ख","ा","ज","ा","र","ा","ा","ला","धी","ा","री","ा","हू","हीं","खा","जू","ई","रा","रे"];
  // verse, second half, where it stands, kind of answer, the answer in two or three words, what to do
  var V = [["सुनु सिय सत्य असीस हमारी", "पूजिहि मन कामना तुम्हारी", "बालकांड", "y", "शुभ संकेत है", "मन की बात बनने का संकेत है, भरोसा रखिए"], ["प्रबिसि नगर कीजे सब काजा", "हृदयँ राखि कोसलपुर राजा", "सुंदरकांड", "y", "नाम लेकर शुरू कीजिए", "राम को मन में रखकर काम शुरू कीजिए"], ["उघरहिं अंत न होइ निबाहू", "कालनेमि जिमि रावन राहू", "बालकांड", "n", "अभी रुक जाइए", "इस काम को एक बार फिर से सोच लीजिए"], ["बिधि बस सुजन कुसंगत परहीं", "फनि मनि सम निज गुन अनुसरहीं", "बालकांड", "m", "संगत देखिए", "ग़लत साथ से हटिए, फिर आगे बढ़िए"], ["होइहि सोइ जो राम रचि राखा", "को करि तर्क बढ़ावै साखा", "बालकांड", "m", "राम पर छोड़िए", "अपना काम कीजिए और मन हल्का रखिए"], ["मुद मंगलमय संत समाजू", "जो जग जंगम तीरथराजू", "बालकांड", "y", "शुभ संकेत है", "अच्छे लोगों का साथ लीजिए, रास्ता बनेगा"], ["गरल सुधा रिपु करहिं मिताई", "गोपद सिंधु अनल सितलाई", "सुंदरकांड", "y", "बहुत शुभ है", "कठिन बात भी सहज होने का संकेत है"], ["बरुन कुबेर सुरेस समीरा", "रन सन्मुख धरि काहुँ न धीरा", "लंकाकांड", "n", "धीरज रखिए", "अभी जल्दी मत कीजिए, समय दीजिए"], ["सुफल मनोरथ होहुँ तुम्हारे", "रामु लखनु सुनि भए सुखारे", "बालकांड", "y", "बहुत शुभ है", "मनोरथ सफल होने का आशीर्वाद है"]];
  function rnd(n) { var a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] % n; }
  // which box a message opens: 1 to 225, or nothing. Only a message that is nothing but the name of Ram counts.
  window.JTRamBox = function (t) {
    t = String(t || "").toLowerCase().replace(/[^\u0900-\u097Fa-z0-9 ]+/g, " ").replace(/\s+/g, " ").trim(); var m = /^(.*?)(?: (\d{1,3}))?$/.exec(t), w = m[1].replace(/ /g, ""); if (!/(राम|ram)/.test(w) || !/^(?:(?:जय|बोलो|जै|jai|jay|jy|bolo)?(?:श्री|सिया|सीता|shri|shree|shre|sri|siya|sita)?(?:राम|raam|ram)(?:जी|ji|चंद्र|chandra)?(?:की|ki)?(?:जय|jai|jay)?)+$/.test(w)) return 0;
    var n = Number(m[2]); return n >= 1 && n <= 225 ? n : rnd(225) + 1;
  };
  window.JTRamVerse = function (box) { var v = V[(box - 1) % 9]; return { i: (box - 1) % 9, a: v[0], b: v[1], k: v[2], h: v[4], d: v[5] }; };
  window.JTRam = function (el) {
    var run = true, Q = [], end = 0, tm = [], idle = 0, D = new Date(Date.now() - 432e5).toDateString(), S = { d: D, n: 0 }, now = null; try { var o = JSON.parse(localStorage.getItem("jt_ram")); if (o && o.d === D) S = o; } catch (e) { /* a new evening */ }
    el.innerHTML = '<div class="rs-g">' + C.map(function (x) { return "<i>" + (/^[\u093E-\u094D]/.test(x) ? "\u25CC" + x : x) + "</i>"; }).join("") + '</div><div class="rs-r"></div>';
    var B = [].slice.call(el.querySelectorAll(".rs-g i")), R = el.querySelector(".rs-r");
    function esc(s) { return String(s).replace(/[&<>"]/g, function (z) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[z]; }); }
    function clear() { tm.forEach(clearTimeout); tm = []; B.forEach(function (b) { b.className = ""; }); }
    function open(n, box) {
      clear(); now = box; var s = box - 1, v = V[s % 9], first = s % 9;
      R.innerHTML = '<p class="who">' + (n ? "<mark>" + esc(n) + "</mark>" : "सबके लिए") + '<small>कोष्ठक ' + box + '</small></p><p class="ch"></p>'; var ch = R.querySelector(".ch"); B[s].className = "hit";
      // the letters are lit in the order of the verse, the chosen box stays marked
      for (var i = 0; i < 25; i++) (function (i) { tm.push(setTimeout(function () { var q = first + i * 9; B[q].className = q === s ? "hit" : "on"; }, 900 + i * 95)); })(i);
      tm.push(setTimeout(function () { ch.innerHTML = v[0] + "।<br>" + v[1] + "॥<small>श्रीरामचरितमानस, " + v[2] + "</small>"; ch.classList.add("in"); }, 2100));
      tm.push(setTimeout(function () { R.insertAdjacentHTML("beforeend", '<p class="ph ' + v[3] + '">' + v[4] + '</p><p class="do">' + v[5] + "</p>"); }, 3600));
      if (n) { S.n++; try { localStorage.setItem("jt_ram", JSON.stringify(S)); } catch (e) { /* no store */ } }
    }
    function call() { clear(); now = null; R.innerHTML = '<p class="t1">मन में एक सवाल रखिए</p><p class="t2">और चैट में लिखिए</p><p class="ram">राम</p><p class="t3">' + (S.n > 2 ? "आज " + S.n + " लोगों ने चौपाई पाई" : "रामचरितमानस की चौपाई उत्तर देगी") + '</p><p class="t4">श्री रामशलाका प्रश्नावली<br>परंपरा का संकेत, पक्की भविष्यवाणी नहीं</p>'; }
    function tick() { if (!run || Date.now() < end) return; if (Q.length) { var q = Q.shift(); idle = 0; open(q[0], q[1]); end = Date.now() + (Q.length > 3 ? 9500 : 14000); return; } idle++; if (idle % 3 !== 0) { if (now || !R.querySelector(".ram")) call(); end = Date.now() + 9000; } else { open("", rnd(225) + 1); end = Date.now() + 13000; } }
    var iv = setInterval(tick, 400); tick();
    return { on: function (v) { run = v; el.hidden = !v; }, stop: function () { clearInterval(iv); clear(); }, chat: function (m) { var b = Number(m.p); if (!run || !(b >= 1 && b <= 225) || Q.length > 14) return; Q.push([String(m.n || "भक्त").slice(0, 12), b]); if (!R.querySelector(".who mark")) end = Math.min(end, Date.now() + 500); }, state: function () { return { q: Q.length, n: S.n, now: now }; } };
  };
})();
