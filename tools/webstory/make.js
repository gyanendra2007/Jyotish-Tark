/* Jyotish Tark — Google Web Stories (AMP): the daily "आज का राशिफल", plus festival, eclipse and big-transit stories
   published a few days before each event (content: tools/webstory/events.js; festival dates: calendar-2027-data.js;
   transit dates: computed here from the engine).
   Run every morning by .github/workflows/rashifal.yml:   node tools/webstory/make.js [YYYY-MM-DD]
   - Moon's sidereal sign (Lahiri) at 06:00 and 22:00 IST from the site's own engine (jt-engine.js, Swiss-Ephemeris accurate).
   - Text per rashi = the same classical Chandra-gochar results as the owner's rashifal story cards (calc-cards.js).
   - Writes stories/rashifal-<date>.html, keeps the last KEEP days, rebuilds stories/index.html and the story
     entries in sitemap.xml. Needs: npm i astronomy-engine@2.1.19 */
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..", ".."), DIR = path.join(ROOT, "stories"), SITE = "https://jyotishtark.in/";
const KEEP = 30;

global.window = { Astronomy: require("astronomy-engine") };
require(path.join(ROOT, "jt-engine.js"));
const E = window.JTE;

// ---------- the classical text (copied from calc-cards.js so both always say the same) ----------
const CARDS = fs.readFileSync(path.join(ROOT, "calc-cards.js"), "utf8");
const grab = (name) => { const m = CARDS.match(new RegExp("const " + name + " = (\\{[\\s\\S]*?\\n  \\}|\\[[\\s\\S]*?\\]);")); if (!m) throw new Error("calc-cards.js: " + name + " not found"); return Function("return " + m[1])(); };
const H = grab("H"), LNUM = grab("LNUM"), DAYC = grab("DAYC");
const CALC = fs.readFileSync(path.join(ROOT, "jt-calc.js"), "utf8");
const NAK = Function("return " + CALC.match(/const NAK = (\[[^\]]*\]);/)[1])();
const RASHI = ["मेष", "वृषभ", "मिथुन", "कर्क", "सिंह", "कन्या", "तुला", "वृश्चिक", "धनु", "मकर", "कुंभ", "मीन"];
const SLUG = ["mesh", "vrishabh", "mithun", "kark", "singh", "kanya", "tula", "vrishchik", "dhanu", "makar", "kumbh", "meen"];
const LORD = ["Mars", "Venus", "Mercury", "Moon", "Sun", "Mercury", "Venus", "Mars", "Jupiter", "Saturn", "Saturn", "Jupiter"];
const MON = ["जनवरी", "फ़रवरी", "मार्च", "अप्रैल", "मई", "जून", "जुलाई", "अगस्त", "सितंबर", "अक्टूबर", "नवंबर", "दिसंबर"];
const ORD = ["पहले", "दूसरे", "तीसरे", "चौथे", "पाँचवें", "छठे", "सातवें", "आठवें", "नौवें", "दसवें", "ग्यारहवें", "बारहवें"];
const C27 = fs.readFileSync(path.join(ROOT, "calc-2027.js"), "utf8");
const arr = (name) => Function("return " + C27.match(new RegExp("const " + name + " = (\\[[^\\]]*\\]);"))[1])();
const TR = { Jupiter: arr("JUP"), Saturn: arr("SAT"), Rahu: arr("RAH") };
const PL = { Jupiter: ["गुरु", "guru"], Saturn: ["शनि", "shani"], Rahu: ["राहु", "rahu"] };
const GPAGE = { Jupiter: "guru-gochar-2027.html", Saturn: "shani-gochar-2027.html", Rahu: "rahu-ketu-gochar-2027.html" };
const WD = ["रविवार", "सोमवार", "मंगलवार", "बुधवार", "गुरुवार", "शुक्रवार", "शनिवार"];
const EV = require("./events.js");
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const hFrom = (a, b) => ((b - a + 12) % 12) + 1;

function istToday() { return new Date(Date.now() + 5.5 * 36e5).toISOString().slice(0, 10); }
function moonAt(date, hhmm) {               // sidereal Moon at an IST clock time
  const t = new Date(date + "T" + hhmm + ":00+05:30"), lon = E.grahaPositions(t).Moon.lon;
  return { sign: Math.floor(lon / 30) + 1, nak: Math.floor(lon / (360 / 27)) + 1 };
}

const BOILER = '<style amp-boilerplate>body{-webkit-animation:-amp-start 8s steps(1,end) 0s 1 normal both;-moz-animation:-amp-start 8s steps(1,end) 0s 1 normal both;-ms-animation:-amp-start 8s steps(1,end) 0s 1 normal both;animation:-amp-start 8s steps(1,end) 0s 1 normal both}@-webkit-keyframes -amp-start{from{visibility:hidden}to{visibility:visible}}@-moz-keyframes -amp-start{from{visibility:hidden}to{visibility:visible}}@-ms-keyframes -amp-start{from{visibility:hidden}to{visibility:visible}}@-o-keyframes -amp-start{from{visibility:hidden}to{visibility:visible}}@keyframes -amp-start{from{visibility:hidden}to{visibility:visible}}</style><noscript><style amp-boilerplate>body{-webkit-animation:none;-moz-animation:none;-ms-animation:none;animation:none}</style></noscript>';
const CSS = `amp-story{font-family:'Mukta',sans-serif;color:#fff}
.pad{padding:28px 26px 60px;align-content:end}
.card{background:rgba(20,8,4,.72);border:1px solid rgba(245,217,139,.45);border-radius:18px;padding:18px 18px 14px}
.k{margin:0 0 4px;font-size:16px;letter-spacing:.06em;color:#F5D98B;text-transform:uppercase}
h1{margin:0 0 8px;font-size:38px;line-height:1.15;color:#F5D98B;font-weight:800}
h2{margin:0 0 6px;font-size:34px;line-height:1.1;color:#F5D98B;font-weight:800}
p{margin:0 0 8px;font-size:19px;line-height:1.45}
.big{font-size:22px;font-weight:700}
.stars{font-size:24px;color:#F5D98B;letter-spacing:2px;margin:0 0 8px}
.row{display:flex;gap:8px;flex-wrap:wrap;margin-top:6px}
.chip{background:rgba(245,217,139,.16);border:1px solid rgba(245,217,139,.5);border-radius:999px;padding:4px 12px;font-size:16px}
.sm{font-size:15px;opacity:.85}
.top{align-content:start;padding:26px}
.brand{font-size:16px;color:#F5D98B;font-weight:700}`;

function story(date) {
  const [Y, M, D] = date.split("-").map(Number), dt = new Date(date + "T06:00:00+05:30");
  const wd = new Date(Date.UTC(Y, M - 1, D)).getUTCDay(), human = D + " " + MON[M - 1] + " " + Y;
  const m6 = moonAt(date, "06:00"), m22 = moonAt(date, "22:00");
  const url = SITE + "stories/rashifal-" + date + ".html";
  const title = "आज का राशिफल " + human + " — सभी 12 राशियाँ";
  const desc = human + " का दैनिक राशिफल: चंद्रमा " + RASHI[m6.sign - 1] + " राशि में" + (m22.sign !== m6.sign ? " (रात तक " + RASHI[m22.sign - 1] + ")" : "") + ", नक्षत्र " + NAK[m6.nak - 1] + "। मेष से मीन तक हर राशि के लिए काम, धन, रिश्ते और शुभ अंक।";
  const color = DAYC[wd];
  const pages = [];
  pages.push(`<amp-story-page id="cover" auto-advance-after="7s">
    <amp-story-grid-layer template="fill"><amp-img src="img/cover.jpg" width="720" height="1280" layout="responsive" alt=""></amp-img></amp-story-grid-layer>
    <amp-story-grid-layer template="vertical" class="pad"><div class="card">
      <p class="k">${esc(color[0])} · ${esc(human)}</p>
      <h1>आज का राशिफल</h1>
      <p class="big">चंद्रमा ${esc(RASHI[m6.sign - 1])} राशि में${m22.sign !== m6.sign ? ` · रात तक ${esc(RASHI[m22.sign - 1])}` : ""}</p>
      <p>नक्षत्र ${esc(NAK[m6.nak - 1])} · आगे देखें अपनी राशि ➜</p>
      <p class="brand">ज्योतिष तर्क · jyotishtark.in</p></div></amp-story-grid-layer>
  </amp-story-page>`);
  for (let r = 1; r <= 12; r++) {
    const h = hFrom(r, m6.sign), t = H[h], h2 = hFrom(r, m22.sign);
    const later = m22.sign !== m6.sign ? `<p class="sm">शाम के बाद चंद्रमा आपसे ${ORD[h2 - 1]} भाव में: ${esc(H[h2][1])}</p>` : "";
    pages.push(`<amp-story-page id="${SLUG[r - 1]}" auto-advance-after="9s">
    <amp-story-grid-layer template="fill"><amp-img src="img/rashi-${String(r).padStart(2, "0")}.jpg" width="720" height="1280" layout="responsive" alt="${esc(RASHI[r - 1])} राशि"></amp-img></amp-story-grid-layer>
    <amp-story-grid-layer template="vertical" class="pad"><div class="card">
      <p class="k">${esc(human)} · चंद्रमा ${ORD[h - 1]} भाव में</p>
      <h2>${esc(RASHI[r - 1])} राशि</h2>
      <p class="stars">${"★".repeat(t[0])}${"☆".repeat(5 - t[0])}</p>
      <p class="big">${esc(t[1])}</p>
      <p>💼 ${esc(t[2])}</p>
      <p>❤️ ${esc(t[3])}</p>
      ${later}
      <div class="row"><span class="chip">शुभ अंक ${LNUM[LORD[r - 1]]}</span><span class="chip">शुभ रंग ${esc(color[1])}</span></div></div></amp-story-grid-layer>
    <amp-story-page-outlink layout="nodisplay"><a href="${SITE}${SLUG[r - 1]}-rashi.html">${esc(RASHI[r - 1])} राशि: पूरा फल</a></amp-story-page-outlink>
  </amp-story-page>`);
  }
  pages.push(`<amp-story-page id="aapki-kundali">
    <amp-story-grid-layer template="fill"><amp-img src="img/cover.jpg" width="720" height="1280" layout="responsive" alt=""></amp-img></amp-story-grid-layer>
    <amp-story-grid-layer template="vertical" class="pad"><div class="card">
      <h2>राशिफल सबके लिए एक, कुंडली सिर्फ़ आपकी</h2>
      <p>यह राशिफल चंद्र राशि पर आधारित सामान्य फल है। आपकी जन्म कुंडली से हर महीने के अपने शुभ और सावधानी वाले दिन जानें।</p>
      <p class="brand">ज्योतिष तर्क · jyotishtark.in</p></div></amp-story-grid-layer>
    <amp-story-page-outlink layout="nodisplay"><a href="${SITE}mera-mahina.html">मेरा महीना: मेरी कुंडली से</a></amp-story-page-outlink>
  </amp-story-page>`);
  return wrap("rashifal-" + date, title, desc, url, date, "poster", "poster-square", pages, dt);
}
function wrap(id, title, desc, url, date, poster, posterSq, pages, dt) {
  dt = dt || new Date(date + "T06:00:00+05:30");
  const ld = { "@context": "https://schema.org", "@type": "Article", headline: title, description: desc, inLanguage: "hi-IN",
    datePublished: dt.toISOString(), dateModified: dt.toISOString(), mainEntityOfPage: url,
    image: [SITE + "stories/img/" + poster + ".jpg"], author: { "@type": "Organization", name: "ज्योतिष तर्क", url: SITE },
    publisher: { "@type": "Organization", name: "ज्योतिष तर्क", logo: { "@type": "ImageObject", url: SITE + "favicon-192.png", width: 192, height: 192 } } };
  return `<!doctype html>
<html amp lang="hi">
<head>
<meta charset="utf-8">
<title>${esc(title)} | ज्योतिष तर्क</title>
<link rel="canonical" href="${url}">
<meta name="viewport" content="width=device-width">
<meta name="description" content="${esc(desc)}">
<meta name="jt-story" content="${date}|${esc(title)}|${poster}">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:image" content="${SITE}stories/img/${poster}.jpg"><meta property="og:url" content="${url}"><meta property="og:type" content="article">
<script async src="https://cdn.ampproject.org/v0.js"></script>
<script async custom-element="amp-story" src="https://cdn.ampproject.org/v0/amp-story-1.0.js"></script>
<link rel="preconnect" href="https://fonts.gstatic.com">
<link href="https://fonts.googleapis.com/css2?family=Mukta:wght@400;700;800&display=swap" rel="stylesheet">
${BOILER}
<style amp-custom>${CSS}</style>
<script type="application/ld+json">${JSON.stringify(ld)}</script>
</head>
<body>
<amp-story standalone title="${esc(title)}" publisher="ज्योतिष तर्क" publisher-logo-src="${SITE}favicon-192.png" poster-portrait-src="${SITE}stories/img/${poster}.jpg" poster-square-src="${SITE}stories/img/${posterSq}.jpg">
${pages.join("\n")}
</amp-story>
</body>
</html>
`;
}

// ---------- festival, eclipse and transit stories ----------
const LEAD = { festival: 6, grahan: 10, gochar: 12 }, AFTER = 7;          // publish N days before; remove AFTER days after
const addDays = (d, n) => new Date(Date.parse(d + "T12:00:00Z") + n * 864e5).toISOString().slice(0, 10);
const humanDate = (d) => { const [Y, M, D] = d.split("-").map(Number); return D + " " + MON[M - 1] + " " + Y + ", " + WD[new Date(Date.UTC(Y, M - 1, D)).getUTCDay()]; };
function transits(year) {                   // sign changes of the slow planets, to the hour, dated in IST
  const out = [];
  const sign = (t, p) => Math.floor(E.grahaPositions(new Date(t))[p].lon / 30) + 1;
  const t0 = Date.parse(year + "-01-01T00:00:00+05:30"), t1 = Date.parse((year + 1) + "-01-01T00:00:00+05:30");
  for (const p of ["Jupiter", "Saturn", "Rahu"]) {
    let prev = sign(t0, p);
    for (let t = t0 + 864e5; t <= t1; t += 864e5) {
      const s2 = sign(t, p); if (s2 === prev) continue;
      let a = t - 864e5, b = t;                                     // narrow to the hour
      while (b - a > 36e5) { const m = (a + b) / 2; if (sign(m, p) === prev) a = m; else b = m; }
      const d = new Date(b + 5.5 * 36e5).toISOString().slice(0, 10);
      out.push({ kind: "gochar", planet: p, sign: s2, from: prev, date: d, id: PL[p][1] + "-gochar-" + SLUG[s2 - 1] + "-" + d.slice(0, 7),
        title: PL[p][0] + " का " + RASHI[s2 - 1] + " राशि में गोचर", sub: humanDate(d), page: GPAGE[p] });
      prev = s2;
    }
  }
  return out;
}
function events() {
  const out = [];
  global.window.JT_CAL27 = undefined;
  try { require(path.join(ROOT, "calendar-2027-data.js")); } catch (e) { /* no calendar: no festival stories */ }
  const CAL = global.window.JT_CAL27 || global.JT_CAL27;
  if (CAL) EV.FESTIVALS.forEach((f) => {
    for (let m = 0; m < 12; m++) for (let d = 0; d < CAL[m].length; d++) {
      const day = CAL[m][d];
      if (day.f && day.f.split(/,\s*/).some((x) => x.replace(/\s*†$/, "") === f.match || x.indexOf(f.match + ",") === 0) && !out.some((x) => x.fid === f.id)) {
        const date = "2027-" + String(m + 1).padStart(2, "0") + "-" + String(d + 1).padStart(2, "0");
        out.push(Object.assign({}, f, { kind: "festival", fid: f.id, id: f.id + "-2027", date, title: f.name + " 2027", sub: humanDate(date),
          tithi: (day.p ? "कृष्ण" : "शुक्ल") + " पक्ष, " + day.t, nak: day.n }));
      }
    }
  });
  EV.ECLIPSES.forEach((g) => out.push(Object.assign({ kind: "grahan", title: g.name, sub: humanDate(g.date) }, g)));
  transits(2027).forEach((t) => out.push(t));
  return out.sort((a, b) => a.date.localeCompare(b.date));
}
const page = (id, bg, inner, link) => `<amp-story-page id="${id}"${link ? "" : ' auto-advance-after="9s"'}>
    <amp-story-grid-layer template="fill"><amp-img src="img/${bg}" width="720" height="1280" layout="responsive" alt=""></amp-img></amp-story-grid-layer>
    <amp-story-grid-layer template="vertical" class="pad"><div class="card">${inner}</div></amp-story-grid-layer>${link ? `
    <amp-story-page-outlink layout="nodisplay"><a href="${link[0]}">${esc(link[1])}</a></amp-story-page-outlink>` : ""}
  </amp-story-page>`;
const list = (a) => a.map((x) => `<p>• ${esc(x)}</p>`).join("");
function eventStory(e) {
  const url = SITE + "stories/" + e.id + ".html", bg = "ev-" + e.kind + ".jpg", P = [];
  const poster = fs.existsSync(path.join(DIR, "img", "p-" + e.id + ".jpg")) ? "p-" + e.id : (e.kind === "festival" ? "p-generic-festival" : "poster");
  const posterSq = fs.existsSync(path.join(DIR, "img", poster + "-sq.jpg")) ? poster + "-sq" : "poster-square";
  let desc;
  if (e.kind === "festival") {
    desc = e.name + " 2027 कब है: " + humanDate(e.date) + " (" + e.tithi + ")। क्यों मनाते हैं, पूजा विधि, क्या करें और क्या न करें।";
    P.push(page("cover", bg, `<p class="k">${esc(humanDate(e.date))}</p><h1>${esc(e.name)} 2027</h1><p class="big">${esc(e.tithi)}${e.nak ? " · " + esc(e.nak) + " नक्षत्र" : ""}</p><p class="brand">ज्योतिष तर्क · jyotishtark.in</p>`));
    P.push(page("kyun", bg, `<h2>क्यों मनाते हैं?</h2><p class="big">${esc(e.why)}</p>`));
    P.push(page("vidhi", bg, `<h2>पूजा विधि</h2>${list(e.vidhi)}`));
    P.push(page("karein", bg, `<h2>क्या करें, क्या न करें</h2><p class="k">✅ करें</p>${list(e.do)}<p class="k">❌ न करें</p>${list(e.dont)}`));
    P.push(page("aage", bg, `<h2>शुभ मुहूर्त और पूरी जानकारी</h2><p>अपने शहर का सटीक मुहूर्त और पूजा का समय देखें।</p><p class="brand">ज्योतिष तर्क · jyotishtark.in</p>`, [SITE + e.page, e.name + ": पूरी जानकारी"]));
  } else if (e.kind === "grahan") {
    desc = e.name + ": भारत में कैसा दिखेगा, सूतक के नियम, ग्रहण में क्या करें और क्या न करें।";
    P.push(page("cover", bg, `<p class="k">${esc(humanDate(e.date))}</p><h1>${esc(e.name)}</h1><p class="big">भारत में आंशिक · सूतक मान्य</p><p class="brand">ज्योतिष तर्क · jyotishtark.in</p>`));
    P.push(page("kya-hai", bg, `<h2>यह ग्रहण ख़ास क्यों?</h2>${list(e.lines)}`));
    P.push(page("sutak", bg, `<h2>सूतक के नियम</h2>${list(e.sutak)}`));
    P.push(page("karein", bg, `<h2>ग्रहण में क्या करें</h2>${list(e.do)}`));
    P.push(page("aage", bg, `<h2>अपने शहर का समय</h2><p>ग्रहण और सूतक का सटीक समय आपके शहर के पंचांग में देखें।</p><p class="brand">ज्योतिष तर्क · jyotishtark.in</p>`, [SITE + e.page, "आज का पंचांग"]));
  } else {
    const T = TR[e.planet];
    desc = PL[e.planet][0] + " " + humanDate(e.date) + " को " + RASHI[e.sign - 1] + " राशि में प्रवेश करेंगे। मेष से मीन तक सभी 12 राशियों पर असर।";
    P.push(page("cover", bg, `<p class="k">${esc(humanDate(e.date))}</p><h1>${esc(e.title)}</h1><p class="big">${esc(PL[e.planet][0])} ${esc(RASHI[e.from - 1])} से ${esc(RASHI[e.sign - 1])} राशि में</p><p>आगे देखें, आपकी राशि पर क्या असर ➜</p><p class="brand">ज्योतिष तर्क · jyotishtark.in</p>`));
    for (let r = 1; r <= 12; r++) {
      const h = hFrom(r, e.sign);
      P.push(page(SLUG[r - 1], "rashi-" + String(r).padStart(2, "0") + ".jpg", `<p class="k">${esc(PL[e.planet][0])} आपकी राशि से ${ORD[h - 1]} भाव में</p><h2>${esc(RASHI[r - 1])} राशि</h2><p class="big">${esc(T[h - 1])}।</p><p class="sm">यह चंद्र राशि से सामान्य फल है; आपकी कुंडली की दशा से असर बदल सकता है।</p>`, [SITE + SLUG[r - 1] + "-rashi.html", RASHI[r - 1] + " राशि: पूरा फल"]));
    }
    P.push(page("aage", bg, `<h2>${esc(e.title)}: पूरी जानकारी</h2><p>गोचर का समय, वक्री-मार्गी तिथियाँ और उपाय विस्तार से।</p><p class="brand">ज्योतिष तर्क · jyotishtark.in</p>`, [SITE + e.page, e.title]));
  }
  return wrap(e.id, e.title + " — " + humanDate(e.date).split(",")[0], desc, url, e.date, poster, posterSq, P);
}

function storiesOnDisk() {
  return fs.readdirSync(DIR).filter((f) => /\.html$/.test(f) && f !== "index.html").map((f) => {
    const m = fs.readFileSync(path.join(DIR, f), "utf8").match(/<meta name="jt-story" content="([^|"]*)\|([^|"]*)\|([^"]*)">/);
    return m ? { file: f, date: m[1], title: m[2], poster: m[3] } : null;
  }).filter(Boolean).sort((a, b) => b.date.localeCompare(a.date) || a.file.localeCompare(b.file));
}
function indexPage(list) {
  const items = list.map((x) => `<li><a href="${x.file}"><img src="img/${x.poster}.jpg" width="120" height="160" alt="" loading="lazy"><span>${x.title}</span></a></li>`).join("\n");
  return `<!doctype html>
<html lang="hi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>ज्योतिष वेब स्टोरीज़ — रोज़ का राशिफल, त्योहार, ग्रहण और गोचर | ज्योतिष तर्क</title>
<meta name="description" content="हर सुबह नई राशिफल वेब स्टोरी, और हर बड़े त्योहार, ग्रहण और गुरु-शनि गोचर से पहले उसकी पूरी जानकारी — सभी 12 राशियों के लिए।">
<link rel="canonical" href="${SITE}stories/">
<style>body{margin:0;font-family:'Mukta',system-ui,sans-serif;background:#FBF6EC;color:#2B1810}main{max-width:900px;margin:0 auto;padding:24px 16px 48px}
h1{color:#7A1F1F;font-size:30px;margin:8px 0 6px}p{line-height:1.6}ul{list-style:none;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:14px}
a{color:inherit;text-decoration:none}li a{display:block;background:#fff;border:1px solid #E8DCC4;border-radius:14px;overflow:hidden;text-align:center}
li img{width:100%;height:auto;display:block}li span{display:block;padding:8px;font-size:15px}nav a{color:#7A1F1F;font-weight:700}</style></head>
<body><main><nav><a href="${SITE}">ज्योतिष तर्क</a> / <a href="${SITE}rashifal.html">राशिफल</a></nav>
<h1>ज्योतिष वेब स्टोरीज़</h1>
<p>हर सुबह नई राशिफल स्टोरी, और हर बड़े त्योहार, ग्रहण और गोचर से कुछ दिन पहले उसकी स्टोरी। अपनी जन्म कुंडली से व्यक्तिगत फल के लिए <a href="${SITE}mera-mahina.html" style="color:#7A1F1F;font-weight:700">मेरा महीना</a> देखें।</p>
<ul>
${items}
</ul></main></body></html>
`;
}

function updateSitemap(list) {
  const p = path.join(ROOT, "sitemap.xml");
  let s = fs.readFileSync(p, "utf8");
  s = s.replace(/\s*<!-- web stories -->[\s\S]*?<!-- \/web stories -->/, "");
  const today = list.length ? list[0].date : istToday();
  const block = "\n  <!-- web stories -->\n" +
    `  <url>\n    <loc>${SITE}stories/</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>daily</changefreq>\n  </url>\n` +
    list.map((x) => `  <url>\n    <loc>${SITE}stories/${x.file}</loc>\n    <lastmod>${x.date}</lastmod>\n  </url>\n`).join("") +
    "  <!-- /web stories -->";
  s = s.replace(/\s*<\/urlset>\s*$/, block + "\n</urlset>\n");
  fs.writeFileSync(p, s);
}

function main() {
  const args = process.argv.slice(2);
  if (args[0] === "--selftest") {                    // one story of each kind into a scratch folder, for the AMP validator
    const out = args[1] || "/tmp/webstory-selftest"; fs.mkdirSync(out, { recursive: true }); const evs = events();
    ["festival", "grahan", "gochar"].forEach((k) => { const e = evs.find((x) => x.kind === k); if (e) fs.writeFileSync(path.join(out, e.id + ".html"), eventStory(e)); });
    console.log("selftest stories in " + out); return;
  }
  if (args[0] === "--reindex") { const l = storiesOnDisk(); fs.writeFileSync(path.join(DIR, "index.html"), indexPage(l)); updateSitemap(l); console.log("reindexed " + l.length); return; }
  if (args[0] === "--list-events") { process.stdout.write(JSON.stringify(events().map((e) => ({ id: e.id, kind: e.kind, title: e.title, sub: e.sub, date: e.date })))); return; }
  const date = args[0] || istToday();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error("date must be YYYY-MM-DD");
  fs.mkdirSync(DIR, { recursive: true });
  const written = [];
  const daily = "rashifal-" + date + ".html";
  fs.writeFileSync(path.join(DIR, daily), story(date)); written.push(daily);
  // event stories: from LEAD days before the event until AFTER days after it
  const evs = events();
  evs.forEach((e) => {
    const f = e.id + ".html", from = addDays(e.date, -LEAD[e.kind]), until = addDays(e.date, AFTER);
    if (date >= from && date <= until) { const html = eventStory(e); const fp = path.join(DIR, f); if (!fs.existsSync(fp) || fs.readFileSync(fp, "utf8") !== html) { fs.writeFileSync(fp, html); written.push(f); } }
    else if (date > until && fs.existsSync(path.join(DIR, f))) fs.unlinkSync(path.join(DIR, f));
  });
  // keep the newest KEEP daily stories
  const all = fs.readdirSync(DIR).map((f) => (f.match(/^rashifal-(\d{4}-\d{2}-\d{2})\.html$/) || [])[1]).filter(Boolean).sort().reverse();
  all.slice(KEEP).forEach((d) => fs.unlinkSync(path.join(DIR, "rashifal-" + d + ".html")));
  const list = storiesOnDisk();
  fs.writeFileSync(path.join(DIR, "index.html"), indexPage(list));
  updateSitemap(list);
  fs.writeFileSync(path.join(DIR, ".written"), written.join("\n") + "\n");
  console.log("web stories: wrote " + written.join(", ") + "; " + list.length + " on the site");
}
main();
