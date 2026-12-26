/* Jyotish Tark: the website wallet. Optional: money added once (Razorpay) and used later for reports, call minutes, the astrologer's
   calls and 30 days of chat. Only for a signed-in account; the server (wTopup, walletBuy, memWallet in Code.gs) keeps the money.
   JTWallet.signed()              → is somebody signed in?
   JTWallet.bal(fresh)            → Promise of the balance in ₹ (null when it cannot be known)
   JTWallet.panel(host)           → the card on the account page (#wallet)
   JTWallet.add(host, {need, done}) → the "add money" form alone; done(balance) after the money is in
   JTWallet.offer(host, amount)   → a "pay from wallet" tick for a payment box; returns {on(), set(amount)} */
window.JTWallet = window.JTWallet || (function () {
  "use strict";
  var API = "https://script.google.com/macros/s/AKfycbw1dACJE9HKwOxwmsMlTJQWP3mQ2BsoIXme2FpHO1WnWut2O3_4slsNQkM1RlKCfgNr/exec";
  var EN = /\/en\//.test(location.pathname) || document.documentElement.lang === "en", BN = document.documentElement.lang === "bn", ROOT = location.pathname.replace(/(\/(?:en|bn))?\/[^\/]*$/, "/");
  function T(h, e, b) { return EN ? e : BN ? b || h : h; }
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { /* */ } return null; }
  function acct() { try { return JSON.parse(ls("jt-acct") || "null") || {}; } catch (e) { return {}; } }
  function token() { return acct().token || ""; }
  function ga(n, p) { try { if (window.gtag) window.gtag("event", n, p || {}); } catch (e) { /* */ } }
  function post(b) { return fetch(API, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(Object.assign({ token: token() }, b)) }).then(function (r) { return r.json(); }); }
  function rs(n) { return "₹" + Number(n || 0).toLocaleString("en-IN"); }
  function page() { return ROOT + (EN ? "en/" : BN ? "bn/" : "") + "account.html#wallet"; }
  var last = null, at = 0, who = "";
  function info(full) { var t = token(); return post({ action: "wallet", full: full ? 1 : 0 }).then(function (r) { if (r && r.ok) { last = r.balance; at = Date.now(); who = t; } return r || {}; }); }
  function bal(fresh) {
    if (!token()) return Promise.resolve(null);
    if (!fresh && last !== null && who === token() && Date.now() - at < 60000) return Promise.resolve(last);
    return info().then(function (r) { return r.ok ? r.balance : null; }, function () { return null; });
  }
  function rzp() { if (window.Razorpay) return Promise.resolve(); return new Promise(function (y, n) { var s = document.createElement("script"); s.src = "https://checkout.razorpay.com/v1/checkout.js"; s.onload = function () { y(); }; s.onerror = function () { n(new Error("rzp")); }; document.head.appendChild(s); }); }
  var CSS = ".jtw{padding:16px;border:1px solid #D9C6A0;border-radius:8px;background:#fff;color:#2B1810;font:400 17px/1.55 Mukta,system-ui,sans-serif;text-align:left}.jtw *{box-sizing:border-box}.jtw h4{margin:0;font:400 24px/1.35 'Tiro Devanagari Hindi','Tiro Bangla',Georgia,serif;color:#7A1F1F}.jtw p{margin:0 0 10px;font-size:17px;line-height:1.55;color:#2B1810}.jtw .s{font-size:15px;color:#6B5444}.jtw p.v{margin:2px 0 8px!important;font-size:34px!important;font-weight:600;line-height:1.3!important}.jtw p.s{margin-bottom:12px!important}.jtw form .b{margin-top:12px}#jaW{scroll-margin-top:84px}" +
    ".jtw .a{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:0 0 12px}.jtw .a button{min-height:46px;padding:4px;border:1.5px solid #A08A6C;border-radius:8px;background:none;color:#2B1810;font:600 17px Mukta,system-ui,sans-serif;cursor:pointer}.jtw .a button[aria-pressed=true]{border-color:#7A1F1F;background:#7A1F1F;color:#fff}" +
    ".jtw .f{display:grid;grid-template-columns:1fr 1.4fr;gap:10px;margin:0 0 4px}.jtw label.l{display:block;font-size:16px;font-weight:600}.jtw input[type=tel],.jtw input[type=text]{display:block;width:100%;min-height:48px;margin-top:4px;padding:0 12px;border:1px solid #A08A6C;border-radius:8px;background:#fff;color:#2B1810;font:400 17px Mukta,system-ui,sans-serif}" +
    ".jtw .b{display:flex;align-items:center;justify-content:center;width:100%;min-height:50px;padding:8px 16px;border:1.5px solid #7A1F1F;border-radius:8px;background:#7A1F1F;color:#fff;font:600 18px/1.35 Mukta,system-ui,sans-serif;cursor:pointer}.jtw .b:disabled{opacity:.6}.jtw .e{min-height:0;margin:0;color:#B42318;font-size:16px}.jtw .e:not(:empty){margin:8px 0}" +
    ".jtw ul{margin:14px 0 0;padding:0;list-style:none;border-top:1px solid #E8DCC4}.jtw li{display:flex;justify-content:space-between;gap:12px;padding:9px 0;border-bottom:1px solid #E8DCC4;font-size:16px;color:#2B1810}.jtw li small{display:block;font-size:14px;color:#6B5444}.jtw li b{font-weight:600;white-space:nowrap}" +
    ".jtw-o{display:flex!important;align-items:flex-start;margin:12px 0 0;padding:10px 12px;border:1px solid #D9C6A0;border-radius:8px;background:#fff;color:#2B1810;font:400 16px/1.5 Mukta,system-ui,sans-serif;text-align:left}.jtw-o input{flex:none!important;margin-right:10px!important;width:22px!important;height:22px!important;min-height:0!important;margin:1px 0 0;accent-color:#7A1F1F}.jtw-o a{color:#7A1F1F;font-weight:600}label.jtw-o{cursor:pointer}";
  function css() { if (document.getElementById("jtwCss")) return; var s = document.createElement("style"); s.id = "jtwCss"; s.textContent = CSS; document.head.appendChild(s); }
  function form(o) {
    var need = Math.max(20, Math.ceil(o.need || 0)), ph = ls("jt-ph") || ""; try { ph = ph || JSON.parse(ls("jt_contact") || "{}").p || ""; } catch (e) { /* */ }
    var pre = o.need ? need : 200, set = [100, 200, 500, 1000];
    return '<form novalidate><div class="a">' + set.map(function (n) { return '<button type="button" data-n="' + n + '" aria-pressed="' + (n === pre) + '">' + rs(n) + "</button>"; }).join("") + '</div><div class="f"><label class="l">' + T("रकम (₹)", "Amount (₹)", "টাকা (₹)") + '<input type="text" inputmode="numeric" name="q" maxlength="5" value="' + pre + '"></label><label class="l">' + T("मोबाइल नंबर", "Mobile number", "মোবাইল নম্বর") + '<input type="tel" inputmode="numeric" autocomplete="tel" name="p" maxlength="14" value="' + String(ph).replace(/[^\d+ ]/g, "") + '"></label></div><p class="e" role="alert"></p><button type="submit" class="b"></button></form>';
  }
  function wire(f, o) {
    var er = f.querySelector(".e"), b = f.querySelector(".b"), num = function (s) { return String(s).replace(/[०-९]/g, function (x) { return x.charCodeAt(0) - 0x966; }).replace(/[০-৯]/g, function (x) { return x.charCodeAt(0) - 0x9E6; }).replace(/\D/g, ""); };
    var draw = function () { var n = Number(num(f.q.value)) || 0; b.textContent = n ? T(rs(n) + " जोड़ें", "Add " + rs(n), rs(n) + " যোগ করুন") : T("पैसे जोड़ें", "Add money", "টাকা যোগ করুন"); [].forEach.call(f.querySelectorAll("[data-n]"), function (x) { x.setAttribute("aria-pressed", String(+x.dataset.n === n)); }); };
    draw(); f.q.addEventListener("input", draw);
    f.addEventListener("click", function (e) { var x = e.target.closest("[data-n]"); if (x) { f.q.value = x.dataset.n; draw(); } });
    f.addEventListener("submit", function (e) {
      e.preventDefault(); er.textContent = ""; er.style.color = "";
      var n = Number(num(f.q.value)) || 0, p = num(f.p.value).slice(-10);
      if (n < 20 || n > 5000) { er.textContent = T("₹20 से ₹5,000 के बीच की रकम लिखें।", "Enter an amount between ₹20 and ₹5,000.", "₹20 থেকে ₹5,000-এর মধ্যে লিখুন।"); f.q.focus(); return; }
      if (!/^[6-9]\d{9}$/.test(p)) { er.textContent = T("10 अंकों का भारतीय मोबाइल नंबर लिखें।", "Enter a 10-digit Indian mobile number.", "10 সংখ্যার ভারতীয় মোবাইল নম্বর লিখুন।"); f.p.focus(); return; }
      ls("jt-ph", p); b.disabled = true; er.style.color = "#6B5444"; er.textContent = T("भुगतान खुल रहा है…", "Opening the payment…", "পেমেন্ট খুলছে…"); ga("wallet_add_click", { value: n });
      var stop = function (t) { b.disabled = false; er.style.color = ""; er.textContent = t; }, no = T("भुगतान शुरू नहीं हो सका, कोई पैसा नहीं कटा। थोड़ी देर बाद फिर कोशिश करें।", "The payment could not start and nothing was charged. Please try again shortly.", "পেমেন্ট শুরু হয়নি, কোনো টাকা কাটেনি। একটু পরে আবার চেষ্টা করুন।");
      Promise.all([post({ action: "create", product: "wallet", qty: n, phone: p, name: (acct().user || {}).name || "", lang: EN || BN ? "en" : "hi" }), rzp()]).then(function (a) {
        var r = a[0] || {};
        if (r.error === "full") return stop(T("वॉलेट में ₹10,000 से ज़्यादा नहीं रखे जा सकते।", "The wallet can hold at most ₹10,000.", "ওয়ালেটে ₹10,000-এর বেশি রাখা যায় না।"));
        if (r.error === "session") return stop(T("पहले फिर से लॉगिन करें।", "Please sign in again first.", "আগে আবার লগইন করুন।"));
        if (!r.ok || !r.rzp_order_id) return stop(no);
        ls("jtw-last", JSON.stringify({ o: r.order_id, t: Date.now() }));
        var done = false, tries = 0, check = function (paid) {
          if (done) return; b.disabled = true; er.style.color = "#6B5444"; er.textContent = T("भुगतान की पुष्टि हो रही है…", "Confirming your payment…", "পেমেন্ট নিশ্চিত করা হচ্ছে…");
          post({ action: "verify", order_id: r.order_id }).then(function (v) {
            if (v && v.ok && v.paid) { done = true; ls("jtw-last", ""); ga("purchase", { transaction_id: r.order_id, value: n, currency: "INR", items: [{ item_name: "wallet" }] }); return bal(true).then(function (x) { o.done(x === null ? n : x, n); }); }
            if (++tries < (paid ? 14 : 2)) return setTimeout(function () { check(paid); }, 4000);
            stop(paid ? T("पुष्टि में देर लग रही है। एक मिनट बाद यह पेज दोबारा खोलें; पैसा अपने आप जुड़ जाएगा।", "Confirming is taking longer than usual. Reopen this page in a minute; the money is added by itself.", "নিশ্চিত হতে দেরি হচ্ছে। এক মিনিট পরে পেজটি আবার খুলুন; টাকা নিজে থেকেই যোগ হবে।") : T("भुगतान पूरा नहीं हुआ। जब चाहें फिर कोशिश करें।", "The payment was not completed. Try again whenever you like.", "পেমেন্ট সম্পূর্ণ হয়নি। যখন ইচ্ছে আবার চেষ্টা করুন।"));
          }).catch(function () { if (++tries < 14) setTimeout(function () { check(paid); }, 4000); else stop(no); });
        };
        var z = new window.Razorpay({ key: r.key_id, order_id: r.rzp_order_id, amount: Math.round(r.amount * 100), currency: "INR", name: "Jyotish Tark", description: r.desc, image: location.origin + "/logo.png", prefill: { name: r.name || "", contact: p, email: (acct().user || {}).email || "" }, notes: { order: r.order_id }, theme: { color: "#7A1F1F" },
          handler: function () { check(true); }, modal: { ondismiss: function () { check(false); } } });
        er.textContent = ""; z.open();
      }).catch(function () { stop(no); });
    });
  }
  function add(host, o) { css(); o = o || {}; host.innerHTML = '<div class="jtw">' + (o.lead ? "<p>" + o.lead + "</p>" : "") + form(o) + "</div>"; wire(host.querySelector("form"), { done: function (b, n) { if (o.done) o.done(b, n); } }); }
  function panel(host, note) {
    css(); if (!token()) { host.innerHTML = ""; return; }
    if (!host.firstElementChild) host.innerHTML = '<div class="jtw"><p class="s" style="margin:0">' + T("वॉलेट देख रहे हैं…", "Loading your wallet…", "ওয়ালেট দেখছি…") + "</p></div>";
    // paid, but the page was closed before the money showed: ask once more
    var L = null; try { L = JSON.parse(ls("jtw-last") || "null"); } catch (e) { L = null; }
    var first = L && L.o && Date.now() - L.t < 2 * 864e5 ? post({ action: "verify", order_id: L.o }).then(function (v) { if (v && v.paid) ls("jtw-last", ""); }, function () { /* */ }) : Promise.resolve();
    first.then(function () { return info(true); }).then(function (r) {
      if (!r.ok) { host.innerHTML = ""; return; }
      var W = { topup: T("पैसे जोड़े", "Money added", "টাকা যোগ"), credit: T("पैसे जोड़े गए", "Money added", "টাকা যোগ"), bonus: T("बोनस", "Bonus", "বোনাস"), refund: T("वापसी", "Refund", "ফেরত"), reversal: T("सुधार", "Correction", "সংশোধন") };
      host.innerHTML = '<div class="jtw" id="wallet"><h4>' + T("मेरा वॉलेट", "My wallet", "আমার ওয়ালেট") + '</h4><p class="v">' + rs(r.balance) + "</p>" + (note ? '<p role="status">' + note + "</p>" : "") + '<p class="s">' + T("रिपोर्ट, कॉल के मिनट, परामर्श और 30 दिन की चैट इससे ले सकते हैं।", "Use it for reports, call minutes, consultations and 30 days of chat.", "রিপোর্ট, কলের মিনিট, পরামর্শ ও 30 দিনের চ্যাট এটি দিয়ে নিতে পারেন।") + "</p>" + form({}) +
        '<p class="s" style="margin:10px 0 0">' + T("यह पैसा केवल इसी वेबसाइट पर चलता है, नक़द नहीं निकलता और इसकी कोई आख़िरी तारीख़ नहीं है।", "This money works only on this website, cannot be taken out as cash and does not expire.", "এই টাকা শুধু এই ওয়েবসাইটেই চলে, নগদ তোলা যায় না এবং এর কোনো মেয়াদ নেই।") + "</p>" +
        (r.history && r.history.length ? "<ul>" + r.history.map(function (x) { var d = x.date.split("-"); var t = document.createElement("i"); t.textContent = x.type === "purchase" ? x.what || T("ख़रीदारी", "Purchase", "কেনাকাটা") : W[x.type] || x.type; return "<li><span>" + t.innerHTML + "<small>" + d[2] + "-" + d[1] + "-" + d[0] + "</small></span><b>" + (x.amt < 0 ? "− " : "+ ") + rs(Math.abs(x.amt)) + "</b></li>"; }).join("") + "</ul>" : "") + "</div>";
      wire(host.querySelector("form"), { done: function (b, n) { panel(host, T(rs(n) + " वॉलेट में जुड़ गए।", rs(n) + " added to your wallet.", rs(n) + " ওয়ালেটে যোগ হয়েছে।")); } });
      if (location.hash === "#wallet" && !note) host.scrollIntoView({ block: "start" });
    }).catch(function () { host.innerHTML = ""; });
  }
  function offer(host, amount, o) {
    css(); o = o || {}; var en = o.en === undefined ? EN : o.en, t = function (h, e, b) { return o.en === undefined ? T(h, e, b) : en ? e : h; }, B = null, box = null;
    var draw = function () {
      if (B === null || !(B > 0) || !(amount > 0)) { host.innerHTML = ""; box = null; if (o.change) o.change(false); return; }
      if (B >= amount) { var was = box ? box.checked : true; host.innerHTML = '<label class="jtw-o"><input type="checkbox"' + (was ? " checked" : "") + "><span>" + t("वॉलेट से दें (" + rs(B) + " हैं, " + rs(B - amount) + " बचेंगे)", "Pay from your wallet (" + rs(B) + " in it, " + rs(B - amount) + " will be left)", "ওয়ালেট থেকে দিন (" + rs(B) + " আছে, " + rs(B - amount) + " থাকবে)") + "</span></label>"; box = host.querySelector("input"); box.addEventListener("change", function () { if (o.change) o.change(box.checked); }); }
      else { box = null; host.innerHTML = '<p class="jtw-o" style="display:block!important">' + t("वॉलेट में " + rs(B) + " हैं, " + rs(amount - B) + " कम हैं। ", "Your wallet has " + rs(B) + ", " + rs(amount - B) + " short. ", "ওয়ালেটে " + rs(B) + " আছে, " + rs(amount - B) + " কম। ") + '<a href="' + page() + '">' + t("पैसे जोड़ें", "Add money", "টাকা যোগ করুন") + "</a></p>"; }
      if (o.change) o.change(!!box && box.checked);
    };
    bal(true).then(function (x) { B = x; draw(); });
    return { on: function () { return !!(box && box.checked); }, set: function (n) { amount = n; draw(); }, balance: function () { return B; } };
  }
  return { signed: function () { return !!token(); }, token: token, bal: bal, info: info, panel: panel, add: add, offer: offer, page: page, rs: rs };
})();
