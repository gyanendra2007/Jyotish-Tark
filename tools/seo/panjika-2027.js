// The 2027 dates on bn/panjika.html: Ekadashi, Purnima, Amavasya (tithi at sunrise, Kolkata) and the first day of each Bangla month.  node tools/seo/panjika-2027.js
const fs = require("fs"), vm = require("vm"), path = require("path"), ROOT = path.join(__dirname, "..", "..") + "/";
global.window = global; global.Astronomy = require(ROOT + "astronomy.min.js"); vm.runInThisContext(fs.readFileSync(ROOT + "panchang-engine.js", "utf8"));
const src = fs.readFileSync(ROOT + "bn-more.js", "utf8"), a = src.indexOf("  function ssSun"), b = src.indexOf("  window.JTBangla");
const istParts = (t) => { const d = new Date(+t + 198e5); return { y: d.getUTCFullYear(), m: d.getUTCMonth(), d: d.getUTCDate() }; }, istNoon = (y, m, d) => Date.UTC(y, m, d, 12) - 198e5;
const banglaDate = eval("(function(){" + src.slice(a, b) + ";return banglaDate})()");
const N = (x) => String(x).replace(/\d/g, (c) => "০১২৩৪৫৬৭৮৯"[c]), MO = "জানুয়ারি ফেব্রুয়ারি মার্চ এপ্রিল মে জুন জুলাই আগস্ট সেপ্টেম্বর অক্টোবর নভেম্বর ডিসেম্বর".split(" ");
const BM = "বৈশাখ জ্যৈষ্ঠ আষাঢ় শ্রাবণ ভাদ্র আশ্বিন কার্তিক অগ্রহায়ণ পৌষ মাঘ ফাল্গুন চৈত্র".split(" "), WD = "রবিবার সোমবার মঙ্গলবার বুধবার বৃহস্পতিবার শুক্রবার শনিবার".split(" ");
const T = MO.map(() => ({ e: [], p: [], a: [] })), first = [], chk = []; let pv = null;
for (let t = Date.UTC(2027, 0, 1); t < Date.UTC(2028, 0, 1); t += 864e5) {
  const d = new Date(t), m = d.getUTCMonth(), D = d.getUTCDate(), r = JTP.day(2027, m + 1, D, { lat: 22.5726, lng: 88.3639, tz: "Asia/Kolkata" }), i = r.raw.tIdx, k = { 10: "e", 25: "e", 14: "p", 29: "a" }[i];
  // a tithi that starts after one sunrise and ends before the next belongs to the day it started
  const skip = (a, b, key) => { if (pv === a && i === b) { const y = new Date(t - 864e5); T[y.getUTCMonth()][key].push(y.getUTCDate()); } };
  skip(13, 15, "p"); skip(28, 0, "a"); const ek = r.festivals.filter((x) => /एकादशी/.test(x)); if (ek.length) { T[m].e.push(D + (/वैष्णव/.test(ek.join()) ? " (বৈষ্ণব)" : "")); chk.push(D + "." + (m + 1) + " " + ek.join()); }
  if (k && k !== "e") T[m][k].push(D); pv = i;
  const bd = banglaDate(2027, m, D); if (bd.d === 1) first.push([m, D, bd, r.dow]);
}
console.error(chk.join(" ")); const c = (x) => x.map(N).join(", ") || "—";
const h = `<section class="rp-s" id="tithi-2027"><h2>একাদশী, পূর্ণিমা ও অমাবস্যা ২০২৭</h2><p>একাদশীর ব্রতের দিন, আর কলকাতায় সূর্যোদয়ের সময় পূর্ণিমা বা অমাবস্যা যে দিন থাকে সেই তারিখ। উপরে তারিখ বেছে নিলে তিথি শুরু ও শেষের সময় দেখবেন।</p><table class="rp-tb"><thead><tr><th scope="col">মাস</th><th scope="col">একাদশী</th><th scope="col">পূর্ণিমা</th><th scope="col">অমাবস্যা</th></tr></thead><tbody>${T.map((x, i) => `<tr><td>${MO[i]}</td><td>${c(x.e)}</td><td>${c(x.p)}</td><td>${c(x.a)}</td></tr>`).join("")}</tbody></table></section>
    <section class="rp-s" id="bangla-mas"><h2>২০২৭ সালে বাংলা মাস কবে শুরু</h2><table class="rp-tb"><thead><tr><th scope="col">বাংলা মাস</th><th scope="col">১ তারিখ</th></tr></thead><tbody>${first.map(([m, d, b, w]) => `<tr><td>${BM[b.m]} ${N(b.y)}</td><td>${N(d)} ${MO[m]}, ${WD[w]}</td></tr>`).join("")}</tbody></table></section>`;
const f = ROOT + "bn/panjika.html"; let s = fs.readFileSync(f, "utf8").replace(/<section class="rp-s" id="tithi-2027">[\s\S]*?<\/section>\s*<section class="rp-s" id="bangla-mas">[\s\S]*?<\/section>\s*/, "");
s = s.replace('<section class="rp-s" id="faq">', () => h + '\n    <section class="rp-s" id="faq">'); fs.writeFileSync(f, s);
