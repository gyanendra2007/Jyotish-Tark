/* live.html: a visitor takes a number for the live kundali show. liveLine() in Code.gs keeps the line; the number stays in this browser. */
(function () {
  "use strict";
  var R = document.getElementById("lvApp"); if (!R) return;
  var API = "https://script.google.com/macros/s/AKfycbw1dACJE9HKwOxwmsMlTJQWP3mQ2BsoIXme2FpHO1WnWut2O3_4slsNQkM1RlKCfgNr/exec", TUBE = "https://www.youtube.com/@jyotishtark/live", KEY = "jt_live_no", J = window.JTCalc, G = window.JTGuard, tm = 0;
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }, $ = function (s) { return R.querySelector(s); };
  var get = function (k) { try { return localStorage.getItem(k) || ""; } catch (e) { return ""; } }, put = function (k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { /* */ } };
  var bid = get("jt_live_b"); if (!bid) { bid = (Math.random().toString(36) + Math.random().toString(36)).replace(/[^a-z0-9]/g, "").slice(0, 20); put("jt_live_b", bid); }
  var api = function (op, x) { return fetch(API, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(Object.assign({ action: "liveline", op: op }, x || {})) }).then(function (r) { return r.json(); }); };
  var mine = null; try { mine = JSON.parse(get(KEY) || "null"); } catch (e) { mine = null; }

  function form() {
    clearTimeout(tm);
    R.innerHTML = '<p class="pt-box" id="lvC" hidden>अभी नए नंबर बंद हैं। अगले लाइव से पहले फिर देखिए।</p><form class="kn-f" id="lvF" novalidate><div class="kn-r"><label class="kn-l" for="lvQ">आपका सवाल</label><textarea id="lvQ" class="kn-i" rows="2" maxlength="300" placeholder="जैसे: मेरी नौकरी कब लगेगी?"></textarea><p class="kn-e" role="alert" hidden></p></div>' +
      '<div class="kn-r"><label class="kn-l" for="lvName">नाम</label><input id="lvName" class="kn-i" maxlength="40" autocomplete="given-name"><p class="kn-n">स्क्रीन पर सिर्फ़ पहला नाम आएगा। चाहें तो कोई और नाम लिखिए।</p><p class="kn-e" role="alert" hidden></p></div>' +
      '<fieldset class="kn-r" data-dmy><legend>जन्म तिथि</legend><div class="kn-d"><label><span>दिन</span><input data-d type="text" inputmode="numeric" maxlength="2" class="kn-i"></label><label><span>महीना</span><select data-m class="kn-i"><option value="">चुनें</option></select></label><label><span>साल</span><input data-y type="text" inputmode="numeric" maxlength="4" class="kn-i"></label></div><p class="kn-e" role="alert" hidden></p><input type="hidden" id="lvDob"></fieldset>' +
      '<div class="lv-two"><div class="kn-r"><label class="kn-l" for="lvTime">जन्म समय</label><input id="lvTime" type="time" class="kn-i"><p class="kn-n">पता न हो तो ख़ाली छोड़िए।</p></div><div class="kn-r"><label class="kn-l" for="lvPlace">जन्म का शहर</label><div class="gm-pl"><input id="lvPlace" class="kn-i" autocomplete="off" spellcheck="false" placeholder="जैसे Lucknow" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="lvPl"><ul id="lvPl" role="listbox" hidden></ul></div><p class="kn-e" role="alert" hidden></p></div>' +
      '<div class="kn-r"><label class="kn-l" for="lvSex">पुरुष या स्त्री</label><select id="lvSex" class="kn-i"><option value="">नहीं बताना</option><option value="male">पुरुष</option><option value="female">स्त्री</option></select></div><div class="kn-r"><label class="kn-l" for="lvLang">उत्तर की भाषा</label><select id="lvLang" class="kn-i"><option value="hi">हिंदी</option><option value="en">English</option><option value="bn">বাংলা</option></select></div></div>' +
      '<div class="kn-r"><label class="lv-ok"><input type="checkbox" id="lvOk"><span>यह मेरी या मेरे बच्चे की जानकारी है, या जिनकी है उन्होंने हाँ कहा है। पहला नाम, सवाल और कुंडली YouTube पर सबको दिखेगी, इस पर मैं सहमत हूँ।</span></label><p class="kn-e" role="alert" hidden></p></div>' +
      '<p class="kn-n">जन्म की तारीख़, समय और शहर स्क्रीन पर नहीं दिखते। कुंडली दिखाने के बाद ये हमारी लाइन से हटा दिए जाते हैं।</p><p class="kn-e" id="lvE" role="alert" hidden></p><div class="gm-go"><button class="kn-btn">मेरा नंबर लगाइए</button></div></form><div id="lvH" class="pt-box" role="status" tabindex="-1" hidden></div>';
    var f = $("#lvF"), pl = $("#lvPlace"); window.JTDmy.init(R); J.placeSearch(pl, $("#lvPl"));
    var er = function (el, m) { var e = el.closest(".kn-r").querySelector(".kn-e"); e.textContent = m; e.hidden = !m; if (m) el.setAttribute("aria-invalid", "true"); else el.removeAttribute("aria-invalid"); return m ? el : null; };
    api("info").then(function (r) { if (r && r.ok && !r.open) { $("#lvC").hidden = false; f.querySelector("button.kn-btn").disabled = true; } }).catch(function () { /* the form still tries */ });
    f.addEventListener("submit", function (e) {
      e.preventDefault(); var q = $("#lvQ").value.trim(), w = G.careWord(q);
      // someone in despair gets help here and now, not a number
      if (w && !/^(मृत्यु|I don't give|মৃত্যুর)/.test(w)) { var h = $("#lvH"); h.innerHTML = w.split(/\n+/).map(function (p) { return "<p>" + esc(p).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>") + "</p>"; }).join("") + '<p><a class="kn-btn" href="tel:14416">14416 पर फ़ोन कीजिए</a></p>'; h.hidden = false; h.focus(); h.scrollIntoView({ block: "center" }); return; }
      var bad = [er($("#lvQ"), q.length > 3 ? "" : "अपना सवाल लिखिए।"), er($("#lvName"), $("#lvName").value.trim() ? "" : "नाम लिखिए।"), f.querySelector("[data-dmy]").jt.check(true), er(pl, pl.dataset.lat ? "" : "शहर सूची में से चुनिए।"), er($("#lvOk"), $("#lvOk").checked ? "" : "आगे बढ़ने के लिए यहाँ टिक कीजिए।")].filter(Boolean)[0]; if (bad) { bad.focus(); return; }
      var b = f.querySelector("button.kn-btn"), E = $("#lvE"); b.disabled = true; b.textContent = "नंबर लग रहा है…"; E.hidden = true;
      api("join", { bid: bid, name: $("#lvName").value, dob: $("#lvDob").value, time: $("#lvTime").value, place: pl.value, lat: +pl.dataset.lat, lng: +pl.dataset.lng, gender: $("#lvSex").value, q: q, lang: $("#lvLang").value }).then(function (r) { if (!r || !r.ok) throw r || {}; mine = { id: r.id, token: r.token, no: r.no }; put(KEY, JSON.stringify(mine)); try { window.gtag && window.gtag("event", "live_number"); } catch (x) { /* */ } number({ status: "wait", no: r.no, ahead: r.ahead }); scrollTo(0, 0); })
        .catch(function (x) { b.disabled = false; b.textContent = "मेरा नंबर लगाइए"; E.textContent = { already: "आपके दो नंबर पहले से लगे हैं। उनकी कुंडली हो जाए, फिर नया लगाइए।", closed: "अभी नए नंबर बंद हैं।", full: "आज की लाइन पूरी भर गई है, कल फिर आइए।", dob: "जन्म तिथि एक बार देख लीजिए।", place: "शहर सूची में से चुनिए।" }[x && x.error] || "नंबर नहीं लगा। इंटरनेट देखकर फिर दबाइए।"; E.hidden = false; });
    });
  }
  function number(s) {
    var min = Math.round(s.ahead * 2.5), t = s.status === "now" ? "अभी आपकी कुंडली लाइव चल रही है!" : s.status === "done" ? "आपकी कुंडली लाइव में हो गई।" : s.status === "hold" ? "आपका सवाल हमारे पास है।" : s.ahead ? "आपसे पहले " + s.ahead + " लोग हैं" + (s.on ? ", लगभग " + min + " मिनट" : "") : s.on ? "अगला नंबर आपका है" : "आपका नंबर सबसे पहले है";
    if (s.status === "gone") { put(KEY, null); mine = null; return form(); }
    R.innerHTML = '<div class="lv-n" role="status"><p>आपका नंबर</p><p class="no">' + esc(s.no) + '</p><p class="ah">' + esc(t) + "</p></div>" + (s.status === "done" ? "<p>छूट गया हो तो YouTube पर पीछे करके देख सकते हैं।</p>" : s.on ? "" : "<p>लाइव रात में होता है। शुरू होने पर इसी पेज पर दिखेगा, और YouTube पर सब्सक्राइब करके घंटी दबा देंगे तो सूचना भी आएगी।</p>") +
      '<div class="gm-go"><a class="kn-btn" href="' + TUBE + '" target="_blank" rel="noopener">' + (s.on ? "लाइव देखिए" : "YouTube चैनल खोलिए") + "</a>" + (s.status === "wait" ? '<button type="button" class="kn-btn line" data-x>मेरा नंबर हटाइए</button>' : '<button type="button" class="kn-btn line" data-n>नया सवाल पूछिए</button>') + '</div><p><a href="kundali-form.html">तब तक अपनी पूरी कुंडली मुफ़्त देखिए</a></p>';
    var x = $("[data-x]"); if (x) x.addEventListener("click", function () { if (!confirm("आपका नंबर और भरी हुई जानकारी हटा दें?")) return; x.disabled = true; api("leave", mine).then(function (r) { if (!r || !r.ok) throw 0; put(KEY, null); mine = null; form(); }).catch(function () { x.disabled = false; x.textContent = "नहीं हटा, फिर दबाइए"; }); });
    var n = $("[data-n]"); if (n) n.addEventListener("click", function () { put(KEY, null); mine = null; form(); });
    clearTimeout(tm); if (s.status !== "done") tm = setTimeout(look, s.on ? 30000 : 120000);
  }
  function look() { if (!mine) return form(); if (document.hidden) { tm = setTimeout(look, 30000); return; } api("status", mine).then(function (r) { if (!mine) return; if (r && r.ok) number(Object.assign(r, { no: r.no || mine.no })); else throw 0; }).catch(function () { if (!R.firstChild) number({ status: "wait", no: mine.no, ahead: 0 }); tm = setTimeout(look, 60000); }); }
  if (mine) look(); else form();
})();
