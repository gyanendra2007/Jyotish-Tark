/* Jyotish Tark — shared pieces for the newer products (family varshphal, mera mahina, baby name, personal muhurat, shop calendar):
   form fields, payment, delivery after payment, report viewer with PDF button, print styles.
   A page has <div id="ps"></div> and one jt-p-*.js file that uses window.JTStore. */
window.JTStore = (function () {
  "use strict";
  const WA = "919236491389", C = window.JTCalc, $ = (s, r) => (r || document).querySelector(s);
  const esc = C.esc, ga = (n, p) => { try { if (window.gtag) window.gtag("event", n, p || {}); } catch (e) { /* */ } };
  const ls = { get(k) { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } } };
  const wa = (t) => "https://wa.me/" + WA + "?text=" + encodeURIComponent(t);
  C.css();
  if (!$("#pst-css")) {
    const s = document.createElement("style"); s.id = "pst-css"; s.textContent = `
    .pst .jc-card{margin:14px 0}.pst textarea{font:inherit;font-weight:400;border:1.5px solid #D9C6A0;border-radius:10px;padding:.6rem .75rem;margin-top:.25rem;background:#fff;color:#2B1810;min-height:84px;width:100%}
    .pst fieldset{border:1px solid #E8DCC4;border-radius:14px;padding:12px 14px 14px;margin:0 0 14px;min-width:0}.pst legend{font-weight:700;color:#7A1F1F;padding:0 6px}
    .pst-row{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-top:14px}.pst .jc-btn{border:0}.pst .jc-btn.l{border:1.5px solid #7A1F1F}
    .pst-v{position:fixed;inset:0;z-index:2147483000;background:#3B2A20;display:flex;flex-direction:column}
    .pst-t{display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding:10px 12px;background:#7A1F1F;color:#fff;font-family:Mukta,system-ui,sans-serif}.pst-t>b{flex:1 1 220px;font-size:16px;line-height:1.35}.pst-t small{display:block;font-weight:400;font-size:13px;color:#F3E9D6}
    .pst-b{display:inline-flex;align-items:center;justify-content:center;min-height:46px;padding:8px 16px;border:0;border-radius:10px;background:#15803D;color:#fff!important;font:inherit;font-size:16px;font-weight:700;cursor:pointer;text-decoration:none}.pst-b.l{background:#fff;color:#7A1F1F!important}
    .pst-tabs{display:flex;gap:6px;overflow-x:auto;padding:8px 12px;background:#5A1414}.pst-tabs button{flex:0 0 auto;min-height:44px;padding:6px 14px;border:1px solid #C9A227;border-radius:999px;background:transparent;color:#FBF0D8;font:600 15px Mukta,system-ui,sans-serif;cursor:pointer}.pst-tabs button[aria-pressed=true]{background:#F1D99A;color:#4A1010}
    .pst-v iframe{flex:1;width:100%;border:0;background:#EDE6D9}html.pst-on .whatsapp-float,html.pst-on .jt-bot,html.pst-on .jt-ad{display:none!important}
    .pst-ov{position:fixed;inset:0;z-index:2147482990;background:rgba(20,10,5,.78);display:flex;align-items:center;justify-content:center;padding:16px}.pst-ov>div{background:#FBF6EC;border:3px double #B8892B;border-radius:16px;padding:22px;max-width:440px;text-align:center;color:#2B1810;font:16px/1.6 Mukta,system-ui,sans-serif}`;
    document.head.appendChild(s);
  }

  // ---------- print document ----------
  const CSS = `@page{size:A4;margin:13mm 12mm}*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}body{margin:0;background:#EDE6D9;font-family:Mukta,'Noto Sans Devanagari',system-ui,sans-serif;color:#2B1810;font-size:14.5px;line-height:1.6}
.pg{width:210mm;min-height:297mm;margin:0 auto 10px;background:#FFFDF8;padding:16mm 15mm;page-break-after:always;position:relative}.pg:last-child{page-break-after:auto}
@media print{body{background:#fff}.pg{margin:0;width:auto;min-height:0;padding:0}.cov{min-height:266mm!important;padding:16mm!important}}
h1,h2,h3{font-family:'Tiro Devanagari Hindi',serif;font-weight:400;color:#7A1F1F;margin:0 0 8px}h2{font-size:24px;border-bottom:2px solid #C9A227;padding-bottom:6px;margin-bottom:12px}h3{font-size:18px;margin-top:14px;break-after:avoid}
.cov{display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;background:radial-gradient(circle at 50% 30%,#8F2A2A,#4A1010);color:#FBF0D8;border:3px solid #C9A227}
.cov .om{font-size:54px;color:#F1D99A;font-family:'Tiro Devanagari Hindi',serif}.cov h1{color:#fff;font-size:42px;margin:10px 0 4px;line-height:1.25}.cov .big{font-size:64px;font-weight:800;color:#F1D99A;line-height:1.15}.cov .nm{font-size:28px;margin-top:20px;color:#fff}.cov .meta{margin-top:8px;font-size:16px;color:#F6DDB8}.cov .ft{margin-top:44px;font-size:15px;color:#F1D99A}
table{width:100%;border-collapse:collapse;margin:6px 0 10px}td,th{border:1px solid #E8DCC4;padding:6px 8px;text-align:left;vertical-align:top}th{background:#FBF0DC}tr{break-inside:avoid}
.box{border:1px solid #E8DCC4;border-radius:10px;padding:10px 12px;margin:8px 0;background:#fff;break-inside:avoid}.ok{background:#EDF8EF;border-color:#A9D5B2}.wn{background:#FFF4E5;border-color:#F0CB92}.sm{font-size:12.5px;color:#6B5444}ul{margin:4px 0 8px;padding-left:20px}.g{color:#14532D;font-weight:700}.r{color:#9A3412;font-weight:700}`;
  const styled = (h) => (window.JTDesign ? window.JTDesign.apply(h, "ivory", "P") : h);
  const doc = (title, pages, css) => styled(`<!DOCTYPE html><html lang="hi"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title><link href="https://fonts.googleapis.com/css2?family=Mukta:wght@400;600;700;800&family=Tiro+Devanagari+Hindi&display=swap" rel="stylesheet"><style>${CSS}${css || ""}</style></head><body>${pages.join("")}</body></html>`);
  const cover = (h1, big, nm, meta) => `<div class="pg cov"><div class="om">ॐ</div><div style="letter-spacing:3px;font-size:15px;color:#F1D99A">॥ ज्योतिष तर्क ॥</div><h1>${h1}</h1>${big ? `<div class="big">${big}</div>` : ""}<div class="nm">${esc(nm)}</div>${(meta || []).map((m) => `<div class="meta">${esc(m)}</div>`).join("")}<div class="ft">ज्योतिषी ज्ञानेंद्र सिंह तोमर · Jyotish Tark, लखनऊ · jyotishtark.in</div></div>`;
  const note = (oid) => `<p class="sm" style="margin-top:14px">यह रिपोर्ट वैदिक ज्योतिष के पारंपरिक नियमों और गणना (लाहिड़ी अयनांश) पर आधारित मार्गदर्शन है, कोई गारंटी नहीं। स्वास्थ्य, क़ानूनी या वित्तीय निर्णय के लिए विशेषज्ञ की सलाह लें। रिपोर्ट बनी: ${C.dmy(new Date())}${oid ? " · ऑर्डर: " + esc(oid) : ""} · WhatsApp +91 92364 91389</p>`;
  const page = (h2, body) => `<div class="pg"><h2>${h2}</h2>${body}</div>`;

  function printHtml(html, fr) {
    let w = null; try { w = window.open(URL.createObjectURL(new Blob([html], { type: "text/html" })), "_blank"); } catch (e) { w = null; }
    if (w) w.addEventListener("load", () => setTimeout(() => { try { w.focus(); w.print(); } catch (e) { /* */ } }, 900)); else { fr.contentWindow.focus(); fr.contentWindow.print(); }
  }
  /* show(title, docs, opts): docs = [{label, html}] ; html may be a function. opts: {oid, w (page width px), extra: html buttons, onOpen(viewer)} */
  function show(title, docs, opts) {
    opts = opts || {}; const old = $(".pst-v"); if (old) old.remove();
    document.documentElement.classList.add("pst-on");
    const v = document.createElement("div"); v.className = "pst-v";
    v.innerHTML = `<div class="pst-t"><b>${esc(title)}<small>${opts.sub || "“PDF डाउनलोड करें” दबाएँ, फिर प्रिंट विंडो में “Save as PDF” चुनें।"}</small></b>${opts.nopdf ? "" : `<button type="button" class="pst-b" data-pdf>PDF डाउनलोड करें</button>`}${opts.extra || ""}<a class="pst-b l" target="_blank" rel="noopener" href="${wa(`नमस्ते, ${title} के बारे में प्रश्न है${opts.oid ? " (ऑर्डर " + opts.oid + ")" : ""}।`)}">WhatsApp सहायता</a><button type="button" class="pst-b l" data-x>बंद करें</button></div>${docs.length > 1 ? `<div class="pst-tabs" role="group" aria-label="चुनें">${docs.map((d, i) => `<button type="button" data-i="${i}">${esc(d.label)}</button>`).join("")}</div>` : ""}<iframe title="${esc(title)}"></iframe>`;
    document.body.appendChild(v);
    const fr = v.querySelector("iframe"), W = opts.w || 820; let cur = 0; const H = [];
    fr.addEventListener("load", () => { try { const w = fr.clientWidth; if (w < W) { const s = fr.contentDocument.createElement("style"); s.textContent = `@media screen{html{zoom:${(w / W).toFixed(3)}}}`; fr.contentDocument.head.appendChild(s); } } catch (e) { /* */ } });
    const open = (i) => { cur = i; if (H[i] == null) H[i] = typeof docs[i].html === "function" ? docs[i].html() : docs[i].html; fr.srcdoc = H[i]; v.querySelectorAll("[data-i]").forEach((b) => b.setAttribute("aria-pressed", String(+b.dataset.i === i))); };
    v.querySelectorAll("[data-i]").forEach((b) => b.addEventListener("click", () => open(+b.dataset.i)));
    const pb = v.querySelector("[data-pdf]"); if (pb) pb.addEventListener("click", () => { printHtml(H[cur], fr); ga("store_pdf", { t: title }); });
    v.querySelector("[data-x]").addEventListener("click", () => { v.remove(); document.documentElement.classList.remove("pst-on"); });
    open(0); if (opts.onOpen) opts.onOpen(v);
    return v;
  }
  function busy(msg) { let o = $(".pst-ov"); if (msg == null) { if (o) o.remove(); return; } if (!o) { o = document.createElement("div"); o.className = "pst-ov"; o.setAttribute("role", "status"); document.body.appendChild(o); } o.innerHTML = `<div>${msg}</div>`; }
  // run a builder after the calculation scripts are ready; on failure tell the buyer plainly
  function make(fn, oid) {
    busy("<b>रिपोर्ट बन रही है…</b><br>कुछ सेकंड रुकें।");
    const bad = () => busy(`<b>रिपोर्ट अपने-आप नहीं बन सकी</b><br>${oid ? "आपका भुगतान सुरक्षित है। " : ""}कृपया WhatsApp करें, हम भेज देंगे।<br><br><a class="pst-b" target="_blank" rel="noopener" href="${wa(`नमस्ते, मेरी रिपोर्ट नहीं खुली। पेज: ${location.pathname}${oid ? "\nऑर्डर: " + oid : ""}`)}">WhatsApp</a> <button type="button" class="pst-b l" onclick="this.closest('.pst-ov').remove()">बंद करें</button>`);
    C.ready(() => setTimeout(() => { try { fn(); busy(null); } catch (e) { console.error(e); bad(); } }, 60), bad);
  }
  const co = () => (window.JTCheckout && window.JTCheckout.enabled() ? window.JTCheckout : null);
  /* buy(product, person, extra, {title, waNote, free()}) — person: {name,dob,time,place,lat,lng,gender} */
  function buy(product, o, extra, opts) {
    ls.set("jt-st-" + product, { o, extra, t: Date.now() }); ga(product + "_pay_click");
    if (!co()) { location.href = wa(`नमस्ते, मुझे ${opts.title} चाहिए।`); return; }
    co().pay(product, { name: o.name, dob: o.dob || "", time: o.time || "", place: o.place || "", lat: o.lat, lng: o.lng, gender: o.gender || "", marital: "", lang: "hi", extra }, { title: opts.title, lang: "hi", waNote: opts.waNote || "", note: opts.note || "", onFree: opts.free });
  }
  /* deliver([products], cb(person, extra, orderId, product, order)) — after payment */
  function deliver(products, cb) {
    const q = new URLSearchParams(location.search), p = q.get("jtpaid"); if (products.indexOf(p) < 0 || !co()) return false;
    co().confirm(p, (so, oid) => {
      const s = ls.get("jt-st-" + p) || {}, ex = so.extra && Object.keys(so.extra).length ? so.extra : s.extra || {}, b = s.o || {};
      cb({ name: so.name || b.name, dob: so.dob || b.dob, time: so.time || b.time, place: so.place || b.place, lat: Number(so.lat || b.lat), lng: Number(so.lng || b.lng), gender: so.gender || b.gender }, ex, oid, p, so);
    }, "hi");
    return true;
  }
  const people = (p) => { const m = C.moonInfo(p.P); return { nak: m.nak, sign: m.sign, lagna: p.c.cusps[1].sign, m }; };
  // the order number holds the order time: JT<PRODUCT>yyMMddHHmmss<4>
  function orderDate(oid) { const m = String(oid || "").match(/^JT[A-Z]+?(\d{2})(\d{2})(\d{2})\d{6}/); return m ? { y: 2000 + +m[1], m: +m[2], d: +m[3] } : null; }
  const err = (el, miss) => { if (!miss.length) { el.hidden = true; return false; } el.textContent = "कृपया भरें: " + miss.join(", ") + "।"; el.hidden = false; el.scrollIntoView({ block: "center", behavior: "smooth" }); return true; };
  return { C, $, esc, ga, ls, wa, doc, cover, page, note, show, busy, make, buy, deliver, people, orderDate, err };
})();
