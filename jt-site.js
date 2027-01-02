/* Jyotish Tark — shared behaviour: mobile menu, share bar, help bot, offer card. Loaded on every page. */
// ---- UPI payments. Put the UPI ID here — one place for the whole site. ----
// base folder of the site (pages in /en/ load scripts from the parent folder)
window.JT_BASE = (function () { try { var c = document.currentScript; return c && c.src ? c.src.replace(/jt-site\.js[^\/]*$/, "") : ""; } catch (e) { return ""; } })();
window.JT_UPI = window.JT_UPI || { id: "8318513814@ptsbi", name: "Gyanendra Singh Tomar" };
// Dec 2026: every payment goes straight to this UPI ID (QR / UPI app), no account balance. Set true to hide the UPI QR.
window.JT_UPI_OFF = false;
// New Year 2027: ₹27 for every instant report, only on 1 January 2027 (India time). The same dates and products stand in Code.gs (NY); shown by jt-newyear.js
window.JT_NY = { id: "ny2027", start: Date.parse("2027-01-01T00:00:00+05:30"), end: Date.parse("2027-01-02T00:00:00+05:30"), inr: 27, products: ["vastu", "hasta", "kp", "nm", "sampurna", "mobile", "vp", "vivah", "prem", "career", "gochar", "sadesati", "upay", "milan", "vsamay", "santan", "videsh", "shiksha", "upgrade", "family", "mahina", "mahinaek", "naam", "muhurat", "gift", "calendar", "aicall"], on: function (p) { var n = Date.now(); return n >= this.start && n < this.end && (!p || this.products.indexOf(p) >= 0); } };
(function () {
  "use strict";
  function menu() {
    var btn = document.getElementById("menuToggle");
    var nav = document.getElementById("mobileNav");
    if (!btn || !nav || btn.dataset.jtReady) return;
    btn.dataset.jtReady = "1";
    function set(open) {
      nav.classList.toggle("hidden", !open);
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      btn.setAttribute("aria-label", open ? "मेनू बंद करें" : "मेनू खोलें");
    }
    btn.addEventListener("click", function () { set(nav.classList.contains("hidden")); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !nav.classList.contains("hidden")) { set(false); btn.focus(); }
    });
  }

  // "Tools" mega menu in the header: click / Enter opens, hover opens on a mouse, Esc or a click outside closes
  function mega() {
    var box = document.querySelector(".jt-mega"); if (!box || box.dataset.jtReady) return; box.dataset.jtReady = "1";
    var btn = box.querySelector(".jt-mega-btn"), pan = box.querySelector(".jt-mega-panel"), t = 0;
    function set(open) {
      clearTimeout(t); btn.setAttribute("aria-expanded", open ? "true" : "false");
      if (open) { pan.hidden = false; requestAnimationFrame(function () { pan.classList.add("on"); }); }
      else { pan.classList.remove("on"); pan.hidden = true; }
    }
    btn.addEventListener("click", function () { set(pan.hidden); });
    document.addEventListener("click", function (e) { if (!pan.hidden && !box.contains(e.target)) set(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !pan.hidden) { set(false); btn.focus(); } });
    box.addEventListener("focusout", function (e) { if (!box.contains(e.relatedTarget)) set(false); });
    if (window.matchMedia && matchMedia("(hover: hover) and (pointer: fine)").matches) {
      box.addEventListener("mouseenter", function () { clearTimeout(t); t = setTimeout(function () { set(true); }, 120); });
      box.addEventListener("mouseleave", function () { clearTimeout(t); t = setTimeout(function () { set(false); }, 250); });
    }
  }

  var ICON = {
    share: '<path d="M4 12v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7"/><path d="M16 6l-4-4-4 4"/><path d="M12 2v14"/>',
    wa: '<path d="M21 11.5a8.4 8.4 0 0 1-12.4 7.4L3 21l2.1-5.4A8.4 8.4 0 1 1 21 11.5z"/>',
    fb: '<path d="M15 3h-2.5A3.5 3.5 0 0 0 9 6.5V9H7v3.5h2V21h3.5v-8.5H15l.5-3.5h-3V7a1 1 0 0 1 1-1H15z"/>',
    x: '<path d="M4 4l16 16M20 4L4 20"/>',
    tg: '<path d="M21 4L3 11l6 2 2 6 3-4 5 4z"/><path d="M9 13l12-9"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>'
  };
  function svg(k) { return '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICON[k] + '</svg>'; }

  function pageInfo() {
    var c = document.querySelector('link[rel="canonical"]');
    var url = (c && c.href) || location.href.split("#")[0];
    var h1 = document.querySelector("main h1") || document.querySelector("h1");
    var title = (h1 ? h1.textContent : document.title.split("|")[0]).replace(/\s+/g, " ").trim();
    return { url: url, title: title };
  }

  function bar(where) {
    var p = pageInfo();
    var text = p.title + " — Jyotish Tark";
    var e = encodeURIComponent;
    var el = document.createElement("div");
    el.className = "jt-share no-print jt-share-" + where;
    el.setAttribute("role", "group");
    el.setAttribute("aria-label", EN ? "Share this page" : "यह पेज शेयर करें");
    var html = '<span class="jt-share-label">' + (EN ? (where === "end" ? "Found it useful? Share it:" : "Share:") : document.documentElement.lang === "bn" ? "ভালো লাগল? অন্যদেরও পাঠান:" : (where === "end" ? "पसंद आया? दूसरों को भी भेजें:" : "शेयर करें:")) + "</span>";
    if (navigator.share) html += '<button type="button" class="jt-sh jt-sh-native" data-act="native">' + svg("share") + "<span>" + (EN ? "Share" : "शेयर") + "</span></button>";
    html += '<a class="jt-sh jt-sh-wa" href="https://wa.me/?text=' + e(text + "\n" + p.url) + '" target="_blank" rel="noopener" aria-label="WhatsApp पर शेयर करें">' + svg("wa") + "<span>WhatsApp</span></a>";
    html += '<a class="jt-sh" href="https://www.facebook.com/sharer/sharer.php?u=' + e(p.url) + '" target="_blank" rel="noopener" aria-label="Facebook पर शेयर करें">' + svg("fb") + '<span class="jt-sh-t">Facebook</span></a>';
    html += '<a class="jt-sh" href="https://t.me/share/url?url=' + e(p.url) + "&text=" + e(text) + '" target="_blank" rel="noopener" aria-label="Telegram पर शेयर करें">' + svg("tg") + '<span class="jt-sh-t">Telegram</span></a>';
    html += '<a class="jt-sh" href="https://twitter.com/intent/tweet?url=' + e(p.url) + "&text=" + e(text) + '" target="_blank" rel="noopener" aria-label="X (Twitter) पर शेयर करें">' + svg("x") + '<span class="jt-sh-t">X</span></a>';
    html += '<button type="button" class="jt-sh" data-act="copy" aria-label="लिंक कॉपी करें">' + svg("link") + '<span class="jt-sh-t">' + (EN ? "Copy link" : document.documentElement.lang === "bn" ? "লিঙ্ক কপি" : "लिंक कॉपी") + '</span></button>';
    html += '<span class="jt-sh-msg" role="status" aria-live="polite"></span>';
    el.innerHTML = html;
    el.addEventListener("click", function (ev) {
      var b = ev.target.closest("[data-act]");
      if (!b) return;
      var msg = el.querySelector(".jt-sh-msg");
      if (b.dataset.act === "native") {
        navigator.share({ title: p.title, text: text, url: p.url }).catch(function () {});
      } else if (b.dataset.act === "copy") {
        var done = function () { msg.textContent = EN ? "Link copied ✓" : document.documentElement.lang === "bn" ? "লিঙ্ক কপি হয়েছে ✓" : "लिंक कॉपी हो गया ✓"; setTimeout(function () { msg.textContent = ""; }, 2500); };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(p.url).then(done, function () { msg.textContent = p.url; });
        else { msg.textContent = p.url; }
      }
    });
    return el;
  }

  function share() {
    if (document.body.hasAttribute("data-no-share") || document.querySelector(".jt-share")) return;
    var main = document.querySelector("main") || document.body;
    var isHome = /\/(en\/)?(index\.html)?$/.test(location.pathname);
    var h1 = main.querySelector("h1");
    if (h1 && !isHome) {
      var anchor = null, sels = [".rs-hero", ".tt-hero", "section", "header"];
      for (var i = 0; i < sels.length && !anchor; i++) {
        var a = h1.closest(sels[i]);
        if (a && a !== main && !a.contains(main) && a.getBoundingClientRect().height < 900) anchor = a;
      }
      if (!anchor) {
        anchor = h1;
        var nx = h1.nextElementSibling;
        if (nx && nx.getBoundingClientRect().height < 160 && !nx.querySelector("h2,img,article")) anchor = nx;
      }
      // only when it can't push visible content down (PageSpeed CLS): before the first paint, or below the screen
      var painted = false; try { painted = performance.getEntriesByType("paint").length > 0; } catch (e) { painted = true; }
      // (Dec 2026) no share bar at the top any more: on phones it took the first screen before the tool people came for
      void anchor; void painted;
    }
    if (main.tagName === "MAIN") main.appendChild(bar("end"));
  }


  /* ---------- Help bot (menu based, no data stored; booking goes to WhatsApp) ---------- */

  /* ---------- Language: Hindi pages ⇄ English pages (/en/) ----------
     Visitors outside India (time zone not IST) are sent to the English page when one exists;
     everyone can switch with the हिं / EN button, and the choice is remembered. Bots are never redirected. */
  var EN = (document.documentElement.getAttribute("lang") || "").toLowerCase() === "en" && /\/en\//.test(location.pathname);
  var EN_MAP = {"": "en/", "shaadi-mein-deri.html": "en/shaadi-mein-deri.html", "love-marriage-ke-yog.html": "en/love-marriage-ke-yog.html", "aaj-ka-tarot.html": "en/aaj-ka-tarot.html", "personal-tarot-reading.html": "en/personal-tarot-reading.html", "mera-mahina.html": "en/mera-mahina.html", "family-varshphal-2027.html": "en/family-varshphal-2027.html", "shishu-naam-report.html": "en/shishu-naam-report.html", "vyaktigat-muhurat.html": "en/vyaktigat-muhurat.html", "gift-kundali.html": "en/gift-kundali.html", "janm-samay-sudhaar.html": "en/janm-samay-sudhaar.html", "dukaan-calendar-2027.html": "en/dukaan-calendar-2027.html", "payment-done.html": "en/payment-done.html", "jyotish-expert.html": "en/jyotish-expert.html", "kundali-se-poochho.html": "en/kundali-se-poochho.html", "vivah-milan-report.html": "en/vivah-milan-report.html", "prem-report.html": "en/prem-report.html", "numerology.html": "en/numerology.html", "mobile-number-numerology.html": "en/mobile-number-numerology.html", "ank-jyotish.html": "en/ank-jyotish.html", "tarot.html": "en/tarot.html", "index.html": "en/", "consultation.html": "en/consultation.html", "sampurna-kundali.html": "en/sampurna-kundali.html", "kundali-form.html": "en/kundali-form.html", "guna-milan-calculator.html": "en/guna-milan-calculator.html", "mesh-rashifal-2027.html": "en/mesh-rashifal-2027.html", "vrishabh-rashifal-2027.html": "en/vrishabh-rashifal-2027.html", "mithun-rashifal-2027.html": "en/mithun-rashifal-2027.html", "kark-rashifal-2027.html": "en/kark-rashifal-2027.html", "singh-rashifal-2027.html": "en/singh-rashifal-2027.html", "kanya-rashifal-2027.html": "en/kanya-rashifal-2027.html", "tula-rashifal-2027.html": "en/tula-rashifal-2027.html", "vrishchik-rashifal-2027.html": "en/vrishchik-rashifal-2027.html", "dhanu-rashifal-2027.html": "en/dhanu-rashifal-2027.html", "makar-rashifal-2027.html": "en/makar-rashifal-2027.html", "kumbh-rashifal-2027.html": "en/kumbh-rashifal-2027.html", "meen-rashifal-2027.html": "en/meen-rashifal-2027.html", "rashifal-2027.html": "en/rashifal-2027.html", "weekly-rashifal.html": "en/weekly-rashifal.html", "masik-rashifal-december-2026.html": "en/masik-rashifal-december-2026.html", "masik-rashifal-january-2027.html": "en/masik-rashifal-january-2027.html", "rashifal.html": "en/rashifal.html", "mera-2027.html": "en/mera-2027.html", "about.html": "en/about.html", "contact.html": "en/contact.html", "privacy-policy.html": "en/privacy-policy.html", "terms-of-service.html": "en/terms-of-service.html", "refund.html": "en/refund.html", "cancellation.html": "en/cancellation.html", "shipping-and-delivery.html": "en/shipping-and-delivery.html", "disclaimer.html": "en/disclaimer.html", "kundali-milan.html": "en/kundali-milan.html", "jyotish-calculators.html": "en/jyotish-calculators.html", "manglik-dosh-calculator.html": "en/manglik-dosh-calculator.html", "sade-sati-calculator.html": "en/sade-sati-calculator.html", "kaal-sarp-dosh-calculator.html": "en/kaal-sarp-dosh-calculator.html", "naam-akshar-calculator.html": "en/naam-akshar-calculator.html", "nakshatra-list.html": "en/nakshatra-list.html", "payment-success.html": "en/payment-success.html", "payment-failed.html": "en/payment-failed.html", "my-report.html": "en/my-report.html", "account.html": "en/account.html", "birth-sky-poster.html": "en/birth-sky-poster.html", "kp-astrology.html": "en/kp-astrology.html", "prashna-kundali.html": "en/prashna-kundali.html", "hast-rekha.html": "en/hast-rekha.html", "vastu-calculator.html": "en/vastu-calculator.html", "panchang.html": "en/panchang.html", "ekadashi-list.html": "en/ekadashi-list.html", "vivah-muhurat-2027.html": "en/vivah-muhurat-2027.html", "griha-pravesh-muhurat-2027.html": "en/griha-pravesh-muhurat-2027.html", "vahan-kharid-muhurat-2027.html": "en/vahan-kharid-muhurat-2027.html", "mundan-muhurat-2027.html": "en/mundan-muhurat-2027.html", "namkaran-muhurat-2027.html": "en/namkaran-muhurat-2027.html", "shubh-muhurat-2027.html": "en/shubh-muhurat-2027.html", "tyohar-2026.html": "en/tyohar-2026.html", "tyohar-2027.html": "en/tyohar-2027.html", "aja-ekadashi-vrat-katha.html": "en/aja-ekadashi-vrat-katha.html", "amalaki-ekadashi-vrat-katha.html": "en/amalaki-ekadashi-vrat-katha.html", "apara-ekadashi-vrat-katha.html": "en/apara-ekadashi-vrat-katha.html", "devshayani-ekadashi-vrat-katha.html": "en/devshayani-ekadashi-vrat-katha.html", "devuthani-ekadashi-vrat-katha.html": "en/devuthani-ekadashi-vrat-katha.html", "ekadashi-vrat-katha.html": "en/ekadashi-vrat-katha.html", "guruvar-vrat-katha.html": "en/guruvar-vrat-katha.html", "indira-ekadashi-vrat-katha.html": "en/indira-ekadashi-vrat-katha.html", "jaya-ekadashi-vrat-katha.html": "en/jaya-ekadashi-vrat-katha.html", "kamada-ekadashi-vrat-katha.html": "en/kamada-ekadashi-vrat-katha.html", "kamika-ekadashi-vrat-katha.html": "en/kamika-ekadashi-vrat-katha.html", "karva-chauth-vrat-katha.html": "en/karva-chauth-vrat-katha.html", "mangalvar-vrat-katha.html": "en/mangalvar-vrat-katha.html", "mohini-ekadashi-vrat-katha.html": "en/mohini-ekadashi-vrat-katha.html", "mokshada-ekadashi-vrat-katha.html": "en/mokshada-ekadashi-vrat-katha.html", "nirjala-ekadashi-vrat-katha.html": "en/nirjala-ekadashi-vrat-katha.html", "padmini-ekadashi-vrat-katha.html": "en/padmini-ekadashi-vrat-katha.html", "papankusha-ekadashi-vrat-katha.html": "en/papankusha-ekadashi-vrat-katha.html", "papmochani-ekadashi-vrat-katha.html": "en/papmochani-ekadashi-vrat-katha.html", "parama-ekadashi-vrat-katha.html": "en/parama-ekadashi-vrat-katha.html", "parivartini-ekadashi-vrat-katha.html": "en/parivartini-ekadashi-vrat-katha.html", "paush-putrada-ekadashi-vrat-katha.html": "en/paush-putrada-ekadashi-vrat-katha.html", "pradosh-vrat-katha.html": "en/pradosh-vrat-katha.html", "rama-ekadashi-vrat-katha.html": "en/rama-ekadashi-vrat-katha.html", "santoshi-mata-vrat-katha.html": "en/santoshi-mata-vrat-katha.html", "saphala-ekadashi-vrat-katha.html": "en/saphala-ekadashi-vrat-katha.html", "satyanarayan-vrat-katha.html": "en/satyanarayan-vrat-katha.html", "shanivar-vrat-katha.html": "en/shanivar-vrat-katha.html", "shattila-ekadashi-vrat-katha.html": "en/shattila-ekadashi-vrat-katha.html", "shravan-putrada-ekadashi-vrat-katha.html": "en/shravan-putrada-ekadashi-vrat-katha.html", "somvar-vrat-katha.html": "en/somvar-vrat-katha.html", "utpanna-ekadashi-vrat-katha.html": "en/utpanna-ekadashi-vrat-katha.html", "vaibhav-lakshmi-vrat-katha.html": "en/vaibhav-lakshmi-vrat-katha.html", "varuthini-ekadashi-vrat-katha.html": "en/varuthini-ekadashi-vrat-katha.html", "vijaya-ekadashi-vrat-katha.html": "en/vijaya-ekadashi-vrat-katha.html", "yogini-ekadashi-vrat-katha.html": "en/yogini-ekadashi-vrat-katha.html", "budh-ashtam-bhav.html": "en/budh-ashtam-bhav.html", "budh-chaturth-bhav.html": "en/budh-chaturth-bhav.html", "budh-dasham-bhav.html": "en/budh-dasham-bhav.html", "budh-dwadash-bhav.html": "en/budh-dwadash-bhav.html", "budh-dwitiya-bhav.html": "en/budh-dwitiya-bhav.html", "budh-ekadash-bhav.html": "en/budh-ekadash-bhav.html", "budh-navam-bhav.html": "en/budh-navam-bhav.html", "budh-pancham-bhav.html": "en/budh-pancham-bhav.html", "budh-pratham-bhav.html": "en/budh-pratham-bhav.html", "budh-saptam-bhav.html": "en/budh-saptam-bhav.html", "budh-shashth-bhav.html": "en/budh-shashth-bhav.html", "budh-tritiya-bhav.html": "en/budh-tritiya-bhav.html", "chandra-ashtam-bhav.html": "en/chandra-ashtam-bhav.html", "chandra-chaturth-bhav.html": "en/chandra-chaturth-bhav.html", "chandra-dasham-bhav.html": "en/chandra-dasham-bhav.html", "chandra-dwadash-bhav.html": "en/chandra-dwadash-bhav.html", "chandra-dwitiya-bhav.html": "en/chandra-dwitiya-bhav.html", "chandra-ekadash-bhav.html": "en/chandra-ekadash-bhav.html", "chandra-navam-bhav.html": "en/chandra-navam-bhav.html", "chandra-pancham-bhav.html": "en/chandra-pancham-bhav.html", "chandra-pratham-bhav.html": "en/chandra-pratham-bhav.html", "chandra-saptam-bhav.html": "en/chandra-saptam-bhav.html", "chandra-shashth-bhav.html": "en/chandra-shashth-bhav.html", "chandra-tritiya-bhav.html": "en/chandra-tritiya-bhav.html", "guru-ashtam-bhav.html": "en/guru-ashtam-bhav.html", "guru-chaturth-bhav.html": "en/guru-chaturth-bhav.html", "guru-dasham-bhav.html": "en/guru-dasham-bhav.html", "guru-dwadash-bhav.html": "en/guru-dwadash-bhav.html", "guru-dwitiya-bhav.html": "en/guru-dwitiya-bhav.html", "guru-ekadash-bhav.html": "en/guru-ekadash-bhav.html", "guru-navam-bhav.html": "en/guru-navam-bhav.html", "guru-pancham-bhav.html": "en/guru-pancham-bhav.html", "guru-pratham-bhav.html": "en/guru-pratham-bhav.html", "guru-saptam-bhav.html": "en/guru-saptam-bhav.html", "guru-shashth-bhav.html": "en/guru-shashth-bhav.html", "guru-tritiya-bhav.html": "en/guru-tritiya-bhav.html", "ketu-ashtam-bhav.html": "en/ketu-ashtam-bhav.html", "ketu-chaturth-bhav.html": "en/ketu-chaturth-bhav.html", "ketu-dasham-bhav.html": "en/ketu-dasham-bhav.html", "ketu-dwadash-bhav.html": "en/ketu-dwadash-bhav.html", "ketu-dwitiya-bhav.html": "en/ketu-dwitiya-bhav.html", "ketu-ekadash-bhav.html": "en/ketu-ekadash-bhav.html", "ketu-navam-bhav.html": "en/ketu-navam-bhav.html", "ketu-pancham-bhav.html": "en/ketu-pancham-bhav.html", "ketu-pratham-bhav.html": "en/ketu-pratham-bhav.html", "ketu-saptam-bhav.html": "en/ketu-saptam-bhav.html", "ketu-shashth-bhav.html": "en/ketu-shashth-bhav.html", "ketu-tritiya-bhav.html": "en/ketu-tritiya-bhav.html", "mangal-ashtam-bhav.html": "en/mangal-ashtam-bhav.html", "mangal-chaturth-bhav.html": "en/mangal-chaturth-bhav.html", "mangal-dasham-bhav.html": "en/mangal-dasham-bhav.html", "mangal-dwadash-bhav.html": "en/mangal-dwadash-bhav.html", "mangal-dwitiya-bhav.html": "en/mangal-dwitiya-bhav.html", "mangal-ekadash-bhav.html": "en/mangal-ekadash-bhav.html", "mangal-navam-bhav.html": "en/mangal-navam-bhav.html", "mangal-pancham-bhav.html": "en/mangal-pancham-bhav.html", "mangal-pratham-bhav.html": "en/mangal-pratham-bhav.html", "mangal-saptam-bhav.html": "en/mangal-saptam-bhav.html", "mangal-shashth-bhav.html": "en/mangal-shashth-bhav.html", "mangal-tritiya-bhav.html": "en/mangal-tritiya-bhav.html", "rahu-ashtam-bhav.html": "en/rahu-ashtam-bhav.html", "rahu-chaturth-bhav.html": "en/rahu-chaturth-bhav.html", "rahu-dasham-bhav.html": "en/rahu-dasham-bhav.html", "rahu-dwadash-bhav.html": "en/rahu-dwadash-bhav.html", "rahu-dwitiya-bhav.html": "en/rahu-dwitiya-bhav.html", "rahu-ekadash-bhav.html": "en/rahu-ekadash-bhav.html", "rahu-navam-bhav.html": "en/rahu-navam-bhav.html", "rahu-pancham-bhav.html": "en/rahu-pancham-bhav.html", "rahu-pratham-bhav.html": "en/rahu-pratham-bhav.html", "rahu-saptam-bhav.html": "en/rahu-saptam-bhav.html", "rahu-shashth-bhav.html": "en/rahu-shashth-bhav.html", "rahu-tritiya-bhav.html": "en/rahu-tritiya-bhav.html", "shani-ashtam-bhav.html": "en/shani-ashtam-bhav.html", "shani-chaturth-bhav.html": "en/shani-chaturth-bhav.html", "shani-dasham-bhav.html": "en/shani-dasham-bhav.html", "shani-dwadash-bhav.html": "en/shani-dwadash-bhav.html", "shani-dwitiya-bhav.html": "en/shani-dwitiya-bhav.html", "shani-ekadash-bhav.html": "en/shani-ekadash-bhav.html", "shani-navam-bhav.html": "en/shani-navam-bhav.html", "shani-pancham-bhav.html": "en/shani-pancham-bhav.html", "shani-pratham-bhav.html": "en/shani-pratham-bhav.html", "shani-saptam-bhav.html": "en/shani-saptam-bhav.html", "shani-shashth-bhav.html": "en/shani-shashth-bhav.html", "shani-tritiya-bhav.html": "en/shani-tritiya-bhav.html", "shukra-ashtam-bhav.html": "en/shukra-ashtam-bhav.html", "shukra-chaturth-bhav.html": "en/shukra-chaturth-bhav.html", "shukra-dasham-bhav.html": "en/shukra-dasham-bhav.html", "shukra-dwadash-bhav.html": "en/shukra-dwadash-bhav.html", "shukra-dwitiya-bhav.html": "en/shukra-dwitiya-bhav.html", "shukra-ekadash-bhav.html": "en/shukra-ekadash-bhav.html", "shukra-navam-bhav.html": "en/shukra-navam-bhav.html", "shukra-pancham-bhav.html": "en/shukra-pancham-bhav.html", "shukra-pratham-bhav.html": "en/shukra-pratham-bhav.html", "shukra-saptam-bhav.html": "en/shukra-saptam-bhav.html", "shukra-shashth-bhav.html": "en/shukra-shashth-bhav.html", "shukra-tritiya-bhav.html": "en/shukra-tritiya-bhav.html", "surya-ashtam-bhav.html": "en/surya-ashtam-bhav.html", "surya-chaturth-bhav.html": "en/surya-chaturth-bhav.html", "surya-dasham-bhav.html": "en/surya-dasham-bhav.html", "surya-dwadash-bhav.html": "en/surya-dwadash-bhav.html", "surya-dwitiya-bhav.html": "en/surya-dwitiya-bhav.html", "surya-ekadash-bhav.html": "en/surya-ekadash-bhav.html", "surya-navam-bhav.html": "en/surya-navam-bhav.html", "surya-pancham-bhav.html": "en/surya-pancham-bhav.html", "surya-pratham-bhav.html": "en/surya-pratham-bhav.html", "surya-saptam-bhav.html": "en/surya-saptam-bhav.html", "surya-shashth-bhav.html": "en/surya-shashth-bhav.html", "surya-tritiya-bhav.html": "en/surya-tritiya-bhav.html", "grah-bhav-phal.html": "en/grah-bhav-phal.html", "anuradha-nakshatra.html": "en/anuradha-nakshatra.html", "ardra-nakshatra.html": "en/ardra-nakshatra.html", "ashlesha-nakshatra.html": "en/ashlesha-nakshatra.html", "ashwini-nakshatra.html": "en/ashwini-nakshatra.html", "bharani-nakshatra.html": "en/bharani-nakshatra.html", "chitra-nakshatra.html": "en/chitra-nakshatra.html", "dhanishtha-nakshatra.html": "en/dhanishtha-nakshatra.html", "hasta-nakshatra.html": "en/hasta-nakshatra.html", "jyeshtha-nakshatra.html": "en/jyeshtha-nakshatra.html", "krittika-nakshatra.html": "en/krittika-nakshatra.html", "magha-nakshatra.html": "en/magha-nakshatra.html", "mrigashira-nakshatra.html": "en/mrigashira-nakshatra.html", "mula-nakshatra.html": "en/mula-nakshatra.html", "punarvasu-nakshatra.html": "en/punarvasu-nakshatra.html", "purva-ashadha-nakshatra.html": "en/purva-ashadha-nakshatra.html", "purva-bhadrapada-nakshatra.html": "en/purva-bhadrapada-nakshatra.html", "purva-phalguni-nakshatra.html": "en/purva-phalguni-nakshatra.html", "pushya-nakshatra.html": "en/pushya-nakshatra.html", "revati-nakshatra.html": "en/revati-nakshatra.html", "rohini-nakshatra.html": "en/rohini-nakshatra.html", "shatabhisha-nakshatra.html": "en/shatabhisha-nakshatra.html", "shravana-nakshatra.html": "en/shravana-nakshatra.html", "swati-nakshatra.html": "en/swati-nakshatra.html", "uttara-ashadha-nakshatra.html": "en/uttara-ashadha-nakshatra.html", "uttara-bhadrapada-nakshatra.html": "en/uttara-bhadrapada-nakshatra.html", "uttara-phalguni-nakshatra.html": "en/uttara-phalguni-nakshatra.html", "vishakha-nakshatra.html": "en/vishakha-nakshatra.html", "nakshatra-personality.html": "en/nakshatra-personality.html", "gochar-2027.html": "en/gochar-2027.html", "vastu-shastra.html": "en/vastu-shastra.html", "career-astrology.html": "en/career-astrology.html", "planetary-transits.html": "en/planetary-transits.html", "medha-suktam.html": "en/medha-suktam.html", "evil-eye-science-aura.html": "en/evil-eye-science-aura.html", "annapurna-stotra.html": "en/annapurna-stotra.html", "navagraha-stotra.html": "en/navagraha-stotra.html", "dasharath-krit-shani-stotra.html": "en/dasharath-krit-shani-stotra.html", "hanuman-bhakti-sangrah.html": "en/hanuman-bhakti-sangrah.html", "lakshmi-bhakti-sangrah.html": "en/lakshmi-bhakti-sangrah.html", "kaalsarp-dosha-remedies.html": "en/kaalsarp-dosha-remedies.html", "ketu-dosha-remedies.html": "en/ketu-dosha-remedies.html", "pitra-dosha-epigenetics.html": "en/pitra-dosha-epigenetics.html", "nadi-astrology.html": "en/nadi-astrology.html", "nadi-dosha-blood-group.html": "en/nadi-dosha-blood-group.html", "vedic-modern-astrology.html": "en/vedic-modern-astrology.html", "rashifal-2025.html": "en/rashifal-2025.html", "mangal-dosha-nivaran.html": "en/mangal-dosha-nivaran.html", "aditya-hridaya-stotra.html": "en/aditya-hridaya-stotra.html", "shiv-tandav-stotram.html": "en/shiv-tandav-stotram.html", "shiv-kavach.html": "en/shiv-kavach.html", "shree-suktam.html": "en/shree-suktam.html", "narayan-kavach.html": "en/narayan-kavach.html", "durga-saptashati-hindi-pdf.html": "en/durga-saptashati-hindi-pdf.html", "rashifal-2026.html": "en/rashifal-2026.html", "blog.html": "en/blog.html", "career-report.html": "en/career-report.html", "guru-shani-gochar-report.html": "en/guru-shani-gochar-report.html", "reports.html": "en/reports.html", "santan-report.html": "en/santan-report.html", "sarkari-naukri-kab-lagegi.html": "en/sarkari-naukri-kab-lagegi.html", "shani-sade-sati-report.html": "en/shani-sade-sati-report.html", "shiksha-report.html": "en/shiksha-report.html", "upay-report.html": "en/upay-report.html", "videsh-yog-report.html": "en/videsh-yog-report.html", "vivah-samay-report.html": "en/vivah-samay-report.html"};
  function siteRoot() { return location.pathname.replace(/(\/en|\/bn)?\/[^\/]*$/, "/"); }
  var BN_EN = { "": "en/", "index.html": "en/", "kundali.html": "en/kundali-form.html", "rashifal.html": "en/rashifal.html", "kundali-milan.html": "en/guna-milan-calculator.html" , "panjika.html": "en/panchang.html", "tyohar-2027.html": "en/tyohar-2027.html", "manglik.html": "en/manglik-dosh-calculator.html", "sade-sati.html": "en/sade-sati-calculator.html", "mobile-number-numerology.html": "en/mobile-number-numerology.html", "numerology.html": "en/numerology.html", "naam-akshar.html": "en/naam-akshar-calculator.html", "mesh-rashi.html": "en/rashifal.html", "vrishabh-rashi.html": "en/rashifal.html", "mithun-rashi.html": "en/rashifal.html", "kark-rashi.html": "en/rashifal.html", "singh-rashi.html": "en/rashifal.html", "kanya-rashi.html": "en/rashifal.html", "tula-rashi.html": "en/rashifal.html", "vrishchik-rashi.html": "en/rashifal.html", "dhanu-rashi.html": "en/rashifal.html", "makar-rashi.html": "en/rashifal.html", "kumbh-rashi.html": "en/rashifal.html", "meen-rashi.html": "en/rashifal.html" };   // Bengali page -> its English twin
  // sections that exist in Hindi only: their English address is a short "in Hindi for now" page
  var HINDI_ONLY = ["bhakti-sangrah.html"];
  var EN_TITLE = {"mera-mahina.html": "Mera Mahina — your own report every month", "family-varshphal-2027.html": "Family Varshphal 2027", "shishu-naam-report.html": "Baby Name Report", "vyaktigat-muhurat.html": "Personal Muhurat", "gift-kundali.html": "Gift Kundali", "janm-samay-sudhaar.html": "Birth Time Correction", "dukaan-calendar-2027.html": "Shop Calendar 2027", "vivah-milan-report.html": "Marriage Match Report — matching, Mangal dosha and muhurat", "prem-report.html": "Love Life Report — from your birth chart", "numerology.html": "Numerology calculator — birth number, life path, name number", "mobile-number-numerology.html": "Mobile number numerology", "ank-jyotish.html": "Numerology explained — birth number, life path, name number", "tarot.html": "Free tarot card reading", "index.html": "Jyotish Tark — English home", "kundali-form.html": "Free kundali (birth chart)", "sampurna-kundali.html": "Full Kundali Report — 35+ page PDF, ₹299", "guna-milan-calculator.html": "Kundali matching — 36 gunas", "consultation.html": "Talk to the astrologer", "rashifal.html": "Today’s horoscope — all 12 signs", "rashifal-2027.html": "Horoscope 2027 — all 12 signs", "weekly-rashifal.html": "Weekly horoscope", "masik-rashifal-december-2026.html": "Monthly horoscope — December 2026", "masik-rashifal-january-2027.html": "Monthly horoscope — January 2027", "mera-2027.html": "Your 2027 — personal year card", "about.html": "About Jyotish Tark", "contact.html": "Contact", "privacy-policy.html": "Privacy Policy", "terms-of-service.html": "Terms of Service", "refund.html": "Refund Policy", "cancellation.html": "Cancellation Policy", "shipping-and-delivery.html": "Shipping & Delivery", "disclaimer.html": "Disclaimer", "mesh-rashifal-2027.html": "Aries Horoscope 2027", "vrishabh-rashifal-2027.html": "Taurus Horoscope 2027", "mithun-rashifal-2027.html": "Gemini Horoscope 2027", "kark-rashifal-2027.html": "Cancer Horoscope 2027", "singh-rashifal-2027.html": "Leo Horoscope 2027", "kanya-rashifal-2027.html": "Virgo Horoscope 2027", "tula-rashifal-2027.html": "Libra Horoscope 2027", "vrishchik-rashifal-2027.html": "Scorpio Horoscope 2027", "dhanu-rashifal-2027.html": "Sagittarius Horoscope 2027", "makar-rashifal-2027.html": "Capricorn Horoscope 2027", "kumbh-rashifal-2027.html": "Aquarius Horoscope 2027", "meen-rashifal-2027.html": "Pisces Horoscope 2027", "kundali-milan.html": "Kundali matching — the real meaning of 36 gunas, Nadi and Mangal dosha", "jyotish-calculators.html": "Free astrology calculators", "manglik-dosh-calculator.html": "Mangal dosha calculator — am I manglik?", "sade-sati-calculator.html": "Shani Sade Sati calculator", "kaal-sarp-dosh-calculator.html": "Kaal Sarp dosha calculator", "naam-akshar-calculator.html": "Name letter calculator and baby names by nakshatra", "nakshatra-list.html": "The 27 nakshatras", "payment-success.html": "Payment received", "payment-failed.html": "Payment not completed", "my-report.html": "My report", "account.html": "My account", "birth-sky-poster.html": "Birth sky poster", "kp-astrology.html": "KP astrology — free KP kundali and detailed KP report", "vastu-calculator.html": "Vastu Calculator — check your home for free", "hast-rekha.html": "Palm Reading — match your hand with pictures", "prashna-kundali.html": "Prashna Kundali — ask one question, no birth time", "panchang.html": "Panchang today — tithi, nakshatra, Rahu Kaal, muhurat", "ekadashi-list.html": "Ekadashi list 2026–2027 — all dates", "vivah-muhurat-2027.html": "Vivah muhurat 2027 — wedding dates", "griha-pravesh-muhurat-2027.html": "Griha pravesh muhurat 2027", "vahan-kharid-muhurat-2027.html": "Vehicle purchase muhurat 2027", "mundan-muhurat-2027.html": "Mundan muhurat 2027", "namkaran-muhurat-2027.html": "Namkaran muhurat 2027", "shubh-muhurat-2027.html": "Shubh muhurat 2027", "tyohar-2026.html": "Festivals 2026 (November–December)", "tyohar-2027.html": "Festivals 2027 (January–March)", "aja-ekadashi-vrat-katha.html": "Aja Ekadashi vrat katha", "amalaki-ekadashi-vrat-katha.html": "Amalaki Ekadashi vrat katha", "apara-ekadashi-vrat-katha.html": "Apara Ekadashi vrat katha", "devshayani-ekadashi-vrat-katha.html": "Devshayani Ekadashi vrat katha", "devuthani-ekadashi-vrat-katha.html": "Devuthani Ekadashi vrat katha", "ekadashi-vrat-katha.html": "Ekadashi vrat katha", "guruvar-vrat-katha.html": "Guruvar (Thursday) vrat katha", "indira-ekadashi-vrat-katha.html": "Indira Ekadashi vrat katha", "jaya-ekadashi-vrat-katha.html": "Jaya Ekadashi vrat katha", "kamada-ekadashi-vrat-katha.html": "Kamada Ekadashi vrat katha", "kamika-ekadashi-vrat-katha.html": "Kamika Ekadashi vrat katha", "karva-chauth-vrat-katha.html": "Karva Chauth vrat katha", "mangalvar-vrat-katha.html": "Mangalvar (Tuesday) vrat katha", "mohini-ekadashi-vrat-katha.html": "Mohini Ekadashi vrat katha", "mokshada-ekadashi-vrat-katha.html": "Mokshada Ekadashi vrat katha", "nirjala-ekadashi-vrat-katha.html": "Nirjala Ekadashi vrat katha", "padmini-ekadashi-vrat-katha.html": "Padmini Ekadashi vrat katha", "papankusha-ekadashi-vrat-katha.html": "Papankusha Ekadashi vrat katha", "papmochani-ekadashi-vrat-katha.html": "Papmochani Ekadashi vrat katha", "parama-ekadashi-vrat-katha.html": "Parama Ekadashi vrat katha", "parivartini-ekadashi-vrat-katha.html": "Parivartini Ekadashi vrat katha", "paush-putrada-ekadashi-vrat-katha.html": "Paush Putrada Ekadashi vrat katha", "pradosh-vrat-katha.html": "Pradosh vrat katha", "rama-ekadashi-vrat-katha.html": "Rama Ekadashi vrat katha", "santoshi-mata-vrat-katha.html": "Santoshi Mata vrat katha", "saphala-ekadashi-vrat-katha.html": "Saphala Ekadashi vrat katha", "satyanarayan-vrat-katha.html": "Satyanarayan vrat katha", "shanivar-vrat-katha.html": "Shanivar vrat katha", "shattila-ekadashi-vrat-katha.html": "Shattila Ekadashi vrat katha", "shravan-putrada-ekadashi-vrat-katha.html": "Shravan Putrada Ekadashi vrat katha", "somvar-vrat-katha.html": "Somvar (Monday) vrat katha", "utpanna-ekadashi-vrat-katha.html": "Utpanna Ekadashi vrat katha", "vaibhav-lakshmi-vrat-katha.html": "Vaibhav Lakshmi vrat katha", "varuthini-ekadashi-vrat-katha.html": "Varuthini Ekadashi vrat katha", "vijaya-ekadashi-vrat-katha.html": "Vijaya Ekadashi vrat katha", "yogini-ekadashi-vrat-katha.html": "Yogini Ekadashi vrat katha", "budh-ashtam-bhav.html": "Mercury in the 8th house", "budh-chaturth-bhav.html": "Mercury in the 4th house", "budh-dasham-bhav.html": "Mercury in the 10th house", "budh-dwadash-bhav.html": "Mercury in the 12th house", "budh-dwitiya-bhav.html": "Mercury in the 2nd house", "budh-ekadash-bhav.html": "Mercury in the 11th house", "budh-navam-bhav.html": "Mercury in the 9th house", "budh-pancham-bhav.html": "Mercury in the 5th house", "budh-pratham-bhav.html": "Mercury in the 1st house", "budh-saptam-bhav.html": "Mercury in the 7th house", "budh-shashth-bhav.html": "Mercury in the 6th house", "budh-tritiya-bhav.html": "Mercury in the 3rd house", "chandra-ashtam-bhav.html": "Moon in the 8th house", "chandra-chaturth-bhav.html": "Moon in the 4th house", "chandra-dasham-bhav.html": "Moon in the 10th house", "chandra-dwadash-bhav.html": "Moon in the 12th house", "chandra-dwitiya-bhav.html": "Moon in the 2nd house", "chandra-ekadash-bhav.html": "Moon in the 11th house", "chandra-navam-bhav.html": "Moon in the 9th house", "chandra-pancham-bhav.html": "Moon in the 5th house", "chandra-pratham-bhav.html": "Moon in the 1st house", "chandra-saptam-bhav.html": "Moon in the 7th house", "chandra-shashth-bhav.html": "Moon in the 6th house", "chandra-tritiya-bhav.html": "Moon in the 3rd house", "guru-ashtam-bhav.html": "Jupiter in the 8th house", "guru-chaturth-bhav.html": "Jupiter in the 4th house", "guru-dasham-bhav.html": "Jupiter in the 10th house", "guru-dwadash-bhav.html": "Jupiter in the 12th house", "guru-dwitiya-bhav.html": "Jupiter in the 2nd house", "guru-ekadash-bhav.html": "Jupiter in the 11th house", "guru-navam-bhav.html": "Jupiter in the 9th house", "guru-pancham-bhav.html": "Jupiter in the 5th house", "guru-pratham-bhav.html": "Jupiter in the 1st house", "guru-saptam-bhav.html": "Jupiter in the 7th house", "guru-shashth-bhav.html": "Jupiter in the 6th house", "guru-tritiya-bhav.html": "Jupiter in the 3rd house", "ketu-ashtam-bhav.html": "Ketu in the 8th house", "ketu-chaturth-bhav.html": "Ketu in the 4th house", "ketu-dasham-bhav.html": "Ketu in the 10th house", "ketu-dwadash-bhav.html": "Ketu in the 12th house", "ketu-dwitiya-bhav.html": "Ketu in the 2nd house", "ketu-ekadash-bhav.html": "Ketu in the 11th house", "ketu-navam-bhav.html": "Ketu in the 9th house", "ketu-pancham-bhav.html": "Ketu in the 5th house", "ketu-pratham-bhav.html": "Ketu in the 1st house", "ketu-saptam-bhav.html": "Ketu in the 7th house", "ketu-shashth-bhav.html": "Ketu in the 6th house", "ketu-tritiya-bhav.html": "Ketu in the 3rd house", "mangal-ashtam-bhav.html": "Mars in the 8th house", "mangal-chaturth-bhav.html": "Mars in the 4th house", "mangal-dasham-bhav.html": "Mars in the 10th house", "mangal-dwadash-bhav.html": "Mars in the 12th house", "mangal-dwitiya-bhav.html": "Mars in the 2nd house", "mangal-ekadash-bhav.html": "Mars in the 11th house", "mangal-navam-bhav.html": "Mars in the 9th house", "mangal-pancham-bhav.html": "Mars in the 5th house", "mangal-pratham-bhav.html": "Mars in the 1st house", "mangal-saptam-bhav.html": "Mars in the 7th house", "mangal-shashth-bhav.html": "Mars in the 6th house", "mangal-tritiya-bhav.html": "Mars in the 3rd house", "rahu-ashtam-bhav.html": "Rahu in the 8th house", "rahu-chaturth-bhav.html": "Rahu in the 4th house", "rahu-dasham-bhav.html": "Rahu in the 10th house", "rahu-dwadash-bhav.html": "Rahu in the 12th house", "rahu-dwitiya-bhav.html": "Rahu in the 2nd house", "rahu-ekadash-bhav.html": "Rahu in the 11th house", "rahu-navam-bhav.html": "Rahu in the 9th house", "rahu-pancham-bhav.html": "Rahu in the 5th house", "rahu-pratham-bhav.html": "Rahu in the 1st house", "rahu-saptam-bhav.html": "Rahu in the 7th house", "rahu-shashth-bhav.html": "Rahu in the 6th house", "rahu-tritiya-bhav.html": "Rahu in the 3rd house", "shani-ashtam-bhav.html": "Saturn in the 8th house", "shani-chaturth-bhav.html": "Saturn in the 4th house", "shani-dasham-bhav.html": "Saturn in the 10th house", "shani-dwadash-bhav.html": "Saturn in the 12th house", "shani-dwitiya-bhav.html": "Saturn in the 2nd house", "shani-ekadash-bhav.html": "Saturn in the 11th house", "shani-navam-bhav.html": "Saturn in the 9th house", "shani-pancham-bhav.html": "Saturn in the 5th house", "shani-pratham-bhav.html": "Saturn in the 1st house", "shani-saptam-bhav.html": "Saturn in the 7th house", "shani-shashth-bhav.html": "Saturn in the 6th house", "shani-tritiya-bhav.html": "Saturn in the 3rd house", "shukra-ashtam-bhav.html": "Venus in the 8th house", "shukra-chaturth-bhav.html": "Venus in the 4th house", "shukra-dasham-bhav.html": "Venus in the 10th house", "shukra-dwadash-bhav.html": "Venus in the 12th house", "shukra-dwitiya-bhav.html": "Venus in the 2nd house", "shukra-ekadash-bhav.html": "Venus in the 11th house", "shukra-navam-bhav.html": "Venus in the 9th house", "shukra-pancham-bhav.html": "Venus in the 5th house", "shukra-pratham-bhav.html": "Venus in the 1st house", "shukra-saptam-bhav.html": "Venus in the 7th house", "shukra-shashth-bhav.html": "Venus in the 6th house", "shukra-tritiya-bhav.html": "Venus in the 3rd house", "surya-ashtam-bhav.html": "Sun in the 8th house", "surya-chaturth-bhav.html": "Sun in the 4th house", "surya-dasham-bhav.html": "Sun in the 10th house", "surya-dwadash-bhav.html": "Sun in the 12th house", "surya-dwitiya-bhav.html": "Sun in the 2nd house", "surya-ekadash-bhav.html": "Sun in the 11th house", "surya-navam-bhav.html": "Sun in the 9th house", "surya-pancham-bhav.html": "Sun in the 5th house", "surya-pratham-bhav.html": "Sun in the 1st house", "surya-saptam-bhav.html": "Sun in the 7th house", "surya-shashth-bhav.html": "Sun in the 6th house", "surya-tritiya-bhav.html": "Sun in the 3rd house", "grah-bhav-phal.html": "Planets in Houses", "anuradha-nakshatra.html": "Anuradha Nakshatra", "ardra-nakshatra.html": "Ardra Nakshatra", "ashlesha-nakshatra.html": "Ashlesha Nakshatra", "ashwini-nakshatra.html": "Ashwini Nakshatra", "bharani-nakshatra.html": "Bharani Nakshatra", "chitra-nakshatra.html": "Chitra Nakshatra", "dhanishtha-nakshatra.html": "Dhanishtha Nakshatra", "hasta-nakshatra.html": "Hasta Nakshatra", "jyeshtha-nakshatra.html": "Jyeshtha Nakshatra", "krittika-nakshatra.html": "Krittika Nakshatra", "magha-nakshatra.html": "Magha Nakshatra", "mrigashira-nakshatra.html": "Mrigashira Nakshatra", "mula-nakshatra.html": "Mool Nakshatra", "punarvasu-nakshatra.html": "Punarvasu Nakshatra", "purva-ashadha-nakshatra.html": "Purvashadha Nakshatra", "purva-bhadrapada-nakshatra.html": "Purva Bhadrapada Nakshatra", "purva-phalguni-nakshatra.html": "Purva Phalguni Nakshatra", "pushya-nakshatra.html": "Pushya Nakshatra", "revati-nakshatra.html": "Revati Nakshatra", "rohini-nakshatra.html": "Rohini Nakshatra", "shatabhisha-nakshatra.html": "Shatabhisha Nakshatra", "shravana-nakshatra.html": "Shravan Nakshatra", "swati-nakshatra.html": "Swati Nakshatra", "uttara-ashadha-nakshatra.html": "Uttarashadha Nakshatra", "uttara-bhadrapada-nakshatra.html": "Uttara Bhadrapada Nakshatra", "uttara-phalguni-nakshatra.html": "Uttara Phalguni Nakshatra", "vishakha-nakshatra.html": "Vishakha Nakshatra", "nakshatra-personality.html": "Which Is Your Birth Nakshatra?", "gochar-2027.html": "Planetary Transits 2027: Saturn, Jupiter, Rahu-Ketu, Mars — All Dates and the Effect on Each Sign", "vastu-shastra.html": "Vastu Shastra: Directions of the Home, Energy and Simple Remedies", "career-astrology.html": "How to Read Career in the Kundali"};
  try { window.JT_EN = { map: EN_MAP, hindiOnly: HINDI_ONLY, root: siteRoot(), titles: EN_TITLE }; } catch (e) { /* */ }
  var EN_RX = /^(masik-rashifal(-[a-z]+-20[0-9]+)?|aaj-ka-panchang-[a-z0-9-]+|[a-z]+-lagna|lagna|tarot-[a-z0-9-]+|(yes-no|love|ex-back|career|marriage|7-card)-tarot)\.html$/; // page families that all have English copies
  function enFor(file) { // English address for a Hindi page
    if (Object.prototype.hasOwnProperty.call(EN_MAP, file)) return siteRoot() + EN_MAP[file];
    if (EN_RX.test(file)) return siteRoot() + "en/" + file;
    if (HINDI_ONLY.indexOf(file) >= 0) return siteRoot() + "en/" + file;
    return siteRoot() + "en/hindi-only.html?p=" + encodeURIComponent(file);
  }
  function langPair() {
    var file = location.pathname.split("/").pop() || "";
    if (EN && HINDI_ONLY.indexOf(file) >= 0) return { hi: siteRoot() + file, en: null };
    if (EN && file === "hindi-only.html") { var q = (new URLSearchParams(location.search).get("p") || "").replace(/^\/+/, ""); return /^[a-z0-9][a-z0-9\-\/]*\.html$/i.test(q) ? { hi: siteRoot() + q, en: null } : null; }
    if (EN) { var hi = document.querySelector('link[rel="alternate"][hreflang="hi"]'); if (!hi) return null; var u = hi.getAttribute("href"); try { u = new URL(u, location.href).pathname; } catch (e) { /* */ } return { hi: u, en: null }; }
    return Object.prototype.hasOwnProperty.call(EN_MAP, file) || EN_RX.test(file) ? { hi: null, en: enFor(file) } : null;
  }
  function langPref(v) { try { if (v) localStorage.setItem("jt_lang", v); return localStorage.getItem("jt_lang") || ""; } catch (e) { return ""; } }
  function langAuto() {
    if (/^\/bn\//.test(location.pathname)) return;   // a Bengali page is never switched by itself
    if (/bot|crawl|spider|slurp|lighthouse|headless|preview/i.test(navigator.userAgent || "")) return;
    if (/[?&]lang=/.test(location.search)) return;
    var pref = langPref(), india = true;
    if (pref === "bn") { var bt = langTargets(); if (bt.twin) location.replace(bt.bn + location.hash); return; }   // chose Bengali: go to the Bengali twin where one exists
    var pair = langPair(); if (!pair) return;
    try { india = /Calcutta|Kolkata/.test(Intl.DateTimeFormat().resolvedOptions().timeZone || ""); } catch (e) { /* */ }
    if (!EN && pair.en && (pref === "en" || (!pref && !india))) location.replace(pair.en + location.hash);
    else if (EN && pair.hi && pref === "hi") location.replace(pair.hi + location.hash);
  }
  // Bengali twins: only these pages exist in Bengali so far; anything else goes to the Bengali home
  var BN_OF = { "": "bn/", "index.html": "bn/", "kundali-form.html": "bn/kundali.html", "rashifal.html": "bn/rashifal.html", "guna-milan-calculator.html": "bn/kundali-milan.html", "kundali-milan.html": "bn/kundali-milan.html", "panchang.html": "bn/panjika.html", "aaj-ka-panchang-kolkata.html": "bn/panjika.html", "tyohar-2027.html": "bn/tyohar-2027.html", "manglik-dosh-calculator.html": "bn/manglik.html", "sade-sati-calculator.html": "bn/sade-sati.html", "mobile-number-numerology.html": "bn/mobile-number-numerology.html", "numerology.html": "bn/numerology.html", "naam-akshar-calculator.html": "bn/naam-akshar.html", "mesh-rashi.html": "bn/mesh-rashi.html", "vrishabh-rashi.html": "bn/vrishabh-rashi.html", "mithun-rashi.html": "bn/mithun-rashi.html", "kark-rashi.html": "bn/kark-rashi.html", "singh-rashi.html": "bn/singh-rashi.html", "kanya-rashi.html": "bn/kanya-rashi.html", "tula-rashi.html": "bn/tula-rashi.html", "vrishchik-rashi.html": "bn/vrishchik-rashi.html", "dhanu-rashi.html": "bn/dhanu-rashi.html", "makar-rashi.html": "bn/makar-rashi.html", "kumbh-rashi.html": "bn/kumbh-rashi.html", "meen-rashi.html": "bn/meen-rashi.html" };
  var BN_HI = { "": "", "index.html": "", "kundali.html": "kundali-form.html", "rashifal.html": "rashifal.html", "kundali-milan.html": "guna-milan-calculator.html", "panjika.html": "panchang.html", "tyohar-2027.html": "tyohar-2027.html", "manglik.html": "manglik-dosh-calculator.html", "sade-sati.html": "sade-sati-calculator.html", "mobile-number-numerology.html": "mobile-number-numerology.html", "numerology.html": "numerology.html", "naam-akshar.html": "naam-akshar-calculator.html", "mesh-rashi.html": "mesh-rashi.html", "vrishabh-rashi.html": "vrishabh-rashi.html", "mithun-rashi.html": "mithun-rashi.html", "kark-rashi.html": "kark-rashi.html", "singh-rashi.html": "singh-rashi.html", "kanya-rashi.html": "kanya-rashi.html", "tula-rashi.html": "tula-rashi.html", "vrishchik-rashi.html": "vrishchik-rashi.html", "dhanu-rashi.html": "dhanu-rashi.html", "makar-rashi.html": "makar-rashi.html", "kumbh-rashi.html": "kumbh-rashi.html", "meen-rashi.html": "meen-rashi.html" };
  // Bengali pages with the same file name as the Hindi page; the list is written by tools/bn/build.py
  var BN_SAME = ["7-card-tarot.html", "aaj-ka-tarot.html", "about.html", "account.html", "birth-sky-poster.html", "career-report.html", "career-tarot.html", "consultation.html", "contact.html", "dukaan-calendar-2027.html", "ex-back-tarot.html", "family-varshphal-2027.html", "gift-kundali.html", "gochar-2027.html", "griha-pravesh-muhurat-2027.html", "guru-gochar-2027.html", "guru-shani-gochar-report.html", "janm-samay-sudhaar.html", "jyotish-calculators.html", "jyotish-expert.html", "kaal-sarp-dosh-calculator.html", "kp-astrology.html", "kundali-se-poochho.html", "love-marriage-ke-yog.html", "love-tarot.html", "mangal-gochar-2027.html", "marriage-tarot.html", "masik-rashifal.html", "mera-2027.html", "mera-mahina.html", "mundan-muhurat-2027.html", "my-report.html", "nakshatra-personality.html", "namkaran-muhurat-2027.html", "numerology.html", "personal-tarot-reading.html", "prashna-kundali.html", "prem-report.html", "rahu-ketu-gochar-2027.html", "rashifal.html", "reports.html", "sampurna-kundali.html", "santan-report.html", "sarkari-naukri-kab-lagegi.html", "shaadi-mein-deri.html", "shani-gochar-2027.html", "shani-sade-sati-report.html", "shiksha-report.html", "shishu-naam-report.html", "shubh-muhurat-2027.html", "tarot.html", "upay-report.html", "vahan-kharid-muhurat-2027.html", "videsh-yog-report.html", "vivah-milan-report.html", "vivah-muhurat-2027.html", "vivah-samay-report.html", "vyaktigat-muhurat.html", "weekly-rashifal.html", "yes-no-tarot.html", "vastu-calculator.html", "hast-rekha.html"];
  BN_SAME.forEach(function (f) { BN_OF[f] = "bn/" + f; BN_HI[f] = f; BN_EN[f] = enFor(f).slice(siteRoot().length); });
  var BN_RX = /^(masik-rashifal-[a-z]+-20[0-9]+|([a-z]+-)?lagna|[a-z-]+-nakshatra|nakshatra-list|tarot-[a-z-]+|([a-z]+-[a-z]+-)?rashi-jodi|([a-z]+-)?rashifal-2027|rashi|[a-z0-9-]+-bhav|grah-bhav-phal)\.html$/;   // page families that all have Bengali copies (same pattern as FAM in tools/bn/build.py)
  function langTargets() {
    var f = location.pathname.split("/").pop() || "", bn = /^\/bn\//.test(location.pathname), pair = langPair();
    var hi = bn ? siteRoot() + (BN_HI[f] != null ? BN_HI[f] : BN_RX.test(f) ? f : "") : EN ? ((pair && pair.hi) || siteRoot()) : location.pathname;
    var en = bn ? (BN_RX.test(f) ? enFor(f) : siteRoot() + (BN_EN[f] || "en/")) : EN ? location.pathname : ((pair && pair.en) || enFor(f || "index.html"));
    var b = bn ? location.pathname : siteRoot() + (BN_OF[f] || (BN_RX.test(f) ? "bn/" + f : "bn/"));
    return { cur: bn ? "bn" : EN ? "en" : "hi", hi: hi, en: en, bn: b, twin: !bn && (BN_RX.test(f) || Object.prototype.hasOwnProperty.call(BN_OF, f)) };
  }
  function langToggle() {
    var row = document.querySelector(".jt-header-row"); if (!row || document.getElementById("jtLang")) return;
    var T = langTargets(), a = document.createElement("a"), menu = null;
    var NAME = { hi: "हिंदी", en: "English", bn: "বাংলা" }, SHORT = { hi: "हिं", en: "EN", bn: "বাং" };
    a.id = "jtLang"; a.className = "jt-lang no-print"; a.href = T.cur === "en" ? T.hi : T.en;
    a.innerHTML = SHORT[T.cur] + '<span class="jt-lang-c" aria-hidden="true">▾</span>';
    a.setAttribute("aria-label", "भाषा / Language / ভাষা: " + NAME[T.cur]); a.setAttribute("aria-haspopup", "true"); a.setAttribute("aria-expanded", "false");
    function close() { if (menu) { menu.remove(); menu = null; a.setAttribute("aria-expanded", "false"); } }
    a.addEventListener("click", function (e) {
      e.preventDefault(); if (menu) return close();
      var r = a.getBoundingClientRect();
      menu = document.createElement("div"); menu.className = "jt-lang-m no-print"; menu.setAttribute("role", "menu");
      menu.style.top = Math.round(r.bottom + 6) + "px"; menu.style.right = Math.max(8, Math.round(window.innerWidth - r.right)) + "px";
      menu.innerHTML = ["hi", "en", "bn"].map(function (k) {
        return '<a role="menuitem" lang="' + k + '" data-l="' + k + '" href="' + T[k] + '"' + (k === T.cur ? ' aria-current="true"' : "") + ">" + NAME[k] + (k === T.cur ? " ✓" : "") + "</a>";
      }).join("");
      menu.addEventListener("click", function (ev) {
        var it = ev.target.closest("[data-l]"); if (!it) return;
        if (it.dataset.l === T.cur) { ev.preventDefault(); close(); return; }
        langPref(it.dataset.l); try { if (window.gtag) window.gtag("event", "lang_switch", { to: it.dataset.l }); } catch (x) { /* */ }
      });
      document.body.appendChild(menu); a.setAttribute("aria-expanded", "true");
      var first = menu.querySelector("a:not([aria-current])"); if (first) try { first.focus({ preventScroll: true }); } catch (x) { /* */ }
    });
    document.addEventListener("click", function (e) { if (menu && !menu.contains(e.target) && !a.contains(e.target)) close(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });
    window.addEventListener("scroll", close, { passive: true }); window.addEventListener("resize", close);
    var st = document.createElement("style");
    st.textContent = ".jt-lang{display:inline-flex;align-items:center;justify-content:center;min-width:44px;min-height:38px;padding:0 10px;margin-left:auto;margin-right:8px;border:1.5px solid #B8892B;border-radius:10px;color:#7A1F1F;font:700 14px Mukta,system-ui,sans-serif;text-decoration:none;background:#fff;flex:0 0 auto}.jt-lang:hover{background:#FBF1DC}.jt-lang-c{font-size:10px;margin-left:3px}@media(max-width:480px){.jt-lang-c{display:none}}.jt-lang-m{position:fixed;z-index:10000;min-width:150px;background:#fff;border:1px solid #EADFC9;border-radius:12px;box-shadow:0 12px 28px rgba(43,24,16,.18);padding:6px;display:flex;flex-direction:column}.jt-lang-m a{padding:11px 14px;border-radius:8px;color:#4A1230;font:600 16px Mukta,'Hind Siliguri',system-ui,sans-serif;text-decoration:none}.jt-lang-m a:hover,.jt-lang-m a:focus{background:#FBF1DC;outline:none}.jt-lang-m a[aria-current]{color:#7A1F1F;font-weight:800}@media(min-width:1101px){.jt-lang{order:5;margin-left:10px;margin-right:0}}";
    document.head.appendChild(st);
    var btn = document.getElementById("menuToggle");
    if (btn && btn.parentNode === row) row.insertBefore(a, btn); else row.appendChild(a);
  }
  try { langAuto(); } catch (e) { /* */ }

  // ---------- account button in the header (Google sign-in lives on account.html) ----------
  function acct() { try { return JSON.parse(localStorage.getItem("jt-acct") || "null"); } catch (e) { return null; } }
  function acctBtn() {
    var row = document.querySelector(".jt-header-row"); if (!row) return;
    var a = document.getElementById("jtAcc");
    if (!a) {
      a = document.createElement("a"); a.id = "jtAcc"; a.className = "jt-acc no-print";
      a.href = siteRoot() + (EN ? "en/" : "") + "account.html";
      var st = document.createElement("style");
      st.textContent = ".jt-acc{display:inline-flex;align-items:center;gap:6px;min-height:38px;padding:0 12px 0 4px;margin-right:8px;border:1.5px solid #E2CFA6;border-radius:999px;background:#fff;color:#7A1F1F;font:700 14px Mukta,system-ui,sans-serif;text-decoration:none;flex:0 0 auto;white-space:nowrap}" +
        ".jt-acc:hover{background:#FBF1DC}.jt-acc i{width:30px;height:30px;border-radius:50%;display:grid;place-items:center;background:#7A1F1F;color:#fff;font-style:normal;overflow:hidden}.jt-acc i img{width:100%;height:100%;object-fit:cover}" +
        "@media(min-width:1101px){.jt-acc{order:6;margin:0 0 0 10px}}@media(min-width:640px) and (max-width:1100px){.jt-acc{margin-left:auto;padding:0 4px}.jt-acc span{display:none}.jt-acc~.jt-lang{margin-left:0}}@media(max-width:639px){.jt-header-row>.jt-acc{display:none}}" +
        ".jt-acc-m{display:flex!important;align-items:center;gap:10px;margin:0 0 8px;padding:10px 12px!important;border:1.5px solid #E2CFA6;border-radius:14px;background:#FFF8EA;font-weight:700;color:#7A1F1F!important}.jt-acc-m i{width:30px;height:30px;border-radius:50%;display:grid;place-items:center;background:#7A1F1F;color:#fff;font-style:normal;overflow:hidden;flex:none}.jt-acc-m i img{width:100%;height:100%;object-fit:cover}.jt-acc-m small{display:block;font-weight:500;color:#7A6656;font-size:12.5px}";
      document.head.appendChild(st);
      var lang = document.getElementById("jtLang"), btn = document.getElementById("menuToggle");
      if (lang && lang.parentNode === row) row.insertBefore(a, lang); else if (btn && btn.parentNode === row) row.insertBefore(a, btn); else row.appendChild(a);
    }
    var mn = document.getElementById("mobileNav"), m = document.getElementById("jtAccM");
    if (mn && !m) { m = document.createElement("a"); m.id = "jtAccM"; m.className = "jt-acc-m"; m.href = a.href; mn.insertBefore(m, mn.firstChild); }
    var u = acct(), user = u && u.user;
    if (m) m.innerHTML = user ? "<i>" + (user.photo ? '<img src="' + esc(user.photo) + '" alt="" referrerpolicy="no-referrer">' : esc(String(user.name || "?").charAt(0))) + "</i><span>" + esc(String(user.name || "").split(" ")[0]) + "<small>" + (EN ? "My account — reports and charts" : "मेरा खाता — रिपोर्ट और कुंडलियाँ") + "</small></span>"
      : '<i>👤</i><span>' + (EN ? "Sign in with Google" : document.documentElement.lang === "bn" ? "Google দিয়ে লগইন করুন" : "Google से लॉगिन करें") + "<small>" + (EN ? "Save your charts and reports" : document.documentElement.lang === "bn" ? "নিজের কুণ্ডলী ও রিপোর্ট সেভ করুন" : "अपनी कुंडलियाँ और रिपोर्ट सहेजें") + "</small></span>";
    if (user) {
      var nm = String(user.name || user.email || "").trim(), ch = esc(nm.charAt(0).toUpperCase() || "?");
      a.innerHTML = "<i>" + (user.photo ? '<img src="' + esc(user.photo) + '" alt="" referrerpolicy="no-referrer">' : ch) + "</i><span>" + esc(nm.split(" ")[0] || (EN ? "Account" : "खाता")) + "</span>";
      a.setAttribute("aria-label", EN ? "My account" : "मेरा खाता");
    } else {
      a.innerHTML = '<i><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg></i><span>' + (EN ? "Sign in" : document.documentElement.lang === "bn" ? "লগইন" : "लॉगिन") + "</span>";
      a.setAttribute("aria-label", EN ? "Sign in — save your charts and reports" : document.documentElement.lang === "bn" ? "লগইন — কুণ্ডলী ও রিপোর্ট সেভ করুন" : "लॉगिन — अपनी कुंडलियाँ और रिपोर्ट सहेजें");
    }
  }
  window.addEventListener("jt-acct", function () { try { acctBtn(); } catch (e) { /* */ } });
  function acctLoad() { if (acct() && !window.JTACC && !document.querySelector('script[src*="jt-account.js"]')) { var s = document.createElement("script"); s.src = siteRoot() + "jt-account.js?v=18"; s.defer = true; document.head.appendChild(s); } }

  var WA = "919236491389";
  // ---------- simple UPI box (consultation, any old payment-form link) ----------
  // o: {amount (0 = customer chooses), title, msg (WhatsApp text sent after paying)}
  var UPI_FORMS = { audiocall15: [301, "ऑडियो कॉल · 15 मिनट"], audiocall30: [501, "ऑडियो कॉल · 30 मिनट"], audiocall60: [901, "ऑडियो कॉल · 1 घंटा"], videocall30: [1101, "वीडियो कॉल · 30 मिनट"], videocall60: [2101, "वीडियो कॉल · 1 घंटा"], call30kundali: [1101, "सम्पूर्ण कुंडली + ज्योतिषी की जाँच + 30 मिनट कॉल"], remedy: [199, "उपाय (WhatsApp संदेश)"], personalmeeting: [11000, "व्यक्तिगत भेंट"], homevisit: [21000, "ज्योतिषी आपके स्थान पर"], jyotishtarkkp: [299, "KP रिपोर्ट"], jyotishtarknumerology: [299, "अंक ज्योतिष रिपोर्ट"], sampurnakundali: [1101, "सम्पूर्ण कुंडली"], jyotishtarkprashna: [101, "एक प्रश्न"] };
  function loadQR(cb) {
    if (window.JTQR) { cb(); return; }
    var s = document.createElement("script"); s.src = (window.JT_BASE || "") + "jt-qr.js?v=2"; s.onload = cb; s.onerror = cb; document.head.appendChild(s);
  }
  // consultation, remedy, meeting …: name + mobile, then the Razorpay window (confirmed by itself, opens payment-done.html).
  // If the server is on UPI or Razorpay does not open, the plain UPI box below appears instead.
  var SVC = { audiocall15: "calla", audiocall30: "callb", audiocall60: "callc", videocall30: "videoa", videocall60: "videob", call30kundali: "kpack", remedy: "remedy", personalmeeting: "meet", homevisit: "visit",
    a15: "calla", a30: "callb", a60: "callc", v30: "videoa", v60: "videob", k30: "kpack", rem: "remedy", p1: "meet", p2: "visit" };
  function loadCheckout() {
    if (window.JTCheckout) return Promise.resolve(window.JTCheckout);
    return new Promise(function (ok, no) { var s = document.createElement("script"); s.src = siteRoot() + "jt-checkout.js?v=57"; s.onload = function () { window.JTCheckout ? ok(window.JTCheckout) : no(); }; s.onerror = no; document.head.appendChild(s); });
  }
  function loadSlots() {
    if (window.JTSlots) return Promise.resolve(window.JTSlots);
    return new Promise(function (ok, no) { var s = document.createElement("script"); s.src = siteRoot() + "jt-slots.js?v=2"; s.onload = function () { window.JTSlots ? ok(window.JTSlots) : no(); }; s.onerror = no; document.head.appendChild(s); });
  }
  var CALLS = { calla: 1, callb: 1, callc: 1, videoa: 1, videob: 1, kpack: 1 };   // these have a call time
  var BNP = (document.documentElement.getAttribute("lang") || "") === "bn";   // Bengali pages (/bn/) use jt-bn.js
  function L(h, e) { return BNP ? ((window.JT_BN || {})[e] || (window.JT_BNT && window.JT_BNT(e)) || e) : EN ? e : h; }
  var EN_SVC = { calla: "Audio call · 15 minutes", callb: "Audio call · 30 minutes", callc: "Audio call · 1 hour", videoa: "Video call · 30 minutes", videob: "Video call · 1 hour", kpack: "Full Kundali + astrologer’s review + 30-minute call", remedy: "Remedies (WhatsApp message)", samay: "Birth time correction", meet: "In-person meeting · Lucknow", visit: "Astrologer at your place" };
  var EN_AMT = { a15: 301, a30: 501, a60: 901, v30: 1101, v60: 2101, k30: 1101, rem: 199 };
  // English pages: any [data-jt-book="a30"] button opens the same booking and payment box, with the birth details in it
  window.JTBook = function (id, topic) { if (!EN_AMT[id]) return false; upiBox({ svc: id, amount: EN_AMT[id], title: "", birth: 1, topic: topic || "" }); return true; };
  if (EN) document.addEventListener("click", function (e) { var a = e.target.closest && e.target.closest("[data-jt-book]"); if (a && window.JTBook(a.getAttribute("data-jt-book"))) e.preventDefault(); });
  function upiBox(o) {
    o = o || {};
    var svc = SVC[o.svc] || o.svc;
    if (EN && EN_SVC[svc]) o.title = EN_SVC[svc];
    if (!svc || !o.amount || window.JT_UPI_OFF) return upiPlain(o);
    loadCheckout().catch(function () { /* the UPI box is used then */ });
    var old = document.getElementById("jtUpi"); if (old) old.remove();
    var c = {}; try { c = JSON.parse(localStorage.getItem("jt_contact") || "{}"); } catch (e) { /* */ }
    var amt = Math.round(Number(o.amount)), inp = "width:100%;box-sizing:border-box;min-height:48px;padding:.55rem .75rem;border:1.5px solid #D9C6A0;border-radius:10px;background:#fff;color:#2B1810;font:inherit;font-size:16px;margin:2px 0 10px";
    var ov = document.createElement("div"); ov.id = "jtUpi"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true"); ov.setAttribute("aria-label", o.title || L("भुगतान", "Payment"));
    ov.style.cssText = "position:fixed;inset:0;z-index:2147483100;background:rgba(20,10,5,.7);display:flex;align-items:center;justify-content:center;padding:16px;font-family:Mukta,system-ui,sans-serif";
    ov.innerHTML = "<form novalidate style='width:100%;max-width:420px;max-height:92vh;overflow:auto;background:#FBF6EC;border:3px double #B8892B;border-radius:16px;padding:20px;color:#2B1810'>" +
      "<h3 style='margin:0;color:#7A1F1F;font-size:21px'>" + esc(o.title || L("भुगतान", "Payment")) + "</h3><p style='margin:0 0 10px;font-size:28px;font-weight:800;color:#7A1F1F'>₹" + amt.toLocaleString("en-IN") + "</p>" +
      (CALLS[svc] ? "<div data-sl aria-live='polite' style='margin:0 0 12px;padding:12px;background:#fff;border:1px solid #E8DCC4;border-radius:12px'><p style='margin:0;font-size:15px;color:#6B5444'>" + L("खाली समय देख रहे हैं…</p>", "Looking for free times…</p>") + "</div>" : "") +
      "<label style='font-weight:600;font-size:15px'>" + L("आपका नाम", "Your name") + "<input name='n' autocomplete='name' maxlength='80' style='" + inp + "'></label>" +
      "<label style='font-weight:600;font-size:15px'>" + L("मोबाइल नंबर (WhatsApp)", "Mobile number (WhatsApp)") + "<input name='m' type='tel' inputmode='tel' autocomplete='tel' placeholder='98XXXXXXXX' style='" + inp + "'></label>" +
      (o.birth ? "<label style='font-weight:600;font-size:15px'>Date of birth<input name='d' type='date' style='" + inp + "'></label><label style='font-weight:600;font-size:15px'>Time of birth (if known)<input name='bt' type='time' style='" + inp + "'></label><label style='font-weight:600;font-size:15px'>Place of birth<input name='bp' placeholder='e.g. Lucknow, Uttar Pradesh' style='" + inp + "'></label><label style='font-weight:600;font-size:15px'>Your question (optional)<textarea name='q' rows='2' maxlength='500' style='" + inp + "'>" + esc(o.topic || "") + "</textarea></label>" : "") +
      "<div data-w></div><p data-e role='alert' style='margin:0;min-height:1.3em;color:#B42318;font-weight:600;font-size:15px'></p>" +
      "<button type='submit' style='width:100%;min-height:52px;border:0;border-radius:10px;background:#7A1F1F;color:#fff;font:inherit;font-size:17px;font-weight:700;cursor:pointer'>" + L("भुगतान पर जाएँ", "Continue to pay") + "</button>" +
      "<button type='button' data-x style='margin-top:8px;min-height:46px;width:100%;border:1.5px solid #7A1F1F;border-radius:10px;background:#fff;color:#7A1F1F;font:inherit;font-weight:700;cursor:pointer'>" + L("रद्द करें", "Cancel") + "</button>" +
      "<p data-ft style='margin:10px 0 0;font-size:13.5px;line-height:1.5;color:#6B5444'>" + (CALLS[svc] ? L("सुरक्षित ऑनलाइन भुगतान।", "Secure online payment.") : L("सुरक्षित ऑनलाइन भुगतान। भुगतान के बाद WhatsApp पर समय और आगे की बात तय होगी।", "Secure online payment. After payment the next steps are settled on WhatsApp.")) + "</p>" + (EN && CALLS[svc] ? "<p style='margin:6px 0 0;font-size:13.5px;line-height:1.5;color:#6B5444'>Outside India? Payments here are for Indian cards and UPI. To pay by PayPal or Wise, email <a href='mailto:contact@jyotishtark.in?subject=" + encodeURIComponent("Call booking from outside India: " + (o.title || "")) + "' style='color:#7A1F1F;font-weight:700'>contact@jyotishtark.in</a>.</p>" : EN ? "<p style='margin:6px 0 0;font-size:13.5px;line-height:1.5;color:#6B5444'>Outside India? Payments here are for Indian cards and UPI. <a href='https://wa.me/" + WA + "?text=" + encodeURIComponent("Hello, I am outside India and would like to book: " + (o.title || "")) + "' target='_blank' rel='noopener' style='color:#7A1F1F;font-weight:700'>Message us on WhatsApp</a> to pay by PayPal or Wise.</p>" : "") + "</form>";
    document.body.appendChild(ov);
    var f = ov.querySelector("form"), er = ov.querySelector("[data-e]"), b = ov.querySelector("[type=submit]");
    f.n.value = o.name || c.n || ""; f.m.value = c.p || "";
    ov.querySelector("[data-x]").addEventListener("click", function () { ov.remove(); });
    if (!CALLS[svc]) setTimeout(function () { (f.n.value ? f.m : f.n).focus(); }, 50);
    // call time: "wait" = still asking the server, "none" = no opened hours (the time is fixed on WhatsApp), "pick" = times are shown
    var sl = ov.querySelector("[data-sl]"), sm = sl ? "wait" : "none", S = null, pick = null, later = false;
    function times(why) {
      sm = "wait"; pick = null; later = false;
      return loadCheckout().then(loadSlots).then(function (x) { S = x; return x.load(svc); }).catch(function () { return []; }).then(function (t) {
        if (!t.length) { sm = "none"; sl.innerHTML = "<p style='margin:0;font-size:15px;color:#4A3628'>" + L("🕐 भुगतान के बाद ज्योतिषी जी ख़ुद आपसे संपर्क करके समय तय करेंगे।", "🕐 After payment the astrologer contacts you himself and fixes a time that suits you.") + "</p>"; return; }
        sm = "pick"; var box = document.createElement("div"), done = document.createElement("p"), lb = document.createElement("label");
        done.style.cssText = "margin:8px 0 0;font-weight:700;font-size:15px;color:#14532D;min-height:1.4em"; done.setAttribute("role", "status");
        lb.style.cssText = "display:flex;gap:8px;align-items:center;min-height:44px;font-size:15px;color:#4A3628;cursor:pointer"; lb.innerHTML = "<input type='checkbox' style='width:20px;height:20px;flex:none;accent-color:#7A1F1F'><span>" + L("इनमें से कोई ठीक नहीं — समय भुगतान के बाद तय करूँगा", "None of these suit me — I will fix the time after paying") + "</span>";
        var chk = lb.querySelector("input");
        pick = S.mount(box, t, function (v) { later = false; chk.checked = false; er.textContent = ""; done.textContent = "✓ " + S.label(v); });
        chk.addEventListener("change", function () { later = chk.checked; if (later) { pick.clear(); done.textContent = ""; er.textContent = ""; } });
        sl.innerHTML = why ? "<p style='margin:0 0 8px;font-weight:700;color:#B42318;font-size:15px'>" + why + "</p>" : ""; sl.appendChild(box); sl.appendChild(done); sl.appendChild(lb);
        ov.querySelector("[data-ft]").textContent = L("सुरक्षित ऑनलाइन भुगतान। चुना हुआ समय 15 मिनट आपके लिए रुका रहता है और भुगतान होते ही पक्का हो जाता है।", "Secure online payment. The time you choose is held for you for 15 minutes and is confirmed as soon as you pay.");
      });
    }
    var ready = sl ? times() : Promise.resolve();
    var WL = null; loadCheckout().then(function (J) { return J.wallet ? J.wallet() : null; }).then(function (w) { if (w && ov.isConnected) WL = w.offer(ov.querySelector("[data-w]"), amt, { en: EN, change: function (on) { if (!b.disabled) b.textContent = on ? L("वॉलेट से दें", "Pay from wallet") : L("भुगतान पर जाएँ", "Continue to pay"); } }); }).catch(function () { /* */ });
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      var n = f.n.value.trim(), m = f.m.value.trim(), d = m.replace(/\D/g, "");
      if (n.length < 2) { er.textContent = L("कृपया अपना नाम लिखें।", "Please enter your name."); f.n.focus(); return; }
      if (!(d.length === 10 || (d.length === 12 && d.indexOf("91") === 0) || (m.charAt(0) === "+" && d.length >= 8))) { er.textContent = L("कृपया सही मोबाइल नंबर लिखें।", "Please enter a valid mobile number."); f.m.focus(); return; }
      if (sm === "wait") { b.disabled = true; b.textContent = L("खाली समय देख रहे हैं…", "Looking for free times…"); ready.then(function () { b.disabled = false; b.textContent = L("भुगतान पर जाएँ", "Continue to pay"); if (sm === "none") b.click(); else sl.scrollIntoView({ block: "center" }); }); return; }
      if (sm === "pick" && !later && !pick.value()) { er.textContent = L("कृपया कॉल का समय चुनें।", "Please choose a call time."); sl.scrollIntoView({ block: "center" }); return; }
      var at = pick && !later ? pick.value() : 0;
      er.textContent = ""; b.disabled = true; b.textContent = L("कृपया रुकें…", "Please wait…");
      try { c.p = m; c.n = n; localStorage.setItem("jt_contact", JSON.stringify(c)); } catch (x) { /* */ }
      if (o.birth && !f.d.value) { er.textContent = "Please enter your date of birth."; b.disabled = false; b.textContent = "Continue to pay"; f.d.focus(); return; }
      var bd = o.birth ? "\nDate of birth: " + f.d.value.split("-").reverse().join("-") + (f.bt.value ? "\nTime of birth: " + f.bt.value : "") + (f.bp.value.trim() ? "\nPlace of birth: " + f.bp.value.trim() : "") + (f.q.value.trim() ? "\nQuestion: " + f.q.value.trim() : "") : "";
      var msg = EN ? String(o.msg || ("Hello, I have paid ₹" + amt.toLocaleString("en-IN") + " for: " + (o.title || "")))
        : String(o.msg || ("नमस्ते, मैंने " + (o.title || "") + " के लिए ₹" + amt + " UPI से भेजे हैं।")).replace(/ UPI से भेजे हैं( \(स्क्रीनशॉट साथ में\))?/, " का भुगतान कर दिया है");
      if (msg.indexOf(n) < 0) msg += (EN ? "\nName: " : "\nनाम: ") + n;
      msg += bd;
      var plain = function () { ov.remove(); if (EN) o.msg = msg; upiPlain(o); };
      loadCheckout().then(function (J) { return J.service({ product: svc, name: n, phone: m, msg: msg, amount: amt, slot: at, lang: EN ? "en" : "hi", wallet: !!(WL && WL.on()) }); }).then(function (ok) {
        if (ok === "wallet") { b.disabled = false; b.textContent = L("फिर कोशिश करें", "Try again"); er.textContent = L("वॉलेट से भुगतान पक्का नहीं हुआ। पहले “मेरा खाता” में देख लें, या वॉलेट का टिक हटाकर ऑनलाइन दें।", "The wallet payment was not confirmed. Look in My account first, or untick the wallet to pay online."); return; }
        if (ok === "slot") { b.disabled = false; b.textContent = L("भुगतान पर जाएँ", "Continue to pay"); ready = times(L("यह समय अभी-अभी किसी और ने ले लिया। कृपया दूसरा समय चुनें।", "Somebody has just taken this time. Please choose another.")); sl.scrollIntoView({ block: "center" }); return; }
        if (ok) ov.remove(); else plain();
      }).catch(plain);
    });
  }
  function upiPlain(o) {
    o = o || {};
    var U = window.JT_UPI_OFF ? {} : (window.JT_UPI || {}), amt = Math.round(Number(o.amount) || 0), title = o.title || L("भुगतान", "Payment");
    var msg = o.msg || (EN ? "Hello, I have paid " + (amt ? "₹" + amt + " " : "") + "by UPI for: " + title + ". I am sending the screenshot." : "नमस्ते, मैंने " + (amt ? "₹" + amt + " " : "") + "UPI से भेजे हैं — " + title + "। स्क्रीनशॉट भेज रहा/रही हूँ।");
    var waT = "https://wa.me/" + WA + "?text=";
    try { if (window.gtag) window.gtag("event", "upi_shown", { item_name: title, value: amt, currency: "INR" }); } catch (e) { /* ignore */ }
    loadQR(function () {
      var old = document.getElementById("jtUpi"); if (old) old.remove();
      var ov = document.createElement("div"); ov.id = "jtUpi"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true"); ov.setAttribute("aria-label", title);
      ov.style.cssText = "position:fixed;inset:0;z-index:2147483200;background:rgba(20,10,5,.7);display:flex;align-items:center;justify-content:center;padding:16px;font-family:Mukta,system-ui,sans-serif";
      var mobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent || "");
      var btn = "display:flex;align-items:center;justify-content:center;min-height:50px;border-radius:10px;font-weight:700;font-size:17px;text-decoration:none;margin:8px 0 4px;";
      var h;
      if (!U.id) {
        h = "<h3 style='margin:0 0 6px;color:#7A1F1F;font-size:21px'>" + esc(title) + (amt ? " — ₹" + amt : "") + "</h3><p style='font-size:15px;line-height:1.55;color:#4A3628'>" + L("समय और भुगतान का तरीका WhatsApp पर तय होगा — नीचे दबाइए।", "The time and the way to pay are settled on WhatsApp — tap below.") + "</p>" +
          "<a href='" + waT + encodeURIComponent(L("नमस्ते, मुझे भुगतान करना है — ", "Hello, I want to make a payment — ") + title + (amt ? " (₹" + amt + ")" : "")) + "' target='_blank' rel='noopener' style='" + btn + "background:#177a41;color:#fff'>WhatsApp: 92364 91389</a>";
      } else {
        var uri = "upi://pay?pa=" + String(U.id).replace(/[^A-Za-z0-9.\-_@]/g, "") + "&pn=" + encodeURIComponent(U.name || "Jyotish Tark") + (amt ? "&am=" + amt.toFixed(2) : "") + "&cu=INR&tn=" + encodeURIComponent((o.note || "Jyotish Tark").replace(/[^ -~]/g, "").slice(0, 40) || "Jyotish Tark");
        h = "<h3 style='margin:0 0 2px;color:#7A1F1F;font-size:21px'>" + esc(title) + "</h3>" +
          (amt ? "<p style='margin:0;font-size:28px;font-weight:800;color:#7A1F1F'>₹" + amt + "</p>" : "<p style='margin:4px 0;font-size:15px;color:#4A3628'>" + L("अपनी इच्छा से राशि भरें", "Enter the amount you wish") + "</p>") +
          (mobile ? "<a href='" + uri + "' style='" + btn + "background:#7A1F1F;color:#fff'>" + L("UPI ऐप से भुगतान करें", "Pay in your UPI app") + "</a><p style='margin:0;font-size:13px;color:#6B5444'>PhonePe · Google Pay · Paytm · BHIM</p>" : "") +
          "<div style='display:inline-block;padding:8px;background:#fff;border:1px solid #D9C6A0;border-radius:12px;margin:8px 0'>" + (window.JTQR ? window.JTQR(uri, 190) : "") + "</div>" +
          "<p style='margin:0 0 6px;font-size:13px;color:#6B5444'>" + (mobile ? L("दूसरे फ़ोन से स्कैन करें, या स्क्रीनशॉट लेकर UPI ऐप में गैलरी से स्कैन करें।", "Scan from another phone, or take a screenshot and scan it from the gallery in your UPI app.") : L("फ़ोन के किसी भी UPI ऐप से स्कैन करें।", "Scan with any UPI app on your phone.")) + "</p>" +
          "<p style='margin:0;font-size:15px'>UPI ID: <b style='user-select:all'>" + esc(U.id) + "</b></p>" +
          "<p style='margin:12px 0 0;padding-top:10px;border-top:1px dashed #D9C6A0;font-size:15px;line-height:1.5;color:#4A3628;text-align:left'>" + L("<b>भुगतान के बाद:</b> नीचे दबाकर WhatsApp पर भुगतान का स्क्रीनशॉट भेजें — पुष्टि के बाद आगे की बात होगी।", "<b>After paying:</b> tap below and send the payment screenshot on WhatsApp — the next steps follow once it is confirmed.") + "</p>" +
          "<a href='" + waT + encodeURIComponent(msg) + "' target='_blank' rel='noopener' data-sent style='" + btn + "background:#177a41;color:#fff'>" + L("भुगतान हो गया — WhatsApp पर भेजें", "I have paid — send on WhatsApp") + "</a>" +
          "<p style='margin:12px 0 0;padding-top:10px;border-top:1px dashed #D9C6A0;font-size:14px;line-height:1.5;color:#4A3628'><b>" + L("भारत के बाहर हैं, या भारतीय UPI नहीं है?", "Outside India, or no Indian UPI?") + "</b> <a href='" + waT + encodeURIComponent(L("नमस्ते, मैं भारत के बाहर से हूँ / मेरे पास UPI नहीं है। ", "Hello, I am outside India / I do not have UPI. ") + title + (amt ? " (₹" + amt + ")" : "") + L(" के बारे में बात करनी है।", "")) + "' target='_blank' rel='noopener' style='color:#15803D;font-weight:700'>" + L("WhatsApp पर संपर्क करें", "Contact us on WhatsApp") + "</a></p>";
      }
      ov.innerHTML = "<div style='width:100%;max-width:420px;max-height:92vh;overflow:auto;background:#FBF6EC;border:3px double #B8892B;border-radius:16px;padding:20px;color:#2B1810;text-align:center'>" + h +
        "<button type='button' data-x style='margin-top:10px;min-height:44px;width:100%;border:1.5px solid #7A1F1F;border-radius:10px;background:#fff;color:#7A1F1F;font:inherit;font-weight:700;cursor:pointer'>" + L("बंद करें", "Close") + "</button></div>";
      document.body.appendChild(ov);
      ov.querySelector("[data-x]").addEventListener("click", function () { ov.remove(); });
      ov.addEventListener("click", function (e) { if (e.target === ov) ov.remove(); });
      var s = ov.querySelector("[data-sent]");
      if (s) s.addEventListener("click", function () { try { if (window.gtag) window.gtag("event", "generate_lead", { lead_type: "upi_paid_claim", value: amt, currency: "INR", item_name: title }); } catch (e) { /* ignore */ } });
    });
  }
  window.JTUPIBox = upiBox;
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  // payment links (#jtpay-<plan>) open the UPI box
  document.addEventListener("click", function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href^="#jtpay-"]') : null;
    if (!a || e.defaultPrevented) return;          // the page's own checkout already handled this click
    var slug = (a.getAttribute("href").split("#jtpay-")[1] || "").split(/[?#]/)[0].toLowerCase(), f = UPI_FORMS[slug] || [0, "भुगतान"];
    // report links (KP, numerology, sampurna, prashna …) open the report checkout, which asks for the mobile number
    if (window.JTCheckout && window.JTCheckout.enabled && window.JTCheckout.enabled() && /^(jyotishtark(kp|numerology|prashna)|sampurnakundali)/.test(slug)) return;
    e.preventDefault();
    upiBox({ amount: f[0], title: f[1], svc: SVC[slug] || "" });
  });

  var PAY = {a15: "#jtpay-audiocall15", a30: "#jtpay-audiocall30", a60: "#jtpay-audiocall60", v30: "#jtpay-videocall30", v60: "#jtpay-videocall60", k30: "#jtpay-call30kundali", rem: "#jtpay-remedy", p1: "#jtpay-personalmeeting", p2: "#jtpay-homevisit"};
  var PLANS = [
    { id: "a15", g: "call", t: "ऑडियो कॉल · 15 मिनट", p: "₹301" },
    { id: "a30", g: "call", t: "ऑडियो कॉल · 30 मिनट", p: "₹501" },
    { id: "a60", g: "call", t: "ऑडियो कॉल · 1 घंटा", p: "₹901" },
    { id: "v30", g: "call", t: "वीडियो कॉल · 30 मिनट", p: "₹1,101" },
    { id: "v60", g: "call", t: "वीडियो कॉल · 1 घंटा", p: "₹2,101" },
    { id: "k30", g: "call", t: "सम्पूर्ण कुंडली + ज्योतिषी की जाँच + 30 मिनट कॉल", p: "₹1,101" },
    { id: "rem", g: "msg", t: "उपाय (केवल WhatsApp संदेश द्वारा, कॉल नहीं)", p: "₹199" },
    { id: "p1", g: "meet", t: "व्यक्तिगत भेंट · लखनऊ में (पहले से अपॉइंटमेंट)", p: "₹11,000" },
    { id: "p2", g: "meet", t: "ज्योतिषी आपके स्थान पर आएँ (पहले से अपॉइंटमेंट, यात्रा शुल्क नहीं)", p: "₹21,000" }
  ];
  var FAQ = [
    ["भुगतान कब और कैसे करना है?", "हर परामर्श का भुगतान पहले होता है — वेबसाइट पर ही सुरक्षित ऑनलाइन (UPI आदि)। कॉल का समय भुगतान करते समय खाली समय में से चुनें।"],
    ["अपॉइंटमेंट की तारीख बदल सकते हैं?", "हाँ, व्यक्तिगत भेंट की तारीख 48 घंटे पहले बताकर बदली जा सकती है। अग्रिम भुगतान का रिफ़ंड नहीं होता — केवल तारीख बदलने की सुविधा है।"],
    ["कॉल का समय कैसे तय होगा?", "भुगतान वाले बॉक्स में खाली समय दिखते हैं — अपना समय चुनें, भुगतान होते ही बुकिंग पक्की। कोई समय न दिखे या ठीक न लगे तो भुगतान के बाद ज्योतिषी जी ख़ुद आपसे संपर्क करके समय तय करेंगे। चुना हुआ समय कॉल से 4 घंटे पहले तक बदला जा सकता है।"],
    ["कॉल के लिए क्या तैयार रखें?", "जन्म तिथि, जन्म का सही समय और जन्म स्थान — और अपने 2–3 मुख्य प्रश्न।"],
    ["क्या ज्योतिष से गारंटी मिलती है?", "नहीं। ज्योतिष मार्गदर्शन देता है, गारंटी नहीं। स्वास्थ्य, कानूनी या आर्थिक मामलों में संबंधित विशेषज्ञ (डॉक्टर, वकील) की सलाह ज़रूर लें।"]
  ];
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  /* ---------- AI helper: a first question that fits the page ---------- */
  var AI_SUG = [
    [/^(kundali-form|sampurna-kundali|kp-astrology|grah-bhav-phal|[a-z]+-(pratham|dwitiya|tritiya|chaturth|pancham|shashth|saptam|ashtam|navam|dasham|ekadash|dwadash)-bhav)/, ["मेरी कुंडली समझ नहीं आई — आसान भाषा में समझाइए", "कुंडली में सबसे पहले क्या देखें?"], ["I don't understand my kundali — explain it simply", "What should I look at first in a kundali?"]],
    [/^(panchang|aaj-ka-panchang)/, ["आज कौन-सा काम करना शुभ है?", "आज राहुकाल कब है?"], ["What is auspicious to do today?", "When is Rahu kaal today?"]],
    [/rashifal/, ["मेरी राशि के लिए आज क्या करें?", "राशिफल चंद्र राशि से क्यों देखते हैं?"], ["What should I do today for my sign?", "Why is horoscope read from the Moon sign?"]],
    [/^(guna-milan|kundali-milan|vivah-milan|vivah-muhurat|rashi-jodi|[a-z]+-[a-z]+-rashi-jodi)/, ["कम गुण मिले तो क्या करें?", "शादी के लिए कुंडली मिलान में क्या-क्या देखें?"], ["What if the gunas are low?", "What should be checked in kundali matching?"]],
    [/^manglik/, ["मांगलिक हूँ तो क्या करें?", "मंगल दोष कब कम हो जाता है?"], ["I'm Manglik — what should I do?", "When does Mangal dosha get cancelled?"]],
    [/^sade-sati/, ["साढ़ेसाती में क्या करें, क्या न करें?", "क्या साढ़ेसाती हमेशा बुरी होती है?"], ["What to do and avoid in sade sati?", "Is sade sati always bad?"]],
    [/^kaal-sarp/, ["काल सर्प दोष है तो क्या करें?"], ["What to do if there is Kaal Sarp dosha?"]],
    [/^(naam-akshar|nakshatra)/, ["नक्षत्र से बच्चे का नाम कैसे चुनें?", "मेरे नक्षत्र का स्वभाव क्या है?"], ["How to choose a baby name from the nakshatra?", "What is my nakshatra's nature?"]],
    [/(tyohar|ekadashi|vrat|muhurat|purnima|amavasya|gochar)/, ["अगला व्रत या त्योहार कब है?", "इस काम के लिए शुभ मुहूर्त कैसे चुनें?"], ["When is the next vrat or festival?", "How do I pick an auspicious muhurat?"]],
    [/(chalisa|aarti|stotra|stotram|katha|sundarkand|mantra|bhakti|path|suktam|kavach|ashtak)/, ["इसका पाठ कब और कैसे करें?", "मेरी परेशानी के लिए कौन-सा पाठ ठीक है?"], ["When and how should I recite this?", "Which prayer suits my problem?"]],
    [/^(numerology|mobile-number|ank-jyotish)/, ["मेरा मूलांक और भाग्यांक क्या बताता है?"], ["What do my birth number and life path say?"]],
    [/^(prem-report|consultation|my-report|mera-2027|kundali-se-poochho)/, ["मेरे लिए कौन-सी रिपोर्ट या परामर्श ठीक रहेगा?"], ["Which report or consultation suits me?"]]
  ];
  function aiSuggest() {
    var f = (location.pathname.split("/").pop() || "index.html").replace(/\.html$/, "");
    for (var i = 0; i < AI_SUG.length; i++) if (AI_SUG[i][0].test(f)) return EN ? AI_SUG[i][2] : AI_SUG[i][1];
    return [];   // elsewhere the chat's own four questions (jt-ai.js FIRSTQ)
  }
  window.JT_AI_SUGGEST = aiSuggest;
  // a small bubble above the help button, once per visit, a few seconds after the page opens
  function aiNudge(anchor, openWith) {
    return; // switched off 25 Dec 2026: the bubble covered cards, forms and buttons
    try { if (sessionStorage.getItem("jt-ai-nudge")) return; } catch (e) { return; }
    setTimeout(function () {
      if (BNP || !anchor || anchor.getAttribute("aria-expanded") === "true" || document.querySelector(".jt-ai-nudge")) return;
      try { sessionStorage.setItem("jt-ai-nudge", "1"); } catch (e) { /* */ }
      var q = aiSuggest()[0], n = document.createElement("div");
      n.className = "jt-ai-nudge no-print";
      n.style.cssText = "position:fixed;right:16px;bottom:84px;z-index:9002;max-width:min(300px,calc(100vw - 32px));display:flex;align-items:flex-start;gap:6px;padding:10px 10px 10px 14px;background:#fff;border:1.5px solid #B8892B;border-radius:16px 16px 4px 16px;box-shadow:0 10px 30px rgba(43,24,16,.22);font:600 15px/1.4 Mukta,system-ui,sans-serif;color:#2B1810";
      n.innerHTML = '<button type="button" style="all:unset;cursor:pointer;flex:1">' + (EN ? "✨ Ask Jyotish Expert: " : "✨ ज्योतिष एक्सपर्ट से पूछें: ") + "<b style=\"color:#7A1F1F\">“" + esc(q) + "”</b></button>" +
        '<button type="button" aria-label="' + (EN ? "Close" : "बंद करें") + '" style="all:unset;cursor:pointer;width:28px;height:28px;text-align:center;font-size:18px;line-height:28px;color:#7A6656">×</button>';
      n.firstChild.addEventListener("click", function () { n.remove(); openWith(q); });
      n.lastChild.addEventListener("click", function () { n.remove(); });
      document.body.appendChild(n);
      setTimeout(function () { if (n.parentNode) n.remove(); }, 20000);
    }, 7000);
  }


  /* ---------- Jyotish Expert shell: launcher + panel (half page on desktop, full screen on phones) ---------- */
  var JTX_CSS = ".jtx-fab{position:fixed;right:18px;bottom:18px;z-index:9000;display:flex;align-items:center;justify-content:center;gap:10px;min-height:56px;padding:0 22px 0 18px;border:0;border-radius:28px;background:#7A1F1F;color:#fff;cursor:pointer;font-family:Mukta,system-ui,sans-serif;box-shadow:0 2px 8px rgba(43,24,16,.35);transition:transform .2s,opacity .2s}" +
    "html.jt-fab-off:not(.jtx-open) .jtx-fab{opacity:0;pointer-events:none;transform:translateY(16px);visibility:hidden}" +
    ".jtx-fab:hover{transform:translateY(-2px)}.jtx-fab:focus-visible,.jtx-hb:focus-visible{outline:3px solid #E9C46A;outline-offset:3px}" +
    ".jtx-fab-t{text-align:left}.jtx-fab-t b{display:block;font-size:17px;line-height:1.15}.jtx-fab-t small{display:block;font-size:15px;color:#F3E2C0;line-height:1.2}" +
    ".jtx-back{position:fixed;inset:0;z-index:9000;background:rgba(20,8,12,.38);opacity:0;visibility:hidden;transition:opacity .28s,visibility .28s}" +
    ".jtx-panel{position:fixed;top:0;right:0;bottom:0;z-index:9001;width:clamp(420px,50vw,760px);display:flex;flex-direction:column;background:#FBF6EC;box-shadow:-24px 0 60px rgba(43,24,16,.32);transform:translateX(104%);visibility:hidden;transition:transform .34s cubic-bezier(.2,.8,.2,1),visibility .34s;font-family:Mukta,system-ui,sans-serif}" +
    "html.jtx-open .jtx-panel{transform:none;visibility:visible}html.jtx-open .jtx-back{opacity:1;visibility:visible}html.jtx-open .jtx-fab{opacity:0;pointer-events:none;transform:scale(.85)}html.jtx-open,html.jtx-open body{overflow:hidden}" +
    ".jtx-head{display:flex;align-items:center;gap:8px;min-height:64px;padding:8px 12px 8px 16px;background:#651A1B;color:#fff}html.jtd .jtx-head{background:#4D1A1D}" +
    ".jtx-orb{flex:none;display:flex;align-items:center;justify-content:center;width:40px;height:40px;margin-right:4px;overflow:hidden;border-radius:50%;background:#F3E2C0;color:#651A1B;font:400 21px/1 'Tiro Devanagari Hindi','Tiro Bangla',Georgia,serif}.jtx-orb img{width:100%;height:100%}" +
    ".jtx-ttl{flex:1;min-width:0}.jtx-ttl b{display:block;font-size:18px;font-weight:600;line-height:1.3}.jtx-ttl small{display:block;font-size:15px;line-height:1.35;color:#F3E2C0}" +
    ".jtx-hb{flex:none;display:inline-flex;align-items:center;justify-content:center;gap:6px;min-width:44px;height:44px;padding:0 10px;border:1px solid rgba(243,226,192,.45);border-radius:8px;background:none;color:#fff;font:600 16px Mukta,system-ui,sans-serif;cursor:pointer}.jtx-hb em{font-style:normal}.jtx-hb:hover,.jtx-hb[aria-expanded=true]{background:rgba(255,255,255,.14)}.jtx-hb.x{border-color:transparent;padding:0}" +
    ".jtx-body{flex:1;min-height:0;overflow-y:auto;padding:16px;overscroll-behavior:contain;background:#FBF6EC}" +
    ".jtx-body .jt-bot-msg{border:0;border-radius:0;padding:0;background:none;font-size:18px}.jtx-body :is(.jt-bot-msg small,.jt-bot-g,.jt-bot-form label,.jt-bot-form small,.jt-bot-err){font-size:15px;text-transform:none}.jtx-body .jt-bot-plan{min-height:52px;margin:0;border:0;border-top:1px solid #E8DCC4;border-radius:0;padding:8px 4px;background:none;font-size:17px;text-align:left}.jtx-body :is(.jt-bot-opts button,.jt-bot-opts a,.jt-bot-form input,.jt-bot-form textarea){min-height:48px;border-radius:8px}.jtx-body .jt-bot-back{min-height:44px;font-size:16px}.jtx-body .jt-bot-send{min-height:52px;border-radius:8px;background:#7A1F1F;font-weight:600}" +
    "@media (max-width:760px){.jtx-panel{width:100%;transform:translateY(104%)}.jtx-back{display:none}.jtx-fab{right:14px;bottom:14px;min-height:48px;padding:0 16px 0 13px;gap:8px;border-radius:24px}.jtx-fab-t b,.jtx-fab-t small{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}.jtx-fab-t::after{content:attr(data-s);font-size:16px;font-weight:600}}@media (max-width:400px){.jtx-orb{display:none}}" +
    "@media (prefers-reduced-motion:reduce){.jtx-panel,.jtx-back{transition:none}}@media print{.jtx-fab,.jtx-panel,.jtx-back{display:none!important}}";
  // the launcher steps aside while a form, a question box or a main button is in the lower part of the screen
  function fabRoom() {
    if (!window.IntersectionObserver || fabRoom.on) return; fabRoom.on = true;
    var inView = [], seen = [], SEL = "main form, main textarea, main button[type=submit], main .btn, main .jt-btn, main .jc-btn, main .tt-btn, main .jh-btn, main .rp-btn, main .kn-btn, .tt-table, footer .jt-cta";
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { var k = inView.indexOf(e.target); if (e.isIntersecting && k < 0) inView.push(e.target); if (!e.isIntersecting && k >= 0) inView.splice(k, 1); });
      document.documentElement.classList.toggle("jt-fab-off", inView.length > 0);
    }, { rootMargin: "-82% 0px 0px 0px" });
    var scan = function () { Array.prototype.forEach.call(document.querySelectorAll(SEL), function (el) { if (seen.indexOf(el) < 0) { seen.push(el); io.observe(el); } }); };
    scan(); setTimeout(scan, 1500); setTimeout(scan, 5000);
  }
  function aiShell(o) {
    if (!document.getElementById("jtxCss")) { var st = document.createElement("style"); st.id = "jtxCss"; st.textContent = JTX_CSS; document.head.appendChild(st); }
    var L = function (h, e, b) { return BNP ? (b || (window.JT_BN || {})[e] || (window.JT_BNT && window.JT_BNT(e)) || e) : EN ? e : h; };
    var fab = document.createElement("button");
    fab.type = "button"; fab.id = o.btnId; fab.className = "jtx-fab no-print"; fab.setAttribute("aria-expanded", "false"); fab.setAttribute("aria-controls", o.panelId);
    fab.setAttribute("aria-label", L("ज्योतिष एक्सपर्ट खोलें — कुछ भी पूछिए", "Open Jyotish Expert — ask anything"));
    fab.innerHTML = '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.500 5h15v11H11l-4.500 4v-4h-2z"/><path d="M8 9h8M8 12.200h5"/></svg><span class="jtx-fab-t" data-s="' + L("मुफ़्त पूछें", "Ask free", "ফ্রি জিজ্ঞাসা") + '"><b>' + L("ज्योतिष एक्सपर्ट", "Jyotish Expert") + "</b><small>" + L("रोज़ 11 प्रश्न मुफ़्त", "11 free questions a day") + "</small></span>";
    fabRoom();
    var back = document.createElement("div"); back.className = "jtx-back no-print";
    var panel = document.createElement("div");
    panel.id = o.panelId; panel.className = "jtx-panel no-print"; panel.setAttribute("role", "dialog"); panel.setAttribute("aria-modal", "true"); panel.setAttribute("aria-labelledby", o.panelId + "T"); panel.setAttribute("aria-hidden", "true");
    panel.innerHTML = '<div class="jtx-head"><span class="jtx-orb" aria-hidden="true"><img src="' + siteRoot() + 'logo.png" alt="" width="40" height="40"></span><div class="jtx-ttl"><b id="' + o.panelId + 'T">' + L("ज्योतिष एक्सपर्ट", "Jyotish Expert") + "</b><small>" + L("AI ज्योतिष सहायक", "AI astrology assistant", "AI জ্যোতিষ সহায়ক") + "</small></div>" +
      '<button type="button" class="jtx-hb" data-jtx="menu" aria-expanded="false">' + L("मेनू", "Menu", "মেনু") + "</button>" +
      '<button type="button" class="jtx-hb x" data-jtx="close" aria-label="' + L("बंद करें", "Close") + '"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>' +
      '<div class="jtx-body" aria-live="polite"></div>';
    document.body.appendChild(back); document.body.appendChild(panel); document.body.appendChild(fab);
    var body = panel.querySelector(".jtx-body"), last = null;
    var api = {
      fab: fab, panel: panel, body: body,
      isOpen: function () { return document.documentElement.classList.contains("jtx-open"); },
      open: function () {
        if (!api.isOpen()) last = document.activeElement;
        document.documentElement.classList.add("jtx-open", "jt-bot-open"); panel.setAttribute("aria-hidden", "false"); fab.setAttribute("aria-expanded", "true");
        try { if ("inert" in panel) panel.inert = false; } catch (e) { /* */ }
        var n = document.querySelector(".jt-ai-nudge"); if (n) n.remove();
        // the phone's Back button closes the chat and stays on the page
        try { if (!(history.state && history.state.jtx)) history.pushState({ jtx: 1 }, ""); } catch (e) { /* */ }
      },
      close: function (fromBack) {
        if (!api.isOpen()) return;
        try { if (fromBack !== true && history.state && history.state.jtx) history.back(); } catch (e) { /* */ }
        document.documentElement.classList.remove("jtx-open", "jt-bot-open"); panel.setAttribute("aria-hidden", "true"); fab.setAttribute("aria-expanded", "false");
        try { if ("inert" in panel) panel.inert = true; } catch (e) { /* */ }
        try { (last && last.focus && last !== document.body ? last : fab).focus({ preventScroll: true }); } catch (e) { /* */ }
      }
    };
    try { if ("inert" in panel) panel.inert = true; } catch (e) { /* */ }
    fab.addEventListener("click", function () { if (api.isOpen()) api.close(); else o.onOpen(); });
    back.addEventListener("click", function () { api.close(); });
    window.addEventListener("popstate", function () {
      if (!api.isOpen()) return; if (history.state && history.state.jtx) return;
      // something on top of the chat (its menu, the call screen, the payment box) closes first
      var top = document.querySelector(".jtc .jtc-x, #jtUpi [data-x]"), inner = top ? (top.click(), true) : !!(window.JTAI && window.JTAI.closeMenu && window.JTAI.closeMenu());
      if (inner) { try { history.pushState({ jtx: 1 }, ""); } catch (e) { /* */ } return; }
      api.close(true);
    });
    // back from a page that was opened inside the chat: the conversation is there again
    try { if (history.state && history.state.jtx) { if (document.getElementById("jtUpi") || /[?&](order_id|jtpaid|ask|call)=/.test(location.search)) history.replaceState(null, ""); else setTimeout(function () { if (!api.isOpen()) o.onOpen(); }, 0); } } catch (e) { /* */ }
    panel.addEventListener("click", function (e) {
      var b = e.target.closest("[data-jtx]"); if (!b) return;
      if (b.dataset.jtx === "close") api.close();
      else if (b.dataset.jtx === "menu") { if (window.JTAI && body.querySelector(".jt-ai")) window.JTAI.menu(); else o.onOpen(); }
    });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && api.isOpen()) api.close(); });
    return api;
  }

  function helpBot() {
    if (document.getElementById("jtBot")) return;
    var old = document.querySelector(".whatsapp-float");
    var direct = (old && /wa\.me/.test(old.getAttribute("href") || "")) ? old.getAttribute("href") : "https://wa.me/" + WA;
    document.documentElement.classList.add("jt-bot-on");
    var sh = aiShell({ btnId: "jtBotBtn", panelId: "jtBot", onOpen: function () { open(); }, onNew: function () { sh.open(); ai(); } });
    var btn = sh.fab, panel = sh.panel, body = sh.body;
    var plan = null;

    function say(html) { body.classList.remove("jt-ai-host"); body.innerHTML = html; body.scrollTop = 0; var f = body.querySelector("button,a,input"); if (f) f.focus({ preventScroll: true }); }
    function back() { return '<button type="button" class="jt-bot-back" data-a="home">← ज्योतिष एक्सपर्ट</button>'; }
    function home() { ai(); } // the help button opens the AI helper; booking forms below stay for the consultation buttons
    function priceList(pick) {
      var g = { call: "ऑडियो / वीडियो कॉल", msg: "बिना कॉल", meet: "व्यक्तिगत भेंट" }, out = "", last = "";
      PLANS.forEach(function (x) {
        if (x.g !== last) { out += '<p class="jt-bot-g">' + g[x.g] + "</p>"; last = x.g; }
        out += pick ? '<button type="button" class="jt-bot-plan" data-a="plan" data-id="' + x.id + '"><span>' + x.t + "</span><b>" + x.p + "</b></button>"
                    : '<div class="jt-bot-plan"><span>' + x.t + "</span><b>" + x.p + "</b></div>";
      });
      return out;
    }
    function ai(q) {
      say('<p class="jt-bot-msg">AI सहायक खुल रहा है…</p>');
      loadAI().then(function () { window.JTAI.mount(body, { q: q, full: true }); }).catch(function () {
        say('<p class="jt-bot-msg">AI सहायक अभी नहीं खुल पाया — इंटरनेट जाँचकर फिर खोलें।</p><div class="jt-bot-opts"><button type="button" data-a="home">फिर कोशिश करें</button><button type="button" data-a="book">📞 परामर्श बुक करें</button></div>');
      });
    }
    var views = {
      home: home,
      ai: function () { ai(); },
      book: function () { say(back() + '<p class="jt-bot-msg">कौन सा परामर्श चाहिए? <small>समय ख़ुद चुनें · भुगतान ऑनलाइन</small></p>' + priceList(true)); },
      price: function () { say(back() + '<p class="jt-bot-msg">परामर्श शुल्क</p>' + priceList(false) + '<div class="jt-bot-opts"><button type="button" data-a="book">📞 अभी बुक करें</button><a href="consultation.html">पूरी जानकारी देखें →</a></div>'); },
      kundali: function () { say(back() + '<p class="jt-bot-msg">कुंडली</p><div class="jt-bot-opts"><a href="kundali-form.html">मुफ़्त जन्म कुंडली बनाएँ</a><a href="sampurna-kundali.html">सम्पूर्ण कुंडली (35+ पेज) · ₹299</a><a href="kundali-milan.html">मुफ़्त कुंडली मिलान</a><button type="button" data-a="plan" data-id="k30">सम्पूर्ण कुंडली + ज्योतिषी की जाँच + 30 मिनट कॉल · ₹1,101</button></div>'); },
      daily: function () { say(back() + '<p class="jt-bot-msg">रोज़ की जानकारी</p><div class="jt-bot-opts"><a href="rashifal.html">आज का राशिफल</a><a href="panchang.html">आज का पंचांग</a><a href="ekadashi-list.html">एकादशी सूची 2026–27</a><a href="tyohar-2026.html">त्योहार 2026</a><a href="vivah-muhurat-2026.html">विवाह मुहूर्त 2026</a></div>'); },
      bhakti: function () { say(back() + '<p class="jt-bot-msg">भक्ति संग्रह</p><div class="jt-bot-opts"><a href="hanuman-chalisa.html">हनुमान चालीसा</a><a href="om-jai-jagdish-hare-aarti.html">ॐ जय जगदीश हरे</a><a href="sundarkand.html">सुंदरकांड</a><a href="ekadashi-vrat-katha.html">एकादशी व्रत कथा</a><a href="bhakti-sangrah.html">सभी पाठ, आरती व कथाएँ →</a></div>'); },
      faq: function () { say(back() + '<p class="jt-bot-msg">सामान्य प्रश्न</p>' + FAQ.map(function (q) { return "<details><summary>" + q[0] + "</summary><p>" + q[1] + "</p></details>"; }).join("") + '<div class="jt-bot-opts"><button type="button" data-a="book">📞 परामर्श बुक करें</button></div>'); }
    };
    function form() {
      var meet = plan.g === "meet", amt = parseInt(String(plan.p).replace(/[^0-9]/g, ""), 10) || 0, upi = amt > 0 && !meet;
      say('<button type="button" class="jt-bot-back" data-a="book">← दूसरा विकल्प चुनें</button>' +
        '<p class="jt-bot-msg"><b>' + plan.t + "</b> · " + plan.p + "<small>" + (upi ? (plan.g === "msg" ? "अगले कदम में " + plan.p + " का ऑनलाइन भुगतान। उपाय WhatsApp संदेश में आएँगे।" : "अगले कदम में कॉल का समय और " + plan.p + " का ऑनलाइन भुगतान।") : "विवरण WhatsApp पर जाएगा — ज्योतिषी जी तारीख और अग्रिम भुगतान बताएँगे।") + "</small></p>" +
        '<form class="jt-bot-form" novalidate>' +
        '<label>आपका नाम<input name="n" autocomplete="name" required></label>' +
        '<label>जन्म तिथि<input name="d" type="date" required></label>' +
        '<label>जन्म समय<input name="t" type="time"></label>' +
        '<label>जन्म स्थान<input name="p" placeholder="जैसे: लखनऊ, उत्तर प्रदेश"></label>' +
        (meet ? '<label>पसंद की तारीख व शहर<input name="w" placeholder="जैसे: 20 नवंबर, लखनऊ"></label>' : "") +
        '<label>मुख्य प्रश्न (वैकल्पिक)<textarea name="q" rows="2" placeholder="जैसे: करियर, विवाह, नौकरी"></textarea></label>' +
        '<p class="jt-bot-err" role="alert"></p>' +
        '<button type="submit" class="jt-bot-send">' + (upi ? "भुगतान पर जाएँ →" : "WhatsApp पर भेजें") + "</button></form>");
      body.querySelector("form").addEventListener("input", function (e) { e.currentTarget.querySelector(".jt-bot-err").textContent = ""; });
      body.querySelector("form").addEventListener("submit", function (e) {
        e.preventDefault();
        var f = e.target, v = function (k) { return f[k] ? f[k].value.trim() : ""; }, er = f.querySelector(".jt-bot-err");
        if (!v("n") || !v("d")) { er.textContent = "कृपया नाम और जन्म तिथि भरें।"; (v("n") ? f.d : f.n).focus(); return; }
                var d = v("d").split("-"), dd = d.length === 3 ? d[2] + "-" + d[1] + "-" + d[0] : v("d");
        var det = "जन्म तिथि: " + dd + (v("t") ? "\nजन्म समय: " + v("t") : "") + (v("p") ? "\nजन्म स्थान: " + v("p") : "") + (v("q") ? "\nप्रश्न: " + v("q") : "");
        var msg = "नमस्ते, मुझे " + plan.t + " (" + plan.p + ") चाहिए।\nनाम: " + v("n") + "\n" + det + (v("w") ? "\nपसंद की तारीख/शहर: " + v("w") : "") + "\n(jyotishtark.in से)";
        try { if (window.gtag) window.gtag("event", "generate_lead", { lead_type: plan.id, currency: "INR" }); } catch (err) { /* ignore */ }
        if (upi) {
          var paid = "नमस्ते, मैंने " + plan.t + " के लिए " + plan.p + " UPI से भेजे हैं (स्क्रीनशॉट साथ में)।\nनाम: " + v("n") + "\n" + det + "\n(jyotishtark.in से)";
          upiBox({ amount: amt, title: plan.t, msg: paid, note: "JT " + plan.id, svc: plan.id, name: v("n") });
          say('<p class="jt-bot-msg">💳 ' + plan.p + ' का भुगतान पूरा करें।<small>भुगतान के बाद बुकिंग की जानकारी वाला पेज अपने-आप खुलेगा।</small></p><div class="jt-bot-opts"><button type="button" data-a="book">← दूसरा विकल्प</button></div>');
          return;
        }
        window.open("https://wa.me/" + WA + "?text=" + encodeURIComponent(msg), "_blank", "noopener");
        say('<p class="jt-bot-msg">धन्यवाद 🙏 WhatsApp में संदेश तैयार है — वहाँ <b>Send</b> दबाएँ।</p><div class="jt-bot-opts"><button type="button" data-a="home">← ज्योतिष एक्सपर्ट</button></div>');
      });
    }
    function money(v) { return "₹" + Number(v).toLocaleString("en-IN"); }
    var cur = "";
    function open(v) {
      var was = sh.isOpen(); sh.open(); hideOffer(false);
      v = views[v] ? v : "home";
      if (v !== "home" || !body.querySelector(".jt-ai")) { cur = v; (views[v])(); } // reopening keeps the chat as it was
    }
    function close() { sh.close(); }
    panel.addEventListener("submit", function (e) {
      var f = e.target; if (!f.classList || !f.classList.contains("jt-bot-ask")) return;
      e.preventDefault(); var q = (f.q.value || "").trim(); if (q) ai(q); else f.q.focus();
    });
    panel.addEventListener("click", function (e) {
      var b = e.target.closest("[data-a]"); if (!b) return;
      var a = b.dataset.a;
      if (a === "close") return close();
      if (a === "plan") { plan = PLANS.filter(function (x) { return x.id === b.dataset.id; })[0]; return form(); }
      (views[a] || home)();
    });
    document.addEventListener("click", function (e) {
      var t = e.target.closest("[data-jt-bot]"); if (!t) return;
      e.preventDefault(); var id = t.getAttribute("data-jt-bot");
      if (id && id.indexOf("plan:") === 0) { open("book"); plan = PLANS.filter(function (x) { return x.id === id.slice(5); })[0]; if (plan) form(); }
      else open(id);
    });
    window.jtBotOpen = open;
    window.JT_ASK = function (q) { sh.open(); hideOffer(false); cur = "home"; if (window.JTAI && body.querySelector(".jt-ai")) window.JTAI.ask(q); else ai(q); };
    aiAfterPay(window.JT_ASK);
    aiNudge(btn, function (q) { sh.open(); hideOffer(false); cur = "home"; if (window.JTAI && body.querySelector(".jt-ai")) window.JTAI.ask(q); else ai(q); });
  }

  /* ---------- Kundali popup: "what do you want to know?" — each house of the chart opens the expert chat with that question.
     Opens once the visitor has read a little; closed = stays away for 7 days; × / Esc / backdrop closes ---------- */
  function store(kind, k, v) { try { var s = window[kind]; if (v === undefined) return s.getItem(k); s.setItem(k, v); } catch (e) { return null; } }
  var adLast = null;
  function hideOffer() {
    var o = document.getElementById("jtAd"); if (!o) return;
    o.remove();
    document.documentElement.classList.remove("jt-ad-open");
    document.removeEventListener("keydown", adKeys, true);
    if (adLast && adLast.focus) { try { adLast.focus({ preventScroll: true }); } catch (e) { /* ignore */ } }
  }
  function adKeys(e) {
    var o = document.getElementById("jtAd"); if (!o) return;
    if (e.key === "Escape") { e.preventDefault(); hideOffer(); return; }
    if (e.key === "Tab") { // keep focus inside the dialog
      var f = o.querySelectorAll("a[href],button"); if (!f.length) return;
      var a = f[0], z = f[f.length - 1];
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
      else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    }
  }
  function offer() {
    return; // switched off 25 Dec 2026: it covered the page in the middle of a reading (shown to 254 people, 1 tap)
    if (document.body.hasAttribute("data-no-offer") || /(consultation|account|my-report|wallet-admin|payment[a-z-]*|refund|cancellation|terms-of-service|privacy[a-z-]*)\.html$/.test(location.pathname) || /[?&]jtadmin=/.test(location.search)) return;
    if (/[?&](ask|call|jtpaid|dost)=/.test(location.search) || store("sessionStorage", "jt-ad-seen") || Date.now() - (+store("localStorage", "jt-ad-at") || 0) < 7 * 864e5) return;
    // show only after the visitor has engaged (40% scroll or 35 s), never on first paint
    var fired = false, timer = null;
    function arm() {
      if (fired) return; fired = true;
      window.removeEventListener("scroll", onScroll);
      if (timer) clearTimeout(timer);
      showOffer();
    }
    function onScroll() {
      var h = document.documentElement.scrollHeight - window.innerHeight;
      if (h > 0 && window.scrollY / h >= 0.4) arm();
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    timer = setTimeout(arm, 35000);
  }
  function showOffer() {
    setTimeout(function () {
      if (document.getElementById("jtAd")) return;
      // never over an open chat, a payment box or a form being filled: try again a little later
      var ae = document.activeElement;
      if (/(^| )(jtx-open|jtx-on|jt-bot-open|mrv-on)( |$)/.test(document.documentElement.className) || document.getElementById("jtUpi") || (ae && /^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName))) { setTimeout(showOffer, 20000); return; }
      store("sessionStorage", "jt-ad-seen", "1");
      adLast = document.activeElement;
      store("localStorage", "jt-ad-at", String(Date.now()));
      // [house, big word, small line, question, expert]
      var H = [
        ["h2", L("पैसा", "Money"), "", L("मेरी आर्थिक स्थिति कब और कैसे सुधरेगी?", "When and how will my finances improve?"), "arjun"],
        ["h12", L("विदेश", "Abroad"), "", L("मेरी कुंडली में विदेश जाने का योग है?", "Does my chart show going abroad?"), "arjun"],
        ["h1", L("मेरा सवाल", "My question"), L("खुद लिखें", "write it yourself"), "", "arjun"],
        ["h4", L("घर", "Home"), L("अपना कब होगा?", "my own house?"), L("मेरा अपना घर कब होगा?", "When will I have my own home?"), "arjun"],
        ["h10", L("नौकरी", "Job"), L("कब लगेगी?", BNP ? "when will I get one?" : "when?"), L("मेरी नौकरी कब लगेगी?", "When will I get a job?"), "arjun"],
        ["h7", L("शादी", "Marriage"), L("कब होगी?", BNP ? "when will it happen?" : "when?"), L("मेरी शादी कब होगी?", "When will I get married?"), "meera"]
      ];
      var o = document.createElement("div");
      o.id = "jtAd"; o.className = "jt-ad no-print";
      o.innerHTML =
        '<div class="jt-ad-box" role="dialog" tabindex="-1" aria-modal="true" aria-labelledby="jtAdT" aria-describedby="jtAdD">' +
        '<div class="jt-ad-hd"><div><h2 id="jtAdT">' + L("क्या जानना है?", "What’s on your mind?") + '</h2><p id="jtAdD">' + L("कुंडली का घर छुएँ, जवाब अभी पाएँ", "Tap a house, get an answer now") + '</p></div>' +
        '<button type="button" class="jt-ad-x" data-ad-close aria-label="' + L("बंद करें", "Close") + '"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>' +
        '<div class="jt-ad-k">' + H.map(function (h, i) { return '<button type="button" class="jt-ad-h jt-ad-' + h[0] + '" data-ad-h="' + i + '"><b>' + h[1] + "</b>" + (h[2] ? "<span>" + h[2] + "</span>" : "") + "</button>"; }).join("") +
        '<svg viewBox="0 0 340 340" fill="none" aria-hidden="true"><path class="g" d="M1.5 1.5h337v337h-337zM0 0l85 85M340 0l-85 85M0 340l85-85M340 340l-85-85M170 0L340 170L170 340L0 170z"/><path class="m" d="M85 85l170 170M255 85L85 255"/></svg></div>' +
        '<p class="jt-ad-n">' + L("AI ज्योतिषी से चैट: रोज़ 11 प्रश्न मुफ़्त।", "Chat with our AI astrologer: 11 questions free every day.") + '</p>' +
        '<div class="jt-ad-me"><img src="' + siteRoot() + 'images/ui/gyanendra.webp" alt="" width="54" height="54"><p><b>' + L("ज्ञानेंद्र जी से बात", "Gyanendra ji") + "</b><br>" + L("ऑडियो कॉल ₹301 से", "Audio call from ₹301") + '</p><a href="' + siteRoot() + (EN || BNP ? "en/" : "") + 'consultation.html#plan">' + L("समय चुनें", "Pick a time") + "</a></div>" +
        '</div>';
      o.addEventListener("click", function (e) {
        var b = e.target.closest("[data-ad-h]"); if (!b) return;
        var h = H[+b.getAttribute("data-ad-h")], n = 0; hideOffer();
        try { if (window.gtag) window.gtag("event", "kundali_popup_ask", { house: h[0] }); } catch (x) { /* ignore */ }
        (function go() { if (window.JT_ASK) { window.JT_AI_PERSONA = h[4]; window.JT_ASK(h[3]); } else if (n++ < 60) setTimeout(go, 150); })();
      });
      document.body.appendChild(o);
      document.documentElement.classList.add("jt-ad-open");
      o.addEventListener("click", function (e) {
        if (e.target === o || e.target.closest("[data-ad-close]")) hideOffer();
      });
      document.addEventListener("keydown", adKeys, true);
      var first = o.querySelector(".jt-ad-box"); if (first) first.focus({ preventScroll: true });
      try { if (window.gtag) window.gtag("event", "welcome_ad_shown"); } catch (e) { /* ignore */ }
    }, 300);
  }

  // cards with data-end="YYYY-MM-DD" (upcoming festivals, muhurats) disappear once their last day has passed (India time)
  function expireCards() {
    var t = new Date(Date.now() + 330 * 6e4).toISOString().slice(0, 10);
    Array.prototype.forEach.call(document.querySelectorAll("[data-end]"), function (el) { if (/^\d{4}-\d{2}-\d{2}$/.test(el.dataset.end) && el.dataset.end < t) el.remove(); });
  }
  try { expireCards(); } catch (e) { /* */ }
  document.addEventListener("DOMContentLoaded", function () { try { expireCards(); } catch (e) { /* */ } });
  // "11 free questions a day" above the footer on every page (1 Jan 2027); the button opens the chat
  function freeAsk() {
    if (document.getElementById("jtFree") || document.body.hasAttribute("data-no-share") || /\/(jyotish-expert|account|my-report|wallet-admin|malik-[a-z]+|payment[a-z-]*|refund|cancellation|terms-of-service|privacy[a-z-]*|shipping[a-z-]*|disclaimer)\.html$/.test(location.pathname)) return;
    var f = document.querySelector("footer.jt-footer"); if (!f) return;
    var BN = document.documentElement.lang === "bn", t = function (h, e, b) { return BN ? b : EN ? e : h; }, st = document.createElement("style"), d = document.createElement("div");
    st.textContent = "#jtFree{max-width:880px;margin:32px auto 0;padding:0 16px;font-family:Mukta,system-ui,sans-serif}#jtFree>div{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px 20px;padding:18px;border-radius:12px;background:#651A1B;color:#fff}#jtFree p{flex:1 1 260px;min-width:0;margin:0;font-size:16px;line-height:1.5;color:#F3E2C0}#jtFree b{display:block;font-size:20px;font-weight:600;line-height:1.4;color:#fff}" +
      "#jtFree a{display:inline-flex;align-items:center;justify-content:center;min-height:48px;padding:0 22px;border-radius:8px;background:#F3E2C0!important;color:#651A1B!important;font-size:18px;font-weight:600;text-decoration:none}#jtFree a:focus-visible{outline:3px solid #E9C46A;outline-offset:3px}@media (max-width:480px){#jtFree a{width:100%}}";
    document.head.appendChild(st); d.id = "jtFree"; d.className = "no-print";
    d.innerHTML = "<div><p><b>" + t("अब रोज़ 11 सवाल मुफ़्त पूछिए", "Now ask 11 questions free every day", "এখন রোজ ১১টি প্রশ্ন বিনামূল্যে করুন") + "</b>" + t("AI ज्योतिषी आपकी कुंडली देखकर उत्तर देता है। लॉगिन नहीं चाहिए।", "Our AI astrologer answers from your own birth chart. No login needed.", "AI জ্যোতিষী আপনার কুণ্ডলী দেখে উত্তর দেয়। লগইন লাগে না।") + '</p><a href="' + siteRoot() + (BN ? "bn/" : EN ? "en/" : "") + 'jyotish-expert.html">' + t("सवाल पूछें", "Ask a question", "প্রশ্ন করুন") + "</a></div>";
    f.parentNode.insertBefore(d, f);
    d.querySelector("a").addEventListener("click", function (e) {
      try { if (window.gtag) window.gtag("event", "free_ask_click", { page: location.pathname }); } catch (x) { /* */ }
      var b = document.querySelector(".jtx-fab"); if (b && !e.ctrlKey && !e.metaKey) { e.preventDefault(); b.click(); }
    });
  }
  // WhatsApp channel strip above the footer on every page
  var CHANNEL = "https://whatsapp.com/channel/0029Vb8h2fV1t90Z79nyAi23";
  window.JT_CHANNEL = CHANNEL;
  function channel() {
    if (document.getElementById("jtChan") || document.body.hasAttribute("data-no-share")) return;
    var f = document.querySelector("footer.jt-footer, footer");
    if (!f) return;
    var d = document.createElement("div");
    d.id = "jtChan";
    d.className = "no-print";
    d.style.cssText = "max-width:880px;margin:24px auto 0;padding:0 16px;font-family:Mukta,system-ui,sans-serif";
    d.innerHTML = "<div style='display:flex;flex-wrap:wrap;align-items:center;gap:10px 16px;justify-content:space-between;background:#E8F6EC;border:1px solid #9AD3AB;border-radius:12px;padding:14px 16px'>" +
      (EN ? "<div style='flex:1 1 260px;min-width:0'><b style='font-size:17px;color:#14532D'>Daily panchang, horoscope and festivals — on WhatsApp</b><br><span style='font-size:14.5px;color:#3F5F49'>Follow the Jyotish Tark WhatsApp channel. Free, no spam (mostly in Hindi).</span></div>" : document.documentElement.lang === "bn" ? "<div style='flex:1 1 260px;min-width:0'><b style='font-size:17px;color:#14532D'>রোজকার পঞ্জিকা, রাশিফল ও উৎসব — WhatsApp-এ</b><br><span style='font-size:14.5px;color:#3F5F49'>জ্যোতিষ তর্কের WhatsApp চ্যানেল ফলো করুন। বিনামূল্যে, স্প্যাম নেই (বেশিরভাগ হিন্দিতে)।</span></div>" : "<div style='flex:1 1 260px;min-width:0'><b style='font-size:17px;color:#14532D'>रोज़ का पंचांग, राशिफल और व्रत-त्योहार — WhatsApp पर</b><br><span style='font-size:14.5px;color:#3F5F49'>ज्योतिष तर्क का WhatsApp चैनल फ़ॉलो करें। मुफ़्त, कोई स्पैम नहीं।</span></div>") +
      "<a href='" + CHANNEL + "' target='_blank' rel='noopener' data-chan style='flex:0 0 auto;display:inline-flex;align-items:center;min-height:46px;padding:0 18px;border-radius:10px;background:#177a41;color:#fff;font-weight:800;text-decoration:none'>" + (EN ? "Follow channel" : document.documentElement.lang === "bn" ? "চ্যানেল ফলো করুন" : "चैनल फ़ॉलो करें") + "</a></div>";
    f.parentNode.insertBefore(d, f);
    d.querySelector("[data-chan]").addEventListener("click", function () { try { if (window.gtag) window.gtag("event", "channel_follow_click", { page: location.pathname }); } catch (e) { /* */ } });
  }
  // back from paying for AI questions (?jtpaid=aiq&order_id=…): keep the order, reopen the chat with the saved question
  function aiAfterPay(askFn) {
    try {
      var p = new URLSearchParams(location.search), oid = p.get("order_id") || "";
      if (p.get("jtpaid") !== "aiq" || !/^JTAIQ\d{12}[A-Z0-9]{4}$/.test(oid)) return;
      var a = JSON.parse(localStorage.getItem("jt-aiq") || "[]"); if (a.indexOf(oid) < 0) a.push(oid); localStorage.setItem("jt-aiq", JSON.stringify(a.slice(-10)));
      // paid from another page (e.g. the tarot reading): go back there; that page finishes the answer itself
      var from = sessionStorage.getItem("jt-aiq-from") || "";
      if (/^\/[A-Za-z0-9\/_.\-]{1,120}\.html$/.test(from)) { if (location.pathname !== from) { location.replace(from + location.search); return; } sessionStorage.removeItem("jt-aiq-from"); return; }
      var q = sessionStorage.getItem("jt-aiq-q") || ""; sessionStorage.removeItem("jt-aiq-q");
      setTimeout(function () { askFn(q || (document.documentElement.lang === "en" ? "Thank you, I have paid." : "धन्यवाद, मैंने भुगतान कर दिया है।")); }, 600);
    } catch (e) { /* */ }
  }
  // back from paying for call minutes (?jtpaid=aicall|aimin&order_id=…): keep the order and open the call screen again
  function callAfterPay() {
    try {
      var p = new URLSearchParams(location.search), oid = p.get("order_id") || "";
      if (!/^(aicall|aimin)$/.test(p.get("jtpaid") || "") || !/^JTAI(CALL|MIN)\d{12}[A-Z0-9]{4}$/.test(oid)) return;
      var a = JSON.parse(localStorage.getItem("jt-calls") || "[]"); if (a.indexOf(oid) < 0) a.push(oid); localStorage.setItem("jt-calls", JSON.stringify(a.slice(-10)));
      var f = {}; try { f = JSON.parse(sessionStorage.getItem("jt-call-from") || "{}") || {}; } catch (e) { f = {}; }
      if (f.path && /^\/[A-Za-z0-9\/_.\-]{0,120}$/.test(f.path) && location.pathname !== f.path) { location.replace(f.path + location.search); return; }
      sessionStorage.removeItem("jt-call-from");
      var id = /^(arjun|meera|devvrat)$/.test(f.p || "") ? f.p : "arjun", n = 0;
      (function go() { if (window.JT_ASK) { window.JT_AI_CALLNOW = 1; window.JT_AI_PERSONA = id; window.JT_ASK(""); } else if (n++ < 60) setTimeout(go, 150); })();
    } catch (e) { /* */ }
  }
  callAfterPay();
  var aiP = null;
  function loadAI() {
    if (window.JTAI) return Promise.resolve();
    if (aiP) return aiP;
    aiP = new Promise(function (ok, no) {
      var s = document.createElement("script"); s.src = (window.JT_BASE || "") + "jt-ai.js?v=212"; s.async = true;
      s.onload = function () { window.JTAI ? ok() : no(new Error("ai")); }; s.onerror = function () { aiP = null; no(new Error("ai")); };
      document.head.appendChild(s);
    });
    return aiP;
  }
  function enHelp() {
    if (document.getElementById("jtAiEn")) return;
    var sh, mounted = false;
    function go(q, fresh) {
      sh.open();
      loadAI().then(function () {
        if (!mounted || fresh) { mounted = true; window.JTAI.mount(sh.body, { q: q, full: true }); }
        else if (q) window.JTAI.ask(q);
      }).catch(function () { sh.body.innerHTML = '<p class="jt-bot-msg">Jyotish Expert could not open — check the connection and try again, or <a href="' + siteRoot() + 'en/consultation.html">book a consultation</a>.</p>'; });
    }
    sh = aiShell({ btnId: "jtAiEnBtn", panelId: "jtAiEn", onOpen: function () { go(); }, onNew: function () { go("", true); } });
    window.JTAI_OPEN = go; window.JT_ASK = function (q) { go(q); };
    aiAfterPay(window.JT_ASK);
    aiNudge(sh.fab, function (q) { go(q); });
  }
  function enHelpWa() {
    if (document.getElementById("jtEnHelp")) return;
    var a = document.createElement("a");
    a.id = "jtEnHelp"; a.className = "no-print";
    a.href = siteRoot() + "en/consultation.html";
    a.setAttribute("aria-label", "Help and consultation");
    a.innerHTML = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M21 11.5a8.4 8.4 0 0 1-12.4 7.4L3 21l2.1-5.4A8.4 8.4 0 1 1 21 11.5z"/></svg><span>Help</span>';
    a.style.cssText = "position:fixed;right:16px;bottom:16px;z-index:9000;display:inline-flex;align-items:center;gap:8px;min-height:50px;padding:0 18px;border-radius:999px;background:#177a41;color:#fff;font:700 16px Mukta,system-ui,sans-serif;text-decoration:none;box-shadow:0 10px 24px rgba(0,0,0,.25)";
    document.body.appendChild(a);
  }
  // on English pages, a link to a Hindi-only page first shows the English "this page is in Hindi" note
  function enLinks() {
    document.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest("a[href]"); if (!a || a.id === "jtLang" || a.hasAttribute("data-hi") || e.defaultPrevented) return;
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.button) return;
      var u; try { u = new URL(a.href); } catch (x) { return; } // a.href respects <base>
      if (u.origin !== location.origin || /\/en\//.test(u.pathname)) return;
      var file = u.pathname.split("/").pop();
      if (!file || file === "index.html" || !/\.html$/.test(file)) return; // Hindi home and files (PDF, images) open as they are
      e.preventDefault(); location.href = enFor(file);
    });
  }

  // ---------- low-price tag on report pages and the home page (Dec 2026) ----------
  // Comparison kept factual: several astrology sites sell a detailed kundali PDF for ₹299–₹500 or more.
  function cheapTag() {
    var path = location.pathname, home = /(^|\/)(index\.html)?$/.test(path) || /\/(en|bn)\/?$/.test(path); if (BNP && !home) return;
    if (!home && !/(sampurna-kundali|kundali-form|kp-astrology|numerology|mobile-number-numerology|mera-2027|career-report|guru-shani-gochar-report|shani-sade-sati-report|upay-report|vivah-samay-report|santan-report|videsh-yog-report|shiksha-report)\.html$/.test(path)) return;
    if (document.querySelector(".jt-cheap")) return;
    if (!document.getElementById("jt-cheap-css")) { var st = document.createElement("style"); st.id = "jt-cheap-css"; st.textContent = ".jt-cheap{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:6px 10px;max-width:760px;margin:12px auto;padding:10px 14px;border:2px solid #15803D;border-radius:14px;background:#F0FDF4;color:#14532D;font:600 15px/1.45 Mukta,system-ui,sans-serif;text-align:center}.jt-cheap b{background:#15803D;color:#fff;border-radius:999px;padding:2px 10px;font-weight:800;white-space:nowrap}.jt-cheap small{display:block;width:100%;color:#3F6212;font-weight:500;font-size:13px}"; document.head.appendChild(st); }
    var d = document.createElement("div"); d.className = "jt-cheap no-print"; d.setAttribute("role", "note");
    var vpTxt = Date.now() < Date.parse("2027-01-06T00:00:00+05:30");
    d.innerHTML = document.documentElement.lang === "bn" ? "<b>📄 আপনার নিজের কুণ্ডলী থেকে তৈরি রিপোর্ট</b><span>এক বিষয়ের রিপোর্ট ₹৯৯ · সম্পূর্ণ কুণ্ডলী (১৭ অধ্যায়) ₹২৯৯ · KP ₹৯৯ · সংখ্যাতত্ত্ব ও মোবাইল নম্বর ₹১৯৯ · বর্ষফল ২০২৭ " + (vpTxt ? "₹৯৯ (৫ জানুয়ারি পর্যন্ত)" : "₹১৯৯") + "</span><small>বৈদিক পারাশরী গণনা · টাকা দেওয়ার পরেই PDF · <a href=\"" + (window.JT_BASE || "") + "en/reports.html\">সব রিপোর্টের তুলনা</a></small>" : EN ? "<b>📄 Made from your own birth chart</b><span>Single-topic reports ₹99 · Full Kundali (17 chapters) ₹299 · KP ₹99 · Numerology &amp; Mobile number ₹199 · Varshphal 2027 " + (vpTxt ? "₹99 until 5 Jan" : "₹199") + "</span><small>Vedic Parashari calculation · the PDF opens right after payment · <a href=\"" + (window.JT_BASE || "") + "en/reports.html\">compare all reports</a></small>"
                     : "<b>📄 आपकी अपनी कुंडली से बनी रिपोर्ट</b><span>एक विषय की रिपोर्ट ₹99 · सम्पूर्ण कुंडली (17 अध्याय) ₹299 · KP ₹99 · अंक ज्योतिष व मोबाइल नंबर ₹199 · वर्षफल 2027 " + (vpTxt ? "₹99 (5 जनवरी तक)" : "₹199") + "</span><small>वैदिक पाराशरी गणना · भुगतान के तुरंत बाद PDF · <a href=\"" + (window.JT_BASE || "") + "reports.html\">सभी रिपोर्ट की तुलना</a></small>";
    var at = null;
    if (home) { var ks = document.querySelectorAll(".jh-k"); for (var i = 0; i < ks.length; i++) if (/विस्तृत रिपोर्ट|বিস্তারিত রিপোর্ট|Detailed report|Reports/i.test(ks[i].textContent)) { at = ks[i].closest(".jh-st"); break; } }
    if (!at) at = document.querySelector("main h1, h1");
    if (!at) return;
    at.insertAdjacentElement("afterend", d);
  }

  // ---------- remember birth details (Dec 2026) ----------
  // Once someone fills their details in any form (free kundali, report pages, calculators), every empty
  // birth-detail field on the site is filled with them until they change them. Kept only in this browser.
  // Fields of a second person (groom/bride, partner) are remembered separately, field by field.
  var ME_KEY = "jt_me";
  var ROLE_FIXED = { userName: "name", homeUserName: "name", userDob: "dob", homeUserDob: "dob", birthTime: "time", birthPlace: "place", userGender: "gender", spMarital: "status" };
  function meRole(el) {
    var id = el && el.id || ""; if (!id || el.tagName === "DIV" || el.type === "hidden" || el.type === "checkbox" || el.type === "radio") return null;
    if (ROLE_FIXED[id]) return ROLE_FIXED[id];
    var m = /^[a-z]{1,4}(Name|Dob|Time|Place|Gender|Status)$/.exec(id); if (!m) return null;
    return { Name: "name", Dob: "dob", Time: "time", Place: "place", Gender: "gender", Status: "status" }[m[1]];
  }
  function mePair(el) { return /^(b|g|boy|girl|groom|bride|p2|par|cp|vb|vg|na|mu)[A-Z]/.test(el.id) && !/^(bhr)/.test(el.id); }
  function meGet() { try { return JSON.parse(localStorage.getItem(ME_KEY) || "{}") || {}; } catch (e) { return {}; } }
  function meSet(o) { try { localStorage.setItem(ME_KEY, JSON.stringify(o)); } catch (e) { /* private mode */ } }
  function fieldKey(el) { return "jt_f:" + el.id; }
  function meFill(root) {
    var me = meGet(), els = (root || document).querySelectorAll("input[id], select[id]");
    for (var i = 0; i < els.length; i++) {
      var el = els[i], role = meRole(el); if (!role || el.dataset.jtMe) continue;
      el.dataset.jtMe = "1";
      if (el.value && el.tagName !== "SELECT") continue;
      var v, lat, lng;
      if (mePair(el)) { try { var f = JSON.parse(localStorage.getItem(fieldKey(el)) || "null"); if (f) { v = f.v; lat = f.lat; lng = f.lng; } } catch (e) { v = null; } }
      else { v = me[role]; if (role === "place") { lat = me.lat; lng = me.lng; } }
      if (v == null || v === "") continue;
      if (el.tagName === "SELECT") { var ok = false; for (var k = 0; k < el.options.length; k++) if (el.options[k].value === v) ok = true; if (!ok || (el.value && el.selectedIndex > 0)) continue; el.value = v; el.dispatchEvent(new Event("change", { bubbles: true })); continue; }
      el.value = v;
      if (role === "place") { if (lat != null && lat !== "") { el.dataset.lat = lat; el.dataset.lng = lng; } el.dispatchEvent(new Event("change", { bubbles: true })); }
      else { el.dispatchEvent(new Event("input", { bubbles: true })); el.dispatchEvent(new Event("change", { bubbles: true })); }
    }
  }
  function meSave(el) {
    var role = meRole(el); if (!role) return;
    var v = (el.value || "").trim(), lat = el.dataset && el.dataset.lat, lng = el.dataset && el.dataset.lng;
    if (mePair(el)) { try { if (v) localStorage.setItem(fieldKey(el), JSON.stringify({ v: v, lat: lat, lng: lng })); } catch (e) { /* */ } return; }
    if (!v) return;
    // one person's details stay together: a time or place typed in some other form must not join this person's birth date
    if (role === "time" || role === "place" || role === "dob") {
      var box = el.form || el.closest("section, .card, main") || document, dEl = null, all = box.querySelectorAll("input[id]"), cur = meGet();
      for (var q = 0; q < all.length; q++) if (!mePair(all[q]) && meRole(all[q]) === "dob") { dEl = all[q]; break; }
      if (role !== "dob" && !(dEl && dEl.value)) return;
      if (dEl && dEl.value && cur.dob && cur.dob !== dEl.value) {   // another birth date = another person: start their details afresh
        var fresh = { dob: dEl.value };
        for (var r = 0; r < all.length; r++) { var rr = mePair(all[r]) ? null : meRole(all[r]); if (rr && all[r].value) { fresh[rr] = all[r].value.trim(); if (rr === "place" && all[r].dataset.lat) { fresh.lat = all[r].dataset.lat; fresh.lng = all[r].dataset.lng; } } }
        meSet(fresh);
      }
    }
    var me = meGet();
    if (role === "place") { if (!lat) return; me.place = v; me.lat = lat; me.lng = lng; }   // only a place picked from the list (it has coordinates)
    else me[role] = v;
    meSet(me);
  }
  function remember() {
    meFill(document);
    document.addEventListener("change", function (e) { meSave(e.target); }, true);
    document.addEventListener("focusout", function (e) { if (e.target && meRole(e.target) === "place") setTimeout(function () { meSave(e.target); }, 250); }, true);
    document.addEventListener("submit", function (e) { var els = e.target.querySelectorAll ? e.target.querySelectorAll("input[id], select[id]") : []; for (var i = 0; i < els.length; i++) meSave(els[i]); }, true);
    document.addEventListener("click", function (e) { var t = e.target; if (t && t.closest && t.closest("li[role=option], .place-autocomplete-item, [data-i], #birthPlaceDropdown *")) setTimeout(function () { var els = document.querySelectorAll("input[id]"); for (var i = 0; i < els.length; i++) if (meRole(els[i]) === "place") meSave(els[i]); }, 300); }, true);
    // forms drawn later by scripts (calculators, report forms)
    var mt = null;
    try { new MutationObserver(function (ms) { for (var i = 0; i < ms.length; i++) if (ms[i].addedNodes.length) { clearTimeout(mt); mt = setTimeout(function () { meFill(document); }, 300); break; } }).observe(document.body, { childList: true, subtree: true }); } catch (e) { /* old browser */ }
  }

  // ---------- price comparison cards (Dec 2026) ----------
  // <div data-jt-tiers="career|gochar|…|sampurna|kp|milan"></div> → 2–3 cards side by side, so the visitor sees
  // what each price gives. Facts only: chapter counts are the real ones; no "most popular", no countdown.
  var TOPIC = {
    career: ["करियर रिपोर्ट", "Career Report", 7], gochar: ["गुरु-शनि गोचर रिपोर्ट", "Jupiter-Saturn Transit Report", 5],
    sadesati: ["साढ़ेसाती रिपोर्ट", "Sade Sati Report", 5], upay: ["उपाय रिपोर्ट", "Remedies Report", 4],
    vsamay: ["विवाह समय रिपोर्ट", "Marriage Timing Report", 7], santan: ["संतान रिपोर्ट", "Children Report", 7],
    videsh: ["विदेश योग रिपोर्ट", "Foreign Yoga Report", 7], shiksha: ["शिक्षा रिपोर्ट", "Education Report", 7]
  };
  function tiers() {
    var hosts = document.querySelectorAll("[data-jt-tiers]"); if (!hosts.length) return;
    var en = (document.documentElement.getAttribute("lang") || "") === "en", T = function (h, e) { return en ? e : h; }, bn = document.documentElement.lang === "bn", P = siteRoot() + (en || bn ? "en/" : "");  // absolute: pages differ in <base>
    if (!document.getElementById("jt-tiers-css")) {
      var st = document.createElement("style"); st.id = "jt-tiers-css";
      st.textContent = ".jt-tiers{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:12px;margin:14px 0}.jt-tier{position:relative;display:flex;flex-direction:column;gap:6px;padding:16px 14px;border:1px solid #E5D3AE;border-radius:14px;background:#FFFBF4;color:#2B1810}.jt-tier.hi{border:2px solid #7A1F1F;background:#FFF6E6;box-shadow:0 6px 18px rgba(122,31,31,.12)}.jt-tier .tg{position:absolute;top:-11px;left:14px;background:#7A1F1F;color:#fff;font-size:12px;font-weight:700;padding:2px 10px;border-radius:20px}.jt-tier b{font-size:17px;color:#7A1F1F;line-height:1.3}.jt-tier .pr{font-size:28px;font-weight:800;color:#2B1810;line-height:1.1}.jt-tier ul{margin:2px 0 6px;padding-left:18px;font-size:14px;line-height:1.5;color:#4A3628}.jt-tier a{margin-top:auto;display:flex;align-items:center;justify-content:center;min-height:44px;border-radius:10px;background:#fff;color:#7A1F1F;border:1.5px solid #7A1F1F;font-weight:700;text-decoration:none;text-align:center;padding:6px 10px}.jt-tier.hi a{background:#7A1F1F;color:#fff}";
      document.head.appendChild(st);
    }
    var SAM = { t: T("सम्पूर्ण कुंडली", "Full Kundali Report"), p: 299, l: [T("सभी 17 अध्याय, 35+ पेज", "All 17 chapters, 35+ pages"), T("स्वभाव, शिक्षा, करियर, धन, विवाह, संतान, स्वास्थ्य, विदेश", "Nature, education, career, money, marriage, children, health, travel"), T("दशा, अगले 10 वर्ष, योग-दोष, उपाय", "Dasha, the next 10 years, yogas and doshas, remedies")], h: P + "kundali-form.html#sampurna", b: T("₹299 — सब कुछ एक PDF में", "₹299 — everything in one PDF"), tg: T("सभी विषय एक साथ", "Every topic together") };
    var PRE = { t: T("सम्पूर्ण कुंडली + ज्योतिषी की जाँच + 30 मिनट कॉल", "Full Kundali + astrologer’s review + 30-min call"), p: 1101, l: [T("ऊपर की पूरी रिपोर्ट", "The full report"), T("ज्योतिषी ज्ञानेंद्र सिंह तोमर ख़ुद जाँचकर अपनी टिप्पणी जोड़ते हैं", "Astrologer Gyanendra Singh Tomar reviews it himself and adds his notes"), T("30 मिनट ऑडियो कॉल — आपके सवालों पर बात", "A 30-minute audio call on your questions")], h: P + "consultation.html#plan-k30", b: T("₹1,101 — बुक करें", "₹1,101 — book") };
    for (var i = 0; i < hosts.length; i++) {
      var host = hosts[i], k = host.getAttribute("data-jt-tiers"), cards;
      if (TOPIC[k]) cards = [{ t: TOPIC[k][en ? 1 : 0], p: 99, l: [T("सिर्फ़ यह एक विषय — " + TOPIC[k][2] + " अध्याय", "Just this one topic — " + TOPIC[k][2] + " chapters"), T("जन्म विवरण, कुंडली चक्र, दशा फल व उपाय सहित", "With birth details, charts, dasha results and remedies")], h: P + "kundali-form.html?report=" + k, b: T("₹99 — यह रिपोर्ट", "₹99 — this report") }, SAM, PRE];
      else if (k === "sampurna") cards = [{ t: T("एक विषय की रिपोर्ट", "A single-topic report"), p: 99, l: [T("विवाह समय, करियर, शिक्षा, विदेश, संतान, साढ़ेसाती, गोचर या उपाय — कोई एक", "Marriage timing, career, education, foreign, children, Sade Sati, transit or remedies — any one"), T("4–7 अध्याय", "4–7 chapters")], h: P + "reports.html", b: T("₹99 — विषय चुनें", "₹99 — choose a topic") }, SAM, PRE];
      else if (k === "kp") cards = [{ t: T("KP जन्मपत्रिका", "KP Janmapatri"), p: 99, l: [T("KP पद्धति, 22 भाग", "KP system, 22 parts"), T("कस्प, सब-लॉर्ड, घटनाओं का समय", "Cusps, sub-lords, event timing")], h: (bn ? siteRoot() + "bn/" : P) + "kp-astrology.html#kpForm", b: T("₹99 — KP रिपोर्ट", "₹99 — KP report") }, { t: SAM.t, p: 299, l: [T("पाराशरी पद्धति — सभी 17 अध्याय", "Parashari system — all 17 chapters")].concat(SAM.l.slice(1)), h: SAM.h, b: SAM.b, tg: SAM.tg }, PRE];
      else if (k === "milan") cards = [{ t: T("कुंडली मिलान पत्र", "Kundali Milan Patra"), p: 49, l: [T("3–4 पेज: 36 गुण की पूरी सारणी", "3–4 pages: the full 36-guna table"), T("नाड़ी-भकूट दोष व परिहार, दोनों का मंगल दोष, उपाय", "Nadi/Bhakoot with exceptions, Mangal dosha for both, remedies")], h: "#", b: T("₹49 — मिलान पत्र", "₹49 — Milan Patra"), id: "rpPay49" }, { t: T("पूरी विवाह मिलान रिपोर्ट", "Full Marriage Match Report"), p: 399, l: [T("15–20 पेज: मिलान पत्र की हर बात", "15–20 pages: everything in the Milan Patra"), T("दोनों की कुंडली में विवाह योग, साझा अनुकूल समय", "Marriage in both charts, shared good periods"), T("आप दोनों के लिए 2027 के विवाह मुहूर्त", "2027 wedding muhurats for you both")], h: "#", b: T("₹399 — पूरी रिपोर्ट", "₹399 — full report"), id: "rpPay", tg: T("मुहूर्त सहित", "With muhurats") }];
      else continue;
      host.innerHTML = '<div class="jt-tiers">' + cards.map(function (c, n) {
        var hiC = c === SAM || (k === "milan" && n === 1) || (k === "kp" && n === 1);
        return '<div class="jt-tier' + (hiC ? " hi" : "") + '">' + (c.tg ? '<span class="tg">' + c.tg + "</span>" : "") + "<b>" + c.t + '</b><span class="pr">₹' + c.p.toLocaleString("en-IN") + "</span><ul>" + c.l.map(function (x) { return "<li>" + x + "</li>"; }).join("") + '</ul><a href="' + c.h + '" data-tier="' + c.p + '"' + (c.id ? ' data-click="' + c.id + '"' : "") + ">" + c.b + "</a></div>";
      }).join("") + "</div>";
      host.addEventListener("click", function (e) {
        var a = e.target.closest && e.target.closest("a[data-tier]"); if (!a) return;
        try { if (window.gtag) window.gtag("event", "tier_click", { price: a.getAttribute("data-tier"), page: location.pathname }); } catch (x) { /* */ }
        var id = a.getAttribute("data-click"); if (id && document.getElementById(id)) { e.preventDefault(); document.getElementById(id).click(); }
      });
    }
  }
  // ---------- light / dark theme: follows the device unless the visitor picks one with the button in the header ----------
  var DM = window.matchMedia ? matchMedia("(prefers-color-scheme: dark)") : null;
  function themePref(v) { try { if (v === "auto") localStorage.removeItem("jt_theme"); else if (v) localStorage.setItem("jt_theme", v); return localStorage.getItem("jt_theme") || "auto"; } catch (e) { return "auto"; } }
  function themeApply() {
    var p = themePref(), h = document.documentElement, d = p === "auto" ? !!(DM && DM.matches) : p === "dark";
    h.classList.toggle("jtd", d); h.style.colorScheme = d ? "dark" : "light";
    if (d) { if (window.JTDark) window.JTDark.run(); else if (!document.querySelector('script[src*="jt-dark.js"]')) { var s = document.createElement("script"); s.src = "/jt-dark.js?v=5"; document.head.appendChild(s); } }
    document.querySelectorAll(".jt-thmenu button").forEach(function (b) { b.setAttribute("aria-checked", String(b.dataset.v === p)); });
    var tb = document.getElementById("jtTheme"); if (tb) tb.innerHTML = THI[d ? "dark" : "light"];
  }
  var svgT = function (p) { return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + "</svg>"; };
  var THI = { light: svgT('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>'), dark: svgT('<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>'), auto: svgT('<rect x="6" y="2" width="12" height="20" rx="2.5"/><path d="M11 18h2"/>') };
  function themeUI() {
    var row = document.querySelector(".jt-header-row"), lang = document.getElementById("jtLang");
    if (!row || !lang || document.getElementById("jtTheme") || !/jt-theme\*\//.test(document.head.innerHTML)) return;   // pages with their own look
    var w = document.createElement("div"); w.className = "jt-tw no-print";
    w.innerHTML = '<button type="button" id="jtTheme" aria-haspopup="menu" aria-expanded="false" aria-controls="jtThemeMenu" aria-label="' + (EN ? "Theme: light or dark" : "थीम: लाइट या डार्क") + '"></button><div class="jt-thmenu" id="jtThemeMenu" role="menu" hidden>' +
      [["light", EN ? "Light" : document.documentElement.lang === "bn" ? "লাইট" : "लाइट"], ["dark", EN ? "Dark" : document.documentElement.lang === "bn" ? "ডার্ক" : "डार्क"], ["auto", EN ? "Same as device" : document.documentElement.lang === "bn" ? "ফোনের মতো" : "फ़ोन जैसी"]].map(function (x) { return '<button type="button" role="menuitemradio" data-v="' + x[0] + '">' + THI[x[0]] + "<span>" + x[1] + "</span></button>"; }).join("") + "</div>";
    row.insertBefore(w, lang);
    var b = w.firstChild, m = w.lastChild, show = function (on) { m.hidden = !on; b.setAttribute("aria-expanded", String(on)); };
    b.addEventListener("click", function () { show(m.hidden); if (!m.hidden) (m.querySelector("[aria-checked=true]") || m.firstChild).focus(); });
    m.addEventListener("click", function (e) { var t = e.target.closest("button"); if (!t) return; themePref(t.dataset.v); themeApply(); show(false); b.focus(); try { if (window.gtag) window.gtag("event", "theme", { v: t.dataset.v }); } catch (x) { /* */ } });
    document.addEventListener("click", function (e) { if (!w.contains(e.target)) show(false); });
    w.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { show(false); b.focus(); return; }
      if (m.hidden || (e.key !== "ArrowDown" && e.key !== "ArrowUp")) return;
      e.preventDefault(); var l = [].slice.call(m.children), k = l.indexOf(document.activeElement); l[(k + (e.key === "ArrowDown" ? 1 : l.length - 1)) % l.length].focus();
    });
    if (DM && DM.addEventListener) DM.addEventListener("change", themeApply);
    themeApply();
  }
  function init() { if (EN) try { enLinks(); } catch (e) {} menu(); try { cheapTag(); } catch (e) {} try { remember(); } catch (e) {} try { tiers(); } catch (e) {} try { var un = document.querySelectorAll("[data-until]"); for (var ui = 0; ui < un.length; ui++) if (Date.now() >= Date.parse(un[ui].getAttribute("data-until"))) un[ui].hidden = true; } catch (e) {} try { mega(); } catch (e) {} try { document.querySelectorAll(".jt-ticker, .jt-nav-offer, .jt-mt-offer").forEach(function (e) { e.remove(); }); } catch (e) {} try { langToggle(); } catch (e) {} try { acctBtn(); acctLoad(); } catch (e) {} try { themeUI(); } catch (e) {} try { share(); } catch (e) {} try { freeAsk(); } catch (e) {} try { channel(); } catch (e) {} try { if (EN) enHelp(); else helpBot(); offer(); } catch (e) {} }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();

/* New Year 2027: gone by itself after the day */
(function () { try { if (Date.now() >= window.JT_NY.end) return; var s = document.createElement("script"); s.src = (window.JT_BASE || "") + "jt-newyear.js?v=2"; s.defer = true; document.head.appendChild(s); } catch (e) { /* */ } })();

/* the joint report, hand + birth chart, ₹500: banner, menu and footer line on every page (jt-hk.js) */
(function () { try { var s = document.createElement("script"); s.src = (window.JT_BASE || "") + "jt-hk.js?v=3"; s.defer = true; document.head.appendChild(s); } catch (e) { /* */ } })();

/* referral link capture (?ref=) on any page */
(function(){try{if(/[?&]p=[A-Za-z0-9]{3,12}(&|$)/.test(location.search)&&!document.querySelector('script[src^="jt-checkout.js"]')){var c=document.createElement("script");c.src=(window.JT_BASE||"")+"jt-checkout.js?v=57";c.defer=true;document.head.appendChild(c);}}catch(e){}})();
(function(){try{if(/[?&]ref=JT/i.test(location.search)&&!window.JTRef&&!document.querySelector('script[src^="jt-ref.js"]')){var s=document.createElement("script");s.src=(window.JT_BASE||"")+"jt-ref.js?v=6";s.defer=true;document.head.appendChild(s);}}catch(e){}})();
(function(){try{if(!document.querySelector('script[src^="jt-search.js"]')){var s=document.createElement("script");s.src=(window.JT_BASE||"")+"jt-search.js?v=21";s.defer=true;document.head.appendChild(s);}}catch(e){}})();

/* gentle motion on every page: sections and cards rise in as you scroll, numbers count up,
   a thin reading-progress bar on long pages. Nothing is hidden without JS or with reduced motion. */
(function () {
  try {
    var mq = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)");
    if ((mq && mq.matches) || !("IntersectionObserver" in window)) return;
    var st = document.createElement("style");
    st.textContent = ".jt-rv{opacity:0;transition:opacity .6s ease;transition-delay:var(--jtd,0s)}" + // a soft fade, no sliding (sliding read as the page moving)
      ".jt-rv.jt-in{opacity:1;transform:none}" +
      "#jtProg{position:fixed;left:0;top:0;height:3px;width:100%;transform-origin:0 50%;transform:scaleX(0);background:linear-gradient(90deg,#7A1F1F,#B8892B,#E9C27A);z-index:10001;pointer-events:none}" +
      "@media print{.jt-rv{opacity:1!important;transform:none!important}#jtProg{display:none}}";
    document.head.appendChild(st);
    function start() {
      var vh = window.innerHeight || 800, picked = [], seen = new Set();
      var SEL = ".jh-st,.jh-card,.jh-r,.jh-pan,.jh-me>*,.jh-trust li,main section,main article>h2,main article>figure,main details,main table,.rashi-card," +
        "main .grid>*,main [class*='card']:not(.jt-rv),main .rf-panel,main .r7-card,main .sp-sec";
      if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      var nodes = document.querySelectorAll(SEL);
      for (var i = 0; i < nodes.length && picked.length < 90; i++) {
        var el = nodes[i];
        if (seen.has(el) || el.closest("header,footer,nav,[data-no-motion],.jt-rv,dialog,[role=dialog]")) continue;
        var r = el.getBoundingClientRect();
        if (!el.offsetHeight || r.top < vh * 0.9 || r.height > vh * 1.6) continue;
        var cs = getComputedStyle(el);
        if (cs.position === "fixed" || cs.position === "sticky" || cs.display === "contents") continue;
        // skip a section if one of its children will animate instead (avoid double motion)
        picked.push(el); seen.add(el);
      }
      picked = picked.filter(function (el) { return !picked.some(function (o) { return o !== el && o.contains(el) && o.tagName !== "SECTION"; }) && !(el.tagName === "SECTION" && picked.some(function (o) { return o !== el && el.contains(o); })); });
      var io = new IntersectionObserver(function (ents) {
        ents.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("jt-in"); io.unobserve(e.target); } });
      }, { rootMargin: "0px 0px -6% 0px", threshold: 0.08 });
      picked.forEach(function (el) {
        var sib = el.parentNode ? Array.prototype.indexOf.call(el.parentNode.children, el) : 0;
        el.style.setProperty("--jtd", (Math.min(sib, 4) * 0.05).toFixed(2) + "s");
        el.classList.add("jt-rv"); io.observe(el);
      });
      // safety net (some phones miss observer callbacks, e.g. after fast scrolls or inside <details>): on every scroll,
      // resize and a few timers, anything at or above the viewport is shown — nothing can stay invisible
      var showSeen = function () {
        var h = window.innerHeight || vh, left = 0;
        for (var k = 0; k < picked.length; k++) { var el = picked[k]; if (el.classList.contains("jt-in")) continue; var r = el.getBoundingClientRect(); if (r.top < h * 1.05) { el.classList.add("jt-in"); io.unobserve(el); } else left++; }
        if (!left) { window.removeEventListener("scroll", onSc); window.removeEventListener("resize", onSc); }
      };
      var scT = 0, onSc = function () { if (!scT) scT = setTimeout(function () { scT = 0; showSeen(); }, 120); };
      window.addEventListener("scroll", onSc, { passive: true }); window.addEventListener("resize", onSc);
      [1200, 3000, 6000].forEach(function (t) { setTimeout(showSeen, t); });
      document.addEventListener("visibilitychange", showSeen);

      // count-up numbers (stats like "100+"; years are left alone)
      var nums = document.querySelectorAll(".jh-trust b,[data-count]");
      var io2 = new IntersectionObserver(function (ents) {
        ents.forEach(function (e) {
          if (!e.isIntersecting) return; io2.unobserve(e.target);
          var el = e.target, txt = el.textContent, m = txt.match(/^(\D*)(\d[\d,]*)(\D*)$/); if (!m) return;
          var end = +m[2].replace(/,/g, ""); if (end >= 1900 && end <= 2100) return;
          var t0 = performance.now(), dur = 1200;
          (function step(t) { var k = Math.min(1, (t - t0) / dur), v = Math.round(end * (1 - Math.pow(1 - k, 3)));
            el.textContent = m[1] + v.toLocaleString("en-IN") + m[3]; if (k < 1) requestAnimationFrame(step); else el.textContent = txt; })(t0);
        });
      }, { threshold: 0.6 });
      Array.prototype.forEach.call(nums, function (n) { io2.observe(n); });

      // reading progress on long pages (not the home page)
      var docH = document.documentElement.scrollHeight;
      if (docH > vh * 3.5 && !document.querySelector(".jh")) {
        var bar = document.createElement("div"); bar.id = "jtProg"; bar.setAttribute("aria-hidden", "true"); document.body.appendChild(bar);
        var tick = false;
        var upd = function () { tick = false; var max = document.documentElement.scrollHeight - window.innerHeight; bar.style.transform = "scaleX(" + (max > 0 ? Math.min(1, window.scrollY / max) : 0) + ")"; };
        window.addEventListener("scroll", function () { if (!tick) { tick = true; requestAnimationFrame(upd); } }, { passive: true }); upd();
      }
    }
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { setTimeout(start, 60); });
    else setTimeout(start, 60);
  } catch (e) {}
})();

/* ---------- phones: date/time fields never wider than their box (iOS gives them a wide built-in size) ---------- */
(function () {
  try {
    var st = document.createElement("style"); st.id = "jtFieldFix";
    st.textContent = "input[type=date],input[type=time],input[type=datetime-local]{min-width:0;max-width:100%;box-sizing:border-box}" +
      "@supports (-webkit-touch-callout:none){input[type=date],input[type=time],input[type=datetime-local]{-webkit-appearance:none;appearance:none;display:block;text-align:left}}";
    document.head.appendChild(st);
  } catch (e) { /* */ }
})();

/* ---------- a friend's link (?dost=CODE, jt-refer.js): kept only for someone who has not used the AI here before ---------- */
(function () {
  var m = /[?&]dost=(D[A-Z2-9]{6})\b/i.exec(location.search); if (!m) return;
  try { if (localStorage.getItem("jt-ai-sid") || localStorage.getItem("jt-dost")) return; localStorage.setItem("jt-dost", m[1].toUpperCase()); } catch (e) { return; }
  function go() { var s = document.createElement("script"); s.src = (window.JT_BASE || "") + "jt-refer.js?v=4"; s.onload = function () { if (window.JTRefer) window.JTRefer.welcome(); }; document.head.appendChild(s); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", go); else go();
})();

/* ---------- named experts on pages (jt-experts.js) when the page asks for them, or ?ask=<expert> ---------- */
(function () {
  function go() {
    if (!document.querySelector("[data-jt-experts],[data-jt-exp-strip],[data-jt-expert]") && !/[?&]ask=(meera|arjun|devvrat|tara)\b/.test(location.search)) return;
    var s = document.createElement("script"); s.src = (window.JT_BASE || "") + "jt-experts.js?v=8"; s.defer = true; document.head.appendChild(s);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", go); else go();
})();

/* ---------- details sent from the home page's tool box (jt-home-tools.js): fill this page's form and run it ---------- */
(function () {
  var raw = null, d = null;
  try { raw = sessionStorage.getItem("jt_pf"); } catch (e) { return; }
  if (!raw) return;
  try { d = JSON.parse(raw); } catch (e) { return; }
  if (!d || !d.to || !Array.isArray(d.f) || Date.now() - (d.t || 0) > 10 * 60000) { try { sessionStorage.removeItem("jt_pf"); } catch (e) { /* */ } return; }
  if (location.pathname.slice(-(d.to.length + 1)) !== "/" + d.to) return; // another page (e.g. a language redirect on the way)
  try { sessionStorage.removeItem("jt_pf"); } catch (e) { /* */ }
  var n = 0;
  (function wait() {
    var ok = d.f.every(function (x) { return document.querySelector(x[0]); }) && document.querySelector(d.s);
    if (!ok) { if (++n < 100) setTimeout(wait, 150); return; }
    d.f.forEach(function (x) {
      var el = document.querySelector(x[0]); if (!el) return;
      el.value = x[1] == null ? "" : x[1];
      if (x.length > 2) { el.dataset.lat = x[2]; el.dataset.lng = x[3]; } // a place picked from the list: keep its coordinates
      else el.dispatchEvent(new Event("change", { bubbles: true }));
    });
    var f = document.querySelector(d.s);
    try { f.scrollIntoView({ block: "start" }); } catch (e) { /* */ }
    if (d.wait) { var e0 = [].filter.call(f.querySelectorAll("input"), function (x) { return !x.value; })[0]; if (e0) e0.focus({ preventScroll: true }); return; } // more details are needed on this page
    setTimeout(function () {
      if (f.requestSubmit) f.requestSubmit(); else f.dispatchEvent(new Event("submit", { cancelable: true, bubbles: true }));
      setTimeout(function () { var r = document.querySelector("#gmRes,#nmMainOut"); if (r && r.innerHTML) try { r.scrollIntoView({ behavior: "smooth", block: "start" }); } catch (e) { /* */ } }, 700);
    }, 500);
  })();

})();

// Runs on every page (the block above stops early on most pages).
(function () {
  // Remember the city a visitor picks on any panchang page, so the home card and panchang.html use it next time.
  (function () {
    function slugOf(h) { h = String(h || "").split("/").pop().replace(/\.html.*$/, ""); return h === "panchang" ? "lucknow" : h.indexOf("aaj-ka-panchang-") === 0 ? h.slice(16) : ""; }
    function keep(h) { var s = slugOf(h); if (s) try { localStorage.setItem("jt_city", s); } catch (e) {} }
    document.addEventListener("change", function (e) { if (e.target && e.target.id === "cityPick") keep(e.target.value); }, true);
    document.addEventListener("click", function (e) { var a = e.target.closest && e.target.closest(".jcp-l a"); if (a) keep(a.getAttribute("href")); }, true);
  })();

  // Text links in the page body look like links (underline, blue on hover); a link that is alone in its list line also gets an arrow.
  // Buttons, cards, chips and pictures are left as they are.
  function markLinks() {
    var m = document.querySelector("main") || document.body, as = m.querySelectorAll("a[href]"), jobs = [];
    for (var i = 0; i < as.length && i < 900; i++) {
      var a = as[i]; if (a.classList.contains("jt-lk") || a.closest("header,footer,nav,.jt-header,.jt-footer,[class*=crumb],[role=tablist],[role=dialog]")) continue;
      if (a.querySelector("img,svg,picture,h1,h2,h3,h4,p,div,small,i,ul") || /^(#|javascript:)/.test(a.getAttribute("href"))) continue;
      var t = a.textContent.trim(); if (t.length < 2) continue;
      var c = getComputedStyle(a);
      if (c.display !== "inline" || c.backgroundColor !== "rgba(0, 0, 0, 0)" || c.backgroundImage !== "none" || parseFloat(c.borderTopWidth) > 0 || parseFloat(c.paddingLeft) > 3 || c.position === "absolute") continue;
      var rgb = (c.color.match(/\d+/g) || [0, 0, 0]).map(Number), li = a.parentNode;
      jobs.push([a, 0.299 * rgb[0] + 0.587 * rgb[1] + 0.114 * rgb[2] > 160, li.tagName === "LI" && li.textContent.trim() === t && !/[→↗›»↓⬇]$/.test(t)]);
    }
    jobs.forEach(function (j) { j[0].classList.add("jt-lk"); if (j[1]) j[0].classList.add("jt-lk-d"); if (j[2]) j[0].classList.add("jt-lk-a"); });
  }
  if (document.readyState === "complete") markLinks(); else window.addEventListener("load", markLinks);

  // PDF books: read them on the page, and say that a download has begun (jt-pdf.js)
  function pdfs() { if (window.JTPdf || document.querySelector('script[src*="jt-pdf.js"]')) return; var s = document.createElement("script"); s.src = "/jt-pdf.js?v=1"; s.async = true; document.head.appendChild(s); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", pdfs); else pdfs();
  // the site as an app on the home screen (jt-app.js): after the page itself has loaded
  function app() { if (document.querySelector('script[src*="jt-app.js"]')) return; var s = document.createElement("script"); s.src = "/jt-app.js?v=1"; s.async = true; document.head.appendChild(s); }
  if (document.readyState === "complete") app(); else window.addEventListener("load", app);
})();
