/* Jyotish Tark — muhurat scanner for the browser (any city in India, any date range).
   Same rules as tools/muhurat-core.js + tools/muhurat-2027.js (griha pravesh, vahan, mundan, namkaran) plus a shop-opening rule;
   it steps 10 minutes and then finds each edge to the minute. Used by the personal muhurat report and the baby-name report.
   JTMuhurat.scan(kind, fromMs, toMs, loc)            → [{rise,set,next,segs:[{s,e,nak:[…0-26],ti:[…0-29]}]}]
   JTMuhurat.personal(kind, days, people, loc)        → the same days filtered by Tara bala, Chandra bala, Lagna and Rahu kaal
   people = [{name, nak:1-27, sign:1-12, lagna:1-12}] */
(function (root) {
  "use strict";
  const IST = 5.5 * 36e5, DAY = 864e5, MIN = 6e4;
  const norm = (x) => ((x % 360) + 360) % 360;
  const A = () => root.Astronomy;
  function lahiri(date) { const jd = date.getTime() / DAY + 2440587.5, T = (jd - 2451545) / 36525, om = (125.04452 - 1934.136261 * T) * Math.PI / 180; return 23.853056 + (50.290966 * T * 100) / 3600 + 0.000111 * T * T + (-17.2 * Math.sin(om)) / 3600; }
  const trop = (b, d) => norm(A().Ecliptic(A().GeoVector(b, d, true)).elon);
  const BAD_YOGA = new Set([0, 5, 8, 9, 12, 14, 16, 18, 26]), GANDANTA = new Set([35, 71, 107, 0, 36, 72]);
  const RULE = {
    griha: { nak: [3, 4, 11, 13, 16, 20, 25, 26], tithi: (t) => [1, 2, 4, 6, 9, 10, 11, 12].includes(t % 15), vara: [1, 3, 4, 5, 6], notMasa: 9, kharmas: 1, chaturmas: 1, asta: 1, lagna: [2, 5, 8, 11], lagna2: [3, 6, 9, 12] },
    vahan: { nak: [0, 3, 4, 6, 7, 12, 13, 14, 16, 21, 22, 23, 26], tithi: (t) => t !== 0 && ![3, 7, 8, 13].includes(t % 15), vara: [1, 3, 4, 5], lagna: [1, 4, 7, 10], lagna2: [3, 6, 9, 12] },
    dukaan: { nak: [0, 3, 4, 7, 11, 12, 13, 16, 20, 25, 26], tithi: (t) => t !== 0 && ![3, 7, 8, 13].includes(t % 15), vara: [0, 1, 3, 4, 5], kharmas: 1, lagna: [2, 5, 8, 11], lagna2: [3, 6, 9, 12] },
    mundan: { nak: [0, 4, 6, 7, 12, 13, 14, 17, 21, 22, 23, 26], tithi: (t) => (t < 15 ? [1, 2, 4, 6, 9, 10, 12] : [1, 2, 4, 6, 9]).includes(t % 15), vara: [1, 3, 4, 5], kharmas: 1, chaturmas: 1, asta: 1, lagna: [2, 3, 4, 6, 7, 9, 12], lagna2: [], day: 1 },
    namkaran: { nak: [0, 3, 4, 6, 7, 11, 12, 13, 14, 16, 20, 21, 22, 23, 25, 26], tithi: (t) => [1, 2, 4, 6, 9, 10, 11, 12].includes(t % 15), vara: [1, 3, 4, 5], lagna: [2, 3, 4, 6, 7, 9, 12], lagna2: [], day: 1 }
  };
  function lagnaAt(t, loc) {
    const d = new Date(t), T = (t / DAY + 2440587.5 - 2451545) / 36525, eps = (23.439291 - 0.0130042 * T) * Math.PI / 180;
    const ramc = norm(A().SiderealTime(d) * 15 + loc.lng) * Math.PI / 180, ph = loc.lat * Math.PI / 180;
    const asc = norm(Math.atan2(Math.cos(ramc), -(Math.sin(ramc) * Math.cos(eps) + Math.tan(ph) * Math.sin(eps))) * 180 / Math.PI);
    return Math.floor(norm(asc - lahiri(d)) / 30) + 1;
  }
  function scan(kind, from, to, loc) {
    const R = RULE[kind], AS = A(), obs = new AS.Observer(loc.lat, loc.lng, 100), nakSet = new Set(R.nak);
    const mid = (t) => Math.floor((t + IST) / DAY) * DAY - IST;
    const rises = [], sets = [];
    for (let t = mid(from) - DAY; t < to + 2 * DAY; t += DAY) { const r = AS.SearchRiseSet(AS.Body.Sun, obs, +1, new Date(t), 1.5).date.getTime(); rises.push(r); sets.push(AS.SearchRiseSet(AS.Body.Sun, obs, -1, new Date(r), 1.5).date.getTime()); }
    const sunS = (d) => norm(trop(AS.Body.Sun, d) - lahiri(d));
    // new moons with the amanta month (0 = Chaitra) that starts at each
    const nm = []; let q = AS.SearchMoonPhase(0, new Date(from - 32 * DAY), 33);
    while (q && q.date.getTime() < to + DAY) { nm.push({ t: q.date.getTime(), m: (Math.floor(sunS(q.date) / 30) + 1) % 12 }); q = AS.SearchMoonPhase(0, new Date(q.date.getTime() + DAY), 33); }
    const asta = {}, astaOf = (t) => { const k = Math.floor((t + IST) / DAY); if (!(k in asta)) { const d = new Date(k * DAY - IST + 6.5 * 36e5); asta[k] = AS.AngleFromSun(AS.Body.Jupiter, d) < 11 || AS.AngleFromSun(AS.Body.Venus, d) < 10; } return asta[k]; };
    const riseIdx = (t) => { let i = Math.min(rises.length - 1, Math.max(0, Math.floor((t - rises[0]) / DAY) + 1)); while (i > 0 && rises[i] > t) i--; return i; };
    const tr = {}, tiRise = (i) => { if (!(i in tr)) { const d = new Date(rises[i]); tr[i] = Math.floor(norm(trop(AS.Body.Moon, d) - trop(AS.Body.Sun, d)) / 12); } return tr[i]; };
    function at(t) {
      const d = new Date(t), ay = lahiri(d), mt = trop(AS.Body.Moon, d), st = trop(AS.Body.Sun, d), m = norm(mt - ay), s = norm(st - ay), e = norm(mt - st), i = riseIdx(t);
      const x = { pada: Math.floor(m / (360 / 108)), ti: Math.floor(e / 12), i };
      x.nak = x.pada >> 2;
      const kar = Math.floor(e / 6), sr = Math.floor(s / 30), dow = new Date(rises[i] + IST).getUTCDay();
      let ma = null; if (R.notMasa != null || R.chaturmas) for (const n of nm) if (n.t <= t) ma = n.m;
      x.ok = nakSet.has(x.nak) && !GANDANTA.has(x.pada) && x.ti !== 29 && R.tithi(x.ti) && R.vara.includes(dow) && !(R.notMasa != null && ma === R.notMasa) &&
        !(R.kharmas && (sr === 8 || sr === 11)) && !(R.chaturmas && ((ma === 3 && x.ti >= 10) || ma === 4 || ma === 5 || ma === 6 || (ma === 7 && (x.ti < 11 || (x.ti === 11 && tiRise(i) === 10))))) &&
        !(R.asta && astaOf(t)) && !(kar > 0 && kar < 57 && (kar - 1) % 7 === 6) && !BAD_YOGA.has(Math.floor(norm(s + m) / (360 / 27)));
      return x;
    }
    const edge = (a, b, want) => { while (b - a > MIN) { const c = Math.round((a + b) / 2 / MIN) * MIN; if (c <= a || c >= b) break; if (at(c).ok === want) b = c; else a = c; } return b; };
    const days = new Map(); let cur = null, prev = null, pt = 0;
    const flush = (e) => { if (cur) { cur.e = e; if (cur.e - cur.s >= 30 * MIN) { if (!days.has(cur.i)) days.set(cur.i, { rise: rises[cur.i], set: sets[cur.i], next: rises[cur.i + 1], segs: [] }); days.get(cur.i).segs.push({ s: cur.s, e: cur.e, nak: cur.nak, ti: cur.ti }); } cur = null; } };
    const step = 10 * MIN, t0 = Math.ceil(from / step) * step;
    for (let t = t0; t <= to; t += step) {
      const x = at(t);
      if (cur && x.i !== cur.i) flush(rises[x.i]);
      if (x.ok) {
        if (!cur) { let s = t; if (prev && !prev.ok) s = edge(pt, t, true); if (prev && prev.i !== x.i) s = at(rises[x.i] + MIN).ok ? rises[x.i] : Math.max(s, rises[x.i]); cur = { s, i: x.i, nak: [], ti: [] }; }
        if (!cur.nak.includes(x.nak)) cur.nak.push(x.nak); if (!cur.ti.includes(x.ti)) cur.ti.push(x.ti);
      } else if (cur) flush(edge(pt, t, false));
      prev = x; pt = t;
    }
    flush(to);
    return [...days.values()].sort((a, b) => a.rise - b.rise);
  }
  const RAHU = [8, 2, 7, 5, 6, 4, 3];
  const taraOf = (day, birth) => ((day - birth + 27) % 27) % 9 + 1;          // both 1–27
  const chandraOf = (sign, birth) => ((sign - birth + 12) % 12) + 1;
  const TARA_BAD = [3, 5, 7], CH_BAD = [4, 8, 12], TARA_BEST = [2, 4, 6, 8, 9], CH_BEST = [1, 3, 6, 7, 10, 11];
  function personal(kind, days, people, loc) {
    const R = RULE[kind], AS = A(), out = [], moonS = (t) => { const d = new Date(t); return norm(trop(AS.Body.Moon, d) - lahiri(d)); };
    days.forEach((d) => {
      const dow = new Date(d.rise + IST).getUTCDay(), part = (d.set - d.rise) / 8, rk = [d.rise + part * (RAHU[dow] - 1), d.rise + part * RAHU[dow]], slots = [];
      d.segs.forEach((g) => {
        // daytime and early evening only (sunrise … 9 pm), in 10-minute steps, grouped by lagna
        const a = Math.max(g.s, d.rise), b = Math.min(g.e, R.day ? d.set : Math.max(d.set, d.rise + 15 * 36e5)); let cur = null;   // R.day (mundan, namkaran): before sunset only
        for (let t = Math.ceil(a / (10 * MIN)) * 10 * MIN; t < b; t += 10 * MIN) {
          const lg = lagnaAt(t, loc), m = moonS(t), nk = Math.floor(m / (40 / 3)) + 1, sg = Math.floor(m / 30) + 1;
          const good = !(t + 10 * MIN > rk[0] && t < rk[1]);
          const P = people.map((p) => ({ tara: taraOf(nk, p.nak), ch: chandraOf(sg, p.sign), l8: chandraOf(lg, p.sign) === 8 || (p.lagna && chandraOf(lg, p.lagna) === 8) }));
          const ok = good && P.every((x) => !TARA_BAD.includes(x.tara) && !CH_BAD.includes(x.ch) && !x.l8);
          const key = ok ? lg + "|" + nk + "|" + sg : "";
          if (cur && cur.key === key && ok) cur.e = t + 10 * MIN;
          else { if (cur) slots.push(cur); cur = ok ? { key, s: t, e: t + 10 * MIN, lagna: lg, nak: nk, sign: sg, P } : null; }
        }
        if (cur) slots.push(cur);
      });
      const S = slots.filter((s) => s.e - s.s >= 30 * MIN).map((s) => {
        s.e = Math.min(s.e, d.segs.reduce((m, g) => (s.s >= g.s && s.s < g.e ? g.e : m), s.e));
        s.score = (R.lagna.includes(s.lagna) ? 3 : R.lagna2.includes(s.lagna) ? 1.5 : 0) + s.P.reduce((n, x) => n + (TARA_BEST.includes(x.tara) ? 1.5 : 0) + (CH_BEST.includes(x.ch) ? 1.5 : 0.5), 0) / s.P.length + (s.s < d.set ? 1 : 0);
        s.lg = R.lagna.includes(s.lagna) ? 2 : R.lagna2.includes(s.lagna) ? 1 : 0;
        return s;
      }).sort((x, y) => y.score - x.score);
      if (S.length) out.push({ rise: d.rise, set: d.set, rahu: rk, nak: [...new Set(d.segs.flatMap((g) => g.nak))], ti: [...new Set(d.segs.flatMap((g) => g.ti))], slots: S, score: S[0].score });
    });
    return out;
  }
  root.JTMuhurat = { RULE, scan, personal, lagnaAt, taraOf, chandraOf, IST };
})(typeof window !== "undefined" ? window : globalThis);
