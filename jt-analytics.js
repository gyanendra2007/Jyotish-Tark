/* ==========================================================================
   JYOTISH TARK — GOOGLE ANALYTICS EVENTS
   The Google tag itself is in the <head> of every page. This file records the
   actions that matter for the business, so they show up in Analytics under
   Reports → Engagement → Events.
   ========================================================================== */
(function () {
  "use strict";
  // Microsoft Clarity (project "Jyotish Tark"): heatmaps and anonymous session replays, to see where visitors get stuck.
  // Typed text in forms is not recorded (Clarity masks input fields); not loaded on test servers.
  try {
    if (!/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname) && !window.clarity) {
      (function (c, l, a, r, i, t, y) { c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); }; t = l.createElement(r); t.async = 1; t.src = "https://www.clarity.ms/tag/" + i; y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t, y); })(window, document, "clarity", "script", "ztru202aoj");
      document.addEventListener("DOMContentLoaded", function () { document.querySelectorAll("input, textarea, select, #jtBot").forEach(function (el) { el.setAttribute("data-clarity-mask", "true"); }); });
    }
  } catch (e) { /* never break the page */ }
  function track(name, params) {
    try { if (typeof window.gtag === "function") window.gtag("event", name, params || {}); } catch (e) { /* never break the page */ }
  }
  window.jtTrack = track;
  const page = location.pathname.replace(/^\//, "") || "index.html";

  /* Where do people stop on the way to a report? One count per visit for each step:
     visit → report (a paid page seen) → form (details sent) → buy (payment box opened) → pay (Razorpay/UPI opened) → paid.
     Goes to Analytics as step_<name> and, without any personal detail, to the owner's weekly summary (Code.gs "stat").
     "visit" needs a real touch, scroll or key and 8 seconds, so that robots are not counted. */
  const API = "https://script.google.com/macros/s/AKfycbw1dACJE9HKwOxwmsMlTJQWP3mQ2BsoIXme2FpHO1WnWut2O3_4slsNQkM1RlKCfgNr/exec";
  const PAID = /^(career|vivah-samay|vivah-milan|santan|shiksha|videsh-yog|shani-sade-sati|guru-shani-gochar|upay|prem|shishu-naam)-report$|^(sampurna-kundali|kp-astrology|numerology|mobile-number-numerology|mera-2027|mera-mahina|family-varshphal-2027|vyaktigat-muhurat|gift-kundali|consultation|reports|kundali-report)$/;
  const S = { get: function (k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }, set: function (k, v) { try { sessionStorage.setItem(k, v); } catch (e) { /* */ } } };
  const slug = page.replace(/^(en|bn)\//, "").replace(/\.html$/, "") || "index", lang = (page.match(/^(en|bn)\b/) || ["", "hi"])[1];
  const LOCAL = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
  let src = S.get("jt-src");
  if (!src) {
    const r = document.referrer, q = location.search;
    src = /[?&](fbclid|igsh)=|utm_medium=(paid|cpc|social)/i.test(q) || /facebook|instagram|youtube|t\.co|threads|pinterest/i.test(r) ? "social" : /chatgpt|openai|perplexity|gemini\.google|copilot|claude\.ai/i.test(r) || /utm_source=(chatgpt|perplexity|copilot)/i.test(q) ? "ai"
      : /\/\/([a-z0-9-]+\.)*(google|bing|duckduckgo|yahoo|yandex|ecosia|brave)\./i.test(r) ? "search" : /whatsapp|wa\.me/i.test(r + q) ? "whatsapp" : r && r.indexOf(location.host) < 0 ? "other" : "direct";
    S.set("jt-src", src); S.set("jt-land", slug.slice(0, 60));
  }
  function tz() { try { const z = Intl.DateTimeFormat().resolvedOptions().timeZone || ""; return /Kolkata|Calcutta/.test(z) ? "in" : /Kathmandu|Katmandu/.test(z) ? "np" : "xx"; } catch (e) { return "xx"; } }
  function step(name, product) {
    product = String(product || "").toLowerCase().replace(/[^a-z0-9-]/g, "").slice(0, 40);
    const k = "jt-st:" + name + ":" + product; if (S.get(k)) return; S.set(k, "1");
    track("step_" + name, { product: product || slug, source: src });
    let own = false; try { own = !!localStorage.getItem("jt-owner"); } catch (e) { /* */ }
    if (LOCAL && !window.JT_STAT_TEST || own || navigator.webdriver && !window.JT_STAT_TEST) return;
    try { fetch(API, { method: "POST", keepalive: true, headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ action: "stat", k: name, p: product, s: src, l: lang, c: tz(), f: S.get("jt-land") || slug }) }).catch(function () { /* */ }); } catch (e) { /* */ }
  }
  window.jtStep = step;
  // a free kundali that was really made (not just a pressed button): the page then carries the class kn-done
  if (/^kundali(-form)?$/.test(slug)) { const kt = setInterval(function () { if (document.body && document.body.classList.contains("kn-done")) { clearInterval(kt); step("kundali", ""); } }, 1500); }
  const t0 = Date.now(); let human = false;
  function real(e) {
    if (human || e && e.isTrusted === false) return; human = true;
    setTimeout(function () { step("visit", ""); if (PAID.test(slug)) step("report", slug); }, Math.max(0, 8000 - (Date.now() - t0)));
  }
  ["pointerdown", "touchstart", "keydown", "wheel"].forEach(function (n) { addEventListener(n, real, { passive: true, capture: true }); });
  document.addEventListener("submit", function (e) {
    if ((PAID.test(slug) || slug === "kundali-form") && e.target && e.target.closest && e.target.closest("main") && !/promo/i.test(e.target.id || "")) step("form", slug);
  }, true);

  // Taps on WhatsApp, phone, Google review/profile and UPI links
  document.addEventListener("click", function (e) {
    const a = e.target.closest && e.target.closest("a[href]");
    if (a) {
      const href = a.getAttribute("href") || "";
      if (/wa\.me|whatsapp/i.test(href)) { if (/wa\.me\/(91)?9236491389/.test(href)) track("generate_lead", { lead_type: "whatsapp", page: page }); track("whatsapp_click", { page: page, link_text: (a.textContent || "").trim().slice(0, 60) }); }
      else if (/^tel:/i.test(href)) { track("generate_lead", { lead_type: "call", page: page }); track("call_click", { page: page }); }
      else if (/^upi:/i.test(href)) track("upi_app_click", { page: page });
      else if (/g\.page\/r\/|google\.com\/maps|share\.google/i.test(href)) track("google_profile_click", { page: page });
    }
    const b = e.target.closest && e.target.closest("button, [onclick]");
    if (!b) return;
    const oc = b.getAttribute("onclick") || "";
    if (b.hasAttribute("data-jtr-open")) track("review_form_open", { page: page });
    else if (/downloadServerPdfDossier/.test(oc)) track("kundali_pdf_download", { page: page });
    else if (/share\w*OnWhatsApp/.test(oc)) track("share_whatsapp", { page: page });
  }, true);

  // Form submissions
  document.addEventListener("submit", function (e) {
    const id = (e.target && e.target.id) || "";
    if (id === "lifeDossierForm") track("free_kundali_generate", { page: page });
   
    else if (id === "contactForm") track("contact_message", { page: page });
    else if (e.target.closest && e.target.closest(".jtr-modal")) track("review_submit", { page: page });
  }, true);
})();
