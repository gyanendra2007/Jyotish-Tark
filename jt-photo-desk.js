/* Jyotish Tark — malik-photo.html: photos kept to improve the software. Opens with the owner link (jt-owner) or the key of wallet-admin.html. Server: phDesk() in Code.gs. */
(function () {
  "use strict";
  var P = window.JTVP, $ = function (s) { return document.querySelector(s); }, app = $("#phApp"), R = [], IM = {};
  var api = function (o) { return P.post(Object.assign({ action: "vpdesk", key: P.ls("jt-wadmin-key") || "" }, o), 60000); };
  function login(m) { app.innerHTML = '<form class="kn-f"><label class="kn-l" for="phK">मालिक की चाबी</label><input id="phK" class="kn-i" type="password" autocomplete="off"><p class="kn-e"' + (m ? "" : " hidden") + ">" + (m || "") + '</p><button class="kn-btn" type="submit">खोलिए</button></form>'; app.firstChild.addEventListener("submit", function (e) { e.preventDefault(); P.ls("jt-wadmin-key", $("#phK").value.trim()); load(); }); }
  function load() {
    app.innerHTML = '<p class="vp-w"><i></i>फ़ोटो लाई जा रही हैं…</p>';
    api({ op: "list" }).then(function (j) {
      if (!j.ok) { if (j.error === "key") { P.ls("jt-wadmin-key", null); return login("चाबी सही नहीं है।"); } app.innerHTML = '<p class="kn-e">अभी नहीं खुला, थोड़ी देर बाद देखिए।</p>'; return; }
      R = j.rows; app.innerHTML = '<p class="rp-lead">' + R.length + " फ़ोटो, जगह " + j.max + " की है।" + (R.length >= j.max ? " <b>जगह भर गई है: सब डाउनलोड करके पुरानी हटाइए, तभी नई सहेजी जाएँगी।</b>" : "") + "</p>" + (R.length ? '<p><button type="button" class="kn-btn" id="phAll">सब डाउनलोड कीजिए</button></p><div class="ph-g">' + R.map(function (r, i) { return '<figure data-i="' + i + '"><button type="button" data-a="see">फ़ोटो देखिए</button><figcaption><b>' + (r.kind === "palm" ? "हाथ" : "नक्शा") + "</b> · " + new Date(r.t).toLocaleDateString("hi-IN") + "<br><small>" + P.esc(r.id) + (r.chose ? " · चुना हुआ साथ है" : "") + '</small><br><button type="button" class="kn-lk" data-a="del">हटाइए</button></figcaption></figure>'; }).join("") + "</div>" : "<p>अभी कोई फ़ोटो नहीं है।</p>");
    });
  }
  function img(id) { return IM[id] ? Promise.resolve(IM[id]) : api({ op: "one", pid: id }).then(function (j) { if (!j.ok) throw new Error(j.error); return (IM[id] = j.img); }); }
  function save(name, url) { var a = document.createElement("a"); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove(); }
  app.addEventListener("click", function (e) {
    var b = e.target.closest("button"), f = b && b.closest("figure"), r = f && R[+f.dataset.i];
    if (b && b.id === "phAll") {   // one file with every photo and its labels, for training and tests
      b.disabled = true; var out = [], n = 0; R.reduce(function (q, x) { return q.then(function () { b.textContent = ++n + " / " + R.length; return img(x.id).then(function (u) { out.push(Object.assign({}, x, { saw: JSON.parse(x.saw || "{}"), chose: x.chose ? JSON.parse(x.chose) : null, img: u })); }, function () { /* deleted meanwhile */ }); }); }, Promise.resolve()).then(function () { save("jyotish-tark-photos.json", URL.createObjectURL(new Blob([JSON.stringify(out)], { type: "application/json" }))); b.disabled = false; b.textContent = "सब डाउनलोड कीजिए"; }); return;
    }
    if (!r) return; b.disabled = true;
    if (b.dataset.a === "see") img(r.id).then(function (u) { var i = new Image(); i.src = u; i.alt = ""; b.replaceWith(i); }, function () { b.disabled = false; b.textContent = "नहीं खुली, फिर दबाइए"; });
    else if (b.dataset.a === "del") { if (!b.dataset.ok) { b.dataset.ok = 1; b.disabled = false; b.textContent = "पक्का? फिर दबाइए"; return; } api({ op: "del", pid: r.id }).then(function (j) { if (j.ok) f.remove(); else { b.disabled = false; b.textContent = "नहीं हटी"; } }); }
  });
  if (P.ls("jt-owner") || P.ls("jt-wadmin-key")) load(); else login("");
})();
