/* The scenes of the English tarot show for the new live picture (live-new.js): the cards themselves are large, the rest is a few words. Nobody's photo is shown here. */
window.JTNewTarot = function (h) {
  "use strict";
  var esc = h.esc, NAMES = "The Fool,The Magician,The High Priestess,The Empress,The Emperor,The Hierophant,The Lovers,The Chariot,Strength,The Hermit,Wheel of Fortune,Justice,The Hanged Man,Death,Temperance,The Devil,The Tower,The Star,The Moon,The Sun,Judgement,The World".split(",");
  "Ace Two Three Four Five Six Seven Eight Nine Ten Page Knight Queen King".split(" ").forEach(function (r) { ["Wands", "Cups", "Swords", "Pentacles"].forEach(function (s) { NAMES.push(r + " of " + s); }); });
  var src = function (n) { return "images/tarot/" + n.toLowerCase().replace(/ /g, "-") + ".webp"; }, BK = "images/tarot/back.svg", FANS = [["The Star", "The Lovers", "The Sun"], ["The Moon", "The World", "The Empress"], ["Strength", "Wheel of Fortune", "The Magician"], ["Two of Cups", "Ace of Wands", "Queen of Pentacles"], ["The Hermit", "Temperance", "Ace of Cups"]], fi = 0, qi = 0, pi = 0;
  var QS = [["Will he text me back?", "Should I change my job?", "What should I let go of?"], ["Does she still think of me?", "Why is money stuck?", "What is my next step?"], ["Is this the right person?", "Should I move away?", "What am I not seeing?"]];
  function fan(a, c) { return '<div class="nt-f ' + (c || "") + '">' + a.map(function (n, i) { return '<img src="' + (n ? src(n) : BK) + '" alt="' + esc(n || "") + '" style="--i:' + (i - (a.length - 1) / 2) + ";animation-delay:" + i * 0.25 + 's">'; }).join("") + "</div>"; }
  // cards that a story or a lesson is about; if none is named, a fan of three
  function about(s) { var t = (s.q || "") + ". " + (s.text || ""), a = NAMES.filter(function (n) { return n === "Strength" || n === "Justice" || n === "Death" || n === "Judgement" || n === "Temperance" ? new RegExp("(?:^|[.?!] |the )" + n + "\\b").test(s.q || "") : t.indexOf(n) >= 0 || t.indexOf(n.replace("The ", "the ")) >= 0; }); return a.slice(0, 3); }
  function bubble(who, q, c) { return '<div class="nw-b ' + (c || "") + '"><p>' + esc(who) + "</p><b" + (q.length > 34 ? ' class="m"' : "") + ">" + esc(q) + "</b></div>"; }
  function bg(k) { return '<img class="nt-bg" src="images/live/tarot-' + k + '.webp" alt="">'; }
  function ask(t) { return bg("moon") + '<div class="nw-y">' + esc(t || "One free question for the cards") + '</div><p>Write it in the chat, like this</p><ul class="nw-l nt-q">' + QS[qi++ % QS.length].map(function (q, i) { return '<li style="animation-delay:' + (0.5 + i * 0.7) + 's"><span>' + q + "</span></li>"; }).join("") + "</ul>" + fan(["", "", ""], "low") + (/live/.test(h.cur().shown || "") ? '<div class="nt-u">More private: ' + esc(h.cur().shown) + "</div>" : ""); }
  function priv() { var f = h.cur().fees || {}; return bg("table") + fan(["The High Priestess", "The Star", "The Hermit"], "top") + '<div class="nw-y s nt-p">A private talk with the astrologer</div><div class="nw-g2"><div>30 minutes <b>$' + (f.c30 || 20) + '</b></div><div style="animation-delay:.4s">60 minutes <b>$' + (f.c60 || 35) + "</b></div></div><p>One question here stays free</p>"; }
  // the paid tarot report of the website (personal-tarot-reading.html)
  function paid() { return fan(["The Empress", "Ace of Cups", "The Star", "Justice", "Two of Cups"], "top") + '<div class="nw-y s nt-p">Personal tarot reading <b>$5</b></div><ul class="nw-l nt-r">' + ["One question, seven cards", "Checked and written by the astrologer", "PDF on WhatsApp within 24 hours"].map(function (x, i) { return '<li style="animation-delay:' + (0.4 + i * 0.5) + 's"><span>' + x + "</span></li>"; }).join("") + "</ul>"; }
  function sell() { return pi++ % 3 === 2 ? priv() : paid(); }
  function table(s) {
    var b = s.tb, C = b.cards || [], k = "tb" + (s.key || s.q) + (C.length ? C.map(function (c) { return c.e || c.pos; }).join("|") : b.phase);
    h.put(k, function () { return h.head(s.who, s.q) + (C.length ? '<div class="nt-t' + (C.length < 2 ? " one" : "") + '">' + C.map(function (c, i) { return '<div style="animation-delay:' + i * 0.22 + 's"><span>' + esc(c.pos || "") + '</span><div class="fl"><img src="' + BK + '" alt=""><img src="' + esc(c.img) + '" alt=""></div><b></b></div>'; }).join("") + "</div>" : '<div class="nt-d' + (b.phase === "shuffle" ? " go" : "") + '">' + [0, 1, 2, 3, 4, 5, 6].map(function (i) { return '<img src="' + BK + '" alt="" style="--i:' + i + '">'; }).join("") + "</div>") + '<div class="nt-n"></div>'; });
    var T = h.box().querySelector(".nt-t"); if (T) C.forEach(function (c, i) { var d = T.children[i]; if (!d) return; d.classList.toggle("up", !!c.up); d.classList.toggle("at", !!c.at); d.lastChild.textContent = c.up ? c.e : ""; }); if (T) T.dataset.sel = C.some(function (c) { return c.at; }) && C.length > 1 ? 1 : 0;
    var n = h.box().querySelector(".nt-n"), w = [], nt = s.key2 || ""; if (nt && !C.some(function (c) { return c.e === nt; })) w.push(nt); if (s.when) w.push("The cards lean: " + s.when); if (!C.length) w.push(b.phase === "shuffle" ? "Shuffling" : "The deck is ready"); if (b.nums && !C.some(function (c) { return c.up; })) w.push("Which one is yours? Type 1, 2 or 3"); if (n && n.dataset.j !== w.join("|")) { n.dataset.j = w.join("|"); n.innerHTML = w.slice(0, 2).map(function (x) { return "<span>" + esc(x) + "</span>"; }).join(""); }
  }
  return {
    cls: "t", below: function (b) { return window.JTYesNo(b); }, title: "Free Tarot Live", ai: "The voice is AI", seen: function (n) { return n > 2 ? n + " watching" : "Live now"; }, strip: "Paid tarot reading?<br>Message us on WhatsApp", num: "+91 92364 91389", ask: ask, consult: sell,
    queue: function () { return h.queue("Who is next?", "On the table", "Next", "Your name?", "Ask in the chat"); },
    paint: function (s) {
      var k = s.kind, q = s.q || "", w = [s.who, /^Part/.test(s.h || "") ? s.h : ""].filter(Boolean).join(" · ");
      if (s.tb) return table(s);
      if (/^(kahani|gyan|katha|nak)$/.test(k)) return h.put("sy" + q, function () { var a = about(s); return h.head(w, q) + fan(a.length ? a : FANS[fi++ % FANS.length], "big n" + (a.length || 3)); });
      if (k === "game") return h.game(s, (s.bars || []).length < 3 ? fan(FANS[fi % FANS.length], "low") : "");
      if (k === "chat" || k === "jaap") { var own = k === "jaap" || !/^“/.test(q); return h.put("ch" + q + w, function () { return bubble(own ? s.who || "Write it in the chat" : w.replace(/^Live chat · /, ""), q.replace(/[“”]/g, ""), own ? "qq" : "") + fan(["", "", "", "", ""], "low"); }); }
      if (k === "mine") return h.put("mn" + (s.text || ""), function () { return bubble("From the channel", s.text || "") + fan(["The Sun"], "low"); });
      if (k === "promo") { return h.put("pm" + q, function () { return pi % 2 ? sell() : (pi++, '<div class="nw-y">' + esc(q) + "</div><p>jyotishtark.in/en</p>" + fan(FANS[fi++ % FANS.length], "mid")); }); }
      if (k === "rite") return h.put("rt" + q, function () { return '<div class="nw-y">' + esc(q) + "</div>" + fan(["The Star", "The Sun", "The Moon"], "mid"); });
      h.put("as" + (k === "idle" ? q : ""), function () { return ask(k === "idle" && !/live/i.test(q) ? q : ""); });
    }
  };
};
