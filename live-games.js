/* Games with the YouTube chat for the live show (live-desk.js runs them, live-yt.js reads the chat): a question, guess the planet, true or myth,
   a vote on the next story, and which rashi has the most people. The show goes on while people write, because YouTube shows them everything 10 to 30 seconds late;
   the answer comes about a minute later, with the names of those who were first.
   JTLiveGames(x): x.say(text, prio, keep) → voice, x.seg(piece, view) → plays it, x.post(text) → chat, x.live(), x.stories() → choices, x.queue(item), x.why(i) → tomorrow for a rashi, x.clean(name), x.used(id) */
(function () {
  "use strict";
  var P = { Sun: /^(sun|surya|suraj|sury|सूर्य|सूरज|সূর্য)$/i, Moon: /^(moon|chandra|chandrama|chand|चंद्र|चंद्रमा|चन्द्रमा|चाँद|चांद|চাঁদ|চন্দ্র)$/i, Mars: /^(mars|mangal|मंगल|মঙ্গল)$/i, Mercury: /^(mercury|budh|budha|बुध|বুধ)$/i, Jupiter: /^(jupiter|guru|brihaspati|bruhaspati|गुरु|बृहस्पति|বৃহস্পতি)$/i, Venus: /^(venus|shukra|sukra|shukr|शुक्र|শুক্র)$/i, Saturn: /^(saturn|shani|sani|shanidev|शनि|शनिदेव|শনি)$/i, Rahu: /^(rahu|राहु|राहू|রাহু)$/i, Ketu: /^(ketu|केतु|केतू|কেতু)$/i };
  var NM = { Sun: "सूर्य", Moon: "चंद्रमा", Mars: "मंगल", Mercury: "बुध", Jupiter: "गुरु", Venus: "शुक्र", Saturn: "शनि", Rahu: "राहु", Ketu: "केतु" };
  var R = ["मेष|mesh|mesha|aries|মেষ|♈", "वृषभ|वृष|vrishabh|vrushabh|vrish|brish|taurus|বৃষ|♉", "मिथुन|mithun|gemini|মিথুন|♊", "कर्क|kark|cancer|কর্কট|♋", "सिंह|singh|simha|leo|সিংহ|♌", "कन्या|kanya|virgo|কন্যা|♍", "तुला|tula|libra|তুলা|♎", "वृश्चिक|vrishchik|vrischik|brishchik|scorpio|বৃশ্চিক|♏", "धनु|dhanu|sagittarius|ধনু|♐", "मकर|makar|capricorn|মকর|♑", "कुंभ|कुम्भ|kumbh|aquarius|কুম্ভ|♒", "मीन|meen|min|pisces|মীন|♓"].map(function (r) { return new RegExp("^(" + r + ")$", "iu"); });
  var RN = "मेष वृषभ मिथुन कर्क सिंह कन्या तुला वृश्चिक धनु मकर कुंभ मीन".split(" "), ORDER = ["quiz", "vote", "kaun", "quiz", "rashi", "sach", "quiz", "kaun", "vote", "sach"], WHO = { quiz: "सवाल आपके लिए", kaun: "पहचानिए कौन", sach: "सच या मिथक", vote: "आपका वोट", rashi: "किस राशि के लोग आगे?" };
  window.JTLiveGames = function (x, G) {
    var ls = function (k, v) { try { if (v === undefined) return localStorage.getItem(k) || ""; localStorage.setItem(k, v); } catch (e) { /* */ } return ""; };
    var eve = new Date(Date.now() - 432e5).toDateString(), S = null; try { S = JSON.parse(ls("jt_lv_game")); } catch (e) { /* new */ } if (!S || S.d !== eve) S = { d: eve, pts: {} };
    var cur = null, next = null, last = 0, WAIT = 55000;
    function pick(k) { var a = G.ask[k], i = Number(ls("jt_lg_" + k)) || 0; ls("jt_lg_" + k, String(i + 1)); return a[i % a.length]; }
    function item(k) { var a = G[k], i = Number(ls("jt_lq_" + k)) || 0; ls("jt_lq_" + k, String(i + 1)); return a[(i * 7 + 3) % a.length]; }   // 7 has no common part with 30, 9 and 12: all of them come before one returns
    function opts(o) { return o.map(function (t, i) { return (i + 1) + ", " + t; }).join("। ") + "।"; }
    // the next game is made ready early, with its voice
    function prep() {
      if (next || !x.live()) return; var n = Number(ls("jt_lg_order")) || 0, k = ORDER[n % ORDER.length], g = { k: k, votes: {}, order: [] }, it; ls("jt_lg_order", String(n + 1));
      if (k === "vote") { g.items = x.stories(); if (g.items.length < 2) k = g.k = "quiz"; else { g.q = "आगे क्या सुनें?"; g.o = g.items.map(function (z) { return z.t; }); g.ask = pick("vote") + " " + opts(g.o) + " " + pick("how"); g.tell = "वोट कीजिए, आगे क्या सुनें? " + g.o.map(function (t, i) { return (i + 1) + ") " + t; }).join("  "); g.end = g.o.map(function (t) { return "तो अब सुनते हैं, " + t + "।"; }); } }
      if (k === "quiz") { it = item(k); g.q = it.q; g.o = it.o; g.a = it.a; g.e = it.e; g.ask = pick(k) + " " + it.q + " " + opts(it.o) + " " + pick("how") + " " + pick("later"); g.tell = it.q + " " + it.o.map(function (t, i) { return (i + 1) + ") " + t; }).join("  "); g.end = ["सही उत्तर है, " + (it.e.indexOf(it.o[it.a].split(" ")[0]) === 0 ? "" : it.o[it.a] + "। ") + it.e]; }
      if (k === "sach") { it = item(k); g.q = it.q; g.o = ["सच", "मिथक"]; g.a = it.a; g.e = it.e; g.ask = pick(k) + " " + it.q + " सच लगे तो एक लिखिए, मिथक लगे तो दो। " + pick("later"); g.tell = "सच या मिथक? " + it.q + " 1) सच  2) मिथक"; g.end = [(it.a ? "यह मिथक है। " : "यह सच है। ") + it.e]; }
      if (k === "kaun") { it = item(k); g.q = "मैं कौन सा ग्रह हूँ?"; g.c = it.c; g.p = it.p; g.e = it.e; g.ask = pick(k) + " पहला सुराग़। " + it.c[0] + " दूसरा सुराग़। " + it.c[1] + " और तीसरा। " + it.c[2] + " ग्रह का नाम चैट में लिखिए। " + pick("later"); g.tell = "पहचानिए, मैं कौन सा ग्रह हूँ? " + it.c.join(" "); g.end = ["यह हैं " + it.e]; }
      if (k === "rashi") { g.q = "अपनी राशि लिखिए"; g.ask = pick(k); g.tell = "अपनी राशि का नाम लिखिए: मेष, वृषभ, मिथुन, कर्क, सिंह, कन्या, तुला, वृश्चिक, धनु, मकर, कुंभ, मीन। सबसे आगे कौन?"; g.end = []; }
      next = g; g.va = x.say(g.ask, 3); g.va.then(function () { g.ok = 1; }, function () { if (next === g) next = null; }); g.ve = g.end.map(function (t) { var p = x.say(t, 2); p.catch(function () { /* told on the screen */ }); return p; });
    }
    function words(t) { return String(t).replace(/[^\p{L}\p{M}\p{N}♈-♓ ]+/gu, " ").trim().split(/\s+/); }
    // one message of the chat; true when it was an answer (then it is not read as somebody's birth details)
    function hear(m) {
      if (!cur || !m.who) return false; var w = words(m.t), v = null; if (w.length > 5 || !w[0]) return false;
      if (cur.o) { if (w.length < 4 && /^[1-4]$/.test(w[0]) && !(w[1] && /^\d/.test(w[1]))) v = +w[0] - 1; else if (cur.k === "sach") { if (/^(sach|sahi|true|सच|सही)$/i.test(w[0])) v = 0; else if (/^(mithak|myth|jhuth|jhooth|galat|false|मिथक|झूठ|ग़लत|गलत)$/i.test(w[0])) v = 1; } else cur.o.forEach(function (o, i) { if (v === null && w.join(" ").toLowerCase() === words(o).join(" ").toLowerCase()) v = i; }); if (v !== null && v >= cur.o.length) return false; if (v === null && cur.k === "quiz" && w.length < 3) { var pl = Object.keys(P).filter(function (p) { return P[p].test(w[0]); })[0], ri = R.map(function (r) { return r.test(w[0]); }).indexOf(true), nm = pl ? NM[pl] : ri >= 0 ? RN[ri] : ""; if (nm) cur.o.forEach(function (o, i) { if (o === nm) v = i; }); } }
      else if (cur.k === "kaun") { if (!/guru ?ji/i.test(m.t) || cur.p === "Jupiter") w.forEach(function (z) { if (v === null) v = Object.keys(P).filter(function (p) { return P[p].test(z); })[0] || null; }); }
      else if (cur.k === "rashi") w.forEach(function (z) { if (v === null) { var i = R.map(function (r) { return r.test(z); }).indexOf(true); if (i >= 0) v = i; } });
      if (v === null) return false; if (cur.votes[m.who]) { if (/^(quiz|sach)$/.test(cur.k)) return true; cur.votes[m.who].v = v; return true; }   // in a question the first answer counts
      cur.votes[m.who] = { v: v, n: x.clean(m.name) }; cur.order.push(m.who); x.show(); return true;
    }
    function right(g, v) { return g.k === "kaun" ? v === g.p : v === g.a; }
    function count(g) { var c = {}; g.order.forEach(function (w) { var v = g.votes[w].v; c[v] = (c[v] || 0) + 1; }); return c; }
    function bars(g, done) { var c = count(g), top = Math.max.apply(null, Object.keys(c).map(function (k) { return c[k]; }).concat([1]));
      if (g.o) return g.o.map(function (t, i) { return { t: (i + 1) + ". " + t, n: c[i] || 0, w: (c[i] || 0) / top, ok: done ? g.a === undefined ? i === g.win : i === g.a : null }; });
      if (g.k === "rashi") return Object.keys(c).sort(function (a, b) { return c[b] - c[a]; }).slice(0, 6).map(function (i, z) { return { t: RN[i], n: c[i], w: c[i] / top, ok: done ? z === 0 : null }; });
      return done ? [{ t: NM[g.p], n: c[g.p] || 0, w: 1, ok: true }] : g.c.map(function (t) { return { t: t, w: 0 }; }); }
    function view(g, done, h) { return { kind: "game", who: WHO[g.k], q: g.q, bars: bars(g, done), h: h || "" }; }
    function names(a) { return a.length < 2 ? a[0] : a.slice(0, -1).join(", ") + " और " + a[a.length - 1]; }
    function ask() {
      var g = next; next = null; cur = g; g.t = Infinity; x.post(g.tell); return g.va.then(function (a) { return x.seg({ k: "game", h: "", say: g.ask, show: { quiz: "चैट में 1, 2 या 3 लिखिए", vote: "चैट में 1, 2 या 3 लिखिए", sach: "चैट में 1 या 2 लिखिए", kaun: "ग्रह का नाम चैट में लिखिए", rashi: "चैट में लिखिए, जैसे: सिंह या Singh" }[g.k], a: a }, view(g, false)); }).catch(function () { g.dead = 1; }).then(function () { if (g.dead) { cur = null; last = Date.now(); } else g.t = Date.now() + WAIT; });
    }
    function reveal() {
      var g = cur, c = count(g), n = g.order.length, first = [], line = "", post = ""; cur = null; last = Date.now();
      if (g.k === "vote") { g.win = 0; g.o.forEach(function (o, i) { if ((c[i] || 0) > (c[g.win] || 0)) g.win = i; }); x.queue(g.items[g.win]); if (n) post = "वोट पूरे! सबसे आगे: " + g.o[g.win]; }
      else if (g.k === "rashi") { var s = Object.keys(c).sort(function (a, b) { return c[b] - c[a]; }); if (s.length) { line = "गिनती हो गई, " + n + " लोगों ने अपनी राशि लिखी। " + (s[1] && c[s[1]] === c[s[0]] ? RN[s[0]] + " और " + RN[s[1]] + " बराबरी पर हैं, " + c[s[0]] + " " + c[s[1]] + " लोग।" : "सबसे आगे रही " + RN[s[0]] + " राशि, " + c[s[0]] + " लोगों के साथ।") + " " + RN[s[0]] + " राशि वालों, आपके लिए एक बात। " + x.why(+s[0]); post = "सबसे ज़्यादा लोग: " + s.slice(0, 3).map(function (i) { return RN[i] + " " + c[i]; }).join(", "); } }
      else { var ok = g.order.filter(function (w) { return right(g, g.votes[w].v); }); ok.forEach(function (w, i) { var p = S.pts[w] = S.pts[w] || { p: 0 }; p.p += i ? 10 : 15; if (g.votes[w].n) p.n = g.votes[w].n; }); ls("jt_lv_game", JSON.stringify(S)); first = ok.map(function (w) { return g.votes[w].n; }).filter(function (z, i, a) { return z && a.indexOf(z) === i; }).slice(0, 3);
        if (n) { line = n + (n > 1 ? " लोगों ने उत्तर दिया, " : " उत्तर आया, ") + (ok.length === n ? n > 1 ? "और सब सही थे। " : "और वह सही था। " : ok.length ? "उनमें " + ok.length + " सही। " : "पर इस बार कोई सही नहीं पहुँचा। अगला सवाल फिर कोशिश कीजिए। ") + (first.length ? (first.length > 1 ? "सबसे पहले सही लिखने वाले, " : "सबसे पहले सही लिखा, ") + names(first) + "। शाबाश।" : ""); post = "सही उत्तर: " + (g.k === "kaun" ? NM[g.p] : g.o[g.a]) + (first.length ? "। सबसे पहले: " + first.join(", ") + " 👏" : ""); } }
      if (post) x.post(post); var v2 = line ? x.say(line, 25) : null; if (v2) v2.catch(function () { /* shown, not said */ });
      var one = g.k === "vote" ? g.ve[g.win] : g.ve[0], t1 = g.k === "vote" ? g.end[g.win] : g.end[0];
      return (one ? one.then(function (a) { return x.seg({ k: "game", h: "", say: t1, show: g.e || t1, a: a }, view(g, true)); }, function () { /* next */ }) : Promise.resolve()).then(function () { return v2 ? Promise.race([v2, x.wait(9000)]).then(function (a) { if (a && a.blob) return x.seg({ k: "game", h: "", say: line, show: g.k === "rashi" ? line.split("। ").slice(-2).join("। ") : first.length ? "सबसे पहले सही: " + first.join(", ") : line, a: a }, view(g, true)); }, function () { /* the screen is enough */ }) : 0; });
    }
    return {
      hear: hear, prep: prep,
      // called between two pieces of the show: gives a promise when it is the turn of a game
      turn: function (gap, left) { if (cur) return Date.now() >= cur.t ? reveal() : null; prep(); if (!last) last = Date.now() - gap + 45000; return next && next.ok && x.live() && left > 200 && x.free() && Date.now() - last > gap ? ask() : null; },
      // while people are writing, the line at the top of the picture says so
      strip: function () { return cur ? { join: cur.k === "rashi" ? "अपनी राशि लिखिए" : cur.k === "kaun" ? "ग्रह का नाम लिखिए" : cur.k === "vote" ? "वोट: 1, 2 या 3 लिखिए" : cur.k === "sach" ? "1 सच या 2 मिथक" : "उत्तर: 1, 2 या 3 लिखिए", shown: cur.order.length ? cur.order.length + " आए" : "चैट में" } : null; },
      bars: function () { return cur && bars(cur, false); },
      best: function () { return Object.keys(S.pts).map(function (w) { return S.pts[w]; }).filter(function (p) { return p.n; }).sort(function (a, b) { return b.p - a.p; }).slice(0, 3); },
      drop: function () { cur = next = null; }, _cur: function () { return cur; }, _next: function () { return next; }
    };
  };
})();
