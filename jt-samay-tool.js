/* Jyotish Tark — private helper for the astrologer: compares possible birth times with dated life events.
   For every step it takes the Lagna, the Navamsa Lagna and the running dasha lords at each event, and counts how many are
   linked (lordship, placement) with the houses of that event, plus Jupiter/Saturn transit to those houses. It only sorts the options; he decides. */
(function () {
  "use strict";
  const S = window.JTStore, { C, $, esc } = S, host = $("#ps"); if (!host) return;
  const EV = { "विवाह": [7, 2, 11], "संतान का जन्म": [5, 2, 11], "पहली नौकरी": [10, 6, 2], "पदोन्नति या बड़ा बदलाव": [10, 11], "व्यापार की शुरुआत": [7, 10, 11], "घर ख़रीदा या बनाया": [4, 11], "वाहन ख़रीदा": [4, 11], "विदेश यात्रा या स्थानांतरण": [12, 9, 3], "पढ़ाई पूरी हुई": [4, 5, 9], "बड़ी बीमारी या दुर्घटना": [6, 8, 12] }, N = 8;
  const hF = (a, b) => ((b - a + 12) % 12) + 1, p2 = (n) => String(n).padStart(2, "0");
  const d9 = (lon) => (Math.floor((((lon % 360) + 360) % 360) / (10 / 3)) % 12) + 1;
  host.className = "jc pst";
  host.innerHTML = `<div class="jc-card"><h2>जन्म समय तुलना — केवल आपके लिए</h2><form id="stF" novalidate><div class="jc-f"><label>जन्मतिथि<input id="st1D" type="date"></label><label>अंदाज़न समय<input id="st1T" type="time"></label><label>± मिनट<select id="stR"><option>15</option><option selected>30</option><option>60</option><option>120</option></select></label><label>जन्म स्थान<input id="st1Place" type="text" autocomplete="off" role="combobox" aria-expanded="false" aria-controls="st1PlaceList"><ul class="jc-pl" id="st1PlaceList" role="listbox" hidden></ul></label></div>${[...Array(N)].map((_, i) => `<div class="jc-f" style="margin-top:8px"><label>घटना ${i + 1}<select id="tv${i}T"><option value="">—</option>${Object.keys(EV).map((e) => `<option>${e}</option>`).join("")}</select></label><label>तारीख़<input id="tv${i}D" type="date"></label></div>`).join("")}<p class="jc-err" id="stErr" hidden></p><div class="pst-row"><button class="jc-btn" type="submit">तुलना करें</button></div></form><div id="stRes" class="jc-res"></div></div>`;
  C.placeSearch($("#st1Place"), $("#st1PlaceList"));
  function run(o, range, ev) {
    const K = window.JTKP, [y, m, d] = o.dob.split("-").map(Number), [H, M] = o.time.split(":").map(Number), t0 = Date.UTC(y, m - 1, d, H, M), step = range > 60 ? 4 : 2, rows = [];
    const tr = ev.map((e) => { const Q = K.compute({ dob: e.d, time: "12:00", lat: 26.8467, lng: 80.9462, ayanamsa: "lahiri" }).planets; return { J: Q.Jupiter.sign, S: Q.Saturn.sign }; });
    for (let k = -range; k <= range; k += step) {
      const t = new Date(t0 + k * 6e4), c = K.compute({ dob: t.toISOString().slice(0, 10), time: t.toISOString().slice(11, 16), lat: o.lat, lng: o.lng, ayanamsa: "lahiri" }), L = c.cusps[1].sign, N9 = d9(c.cusps[1].lon != null ? c.cusps[1].lon : c.cusps[1].deg); let s = 0; const hit = [];
      ev.forEach((e, i) => {
        const T = Date.parse(e.d + "T12:00:00+05:30"), md = c.dasha.md.find((x) => T >= x.start && T < x.end), ad = md && md.ad.find((x) => T >= x.start && T < x.end), pd = ad && ad.pd.find((x) => T >= x.start && T < x.end); if (!pd) return;
        const link = (p, lag, sign) => e.h.some((h) => C.LORD[(lag + h - 2) % 12] === p || hF(lag, sign) === h); let q = 0;
        [[md.lord, 0.7], [ad.lord, 1], [pd.lord, 1]].forEach(([p, w]) => { if (link(p, L, c.planets[p].sign)) q += w; if (link(p, N9, d9(c.planets[p].lon))) q += w * 0.5; });
        const main = ((L + e.h[0] - 2) % 12) + 1, jy = [1, 5, 7, 9].includes(hF(tr[i].J, main)), sy = [1, 3, 7, 10].includes(hF(tr[i].S, main)); q += (jy ? 0.5 : 0) + (sy ? 0.5 : 0); s += q; hit.push(`${e.t}: ${md.lord}-${ad.lord}-${pd.lord} (${q.toFixed(1)})`);
      });
      rows.push({ t: t.toISOString().slice(11, 16), L, N9, s, hit });
    }
    const G = []; rows.forEach((r) => { const g = G[G.length - 1]; if (g && g.L === r.L && g.N9 === r.N9) { g.b = r.t; g.s += r.s; g.n++; if (r.s > g.mx) { g.mx = r.s; g.hit = r.hit; } } else G.push({ a: r.t, b: r.t, L: r.L, N9: r.N9, s: r.s, n: 1, mx: r.s, hit: r.hit }); });
    return G.map((g) => Object.assign(g, { av: g.s / g.n })).sort((a, b) => b.av - a.av);
  }
  $("#stF").addEventListener("submit", (e) => { e.preventDefault(); const pl = $("#st1Place"), ev = []; for (let i = 0; i < N; i++) if ($(`#tv${i}T`).value && $(`#tv${i}D`).value) ev.push({ t: $(`#tv${i}T`).value, d: $(`#tv${i}D`).value, h: EV[$(`#tv${i}T`).value] });
    const miss = []; if (!$("#st1D").value) miss.push("जन्मतिथि"); if (!$("#st1T").value) miss.push("समय"); if (isNaN(parseFloat(pl.dataset.lat))) miss.push("स्थान"); if (ev.length < 3) miss.push("कम से कम 3 घटनाएँ"); if (S.err($("#stErr"), miss)) return;
    $("#stRes").innerHTML = "<p>गणना…</p>"; C.ready(() => setTimeout(() => { const G = run({ dob: $("#st1D").value, time: $("#st1T").value, lat: parseFloat(pl.dataset.lat), lng: parseFloat(pl.dataset.lng) }, +$("#stR").value, ev);
      $("#stRes").innerHTML = `<h3>समय के हिस्से — सबसे अच्छे मेल से</h3><div class="jc-tw"><table class="jc-tbl"><tr><th>समय</th><th>लग्न</th><th>नवांश लग्न</th><th>मेल</th><th>घटनाओं पर दशा</th></tr>${G.map((g) => `<tr><td><b>${g.a}–${g.b}</b></td><td>${C.RASHI[g.L - 1]}</td><td>${C.RASHI[g.N9 - 1]}</td><td><b>${g.av.toFixed(1)}</b></td><td style="font-size:13px">${g.hit.map(esc).join("<br>")}</td></tr>`).join("")}</table></div><p class="jc-note">पहले दो-तीन हिस्सों का अंतर 1 से कम हो तो मेल निर्णायक नहीं है — और घटनाएँ या स्वभाव/शरीर के लक्षण पूछकर लग्न तय करें।</p>`; }, 50), () => { $("#stRes").textContent = "पेज लोड नहीं हुआ"; }); });
  window.JTSamayTool = { run, EV };
})();
