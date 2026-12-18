/* Jyotish Tark — owner page: UPI payments waiting for your check (mark paid → the report opens), WhatsApp chats, bookings.
   Works with the SMS_KEY Script property (asked once, kept only on this phone). */
(function () {
  "use strict";
  var API = "https://script.google.com/macros/s/AKfycbw1dACJE9HKwOxwmsMlTJQWP3mQ2BsoIXme2FpHO1WnWut2O3_4slsNQkM1RlKCfgNr/exec";
  var host = document.getElementById("jtWAdmin"); if (!host) return;
  var KEY = "jt-wadmin-key";
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function key(v) { try { if (v !== undefined) { if (v) localStorage.setItem(KEY, v); else localStorage.removeItem(KEY); } return localStorage.getItem(KEY) || ""; } catch (e) { return ""; } }
  function money(c, v) { v = Number(v) || 0; return (c === "USD" ? "$" : "₹") + (c === "USD" ? (v % 1 ? v.toFixed(2) : v) : v.toLocaleString("en-IN")); }
  function act(action, extra) { return fetch(API, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(Object.assign({ action: action, key: key() }, extra || {})) }).then(function (r) { return r.json(); }); }
  function call(op, extra) { return fetch(API, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(Object.assign({ action: "wadmin", key: key(), op: op }, extra || {})) }).then(function (r) { return r.json(); }); }
  var st = document.createElement("style");
  st.textContent = ".wa{max-width:760px;margin:0 auto;padding:16px;font-family:Mukta,system-ui,sans-serif;color:#2B1810}.wa h2{font-size:22px;color:#5A1430;margin:18px 0 8px}" +
    ".jtx-fab,.jt-ai-nudge{display:none!important}" + ".wa .c{background:#fff;border:1px solid #E8DCC4;border-radius:16px;padding:14px;margin-bottom:10px}.wa .r{display:flex;align-items:center;gap:10px;flex-wrap:wrap}.wa .r .t{flex:1;min-width:180px}" +
    ".wa b.m{font-size:22px;color:#7A1F1F}.wa small{color:#7A6656;display:block;overflow-wrap:anywhere}.wa button,.wa .btn{min-height:46px;padding:0 16px;border-radius:12px;border:1.5px solid #7A1F1F;background:#7A1F1F;color:#fff;font:700 15px Mukta,system-ui,sans-serif;cursor:pointer}" +
    ".wa button.l{background:#fff;color:#7A1F1F}.wa input,.wa select{font:inherit;font-size:16px;min-height:46px;border:1.5px solid #D9C6A0;border-radius:10px;padding:0 12px;width:100%;box-sizing:border-box}" +
    ".wa .g{display:grid;grid-template-columns:1fr 1fr;gap:8px}.wa .ok{color:#15803D;font-weight:700}.wa .er{color:#B42318;font-weight:700}.wa .e{color:#7A6656;padding:10px}" +
    ".wa table{width:100%;border-collapse:collapse;font-size:14px}.wa td{padding:6px 4px;border-bottom:1px solid #F0E6D2;vertical-align:top}";
  document.head.appendChild(st);
  host.className = "wa";
  function login(msg) {
    host.innerHTML = '<div class="c"><h2 style="margin-top:0">🔐 मालिक पेज</h2><p>अपना <b>SMS_KEY</b> डालिए (Apps Script → Project Settings → Script properties में जो लिखा है)। यह सिर्फ़ इसी फ़ोन में रहेगा।</p>' +
      '<form id="k"><input type="password" name="k" autocomplete="current-password" placeholder="SMS_KEY"><p class="er">' + esc(msg || "") + '</p><button type="submit">खोलें</button></form></div>';
    host.querySelector("#k").onsubmit = function (e) { e.preventDefault(); key(this.k.value.trim()); main(); };
  }
  function main() {
    if (!key()) return login();
    host.innerHTML = '<div class="r"><h2 style="flex:1;margin:0">💳 UPI भुगतान</h2><button class="l" data-a="re">↻ ताज़ा</button><button class="l" data-a="out">लॉग आउट</button></div>' +
      '<p style="margin:0 0 8px;color:#7A6656">ग्राहक ने UPI से भुगतान किया है (पिछले 3 दिन)। बैंक/UPI ऐप में ठीक यही राशि (पैसे तक) आ गई हो, तभी “✓ पैसे मिल गए” दबाइए — रिपोर्ट खुल जाएगी, फिर WhatsApp पर लिंक भेजिए।</p><div id="up"><p class="e">लोड हो रहा है…</p></div>' +
      '<h2>✅ हाल में पक्के हुए</h2><div class="c" id="rc"><p class="e">…</p></div>' +
      '<h2>💬 WhatsApp चैट</h2><div id="ch"><p class="e">…</p></div>' +
      '<h2>📅 आने वाली बुकिंग (पुरानी)</h2><div id="bk"><p class="e">…</p></div>';
    host.onclick = click;
    load();
  }
  function istInput(ms) { var d = new Date(ms + 330 * 60000); return d.toISOString().slice(0, 16); }
  function fromIst(v) { var m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(v || ""); return m ? Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]) - 330 * 60000 : NaN; }
  function loadBk() {
    var box = host.querySelector("#bk");
    call("bookings").then(function (r) {
      if (!r || !r.ok) { box.innerHTML = '<p class="er">बुकिंग लोड नहीं हुई।</p>'; return; }
      box.innerHTML = r.bookings.length ? r.bookings.map(function (x) {
        return '<div class="c"><div class="r"><div class="t"><b>' + esc(x.label_hi) + "</b><small>" + esc(x.title_hi) + " · " + esc(x.name) + " · WA +" + esc(x.wa) + " · " + esc(x.id) + (x.amount ? " · ₹" + x.amount : " · मुफ़्त") + "</small></div>" +
          (x.wa ? '<a class="btn" style="display:inline-flex;align-items:center;text-decoration:none" href="https://wa.me/' + esc(String(x.wa).replace(/\D/g, "")) + '" target="_blank" rel="noopener">WhatsApp</a>' : "") + "</div>" +
          '<form class="g" novalidate data-id="' + esc(x.id) + '" style="margin-top:8px"><input type="datetime-local" name="t" value="' + istInput(x.start) + '"><button type="submit" class="l">🕐 समय बदलें</button>' +
          '<button type="button" class="l" data-a="bc" data-id="' + esc(x.id) + '" style="grid-column:1/-1">✗ रद्द करें</button><p class="ok" style="grid-column:1/-1;margin:0"></p></form></div>';
      }).join("") : '<p class="e">कोई आने वाली बुकिंग नहीं।</p>';
      box.querySelectorAll("form[data-id]").forEach(function (f) {
        f.onsubmit = function (e) {
          e.preventDefault(); var t = fromIst(f.t.value), out = f.querySelector(".ok"); if (!(t > Date.now())) { out.textContent = "आगे का समय चुनें"; return; }
          call("bmove", { id: f.dataset.id, start: t }).then(function (r) {
            if (r && r.ok) { out.innerHTML = "✓ समय बदला — " + esc(r.booking.label_hi) + (r.wa ? ' · <a href="' + esc(r.wa) + '" target="_blank" rel="noopener">ग्राहक को WhatsApp पर बताएँ →</a>' : ""); }
            else out.textContent = "✗ " + (r && r.error);
          });
        };
      });
    }).catch(function () { box.innerHTML = '<p class="er">इंटरनेट की समस्या।</p>'; });
  }
  function when(t) { var d = new Date(t), now = new Date(); return d.toDateString() === now.toDateString() ? d.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" }) : d.toLocaleDateString("en-IN", { day: "numeric", month: "short" }) + " " + d.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" }); }
  function loadChats() {
    var box = host.querySelector("#ch");
    call("chats").then(function (r) {
      if (!r || !r.ok) { box.innerHTML = '<p class="er">चैट लोड नहीं हुई (नया Code.gs deploy किया?)</p>'; return; }
      box.innerHTML = r.chats.length ? r.chats.slice(0, 25).map(function (x) {
        return '<div class="c" data-a="open" data-n="' + esc(x.number) + '" style="cursor:pointer"><div class="r"><div class="t"><b>' + esc(x.name || ("+" + x.number)) + (x.quiet ? " · 🤐 बॉट चुप" : "") + (x.from === "customer" ? ' <span style="color:#B42318">●</span>' : "") + "</b><small>" + esc(when(x.last)) + " · " + esc(x.from === "customer" ? "" : x.from === "bot" ? "🤖 " : "आप: ") + esc(x.text) + "</small></div></div></div>";
      }).join("") : '<p class="e">अभी कोई चैट नहीं।</p>';
    }).catch(function () { box.innerHTML = '<p class="er">इंटरनेट की समस्या।</p>'; });
  }
  function openChat(n) {
    var box = host.querySelector("#ch");
    box.innerHTML = '<p class="e">…</p>';
    call("chat", { number: n }).then(function (r) {
      if (!r || !r.ok) { box.innerHTML = '<p class="er">चैट नहीं खुली।</p>'; return; }
      var name = (r.messages.filter(function (m) { return m.name; })[0] || {}).name || ("+" + n);
      box.innerHTML = '<div class="c"><div class="r"><button class="l" data-a="back">←</button><div class="t"><b>' + esc(name) + "</b><small>+" + esc(n) + "</small></div>" +
        '<button class="l" data-a="bot" data-n="' + esc(n) + '" data-on="' + (r.quiet ? "1" : "0") + '">' + (r.quiet ? "🤖 बॉट फिर चालू करें" : "🤐 बॉट चुप करें") + "</button></div>" +
        '<div id="th" style="max-height:60vh;overflow:auto;margin:10px 0;display:flex;flex-direction:column;gap:6px">' + r.messages.map(function (m) {
          var me = m.from !== "customer";
          return '<div style="align-self:' + (me ? "flex-end" : "flex-start") + ';max-width:85%;padding:8px 10px;border-radius:12px;white-space:pre-wrap;font-size:15px;background:' + (m.from === "owner" ? "#DCF8C6" : m.from === "bot" ? "#F3E8D2" : "#fff") + ';border:1px solid #E8DCC4">' +
            '<small style="display:block;color:#7A6656;font-size:12px">' + (m.from === "bot" ? "🤖 बॉट" : m.from === "owner" ? "आप" : esc(name)) + " · " + esc(when(m.t)) + "</small>" + esc(m.text) + "</div>";
        }).join("") + "</div>" +
        '<form class="g" id="rp"><textarea name="t" rows="3" placeholder="जवाब लिखें… (भेजते ही बॉट इस चैट में 6 घंटे चुप रहेगा)" style="grid-column:1/-1;font:inherit;font-size:16px;padding:10px;border:1.5px solid #D9C6A0;border-radius:10px"></textarea><button type="submit" style="grid-column:1/-1">भेजें</button><p class="ok" style="grid-column:1/-1;margin:0"></p></form></div>';
      var th = box.querySelector("#th"); th.scrollTop = th.scrollHeight;
      var f = box.querySelector("#rp");
      f.onsubmit = function (e) {
        e.preventDefault(); var t = f.t.value.trim(), o = f.querySelector(".ok"); if (!t) return;
        f.querySelector("button").disabled = true;
        call("wsend", { number: n, text: t }).then(function (x) {
          f.querySelector("button").disabled = false;
          if (x && x.ok) { openChat(n); return; }
          o.textContent = x && x.error === "24h" ? "⏰ ग्राहक का आख़िरी संदेश 24 घंटे से पुराना है — WhatsApp नियम से अब नहीं भेज सकते। उन्हें फ़ोन करें, या उनके दोबारा संदेश भेजने का इंतज़ार करें।" : "✗ नहीं गया: " + ((x && (x.detail || x.error)) || "");
        }).catch(function () { f.querySelector("button").disabled = false; o.textContent = "इंटरनेट की समस्या।"; });
      };
    });
  }
  function load() {
    loadBk(); loadChats();
    act("pending").then(function (r) {
      if (!r || !r.ok) { if (r && r.error === "key") { key(""); return login("यह key सही नहीं है।"); } host.querySelector("#up").innerHTML = '<p class="er">लोड नहीं हो सका।</p>'; return; }
      var ago = function (t) { var m = Math.round((Date.now() - t) / 60000); return m < 60 ? m + " मिनट पहले" : m < 1440 ? Math.round(m / 60) + " घंटे पहले" : Math.round(m / 1440) + " दिन पहले"; };
      host.querySelector("#up").innerHTML = r.list.length ? r.list.map(function (x) {
        return '<div class="c"><div class="r"><div class="t"><b class="m">₹' + esc(x.amount) + "</b><small>" + esc(x.product) + " · " + esc(x.name) + " · " + esc(x.phone) + "<br>" + esc(x.order_id) + " · " + ago(x.at) + (x.status === "UPI_WAIT" ? ' · <b style="color:#15803D">ग्राहक ने “भुगतान हो गया” दबाया</b>' : " · अभी QR खुला है") + (/UTR/.test(x.note) ? " · " + esc(x.note) : "") + "</small></div>" +
          '<button data-a="paid" data-o="' + esc(x.order_id) + '">✓ पैसे मिल गए</button></div></div>';
      }).join("") : '<p class="e">कोई भुगतान प्रतीक्षा में नहीं। 🙏</p>';
      host.querySelector("#rc").innerHTML = r.recent.length ? "<table>" + r.recent.map(function (x) { return "<tr><td>₹" + esc(x.amount) + "</td><td>" + esc(x.product) + "<br><small>" + esc(x.name) + " · " + esc(x.order_id) + "</small></td><td><small>" + esc(x.note) + "</small></td></tr>"; }).join("") + "</table>" : '<p class="e">—</p>';
    }).catch(function () { host.querySelector("#up").innerHTML = '<p class="er">इंटरनेट की समस्या।</p>'; });
  }
  function click(e) {
    var b = e.target.closest("[data-a]"); if (!b) return;
    var a = b.dataset.a;
    if (a === "out") { key(""); login(); }
    else if (a === "re") load();
    else if (a === "paid") {
      if (b.dataset.sure !== "1") { b.dataset.sure = "1"; b.textContent = "बैंक में पैसे देख लिए? दोबारा दबाएँ"; return; }
      b.disabled = true; b.textContent = "…";
      act("markpaid", { order_id: b.dataset.o }).then(function (r) {
        if (!r || !r.ok) { b.disabled = false; b.textContent = "✗ " + (r && r.error); return; }
        var msg = "नमस्ते " + r.name + " जी, आपका भुगतान मिल गया है 🙏 आपकी रिपोर्ट इस लिंक पर खुलेगी: " + r.url + " — इसे सँभालकर रखें, PDF वहीं से डाउनलोड होगी।";
        var c = b.closest(".c"); c.innerHTML = '<p class="ok">✓ पक्का — रिपोर्ट खुल गई।</p><a class="btn" style="display:inline-flex;align-items:center;text-decoration:none;background:#177a41;border-color:#177a41" target="_blank" rel="noopener" href="https://wa.me/' + esc(r.wa) + "?text=" + encodeURIComponent(msg) + '">WhatsApp पर लिंक भेजें</a>';
      }).catch(function () { b.disabled = false; b.textContent = "✗ इंटरनेट"; });
    } else if (a === "open") { openChat(b.dataset.n);
    } else if (a === "back") { loadChats();
    } else if (a === "bot") { var on = b.dataset.on === "1"; call("wbot", { number: b.dataset.n, on: on }).then(function () { openChat(b.dataset.n); });
    } else if (a === "bc") {
      if (b.dataset.sure !== "1") { b.dataset.sure = "1"; b.textContent = "पक्का? दोबारा दबाएँ"; return; }
      b.disabled = true; call("bcancel", { id: b.dataset.id }).then(function (r) { b.textContent = r && r.ok ? "✓ रद्द" : "✗ " + (r && r.error); setTimeout(loadBk, 1500); });
    }
  }
  main();
})();
