/* Jyotish Tark — ₹499 gift kundali: Sampurna Kundali with a gift cover (occasion, message, from) + Varshphal 2027.
   After payment the report opens on kundali-form.html?jtpaid=gift (sampurna-auto.js). */
(function () {
  "use strict";
  const S = window.JTStore, { C, $, esc } = S, host = $("#ps"); if (!host) return;
  const OCC = ["जन्मदिन की हार्दिक शुभकामनाएँ", "नन्हे मेहमान के आगमन की बधाई", "विवाह की मंगल कामनाएँ", "गृह प्रवेश की शुभकामनाएँ", "नववर्ष 2027 की शुभकामनाएँ", "शुभकामनाओं सहित"];
  host.className = "jc pst";
  host.innerHTML = `<div class="jc-card"><h2>किसे भेंट देनी है?</h2><form id="gfF" novalidate><fieldset><legend>जिन्हें भेंट देनी है, उनका जन्म विवरण</legend><div class="jc-f">${C.fields("gf1", { nameReq: true, ac: false })}<label>लिंग *<select id="gf1Sex"><option value="male">पुरुष</option><option value="female">महिला</option></select></label><label>वैवाहिक स्थिति<select id="gf1Mar"><option value="single">अविवाहित</option><option value="married">विवाहित</option></select></label></div></fieldset>
    <fieldset><legend>भेंट का पन्ना</legend><div class="jc-f"><label>अवसर<select id="gfOcc">${OCC.map((o) => `<option>${o}</option>`).join("")}</select></label><label>आपका नाम (भेंट देने वाले) *<input id="gfFrom" type="text" maxlength="60" placeholder="जैसे चाचा-चाची, लखनऊ"></label><label class="jc-full">छोटा संदेश (वैकल्पिक)<textarea id="gfMsg" maxlength="220" placeholder="जैसे: ईश्वर आपको लंबी आयु और ख़ुशियाँ दें।"></textarea></label></div></fieldset>
    <p class="jc-err" id="gfErr" hidden></p><div class="pst-row"><button class="jc-btn" type="submit">₹499 — गिफ्ट कुंडली बनाएँ</button></div></form><h3 style="margin-top:18px">भेंट का पन्ना ऐसा दिखेगा</h3><div id="gfPrev" aria-live="polite"></div></div>`;
  C.placeSearch($("#gf1Place"), $("#gf1PlaceList"));
  const prev = () => { const v = (i) => $(i).value.trim(); $("#gfPrev").innerHTML = `<div style="max-width:420px;margin:0 auto;padding:26px 18px;text-align:center;background:#FFFBF2;border:6px double #B8892B;border-radius:6px;color:#4A1010"><div style="font:400 24px 'Tiro Devanagari Hindi',serif;color:#B8892B">॥ श्री गणेशाय नमः ॥</div><div style="margin-top:10px">${esc(v("#gfOcc"))}</div><div style="margin-top:12px;color:#6B5444">यह जन्म कुंडली सप्रेम भेंट</div><div style="font-size:28px;font-weight:800;color:#7A1F1F">${esc(v("#gf1Name") || "नाम")}</div>${v("#gfMsg") ? `<div style="margin:12px 0;padding:10px;border-top:1px solid #C9A227;border-bottom:1px solid #C9A227">${esc(v("#gfMsg"))}</div>` : ""}<div style="margin-top:10px;color:#6B5444">सप्रेम</div><b style="font-size:20px;color:#7A1F1F">${esc(v("#gfFrom") || "आपका नाम")}</b></div>`; };
  ["#gfOcc", "#gf1Name", "#gfMsg", "#gfFrom"].forEach((i) => $(i).addEventListener("input", prev)); prev();
  $("#gfF").addEventListener("submit", (e) => {
    e.preventDefault(); const { o, miss } = C.read("gf1", { name: true, time: true, place: true }), from = $("#gfFrom").value.trim(); if (from.length < 2) miss.push("आपका नाम");
    if (S.err($("#gfErr"), miss)) return;
    const gift = { from: from.slice(0, 60), msg: $("#gfMsg").value.trim().slice(0, 220), occ: $("#gfOcc").value };
    window.JTCheckout.pay("gift", { name: o.name, dob: o.dob, time: o.time, place: o.place, lat: o.lat, lng: o.lng, gender: $("#gf1Sex").value, marital: $("#gf1Mar").value, lang: "hi", extra: { gift } }, { title: "गिफ्ट कुंडली", lang: "hi", waNote: `भेंट: ${gift.occ}\nदेने वाले: ${gift.from}\nसंदेश: ${gift.msg}` });
    S.ga("gift_pay_click");
  });
})();
