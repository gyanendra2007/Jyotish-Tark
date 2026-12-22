/* Jyotish Tark — choose a call time. Used by the payment box (jt-site.js) and payment-done.html.
   JTSlots.load("callb") → Promise of free start times (ms); [] when the astrologer has opened no hours or the server is older.
   JTSlots.mount(el, times, onPick) → {value()}; JTSlots.label(ms); JTSlots.ics(ms, minutes, title, note) downloads a calendar file.
   All times are India time, whatever the phone's own time zone is. */
window.JTSlots = (function () {
  "use strict";
  var EN = document.documentElement.lang === "en", L = function (h, e) { return EN ? e : h; };
  var IST = 330 * 6e4, WD = ["रविवार", "सोमवार", "मंगलवार", "बुधवार", "गुरुवार", "शुक्रवार", "शनिवार"], MO = ["जनवरी", "फ़रवरी", "मार्च", "अप्रैल", "मई", "जून", "जुलाई", "अगस्त", "सितंबर", "अक्टूबर", "नवंबर", "दिसंबर"];
  if (EN) { WD = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]; MO = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]; }
  var P = function (ms) { var d = new Date(ms + IST); return { k: d.toISOString().slice(0, 10), d: d.getUTCDate(), m: d.getUTCMonth(), w: d.getUTCDay(), h: d.getUTCHours(), n: d.getUTCMinutes() }; };
  function time(ms) { var p = P(ms), h = ((p.h + 11) % 12) + 1; if (EN) return h + ":" + ("0" + p.n).slice(-2) + (p.h < 12 ? " AM" : " PM"); return (p.h < 12 ? "सुबह " : p.h < 16 ? "दोपहर " : p.h < 20 ? "शाम " : "रात ") + h + ":" + ("0" + p.n).slice(-2); }
  function day(ms) { var p = P(ms), t = P(Date.now()).k, t2 = P(Date.now() + 864e5).k; return p.k === t ? L("आज", "Today") : p.k === t2 ? L("कल", "Tomorrow") : WD[p.w]; }
  function label(ms) { var p = P(ms); return WD[p.w] + ", " + p.d + " " + MO[p.m] + " · " + time(ms); }
  function css() {
    if (document.getElementById("jts-l-css")) return; var s = document.createElement("style"); s.id = "jts-l-css";
    s.textContent = ".jsl{text-align:left}.jsl-h{margin:0 0 6px;font-weight:700;font-size:16px;color:#2B1810}.jsl-h small{font-weight:500;color:#6B5444;font-size:13.5px}" +
      ".jsl-d{display:flex;gap:8px;overflow-x:auto;padding:2px 2px 8px;scrollbar-width:thin}.jsl button{font:600 15px/1.25 Mukta,system-ui,sans-serif;border:1.5px solid #D9C6A0;border-radius:10px;background:#fff;color:#2B1810;cursor:pointer;min-height:46px;padding:6px 12px}" +
      ".jsl-d button{flex:0 0 auto;min-width:86px;text-align:center}.jsl-d small{display:block;font-weight:500;font-size:13px;opacity:.85}.jsl-t{display:grid;grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:8px;max-height:216px;overflow:auto;padding:2px}" +
      ".jsl button[aria-pressed=true]{background:#7A1F1F;border-color:#7A1F1F;color:#fff}.jsl button:focus-visible{outline:3px solid #C2410C;outline-offset:1px}";
    document.head.appendChild(s);
  }
  function load(product) {
    var J = window.JTCheckout; if (!J) return Promise.resolve([]);
    var late = new Promise(function (ok) { setTimeout(function () { ok(null); }, 12000); });
    return Promise.race([J.post("slots", { product: product }), late]).then(function (r) { return r && r.ok && Array.isArray(r.slots) ? r.slots.filter(function (x) { return x > Date.now(); }) : []; }).catch(function () { return []; });
  }
  function mount(el, times, onPick) {
    css(); var days = {}, keys = [], cur = "", val = 0;
    times.forEach(function (t) { var k = P(t).k; if (!days[k]) { days[k] = []; keys.push(k); } days[k].push(t); });
    cur = keys[0];
    el.innerHTML = '<div class="jsl"><p class="jsl-h">' + L("कॉल का समय चुनें <small>(भारतीय समय)</small>", "Choose a call time <small>(India time, IST)</small>") + '</p><div class="jsl-d" role="group" aria-label="' + L("दिन", "Day") + '"></div><div class="jsl-t" role="group" aria-label="' + L("समय", "Time") + '"></div></div>';
    var D = el.querySelector(".jsl-d"), T = el.querySelector(".jsl-t");
    D.innerHTML = keys.map(function (k) { var t = days[k][0], p = P(t); return '<button type="button" data-k="' + k + '">' + day(t) + "<small>" + p.d + " " + MO[p.m] + "</small></button>"; }).join("");
    function draw() {
      D.querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.k === cur)); });
      T.innerHTML = days[cur].map(function (t) { return '<button type="button" data-t="' + t + '" aria-pressed="' + (t === val) + '">' + time(t) + "</button>"; }).join("");
    }
    D.addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) { cur = b.dataset.k; draw(); } });
    T.addEventListener("click", function (e) { var b = e.target.closest("button"); if (!b) return; val = Number(b.dataset.t); T.querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); }); if (onPick) onPick(val); });
    draw();
    return { value: function () { return val; }, clear: function () { val = 0; draw(); } };
  }
  function ics(ms, min, title, note) {
    var z = function (t) { return new Date(t).toISOString().replace(/[-:]|\.\d+/g, ""); }, q = function (s) { return String(s).replace(/([,;\\])/g, "\\$1").replace(/\n/g, "\\n"); };
    var t = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Jyotish Tark//Call//HI", "BEGIN:VEVENT", "UID:" + ms + "@jyotishtark.in", "DTSTAMP:" + z(Date.now()), "DTSTART:" + z(ms), "DTEND:" + z(ms + min * 6e4), "SUMMARY:" + q(title), "DESCRIPTION:" + q(note), "BEGIN:VALARM", "TRIGGER:-PT30M", "ACTION:DISPLAY", "DESCRIPTION:" + q(title), "END:VALARM", "END:VEVENT", "END:VCALENDAR"].join("\r\n");
    var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([t], { type: "text/calendar" })); a.download = "jyotish-tark-call.ics"; document.body.appendChild(a); a.click(); a.remove();
  }
  return { load: load, mount: mount, label: label, time: time, ics: ics, css: css };
})();
