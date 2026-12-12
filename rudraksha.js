/* ==========================================================================
   JYOTISH TARK — RUDRAKSHA STORE
   Product data comes from window.JTR_DATA (written into rudraksha.html).
   Payments: one fixed-amount Cashfree payment form per product + option.
   SETTINGS — edit only this block:
     cashfreeReady : set to true once all forms below exist in Cashfree.
     forms         : Cashfree form code for each product; "<id>" = without
                     certificate, "<id>-c" = with certificate.
                     Leave a code "" to hide online payment for that option.
   In every Cashfree form set the "redirect URL after payment" to
     https://jyotishtark.in/rudraksha.html?jtpaid=rud
   ========================================================================== */
window.JTR_PAY = Object.assign({
  cashfreeReady: false,  // the fixed-amount Cashfree forms still carry the old (Dec 2026) prices — keep off unless they are updated
  base: "https://payments.cashfree.com/forms/",
  whatsapp: "919236491389",
  forms: {
    "5": "jtr-5mukhi", "5-c": "jtr-5mukhi-cert",
    "4": "jtr-4mukhi", "4-c": "jtr-4mukhi-cert",
    "3": "jtr-3mukhi", "3-c": "jtr-3mukhi-cert",
    "6": "jtr-6mukhi", "6-c": "jtr-6mukhi-cert",
    "7": "jtr-7mukhi", "7-c": "jtr-7mukhi-cert",
    "8": "jtr-8mukhi", "8-c": "jtr-8mukhi-cert",
    "9": "jtr-9mukhi", "9-c": "jtr-9mukhi-cert",
    "2": "jtr-2mukhi", "2-c": "jtr-2mukhi-cert",
    "gs": "jtr-gaurishankar", "gs-c": "jtr-gaurishankar-cert",
    "vidya": "jtr-vidya-combo", "vidya-c": "jtr-vidya-combo-cert",
    "dhan": "jtr-dhan-combo", "dhan-c": "jtr-dhan-combo-cert",
    "shakti": "jtr-shakti-combo", "shakti-c": "jtr-shakti-combo-cert",
    "vivah": "jtr-vivah-combo", "vivah-c": "jtr-vivah-combo-cert",
    "saraswati": "jtr-saraswati-bandh", "saraswati-c": "jtr-saraswati-bandh-cert",
    "business": "jtr-business-bandh", "business-c": "jtr-business-bandh-cert",
    "swasthya": "jtr-swasthya-bandh", "swasthya-c": "jtr-swasthya-bandh-cert",
    "water": "jtr-water-beads", "water-c": "jtr-water-beads-cert"
  }
}, window.JTR_PAY || {});

(function () {
  "use strict";
  const D = window.JTR_DATA, CFG = window.JTR_PAY;
  if (!D) return;
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const inr = (n) => Number(n).toLocaleString("en-IN");
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const store = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
  const track = (name, p) => { try { window.gtag && gtag("event", name, p || {}); } catch (e) {} };

  const total = (id, cert) => D.items[id].price + (cert ? D.items[id].cert : 0);
  // partner code: 10% off on rudraksha (commission 15% — worked out on the server)
  const CO = window.JTCheckout;  // no discounts on rudraksha (a partner code is still recorded for the partner's commission)
  const online = () => !!(CO && CO.enabled && CO.enabled());
  let PT = null; // {c, n} once the code is confirmed by the server
  try { const p0 = CO && CO.partner(); if (p0 && p0.d != null) PT = p0; } catch (e) { /* ignore */ }
  const pay = (id, cert) => total(id, cert);
  const amtHtml = (id, cert) => `₹${inr(total(id, cert))}`;
  function refreshCards() { $$(".rd-card").forEach((card) => { const id = card.dataset.id, el = $(".rd-buyamt", card); if (el && D.items[id]) el.innerHTML = amtHtml(id, certOf(id)); }); strip(); }
  function strip() {
    let b = $("#rdPt");
    if (!PT) { if (b) b.remove(); return; }
    if (!b) {
      b = document.createElement("div"); b.id = "rdPt"; b.setAttribute("role", "status");
      b.style.cssText = "position:relative;z-index:60;padding:9px 14px;background:linear-gradient(90deg,#14532D,#15803D);color:#fff;font:600 15px/1.4 Mukta,system-ui,sans-serif;text-align:center";
      document.body.insertBefore(b, document.body.firstChild);
    }
    b.innerHTML = `🎁 ${PT.n ? esc(PT.n) + " जी के लिंक से — " : `पार्टनर कोड ${esc(PT.c)} — `}आपका पार्टनर कोड ऑर्डर में अपने-आप जुड़ जाएगा`;
  }
  async function usePartner(code) {
    code = String(code || "").trim().toUpperCase();
    if (!code) { PT = null; refreshCards(); return true; }
    if (PT && PT.c === code) return true;
    if (!CO || !CO.checkPartner) return false;
    let o = null; try { o = await CO.checkPartner(code); } catch (e) { o = null; }
    PT = o; refreshCards(); return !!o;
  }
  if (!PT && CO && CO.partner) { const p1 = CO.partner(); if (p1 && p1.c) usePartner(p1.c); }
  const formUrl = (id, cert) => { const code = CFG.forms[id + (cert ? "-c" : "")]; return CFG.cashfreeReady && code ? CFG.base + code : ""; };
  const certOf = (id) => { const r = $(`input[name="c-${id}"]:checked`); return !!(r && r.value === "1"); };
  const imgOf = (id) => { const im = $(`#p-${id} .rd-img img`); return im ? im.getAttribute("src") : "images/rud-five.webp"; };

  // ---------- card price toggles ----------
  $$(".rd-card").forEach((card) => {
    const id = card.dataset.id;
    $$(`input[name="c-${id}"]`, card).forEach((r) => r.addEventListener("change", () => {
      $(".rd-buyamt", card).innerHTML = amtHtml(id, certOf(id));
    }));
  });

  // ---------- filters ----------
  function filter(f) {
    $$(".rd-tab").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.f === f)));
    let n = 0;
    $$(".rd-card").forEach((c) => { const ok = f === "all" || c.dataset.cat.split(" ").includes(f); c.hidden = !ok; if (ok) n++; });
    const singles = $$("#singles .rd-card").some((c) => !c.hidden), combos = $$("#combogrid .rd-card").some((c) => !c.hidden);
    $("#singles").hidden = !singles; $("#combos").hidden = !combos; $("#combos").nextElementSibling.hidden = !combos; $("#combogrid").hidden = !combos;
    $("#noitems").hidden = n > 0;
  }
  $$(".rd-tab").forEach((b) => b.addEventListener("click", () => filter(b.dataset.f)));

  // ---------- finder ----------
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-go]"); if (!b) return;
    filter("all");
    const card = $("#p-" + b.dataset.go);
    $$(".rd-hl").forEach((c) => c.classList.remove("rd-hl"));
    if (card) { card.classList.add("rd-hl"); card.scrollIntoView({ behavior: "smooth", block: "center" }); }
    track("rudraksha_finder", { item: b.dataset.go, by: b.dataset.by || "need" });
  });

  // ---------- by rashi (traditional: rudraksha of the rashi lord) ----------
  const RR = {
    mesh: ["मंगल", "3", "तीन मुखी"], vrishchik: ["मंगल", "3", "तीन मुखी"],
    vrishabh: ["शुक्र", "6", "छह मुखी"], tula: ["शुक्र", "6", "छह मुखी"],
    mithun: ["बुध", "4", "चार मुखी"], kanya: ["बुध", "4", "चार मुखी"],
    kark: ["चंद्र", "2", "दो मुखी"], dhanu: ["गुरु", "5", "पंचमुखी"], meen: ["गुरु", "5", "पंचमुखी"],
    makar: ["शनि", "7", "सात मुखी"], kumbh: ["शनि", "7", "सात मुखी"],
  };
  const rs = $("#rdRashi"), ro = $("#rdRashiOut");
  if (rs && ro) rs.addEventListener("change", () => {
    const v = rs.value, name = rs.options[rs.selectedIndex].text;
    if (!v) { ro.hidden = true; return; }
    ro.hidden = false;
    if (v === "singh") {
      ro.innerHTML = `<b>${name}</b> राशि के स्वामी सूर्य हैं। परंपरा में सूर्य के लिए एक मुखी या बारह मुखी रुद्राक्ष बताया जाता है — ये अभी हमारे संग्रह में नहीं हैं। पंचमुखी रुद्राक्ष हर राशि के लोग पहनते हैं। <button type="button" class="rd-rbtn" data-go="5" data-by="rashi">पंचमुखी देखें</button>`;
    } else {
      const [lord, go, mk] = RR[v];
      ro.innerHTML = `<b>${name}</b> राशि के स्वामी ${lord} हैं। परंपरा में ${lord} के लिए <b>${mk} रुद्राक्ष</b> पहना जाता है। <button type="button" class="rd-rbtn" data-go="${go}" data-by="rashi">${mk} देखें</button>`;
    }
    track("rudraksha_rashi", { rashi: v });
  });

  // ---------- order dialog ----------
  const dlg = $("#rdDlg"), body = $("#rdDlgBody");
  const open = () => { if (dlg.showModal) dlg.showModal(); else dlg.setAttribute("open", ""); };
  const close = () => { if (dlg.close) dlg.close(); else dlg.removeAttribute("open"); };
  dlg.addEventListener("click", (e) => { if (e.target === dlg || e.target.closest("[data-close]")) close(); });

  function newId() {
    const d = new Date(), p = (n) => String(n).padStart(2, "0");
    return `JTR${String(d.getFullYear()).slice(2)}${p(d.getMonth() + 1)}${p(d.getDate())}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
  }

  function waText(o) {
    const it = D.items[o.id];
    return [
      `🙏 नमस्ते Jyotish Tark — रुद्राक्ष ऑर्डर`,
      `Order ID: ${o.oid}`,
      `📿 ${it.name}${it.sub ? ` (${it.sub})` : ""}`,
      `सर्टिफिकेट: ${o.cert ? "हाँ, लैब सर्टिफिकेट सहित" : "नहीं"}`,
      `कुल राशि: ₹${inr(o.amt)}`,
      `भुगतान: ${o.pay === "cod" ? "कैश ऑन डिलीवरी" : o.paid ? "ऑनलाइन — भुगतान हो चुका ✅" : "ऑनलाइन (UPI)"}`,
      o.partner ? `पार्टनर कोड: ${o.partner}` : "",
      ``,
      `नाम: ${o.name}`, `मोबाइल: ${o.phone}`, `पता: ${o.addr}`, `शहर: ${o.city}  पिन: ${o.pin}`, `राज्य: ${o.state}`
    ].join("\n");
  }
  const waLink = (o) => `https://wa.me/${CFG.whatsapp}?text=${encodeURIComponent(waText(o))}`;

  function showForm(id, cert) {
    const it = D.items[id], last = store.get("jtr_addr") || {};
    const onlineAny = online() || !!(formUrl(id, false) || formUrl(id, true));
    body.innerHTML = `
      <div class="rd-sum"><img src="${esc(imgOf(id))}" alt=""><div><b>${esc(it.name)}</b><br><small>${esc(it.sub)} · मुफ़्त: ${esc(it.gift)}, लाल धागा, धारण विधि</small></div></div>
      <div class="rd-opt" role="radiogroup" aria-label="सर्टिफिकेट">
        <label class="rd-pill"><input type="radio" name="dc" value="0" ${cert ? "" : "checked"}><span><small>बिना सर्टिफिकेट</small><b data-p="0">₹${inr(pay(id, false))}</b></span></label>
        <label class="rd-pill"><input type="radio" name="dc" value="1" ${cert ? "checked" : ""}><span><small>लैब सर्टिफिकेट सहित</small><b data-p="1">₹${inr(pay(id, true))}</b></span><em>+₹${inr(it.cert)}</em></label>
      </div>
      <form class="rd-f" id="rdForm" novalidate>
        <label>नाम<input name="name" autocomplete="name" required value="${esc(last.name || "")}"></label>
        <label>मोबाइल नंबर<input name="phone" type="tel" inputmode="numeric" autocomplete="tel" required maxlength="13" value="${esc(last.phone || "")}"></label>
        <label class="rd-full">पूरा पता (मकान नं., गली, मोहल्ला)<textarea name="addr" rows="2" autocomplete="street-address" required>${esc(last.addr || "")}</textarea></label>
        <label>शहर<input name="city" autocomplete="address-level2" required value="${esc(last.city || "")}"></label>
        <label>पिनकोड<input name="pin" inputmode="numeric" autocomplete="postal-code" required maxlength="6" value="${esc(last.pin || "")}"></label>
        <label class="rd-full">राज्य<input name="state" autocomplete="address-level1" required value="${esc(last.state || "")}"></label>
        <div class="rd-full rd-pay" role="radiogroup" aria-label="भुगतान का तरीका">
          <label class="rd-pill"><input type="radio" name="pay" value="online" ${onlineAny ? "checked" : "disabled"}><span><small>${onlineAny ? "UPI · कार्ड · नेट-बैंकिंग" : "जल्द उपलब्ध"}</small><b>ऑनलाइन भुगतान</b></span></label>
          <label class="rd-pill"><input type="radio" name="pay" value="cod" ${onlineAny ? "" : "checked"}><span><small>डिलीवरी पर भुगतान</small><b>कैश ऑन डिलीवरी</b></span></label>
        </div>
        ${CO && CO.checkPartner ? `<label class="rd-full">पार्टनर कोड (अगर है)<span style="display:flex;gap:8px"><input name="pcode" autocomplete="off" maxlength="12" style="text-transform:uppercase;flex:1" placeholder="जैसे DEV20" value="${esc(PT ? PT.c : "")}"><button type="button" class="rd-btn" id="rdPc" style="flex:0 0 auto">लागू करें</button></span><small id="rdPcM" aria-live="polite" style="font-weight:600;color:#14532D"></small></label>` : ""}
        <div class="rd-full rd-tot"><span>कुल राशि <small>(मुफ़्त डिलीवरी)</small></span><b id="rdTot">₹${inr(total(id, cert))}</b></div>
        <p class="rd-full rd-err" id="rdErr" role="alert"></p>
        <button class="rd-buy rd-full" type="submit">आगे बढ़ें <span class="rd-buyamt" id="rdTot2">₹${inr(total(id, cert))}</span></button>
        <p class="rd-full rd-note">आपकी जानकारी केवल डिलीवरी के लिए उपयोग होती है। एक से अधिक दाने या विशेष माला के लिए WhatsApp करें।</p>
      </form>`;
    const curCert = () => $('input[name="dc"]:checked', body).value === "1";
    const upd = () => {
      const c = curCert(), a = "₹" + inr(pay(id, c));
      $("#rdTot").innerHTML = amtHtml(id, c); $("#rdTot2").textContent = a;
      $$("[data-p]", body).forEach((b) => { b.textContent = "₹" + inr(pay(id, b.dataset.p === "1")); });
      const m = $("#rdPcM", body); if (m) m.textContent = PT ? `✓ ${PT.n ? esc(PT.n) + " जी का " : ""}कोड लागू` : "";
      const on = $('input[name="pay"][value="online"]', body), ok = online() || !!formUrl(id, c);
      on.disabled = !ok; if (!ok && on.checked) $('input[name="pay"][value="cod"]', body).checked = true;
      on.nextElementSibling.querySelector("small").textContent = ok ? "UPI · कार्ड · नेट-बैंकिंग" : "जल्द उपलब्ध";
    };
    $$('input[name="dc"]', body).forEach((r) => r.addEventListener("change", upd));
    const pcIn = $('input[name="pcode"]', body), pcBtn = $("#rdPc", body);
    const applyPc = async () => { const ok = await usePartner(pcIn.value); upd(); if (!ok && pcIn.value.trim()) $("#rdPcM", body).innerHTML = '<span style="color:#B42318">यह कोड मान्य नहीं है।</span>'; return ok || !pcIn.value.trim(); };
    if (pcBtn) { pcBtn.addEventListener("click", applyPc); pcIn.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); applyPc(); } }); }
    upd();
    $("#rdForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      if (pcIn && pcIn.value.trim().toUpperCase() !== (PT ? PT.c : "") && !(await applyPc())) { $("#rdErr").textContent = "पार्टनर कोड मान्य नहीं है — हटा दें या सही लिखें।"; return; }
      const f = new FormData(e.target), v = (k) => String(f.get(k) || "").trim();
      const o = { id, cert: curCert(), name: v("name"), phone: v("phone").replace(/[^\d+]/g, ""), addr: v("addr"), city: v("city"), pin: v("pin"), state: v("state"), pay: v("pay") || "cod" };
      const bad = !o.name ? "नाम भरें।" : !/^(\+?91)?[6-9]\d{9}$/.test(o.phone) ? "सही 10 अंकों का मोबाइल नंबर भरें।" : o.addr.length < 8 ? "पूरा पता भरें।" : !o.city ? "शहर भरें।" : !/^\d{6}$/.test(o.pin) ? "6 अंकों का पिनकोड भरें।" : !o.state ? "राज्य भरें।" : "";
      if (bad) { $("#rdErr").textContent = bad; return; }
      o.oid = newId(); o.list = total(id, o.cert); o.amt = pay(id, o.cert); o.at = Date.now(); if (PT) o.partner = PT.c;
      store.set("jtr_addr", { name: o.name, phone: o.phone, addr: o.addr, city: o.city, pin: o.pin, state: o.state });
      store.set("jtr_last", o);
      track("rudraksha_order", { item: id, cert: o.cert, pay: o.pay, value: o.amt });
      try { if (CO) CO.lead("rudraksha", { name: o.name, phone: o.phone, details: { order: o.oid, item: id, cert: o.cert, amount: o.amt, pay: o.pay, address: `${o.addr}, ${o.city}, ${o.state} ${o.pin}`, partner: o.partner || "" } }); } catch (x) { /* ignore */ }
      if (online()) {
        // verified checkout: the server sets the price (and the partner discount/commission) and records the order
        const btn = $(".rd-buy", body); btn.disabled = true; btn.textContent = "कृपया रुकें…";
        const r = await CO.start("rud", { name: o.name, phone: o.phone, partner: o.partner || "", cod: o.pay === "cod", lang: "hi",
          expect: o.amt, extra: { item: id, cert: o.cert, address: o.addr, city: o.city, pin: o.pin, state: o.state, local: o.oid } });
        if (r && r.ok && r.order_id) { o.oid = r.order_id; store.set("jtr_last", o); }  // the amount is always the page price
        if (r && r.redirect) return; // Cashfree is opening
        btn.disabled = false; btn.innerHTML = `आगे बढ़ें <span class="rd-buyamt" id="rdTot2">₹${inr(o.amt)}</span>`;
        if ((r && r.ok && r.cod) || o.pay === "cod") { showCod(o); return; }
        if (r && r.error === "price" && window.JTUPIBox) {  // server still has old prices → never charge a different amount; pay the page price by UPI
          const it = D.items[id];
          window.JTUPIBox({ amount: o.amt, title: it.name, note: "JT " + o.oid, msg: `नमस्ते, मैंने ${it.name}${o.cert ? " (सर्टिफिकेट सहित)" : ""} के लिए ₹${inr(o.amt)} UPI से भेजे हैं (स्क्रीनशॉट साथ में)।\nऑर्डर: ${o.oid}\nनाम: ${o.name}\nमोबाइल: ${o.phone}\nपता: ${o.addr}, ${o.city}, ${o.state} ${o.pin}\n(jyotishtark.in से)` });
          return;
        }
        if (r && r.error === "unknown product" && formUrl(id, o.cert)) { o.amt = o.list; store.set("jtr_last", o); showPay(o); return; }  // backend not updated yet → old fixed-price form  // COD still works through WhatsApp if the server is unreachable
        $("#rdErr").textContent = r && r.error === "phone" ? "मोबाइल नंबर सही नहीं है।" : "ऑर्डर शुरू नहीं हो सका — दोबारा कोशिश करें, या कैश ऑन डिलीवरी चुनें / WhatsApp करें: 92364 91389";
        return;
      }
      if (o.pay === "online") showPay(o); else showCod(o);
    });
    open();
    track("rudraksha_open", { item: id });
  }

  function showPay(o) {
    const it = D.items[o.id];
    $("#rdDlgT").textContent = "ऑनलाइन भुगतान";
    body.innerHTML = `<div class="rd-ok">
      <p>ऑर्डर नंबर <span class="rd-oid">${esc(o.oid)}</span> — ${esc(it.name)}${o.cert ? " (सर्टिफिकेट सहित)" : ""}</p>
      <ol>
        <li><b>₹${inr(o.amt)} का भुगतान करें।</b> सुरक्षित भुगतान पेज खुलेगा — वहाँ ‘Order ID’ में <span class="rd-oid">${esc(o.oid)}</span> लिखें।<br>
          <a class="rd-btn rd-btn-p" style="margin-top:.6rem" href="${esc(formUrl(o.id, o.cert))}" target="_blank" rel="noopener" id="rdPayBtn"><i class="fas fa-lock"></i> ₹${inr(o.amt)} ऑनलाइन भुगतान करें</a></li>
        <li><b>भुगतान के बाद पता WhatsApp पर भेजें</b> ताकि डिलीवरी तुरंत शुरू हो सके।<br>
          <a class="rd-btn rd-btn-p rd-wa" style="margin-top:.6rem" href="${esc(waLink(o))}" target="_blank" rel="noopener"><i class="fab fa-whatsapp"></i> ऑर्डर विवरण भेजें</a></li>
      </ol>
      <p class="rd-note">भुगतान में कोई दिक्कत हो तो WhatsApp करें: +91 92364 91389। आप कैश ऑन डिलीवरी भी चुन सकते हैं।</p></div>`;
    $("#rdPayBtn").addEventListener("click", () => track("rudraksha_pay_click", { item: o.id, value: o.amt }));
  }

  function showCod(o) {
    const it = D.items[o.id];
    $("#rdDlgT").textContent = "कैश ऑन डिलीवरी";
    body.innerHTML = `<div class="rd-ok">
      <p>ऑर्डर नंबर <span class="rd-oid">${esc(o.oid)}</span> — ${esc(it.name)}${o.cert ? " (सर्टिफिकेट सहित)" : ""}, ₹${inr(o.amt)}</p>
      <p><b>आख़िरी कदम:</b> नीचे के बटन से ऑर्डर WhatsApp पर भेजें। हम कॉल या संदेश से पुष्टि करके दाना भेज देंगे; भुगतान डिलीवरी के समय करें।</p>
      <a class="rd-btn rd-btn-p rd-wa" href="${esc(waLink(o))}" target="_blank" rel="noopener" id="rdCodBtn"><i class="fab fa-whatsapp"></i> WhatsApp पर ऑर्डर भेजें</a>
      <p class="rd-note">WhatsApp न हो तो इसी नंबर पर कॉल करें: +91 92364 91389 और ऑर्डर नंबर बताएँ।</p></div>`;
    $("#rdCodBtn").addEventListener("click", () => track("rudraksha_cod_sent", { item: o.id, value: o.amt }));
  }

  $$("[data-buy]").forEach((b) => b.addEventListener("click", () => { $("#rdDlgT").textContent = "ऑर्डर करें"; showForm(b.dataset.buy, certOf(b.dataset.buy)); }));

  // ---------- return from Cashfree ----------
  const QS = new URLSearchParams(location.search);
  if (QS.get("jtpaid") === "rud" && QS.get("order_id") && CO) {
    const oid = QS.get("order_id"), o = store.get("jtr_last");
    $("#rdDlgT").textContent = "भुगतान की जाँच हो रही है…";
    body.innerHTML = `<div class="rd-ok"><p>कृपया कुछ सेकंड रुकें…</p></div>`; open();
    (async () => {
      let r = null;
      for (let i = 0; i < 4; i++) { try { r = await CO.verify(oid); } catch (e) { r = null; } if (r && r.ok && r.paid) break; await new Promise((z) => setTimeout(z, 2500)); }
      const ok = r && r.ok && r.paid, mine = o && o.oid === oid && D.items[o.id];
      if (mine) { o.paid = !!ok; store.set("jtr_last", o); }
      $("#rdDlgT").textContent = ok ? "भुगतान के लिए धन्यवाद 🙏" : "भुगतान पूरा नहीं हुआ";
      body.innerHTML = ok ? `<div class="rd-ok">
        <p>✅ भुगतान मिल गया। ऑर्डर नंबर <span class="rd-oid">${esc(oid)}</span>${mine ? ` — ${esc(D.items[o.id].name)}${o.cert ? " (सर्टिफिकेट सहित)" : ""}, ₹${inr(o.amt)}` : ""}।</p>
        <p>आपका पता ऑर्डर के साथ मिल गया है। पुष्टि के लिए यह संदेश WhatsApp पर भी भेज दें:</p>
        <a class="rd-btn rd-btn-p rd-wa" href="${esc(mine ? waLink(o) : `https://wa.me/${CFG.whatsapp}?text=${encodeURIComponent("रुद्राक्ष ऑर्डर " + oid)}`)}" target="_blank" rel="noopener"><i class="fab fa-whatsapp"></i> ऑर्डर विवरण WhatsApp पर भेजें</a>
        <p class="rd-note">दाना अभिमंत्रित करके ${mine && o.cert ? "लैब सर्टिफिकेट के साथ 5–9" : "3–5"} दिन में भेजा जाएगा।</p></div>`
        : `<div class="rd-ok"><p>भुगतान पूरा नहीं दिख रहा (ऑर्डर ${esc(oid)})। अगर पैसे कट गए हैं तो चिंता न करें — WhatsApp करें, हम जाँच कर ऑर्डर भेज देंगे।</p>
        <a class="rd-btn rd-btn-p rd-wa" href="https://wa.me/${CFG.whatsapp}?text=${encodeURIComponent("नमस्ते, रुद्राक्ष ऑर्डर " + oid + " का भुगतान जाँच दें।")}" target="_blank" rel="noopener"><i class="fab fa-whatsapp"></i> WhatsApp करें</a></div>`;
      track(ok ? "rudraksha_paid" : "rudraksha_unpaid", mine ? { item: o.id, value: o.amt } : {});
    })();
  } else if (QS.get("jtpaid") === "rud") {
    const o = store.get("jtr_last");
    $("#rdDlgT").textContent = "भुगतान के लिए धन्यवाद";
    body.innerHTML = o && D.items[o.id] ? `<div class="rd-ok">
      <p>🙏 आपका भुगतान पूरा हुआ। ऑर्डर नंबर <span class="rd-oid">${esc(o.oid)}</span> — ${esc(D.items[o.id].name)}, ₹${inr(o.amt)}।</p>
      <p>अगर आपने अभी तक पता नहीं भेजा है, तो कृपया यह बटन दबाएँ:</p>
      <a class="rd-btn rd-btn-p rd-wa" href="${esc(waLink(o))}" target="_blank" rel="noopener"><i class="fab fa-whatsapp"></i> ऑर्डर विवरण WhatsApp पर भेजें</a>
      <p class="rd-note">दाना अभिमंत्रित करके ${o.cert ? "लैब सर्टिफिकेट के साथ 5–9" : "3–5"} दिन में भेजा जाएगा।</p></div>`
      : `<div class="rd-ok"><p>🙏 भुगतान के लिए धन्यवाद। कृपया भुगतान का स्क्रीनशॉट और डिलीवरी पता WhatsApp पर भेजें।</p><a class="rd-btn rd-btn-p rd-wa" href="https://wa.me/${CFG.whatsapp}" target="_blank" rel="noopener"><i class="fab fa-whatsapp"></i> WhatsApp खोलें</a></div>`;
    open();
    track("rudraksha_paid_return", o ? { item: o.id, value: o.amt } : {});
  }
  refreshCards();
})();
