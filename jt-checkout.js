/* ==========================================================================
   JYOTISH TARK — verified checkout for the automatic reports
   The browser never decides that a report is paid. It asks our order backend
   (Google Apps Script, see tools/apps-script) to create the order, shows the UPI
   payment screen, and then asks the backend again; the report unlocks only
   once the order is confirmed PAID.
   Also: partner codes (?p=CODE), leads. Only Indian payments (₹, UPI); visitors abroad are asked to WhatsApp.
   ========================================================================== */
window.JTCheckout = (function () {
  "use strict";
  const API = "https://script.google.com/macros/s/AKfycbw1dACJE9HKwOxwmsMlTJQWP3mQ2BsoIXme2FpHO1WnWut2O3_4slsNQkM1RlKCfgNr/exec"; // order backend (Apps Script)
  // ---- UPI: customers pay straight to this UPI ID ----
  // the UPI ID itself is set once, at the top of jt-site.js (window.JT_UPI)
  const upiCfg = () => (window.JT_UPI_OFF ? { id: "", name: "Jyotish Tark" } : window.JT_UPI || { id: "", name: "Jyotish Tark" });
  // Varshphal 2027: ₹99 until 5 Jan 2027 (IST), then ₹199
  const VP_END = Date.parse("2027-01-06T00:00:00+05:30");
  const PRICES = { vastu: { inr: 199, usd: 0 }, hasta: { inr: 199, usd: 0 }, hk: { inr: 500, usd: 0 }, aicall: { inr: 99, usd: 0 }, aimin: { inr: 11, usd: 0 }, kp: { inr: 99, usd: 0 }, nm: { inr: 199, usd: 0 }, sampurna: { inr: 299, usd: 0 }, premium: { inr: 1101, usd: 0 }, prashna: { inr: 101, usd: 0 }, tarot: { inr: 49, usd: 0 }, mobile: { inr: 199, usd: 0 }, vp: { inr: Date.now() < VP_END ? 99 : 199, usd: 0 }, career: { inr: 99, usd: 0 }, gochar: { inr: 99, usd: 0 }, sadesati: { inr: 99, usd: 0 }, upay: { inr: 99, usd: 0 }, vsamay: { inr: 99, usd: 0 }, santan: { inr: 99, usd: 0 }, videsh: { inr: 99, usd: 0 }, shiksha: { inr: 99, usd: 0 }, milan: { inr: 49, usd: 0 }, vivah: { inr: 399, usd: 0 }, prem: { inr: 299, usd: 0 }, upgrade: { inr: 200, usd: 0 }, family: { inr: 299, usd: 0 }, mahina: { inr: 499, usd: 0 }, mahinaek: { inr: 49, usd: 0 }, naam: { inr: 199, usd: 0 }, muhurat: { inr: 251, usd: 0 }, gift: { inr: 499, usd: 0 }, calendar: { inr: 499, usd: 0 } };
  const PAGE = { vastu: "vastu-calculator.html", hasta: "hast-rekha.html", hk: "hast-rekha.html", aicall: "index.html", aimin: "index.html", aiq: "index.html", milan: "vivah-milan-report.html", kp: "kp-astrology.html", nm: "numerology.html", sampurna: "kundali-form.html", prashna: "kundali-se-poochho.html", tarot: "personal-tarot-reading.html", mobile: "mobile-number-numerology.html", vp: "mera-2027.html", vivah: "vivah-milan-report.html", prem: "prem-report.html", career: "kundali-form.html", gochar: "kundali-form.html", sadesati: "kundali-form.html", upay: "kundali-form.html", shiksha: "kundali-form.html", videsh: "kundali-form.html", santan: "kundali-form.html", vsamay: "kundali-form.html", upgrade: "kundali-form.html", gift: "kundali-form.html", family: "family-varshphal-2027.html", mahina: "mera-mahina.html", mahinaek: "mera-mahina.html", naam: "shishu-naam-report.html", muhurat: "vyaktigat-muhurat.html", calendar: "dukaan-calendar-2027.html" };
  // the astrologer's own time and work (prices live in offer.json "catalog"); after payment they open payment-done.html
  const SERVICES = ["calla", "callb", "callc", "videoa", "videob", "kpack", "remedy", "samay", "meet", "visit"];
  SERVICES.forEach((k) => { PAGE[k] = "payment-done.html"; });
  // ₹49 every month by auto-pay (Razorpay subscription); no codes, no plain-UPI way
  const SUB = "mahinaauto"; PAGE[SUB] = "mera-mahina.html"; PRICES[SUB] = { inr: 49, usd: 0 };
  const ls = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* */ } } };
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const ga = (n, p) => {
    // the steps of a purchase, counted for the weekly summary (jt-analytics.js)
    try { const s = { buy_open: "buy", begin_checkout: "pay", rzp_dismiss: "closed", rzp_failed: "failed", purchase_verified: "paid" }[n], q = p || {}; if (s && window.jtStep) window.jtStep(s, q.product || (q.items && q.items[0] && q.items[0].item_name)); } catch (e) { /* */ }
    try { if (window.gtag) window.gtag("event", n, p || {}); } catch (e) { /* */ } };
  const enabled = () => !!API;

  // ---------- visitors outside India ----------
  function nri() {
    const o = ls.get("jt_cur"); if (o === "USD") return true; if (o === "INR") return false;
    let tz = ""; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch (e) { /* */ }
    return !!tz && !/^Asia\/(Kolkata|Calcutta)$/.test(tz);
  }
  // New Year 2027 (window.JT_NY in jt-site.js); on every other day the normal ₹ prices
  const OFFER = window.JT_NY || { id: "", start: 0, end: 0, inr: 0, products: [] };
  const offerOn = (p) => { const n = Date.now(); return n >= OFFER.start && n < OFFER.end && OFFER.products.indexOf(p) >= 0 && !!PRICES[p]; };
  const offerAmt = () => OFFER.inr;
  let offerOk = null;  // does the server already give the offer price? (asked once; protects buyers if the server is behind)
  function offerReady() {
    if (offerOk) return Promise.resolve(true);
    return post("offer", {}).then((r) => (offerOk = !!(r && r.ok && r.ny === OFFER.id))).catch(() => false);
  }
  const currency = () => "INR"; // everyone pays in ₹; foreign cards are converted by the card's bank
  // prices shown to visitors outside India (Dec 2026). Payment itself stays in ₹ until Razorpay international
  // payments are switched on; then set USD_CHARGE = true and add the same $ amounts to Code.gs PRODUCTS.
  const USD_CHARGE = false;
  const USD_SHOW = { vastu: 12, hasta: 12, hk: 24, aiq: 1, milan: 5, kp: 9, career: 9, gochar: 9, sadesati: 9, upay: 9, vsamay: 9, santan: 9, videsh: 9, shiksha: 9, vp: 9, prashna: 9, nm: 12, mobile: 12, sampurna: 15, prem: 15, vivah: 19, premium: 49, mahinaauto: 4 };
  const usdFor = (p, qty) => { if (p === "aiq") { const q = Number(qty) || 1; return q >= 10 ? 7 : q >= 5 ? 4 : q; } return USD_SHOW[p] || 0; };
  void USD_CHARGE;
    const price = (p, off) => { if (offerOn(p)) { const o = PRICES[p].inr; return { c: "INR", v: offerAmt(), txt: "₹" + OFFER.inr, base: "₹" + o.toLocaleString("en-IN"), offer: true }; } const c = currency(p), base = c === "USD" ? PRICES[p].usd : PRICES[p].inr, v = off ? (c === "USD" ? Math.round(base * (100 - off)) / 100 : Math.round(base * (100 - off) / 100)) : base; return { c, v, txt: c === "USD" ? "$" + v : "₹" + v.toLocaleString("en-IN"), base: c === "USD" ? "$" + base : "₹" + base.toLocaleString("en-IN") }; };
  const setCurrency = (c) => { ls.set("jt_cur", c); };

  // ---------- partner code (?p=CODE) ----------
  function capturePartner() {
    let q = ""; try { q = (new URLSearchParams(location.search).get("p") || "").toUpperCase().trim(); } catch (e) { /* */ }
    if (q === "OFF") { ls.set("jt_partner", ""); return; }  // ?p=off clears a saved partner code (handy for testing)
    if (!/^[A-Z0-9]{3,12}$/.test(q)) return;
    ls.set("jt_partner", JSON.stringify({ c: q, t: Date.now() }));
    ga("partner_open", { code: q });
    if (enabled()) checkPartner(q).then(banner).catch(() => { /* */ });
  }
  function checkPartner(code) {
    return post("partnerCheck", { code }).then((r) => {
      if (r && r.ok) { const o = { c: code, t: Date.now(), n: r.name, d: Number(r.discount) || 0 }; ls.set("jt_partner", JSON.stringify(o)); return o; }
      return null;
    });
  }
  // a slim strip so a visitor who came through a partner link sees the discount before paying
  // English pages that have their own copy of a product page (the report then comes in English)
  const EN_PAGE = { vastu: "en/vastu-calculator.html", hasta: "en/hast-rekha.html", hk: "en/hast-rekha.html", aicall: "en/index.html", aimin: "en/index.html", aiq: "en/index.html", milan: "en/vivah-milan-report.html", kp: "en/kp-astrology.html", sampurna: "en/kundali-form.html", vp: "en/mera-2027.html", nm: "en/numerology.html", mobile: "en/mobile-number-numerology.html", vivah: "en/vivah-milan-report.html", prem: "en/prem-report.html", career: "en/kundali-form.html", gochar: "en/kundali-form.html", sadesati: "en/kundali-form.html", upay: "en/kundali-form.html", shiksha: "en/kundali-form.html", videsh: "en/kundali-form.html", santan: "en/kundali-form.html", vsamay: "en/kundali-form.html", upgrade: "en/kundali-form.html", family: "en/family-varshphal-2027.html", mahina: "en/mera-mahina.html", mahinaek: "en/mera-mahina.html", mahinaauto: "en/mera-mahina.html", naam: "en/shishu-naam-report.html", muhurat: "en/vyaktigat-muhurat.html", gift: "en/kundali-form.html", tarot: "en/personal-tarot-reading.html", calendar: "en/dukaan-calendar-2027.html" };
  SERVICES.forEach((k) => { EN_PAGE[k] = "en/payment-done.html"; });
  const pageFor = (product, en) => (en && EN_PAGE[product]) || PAGE[product] || "";
  const PAGE_PRODUCT = { "kp-astrology.html": "kp", "numerology.html": "nm", "kundali-form.html": "sampurna", "mobile-number-numerology.html": "mobile", "mera-2027.html": "vp", "kundali-se-poochho.html": "prashna", "vivah-milan-report.html": "vivah", "prem-report.html": "prem" };
  function banner() {
    const pt = partner();
    if (!pt || !pt.d || document.getElementById("jcoBan")) return; // partner discount is for reports only
    try { if (sessionStorage.getItem("jco_ban_x")) return; } catch (e) { /* */ }
    const en = document.documentElement.lang === "en", T = (h, e) => (en ? e : h);
    const prod = PAGE_PRODUCT[(location.pathname.split("/").pop() || "index.html")];
    const pr = prod ? price(prod, pt.d) : null;
    const st = document.createElement("style"); st.textContent = `.jco-ban{position:relative;z-index:60;display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:4px 10px;padding:9px 44px 9px 14px;background:linear-gradient(90deg,#14532D,#15803D);color:#fff;font:600 15px/1.4 Mukta,system-ui,sans-serif;text-align:center}.jco-ban b{color:#FDE68A}.jco-ban s{opacity:.75}.jco-ban button{position:absolute;right:6px;top:50%;transform:translateY(-50%);width:34px;height:34px;border:0;border-radius:8px;background:rgba(255,255,255,.15);color:#fff;font-size:18px;cursor:pointer}`;
    document.head.appendChild(st);
    const b = document.createElement("div"); b.id = "jcoBan"; b.className = "jco-ban"; b.setAttribute("role", "status");
    b.innerHTML = `<span>🎁 ${pt.n ? T(`${esc(pt.n)} जी के लिंक से —`, `Via ${esc(pt.n)} —`) : ""} ${T(`सभी रिपोर्ट पर <b>${pt.d}% छूट</b>`, `<b>${pt.d}% off</b> all reports`)}${pr ? T(` · इस पेज की रिपोर्ट <s>${pr.base}</s> <b>${pr.txt}</b>`, ` · this report <s>${pr.base}</s> <b>${pr.txt}</b>`) : ""} · ${T("भुगतान के समय अपने-आप लगेगी", "applied automatically at payment")}</span><button type="button" aria-label="${T("बंद करें", "Close")}">×</button>`;
    b.querySelector("button").addEventListener("click", () => { b.remove(); try { sessionStorage.setItem("jco_ban_x", "1"); } catch (e) { /* */ } });
    document.body.insertBefore(b, document.body.firstChild);
  }
  // a partner link counts for PARTNER_HOURS after it was opened; then the visitor sees normal prices again
  const PARTNER_HOURS = 24;
  function partner() { try { const o = JSON.parse(ls.get("jt_partner") || "null"); if (o && o.c && Date.now() - o.t < PARTNER_HOURS * 36e5) return o; if (o) ls.set("jt_partner", ""); } catch (e) { /* */ } return null; }

  // ---------- backend ----------
  function post(action, body) {
    return fetch(API, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(Object.assign({ action }, body || {})) }).then((r) => r.json());
  }
  const verify = (oid) => post("verify", { order_id: oid });
  const lookup = (oid, phone) => post("lookup", { order_id: oid, phone });
  const lead = (type, data) => { if (!enabled()) return Promise.resolve(); return post("lead", Object.assign({ type, page: location.pathname }, data || {})).catch(() => { /* */ }); };

  // ---------- contact modal + pay ----------
  const CSS = `.jco{position:fixed;inset:0;z-index:2147483100;background:rgba(20,10,5,.7);display:flex;align-items:center;justify-content:center;padding:16px;font-family:Mukta,system-ui,sans-serif}
  .jco-c{width:100%;max-width:440px;background:#FBF6EC;border:3px double #B8892B;border-radius:16px;padding:20px;color:#2B1810;max-height:92vh;overflow:auto}
  .jco-c h3{margin:0 0 4px;color:#7A1F1F;font-size:21px}.jco-c p{margin:4px 0 10px;font-size:15px;line-height:1.5;color:#4A3628}
  .jco-c label{display:block;font-weight:600;font-size:15px;margin:8px 0 2px}.jco-c input,.jco-c textarea{width:100%;font:inherit;font-size:16px;border:1.5px solid #D9C6A0;border-radius:10px;padding:.55rem .75rem;min-height:46px;background:#fff;color:#2B1810;box-sizing:border-box}
  .jco-b{display:flex;gap:8px;margin-top:14px;flex-wrap:wrap}.jco-b button{flex:1 1 140px;min-height:48px;border:0;border-radius:10px;font:inherit;font-weight:700;font-size:16px;cursor:pointer;background:#7A1F1F;color:#fff}.jco-b button.l{background:#fff;color:#7A1F1F;border:1.5px solid #7A1F1F}
  .jco-e{color:#B42318;font-weight:600;min-height:1.2em}.jco-p{font-size:26px;font-weight:800;color:#7A1F1F}.jco-p s{font-size:16px;color:#8A7A6A;font-weight:500;margin-left:6px}
  .jco-s{width:42px;height:42px;margin:6px auto 14px;border:4px solid #E9D9B4;border-top-color:#7A1F1F;border-radius:50%;animation:jcos 1s linear infinite}@keyframes jcos{to{transform:rotate(360deg)}}.jco-c.ctr{text-align:center}.jco-c a.wa{display:inline-flex;min-height:46px;align-items:center;justify-content:center;padding:8px 16px;border-radius:10px;background:#15803D;color:#fff;font-weight:700;text-decoration:none;margin-top:6px}
  .jco-cd{display:flex;gap:8px}.jco-cd input{flex:1;text-transform:uppercase}.jco-cd button{flex:0 0 auto;min-height:46px;padding:0 16px;border:1.5px solid #7A1F1F;border-radius:10px;background:#fff;color:#7A1F1F;font:inherit;font-weight:700;cursor:pointer}.jco-cm{min-height:1.1em;font-size:14px!important;margin:4px 0 0!important;font-weight:600;color:#14532D!important}
  .jco-upi{text-align:center}.jco-upi .qr{display:inline-block;padding:8px;background:#fff;border:1px solid #D9C6A0;border-radius:12px;margin:6px 0}.jco-upi .qr svg{display:block;width:200px;height:200px}
  .jco-upi a.app{display:flex;align-items:center;justify-content:center;min-height:50px;border-radius:10px;background:#7A1F1F;color:#fff;font-weight:700;font-size:17px;text-decoration:none;margin:8px 0 4px}
  .jco-upi .id{display:flex;gap:8px;align-items:center;justify-content:center;flex-wrap:wrap;font-size:15px;margin:4px 0}.jco-upi .id code{font-size:16px;font-weight:700;background:#fff;border:1px dashed #B8892B;border-radius:8px;padding:4px 10px;user-select:all}
  .jco-upi .id button{border:1.5px solid #7A1F1F;background:#fff;color:#7A1F1F;border-radius:8px;padding:4px 10px;font:inherit;font-weight:700;cursor:pointer}
  .jco-upi .st{margin:14px 0 4px;padding-top:12px;border-top:1px dashed #D9C6A0;text-align:left}.jco-upi .sm{font-size:13px!important;color:#6B5444!important}
  .jco-cur{font-size:13px;margin-top:6px}.jco-cur a{color:#7A1F1F;cursor:pointer;text-decoration:underline}`;
  function css() { if (!document.getElementById("jco-css")) { const s = document.createElement("style"); s.id = "jco-css"; s.textContent = CSS; document.head.appendChild(s); } }

  /* pay(product, details, opts)
     details: {name, dob, time, place, lat, lng, gender, marital, lang, extra}
     opts: {promo, title, question(true = ask for a question), lang} */
  // every paid report is paid straight to our UPI ID (QR / UPI app); the order unlocks once the payment is confirmed
  // the wallet is loaded only for a signed-in visitor
  function wallet() {
    let a = null; try { a = JSON.parse(ls.get("jt-acct") || "null"); } catch (e) { a = null; }
    if (!a || !a.token) return Promise.resolve(null);
    if (window.JTWallet) return Promise.resolve(window.JTWallet);
    return new Promise((y) => { const s = document.createElement("script"); s.src = SITE_ROOT() + "jt-wallet.js?v=2"; s.onload = () => y(window.JTWallet || null); s.onerror = () => y(null); document.head.appendChild(s); });
  }
  function pay(product, d, opts) { return payDirect(product, d, opts); }
  function payDirect(product, d, opts) {
    opts = opts || {}; css();
    const en = (opts.lang || d.lang) === "en", T = (h, e) => (en ? e : h);
    const ref = window.JTRef ? window.JTRef.code() : "", own = window.JTRef ? (ls.get("jt_ref_me") || "") : "", pt = partner();
    // one discount at a time: promo code > partner code > friend referral (the server applies the same order)
    const st = { promo: opts.promo || "", promoOff: 0, pt: pt && pt.d != null ? pt : null };
    const NOC = product === SUB || !!opts.nocode;   // no codes on this one
    const curOff = () => (NOC ? 0 : st.promo ? st.promoOff : st.pt ? st.pt.d : ref ? 10 : 0);
    const off = curOff();
    const pr = price(product, off), saved = JSON.parse(ls.get("jt_contact") || "{}");
    const ov = document.createElement("div"); ov.className = "jco"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true");
    ov.innerHTML = `<div class="jco-c"><h3>${esc(opts.title || T("भुगतान", "Payment"))}</h3>
      <div data-price></div>
      ${opts.note ? `<p>${opts.note}</p>` : ""}${opts.promo || NOC ? "" : `<label for="jcoCd">${T("कूपन / पार्टनर कोड (अगर है)", "Coupon / partner code (if any)")}</label><div class="jco-cd"><input id="jcoCd" type="text" autocomplete="off" autocapitalize="characters" maxlength="20" placeholder="${T("जैसे DEV20", "e.g. DEV20")}" value="${esc(st.pt ? st.pt.c : "")}"><button type="button" data-cd>${T("लागू करें", "Apply")}</button></div><p class="jco-cm" aria-live="polite"></p>`}
      ${nri() && usdFor(product, opts.qty) ? `<p class="jco-cur" style="font-weight:700">${T("भारत के बाहर के लिए कीमत: $" + usdFor(product, opts.qty), "Price outside India: $" + usdFor(product, opts.qty))}</p>` : ""}
      ${nri() ? `<p class="jco-cur">${T(`भारत के बाहर हैं? यहाँ केवल भारतीय UPI से भुगतान होता है। विदेश से भुगतान के लिए <a href="https://wa.me/919236491389?text=${encodeURIComponent("नमस्ते, मैं भारत के बाहर से रिपोर्ट लेना चाहता/चाहती हूँ।")}" target="_blank" rel="noopener">WhatsApp करें</a> (PayPal / Wise)। <a href="https://jyotishtark.in/en/international.html" target="_blank" rel="noopener">USD में कीमतें</a>`, `Outside India? Only Indian UPI payments are accepted here. To pay from abroad by PayPal or Wise, <a href="https://wa.me/919236491389?text=${encodeURIComponent("Hello, I am outside India and want a report.")}" target="_blank" rel="noopener">WhatsApp us</a> · <a href="https://jyotishtark.in/en/international.html" target="_blank" rel="noopener">prices in USD</a>.`)}</p>` : ""}
      ${opts.question ? `<label for="jcoQ">${T("आपका प्रश्न", "Your question")}</label><textarea id="jcoQ" rows="3" maxlength="600" placeholder="${T("जैसे: मेरी सरकारी नौकरी कब लगेगी?", "e.g. When will I get a government job?")}">${esc(opts.qtext || "")}</textarea>` : ""}
      <label for="jcoPh">${T("मोबाइल नंबर (WhatsApp)", "Mobile number (WhatsApp)")}</label><input id="jcoPh" type="tel" inputmode="tel" autocomplete="tel" placeholder="98XXXXXXXX" value="${esc(saved.p || "")}">
      <label for="jcoEm">${T("ईमेल (रसीद के लिए, वैकल्पिक)", "Email (for the receipt, optional)")}</label><input id="jcoEm" type="email" autocomplete="email" value="${esc(saved.e || "")}">
      <div data-w></div><p class="jco-e" aria-live="polite"></p>
      <div class="jco-b"><button type="button" class="l" data-x>${T("रद्द करें", "Cancel")}</button><button type="button" data-go>${T("भुगतान पर जाएँ", "Continue to pay")}</button></div>
      <p style="font-size:13px;margin-top:10px">${opts.foot || T("सुरक्षित ऑनलाइन भुगतान। भुगतान की पुष्टि के बाद रिपोर्ट इसी वेबसाइट पर खुलेगी।", "Secure online payment. Your report opens on this website once the payment is confirmed.")}</p></div>`;
    document.body.appendChild(ov); ga("buy_open", { product });
    const err = ov.querySelector(".jco-e"), go = ov.querySelector("[data-go]");
    const priceBox = ov.querySelector("[data-price]"), cdIn = ov.querySelector("#jcoCd"), cdMsg = ov.querySelector(".jco-cm");
    const showPrice = () => {
      const o = curOff(), p2 = price(product, o);
      const why = st.promo ? (st.promoOff ? T(`प्रोमो कोड — ${o}% छूट`, `Promo code — ${o}% off`) : T("प्रोमो कोड लागू होगा।", "Your promo code will be applied.")) : st.pt ? T(`पार्टनर कोड ${esc(st.pt.c)} — ${o}% छूट`, `Partner code ${esc(st.pt.c)} — ${o}% off`) : ref ? T(`मित्र का कोड ${esc(ref)} — 10% छूट`, `Friend's code ${esc(ref)} — 10% off`) : "";
      if (p2.offer && o < 100) { priceBox.innerHTML = `<div class="jco-p">${p2.txt}<s>${p2.base}</s></div><p>${T("नए साल का दाम, सिर्फ़ 1 जनवरी 2027 को। इस पर और कोई कोड नहीं लगता।", "New Year price, only on 1 January 2027. No other code is added to it.")}</p>`; if (W) W.set(p2.v); return; }
      priceBox.innerHTML = (opts.promo && !st.promoOff ? "" : `<div class="jco-p">${o >= 100 ? T("मुफ़्त", "Free") : (p2.offer ? "🎁 " : "") + p2.txt}${o || p2.offer ? `<s>${p2.base}</s>` : ""}</div>`) + (why ? `<p>${why}</p>` : "");
      if (W) W.set(p2.v);
    };
    let W = null; const GO = () => (W && W.on() ? T("वॉलेट से दें", "Pay from wallet") : T("भुगतान पर जाएँ", "Continue to pay"));
    if (product !== SUB) wallet().then((w) => { if (w && ov.isConnected) W = w.offer(ov.querySelector("[data-w]"), price(product, curOff()).v, { en, change: () => { if (!go.disabled) go.textContent = GO(); } }); });
    showPrice();
    // checks a typed code: our promo codes first (checked locally by hash), then partner codes (server)
    async function applyCode() {
      if (!cdIn) return true;
      const c = cdIn.value.trim().toUpperCase().replace(/\s+/g, "");
      cdMsg.textContent = "";
      if (!c) { st.promo = ""; st.promoOff = 0; showPrice(); return true; }
      if (st.pt && st.pt.c === c && !st.promo) { showPrice(); return true; }
      const po = window.JTPromo ? await window.JTPromo.check(c, product) : 0;
      if (po) { st.promo = c; st.promoOff = po; showPrice(); cdMsg.textContent = T("✓ कोड लागू हो गया।", "✓ Code applied."); return true; }
      cdMsg.textContent = T("जाँच रहे हैं…", "Checking…");
      let o = null; try { o = await checkPartner(c); } catch (e) { o = null; }
      if (o) { st.promo = ""; st.promoOff = 0; st.pt = o; showPrice(); cdMsg.textContent = T(`✓ ${o.n ? esc(o.n) + " जी का " : ""}कोड लागू हो गया।`, `✓ ${o.n ? esc(o.n) + "'s " : ""}code applied.`); ga("partner_code_typed", { code: c }); return true; }
      if (!window.JTPromo) { st.promo = c; st.promoOff = 0; st.pt = null; showPrice(); cdMsg.textContent = T("कोड भुगतान शुरू करते समय जाँचा जाएगा।", "The code will be checked when you continue."); return true; }
      cdMsg.textContent = T("यह कोड मान्य नहीं है।", "This code is not valid."); return false;
    }
    if (cdIn) {
      ov.querySelector("[data-cd]").addEventListener("click", applyCode);
      cdIn.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); applyCode(); } });
      if (pt && pt.d == null) checkPartner(pt.c).then((o) => { if (o && !st.promo) { st.pt = o; showPrice(); } }).catch(() => { /* */ });
    }
    ov.querySelector("[data-x]").addEventListener("click", () => ov.remove());
    ov.querySelectorAll("[data-c]").forEach((a) => a.addEventListener("click", () => { setCurrency(a.dataset.c); ov.remove(); pay(product, d, opts); }));
    go.addEventListener("click", async () => {
      const phone = ov.querySelector("#jcoPh").value.trim(), email = ov.querySelector("#jcoEm").value.trim(), q = opts.question ? ov.querySelector("#jcoQ").value.trim() : "";
      const digits = phone.replace(/\D/g, "");
      if (opts.question && q.length < 5) { err.textContent = T("कृपया अपना प्रश्न लिखें।", "Please write your question."); return; }
      if (!(digits.length === 10 || (phone.startsWith("+") && digits.length >= 8) || (digits.length === 12 && digits.startsWith("91")))) { err.textContent = T("कृपया सही मोबाइल नंबर लिखें (विदेश का नंबर + के साथ)।", "Please enter a valid mobile number (international with +)."); return; }
      if (cdIn && cdIn.value.trim() && !(await applyCode())) return;
      ls.set("jt_contact", JSON.stringify({ p: phone, e: email }));
      go.disabled = true; go.textContent = T("कृपया रुकें…", "Please wait…"); err.textContent = "";
      const extra = Object.assign({}, d.extra || {}, q ? { question: q } : {});
      let r; const useW = !!(W && W.on());
      if (offerOn(product) && !(await offerReady())) { r = { ok: false, error: "offer_wait" }; } else try { r = await post("create", { wallet: useW, token: useW ? window.JTWallet.token() : undefined, expect: useW ? price(product, curOff()).v : undefined, product, intl: product === "kp", currency: pr.c, name: d.name, phone, email, dob: d.dob, time: d.time, place: d.place, lat: d.lat, lng: d.lng, gender: d.gender, marital: d.marital, lang: d.lang, promo: st.promo || "", ref: !st.promo && !st.pt ? ref : "", partner: !st.promo && st.pt ? st.pt.c : "", own, extra }); if (r && r.ok && pr.offer && !r.free && Math.round(Number(r.amount)) > OFFER.inr) r = { ok: false, error: "offer_wait" }; }
      catch (e) { r = { ok: false, error: "network" }; }
      if (useW && (!r || !r.ok) && !(r && /^(phone|name|promo)$/.test(String(r.error || "")))) {   // the wallet could not be used: say so, nothing else opens by itself
        go.disabled = false; go.textContent = GO(); ga("wallet_error", { product, e: r && r.error });
        err.textContent = r && r.error === "network" ? T("इंटरनेट रुक गया। दोबारा दबाने से पहले “मेरा खाता” में देख लें कि ऑर्डर हो गया है या नहीं।", "The connection dropped. Before pressing again, look in My account whether the order went through.") : r && r.error === "balance" ? T("वॉलेट में पैसे कम हैं।", "There is not enough money in the wallet.") : r && r.error === "session" ? T("वॉलेट के लिए फिर से लॉगिन करें।", "Please sign in again to use the wallet.") : T("वॉलेट से भुगतान नहीं हुआ, कोई पैसा नहीं कटा। ऊपर का टिक हटाकर ऑनलाइन दे सकते हैं।", "The wallet payment did not go through and nothing was taken. Untick the wallet to pay online.");
        return;
      }
      if (!r || !r.ok) {
        go.disabled = false; go.textContent = T("भुगतान पर जाएँ", "Continue to pay");
        err.textContent = r && r.error === "offer_wait" ? T("₹27 वाला दाम 1 जनवरी 2027 को ही मिलता है (भारत का समय)। पेज दोबारा खोलकर देखिए, अभी कोई पैसा नहीं कटा।", "The ₹27 price is only for 1 January 2027 (India time). Please reload the page. Nothing was charged.") : r && r.error === "closed" ? T("अभी नए ऑर्डर बंद हैं, कोई पैसा नहीं कटा। कुछ दिन बाद फिर देखिए।", "New orders are closed right now. Nothing was charged. Please look again in a few days.") : r && r.error === "unknown product" ? T("यह रिपोर्ट अभी सर्वर पर चालू नहीं हुई है — कृपया WhatsApp करें: 92364 91389", "This report is not live on the server yet — please WhatsApp +91 92364 91389.") : r && r.error === "promo" ? T("यह प्रोमो कोड मान्य नहीं है।", "This promo code is not valid.") : r && r.error === "phone" ? T("मोबाइल नंबर सही नहीं है।", "The mobile number is not valid.") : T("भुगतान शुरू नहीं हो सका। दोबारा कोशिश करें या WhatsApp करें: 92364 91389", "Could not start the payment. Try again or WhatsApp +91 92364 91389.");
        ga("checkout_error", { product, e: r && r.error });
        if (product === SUB) { if (!/^(phone|name)$/.test(String((r && r.error) || ""))) err.textContent = T("ऑटो-पे अभी नहीं खुल सका। कुछ देर बाद कोशिश करें, या एक बार वाला भुगतान (₹49 या ₹499) चुनें।", "Auto-pay could not open. Try again in a while, or choose a one-time payment."); return; }
        if (opts.onFree && st.promo && st.promoOff >= 100 && r && r.error === "unknown product") { ov.remove(); opts.onFree(); return; }
        // server problem → still let the customer pay by UPI and send the screenshot on WhatsApp (we send the report)
        if (window.JTUPIBox && !(r && /^(phone|name|promo|item|partner|offer_wait|closed)$/.test(String(r.error || "")))) {
          const nm = en ? (r && r.desc) || EN_NAME[product] || "Report" : { vastu: "वास्तु रिपोर्ट", hasta: "हस्त रेखा रिपोर्ट", hk: "हाथ + कुंडली रिपोर्ट", kp: "KP रिपोर्ट", nm: "अंक ज्योतिष रिपोर्ट", sampurna: "सम्पूर्ण कुंडली", prashna: "एक प्रश्न", tarot: "टैरो रिपोर्ट", mobile: "मोबाइल नंबर रिपोर्ट", vp: "वर्षफल 2027 रिपोर्ट", vivah: "विवाह मिलान रिपोर्ट", prem: "प्रेम जीवन रिपोर्ट", milan: "कुंडली मिलान पत्र", career: "करियर रिपोर्ट", gochar: "गुरु-शनि गोचर रिपोर्ट", sadesati: "साढ़ेसाती रिपोर्ट", upay: "उपाय रिपोर्ट", vsamay: "विवाह समय रिपोर्ट", santan: "संतान रिपोर्ट", videsh: "विदेश योग रिपोर्ट", shiksha: "शिक्षा रिपोर्ट", upgrade: "सम्पूर्ण कुंडली (अपग्रेड)", family: "परिवार वर्षफल 2027", mahina: "मेरा महीना (12 महीने)", mahinaek: "मेरा महीना (1 महीना)", naam: "शिशु नाम रिपोर्ट", muhurat: "व्यक्तिगत मुहूर्त रिपोर्ट", gift: "गिफ्ट कुंडली", calendar: "दुकान का 2027 कैलेंडर" }[product] || product;
          const amt = price(product, curOff()).v;
          const msg = en ? `Hello, I have paid ₹${amt} by UPI for: ${nm} (screenshot attached).\nName: ${d.name || ""}\nDate of birth: ${d.dob || ""}${d.time ? "\nTime of birth: " + d.time : ""}${d.place ? "\nPlace of birth: " + d.place : ""}${q ? "\nQuestion: " + q : ""}\nMobile: ${phone}\n(from jyotishtark.in, English)` : `नमस्ते, मैंने ${nm} के लिए ₹${amt} UPI से भेजे हैं (स्क्रीनशॉट साथ में)।\nनाम: ${d.name || ""}\nजन्म तिथि: ${d.dob || ""}${d.time ? "\nजन्म समय: " + d.time : ""}${d.place ? "\nजन्म स्थान: " + d.place : ""}${q ? "\nप्रश्न: " + q : ""}\nमोबाइल: ${phone}\n(jyotishtark.in से)${opts.waNote ? "\n" + opts.waNote : ""}`;
          ov.remove();
          window.JTUPIBox({ amount: amt, title: nm, msg, note: "JT " + product });
          return;
        }
        return;
      }
      ga("begin_checkout", { value: r.amount || 0, currency: r.currency || pr.c, items: [{ item_name: product }] });
      if (r.free || r.wallet) { location.href = `${pageFor(product, en)}?jtpaid=${product}&order_id=${encodeURIComponent(r.order_id)}`; return; }
      if (r.upi) { upiScreen(ov, r, product, en, price(product, curOff()).v); return; }
      if (r.razorpay) {
        const ok = await openRazorpay(r, product, en, () => { go.disabled = false; go.textContent = T("भुगतान पर जाएँ", "Continue to pay"); });
        if (!ok) { go.disabled = false; go.textContent = T("भुगतान पर जाएँ", "Continue to pay"); err.textContent = T("भुगतान पेज नहीं खुल सका — इंटरनेट जाँचें।", "Checkout could not open — check your connection."); }
        return;
      }
      { go.disabled = false; go.textContent = T("भुगतान पर जाएँ", "Continue to pay"); err.textContent = T("भुगतान पेज नहीं खुल सका — इंटरनेट जाँचें।", "Checkout could not open — check your connection."); }
    });
    setTimeout(() => { const f = ov.querySelector(opts.question ? "#jcoQ" : "#jcoPh"); if (f) f.focus(); }, 50);
  }

  /* UPI screen: QR + "pay in UPI app" button + UPI ID. After paying, the customer taps
     "भुगतान हो गया" and the report opens at once (the order is noted as "UPI — not checked" so it
     can be matched with the bank SMS later). Only Indian payments: customers outside India are asked
     to contact us on WhatsApp. */
  const EN_NAME = { vastu: "Vastu Report", hasta: "Palm Report", hk: "Hand + Birth Chart Report", milan: "Kundali Milan Patra", kp: "KP Report", nm: "Numerology Report", sampurna: "Sampurna Kundali", prashna: "One Question", tarot: "Tarot Report", mobile: "Mobile Number Report", vp: "Varshphal 2027", vivah: "Marriage Match Report", prem: "Love Life Report", career: "Career Report", gochar: "Jupiter–Saturn Transit Report", sadesati: "Sade Sati Report", upay: "Remedies Report", shiksha: "Education Report", videsh: "Foreign Yoga Report", santan: "Children Report", vsamay: "Marriage Timing Report", upgrade: "Full Kundali (upgrade)", family: "Family Varshphal 2027", mahina: "Mera Mahina (12 months)", mahinaek: "Mera Mahina (1 month)", naam: "Baby Name Report", muhurat: "Personal Muhurat Report", gift: "Gift Kundali", calendar: "Shop Calendar 2027" };
  function upiScreen(ov, r, product, en, seen) {
    const T = (h, e) => (en ? e : h), oid = r.order_id, amt = Math.floor(Number(r.amount) || 0);  // exact rupees, no paise (Dec 2026)
    const rs = String(amt);
    const back = `${SITE_ROOT()}${pageFor(product, en)}?jtpaid=${product}&order_id=${encodeURIComponent(oid)}`;
    const waL = (t) => `https://wa.me/919236491389?text=${encodeURIComponent(t)}`;
    const NAME = EN_NAME[product] || product;
    let tzIndia = true; try { tzIndia = /Calcutta|Kolkata/.test(Intl.DateTimeFormat().resolvedOptions().timeZone || ""); } catch (e) { /* */ }
    ls.set("jt_upi_last", JSON.stringify({ o: oid, p: product, a: amt, t: Date.now() }));
    ga("upi_shown", { product, value: amt, currency: "INR", abroad: tzIndia ? 0 : 1 });
    const box = ov.querySelector(".jco-c") || ov.appendChild(document.createElement("div"));
    box.className = "jco-c jco-upi";
    const UPI_ID = upiCfg().id, UPI_NAME = upiCfg().name || "Jyotish Tark";
    const nriMsg = T(`नमस्ते, मैं भारत के बाहर से हूँ / मेरे पास UPI नहीं है। मुझे ${NAME} चाहिए।\nऑर्डर: ${oid}`, `Hello, I am outside India / I don't have UPI. I would like the ${NAME}.\nOrder: ${oid}`);
    const nri = `<div class="st" style="text-align:center"><p style="margin:0 0 4px;font-weight:700">${T("भारत के बाहर हैं, या भारतीय UPI नहीं है?", "Outside India, or no Indian UPI?")}</p>
      <p class="sm" style="margin:0">${T("यहाँ केवल भारतीय UPI से भुगतान होता है। भारत के बाहर से हों तो WhatsApp पर ज्योतिषी जी से संपर्क करें।", "Only Indian UPI payments are accepted here. If you are outside India, please contact the astrologer on WhatsApp.")}</p>
      <a class="wa" href="${waL(nriMsg)}" target="_blank" rel="noopener" data-nri>${T("WhatsApp पर संपर्क करें", "Contact us on WhatsApp")}</a><p class="sm" style="margin:6px 0 0">${T("PayPal / Wise से भुगतान", "Pay by PayPal or Wise")} · <a href="https://jyotishtark.in/en/international.html" target="_blank" rel="noopener">${T("USD में कीमतें", "prices in USD")}</a></p></div>`;
    if (!UPI_ID) {
      box.innerHTML = `<h3>${T("भुगतान", "Payment")} — ₹${rs}</h3><p>${T("ऑर्डर नंबर", "Order number")}: <b>${esc(oid)}</b></p>${nri}<div class="jco-b"><button type="button" class="l" data-x>${T("बंद करें", "Close")}</button></div>`;
      box.querySelector("[data-x]").addEventListener("click", () => ov.remove());
      return;
    }
    const uri = `upi://pay?pa=${String(UPI_ID).replace(/[^A-Za-z0-9.\-_@]/g, "")}&pn=${encodeURIComponent(UPI_NAME)}&am=${amt.toFixed(2)}&cu=INR&tn=${encodeURIComponent(oid)}`;
    const mobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent || "");
    const upiPart = `<h3>${T("UPI से भुगतान करें", "Pay by UPI")}</h3>
      ${seen != null && amt > Math.round(seen) ? `<p class="sm" style="color:#B42318!important;font-weight:700">${T(`इस रिपोर्ट पर कोड की छूट लागू नहीं हुई — सही कीमत ₹${rs} है।`, `The code discount does not apply to this report — the price is ₹${rs}.`)}</p>` : ""}
      <p class="jco-p" style="margin:2px 0">₹${rs}</p><p class="sm">${esc(NAME)} · ${T("ऑर्डर", "Order")}: ${esc(oid)}</p>
      ${mobile ? `<a class="app" href="${uri}" data-app>${T(`UPI ऐप से ₹${rs} भुगतान करें`, `Pay ₹${rs} in your UPI app`)}</a><p class="sm">PhonePe · Google Pay · Paytm · BHIM</p>` : ""}
      <div class="qr">${window.JTQR ? window.JTQR(uri, 200) : ""}</div>
      <p class="sm">${mobile ? T("दूसरे फ़ोन से स्कैन करें, या स्क्रीनशॉट लेकर UPI ऐप में गैलरी से स्कैन करें।", "Scan from another phone, or screenshot it and scan from the gallery in your UPI app.") : T("फ़ोन के किसी भी UPI ऐप से स्कैन करें।", "Scan with any UPI app on your phone.")}</p>
      <div class="id"><span>UPI ID:</span><code>${esc(UPI_ID)}</code><button type="button" data-cp>${T("कॉपी", "Copy")}</button></div>
      <p class="sm" style="margin:2px 0 0">${T("नाम", "Name")}: ${esc(UPI_NAME)}</p>
      <div class="st"><p style="margin:0 0 6px"><b>${T("भुगतान के बाद:", "After paying:")}</b> ${T("नीचे दबाकर अपनी रिपोर्ट खोलें।", "tap below to open your report.")}</p>
      <p class="jco-e" role="alert"></p>
      <div class="jco-b"><button type="button" data-s disabled>${T("✓ भुगतान कर दिया — मेरी रिपोर्ट खोलें", "✓ I have paid — open my report")}</button></div>
      <p class="sm" style="margin-top:8px">${T("यह लिंक सँभाल लें — बाद में भी इसी से आपकी रिपोर्ट खुलेगी:", "Keep this link — your report opens from it later too:")}<br><a href="${back}" style="word-break:break-all">${esc(back)}</a></p></div>`;
    box.innerHTML = upiPart + nri;
    const err = box.querySelector(".jco-e"), sb = box.querySelector("[data-s]");
    const app = box.querySelector("[data-app]"); if (app) app.addEventListener("click", () => ga("upi_app_open", { product }));
    const nb = box.querySelector("[data-nri]"); if (nb) nb.addEventListener("click", () => ga("generate_lead", { lead_type: "nri_payment", product, value: amt, currency: "INR" }));
    box.querySelector("[data-cp]").addEventListener("click", (e) => { try { navigator.clipboard.writeText(UPI_ID); e.target.textContent = "✓"; } catch (x) { /* */ } });
    // the "paid" button wakes up after a few seconds, so it is not tapped before paying
    let left = 5; const label = sb.textContent;
    const tick = () => { if (!document.body.contains(sb)) return; if (left <= 0) { sb.disabled = false; sb.textContent = label; return; } sb.textContent = `${label} (${left})`; left--; setTimeout(tick, 1000); };
    tick();
    // keep checking quietly while the QR is open; the bank SMS marks the order paid
    let done = false, quiet = 0;
    const opened = () => { if (done) return; done = true; ga("upi_auto_confirmed", { product, value: amt, currency: "INR" }); location.href = back; };
    const check = () => verify(oid).then((v) => { if (v && v.ok && v.paid) opened(); }).catch(() => {});
    const bg = () => { if (done || !document.body.contains(ov)) return; check(); if (quiet++ < 220) setTimeout(bg, 8000); };
    setTimeout(bg, 15000);
    // payment is confirmed by hand (owner sets the order to PAID in the Orders sheet and sends the link);
    // if that happens while this page is still open, the report opens here too
    sb.addEventListener("click", () => {
      sb.disabled = true; err.textContent = "";
      try { if (!localStorage.getItem("jt-claim-" + oid)) localStorage.setItem("jt-claim-" + oid, String(Date.now())); localStorage.setItem("jt-claim-amt-" + oid, rs); } catch (e) { /* */ }
      ga("upi_claim", { product, value: amt, currency: "INR" });
      const go = () => { if (!done) { done = true; location.href = back; } };
      post("claim", { order_id: oid }).then(go, go);
      setTimeout(go, 2500);
    });
  }
/* Razorpay checkout. After a successful payment the customer goes to the product page with
     ?jtpaid=…&order_id=…, where confirm() asks our backend — which asks Razorpay — before unlocking. */
  let rzpLoading = null;
  function loadRazorpay() {
    if (window.Razorpay) return Promise.resolve(window.Razorpay);
    if (!rzpLoading) rzpLoading = new Promise((res, rej) => { const s = document.createElement("script"); s.src = "https://checkout.razorpay.com/v1/checkout.js"; s.onload = () => res(window.Razorpay); s.onerror = () => { rzpLoading = null; rej(new Error("rzp")); }; document.head.appendChild(s); });
    return rzpLoading;
  }
  async function openRazorpay(r, product, en, onClose) {
    let R; try { R = await loadRazorpay(); } catch (e) { return false; }
    if (!R) return false;
    const back = `${SITE_ROOT()}${pageFor(product, en)}?jtpaid=${product}&order_id=${encodeURIComponent(r.order_id)}`;
    // if the page is closed after paying in a UPI app, the next visit finds this order again (see resume())
    ls.set("jt_rzp_last", JSON.stringify({ o: r.order_id, u: back, t: Date.now() }));
    let done = false;
    const go = () => { if (done) return; done = true; location.href = back; };
    try {
      const rz = new R(Object.assign(r.rzp_sub_id ? { subscription_id: r.rzp_sub_id } : { order_id: r.rzp_order_id, amount: Math.round((Number(r.amount) || 0) * 100), currency: r.currency || "INR" }, r.slot ? { timeout: 900 } : {}, {
        key: r.key_id,
        name: "Jyotish Tark", description: r.desc || product, image: SITE_ROOT() + "logo.png",
        prefill: { name: r.name || "", contact: r.phone || "", email: r.email || "" },
        notes: { order: r.order_id }, theme: { color: "#7A1F1F" },
        handler: () => { ga("rzp_success", { product }); go(); },
        modal: { ondismiss: () => { ga("rzp_dismiss", { product }); if (onClose) onClose(); verify(r.order_id).then((v) => { if (v && v.ok && v.paid) go(); }).catch(() => { /* */ }); } }
      }));
      rz.on("payment.failed", () => ga("rzp_failed", { product }));
      rz.open();
      return true;
    } catch (e) { return false; }
  }
  /* Paid, but never came back to the page (UPI app stayed open, browser closed): ask the server once and offer the link. */
  function resume() {
    let x = null; try { x = JSON.parse(ls.get("jt_rzp_last") || "null"); } catch (e) { x = null; }
    if (!x || !x.o || orderParam()) { if (x && x.o === orderParam()) ls.set("jt_rzp_last", ""); return; }
    if (Date.now() - x.t > 2 * 864e5) { ls.set("jt_rzp_last", ""); return; }
    verify(x.o).then((v) => {
      if (!v || !v.ok || !v.paid || document.getElementById("jcoRes")) return;
      const en = document.documentElement.lang === "en", b = document.createElement("div");
      b.id = "jcoRes"; b.setAttribute("role", "status");
      b.style.cssText = "position:fixed;left:12px;right:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483050;max-width:460px;margin:0 auto;background:#14532D;color:#fff;border-radius:14px;padding:14px 16px;box-shadow:0 10px 30px rgba(0,0,0,.3);font:600 16px/1.5 Mukta,system-ui,sans-serif";
      b.innerHTML = `${en ? "Your payment has been received ✓" : "आपका भुगतान मिल गया है ✓"}<div style="display:flex;gap:8px;margin-top:8px"><a style="flex:1;display:flex;align-items:center;justify-content:center;min-height:46px;border-radius:10px;background:#fff;color:#14532D;font-weight:700;text-decoration:none">${en ? "Open it now" : "अभी खोलें"}</a><button type="button" style="min-width:46px;min-height:46px;border:1.5px solid rgba(255,255,255,.6);border-radius:10px;background:transparent;color:#fff;font:inherit;cursor:pointer" aria-label="${en ? "Close" : "बंद करें"}">×</button></div>`;
      const a = b.querySelector("a"); a.href = String(x.u).indexOf(SITE_ROOT()) === 0 ? x.u : SITE_ROOT() + "my-report.html";
      a.addEventListener("click", () => ls.set("jt_rzp_last", "")); b.querySelector("button").addEventListener("click", () => { ls.set("jt_rzp_last", ""); b.remove(); });
      document.body.appendChild(b); ga("rzp_resume", {});
    }).catch(() => { /* */ });
  }
  /* A consultation, remedy or meeting: o = {product, name, phone, email, msg, amount, slot (chosen call time, ms)}. Resolves true when the
     Razorpay window opened; "slot" when somebody else has just taken that time;
     false → the caller shows the plain UPI box. The server decides the price. */
  async function service(o) {
    let r; try { r = await post("create", { product: o.product, name: o.name, phone: o.phone, email: o.email || "", lang: o.lang === "en" ? "en" : "hi", slot: o.slot || 0, wallet: !!o.wallet, token: o.wallet && window.JTWallet ? window.JTWallet.token() : undefined, expect: o.amount, extra: { msg: String(o.msg || "").slice(0, 1400) } }); } catch (e) { return o.wallet ? "wallet" : false; }
    if (r && r.error === "slot") return "slot";
    if (o.wallet) { if (!r || !r.ok || !r.wallet) return "wallet"; location.href = `${SITE_ROOT()}${pageFor(o.product, o.lang === "en")}?jtpaid=${o.product}&order_id=${encodeURIComponent(r.order_id)}`; return true; }
    if (!r || !r.ok || !r.razorpay || Math.round(r.amount) !== Math.round(o.amount)) return false;
    ga("begin_checkout", { value: r.amount, currency: "INR", items: [{ item_name: o.product }] });
    return openRazorpay(r, o.product, o.lang === "en", o.onClose);
  }
  const SITE_ROOT = () => { try { return location.origin.indexOf("http") === 0 ? location.origin + "/" : "https://jyotishtark.in/"; } catch (e) { return "https://jyotishtark.in/"; } };

  /* A gentle, one-time request for an honest review, a little after the report opens. */
  function askReview(oid, en) {
    const k = "jt-rev-ask-" + oid;
    if (ls.get(k)) return;
    ls.set(k, "1");
    const G = "https://g.page/r/CZT7zaDR-9K8EAI/review", T = (h, e) => (en ? e : h);
    setTimeout(() => {
      if (document.getElementById("jtRevAsk")) return;
      const d = document.createElement("div");
      d.id = "jtRevAsk"; d.setAttribute("role", "dialog"); d.setAttribute("aria-label", T("अपना अनुभव लिखें", "Write a review"));
      d.style.cssText = "position:fixed;left:12px;right:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483100;max-width:440px;margin:0 auto;background:#FBF6EC;border:2px solid #B8892B;border-radius:14px;padding:14px 16px;box-shadow:0 10px 30px rgba(0,0,0,.25);font-family:Mukta,system-ui,sans-serif;color:#2B1810";
      d.innerHTML = `<b style="font-size:17px;color:#7A1F1F">${T("रिपोर्ट कैसी लगी?", "How was your report?")}</b>
        <p style="margin:4px 0 10px;font-size:15px;line-height:1.5">${T("आपका सच्चा अनुभव — अच्छा या सुधार लायक — दूसरों को सही फ़ैसला लेने में मदद करता है। 1 मिनट लगेगा।", "Your honest experience — good or needs work — helps others decide. Takes a minute.")}</p>
        <div style="display:flex;gap:8px;flex-wrap:wrap"><a href="${G}" target="_blank" rel="noopener" data-r="google" style="flex:1 1 160px;display:flex;align-items:center;justify-content:center;min-height:44px;border-radius:10px;background:#7A1F1F;color:#fff;font-weight:700;text-decoration:none">${T("Google पर लिखें", "Review on Google")}</a>
        <a href="index.html#jt-reviews" target="_blank" rel="noopener" data-r="site" style="flex:1 1 140px;display:flex;align-items:center;justify-content:center;min-height:44px;border-radius:10px;border:1.5px solid #7A1F1F;color:#7A1F1F;font-weight:700;text-decoration:none;background:#fff">${T("वेबसाइट पर लिखें", "Review on website")}</a></div>
        <button type="button" data-x style="margin-top:8px;width:100%;min-height:36px;border:0;background:transparent;color:#6B5444;font:inherit;cursor:pointer">${T("बाद में", "Later")}</button>`;
      document.body.appendChild(d);
      d.querySelector("[data-x]").addEventListener("click", () => d.remove());
      d.querySelectorAll("[data-r]").forEach((a) => a.addEventListener("click", () => { ga("review_ask_click", { where: a.getAttribute("data-r") }); setTimeout(() => d.remove(), 300); }));
      ga("review_ask_shown", {});
    }, 90000);
  }

  /* After payment the customer comes back (?jtpaid=…&order_id=…): confirm with the backend,
     then call onPaid(order, orderId) with the birth details saved at checkout. */
  function confirm(product, onPaid, lang) {
    css();
    const en = lang === "en", T = (h, e) => (en ? e : h), oid = orderParam();
    let tries = 0;
    const ov = document.createElement("div"); ov.className = "jco"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true"); document.body.appendChild(ov);
    const waL = (t) => `https://wa.me/919236491389?text=${encodeURIComponent(t)}`;
    const show = (h) => { ov.innerHTML = `<div class="jco-c ctr" aria-live="polite">${h}</div>`; };
    const fail = (title, msg) => { show(`<h3>${title}</h3><p>${msg}</p><div class="jco-b"><button type="button" data-r>${T("दोबारा जाँचें", "Check again")}</button></div><a class="wa" href="${waL(T(`नमस्ते, मैंने भुगतान किया है पर रिपोर्ट नहीं खुली। ऑर्डर: ${oid || "—"}`, `Hello, I paid but the report did not open. Order: ${oid || "—"}`))}" target="_blank" rel="noopener">WhatsApp ${T("पर मदद", "for help")}</a>`); const b = oid && ov.querySelector("[data-r]"); if (!oid && ov.querySelector("[data-r]")) ov.querySelector("[data-r]").remove(); if (b) b.addEventListener("click", () => { tries = 0; run(); }); };
    if (!oid) { fail(T("भुगतान की पुष्टि नहीं हो सकी", "Payment could not be confirmed"), T("इस लिंक में ऑर्डर नंबर नहीं है। अगर आपका पैसा कटा है तो भुगतान का स्क्रीनशॉट WhatsApp पर भेजें — रिपोर्ट तुरंत भेज दी जाएगी।", "This link has no order number. If money was deducted, send the payment screenshot on WhatsApp and we will send the report right away.")); return; }

    // UPI order not confirmed yet: a calm "being checked" screen that re-checks by itself;
    // after 10 minutes from the "I have paid" tap a WhatsApp button appears
    let waitTimer = null;
    const waiting = () => {
      let t0 = 0, amt = ""; try { t0 = Number(localStorage.getItem("jt-claim-" + oid)) || 0; if (!t0) { t0 = Date.now(); localStorage.setItem("jt-claim-" + oid, String(t0)); } amt = localStorage.getItem("jt-claim-amt-" + oid) || ""; } catch (e) { t0 = t0 || Date.now(); }
      const draw = () => {
        const mins = Math.max(0, Math.floor((Date.now() - t0) / 60000)), late = mins >= 10;
        const waMsg = T(`नमस्ते, मैंने ${amt ? "₹" + amt + " का " : ""}भुगतान किया है, पर ${mins} मिनट से रिपोर्ट नहीं खुली। स्क्रीनशॉट साथ में है।\nऑर्डर: ${oid}`, `Hello, I paid${amt ? " ₹" + amt : ""} but the report has not opened for ${mins} minutes. Screenshot attached.\nOrder: ${oid}`);
        show(`<div class="jco-s" aria-hidden="true"></div><h3>${T("आपका भुगतान जाँचा जा रहा है…", "Your payment is being checked…")}</h3>
          <p class="sm">${amt ? "₹" + esc(amt) + " · " : ""}${T("ऑर्डर", "Order")} ${esc(oid)}</p>
          <p>${T("पैसे मिलते ही आपकी रिपोर्ट <b>यहीं अपने-आप खुल जाएगी</b> — यह पेज बंद न करें। आमतौर पर कुछ ही मिनट लगते हैं।", "As soon as the money arrives your report <b>opens right here by itself</b> — please keep this page open. It usually takes a few minutes.")}</p>
          <p class="sm">${T("जाँच शुरू हुए", "Checking for")}: <b>${mins} ${T("मिनट", mins === 1 ? "minute" : "minutes")}</b></p>
          <div class="jco-b"><button type="button" class="l" data-r>↻ ${T("अभी दोबारा जाँचें", "Check again now")}</button></div>
          ${late ? `<div class="st" style="margin-top:12px"><p style="margin:0 0 6px"><b>${T("10 मिनट से ज़्यादा हो गए?", "More than 10 minutes?")}</b> ${T("भुगतान का स्क्रीनशॉट WhatsApp पर भेजें — हम जल्दी आपकी रिपोर्ट खोल देंगे।", "Send the payment screenshot on WhatsApp — we will open your report soon.")}</p><a class="wa" href="${waL(waMsg)}" target="_blank" rel="noopener">${T("WhatsApp पर स्क्रीनशॉट भेजें", "Send the screenshot on WhatsApp")}</a></div>` : ""}`);
        const rb = ov.querySelector("[data-r]"); if (rb) rb.addEventListener("click", () => { clearTimeout(waitTimer); tries = 0; run(); });
      };
      draw();
      clearTimeout(waitTimer);
      waitTimer = setTimeout(() => { tries = 0; run(true); }, 10000);
    };
    const run = (quiet) => {
      if (!quiet) show(`<div class="jco-s" aria-hidden="true"></div><h3>${T("भुगतान की पुष्टि हो रही है…", "Confirming your payment…")}</h3><p>${T("कृपया यह पेज बंद न करें।", "Please keep this page open.")}</p>`);
      verify(oid).then((r) => {
        if (r && r.ok && r.paid) { ov.remove(); ga("purchase_verified", { product, transaction_id: oid }); try { const k = "jt-buy-" + oid; if (!localStorage.getItem(k)) { localStorage.setItem(k, "1"); const o = r.order || {}, amt = Number(o.amount) || ((PRICES[product] || {}).inr || 0); if (amt > 0) ga("purchase", { transaction_id: oid, value: amt, currency: o.currency || "INR", items: [{ item_name: product, price: amt, quantity: 1 }] }); } } catch (e) { /* ignore */ } onPaid(r.order, oid); if (SERVICES.indexOf(product) < 0) askReview(oid, lang === "en"); return; }
        if (r && r.ok === false) { fail(T("यह ऑर्डर नहीं मिला", "Order not found"), T("इस ऑर्डर नंबर का कोई भुगतान नहीं मिला। अगर आपका पैसा कटा है तो भुगतान का स्क्रीनशॉट WhatsApp पर भेजें।", "No payment was found for this order number. If money was deducted, send the payment screenshot on WhatsApp.")); return; }
        if (r && r.ok && /^(UPI|SUB_WAIT)/.test(r.status || "")) { waiting(); return; }
        if (tries++ < 5) { setTimeout(run, 3000); return; }
        fail(T("भुगतान अभी पूरा नहीं हुआ", "Payment not completed yet"), T("भुगतान की पुष्टि अभी नहीं मिली। कुछ मिनट बाद “दोबारा जाँचें” दबाएँ। पैसा कट गया हो तो WhatsApp करें।", "The payment is not confirmed yet. Tap “Check again” in a few minutes. If money was deducted, WhatsApp us."));
      }).catch(() => { if (tries++ < 5) setTimeout(run, 3000); else fail(T("इंटरनेट की समस्या", "Connection problem"), T("पुष्टि नहीं हो सकी — इंटरनेट जाँचकर दोबारा कोशिश करें।", "Could not confirm — check your connection and try again.")); });
    };
    run();
  }
  const orderParam = () => { try { return new URLSearchParams(location.search).get("order_id") || ""; } catch (e) { return ""; } };

  if (!window.JTQR) { try { const s = document.createElement("script"); s.src = "jt-qr.js?v=2"; s.defer = true; document.head.appendChild(s); } catch (e) { /* */ } }
  capturePartner();
  setTimeout(resume, 2500);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", banner); else banner();
  /* start(product, body) — create the order and open the payment screen straight away (for pages that collect
     the contact details themselves). Resolves with the server reply
     when no redirect happens (error, cod, free). */
  async function start(product, b) {
    let r;
    if (offerOn(product) && !(await offerReady())) return { ok: false, error: "offer_wait" }; try { r = await post("create", Object.assign({ product, intl: product === "kp", currency: "INR" }, b)); } catch (e) { r = { ok: false, error: "network" }; }
    if (!r || !r.ok || r.cod || r.free || r.wallet) return r;
    if (b && b.expect != null && Math.round(Number(r.amount)) !== Math.round(Number(b.expect))) return { ok: false, error: "price", amount: r.amount, order_id: r.order_id };
    ga("begin_checkout", { value: r.amount || 0, currency: "INR", items: [{ item_name: product }] });
    if (r.razorpay) { const ok = await openRazorpay(r, product, b && b.lang === "en", () => { /* closed */ }); return ok ? Object.assign({ redirect: true }, r) : { ok: false, error: "sdk" }; }
    if (r.upi) { css(); const ov = document.createElement("div"); ov.className = "jco"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true"); document.body.appendChild(ov); upiScreen(ov, r, product, b && b.lang === "en"); return Object.assign({ redirect: true }, r); }
    return { ok: false, error: "sdk" };
  }
  return { wallet, OFFER, offerOn, offerAmt, API, enabled, pay, start, service, SERVICES, confirm, verify, lookup, lead, post, price, currency, nri, setCurrency, partner, checkPartner, orderParam, pageFor, PRICES };
})();
