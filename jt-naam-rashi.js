/* "नाम से राशि जानें" — name (Hindi or English) → first syllable → nakshatra pada → rashi.
   Uses the same pada letters as jt-calc.js (traditional Avakahada chakra). For English input, letters that can be read
   two ways (t = ट/त, d = ड/द, n = न/ण, sh = श/ष …) give every possible match, so the person picks the right one. */
(function () {
  "use strict";
  var R = document.getElementById("nrBox"); if (!R) return;
  var EN = R.getAttribute("data-lang") === "en";
  var PADA = [["चू","चे","चो","ला"],["ली","लू","ले","लो"],["अ","इ","उ","ए"],["ओ","वा","वी","वू"],["वे","वो","का","की"],["कू","घ","ङ","छ"],["के","को","हा","ही"],["हू","हे","हो","डा"],["डी","डू","डे","डो"],["मा","मी","मू","मे"],["मो","टा","टी","टू"],["टे","टो","पा","पी"],["पू","ष","ण","ठ"],["पे","पो","रा","री"],["रू","रे","रो","ता"],["ती","तू","ते","तो"],["ना","नी","नू","ने"],["नो","या","यी","यू"],["ये","यो","भा","भी"],["भू","धा","फा","ढा"],["भे","भो","जा","जी"],["खी","खू","खे","खो"],["गा","गी","गू","गे"],["गो","सा","सी","सू"],["से","सो","दा","दी"],["दू","थ","झ","ञ"],["दे","दो","चा","ची"]];
  var NAK = ["अश्विनी","भरणी","कृत्तिका","रोहिणी","मृगशिरा","आर्द्रा","पुनर्वसु","पुष्य","आश्लेषा","मघा","पूर्वा फाल्गुनी","उत्तरा फाल्गुनी","हस्त","चित्रा","स्वाती","विशाखा","अनुराधा","ज्येष्ठा","मूल","पूर्वाषाढ़ा","उत्तराषाढ़ा","श्रवण","धनिष्ठा","शतभिषा","पूर्वा भाद्रपद","उत्तरा भाद्रपद","रेवती"];
  var NAKE = ["Ashwini","Bharani","Krittika","Rohini","Mrigashira","Ardra","Punarvasu","Pushya","Ashlesha","Magha","Purva Phalguni","Uttara Phalguni","Hasta","Chitra","Swati","Vishakha","Anuradha","Jyeshtha","Mula","Purva Ashadha","Uttara Ashadha","Shravana","Dhanishta","Shatabhisha","Purva Bhadrapada","Uttara Bhadrapada","Revati"];
  var RAS = ["मेष","वृषभ","मिथुन","कर्क","सिंह","कन्या","तुला","वृश्चिक","धनु","मकर","कुंभ","मीन"], RASE = ["Aries","Taurus","Gemini","Cancer","Leo","Virgo","Libra","Scorpio","Sagittarius","Capricorn","Aquarius","Pisces"];
  var SLUG = ["mesh","vrishabh","mithun","kark","singh","kanya","tula","vrishchik","dhanu","makar","kumbh","meen"];
  // romanisation of each consonant (several spellings) and matra
  var CON = { "च":["ch","c"],"ल":["l"],"व":["v","w","b"],"क":["k","q","c"],"घ":["gh"],"ङ":["ng"],"छ":["chh","chh","ch"],"ह":["h"],"ड":["d"],"म":["m"],"ट":["t"],"प":["p"],"ष":["sh","s"],"ण":["n"],"ठ":["th"],"र":["r"],"त":["t"],"न":["n"],"य":["y"],"भ":["bh"],"ध":["dh"],"फ":["ph","f"],"ढ":["dh"],"ज":["j","z"],"ख":["kh"],"ग":["g"],"स":["s"],"द":["d"],"थ":["th"],"झ":["jh"],"ञ":["ny"] };
  var MAT = { "":["a",""],"ा":["aa","a"],"ि":["i"],"ी":["ee","i"],"ु":["u"],"ू":["oo","u"],"े":["e"],"ो":["o"] };
  var IND = { "अ":["a"],"इ":["i","e"],"उ":["u"],"ए":["e"],"ओ":["o"] };
  var list = [];
  PADA.forEach(function (row, n) { row.forEach(function (ak, p) {
    var ri = Math.floor((n * 4 + p) / 9), roms = [];
    if (IND[ak]) roms = IND[ak]; else { var c = ak[0], m = ak.slice(1); (CON[c] || []).forEach(function (cr) { (MAT[m] || [""]).forEach(function (mr) { roms.push(cr + mr); }); }); }
    list.push({ ak: ak, n: n, p: p + 1, ri: ri, roms: roms });
  }); });
  var norm = function (s) { return s.replace(/ी/g, "ि").replace(/ू/g, "ु").replace(/[ंँ़]/g, ""); };
  var MATRAS = "ािीुूेैोौृ";
  // first syllable of a Devanagari name: consonant (+ matra, or the inherent "a" read as "ा"); a conjunct (प्र, क्ष) keeps
  // the first consonant with the vowel of the syllable; श is read both as ष and स.
  function syl(k) {
    var c = k[0], i = 1;
    if (k[1] === "्") i = 3;
    var m = MATRAS.indexOf(k[i]) >= 0 ? k[i] : "";
    if ("अइउएओआईऊऐऔ".indexOf(c) >= 0) return [{ "आ": "अ", "ई": "इ", "ऊ": "उ", "ऐ": "ए", "औ": "ओ" }[c] || c];
    if (m === "ृ") m = "ि";
    var mm = m === "" ? "ा" : m, base = [c + mm, c];
    if (c === "श") base = ["ष", "स" + mm];
    return base.map(norm);
  }
  function find(name) {
    if (window.JTNaam) return window.JTNaam.find(name).map(function (x) { return { ak: x.ak, n: x.nak - 1, p: x.pada, ri: x.sign - 1 }; });
    name = String(name || "").trim(); if (!name) return [];
    if (/[ऀ-ॿ]/.test(name)) {
      var cands = syl(norm(name)), hits = [];
      cands.forEach(function (kk) { list.forEach(function (x) { if (norm(x.ak) === kk && hits.indexOf(x) < 0) hits.push(x); }); });
      if (hits.length) return hits;
      var k = norm(name), best = 0, out = [];
      list.forEach(function (x) { var a = norm(x.ak); if (k.indexOf(a) === 0) { if (a.length > best) { best = a.length; out = [x]; } else if (a.length === best) out.push(x); } });
      return out;
    }
    var l = name.toLowerCase().replace(/[^a-z]/g, ""), bestL = 0, res = [];
    if (/^[bcdfgjkmpstv][rl]/.test(l) && !/^(ch|sh|th|kh|gh|bh|dh|ph|jh)/.test(l)) l = l[0] + l.slice(2); // Priya → piya
    if (/^ksh/.test(l)) l = "k" + l.slice(3);
    if (/^sh/.test(l)) { var A = find("ष"), B = find("स" + ({ a: "ा", i: "ी", u: "ू", e: "े", o: "ो" }[l[2]] || "ा")); return A.concat(B.filter(function (x) { return A.indexOf(x) < 0; })); }
    list.forEach(function (x) { x.roms.forEach(function (r) { if (r && l.indexOf(r) === 0) { if (r.length > bestL) { bestL = r.length; res = [x]; } else if (r.length === bestL && res.indexOf(x) < 0) res.push(x); } }); });
    return res;
  }
  var inp = document.getElementById("nrIn"), out = document.getElementById("nrOut"), P = EN ? "en/" : "";
  function show() {
    var r = find(inp.value);
    if (!inp.value.trim()) { out.innerHTML = ""; return; }
    if (!r.length) { out.innerHTML = "<p>" + (EN ? "No match — try writing the name in Hindi (Devanagari)." : "मेल नहीं मिला — नाम हिंदी (देवनागरी) में लिखकर देखें।") + "</p>"; return; }
    out.innerHTML = (r.length > 1 ? "<p>" + (EN ? "This spelling can be read in more than one way — pick the first sound of the name:" : "इस वर्तनी से पहला अक्षर एक से ज़्यादा तरह पढ़ा जा सकता है — नाम की पहली ध्वनि के अनुसार चुनें:") + "</p>" : "") +
      '<div class="nr-res">' + r.map(function (x) {
        return '<a class="nr-c" href="' + P + SLUG[x.ri] + '-rashi.html"><b>' + x.ak + "</b><span>" + (EN ? RASE[x.ri] + " sign" : RAS[x.ri] + " राशि") + "</span><small>" + (EN ? NAKE[x.n] + " · pada " + x.p : NAK[x.n] + " नक्षत्र · चरण " + x.p) + "</small></a>";
      }).join("") + "</div><p class=\"nr-note\">" + (EN ? "This is the name sign (naam rashi) by the first sound. Your real Moon sign comes from the birth date, time and place." : "यह नाम के पहले अक्षर से निकली ‘नाम राशि’ है। असली (चंद्र) राशि जन्म तिथि, समय और स्थान से निकलती है — नीचे का कैलकुलेटर देखें।") + "</p>";
    try { if (window.gtag) window.gtag("event", "naam_rashi", {}); } catch (e) { /* */ }
  }
  document.getElementById("nrForm").addEventListener("submit", function (e) { e.preventDefault(); show(); });
  inp.addEventListener("input", function () { if (out.innerHTML) show(); });
  window.JT_NAAM_RASHI = find;
})();
