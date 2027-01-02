/* Jyotish Tark — pages for the paid Vivah Milan report (₹399, couple) and the Love Life report (₹299).
   Form + place search, free preview, payment through JTCheckout, delivery after payment (?jtpaid=vivah|prem). */
(function () {
  "use strict";
  const WA = "919236491389";
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const wa = (t) => "https://wa.me/" + WA + "?text=" + encodeURIComponent(t);
  const ga = (n, p) => { try { if (window.gtag) window.gtag("event", n, p || {}); } catch (e) { /* ignore */ } };
  const CO = () => (window.JTCheckout && window.JTCheckout.enabled() ? window.JTCheckout : null);
  const PEN = document.documentElement.lang === "en", T = (h, e) => (PEN ? e : h);
  const FORM = () => $("rpForm");
  const PROD = () => (FORM() && FORM().dataset.product) || "prem";
  const PAIR = () => PROD() === "vivah" || PROD() === "milan";   // two-person reports
  const KEY = () => "jt-" + PROD() + "-order";
  const NAME = { vivah: ["विवाह मिलान रिपोर्ट", "Marriage Match Report"], milan: ["कुंडली मिलान पत्र", "Kundali Milan Patra"], prem: ["प्रेम जीवन रिपोर्ट", "Love Life Report"] };
  const PRICE = { vivah: 399, milan: 49, prem: 299 };

  const CSS = `
  .jtx-ov{position:fixed;inset:0;z-index:300;background:rgba(20,10,5,.78);display:flex;align-items:center;justify-content:center;padding:16px;font-family:'Mukta',system-ui,sans-serif}
  .jtx-card{width:100%;max-width:460px;background:#FBF6EC;border:1px solid #E8DCC4;border-radius:8px;padding:22px;color:#2B1810;text-align:center}
  .jtx-card h2{margin:0 0 8px;font-size:23px;color:#7A1F1F;line-height:1.3}.jtx-card p{margin:0 0 12px;font-size:16px;color:#4A3628;line-height:1.6}
  .jtx-spin{width:42px;height:42px;margin:6px auto 14px;border:4px solid #E9D9B4;border-top-color:#7A1F1F;border-radius:50%;animation:jtxs 1s linear infinite}
  @keyframes jtxs{to{transform:rotate(360deg)}}@media (prefers-reduced-motion:reduce){.jtx-spin{animation:none}}
  .jtx-btn{display:inline-flex;align-items:center;justify-content:center;min-height:48px;padding:10px 18px;border:0;border-radius:8px;background:#7A1F1F;color:#FFFFFF;font:inherit;font-size:16px;font-weight:700;cursor:pointer;text-decoration:none}
  .jtx-btn.g{background:#15803D}.jtx-btn.y{background:#B8892B;color:#2B1810}.jtx-btn.l{background:#FFFFFF;color:#7A1F1F;border:1.5px solid #7A1F1F}.jtx-btn:focus-visible{outline:3px solid #B8892B;outline-offset:2px}
  .jtx-view{position:fixed;inset:0;z-index:310;background:#3B2A20;display:flex;flex-direction:column}
  .jtx-top{display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding:10px 12px;background:#7A1F1F;color:#FFFFFF;font-family:'Mukta',system-ui,sans-serif}
  .jtx-top b{flex:1 1 220px;font-size:16px;line-height:1.35}.jtx-top small{display:block;font-weight:400;font-size:13px;color:#F3E9D6}
  .jtx-view iframe{flex:1;width:100%;border:0;background:#EDE6D9}
  html.jtx-on .jt-bot,html.jtx-on .jt-ad,html.jtx-on .whatsapp-float{display:none!important}`;
  let cssDone = false;
  function css() { if (cssDone) return; cssDone = true; const s = document.createElement("style"); s.textContent = CSS; document.head.appendChild(s); }
  function overlay(html) {
    css(); document.documentElement.classList.add("jtx-on");
    let ov = $("jtxOv");
    if (!ov) { ov = document.createElement("div"); ov.id = "jtxOv"; ov.className = "jtx-ov"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true"); document.body.appendChild(ov); }
    ov.innerHTML = `<div class="jtx-card" aria-live="polite">${html}</div>`;
  }
  function closeOverlay() { const ov = $("jtxOv"); if (ov) ov.remove(); document.documentElement.classList.remove("jtx-on"); }

  function printHtml(html, frame) {
    let w = null;
    try { w = window.open(URL.createObjectURL(new Blob([html], { type: "text/html" })), "_blank"); } catch (e) { w = null; }
    if (w) { w.addEventListener("load", () => setTimeout(() => { try { w.focus(); w.print(); } catch (e) { /* ignore */ } }, 700)); return; }
    const fw = frame.contentWindow; fw.focus(); fw.print();
  }

  function viewer(html, o, paid) {
    css(); closeOverlay(); document.documentElement.classList.add("jtx-on");
    const en = o.lang === "en", L = (h, e) => (en ? e : h), nm = NAME[PROD()][en ? 1 : 0], who = PAIR() ? `${o.boy.name} & ${o.girl.name}` : o.name;
    const v = document.createElement("div");
    v.className = "jtx-view";
    v.innerHTML = `<div class="jtx-top"><b>${paid ? L(`${PROD() === "milan" ? "आपका" : "आपकी"} ${nm} तैयार है`, `Your ${nm} is ready`) : L(`${nm} — नमूना`, `${nm} — preview`)}<small>${esc(who)}${paid ? L(" · PDF डाउनलोड करके रख लें", " · download the PDF and keep it") : ""}</small></b>
      ${paid ? `<button type="button" class="jtx-btn g" id="jtxPdf">${L("PDF डाउनलोड करें", "Download PDF")}</button>` : `<button type="button" class="jtx-btn y" id="jtxBuy">${L(`पूरी रिपोर्ट ₹${PRICE[PROD()]}`, `Full report ₹${PRICE[PROD()]}`)}</button>`}
      <a class="jtx-btn l" href="${wa(L(`नमस्ते, ${nm} के बारे में प्रश्न है (नाम ${who}).`, `Hello, I have a question about the ${nm} (name ${who}).`))}" target="_blank" rel="noopener">WhatsApp</a>
      <button type="button" class="jtx-btn l" id="jtxClose">${L("बंद करें", "Close")}</button></div><iframe title="${esc(nm)}"></iframe>`;
    document.body.appendChild(v);
    const fr = v.querySelector("iframe");
    fr.addEventListener("load", () => { try { const w = fr.clientWidth; if (w < 820) { const s = fr.contentDocument.createElement("style"); s.textContent = `@media screen{html{zoom:${(w / 820).toFixed(3)}}}`; fr.contentDocument.head.appendChild(s); } } catch (e) { /* ignore */ } });
    fr.srcdoc = html;
    const close = () => { v.remove(); document.documentElement.classList.remove("jtx-on"); };
    if (paid) v.querySelector("#jtxPdf").addEventListener("click", () => { printHtml(html, fr); ga(PROD() + "_paid_pdf"); });
    else v.querySelector("#jtxBuy").addEventListener("click", () => { close(); startPay(); });
    v.querySelector("#jtxClose").addEventListener("click", close);
    (v.querySelector("#jtxPdf") || v.querySelector("#jtxBuy")).focus();
  }

  function ready(cb, fail) {
    let n = 0;
    const ok = () => window.JTKP && window.JTKPX && window.KPT && window.JTKPReport && window.BirthChartCalculator && typeof Astronomy !== "undefined" && (PROD() !== "vivah" || (window.JTCalc && window.JTVivahReport));
    (function w() { if (ok()) cb(); else if (++n < 100) setTimeout(w, 150); else fail(); })();
  }

  // ---------- form ----------
  const P_FIELDS = (p) => ({ name: $(p + "Name"), dob: $(p + "Dob"), time: $(p + "Time"), place: $(p + "Place") });
  function person(p, label, miss) {
    const f = P_FIELDS(p);
    const o = { name: f.name.value.trim(), dob: f.dob.value, time: f.time.value, place: f.place.value.trim(), lat: parseFloat(f.place.dataset.lat), lng: parseFloat(f.place.dataset.lng) };
    const m = [];
    if (!o.name) m.push([T("नाम", "name"), f.name]);
    if (!o.dob) m.push([T("जन्मतिथि", "date of birth"), f.dob]);
    if (!o.time) m.push([T("जन्म समय", "time of birth"), f.time]);
    if (!o.place || isNaN(o.lat)) m.push([T("जन्म स्थान (सूची से चुनें)", "place of birth (pick from the list)"), f.place]);
    m.forEach((x) => miss.push([label ? `${label}: ${x[0]}` : x[0], x[1]]));
    return o;
  }
  function readForm(quiet) {
    const f = FORM(); if (!f) return null;
    const lang = (document.querySelector("input[name=rpLang]:checked") || {}).value || (PEN ? "en" : "hi"), miss = [];
    let o;
    if (PAIR()) {
      const boy = person("b", T("वर", "Groom"), miss), girl = person("g", T("वधू", "Bride"), miss);
      o = { boy, girl, lang };
    } else {
      o = Object.assign(person("p", "", miss), { gender: ($("pGender") || {}).value || "", status: ($("pStatus") || {}).value || "single", lang });
    }
    const err = $("rpErr");
    // pages with the new form (.kn-r rows): each mistake is shown under its own box
    const row = (el) => el && el.closest("[data-dmy],.kn-r");
    if (f.querySelector(".kn-r")) {
      if (quiet) return miss.length ? null : o;
      f.querySelectorAll(".kn-e").forEach((e) => { e.hidden = true; }); f.querySelectorAll("[aria-invalid]").forEach((e) => e.removeAttribute("aria-invalid"));
      let first = null;
      miss.forEach(([t, el]) => {
        const r = row(el), e = r && r.querySelector(".kn-e"); if (!e) return;
        let at = el; if (r.jt) at = r.jt.check(true) || r.querySelector("[data-d]"); else { e.textContent = el.id.endsWith("Place") ? T("शहर लिखकर सूची से चुनिए।", "Type the city and pick it from the list.") : el.id.endsWith("Time") ? T("जन्म समय भरिए।", "Fill in the time of birth.") : T("नाम लिखिए।", "Write the name."); e.hidden = false; el.setAttribute("aria-invalid", "true"); }
        first = first || at;
      });
      if (!first && !PAIR() && o.dob > adultLine()) { const r = $("pDob").closest("[data-dmy]"); r.jt.err(T("यह रिपोर्ट 18 साल या उससे बड़े लोगों के लिए है।", "This report is for people aged 18 or older.")); first = r.querySelector("[data-y]"); }
      if (first) { document.body.classList.remove("rp-done"); first.focus({ preventScroll: true }); (first.closest(".kn-r") || first).scrollIntoView({ block: "center" }); return null; }
      return o;
    }
    if (miss.length) {
      if (!quiet) { err.textContent = T("कृपया भरें: ", "Please fill in: ") + miss.map((x) => x[0]).join(", ") + T("।", "."); err.hidden = false; miss[0][1].focus(); }
      return null;
    }
    err.hidden = true;
    return o;
  }

  const adultLine = () => { const d = new Date(); d.setFullYear(d.getFullYear() - 18); return d.toISOString().slice(0, 10); };
  // the visitor's own details, kept together (jt-site.js fills them in the site's other forms, this browser only)
  function keepMe(o) { try { localStorage.setItem("jt_me", JSON.stringify({ name: o.name, dob: o.dob, time: o.time, place: o.place, lat: String(o.lat), lng: String(o.lng), gender: o.gender, status: o.status })); } catch (e) { /* private mode */ } }

  // ---------- free check on the love page (#rpFree): the first two parts of the love chapter, as rows on the page ----------
  // Nothing is calculated here: the text comes from the same preview the report builder makes.
  function freeLove(o) {
    const box = $("rpFree"), lang = PEN ? "en" : "hi";
    document.body.classList.add("rp-done");
    box.innerHTML = `<p>${T("गणना हो रही है…", "Calculating…")}</p>`;
    const bad = () => { box.innerHTML = `<p class="kn-e">${T("पेज पूरा लोड नहीं हुआ। इंटरनेट जाँचकर दोबारा खोलें।", "The page did not load fully. Check your connection and open it again.")}</p>`; };
    ready(() => setTimeout(() => {
      let d; try { d = new DOMParser().parseFromString(make(Object.assign({}, o, { lang }), false), "text/html"); } catch (e) { return bad(); }
      const ch = [...d.querySelectorAll(".ch")].pop(), dash = (h) => h.replace(" — ", ": ").replace(/ — /g, ", ");
      const ps = [...ch.children].filter((x) => x.tagName === "P" && !x.className).map((x) => `<p>${dash(x.innerHTML)}</p>`).join("");
      const rows = [...ch.querySelectorAll("table tbody tr")].map((r) => [...r.children].map((c) => c.textContent.trim())), yes = rows.filter((r) => r[1].startsWith("✓")).length;
      // plain words for the five checks (same order as the table in the report); the astrological basis stays under each
      const SAY = [T("प्रेम का भाव विवाह के भाव से जुड़ा है", "The house of love is linked to marriage"), T("विवाह का भाव प्रेम के भाव से जुड़ा है", "The house of marriage is linked to love"), T("दोनों भावों के स्वामियों का आपस में संबंध", "The lords of the two houses are connected"), T("शुक्र का प्रेम और विवाह, दोनों से संबंध", "Venus is tied to both love and marriage"), T("राहु पाँचवें या सातवें घर में", "Rahu is in the 5th or 7th house")];
      const sum = ch.querySelector(".sum"); if (!sum || !rows.length) return bad();
      sum.querySelector("b").remove();
      const line = dash(sum.innerHTML.replace(/\s*\([^()]*\)\s*$/, "")).trim();
      box.innerHTML = `<div class="kn"><div class="kn-top"><h2 tabindex="-1">${esc(o.name)}${T(" जी, लव मैरिज के योग", ", your love marriage check")}</h2><button type="button" class="kn-lk" data-edit>${T("विवरण बदलें", "Change details")}</button></div>
        <div class="gm-sc"><div><strong>${yes}<small> / ${rows.length}</small></strong><b>${T("योग मिले", "indications found")}</b></div><p class="gm-one">${line}</p></div>
        <ul class="gm-k">${rows.map((r, i) => `<li><span>${rows.length === SAY.length ? SAY[i] : r[0]}<small>${[T("5वें कस्प का उप-स्वामी ", "5th cusp sub-lord "), T("7वें कस्प का उप-स्वामी ", "7th cusp sub-lord ")][i] || ""}${r[2].replace(" →", T(" के भाव", ": houses"))}</small></span><span class="${r[1].startsWith("✓") ? "f" : "n"}">${r[1].startsWith("✓") ? T("है", "Yes") : T("नहीं", "No")}</span></li>`).join("")}</ul>
        <p class="rp-sm">${T("यह रुझान है, फ़ैसला नहीं। कम योग का मतलब यह नहीं कि लव मैरिज नहीं हो सकती।", "This is a leaning, not a verdict. Fewer indications do not mean a love marriage cannot happen.")}</p>
        <div class="kn-s pr-how"><h2>${T("आप प्रेम कैसे करते हैं", "How you love")}</h2>${ps}</div>
        <div class="kn-s"><h2>${T("इसके आगे क्या जानना है", "What comes next")}</h2><p>${T("पूरी रिपोर्ट में अगले 6 साल के अनुकूल समय, किस राशि से मेल, जीवनसाथी का स्वरूप, विवाह का समय और मंगल दोष है।", "The full report adds the favourable periods of the next 6 years, which Moon signs match you, the nature of your partner, the timing of marriage and Mangal dosha.")}</p>
          <div class="gm-go"><button type="button" class="kn-btn" data-buy>${T("पूरी रिपोर्ट लें, ₹299", "Get the full report, ₹299")}</button><p class="gm-lks"><a class="rp-lk" href="#rp-paid">${T("पहले असली पेज देखें", "See real pages first")}</a></p></div></div>
        <div class="kn-q"><button type="button" data-ask>${T("मेरे प्रेम जीवन में किस बात का ध्यान रखूँ?", "What should I take care of in my love life?")}</button><button type="button" data-ask>${T("घरवालों से रिश्ते की बात कैसे करूँ?", "How do I talk to my family about my relationship?")}</button></div></div>`;
      window.JT_PAGE_CTX = `LOVE CHECK THE VISITOR JUST MADE ON THIS PAGE\nLove marriage indications: ${yes} of ${rows.length}. ${rows.map((r) => r.join(" | ")).join("; ")}\nConclusion: ${sum.textContent.trim()}\nHow they love: ${[...ch.children].filter((x) => x.tagName === "P" && !x.className).map((x) => x.textContent.trim()).join(" ")}`;
      box.onclick = (e) => {
        const b = e.target.closest("[data-edit],[data-buy],[data-ask]"); if (!b) return;
        if (b.hasAttribute("data-edit")) { document.body.classList.remove("rp-done"); box.innerHTML = ""; window.scrollTo(0, 0); }
        else if (b.hasAttribute("data-buy")) { ga("prem_offer_click", { yes }); $("rpPay").click(); }
        else { ga("prem_ask"); window.JT_AI_PERSONA = "meera"; if (window.JT_ASK) window.JT_ASK(b.textContent); }
      };
      const h = box.querySelector("h2"); window.scrollTo(0, Math.max(0, box.getBoundingClientRect().top + window.scrollY - 84)); h.focus({ preventScroll: true });
      ga("prem_free_result", { yes });
    }, 30), bad);
  }

  function placeSearch(p) {
    const inp = $(p + "Place"), list = $(p + "PlaceList"); if (!inp || !list) return;
    let items = [], act = -1;
    const pick = (x) => { inp.value = x.label; inp.dataset.lat = x.lat; inp.dataset.lng = x.lng; list.hidden = true; inp.setAttribute("aria-expanded", "false"); };
    const render = () => {
      list.innerHTML = items.map((x, i) => `<li role="option" id="${p}o${i}" aria-selected="${i === act}" data-i="${i}">${esc(x.label)}</li>`).join("");
      list.hidden = !items.length; inp.setAttribute("aria-expanded", String(!!items.length));
      if (act >= 0) inp.setAttribute("aria-activedescendant", p + "o" + act); else inp.removeAttribute("aria-activedescendant");
    };
    let tm = null;
    inp.addEventListener("input", () => {
      delete inp.dataset.lat; delete inp.dataset.lng; act = -1;
      const q = inp.value.trim();
      items = q && window.BirthChartCalculator ? window.BirthChartCalculator.searchPlaces(q, 8) : [];
      render();
      if (tm) clearTimeout(tm);
      if (q.length >= 3 && items.length < 3) tm = setTimeout(async () => {
        try {
          const r = await fetch("https://nominatim.openstreetmap.org/search?format=json&limit=5&q=" + encodeURIComponent(q), { headers: { "Accept-Language": "en" } });
          const d = r.ok ? await r.json() : [];
          items = items.concat(d.map((x) => ({ label: x.display_name.split(",").slice(0, 3).join(","), lat: +x.lat, lng: +x.lon }))).slice(0, 8); render();
        } catch (e) { /* ignore */ }
      }, 350);
    });
    inp.addEventListener("keydown", (e) => {
      if (list.hidden) return;
      if (e.key === "ArrowDown") { e.preventDefault(); act = (act + 1) % items.length; render(); }
      else if (e.key === "ArrowUp") { e.preventDefault(); act = (act - 1 + items.length) % items.length; render(); }
      else if (e.key === "Enter" && act >= 0) { e.preventDefault(); pick(items[act]); }
      else if (e.key === "Escape") { list.hidden = true; }
    });
    list.addEventListener("mousedown", (e) => { const li = e.target.closest("li"); if (li) { e.preventDefault(); pick(items[+li.dataset.i]); } });
    inp.addEventListener("blur", () => setTimeout(() => { list.hidden = true; }, 150));
  }

  function make(o, paid, orderId) {
    if (PAIR()) return window.JTVivahReport.build({ boy: o.boy, girl: o.girl, lang: o.lang, paid, orderId, short: PROD() === "milan" });
    return window.JTKPReport.build(Object.assign({}, o, { paid: true, preview: !paid, focus: "love", orderId }));
  }
  // the ashtakavarga chapter, paid reports only (jt-varsh.js)
  function withAV(html, run) {
    const made = new Promise((ok, no) => { if (window.JTVarsh) return ok(); const x = document.createElement("script"); x.src = "jt-varsh.js?v=4"; x.onload = ok; x.onerror = no; document.head.appendChild(x); })
      .then(run);
    return Promise.race([made, new Promise((ok) => setTimeout(() => ok(html), 9000))]).catch(() => html);
  }
  function buildAndShow(o, paid, orderId) {
    const en = o.lang === "en", L = (h, e) => (en ? e : h);
    overlay(`<div class="jtx-spin" aria-hidden="true"></div><h2>${L("रिपोर्ट बन रही है…", "Preparing your report…")}</h2><p>${L("दोनों कुण्डलियों और मुहूर्तों की गणना में कुछ सेकंड लगते हैं।", "Calculating takes a few seconds.")}</p>`);
    ready(() => setTimeout(() => {
      let html;
      try { html = make(o, paid, orderId); }
      catch (e) { overlay(`<h2>${L("रिपोर्ट नहीं बन सकी", "The report could not be made")}</h2><p>${esc(e.message || e)}</p><a class="jtx-btn g" href="${wa(L(`नमस्ते, मेरी ${NAME[PROD()][0]} अपने-आप नहीं बनी। ऑर्डर: ${orderId || "-"}`, `Hello, my ${NAME[PROD()][1]} did not open by itself. Order: ${orderId || "-"}`))}" target="_blank" rel="noopener">WhatsApp</a> <button class="jtx-btn l" type="button" id="jtxX">${L("बंद करें", "Close")}</button>`); const x = $("jtxX"); if (x) x.addEventListener("click", closeOverlay); return; }
      if (!paid) { viewer(html, o, paid); return; }
      withAV(html, () => (PAIR() ? window.JTVarsh.add(html, { dob: o.boy.dob, time: o.boy.time, lat: o.boy.lat, lng: o.boy.lng, place: o.boy.place, g: o.boy.gender, name: o.boy.name }, "pair", o.girl) : window.JTVarsh.add(html, { dob: o.dob, time: o.time, lat: o.lat, lng: o.lng, place: o.place, g: o.gender, name: o.name }, "prem"))).then((h) => viewer(h, o, paid));
    }, 300), () => overlay(`<h2>${L("पेज पूरा लोड नहीं हुआ", "The page did not load fully")}</h2><p>${L("कृपया इंटरनेट जाँचकर पेज दोबारा खोलें।", "Please check your connection and reload the page.")}</p><button class="jtx-btn" type="button" onclick="location.reload()">${L("दोबारा खोलें", "Reload")}</button>`));
  }

  function saveOrder(o) {
    const order = Object.assign({}, o, { ts: Date.now() });
    try { localStorage.setItem(KEY(), JSON.stringify(order)); } catch (e) { /* ignore */ }
    return order;
  }
  const det = (o) => PAIR()
    ? { name: `${o.boy.name} & ${o.girl.name}`.slice(0, 100), dob: o.boy.dob, time: o.boy.time, place: o.boy.place, lat: o.boy.lat, lng: o.boy.lng, gender: "male", marital: "single", lang: o.lang, extra: { boy: o.boy.name, girl: o.girl } }
    : { name: o.name, dob: o.dob, time: o.time, place: o.place, lat: o.lat, lng: o.lng, gender: o.gender, marital: o.status, lang: o.lang };

  function startPay() {
    const o = readForm(); if (!o) { if (!FORM().querySelector(".kn-r")) FORM().scrollIntoView({ behavior: "smooth", block: "start" }); return; }
    saveOrder(o);
    const p = PROD(), en = o.lang === "en";
    if (CO()) { CO().pay(p, det(o), { title: NAME[p][en ? 1 : 0], lang: PEN ? "en" : "hi" }); return; }
    const d = det(o), msg = `नमस्ते, मुझे ${NAME[p][0]} (₹${PRICE[p]}) चाहिए।\n${PAIR() ? `वर: ${o.boy.name}, ${o.boy.dob} ${o.boy.time}, ${o.boy.place}\nवधू: ${o.girl.name}, ${o.girl.dob} ${o.girl.time}, ${o.girl.place}` : `नाम: ${d.name}, ${d.dob} ${d.time}, ${d.place}`}\nभाषा: ${en ? "English" : "हिंदी"}`;
    if (window.JTUPIBox) window.JTUPIBox({ amount: PRICE[p], title: NAME[p][0], msg, note: "JT " + p });
    else location.href = wa(msg);
  }

  function init() {
    const f = FORM(); if (!f) return;
    ["b", "g", "p"].forEach(placeSearch);
    f.addEventListener("submit", (e) => { e.preventDefault(); if (PAIR()) f.dataset.product = "vivah"; const o = readForm(); if (!o) return; ga(PROD() + "_preview"); if (!PAIR() && $("rpFree")) { keepMe(o); freeLove(o); } else buildAndShow(o, false); });
    const pf = $("rpPromoForm");
    if (pf) pf.addEventListener("submit", async (e) => {
      e.preventDefault();
      const msg = $("rpPromoMsg"), code = pf.rpPromo.value.trim().toUpperCase().replace(/\s+/g, "");
      if (!code) { msg.textContent = T("कृपया कोड लिखें।", "Please enter a code."); return; }
      let off = 0;
      try { off = window.JTPromo ? await window.JTPromo.check(code) : 0; } catch (er) { off = 0; }
      if (!off) { msg.textContent = T("यह कोड मान्य नहीं है।", "This code is not valid."); return; }
      const o = readForm(); if (!o) { msg.textContent = T("कोड सही है — पहले ऊपर का विवरण भरें, फिर दोबारा लागू करें।", "Code accepted — first fill in the details above, then apply again."); return; }
      ga("promo_apply", { product: PROD(), off });
      if (off >= 100) {
        // free code: the report is made at once on this phone; the order is noted for the owner
        msg.textContent = T("कोड सही है — 100% छूट। रिपोर्ट बन रही है…", "Code accepted — 100% off. Preparing your report…");
        const oid = "JT" + PROD().toUpperCase() + "-" + Date.now().toString(36).toUpperCase() + "-P";
        saveOrder(Object.assign({}, o, { promo: code.slice(0, 3) + "***", oid, delivered: Date.now() }));
        if (CO()) CO().lead("free_code", { name: det(o).name, details: Object.assign(det(o), { product: PROD(), code: code.slice(0, 3) + "***", oid }) });
        buildAndShow(o, true, oid);
        return;
      }
      msg.textContent = T(`कोड सही है — ${off}% छूट। भुगतान खुल रहा है…`, `Code accepted — ${off}% off. Opening payment…`);
      saveOrder(o);
      if (CO()) CO().pay(PROD(), det(o), { promo: code, title: NAME[PROD()][o.lang === "en" ? 1 : 0], lang: PEN ? "en" : "hi" });
      else startPay();
    });
    const pay = $("rpPay");
    if (pay) pay.addEventListener("click", (e) => { e.preventDefault(); if (PAIR()) FORM().dataset.product = "vivah"; ga(PROD() + "_pay_click"); startPay(); });
    // the short ₹49 milan patra (guna milan, Mangal dosha, remedies) from the same form
    const pay49 = $("rpPay49");
    if (pay49) pay49.addEventListener("click", (e) => { e.preventDefault(); if (FORM()) FORM().dataset.product = "milan"; ga("milan_pay_click"); startPay(); });
  }

  function afterPay() {
    if (!CO()) return;
    let lang = PEN ? "en" : "hi";
    try { lang = (JSON.parse(localStorage.getItem(KEY()) || "{}").lang) || lang; } catch (e) { /* ignore */ }
    CO().confirm(PROD(), (so, oid) => {
      const lg = so.lang || lang, ex = so.extra || {};
      let o;
      if (PAIR()) {
        const g = ex.girl || {};
        o = { lang: lg, boy: { name: ex.boy || String(so.name || "").split(" & ")[0], dob: so.dob, time: so.time, place: so.place, lat: Number(so.lat), lng: Number(so.lng) }, girl: { name: g.name, dob: g.dob, time: g.time, place: g.place, lat: Number(g.lat), lng: Number(g.lng) } };
        if (!o.girl.dob || isNaN(o.girl.lat)) { try { const s = JSON.parse(localStorage.getItem(KEY()) || "null"); if (s && s.girl) o.girl = s.girl; } catch (e) { /* ignore */ } }
      } else o = { name: so.name, dob: so.dob, time: so.time, place: so.place, lat: Number(so.lat), lng: Number(so.lng), gender: so.gender, status: so.status || "single", lang: lg };
      buildAndShow(o, true, oid);
    }, lang);
  }

  function start() {
    if (new URLSearchParams(location.search).get("jtpaid") === "milan" && FORM() && FORM().dataset.product === "vivah") FORM().dataset.product = "milan";
    init();
    if (new URLSearchParams(location.search).get("jtpaid") === PROD()) afterPay();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
