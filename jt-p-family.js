/* Jyotish Tark — Family Varshphal 2027: up to 4 people, ₹299 (each gets the same report as the single Varshphal) */
(function () {
  "use strict";
  const S = window.JTStore, { C, $, esc } = S, host = $("#ps"); if (!host) return;
  const TITLE = "परिवार वर्षफल 2027", PX = ["fa", "fb2", "fc3", "fd4"], LB = ["पहला सदस्य", "दूसरा सदस्य", "तीसरा सदस्य (वैकल्पिक)", "चौथा सदस्य (वैकल्पिक)"];
  host.className = "jc pst";
  host.innerHTML = `<div class="jc-card"><h2>परिवार के सदस्यों का जन्म विवरण</h2><p class="jc-note">कम से कम 2 और ज़्यादा से ज़्यादा 4 सदस्य। हर सदस्य की अलग रिपोर्ट और अलग PDF बनती है।</p><form id="fmF" novalidate>${PX.map((p, i) => `<fieldset><legend>${LB[i]}</legend><div class="jc-f">${C.fields(p, { nameReq: i < 2, ac: i === 0 })}</div></fieldset>`).join("")}<p class="jc-err" id="fmErr" hidden></p><div class="pst-row"><button class="jc-btn" type="submit">₹299 — पूरे परिवार की रिपोर्ट</button></div></form></div>`;
  PX.forEach((p) => C.placeSearch($(`#${p}Place`), $(`#${p}PlaceList`)));
  function read() {
    const L = [], miss = [];
    PX.forEach((p, i) => {
      const { o, miss: m } = C.read(p, { name: true, time: true, place: true });
      if (i > 1 && !o.name && !o.dob && !o.time) return;   // an empty optional member
      if (m.length) miss.push(LB[i].split(" (")[0] + ": " + m.join(", ")); else L.push(o);
    });
    return S.err($("#fmErr"), miss) ? null : L;
  }
  const pack = (L) => L.map((o) => [o.name.slice(0, 40), o.dob, o.time, o.place.slice(0, 60), +o.lat.toFixed(4), +o.lng.toFixed(4)]);
  function open(ps, oid) { S.make(() => { const L = ps.map((p) => ({ name: p[0], dob: p[1], time: p[2], place: p[3], lat: +p[4], lng: +p[5], oid })); if (!L.length || L.some((o) => !o.dob || !o.time || isNaN(o.lat))) throw new Error("data"); const docs = L.map((o) => ({ label: o.name, html: () => window.JTVarshphal.build(o) })); docs[0].html = docs[0].html(); S.show(TITLE, docs, { oid, sub: "ऊपर से सदस्य चुनें, फिर हर एक का PDF अलग से डाउनलोड करें।" }); }, oid); }
  $("#fmF").addEventListener("submit", (e) => { e.preventDefault(); const L = read(); if (!L) return; const m = pack(L);
    S.buy("family", L[0], { m }, { title: TITLE, waNote: L.slice(1).map((o) => `${o.name}, ${o.dob} ${o.time}, ${o.place}`).join("\n"), free: () => open(m, "") }); });
  S.deliver(["family"], (p, ex, oid) => open(ex.m || [], oid));
})();
