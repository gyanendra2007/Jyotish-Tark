// Tarot SEO pages, Hindi + English (/en/), from the site's own card texts (tarot-engine.js + tarot-text.js):
//   tarot-card-meanings.html            hub: all 78 cards by group
//   tarot-<card>.html                   one page per card: upright, reversed, love, career, yes/no, timing, graha, advice
//   yes-no-tarot.html, love-tarot.html, ex-back-tarot.html, career-tarot.html, marriage-tarot.html
//                                       intent pages with a one-card draw (jt-tarot-quick.js) and a link to the full
//                                       3-card reading on tarot.html?q=<question>
//   tarot-cards.js                      compact card data for the one-card draw
// Template: anuradha-nakshatra.html (+ en/). Adds the pages to sitemap.xml. Idempotent.
// usage: node tools/tarot-pages.js
const fs = require("fs"), path = require("path"), ROOT = path.join(__dirname, ".."), SITE = "https://jyotishtark.in/";
global.document = { addEventListener() {}, querySelector() { return null; }, getElementById() { return null; } }; global.window = {};
eval(fs.readFileSync(path.join(ROOT, "tarot-engine.js"), "utf8")); eval(fs.readFileSync(path.join(ROOT, "tarot-text.js"), "utf8"));
const DECK = window.JT_TAROT.deck;
const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const slug = (c) => "tarot-" + c.nameEn.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") + ".html";
const img = (c) => "/images/tarot/" + slug(c).slice(6, -5) + ".webp"; // the 1909 drawings (public domain)
const SUIT = { Wands: ["वैंड्स (छड़ी)", "Wands", "🔥", "अग्नि तत्व — जोश, काम, पहल और महत्वाकांक्षा", "Fire — drive, work, initiative and ambition"],
  Cups: ["कप्स (प्याले)", "Cups", "🏆", "जल तत्व — भावनाएँ, प्रेम, रिश्ते और अंतर्ज्ञान", "Water — feelings, love, relationships and intuition"],
  Swords: ["स्वॉर्ड्स (तलवार)", "Swords", "⚔️", "वायु तत्व — विचार, बातचीत, फ़ैसले और संघर्ष", "Air — thoughts, talks, decisions and conflict"],
  Pentacles: ["पेंटाकल्स (सिक्के)", "Pentacles", "🪙", "पृथ्वी तत्व — धन, काम, शरीर और स्थिरता", "Earth — money, work, body and stability"] };
const ELH = { Fire: "अग्नि", Water: "जल", Air: "वायु", Earth: "पृथ्वी" };
const suitOf = (c) => (c.arcana === "Major" ? null : c.id.split("_")[1]);
const band = (w) => (w >= 72 ? 0 : w >= 48 ? 1 : 2);
const revW = (w) => (w > 55 ? Math.max(25, w - 28) : Math.min(62, w + 14)); // same rule as tarot-ask.js
const VERD = [["हाँ", "Yes"], ["शायद / समय लगेगा", "Maybe / takes time"], ["अभी नहीं", "Not now"]];
const tpl = { hi: fs.readFileSync(path.join(ROOT, "anuradha-nakshatra.html"), "utf8"), en: fs.readFileSync(path.join(ROOT, "en", "anuradha-nakshatra.html"), "utf8") };

function page(lang, file, title, desc, main, faq, crumbs, extraHead) {
  const en = lang === "en", me = (en ? "en/" : "") + file;
  let s = tpl[lang];
  const rep = (rx, val) => { s = s.replace(rx, val); };
  rep(/<title>[\s\S]*?<\/title>/, "<title>" + esc(title) + "</title>");
  rep(/<meta name="description" content="[^"]*">/, `<meta name="description" content="${esc(desc)}">`);
  rep(/<meta name="keywords" content="[^"]*">/, `<meta name="keywords" content="${esc(title.split(" | ")[0])}">`);
  rep(/<link rel="alternate" hreflang="hi" href="[^"]*">/, `<link rel="alternate" hreflang="hi" href="${SITE}${file}">`);
  rep(/<link rel="alternate" hreflang="en" href="[^"]*">/, `<link rel="alternate" hreflang="en" href="${SITE}en/${file}">`);
  rep(/<link rel="alternate" hreflang="x-default" href="[^"]*">/, `<link rel="alternate" hreflang="x-default" href="${SITE}${file}">`);
  rep(/<link rel="canonical" href="[^"]*">/, `<link rel="canonical" href="${SITE}${me}">`);
  rep(/<meta property="og:title" content="[^"]*">/, `<meta property="og:title" content="${esc(title)}">`);
  rep(/<meta property="og:description" content="[^"]*">/, `<meta property="og:description" content="${esc(desc)}">`);
  rep(/<meta property="og:url" content="[^"]*">/, `<meta property="og:url" content="${SITE}${me}">`);
  s = s.replace(/<meta name="twitter:title" content="[^"]*">/g, `<meta name="twitter:title" content="${esc(title)}">`).replace(/<meta name="twitter:description" content="[^"]*">/g, `<meta name="twitter:description" content="${esc(desc)}">`);
  const ld = { "@context": "https://schema.org", "@graph": [
    { "@type": "Article", headline: title.split(" | ")[0], description: desc, inLanguage: lang, mainEntityOfPage: SITE + me, author: { "@type": "Person", name: "Gyanendra Singh Tomar" }, publisher: { "@type": "Organization", name: "Jyotish Tark", logo: { "@type": "ImageObject", url: SITE + "logo.png" } }, dateModified: "2026-12-12" },
    { "@type": "BreadcrumbList", itemListElement: crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c[0], item: SITE + c[1] })) }
  ].concat(faq && faq.length ? [{ "@type": "FAQPage", mainEntity: faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) }] : []) };
  s = s.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/, () => '<script type="application/ld+json">' + JSON.stringify(ld) + "</script>");
  if (extraHead) s = s.replace("</head>", extraHead + "\n</head>");
  const a = s.indexOf(">", s.indexOf("<main")) + 1, b = s.indexOf("</main>");
  s = s.slice(0, a) + "\n" + main + "\n" + s.slice(b);
  fs.writeFileSync(path.join(ROOT, en ? "en" : "", file), s);
  return me;
}
const CSS = `<style id="tq-css">.tq-card{flex:0 0 auto;width:150px;aspect-ratio:92/158;padding:6px;border-radius:7px;background:#F3E8D2;box-shadow:0 1px 4px rgba(43,24,16,.45)}
.tq-card img{display:block;width:100%;height:100%;object-fit:cover;border-radius:3px}.tq-card.rev{transform:rotate(180deg)}
.tq-top{display:flex;gap:18px;align-items:center;flex-wrap:wrap}.tq-v{display:inline-block;padding:3px 10px;border-radius:999px;font-weight:700;font-size:14px}.tq-v.v0{background:#E6F4EA;color:#1E6B3A}.tq-v.v1{background:#FFF4D6;color:#8A5A00}.tq-v.v2{background:#FDE8E6;color:#A32020}
.tq-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(98px,1fr));gap:18px 12px;margin:12px 0 18px}.tq-grid a{display:block;text-align:center;text-decoration:none;color:#2B1810;font-weight:600;font-size:15px;line-height:1.35}.tq-grid a img{display:block;width:100%;height:auto;margin-bottom:6px;padding:4%;background:#F3E8D2;border-radius:5px;box-shadow:0 1px 3px rgba(43,24,16,.4)}.tq-grid a small{display:block;font-weight:400;color:#6B5444;font-size:14px}.tq-grid a:hover{color:#7A1F1F}
.tq-draw .jc-btn,.jc-card .jc-btn{margin:0 6px 8px 0}.tq-draw{background:#F3E9D6;border-radius:8px;padding:18px;margin:10px 0}.tq-draw button.jc-btn{border:0;cursor:pointer;font:inherit}.tq-out{margin-top:14px}.tq-out:empty{display:none}
</style>`;

// ---------- per-card pages ----------
function cardPage(c, lang) {
  const en = lang === "en", T = (h, e) => (en ? e : h), su = suitOf(c), S = su && SUIT[su], P = en ? "en/" : "";
  const w = c.yesNoWeight, rw = revW(w), nm = en ? c.nameEn : c.nameHi;
  const group = c.arcana === "Major" ? T("मेजर आर्काना (बड़े कार्ड)", "Major Arcana") : T("माइनर आर्काना — " + S[0], "Minor Arcana — " + S[1]);
  const icon = c.arcana === "Major" ? "✨" : S[2];
  const sib = DECK.filter((x) => x !== c && (c.arcana === "Major" ? x.arcana === "Major" : suitOf(x) === su));
  const sec = (h, b) => `<div class="jc-sec"><h2>${h}</h2>${b}</div>`;
  const q = { love: "love_feel", yes: "gen_wish" };
  const main = `<section class="jc-hero"><div class="jc-wrap"><nav class="jc-crumb" aria-label="Breadcrumb"><a href="${P}index.html">${T("होम", "Home")}</a> / <a href="${P}tarot-card-meanings.html">${T("टैरो कार्ड के अर्थ", "Tarot card meanings")}</a> / ${esc(nm)}</nav>
<h1>${en ? esc(c.nameEn) + " — tarot card meaning" : esc(c.nameHi) + " (" + esc(c.nameEn) + ") टैरो कार्ड का अर्थ"}</h1><p>${group} · ${T("ग्रह", "Planet")}: ${esc(en ? c.grahaEn : c.grahaHi)} · ${T("हाँ या ना", "Yes or no")}: ${esc(VERD[band(w)][en ? 1 : 0])}</p></div></section>
<div class="jc-wrap"><div class="jc-card"><div class="tq-top"><div class="tq-card"><img src="${img(c)}" alt="${esc(nm)}" width="282" height="509" fetchpriority="high"></div><div style="flex:1;min-width:220px">
<div class="sx-kv"><span>${T("समूह", "Group")}: ${group}</span><span>${T("तत्व", "Element")}: ${esc(en ? c.element : ELH[c.element] || c.element)}</span><span>${T("वैदिक ग्रह", "Vedic planet")}: ${esc(en ? c.grahaEn : c.grahaHi)}</span><span>${T("समय", "Timing")}: ${esc(en ? c.timingEn : c.timingHi)}</span></div>
<p style="font-size:1.08rem"><b>${T("मुख्य संदेश", "Core message")}:</b> ${esc(en ? c.uprightEn : c.uprightHi)}</p><a class="jc-btn" href="${P}tarot.html?q=${q.yes}">${T("इस कार्ड के साथ मुफ़्त रीडिंग →", "Free reading with the cards →")}</a></div></div></div>
${sec(T("सीधा कार्ड (Upright) — अर्थ", "Upright meaning"), `<p>${esc(en ? c.uprightEn : c.uprightHi)}</p>${(en ? c.adviceEn : c.adviceHi) ? `<p><b>${T("सलाह", "Advice")}:</b> ${esc(en ? c.adviceEn : c.adviceHi)}</p>` : ""}`)}
${sec(T("उल्टा कार्ड (Reversed) — अर्थ", "Reversed meaning"), `<p>${esc(en ? c.reversedEn : c.reversedHi)}</p>`)}
${sec(T("प्रेम और रिश्ते में", "In love and relationships"), `<p>${esc(en ? c.feelingsEn : c.feelingsHi)}</p><p><a href="${P}love-tarot.html">${T("लव टैरो रीडिंग करें →", "Do a love tarot reading →")}</a></p>`)}
${sec(T("करियर और पैसे में", "In career and money"), `<p>${esc(en ? c.careerEn : c.careerHi)}</p>`)}
${sec(T("हाँ या ना?", "Yes or no?"), `<p><span class="tq-v v${band(w)}">${T("सीधा", "Upright")}: ${esc(VERD[band(w)][en ? 1 : 0])}</span> &nbsp; <span class="tq-v v${band(rw)}">${T("उल्टा", "Reversed")}: ${esc(VERD[band(rw)][en ? 1 : 0])}</span></p><p>${T("समय का संकेत", "Timing hint")}: <b>${esc(en ? c.timingEn : c.timingHi)}</b>. ${T("एक कार्ड से सिर्फ़ दिशा मिलती है — 3 कार्ड की रीडिंग ज़्यादा साफ़ बताती है।", "One card only shows a direction — a 3-card reading says more.")} <a href="${P}yes-no-tarot.html">${T("हाँ या ना टैरो →", "Yes or no tarot →")}</a></p>`)}
${sec(T("वैदिक ज्योतिष से संबंध", "Link with Vedic astrology"), `<p>${T("ज्योतिष तर्क की टैरो पद्धति में यह कार्ड <b>" + esc(c.grahaHi) + "</b> से जुड़ा माना गया है" + (S ? " और " + S[3] + " दिखाता है" : "") + "। अगर यह कार्ड बार-बार आए, तो कुंडली में इस ग्रह की स्थिति और चल रही दशा देखना उपयोगी है।", "In Jyotish Tark’s tarot method this card is linked with <b>" + esc(c.grahaEn) + "</b>" + (S ? " and shows " + S[4].toLowerCase() : "") + ". If it keeps coming up, look at this planet’s place in your birth chart and the running dasha.")}</p><p><b>${T("सावधानी", "Watch out")}:</b> ${esc(en ? c.evilEyeEn : c.evilEyeHi)}</p>`)}
${sec(T("इसी समूह के दूसरे कार्ड", "Other cards in this group"), `<div class="tq-grid">${sib.map((x) => `<a href="${P}${slug(x)}"><img src="${img(x)}" alt="" width="282" height="509" loading="lazy">${esc(en ? x.nameEn : x.nameHi)}<small>${esc(VERD[band(x.yesNoWeight)][en ? 1 : 0])}</small></a>`).join("")}</div><p><a href="${P}tarot-card-meanings.html">${T("सभी 78 कार्ड →", "All 78 cards →")}</a></p>`)}
<p class="jc-note" style="margin:18px 0 28px">${T("टैरो मार्गदर्शन और आत्म-चिंतन का साधन है, पक्की भविष्यवाणी नहीं। स्वास्थ्य, क़ानून या पैसे के बड़े फ़ैसले विशेषज्ञ की सलाह से लें।", "Tarot is a tool for guidance and reflection, not a fixed prediction. Take big health, legal or money decisions with expert advice.")}</p></div>`;
  const title = en ? `${c.nameEn} Tarot Card Meaning — Upright, Reversed, Love, Career, Yes or No | Jyotish Tark` : `${c.nameHi} (${c.nameEn}) टैरो कार्ड का अर्थ — प्रेम, करियर, हाँ या ना | Jyotish Tark`;
  const desc = en ? `${c.nameEn} tarot meaning in plain words: upright — ${c.uprightEn} Reversed, love, career, yes or no (${VERD[band(w)][1]}), timing and its Vedic planet ${c.grahaEn}.`
    : `${c.nameHi} (${c.nameEn}) टैरो कार्ड का अर्थ सरल हिंदी में: ${c.uprightHi} उल्टा अर्थ, प्रेम, करियर, हाँ या ना (${VERD[band(w)][0]}), समय और ग्रह ${c.grahaHi}।`;
  const faq = [[T(`${c.nameHi} कार्ड हाँ है या ना?`, `Is ${c.nameEn} a yes or no card?`), T(`सीधा आने पर: ${VERD[band(w)][0]}; उल्टा आने पर: ${VERD[band(rw)][0]}।`, `Upright: ${VERD[band(w)][1]}; reversed: ${VERD[band(rw)][1]}.`)],
    [T(`प्रेम में ${c.nameHi} का क्या अर्थ है?`, `What does ${c.nameEn} mean in love?`), en ? c.feelingsEn : c.feelingsHi],
    [T(`${c.nameHi} उल्टा आए तो क्या अर्थ है?`, `What does ${c.nameEn} reversed mean?`), en ? c.reversedEn : c.reversedHi]];
  return page(lang, slug(c), title, desc, main, faq, [[T("होम", "Home"), P], [T("टैरो कार्ड के अर्थ", "Tarot card meanings"), P + "tarot-card-meanings.html"], [nm, P + slug(c)]], CSS);
}

// ---------- hub ----------
function hub(lang) {
  const en = lang === "en", T = (h, e) => (en ? e : h), P = en ? "en/" : "";
  const grp = (h, list, note) => `<div class="jc-sec"><h2>${h}</h2>${note ? `<p>${note}</p>` : ""}<div class="tq-grid">${list.map((x) => `<a href="${P}${slug(x)}"><img src="${img(x)}" alt="" width="282" height="509" loading="lazy">${esc(en ? x.nameEn : x.nameHi)}<small>${esc(en ? "" : x.nameEn + " · ")}${esc(VERD[band(x.yesNoWeight)][en ? 1 : 0])}</small></a>`).join("")}</div></div>`;
  const main = `<section class="jc-hero"><div class="jc-wrap"><nav class="jc-crumb" aria-label="Breadcrumb"><a href="${P}index.html">${T("होम", "Home")}</a> / ${T("टैरो कार्ड के अर्थ", "Tarot card meanings")}</nav><h1>${T("सभी 78 टैरो कार्ड के अर्थ — सरल हिंदी में", "All 78 tarot card meanings — in plain words")}</h1><p>${T("हर कार्ड का सीधा और उल्टा अर्थ, प्रेम, करियर, हाँ या ना और वैदिक ग्रह — एक जगह।", "Upright and reversed meaning, love, career, yes or no and the Vedic planet for every card — in one place.")}</p></div></section>
<div class="jc-wrap"><div class="jc-card"><p>${T("टैरो डेक में 78 कार्ड होते हैं: 22 मेजर आर्काना (जीवन के बड़े मोड़) और 56 माइनर आर्काना (रोज़ की बातें), जो चार समूहों में बँटे हैं।", "A tarot deck has 78 cards: 22 Major Arcana (life’s big turns) and 56 Minor Arcana (everyday matters) in four suits.")}</p>
<p><a class="jc-btn" href="${P}tarot.html">${T("मुफ़्त टैरो रीडिंग करें →", "Get a free tarot reading →")}</a> <a class="jc-btn" href="${P}yes-no-tarot.html">${T("हाँ या ना टैरो", "Yes or no tarot")}</a> <a class="jc-btn" href="${P}love-tarot.html">${T("लव टैरो", "Love tarot")}</a></p></div>
${grp(T("मेजर आर्काना — 22 बड़े कार्ड", "Major Arcana — 22 cards"), DECK.filter((x) => x.arcana === "Major"), T("जीवन के बड़े बदलाव, सीख और मोड़।", "Life’s big changes, lessons and turning points."))}
${Object.keys(SUIT).map((k) => grp(`${SUIT[k][2]} ${en ? SUIT[k][1] : SUIT[k][0]}`, DECK.filter((x) => suitOf(x) === k), en ? SUIT[k][4] : SUIT[k][3])).join("")}
<p class="jc-note" style="margin:18px 0 28px">${T("अर्थ राइडर–वेट परंपरा पर आधारित हैं, आसान भाषा में। टैरो मार्गदर्शन है, गारंटी नहीं।", "Meanings follow the Rider–Waite tradition, in plain words. Tarot is guidance, not a guarantee.")}</p></div>`;
  return page(lang, "tarot-card-meanings.html", T("78 टैरो कार्ड के अर्थ हिंदी में — सीधा, उल्टा, प्रेम, करियर, हाँ या ना | Jyotish Tark", "All 78 Tarot Card Meanings — upright, reversed, love, career, yes or no | Jyotish Tark"),
    T("सभी 78 टैरो कार्ड के अर्थ सरल हिंदी में: मेजर और माइनर आर्काना, सीधा व उल्टा अर्थ, प्रेम, करियर, हाँ या ना और वैदिक ग्रह।", "All 78 tarot card meanings in plain words: Major and Minor Arcana, upright and reversed, love, career, yes or no and the Vedic planet."),
    main, [], [[T("होम", "Home"), P], [T("टैरो कार्ड के अर्थ", "Tarot card meanings"), P + "tarot-card-meanings.html"]], CSS);
}

// ---------- intent pages ----------
const INTENT = {
  "yes-no-tarot.html": { q: "gen_wish", ctx: "yes", hi: ["हाँ या ना टैरो — एक कार्ड में तुरंत जवाब", "हाँ या ना टैरो", "मन में एक साफ़ प्रश्न सोचिए — जैसे “क्या मुझे यह नौकरी मिलेगी?” — और एक कार्ड खींचिए। कार्ड सीधा है या उल्टा, उससे हाँ, शायद या अभी नहीं का संकेत मिलता है।"],
    en: ["Yes or No Tarot — an instant one-card answer", "Yes or no tarot", "Think of one clear question — like “Will I get this job?” — and draw a card. Whether it comes upright or reversed points to yes, maybe or not now."], kw: ["हाँ या ना टैरो, yes no tarot hindi, टैरो कार्ड हाँ या नहीं", "yes or no tarot, free yes no tarot"] },
  "love-tarot.html": { q: "love_feel", p: "partner", ctx: "love", hi: ["लव टैरो — वो मेरे बारे में क्या सोचते हैं?", "लव टैरो", "अपने साथी या जिन्हें आप पसंद करते हैं, उन्हें मन में रखकर एक कार्ड खींचिए — कार्ड उनकी भावनाओं की दिशा बताता है।"],
    en: ["Love Tarot — what do they feel about me?", "Love tarot", "Keep your partner or the person you like in mind and draw a card — it shows the direction of their feelings."], kw: ["लव टैरो, love tarot hindi, वो मुझसे प्यार करता है टैरो", "love tarot, does he love me tarot"] },
  "ex-back-tarot.html": { q: "love_return", p: "ex", ctx: "ex", hi: ["क्या मेरा एक्स वापस आएगा? — टैरो से जानें", "एक्स वापस आएगा?", "पुराने साथी को मन में रखकर एक कार्ड खींचिए। याद रखें — टैरो दिशा दिखाता है; किसी की इच्छा के विरुद्ध उसे लौटाने का कोई तरीका नहीं होता, और आपकी शांति सबसे पहले है।"],
    en: ["Will my ex come back? — ask the tarot", "Will my ex come back?", "Keep your ex in mind and draw one card. Remember — tarot shows a direction; nothing can bring someone back against their will, and your own peace comes first."], kw: ["क्या मेरा एक्स वापस आएगा, ex back tarot hindi, पुराना प्यार लौटेगा", "will my ex come back tarot, ex back tarot"] },
  "career-tarot.html": { q: "job_new", ctx: "career", hi: ["करियर टैरो — नौकरी, प्रमोशन और काम", "करियर टैरो", "नौकरी, प्रमोशन या काम बदलने का प्रश्न मन में रखकर एक कार्ड खींचिए — कार्ड काम की दिशा और समय का संकेत देता है।"],
    en: ["Career Tarot — job, promotion and work", "Career tarot", "Hold a question about a job, a promotion or a change of work and draw a card — it hints at the direction and timing."], kw: ["करियर टैरो, नौकरी टैरो, job tarot hindi", "career tarot, job tarot reading"] },
  "7-card-tarot.html": { q: "gen_now", ctx: "yes", n: 7, hi: ["7 कार्ड टैरो रीडिंग — मुफ़्त, हिंदी में", "7 कार्ड टैरो", "किसी एक बड़े प्रश्न को विस्तार से समझना हो तो 7 कार्ड का स्प्रेड (हॉर्सशू) सबसे अच्छा है — अतीत, अभी, छुपी बातें, रुकावट, आसपास के लोग, क्या करें और परिणाम।"],
    en: ["7 Card Tarot Reading — free", "7-card tarot", "To understand one big question in depth, the 7-card (horseshoe) spread works best — past, present, hidden factors, obstacle, people around you, what to do and the outcome."], kw: ["7 कार्ड टैरो, 7 card tarot reading free in hindi", "7 card tarot reading, horseshoe spread"],
    extra: [["7 कार्ड — हर स्थान का अर्थ", "The 7 positions"], [["अतीत का असर — जो बीत चुका और अब भी असर डाल रहा है", "What shaped this — the past that still affects you"], ["अभी की स्थिति — आज आप कहाँ हैं", "Where things stand — where you are today"], ["छुपी बातें — जो अभी सामने नहीं आईं", "Hidden factors — what has not surfaced yet"], ["रुकावट — सबसे बड़ी अड़चन", "The obstacle — the biggest hurdle"], ["आसपास के लोग — परिवार, साथी या सहकर्मियों का असर", "People around you — the effect of family, partner or colleagues"], ["क्या करें — कार्ड की सलाह", "What to do — the cards’ advice"], ["परिणाम — मौजूदा राह पर आगे क्या", "The outcome — where the present path leads"]]] },
  "marriage-tarot.html": { q: "mar_when", ctx: "yes", hi: ["विवाह टैरो — शादी कब होगी?", "विवाह टैरो", "विवाह से जुड़ा प्रश्न मन में रखकर एक कार्ड खींचिए। विवाह के सही समय के लिए कुंडली ज़्यादा भरोसेमंद है — टैरो केवल दिशा देता है।"],
    en: ["Marriage Tarot — when will I marry?", "Marriage tarot", "Hold your marriage question in mind and draw a card. For the right timing of marriage the birth chart is more reliable — tarot only gives a direction."], kw: ["विवाह टैरो, शादी कब होगी टैरो, marriage tarot hindi", "marriage tarot, when will I get married tarot"] }
};
// page titles carry the words people type in Google (Search Console, Dec 2026)
const TITLES = {"yes-no-tarot.html": ["Tarot Card Reading in Hindi Yes or No — हाँ या ना टैरो, मुफ़्त", "Yes or No Tarot — Free One-Card Answer"], "love-tarot.html": ["Love Tarot Reading in Hindi (Free) — वो मेरे बारे में क्या सोचते हैं?", "Love Tarot (Free) — What Do They Feel About Me?"], "ex-back-tarot.html": ["Ex Back Tarot Reading in Hindi — क्या मेरा एक्स वापस आएगा? मुफ़्त", "Will My Ex Come Back? Free Tarot Reading"], "career-tarot.html": ["Career Tarot Reading in Hindi (Free) — नौकरी, प्रमोशन और काम", "Career Tarot (Free) — Job, Promotion and Work"], "7-card-tarot.html": ["7 Card Tarot Reading Free in Hindi — 7 कार्ड टैरो रीडिंग", "7 Card Tarot Reading Free Online — What Each Card Means"], "marriage-tarot.html": ["Marriage Tarot Reading in Hindi (Free) — शादी कब होगी?", "Marriage Tarot (Free) — When Will I Marry?"]};
function intentPage(file, lang) {
  const I = INTENT[file], en = lang === "en", T = (h, e) => (en ? e : h), P = en ? "en/" : "", t = I[lang];
  const full = `${P}tarot.html?q=${I.q}${I.p ? "&p=" + I.p : ""}${I.n ? "&n=" + I.n : ""}`;
  const extra = I.extra ? `<div class="jc-sec"><h2>${esc(I.extra[0][en ? 1 : 0])}</h2><ol>${I.extra[1].map((x) => `<li>${esc(x[en ? 1 : 0])}</li>`).join("")}</ol><p><a class="jc-btn" href="${full}">${T("7 कार्ड की रीडिंग शुरू करें →", "Start the 7-card reading →")}</a></p></div>` : "";
  const yes = DECK.filter((c) => band(c.yesNoWeight) === 0).sort((a, b) => b.yesNoWeight - a.yesNoWeight).slice(0, 10);
  const no = DECK.filter((c) => band(c.yesNoWeight) === 2).sort((a, b) => a.yesNoWeight - b.yesNoWeight).slice(0, 8);
  const lst = (a) => `<div class="tq-grid">${a.map((x) => `<a href="${P}${slug(x)}"><img src="${img(x)}" alt="" width="282" height="509" loading="lazy">${esc(en ? x.nameEn : x.nameHi)}<small>${esc(en ? x.timingEn : x.timingHi)}</small></a>`).join("")}</div>`;
  const others = Object.keys(INTENT).filter((f) => f !== file).map((f) => `<a href="${P}${f}">${esc(INTENT[f][lang][1])}</a>`).join(" · ");
  const main = `<section class="jc-hero"><div class="jc-wrap"><nav class="jc-crumb" aria-label="Breadcrumb"><a href="${P}index.html">${T("होम", "Home")}</a> / <a href="${P}tarot.html">${T("टैरो", "Tarot")}</a> / ${esc(t[1])}</nav><h1>${esc(t[0])}</h1><p>${esc(t[2])}</p></div></section>
<div class="jc-wrap"><div class="tq-draw" id="tqDraw" data-ctx="${I.ctx}" data-lang="${lang}" data-full="${esc(full)}"><h2 style="margin:0 0 6px">${T("एक कार्ड खींचें", "Draw one card")}</h2><p style="margin:0 0 12px">${T("आँखें बंद करके प्रश्न सोचिए, फिर बटन दबाइए। (मुफ़्त · कोई जानकारी नहीं ली जाती)", "Close your eyes, think of the question, then press the button. (Free · nothing is stored)")}</p>
<button type="button" class="jc-btn" id="tqBtn">${T("कार्ड खींचें", "Draw a card")}</button> <a class="jc-btn l" href="${full}">${I.n === 7 ? T("7 कार्ड की पूरी रीडिंग →", "Full 7-card reading →") : T("3 कार्ड की पूरी रीडिंग →", "Full 3-card reading →")}</a><div class="tq-out" id="tqOut" aria-live="polite"></div></div>
${extra}<div class="jc-sec"><h2>${T("सही प्रश्न कैसे पूछें", "How to ask well")}</h2><ul><li>${T("एक समय में एक ही प्रश्न — साफ़ और छोटा।", "One question at a time — short and clear.")}</li><li>${T("“क्या होगा?” से बेहतर है “मुझे क्या करना चाहिए?” — तब सलाह ज़्यादा काम की होती है।", "“What should I do?” works better than “What will happen?” — the advice is more useful.")}</li><li>${T("एक ही प्रश्न बार-बार न पूछें; पहला कार्ड ही गिनें।", "Don’t keep re-asking the same question; count the first card.")}</li></ul></div>
<div class="jc-sec"><h2>${T("“हाँ” की ओर इशारा करने वाले कार्ड", "Cards that lean to “yes”")}</h2>${lst(yes)}</div>
<div class="jc-sec"><h2>${T("“अभी नहीं” कहने वाले कार्ड", "Cards that say “not now”")}</h2>${lst(no)}<p><a href="${P}tarot-card-meanings.html">${T("सभी 78 कार्ड के अर्थ →", "All 78 card meanings →")}</a></p></div>
<div class="jc-sec"><h2>${T("टैरो या कुंडली?", "Tarot or birth chart?")}</h2><p>${T("टैरो किसी एक प्रश्न पर अभी की दिशा बताता है। “कब” और “क्यों” के लिए कुंडली, दशा और गोचर ज़्यादा भरोसेमंद हैं।", "Tarot shows the present direction on one question. For “when” and “why”, the birth chart, dasha and transits are more reliable.")} <a href="${P}kundali-form.html">${T("मुफ़्त कुंडली →", "Free kundali →")}</a> · <a href="${P}consultation.html">${T("ज्योतिषी से बात — ₹301 से", "Talk to the astrologer — from ₹301")}</a></p><p>${T("और पढ़ें", "More")}: ${others}</p></div>
<p class="jc-note" style="margin:18px 0 28px">${T("टैरो मार्गदर्शन और आत्म-चिंतन का साधन है, पक्की भविष्यवाणी नहीं।", "Tarot is a tool for guidance and reflection, not a fixed prediction.")}</p></div>
<script src="tarot-cards.js?v=2" defer></script><script src="jt-tarot-quick.js?v=3" defer></script>`;
  const faq = [[T(`क्या ${t[1]} मुफ़्त है?`, `Is the ${t[1].toLowerCase()} free?`), T("हाँ, एक कार्ड वाली रीडिंग हमेशा मुफ़्त है और उसमें कोई जानकारी नहीं ली जाती।", "Yes, the one-card draw is always free and asks for no details.")],
    [T("उल्टा कार्ड आए तो?", "What if the card comes reversed?"), T("उल्टा कार्ड बताता है कि ऊर्जा अटकी है या देर है — सीधा “ना” नहीं; कार्ड के पेज पर उल्टा अर्थ पढ़ें।", "A reversed card says the energy is blocked or delayed — not a flat “no”; read the reversed meaning on the card’s page.")],
    [T("क्या टैरो सटीक होता है?", "Is tarot accurate?"), T("टैरो दिशा और सोच के लिए अच्छा साधन है, पक्की भविष्यवाणी नहीं; बड़े फ़ैसले कुंडली और समझ से लें।", "Tarot is a good tool for direction and reflection, not a fixed prediction; take big decisions with your chart and good sense.")]];
  return page(lang, file, `${TITLES[file][en ? 1 : 0]} | Jyotish Tark`, `${t[2]} ${en ? "Free one-card draw and a full 3-card reading." : "मुफ़्त एक कार्ड और 3 कार्ड की पूरी रीडिंग।"}`, main, faq,
    [[T("होम", "Home"), P], [T("टैरो", "Tarot"), P + "tarot.html"], [t[1], P + file]], CSS);
}

// ---------- compact card data for the one-card draw ----------
const data = DECK.map((c) => ({ s: slug(c), h: c.nameHi, e: c.nameEn, w: c.yesNoWeight, th: c.timingHi, te: c.timingEn, uh: c.uprightHi, ue: c.uprightEn, rh: c.reversedHi, re: c.reversedEn, fh: c.feelingsHi, fe: c.feelingsEn, ch: c.careerHi, ce: c.careerEn, ah: c.adviceHi, ae: c.adviceEn, i: c.arcana === "Major" ? "✨" : SUIT[suitOf(c)][2] }));
fs.writeFileSync(path.join(ROOT, "tarot-cards.js"), "/* generated by tools/tarot-pages.js from tarot-engine.js + tarot-text.js — do not edit by hand */\nwindow.JT_TCARDS=" + JSON.stringify(data) + ";\n");

const urls = [];
["hi", "en"].forEach((l) => { urls.push(hub(l)); DECK.forEach((c) => urls.push(cardPage(c, l))); Object.keys(INTENT).forEach((f) => urls.push(intentPage(f, l))); });
const sm = path.join(ROOT, "sitemap.xml"); let s = fs.readFileSync(sm, "utf8");
const add = urls.filter((u) => !s.includes(`<loc>${SITE}${u}</loc>`)).map((u) => `  <url><loc>${SITE}${u}</loc><lastmod>2026-12-12</lastmod></url>\n`).join("");
if (add) { s = s.replace("</urlset>", add + "</urlset>"); fs.writeFileSync(sm, s); }
console.log("pages", urls.length);
