/* Jyotish Tark — palm reading rules. What the hand looks like is confirmed by the visitor on picture choices
   (the AI only proposes a first guess from a photo: alone it is not reliable, see vpSee in Code.gs); what it means is decided here.
   Meanings: Benham, The Laws of Scientific Hand Reading (1900), and Hast Samudrik Jyotish (1953), in our own words. What those books say about death,
   illness, madness, crime and divorce is left out on purpose and must never be added: a palm decides none of that, and Benham himself forbids it. */
(function () {
  "use strict";
  // feature -> value -> [hi, en, bn]; the order is the order of the reading
  var M = {
    palm: { _: ["हथेली का आकार", "shape of the palm", "হাতের তালুর আকার"],
      square: ["चौकोर हथेली व्यवहारिक स्वभाव की मानी जाती है: काम हाथ में लेकर पूरा करना, साफ़ और भरोसेमंद तरीक़ा।", "A square palm stands for a practical nature: taking a job in hand and finishing it, in a plain and reliable way.", "চৌকো তালু বাস্তববাদী স্বভাবের: কাজ হাতে নিয়ে শেষ করা, সোজা ও নির্ভরযোগ্য ধরন।"],
      long: ["लंबी हथेली महसूस करने और सोचने वाले स्वभाव की मानी जाती है: कला, कल्पना और माहौल का असर जल्दी होता है।", "A long palm stands for a feeling and thinking nature, quickly touched by art, ideas and mood.", "লম্বা তালু অনুভূতি ও ভাবনাপ্রবণ স্বভাবের: শিল্প, কল্পনা ও পরিবেশের প্রভাব দ্রুত পড়ে।"] },
    fingers: { _: ["उँगलियाँ", "fingers", "আঙুল"],
      short: ["छोटी उँगलियाँ जल्दी समझने और जल्दी फ़ैसला करने की निशानी हैं; बारीकी छूट सकती है।", "Short fingers mean grasping and deciding quickly; details can slip by.", "ছোট আঙুল দ্রুত বোঝা ও দ্রুত সিদ্ধান্তের চিহ্ন; খুঁটিনাটি বাদ পড়তে পারে।"],
      long: ["लंबी उँगलियाँ बारीकी पसंद करने की निशानी हैं; काम धीरे पर ध्यान से होता है।", "Long fingers mean a liking for detail; work goes slower but with care.", "লম্বা আঙুল খুঁটিনাটি পছন্দের চিহ্ন; কাজ ধীরে কিন্তু যত্নে হয়।"] },
    thumb: { _: ["अँगूठा", "thumb", "বুড়ো আঙুল"],
      large: ["मज़बूत, बड़ा अँगूठा इच्छाशक्ति और अपने फ़ैसले पर टिकने की निशानी है।", "A large, strong thumb means will-power and standing by one's decision.", "বড় ও মজবুত বুড়ো আঙুল ইচ্ছাশক্তি ও সিদ্ধান্তে অটল থাকার চিহ্ন।"],
      small: ["छोटा अँगूठा दिल से चलने और दूसरों की बात जल्दी मान लेने की निशानी है; फ़ैसला लिखकर करने से मदद मिलती है।", "A small thumb means being led by the heart and giving way to others easily; writing a decision down helps.", "ছোট বুড়ো আঙুল হৃদয় দিয়ে চলা ও সহজে অন্যের কথা মেনে নেওয়ার চিহ্ন; সিদ্ধান্ত লিখে নিলে সুবিধা হয়।"] },
    thumb_angle: { _: ["अँगूठे का फैलाव", "spread of the thumb", "বুড়ো আঙুলের ফাঁক"],
      wide: ["खुला हुआ अँगूठा उदार और आज़ाद सोच की निशानी है।", "A thumb held wide means a generous, independent mind.", "খোলা বুড়ো আঙুল উদার ও স্বাধীন মনের চিহ্ন।"],
      narrow: ["हथेली से सटा अँगूठा सँभलकर चलने और बात मन में रखने की निशानी है।", "A thumb held close means caution and keeping things to oneself.", "তালুর কাছে থাকা বুড়ো আঙুল সাবধানে চলা ও কথা মনে রাখার চিহ্ন।"] },
    cross: { _: ["आड़ी रेखाएँ", "lines across the palm", "আড়াআড়ি রেখা"],
      one: ["हृदय और मस्तक की जगह एक ही लंबी आड़ी रेखा है: दिल और दिमाग़ एक साथ चलते हैं। जो काम या रिश्ता चुन लिया, उसमें पूरा मन लगता है; बीच का रास्ता कम भाता है।", "One long line runs across in place of two: heart and head move together. What is chosen gets the whole mind; half measures do not suit.", "হৃদয় ও মস্তকের বদলে একটিই লম্বা রেখা: মন আর বুদ্ধি একসঙ্গে চলে। যা বেছে নেওয়া হয় তাতে পুরো মন থাকে; মাঝামাঝি পথ কম পছন্দ।"] },
    heart_start: { _: ["हृदय रेखा की शुरुआत", "where the heart line begins", "হৃদয় রেখার শুরু"], love: 1,
      jupiter: ["हृदय रेखा तर्जनी के नीचे से शुरू होती है: प्यार में आदर्श और सम्मान बहुत मायने रखते हैं। उम्मीदें ऊँची होती हैं, इसलिए छोटी कमी भी चुभती है।", "The heart line begins under the index finger: ideals and respect count most in love. Hopes are high, so a small failing can hurt.", "হৃদয় রেখা তর্জনীর নিচ থেকে শুরু: প্রেমে আদর্শ ও সম্মান সবচেয়ে বড়। প্রত্যাশা বেশি, তাই ছোট খামতিও লাগে।"],
      between: ["हृदय रेखा तर्जनी और मध्यमा के बीच से शुरू होती है: प्यार गहरा पर समझदारी वाला। भावना के साथ ज़मीन की बात भी देखी जाती है।", "The heart line begins between the index and middle fingers: strong but sensible affection, with both feet on the ground.", "হৃদয় রেখা তর্জনী ও মধ্যমার মাঝ থেকে শুরু: গভীর কিন্তু বুঝদার ভালোবাসা, বাস্তবও দেখা হয়।"],
      saturn: ["हृदय रेखा मध्यमा के नीचे से शुरू होती है: प्यार शब्दों से कम और साथ रहने व नज़दीकी से ज़्यादा जताया जाता है।", "The heart line begins under the middle finger: love is shown less in words and more by closeness and being there.", "হৃদয় রেখা মধ্যমার নিচ থেকে শুরু: ভালোবাসা কথায় কম, কাছে থাকায় বেশি প্রকাশ পায়।"],
      fork: ["हृदय रेखा शुरू में कई शाखाओं में बँटी है: आदर्श, समझ और चाहत तीनों साथ हैं। दिल बड़ा है, इसलिए अपने हित का ध्यान भी रखना पड़ता है।", "The heart line opens in several branches: ideal, sense and passion together. A large heart, which must also look after its own interest.", "হৃদয় রেখা শুরুতে কয়েক শাখায় ভাগ: আদর্শ, বুদ্ধি ও আকর্ষণ একসঙ্গে। মন বড়, তাই নিজের ভালোটাও দেখতে হয়।"] },
    heart_form: { _: ["हृदय रेखा की बनावट", "form of the heart line", "হৃদয় রেখার গড়ন"], love: 1,
      deep: ["गहरी और साफ़ हृदय रेखा टिकाऊ लगाव की निशानी है।", "A deep, clear heart line means lasting attachment.", "গভীর ও পরিষ্কার হৃদয় রেখা স্থায়ী টানের চিহ্ন।"],
      chained: ["ज़ंजीर जैसी हृदय रेखा बताती है कि भावनाएँ ऊपर-नीचे होती रहती हैं; किसी एक बात पर टिकने में समय लगता है।", "A chained heart line means feelings that rise and fall; settling takes time.", "শিকলের মতো হৃদয় রেখা বলে অনুভূতি ওঠানামা করে; স্থির হতে সময় লাগে।"],
      thin: ["पतली हृदय रेखा बताती है कि भावनाएँ होती हैं पर जताई कम जाती हैं।", "A thin heart line means feelings that are there but seldom shown.", "সরু হৃদয় রেখা বলে অনুভূতি আছে, প্রকাশ কম।"] },
    head_start: { _: ["मस्तक रेखा की शुरुआत", "start of the head line", "মস্তক রেখার শুরু"],
      joined_short: ["मस्तक रेखा शुरू में जीवन रेखा से थोड़ी जुड़ी है: सोच-समझकर चलना और वक़्त पर अपने पैरों पर खड़े होना।", "The head line touches the life line briefly at the start: thinking before acting, and standing on one's own feet in good time.", "মস্তক রেখা শুরুতে জীবন রেখার সঙ্গে একটু যুক্ত: ভেবে চলা ও সময়মতো নিজের পায়ে দাঁড়ানো।"],
      joined_long: ["मस्तक रेखा देर तक जीवन रेखा से जुड़ी है: अपने ऊपर भरोसा धीरे-धीरे बनता है और फ़ैसले से पहले अपनों की राय ली जाती है।", "The head line stays with the life line for long: self-trust grows slowly and family is asked before a decision.", "মস্তক রেখা অনেকটা জীবন রেখার সঙ্গে যুক্ত: আত্মবিশ্বাস ধীরে তৈরি হয়, সিদ্ধান্তের আগে আপনজনের মত নেওয়া হয়।"],
      apart: ["मस्तक रेखा जीवन रेखा से अलग शुरू होती है: आत्मनिर्भर और जल्दी क़दम उठाने वाला मन। ऊपर से बेपरवाह, पर दूसरों का अविश्वास चुभता है।", "The head line begins apart from the life line: an independent mind, quick to act, which is stung when others do not trust it.", "মস্তক রেখা জীবন রেখা থেকে আলাদা শুরু: আত্মনির্ভর, দ্রুত পা বাড়ানো মন; অন্যের অবিশ্বাসে কষ্ট পায়।"] },
    head_slope: { _: ["मस्तक रेखा की दिशा", "direction of the head line", "মস্তক রেখার দিক"],
      straight: ["सीधी मस्तक रेखा व्यवहारिक दिमाग़ की निशानी है: हिसाब, योजना और नतीजा।", "A straight head line means a practical mind: figures, plans, results.", "সোজা মস্তক রেখা বাস্তব বুদ্ধির চিহ্ন: হিসেব, পরিকল্পনা, ফল।"],
      slight: ["हल्की झुकी मस्तक रेखा में व्यवहार और कल्पना दोनों का मेल है।", "A slightly sloping head line joins good sense with imagination.", "হালকা ঢালু মস্তক রেখায় বাস্তববুদ্ধি ও কল্পনার মিল।"],
      steep: ["ज़्यादा झुकी मस्तक रेखा गहरी कल्पना की निशानी है: लिखना, कला, नए विचार। मन बात को बड़ा करके भी सोच लेता है।", "A strongly sloping head line means a deep imagination: writing, art, new ideas. The mind can also make things bigger than they are.", "বেশি ঢালু মস্তক রেখা গভীর কল্পনার চিহ্ন: লেখা, শিল্প, নতুন ভাবনা। মন কথাকে বড় করেও ভাবে।"] },
    head_length: { _: ["मस्तक रेखा की लंबाई", "length of the head line", "মস্তক রেখার দৈর্ঘ্য"],
      long: ["लंबी मस्तक रेखा कई दिशाओं में सोचने की निशानी है।", "A long head line means thinking a matter through from many sides.", "লম্বা মস্তক রেখা নানা দিক থেকে ভাবার চিহ্ন।"],
      short: ["छोटी मस्तक रेखा सीधी, काम की बात पर टिकी सोच की निशानी है। इसका बुद्धि कम होने से कोई संबंध नहीं।", "A short head line means direct thinking that keeps to the point. It does not mean less intelligence.", "ছোট মস্তক রেখা সোজা, কাজের কথায় থাকা ভাবনার চিহ্ন। এর মানে বুদ্ধি কম নয়।"] },
    life_arc: { _: ["जीवन रेखा का घेरा", "sweep of the life line", "জীবন রেখার ঘের"],
      wide: ["चौड़े घेरे वाली जीवन रेखा खुले, मिलनसार और ऊर्जा भरे स्वभाव की निशानी है।", "A life line with a wide sweep means an open, sociable, energetic nature.", "চওড়া ঘেরের জীবন রেখা খোলামেলা, মিশুকে ও উদ্যমী স্বভাবের চিহ্ন।"],
      close: ["अँगूठे के पास रहने वाली जीवन रेखा अपनी ऊर्जा सँभालकर ख़र्च करने वाले स्वभाव की निशानी है; आराम का समय ज़रूरी है।", "A life line close to the thumb means a nature that spends its energy with care and needs time to rest.", "বুড়ো আঙুলের কাছে থাকা জীবন রেখা শক্তি মেপে খরচের চিহ্ন; বিশ্রামের সময় দরকার।"] },
    life_form: { _: ["जीवन रेखा की बनावट", "form of the life line", "জীবন রেখার গড়ন"],
      deep: ["गहरी जीवन रेखा टिकाऊ ऊर्जा की निशानी है।", "A deep life line means steady energy.", "গভীর জীবন রেখা স্থির উদ্যমের চিহ্ন।"],
      thin: ["हल्की या ज़ंजीर जैसी जीवन रेखा बताती है कि काम के बीच में थोड़ा-थोड़ा आराम लेने से ऊर्जा बनी रहती है।", "A light or chained life line means that short rests between work keep the energy up.", "হালকা বা শিকলের মতো জীবন রেখা বলে কাজের ফাঁকে অল্প বিশ্রামে উদ্যম থাকে।"] },
    fate: { _: ["भाग्य रेखा", "fate line", "ভাগ্য রেখা"],
      none: ["भाग्य रेखा साफ़ न दिखना कमी नहीं है: ऐसे हाथ में रास्ता बँधा हुआ नहीं, अपनी मेहनत से चुना हुआ माना जाता है।", "No clear fate line is no lack: in such a hand the path is not laid down but chosen and made by one's own work.", "ভাগ্য রেখা স্পষ্ট না থাকা খামতি নয়: এমন হাতে পথ বাঁধা নয়, নিজের পরিশ্রমে বেছে নেওয়া।"],
      wrist: ["भाग्य रेखा कलाई के पास, हथेली के बीच से उठती है: काम की दिशा अपने बल पर और जल्दी बनती है।", "The fate line rises from the middle near the wrist: the working path is made early and by one's own strength.", "ভাগ্য রেখা কবজির কাছে মাঝখান থেকে ওঠে: কাজের পথ নিজের জোরে ও তাড়াতাড়ি তৈরি হয়।"],
      life: ["भाग्य रेखा जीवन रेखा के पास से उठती है: शुरुआत में परिवार का सहारा या ज़िम्मेदारी, फिर अपना रास्ता।", "The fate line rises from beside the life line: family support or duty at first, then one's own road.", "ভাগ্য রেখা জীবন রেখার পাশ থেকে ওঠে: শুরুতে পরিবারের সহায়তা বা দায়িত্ব, পরে নিজের পথ।"],
      moon: ["भाग्य रेखा हथेली के बाहरी निचले भाग से उठती है: लोगों के साथ से और घर से बाहर के संपर्क से काम बढ़ता है।", "The fate line rises from the outer lower part of the palm: work grows through people and contacts outside the home.", "ভাগ্য রেখা তালুর বাইরের নিচের অংশ থেকে ওঠে: মানুষের সঙ্গ ও বাইরের যোগাযোগে কাজ বাড়ে।"],
      late: ["भाग्य रेखा हथेली के ऊपरी भाग से शुरू होती है: काम की साफ़ दिशा थोड़ी देर से, अपने अनुभव से बनती है।", "The fate line begins higher up in the palm: a clear working path comes later, out of experience.", "ভাগ্য রেখা তালুর উপরের অংশে শুরু: কাজের স্পষ্ট দিক একটু দেরিতে, অভিজ্ঞতা থেকে তৈরি হয়।"] },
    sun: { _: ["सूर्य रेखा", "sun line", "সূর্য রেখা"],
      present: ["अनामिका के नीचे सूर्य रेखा दिखती है: मेहनत को पहचान मिलने और काम में अपनी शैली की निशानी।", "A sun line shows under the ring finger: work that gets noticed, and a style of one's own.", "অনামিকার নিচে সূর্য রেখা আছে: পরিশ্রমের স্বীকৃতি ও কাজে নিজস্ব ধরনের চিহ্ন।"] },
    affection: { _: ["विवाह रेखा", "marriage line", "বিবাহ রেখা"], love: 1,
      low: ["छोटी उँगली के नीचे की विवाह रेखा हृदय रेखा के पास है: गहरा रिश्ता जल्दी, 21 से 28 साल के बीच बनने की निशानी।", "The marriage line on the edge of the hand lies near the heart line: a deep bond forms early, between about 21 and 28.", "কনিষ্ঠার নিচের বিবাহ রেখা হৃদয় রেখার কাছে: গভীর সম্পর্ক তাড়াতাড়ি, ২১ থেকে ২৮ বছরের মধ্যে গড়ে ওঠার চিহ্ন।"],
      mid: ["विवाह रेखा हृदय रेखा और छोटी उँगली के बीचोंबीच है: गहरे रिश्ते का समय 28 से 36 साल के आसपास माना जाता है।", "The marriage line lies midway between the heart line and the little finger: the time for a deep bond is put at about 28 to 36.", "বিবাহ রেখা হৃদয় রেখা ও কনিষ্ঠার ঠিক মাঝে: গভীর সম্পর্কের সময় ২৮ থেকে ৩৬ বছরের কাছাকাছি ধরা হয়।"],
      high: ["विवाह रेखा छोटी उँगली के पास है: टिकाऊ रिश्ता देर से, 36 साल के बाद, पूरी समझ के साथ बनने की निशानी।", "The marriage line lies near the little finger: the lasting bond comes late, after about 36, and with full understanding.", "বিবাহ রেখা কনিষ্ঠার কাছে: স্থায়ী সম্পর্ক দেরিতে, ৩৬ বছরের পরে, পুরো বোঝাপড়ায় গড়ে ওঠার চিহ্ন।"] }
  };
  var li = function (l) { return l === "en" ? 1 : l === "bn" ? 2 : 0; };
  // seen: { feature: value }; minor: true under 18 (nothing on love)
  function read(seen, lang, minor) {
    var L = li(lang), out = []; seen = Object.assign({}, seen); if (seen.cross === "one") Object.keys(seen).forEach(function (k) { if (/^(heart|head)_/.test(k)) delete seen[k]; });
    Object.keys(M).forEach(function (k) { var v = (seen || {})[k]; if (!v || v.charAt(0) === "_" || !Array.isArray(M[k][v]) || (minor && M[k].love)) return; out.push({ k: k, v: v, name: M[k]._[L], say: M[k][v][L] }); });
    return out;
  }
  // ---------- lines measured on the visitor's own photo (palm-lines.js) ----------
  // frame: middle finger base (0,0), wrist (0,1), thumb on the left, little finger base near x = 0.41
  function yAt(pts, x) { var b = null; for (var i = 1; i < pts.length; i++) { var p = pts[i - 1], q = pts[i], lo = Math.min(p[0], q[0]), hi = Math.max(p[0], q[0]); if (x >= lo && x <= hi && hi > lo) { var y = p[1] + (q[1] - p[1]) * (x - p[0]) / (q[0] - p[0]); if (b === null || y < b) b = y; } } return b; }
  function len(p) { for (var s = 0, i = 1; i < p.length; i++) s += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); return s; }
  // where the head line leaves the life line: x, or null when they do not touch
  function part(g) { if (!g.head || !g.life) return null; var h = g.head, x = null, y1 = yAt(g.life, h[0][0] + 0.02), y0 = yAt(h, h[0][0] + 0.02); if (y1 !== null && y0 !== null && Math.abs(y1 - y0) > 0.07) return null; for (x = h[0][0] + 0.02; x < 0.1; x += 0.01) { var a = yAt(h, x), b = yAt(g.life, x); if (a === null) continue; if (b === null || b - a > 0.05) return x; } return 0.1; }
  function geo(g, shape) {
    var s = {}, e, o; shape = shape || {};
    if (shape.w) s.palm = shape.w >= 0.69 ? "square" : "long"; if (shape.f) s.fingers = shape.f >= 1.0 ? "long" : shape.f < 0.87 ? "short" : "medium";
    if (g.heart && g.head) s.cross = "two";
    if (g.heart) { e = g.heart.reduce(function (a, p) { return p[0] < a[0] ? p : a; }); s.heart_start = e[0] < -0.12 ? "jupiter" : e[0] < -0.04 ? "between" : "saturn"; }
    if (g.head) { var h = g.head, a = h[0], b = h[h.length - 1], an = Math.atan2(b[1] - a[1], b[0] - a[0]) * 57.3; s.head_slope = an < 31 ? "straight" : an < 39 ? "slight" : "steep"; s.head_length = b[0] > 0.24 || len(h) > 0.72 ? "long" : b[0] < 0.06 ? "short" : "medium"; o = part(g); if (g.life) s.head_start = o === null ? "apart" : o > -0.1 ? "joined_long" : "joined_short"; }
    if (g.life) { var mx = Math.max.apply(null, g.life.map(function (p) { return p[0]; })); s.life_arc = mx > 0.035 ? "wide" : mx < -0.045 ? "close" : "medium"; }
    if (g.fate) { b = g.fate.reduce(function (a, p) { return p[1] > a[1] ? p : a; }); s.fate = b[1] < 0.5 ? "late" : b[0] > 0.13 ? "moon" : b[0] < -0.02 ? "life" : "wrist"; } else if (g.fate === null) s.fate = "none";
    if (g.sun) s.sun = "present"; else if (g.sun === null) s.sun = "no"; return s;
  }
  // The books' own scale for lines that run up the palm: wrist 0, head line 30, heart line 45, finger base 70
  function up(g, p) { var hd = (g.head && yAt(g.head, p[0])) || 0.27 + Math.max(0, p[0]) * 0.6, hr = (g.heart && yAt(g.heart, p[0])) || 0.1 + Math.max(0, p[0]) * 0.6, top = 0.02, y = p[1], f = function (a, b, u, v) { return u + (v - u) * Math.max(0, Math.min(1, (a - y) / (a - b))); }; if (hr > hd - 0.05) hr = hd - 0.05; return y >= hd ? f(0.97, hd, 0, 30) : y >= hr ? f(hd, hr, 30, 45) : f(hr, Math.min(top, hr - 0.05), 45, 70); }
  var AGE = {
    work: [["काम की दिशा", "Direction in work", "কাজের দিক"], ["भाग्य रेखा यहीं से साफ़ शुरू होती है: इस समय काम की अपनी दिशा पकड़ में आती है।", "The fate line becomes clear here: this is when your own direction in work takes hold.", "ভাগ্য রেখা এখান থেকেই স্পষ্ট: এই সময়ে কাজের নিজস্ব দিক ধরা দেয়।"]],
    help_moon: [["बाहर से मदद", "Help from outside", "বাইরের সাহায্য"], ["भाग्य रेखा हथेली के बाहरी भाग से आती है: इस समय घर से बाहर के लोग आगे बढ़ाते हैं।", "The fate line comes from the outer side of the palm: people outside the family carry you forward at this time.", "ভাগ্য রেখা তালুর বাইরের দিক থেকে আসে: এই সময়ে ঘরের বাইরের মানুষ এগিয়ে দেয়।"]],
    help_life: [["परिवार का सहारा", "Support of the family", "পরিবারের সহায়"], ["भाग्य रेखा जीवन रेखा के पास से उठती है: शुरू के इन सालों में परिवार का सहारा या ज़िम्मेदारी साथ चलती है।", "The fate line rises beside the life line: in these first years family support or duty goes with you.", "ভাগ্য রেখা জীবন রেখার পাশ থেকে ওঠে: শুরুর এই বছরগুলোয় পরিবারের সহায় বা দায়িত্ব সঙ্গে চলে।"]],
    build: [["कमाई और काम बनाने के साल", "The building years", "গড়ে তোলার বছর"], ["भाग्य रेखा मस्तक और हृदय रेखा के बीच साफ़ है: काम, पैसा और पद बनाने का सबसे मज़बूत समय यही है।", "The fate line is clear between the head and the heart line: the strongest time for building work, money and position.", "ভাগ্য রেখা মস্তক ও হৃদয় রেখার মাঝে স্পষ্ট: কাজ, টাকা ও পদ গড়ার সবচেয়ে মজবুত সময় এটাই।"]],
    turn: [["काम में मोड़", "A turn in work", "কাজে মোড়"], ["भाग्य रेखा यहाँ ठहरती है: काम का ढंग, जगह या भूमिका बदलने का समय। पुरानी राह छोड़ने से पहले नई तैयार रखिए।", "The fate line stops here: a time when the way, place or role of work changes. Have the new road ready before you leave the old one.", "ভাগ্য রেখা এখানে থামে: কাজের ধরন, জায়গা বা ভূমিকা বদলের সময়। পুরনো পথ ছাড়ার আগে নতুনটি তৈরি রাখুন।"]],
    late: [["लंबी पारी", "A long innings", "লম্বা ইনিংস"], ["भाग्य रेखा हृदय रेखा के ऊपर भी चलती है: काम और सम्मान बाद के सालों में भी साथ रहते हैं।", "The fate line runs on above the heart line: work and respect stay with you in the later years too.", "ভাগ্য রেখা হৃদয় রেখার উপরেও চলে: পরের বছরগুলোতেও কাজ ও সম্মান সঙ্গে থাকে।"]],
    self: [["अपने बल पर बनाने के साल", "Making it by yourself", "নিজের জোরে গড়ার বছর"], ["भाग्य रेखा साफ़ नहीं है, इसलिए रास्ता बँधा हुआ नहीं। परंपरा में 30 से 45 काम बनाने की उम्र है: इस समय की अपनी मेहनत ही दिशा तय करती है।", "There is no clear fate line, so the road is not laid down. By tradition 30 to 45 are the building years: your own work then sets the direction.", "ভাগ্য রেখা স্পষ্ট নয়, তাই পথ বাঁধা নয়। প্রথায় ৩০ থেকে ৪৫ কাজ গড়ার বয়স: তখনকার নিজের পরিশ্রমই দিক ঠিক করে।"]],
    self2: [["अपने बल पर बनाने के साल", "Making it by yourself", "নিজের জোরে গড়ার বছর"], ["भाग्य रेखा शुरू में साफ़ है और ऊपर जाकर हल्की पड़ती है: 30 से 45 के बीच काम को आगे ले जाना आपकी अपनी मेहनत और फ़ैसलों पर रहता है।", "The fate line is clear at first and fades higher up: between 30 and 45 it is your own work and decisions that carry things forward.", "ভাগ্য রেখা শুরুতে স্পষ্ট, উপরে গিয়ে হালকা: ৩০ থেকে ৪৫-এর মধ্যে কাজ এগোনো নিজের পরিশ্রম ও সিদ্ধান্তের উপর থাকে।"]],
    fame: [["नाम और पहचान", "Name and recognition", "নাম ও পরিচিতি"], ["सूर्य रेखा हथेली के इसी हिस्से में है: इन सालों में काम को पहचान मिलने के सबसे अच्छे योग हैं।", "The sun line lies in this part of the palm: these are the best years for your work to be recognised.", "সূর্য রেখা তালুর এই অংশেই: এই বছরগুলোয় কাজের স্বীকৃতি পাওয়ার সবচেয়ে ভালো যোগ।"]],
    rise: [["मेहनत की बड़ी बढ़त", "A rise by your own effort", "পরিশ্রমের বড় উন্নতি"], ["जीवन रेखा से यहाँ एक शाखा ऊपर उठती है: इस उम्र के आसपास अपनी मेहनत से एक बढ़त दिखती है, जैसे नया काम, पद, घर या पढ़ाई का पूरा होना।", "A branch rises from the life line here: at about this age an advance won by your own effort shows, such as new work, a post, a home or studies completed.", "জীবন রেখা থেকে এখানে একটি শাখা উপরে ওঠে: এই বয়সের কাছাকাছি নিজের পরিশ্রমে একটি উন্নতি দেখায়, যেমন নতুন কাজ, পদ, বাড়ি বা পড়া শেষ হওয়া।"]],
    own: [["अपने फ़ैसले ख़ुद", "Deciding for yourself", "নিজের সিদ্ধান্ত নিজে"], ["मस्तक रेखा यहाँ जीवन रेखा से अलग होती है: इसी उम्र के आसपास आप अपने फ़ैसले ख़ुद लेने लगते हैं।", "The head line leaves the life line here: at about this age you begin to take your own decisions.", "মস্তক রেখা এখানে জীবন রেখা থেকে আলাদা হয়: এই বয়সের কাছাকাছি নিজের সিদ্ধান্ত নিজে নিতে শুরু করেন।"]],
    bond: [["शादी या गहरा रिश्ता", "Marriage or a deep bond", "বিয়ে বা গভীর সম্পর্ক"], ["छोटी उँगली के नीचे की विवाह रेखा की जगह से यह समय निकलता है।", "This time comes from where the marriage line lies under the little finger.", "কনিষ্ঠার নিচে বিবাহ রেখার জায়গা থেকে এই সময় পাওয়া যায়।"]] };
  // periods by age, for adults only: [{ k, a, b, name, say, y }]; by = birth year, if given
  function ages(seen, g, lang, by) {
    var L = li(lang), o = [], now = by ? new Date().getFullYear() - by : 0, r = Math.round, add = function (k, a, b) { a = Math.max(k === "bond" ? 21 : 18, r(a)); b = Math.min(70, Math.max(a + 2, r(b))); o.push({ k: k, a: a, b: b, name: AGE[k][0][L], say: AGE[k][1][L], y: by ? [by + a, by + b] : null, at: by ? (now > b ? "past" : now >= a ? "now" : "next") : "" }); };
    g = g || {}; seen = seen || {}; var MARK = [6, 12, 18, 24, 30, 36, 43, 51, 60, 70], x = part(g);
    if (x !== null && g.head && g.life) { var u = (x + 0.247) / (0.5 + 0.247) * 9, i = Math.max(0, Math.min(8, Math.floor(u))), v = MARK[i] + (MARK[i + 1] - MARK[i]) * (u - i); if (v >= 16) add("own", v - 1, v + 2); }
    if (g.fate) { var lo = g.fate.reduce(function (a, p) { return p[1] > a[1] ? p : a; }), hi = g.fate.reduce(function (a, p) { return p[1] < a[1] ? p : a; }), s = up(g, lo), e = up(g, hi);
      add(seen.fate === "moon" && s < 30 ? "help_moon" : seen.fate === "life" && s < 30 ? "help_life" : "work", Math.max(18, s - 1), Math.max(22, s + 3)); if (s < 36 && e >= 40) add("build", Math.max(30, s), Math.min(45, e)); if (e < 28) add("self2", 30, 45); else if (e < 50) add("turn", e - 1, e + 2); else add("late", 45, e); }
    else if (seen.fate === "none" || g.fate === null) add("self", 30, 45);
    else if (seen.fate === "late") add("work", 30, 36); else if (seen.fate) { add(seen.fate === "moon" ? "help_moon" : seen.fate === "life" ? "help_life" : "work", 20, 28); add("build", 30, 45); }
    (g.rise || []).slice(0, 2).forEach(function (a) { if (a >= 18 && a < 60) add("rise", a - 1, a + 2); });
    if (g.sun) { var q = g.sun.map(function (p) { return up(g, p); }); add("fame", Math.min.apply(null, q), Math.max.apply(null, q)); }
    if (seen.affection) add.apply(null, { low: ["bond", 21, 28], mid: ["bond", 28, 36], high: ["bond", 36, 45] }[seen.affection]);
    return o.sort(function (a, b) { return a.a - b.a || a.b - b.b; });
  }
  function facts(seen, lang, o) {
    o = o || {}; var r = read(seen, lang, o.minor), no = Object.keys(M).filter(function (k) { return !r.some(function (x) { return x.k === k; }) && !/^(medium|no|two)$/.test((seen || {})[k] || "") && !(o.minor && M[k].love); }).map(function (k) { return M[k]._[li(lang)]; }), A = o.minor ? [] : ages(seen, o.g, lang, o.by);
    return ["PALM: " + (o.hand === "left" ? "left" : "right") + " hand" + (o.g ? " | lines measured on the visitor's own photo and checked by the visitor" : "") + (o.minor ? " | MINOR: under 18, nothing about love or marriage" : ""), "SEEN IN THE HAND AND CONFIRMED BY THE VISITOR, WITH MEANING (final; nothing else was seen):"].concat(r.map(function (x) { return "- " + x.name + ": " + x.say; }),
      A.length ? ["AGES READ FROM THE LINES (the palmists' own scale; the only periods you may give):"].concat(A.map(function (x) { return "- " + x.name + ": age " + x.a + " to " + x.b + (x.y ? " = years " + x.y[0] + " to " + x.y[1] + (x.at === "past" ? " (already past)" : x.at === "now" ? " (running now)" : " (still to come)") : "") + ". " + x.say; })) : [], no.length ? ["NOT CLEAR IN THIS PHOTO (say so if asked, never guess): " + no.join(", ")] : []).join("\n");
  }
  function report(seen, lang, o) { o = o || {}; return read(seen, lang, o.minor).map(function (x) { return "- **" + x.name + ":** " + x.say; }).join("\n"); }
  // what a palm must never be made to say
  var NO = /(आयु|उम्र) (लंबी|छोटी|कम|ज़्यादा)|लंबी उम्र|अल्पायु|मृत्यु|मौत|बीमारी|रोग |कैंसर|दुर्घटना|तलाक|विधवा|पागल|जेल|\b(lifespan|long life|short life|death|die|disease|illness|cancer|accident|divorce|insan|prison)\w*|মৃত্যু|আয়ু|রোগ|দুর্ঘটনা|বিচ্ছেদ/i;
  // A: the periods in the facts; any other age or year in a sentence about time is a mistake
  function wrong(text, A) {
    var dig = function (s) { return s.replace(/[०-९]/g, function (c) { return "०१२३४५६७८९".indexOf(c); }).replace(/[০-৯]/g, function (c) { return "০১২৩৪৫৬৭৮৯".indexOf(c); }); };
    return String(text || "").split(/[।\n]|\.(?:\s|$)/).filter(function (s) {
      if (NO.test(s) && !/नहीं|नही|कोई संबंध|not |never|cannot|no palm|না|নয়/i.test(s)) return true; if (!A) return false; var d = dig(s), m = (d.match(/\b(19|20)\d\d\b/g) || []).map(Number).filter(function (y) { return !A.some(function (x) { return x.y && y >= x.y[0] - 1 && y <= x.y[1] + 1; }) && y !== new Date().getFullYear(); });
      if (!m.length && /साल|वर्ष|उम्र|\bage|years? old|বছর|বয়স/i.test(s)) m = (d.match(/\b\d\d\b/g) || []).map(Number).filter(function (n) { return n >= 16 && n <= 80 && !A.some(function (x) { return n >= x.a - 1 && n <= x.b + 1; }); });
      return m.length > 0;
    }).map(function (s) { return s.trim(); });
  }
  window.JTPalm = { geo: geo, ages: ages, read: read, facts: facts, report: report, wrong: wrong, table: M };
})();
