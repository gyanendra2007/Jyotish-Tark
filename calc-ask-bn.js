// GENERATED: node tools/en/segtr.js calc-ask-bn --src calc-ask.js --out calc-ask-bn.js (words in tools/en/seg/calc-ask-bn.json). Do not edit by hand.
/* Jyotish Tark — "कुंडली से पूछो": tap a question, get an answer worked out from the person's own KP chart.
   No AI service: every answer comes from the cusp sub-lords, significators and Vimshottari periods
   (same rules as the paid KP report), and every timing respects the person's age (jt-life.js). */
(function () {
  "use strict";
  const C = window.JTCalc, { $, esc } = C, LF = window.JTLife;
  const G = document.documentElement.lang, BN = G === "bn", LG = G === "hi" ? "hi" : "en", f = $("#akForm"), out = $("#akOut"); if (!f || !out) return;
  const wd = (x) => (BN && window.JT_BNR ? window.JT_BNR(x) : x), nb = (x) => (BN ? String(x).replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[d]) : String(x));
  const YR = 365.25 * 864e5;
  const ASK_LINK = "#jtpay-jyotishtarkprashna";
  // a question brought here from the AI helper (?q=…) is offered to the astrologer for a written answer
  const PREQ = (new URLSearchParams(location.search).get("q") || "").trim().slice(0, 300);
  if (PREQ) { const p = $("#akPre"); p.hidden = false; p.querySelector("q").textContent = PREQ; }
  C.placeSearch($("#akPlace"), $("#akPlaceList"));

  // ---------- chart helpers ----------
  let K = null; // {c, X, P, o, age, married, female}
  const inter = (a, b) => a.filter((x) => b.includes(x));
  const uniq = (a) => [...new Set(a)];
  const PN = C.PN, pn = (p) => wd(PN[p] || p);
  const hs = (a) => (a.length ? nb(a.join(", ")) : "—");
  const MON = C.MON, my = (d) => `${wd(MON[d.getMonth()])} ${nb(d.getFullYear())}`, yr = (x) => nb(Math.floor(x));
  const sigA = (p) => K.c.sig[p].all, sigS = (p) => K.c.sig[p].viaStar;
  const csl = (h) => K.c.cusps[h].sub;
  const ageAt = (d) => (d - K.c.birthUTC) / YR;
  const atAge = (n) => new Date(Math.max(Date.now(), K.c.birthUTC.getTime() + n * YR));
  const byAge = (n) => new Date(K.c.birthUTC.getTime() + n * YR);
  function judge(h, pos, neg) {
    const s = K.c.sig[csl(h)], pS = inter(s.viaStar, pos), nS = inter(s.viaStar, neg), pA = inter(s.all, pos);
    const k = pS.length && !nS.length && (pS.length >= 2 || pS.includes(h)) ? "g" : pS.length || pA.length ? "m" : "w";
    return { k, p: csl(h), all: s.all, pS, nS };
  }
  function periods(pos, neg, from, to, bonus) {
    const out = [];
    for (const m of K.c.dasha.md) for (const a of m.ad) {
      if (a.end < from || a.start > to) continue;
      const sA = inter(sigA(a.lord), pos); if (sA.length < 1) continue;
      const s = a.start < from ? from : a.start; if (a.end - s < 0.35 * YR) continue;
      const sc = sA.length + inter(sigS(a.lord), pos).length + inter(sigA(m.lord), pos).length * 0.5 - inter(sigS(a.lord), neg || []).length * 0.75 + (bonus ? bonus(a.lord) : 0);
      out.push({ m: m.lord, a: a.lord, s, e: a.end, sc });
    }
    return out;
  }
  const best = (arr, n, min) => arr.filter((x) => x.sc >= (min || 2)).slice(0, n || 2);
  const win = (x) => `<li><b>${my(x.s)} – ${my(x.e)}</b> <small>(${pn(x.m)} মহাদশা, ${pn(x.a)} অন্তর্দশা · বয়স ${ages(x)})</small></li>`;
  const ages = (x) => { const a = yr(ageAt(x.s)), b = yr(ageAt(x.e)); return a === b ? a : a + "–" + b; };
  const V = { g: ["প্রবল", "g"], m: ["সাধারণ", "m"], w: ["পরিশ্রমে", "w"] };
  const verdict = (k) => `<span class="ak-v ${V[k][1]}">${V[k][0]}</span>`;
  const why = (j, hname) => `<p class="ak-why">কেন: ${hname} কাস্পের সাব-লর্ড ${pn(j.p)}, যা ভাব ${hs(j.all)} নির্দেশ করে।</p>`;

  // ---------- answers ----------
  const Q = {
    job: { t: "চাকরি কবে হবে বা বদলাবে?", k: /naukri|nokri|job|नौकरी|जॉब|placement|career|करियर|काम|চাকরি|কাজ|কেরিয়ার/i, fn() {
      const j = judge(10, [2, 6, 10, 11], [5, 8, 12]), svc = j.all.includes(6), biz = j.all.includes(7);
      if (K.age < 16) return `<h4>কেরিয়ারের দিশা</h4><p>বয়স এখন ${yr(K.age)} বছর, তাই এখনই চাকরির প্রশ্ন নয়। এখন পড়াশোনাই কেরিয়ারের ভিত। কুণ্ডলী অনুযায়ী ভবিষ্যতে ${svc && !biz ? "চাকরি বা সেবা ক্ষেত্র" : biz && !svc ? "নিজের কাজ বা ব্যবসা" : "চাকরি, আর অভিজ্ঞতার পরে নিজের কাজও"} স্বভাবের অনুকূল হবে।</p>${(() => { const w = best(periods([2, 6, 10, 11], [5, 8, 12], atAge(18), byAge(32)), 1); return w.length ? `<p>প্রথম চাকরি বা কেরিয়ার শুরুর প্রথম ভালো সময়:</p><ul>${w.map(win).join("")}</ul>` : ""; })()}${why(j, "১০ম")}`;
      if (K.age >= 62) return `<h4>কাজ ও সম্মান</h4><p>${yr(K.age)} বছর বয়সে চাকরির চেয়ে অভিজ্ঞতা দিয়ে পথ দেখানো, সম্মান ও পরিবারের কাজ এগিয়ে থাকে। ${j.k === "g" ? "কুণ্ডলী মান-সম্মান বজায় রাখার পক্ষে ভালো।" : "মনের মতো ছোট কাজ বা সেবা মনকে খুশি রাখবে।"}</p>${why(j, "১০ম")}`;
      const w = best(periods([2, 6, 10, 11], [5, 8, 12], atAge(18), new Date(atAge(18).getTime() + 8 * YR), (a) => (a === csl(10) ? 1 : 0)), 2);
      return `<h4>চাকরি ও কেরিয়ার ${verdict(j.k)}</h4><p>${svc && biz ? "আপনার জন্য চাকরিই প্রথম পথ, পরে নিজের কাজও সম্ভব।" : svc ? "আপনার জন্য চাকরি বা সেবা ক্ষেত্রই সবচেয়ে স্থির পথ।" : biz ? "আপনার কুণ্ডলী নিজের কাজ বা ব্যবসার দিকে বেশি ঝুঁকে আছে।" : "কেরিয়ার গড়ে পরিশ্রম আর ঠিক সুযোগে।"} ${w.length ? "নতুন চাকরি, বদল বা উন্নতির সবচেয়ে ভালো সময়:" : "আগামী কয়েক বছরে দশার খুব প্রবল সমর্থন নেই। এখন দক্ষতা বাড়ানোয় মন দিন।"}</p>${w.length ? `<ul>${w.map(win).join("")}</ul>` : ""}${why(j, "১০ম")}`;
    } },
    marriage: { t: "বিয়ে কবে হবে?", k: /shaadi|shadi|vivah|marriage|शादी|विवाह|rishta|रिश्ता|marry|married|wedding|spouse|বিয়ে|বিবাহ|সম্বন্ধ/i, fn() {
      const j = judge(7, [2, 7, 11], [1, 6, 10]);
      if (K.married) { const w = best(periods([2, 7, 11], [1, 6, 10], new Date(), new Date(Date.now() + 6 * YR)), 2); return `<h4>দাম্পত্য জীবন ${verdict(j.k)}</h4><p>আপনি বিবাহিত। ${j.k === "g" ? "সপ্তম ভাব ভালো। পারস্পরিক সহযোগিতায় দাম্পত্য সুখের থাকে।" : "সম্পর্কে ধৈর্য, খোলামেলা কথা আর একে অপরের জন্য সময়, এটাই সবচেয়ে বড় উপায়।"}</p>${w.length ? `<p>দাম্পত্য ও পরিবারের সহায়ক সময়:</p><ul>${w.map(win).join("")}</ul>` : ""}${why(j, "৭ম")}`; }
      if (K.age >= 50) return `<h4>বিবাহ ও সঙ্গী</h4><p>এই বয়সে সঙ্গীর প্রশ্ন থাকলে সেই সময়ের প্রশ্ন কুণ্ডলী থেকে দেখাই ভালো। ${j.k === "w" ? "" : "কুণ্ডলীতে সঙ্গের যোগ বজায় আছে।"}</p>${why(j, "৭ম")}`;
      const w = best(periods([2, 7, 11], [1, 6, 10], atAge(21), new Date(Math.max(byAge(38).getTime(), Date.now() + 8 * YR)), (a) => (a === csl(7) || a === K.c.cusps[7].star ? 1.5 : a === "Venus" ? 1 : 0)), 2, 2.5);
      return `<h4>বিবাহ ${verdict(j.k)}</h4><p>${j.k === "g" ? "কুণ্ডলীতে বিবাহের স্পষ্ট যোগ আছে।" : j.k === "m" ? "বিবাহের যোগ আছে, তবে ঠিক সময়ে আর একটু ধৈর্যে।" : "বিবাহে দেরি বা বাধার ইঙ্গিত আছে। উপায় আর ঠিক সময়ে চেষ্টা করলে পথ খোলে।"}${K.age < 21 ? ` বয়স এখন ${yr(K.age)} বছর, তাই ২১ বছর বয়সের পরের সময় দেখা হয়েছে।` : ""}</p>${w.length ? `<p>বিবাহের সবচেয়ে প্রবল সময়:</p><ul>${w.map(win).join("")}</ul>` : `<p>আগামী কয়েক বছরে দশার খুব প্রবল সমর্থন নেই। তখন প্রশ্ন কুণ্ডলী থেকে সময় দেখা হয়।</p>`}${why(j, "৭ম")}`;
    } },
    love: { t: "লাভ ম্যারেজ না অ্যারেঞ্জড?", k: /love|lov|prem|प्रेम|लव|arrange|अरेंज|প্রেম|লাভ|অ্যারেঞ্জ/i, fn() {
      const s5 = sigA(csl(5)), s7 = sigA(csl(7)), lv = s5.includes(7) || s7.includes(5);
      if (K.married) return `<h4>সম্পর্কে প্রেম</h4><p>আপনি বিবাহিত। এখন ৫ম ভাব সম্পর্কের রোমান্স, সৃজনশীলতা ও সন্তানের সঙ্গে যুক্ত। ${lv ? "৫ম ও ৭ম ভাবের যোগ দাম্পত্যে প্রেম ও আপন ভাব বজায় রাখে।" : "একসঙ্গে ঘোরা, শখ ভাগ করে নেওয়া আর ছোট ছোট চমক সম্পর্ককে সতেজ রাখে।"}</p>`;
      if (K.age < 16) return `<h4>বন্ধুত্ব ও অনুভূতি</h4><p>বয়স এখন ${yr(K.age)} বছর। এই প্রশ্ন বড় হলে দেখাই ভালো। এখন কুণ্ডলীর ৫ম ভাব পড়াশোনা, সৃজনশীলতা ও ভালো বন্ধুর দিকে ইঙ্গিত করে।</p>`;
      return `<h4>প্রেমের বিয়ের সম্ভাবনা <span class="ak-v ${lv ? "g" : "m"}">${lv ? "ভালো" : "সাধারণ"}</span></h4><p>${lv ? "৫ম (প্রেম) ও ৭ম (বিবাহ) ভাব পরস্পর যুক্ত। প্রেমের সম্পর্ক বিয়ে পর্যন্ত পৌঁছানোর যোগ আছে; পরিবারের সম্মতিতে পথ সহজ হবে।" : "প্রেম ও বিবাহের ভাব সরাসরি যুক্ত নয়। পরিবারের পছন্দ বা পরিচয়ে হওয়া (অ্যারেঞ্জড) বিয়ে বেশি স্থির হবে।"}</p><p class="ak-why">কেন: ৫ম কাস্পের সাব-লর্ড ${pn(csl(5))} ভাব ${hs(s5)} এবং ৭ম কাস্পের সাব-লর্ড ${pn(csl(7))} ভাব ${hs(s7)} নির্দেশ করে।</p>`;
    } },
    foreign: { t: "বিদেশ যাওয়ার যোগ আছে?", k: /videsh|foreign|abroad|विदेश|बाहर|usa|canada|dubai|বিদেশ/i, fn() {
      const j = judge(12, [3, 9, 12], [4]), settle = sigA(csl(12)).includes(12) && !sigS(csl(12)).includes(4);
      if (K.age >= 60) return `<h4>বিদেশ বা দূরযাত্রা</h4><p>${j.k === "w" ? "দীর্ঘ বিদেশযাত্রার যোগ কম; দেশে তীর্থযাত্রা বেশি সুখের হবে।" : "তীর্থযাত্রা বা পরিবারের সঙ্গে দেখা করতে দূরে (বিদেশ সহ) যাওয়ার যোগ আছে। শরীরের খেয়াল রেখে পরিকল্পনা করুন।"}</p>${why(j, "১২শ")}`;
      const w = best(periods([3, 9, 12], [4], atAge(16), new Date(atAge(16).getTime() + 15 * YR)), 2);
      return `<h4>বিদেশ ${verdict(j.k)}</h4><p>${j.k === "g" ? `বিদেশযাত্রার স্পষ্ট যোগ আছে${settle ? ", আর দীর্ঘদিন বাইরে থাকার সম্ভাবনাও" : ""}।` : j.k === "m" ? "পড়াশোনা, কাজ বা বেড়ানোর জন্য বিদেশযাত্রা সম্ভব; স্থায়ীভাবে থাকার যোগ দুর্বল।" : "কুণ্ডলী নিজের দেশেই উন্নতির দিকে বেশি ঝুঁকে আছে; ছোট বিদেশযাত্রা সম্ভব।"}</p>${w.length ? `<ul>${w.map(win).join("")}</ul>` : ""}${why(j, "১২শ")}`;
    } },
    house: { t: "নিজের বাড়ি কবে হবে?", k: /ghar|makan|house|flat|property|घर|मकान|प्रॉपर्टी|ज़मीन|plot|বাড়ি|ফ্ল্যাট|জমি/i, fn() {
      const j = judge(4, [4, 11, 12], [3, 5]);
      if (K.age >= 60) return `<h4>বাড়ি ও সম্পত্তি ${verdict(j.k)}</h4><p>${j.k === "g" ? "বাড়ি ও সম্পত্তির সুখ বজায় থাকে।" : "সম্পত্তির ব্যাপারে ধৈর্য রাখুন।"} এই বয়সে সম্পত্তির কাগজ, উইল ও পরিবারে ভাগের মতো সিদ্ধান্ত ভেবেচিন্তে, পরিবারের সম্মতিতে নিন।</p>${why(j, "৪র্থ")}`;
      const w = best(periods([4, 11, 12], [3, 5], atAge(22), new Date(atAge(22).getTime() + 15 * YR), (a) => (a === csl(4) ? 1 : 0)), 2);
      return `<h4>নিজের বাড়ি ও সম্পত্তি ${verdict(j.k)}</h4><p>${j.k === "g" ? "নিজের বাড়ি ও সম্পত্তির প্রবল যোগ আছে।" : j.k === "m" ? "বাড়ির যোগ আছে, তবে পরিশ্রম ও পরিকল্পনায় (ঋণ সহ) হয়।" : "সম্পত্তি ধীরে ধীরে ও দেরিতে হয়। আগে সঞ্চয়ের পাকা পরিকল্পনা করুন।"}${K.age < 22 ? ` বয়স এখন ${yr(K.age)} বছর, তাই ২২ বছরের পরের সময় দেখা হয়েছে।` : ""}</p>${w.length ? `<ul>${w.map(win).join("")}</ul>` : ""}${why(j, "৪র্থ")}`;
    } },
    biz: { t: "ব্যবসা করব না চাকরি?", k: /business|biz|vyapar|बिज़नेस|व्यापार|धंधा|dukan|दुकान|ব্যবসা|দোকান/i, fn() {
      const s = sigA(csl(10)), svc = s.includes(6), biz = s.includes(7) || s.includes(11) && !svc;
      if (K.age >= 60) return `<h4>কর্মজীবন</h4><p>আপনার কুণ্ডলী ${svc && !biz ? "চাকরি বা সেবার" : biz && !svc ? "নিজের কাজ বা ব্যবসার" : "চাকরি ও নিজের কাজ, দুটিরই"} অনুকূল ছিল। এখন এই অভিজ্ঞতা পরিবার বা নতুন প্রজন্মকে পরামর্শ দিতে সবচেয়ে বেশি কাজে আসে।</p>`;
      const tip = K.age < 21 ? `<p>বয়স এখন ${yr(K.age)} বছর। এটি স্বভাবের দিশা; আগে পড়াশোনা ও দক্ষতা, তারপর সিদ্ধান্ত।</p>` : "";
      return `<h4>চাকরি না ব্যবসা</h4><p>${svc && !biz ? "আপনার জন্য <b>চাকরি</b> বেশি স্থির ও লাভজনক; ব্যবসা করলে অংশীদারিতে আর ছোট করে শুরু করুন।" : biz && !svc ? "আপনার কুণ্ডলী <b>নিজের কাজ বা ব্যবসার</b> অনুকূল। অংশীদারি বা গ্রাহকের সঙ্গে যুক্ত কাজ লাভ দেয়।" : "দুটিই সম্ভব: <b>আগে চাকরিতে অভিজ্ঞতা</b>, তারপর নিজের কাজ। এই ক্রমই আপনার জন্য সবচেয়ে নিরাপদ।"}</p>${tip}<p class="ak-why">কেন: ১০ম কাস্পের সাব-লর্ড ${pn(csl(10))} ভাব ${hs(s)} নির্দেশ করে (৬ = চাকরি, ৭ = ব্যবসা)।</p>`;
    } },
    money: { t: "টাকা কবে আসবে?", k: /paisa|paise|money|dhan|पैसा|धन|income|कमाई|salary|loan|कर्ज़|টাকা|আয়|ঋণ/i, fn() {
      const j = judge(11, [2, 6, 11], [5, 8, 12]);
      if (K.age < 18) return `<h4>অর্থ</h4><p>বয়স এখন ${yr(K.age)} বছর। অর্থের যোগ বড় হলে দেখা যাবে। ${j.k === "g" ? "কুণ্ডলীতে ভবিষ্যতে ভালো আয়ের যোগ আছে।" : "ভবিষ্যতে আয় পরিশ্রম ও সঞ্চয়ের অভ্যাসে বাড়বে। সঞ্চয়ের অভ্যাস এখন থেকেই শেখান।"}</p>${why(j, "১১শ")}`;
      const w = best(periods([2, 6, 11], [5, 8, 12], new Date(), new Date(Date.now() + 10 * YR)), 2);
      return `<h4>অর্থলাভ ${verdict(j.k)}</h4><p>${j.k === "g" ? "আয় ও লাভের ভালো যোগ আছে।" : j.k === "m" ? "আয় ঠিক থাকে, তবে খরচও সঙ্গে চলে। নিয়মিত সঞ্চয় করুন।" : "অর্থ পরিশ্রমে ও ধীরে আসে; ঝুঁকির বিনিয়োগ এড়িয়ে চলুন।"} ${w.length ? "আর্থিক দিক থেকে সবচেয়ে ভালো সময়:" : ""}</p>${w.length ? `<ul>${w.map(win).join("")}</ul>` : ""}${why(j, "১১শ")}`;
    } },
    child: { t: "সন্তানের যোগ কবে?", k: /santan|baby|child|bacha|संतान|बच्चा|बच्चे|pregnan|kids|সন্তান|বাচ্চা/i, fn() {
      const j = judge(5, [2, 5, 11], [1, 4, 10]);
      if (!K.married && K.age < 50) return `<h4>সন্তান</h4><p>এই প্রশ্ন বিয়ের পরে, দুজনের কুণ্ডলী দেখে করাই সবচেয়ে ঠিক। ${j.k === "g" ? "কুণ্ডলীতে সন্তানসুখের ভালো যোগ আছে।" : ""}</p>`;
      if (K.age >= (K.female ? 45 : 50)) return `<h4>সন্তানসুখ ${verdict(j.k)}</h4><p>আপনার বয়স অনুযায়ী এই ভাব সন্তানের উন্নতি ও তাদের থেকে পাওয়া সুখ বোঝায়। ${j.k === "g" ? "সন্তানের কাছ থেকে সুখ ও সহযোগিতার ভালো যোগ আছে।" : "সন্তানের সঙ্গে সম্পর্কে ধৈর্য ও খোলামেলা কথা রাখুন।"}</p>${why(j, "৫ম")}`;
      const w = best(periods([2, 5, 11], [1, 4, 10], atAge(24), byAge(K.female ? 42 : 48), (a) => (a === "Jupiter" ? 1 : 0)), 2, 1.5);
      return `<h4>সন্তান ${verdict(j.k)}</h4><p>${j.k === "g" ? "সন্তানের স্পষ্ট যোগ আছে।" : j.k === "m" ? "সন্তানের যোগ আছে, একটু ধৈর্যের সঙ্গে।" : "সন্তানের বিষয়ে দেরির ইঙ্গিত আছে। সবার আগে ডাক্তারের পরামর্শ।"}</p>${w.length ? `<ul>${w.map(win).join("")}</ul>` : ""}<p class="ak-why">সন্তান সংক্রান্ত প্রতিটি চিকিৎসার সিদ্ধান্তে ডাক্তারের পরামর্শ নিন। ৫ম কাস্পের সাব-লর্ড ${pn(csl(5))} ভাব ${hs(j.all)} নির্দেশ করে।</p>`;
    } },
    study: { t: "পড়াশোনা ও প্রতিযোগিতামূলক পরীক্ষা", k: /padhai|study|exam|पढ़ाई|परीक्षा|exam|neet|jee|upsc|ssc|competition|प्रतियोगी|পড়া|পরীক্ষা/i, fn() {
      const j = judge(4, [4, 9, 11], [3, 8, 12]), s9 = sigA(csl(9));
      if (K.age >= 40) return `<h4>শেখা</h4><p>${yr(K.age)} বছর বয়সেও নতুন দক্ষতা শেখা আপনার পক্ষে ${j.k === "w" ? "পরিশ্রমে" : "সহজেই"} সম্ভব। এই ভাব এখন সন্তানদের পড়াশোনায় আপনার পথ দেখানোর সঙ্গেও যুক্ত।</p>${why(j, "৪র্থ")}`;
      const to = new Date(Math.min(Date.now() + 10 * YR, byAge(35).getTime())), from = atAge(14);
      const w = to > from ? best(periods([6, 11, 9, 10], [8, 12], from, to), 2, 2) : [];
      return `<h4>পড়াশোনা ${verdict(j.k)}</h4><p>${j.k === "g" ? "ভালো পড়াশোনা, দ্রুত বোঝা ও ডিগ্রি সম্পূর্ণ হওয়ার যোগ আছে।" : j.k === "m" ? "পড়াশোনা ভালো হয়, তবে মাঝে কখনো বাধা বা বিষয় বদল সম্ভব। লেগে থাকলে সম্পূর্ণ হয়।" : "পড়াশোনায় বেশি পরিশ্রম লাগবে; নিয়মিত অভ্যাস ও ঠিক পথনির্দেশ জরুরি।"}${s9.includes(12) ? " উচ্চশিক্ষার জন্য দূরের শহর বা বিদেশের যোগও আছে।" : ""}</p>${w.length ? `<p>প্রতিযোগিতামূলক পরীক্ষার ভালো সময়:</p><ul>${w.map(win).join("")}</ul>` : ""}${why(j, "৪র্থ")}`;
    } },
    year: { t: "এ বছর কী খেয়াল রাখব?", k: /saal|year|2027|साल|वर्ष|aaj|abhi|अभी|time|समय|বছর|সময়|এখন/i, fn() {
      const cur = window.JTKP.currentDasha(K.c.dasha, new Date()); if (!cur) return "<p>দশা পাওয়া গেল না।</p>";
      const ad = cur.ad, S = uniq(sigS(ad.lord).length ? sigS(ad.lord) : sigA(ad.lord)).slice(0, 3);
      const themes = uniq(S.map((h) => (LF ? wd(LF.evt(h, K.age, BN ? "hi" : LG, null) || "") : null) || ({ 1: "স্বাস্থ্য ও ব্যক্তিত্ব", 2: "অর্থ, বাক্য ও পরিবার", 3: "সাহস, চেষ্টা ও ভাই-বোন", 4: "বাড়ি, মা ও সুখ", 5: "বুদ্ধি, প্রেম ও সন্তান", 6: "চাকরি, প্রতিযোগিতা ও স্বাস্থ্য", 7: "বিবাহ ও অংশীদারি", 8: "হঠাৎ বদল ও সাবধানতা", 9: "ভাগ্য, গুরু ও ধর্ম", 10: "কেরিয়ার ও সুনাম", 11: "লাভ ও বন্ধু", 12: "খরচ, যাত্রা ও বিশ্রাম" })[h]));
      const care = inter(sigS(ad.lord), [8, 12]).length && inter(sigS(ad.lord), [2, 6, 10, 11]).length < 2;
      const ss = K.X.sadeSati(new Date(Date.now() - 8 * YR), new Date(Date.now() + 3 * YR)).episodes.find((e) => e.start <= Date.now() && e.end >= Date.now());
      return `<h4>এখনকার সময়: ${pn(cur.md.lord)}–${pn(ad.lord)} দশা</h4><p>এই অন্তর্দশা ${my(ad.end)} পর্যন্ত চলবে। এই সময়ে <b>${themes.join("; ")}</b> সংক্রান্ত বিষয় সামনে থাকবে। ${care ? "৮ম বা ১২শ ভাবের যোগ থাকায় খরচ, স্বাস্থ্য ও তাড়াহুড়োর সিদ্ধান্তে সাবধান থাকুন।" : "সময় মোটের উপর সহায়ক। পরিকল্পনা করে এগোন।"}</p>${ss ? `<p>শনির <b>সাড়েসাতি</b> -ও চলছে। ধৈর্য, শৃঙ্খলা ও নিয়মিত দিনচর্যা রাখুন।</p>` : ""}<p class="ak-why">পরের অন্তর্দশা: ${(() => { const i = cur.md.ad.indexOf(ad); const n = cur.md.ad[i + 1]; return n ? `${pn(n.lord)} (${my(n.start)} থেকে)` : "নতুন মহাদশা"; })()}</p>`;
    } },
    health: { t: "স্বাস্থ্যে কোন দিকে খেয়াল রাখব?", k: /sehat|health|bimari|सेहत|बीमारी|स्वास्थ्य|স্বাস্থ্য|শরীর|অসুখ/i, fn() {
      const AREA = { Sun: "চোখ, হৃদয় ও হাড়", Moon: "ঘুম, মন ও জলবাহিত সমস্যা", Mars: "চোট, রক্ত ও গরম", Mercury: "ত্বক, স্নায়ু ও শ্বাস", Jupiter: "ওজন, লিভার ও শর্করা", Venus: "হরমোন, কিডনি ও ত্বক", Saturn: "গাঁট, হাড় ও পুরোনো ক্লান্তি", Rahu: "অ্যালার্জি, অনিয়মিত দিনচর্যা", Ketu: "ছোট ক্ষত ও হঠাৎ কষ্ট" };
      return `<h4>স্বাস্থ্য</h4><p>প্রথায় স্বাস্থ্যের জন্য ষষ্ঠ ভাব দেখা হয়। আপনার ৬ষ্ঠ কাস্পের সাব-লর্ড ${pn(csl(6))}-কে এগুলির সঙ্গে যুক্ত করা হয়: <b>${AREA[csl(6)] || "দিনচর্যা"}</b>। ঘুম, খাওয়া-দাওয়া ও নিয়মিত পরীক্ষার খেয়াল রাখুন।</p><p class="ak-why">এটি চিকিৎসার রোগনির্ণয় নয়। কোনো কষ্ট হলে ডাক্তার দেখান।</p>`;
    } }
  };
  const ORDER = ["job", "marriage", "love", "foreign", "house", "biz", "money", "child", "study", "year", "health"];

  // ---------- form ----------
  function bad(el, m) { const e = el.closest(".kn-r").querySelector(".kn-e"); e.textContent = m; e.hidden = !m; if (m) el.setAttribute("aria-invalid", "true"); else el.removeAttribute("aria-invalid"); return m ? el : null; }
  function read() {
    const q = f.querySelector("[name=akQ]:checked"), n = $("#akName"), t = $("#akTime"), p = $("#akPlace"), g = $("#akGender");
    const bads = [PREQ ? null : bad(f.querySelector("[name=akQ]"), q ? "" : "প্রশ্ন বেছে নিন।"), bad(n, n.value.trim() ? "" : "নাম লিখুন।"), f.querySelector("[data-dmy]").jt.check(true), bad(t, t.value ? "" : "জন্মসময় লিখুন।"), bad(p, p.dataset.lat ? "" : "তালিকা থেকে শহর বেছে নিন।"), bad(g, g.value ? "" : "বেছে নিন।")];
    const first = bads.filter(Boolean)[0]; if (first) { first.focus(); return null; }
    return { q: q ? q.value : "", o: { name: n.value.trim(), dob: $("#akDob").value, time: t.value, place: p.value.trim(), lat: +p.dataset.lat, lng: +p.dataset.lng } };
  }
  // KP chart (KP ayanamsa) for the cusps and sub-lords; dasha from the Lahiri chart so it matches the free kundali
  function make(o) {
    const at = (dm) => { const d = new Date(Date.parse(o.dob + "T" + o.time + ":00Z") + dm * 6e4).toISOString(); return C.chart(Object.assign({}, o, { ayanamsa: "kp", dob: d.slice(0, 10), time: d.slice(11, 16) })); };
    const r = at(0), rl = C.chart(o), base = { X: rl.X, P: r.P, o, age: LF ? LF.age(o.dob) : (Date.now() - new Date(o.dob)) / YR, married: $("#akStatus").value === "married", female: $("#akGender").value === "female" };
    const mk = (x) => { x.c.dasha = rl.c.dasha; x.c.birthUTC = rl.c.birthUTC; return Object.assign({}, base, { c: x.c }); };
    K = mk(r); near = [mk(at(-4)), mk(at(4))];
  }
  let near = [];
  // the same answer for a birth 4 minutes earlier and later? (sub-lords of the cusps move on every few minutes)
  function firm(k) {
    const plain = (h) => h.replace(/<p class="ak-why">[\s\S]*?<\/p>/g, ""), me = K, a = plain(Q[k].fn()); let same = true;
    try { near.forEach((x) => { K = x; if (plain(Q[k].fn()) !== a) same = false; }); } finally { K = me; }
    return same;
  }
  f.addEventListener("submit", (e) => {
    e.preventDefault();
    const d = read(), er = $("#akErr"); if (!d) return; er.hidden = true;
    const b = f.querySelector("[type=submit]"), t = b.textContent; b.disabled = true; b.textContent = "কুণ্ডলী তৈরি হচ্ছে…";
    const end = (m) => { b.disabled = false; b.textContent = t; if (m) { er.textContent = m; er.hidden = false; } };
    C.ready(() => setTimeout(() => { try { make(d.o); open(d.q); end(); } catch (x) { console.error(x); end("গণনা করা গেল না। আরেকবার চেষ্টা করুন।"); } }, 30), () => end("পাতা পুরো খোলেনি। ইন্টারনেট দেখে আবার চেষ্টা করুন।"));
  });
  // ---------- answers: one list, the chosen question first and open ----------
  const paid = (x) => `<a class="kn-btn${x || ""} ak-paid" href="${ASK_LINK}">জ্যোতিষীকে জিজ্ঞাসা করুন, ₹১০১</a>`;
  function open(q) {
    const m = C.moonInfo(K.P), L = (q ? [q] : []).concat(ORDER.filter((x) => x !== q));
    out.innerHTML = `<div class="kn-top"><h2 tabindex="-1">${esc(K.o.name)}</h2><div class="kn-who"><p>লগ্ন ${wd(C.RASHI[K.c.cusps[1].sign - 1])}, রাশি ${wd(C.RASHI[m.sign - 1])}, নক্ষত্র ${wd(C.NAK[m.nak - 1])}, বয়স ${yr(K.age)}</p><button type="button" class="kn-lk" data-edit>তথ্য বদলান</button></div></div>` +
      (PREQ ? `<section class="kn-s ak-pre"><h2>আপনার প্রশ্ন</h2><p>“${esc(PREQ)}”</p><p>জ্যোতিষী জ্ঞানেন্দ্র সিং তোমর আপনার কুণ্ডলী দেখে এটি নিজে পড়বেন এবং ২৪ ঘণ্টার মধ্যে WhatsApp-এ লিখে উত্তর দেবেন, হিন্দি বা ইংরেজিতে।</p><div class="gm-go">${paid()}</div></section>` : "") +
      `<section class="kn-s ak-a">${L.map((k) => `<details data-q="${k}"><summary>${Q[k].t}</summary><div></div></details>`).join("")}<p class="rp-sm rp-note">এটি KP পদ্ধতির ইঙ্গিত, নিশ্চয়তা নয়।</p></section>
      <section class="kn-s"><h2>আপনার প্রশ্ন তালিকায় নেই?</h2><form class="kn-f ak-free" novalidate><div class="kn-r"><label class="kn-l" for="akTxt">নিজের প্রশ্ন লিখুন</label><input id="akTxt" type="text" class="kn-i" maxlength="200" autocomplete="off" placeholder="যেমন: বাড়ি কবে হবে?"></div><div class="gm-go"><button type="submit" class="kn-btn line">উত্তর খুঁজুন</button></div></form><div id="akMiss" aria-live="polite"></div></section>`;
    document.body.classList.add("ak-done"); C.track("ask_open", { age: Math.floor(K.age) });
    if (q) out.querySelector("details").open = true;
    window.scrollTo(0, Math.max(0, out.getBoundingClientRect().top + window.scrollY - 84)); out.querySelector("h2").focus({ preventScroll: true });
  }
  out.addEventListener("toggle", (e) => {
    const d = e.target; if (!d.open || !d.dataset.q) return; const h = d.lastElementChild, k = d.dataset.q; if (h.innerHTML) return;
    let x; try { x = Q[k].fn() + (`<p class="ak-why">${firm(k) ? "জন্মসময় ৪ মিনিট এদিক-ওদিক হলেও এই উত্তরই থাকবে।" : "জন্মসময় ৪ মিনিট এদিক-ওদিক হলে এই উত্তর বদলাতে পারে।"}</p>`); } catch (er) { console.error(er); x = "<p>উত্তর তৈরি করা গেল না। জন্মের তথ্য দেখে আবার চেষ্টা করুন।</p>"; }
    h.innerHTML = k === "year" ? x.replace(/<h4>/, '<p class="ak-vd"><b>').replace("</h4>", "</b></p>") : x.replace(/<h4>[\s\S]*?<\/h4>/, (t) => t.replace(/^<h4>.*?(<span[\s\S]*)?<\/h4>$/, (a, v) => (v ? `<p class="ak-vd">কুণ্ডলীতে যোগ: ${v}</p>` : "")));
    C.track("ask_q", { q: k });
  }, true);
  out.addEventListener("submit", (e) => {
    e.preventDefault(); const t = $("#akTxt").value.trim(), ms = $("#akMiss"); if (!t) return $("#akTxt").focus();
    const k = ORDER.find((x) => Q[x].k.test(t.normalize("NFC")));
    if (k) { ms.innerHTML = ""; const d = out.querySelector(`[data-q="${k}"]`); d.open = true; d.scrollIntoView({ block: "start" }); d.firstElementChild.focus({ preventScroll: true }); return; }
    asked = t; C.track("ask_unmatched", {});
    ms.innerHTML = `<p>এই প্রশ্নের তৈরি উত্তর এখানে নেই। AI জ্যোতিষ এক্সপার্টকে বিনামূল্যে জিজ্ঞাসা করতে পারেন, অথবা জ্যোতিষী জ্ঞানেন্দ্র সিং তোমরের কাছ থেকে লিখিত উত্তর নিতে পারেন। তাঁর উত্তর ২৪ ঘণ্টার মধ্যে WhatsApp-এ আসে, হিন্দি বা ইংরেজিতে।</p><div class="gm-go"><button type="button" class="kn-btn line" data-chat>এক্সপার্টকে বিনামূল্যে জিজ্ঞাসা করুন</button>${paid(" line")}</div>`;
  });
  let asked = "";
  out.addEventListener("click", (e) => {
    if (e.target.closest("[data-edit]")) { document.body.classList.remove("ak-done"); window.scrollTo(0, 0); $("#akName").focus({ preventScroll: true }); }
    if (e.target.closest("[data-chat]")) { C.track("ask_to_chat", {}); if (window.JT_ASK) window.JT_ASK(asked); }
  });
  // ₹101 question: verified checkout when the order backend is live, else the UPI box
  function paidAsk(e) {
    C.track("ask_paid_click", {}); const CO = window.JTCheckout; if (!CO || !CO.enabled()) return;
    e.preventDefault();
    const o = K ? K.o : {};
    CO.pay("prashna", { name: o.name || "", dob: o.dob || "", time: o.time || "", place: o.place || "", lat: o.lat, lng: o.lng, gender: K ? (K.female ? "female" : "male") : "", marital: K && K.married ? "married" : "single", lang: LG }, { question: true, qtext: asked || PREQ, title: "জ্যোতিষীকে একটি প্রশ্ন" });
  }
  document.addEventListener("click", (e) => { const a = e.target.closest && e.target.closest("a.ak-paid"); if (a) paidAsk(e); });
  // paid-question return
  const thanks = () => { const t = $("#akThanks"); t.innerHTML = `<h2>পেমেন্ট পেয়েছি, ধন্যবাদ</h2><p>আপনার প্রশ্ন পেয়েছি। জ্যোতিষী জ্ঞানেন্দ্র সিং তোমর ২৪ ঘণ্টার মধ্যে আপনার WhatsApp নম্বরে উত্তর পাঠাবেন।</p>`; t.hidden = false; };
  if (/[?&]jtpaid=prashna/.test(location.search) && window.JTCheckout && window.JTCheckout.enabled()) window.JTCheckout.confirm("prashna", () => thanks(), LG);
  else if (/[?&]jtpaid=ask/.test(location.search)) thanks();
})();
