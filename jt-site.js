/* Jyotish Tark — shared behaviour: mobile menu, share bar, help bot, offer card. Loaded on every page. */
// ---- UPI payments (Cashfree closed our account in Nov 2026). Put the UPI ID here — one place for the whole site. ----
// base folder of the site (pages in /en/ load scripts from the parent folder)
window.JT_BASE = (function () { try { var c = document.currentScript; return c && c.src ? c.src.replace(/jt-site\.js[^\/]*$/, "") : ""; } catch (e) { return ""; } })();
window.JT_UPI = window.JT_UPI || { id: "8318513814@ptsbi", name: "Gyanendra Singh Tomar" };
// Dec 2026: no UPI QR anywhere — payments are arranged on WhatsApp and reports are bought from the account wallet. Set false to show the UPI QR again.
window.JT_UPI_OFF = true;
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
    var html = '<span class="jt-share-label">' + (EN ? (where === "end" ? "Found it useful? Share it:" : "Share:") : (where === "end" ? "पसंद आया? दूसरों को भी भेजें:" : "शेयर करें:")) + "</span>";
    if (navigator.share) html += '<button type="button" class="jt-sh jt-sh-native" data-act="native">' + svg("share") + "<span>" + (EN ? "Share" : "शेयर") + "</span></button>";
    html += '<a class="jt-sh jt-sh-wa" href="https://wa.me/?text=' + e(text + "\n" + p.url) + '" target="_blank" rel="noopener" aria-label="WhatsApp पर शेयर करें">' + svg("wa") + "<span>WhatsApp</span></a>";
    html += '<a class="jt-sh" href="https://www.facebook.com/sharer/sharer.php?u=' + e(p.url) + '" target="_blank" rel="noopener" aria-label="Facebook पर शेयर करें">' + svg("fb") + '<span class="jt-sh-t">Facebook</span></a>';
    html += '<a class="jt-sh" href="https://t.me/share/url?url=' + e(p.url) + "&text=" + e(text) + '" target="_blank" rel="noopener" aria-label="Telegram पर शेयर करें">' + svg("tg") + '<span class="jt-sh-t">Telegram</span></a>';
    html += '<a class="jt-sh" href="https://twitter.com/intent/tweet?url=' + e(p.url) + "&text=" + e(text) + '" target="_blank" rel="noopener" aria-label="X (Twitter) पर शेयर करें">' + svg("x") + '<span class="jt-sh-t">X</span></a>';
    html += '<button type="button" class="jt-sh" data-act="copy" aria-label="लिंक कॉपी करें">' + svg("link") + '<span class="jt-sh-t">' + (EN ? "Copy link" : "लिंक कॉपी") + '</span></button>';
    html += '<span class="jt-sh-msg" role="status" aria-live="polite"></span>';
    el.innerHTML = html;
    el.addEventListener("click", function (ev) {
      var b = ev.target.closest("[data-act]");
      if (!b) return;
      var msg = el.querySelector(".jt-sh-msg");
      if (b.dataset.act === "native") {
        navigator.share({ title: p.title, text: text, url: p.url }).catch(function () {});
      } else if (b.dataset.act === "copy") {
        var done = function () { msg.textContent = EN ? "Link copied ✓" : "लिंक कॉपी हो गया ✓"; setTimeout(function () { msg.textContent = ""; }, 2500); };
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
  var EN_MAP = {"": "en/", "vivah-milan-report.html": "en/vivah-milan-report.html", "prem-report.html": "en/prem-report.html", "numerology.html": "en/numerology.html", "mobile-number-numerology.html": "en/mobile-number-numerology.html", "ank-jyotish.html": "en/ank-jyotish.html", "tarot.html": "en/tarot.html", "index.html": "en/", "consultation.html": "en/consultation.html", "sampurna-kundali.html": "en/sampurna-kundali.html", "kundali-form.html": "en/kundali-form.html", "guna-milan-calculator.html": "en/guna-milan-calculator.html", "mesh-rashifal-2027.html": "en/mesh-rashifal-2027.html", "vrishabh-rashifal-2027.html": "en/vrishabh-rashifal-2027.html", "mithun-rashifal-2027.html": "en/mithun-rashifal-2027.html", "kark-rashifal-2027.html": "en/kark-rashifal-2027.html", "singh-rashifal-2027.html": "en/singh-rashifal-2027.html", "kanya-rashifal-2027.html": "en/kanya-rashifal-2027.html", "tula-rashifal-2027.html": "en/tula-rashifal-2027.html", "vrishchik-rashifal-2027.html": "en/vrishchik-rashifal-2027.html", "dhanu-rashifal-2027.html": "en/dhanu-rashifal-2027.html", "makar-rashifal-2027.html": "en/makar-rashifal-2027.html", "kumbh-rashifal-2027.html": "en/kumbh-rashifal-2027.html", "meen-rashifal-2027.html": "en/meen-rashifal-2027.html", "rashifal-2027.html": "en/rashifal-2027.html", "weekly-rashifal.html": "en/weekly-rashifal.html", "masik-rashifal-december-2026.html": "en/masik-rashifal-december-2026.html", "masik-rashifal-january-2027.html": "en/masik-rashifal-january-2027.html", "rashifal.html": "en/rashifal.html", "mera-2027.html": "en/mera-2027.html", "about.html": "en/about.html", "contact.html": "en/contact.html", "privacy-policy.html": "en/privacy-policy.html", "terms-of-service.html": "en/terms-of-service.html", "refund.html": "en/refund.html", "cancellation.html": "en/cancellation.html", "shipping-and-delivery.html": "en/shipping-and-delivery.html", "disclaimer.html": "en/disclaimer.html", "kundali-milan.html": "en/kundali-milan.html", "jyotish-calculators.html": "en/jyotish-calculators.html", "manglik-dosh-calculator.html": "en/manglik-dosh-calculator.html", "sade-sati-calculator.html": "en/sade-sati-calculator.html", "kaal-sarp-dosh-calculator.html": "en/kaal-sarp-dosh-calculator.html", "naam-akshar-calculator.html": "en/naam-akshar-calculator.html", "nakshatra-list.html": "en/nakshatra-list.html", "payment-success.html": "en/payment-success.html", "payment-failed.html": "en/payment-failed.html", "my-report.html": "en/my-report.html", "account.html": "en/account.html", "kp-astrology.html": "en/kp-astrology.html", "panchang.html": "en/panchang.html", "ekadashi-list.html": "en/ekadashi-list.html", "vivah-muhurat-2027.html": "en/vivah-muhurat-2027.html", "griha-pravesh-muhurat-2027.html": "en/griha-pravesh-muhurat-2027.html", "vahan-kharid-muhurat-2027.html": "en/vahan-kharid-muhurat-2027.html", "mundan-muhurat-2027.html": "en/mundan-muhurat-2027.html", "namkaran-muhurat-2027.html": "en/namkaran-muhurat-2027.html", "shubh-muhurat-2027.html": "en/shubh-muhurat-2027.html", "tyohar-2026.html": "en/tyohar-2026.html", "tyohar-2027.html": "en/tyohar-2027.html", "aja-ekadashi-vrat-katha.html": "en/aja-ekadashi-vrat-katha.html", "amalaki-ekadashi-vrat-katha.html": "en/amalaki-ekadashi-vrat-katha.html", "apara-ekadashi-vrat-katha.html": "en/apara-ekadashi-vrat-katha.html", "devshayani-ekadashi-vrat-katha.html": "en/devshayani-ekadashi-vrat-katha.html", "devuthani-ekadashi-vrat-katha.html": "en/devuthani-ekadashi-vrat-katha.html", "ekadashi-vrat-katha.html": "en/ekadashi-vrat-katha.html", "guruvar-vrat-katha.html": "en/guruvar-vrat-katha.html", "indira-ekadashi-vrat-katha.html": "en/indira-ekadashi-vrat-katha.html", "jaya-ekadashi-vrat-katha.html": "en/jaya-ekadashi-vrat-katha.html", "kamada-ekadashi-vrat-katha.html": "en/kamada-ekadashi-vrat-katha.html", "kamika-ekadashi-vrat-katha.html": "en/kamika-ekadashi-vrat-katha.html", "karva-chauth-vrat-katha.html": "en/karva-chauth-vrat-katha.html", "mangalvar-vrat-katha.html": "en/mangalvar-vrat-katha.html", "mohini-ekadashi-vrat-katha.html": "en/mohini-ekadashi-vrat-katha.html", "mokshada-ekadashi-vrat-katha.html": "en/mokshada-ekadashi-vrat-katha.html", "nirjala-ekadashi-vrat-katha.html": "en/nirjala-ekadashi-vrat-katha.html", "padmini-ekadashi-vrat-katha.html": "en/padmini-ekadashi-vrat-katha.html", "papankusha-ekadashi-vrat-katha.html": "en/papankusha-ekadashi-vrat-katha.html", "papmochani-ekadashi-vrat-katha.html": "en/papmochani-ekadashi-vrat-katha.html", "parama-ekadashi-vrat-katha.html": "en/parama-ekadashi-vrat-katha.html", "parivartini-ekadashi-vrat-katha.html": "en/parivartini-ekadashi-vrat-katha.html", "paush-putrada-ekadashi-vrat-katha.html": "en/paush-putrada-ekadashi-vrat-katha.html", "pradosh-vrat-katha.html": "en/pradosh-vrat-katha.html", "rama-ekadashi-vrat-katha.html": "en/rama-ekadashi-vrat-katha.html", "santoshi-mata-vrat-katha.html": "en/santoshi-mata-vrat-katha.html", "saphala-ekadashi-vrat-katha.html": "en/saphala-ekadashi-vrat-katha.html", "satyanarayan-vrat-katha.html": "en/satyanarayan-vrat-katha.html", "shanivar-vrat-katha.html": "en/shanivar-vrat-katha.html", "shattila-ekadashi-vrat-katha.html": "en/shattila-ekadashi-vrat-katha.html", "shravan-putrada-ekadashi-vrat-katha.html": "en/shravan-putrada-ekadashi-vrat-katha.html", "somvar-vrat-katha.html": "en/somvar-vrat-katha.html", "utpanna-ekadashi-vrat-katha.html": "en/utpanna-ekadashi-vrat-katha.html", "vaibhav-lakshmi-vrat-katha.html": "en/vaibhav-lakshmi-vrat-katha.html", "varuthini-ekadashi-vrat-katha.html": "en/varuthini-ekadashi-vrat-katha.html", "vijaya-ekadashi-vrat-katha.html": "en/vijaya-ekadashi-vrat-katha.html", "yogini-ekadashi-vrat-katha.html": "en/yogini-ekadashi-vrat-katha.html", "budh-ashtam-bhav.html": "en/budh-ashtam-bhav.html", "budh-chaturth-bhav.html": "en/budh-chaturth-bhav.html", "budh-dasham-bhav.html": "en/budh-dasham-bhav.html", "budh-dwadash-bhav.html": "en/budh-dwadash-bhav.html", "budh-dwitiya-bhav.html": "en/budh-dwitiya-bhav.html", "budh-ekadash-bhav.html": "en/budh-ekadash-bhav.html", "budh-navam-bhav.html": "en/budh-navam-bhav.html", "budh-pancham-bhav.html": "en/budh-pancham-bhav.html", "budh-pratham-bhav.html": "en/budh-pratham-bhav.html", "budh-saptam-bhav.html": "en/budh-saptam-bhav.html", "budh-shashth-bhav.html": "en/budh-shashth-bhav.html", "budh-tritiya-bhav.html": "en/budh-tritiya-bhav.html", "chandra-ashtam-bhav.html": "en/chandra-ashtam-bhav.html", "chandra-chaturth-bhav.html": "en/chandra-chaturth-bhav.html", "chandra-dasham-bhav.html": "en/chandra-dasham-bhav.html", "chandra-dwadash-bhav.html": "en/chandra-dwadash-bhav.html", "chandra-dwitiya-bhav.html": "en/chandra-dwitiya-bhav.html", "chandra-ekadash-bhav.html": "en/chandra-ekadash-bhav.html", "chandra-navam-bhav.html": "en/chandra-navam-bhav.html", "chandra-pancham-bhav.html": "en/chandra-pancham-bhav.html", "chandra-pratham-bhav.html": "en/chandra-pratham-bhav.html", "chandra-saptam-bhav.html": "en/chandra-saptam-bhav.html", "chandra-shashth-bhav.html": "en/chandra-shashth-bhav.html", "chandra-tritiya-bhav.html": "en/chandra-tritiya-bhav.html", "guru-ashtam-bhav.html": "en/guru-ashtam-bhav.html", "guru-chaturth-bhav.html": "en/guru-chaturth-bhav.html", "guru-dasham-bhav.html": "en/guru-dasham-bhav.html", "guru-dwadash-bhav.html": "en/guru-dwadash-bhav.html", "guru-dwitiya-bhav.html": "en/guru-dwitiya-bhav.html", "guru-ekadash-bhav.html": "en/guru-ekadash-bhav.html", "guru-navam-bhav.html": "en/guru-navam-bhav.html", "guru-pancham-bhav.html": "en/guru-pancham-bhav.html", "guru-pratham-bhav.html": "en/guru-pratham-bhav.html", "guru-saptam-bhav.html": "en/guru-saptam-bhav.html", "guru-shashth-bhav.html": "en/guru-shashth-bhav.html", "guru-tritiya-bhav.html": "en/guru-tritiya-bhav.html", "ketu-ashtam-bhav.html": "en/ketu-ashtam-bhav.html", "ketu-chaturth-bhav.html": "en/ketu-chaturth-bhav.html", "ketu-dasham-bhav.html": "en/ketu-dasham-bhav.html", "ketu-dwadash-bhav.html": "en/ketu-dwadash-bhav.html", "ketu-dwitiya-bhav.html": "en/ketu-dwitiya-bhav.html", "ketu-ekadash-bhav.html": "en/ketu-ekadash-bhav.html", "ketu-navam-bhav.html": "en/ketu-navam-bhav.html", "ketu-pancham-bhav.html": "en/ketu-pancham-bhav.html", "ketu-pratham-bhav.html": "en/ketu-pratham-bhav.html", "ketu-saptam-bhav.html": "en/ketu-saptam-bhav.html", "ketu-shashth-bhav.html": "en/ketu-shashth-bhav.html", "ketu-tritiya-bhav.html": "en/ketu-tritiya-bhav.html", "mangal-ashtam-bhav.html": "en/mangal-ashtam-bhav.html", "mangal-chaturth-bhav.html": "en/mangal-chaturth-bhav.html", "mangal-dasham-bhav.html": "en/mangal-dasham-bhav.html", "mangal-dwadash-bhav.html": "en/mangal-dwadash-bhav.html", "mangal-dwitiya-bhav.html": "en/mangal-dwitiya-bhav.html", "mangal-ekadash-bhav.html": "en/mangal-ekadash-bhav.html", "mangal-navam-bhav.html": "en/mangal-navam-bhav.html", "mangal-pancham-bhav.html": "en/mangal-pancham-bhav.html", "mangal-pratham-bhav.html": "en/mangal-pratham-bhav.html", "mangal-saptam-bhav.html": "en/mangal-saptam-bhav.html", "mangal-shashth-bhav.html": "en/mangal-shashth-bhav.html", "mangal-tritiya-bhav.html": "en/mangal-tritiya-bhav.html", "rahu-ashtam-bhav.html": "en/rahu-ashtam-bhav.html", "rahu-chaturth-bhav.html": "en/rahu-chaturth-bhav.html", "rahu-dasham-bhav.html": "en/rahu-dasham-bhav.html", "rahu-dwadash-bhav.html": "en/rahu-dwadash-bhav.html", "rahu-dwitiya-bhav.html": "en/rahu-dwitiya-bhav.html", "rahu-ekadash-bhav.html": "en/rahu-ekadash-bhav.html", "rahu-navam-bhav.html": "en/rahu-navam-bhav.html", "rahu-pancham-bhav.html": "en/rahu-pancham-bhav.html", "rahu-pratham-bhav.html": "en/rahu-pratham-bhav.html", "rahu-saptam-bhav.html": "en/rahu-saptam-bhav.html", "rahu-shashth-bhav.html": "en/rahu-shashth-bhav.html", "rahu-tritiya-bhav.html": "en/rahu-tritiya-bhav.html", "shani-ashtam-bhav.html": "en/shani-ashtam-bhav.html", "shani-chaturth-bhav.html": "en/shani-chaturth-bhav.html", "shani-dasham-bhav.html": "en/shani-dasham-bhav.html", "shani-dwadash-bhav.html": "en/shani-dwadash-bhav.html", "shani-dwitiya-bhav.html": "en/shani-dwitiya-bhav.html", "shani-ekadash-bhav.html": "en/shani-ekadash-bhav.html", "shani-navam-bhav.html": "en/shani-navam-bhav.html", "shani-pancham-bhav.html": "en/shani-pancham-bhav.html", "shani-pratham-bhav.html": "en/shani-pratham-bhav.html", "shani-saptam-bhav.html": "en/shani-saptam-bhav.html", "shani-shashth-bhav.html": "en/shani-shashth-bhav.html", "shani-tritiya-bhav.html": "en/shani-tritiya-bhav.html", "shukra-ashtam-bhav.html": "en/shukra-ashtam-bhav.html", "shukra-chaturth-bhav.html": "en/shukra-chaturth-bhav.html", "shukra-dasham-bhav.html": "en/shukra-dasham-bhav.html", "shukra-dwadash-bhav.html": "en/shukra-dwadash-bhav.html", "shukra-dwitiya-bhav.html": "en/shukra-dwitiya-bhav.html", "shukra-ekadash-bhav.html": "en/shukra-ekadash-bhav.html", "shukra-navam-bhav.html": "en/shukra-navam-bhav.html", "shukra-pancham-bhav.html": "en/shukra-pancham-bhav.html", "shukra-pratham-bhav.html": "en/shukra-pratham-bhav.html", "shukra-saptam-bhav.html": "en/shukra-saptam-bhav.html", "shukra-shashth-bhav.html": "en/shukra-shashth-bhav.html", "shukra-tritiya-bhav.html": "en/shukra-tritiya-bhav.html", "surya-ashtam-bhav.html": "en/surya-ashtam-bhav.html", "surya-chaturth-bhav.html": "en/surya-chaturth-bhav.html", "surya-dasham-bhav.html": "en/surya-dasham-bhav.html", "surya-dwadash-bhav.html": "en/surya-dwadash-bhav.html", "surya-dwitiya-bhav.html": "en/surya-dwitiya-bhav.html", "surya-ekadash-bhav.html": "en/surya-ekadash-bhav.html", "surya-navam-bhav.html": "en/surya-navam-bhav.html", "surya-pancham-bhav.html": "en/surya-pancham-bhav.html", "surya-pratham-bhav.html": "en/surya-pratham-bhav.html", "surya-saptam-bhav.html": "en/surya-saptam-bhav.html", "surya-shashth-bhav.html": "en/surya-shashth-bhav.html", "surya-tritiya-bhav.html": "en/surya-tritiya-bhav.html", "grah-bhav-phal.html": "en/grah-bhav-phal.html", "anuradha-nakshatra.html": "en/anuradha-nakshatra.html", "ardra-nakshatra.html": "en/ardra-nakshatra.html", "ashlesha-nakshatra.html": "en/ashlesha-nakshatra.html", "ashwini-nakshatra.html": "en/ashwini-nakshatra.html", "bharani-nakshatra.html": "en/bharani-nakshatra.html", "chitra-nakshatra.html": "en/chitra-nakshatra.html", "dhanishtha-nakshatra.html": "en/dhanishtha-nakshatra.html", "hasta-nakshatra.html": "en/hasta-nakshatra.html", "jyeshtha-nakshatra.html": "en/jyeshtha-nakshatra.html", "krittika-nakshatra.html": "en/krittika-nakshatra.html", "magha-nakshatra.html": "en/magha-nakshatra.html", "mrigashira-nakshatra.html": "en/mrigashira-nakshatra.html", "mula-nakshatra.html": "en/mula-nakshatra.html", "punarvasu-nakshatra.html": "en/punarvasu-nakshatra.html", "purva-ashadha-nakshatra.html": "en/purva-ashadha-nakshatra.html", "purva-bhadrapada-nakshatra.html": "en/purva-bhadrapada-nakshatra.html", "purva-phalguni-nakshatra.html": "en/purva-phalguni-nakshatra.html", "pushya-nakshatra.html": "en/pushya-nakshatra.html", "revati-nakshatra.html": "en/revati-nakshatra.html", "rohini-nakshatra.html": "en/rohini-nakshatra.html", "shatabhisha-nakshatra.html": "en/shatabhisha-nakshatra.html", "shravana-nakshatra.html": "en/shravana-nakshatra.html", "swati-nakshatra.html": "en/swati-nakshatra.html", "uttara-ashadha-nakshatra.html": "en/uttara-ashadha-nakshatra.html", "uttara-bhadrapada-nakshatra.html": "en/uttara-bhadrapada-nakshatra.html", "uttara-phalguni-nakshatra.html": "en/uttara-phalguni-nakshatra.html", "vishakha-nakshatra.html": "en/vishakha-nakshatra.html", "nakshatra-personality.html": "en/nakshatra-personality.html", "gochar-2027.html": "en/gochar-2027.html", "vastu-shastra.html": "en/vastu-shastra.html", "career-astrology.html": "en/career-astrology.html", "planetary-transits.html": "en/planetary-transits.html", "medha-suktam.html": "en/medha-suktam.html", "evil-eye-science-aura.html": "en/evil-eye-science-aura.html", "annapurna-stotra.html": "en/annapurna-stotra.html", "navagraha-stotra.html": "en/navagraha-stotra.html", "dasharath-krit-shani-stotra.html": "en/dasharath-krit-shani-stotra.html", "hanuman-bhakti-sangrah.html": "en/hanuman-bhakti-sangrah.html", "lakshmi-bhakti-sangrah.html": "en/lakshmi-bhakti-sangrah.html", "kaalsarp-dosha-remedies.html": "en/kaalsarp-dosha-remedies.html", "ketu-dosha-remedies.html": "en/ketu-dosha-remedies.html", "pitra-dosha-epigenetics.html": "en/pitra-dosha-epigenetics.html", "nadi-astrology.html": "en/nadi-astrology.html", "nadi-dosha-blood-group.html": "en/nadi-dosha-blood-group.html", "vedic-modern-astrology.html": "en/vedic-modern-astrology.html", "rashifal-2025.html": "en/rashifal-2025.html", "mangal-dosha-nivaran.html": "en/mangal-dosha-nivaran.html", "aditya-hridaya-stotra.html": "en/aditya-hridaya-stotra.html", "shiv-tandav-stotram.html": "en/shiv-tandav-stotram.html", "shiv-kavach.html": "en/shiv-kavach.html", "shree-suktam.html": "en/shree-suktam.html", "narayan-kavach.html": "en/narayan-kavach.html", "durga-saptashati-hindi-pdf.html": "en/durga-saptashati-hindi-pdf.html", "rashifal-2026.html": "en/rashifal-2026.html", "ghar-baithe-paise-kaise-kamaye-commission.html": "en/ghar-baithe-paise-kaise-kamaye-commission.html", "blog.html": "en/blog.html"};
  function siteRoot() { return location.pathname.replace(/(\/en)?\/[^\/]*$/, "/"); }
  // sections that exist in Hindi only: their English address is a short "in Hindi for now" page
  var HINDI_ONLY = ["bhakti-sangrah.html", "rudraksha.html"];
  var EN_TITLE = {"vivah-milan-report.html": "Marriage Match Report — matching, Mangal dosha and muhurat", "prem-report.html": "Love Life Report — from your birth chart", "numerology.html": "Numerology calculator — birth number, life path, name number", "mobile-number-numerology.html": "Mobile number numerology", "ank-jyotish.html": "Numerology explained — birth number, life path, name number", "tarot.html": "Free tarot card reading", "index.html": "Jyotish Tark — English home", "kundali-form.html": "Free kundali (birth chart)", "sampurna-kundali.html": "Full Kundali Report — 35+ page PDF, ₹1,101", "guna-milan-calculator.html": "Kundali matching — 36 gunas", "consultation.html": "Talk to the astrologer", "rashifal.html": "Today’s horoscope — all 12 signs", "rashifal-2027.html": "Horoscope 2027 — all 12 signs", "weekly-rashifal.html": "Weekly horoscope", "masik-rashifal-december-2026.html": "Monthly horoscope — December 2026", "masik-rashifal-january-2027.html": "Monthly horoscope — January 2027", "mera-2027.html": "Your 2027 — personal year card", "about.html": "About Jyotish Tark", "contact.html": "Contact", "privacy-policy.html": "Privacy Policy", "terms-of-service.html": "Terms of Service", "refund.html": "Refund Policy", "cancellation.html": "Cancellation Policy", "shipping-and-delivery.html": "Shipping & Delivery", "disclaimer.html": "Disclaimer", "mesh-rashifal-2027.html": "Aries Horoscope 2027", "vrishabh-rashifal-2027.html": "Taurus Horoscope 2027", "mithun-rashifal-2027.html": "Gemini Horoscope 2027", "kark-rashifal-2027.html": "Cancer Horoscope 2027", "singh-rashifal-2027.html": "Leo Horoscope 2027", "kanya-rashifal-2027.html": "Virgo Horoscope 2027", "tula-rashifal-2027.html": "Libra Horoscope 2027", "vrishchik-rashifal-2027.html": "Scorpio Horoscope 2027", "dhanu-rashifal-2027.html": "Sagittarius Horoscope 2027", "makar-rashifal-2027.html": "Capricorn Horoscope 2027", "kumbh-rashifal-2027.html": "Aquarius Horoscope 2027", "meen-rashifal-2027.html": "Pisces Horoscope 2027", "kundali-milan.html": "Kundali matching — the real meaning of 36 gunas, Nadi and Mangal dosha", "jyotish-calculators.html": "Free astrology calculators", "manglik-dosh-calculator.html": "Mangal dosha calculator — am I manglik?", "sade-sati-calculator.html": "Shani Sade Sati calculator", "kaal-sarp-dosh-calculator.html": "Kaal Sarp dosha calculator", "naam-akshar-calculator.html": "Name letter calculator and baby names by nakshatra", "nakshatra-list.html": "The 27 nakshatras", "payment-success.html": "Payment received", "payment-failed.html": "Payment not completed", "my-report.html": "My report", "account.html": "My account", "kp-astrology.html": "KP astrology — free KP kundali and detailed KP report", "panchang.html": "Panchang today — tithi, nakshatra, Rahu Kaal, muhurat", "ekadashi-list.html": "Ekadashi list 2026–2027 — all dates", "vivah-muhurat-2027.html": "Vivah muhurat 2027 — wedding dates", "griha-pravesh-muhurat-2027.html": "Griha pravesh muhurat 2027", "vahan-kharid-muhurat-2027.html": "Vehicle purchase muhurat 2027", "mundan-muhurat-2027.html": "Mundan muhurat 2027", "namkaran-muhurat-2027.html": "Namkaran muhurat 2027", "shubh-muhurat-2027.html": "Shubh muhurat 2027", "tyohar-2026.html": "Festivals 2026 (November–December)", "tyohar-2027.html": "Festivals 2027 (January–March)", "aja-ekadashi-vrat-katha.html": "Aja Ekadashi vrat katha", "amalaki-ekadashi-vrat-katha.html": "Amalaki Ekadashi vrat katha", "apara-ekadashi-vrat-katha.html": "Apara Ekadashi vrat katha", "devshayani-ekadashi-vrat-katha.html": "Devshayani Ekadashi vrat katha", "devuthani-ekadashi-vrat-katha.html": "Devuthani Ekadashi vrat katha", "ekadashi-vrat-katha.html": "Ekadashi vrat katha", "guruvar-vrat-katha.html": "Guruvar (Thursday) vrat katha", "indira-ekadashi-vrat-katha.html": "Indira Ekadashi vrat katha", "jaya-ekadashi-vrat-katha.html": "Jaya Ekadashi vrat katha", "kamada-ekadashi-vrat-katha.html": "Kamada Ekadashi vrat katha", "kamika-ekadashi-vrat-katha.html": "Kamika Ekadashi vrat katha", "karva-chauth-vrat-katha.html": "Karva Chauth vrat katha", "mangalvar-vrat-katha.html": "Mangalvar (Tuesday) vrat katha", "mohini-ekadashi-vrat-katha.html": "Mohini Ekadashi vrat katha", "mokshada-ekadashi-vrat-katha.html": "Mokshada Ekadashi vrat katha", "nirjala-ekadashi-vrat-katha.html": "Nirjala Ekadashi vrat katha", "padmini-ekadashi-vrat-katha.html": "Padmini Ekadashi vrat katha", "papankusha-ekadashi-vrat-katha.html": "Papankusha Ekadashi vrat katha", "papmochani-ekadashi-vrat-katha.html": "Papmochani Ekadashi vrat katha", "parama-ekadashi-vrat-katha.html": "Parama Ekadashi vrat katha", "parivartini-ekadashi-vrat-katha.html": "Parivartini Ekadashi vrat katha", "paush-putrada-ekadashi-vrat-katha.html": "Paush Putrada Ekadashi vrat katha", "pradosh-vrat-katha.html": "Pradosh vrat katha", "rama-ekadashi-vrat-katha.html": "Rama Ekadashi vrat katha", "santoshi-mata-vrat-katha.html": "Santoshi Mata vrat katha", "saphala-ekadashi-vrat-katha.html": "Saphala Ekadashi vrat katha", "satyanarayan-vrat-katha.html": "Satyanarayan vrat katha", "shanivar-vrat-katha.html": "Shanivar vrat katha", "shattila-ekadashi-vrat-katha.html": "Shattila Ekadashi vrat katha", "shravan-putrada-ekadashi-vrat-katha.html": "Shravan Putrada Ekadashi vrat katha", "somvar-vrat-katha.html": "Somvar (Monday) vrat katha", "utpanna-ekadashi-vrat-katha.html": "Utpanna Ekadashi vrat katha", "vaibhav-lakshmi-vrat-katha.html": "Vaibhav Lakshmi vrat katha", "varuthini-ekadashi-vrat-katha.html": "Varuthini Ekadashi vrat katha", "vijaya-ekadashi-vrat-katha.html": "Vijaya Ekadashi vrat katha", "yogini-ekadashi-vrat-katha.html": "Yogini Ekadashi vrat katha", "budh-ashtam-bhav.html": "Mercury in the 8th house", "budh-chaturth-bhav.html": "Mercury in the 4th house", "budh-dasham-bhav.html": "Mercury in the 10th house", "budh-dwadash-bhav.html": "Mercury in the 12th house", "budh-dwitiya-bhav.html": "Mercury in the 2nd house", "budh-ekadash-bhav.html": "Mercury in the 11th house", "budh-navam-bhav.html": "Mercury in the 9th house", "budh-pancham-bhav.html": "Mercury in the 5th house", "budh-pratham-bhav.html": "Mercury in the 1st house", "budh-saptam-bhav.html": "Mercury in the 7th house", "budh-shashth-bhav.html": "Mercury in the 6th house", "budh-tritiya-bhav.html": "Mercury in the 3rd house", "chandra-ashtam-bhav.html": "Moon in the 8th house", "chandra-chaturth-bhav.html": "Moon in the 4th house", "chandra-dasham-bhav.html": "Moon in the 10th house", "chandra-dwadash-bhav.html": "Moon in the 12th house", "chandra-dwitiya-bhav.html": "Moon in the 2nd house", "chandra-ekadash-bhav.html": "Moon in the 11th house", "chandra-navam-bhav.html": "Moon in the 9th house", "chandra-pancham-bhav.html": "Moon in the 5th house", "chandra-pratham-bhav.html": "Moon in the 1st house", "chandra-saptam-bhav.html": "Moon in the 7th house", "chandra-shashth-bhav.html": "Moon in the 6th house", "chandra-tritiya-bhav.html": "Moon in the 3rd house", "guru-ashtam-bhav.html": "Jupiter in the 8th house", "guru-chaturth-bhav.html": "Jupiter in the 4th house", "guru-dasham-bhav.html": "Jupiter in the 10th house", "guru-dwadash-bhav.html": "Jupiter in the 12th house", "guru-dwitiya-bhav.html": "Jupiter in the 2nd house", "guru-ekadash-bhav.html": "Jupiter in the 11th house", "guru-navam-bhav.html": "Jupiter in the 9th house", "guru-pancham-bhav.html": "Jupiter in the 5th house", "guru-pratham-bhav.html": "Jupiter in the 1st house", "guru-saptam-bhav.html": "Jupiter in the 7th house", "guru-shashth-bhav.html": "Jupiter in the 6th house", "guru-tritiya-bhav.html": "Jupiter in the 3rd house", "ketu-ashtam-bhav.html": "Ketu in the 8th house", "ketu-chaturth-bhav.html": "Ketu in the 4th house", "ketu-dasham-bhav.html": "Ketu in the 10th house", "ketu-dwadash-bhav.html": "Ketu in the 12th house", "ketu-dwitiya-bhav.html": "Ketu in the 2nd house", "ketu-ekadash-bhav.html": "Ketu in the 11th house", "ketu-navam-bhav.html": "Ketu in the 9th house", "ketu-pancham-bhav.html": "Ketu in the 5th house", "ketu-pratham-bhav.html": "Ketu in the 1st house", "ketu-saptam-bhav.html": "Ketu in the 7th house", "ketu-shashth-bhav.html": "Ketu in the 6th house", "ketu-tritiya-bhav.html": "Ketu in the 3rd house", "mangal-ashtam-bhav.html": "Mars in the 8th house", "mangal-chaturth-bhav.html": "Mars in the 4th house", "mangal-dasham-bhav.html": "Mars in the 10th house", "mangal-dwadash-bhav.html": "Mars in the 12th house", "mangal-dwitiya-bhav.html": "Mars in the 2nd house", "mangal-ekadash-bhav.html": "Mars in the 11th house", "mangal-navam-bhav.html": "Mars in the 9th house", "mangal-pancham-bhav.html": "Mars in the 5th house", "mangal-pratham-bhav.html": "Mars in the 1st house", "mangal-saptam-bhav.html": "Mars in the 7th house", "mangal-shashth-bhav.html": "Mars in the 6th house", "mangal-tritiya-bhav.html": "Mars in the 3rd house", "rahu-ashtam-bhav.html": "Rahu in the 8th house", "rahu-chaturth-bhav.html": "Rahu in the 4th house", "rahu-dasham-bhav.html": "Rahu in the 10th house", "rahu-dwadash-bhav.html": "Rahu in the 12th house", "rahu-dwitiya-bhav.html": "Rahu in the 2nd house", "rahu-ekadash-bhav.html": "Rahu in the 11th house", "rahu-navam-bhav.html": "Rahu in the 9th house", "rahu-pancham-bhav.html": "Rahu in the 5th house", "rahu-pratham-bhav.html": "Rahu in the 1st house", "rahu-saptam-bhav.html": "Rahu in the 7th house", "rahu-shashth-bhav.html": "Rahu in the 6th house", "rahu-tritiya-bhav.html": "Rahu in the 3rd house", "shani-ashtam-bhav.html": "Saturn in the 8th house", "shani-chaturth-bhav.html": "Saturn in the 4th house", "shani-dasham-bhav.html": "Saturn in the 10th house", "shani-dwadash-bhav.html": "Saturn in the 12th house", "shani-dwitiya-bhav.html": "Saturn in the 2nd house", "shani-ekadash-bhav.html": "Saturn in the 11th house", "shani-navam-bhav.html": "Saturn in the 9th house", "shani-pancham-bhav.html": "Saturn in the 5th house", "shani-pratham-bhav.html": "Saturn in the 1st house", "shani-saptam-bhav.html": "Saturn in the 7th house", "shani-shashth-bhav.html": "Saturn in the 6th house", "shani-tritiya-bhav.html": "Saturn in the 3rd house", "shukra-ashtam-bhav.html": "Venus in the 8th house", "shukra-chaturth-bhav.html": "Venus in the 4th house", "shukra-dasham-bhav.html": "Venus in the 10th house", "shukra-dwadash-bhav.html": "Venus in the 12th house", "shukra-dwitiya-bhav.html": "Venus in the 2nd house", "shukra-ekadash-bhav.html": "Venus in the 11th house", "shukra-navam-bhav.html": "Venus in the 9th house", "shukra-pancham-bhav.html": "Venus in the 5th house", "shukra-pratham-bhav.html": "Venus in the 1st house", "shukra-saptam-bhav.html": "Venus in the 7th house", "shukra-shashth-bhav.html": "Venus in the 6th house", "shukra-tritiya-bhav.html": "Venus in the 3rd house", "surya-ashtam-bhav.html": "Sun in the 8th house", "surya-chaturth-bhav.html": "Sun in the 4th house", "surya-dasham-bhav.html": "Sun in the 10th house", "surya-dwadash-bhav.html": "Sun in the 12th house", "surya-dwitiya-bhav.html": "Sun in the 2nd house", "surya-ekadash-bhav.html": "Sun in the 11th house", "surya-navam-bhav.html": "Sun in the 9th house", "surya-pancham-bhav.html": "Sun in the 5th house", "surya-pratham-bhav.html": "Sun in the 1st house", "surya-saptam-bhav.html": "Sun in the 7th house", "surya-shashth-bhav.html": "Sun in the 6th house", "surya-tritiya-bhav.html": "Sun in the 3rd house", "grah-bhav-phal.html": "Planets in Houses", "anuradha-nakshatra.html": "Anuradha Nakshatra", "ardra-nakshatra.html": "Ardra Nakshatra", "ashlesha-nakshatra.html": "Ashlesha Nakshatra", "ashwini-nakshatra.html": "Ashwini Nakshatra", "bharani-nakshatra.html": "Bharani Nakshatra", "chitra-nakshatra.html": "Chitra Nakshatra", "dhanishtha-nakshatra.html": "Dhanishtha Nakshatra", "hasta-nakshatra.html": "Hasta Nakshatra", "jyeshtha-nakshatra.html": "Jyeshtha Nakshatra", "krittika-nakshatra.html": "Krittika Nakshatra", "magha-nakshatra.html": "Magha Nakshatra", "mrigashira-nakshatra.html": "Mrigashira Nakshatra", "mula-nakshatra.html": "Mool Nakshatra", "punarvasu-nakshatra.html": "Punarvasu Nakshatra", "purva-ashadha-nakshatra.html": "Purvashadha Nakshatra", "purva-bhadrapada-nakshatra.html": "Purva Bhadrapada Nakshatra", "purva-phalguni-nakshatra.html": "Purva Phalguni Nakshatra", "pushya-nakshatra.html": "Pushya Nakshatra", "revati-nakshatra.html": "Revati Nakshatra", "rohini-nakshatra.html": "Rohini Nakshatra", "shatabhisha-nakshatra.html": "Shatabhisha Nakshatra", "shravana-nakshatra.html": "Shravan Nakshatra", "swati-nakshatra.html": "Swati Nakshatra", "uttara-ashadha-nakshatra.html": "Uttarashadha Nakshatra", "uttara-bhadrapada-nakshatra.html": "Uttara Bhadrapada Nakshatra", "uttara-phalguni-nakshatra.html": "Uttara Phalguni Nakshatra", "vishakha-nakshatra.html": "Vishakha Nakshatra", "nakshatra-personality.html": "Which Is Your Birth Nakshatra?", "gochar-2027.html": "Planetary Transits 2027: Saturn, Jupiter, Rahu-Ketu, Mars — All Dates and the Effect on Each Sign", "vastu-shastra.html": "Vastu Shastra: Directions of the Home, Energy and Simple Remedies", "career-astrology.html": "How to Read Career in the Kundali"};
  try { window.JT_EN = { map: EN_MAP, hindiOnly: HINDI_ONLY, root: siteRoot(), titles: EN_TITLE }; } catch (e) { /* */ }
  var EN_RX = /^(aaj-ka-panchang-[a-z0-9-]+|[a-z]+-lagna|lagna|tarot-[a-z0-9-]+|(yes-no|love|ex-back|career|marriage|7-card)-tarot)\.html$/; // page families that all have English copies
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
    var pair = langPair(); if (!pair) return;
    if (/bot|crawl|spider|slurp|lighthouse|headless|preview/i.test(navigator.userAgent || "")) return;
    if (/[?&]lang=/.test(location.search)) return;
    var pref = langPref(), india = true;
    try { india = /Calcutta|Kolkata/.test(Intl.DateTimeFormat().resolvedOptions().timeZone || ""); } catch (e) { /* */ }
    if (!EN && pair.en && (pref === "en" || (!pref && !india))) location.replace(pair.en + location.hash);
    else if (EN && pair.hi && pref === "hi") location.replace(pair.hi + location.hash);
  }
  function langToggle() {
    var row = document.querySelector(".jt-header-row"); if (!row || document.getElementById("jtLang")) return;
    var pair = langPair(), a = document.createElement("a");
    a.id = "jtLang"; a.className = "jt-lang no-print";
    if (EN) { a.textContent = "हिंदी"; a.href = (pair && pair.hi) || "../index.html"; a.setAttribute("lang", "hi"); a.setAttribute("aria-label", "हिंदी में देखें"); }
    else { a.textContent = "EN"; a.href = (pair && pair.en) || enFor(location.pathname.split("/").pop() || "index.html"); a.setAttribute("lang", "en"); a.setAttribute("aria-label", "View in English"); }
    a.addEventListener("click", function () { langPref(EN ? "hi" : "en"); try { if (window.gtag) window.gtag("event", "lang_switch", { to: EN ? "hi" : "en" }); } catch (e) { /* */ } });
    var st = document.createElement("style");
    st.textContent = ".jt-lang{display:inline-flex;align-items:center;justify-content:center;min-width:44px;min-height:38px;padding:0 10px;margin-left:auto;margin-right:8px;border:1.5px solid #B8892B;border-radius:10px;color:#7A1F1F;font:700 14px Mukta,system-ui,sans-serif;text-decoration:none;background:#fff;flex:0 0 auto}.jt-lang:hover{background:#FBF1DC}@media(min-width:1101px){.jt-lang{order:5;margin-left:10px;margin-right:0}}";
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
      : '<i>👤</i><span>' + (EN ? "Sign in with Google" : "Google से लॉगिन करें") + "<small>" + (EN ? "Save your charts and reports" : "अपनी कुंडलियाँ और रिपोर्ट सहेजें") + "</small></span>";
    if (user) {
      var nm = String(user.name || user.email || "").trim(), ch = esc(nm.charAt(0).toUpperCase() || "?");
      a.innerHTML = "<i>" + (user.photo ? '<img src="' + esc(user.photo) + '" alt="" referrerpolicy="no-referrer">' : ch) + "</i><span>" + esc(nm.split(" ")[0] || (EN ? "Account" : "खाता")) + "</span>";
      a.setAttribute("aria-label", EN ? "My account" : "मेरा खाता");
    } else {
      a.innerHTML = '<i><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg></i><span>' + (EN ? "Sign in" : "लॉगिन") + "</span>";
      a.setAttribute("aria-label", EN ? "Sign in — save your charts and reports" : "लॉगिन — अपनी कुंडलियाँ और रिपोर्ट सहेजें");
    }
  }
  window.addEventListener("jt-acct", function () { try { acctBtn(); } catch (e) { /* */ } });
  function acctLoad() { if (acct() && !window.JTACC && !document.querySelector('script[src*="jt-account.js"]')) { var s = document.createElement("script"); s.src = siteRoot() + "jt-account.js?v=5"; s.defer = true; document.head.appendChild(s); } }

  var WA = "919236491389";
  // ---------- simple UPI box (consultation, handmade kundali, dakshina, any old payment-form link) ----------
  // o: {amount (0 = customer chooses), title, msg (WhatsApp text sent after paying)}
  var UPI_FORMS = { audiocall15: [301, "ऑडियो कॉल · 15 मिनट"], audiocall30: [501, "ऑडियो कॉल · 30 मिनट"], audiocall60: [901, "ऑडियो कॉल · 1 घंटा"], videocall30: [1101, "वीडियो कॉल · 30 मिनट"], videocall60: [2101, "वीडियो कॉल · 1 घंटा"], call15kundali: [1301, "15 मिनट कॉल + सम्पूर्ण कुंडली"], call30kundali: [1501, "30 मिनट कॉल + सम्पूर्ण कुंडली"], remedy: [199, "उपाय (WhatsApp संदेश)"], personalmeeting: [11000, "व्यक्तिगत भेंट"], homevisit: [0, "ज्योतिषी आपके स्थान पर"], handmadekundali: [2100, "हस्तनिर्मित कुंडली"], jyotishtarkdakshina: [0, "गुरु दक्षिणा"], jyotishtarkkp: [299, "KP रिपोर्ट"], jyotishtarknumerology: [299, "अंक ज्योतिष रिपोर्ट"], sampurnakundali: [1101, "सम्पूर्ण कुंडली"], jyotishtarkprashna: [101, "एक प्रश्न"] };
  function loadQR(cb) {
    if (window.JTQR) { cb(); return; }
    var s = document.createElement("script"); s.src = (window.JT_BASE || "") + "jt-qr.js?v=1"; s.onload = cb; s.onerror = cb; document.head.appendChild(s);
  }
  function upiBox(o) {
    o = o || {};
    var U = window.JT_UPI_OFF ? {} : (window.JT_UPI || {}), amt = Math.round(Number(o.amount) || 0), title = o.title || "भुगतान";
    var msg = o.msg || ("नमस्ते, मैंने " + (amt ? "₹" + amt + " " : "") + "UPI से भेजे हैं — " + title + "। स्क्रीनशॉट भेज रहा/रही हूँ।");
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
        h = "<h3 style='margin:0 0 6px;color:#7A1F1F;font-size:21px'>" + esc(title) + (amt ? " — ₹" + amt : "") + "</h3><p style='font-size:15px;line-height:1.55;color:#4A3628'>समय और भुगतान का तरीका WhatsApp पर तय होगा — नीचे दबाइए।</p>" +
          "<a href='" + waT + encodeURIComponent("नमस्ते, मुझे भुगतान करना है — " + title + (amt ? " (₹" + amt + ")" : "")) + "' target='_blank' rel='noopener' style='" + btn + "background:#177a41;color:#fff'>WhatsApp: 92364 91389</a>";
      } else {
        var uri = "upi://pay?pa=" + String(U.id).replace(/[^A-Za-z0-9.\-_@]/g, "") + "&pn=" + encodeURIComponent(U.name || "Jyotish Tark") + (amt ? "&am=" + amt.toFixed(2) : "") + "&cu=INR&tn=" + encodeURIComponent((o.note || "Jyotish Tark").replace(/[^ -~]/g, "").slice(0, 40) || "Jyotish Tark");
        h = "<h3 style='margin:0 0 2px;color:#7A1F1F;font-size:21px'>" + esc(title) + "</h3>" +
          (amt ? "<p style='margin:0;font-size:28px;font-weight:800;color:#7A1F1F'>₹" + amt + "</p>" : "<p style='margin:4px 0;font-size:15px;color:#4A3628'>अपनी इच्छा से राशि भरें</p>") +
          (mobile ? "<a href='" + uri + "' style='" + btn + "background:#7A1F1F;color:#fff'>UPI ऐप से भुगतान करें</a><p style='margin:0;font-size:13px;color:#6B5444'>PhonePe · Google Pay · Paytm · BHIM</p>" : "") +
          "<div style='display:inline-block;padding:8px;background:#fff;border:1px solid #D9C6A0;border-radius:12px;margin:8px 0'>" + (window.JTQR ? window.JTQR(uri, 190) : "") + "</div>" +
          "<p style='margin:0 0 6px;font-size:13px;color:#6B5444'>" + (mobile ? "दूसरे फ़ोन से स्कैन करें, या स्क्रीनशॉट लेकर UPI ऐप में गैलरी से स्कैन करें।" : "फ़ोन के किसी भी UPI ऐप से स्कैन करें।") + "</p>" +
          "<p style='margin:0;font-size:15px'>UPI ID: <b style='user-select:all'>" + esc(U.id) + "</b></p>" +
          "<p style='margin:12px 0 0;padding-top:10px;border-top:1px dashed #D9C6A0;font-size:15px;line-height:1.5;color:#4A3628;text-align:left'><b>भुगतान के बाद:</b> नीचे दबाकर WhatsApp पर भुगतान का स्क्रीनशॉट भेजें — पुष्टि के बाद आगे की बात होगी।</p>" +
          "<a href='" + waT + encodeURIComponent(msg) + "' target='_blank' rel='noopener' data-sent style='" + btn + "background:#177a41;color:#fff'>भुगतान हो गया — WhatsApp पर भेजें</a>" +
          "<p style='margin:12px 0 0;padding-top:10px;border-top:1px dashed #D9C6A0;font-size:14px;line-height:1.5;color:#4A3628'><b>भारत के बाहर हैं, या भारतीय UPI नहीं है?</b> <a href='" + waT + encodeURIComponent("नमस्ते, मैं भारत के बाहर से हूँ / मेरे पास UPI नहीं है। " + title + (amt ? " (₹" + amt + ")" : "") + " के भुगतान के लिए खाते का विवरण भेजें।") + "' target='_blank' rel='noopener' style='color:#15803D;font-weight:700'>WhatsApp पर खाते का विवरण माँगें</a></p>";
      }
      ov.innerHTML = "<div style='width:100%;max-width:420px;max-height:92vh;overflow:auto;background:#FBF6EC;border:3px double #B8892B;border-radius:16px;padding:20px;color:#2B1810;text-align:center'>" + h +
        "<button type='button' data-x style='margin-top:10px;min-height:44px;width:100%;border:1.5px solid #7A1F1F;border-radius:10px;background:#fff;color:#7A1F1F;font:inherit;font-weight:700;cursor:pointer'>बंद करें</button></div>";
      document.body.appendChild(ov);
      ov.querySelector("[data-x]").addEventListener("click", function () { ov.remove(); });
      ov.addEventListener("click", function (e) { if (e.target === ov) ov.remove(); });
      var s = ov.querySelector("[data-sent]");
      if (s) s.addEventListener("click", function () { try { if (window.gtag) window.gtag("event", "generate_lead", { lead_type: "upi_paid_claim", value: amt, currency: "INR", item_name: title }); } catch (e) { /* ignore */ } });
    });
  }
  window.JTUPIBox = upiBox;
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  // any leftover link to an old Cashfree payment form opens the UPI box instead
  document.addEventListener("click", function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href*="payments.cashfree.com/forms/"]') : null;
    if (!a || e.defaultPrevented) return;          // the page's own checkout already handled this click
    var slug = (a.getAttribute("href").split("/forms/")[1] || "").split(/[?#]/)[0].toLowerCase(), f = UPI_FORMS[slug] || [0, "भुगतान"];
    // report links (KP, numerology, sampurna, prashna …) open the report checkout, which asks for the mobile number
    if (window.JTCheckout && window.JTCheckout.enabled && window.JTCheckout.enabled() && /^(jyotishtark(kp|numerology|prashna)|sampurnakundali)/.test(slug)) return;
    e.preventDefault();
    upiBox({ amount: f[0], title: f[1] });
  });

  var PAY = {a15: "https://payments.cashfree.com/forms/audiocall15", a30: "https://payments.cashfree.com/forms/audiocall30", a60: "https://payments.cashfree.com/forms/audiocall60", v30: "https://payments.cashfree.com/forms/videocall30", v60: "https://payments.cashfree.com/forms/videocall60", k15: "https://payments.cashfree.com/forms/call15kundali", k30: "https://payments.cashfree.com/forms/call30kundali", rem: "https://payments.cashfree.com/forms/remedy", p1: "https://payments.cashfree.com/forms/personalmeeting", p2: "https://payments.cashfree.com/forms/homevisit"};
  var PLANS = [
    { id: "f5", g: "free", t: "पहली कॉल · 5 मिनट (एक नंबर पर एक बार)", p: "मुफ़्त" },
    { id: "a15", g: "call", t: "ऑडियो कॉल · 15 मिनट", p: "₹301" },
    { id: "a30", g: "call", t: "ऑडियो कॉल · 30 मिनट", p: "₹501" },
    { id: "a60", g: "call", t: "ऑडियो कॉल · 1 घंटा", p: "₹901" },
    { id: "v30", g: "call", t: "वीडियो कॉल · 30 मिनट", p: "₹1,101" },
    { id: "v60", g: "call", t: "वीडियो कॉल · 1 घंटा", p: "₹2,101" },
    { id: "k15", g: "call", t: "15 मिनट ऑडियो कॉल + सम्पूर्ण कुंडली", p: "₹1,301" },
    { id: "k30", g: "call", t: "30 मिनट ऑडियो कॉल + सम्पूर्ण कुंडली", p: "₹1,501" },
    { id: "rem", g: "msg", t: "उपाय (केवल WhatsApp संदेश द्वारा, कॉल नहीं)", p: "₹199" },
    { id: "p1", g: "meet", t: "व्यक्तिगत भेंट · लखनऊ में (पहले से अपॉइंटमेंट)", p: "₹11,000" },
    { id: "p2", g: "meet", t: "ज्योतिषी आपके स्थान पर आएँ (पहले से अपॉइंटमेंट, यात्रा शुल्क नहीं)", p: "₹21,000" }
  ];
  var FAQ = [
    ["पहली 5 मिनट की कॉल मुफ़्त कैसे है?", "पहली बार बात करने वालों के लिए 5 मिनट की एक कॉल मुफ़्त है — एक मोबाइल नंबर पर एक बार। अपनी समस्या बताइए, फिर आगे की कॉल चुनें।"],
    ["भुगतान कब और कैसे करना है?", "पहली मुफ़्त कॉल को छोड़कर हर परामर्श का भुगतान पहले होता है — सुरक्षित ऑनलाइन भुगतान पेज पर। भुगतान के बाद WhatsApp पर आपका विवरण पहले से भरा संदेश खुलेगा; वहीं समय तय होगा।"],
    ["अपॉइंटमेंट की तारीख बदल सकते हैं?", "हाँ, व्यक्तिगत भेंट की तारीख 48 घंटे पहले बताकर बदली जा सकती है। अग्रिम भुगतान का रिफ़ंड नहीं होता — केवल तारीख बदलने की सुविधा है।"],
    ["कॉल का समय कैसे तय होगा?", "भुगतान के बाद WhatsApp संदेश भेजें — वहाँ आपकी सुविधा के अनुसार समय तय किया जाता है।"],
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
    return EN ? ["Where should I start — what should I do?", "Which free tool is right for me?"] : ["मुझे क्या करना चाहिए — कहाँ से शुरू करूँ?", "मेरे लिए कौन-सा मुफ़्त टूल ठीक है?"];
  }
  window.JT_AI_SUGGEST = aiSuggest;
  // a small bubble above the help button, once per visit, a few seconds after the page opens
  function aiNudge(anchor, openWith) {
    try { if (sessionStorage.getItem("jt-ai-nudge")) return; } catch (e) { return; }
    setTimeout(function () {
      if (!anchor || anchor.getAttribute("aria-expanded") === "true" || document.querySelector(".jt-ai-nudge")) return;
      try { sessionStorage.setItem("jt-ai-nudge", "1"); } catch (e) { /* */ }
      var q = aiSuggest()[0], n = document.createElement("div");
      n.className = "jt-ai-nudge no-print";
      n.style.cssText = "position:fixed;right:16px;bottom:84px;z-index:9002;max-width:min(300px,calc(100vw - 32px));display:flex;align-items:flex-start;gap:6px;padding:10px 10px 10px 14px;background:#fff;border:1.5px solid #B8892B;border-radius:16px 16px 4px 16px;box-shadow:0 10px 30px rgba(43,24,16,.22);font:600 15px/1.4 Mukta,system-ui,sans-serif;color:#2B1810";
      n.innerHTML = '<button type="button" style="all:unset;cursor:pointer;flex:1">' + (EN ? "✨ Ask Jyotish AI: " : "✨ ज्योतिष AI से पूछें: ") + "<b style=\"color:#7A1F1F\">“" + esc(q) + "”</b></button>" +
        '<button type="button" aria-label="' + (EN ? "Close" : "बंद करें") + '" style="all:unset;cursor:pointer;width:28px;height:28px;text-align:center;font-size:18px;line-height:28px;color:#7A6656">×</button>';
      n.firstChild.addEventListener("click", function () { n.remove(); openWith(q); });
      n.lastChild.addEventListener("click", function () { n.remove(); });
      document.body.appendChild(n);
      setTimeout(function () { if (n.parentNode) n.remove(); }, 20000);
    }, 7000);
  }


  /* ---------- Jyotish AI shell: launcher + panel (half page on desktop, full screen on phones) ---------- */
  var JTX_CSS = ".jtx-fab{position:fixed;right:18px;bottom:18px;z-index:9000;display:flex;align-items:center;gap:10px;padding:6px 20px 6px 6px;border:0;border-radius:999px;background:linear-gradient(120deg,#1E0B16,#4A1230 55%,#7A1F1F);color:#fff;cursor:pointer;font-family:Mukta,system-ui,sans-serif;box-shadow:0 12px 30px rgba(74,15,18,.4),inset 0 0 0 1.5px rgba(241,217,154,.55);transition:transform .2s,opacity .2s}" +
    ".jtx-fab:hover{transform:translateY(-2px)}.jtx-fab:focus-visible,.jtx-hb:focus-visible{outline:3px solid #E9C46A;outline-offset:3px}" +
    ".jtx-fab::before{content:'';position:absolute;inset:-6px;border-radius:999px;border:2px solid rgba(233,185,73,.55);pointer-events:none}" +
    "@keyframes jtxPulse{0%{opacity:.9;transform:scale(.96)}70%,100%{opacity:0;transform:scale(1.12)}}" +
    ".jtx-orb{position:relative;flex:none;width:48px;height:48px;border-radius:50%;background:radial-gradient(circle at 36% 30%,#FFF3C4,#E9B949 38%,#B8892B 62%,#5A1430);box-shadow:0 0 18px rgba(233,185,73,.6)}" +
    ".jtx-orb::after{content:'';position:absolute;inset:-5px;border-radius:50%;border:1.5px dashed rgba(241,217,154,.85);}@keyframes jtxSpin{to{transform:rotate(360deg)}}" +
    ".jtx-orb svg{position:absolute;inset:0;margin:auto}.jtx-dot{position:absolute;right:-1px;bottom:1px;width:12px;height:12px;border-radius:50%;background:#22C55E;border:2px solid #fff}" +
    ".jtx-fab-t{text-align:left}.jtx-fab-t b{display:block;font-size:17px;line-height:1.15}.jtx-fab-t small{display:block;font-size:12.5px;color:#F1D99A;line-height:1.2}" +
    ".jtx-back{position:fixed;inset:0;z-index:9000;background:rgba(20,8,12,.38);opacity:0;visibility:hidden;transition:opacity .28s,visibility .28s}" +
    ".jtx-panel{position:fixed;top:0;right:0;bottom:0;z-index:9001;width:clamp(420px,50vw,760px);display:flex;flex-direction:column;background:#FBF6EC;box-shadow:-24px 0 60px rgba(43,24,16,.32);transform:translateX(104%);visibility:hidden;transition:transform .34s cubic-bezier(.2,.8,.2,1),visibility .34s;font-family:Mukta,system-ui,sans-serif}" +
    "html.jtx-open .jtx-panel{transform:none;visibility:visible}html.jtx-open .jtx-back{opacity:1;visibility:visible}html.jtx-open .jtx-fab{opacity:0;pointer-events:none;transform:scale(.85)}html.jtx-open,html.jtx-open body{overflow:hidden}" +
    ".jtx-head{position:relative;display:flex;align-items:center;gap:12px;padding:14px 14px 14px 18px;color:#fff;overflow:hidden;background:radial-gradient(circle at 15% 0,rgba(233,185,73,.28),transparent 55%),linear-gradient(120deg,#1E0B16,#4A1230 60%,#7A1F1F)}" +
    ".jtx-head::before{content:'';position:absolute;inset:0;opacity:.55;pointer-events:none;background-image:radial-gradient(1.2px 1.2px at 30px 20px,#fff 50%,transparent 51%),radial-gradient(1px 1px at 90px 50px,#F1D99A 50%,transparent 51%),radial-gradient(1.4px 1.4px at 150px 14px,#fff 50%,transparent 51%),radial-gradient(1px 1px at 210px 44px,#fff 50%,transparent 51%);background-size:240px 64px}" +
    ".jtx-head .jtx-orb{width:44px;height:44px}.jtx-ttl{position:relative;flex:1;min-width:0}.jtx-ttl b{display:block;font-size:19px;line-height:1.2}.jtx-ttl small{display:flex;align-items:center;gap:6px;font-size:13px;color:#F3E2C0}.jtx-ttl small i{width:8px;height:8px;border-radius:50%;background:#22C55E;display:inline-block}" +
    ".jtx-hb{position:relative;display:inline-flex;align-items:center;justify-content:center;gap:6px;min-width:42px;height:42px;padding:0 10px;border-radius:12px;border:1px solid rgba(255,255,255,.25);background:rgba(255,255,255,.08);color:#fff;font:600 14px Mukta,system-ui,sans-serif;cursor:pointer}.jtx-hb:hover{background:rgba(255,255,255,.18)}" +
    ".jtx-body{flex:1;min-height:0;overflow-y:auto;padding:16px;overscroll-behavior:contain;background:#FBF6EC radial-gradient(circle at 100% 0,rgba(233,185,73,.10),transparent 40%)}" +
    "@media (max-width:760px){.jtx-panel{width:100%;transform:translateY(104%)}.jtx-back{display:none}.jtx-fab{right:14px;bottom:14px;padding:5px 16px 5px 5px}.jtx-fab-t small{display:none}.jtx-hb span{display:none}}" +
    "@media (prefers-reduced-motion:reduce){.jtx-fab::before,.jtx-orb::after{animation:none}.jtx-panel,.jtx-back{transition:none}}@media print{.jtx-fab,.jtx-panel,.jtx-back{display:none!important}}";
  var STAR = '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.6 6.9 6.9 2.6-6.9 2.6L12 21.5l-2.6-6.9L2.5 12l6.9-2.6z" fill="#fff"/></svg>';
  function aiShell(o) {
    if (!document.getElementById("jtxCss")) { var st = document.createElement("style"); st.id = "jtxCss"; st.textContent = JTX_CSS; document.head.appendChild(st); }
    var L = function (h, e) { return EN ? e : h; };
    var fab = document.createElement("button");
    fab.type = "button"; fab.id = o.btnId; fab.className = "jtx-fab no-print"; fab.setAttribute("aria-expanded", "false"); fab.setAttribute("aria-controls", o.panelId);
    fab.setAttribute("aria-label", L("ज्योतिष AI खोलें — कुछ भी पूछिए", "Open Jyotish AI — ask anything"));
    fab.innerHTML = '<span class="jtx-orb">' + STAR + '<span class="jtx-dot"></span></span><span class="jtx-fab-t"><b>' + L("ज्योतिष AI", "Jyotish AI") + "</b><small>" + L("मुफ़्त में पूछिए", "Ask for free") + "</small></span>";
    var back = document.createElement("div"); back.className = "jtx-back no-print";
    var panel = document.createElement("div");
    panel.id = o.panelId; panel.className = "jtx-panel no-print"; panel.setAttribute("role", "dialog"); panel.setAttribute("aria-modal", "true"); panel.setAttribute("aria-labelledby", o.panelId + "T"); panel.setAttribute("aria-hidden", "true");
    panel.innerHTML = '<div class="jtx-head"><span class="jtx-orb">' + STAR + '</span><div class="jtx-ttl"><b id="' + o.panelId + 'T">' + L("ज्योतिष AI", "Jyotish AI") + "</b><small><i></i>" + L("वैदिक ज्योतिष सहायक · ऑनलाइन", "Vedic astrology assistant · online") + "</small></div>" +
      '<button type="button" class="jtx-hb" data-jtx="new" aria-label="' + L("नई बातचीत", "New chat") + '"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg><span>' + L("नई बातचीत", "New chat") + "</span></button>" +
      '<button type="button" class="jtx-hb" data-jtx="close" aria-label="' + L("बंद करें", "Close") + '"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>' +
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
      },
      close: function () {
        document.documentElement.classList.remove("jtx-open", "jt-bot-open"); panel.setAttribute("aria-hidden", "true"); fab.setAttribute("aria-expanded", "false");
        try { if ("inert" in panel) panel.inert = true; } catch (e) { /* */ }
        try { (last && last.focus && last !== document.body ? last : fab).focus({ preventScroll: true }); } catch (e) { /* */ }
      }
    };
    try { if ("inert" in panel) panel.inert = true; } catch (e) { /* */ }
    fab.addEventListener("click", function () { if (api.isOpen()) api.close(); else o.onOpen(); });
    back.addEventListener("click", api.close);
    panel.addEventListener("click", function (e) {
      var b = e.target.closest("[data-jtx]"); if (!b) return;
      if (b.dataset.jtx === "close") api.close();
      else if (b.dataset.jtx === "new") { if (window.JTAI && window.JTAI.reset) window.JTAI.reset(); o.onNew(); }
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
    function back() { return '<button type="button" class="jt-bot-back" data-a="home">← ज्योतिष AI</button>'; }
    function home() { ai(); } // the help button opens the AI helper; booking forms below stay for the consultation buttons
    function priceList(pick) {
      var g = { free: "पहली बार", call: "ऑडियो / वीडियो कॉल", msg: "बिना कॉल", meet: "व्यक्तिगत भेंट" }, out = "", last = "";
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
      book: function () { say(back() + '<p class="jt-bot-msg">कौन सा परामर्श चाहिए? <small>पहली 5 मिनट की कॉल मुफ़्त · बाकी वॉलेट बैलेंस से · समय आप खुद चुनें</small></p>' + priceList(true)); },
      price: function () { say(back() + '<p class="jt-bot-msg">परामर्श शुल्क <small>पहली 5 मिनट की कॉल मुफ़्त</small></p>' + priceList(false) + '<div class="jt-bot-opts"><button type="button" data-a="book">📞 अभी बुक करें</button><a href="consultation.html">पूरी जानकारी देखें →</a></div>'); },
      kundali: function () { say(back() + '<p class="jt-bot-msg">कुंडली</p><div class="jt-bot-opts"><a href="kundali-form.html">मुफ़्त जन्म कुंडली बनाएँ</a><a href="sampurna-kundali.html">सम्पूर्ण कुंडली (35+ पेज) · ₹1,101</a><a href="kundali-form.html">हस्तनिर्मित कुंडली · ₹2,100</a><a href="kundali-milan.html">मुफ़्त कुंडली मिलान</a><button type="button" data-a="plan" data-id="k30">30 मिनट ऑडियो कॉल + सम्पूर्ण कुंडली · ₹1,501</button></div>'); },
      daily: function () { say(back() + '<p class="jt-bot-msg">रोज़ की जानकारी</p><div class="jt-bot-opts"><a href="rashifal.html">आज का राशिफल</a><a href="panchang.html">आज का पंचांग</a><a href="ekadashi-list.html">एकादशी सूची 2026–27</a><a href="tyohar-2026.html">त्योहार 2026</a><a href="vivah-muhurat-2026.html">विवाह मुहूर्त 2026</a></div>'); },
      bhakti: function () { say(back() + '<p class="jt-bot-msg">भक्ति संग्रह</p><div class="jt-bot-opts"><a href="hanuman-chalisa.html">हनुमान चालीसा</a><a href="om-jai-jagdish-hare-aarti.html">ॐ जय जगदीश हरे</a><a href="sundarkand.html">सुंदरकांड</a><a href="ekadashi-vrat-katha.html">एकादशी व्रत कथा</a><a href="bhakti-sangrah.html">सभी पाठ, आरती व कथाएँ →</a></div>'); },
      faq: function () { say(back() + '<p class="jt-bot-msg">सामान्य प्रश्न</p>' + FAQ.map(function (q) { return "<details><summary>" + q[0] + "</summary><p>" + q[1] + "</p></details>"; }).join("") + '<div class="jt-bot-opts"><button type="button" data-a="book">📞 परामर्श बुक करें</button></div>'); }
    };
    var SLOT = { f5: 1, a15: 1, a30: 1, a60: 1, v30: 1, v60: 1, k15: 1, k30: 1 };
    function needAcc() {
      if (window.JTACC) return Promise.resolve(window.JTACC);
      return new Promise(function (ok, no) { var x = document.createElement("script"); x.src = siteRoot() + "jt-account.js?v=5"; x.onload = function () { window.JTACC ? ok(window.JTACC) : no(); }; x.onerror = no; document.head.appendChild(x); });
    }
    function form() {
      var meet = plan.g === "meet", slot = !!SLOT[plan.id];
      say('<button type="button" class="jt-bot-back" data-a="book">← दूसरा विकल्प चुनें</button>' +
        '<p class="jt-bot-msg"><b>' + plan.t + "</b> · " + plan.p + "<small>" + (slot ? (plan.id === "f5" ? "पहली बार बात करने वालों के लिए मुफ़्त — एक खाते/नंबर पर एक बार। " : "भुगतान आपके वॉलेट बैलेंस से। ") + "अगले कदम में अपना समय चुनिए — रोज़ सुबह 7 से रात 11 बजे तक, कम से कम 4 घंटे बाद का।" : "विवरण WhatsApp पर जाएगा — ज्योतिषी जी समय और भुगतान बताएँगे।") + "</small></p>" +
        '<form class="jt-bot-form" novalidate>' +
        '<label>आपका नाम<input name="n" autocomplete="name" required></label>' +
        (slot ? '<label>WhatsApp नंबर (इसी पर कॉल आएगी)<input name="m" type="tel" inputmode="tel" autocomplete="tel" placeholder="98XXXXXXXX" required></label>' : "") +
        '<label>जन्म तिथि<input name="d" type="date" required></label>' +
        '<label>जन्म समय<input name="t" type="time"></label>' +
        '<label>जन्म स्थान<input name="p" placeholder="जैसे: लखनऊ, उत्तर प्रदेश"></label>' +
        (meet ? '<label>पसंद की तारीख व शहर<input name="w" placeholder="जैसे: 20 नवंबर, लखनऊ"></label>' : "") +
        '<label>मुख्य प्रश्न (वैकल्पिक)<textarea name="q" rows="2" placeholder="जैसे: करियर, विवाह, नौकरी"></textarea></label>' +
        '<p class="jt-bot-err" role="alert"></p>' +
        '<button type="submit" class="jt-bot-send">' + (slot ? "समय चुनें →" : "WhatsApp पर भेजें") + "</button></form>");
      body.querySelector("form").addEventListener("input", function (e) { e.currentTarget.querySelector(".jt-bot-err").textContent = ""; });
      body.querySelector("form").addEventListener("submit", function (e) {
        e.preventDefault();
        var f = e.target, v = function (k) { return f[k] ? f[k].value.trim() : ""; }, er = f.querySelector(".jt-bot-err");
        if (!v("n") || !v("d")) { er.textContent = "कृपया नाम और जन्म तिथि भरें।"; (v("n") ? f.d : f.n).focus(); return; }
        if (slot && v("m").replace(/\D/g, "").length < 10) { er.textContent = "कृपया सही WhatsApp नंबर लिखें।"; f.m.focus(); return; }
        var d = v("d").split("-"), dd = d.length === 3 ? d[2] + "-" + d[1] + "-" + d[0] : v("d");
        var det = "जन्म तिथि: " + dd + (v("t") ? "\nजन्म समय: " + v("t") : "") + (v("p") ? "\nजन्म स्थान: " + v("p") : "") + (v("q") ? "\nप्रश्न: " + v("q") : "");
        if (slot) return pickTime({ name: v("n"), phone: v("m"), details: det });
        var msg = "नमस्ते, मुझे " + plan.t + " (" + plan.p + ") चाहिए।\nनाम: " + v("n") + "\n" + det + (v("w") ? "\nपसंद की तारीख/शहर: " + v("w") : "") + "\n(jyotishtark.in से)";
        try { if (window.gtag) window.gtag("event", "generate_lead", { lead_type: plan.id, currency: "INR" }); } catch (err) { /* ignore */ }
        window.open("https://wa.me/" + WA + "?text=" + encodeURIComponent(msg), "_blank", "noopener");
        say('<p class="jt-bot-msg">धन्यवाद 🙏 WhatsApp में संदेश तैयार है — वहाँ <b>Send</b> दबाएँ।</p><div class="jt-bot-opts"><button type="button" data-a="home">← ज्योतिष AI</button></div>');
      });
    }
    function money(v) { return "₹" + Number(v).toLocaleString("en-IN"); }
    // old server (no booking yet) or sign-in not working: fall back to a WhatsApp message, the one case where WhatsApp is needed
    function waFallback(info, note) {
      var msg = "नमस्ते, मुझे " + plan.t + " (" + plan.p + ") बुक करना है।\nनाम: " + info.name + "\nWhatsApp: " + info.phone + "\n" + info.details + "\n(jyotishtark.in से)";
      say('<button type="button" class="jt-bot-back" data-a="book">← वापस</button><p class="jt-bot-msg">' + esc(note || "ऑनलाइन बुकिंग अभी शुरू हो रही है।") + '<small>तब तक अपना विवरण WhatsApp पर भेजिए — ज्योतिषी जी समय तय करेंगे।</small></p><div class="jt-bot-opts"><a href="https://wa.me/' + WA + "?text=" + encodeURIComponent(msg) + '" target="_blank" rel="noopener">WhatsApp पर भेजें</a></div>');
    }
    function pickTime(info, msg) {
      say('<p class="jt-bot-msg">⏳ खाली समय देख रहे हैं…</p>');
      needAcc().then(function (A) {
        if (!A.signedIn()) {
          say('<button type="button" class="jt-bot-back" data-a="book">← वापस</button><p class="jt-bot-msg"><b>पहले Google से लॉगिन कीजिए</b><small>बुकिंग आपके खाते और वॉलेट से जुड़ती है — एक टैप, कोई पासवर्ड नहीं।</small></p><div id="jtBkG" style="display:flex;justify-content:center;min-height:48px;margin:8px 0"></div><p class="jt-bot-err" role="alert">' + esc(msg || "") + "</p>");
          A.gsiButton(body.querySelector("#jtBkG"), function (err) { if (!err) return pickTime(info); info.tries = (info.tries || 0) + 1; info.tries > 1 ? waFallback(info, "लॉगिन नहीं हो पा रहा।") : pickTime(info, "लॉगिन नहीं हो सका — दोबारा कोशिश करें।"); }).catch(function () { body.querySelector("#jtBkG").textContent = "Google बटन नहीं खुल सका — इंटरनेट जाँचें।"; });
          return;
        }
        A.call("slots", { type: plan.id }).then(function (r) {
          if (!r || !r.ok) { if (r && r.error === "session") return pickTime(info, "सत्र समाप्त — दोबारा लॉगिन करें।"); if (r && (r.error === "op" || r.error === "unknown action")) return waFallback(info); throw new Error("x"); }
          if (r.free_used) return say('<button type="button" class="jt-bot-back" data-a="book">← दूसरा विकल्प चुनें</button><p class="jt-bot-msg">🙏 मुफ़्त 5 मिनट की कॉल इस खाते पर पहले ली जा चुकी है। कोई दूसरा विकल्प चुनिए।</p>');
          if (!r.slots.length) return say('<button type="button" class="jt-bot-back" data-a="book">← वापस</button><p class="jt-bot-msg">🙏 अगले 7 दिनों में खाली समय नहीं मिला। WhatsApp करें: 92364 91389</p>');
          var days = {}, order = [];
          r.slots.forEach(function (x) { var k = x.hi.split(",")[0]; if (!days[k]) { days[k] = []; order.push(k); } days[k].push(x); });
          say('<button type="button" class="jt-bot-back" data-a="book">← वापस</button><p class="jt-bot-msg"><b>' + plan.t + "</b> · " + plan.p + "<small>समय चुनिए (भारतीय समय)। आपका बैलेंस: " + money(r.balance) + " · " + esc(r.wallet_id) + "</small></p>" +
            order.slice(0, 7).map(function (k) { return '<p style="margin:10px 0 4px;font-weight:700;color:#7A1F1F">' + esc(k) + '</p><div class="jt-bot-opts" style="display:flex;flex-wrap:wrap;gap:6px">' + days[k].slice(0, 12).map(function (x) { return '<button type="button" data-slot="' + x.t + '" data-lab="' + esc(x.hi) + '" style="min-width:auto;padding:6px 10px">' + esc(x.hi.split(", ")[1]) + "</button>"; }).join("") + "</div>"; }).join(""));
          body.querySelectorAll("[data-slot]").forEach(function (b) { b.addEventListener("click", function () { confirmTime(A, info, +b.dataset.slot, b.dataset.lab, r); }); });
        }).catch(function () { say('<button type="button" class="jt-bot-back" data-a="book">← वापस</button><p class="jt-bot-msg">समय नहीं खुल सका — इंटरनेट जाँचकर दोबारा कोशिश करें।</p>'); });
      }).catch(function () { say('<p class="jt-bot-msg">खाता नहीं खुल सका — पेज दोबारा खोलें।</p>'); });
    }
    function confirmTime(A, info, start, lab, r, note) {
      var price = parseInt(String(plan.p).replace(/[^0-9]/g, ""), 10) || 0, enough = r.balance >= price;
      say('<button type="button" class="jt-bot-back" data-a="book">← दूसरा विकल्प</button><p class="jt-bot-msg"><b>' + plan.t + "</b><small>" + esc(lab) + " (IST) · WhatsApp " + esc(info.phone) + "</small></p>" +
        '<p class="jt-bot-msg">' + (price ? "शुल्क " + money(price) + " · आपका बैलेंस " + money(r.balance) : "मुफ़्त") + "</p>" +
        (note ? '<p class="jt-bot-err" role="alert">' + esc(note) + "</p>" : "") +
        (enough ? '<button type="button" class="jt-bot-send" data-ok>✓ ' + (price ? money(price) + " वॉलेट से देकर पक्का करें" : "बुकिंग पक्की करें") + "</button>"
          : '<p class="jt-bot-msg"><b>' + money(price - r.balance) + " और चाहिए।</b><small>राशि चुनें — WhatsApp पर भुगतान का विवरण मिलेगा, पैसे मिलते ही बैलेंस जुड़ जाएगा। फिर यही समय चुनिए।</small></p>" +
            '<div class="jt-bot-opts">' + [Math.max(100, Math.ceil((price - r.balance) / 100) * 100), 1100, 2100].filter(function (x, i, a) { return a.indexOf(x) === i; }).map(function (x) { return '<button type="button" data-top="' + x + '">+ ' + money(x) + "</button>"; }).join("") + "</div>") +
        '<small style="display:block;margin-top:8px;color:#7A6656">4 घंटे पहले तक रद्द करने पर पूरा पैसा वॉलेट में वापस। ज्योतिषी जी ज़रूरत पड़ने पर समय बदल सकते हैं — WhatsApp पर बताया जाएगा।</small>');
      var ok = body.querySelector("[data-ok]");
      if (ok) ok.addEventListener("click", function () {
        ok.disabled = true; ok.textContent = "कृपया रुकें…";
        A.call("book", { type: plan.id, start: start, name: info.name, phone: info.phone, details: info.details }).then(function (b) {
          if (b && b.ok) {
            try { if (window.gtag) window.gtag("event", "purchase", { transaction_id: b.id, value: b.amount, currency: "INR", items: [{ item_name: plan.id }], method: "wallet" }); } catch (err) { /* */ }
            return say('<p class="jt-bot-msg">🎉 <b>बुकिंग पक्की!</b> ' + esc(b.id) + "<small>" + esc(b.title_hi) + " · " + esc(b.label_hi) + " (IST)" + (b.video ? "<br>🎥 ज्योतिषी जी " + esc(info.phone) + " पर WhatsApp वीडियो कॉल करेंगे।" : "<br>ज्योतिषी जी " + esc(info.phone) + " पर कॉल करेंगे।") + (b.amount ? "<br>बचा बैलेंस: " + money(b.balance) : "") + '</small></p><div class="jt-bot-opts"><a href="' + siteRoot() + 'account.html">मेरी बुकिंग देखें</a><button type="button" data-a="home">← ज्योतिष AI</button></div>');
          }
          if (b && b.error === "slot") return pickTime(info);
          if (b && b.error === "balance") { r.balance = b.balance; return confirmTime(A, info, start, lab, r, "बैलेंस कम है।"); }
          confirmTime(A, info, start, lab, r, b && b.error === "free used" ? "मुफ़्त कॉल पहले ली जा चुकी है।" : "बुकिंग नहीं हो सकी — दोबारा कोशिश करें।");
        }).catch(function () { confirmTime(A, info, start, lab, r, "इंटरनेट की समस्या — दोबारा कोशिश करें।"); });
      });
      body.querySelectorAll("[data-top]").forEach(function (b) { b.addEventListener("click", function () { b.disabled = true; A.topup("INR", +b.dataset.top).then(function (t) { b.textContent = t && t.ok ? "✓ अनुरोध भेजा" : "दोबारा कोशिश करें"; }); }); });
    }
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
    aiNudge(btn, function (q) { sh.open(); hideOffer(false); cur = "home"; if (window.JTAI && body.querySelector(".jt-ai")) window.JTAI.ask(q); else ai(q); });
  }

  /* ---------- Welcome ad: opens shortly after a page loads, once per browser session; × / Esc / backdrop closes ---------- */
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
    if (document.body.hasAttribute("data-no-offer") || /consultation\.html$/.test(location.pathname) || /[?&]jtadmin=/.test(location.search)) return;
    if (store("sessionStorage", "jt-ad-seen")) return;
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
      if (document.getElementById("jtAd") || document.documentElement.classList.contains("jt-bot-open")) return;
      store("sessionStorage", "jt-ad-seen", "1");
      adLast = document.activeElement;
      var o = document.createElement("div");
      o.id = "jtAd"; o.className = "jt-ad no-print";
      o.innerHTML =
        '<div class="jt-ad-box" role="dialog" aria-modal="true" aria-labelledby="jtAdT" aria-describedby="jtAdD">' +
        '<button type="button" class="jt-ad-x" data-ad-close aria-label="बंद करें"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>' +
        '<div class="jt-ad-top"><img src="images/profile.jpg?v=2" alt="ज्योतिषी ज्ञानेंद्र सिंह तोमर" width="64" height="64"><div><b>ज्योतिषी ज्ञानेंद्र सिंह तोमर</b><small>ज्योतिष तर्क · लखनऊ</small></div></div>' +
        '<div class="jt-ad-hero"><p class="jt-ad-k">पहली बात बिल्कुल मुफ़्त</p><h2 id="jtAdT">पहली <span>5 मिनट की कॉल</span> मुफ़्त</h2><p id="jtAdD">अपनी कुंडली, करियर, विवाह, संतान या किसी भी उलझन पर ज्योतिषी से सीधी बात करें — पहली बार बात करने वालों के लिए।</p></div>' +
        '<div class="jt-ad-cards">' +
          '<div class="jt-ad-c jt-ad-c1"><p class="jt-ad-ct">कॉल परामर्श</p><p class="jt-ad-cp">ऑडियो <b>₹301</b> से · वीडियो <b>₹1,101</b> से</p><button type="button" class="jt-ad-b" data-jt-bot="book" data-ad-close>कॉल बुक करें</button></div>' +
          '<div class="jt-ad-c"><p class="jt-ad-ct">सम्पूर्ण कुंडली</p><p class="jt-ad-cp"><b>₹1,101</b> · 35+ पेज PDF · तुरंत</p><a class="jt-ad-b jt-ad-b2" href="kundali-form.html#sampurna">कुंडली बनवाएँ</a></div>' +
          '<div class="jt-ad-c"><p class="jt-ad-ct">मुफ़्त जन्म कुंडली</p><p class="jt-ad-cp">तुरंत, हिंदी में · लग्न, ग्रह, दशा</p><a class="jt-ad-b jt-ad-b3" href="kundali-form.html">मुफ़्त कुंडली देखें</a></div>' +
        '</div>' +
        '<p class="jt-ad-f"><a href="consultation.html">सभी परामर्श शुल्क देखें</a> · हस्तनिर्मित कुंडली ₹2,100</p>' +
        '</div>';
      document.body.appendChild(o);
      document.documentElement.classList.add("jt-ad-open");
      o.addEventListener("click", function (e) {
        if (e.target === o || e.target.closest("[data-ad-close]")) hideOffer();
      });
      document.addEventListener("keydown", adKeys, true);
      var first = o.querySelector(".jt-ad-c1 .jt-ad-b"); if (first) first.focus({ preventScroll: true });
      try { if (window.gtag) window.gtag("event", "welcome_ad_shown"); } catch (e) { /* ignore */ }
    }, 300);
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
      (EN ? "<div style='flex:1 1 260px;min-width:0'><b style='font-size:17px;color:#14532D'>Daily panchang, horoscope and festivals — on WhatsApp</b><br><span style='font-size:14.5px;color:#3F5F49'>Follow the Jyotish Tark WhatsApp channel. Free, no spam (mostly in Hindi).</span></div>" : "<div style='flex:1 1 260px;min-width:0'><b style='font-size:17px;color:#14532D'>रोज़ का पंचांग, राशिफल और व्रत-त्योहार — WhatsApp पर</b><br><span style='font-size:14.5px;color:#3F5F49'>ज्योतिष तर्क का WhatsApp चैनल फ़ॉलो करें। मुफ़्त, कोई स्पैम नहीं।</span></div>") +
      "<a href='" + CHANNEL + "' target='_blank' rel='noopener' data-chan style='flex:0 0 auto;display:inline-flex;align-items:center;min-height:46px;padding:0 18px;border-radius:10px;background:#177a41;color:#fff;font-weight:800;text-decoration:none'>" + (EN ? "Follow channel" : "चैनल फ़ॉलो करें") + "</a></div>";
    f.parentNode.insertBefore(d, f);
    d.querySelector("[data-chan]").addEventListener("click", function () { try { if (window.gtag) window.gtag("event", "channel_follow_click", { page: location.pathname }); } catch (e) { /* */ } });
  }
  var aiP = null;
  function loadAI() {
    if (window.JTAI) return Promise.resolve();
    if (aiP) return aiP;
    aiP = new Promise(function (ok, no) {
      var s = document.createElement("script"); s.src = (window.JT_BASE || "") + "jt-ai.js?v=12"; s.async = true;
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
      }).catch(function () { sh.body.innerHTML = '<p class="jt-bot-msg">Jyotish AI could not open — check the connection and try again, or <a href="' + siteRoot() + 'en/consultation.html">book a consultation</a>.</p>'; });
    }
    sh = aiShell({ btnId: "jtAiEnBtn", panelId: "jtAiEn", onOpen: function () { go(); }, onNew: function () { go("", true); } });
    window.JTAI_OPEN = go; window.JT_ASK = function (q) { go(q); };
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
  function init() { if (EN) try { enLinks(); } catch (e) {} menu(); try { mega(); } catch (e) {} try { if (Date.now() >= Date.parse("2026-12-23T00:00:00+05:30")) document.querySelectorAll(".jt-ticker, .jt-nav-offer, .jt-mt-offer").forEach(function (e) { e.remove(); }); } catch (e) {} try { if (Date.now() < Date.parse("2026-12-23T00:00:00+05:30") && !document.querySelector('script[src*="jt-offer.js"]')) { var of = document.createElement("script"); of.src = siteRoot() + "jt-offer.js?v=3"; of.defer = true; document.head.appendChild(of); } } catch (e) {} try { langToggle(); } catch (e) {} try { acctBtn(); acctLoad(); } catch (e) {} try { share(); } catch (e) {} try { channel(); } catch (e) {} try { if (EN) enHelp(); else { helpBot(); offer(); } } catch (e) {} }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();

/* referral link capture (?ref=) on any page */
(function(){try{if(/[?&]p=[A-Za-z0-9]{3,12}(&|$)/.test(location.search)&&!document.querySelector('script[src^="jt-checkout.js"]')){var c=document.createElement("script");c.src=(window.JT_BASE||"")+"jt-checkout.js?v=30";c.defer=true;document.head.appendChild(c);}}catch(e){}})();
(function(){try{if(/[?&]ref=JT/i.test(location.search)&&!window.JTRef&&!document.querySelector('script[src^="jt-ref.js"]')){var s=document.createElement("script");s.src=(window.JT_BASE||"")+"jt-ref.js?v=3";s.defer=true;document.head.appendChild(s);}}catch(e){}})();
(function(){try{if(!document.querySelector('script[src^="jt-search.js"]')){var s=document.createElement("script");s.src=(window.JT_BASE||"")+"jt-search.js?v=11";s.defer=true;document.head.appendChild(s);}}catch(e){}})();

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
      // safety: anything still hidden after 6 s while in view gets shown
      setTimeout(function () { picked.forEach(function (el) { var r = el.getBoundingClientRect(); if (r.top < vh && r.bottom > 0) el.classList.add("jt-in"); }); }, 6000);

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
    setTimeout(function () {
      if (f.requestSubmit) f.requestSubmit(); else f.dispatchEvent(new Event("submit", { cancelable: true, bubbles: true }));
      setTimeout(function () { var r = document.querySelector("#gmRes,#nmMainOut"); if (r && r.innerHTML) try { r.scrollIntoView({ behavior: "smooth", block: "start" }); } catch (e) { /* */ } }, 700);
    }, 500);
  })();

  // Remember the city a visitor picks on any panchang page, so the home card and panchang.html use it next time.
  (function () {
    function slugOf(h) { h = String(h || "").split("/").pop().replace(/\.html.*$/, ""); return h === "panchang" ? "lucknow" : h.indexOf("aaj-ka-panchang-") === 0 ? h.slice(16) : ""; }
    function keep(h) { var s = slugOf(h); if (s) try { localStorage.setItem("jt_city", s); } catch (e) {} }
    document.addEventListener("change", function (e) { if (e.target && e.target.id === "cityPick") keep(e.target.value); }, true);
    document.addEventListener("click", function (e) { var a = e.target.closest && e.target.closest(".jcp-l a"); if (a) keep(a.getAttribute("href")); }, true);
  })();
})();
