/* Jyotish Tark — daily "आज का राशिफल" Google Web Story (AMP).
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
  const ld = { "@context": "https://schema.org", "@type": "Article", headline: title, description: desc, inLanguage: "hi-IN",
    datePublished: dt.toISOString(), dateModified: dt.toISOString(), mainEntityOfPage: url,
    image: [SITE + "stories/img/poster.jpg"], author: { "@type": "Organization", name: "ज्योतिष तर्क", url: SITE },
    publisher: { "@type": "Organization", name: "ज्योतिष तर्क", logo: { "@type": "ImageObject", url: SITE + "favicon-192.png", width: 192, height: 192 } } };
  return `<!doctype html>
<html amp lang="hi">
<head>
<meta charset="utf-8">
<title>${esc(title)} | ज्योतिष तर्क</title>
<link rel="canonical" href="${url}">
<meta name="viewport" content="width=device-width">
<meta name="description" content="${esc(desc)}">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:image" content="${SITE}stories/img/poster.jpg"><meta property="og:url" content="${url}"><meta property="og:type" content="article">
<script async src="https://cdn.ampproject.org/v0.js"></script>
<script async custom-element="amp-story" src="https://cdn.ampproject.org/v0/amp-story-1.0.js"></script>
<link rel="preconnect" href="https://fonts.gstatic.com">
<link href="https://fonts.googleapis.com/css2?family=Mukta:wght@400;700;800&display=swap" rel="stylesheet">
${BOILER}
<style amp-custom>${CSS}</style>
<script type="application/ld+json">${JSON.stringify(ld)}</script>
</head>
<body>
<amp-story standalone title="${esc(title)}" publisher="ज्योतिष तर्क" publisher-logo-src="${SITE}favicon-192.png" poster-portrait-src="${SITE}stories/img/poster.jpg" poster-square-src="${SITE}stories/img/poster-square.jpg">
${pages.join("\n")}
</amp-story>
</body>
</html>
`;
}

function indexPage(dates) {
  const items = dates.map((d) => { const [Y, M, D] = d.split("-").map(Number); return `<li><a href="rashifal-${d}.html"><img src="img/poster.jpg" width="120" height="160" alt="" loading="lazy"><span>आज का राशिफल<br><b>${D} ${MON[M - 1]} ${Y}</b></span></a></li>`; }).join("\n");
  return `<!doctype html>
<html lang="hi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>राशिफल वेब स्टोरीज़ — रोज़ का राशिफल 12 राशियों के लिए | ज्योतिष तर्क</title>
<meta name="description" content="हर सुबह नई वेब स्टोरी: चंद्रमा की स्थिति के अनुसार मेष से मीन तक सभी 12 राशियों का दैनिक राशिफल, शुभ अंक और शुभ रंग।">
<link rel="canonical" href="${SITE}stories/">
<style>body{margin:0;font-family:'Mukta',system-ui,sans-serif;background:#FBF6EC;color:#2B1810}main{max-width:900px;margin:0 auto;padding:24px 16px 48px}
h1{color:#7A1F1F;font-size:30px;margin:8px 0 6px}p{line-height:1.6}ul{list-style:none;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:14px}
a{color:inherit;text-decoration:none}li a{display:block;background:#fff;border:1px solid #E8DCC4;border-radius:14px;overflow:hidden;text-align:center}
li img{width:100%;height:auto;display:block}li span{display:block;padding:8px;font-size:15px}nav a{color:#7A1F1F;font-weight:700}</style></head>
<body><main><nav><a href="${SITE}">ज्योतिष तर्क</a> / <a href="${SITE}rashifal.html">राशिफल</a></nav>
<h1>राशिफल वेब स्टोरीज़</h1>
<p>हर सुबह नई स्टोरी: उस दिन चंद्रमा किस राशि में है, उसके अनुसार सभी 12 राशियों का दैनिक फल। अपनी जन्म कुंडली से व्यक्तिगत फल के लिए <a href="${SITE}mera-mahina.html" style="color:#7A1F1F;font-weight:700">मेरा महीना</a> देखें।</p>
<ul>
${items}
</ul></main></body></html>
`;
}

function updateSitemap(dates) {
  const p = path.join(ROOT, "sitemap.xml");
  let s = fs.readFileSync(p, "utf8");
  s = s.replace(/\s*<!-- web stories -->[\s\S]*?<!-- \/web stories -->/, "");
  const today = dates[0] || istToday();
  const block = "\n  <!-- web stories -->\n" +
    `  <url>\n    <loc>${SITE}stories/</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>daily</changefreq>\n  </url>\n` +
    dates.map((d) => `  <url>\n    <loc>${SITE}stories/rashifal-${d}.html</loc>\n    <lastmod>${d}</lastmod>\n  </url>\n`).join("") +
    "  <!-- /web stories -->";
  s = s.replace(/\s*<\/urlset>\s*$/, block + "\n</urlset>\n");
  fs.writeFileSync(p, s);
}

function main() {
  const date = process.argv[2] || istToday();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error("date must be YYYY-MM-DD");
  fs.mkdirSync(DIR, { recursive: true });
  fs.writeFileSync(path.join(DIR, "rashifal-" + date + ".html"), story(date));
  // keep the newest KEEP stories
  const all = fs.readdirSync(DIR).map((f) => (f.match(/^rashifal-(\d{4}-\d{2}-\d{2})\.html$/) || [])[1]).filter(Boolean).sort().reverse();
  all.slice(KEEP).forEach((d) => fs.unlinkSync(path.join(DIR, "rashifal-" + d + ".html")));
  const kept = all.slice(0, KEEP);
  fs.writeFileSync(path.join(DIR, "index.html"), indexPage(kept));
  updateSitemap(kept);
  console.log("web story " + date + " written; " + kept.length + " kept");
}
main();
