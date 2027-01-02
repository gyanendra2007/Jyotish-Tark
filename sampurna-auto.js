/* Jyotish Tark — automatic delivery of the ₹299 Sampurna Kundali.
   The preview saves the customer's details in this browser before payment.
   After payment the checkout brings them back to kundali-form.html?jtpaid=sampurna; this script
   rebuilds the chart from the saved details and opens the full report with a PDF button. */
(function () {
  "use strict";
  const q = new URLSearchParams(location.search);
  // the ₹299 Sampurna Kundali and the ₹99 focused reports (career, gochar, sadesati, upay, vsamay, santan, videsh, shiksha) are delivered here
  const PROD = q.get("jtpaid");
  if (!/^(sampurna|upgrade|gift|career|gochar|sadesati|upay|vsamay|santan|videsh|shiksha)$/.test(PROD || "") || q.has("jtadmin")) return;
  const FULL = /^(sampurna|upgrade|gift)$/.test(PROD);   // upgrade = ₹200 more after a ₹99 report; gift = Sampurna with a gift cover + Varshphal 2027
  const FOCUS = FULL ? "" : PROD;
  const WA = "919236491389";
  const KEY = "jt-sampurna-order";  // the preview saves the details here for every product
  const EN = document.documentElement.lang === "en", T = (h, e) => (EN ? e : h);
  const RN = { sampurna: ["सम्पूर्ण कुंडली", "Full Kundali Report", 299], upgrade: ["सम्पूर्ण कुंडली", "Full Kundali Report", 200], gift: ["गिफ्ट कुंडली", "Gift Kundali", 499], career: ["करियर रिपोर्ट", "Career Report", 99], gochar: ["गुरु-शनि गोचर रिपोर्ट", "Jupiter–Saturn Transit Report", 99], sadesati: ["शनि साढ़ेसाती रिपोर्ट", "Sade Sati Report", 99], upay: ["उपाय रिपोर्ट", "Remedies Report", 99], vsamay: ["विवाह समय रिपोर्ट", "Marriage Timing Report", 99], santan: ["संतान रिपोर्ट", "Children Report", 99], videsh: ["विदेश योग रिपोर्ट", "Foreign Yoga Report", 99], shiksha: ["शिक्षा रिपोर्ट", "Education Report", 99] }[PROD];
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  let order = null;
  try { order = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) { order = null; }
  if (order && Date.now() - (order.ts || 0) > 30 * 864e5) order = null;

  const CSS = `
  .jtx-ov{position:fixed;inset:0;z-index:300;background:rgba(20,10,5,.78);display:flex;align-items:center;justify-content:center;padding:16px;font-family:'Mukta',system-ui,sans-serif}
  .jtx-card{width:100%;max-width:460px;background:#FBF6EC;border:3px double #B8892B;border-radius:16px;padding:22px;color:#2B1810;text-align:center}
  .jtx-card h2{margin:0 0 8px;font-size:23px;color:#7A1F1F;line-height:1.3}
  .jtx-card p{margin:0 0 12px;font-size:16px;color:#4A3628;line-height:1.6}
  .jtx-spin{width:42px;height:42px;margin:6px auto 14px;border:4px solid #E9D9B4;border-top-color:#7A1F1F;border-radius:50%;animation:jtxs 1s linear infinite}
  @keyframes jtxs{to{transform:rotate(360deg)}}
  @media (prefers-reduced-motion:reduce){.jtx-spin{animation:none}}
  .jtx-btn{display:inline-flex;align-items:center;justify-content:center;min-height:48px;padding:10px 18px;border:0;border-radius:10px;background:#7A1F1F;color:#FFFFFF;font:inherit;font-size:16px;font-weight:700;cursor:pointer;text-decoration:none}
  .jtx-btn.g{background:#15803D}.jtx-btn.l{background:#FFFFFF;color:#7A1F1F;border:1.5px solid #7A1F1F}
  .jtx-btn:focus-visible{outline:3px solid #B8892B;outline-offset:2px}
  .jtx-view{position:fixed;inset:0;z-index:310;background:#3B2A20;display:flex;flex-direction:column}
  .jtx-top{display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding:10px 12px;background:#7A1F1F;color:#FFFFFF;font-family:'Mukta',system-ui,sans-serif}
  .jtx-top b{flex:1 1 220px;font-size:16px;line-height:1.35}.jtx-top small{display:block;font-weight:400;font-size:13px;color:#F3E9D6}
  .jtx-view iframe{flex:1;width:100%;border:0;background:#EDE6D9}
  html.jtx-on .jt-bot,html.jtx-on .jt-ad{display:none!important}`;

  function css() { const s = document.createElement("style"); s.textContent = CSS; document.head.appendChild(s); document.documentElement.classList.add("jtx-on"); }
  function overlay(html) {
    let ov = document.getElementById("jtxOv");
    if (!ov) { ov = document.createElement("div"); ov.id = "jtxOv"; ov.className = "jtx-ov"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true"); document.body.appendChild(ov); }
    ov.innerHTML = `<div class="jtx-card" aria-live="polite">${html}</div>`;
    return ov;
  }
  const waLink = (txt) => "https://wa.me/" + WA + "?text=" + encodeURIComponent(txt);

  function noOrder() {
    overlay(T(`<h2>भुगतान के लिए धन्यवाद 🙏</h2>
      <p>इस फ़ोन/ब्राउज़र में आपका जन्म विवरण नहीं मिला (शायद भुगतान किसी दूसरे फ़ोन या ब्राउज़र से हुआ)। चिंता न करें — WhatsApp पर अपना नाम भेजें, आपकी सम्पूर्ण कुंडली वहीं भेज दी जाएगी।</p>
      <a class="jtx-btn g" href="${waLink("नमस्ते, मैंने ${RN[0]} (₹${RN[2]}) का भुगतान किया है। कृपया मेरी कुंडली भेजें।")}" target="_blank" rel="noopener">WhatsApp पर संदेश भेजें</a>`, `<h2>Thank you for your payment 🙏</h2>
      <p>Your birth details were not found on this phone/browser (perhaps you paid from another phone or browser). Don’t worry — send your name on WhatsApp and your ${RN[1]} will be sent to you there.</p>
      <a class="jtx-btn g" href="${waLink("Hello, I have paid for the ${RN[1]} (₹${RN[2]}, English). Please send my report.")}" target="_blank" rel="noopener">Message on WhatsApp</a>`));
  }

  function fail(msg) {
    overlay(EN ? `<h2>The report could not be made automatically</h2><p>${esc(msg)}</p><p>Your payment is safe. Send us a message on WhatsApp — the report will be sent to you there.</p>
      <a class="jtx-btn g" href="${waLink(`Hello, I have paid for the ${RN[1]} in English (order ${order.o || ""}, name ${order.n || ""}). It was not made automatically, please send it.`)}" target="_blank" rel="noopener">Message on WhatsApp</a>` : `<h2>कुंडली अपने-आप नहीं बन सकी</h2><p>${esc(msg)}</p><p>आपका भुगतान सुरक्षित है। WhatsApp पर संदेश भेजें — कुंडली वहीं भेज दी जाएगी।</p>
      <a class="jtx-btn g" href="${waLink(`नमस्ते, मैंने ${RN[0]} का भुगतान किया है (ऑर्डर ${order.o || ""}, नाम ${order.n || ""})। कुंडली अपने-आप नहीं बनी, कृपया भेजें।`)}" target="_blank" rel="noopener">WhatsApp पर संदेश भेजें</a>`);
  }

  function fill() {
    const set = (id, v) => { const el = document.getElementById(id); if (el && v != null && v !== "") el.value = v; };
    set("userName", order.n); set("userDob", order.d); set("birthTime", order.t); set("userGender", order.g);
    set("reportLang", EN ? "en" : "hi");
    const pl = document.getElementById("birthPlace");
    if (pl && order.p) { pl.value = order.p; if (order.lat) { pl.dataset.lat = order.lat; pl.dataset.lng = order.lng; } }
    const acc = document.getElementById("timeAccuracy"); if (acc) { acc.disabled = false; acc.value = "exact"; }
    if (typeof window.switchWorkspaceMode === "function") window.switchWorkspaceMode("instant");
    if (typeof window.handleDossierSubmit !== "function") throw new Error(T("पेज पूरा लोड नहीं हुआ।", "The page did not load fully."));
    window.handleDossierSubmit(null);
  }

  // ---------- gift cover (first page of the gift kundali) ----------
  function giftCover(html) {
    const g = order.gift || {}; if (PROD !== "gift") return html;
    const c = `<section style="width:210mm;height:296mm;margin:0 auto;box-sizing:border-box;padding:22mm 20mm;page-break-after:always;break-after:page;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;background:#FFFBF2;border:4mm double #B8892B;color:#4A1010;font-family:Mukta,sans-serif;-webkit-print-color-adjust:exact;print-color-adjust:exact"><div style="font-size:48px;line-height:1.3;font-family:'Tiro Devanagari Hindi',serif;color:#B8892B">${T("॥ श्री गणेशाय नमः ॥", "॥ Shri Ganeshaya Namah ॥")}</div><div style="margin-top:22px;font-size:24px">${esc(g.occ || T("शुभकामनाओं सहित", "With best wishes"))}</div><div style="margin-top:26px;font-size:20px;color:#6B5444">${T("यह जन्म कुंडली सप्रेम भेंट", "This birth chart is a gift, with love, for")}</div><div style="font-size:46px;font-weight:800;color:#7A1F1F;line-height:1.35">${esc(order.n)}</div><div style="font-size:20px;color:#6B5444">${T("को", "&nbsp;")}</div>${g.msg ? `<div style="margin:30px 0;max-width:140mm;font-size:22px;line-height:1.7;padding:16px 22px;border-top:1px solid #C9A227;border-bottom:1px solid #C9A227">${esc(g.msg)}</div>` : ""}<div style="margin-top:20px;font-size:20px;color:#6B5444">${T("सप्रेम", "With love from")}</div><div style="font-size:30px;font-weight:700;color:#7A1F1F">${esc(g.from || "")}</div><div style="margin-top:34px;font-size:15px;color:#8A7A6A">${T("ज्योतिष तर्क", "Jyotish Tark")} · jyotishtark.in</div></section>`;
    return html.replace(/(<body[^>]*>)/, (m) => m + c);
  }
  // the gift also carries the 2027 Varshphal; its script is loaded only here
  const vpx = (h) => (window.JTVarsh ? window.JTVarsh.now(h, { dob: order.d, time: order.t, lat: order.lat, lng: order.lng, place: order.p, g: order.g }, "vp") : h);
  function giftVarshphal(btn) {
    btn.disabled = true; btn.textContent = T("बन रहा है…", "Making it…");
    const load = (src, ok) => { const x = document.createElement("script"); x.src = src; x.onload = ok; x.onerror = () => { btn.disabled = false; btn.textContent = T("दोबारा दबाएँ", "Tap again"); }; document.head.appendChild(x); };
    const go = () => { try { const h = vpx(window.JTVarshphal.build({ name: order.n, dob: order.d, time: order.t, lat: +order.lat, lng: +order.lng, place: order.p, oid: order.o })); btn.disabled = false; btn.textContent = T("वर्षफल 2027 PDF", "Varshphal 2027 PDF"); const u = URL.createObjectURL(new Blob([h], { type: "text/html" })), w = window.open(u, "_blank"); if (w) w.addEventListener("load", () => setTimeout(() => { try { w.focus(); w.print(); } catch (e) { /* */ } }, 900)); else location.href = u; } catch (e) { btn.disabled = false; btn.textContent = T("WhatsApp करें", "Message us on WhatsApp"); } };
    if (window.JTVarshphal && window.JTKP) go(); else load("kp-engine.js?v=4", () => load(EN ? "varshphal-report-en.js?v=10" : "varshphal-report.js?v=10", go));
  }
  // ₹99 report open → the full report for ₹200 more, with the birth details already known
  function upgradeBar(v) {
    if (FULL || !window.JTCheckout || !window.JTCheckout.enabled()) return;
    const b = document.createElement("div"); b.id = "jtxUp"; b.style.cssText = "display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:center;padding:8px 12px;background:#FFF6E6;color:#2B1810;font:600 15px/1.4 Mukta,system-ui,sans-serif;border-bottom:1px solid #E5C98A";
    b.innerHTML = `<span style="flex:1 1 230px">${T("बाकी विषय भी देखने हैं? सभी 17 अध्याय — ₹299 की जगह सिर्फ़ <b>₹200 और</b>।", "Want the other topics too? All 17 chapters — just <b>₹200 more</b> instead of ₹299.")}</span><button type="button" class="jtx-btn" style="min-height:44px">${T("₹200 में पूरी कुंडली", "Full report for ₹200")}</button><button type="button" aria-label="${T("हटाएँ", "Dismiss")}" style="min-width:44px;min-height:44px;border:0;background:transparent;font-size:20px;color:#7A1F1F;cursor:pointer">×</button>`;
    v.insertBefore(b, v.querySelector("iframe"));
    const bt = b.querySelectorAll("button");
    bt[1].addEventListener("click", () => b.remove());
    bt[0].addEventListener("click", () => { try { if (window.gtag) window.gtag("event", "upgrade_click", { from: PROD }); } catch (e) { /* */ }
      window.JTCheckout.pay("upgrade", { name: order.n, dob: order.d, time: order.t, place: order.p, lat: order.lat, lng: order.lng, gender: order.g, marital: order.m, lang: EN ? "en" : "hi", extra: { from: PROD, order: order.o || "" } }, { title: T("सम्पूर्ण कुंडली — ₹200 और", "Full Kundali Report — ₹200 more"), lang: EN ? "en" : "hi" }); });
  }

  function printHtml(html, frame) {
    // A separate tab prints most reliably on phones; fall back to the on-page frame.
    let w = null;
    try { w = window.open(URL.createObjectURL(new Blob([html], { type: "text/html" })), "_blank"); } catch (e) { w = null; }
    if (w) { w.addEventListener("load", () => setTimeout(() => { try { w.focus(); w.print(); } catch (e) { /* ignore */ } }, 600)); return; }
    const fw = frame.contentWindow;
    const go = () => { fw.focus(); fw.print(); };
    if (fw.document.fonts && fw.document.fonts.ready) fw.document.fonts.ready.then(go); else go();
  }

  let shown = false;
  // the favourable periods, counted from the Moon (jt-varsh.js), are worked out before the report; without them (no internet, 9 seconds) it opens as before
  const ME = () => ({ dob: order.d, time: order.t, lat: order.lat, lng: order.lng, place: order.p, g: order.g });
  function periods() {
    const made = new Promise((ok, no) => { if (window.JTVarsh) return ok(); const x = document.createElement("script"); x.src = "jt-varsh.js?v=5"; x.onload = ok; x.onerror = no; document.head.appendChild(x); }).then(() => window.JTVarsh.ready()).then(() => window.JTVarsh.windows(ME()));
    return Promise.race([made, new Promise((ok) => setTimeout(ok, 9000))]).catch(() => null);
  }
  let making = false;
  function show() { if (shown || making) return; making = true; periods().then(build); }
  function build() {
    if (shown) return;
    let html;
    try { html = window.JTSampurnaReport.build({ orderId: order.o || "", gender: order.g === "female" ? "female" : "male", status: order.m || "single", focus: FOCUS }); html = giftCover(html); }
    catch (e) { fail(e.message || String(e)); return; }
    shown = true;
    open(window.JTVarsh ? window.JTVarsh.now(html, ME(), FOCUS || "sampurna") : html);
  }
  function open(html) {
    const ov = document.getElementById("jtxOv"); if (ov) ov.remove();
    const v = document.createElement("div");
    v.className = "jtx-view";
    v.innerHTML = EN ? `<div class="jtx-top"><b>Your ${RN[1]} is ready 🙏<small>Tap "Download PDF", then choose "Save as PDF" in the print window.</small></b>
      <button type="button" class="jtx-btn g" id="jtxPdf">Download PDF</button>
      <a class="jtx-btn l" href="${waLink(`Hello, my ${RN[1]} is ready (order ${order.o || ""}, name ${order.n || ""}). I have a question.`)}" target="_blank" rel="noopener">WhatsApp help</a>
      <button type="button" class="jtx-btn l" id="jtxClose">Close</button></div>
      <iframe title="${RN[1]}"></iframe>` : `<div class="jtx-top"><b>आपकी ${RN[0]} तैयार है 🙏<small>"PDF डाउनलोड करें" दबाएँ, फिर प्रिंट विंडो में "Save as PDF" चुनें।</small></b>
      <button type="button" class="jtx-btn g" id="jtxPdf">PDF डाउनलोड करें</button>
      <a class="jtx-btn l" href="${waLink(`नमस्ते, मेरी ${RN[0]} बन गई है (ऑर्डर ${order.o || ""}, नाम ${order.n || ""})। मुझे एक प्रश्न पूछना है।`)}" target="_blank" rel="noopener">WhatsApp सहायता</a>
      <button type="button" class="jtx-btn l" id="jtxClose">बंद करें</button></div>
      <iframe title="${RN[0]}"></iframe>`;
    document.body.appendChild(v);
    const fr = v.querySelector("iframe");
    upgradeBar(v);
    if (PROD === "gift") { const gb = document.createElement("button"); gb.type = "button"; gb.className = "jtx-btn g"; gb.id = "jtxVp"; gb.textContent = T("वर्षफल 2027 PDF", "Varshphal 2027 PDF"); gb.addEventListener("click", () => giftVarshphal(gb)); v.querySelector("#jtxPdf").after(gb); }
    fr.addEventListener("load", () => {
      // fit the A4 pages to a phone screen (screen only; printing keeps full size)
      try { const w = fr.clientWidth; if (w < 820) { const s = fr.contentDocument.createElement("style"); s.textContent = `@media screen{html{zoom:${(w / 820).toFixed(3)}}}`; fr.contentDocument.head.appendChild(s); } } catch (e) { /* ignore */ }
    });
    fr.srcdoc = html;
    v.querySelector("#jtxPdf").addEventListener("click", () => {
      printHtml(html, fr);
      try { if (window.gtag) window.gtag("event", "sampurna_pdf", { order: order.o || "" }); } catch (e) { /* ignore */ }
    });
    v.querySelector("#jtxClose").addEventListener("click", () => { v.remove(); document.documentElement.classList.remove("jtx-on"); });
    if (window.JTRef && order.promo !== 100 && PROD === "sampurna") window.JTRef.after("sampurna", EN ? "en" : "hi");
    try {
      if (!order.delivered) {
        order.delivered = Date.now(); localStorage.setItem(KEY, JSON.stringify(order));
        if (window.gtag) window.gtag("event", "purchase", { transaction_id: order.o || "", value: order.promo === 100 ? 0 : RN[2], currency: "INR", items: [{ item_name: RN[1] }] });
      }
    } catch (e) { /* ignore */ }
  }

  function start() {
    if (window.JTCheckout && window.JTCheckout.enabled() && !window.__spVerified) {
      window.JTCheckout.confirm(PROD, (so, oid) => {
        order = { o: oid, n: so.name, g: so.gender, m: so.status || "single", d: so.dob, t: so.time, p: so.place, lat: String(so.lat), lng: String(so.lng), ts: Date.now(), promo: Number(so.amount) === 0 ? 100 : 0, gift: (so.extra && so.extra.gift) || null };
        try { localStorage.setItem(KEY, JSON.stringify(order)); } catch (e) { /* ignore */ }
        window.__spVerified = true; start();
      }, EN ? "en" : "hi");
      return;
    }
    css();
    if (!order || !order.n || !order.d || !order.t || !order.lat) { noOrder(); return; }
    overlay(EN ? `<div class="jtx-spin" aria-hidden="true"></div><h2>Your ${RN[1]} is being made…</h2><p>Thank you for your payment, ${esc(order.n)}. Please don’t close this page — it takes a few seconds.</p>` : `<div class="jtx-spin" aria-hidden="true"></div><h2>आपकी ${RN[0]} बन रही है…</h2><p>भुगतान के लिए धन्यवाद, ${esc(order.n)} जी। कृपया यह पेज बंद न करें — इसमें कुछ सेकंड लगते हैं।</p>`);
    document.addEventListener("jt:dossier-ready", () => setTimeout(show, 400));
    try { fill(); } catch (e) { fail(e.message || String(e)); return; }
    setTimeout(() => { if (!shown && window.__jyotishLastCtx) show(); }, 9000);
    setTimeout(() => { if (!shown) fail(T("कुंडली बनने में बहुत समय लग रहा है।", "The report is taking too long to make.")); }, 30000);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => setTimeout(start, 80));
  else setTimeout(start, 80);
})();
