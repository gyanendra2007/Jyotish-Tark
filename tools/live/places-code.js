/* Birth places for the live desk: every town of India with its district, all 77 districts of Nepal, Bangladesh, Pakistan, Sri Lanka, and the cities abroad.
   Made by tools/live/build_places.js, change it there. Place data: GeoNames.org (CC BY 4.0).
   find(text, {region, loose}): the places meant by a word, biggest first; region(text): the state or country named in a message; top(region): its biggest cities. */
window.JTPlaces = (function () {
  "use strict";
  var ALL = [], KEY = {}, SK = {}, REG = {}, RAW = "@DATA@";
  var DV = { "क": "k", "ख": "kh", "ग": "g", "घ": "gh", "ङ": "n", "च": "ch", "छ": "chh", "ज": "j", "झ": "jh", "ञ": "n", "ट": "t", "ठ": "th", "ड": "d", "ढ": "dh", "ण": "n", "त": "t", "थ": "th", "द": "d", "ध": "dh", "न": "n", "प": "p", "फ": "ph", "ब": "b", "भ": "bh", "म": "m", "य": "y", "र": "r", "ल": "l", "व": "v", "श": "sh", "ष": "sh", "स": "s", "ह": "h" }, VW = { "अ": "a", "आ": "a", "इ": "i", "ई": "i", "उ": "u", "ऊ": "u", "ए": "e", "ऐ": "ai", "ओ": "o", "औ": "au", "ऋ": "ri", "ा": "a", "ि": "i", "ी": "i", "ु": "u", "ू": "u", "े": "e", "ै": "ai", "ो": "o", "ौ": "au", "ृ": "ri", "ॉ": "o", "ं": "n", "ँ": "n" };
  function latin(s) {   // Hindi and Nepali letters to English ones; the silent "a" at the end of a word is left out
    s = s.normalize("NFD").replace(/़/g, ""); if (!/[\u0900-\u097F]/.test(s)) return s; var o = "", i, c, n;
    for (i = 0; i < s.length; i++) { c = s[i]; n = s[i + 1]; if (DV[c]) { o += DV[c]; if (n && !/[्ािीुूेैोौृॉ\s]/.test(n)) o += "a"; } else if (VW[c]) o += VW[c]; else if (c !== "्") o += c; } return o;
  }
  function key(s) { return latin(String(s || "")).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z]/g, ""); }
  function skel(k) { return k.replace(/ph/g, "f").replace(/w/g, "v").replace(/z/g, "j").replace(/ck|q/g, "k").replace(/chh?/g, "c").replace(/sh/g, "s").replace(/ee|ii|ie/g, "i").replace(/oo|ou/g, "u").replace(/aa|ah/g, "a").replace(/y/g, "i").replace(/(.)\1+/g, "$1").replace(/(.)h/g, "$1").replace(/[aeiou]+$/, "") || k; }
  RAW.split("\n").forEach(function (l) { var i = l.indexOf("|"), r = l.slice(0, i); REG[r] = []; l.slice(i + 1).split(";").forEach(function (x) { var a = x.split(","), z = { n: a[0], r: r, label: a[0] + (a[4] ? " (" + a[4] + ")" : "") + ", " + r, lat: a[1] / 100, lng: a[2] / 100, lv: +a[3] }, k = key(a[0]); z.k = k; z.s = skel(k); ALL.push(z); REG[r].push(z); (KEY[k] = KEY[k] || []).push(z); (SK[z.s] = SK[z.s] || []).push(z); }); });
  var OLD = { banaras: "varanasi", benares: "varanasi", kashi: "varanasi", allahabad: "prayagraj", ilahabad: "prayagraj", bombay: "mumbai", calcutta: "kolkata", bangalore: "bengaluru", madras: "chennai", gurgaon: "gurugram", baroda: "vadodara", poona: "pune", dilli: "delhi", kantipur: "kathmandu" };
  function near(a, b, m) {   // edit distance, given up above m
    if (Math.abs(a.length - b.length) > m) return m + 1; var p = [], i, j, q, d; for (j = 0; j <= b.length; j++) p[j] = j;
    for (i = 1; i <= a.length; i++) { q = [i]; for (j = 1, d = i; j <= b.length; j++) { q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); d = Math.min(d, q[j]); } if (d > m) return m + 1; p = q; } return p[b.length];
  }
  var big = function (a, b) { return b.lv - a.lv; };
  function find(w, o) {
    o = o || {}; var k = key(w), r = o.region, ok = function (z) { return !r || z.r === r; }, a; k = OLD[k] || k; if (k.length < 3) return [];
    a = (KEY[k] || []).filter(ok); if (a.length) return a.slice().sort(big);
    if (!o.loose || k.length < 4) return [];
    var s = skel(k); a = (SK[s] || []).filter(ok).sort(big); if (a.length) return a;
    var m = s.length > 6 ? 2 : 1; if (s.length < 4 && !r) return [];
    return ALL.filter(ok).map(function (z) { var d = z.s[0] === s[0] ? near(s, z.s, m) : 9; return d > m ? null : { z: z, d: d * 2 - z.lv * 0.35 }; }).filter(Boolean).sort(function (x, y) { return x.d - y.d; }).map(function (x) { return x.z; });
  }
  var NM = { "Nepal": "nepal|nepali|नेपाल|🇳🇵|নেপাল", "Bangladesh": "bangladesh|🇧🇩|বাংলাদেশ|बांग्लादेश", "Pakistan": "pakistan|🇵🇰|पाकिस्तान", "Sri Lanka": "sri ?lanka|🇱🇰|श्रीलंका", "Bhutan": "bhutan|🇧🇹|भूटान", "USA": "usa|america|united states|🇺🇸|अमेरिका", "UK": "uk|england|britain|🇬🇧", "Canada": "canada|🇨🇦|कनाडा", "Australia": "australia|🇦🇺", "UAE": "uae|emirates|🇦🇪", "Uttar Pradesh": "up|u\\.p\\.?|uttar ?pradesh|यूपी|उत्तर प्रदेश", "Bihar": "bihar|बिहार", "Madhya Pradesh": "mp|m\\.p\\.?|madhya ?pradesh|एमपी|मध्य प्रदेश", "Rajasthan": "rajasthan|राजस्थान", "Maharashtra": "maharashtra|mh|महाराष्ट्र", "Himachal Pradesh": "himachal(?: ?pradesh)?|h\\.?p\\.?|हिमाचल(?: प्रदेश)?", "Uttarakhand": "uttarakhand|uttrakhand|uk ?india|उत्तराखंड|उत्तराखण्ड", "Chhattisgarh": "chh?att?isgarh|cg|छत्तीसगढ़", "Jharkhand": "jharkhand|झारखंड|झारखण्ड", "West Bengal": "west ?bengal|w\\.?b\\.?|bengal|पश्चिम बंगाल|পশ্চিমবঙ্গ", "Haryana": "haryana|हरियाणा", "Punjab": "punjab|पंजाब", "Gujarat": "gujarat|गुजरात", "Odisha": "odisha|orissa|ओडिशा", "Assam": "assam|असम", "Jammu and Kashmir": "jammu (?:and|&) kashmir|j ?& ?k|kashmir|कश्मीर", "Andhra Pradesh": "andhra(?: ?pradesh)?", "Tamil Nadu": "tamil ?nadu", "Karnataka": "karnataka|कर्नाटक", "Kerala": "kerala|केरल", "Telangana": "telangana", "Goa": "goa" };
  Object.keys(REG).forEach(function (r) { if (!NM[r]) NM[r] = r.toLowerCase(); }); var RX = Object.keys(NM).filter(function (r) { return REG[r]; }).map(function (r) { return [r, new RegExp("(?<![\\p{L}\\p{M}])(?:" + NM[r] + ")(?![\\p{L}\\p{M}])", "iu")]; });
  function region(t) { t = String(t || "").normalize("NFC"); var b = null; RX.forEach(function (x) { var m = x[1].exec(t); if (/🇳|🇧|🇵|🇱|🇺|🇬|🇨|🇦/u.test(t) && !m) { NM[x[0]].split("|").forEach(function (f) { if (/^[\u{1F1E6}-\u{1F1FF}]{2}$/u.test(f) && t.indexOf(f) >= 0) m = { index: t.indexOf(f), 0: f }; }); } if (m && (!b || m[0].length > b.w.length)) b = { r: x[0], at: m.index, w: m[0] }; }); return b; }
  function top(r, n) { return (REG[r] || []).filter(function (z, i, a) { return !a.slice(0, i).some(function (y) { return Math.abs(y.lat - z.lat) + Math.abs(y.lng - z.lng) < 0.1; }); }).slice(0, n || 5); }
  return { find: find, region: region, top: top, latin: latin, size: ALL.length };
})();
