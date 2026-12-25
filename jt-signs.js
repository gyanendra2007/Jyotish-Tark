/* Jyotish Tark: pages with 12 signs. The reader's own sign (also used by the daily horoscope) opens by itself; a tap on a name opens that sign. */
(function () {
  "use strict";
  var S = "mesh,vrishabh,mithun,kark,singh,kanya,tula,vrishchik,dhanu,makar,kumbh,meen".split(","), z = document.querySelector(".sg-z"); if (!z) return;
  function ga(i) { try { if (window.gtag) window.gtag("event", "sign_open", { rashi: S[i], page: location.pathname }); } catch (e) { /* */ } }
  function mark(i) { [].forEach.call(z.querySelectorAll("a"), function (a) { var on = a.getAttribute("href").split("#")[1] === S[i]; if (on) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); }); }
  function open(i, go) {
    var d = document.getElementById(S[i]); if (!d) return;
    [].forEach.call(document.querySelectorAll("details.wr-card[open]"), function (x) { if (x !== d) x.open = false; });
    d.open = true; mark(i); if (go) { d.scrollIntoView({ block: "start" }); d.querySelector("summary").focus({ preventScroll: true }); }
  }
  z.addEventListener("click", function (e) {
    var a = e.target.closest("a"); if (!a) return; var i = S.indexOf(a.getAttribute("href").split("#")[1]); if (i < 0) return;
    e.preventDefault(); try { localStorage.setItem("jt_pinned_rashi", i); history.replaceState(null, "", location.pathname + "#" + S[i]); } catch (x) { /* */ } open(i, true); ga(i);
  });
  var h = S.indexOf(location.hash.slice(1)), p = null; try { p = localStorage.getItem("jt_pinned_rashi"); } catch (e) { /* */ }
  if (h >= 0) setTimeout(function () { open(h, true); }, 60); else if (p !== null && S[+p]) open(+p, false);
})();
