/* Jyotish Tark — one look for every downloadable report (Dec 2026).
   JTDesign.apply(html, skin, family) takes the finished report document, swaps its cover for the skin's cover
   (name, birth details and report number are read from the old cover) and restyles the inside pages to match.
     skin   "maroon"  premium: Sampurna, KP, Love, Vivah      (maroon + gold, rashi wheel)
            "ivory"   free kundali, every ₹99 report, Varshphal and the smaller products (ivory + ink + saffron)
            "night"   numerology and mobile number            (midnight blue + gold, nine planets around the Lo Shu grid)
     family "S" sampurna-report · "K" kp/vivah · "F" free-report · "N" numerology · "P" .pg documents (varshphal, jt-store)
   If anything goes wrong the original document is returned, so a paid report always opens. */
window.JTDesign = (function () {
  "use strict";
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const RASHI = { hi: ["मेष", "वृषभ", "मिथुन", "कर्क", "सिंह", "कन्या", "तुला", "वृश्चिक", "धनु", "मकर", "कुंभ", "मीन"], en: ["Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo", "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces"] };
  const NAV = { hi: ["सूर्य", "चंद्र", "गुरु", "राहु", "बुध", "शुक्र", "केतु", "शनि", "मंगल"], en: ["Sun", "Moon", "Jupiter", "Rahu", "Mercury", "Venus", "Ketu", "Saturn", "Mars"] };
  const FONTS = '<link href="https://fonts.googleapis.com/css2?family=Rozha+One&family=Noto+Serif+Devanagari:wght@400;600;700&family=Cormorant+Garamond:wght@500;600&family=Mukta:wght@400;600;700&display=swap" rel="stylesheet">';
  const f1 = (n) => n.toFixed(2);
  const pol = (cx, cy, r, deg) => { const a = (deg - 90) * Math.PI / 180; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; };
  // text that stands along the ring; the lower half is turned so it never reads upside down
  const ringText = (cx, cy, r, deg, t, attr) => { const [x, y] = pol(cx, cy, r, deg), d = ((deg % 360) + 360) % 360, rot = d > 90 && d < 270 ? d - 180 : d; return `<text x="${f1(x)}" y="${f1(y)}" transform="rotate(${f1(rot)} ${f1(x)} ${f1(y)})" text-anchor="middle" dominant-baseline="central" ${attr}>${esc(t)}</text>`; };

  // ---------- drawings ----------
  function wheel(lang) {
    const G = "#C29A48", L = "#EFD692"; let g = "";
    [[195, .6, .55], [187, 1.6, 1], [171.5, .7, 1], [140, 1.5, 1], [108, .5, .75]].forEach(([r, w, o]) => { g += `<circle cx="200" cy="200" r="${r}" fill="none" stroke="${G}" stroke-width="${w}" opacity="${o}"/>`; });
    for (let i = 0; i < 12; i++) { const a = pol(200, 200, 140, i * 30), b = pol(200, 200, i % 3 ? 187 : 183, i * 30); g += `<path d="M${f1(a[0])} ${f1(a[1])}L${f1(b[0])} ${f1(b[1])}" stroke="${G}" stroke-width="1.1"/>`; }
    for (let i = 0; i < 120; i++) { if (i % 10 === 0) continue; const a = pol(200, 200, 171.5, i * 3), b = pol(200, 200, 177, i * 3); g += `<path d="M${f1(a[0])} ${f1(a[1])}L${f1(b[0])} ${f1(b[1])}" stroke="${G}" stroke-width=".7"/>`; }
    RASHI[lang].forEach((s, i) => { g += ringText(200, 200, 155.5, i * 30 + 15, s, `font-size="${lang === "hi" ? 15 : 11}" fill="${L}" font-family="'Noto Serif Devanagari','Tiro Devanagari Hindi',serif"`); });
    for (let i = 0; i < 9; i++) { const p = pol(200, 200, 124, i * 40); g += `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="3.7" fill="${L}"/>`; }
    for (let i = 0; i < 27; i++) g += `<path d="M200 95.5C210 110 212.5 128 202 145H198C187.5 128 190 110 200 95.5Z" transform="rotate(${f1(i * 360 / 27)} 200 200)" fill="#B9853A" fill-opacity=".2" stroke="${G}" stroke-width=".7"/>`;
    return `<svg class="jd-w" viewBox="0 0 400 400" aria-hidden="true"><defs><radialGradient id="jdg"><stop offset="0" stop-color="#F6E1A0"/><stop offset=".6" stop-color="#DDB85F"/><stop offset="1" stop-color="#AF8634"/></radialGradient></defs>${g}<circle cx="200" cy="200" r="50" fill="url(#jdg)" stroke="#FFF6DC" stroke-width="1"/><text x="200" y="220" text-anchor="middle" font-size="56" fill="#4A1218" font-family="'Rozha One','Tiro Devanagari Hindi',serif">ॐ</text></svg>`;
  }
  function paleWheel(lang) {
    const K = "#D9D3C6"; let g = "";
    [200, 163, 128, 70, 45].forEach((r) => { g += `<circle cx="200" cy="200" r="${r}" fill="none" stroke="${K}" stroke-width="1.1"/>`; });
    for (let i = 0; i < 12; i++) { const a = pol(200, 200, 70, i * 30), b = pol(200, 200, 200, i * 30); g += `<path d="M${f1(a[0])} ${f1(a[1])}L${f1(b[0])} ${f1(b[1])}" stroke="${K}" stroke-width="1"/>`; }
    for (let i = 0; i < 36; i++) { const p = pol(200, 200, 181, i * 10 + 5); g += i % 3 === 1 ? `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="5.5" fill="${K}"/>` : ""; const a = pol(200, 200, 163, i * 10 + 5), b = pol(200, 200, 169, i * 10 + 5); g += `<path d="M${f1(a[0])} ${f1(a[1])}L${f1(b[0])} ${f1(b[1])}" stroke="${K}" stroke-width="1"/>`; }
    RASHI[lang].forEach((s, i) => { g += ringText(200, 200, 145, i * 30 + 15, s, `font-size="${lang === "hi" ? 18 : 12}" fill="${i === 8 ? "#D9A184" : "#BFB8A8"}" font-family="'Noto Serif Devanagari','Tiro Devanagari Hindi',serif"`); });
    return `<svg class="jd-w" viewBox="0 0 400 400" aria-hidden="true">${g}<circle cx="200" cy="200" r="19" fill="${K}"/></svg>`;
  }
  function orbit(lang, mul) {
    const G = "#C9A55C", L = "#F0D48C"; let g = `<circle cx="200" cy="200" r="190" fill="none" stroke="${G}" stroke-width="1.2"/><circle cx="200" cy="200" r="154" fill="none" stroke="${G}" stroke-width=".9" stroke-dasharray="1.5 4"/><circle cx="200" cy="200" r="112" fill="#0C1636" fill-opacity=".72" stroke="${G}" stroke-width="1"/>`;
    for (let n = 1; n <= 9; n++) {
      const d = (n - 1) * 40, p = pol(200, 200, 154, d), on = n === mul;
      g += `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="19.5" fill="${on ? L : "#0D1738"}" stroke="${L}" stroke-width="1"/><text x="${f1(p[0])}" y="${f1(p[1] + 7.5)}" text-anchor="middle" font-size="23" fill="${on ? "#0D1738" : "#FBEFCB"}" font-family="'Cormorant Garamond',serif" font-weight="600">${n}</text>`;
      g += ringText(200, 200, 181.5, d, NAV[lang][n - 1], `font-size="${lang === "hi" ? 10.5 : 9.5}" fill="${L}" font-family="'Noto Serif Devanagari','Tiro Devanagari Hindi',serif"`);
    }
    // the Lo Shu grid sits in the middle; the person's birth number is filled in gold
    const X = 134, C = 44;
    [4, 9, 2, 3, 5, 7, 8, 1, 6].forEach((n, i) => { const x = X + (i % 3) * C, y = X + Math.floor(i / 3) * C, on = n === mul;
      g += `<rect x="${x}" y="${y}" width="${C}" height="${C}" fill="${on ? L : "#101C44"}" stroke="${G}" stroke-width="1"/><text x="${x + C / 2}" y="${y + C / 2 + 11}" text-anchor="middle" font-size="32" fill="${on ? "#0D1738" : "#F7E3A9"}" font-family="'Rozha One','Cormorant Garamond',serif">${n}</text>`; });
    g += `<rect x="${X - 3.5}" y="${X - 3.5}" width="${C * 3 + 7}" height="${C * 3 + 7}" fill="none" stroke="${L}" stroke-width="1"/>`;
    return `<svg class="jd-w" viewBox="0 0 400 400" aria-hidden="true">${g}</svg>`;
  }
  function stars() { // fixed sky; kept to the edges so no star falls on the words
    let s = 7, g = ""; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 190; i++) { const x = rnd() * 210, y = rnd() * 297, r = .15 + Math.pow(rnd(), 3) * .75, o = .35 + rnd() * .6; if (y > 176 && x > 32 && x < 178) continue; if (Math.hypot(x - 105, y - 100) < 70) continue; if (y < 26 && x > 70 && x < 140) continue; g += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="#fff" opacity="${f1(o)}"/>`; }
    return `<svg class="jd-st" viewBox="0 0 210 297" aria-hidden="true">${g}</svg>`;
  }
  const corner = (c) => `<svg class="jd-c jc-${c}" viewBox="0 0 60 60" aria-hidden="true"><path d="M4 56C4 22 22 4 56 4" fill="none" stroke="#C29A48" stroke-width="2"/><path d="M12 10L27 25M12 25L25 11" stroke="#C29A48" stroke-width="1.1"/><circle cx="27" cy="25" r="4" fill="#C29A48"/></svg>`;

  // ---------- read the old cover ----------
  function read(frag) {
    const el = new DOMParser().parseFromString(frag, "text/html").body, T = (n) => (n ? n.textContent.replace(/\s+/g, " ").trim() : ""), q = (s) => T(el.querySelector(s)), cells = [];
    const own = (n) => [...n.childNodes].filter((x) => x.nodeType === 3).map((x) => x.nodeValue).join("").replace(/\s+/g, " ").trim();
    el.querySelectorAll(".cgrid>div").forEach((d) => cells.push([T(d.querySelector("small")), T(d.querySelector("b")), T(d.querySelector("span"))]));
    el.querySelectorAll("table.cvd td").forEach((d) => cells.push([own(d), T(d.querySelector("b"))]));
    el.querySelectorAll("table.kv tr").forEach((r) => { const td = r.querySelector("td"); if (cells.length < 3) td.querySelectorAll("small").forEach((x) => x.remove()); cells.push([T(r.querySelector("th")), T(td)]); });
    for (let i = cells.length - 1; i >= 0; i--) { const a = cells[i][0].split(" · "), b = cells[i][1].split(" · "); if (a.length === 3 && b.length === 3) cells.splice(i, 1, [a[0], b[0]], [a[1], b[1]], [a[2], b[2]]); }
    let meta = [...el.querySelectorAll(".meta")].map(T).filter(Boolean);
    const born = (meta[0] || "").match(/^(जन्म|Born): ([\d-]+), ([\d:]+)(?: · (.+))?$/);
    if (born && !cells.length) {
      const h = born[1] === "जन्म", rest = meta.slice(1).join(" · ").split(" · ").map((x) => x.split(": "));
      cells.push([h ? "जन्म तिथि" : "Date of birth", born[2]], [h ? "जन्म समय" : "Time of birth", born[3]], [h ? "जन्म स्थान" : "Place of birth", born[4] || "—"]);
      if (rest.length === 3 && rest.every((x) => x.length === 2)) { rest.forEach((x) => cells.push(x)); meta = []; } else meta = meta.slice(1);
    }
    const trio = [...el.querySelectorAll(".trio>div")].map((d) => [T(d.querySelector("span")), T(d.querySelector("b"))]);
    const foot = el.querySelector(".cfoot,.cft,.ft"); if (foot) foot.querySelectorAll("br").forEach((b) => b.replaceWith(" · "));
    return { title: q("h1") || q(".ctitle"), sub: q(".csub") || q(".sub"), name: q(".plaque b") || q(".cname") || q(".nm"), alt: q(".plaque em") || q(".cakshar"), big: q(".yr") || q(".big"), dob: q(".dob"),
      nums: [...el.querySelectorAll(".nums .nb")].map(T).join(""), tot: q(".phone .tot"), meta, charts: [...el.querySelectorAll(".cvc2 .cvc")].map((x) => x.innerHTML), brand: el.querySelector(".cvt") ? q(".cvt b") : "", cells, trio, foot: T(foot).replace(/( · )+/g, " · ") };
  }
  const latin = (s) => !/[ऀ-ॿ]/.test(s);
  const nameTag = (s) => (s ? `<p class="jd-nm${latin(s) ? " jd-lt" : ""}${s.length > 26 ? " jd-s" : ""}">${esc(s)}</p>` : "");
  const grid = (cells, n) => `<div class="jd-g" style="grid-template-columns:repeat(${n},1fr)">${cells.map((c) => `<div><small>${esc(c[0])}</small><b>${esc(c[1])}</b>${c[2] ? `<em>${esc(c[2])}</em>` : ""}</div>`).join("")}</div>`;
  const words = (t, big) => { const w = t.split(" "); if (big) return `${w.map(esc).join(w.length < 3 ? "<br>" : " ")}<br><span class="yr">${esc(big)}</span>`; if (w.length < 2) return esc(t); if (w.length === 2) return w.map(esc).join("<br>"); let a = "", b = w.slice(); while (b.length > 1 && (a + " " + b[0]).trim().length <= Math.max(9, t.length / 2 + 1)) a = (a + " " + b.shift()).trim(); return a ? `${esc(a)}<br>${esc(b.join(" "))}` : esc(t); };

  // ---------- covers ----------
  function cover(skin, D, lang) {
    const hi = lang === "hi", L = (h, e) => (hi ? h : e), brand = D.brand || L("ज्योतिष तर्क", "Jyotish Tark"), ganesh = `<p class="jd-gan">॥ श्री गणेशाय नमः ॥</p>`;
    if (skin === "maroon") {
      const pair = D.charts.length === 2, ck = D.cells.slice(0, 6), extra = D.brand && !/^(ज्योतिष तर्क|Jyotish Tark)$/.test(D.brand) ? `<p class="jd-br">${esc(D.brand)}</p>` : "";
      return `<section class="jdc jdA${pair ? " jd-two" : ""}"><i class="fr"></i><i class="fr2"></i>${["tl", "tr", "bl", "br"].map(corner).join("")}<div class="jd-in">${ganesh}${extra}${pair ? `<div class="jd-pair">${D.charts.map((c) => `<div>${c}</div>`).join("")}</div>` : wheel(lang)}
        <h1>${esc(D.title)}</h1><p class="jd-sub">${esc(D.sub)}</p><p class="jd-orn">✦ &nbsp;❖&nbsp; ✦</p>${nameTag(D.name)}${D.alt ? `<p class="jd-alt">${esc(D.alt)}</p>` : ""}${grid(ck, ck.length % 3 === 0 ? 3 : 2)}<p class="jd-ft">${esc(D.foot)}</p></div></section>`;
    }
    if (skin === "night") {
      const mul = parseInt((D.cells[0] || [])[1], 10) || 0, ph = D.nums ? D.nums.slice(0, 5) + " " + D.nums.slice(5) : "";
      return `<section class="jdc jdC">${stars()}<div class="jd-in">${ganesh}${orbit(lang, mul)}<h1>${esc(D.title)}</h1><p class="jd-sub">${ph ? `<b class="jd-ph">${esc(ph)}</b><span>${esc(D.tot)}</span>` : L("नौ अंक · नौ ग्रह · आपकी दिशा", "Nine numbers · nine planets · your direction")}</p>${nameTag(D.name)}<i class="jd-ln"></i><p class="jd-dob">${esc(D.dob)}</p>${grid(D.cells, D.cells.length)}<p class="jd-ft">${esc(D.foot)}</p></div></section>`;
    }
    // ivory
    let cells = D.cells, sub = D.sub, foot = D.foot, meta = D.meta;
    if (D.trio.length) { cells = D.cells.slice(0, 3).concat(D.trio); const id = D.cells[D.cells.length - 1]; foot = id ? `${id[0]}: ${id[1]}` : ""; }
    cells = cells.map((c) => [c[0], c[1]]);
    const cols = cells.length === 4 ? 2 : Math.min(3, cells.length || 1), t = D.title, len = Math.max.apply(null, t.split(" ").map((w) => w.length));
    return `<section class="jdc jdB">${paleWheel(lang)}<div class="jd-in"><div class="jd-top"><span>${esc(brand)}</span><span>${L("वैदिक ज्योतिष", "Vedic astrology")}</span><span>jyotishtark.in</span></div>
      <h1${t.length > 17 || len > 9 ? ' class="lg"' : ""}>${words(t, D.big)}</h1><i class="jd-ln"></i>${nameTag(D.name)}${D.alt ? `<p class="jd-alt">${esc(D.alt)}</p>` : ""}${sub ? `<p class="jd-sub">${esc(sub)}</p>` : ""}${meta.map((m) => `<p class="jd-mt">${esc(m)}</p>`).join("")}
      <div class="jd-bot">${cells.length ? grid(cells, cols) : ""}<div class="jd-sg"><b>${esc(brand)}</b><span>${esc(foot)}</span></div></div></div></section>`;
  }

  const NOBOX = "@top-left{content:none;border:0}@top-center{content:none;border:0}@top-right{content:none;border:0}@bottom-left{content:none}@bottom-center{content:none}@bottom-right{content:none}";
  const COVER = `@page:first{margin:0;${NOBOX}}@page jdcover{margin:0;${NOBOX}}
.jdc{page:jdcover;position:relative;width:210mm;height:297mm;overflow:hidden;break-after:page;page-break-after:always;box-sizing:border-box;margin:0 auto;-webkit-print-color-adjust:exact;print-color-adjust:exact;font-family:'Noto Serif Devanagari','Tiro Devanagari Hindi',Mukta,serif;line-height:1.5}
.jdc *{box-sizing:border-box}.jdc p{margin:0;text-align:inherit}.jdc i{display:block}.jd-w{display:block;height:auto;overflow:visible}.jd-nm.jd-lt{font-family:'Cormorant Garamond','Noto Serif Devanagari',serif}
.jdA{background:radial-gradient(circle at 50% 36%,#55191F 0%,#3A0F17 45%,#1E0710 100%);color:#F3DDA0;text-align:center}
.jdA .fr{position:absolute;inset:9mm;border:.35mm solid #A9843C}.jdA .fr2{position:absolute;inset:11.4mm;border:.2mm solid #A9843C}
.jd-c{position:absolute;width:13mm;height:13mm}.jd-c.jc-tl{left:6.6mm;top:6.6mm}.jd-c.jc-tr{right:6.6mm;top:6.6mm;transform:scaleX(-1)}.jd-c.jc-bl{left:6.6mm;bottom:6.6mm;transform:scaleY(-1)}.jd-c.jc-br{right:6.6mm;bottom:6.6mm;transform:scale(-1,-1)}
.jdA .jd-in{position:absolute;inset:18mm 22mm 15mm;display:flex;flex-direction:column;align-items:center}
.jdA .jd-gan{font-size:13pt;letter-spacing:.04em;color:#E9C878}.jdA .jd-w{width:127mm;margin:7mm 0 6mm}
.jdA h1{margin:0;font-family:'Rozha One','Tiro Devanagari Hindi',serif;font-weight:400;font-size:38pt;line-height:1.25;color:#F0D48A;border:0;padding:0}
.jdA .jd-sub{margin-top:1mm;font-size:10.8pt;line-height:1.55;color:#E3CB93;max-width:150mm}.jdA .jd-orn{margin:2.2mm 0 1.6mm;color:#C29A48;font-size:11pt}
.jdA .jd-nm{font-size:22pt;line-height:1.3;color:#FFF4D8}.jdA .jd-nm.jd-lt{font-size:27pt;font-weight:600;line-height:1.15}.jdA .jd-nm.jd-s{font-size:18pt}.jdA .jd-alt{font-size:10.5pt;color:#E3CB93}
.jdA .jd-g{display:grid;gap:2.6mm 3mm;width:150mm;margin-top:4.5mm;padding:4mm 5mm;border:.3mm solid #A9843C;background:rgba(18,3,8,.45)}
.jdc .jd-g small{display:block;font-size:8.6pt;line-height:1.35;opacity:.82}.jdc .jd-g b{display:block;font-size:11.4pt;line-height:1.4;font-weight:600;overflow-wrap:anywhere}.jdc .jd-g em{display:block;font-style:normal;font-size:8.8pt;line-height:1.35}
.jdA .jd-g small{color:#D9BA74}.jdA .jd-g b{color:#FFF1CC}.jdA .jd-ft{margin-top:auto;font-size:8.8pt;line-height:1.5;color:#CDAE6B}.jdA .jd-br{margin-top:2mm;font-family:'Rozha One',serif;font-size:21pt;line-height:1.3;color:#FFF1CC}
.jdA.jd-two .jd-in{justify-content:flex-start}.jd-pair{display:grid;grid-template-columns:1fr 1fr;gap:6mm;width:162mm;margin:20mm 0 16mm}.jd-pair>div{background:#FFFBF2;border:.4mm solid #C29A48;padding:3mm;color:#4A1218}.jd-pair svg{width:100%;height:auto;display:block}.jd-pair p{margin-top:1.5mm!important;font-size:12pt;font-weight:600;text-align:center!important;color:#4A1218}
.jdB{background:#F7F3EC;color:#17130E}.jdB .jd-w{position:absolute;width:172mm;left:107mm;top:31mm}
.jdB .jd-in{position:absolute;inset:16mm 20mm 17mm;display:flex;flex-direction:column}.jdB .jd-top{display:flex;justify-content:space-between;gap:4mm;font-size:9.5pt;color:#6A6255;padding-bottom:3mm;border-bottom:.35mm solid #17130E}
.jdB h1{margin:29mm 0 0;max-width:150mm;font-family:'Noto Serif Devanagari','Tiro Devanagari Hindi',serif;font-weight:700;font-size:46pt;line-height:1.36;color:#17130E;border:0;padding:0}.jdB h1.lg{font-size:36pt;margin-top:36mm}.jdB h1 .yr{color:#BF4D1B;font-family:'Cormorant Garamond','Noto Serif Devanagari',serif;font-weight:600;font-size:1.35em;line-height:1}
.jdc .jd-ln{height:.7mm;width:23mm;background:#BF4D1B;margin:11mm 0 8mm}.jdB .jd-nm{font-size:23pt;line-height:1.35}.jdB .jd-nm.jd-lt{font-size:30pt;font-weight:500;line-height:1.15}.jdB .jd-nm.jd-s{font-size:20pt}
.jdB .jd-alt,.jdB .jd-mt{margin-top:1.5mm;font-size:11pt;color:#4C463C;max-width:84mm}.jdB .jd-sub{margin-top:2.5mm;font-size:10.8pt;line-height:1.65;color:#4C463C;max-width:84mm}
.jd-bot{margin-top:auto}.jdB .jd-g{display:grid;border-top:.35mm solid #17130E;border-bottom:.35mm solid #17130E;background:#F7F3EC}.jdB .jd-g>div{padding:3mm 3.5mm 3.2mm;border-left:.2mm solid #CFC8BA}.jdB .jd-g small{color:#6A6255}.jdB .jd-g b{font-size:11.6pt}
.jd-sg{display:flex;justify-content:space-between;align-items:flex-end;gap:8mm;margin-top:9mm}.jd-sg b{font-size:15pt;font-weight:700;white-space:nowrap}.jd-sg span{font-size:8.8pt;line-height:1.5;color:#6A6255;text-align:right}
.jdC{background:radial-gradient(circle at 50% 34%,#1D2C66 0%,#111B45 48%,#070C22 100%);color:#EAF0FF;text-align:center}.jd-st{position:absolute;inset:0;width:100%;height:100%}
.jdC .jd-in{position:absolute;inset:16mm 20mm 13mm;display:flex;flex-direction:column;align-items:center}.jdC .jd-gan{font-size:11.5pt;color:#E3C274}.jdC .jd-w{width:136mm;margin:7mm 0 8mm}
.jdC h1{margin:0;font-family:'Noto Serif Devanagari','Tiro Devanagari Hindi',serif;font-weight:700;font-size:27pt;line-height:1.35;color:#FFF6DC;border:0;padding:0}.jdC .jd-sub{margin-top:1mm;font-size:10.5pt;color:#E3C274}.jdC .jd-sub .jd-ph{display:block;font-family:'Cormorant Garamond',serif;font-size:25pt;line-height:1.2;letter-spacing:.06em;color:#fff}.jdC .jd-sub span{font-size:11pt}
.jdC .jd-nm{margin-top:4mm;font-size:21pt;line-height:1.35;color:#fff}.jdC .jd-nm.jd-lt{font-size:28pt;font-weight:500;line-height:1.15}.jdC .jd-nm.jd-s{font-size:19pt}.jdc.jdC .jd-ln{width:82mm;height:.4mm;margin:2.5mm 0;background:linear-gradient(90deg,transparent,#D9B566,transparent)}.jdC .jd-dob{font-size:11pt;color:#D5DEF7}
.jdC .jd-g{display:grid;width:100%;margin-top:4mm}.jdC .jd-g>div{padding:0 2mm;border-left:.2mm solid rgba(227,194,116,.45)}.jdC .jd-g>div:first-child,.jdB .jd-g>div:nth-child(3n+1){border-left:0}.jdC .jd-g small{color:#E3C274}.jdC .jd-g b{font-family:'Cormorant Garamond','Noto Serif Devanagari',serif;font-size:23pt;line-height:1.1;color:#fff}.jdC .jd-g em{color:#D5DEF7}.jdC .jd-ft{margin-top:auto;font-size:8.8pt;line-height:1.5;color:#B9C6EA}
@media screen{.page-wrap>.jdc{margin:0 -14mm}}`;

  // ---------- inside pages ----------
  const SERIF = "'Noto Serif Devanagari','Tiro Devanagari Hindi',serif", ROZ = "'Rozha One','Tiro Devanagari Hindi',serif";
  const paper = (bg) => `@page{background:${bg}}html{background:${bg}}@media print{html,body{background:${bg}!important}}`;
  const boxes = (c1, c2, line) => `@page{@top-left{font:600 9pt ${SERIF};color:${c1};border-bottom-color:${line};margin-bottom:3.5mm}@top-center{border-bottom-color:${line};margin-bottom:3.5mm}@top-right{color:${c2};border-bottom-color:${line};margin-bottom:3.5mm}@bottom-center{color:${c1}}@bottom-right{color:${c2}}@bottom-left{color:${c2}}}@page:first{${NOBOX}}`;
  const INNER = {
    "maroon-S": boxes("#6E1A20", "#7A6A55", "#B58B35") + `
h1,h2,h3{color:#6E1A20;line-height:1.5}h3{border-bottom:0;padding-bottom:0;font-size:14pt}
.toc h2,.chh h2{font-family:${ROZ}}.toc h2{text-align:left;font-size:24pt;border-bottom:.5mm solid #B58B35}.toc ol{max-width:none;columns:2;column-gap:10mm}.toc li{break-inside:avoid;padding:2.6mm 0;font-size:10.8pt;align-items:flex-start}.toc li::before{width:17mm;color:#A87B26;padding-top:.3mm}.howto{max-width:none}
.chh{background:none;color:#2B1810;border-radius:0;padding:0 0 2.6mm;border-bottom:.5mm solid #B58B35;margin-bottom:5mm}.chh .chn{color:#A87B26;letter-spacing:.1em}.chh h2{color:#6E1A20;font-size:22pt}.chh .chs{color:#6B5444}
.howto,.cont{border-left:0;border-top:.5mm solid #B58B35;border-radius:0}.cont{font-family:${ROZ}}
th,td{border-left:0;border-right:0}thead th,.grid th{background:#3A0F17;color:#F3DDA0}.kv th{background:none}.pl,.hs,.yg,.ad,.yr{border-radius:0;border-width:0 0 0 .9mm;background:#FCF8EF}`,
    "maroon-K": boxes("#6E1A20", "#7A6A55", "#B58B35") + `
h2{font-family:${ROZ};color:#6E1A20;font-size:21pt;border-left:0;padding:0 0 1.6mm;border-bottom:.5mm solid #B58B35;margin-bottom:3.4mm;line-height:1.35}h3{color:#6E1A20;line-height:1.4;margin:5mm 0 1.6mm}
.chn span{background:none;color:#A87B26;padding:0;font-size:9.5pt;letter-spacing:.1em}.chn i{color:#7A6A55}
.tocg li{border-bottom:1px dotted #CDB27A;padding:2.4mm 0}.tocg li span{background:none;color:#A87B26;border-radius:0;width:7mm;justify-content:flex-start;font-size:11pt}
table.t{border:0;border-bottom:1px solid #B58B35}table.t th{background:#3A0F17;color:#F3DDA0;border-bottom:0}.nb{border-width:.5mm 0 0;border-color:#B58B35;background:#FCF8EF}.nb.red{border-top-color:#6E1A20}.sum{border-width:0 0 0 1.2mm;background:#FBF2E3}
table.kv2{border-left:0;border-right:0}table.kv2 td:nth-child(odd){background:none}`,
    "ivory-S": paper("#F7F3EC") + boxes("#17130E", "#6A6255", "#17130E") + `
html,body{color:#17130E;font-family:${SERIF};font-size:10pt;line-height:1.68}.page-wrap{background:#F7F3EC!important}
h1,h2,h3{font-family:${SERIF};font-weight:700;color:#17130E;line-height:1.6}h3{border-bottom:0;padding:0;font-size:12pt;break-inside:avoid}h3::before,.src h4::before{content:"";display:inline-block;width:8mm;height:.5mm;background:#BF4D1B;vertical-align:middle;margin-right:3mm}
.toc h2{text-align:left;font-size:21pt;border-bottom:.35mm solid #17130E}.toc ol{max-width:none}.toc li{border-bottom:.2mm solid #D8D1C3;font-size:11pt;padding:2.2mm 0}.toc li::before{color:#BF4D1B}.howto{max-width:none;background:#FFFDF8;border:.25mm solid #D8D1C3;border-radius:1.5mm}
.chh{background:none;color:#17130E;border-radius:0;padding:0 0 3mm;border-bottom:.25mm solid #CFC8BA;margin-bottom:5mm}.chh .chn{color:#BF4D1B;letter-spacing:0}.chh h2{color:#17130E;font-size:18pt}.chh .chs{color:#6A6255}
.cont{border-left:0;background:none;padding:0 0 2mm;border-bottom:.25mm solid #CFC8BA;font-family:${SERIF};font-weight:700;color:#17130E}.cont span{color:#BF4D1B}
h4,.src h3,.src h4,.src h5{font-family:${SERIF};color:#17130E}table{font-size:9.2pt}th,td{border-width:0 0 .2mm;border-color:#D8D1C3;padding:1.9mm 2mm}thead th,.grid th{background:none;color:#BF4D1B;border-bottom:.35mm solid #17130E}.grid tbody th{border-bottom:.2mm solid #D8D1C3;color:#17130E}.kv th{background:none;color:#6A6255;font-weight:400}tr.now td{background:#F6E3D8}.big{color:#BF4D1B}
.pl,.hs,.yg,.ad,.yr,.bx,.pbox{background:#FFFDF8;border:.25mm solid #DDD6C9;border-radius:1.5mm}.bx .bx{background:#fff}.pl,.hs,.yg,.ad,.yr{border-left:.9mm solid #BF4D1B}.pl.good,.yr.good,.ad.good{border-left-color:#2F7D4F}.intro{background:none;padding:0;color:#4C463C}.hs .sub{color:#BF4D1B}.bar i{background:#BF4D1B}.bar{background:#E4DDD0}
.rname,.note-box{background:#FFFDF8;border:.25mm solid #DDD6C9}.rname b{color:#17130E;font-family:${SERIF}}.rname small{color:#BF4D1B}.chart{background:#FFFDF8;border:.25mm solid #DDD6C9;padding:1.5mm;border-radius:1.5mm}.muted,.note,.cap,.sign p{color:#6A6255}`,
    "ivory-F": paper("#F7F3EC") + `
body{background:#DAD5CA;color:#17130E;font-family:${SERIF}}.page{background:#F7F3EC;padding:12mm 16mm 8mm}.frame{display:none}
.ph{border-bottom:.35mm solid #17130E;color:#6A6255;padding-bottom:2mm;margin-bottom:4mm}.ph .brand{font-family:${SERIF};font-weight:700;color:#17130E}.phr{color:#6A6255;font-weight:400}.pt{font-family:${SERIF};font-weight:700;color:#17130E;font-size:18pt}.ps{color:#6A6255;border-bottom:.25mm solid #CFC8BA;padding-bottom:2.4mm;margin-bottom:3mm}
.pf{border-top:.25mm solid #CFC8BA;color:#6A6255}.pf .pn{color:#17130E}small,.note,.small,.disc{color:#6A6255}.disc{border-top:.25mm solid #CFC8BA}
.h3{border-left:0;padding-left:0;color:#17130E}.h3::before{content:"";display:inline-block;width:8mm;height:.5mm;background:#BF4D1B;vertical-align:middle;margin-right:3mm}.lead{background:none;padding:0;color:#2E2920}
.tbl th{background:none;color:#BF4D1B;border:0;border-bottom:.35mm solid #17130E}.tbl td,.tbl tbody tr:nth-child(even) td{background:none;border:0;border-bottom:.2mm solid #D8D1C3}.curyr td{background:#F6E3D8!important}.kv th{color:#6A6255;font-weight:400}.kv th,.kv td{border-bottom:.2mm solid #D8D1C3}
.chart,.cell,.card,.acard,.ycard,.seg,.mcell,.ntile,.trio div{background:#FFFDF8;border-color:#DDD6C9}.chart{border-width:.25mm}.card{border:.25mm solid #DDD6C9;border-left:.9mm solid #BF4D1B}.card.okcard{border-left-color:#2F7D4F;background:#FFFDF8}.card.sev3{border-left-color:#B3261E;background:#FFFDF8}.card.sev1{border-left-color:#A07A1C;background:#FFFDF8}.card.verify{border-left-color:#17130E;background:#FFFDF8}.card .ct{color:#17130E}.card .basis{color:#6A6255}
.cell span,.trio span,.ntile span{color:#6A6255}.ycard{border-top:.5mm solid #BF4D1B}.ycard b,.seg b,.mcell b,.acard .ah,.ntile b,.mantra,.sig,.bless,.bq1{color:#17130E}.mantra,.sig,.bless{font-family:${SERIF}}.acard .ah{border-bottom-color:#DDD6C9}.ntile b{font-family:'Cormorant Garamond',serif}.ntile em,.tbl .flag{color:#BF4D1B}
.sev,.chip{font-family:'Noto Sans Devanagari',Mukta,sans-serif;line-height:1.55}
.warnline,.offer,.cta{background:#FFFDF8;border:.25mm solid #BF4D1B}.offer .oh,.cta b{color:#17130E}.offer .price{color:#BF4D1B}.lockbox{background:none;border:.25mm dashed #8C8475;color:#4C463C}.alock{color:#6A6255!important}.acaut{color:#BF4D1B!important}.lsg td{border-color:#CFC8BA}.lsg td.has{background:#17130E;color:#F7F3EC}.lsg td.miss{background:none;color:#B5AD9E}.bigqr{border-color:#17130E;background:#FFFDF8}
@media screen{.jdc{margin:6mm auto;box-shadow:0 2px 12px rgba(0,0,0,.18)}}`,
    "ivory-P": paper("#F7F3EC") + `
body{font-family:${SERIF};color:#17130E;font-size:13.4px;line-height:1.68}@media screen{html,body{background:#DAD5CA}}.pg{background:#F7F3EC}
h1,h2,h3{font-family:${SERIF};font-weight:700;color:#17130E}h2{font-size:22px;border-bottom:1.3px solid #17130E;padding-bottom:8px}h3{font-size:16px}h3::before{content:"";display:inline-block;width:26px;height:2px;background:#BF4D1B;vertical-align:middle;margin-right:10px}.mo h3::before,.box h3::before{display:none}
td,th{border-width:0 0 1px;border-color:#D8D1C3}th{background:none;color:#BF4D1B;border-bottom:1.3px solid #17130E}tr:has(td) th{border-bottom:1px solid #D8D1C3;color:#6A6255;font-weight:400}
.box,.mo{background:#FFFDF8;border-color:#DDD6C9;border-radius:6px}.ok{background:#F1F7EF;border-color:#BFD8C0}.wn{background:#FBF0E6;border-color:#E8C9AE}.st{color:#BF4D1B}.sm{color:#6A6255}.r{color:#A53F12}
@media screen{.jdc{margin:0 auto 10px}}`,
    "night-N": paper("#F4F6FC") + boxes("#1B2A5E", "#5A6585", "#C9A55C") + `
html,body{color:#141B33;font-family:${SERIF};font-size:10.9pt;line-height:1.74}@media screen{body{background:#D9DFEE}.wrap>.toc,.ch,.close,.page{background:#F4F6FC!important}.wrap>.toc{padding:12mm 13mm;margin:6mm 0}}
h1,h2,h3,h4,h5{font-family:${SERIF}!important}h2{font-weight:700;color:#0F1836;border-bottom:.5mm solid #C9A55C}
.ch{border-top:0}.ch>.chn{background:#0F1836;color:#EBCB82;margin:0;padding:3.2mm 5mm 0;letter-spacing:0;text-transform:none;font-size:9.4pt}.ch>h2{background:#0F1836;color:#fff;margin:0 0 5mm;padding:.5mm 5mm 3.4mm;border-bottom:.8mm solid #C9A55C;font-size:17pt}
.sec>h2{background:#0F1836;color:#fff;padding:2mm 4.5mm 2.4mm;border-bottom:.7mm solid #C9A55C;font-size:13pt}
h3{color:#0F1836;font-size:11.8pt;font-weight:700}h3::before{content:"✦";color:#C9A55C;margin-right:2mm}h3 small{color:#5A6585}.toc li{border-bottom:1px solid #D3DAEC}.toc li span{color:#8A6A24}
table.t{font-size:9.7pt}table.t th{background:#0F1836;color:#EBCB82}table.t td{border-bottom-color:#D3DAEC}table.t tr:nth-child(even) td{background:#E9EDF8}table.t td.n{color:#0F1836}table.t tr.cur td{background:#FBF1D6}
.box,.note,.nm-two div,.nm-kv div,.nm-mo,.nm-rem>div,.summary div,.kv>div{background:#fff;border-color:#D3DAEC;border-width:1px}.box.warn{background:#FFF9EC;border-color:#E3CB92}.nm-mo{border-left:3px solid #C9A55C}.nm-mo h5,.nm-rem h6,.nm-subh{color:#0F1836}.summary b{color:#0F1836;font-family:'Cormorant Garamond',serif}
.ls,.nm-ls{background:#0F1836;border-color:#0F1836;border-style:solid}.ls b,.nm-ls b{color:#EBCB82;font-family:'Cormorant Garamond',serif}.ls small,.nm-ls small{color:#C6D0EC}.ls0,.nm-ls0{background:#DFE5F4;border-color:#DFE5F4}.ls0 b,.nm-ls0 b{color:#8D99BC}.ls0 small,.nm-ls0 small{color:#5A6585}
.lt{background:#fff;border-color:#C9A55C}.lt b{color:#0F1836}.ck li::before{color:#C9A55C}.close{border-top-color:#C9A55C}.hd{color:#0F1836;border-bottom-color:#C9A55C}.sm,.nm-small{color:#5A6585}a{color:#1B2A5E}.bar{background:#0F1836}.bar button{color:#0F1836}
.g3 .cb,.g2 .cb{background:#0F1836;border-color:#C9A55C}.g3 .cb small{color:#EBCB82}.g3 .cb b{font-family:'Cormorant Garamond',serif}.g3 .cb span{color:#C6D0EC}
.ring{background:conic-gradient(#C9A55C calc(var(--p)*1%),#DFE5F4 0)}.ring b{color:#0F1836}.dg{background:#0F1836;color:#EBCB82;border-color:#C9A55C}
.close svg [stroke]{stroke:#1B2A5E}.close svg text,.close svg path[fill]{fill:#1B2A5E}
.wrap .sugg span,.nm-sugg span{background:#fff;border-color:#C9A55C}.sugg b,.nm-sugg b{color:#0F1836}`
  };

  // find the cover inside the finished document and return [start, end]
  function span(html, family) {
    if (family === "P") { const a = html.indexOf('<div class="pg cov">'); if (a < 0) return null; let i = a, d = 0; const re = /<div\b|<\/div>/g; re.lastIndex = a; let m; while ((m = re.exec(html))) { d += m[0] === "</div>" ? -1 : 1; if (!d) { i = m.index + 6; break; } } return [a, i]; }
    const a = html.indexOf(family === "F" ? '<section class="page pcover">' : '<section class="cover">'); if (a < 0) return null;
    return [a, html.indexOf("</section>", a) + 10];
  }
  // iPhone and iPad keep a white margin round the paper: covers and fixed pages of 297 mm spilled over and left an empty sheet behind them
  const IOS = "@supports (-webkit-touch-callout:none){@media print{.jdc,.cover{height:283mm!important}section[style*='height:296mm']{height:283mm!important}html:has(.page),html:has(.page) body{width:222mm}.page{margin:0 auto!important}}}";
  function apply(html, skin, family) {
    try {
      const lang = /<html lang="en"/.test(html) ? "en" : "hi", s = span(html, family);
      let out = html, css = INNER[skin + "-" + family] || "";
      if (s) { const D = read(html.slice(s[0], s[1])); if (!D.title) return html; if (skin === "ivory" && family === "S") css += `@page{@top-right{content:"${(D.title + " · " + D.name).replace(/["\\\n<]/g, "")}"}}@page:first{@top-right{content:none}}`; out = html.slice(0, s[0]) + cover(skin, D, lang) + html.slice(s[1]); }
      const only = /overflow:hidden} \.page-wrap/.test(html) ? ".page-wrap>.jdc{margin:0!important}" : "";
      const i = out.indexOf("</head>"); if (i < 0) return html;
      return out.slice(0, i) + FONTS + `<style>${s ? COVER : ""}${css}${only}${IOS}</style>` + out.slice(i);
    } catch (e) { try { console.error("JTDesign", e); } catch (x) { /* */ } return html; }
  }
  // while a report is open full-screen, the site's AI button and tip stay out of its way
  try { const st = document.createElement("style"); st.textContent = ["jtx", "pst", "vpv", "mrv"].map((k) => `html.${k}-on .jt-aif-btn,html.${k}-on .jtx-fab,html.${k}-on .jt-ai-nudge`).join(",") + "{display:none!important}"; document.head.appendChild(st); } catch (e) { /* */ }
  return { apply };
})();
