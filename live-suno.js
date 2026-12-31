/* The live show listens: what somebody writes in the chat decides what comes next (live-desk.js).
   JTLiveSuno(x).find(text) → what in our own library fits this message: { rashi: i } a sign, { it: item } a story or a talk, { t: "…" } a subject to be told by the writer (ytBot "tell"), or null.
   x.lang "hi" | "en", x.tarot, x.items() → the library, x.used(id) → already heard tonight. puchh: open questions of the host, so that people have something to answer. */
(function () {
  "use strict";
  var B0 = "(?<![\\p{L}\\p{M}\\p{N}])(?:", B1 = ")(?![\\p{L}\\p{M}\\p{N}])", rx = function (a) { return new RegExp(B0 + a + B1, "iu"); };
  var SIGN = ["मेष|mesh|mesha|aries", "वृषभ|वृष|vrishabh|vrushabh|vrish|brishabh|taurus", "मिथुन|mithun|gemini", "कर्क|kark|cancer", "सिंह|singh rashi|simha|leo", "कन्या|kanya rashi|virgo", "तुला|tula|libra", "वृश्चिक|vrishchik|vrischik|brischik|scorpio", "धनु|dhanu|sagittarius", "मकर|makar|capricorn", "कुंभ|कुम्भ|kumbh|aquarius", "मीन|meen|pisces"].map(rx);
  var NAK = ["अश्विनी|ashwini|ashvini", "भरणी|bharani", "कृत्तिका|krittika|kritika", "रोहिणी|rohini", "मृगशिरा|mrigashira|mrigshira", "आर्द्रा|ardra", "पुनर्वसु|punarvasu", "पुष्य|pushya", "आश्लेषा|ashlesha", "मघा|magha", "पूर्वा फाल्गुनी|purva phalguni", "उत्तरा फाल्गुनी|uttara phalguni", "हस्त|hasta", "चित्रा|chitra nakshatra", "स्वाती|स्वाति|swati nakshatra", "विशाखा|vishakha", "अनुराधा|anuradha nakshatra", "ज्येष्ठा|jyeshtha|jyestha", "मूल नक्षत्र|mool nakshatra|mula nakshatra|mool", "पूर्वाषाढ़ा|purva ashadha|purvashada", "उत्तराषाढ़ा|uttara ashadha|uttarashada", "श्रवण नक्षत्र|shravan nakshatra|shravana", "धनिष्ठा|dhanishta|dhanishtha", "शतभिषा|shatabhisha|shatbhisha", "पूर्वा भाद्रपद|purva bhadrapada", "उत्तरा भाद्रपद|uttara bhadrapada", "रेवती|revati"].map(rx);
  // [what people write, titles in the Hindi library, titles in the English library]
  var UP = rx("upa+y|totka|remed\\w+|mantra|daa?n|उपाय|टोटका|मंत्र|दान"), GRN = [["surya|suraj|sun|सूर्य|सूरज", "सूर्य"], ["chand|chandra|chandrama|moon|चंद्र|चंद्रमा|चाँद", "चंद्र"], ["mangal|mars|मंगल", "मंगल"], ["budh|mercury|बुध", "बुध"], ["guru|brihaspati|jupiter|गुरु|बृहस्पति", "गुरु"], ["shukra|venus|शुक्र", "शुक्र"], ["shani|saturn|sade ?sati|शनि|साढ़ेसाती", "शनि"], ["rahu|राहु", "राहु"], ["ketu|केतु", "केतु"]].map(function (z) { return [rx(z[0]), z[1]]; });
  var MAP = [
    ["sade ?sati|sadhe ?sati|saade ?sati|साढ़े ?साती|साढ़ेसाती|साढे साती", ["साढ़ेसाती असल में", "शनि का उपाय"], ["Sade Sati without", "put Saturn last"]],
    ["mangl?ik|mangal dosh|मांगलिक|मंगल दोष", ["मांगलिक दोष"], ["Manglik"]],
    ["kaal ?sarp|kal ?sarp|काल ?सर्प", ["काल सर्प"], ["Kaal Sarp"]],
    ["rah?u ?ka+l|राहु ?काल", ["राहु काल"], ["What is Rahu Kaal"]],
    ["ketu|केतु", ["केतु, मोक्ष", "केतु का उपाय"], ["Rahu and Ketu were"]],
    ["rahu|राहु", ["राहु, धुएँ", "राहु का उपाय"], ["Rahu and Ketu were"]],
    ["hanuman|bajrang\\w*|हनुमान|बजरंग\\p{M}*", ["मंगल का उपाय", "शनि का उपाय"], ["Hanuman and"]],
    ["shani|saturn|शनि", ["शनि देव, कर्म", "शनि का उपाय", "शनि पहले"], ["Saturn looks down", "in front of Saturn", "put Saturn last"]],
    ["chand|chandra|chandrama|moon|चाँद|चांद|चंद्र|चंद्रमा|चन्द्रमा", ["चंद्र देव, मन", "चंद्र का उपाय", "चंद्रमा और मन"], ["Moon grows", "Two halves"]],
    ["budh|mercury|बुध", ["बुध कुमार", "बुध का उपाय", "बुध और बोलने"], []],
    ["brihaspati|jupiter|बृहस्पति|guru grah|गुरु ग्रह", ["देवगुरु बृहस्पति", "गुरु का उपाय", "गुरु का गोचर"], ["across the room"]],
    ["shukra|shukracharya|venus|शुक्र|शुक्राचार्य", ["शुक्राचार्य, सुख", "शुक्र का उपाय"], ["lost an eye", "bring back the dead"]],
    ["ratna|ratan|gemstone|gem|neelam|pukhraj|moonga|panna|रत्न|नीलम|पुखराज|मूंगा|मूँगा|पन्ना", ["रत्न पहनने का नियम", "रत्न पहनने से"], ["buy a gemstone"]],
    ["36 gun|gun milan|guna|गुण मिलान|36 गुण|kundl?i milan|कुंडली मिलान", ["36 गुण"], ["Thirty-six"]],
    ["dasha|mahadasha|दशा|महादशा", ["महादशा का क्रम", "दशा क्या", "दशा और गोचर"], ["the dasha is"]],
    ["lagna|lagn|ascendant|rising|लग्न", ["राशि और लग्न"], ["rising sign"]],
    ["ghar khali|khali ghar|empty house|ख़ाली घर|खाली घर", ["ख़ाली घर"], ["empty house"]],
    ["retrograde|vakri|वक्री", ["वक्री ग्रह"], ["Retrograde"]],
    ["uchch|neech|uchcha|exalted|debilitated|उच्च|नीच", ["उच्च और नीच", "नीचभंग"], ["Exalted"]],
    ["janam samay|janm samay|birth time|जन्म समय|जन्म का समय", ["जन्म का समय"], ["do not know your birth"]],
    ["twins|judwa|judwaa|जुड़वा|जुड़वाँ", ["एक ही समय जन्मे"], ["the same chart"]],
    ["dhruv|dhruva|ध्रुव", [], ["became a star"]],
    ["arundhati|अरुंधती|saptarishi|सप्तऋषि", [], ["walk side by side"]],
    ["adhik maas|adhik mas|अधिक मास|मलमास", [], []],
    ["ekadashi|एकादशी", [], ["Saphala", "Mokshada", "Utpanna", "Ekadashi"]],
    ["pradosh|प्रदोष", [], []],
    ["sakat|sankashti|chaturthi|ganesh ji ki katha|सकट|संकष्टी|चतुर्थी|गणेश जी की कथा", [], []],
    ["mangal|mars|मंगल", ["मंगल देव","मंगल का उपाय"], []],
    ["surya|suraj|sun|सूर्य|सूरज", ["सूर्य महाराज","सूर्य का उपाय"], []],
    ["yog|yoga|raj ?yog\\w*|gaj ?kesari|योग|राजयोग|गजकेसरी", ["गजकेसरी","केंद्र और त्रिकोण","पंच महापुरुष","बुधादित्य","चंद्र मंगल"], []],
    ["navamsha?|navmansh|d9|नवमांश|नवांश", ["नवमांश"], []],
    ["ast|asta|combust|अस्त", ["अस्त ग्रह"], []],
    ["drishti|aspect|दृष्टि", ["ग्रहों की दृष्टि"], []],
    ["bhav|12 ghar|barah ghar|kundl?i ke ghar|भाव|बारह घर", ["पहले से चौथे","पाँचवें से","नौवें से","कुंडली का नक़्शा"], []],
    ["upay|upaay|totka|remed\\w+|उपाय|टोटका", ["उपाय काम कैसे", "का उपाय"], ["What a remedy"]],
    ["kahani|kahaani|katha|story|stories|कहानी|कथा", [], ["*"]]
  ].map(function (z) { return [rx(z[0]), z[1], z[2]]; });
  // what people ask about their own life: while their birth details are missing or their turn is far, this is what the show talks about
  var LIFE = [["shaa?di|vivah|marriage|marry|married|rishta|शादी|विवाह|रिश्ता", "कुंडली में शादी कैसे देखी जाती है", "How a birth chart speaks about marriage"], ["naukri|nokri|noukri|job|jobs|promotion|transfer|govt|sarkari|नौकरी|जॉब|प्रमोशन|सरकारी", "कुंडली में नौकरी और तरक़्क़ी कैसे देखी जाती है", "How a birth chart speaks about work"], ["career|carrier|करियर", "कुंडली से करियर की दिशा कैसे समझें", "How to find a career direction in a chart"], ["paisa|paise|dhan|money|karz\\p{L}*|loan|debt|पैसा|पैसे|धन|कर्ज़|कर्ज|क़र्ज़", "कुंडली में धन और बचत कैसे देखी जाती है", "How a birth chart speaks about money"], ["business|vyapar|dukan|व्यापार|बिज़नेस|बिजनेस|दुकान", "कुंडली में व्यापार कैसे देखा जाता है", "How a birth chart speaks about business"], ["pyar|love|prem|ex|crush|gf|bf|girlfriend|boyfriend|relationship|प्यार|प्रेम", "कुंडली में प्रेम कैसे देखा जाता है", "How a birth chart speaks about love"], ["exam|exams|padhai|study|studies|college|result|परीक्षा|पढ़ाई", "कुंडली में पढ़ाई और परीक्षा कैसे देखी जाती है", "How a birth chart speaks about studies"], ["videsh|abroad|foreign|visa|विदेश", "कुंडली में विदेश जाने का योग कैसे देखते हैं", "How a birth chart speaks about going abroad"], ["ghar|makan|house|property|zameen|jameen|gaadi|मकान|ज़मीन|जमीन|गाड़ी", "कुंडली में घर और ज़मीन कैसे देखी जाती है", "How a birth chart speaks about a home"]].map(function (z) { return [rx(z[0]), z[1], z[2]]; });
  // the same for the cards
  var LIFET = [["reversed|upside", "What a reversed card means"], ["death card|tower|scary|devil|afraid of", "The cards people fear, and what they really mean"], ["yes or no|yes no", "How a yes or no question works with tarot"], ["real|works|believe|how does tarot", "How tarot works, honestly told"], ["ex|love|crush|gf|bf|boyfriend|girlfriend|relationship|he|she|him|her|they|marriage|marry", "What the cards can and cannot say about another person's heart"], ["job|career|work|boss|promotion|business", "Which cards speak about work"], ["money|debt|loan|rich", "Which cards speak about money"]].map(function (z) { return [rx(z[0]), z[1]]; });
  var PUCHH = {
    hi: [["आपकी राशि कौन सी है?", "एक बात बताइए, आपकी राशि कौन सी है? चैट में सिर्फ़ राशि का नाम लिखिए, मैं कल का हाल वहीं बता दूँगा।"], ["शनि, राहु या मंगल, किसके बारे में सुनना है?", "अब आप तय कीजिए। शनि, राहु या मंगल, किसके बारे में सुनना है? नाम लिखिए, उसी की बात करेंगे।"], ["किस बात ने आज सोचने पर मजबूर किया?", "आज दिन भर में ऐसी कौन सी बात हुई जिसने आपको सोचने पर मजबूर किया? एक पंक्ति में लिखिए, उसी पर बात करते हैं।"], ["ज्योतिष की कौन सी बात समझ नहीं आती?", "ज्योतिष की ऐसी कौन सी बात है जो आपको आज तक किसी ने ठीक से नहीं समझाई? लिखिए, आसान भाषा में बताता हूँ।"], ["आपका नक्षत्र कौन सा है?", "जिन्हें अपना नक्षत्र पता है, वे उसका नाम लिखें। उस नक्षत्र का स्वभाव यहीं सुनाऊँगा।"], ["साढ़ेसाती को लेकर क्या सुना है?", "साढ़ेसाती का नाम सुनकर घर में क्या कहा जाता है? जो सुना है, वही लिखिए, फिर देखते हैं उसमें सच कितना है।"], ["नए साल में सबसे पहले क्या बदलना है?", "2027 में सबसे पहले आप क्या बदलना चाहते हैं? नौकरी, आदत या कुछ और? चैट में लिखिए।"], ["आपके शहर का नाम?", "किस-किस शहर के लोग यहाँ बैठे हैं? अपने शहर का नाम लिखिए, मैं पढ़कर सुनाऊँगा।"], ["किस ग्रह का उपाय सुनना है?", "अब आप बताइए, किस ग्रह का उपाय सुनना है? सूर्य, मंगल, शनि, जो नाम चैट में आएगा, उसी का उपाय बताऊँगा।"], ["क्या आप रत्न पहनते हैं?", "आपमें से कौन रत्न पहनता है, और किसके कहने पर पहना? लिखिए, इस पर एक ज़रूरी बात बतानी है।"], ["मांगलिक होने से डर लगता है?", "किसी के रिश्ते में मांगलिक होने की बात अटकी है क्या? हाँ या नहीं लिखिए, फिर उसका सच सुनाता हूँ।"], ["आपका सबसे बड़ा सवाल?", "अगर आज एक ही सवाल पूछना हो, तो वह किस बारे में होगा? शादी, काम, पैसा या घर? एक शब्द काफ़ी है।"]],
    en: [["What is your Moon sign?", "Tell me one thing, what is your sign? Write only the name, and I will tell you about your tomorrow right here."], ["Saturn, Rahu or the Moon?", "You decide now. Saturn, Rahu or the Moon, who shall I talk about? Write the name, and that is what we do."], ["What did nobody explain to you?", "Which part of astrology did nobody ever explain to you properly? Write it, and I will try in simple words."], ["Which story next?", "A story about Hanuman, about Saturn, or about a star? The name that comes in the chat is the one I tell."], ["What was on your mind today?", "What was on your mind today, more than anything else? One line is enough, and we talk about it."], ["Do you wear a gemstone?", "Does anybody here wear a gemstone? Tell me which one, I have something important to say about it."], ["Love, work or money?", "If you had one question tonight, would it be about love, work or money? One word is enough."], ["Do you know your star?", "If you know your nakshatra, your birth star, write its name. I will tell you what it is known for."]],
    tarot: [["Which card keeps coming back to you?", "Is there one card that keeps coming back to you? Write its name, and I will tell you what it wants."], ["Which card scares you?", "Which card would you not like to see on this table? Write it, and let us look at it together."], ["Love, work or money?", "If you had one question for the cards tonight, would it be about love, work or money? One word is enough."], ["What did nobody explain to you?", "What did nobody ever explain to you about tarot? Write it, and I will try in simple words."], ["What was on your mind today?", "What was on your mind today, more than anything else? One line is enough, and we talk about it."], ["Do you read cards yourself?", "Does anybody here read cards for themselves? Tell me how you started."], ["Upright or reversed?", "Do reversed cards make you nervous? Yes or no, and then I tell you how I see it."]]
  };
  window.JTLiveSuno = function (x) {
    var E = x.lang === "en";
    function item(sub, any) { var a = x.items().filter(function (z) { return (any ? /^(kahani|katha)$/.test(z.k) : z.t.indexOf(sub) >= 0) && !x.used(z.k + z.t); }); if (any) a = a.filter(function (z) { return z.k === "kahani"; }).concat(a.filter(function (z) { return z.k !== "kahani"; })); return a[0] || null; }
    function find(t, k) {
      t = String(t || ""); var i, j, it, L = t.trim().split(/\s+/).length;
      if (x.tarot) { for (i = 0; i < LIFET.length; i++) if (LIFET[i][0].test(t) && !x.used("tell" + LIFET[i][1]) && (k === "want" || /[?？]|\b(what|why|how|tell|explain|mean\w*)\b/i.test(t))) return { t: LIFET[i][1] }; return null; }
      var ill = /cancer/i.test(t) && !(L < 3 || /\b(rashi|sign|moon|zodiac|horoscope|rising|cancerian)\b|\b(i am|i'm|im) (a )?cancer\b/i.test(t));   // the illness, not the sign
      if (ill) return null; var sg = SIGN.map(function (r) { return r.test(t); }), si = sg.indexOf(true), nk = NAK.map(function (r) { return r.test(t); }).indexOf(true);
      if (/2027/.test(t) && si >= 0) { it = item(E ? x.sign(si) + " in 2027" : x.sign(si) + " राशि, साल 2027"); if (it) return { it: it }; }
      if (nk >= 0 && !(si >= 0 && L > 3)) { it = x.items().filter(function (z) { return z.k === "nak"; })[nk]; if (it && !x.used("nak" + it.t)) return { it: it }; }
      if (si >= 0 && k !== "want") return { rashi: si };
      if (!E && !x.tarot && UP.test(t)) for (i = 0; i < GRN.length; i++) if (GRN[i][0].test(t) && (it = item(GRN[i][1] + " का उपाय"))) return { it: it };
      for (i = 0; i < MAP.length; i++) if (MAP[i][0].test(t)) for (j = 0; j < MAP[i][E ? 2 : 1].length; j++) { var s = MAP[i][E ? 2 : 1][j]; it = item(s, s === "*"); if (it) return { it: it }; }
      if (k === "want") for (i = 0; i < LIFE.length; i++) if (LIFE[i][0].test(t) && !x.used("tell" + LIFE[i][E ? 2 : 1])) return { t: LIFE[i][E ? 2 : 1] };
      return null;
    }
    return { find: find };
  };
  window.JTLiveSuno.puchh = PUCHH;
})();
