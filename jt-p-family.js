/* Jyotish Tark — Family Varshphal 2027: up to 4 people, ₹299 (each gets the same report as the single Varshphal).
   The form, the free family table and the pay button are in jt-family.js; here only the report after payment. */
(function () {
  "use strict";
  const S = window.JTStore; if (!S) return;
  const TITLE = "परिवार वर्षफल 2027";
  const pack = (L) => L.map((o) => [o.name.slice(0, 40), o.dob, o.time, o.place.slice(0, 60), +o.lat.toFixed(4), +o.lng.toFixed(4)]);
  // the ashtakavarga page needs the engine first; without it the report opens as before
  const AV = (run) => { const x = document.createElement("script"); let done = 0; const go = () => { if (!done++) run(); }; if (window.JTVarsh) return window.JTVarsh.ready().then(go); x.src = "jt-varsh.js?v=4"; x.onload = () => window.JTVarsh.ready().then(go); x.onerror = go; document.head.appendChild(x); setTimeout(go, 9000); };
  const av = (h, o, kind, x) => (window.JTVarsh ? window.JTVarsh.now(h, { dob: o.dob, time: o.time, lat: o.lat, lng: o.lng, place: o.place, g: o.gender }, kind, x) : h);
  function open(ps, oid) { AV(() => S.make(() => { const L = ps.map((p) => ({ name: p[0], dob: p[1], time: p[2], place: p[3], lat: +p[4], lng: +p[5], oid })); if (!L.length || L.some((o) => !o.dob || !o.time || isNaN(o.lat))) throw new Error("data"); const docs = L.map((o) => ({ label: o.name, html: () => av(window.JTVarshphal.build(o), o, "vp") })); docs[0].html = docs[0].html(); S.show(TITLE, docs, { oid, sub: "ऊपर से सदस्य चुनें, फिर हर एक का PDF अलग से डाउनलोड करें।" }); }, oid)); }
  window.JTPFam = { open, pack };
  S.deliver(["family"], (p, ex, oid) => open(ex.m || [], oid));
  try { const m = sessionStorage.getItem("jt-fam-free"); if (m) { sessionStorage.removeItem("jt-fam-free"); open(JSON.parse(m), ""); } } catch (e) { /* no session storage */ }   // full promo code, report chosen in the other language
})();
