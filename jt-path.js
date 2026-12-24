/* Durga Saptashati reader (durga-saptashati-hindi-pdf.html): the text of the PDF in letters that fit any phone, chapter by chapter,
   the seven-day order, bigger letters, and the place where the reader stopped (kept in their own browser only).
   Text: durga-path.json, taken letter for letter from Shri_Durga_Saptashati.pdf (tools/durga-path). */
(function () {
  "use strict";
  var box = document.getElementById("dpath"); if (!box) return;
  var EN = document.documentElement.lang === "en", T = function (h, e) { return EN ? e : h; };
  var P = [[0, "सप्तश्लोकी दुर्गा", "Saptashloki Durga"], [1, "108 नाम", "108 names"], [2, "पाठविधि व शापोद्धार", "Method and shapoddhar"], [3, "देवी-कवच", "Devi Kavach"], [4, "अर्गलास्तोत्र", "Argala Stotra"], [5, "कीलक", "Keelak"], [6, "वेदोक्त रात्रिसूक्त", "Vedic Ratri Sukta"], [7, "तन्त्रोक्त रात्रिसूक्त", "Tantric Ratri Sukta"], [8, "देव्यथर्वशीर्ष", "Devi Atharvashirsha"], [9, "नवार्णविधि", "Navarna method"], [10, "सप्तशतीन्यास", "Saptashati nyasa"]],
    C = [[11, "अध्याय 1", "Chapter 1"], [12, "अध्याय 2", "Chapter 2"], [13, "अध्याय 3", "Chapter 3"], [14, "अध्याय 4", "Chapter 4"], [15, "अध्याय 5", "Chapter 5"], [16, "अध्याय 6", "Chapter 6"], [17, "अध्याय 7", "Chapter 7"], [18, "अध्याय 8", "Chapter 8"], [19, "अध्याय 9", "Chapter 9"], [20, "अध्याय 10", "Chapter 10"], [21, "अध्याय 11", "Chapter 11"], [22, "अध्याय 12", "Chapter 12"], [23, "अध्याय 13", "Chapter 13"]],
    A = [[24, "ऋग्वेदोक्त देवीसूक्त", "Rig Vedic Devi Sukta"], [25, "तन्त्रोक्त देवीसूक्त", "Tantric Devi Sukta"], [26, "प्राधानिक रहस्य", "Pradhanika Rahasya"], [27, "वैकृतिक रहस्य", "Vaikritika Rahasya"], [28, "मूर्तिरहस्य", "Murti Rahasya"], [29, "क्षमा-प्रार्थना", "Kshama Prarthana"], [30, "मानस-पूजा", "Manasa Puja"], [31, "32 नाम", "32 names"], [32, "अपराधक्षमापन स्तोत्र", "Aparadha Kshamapana Stotra"], [33, "सिद्धकुंजिका", "Siddha Kunjika"], [34, "सम्पुट-मन्त्र", "Samput mantras"], [35, "देवीजी की आरती", "Devi aarti"], [36, "अम्बाजी की आरती", "Amba aarti"], [37, "प्रार्थना", "Prayer"]];
  var DAYS = [[1, 1], [2, 3], [4, 4], [5, 8], [9, 10], [11, 11], [12, 13]], ALL = P.concat(C, A);
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  function ga(n, p) { try { if (window.gtag) window.gtag("event", n, p || {}); } catch (e) { /* */ } }
  function name(x) { return x[EN ? 2 : 1]; }
  function sect(n) { return ALL.filter(function (x) { return x[0] === n; })[0] || C[0]; }
  var st = document.createElement("style");
  st.textContent = "#dpath{margin:22px 0;padding:16px;border:1.5px solid #D9B977;border-radius:16px;background:#FFFBF2;color:#2B1810}#dpath h3{margin:0 0 6px;font-size:21px;color:#7A1F1F}#dpath p{margin:0 0 10px;font-size:16px;line-height:1.6;color:#4A3628}" +
    "#dpath .dp-g{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 14px}#dpath button{font:inherit;cursor:pointer;min-height:44px;padding:8px 14px;border-radius:12px;border:1px solid #D9C6A0;background:#fff;color:#2B1810;font-size:16px}#dpath button.m{background:#7A1F1F;border-color:#7A1F1F;color:#fff;font-weight:700;width:100%;margin-bottom:12px;font-size:18px;min-height:52px}#dpath button.ok{background:#E6F4EA;border-color:#8CC29A;color:#1E5B34}#dpath button:focus-visible,#dpath select:focus-visible{outline:3px solid #B8892B;outline-offset:2px}" +
    "#dpath .dp-l{display:block;margin:4px 0 8px;font-weight:700;font-size:16px;color:#2B1810}#dpath .dp-bar{position:sticky;top:0;z-index:5;display:flex;gap:8px;align-items:center;padding:8px 0;background:#FFFBF2}#dpath .dp-bar select{flex:1;min-width:0;min-height:44px;padding:0 10px;border:1px solid #D9C6A0;border-radius:12px;background:#fff;color:#2B1810;font:inherit;font-size:16px}#dpath .dp-bar button{padding:0;width:46px;flex:none;font-weight:700}" +
    "#dpath .dp-v{max-width:44rem;margin:0 auto;font-family:'Tiro Devanagari Hindi',Mukta,serif;line-height:1.95;color:#2B1810}#dpath .dp-v h4{margin:14px 0 12px;font-size:1.45em;line-height:1.4;text-align:center;color:#7A1F1F}#dpath .dp-v p{margin:0 0 .95em;font-size:1em;line-height:1.95;color:#2B1810}#dpath .dp-v p.h,#dpath .dp-v p.c,#dpath .dp-v p.s,#dpath .dp-v p.v{text-align:center}#dpath .dp-v p.s,#dpath .dp-v p.h{color:#7A1F1F}#dpath .dp-v p.v{padding:10px 12px;border-radius:10px;background:#FBF0DA;font-size:.94em}#dpath .dp-v p.v b{font-weight:400}#dpath .dp-v p.f{font-size:.86em;color:#5B4636;border-left:3px solid #D9B977;padding-left:10px}#dpath .dp-v i{font-style:normal;color:#7A1F1F;font-weight:600;font-size:.88em}#dpath .dp-n{display:flex;gap:10px;margin:18px 0 6px}#dpath .dp-n button{flex:1}#dpath .dp-n button.nx{background:#7A1F1F;border-color:#7A1F1F;color:#fff;font-weight:700}#dpath.on{padding:12px 14px}@media(max-width:700px){#dpath.on{width:calc(100vw - 16px);margin-left:calc(50% - 50vw + 8px);padding:10px 14px}}html.dp-on #jtBotBtn,html.dp-on .jtx-fab,html.dp-on .jt-ai-nudge,html.dp-on .whatsapp-float{display:none!important}";
  document.head.appendChild(st);
  function day(i) { var d = DAYS[i], done = (ls("jt-dp-days") || "").split(","); return '<button type="button" data-day="' + i + '"' + (done.indexOf(String(i)) >= 0 ? ' class="ok"' : "") + ">" + (done.indexOf(String(i)) >= 0 ? "✓ " : "") + T("दिन ", "Day ") + (i + 1) + ": " + T("अध्याय ", "Ch. ") + d[0] + (d[1] > d[0] ? "–" + d[1] : "") + "</button>"; }
  function home() {
    box.className = ""; var ats = ls("jt-dp-at"), at = ats ? parseInt(ats, 10) : -1;
    var g = function (a) { return '<div class="dp-g">' + a.map(function (x) { return '<button type="button" data-p="' + x[0] + '">' + name(x) + "</button>"; }).join("") + "</div>"; };
    box.innerHTML = "<h3>" + T("फ़ोन पर ही पाठ पढ़ें", "Read it on your phone") + "</h3><p>" + T("डाउनलोड की ज़रूरत नहीं। जहाँ रुकेंगे, अगली बार वहीं से खुलेगा।", "No download needed. It opens next time where you stopped. The text is in Hindi.") + "</p>" +
      '<button type="button" class="m" data-p="' + (at >= 0 ? at : 11) + '"' + (at >= 0 ? ' data-back="1"' : "") + ">" + (at >= 0 ? T("आगे पढ़ें: ", "Continue: ") + name(sect(at)) : T("पाठ शुरू करें: अध्याय 1", "Start: Chapter 1")) + "</button>" +
      '<span class="dp-l">' + T("7 दिन में पूरा पाठ", "The whole text in 7 days") + '</span><div class="dp-g">' + DAYS.map(function (x, i) { return day(i); }).join("") + "</div>" +
      '<span class="dp-l">' + T("पाठ से पहले", "Before the chapters") + "</span>" + g(P) + '<span class="dp-l">' + T("13 अध्याय", "The 13 chapters") + "</span>" + g(C) + '<span class="dp-l">' + T("पाठ के बाद", "After the chapters") + "</span>" + g(A);
  }
  var DATA = null, now = -1, zoom = Math.min(30, Math.max(16, Number(ls("jt-dp-z")) || 19)), dayNow = -1;
  function load() { return DATA ? Promise.resolve(DATA) : fetch("/durga-path.json?v=1").then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) { DATA = j; return j; }); }
  function dayEnd() { return dayNow >= 0 && now === C[DAYS[dayNow][1] - 1][0]; }
  function open(n, back) {
    load().then(function (D) {
      now = n; box.className = "on"; document.documentElement.classList.add("dp-on"); var s = D[n], ix = ALL.map(function (x) { return x[0]; }).indexOf(n), pv = ALL[ix - 1], nx = ALL[ix + 1];
      box.innerHTML = '<div class="dp-bar"><button type="button" data-x="1" aria-label="' + T("सूची पर लौटें", "Back to the list") + '">☰</button><select aria-label="' + T("अध्याय चुनें", "Choose a chapter") + '">' + ALL.map(function (x) { return '<option value="' + x[0] + '"' + (x[0] === n ? " selected" : "") + ">" + name(x) + "</option>"; }).join("") + '</select><button type="button" data-z="-2" aria-label="' + T("छोटे अक्षर", "Smaller letters") + '">A−</button><button type="button" data-z="2" aria-label="' + T("बड़े अक्षर", "Bigger letters") + '">A+</button></div>' +
        '<div class="dp-v" lang="hi" style="font-size:' + zoom + 'px"><h4>' + s[0] + "</h4>" + s[1].map(function (x) { return '<p class="' + x[0] + '">' + x[1] + "</p>"; }).join("") + "</div>" +
        (dayEnd() ? '<button type="button" class="m" data-done="' + dayNow + '">' + T("दिन " + (dayNow + 1) + " का पाठ पूरा हुआ ✓", "Day " + (dayNow + 1) + " is done ✓") + "</button>" : "") +
        '<div class="dp-n">' + (pv ? '<button type="button" data-p="' + pv[0] + '" data-in="1">← ' + name(pv) + "</button>" : "") + (nx && !dayEnd() ? '<button type="button" class="nx" data-p="' + nx[0] + '" data-in="1">' + name(nx) + " →</button>" : "") + "</div>";
      var h = top(), v = box.querySelector(".dp-v"), at = String(ls("jt-dp-at") || "").split(":"), f = back && Number(at[0]) === n ? Number(at[1]) || 0 : 0;
      window.scrollTo({ top: v.getBoundingClientRect().top + window.scrollY + v.offsetHeight * f - h - 6, behavior: "instant" });
      ls("jt-dp-at", n + ":" + f.toFixed(4)); ga("path_read", { section: name(sect(n)) });
    }).catch(function () { var e = box.querySelector(".dp-e") || box.appendChild(document.createElement("p")); e.className = "dp-e"; e.textContent = T("पाठ नहीं खुल सका। इंटरनेट जाँचकर दोबारा दबाइए।", "Could not open the text. Check the connection and tap again."); });
  }
  function top() { var hd = document.querySelector("header"), s = hd && /sticky|fixed/.test(getComputedStyle(hd).position) ? hd.getBoundingClientRect().height : 0, b = box.querySelector(".dp-bar"); if (b) b.style.top = s + "px"; return s + (b ? b.offsetHeight : 0); }
  function place() { var v = box.querySelector(".dp-v"); if (!v) return -1; var r = v.getBoundingClientRect(); return Math.min(0.999, Math.max(0, (top() + 6 - r.top) / r.height)); }
  var tm; window.addEventListener("scroll", function () { if (now < 0) return; clearTimeout(tm); tm = setTimeout(function () { var f = place(), v = box.querySelector(".dp-v"); if (f < 0 || v.getBoundingClientRect().bottom < 0) return; ls("jt-dp-at", now + ":" + f.toFixed(4)); }, 250); }, { passive: true });
  function list() { document.documentElement.classList.remove("dp-on"); now = -1; dayNow = -1; home(); box.scrollIntoView({ block: "start" }); window.scrollBy(0, -top() - 10); }
  box.addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    if (b.dataset.day) { dayNow = +b.dataset.day; open(C[DAYS[dayNow][0] - 1][0]); }
    else if (b.dataset.p) { if (!b.dataset.in) dayNow = -1; open(+b.dataset.p, !!b.dataset.back); }
    else if (b.dataset.x) list();
    else if (b.dataset.z) { var f = place(), v = box.querySelector(".dp-v"); zoom = Math.min(30, Math.max(16, zoom + Number(b.dataset.z))); ls("jt-dp-z", String(zoom)); v.style.fontSize = zoom + "px"; window.scrollTo({ top: v.getBoundingClientRect().top + window.scrollY + v.offsetHeight * f - top() - 6, behavior: "instant" }); }
    else if (b.dataset.done) { var d = (ls("jt-dp-days") || "").split(",").filter(Boolean); if (d.indexOf(b.dataset.done) < 0) d.push(b.dataset.done); if (d.length >= 7) d = []; ls("jt-dp-days", d.join(",")); ls("jt-dp-at", d.length ? C[DAYS[(+b.dataset.done + 1) % 7][0] - 1][0] + ":0" : ""); ga("path_day_done", { day: +b.dataset.done + 1 }); list(); }
  });
  box.addEventListener("change", function (e) { if (e.target.tagName === "SELECT") { dayNow = -1; open(+e.target.value); } });
  document.querySelectorAll('a[href$="Shri_Durga_Saptashati.pdf"]').forEach(function (a) { a.addEventListener("click", function () { ga("pdf_download", { file: "durga-saptashati" }); }); });
  home();
})();
