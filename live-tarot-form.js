/* en/live-tarot.html (written by tools/live/form_tarot.py from live-en-form.js, change it there): a visitor takes a number for the live tarot show. No birth details. */
(function () {
  "use strict";
  var R = document.getElementById("lvApp"); if (!R) return;
  var API = "https://script.google.com/macros/s/AKfycbw1dACJE9HKwOxwmsMlTJQWP3mQ2BsoIXme2FpHO1WnWut2O3_4slsNQkM1RlKCfgNr/exec", TUBE = "https://www.youtube.com/@jyotishtark/live", KEY = "jt_live_no_t", G = window.JTGuard, tm = 0;
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }, $ = function (s) { return R.querySelector(s); };
  var get = function (k) { try { return localStorage.getItem(k) || ""; } catch (e) { return ""; } }, put = function (k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { /* */ } };
  var bid = get("jt_live_b"); if (!bid) { bid = (Math.random().toString(36) + Math.random().toString(36)).replace(/[^a-z0-9]/g, "").slice(0, 20); put("jt_live_b", bid); }
  var api = function (op, x) { return fetch(API, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(Object.assign({ action: "liveline", op: op, t: "tarot" }, x || {})) }).then(function (r) { return r.json(); }); };
  var mine = null; try { mine = JSON.parse(get(KEY) || "null"); } catch (e) { mine = null; }

  function form() {
    clearTimeout(tm);
    R.innerHTML = '<p class="pt-box" id="lvC" hidden>New numbers are closed right now. Please look again before the next live.</p><form class="kn-f" id="lvF" novalidate><div class="kn-r"><label class="kn-l" for="lvQ">Your question</label><textarea id="lvQ" class="kn-i" rows="2" maxlength="300" placeholder="For example: what can I do about my job?"></textarea><p class="kn-e" role="alert" hidden></p></div>' +
      '<div class="kn-r"><label class="kn-l" for="lvName">First name</label><input id="lvName" class="kn-i" maxlength="40" autocomplete="given-name"><p class="kn-n">Only your first name is shown. You can also use another name.</p><p class="kn-e" role="alert" hidden></p></div>' +
      '<div class="kn-r"><label class="kn-l" for="lvN">Your three cards, if you want to choose</label><input id="lvN" class="kn-i" maxlength="20" inputmode="text" placeholder="For example 7, 21, 55"><p class="kn-n">Three different numbers from 1 to 78. Leave it empty and the cards are drawn for you.</p><p class="kn-e" role="alert" hidden></p></div>' +
      '<div class="kn-r"><label class="lv-ok"><input type="checkbox" id="lvOk"><span>I agree that this first name, the question and the cards are shown to everyone on YouTube.</span></label><p class="kn-e" role="alert" hidden></p></div>' +
      '<p class="kn-n">We need no birth date and no last name. Your question is deleted from our line after the reading.</p><p class="kn-e" id="lvE" role="alert" hidden></p><div class="gm-go"><button class="kn-btn">Get my number</button></div></form><div id="lvH" class="pt-box" role="status" tabindex="-1" hidden></div>';
    var f = $("#lvF"); 
    var nums = function () { var n = ($("#lvN").value.match(/\d+/g) || []).map(Number); return n.length === 3 && n.every(function (x, i) { return x > 0 && x < 79 && n.indexOf(x) === i; }) ? n : null; };
    var er = function (el, m) { var e = el.closest(".kn-r").querySelector(".kn-e"); e.textContent = m; e.hidden = !m; if (m) el.setAttribute("aria-invalid", "true"); else el.removeAttribute("aria-invalid"); return m ? el : null; };
    api("info").then(function (r) { if (r && r.ok && !r.open) { $("#lvC").hidden = false; f.querySelector("button.kn-btn").disabled = true; } }).catch(function () { /* the form still tries */ });
    f.addEventListener("submit", function (e) {
      e.preventDefault(); var q = $("#lvQ").value.trim(), w = G.careWord(q);
      // someone in despair gets help here and now, not a number
      if (w && !/^(मृत्यु|I don't give|মৃত্যুর)/.test(w)) { var h = $("#lvH"); h.innerHTML = w.split(/\n+/).map(function (p) { return "<p>" + esc(p).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>") + "</p>"; }).join("") + '<p><a class="kn-btn" href="tel:14416">Call 14416 (India)</a></p>'; h.hidden = false; h.focus(); h.scrollIntoView({ block: "center" }); return; }
      var bad = [er($("#lvQ"), q.length > 3 ? "" : "Please write your question."), er($("#lvName"), $("#lvName").value.trim() ? "" : "Please write a name."), er($("#lvN"), !$("#lvN").value.trim() || nums() ? "" : "Please write three different numbers from 1 to 78, or leave this empty."), er($("#lvOk"), $("#lvOk").checked ? "" : "Please tick this box to go on.")].filter(Boolean)[0]; if (bad) { bad.focus(); return; }
      var b = f.querySelector("button.kn-btn"), E = $("#lvE"); b.disabled = true; b.textContent = "Getting your number…"; E.hidden = true;
      api("join", { bid: bid, name: $("#lvName").value, q: q, nums: nums(), lang: "en" }).then(function (r) { if (!r || !r.ok) throw r || {}; mine = { id: r.id, token: r.token, no: r.no }; put(KEY, JSON.stringify(mine)); try { window.gtag && window.gtag("event", "live_number"); } catch (x) { /* */ } number({ status: "wait", no: r.no, ahead: r.ahead }); scrollTo(0, 0); })
        .catch(function (x) { b.disabled = false; b.textContent = "Get my number"; E.textContent = { already: "You already have two numbers in the line. Please wait until they are done.", closed: "New numbers are closed right now.", full: "The line is full today. Please come back tomorrow.", empty: "Please write your question and a name." }[x && x.error] || "That did not work. Please check your connection and try again."; E.hidden = false; });
    });
  }
  function number(s) {
    var min = Math.round(s.ahead * 3), t = s.status === "now" ? "Your cards are on the table right now!" : s.status === "done" ? "Your cards have been read." : s.status === "hold" ? "We have your question." : s.ahead ? "People before you: " + s.ahead + (s.on ? ", about " + min + " minutes" : "") : s.on ? "You are next" : "You are first in the line";
    if (s.status === "gone") { put(KEY, null); mine = null; return form(); }
    R.innerHTML = '<div class="lv-n" role="status"><p>Your number</p><p class="no">' + esc(s.no) + '</p><p class="ah">' + esc(t) + "</p></div>" + (s.status === "done" ? "<p>If you missed it, go back in the video on YouTube.</p>" : s.on ? "" : "<p>This page will show it when the live begins. Subscribe on YouTube and tap the bell to get a notice.</p>") +
      '<div class="gm-go"><a class="kn-btn" href="' + TUBE + '" target="_blank" rel="noopener">' + (s.on ? "Watch the live" : "Open the YouTube channel") + "</a>" + (s.status === "wait" ? '<button type="button" class="kn-btn line" data-x>Remove my number</button>' : '<button type="button" class="kn-btn line" data-n>Ask a new question</button>') + '</div><p><a href="en/tarot.html">Draw your own cards free in the meantime</a></p>';
    var x = $("[data-x]"); if (x) x.addEventListener("click", function () { if (!confirm("Remove your number and your question?")) return; x.disabled = true; api("leave", mine).then(function (r) { if (!r || !r.ok) throw 0; put(KEY, null); mine = null; form(); }).catch(function () { x.disabled = false; x.textContent = "That did not work, try again"; }); });
    var n = $("[data-n]"); if (n) n.addEventListener("click", function () { put(KEY, null); mine = null; form(); });
    clearTimeout(tm); if (s.status !== "done") tm = setTimeout(look, s.on ? 30000 : 120000);
  }
  function look() { if (!mine) return form(); if (document.hidden) { tm = setTimeout(look, 30000); return; } api("status", mine).then(function (r) { if (!mine) return; if (r && r.ok) number(Object.assign(r, { no: r.no || mine.no })); else throw 0; }).catch(function () { if (!R.firstChild) number({ status: "wait", no: mine.no, ahead: 0 }); tm = setTimeout(look, 60000); }); }
  if (mine) look(); else form();
})();
