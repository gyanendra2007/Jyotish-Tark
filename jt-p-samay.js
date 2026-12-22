/* Jyotish Tark — birth time correction (₹1,101): the astrologer works it out himself from life events; this form collects them,
   opens the UPI box and prepares the WhatsApp message. */
(function () {
  "use strict";
  const S = window.JTStore, { C, $, esc } = S, host = $("#ps"); if (!host) return;
  const EV = ["विवाह", "संतान का जन्म", "पहली नौकरी", "पदोन्नति या बड़ा बदलाव", "व्यापार की शुरुआत", "घर ख़रीदा या बनाया", "वाहन ख़रीदा", "विदेश यात्रा या स्थानांतरण", "पढ़ाई पूरी हुई", "बड़ी बीमारी या दुर्घटना", "और कोई बड़ी घटना"], N = 6;
  host.className = "jc pst";
  host.innerHTML = `<div class="jc-card"><h2>विवरण भरें</h2><form id="smF" novalidate><div class="jc-f"><label>नाम *<input id="smName" type="text" autocomplete="name"></label><label>जन्मतिथि *<input id="smDob" type="date"></label><label>अंदाज़न जन्म समय *<input id="sm1T" type="time"></label><label>समय में कितना फ़र्क़ हो सकता है *<select id="smR"><option value="15">15 मिनट तक</option><option value="30" selected>30 मिनट तक</option><option value="60">1 घंटे तक</option><option value="120">2 घंटे तक</option></select></label><label class="jc-full">जन्म स्थान *<input id="smPlace" type="text" placeholder="शहर के 2-3 अक्षर, जैसे Luc" autocomplete="off" role="combobox" aria-expanded="false" aria-controls="smPlaceList"><ul class="jc-pl" id="smPlaceList" role="listbox" hidden></ul></label></div>
    <fieldset style="margin-top:14px"><legend>जीवन की घटनाएँ — कम से कम 4</legend><p class="jc-note" style="margin-top:0">जितनी ज़्यादा घटनाएँ और जितनी सही तारीख़ें, अनुमान उतना बेहतर। दिन याद न हो तो महीने की 15 तारीख़ डालें।</p>${[...Array(N)].map((_, i) => `<div class="jc-f" style="margin-bottom:10px"><label>घटना ${i + 1}<select id="se${i}T"><option value="">— चुनें —</option>${EV.map((e) => `<option>${e}</option>`).join("")}</select></label><label>तारीख़<input id="se${i}D" type="date"></label></div>`).join("")}<label style="display:block;font-weight:600">और कुछ बताना हो (वैकल्पिक)<textarea id="smMsg" maxlength="400" placeholder="जैसे: माँ बताती हैं कि जन्म सूर्योदय से ठीक पहले हुआ था"></textarea></label></fieldset>
    <p class="jc-err" id="smErr" hidden></p><div class="pst-row"><button class="jc-btn" type="submit">₹1,101 — जन्म समय सुधार बुक करें</button><a class="jc-btn l" target="_blank" rel="noopener" href="${S.wa("नमस्ते, मुझे जन्म समय सुधार के बारे में पूछना है।")}">पहले पूछें (WhatsApp)</a></div></form></div>`;
  C.placeSearch($("#smPlace"), $("#smPlaceList"));
  $("#smF").addEventListener("submit", (e) => {
    e.preventDefault(); const v = (i) => $(i).value.trim(), miss = [], ev = [];
    if (v("#smName").length < 2) miss.push("नाम"); if (!v("#smDob")) miss.push("जन्मतिथि"); if (!v("#sm1T")) miss.push("अंदाज़न समय"); if (!v("#smPlace")) miss.push("जन्म स्थान");
    for (let i = 0; i < N; i++) if (v(`#se${i}T`) && v(`#se${i}D`)) ev.push(`${ev.length + 1}. ${v(`#se${i}T`)} — ${v(`#se${i}D`).split("-").reverse().join("-")}`);
    if (ev.length < 4) miss.push(`कम से कम 4 घटनाएँ तारीख़ के साथ (अभी ${ev.length})`);
    if (S.err($("#smErr"), miss)) return;
    S.ga("samay_pay_click");
    const msg = `नमस्ते, मैंने जन्म समय सुधार के लिए ₹1101 UPI से भेजे हैं (स्क्रीनशॉट साथ में)।\nनाम: ${v("#smName")}\nजन्मतिथि: ${v("#smDob").split("-").reverse().join("-")}\nअंदाज़न समय: ${v("#sm1T")} (± ${v("#smR")} मिनट)\nजन्म स्थान: ${v("#smPlace")}\nघटनाएँ:\n${ev.join("\n")}${v("#smMsg") ? "\nऔर: " + v("#smMsg") : ""}`;
    if (window.JTUPIBox) window.JTUPIBox({ amount: 1101, title: "जन्म समय सुधार", msg, note: "JT Samay", svc: "samay", name: v("#smName") }); else location.href = S.wa(msg);
  });
})();
