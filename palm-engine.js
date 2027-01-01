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
      present: ["अनामिका के नीचे सूर्य रेखा दिखती है: मेहनत को पहचान मिलने और काम में अपनी शैली की निशानी।", "A sun line shows under the ring finger: work that gets noticed, and a style of one's own.", "অনামিকার নিচে সূর্য রেখা আছে: পরিশ্রমের স্বীকৃতি ও কাজে নিজস্ব ধরনের চিহ্ন।"] }
  };
  var li = function (l) { return l === "en" ? 1 : l === "bn" ? 2 : 0; };
  // seen: { feature: value }; minor: true under 18 (nothing on love)
  function read(seen, lang, minor) {
    var L = li(lang), out = []; seen = Object.assign({}, seen); if (seen.cross === "one") Object.keys(seen).forEach(function (k) { if (/^(heart|head)_/.test(k)) delete seen[k]; });
    Object.keys(M).forEach(function (k) { var v = (seen || {})[k]; if (!v || v.charAt(0) === "_" || !Array.isArray(M[k][v]) || (minor && M[k].love)) return; out.push({ k: k, v: v, name: M[k]._[L], say: M[k][v][L] }); });
    return out;
  }
  function facts(seen, lang, o) {
    o = o || {}; var r = read(seen, lang, o.minor), no = Object.keys(M).filter(function (k) { return !r.some(function (x) { return x.k === k; }) && !(o.minor && M[k].love); }).map(function (k) { return M[k]._[li(lang)]; });
    return ["PALM: " + (o.hand === "left" ? "left" : "right") + " hand" + (o.minor ? " | MINOR: under 18, nothing about love or marriage" : ""), "SEEN IN THE HAND AND CONFIRMED BY THE VISITOR, WITH MEANING (final; nothing else was seen):"].concat(r.map(function (x) { return "- " + x.name + ": " + x.say; }), no.length ? ["NOT CLEAR IN THIS PHOTO (say so if asked, never guess): " + no.join(", ")] : []).join("\n");
  }
  function report(seen, lang, o) { o = o || {}; return read(seen, lang, o.minor).map(function (x) { return "- **" + x.name + ":** " + x.say; }).join("\n"); }
  // what a palm must never be made to say
  var NO = /(आयु|उम्र) (लंबी|छोटी|कम|ज़्यादा)|लंबी उम्र|अल्पायु|मृत्यु|मौत|बीमारी|रोग |कैंसर|दुर्घटना|तलाक|विधवा|पागल|जेल|(\d+|[०-९]+) (साल|वर्ष) (की उम्र )?(में|तक)|\b(lifespan|long life|short life|death|die|disease|illness|cancer|accident|divorce|insan|prison)\w*|at the age of|মৃত্যু|আয়ু|রোগ|দুর্ঘটনা|বিচ্ছেদ/i;
  function wrong(text) { return String(text || "").split(/[।\n]|\.(?:\s|$)/).filter(function (s) { return NO.test(s) && !/नहीं|नही|कोई संबंध|not |never|cannot|no palm|না|নয়/i.test(s); }).map(function (s) { return s.trim(); }); }
  window.JTPalm = { read: read, facts: facts, report: report, wrong: wrong, table: M };
})();
