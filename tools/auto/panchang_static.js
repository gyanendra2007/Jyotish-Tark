/* Writes today's panchang into the plain HTML of the main panchang pages, so that search engines and AI assistants that do not run
   JavaScript read today's tithi, nakshatra and Rahu Kaal. Visitors see no difference: jt-panchang.js fills the same places again.
   Run by .github/workflows/rashifal.yml every night. By hand: npm i --no-save jsdom && node tools/auto/panchang_static.js */
const fs = require("fs"), path = require("path"), { JSDOM } = require("jsdom");
process.chdir(path.resolve(__dirname, "..", ".."));
const CITIES = ["delhi", "mumbai", "kolkata", "bengaluru", "hyderabad", "pune", "ahmedabad", "jaipur", "kanpur", "varanasi", "prayagraj", "patna", "bhopal", "indore", "kathmandu"];
const IDS = ["pcDate", "pcAng", "pcGood", "pcBad", "pcSun"], js = (f) => fs.readFileSync(f, "utf8");
const lib = (en) => ["astronomy.min.js", en ? "panchang-engine-en.js" : "panchang-engine.js"].map(js), page = js("jt-panchang.js"); let changed = [];
for (const f of ["panchang.html", ...CITIES.map((c) => `aaj-ka-panchang-${c}.html`)].flatMap((x) => [x, "en/" + x])) {
  if (!fs.existsSync(f)) { console.log("missing", f); continue; }
  const src = js(f), dom = new JSDOM(src, { runScripts: "outside-only", url: "https://jyotishtark.in/" + f, pretendToBeVisual: false }), w = dom.window;
  w.matchMedia = () => ({ matches: false, addEventListener() {}, addListener() {} }); w.scrollTo = () => {};
  const loc = /window\.JT_LOC\s*=\s*\{[\s\S]*?\};?/.exec(src);
  lib(f.startsWith("en/")).forEach((c) => w.eval(c)); if (loc) w.eval(loc[0]);
  w.eval(page);
  let out = src, ok = true;
  for (const id of IDS) {
    const el = w.document.getElementById(id), html = el && el.innerHTML; if (!html) { ok = false; console.log("empty", f, id); break; }
    const re = new RegExp(`(<(p|ul)\\b[^>]*\\bid="${id}"[^>]*>)[\\s\\S]*?(</\\2>)`); if (!re.test(out)) { ok = false; console.log("no place", f, id); break; }
    out = out.replace(re, (_, a, t, c) => a + html + c);
  }
  w.close(); if (ok && out !== src) { fs.writeFileSync(f, out); changed.push(f); }
}
const day = new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 10); let sm = js("sitemap.xml");
for (const f of changed) sm = sm.replace(new RegExp(`(<loc>https://jyotishtark\\.in/${f.replace(/\./g, "\\.")}</loc>\\s*<lastmod>)[^<]*`), "$1" + day);
fs.writeFileSync("sitemap.xml", sm); console.log("panchang written into", changed.length, "pages"); process.exit(0);
