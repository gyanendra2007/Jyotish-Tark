/* Jyotish Tark — Chinese zodiac pages (English): the animal and element of a birth date, two-animal compatibility,
   and the Vedic Moon sign side by side. The Chinese year starts at Chinese New Year, worked out here from the Moon:
   the 2nd new moon after the one that begins the month holding the December solstice (China time, UTC+8).
   Checked against 19 known dates (1950–2030). Needs astronomy-engine (and jt-engine.js for the Vedic part). */
(function () {
  "use strict";
  var DAY = 864e5, CN = 8 * 3600e3;
  var AN = [
    { n: "Rat", e: "🐀", t: "quick-witted, resourceful, good with money and people; can worry too much" },
    { n: "Ox", e: "🐂", t: "patient, dependable, hard-working; slow to change but very steady" },
    { n: "Tiger", e: "🐅", t: "brave, confident, protective; acts fast and dislikes being controlled" },
    { n: "Rabbit", e: "🐇", t: "gentle, tactful, artistic; values peace and a comfortable home" },
    { n: "Dragon", e: "🐉", t: "ambitious, energetic, a natural leader; big plans and strong pride" },
    { n: "Snake", e: "🐍", t: "wise, calm, intuitive; keeps secrets and thinks before acting" },
    { n: "Horse", e: "🐎", t: "free-spirited, active, popular; loves travel and new starts" },
    { n: "Goat", e: "🐐", t: "kind, creative, sensitive; does best in a supportive team" },
    { n: "Monkey", e: "🐒", t: "clever, playful, inventive; solves problems in unusual ways" },
    { n: "Rooster", e: "🐓", t: "honest, organised, hard-working; notices every detail" },
    { n: "Dog", e: "🐕", t: "loyal, fair, protective; a true friend with a strong sense of justice" },
    { n: "Pig", e: "🐖", t: "generous, warm, easy-going; enjoys life and trusts people" }
  ];
  var EL = ["Wood", "Wood", "Fire", "Fire", "Earth", "Earth", "Metal", "Metal", "Water", "Water"];
  var TRINE = [[0, 4, 8], [1, 5, 9], [2, 6, 10], [3, 7, 11]], HARMONY = [[0, 1], [2, 11], [3, 10], [4, 9], [5, 8], [6, 7]], HARM = [[0, 7], [1, 6], [2, 5], [3, 4], [8, 11], [9, 10]];
  var RASHI = ["", "Mesh (Aries)", "Vrishabh (Taurus)", "Mithun (Gemini)", "Kark (Cancer)", "Simha (Leo)", "Kanya (Virgo)", "Tula (Libra)", "Vrishchik (Scorpio)", "Dhanu (Sagittarius)", "Makar (Capricorn)", "Kumbh (Aquarius)", "Meen (Pisces)"];
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var cday = function (t) { return Math.floor((t + CN) / DAY); };
  function cny(y) {
    var A = window.Astronomy, sol = A.Seasons(y - 1).dec_solstice.date.getTime(), sd = cday(sol);
    var nm = A.SearchMoonPhase(0, new Date(sol - 35 * DAY), 40).date.getTime(), next = A.SearchMoonPhase(0, new Date(nm + DAY), 40).date.getTime();
    while (cday(next) <= sd) { nm = next; next = A.SearchMoonPhase(0, new Date(nm + DAY), 40).date.getTime(); }
    var m1 = A.SearchMoonPhase(0, new Date(next + DAY), 40).date.getTime();
    return cday(m1);   // day number (China date) of the New Year
  }
  function sign(dateStr) {   // "YYYY-MM-DD" → the Chinese year, animal, element
    var p = dateStr.split("-").map(Number), d = Math.floor(Date.UTC(p[0], p[1] - 1, p[2]) / DAY), y = p[0];
    if (d < cny(y)) y -= 1;
    var a = ((y - 4) % 12 + 12) % 12, s = ((y - 4) % 10 + 10) % 10, ny = new Date(cny(y) * DAY), nx = new Date((cny(y + 1) - 1) * DAY);
    return { y: y, a: a, el: EL[s], yang: s % 2 === 0, from: ny.toISOString().slice(0, 10), to: nx.toISOString().slice(0, 10) };
  }
  function rel(a, b) {
    var inG = function (G) { return G.some(function (g) { return g.indexOf(a) >= 0 && g.indexOf(b) >= 0; }); };
    if (a === b) return { k: "same", s: 4, t: "Same sign", d: "You understand each other's habits instantly; you may also share the same blind spots. Good as friends and partners when you give each other room." };
    if (inG(HARMONY)) return { k: "harmony", s: 5, t: "Secret friends (Liu He)", d: "One of the six classic harmonious pairs: quiet support, loyalty and an easy bond." };
    if (inG(TRINE)) return { k: "trine", s: 5, t: "Natural allies (San He trine)", d: "Same 'triangle of affinity': similar values and goals, easy teamwork and lasting friendship." };
    if (Math.abs(a - b) === 6) return { k: "clash", s: 1, t: "Opposite signs (Chong / clash)", d: "Opposite natures: strong attraction but frequent friction. It works with patience, clear roles and respect for differences." };
    if (inG(HARM)) return { k: "harm", s: 2, t: "Sensitive pair (Hai)", d: "Small misunderstandings can pile up. Talk openly and avoid keeping score." };
    return { k: "neutral", s: 3, t: "Neutral pair", d: "No classic harmony or clash: the match depends on the two people — and, in Vedic astrology, on the full birth charts." };
  }
  window.JTCZ = { sign: sign, rel: rel, AN: AN };

  function ready(fn) { var n = 0; (function go() { if (window.Astronomy && window.Astronomy.Seasons) return fn(); if (n++ < 100) setTimeout(go, 100); })(); }
  function moonVedic(dateStr, timeStr) {   // sidereal (Lahiri) Moon sign and nakshatra at the given time in India (IST); noon if no time
    if (!window.JTE) return null;
    var p = dateStr.split("-").map(Number), t = (timeStr || "12:00").split(":").map(Number);
    var utc = new Date(Date.UTC(p[0], p[1] - 1, p[2], t[0], t[1]) - 5.5 * 3600e3), g = window.JTE.grahaPositions(utc).Moon.lon;
    var s = Math.floor(g / 30) + 1, nk = Math.floor(g / (360 / 27));
    var nm = ["Ashwini", "Bharani", "Krittika", "Rohini", "Mrigashira", "Ardra", "Punarvasu", "Pushya", "Ashlesha", "Magha", "Purva Phalguni", "Uttara Phalguni", "Hasta", "Chitra", "Swati", "Vishakha", "Anuradha", "Jyeshtha", "Mula", "Purva Ashadha", "Uttara Ashadha", "Shravana", "Dhanishta", "Shatabhisha", "Purva Bhadrapada", "Uttara Bhadrapada", "Revati"];
    var a = window.JTE.grahaPositions(new Date(Date.UTC(p[0], p[1] - 1, p[2], 0, 0) - 5.5 * 3600e3)).Moon.lon, z = window.JTE.grahaPositions(new Date(Date.UTC(p[0], p[1] - 1, p[2], 23, 59) - 5.5 * 3600e3)).Moon.lon;
    return { rashi: RASHI[s], nak: nm[nk], unsure: !timeStr && Math.floor(a / 30) !== Math.floor(z / 30) };
  }
  function ask(q) { if (window.JT_ASK) window.JT_ASK(q); }

  // ---------- page: animal finder ----------
  function finder(box) {
    box.innerHTML = '<form class="cz-f" novalidate><label>Date of birth<input type="date" name="d" required min="1900-01-01" max="2030-12-31"></label>' +
      '<label>Time of birth <small>(optional, India time)</small><input type="time" name="t"></label><button type="submit">Find my signs →</button></form><div class="cz-out" aria-live="polite"></div>';
    var f = $("form", box), out = $(".cz-out", box);
    f.addEventListener("submit", function (e) {
      e.preventDefault(); var d = f.d.value; if (!d) { out.innerHTML = '<p class="cz-err">Please enter your date of birth.</p>'; return; }
      out.innerHTML = "<p>Working it out…</p>";
      ready(function () {
        var s = sign(d), a = AN[s.a], v = moonVedic(d, f.t.value);
        out.innerHTML = '<div class="cz-card"><div class="cz-big">' + a.e + '</div><h3>You are ' + (/^[AEIOU]/.test(s.el) ? "an " : "a ") + s.el + " " + a.n + "</h3><p>" + esc(a.t[0].toUpperCase() + a.t.slice(1)) + ".</p>" +
          "<p><b>Chinese year:</b> " + s.from + " to " + s.to + " (" + (s.yang ? "Yang" : "Yin") + " " + s.el + ")" + (d.slice(0, 4) !== String(s.y) ? " — born before Chinese New Year, so you belong to the previous year's animal." : "") + "</p>" +
          (v ? '<div class="cz-ved"><b>Your Vedic side:</b> Moon sign (rashi) <b>' + esc(v.rashi) + "</b>, nakshatra <b>" + esc(v.nak) + "</b>" + (v.unsure ? " — the Moon changed sign that day; add your birth time for certainty." : "") + ".<br><small>Chinese astrology reads the year you were born; Vedic astrology reads the exact sky at your birth minute — your Moon sign, ascendant and running dasha.</small></div>" : "") +
          '<div class="cz-cta"><a href="en/kundali-form.html">Make my free Vedic kundali →</a><button type="button" data-cz-ask="My Chinese sign is ' + s.el + " " + a.n + '. What does my Vedic chart say about 2027?">Ask Jyotish Expert about my 2027 →</button></div></div>';
        try { if (window.gtag) window.gtag("event", "cz_finder", { animal: a.n }); } catch (x) { /* */ }
      });
    });
  }
  // ---------- page: compatibility ----------
  function compat(box) {
    var opts = AN.map(function (a, i) { return '<option value="' + i + '">' + a.e + " " + a.n + "</option>"; }).join("");
    box.innerHTML = '<form class="cz-f cz-two" novalidate><label>Your animal<select name="a">' + opts + '</select></label><label>Partner\'s animal<select name="b">' + opts + '</select></label><button type="submit">Check compatibility →</button>' +
      '<p class="cz-hint">Don\'t know the animal? <a href="en/chinese-zodiac-calculator.html">Find it from the date of birth</a>.</p></form><div class="cz-out" aria-live="polite"></div>';
    var f = $("form", box), out = $(".cz-out", box);
    f.addEventListener("submit", function (e) {
      e.preventDefault(); var a = +f.a.value, b = +f.b.value, r = rel(a, b);
      out.innerHTML = '<div class="cz-card"><div class="cz-big">' + AN[a].e + " 💞 " + AN[b].e + "</div><h3>" + AN[a].n + " + " + AN[b].n + ": " + esc(r.t) + '</h3><p class="cz-stars" aria-label="' + r.s + ' out of 5">' + "★★★★★".slice(0, r.s) + "☆☆☆☆☆".slice(0, 5 - r.s) + "</p><p>" + esc(r.d) + "</p>" +
        '<div class="cz-ved">Chinese compatibility compares only the two birth years. Vedic <b>kundali milan</b> compares the two Moon nakshatras (36 gunas), Mars (manglik) and both 7th houses — far more personal.</div>' +
        '<div class="cz-cta"><a href="en/guna-milan-calculator.html">Free Vedic kundali matching →</a><button type="button" data-cz-ask="We are a ' + AN[a].n + " and a " + AN[b].n + ' in Chinese astrology. How should we check our match in Vedic astrology?">Ask Acharya Meera →</button></div></div>';
      try { if (window.gtag) window.gtag("event", "cz_compat", { a: AN[a].n, b: AN[b].n }); } catch (x) { /* */ }
    });
  }
  document.addEventListener("click", function (e) { var b = e.target.closest("[data-cz-ask]"); if (!b) return; e.preventDefault(); if (/Meera/.test(b.textContent)) window.JT_AI_PERSONA = "meera"; ask(b.getAttribute("data-cz-ask")); });
  function start() { var a = $("[data-cz=finder]"), b = $("[data-cz=compat]"); if (a) finder(a); if (b) compat(b); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
