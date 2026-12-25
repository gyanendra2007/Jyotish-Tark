/* Jyotish Tark: Bengali pages whose scripts write Hindi (or, in the payment box, English) into the page.
   Words come from bn-words.js (tools/bn/rt.json). A text run is changed as it appears: whole sentence, then sentence with
   {} for the parts that change, then its pieces (split at · | ; and the dash), then single terms (planets, signs, months).
   Numbers inside changed text become Bengali numbers. The chat (.jt-ai) and [data-bn-skip] are left alone. */
(function () {
  "use strict";
  if (document.documentElement.lang !== "bn" || !window.JT_BNW) return;
  var W = window.JT_BNW, DEV = /[\u0900-\u0963\u0966-\u097F]/, TERM = {
    "सूर्य": "সূর্য", "चंद्र": "চন্দ্র", "चंद्रमा": "চন্দ্র", "मंगल": "মঙ্গল", "बुध": "বুধ", "गुरु": "বৃহস্পতি", "बृहस्पति": "বৃহস্পতি", "शुक्र": "শুক্র", "शनि": "শনি", "राहु": "রাহু", "केतु": "কেতু", "लग्न": "লগ্ন",
    "मेष": "মেষ", "वृषभ": "বৃষ", "मिथुन": "মিথুন", "कर्क": "কর্কট", "सिंह": "সিংহ", "कन्या": "কন্যা", "तुला": "তুলা", "वृश्चिक": "বৃশ্চিক", "धनु": "ধনু", "मकर": "মকর", "कुंभ": "কুম্ভ", "मीन": "মীন",
    "अश्विनी": "অশ্বিনী", "भरणी": "ভরণী", "कृत्तिका": "কৃত্তিকা", "रोहिणी": "রোহিণী", "मृगशिरा": "মৃগশিরা", "आर्द्रा": "আর্দ্রা", "पुनर्वसु": "পুনর্বসু", "पुष्य": "পুষ্যা", "आश्लेषा": "অশ্লেষা", "मघा": "মঘা", "पूर्वाफाल्गुनी": "পূর্বফাল্গুনী", "उत्तराफाल्गुनी": "উত্তরফাল্গুনী", "हस्त": "হস্তা", "चित्रा": "চিত্রা", "स्वाति": "স্বাতী", "विशाखा": "বিশাখা", "अनुराधा": "অনুরাধা", "ज्येष्ठा": "জ্যেষ্ঠা", "मूल": "মূলা", "पूर्वाषाढ़ा": "পূর্বাষাঢ়া", "उत्तराषाढ़ा": "উত্তরাষাঢ়া", "श्रवण": "শ্রবণা", "धनिष्ठा": "ধনিষ্ঠা", "शतभिषा": "শতভিষা", "पूर्वाभाद्रपद": "পূর্বভাদ্রপদ", "उत्तराभाद्रपद": "উত্তরভাদ্রপদ", "रेवती": "রেবতী",
    "जनवरी": "জানুয়ারি", "फ़रवरी": "ফেব্রুয়ারি", "मार्च": "মার্চ", "अप्रैल": "এপ্রিল", "मई": "মে", "जून": "জুন", "जुलाई": "জুলাই", "अगस्त": "আগস্ট", "सितंबर": "সেপ্টেম্বর", "अक्टूबर": "অক্টোবর", "नवंबर": "নভেম্বর", "दिसंबर": "ডিসেম্বর",
    "रविवार": "রবিবার", "सोमवार": "সোমবার", "मंगलवार": "মঙ্গলবার", "बुधवार": "বুধবার", "गुरुवार": "বৃহস্পতিবার", "शुक्रवार": "শুক্রবার", "शनिवार": "শনিবার",
    "लखनऊ": "লখনউ", "वक्री": "বক্রী", "कोलकाता": "কলকাতা", "हाँ": "হ্যাঁ", "नहीं": "না", "और": "ও", "है": "আছে", "भाव": "ভাব", "राशि": "রাশি", "वर्ष": "বছর", "पहले": "১ম", "दूसरे": "২য়", "तीसरे": "৩য়", "चौथे": "৪র্থ", "पाँचवें": "৫ম", "छठे": "৬ষ্ঠ", "सातवें": "৭ম", "आठवें": "৮ম", "नौवें": "৯ম", "दसवें": "১০ম", "ग्यारहवें": "১১শ", "बारहवें": "১২শ"
  };
  function flat(s) { return s.replace(/\s+/g, " ").replace(/\s*[—–:]\s+/g, ", ").trim(); }
  function bd(s) { return s.replace(/\d/g, function (d) { return "০১২৩৪৫৬৭৮৯"[d]; }); }
  var EX = {}, RX = [], memo = {};
  Object.keys(W).forEach(function (k) {
    if (k.indexOf("{}") < 0) { EX[flat(k)] = W[k]; return; }
    var src = flat(k).split("{}").map(function (x) { return x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }).join("(.*?)");
    RX.push([new RegExp("^" + src + "$"), W[k], k.length]);
  });
  RX.sort(function (a, b) { return b[2] - a[2]; });
  function part(s) {   // a value inside a sentence: a name, number or list
    if (!DEV.test(s)) return bd(s); var t = whole(s); if (t != null) return t;
    s = s.replace(/(\d+)(?:ठा|ठे|ठी|रा|रे|री|था|थे|थी|ला|ले|ली|वाँ|वें|वीं)(?![\u0900-\u097F])/g, function (x, d) { return d + (+d === 1 || +d === 5 || (+d > 6 && +d < 11) ? "ম" : +d === 2 || +d === 3 ? "য়" : +d === 4 ? "র্থ" : +d === 6 ? "ষ্ঠ" : "শ"); });
    return bd(s.replace(/\(व\)/g, "(ব)").replace(/[\u0900-\u0963\u0966-\u097F]+/g, function (w) { return TERM[w] || EX[w] || w; }).replace(/\s+-(?=[\u0980-\u09FF])/g, "-"));
  }
  function whole(s) {
    var f = flat(s); if (Object.prototype.hasOwnProperty.call(EX, f)) return EX[f]; if (TERM[f]) return TERM[f];
    for (var i = 0; i < RX.length; i++) { var m = f.match(RX[i][0]); if (m) { var n = 0, v = m.slice(1).map(part); return RX[i][1].replace(/\{(\d?)\}/g, function (x, d) { return v[d ? d - 1 : n++]; }); } }
    return null;
  }
  function tr(s) {
    if (memo[s] != null) return memo[s];
    var t = whole(s), h = t == null && s.match(/^([,;·]\s+|[^\u0900-\u097F,।?!]{1,40},\s+)([\u0900-\u097F][\s\S]*)$/);   // "Priya, <sentence>" or ", <sentence>" after a name
    if (h) { t = whole(h[2]); if (t != null) return (memo[s] = h[1] + t); }
    if (t == null && DEV.test(s)) {
      var ss = s.match(/[^।.?!]+[।.?!]*\s*/g) || [];
      if (ss.length > 1) { var ok = 0, js = ss.map(function (x) { var y = x.trim(), z = DEV.test(y) ? whole(y) : y; if (z == null && /[।.]$/.test(y)) { z = whole(y.slice(0, -1)); if (z != null) z += "।"; } if (z == null) { z = y; } else ok++; return z; }); if (ok === ss.length) return (memo[s] = js.join(" ")); }
      t = s.split(/(\s*[·|;]\s*|:\s+|\s+[—–]\s+|,\s+)/).map(function (p, i) { if (i % 2 || !DEV.test(p)) return p; var x = whole(p); return x != null ? x : part(p); }).join("");
    }
    if (t != null && DEV.test(t) && s.split(" ").length > 7) t = null;   // a long Hindi sentence is never shown half changed (an answer the visitor asked for in Hindi)
    return (memo[s] = t == null ? s : t);
  }
  window.JT_BNR = tr;
  var SKIP = ".jt-ai,.jt-bot,[data-bn-skip],script,style,textarea,.jt-review,#jt-reviews article";
  function node(n) {
    if (n.nodeType === 3) {
      var v = n.nodeValue; if (!v || !/\S/.test(v)) return; var dev = DEV.test(v); if (!dev && !EX[flat(v)]) return;
      if (n.parentElement && n.parentElement.closest(SKIP)) return;
      var t = tr(v.trim()); if (t !== v.trim()) n.nodeValue = (/^[-;,।]/.test(t) ? "" : v.match(/^\s*/)[0]) + t + v.match(/\s*$/)[0]; return;
    }
    if (n.nodeType !== 1 || n.matches(SKIP)) return;
    ["placeholder", "aria-label", "title", "alt"].forEach(function (a) { var x = n.getAttribute(a); if (x && DEV.test(x)) { var y = tr(x.trim()); if (y !== x) n.setAttribute(a, y); } });
    for (var c = n.firstChild; c; c = c.nextSibling) node(c);
  }
  var ob = new MutationObserver(function (L) {
    L.forEach(function (m) { if (m.type === "characterData") node(m.target); else if (m.type === "attributes") { if (m.target.nodeType === 1 && DEV.test(m.target.getAttribute(m.attributeName) || "") && !m.target.closest(SKIP)) { var y = tr(m.target.getAttribute(m.attributeName).trim()); if (y !== m.target.getAttribute(m.attributeName)) m.target.setAttribute(m.attributeName, y); } } else m.addedNodes.forEach(function (n) { if (n.isConnected && !(n.parentElement && n.parentElement.closest(SKIP))) node(n); }); });
  });
  ob.observe(document.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ["placeholder", "aria-label", "title"] });
})();
