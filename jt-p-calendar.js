/* Jyotish Tark: the 2027 Panchang calendar with a shop's own name (Rs 499, print-ready PDF, 10 designs, 6 colours, wall and desk sizes).
   Orders on WhatsApp or by payment here; opens the clean PDF after payment, and for the owner (his key is on his phone) for a WhatsApp order.
   The pages are drawn by jt-cal-design.js; the form and the live preview are in jt-calendar.js. Logo and photo stay on the buyer's own device. */
(function () {
  "use strict";
  const S = window.JTStore, G = window.JTCalDesign, L = document.documentElement.lang, T = (h, e, b) => (L === "en" ? e : L === "bn" ? b : h);
  const TITLE = T("दुकान का 2027 पंचांग कैलेंडर", "Shop Panchang Calendar 2027", "দোকানের ২০২৭ পঞ্জিকা ক্যালেন্ডার");
  const API = "https://script.google.com/macros/s/AKfycbw1dACJE9HKwOxwmsMlTJQWP3mQ2BsoIXme2FpHO1WnWut2O3_4slsNQkM1RlKCfgNr/exec";
  const CN = { maroon: ["मैरून", "Maroon", "মেরুন"], green: ["हरा", "Green", "সবুজ"], blue: ["नीला", "Blue", "নীল"], orange: ["केसरिया", "Saffron", "গেরুয়া"], purple: ["बैंगनी", "Purple", "বেগুনি"], black: ["काला-सुनहरा", "Black and gold", "কালো-সোনালি"] };
  const ZN = { a4: "A4", a3: "A3", w12: ["12×18 इंच", "12×18 in", "১২×১৮ ইঞ্চি"], w15: ["15×20 इंच", "15×20 in", "১৫×২০ ইঞ্চি"], w18: ["18×23 इंच", "18×23 in", "১৮×২৩ ইঞ্চি"], d8: ["टेबल, 8×6 इंच", "Desk, 8×6 in", "টেবিল, ৮×৬ ইঞ্চি"], a5: ["टेबल, A5", "Desk, A5", "টেবিল, A5"] };
  const zn = (z, hi) => (typeof ZN[z] === "string" ? ZN[z] : hi ? ZN[z][0] : T(...ZN[z]));

  // pictures: logo (small, may be transparent) and one photo for the window design
  const KEY = { logo: "jt-cal-logo", pic: "jt-cal-pic" }, pics = { logo: S.ls.get(KEY.logo) || "", pic: S.ls.get(KEY.pic) || "" };
  function usePic(k, file, cb) {
    const r = new FileReader(); r.onerror = () => cb(false);
    r.onload = () => { const im = new Image(); im.onload = () => { const m = k === "logo" ? 700 : 1500, q = Math.min(1, m / Math.max(im.width, im.height)), cv = document.createElement("canvas"); cv.width = Math.round(im.width * q); cv.height = Math.round(im.height * q); cv.getContext("2d").drawImage(im, 0, 0, cv.width, cv.height); pics[k] = k === "logo" ? cv.toDataURL("image/png") : cv.toDataURL("image/jpeg", 0.86); S.ls.set(KEY[k], pics[k]); cb(true); }; im.onerror = () => cb(false); im.src = r.result; };
    r.readAsDataURL(file);
  }
  const noPic = (k) => { pics[k] = ""; try { localStorage.removeItem(KEY[k]); } catch (e) { /* */ } };
  const wait = (fn) => { let n = 0; (function w() { if (window.JT_CAL27) return G.fonts().then(fn); if (++n < 80) setTimeout(w, 100); else alert(T("पेज पूरा लोड नहीं हुआ, दोबारा खोलिए।", "The page did not load fully, please open it again.", "পাতাটি পুরো লোড হয়নি, আবার খুলুন।")); })(); };

  // the order in words, for WhatsApp; the link opens the same design for the astrologer (after #, so it is not sent to any server)
  const pack = (x) => btoa(unescape(encodeURIComponent(JSON.stringify([x.s, x.t, x.a, x.ph, x.c, x.d, x.z])))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  function unpack(h) { try { const a = JSON.parse(decodeURIComponent(escape(atob(h.replace(/-/g, "+").replace(/_/g, "/"))))).map(String); return { s: a[0], t: a[1], a: a[2], ph: a[3], c: a[4], d: a[5], z: a[6] }; } catch (e) { return null; } }
  function words(x) { x = G.norm(x); return [`दुकान: ${x.s}`, x.t ? `लाइन: ${x.t}` : "", x.a ? `पता: ${x.a}` : "", x.ph ? `फ़ोन: ${x.ph}` : "", `डिज़ाइन: ${G.D[x.d].h}`, `रंग: ${CN[x.c][0]}`, `साइज़: ${zn(x.z, 1)}`, x.logo ? "लोगो: यहीं भेज रहा/रही हूँ" : "", x.pic && G.D[x.d].pic ? "फ़ोटो: यहीं भेज रहा/रही हूँ" : ""].filter(Boolean).join("\n"); }
  const order = (x) => S.wa(`${T("नमस्ते, मुझे दुकान का 2027 कैलेंडर चाहिए (₹499)।", "Hello, I want the shop calendar 2027 (₹499).", "নমস্কার, আমার দোকানের ২০২৭ ক্যালেন্ডার চাই (₹৪৯৯)।")}\n\n${words(x)}\n\n${T("मेरा डिज़ाइन", "My design", "আমার ডিজাইন")}: https://jyotishtark.in/dukaan-calendar-2027.html#o=${pack(G.norm(x))}`);
  const pay = (x) => { x = G.norm(x); const ex = { s: x.s, t: x.t, a: x.a, ph: x.ph, c: x.c, d: x.d, z: x.z, l: x.logo ? 1 : 0, pc: x.pic && G.D[x.d].pic ? 1 : 0 }; S.buy("calendar", { name: x.s }, ex, { title: TITLE, waNote: words(x), free: () => open(ex, "") }); };

  const relabel = (v) => { const a = v.querySelector(".pst-t a.pst-b.l"), b = v.querySelector("[data-x]"); if (a) a.textContent = T("WhatsApp सहायता", "WhatsApp help", "WhatsApp সাহায্য"); if (b) b.textContent = T("बंद करें", "Close", "বন্ধ করুন"); };
  const BK = T("PDF डाउनलोड करें", "Download the PDF", "PDF ডাউনলোড করুন");
  async function download(x, b) {
    b.disabled = true; try {
      const f = await G.pdf(x, (i, n) => { b.textContent = T(`बन रहा है ${i}/${n}`, `Making ${i}/${n}`, `তৈরি হচ্ছে ${i}/${n}`); }), name = `calendar-2027-${G.norm(x).d}-${G.norm(x).z}.pdf`, u = URL.createObjectURL(f), a = document.createElement("a"); a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 120000); S.ga("calendar_pdf");
      const file = new File([f], name, { type: "application/pdf" }), h = b.parentNode; if (navigator.canShare && navigator.canShare({ files: [file] }) && !h.querySelector("[data-sh]")) { const s = document.createElement("button"); s.type = "button"; s.className = "pst-b l"; s.dataset.sh = "1"; s.textContent = T("PDF भेजिए", "Share the PDF", "PDF পাঠান"); s.onclick = () => navigator.share({ files: [file] }).catch(() => 0); b.after(s); }
    } catch (e) { alert(T("PDF नहीं बन सका। “प्रिंट” दबाकर Save as PDF चुनिए।", "The PDF could not be made. Press “Print” and choose Save as PDF.", "PDF তৈরি হয়নি। “প্রিন্ট” টিপে Save as PDF বাছুন।")); }
    b.disabled = false; b.textContent = BK;
  }
  // the clean calendar: after payment, or for the owner
  function open(ex, oid) { wait(() => {
    const old = !ex.d, x = G.norm(Object.assign({}, ex, { logo: ex.l ? pics.logo : "", pic: ex.pc ? pics.pic : "" })), need = [ex.l && !pics.logo ? ["logo", T("लोगो", "logo", "লোগো")] : 0, ex.pc && !pics.pic ? ["pic", T("फ़ोटो", "photo", "ছবি")] : 0].filter(Boolean); if (old) x.z = "a4";
    const up = (k, t) => `<label class="pst-b l" style="cursor:pointer">${t}<input type="file" accept="image/*" data-up="${k}" style="position:absolute;opacity:0;width:1px;height:1px"></label>`;
    S.show(TITLE, [{ label: "", html: G.html(x, "2027 कैलेंडर, " + x.s, false) }], { oid, nopdf: 1, sub: need.length ? T(`इस फ़ोन में आपका ${need.map((k) => k[1]).join(" और ")} नहीं मिला। नीचे से दोबारा चुनिए।`, `Your ${need.map((k) => k[1]).join(" and ")} is not on this phone. Choose it again below.`, `এই ফোনে আপনার ${need.map((k) => k[1]).join(" ও ")} পাওয়া যায়নি। নীচ থেকে আবার বাছুন।`) : T("PDF प्रिंटर को दीजिए। पहले एक प्रति छपवाकर देख लीजिए।", "Give the PDF to your printer. Have one copy printed first.", "PDF প্রিন্টারকে দিন। আগে এক কপি ছাপিয়ে দেখে নিন।"),
      extra: `<button type="button" class="pst-b" data-dl>${BK}</button><button type="button" class="pst-b l" data-pr>${T("प्रिंट", "Print", "প্রিন্ট")}</button>${need.map((k) => up(k[0], T(k[1] + " चुनिए", "Choose the " + k[1], k[1] + " বাছুন"))).join("")}`,
      onOpen: (v) => { relabel(v); v.querySelector("[data-dl]").addEventListener("click", (e) => download(x, e.currentTarget)); v.querySelector("[data-pr]").addEventListener("click", () => { const w = v.querySelector("iframe").contentWindow; w.focus(); w.print(); }); v.querySelectorAll("[data-up]").forEach((i) => i.addEventListener("change", (e) => { const f = e.target.files[0]; if (f) usePic(i.dataset.up, f, (ok) => { if (ok) { v.remove(); open(ex, oid); } }); })); } });
  }); }
  function sample(x) { x = G.norm(x); const n = G.count(x); S.show(T("आपके कैलेंडर का नमूना", "Sample of your calendar", "আপনার ক্যালেন্ডারের নমুনা"), [{ label: "", html: G.html(x, "2027 कैलेंडर का नमूना", true) }], { nopdf: 1, sub: n === 1 ? T("असली PDF में “नमूना” नहीं लिखा होता।", "The real PDF does not carry the word “नमूना” (sample).", "আসল PDF-এ “नमूना” (নমুনা) লেখা থাকে না।") : T(`${n} पन्ने, नीचे तक देखिए। असली PDF में “नमूना” नहीं लिखा होता।`, `${n} pages, scroll to see them all. The real PDF does not carry the word “नमूना” (sample).`, `${n === 14 ? "১৪" : "৫"} পাতা, নীচ পর্যন্ত দেখুন। আসল PDF-এ “नमूना” (নমুনা) লেখা থাকে না।`),
    extra: `<a class="pst-b" data-wa target="_blank" rel="noopener" href="${order(x)}">${T("WhatsApp पर ऑर्डर करें, ₹499", "Order on WhatsApp, ₹499", "WhatsApp-এ অর্ডার করুন, ₹৪৯৯")}</a><button type="button" class="pst-b l" data-buy>${T("यहीं भुगतान करें", "Pay here", "এখানেই পেমেন্ট করুন")}</button>`,
    onOpen: (v) => { const h = v.querySelector(".pst-t a.l"); if (h) h.remove(); relabel(v); v.querySelector("[data-wa]").addEventListener("click", () => S.ga("calendar_whatsapp", { d: x.d, from: "sample" })); v.querySelector("[data-buy]").addEventListener("click", () => pay(x)); } }); }

  // the owner's phone: the key that wallet-admin.html and malik-tarot.html keep there
  const mine = (k, v) => { try { if (v === undefined) return localStorage.getItem(k) || ""; if (v) localStorage.setItem(k, v); else localStorage.removeItem(k); } catch (e) { /* */ } return ""; };
  const owner = { has: () => !!(mine("jt-wadmin-key") || mine("jt-owner")), set: (k) => mine("jt-wadmin-key", k), check: () => fetch(API, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ action: "tarotdesk", op: "list", owner: mine("jt-owner") || undefined, key: mine("jt-wadmin-key") || undefined }) }).then((r) => r.json()).then((r) => { if (r && r.ok) return true; if (r && r.error === "key") { mine("jt-wadmin-key", ""); return false; } throw new Error("server"); }) };
  S.deliver(["calendar"], (p, ex, oid) => open(ex, oid));
  window.JTPCalendar = { T, CN, zn, pics, usePic, noPic, wait, pay, order, sample, open, unpack, owner };
})();
