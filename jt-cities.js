/* jt-cities.js — which place the panchang is shown for.
   Order: the visitor's own choice (saved on this device) → their device time zone → Lucknow.
   A "my location" option uses the browser's location once, rounded to ~1 km, stored only on this device. */
(function () {
  var C = [["lucknow","लखनऊ","Lucknow",26.8467,80.9462,"Asia/Kolkata"],["delhi","दिल्ली","Delhi",28.6139,77.209,"Asia/Kolkata"],["mumbai","मुंबई","Mumbai",19.076,72.8777,"Asia/Kolkata"],["kolkata","कोलकाता","Kolkata",22.5726,88.3639,"Asia/Kolkata"],["chennai","चेन्नई","Chennai",13.0827,80.2707,"Asia/Kolkata"],["bengaluru","बेंगलुरु","Bengaluru",12.9716,77.5946,"Asia/Kolkata"],["hyderabad","हैदराबाद","Hyderabad",17.385,78.4867,"Asia/Kolkata"],["pune","पुणे","Pune",18.5204,73.8567,"Asia/Kolkata"],["ahmedabad","अहमदाबाद","Ahmedabad",23.0225,72.5714,"Asia/Kolkata"],["surat","सूरत","Surat",21.1702,72.8311,"Asia/Kolkata"],["jaipur","जयपुर","Jaipur",26.9124,75.7873,"Asia/Kolkata"],["kanpur","कानपुर","Kanpur",26.4499,80.3319,"Asia/Kolkata"],["varanasi","वाराणसी","Varanasi",25.3176,82.9739,"Asia/Kolkata"],["prayagraj","प्रयागराज","Prayagraj",25.4358,81.8463,"Asia/Kolkata"],["gorakhpur","गोरखपुर","Gorakhpur",26.7606,83.3732,"Asia/Kolkata"],["agra","आगरा","Agra",27.1767,78.0081,"Asia/Kolkata"],["ayodhya","अयोध्या","Ayodhya",26.7922,82.1998,"Asia/Kolkata"],["patna","पटना","Patna",25.5941,85.1376,"Asia/Kolkata"],["ranchi","रांची","Ranchi",23.3441,85.3096,"Asia/Kolkata"],["bhopal","भोपाल","Bhopal",23.2599,77.4126,"Asia/Kolkata"],["indore","इंदौर","Indore",22.7196,75.8577,"Asia/Kolkata"],["ujjain","उज्जैन","Ujjain",23.1765,75.7885,"Asia/Kolkata"],["nagpur","नागपुर","Nagpur",21.1458,79.0882,"Asia/Kolkata"],["raipur","रायपुर","Raipur",21.2514,81.6296,"Asia/Kolkata"],["chandigarh","चंडीगढ़","Chandigarh",30.7333,76.7794,"Asia/Kolkata"],["dehradun","देहरादून","Dehradun",30.3165,78.0322,"Asia/Kolkata"],["guwahati","गुवाहाटी","Guwahati",26.1445,91.7362,"Asia/Kolkata"],["new-york","न्यूयॉर्क","New York",40.7128,-74.006,"America/New_York"],["new-jersey","न्यू जर्सी","New Jersey",40.7357,-74.1724,"America/New_York"],["chicago","शिकागो","Chicago",41.8781,-87.6298,"America/Chicago"],["houston","ह्यूस्टन","Houston",29.7604,-95.3698,"America/Chicago"],["bay-area","सैन फ़्रांसिस्को बे एरिया","San Francisco Bay Area",37.3382,-121.8863,"America/Los_Angeles"],["toronto","टोरंटो","Toronto",43.6532,-79.3832,"America/Toronto"],["london","लंदन","London",51.5072,-0.1276,"Europe/London"],["dubai","दुबई","Dubai",25.2048,55.2708,"Asia/Dubai"],["singapore","सिंगापुर","Singapore",1.3521,103.8198,"Asia/Singapore"],["sydney","सिडनी","Sydney",-33.8688,151.2093,"Australia/Sydney"],["melbourne","मेलबर्न","Melbourne",-37.8136,144.9631,"Australia/Melbourne"],["noida","नोएडा / गाज़ियाबाद","Noida / Ghaziabad",28.5355,77.391,"Asia/Kolkata"],["haridwar","हरिद्वार","Haridwar",29.9457,78.1642,"Asia/Kolkata"],["rishikesh","ऋषिकेश","Rishikesh",30.0869,78.2676,"Asia/Kolkata"],["mathura","मथुरा / वृंदावन","Mathura / Vrindavan",27.4924,77.6737,"Asia/Kolkata"],["meerut","मेरठ","Meerut",28.9845,77.7064,"Asia/Kolkata"],["bareilly","बरेली","Bareilly",28.367,79.4304,"Asia/Kolkata"],["aligarh","अलीगढ़","Aligarh",27.8974,78.088,"Asia/Kolkata"],["moradabad","मुरादाबाद","Moradabad",28.8386,78.7733,"Asia/Kolkata"],["jhansi","झाँसी","Jhansi",25.4484,78.5685,"Asia/Kolkata"],["gwalior","ग्वालियर","Gwalior",26.2183,78.1828,"Asia/Kolkata"],["jabalpur","जबलपुर","Jabalpur",23.1815,79.9864,"Asia/Kolkata"],["kota","कोटा","Kota",25.2138,75.8648,"Asia/Kolkata"],["udaipur","उदयपुर","Udaipur",24.5854,73.7125,"Asia/Kolkata"],["jodhpur","जोधपुर","Jodhpur",26.2389,73.0243,"Asia/Kolkata"],["vadodara","वडोदरा","Vadodara",22.3072,73.1812,"Asia/Kolkata"],["rajkot","राजकोट","Rajkot",22.3039,70.8022,"Asia/Kolkata"],["nashik","नासिक","Nashik",19.9975,73.7898,"Asia/Kolkata"],["sambhajinagar","छत्रपति संभाजीनगर (औरंगाबाद)","Chhatrapati Sambhajinagar (Aurangabad)",19.8762,75.3433,"Asia/Kolkata"],["visakhapatnam","विशाखापत्तनम","Visakhapatnam",17.6868,83.2185,"Asia/Kolkata"],["vijayawada","विजयवाड़ा","Vijayawada",16.5062,80.648,"Asia/Kolkata"],["tirupati","तिरुपति","Tirupati",13.6288,79.4192,"Asia/Kolkata"],["coimbatore","कोयंबटूर","Coimbatore",11.0168,76.9558,"Asia/Kolkata"],["madurai","मदुरै","Madurai",9.9252,78.1198,"Asia/Kolkata"],["kochi","कोच्चि","Kochi",9.9312,76.2673,"Asia/Kolkata"],["thiruvananthapuram","तिरुवनंतपुरम","Thiruvananthapuram",8.5241,76.9366,"Asia/Kolkata"],["mysuru","मैसूरु","Mysuru",12.2958,76.6394,"Asia/Kolkata"],["bhubaneswar","भुवनेश्वर","Bhubaneswar",20.2961,85.8245,"Asia/Kolkata"],["puri","पुरी","Puri",19.8135,85.8312,"Asia/Kolkata"],["jamshedpur","जमशेदपुर","Jamshedpur",22.8046,86.2029,"Asia/Kolkata"],["dhanbad","धनबाद","Dhanbad",23.7957,86.4304,"Asia/Kolkata"],["gaya","गया","Gaya",24.7914,85.0002,"Asia/Kolkata"],["muzaffarpur","मुज़फ़्फ़रपुर","Muzaffarpur",26.1209,85.3647,"Asia/Kolkata"],["bhagalpur","भागलपुर","Bhagalpur",25.2425,86.9842,"Asia/Kolkata"],["darbhanga","दरभंगा","Darbhanga",26.1542,85.8918,"Asia/Kolkata"],["siliguri","सिलीगुड़ी","Siliguri",26.7271,88.3953,"Asia/Kolkata"],["amritsar","अमृतसर","Amritsar",31.634,74.8723,"Asia/Kolkata"],["ludhiana","लुधियाना","Ludhiana",30.901,75.8573,"Asia/Kolkata"],["jammu","जम्मू","Jammu",32.7266,74.857,"Asia/Kolkata"],["shimla","शिमला","Shimla",31.1048,77.1734,"Asia/Kolkata"],["kathmandu","काठमांडू","Kathmandu",27.7172,85.324,"Asia/Kathmandu"],["pokhara","पोखरा","Pokhara",28.2096,83.9856,"Asia/Kathmandu"],["biratnagar","विराटनगर","Biratnagar",26.4525,87.2718,"Asia/Kathmandu"],["birgunj","वीरगंज","Birgunj",27.0104,84.877,"Asia/Kathmandu"],["janakpur","जनकपुर","Janakpur",26.7288,85.9263,"Asia/Kathmandu"],["los-angeles","लॉस एंजेलिस","Los Angeles",34.0522,-118.2437,"America/Los_Angeles"],["seattle","सिएटल","Seattle",47.6062,-122.3321,"America/Los_Angeles"],["dallas","डलास","Dallas",32.7767,-96.797,"America/Chicago"],["atlanta","अटलांटा","Atlanta",33.749,-84.388,"America/New_York"],["washington-dc","वॉशिंगटन डीसी","Washington DC",38.9072,-77.0369,"America/New_York"],["vancouver","वैंकूवर","Vancouver",49.2827,-123.1207,"America/Vancouver"],["leicester","लेस्टर","Leicester",52.6369,-1.1398,"Europe/London"],["birmingham","बर्मिंघम","Birmingham (UK)",52.4862,-1.8904,"Europe/London"],["auckland","ऑकलैंड","Auckland",-36.8485,174.7633,"Pacific/Auckland"],["perth","पर्थ","Perth",-31.9505,115.8605,"Australia/Perth"],["brisbane","ब्रिस्बेन","Brisbane",-27.4698,153.0251,"Australia/Brisbane"],["kuala-lumpur","कुआलालंपुर","Kuala Lumpur",3.139,101.6869,"Asia/Kuala_Lumpur"],["hong-kong","हांगकांग","Hong Kong",22.3193,114.1694,"Asia/Hong_Kong"],["doha","दोहा","Doha",25.2854,51.531,"Asia/Qatar"],["muscat","मस्कट","Muscat",23.588,58.3829,"Asia/Muscat"],["kuwait","कुवैत","Kuwait City",29.3759,47.9774,"Asia/Kuwait"],["riyadh","रियाद","Riyadh",24.7136,46.6753,"Asia/Riyadh"],["nairobi","नैरोबी","Nairobi",-1.2921,36.8219,"Africa/Nairobi"],["durban","डरबन","Durban",-29.8587,31.0218,"Africa/Johannesburg"],["johannesburg","जोहान्सबर्ग","Johannesburg",-26.2041,28.0473,"Africa/Johannesburg"],["mauritius","मॉरीशस (पोर्ट लुई)","Mauritius (Port Louis)",-20.1609,57.5012,"Indian/Mauritius"],["fiji","फ़िजी (सुवा)","Fiji (Suva)",-18.1416,178.4419,"Pacific/Fiji"],["trinidad","त्रिनिदाद (पोर्ट ऑफ़ स्पेन)","Trinidad (Port of Spain)",10.6549,-61.5019,"America/Port_of_Spain"],["guyana","गयाना (जॉर्जटाउन)","Guyana (Georgetown)",6.8013,-58.1551,"America/Guyana"],["suriname","सूरीनाम (पारामारिबो)","Suriname (Paramaribo)",5.852,-55.2038,"America/Paramaribo"]];
  var KEY = "jt_city";
  function tzNow() { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch (e) { return ""; } }
  function off(tz) { try { var d = new Date(), s = d.toLocaleString("en-US", { timeZone: tz }); return Math.round((new Date(s) - new Date(d.toLocaleString("en-US", { timeZone: "UTC" }))) / 60000); } catch (e) { return null; } }
  function mk(r, auto) { return { slug: r[0], hi: r[1], en: r[2], lat: r[3], lng: r[4], tz: r[5], tzLabel: r[5] === "Asia/Kolkata" ? "IST" : r[2] + " time", auto: !!auto }; }
  function bySlug(s) { for (var i = 0; i < C.length; i++) if (C[i][0] === s) return C[i]; return null; }
  function saved() {
    try { var v = localStorage.getItem(KEY); if (!v) return null;
      if (v.charAt(0) === "{") { var o = JSON.parse(v); if (typeof o.lat === "number" && o.tz) { o.slug = "geo"; o.tzLabel = "local time"; return o; } return null; }
      var r = bySlug(v); return r ? mk(r) : null; } catch (e) { return null; }
  }
  function guess() {
    var tz = tzNow();
    if (!tz || tz === "Asia/Kolkata" || tz === "Asia/Calcutta") return mk(C[0], true);
    var i, best = null;
    for (i = 0; i < C.length; i++) if (C[i][5] === tz) return mk(C[i], true);
    // no city in that exact zone: same continent and same clock offset (e.g. America/Detroit → New York)
    var o = off(tz), pre = tz.split("/")[0];
    if (o != null) for (i = 0; i < C.length; i++) if (C[i][5].split("/")[0] === pre && off(C[i][5]) === o) { best = C[i]; break; }
    return best ? mk(best, true) : mk(C[0], true);
  }
  function get() { return saved() || guess(); }
  function set(v) { try { localStorage.setItem(KEY, typeof v === "string" ? v : JSON.stringify(v)); } catch (e) {} }
  function geo(cb) {
    if (!navigator.geolocation) return cb(null);
    navigator.geolocation.getCurrentPosition(function (p) {
      var o = { hi: "आपका स्थान", en: "Your location", lat: Math.round(p.coords.latitude * 100) / 100, lng: Math.round(p.coords.longitude * 100) / 100, tz: tzNow() || "Asia/Kolkata" };
      set(o); o.slug = "geo"; o.tzLabel = "local time"; cb(o);
    }, function () { cb(null); }, { timeout: 12000, maximumAge: 6e5 });
  }
  var GRP = [["in", "भारत", "India"], ["np", "नेपाल", "Nepal"], ["x", "विदेश", "Abroad"]];
  function picker(en, cur, onpick) {
    var s = document.createElement("select"); s.className = "jt-locsel"; s.setAttribute("aria-label", en ? "Choose your city" : "अपना शहर चुनें");
    var g0 = document.createElement("option"); g0.value = "@geo"; g0.textContent = en ? "📍 Use my location" : "📍 मेरी लोकेशन से"; s.appendChild(g0);
    var idx = {}; C.forEach(function (r) { var tz = r[5], k = tz === "Asia/Kolkata" ? "in" : tz === "Asia/Kathmandu" ? "np" : "x"; (idx[k] = idx[k] || []).push(r); });
    GRP.forEach(function (g) { if (!idx[g[0]]) return; var og = document.createElement("optgroup"); og.label = en ? g[2] : g[1];
      idx[g[0]].forEach(function (r) { var o = document.createElement("option"); o.value = r[0]; o.textContent = en ? r[2] : r[1]; og.appendChild(o); }); s.appendChild(og); });
    if (cur && cur.slug === "geo") { var gx = document.createElement("option"); gx.value = "geo"; gx.textContent = en ? "Your location" : "आपका स्थान"; s.insertBefore(gx, s.firstChild); }
    s.value = cur ? cur.slug : "lucknow";
    s.addEventListener("change", function () {
      if (s.value === "@geo") { geo(function (o) { if (o) onpick(o); else s.value = cur ? cur.slug : "lucknow"; }); return; }
      if (s.value === "geo") return;
      set(s.value); cur = mk(bySlug(s.value)); onpick(cur);
    });
    return s;
  }
  function isBot() { return /bot|crawl|spider|slurp|lighthouse|headless/i.test(navigator.userAgent || ""); }
  // panchang.html (the Lucknow page): show the visitor's own place instead, unless they chose Lucknow. Crawlers keep Lucknow.
  function applyPanchang(en) {
    if (window.JT_LOC || isBot()) return;
    var L = get(); if (L.slug === "lucknow") { note(en, L); return; }
    window.JT_LOC = L; note(en, L);
  }
  function note(en, L) {
    document.addEventListener("DOMContentLoaded", function () {
      var host = document.getElementById("cityPick"); if (!host) return; host = host.closest("div") || host.parentNode;
      var p = document.createElement("p"); p.className = "jt-locnote";
      var far = L.auto && L.slug === "lucknow" && !/^Asia\/(Kolkata|Calcutta)$/.test(tzNow() || "Asia/Kolkata");
      var why = far ? (en ? "your city is not in our list yet — tap Change → “Use my location”" : "आपका शहर सूची में नहीं है — बदलें → “मेरी लोकेशन से” चुनें") : L.slug === "geo" ? (en ? "for your location" : "आपकी लोकेशन के हिसाब से") : L.auto && L.slug !== "lucknow" ? (en ? "picked from your device time zone" : "आपके फ़ोन/कंप्यूटर के समय-क्षेत्र से") : "";
      p.innerHTML = (en ? "Showing: <b>" + L.en + "</b>" : "दिखाया जा रहा है: <b>" + L.hi + "</b>") + (why ? " · " + why : "") + " ";
      var b = document.createElement("button"); b.type = "button"; b.textContent = en ? "Change" : "बदलें";
      b.addEventListener("click", function () { var s = picker(en, L, function () { location.reload(); }); p.replaceChild(s, b); s.focus(); });
      p.appendChild(b); host.parentNode.insertBefore(p, host);
      var rm = document.querySelector("[data-jt-remind]"); if (rm) rm.setAttribute("data-city", en ? L.en : L.hi);
    });
  }
  window.JTLOC = { list: C, get: get, set: set, geo: geo, picker: picker, applyPanchang: applyPanchang, isBot: isBot };
})();
