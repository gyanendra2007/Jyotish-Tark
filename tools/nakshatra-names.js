// Baby names by nakshatra pada on the 27 nakshatra pages (Hindi + /en/), from naam-data.js (names by rashi)
// and the pada letters in jt-calc.js. A name is listed under a pada when it starts with that pada's letter
// (short/long i and u treated alike, as in common practice). Idempotent.  usage: node tools/nakshatra-names.js
const fs = require("fs"), path = require("path"), ROOT = path.join(__dirname, "..");
global.window = {}; eval(fs.readFileSync(path.join(ROOT, "naam-data.js"), "utf8"));
const NAMES = window.JTNames;
const PADA = JSON.parse(fs.readFileSync(path.join(ROOT, "jt-calc.js"), "utf8").match(/const PADA = (\[[\s\S]*?\]);/)[1]);
const SLUG = ["ashwini", "bharani", "krittika", "rohini", "mrigashira", "ardra", "punarvasu", "pushya", "ashlesha", "magha", "purva-phalguni", "uttara-phalguni", "hasta", "chitra", "swati", "vishakha", "anuradha", "jyeshtha", "mula", "purva-ashadha", "uttara-ashadha", "shravana", "dhanishtha", "shatabhisha", "purva-bhadrapada", "uttara-bhadrapada", "revati"];
const RASHI_H = ["मेष", "वृषभ", "मिथुन", "कर्क", "सिंह", "कन्या", "तुला", "वृश्चिक", "धनु", "मकर", "कुंभ", "मीन"], RASHI_E = ["Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo", "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces"];
const norm = (s) => s.replace(/ी/g, "ि").replace(/ू/g, "ु").replace(/[ंँ]/g, "");
const parse = (s) => s.split(",").map((x) => x.split("|")).filter((x) => x[0]);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
function rows(n, en) {
  return [0, 1, 2, 3].map((p) => {
    const ak = PADA[n][p], ri = Math.floor((n * 4 + p) / 9), N = NAMES[ri], k = norm(ak);
    const pick = (list) => parse(list).filter((x) => norm(x[0]).startsWith(k)).slice(0, 14);
    const b = pick(N.b), g = pick(N.g);
    const show = (a) => a.length ? a.map((x) => esc(en ? x[1] : x[0])).join(", ") : (en ? "few names start with this letter — see the full list" : "इस अक्षर से नाम कम हैं — पूरी सूची देखें");
    return `<tr><td><b>${p + 1}</b></td><td><b style="font-size:1.15em">${ak}</b><br><small>${en ? RASHI_E[ri] : RASHI_H[ri]}</small></td><td>${show(b)}</td><td>${show(g)}</td></tr>`;
  }).join("");
}
function block(n, en) {
  const T = (h, e) => (en ? e : h);
  return `<!-- nkn:start --><div class="jc-sec" id="baby-names"><h2>${T("चरण के अनुसार बच्चों के नाम", "Baby names by pada")}</h2><p>${T("जन्म के समय चंद्रमा जिस चरण में था, उसी के अक्षर से नाम रखने की परंपरा है। नीचे हर चरण के अक्षर से शुरू होने वाले कुछ नाम हैं (लड़के और लड़कियाँ अलग)।", "Tradition gives the name from the letter of the pada the Moon was in at birth. Below are some names starting with each pada’s letter (boys and girls separately).")}</p>` +
    `<div class="jc-tw"><table class="jc-tbl"><thead><tr><th>${T("चरण", "Pada")}</th><th>${T("अक्षर · राशि", "Letter · sign")}</th><th>${T("लड़कों के नाम", "Boys")}</th><th>${T("लड़कियों के नाम", "Girls")}</th></tr></thead><tbody>${rows(n, en)}</tbody></table></div>` +
    `<p><a href="${en ? "en/" : ""}naam-akshar-calculator.html">${T("जन्म विवरण से सटीक चरण और पूरी नाम सूची देखें →", "Find the exact pada from birth details and the full name list →")}</a></p></div><!-- nkn:end -->`;
}
let done = 0;
SLUG.forEach((sl, n) => [false, true].forEach((en) => {
  const f = path.join(ROOT, en ? "en" : "", sl + "-nakshatra.html"); if (!fs.existsSync(f)) return console.log("missing", f);
  let s = fs.readFileSync(f, "utf8").replace(/<!-- nkn:start -->[\s\S]*?<!-- nkn:end -->/, "");
  const h = en ? "The four padas and name letters" : "चार चरण और नाम अक्षर", i = s.indexOf(h); if (i < 0) return console.log("no pada table", f);
  const j = s.indexOf("</p></div>", s.indexOf("</table>", i)); if (j < 0) return console.log("no end", f);
  s = s.slice(0, j + 10) + "\n    " + block(n, en) + s.slice(j + 10);
  fs.writeFileSync(f, s); done++;
}));
console.log("pages", done);
