/* Jyotish Tark — what the visitor's own words show: the feeling, and the form in which they want the answer.
   Works on the page, nothing is stored or sent apart from the one line that goes with the question. Used by the chat, the calls and the tarot page. */
(function () {
  "use strict";
  var M = [   // the first that fits; the heavier feelings stand first
    ["tired", /थक (गय|गई|चुक)|हार (गय|गई|मान)|उम्मीद (नहीं|टूट|खत्म|ख़त्म)|कुछ (अच्छा|सही) नहीं हो|\bthak (ga|chuk)|\bhaar (ga|maan)|umm?[ei]+d (nahi|nhi|toot|khatam)|hopeless|given up|fed up with life|exhausted|ক্লান্ত|আশা নেই/i,
      "WORN OUT AND LOSING HOPE. First sentence: how long and how hard this has been for them. Then one true, strong thing in their favour, then ONE small step for this week, no list of duties. Soft and slow. No \"सब ठीक हो जाएगा\", no offer. If their words sound like not wanting to live, drop everything else and point them to somebody close and Tele-MANAS 14416."],
    ["hurt", /दिल टूट|धोखा (दिया|दे दिया|दे रह|हुआ|खा)|रो (रह|पड़|ती|ता)|बहुत (दुख|दर्द|बुरा लग)|छोड़ (दिया|कर चल)|दुखी|उदास|\bdh?ok[h]?a (diya|de |hua|kha)|dil t[ou]+t|\bro (rah|pad|ti|ta)|\bdukh[i]?\b|\budas\b|\bsad\b|heart ?broken|\bhurt\b|crying|miss (him|her)|কষ্ট|কাঁদ|মন খারাপ|দুঃখ/i,
      "HURT. First sentence: name what hurts in their own words. Calm, short sentences. Judge neither them nor the other person. Then what the chart or cards honestly show, and one kind thing to do for themselves. No offer in this answer."],
    ["angry", /बकवास|फालतू|फ़ालतू|झूठ(ा|े|ी)?\b|झूठ|गुस्सा|ग़ुस्सा|बेकार (है|जवाब|ऐप|साइट|बात)|ठग|लूट|पागल बना|\bbakwa+s|faltu|fal?too|\bjh?oo?th|\bgussa|\bbekaa?r (hai|h\b|jawab|app|site|baat|answer)|\bthug|\bloot|scam|fraud|useless|nonsense|rubbish|stupid|waste of|angry|pagal bana|রাগ|বাজে|মিথ্যা|ঠক/i,
      "ANGRY. Do not defend yourself, do not explain astrology, do not say \"शांत रहिए\". If the anger is at an answer or at this site: say sorry once for exactly what went wrong, then give the right answer at once, short and concrete; for money, say how it is put right. If it is at somebody in their life: say that the anger makes sense, then what can really be done. No sweet talk, no joke, no offer."],
    ["afraid", /डर (लग|रह|गय)|डरी|घबरा|चिंता|टेंशन|टेन्शन|बेचैन|\bdar (lag|rah|ga)|ghabr|\bchinta|\btension|bechain|scared|afraid|worried|anxious|nervous|panic|ভয়|চিন্তা|টেনশন/i,
      "AFRAID OR WORRIED. First sentence: the worry itself, in plain words. Second: the steadiest true thing you can say about it. Then what is in their hands. Never enlarge the danger, never use the fear to recommend anything."],
    ["suspicious", /शक (है|हो|कर)|अफेयर|अफ़ेयर|चक्कर (चल|है)|किसी और (के साथ|से (बात|मिल))|\bshak (hai|ho|kar)|affair|cheating|chakkar chal|kisi aur (ke sath (hai|h\b|baat|ghoom|chakkar)|se (baat|mil))|সন্দেহ|পরকীয়া/i,
      "SUSPICIOUS OF SOMEBODY. No chart and no card shows what the other person does: say so plainly and kindly, and never feed the suspicion. Then what helps: one calm, open question to ask that person, and what they themselves need."],
    ["overthinking", /बार.?बार (सोच|ख़?याल|वही)|दिमाग (में|से) (नहीं|वही|घूम|निकल)|सोच.?सोच|ज़्यादा सोच|ज्यादा सोच|ओवर ?थिंक|नींद नहीं आ|\bb[a]+r ?b[a]+r (soch|khaya|wahi|vahi|uske)|soch ?soch|(zyada|jyada) soch|over ?think|dimag (me|mein|se) (wahi|vahi|nahi|ghoom|nikal)|ne+nd nahi aa|can'?t stop thinking|বারবার ভাব|বেশি ভাব/i,
      "OVERTHINKING: the same thought goes round and round. Do not add new possibilities, lists or a second opinion. Say firmly and warmly: the one thing that is known, the one thing nobody can know today, and ONE step to do within a day, with a day on which to look at it again. Clear voice, 60 to 120 words. Tell them that asking again today will not change the answer."],
    ["lonely", /अकेल(ा|ी|े|ापन)|कोई नहीं (है|समझ)|\bakel[aeo]|lonely|alone|koi nahi (hai|samajh)|no one understands|একা/i,
      "LONELY. Warm, unhurried, like somebody who has time. Let them feel heard, then one easy way to a real person (a friend to call, a class, a cousin). You are not a replacement for people."],
    ["guilty", /मेरी गलती|ग़लती मेरी|पछता|शर्म आ|माफ़ी|\bmeri galti|pachh?ta|sharam aa|\bregret|guilty|ashamed|my fault|আমার ভুল|অনুতাপ/i,
      "BLAMING THEMSELVES. No lecture and no \"karma\" as a punishment. Say that seeing it takes honesty, then what can still be put right and how."],
    ["happy", /बहुत खुश|खुश (हूँ|हूं)|खुशख़?बरी|(नौकरी|जॉब|रिश्ता|सिलेक्शन)[^।?]{0,12}(मिल|लग|हो) ?(गई|गया)|लग गई नौकरी|पक्की हो गई|सच निकल|सही निकल|\bkhush (hu|ho)|khushkhabri|(naukri|job|selection|rishta).{0,12}(mil|lag|ho) ?ga[iy]|pakki ho ga|sach nikl|sahi nikl|so happy|excited|got the job|yay+|খুব খুশি|পেয়ে গেছি/i,
      "HAPPY. Share the joy first, specifically, in one lively sentence. Keep the whole answer light and quick, with one idea how to build on it. No warnings out of nowhere."],
    ["confused", /समझ (नहीं|में नहीं) आ|कन्फ्यूज|कंफ्यूज|दुविधा|क्या करूँ क्या न|\bsamajh (nahi|nhi|me nahi|mein nahi)|confus|duvidha|kya karu kya na|don'?t know what to do|বুঝতে পারছি না|দ্বিধা/i,
      "CONFUSED. Make it simple: two ways at most, what each leads to, then your clear recommendation and the first step. Everyday words, no term left unexplained."],
    ["hurry", /जल्दी (बता|बोल|जवाब)|सीधा (बता|जवाब|बोल)|टाइम नहीं|\bjaldi (bata|bol|jawab)|seedh?a (bata|jawab|bol)|sidha (bata|bol)|time nahi|quick(ly)?|asap|hurry|তাড়াতাড়ি|সোজা বল/i,
      "IN A HURRY. The answer itself is the first sentence, then at most three more. Nothing before it."],
    ["doubt", /कैसे मान|भरोसा (नहीं|कैसे)|यकीन (नहीं|कैसे)|सच में\?|सच है क्या|अंधविश्वास|kaise maan|bharosa (nahi|nhi|kaise)|yakeen|yakin (nahi|nhi|kaise)|sach (hai|me) (kya|\?)|andhvishwas|superstition|don'?t believe|is (this|it) (real|true)|বিশ্বাস (হয় না|কীভাবে)/i,
      "DOUBTING. Agree that doubt is sensible. Show one thing they can check themselves, and say what is arithmetic and what is tradition. No pressure to believe."]];
  function mood(q) { q = String(q || ""); for (var i = 0; i < M.length; i++) if (M[i][1].test(q)) return { k: M[i][0], say: M[i][2] }; return null; }
  var F = [
    ["yesno", /(सिर्फ़|सिर्फ|केवल|बस) ?(हाँ|हां|हा) ?(या|\/) ?(ना|नहीं|न)|(हाँ|हां) ?(या|\/) ?(ना|नहीं) (में|मे) (बता|जवाब|बोल)|\b(sirf|bas|only|just) ?(ha+n?|yes) ?(ya|or|\/) ?(na+h?i?|no)\b|\bha+n? ?(ya|\/) ?na+(hi)? (me|mein|main) (bata|jawab|bol)|শুধু হ্যাঁ বা না/i, "They want ONLY YES OR NO: one word for the way it leans (हाँ की तरफ़ / अभी नहीं / 50-50) and ONE short sentence with the reason. Under 30 words."],
    ["short", /(एक|1|दो|2) (लाइन|वाक्य)|(छोटा|छोटे|कम शब्द|संक्षेप|शॉर्ट)( सा| में| मे)? ?(जवाब|उत्तर|बता|में|मे|लिख)|संक्षेप|इतना लंबा (मत|नहीं)|\b(ek|1|do|2) (line|lain)|\bshort ?(me|mein|main|answer|jawab|reply)|chh?ota (jawab|sa|answer)|sank?shep|itna lamba (mat|nahi)|in (one|two|1|2) (line|sentence)s?|\bbrief(ly)?\b|keep it short|সংক্ষেপে|ছোট করে/i, "They want it SHORT: 30 to 60 words in all, no headings, no list, the answer first."],
    ["points", /(पॉइंट|प्वाइंट|बिंदु|लिस्ट)(्स|ओं|स)? ?(में|मे|बना)|\bpoint(s|wise| wise)? ?(me|mein|main|wise|बता)?\b(?=.*\b(me|mein|main|wise|bata|likh)\b)|bullet|step by step|list (bana|me)|পয়েন্ট/i, "They want POINTS: one line with the answer, then 3 to 6 short points, each one idea."],
    ["long", /विस्तार|डिटेल|पूरा बता|लंबा जवाब|\bdetail|vistar|pura bata|lamba jawab|in depth|বিস্তারিত/i, "They want it IN DETAIL: 350 to 500 words with short headings."],
    ["easy", /(आसान|सरल|सिंपल) (भाषा|शब्द|में|मे|करके)|ग्रह(ों)? (की बात |का नाम )?(मत|नहीं|के बिना)|\b(aa?saa?n|saral|simple) (bhasha|shabd|me|mein|language|words|kar ?ke)|explain simply|সহজ (ভাষা|করে)/i, "They want it SIMPLE: words a twelve-year-old understands, at most one planet named, nothing technical."]];
  function formOf(q) { for (var i = 0; i < F.length; i++) if (F[i][1].test(q)) return F[i]; return null; }
  // a wish about form holds for the rest of the conversation, until another one is said; yes/no and detail hold for that question only
  function form(q, hist) {
    var f = formOf(String(q || "")); if (f) return { k: f[0], say: f[2] };
    var u = (hist || []).filter(function (h) { return h && h.r === "u"; });
    for (var i = u.length - 1; i >= 0; i--) { var x = formOf(String(u[i].t || "")); if (x) return /yesno|long/.test(x[0]) ? null : { k: x[0], say: x[2], kept: 1 }; }
    return null;
  }
  function same(a, b) { var w = function (s) { return String(s || "").toLowerCase().split(/[\s,.?!।]+/).filter(function (x) { return x.length > 2; }); }, x = w(a), y = w(b); if (x.length < 3 || y.length < 3) return false; var n = x.filter(function (k) { return y.indexOf(k) >= 0; }).length; return n / Math.min(x.length, y.length) >= 0.7; }
  function lines(q, hist) {
    var m = mood(q); if (!m && (hist || []).filter(function (h) { return h && h.r === "u" && !h.same && same(h.t, q); }).length >= 2) m = { k: "overthinking", say: M.filter(function (x) { return x[0] === "overthinking"; })[0][2] };   // the same question a third time
    var f = form(q, hist), o = [];
    if (!m) { var u = (hist || []).filter(function (h) { return h && h.r === "u"; }).slice(-1)[0]; m = u && mood(u.t); if (m && /hurry|happy|confused|doubt/.test(m.k)) m = null; if (m) m = { k: m.k, say: m.say + " (They said this in the message before; stay in that tone, do not name the feeling again.)" }; }
    if (m) o.push("THE FEELING IN THEIR WORDS: " + m.say + " Never tell them what they feel as a diagnosis, and do not write \"मैं समझ सकता हूँ\".");
    if (f) o.push("ANSWER FORM ASKED BY THE VISITOR (above every rule on length and shape, LAST CHECK included; only safety rules stand higher): " + f.say);
    return o;
  }
  window.JTMood = { mood: mood, form: form, lines: lines };
})();
