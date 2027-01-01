/* Jyotish Tark — the greeting of the day for the AI chat, the calls and the tarot page.
   Dates: fixed days, and 2027 festivals checked against the site's own panchang (tithi) and public calendars. 2028: add before the year ends.
   Said once a day on one device, never beside a question about grief, illness, court, debt or a quarrel. */
(function () {
  "use strict";
  var Y = { // every year
    "01-01": ["नए साल की हार्दिक शुभकामनाएँ", "Happy New Year", "নতুন বছরের শুভেচ্ছা"], "01-26": ["गणतंत्र दिवस की शुभकामनाएँ", "Happy Republic Day", "প্রজাতন্ত্র দিবসের শুভেচ্ছা", "IN"],
    "08-15": ["स्वतंत्रता दिवस की शुभकामनाएँ", "Happy Independence Day", "স্বাধীনতা দিবসের শুভেচ্ছা", "IN"], "12-25": ["क्रिसमस की शुभकामनाएँ", "Merry Christmas", "বড়দিনের শুভেচ্ছা"] };
  Y["01-02"] = Y["01-03"] = Y["01-01"];
  var D = {
    "2027-01-14": ["लोहड़ी की शुभकामनाएँ", "Happy Lohri", "লোহরির শুভেচ্ছা"], "2027-01-15": ["मकर संक्रांति की शुभकामनाएँ", "Happy Makar Sankranti", "মকর সংক্রান্তির শুভেচ্ছা"],
    "2027-02-11": ["वसंत पंचमी और सरस्वती पूजा की शुभकामनाएँ", "Happy Vasant Panchami", "সরস্বতী পূজার শুভেচ্ছা"], "2027-03-06": ["महाशिवरात्रि की शुभकामनाएँ", "Happy Mahashivratri", "মহাশিবরাত্রির শুভেচ্ছা"],
    "2027-03-21": ["होलिका दहन और होली की शुभकामनाएँ", "Happy Holi", "দোলের শুভেচ্ছা"], "2027-03-22": ["होली की हार्दिक शुभकामनाएँ", "Happy Holi", "দোলের শুভেচ্ছা"],
    "2027-04-07": ["नवरात्रि और हिंदू नव वर्ष की शुभकामनाएँ", "Happy Chaitra Navratri and Hindu New Year", "চৈত্র নবরাত্রির শুভেচ্ছা"], "2027-04-14": ["नेपाली नव वर्ष 2084 की शुभकामनाएँ", "Happy Nepali New Year 2084", "নেপালি নববর্ষের শুভেচ্ছা", "NP"],
    "2027-04-15": ["राम नवमी की शुभकामनाएँ", "Happy Ram Navami", "রাম নবমীর শুভেচ্ছা"], "2027-05-09": ["अक्षय तृतीया की शुभकामनाएँ", "Happy Akshaya Tritiya", "অক্ষয় তৃতীয়ার শুভেচ্ছা"],
    "2027-07-18": ["गुरु पूर्णिमा की शुभकामनाएँ", "Happy Guru Purnima", "গুরু পূর্ণিমার শুভেচ্ছা"], "2027-08-17": ["रक्षाबंधन की शुभकामनाएँ", "Happy Raksha Bandhan", "রাখি বন্ধনের শুভেচ্ছা"],
    "2027-08-25": ["जन्माष्टमी की शुभकामनाएँ", "Happy Janmashtami", "জন্মাষ্টমীর শুভেচ্ছা"], "2027-09-04": ["गणेश चतुर्थी की शुभकामनाएँ", "Happy Ganesh Chaturthi", "গণেশ চতুর্থীর শুভেচ্ছা"],
    "2027-09-30": ["शारदीय नवरात्रि की शुभकामनाएँ", "Happy Navratri", "নবরাত্রির শুভেচ্ছা"], "2027-10-09": ["विजयादशमी की हार्दिक शुभकामनाएँ", "Happy Dussehra", "বিজয়া দশমীর শুভেচ্ছা"],
    "2027-10-18": ["करवा चौथ की शुभकामनाएँ", "Happy Karwa Chauth", "করবা চৌথের শুভেচ্ছা", "IN"], "2027-10-27": ["धनतेरस की शुभकामनाएँ", "Happy Dhanteras", "ধনতেরসের শুভেচ্ছা"],
    "2027-10-28": ["दीपावली की शुभकामनाएँ", "Happy Diwali", "দীপাবলির শুভেচ্ছা"], "2027-10-29": ["दीपावली की हार्दिक शुभकामनाएँ", "Happy Diwali", "দীপাবলির শুভেচ্ছা"],
    "2027-10-30": ["गोवर्धन पूजा की शुभकामनाएँ", "Happy Govardhan Puja", "গোবর্ধন পূজার শুভেচ্ছা"], "2027-10-31": ["भाई दूज की शुभकामनाएँ", "Happy Bhai Dooj", "ভাইফোঁটার শুভেচ্ছা"],
    "2027-11-04": ["छठ पूजा की शुभकामनाएँ", "Happy Chhath Puja", "ছট পূজার শুভেচ্ছা"] };
  var SAD = /मृत्यु|मौत|देहांत|गुज़र|गुजर गए|मर (गए|गई|गया)|बीमार|कैंसर|अस्पताल|तलाक|मुक़?दम|कोर्ट|कर्ज़?|धोखा|ब्रेकअप|रो (रही|रहा)|परेशान|दुखी|अकेल|डिप्रेशन|मारपीट|\b(death|died|dead|passed away|cancer|hospital|illness|sick|divorce|court|debt|loan|breakup|cheat\w*|depress\w*|alone|crying|abuse)\b|talaq|talak|maut|dehant|guzar|bimar|bimari|karz|karj|dhokh|pareshan|dukhi|akel[ai]|ro rah[ai]|মৃত্যু|মারা|অসুস্থ|ক্যান্সার|ডিভোর্স|মামলা|ঋণ|একা|কষ্ট/i;
  var i = { hi: 0, en: 1, bn: 2 };
  function zone() { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch (e) { return ""; } }
  function ymd(t) { var d = t || new Date(); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  // det: the birth details, only when the visitor has said that they are their own
  function today(lang, det, t) {
    var k = ymd(t), z = zone(), c = /Kathmandu|Katmandu/.test(z) ? "NP" : /Kolkata|Calcutta/.test(z) ? "IN" : "", j = i[lang] || 0;
    if (det && String(det.dob || "").slice(5) === k.slice(5)) return ["जन्मदिन की बहुत-बहुत शुभकामनाएँ", "Happy birthday", "জন্মদিনের অনেক শুভেচ্ছা"][j];
    var x = D[k] || Y[k.slice(5)]; return x && (!x[3] || x[3] === c) ? x[j] : "";
  }
  function once(where, lang, q, det) {
    if (SAD.test(q || "")) return ""; var w = today(lang, det); if (!w) return "";
    try { var key = "jt-wish-" + where, v = ymd() + w; if (localStorage.getItem(key) === v) return ""; localStorage.setItem(key, v); } catch (e) { return ""; }
    return w;
  }
  window.JTWish = { today: today, once: once, sad: function (q) { return SAD.test(q || ""); } };
})();
