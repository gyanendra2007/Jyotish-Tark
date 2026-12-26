/* Jyotish Tark — Birth-sky poster: the real sidereal sky at the moment of birth, as a printable PNG */
(function () {
  "use strict";
  const C = window.JTCalc, { $, esc } = C;
  const G = document.documentElement.lang, EN = G === "en", BN = G === "bn", T3 = (h, e, b) => (EN ? e : BN ? b : h), f = $("#nkForm"), out = $("#nkRes"); if (!f) return;
  const nb = (x) => (BN ? String(x).replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[d]) : String(x));
  const RA = T3("मेष,वृषभ,मिथुन,कर्क,सिंह,कन्या,तुला,वृश्चिक,धनु,मकर,कुंभ,मीन", "Aries,Taurus,Gemini,Cancer,Leo,Virgo,Libra,Scorpio,Sagittarius,Capricorn,Aquarius,Pisces", "মেষ,বৃষ,মিথুন,কর্কট,সিংহ,কন্যা,তুলা,বৃশ্চিক,ধনু,মকর,কুম্ভ,মীন").split(",");
  const NK = EN ? "Ashwini,Bharani,Krittika,Rohini,Mrigashira,Ardra,Punarvasu,Pushya,Ashlesha,Magha,P. Phalguni,U. Phalguni,Hasta,Chitra,Swati,Vishakha,Anuradha,Jyeshtha,Mula,P. Ashadha,U. Ashadha,Shravana,Dhanishtha,Shatabhisha,P. Bhadrapada,U. Bhadrapada,Revati".split(",") : BN ? "অশ্বিনী,ভরণী,কৃত্তিকা,রোহিণী,মৃগশিরা,আর্দ্রা,পুনর্বসু,পুষ্যা,অশ্লেষা,মঘা,পূর্বফাল্গুনী,উত্তরফাল্গুনী,হস্তা,চিত্রা,স্বাতী,বিশাখা,অনুরাধা,জ্যেষ্ঠা,মূলা,পূর্বাষাঢ়া,উত্তরাষাঢ়া,শ্রবণা,ধনিষ্ঠা,শতভিষা,পূর্বভাদ্রপদ,উত্তরভাদ্রপদ,রেবতী".split(",") : C.NAK;
  const MO = T3("जनवरी,फ़रवरी,मार्च,अप्रैल,मई,जून,जुलाई,अगस्त,सितंबर,अक्टूबर,नवंबर,दिसंबर", "January,February,March,April,May,June,July,August,September,October,November,December", "জানুয়ারি,ফেব্রুয়ারি,মার্চ,এপ্রিল,মে,জুন,জুলাই,আগস্ট,সেপ্টেম্বর,অক্টোবর,নভেম্বর,ডিসেম্বর").split(",");
  const FF = BN ? "'Hind Siliguri', Mukta, sans-serif" : "Mukta, " + "sans-serif", FS = BN ? "'Tiro Bangla', 'Hind Siliguri', serif" : "'Tiro Devanagari Hindi', Mukta, " + "serif";
  C.placeSearch($("#nkPlace"), $("#nkPlaceList"));
  const TH = {
    night: { bg1: "#0B1533", bg2: "#1C2A5C", ink: "#F4E7C5", sub: "#C9B98F", line: "rgba(244,231,197,.55)", faint: "rgba(244,231,197,.16)", star: "#FFFFFF", pl: "#FFD27A" },
    maroon: { bg1: "#3B0F0F", bg2: "#7A1F1F", ink: "#FBF0D6", sub: "#E6C98A", line: "rgba(230,201,138,.6)", faint: "rgba(230,201,138,.18)", star: "#FFF4D6", pl: "#FFE08A" },
    ivory: { bg1: "#FBF6EC", bg2: "#F1E6CF", ink: "#3B1A12", sub: "#7A1F1F", line: "rgba(122,31,31,.55)", faint: "rgba(122,31,31,.14)", star: "#B08A4A", pl: "#7A1F1F" }
  };
  const ORDER = ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn", "Rahu", "Ketu"];
  const SYM = {}, PNM = {}; T3("सू,चं,मं,बु,गु,शु,श,रा,के", "Su,Mo,Ma,Me,Ju,Ve,Sa,Ra,Ke", "র,চ,ম,বু,বৃ,শু,শ,রা,কে").split(",").forEach((x, i) => (SYM[ORDER[i]] = x)); T3("सूर्य,चंद्र,मंगल,बुध,गुरु,शुक्र,शनि,राहु,केतु", "Sun,Moon,Mars,Mercury,Jupiter,Venus,Saturn,Rahu,Ketu", "সূর্য,চন্দ্র,মঙ্গল,বুধ,বৃহস্পতি,শুক্র,শনি,রাহু,কেতু").split(",").forEach((x, i) => (PNM[ORDER[i]] = x));
  let last = null;
  const bad = (el, m) => { const e = el.closest(".kn-r").querySelector(".kn-e"); e.textContent = m; e.hidden = !m; if (m) el.setAttribute("aria-invalid", "true"); else el.removeAttribute("aria-invalid"); return m ? el : null; };
  f.addEventListener("submit", (e) => {
    e.preventDefault(); const nm = $("#nkName"), tm = $("#nkTime"), pl = $("#nkPlace");
    const b = [bad(nm, nm.value.trim() ? "" : T3("पोस्टर पर कौन सा नाम लिखें?", "Which name should the poster show?", "পোস্টারে কোন নাম লিখব?")), f.querySelector("[data-dmy]").jt.check(true), bad(tm, tm.value ? "" : T3("जन्म समय भरिए।", "Enter the time of birth.", "জন্মসময় দিন।")), bad(pl, pl.dataset.lat ? "" : T3("शहर सूची में से चुनिए।", "Choose the city from the list.", "তালিকা থেকে শহর বেছে নিন।"))].filter(Boolean)[0];
    if (b) { b.focus(); return; }
    const o = { name: nm.value.trim(), dob: $("#nkDob").value, time: tm.value, place: pl.value.trim(), lat: parseFloat(pl.dataset.lat), lng: parseFloat(pl.dataset.lng) };
    const bt = f.querySelector("[type=submit]"), tx = bt.textContent, fin = () => { bt.disabled = false; bt.textContent = tx; }; bt.disabled = true; bt.textContent = T3("पोस्टर बन रहा है…", "Making the poster…", "পোস্টার তৈরি হচ্ছে…");
    const no = (x) => { if (x) console.error(x); fin(); bad(pl, T3("पोस्टर नहीं बन सका। इंटरनेट देखकर दोबारा दबाइए।", "The poster could not be made. Check the internet and tap again.", "পোস্টার তৈরি হল না। ইন্টারনেট দেখে আবার চাপুন।")); };
    C.ready(async () => {
      try {
        try { await Promise.all([document.fonts.load("700 80px " + FF, "अ আ A"), document.fonts.load("400 80px " + FS, "अ আ A")]); } catch (er) { /* fallback font */ }
        last = { o, c: C.chart(o).c, line: $("#nkLine").value.trim(), th: f.querySelector("[name=th]:checked").value }; render(); fin();
      } catch (er) { no(er); }
    }, () => no());
  });
  [["#nkName", "input"], ["#nkTime", "input"]].forEach(([q, ev]) => $(q).addEventListener(ev, () => bad($(q), "")));

  function rng(seed) { let s = seed >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
  function draw(L) {
    const W = 2400, H = 3000, cv = document.createElement("canvas"); cv.width = W; cv.height = H;
    const x = cv.getContext("2d"), T = TH[L.th] || TH.night, P = L.c.planets;
    const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, T.bg1); g.addColorStop(1, T.bg2); x.fillStyle = g; x.fillRect(0, 0, W, H);
    const r = rng(+(L.o.dob.replace(/-/g, "")) + +(L.o.time.replace(":", "")));
    for (let i = 0; i < 700; i++) { x.globalAlpha = 0.25 + r() * 0.6; x.fillStyle = T.star; x.beginPath(); x.arc(r() * W, r() * H, r() * 2.6 + 0.4, 0, 7); x.fill(); }
    x.globalAlpha = 1;
    x.strokeStyle = T.line; x.lineWidth = 4; x.strokeRect(70, 70, W - 140, H - 140);
    const cx = W / 2, cy = 1240, R1 = 940, R2 = 800, R3 = 700;
    // Asc at left (east), zodiac runs anticlockwise like a sky chart
    const asc = L.c.cusps && L.c.cusps[1] ? L.c.cusps[1].lon : 0;
    const ang = (lon) => Math.PI - ((lon - asc) * Math.PI) / 180;
    x.lineWidth = 3;
    [R1, R2, R3].forEach((rr) => { x.beginPath(); x.arc(cx, cy, rr, 0, 7); x.strokeStyle = T.line; x.stroke(); });
    x.textAlign = "center"; x.textBaseline = "middle";
    for (let i = 0; i < 12; i++) {
      const a = ang(i * 30); x.beginPath(); x.moveTo(cx + R2 * Math.cos(a), cy - R2 * Math.sin(a)); x.lineTo(cx + R1 * Math.cos(a), cy - R1 * Math.sin(a)); x.strokeStyle = T.line; x.stroke();
      const m = ang(i * 30 + 15); x.fillStyle = T.ink; x.font = "600 52px " + FF; x.fillText(RA[i], cx + 870 * Math.cos(m), cy - 870 * Math.sin(m));
    }
    for (let n = 0; n < 27; n++) {
      const a = ang(n * 40 / 3); x.beginPath(); x.moveTo(cx + R3 * Math.cos(a), cy - R3 * Math.sin(a)); x.lineTo(cx + R2 * Math.cos(a), cy - R2 * Math.sin(a)); x.strokeStyle = T.faint; x.stroke();
      const m = ang(n * 40 / 3 + 20 / 3); x.save(); x.translate(cx + 750 * Math.cos(m), cy - 750 * Math.sin(m)); x.rotate(-m + Math.PI / 2 + (Math.sin(m) < 0 ? Math.PI : 0)); x.fillStyle = T.sub; x.font = "400 26px " + FF; x.fillText(NK[n], 0, 0); x.restore();
    }
    // horizon line
    x.setLineDash([14, 14]); x.beginPath(); x.moveTo(cx - R3, cy); x.lineTo(cx + R3, cy); x.strokeStyle = T.faint; x.stroke(); x.setLineDash([]);
    x.fillStyle = T.sub; x.font = "500 30px " + FF; x.fillText(T3("← पूर्व (लग्न)", "← East (lagna)", "← পূর্ব (লগ্ন)"), cx - R3 + 120, cy + 40);
    // planets — spread overlapping ones inward
    const placed = [];
    ORDER.forEach((k) => {
      const p = P[k]; if (!p) return;
      let rr = 600; placed.forEach((q) => { const d = Math.abs(((p.lon - q.lon + 540) % 360) - 180); if (d < 9 && Math.abs(q.rr - rr) < 1) rr -= 120; });
      placed.push({ lon: p.lon, rr });
      const a = ang(p.lon), px = cx + rr * Math.cos(a), py = cy - rr * Math.sin(a);
      x.beginPath(); x.moveTo(cx + R3 * Math.cos(a), cy - R3 * Math.sin(a)); x.lineTo(cx + (rr + 50) * Math.cos(a), cy - (rr + 50) * Math.sin(a)); x.strokeStyle = T.faint; x.stroke();
      const gl = x.createRadialGradient(px, py, 4, px, py, 70); gl.addColorStop(0, T.pl); gl.addColorStop(1, "rgba(0,0,0,0)"); x.fillStyle = gl; x.beginPath(); x.arc(px, py, 70, 0, 7); x.fill();
      x.beginPath(); x.arc(px, py, 44, 0, 7); x.fillStyle = T.bg1; x.fill(); x.lineWidth = 3; x.strokeStyle = T.pl; x.stroke();
      x.fillStyle = T.pl; x.font = "700 40px " + FF; x.fillText(SYM[k], px, py + 2);
    });
    // centre
    x.beginPath(); x.arc(cx, cy, 150, 0, 7); x.fillStyle = T.faint; x.fill();
    x.fillStyle = T.ink; x.font = "400 34px " + FF; x.fillText("ॐ", cx, cy - 40); x.font = "600 34px " + FF; x.fillText(T3("लग्न: ", "Lagna: ", "লগ্ন: ") + RA[Math.floor((((asc % 360) + 360) % 360) / 30)], cx, cy + 20);
    // text block
    x.textBaseline = "alphabetic";
    let y = 2370; x.fillStyle = T.ink; x.font = "700 120px " + FF;
    let nm = L.o.name; while (x.measureText(nm).width > W - 300 && nm.length > 3) nm = nm.slice(0, -1); x.fillText(nm, cx, y);
    y += 90; x.font = "400 52px " + FS; x.fillStyle = T.sub;
    if (L.line) { x.fillText("“" + L.line + "”", cx, y); y += 80; }
    const d = new Date(L.o.dob + "T00:00:00");
    x.font = "500 50px " + FF; x.fillStyle = T.ink; x.fillText(nb(`${d.getDate()} ${MO[d.getMonth()]} ${d.getFullYear()} · ${L.o.time} · `) + L.o.place.split(",")[0], cx, y); y += 74;
    const mi = C.moonInfo(P);
    x.font = "400 40px " + FF; x.fillStyle = T.sub;
    x.fillText(T3(`चंद्र राशि ${RA[mi.sign - 1]} · नक्षत्र ${NK[mi.nak - 1]} (${mi.pada} चरण) · सूर्य ${RA[P.Sun.sign - 1]} में`, `Moon sign ${RA[mi.sign - 1]} · Nakshatra ${NK[mi.nak - 1]} (pada ${mi.pada}) · Sun in ${RA[P.Sun.sign - 1]}`, `চন্দ্ররাশি ${RA[mi.sign - 1]} · নক্ষত্র ${NK[mi.nak - 1]} (${nb(mi.pada)} চরণ) · সূর্য ${RA[P.Sun.sign - 1]} রাশিতে`), cx, y); y += 64;
    x.font = "400 30px " + FF;
    x.fillText(ORDER.map((k) => `${SYM[k]} ${PNM[k]}`).join("   "), cx, y);
    x.font = "600 36px " + FF; x.fillStyle = T.ink; x.fillText("jyotishtark.in", cx, H - 120);
    x.font = "400 26px " + FF; x.fillStyle = T.sub; x.fillText(T3("जन्म के क्षण का वास्तविक आकाश · निरयन गणना", "The real sky at the moment of birth · sidereal calculation", "জন্মের মুহূর্তের আসল আকাশ · নিরয়ণ গণনা"), cx, H - 80);
    return cv;
  }
  function render() {
    const cv = draw(last);
    const url = cv.toDataURL("image/png");
    out.innerHTML = `<h2 tabindex="-1">${T3("आपका पोस्टर तैयार है", "Your poster is ready", "আপনার পোস্টার তৈরি")}</h2><img class="ps-i" src="${url}" width="2400" height="3000" alt="${T3("जन्म के आकाश का पोस्टर", "Poster of the birth sky", "জন্মের আকাশের পোস্টার")}">
      <div class="nk-go"><button class="kn-btn" type="button" id="psDl">${T3("पोस्टर डाउनलोड करें", "Download the poster", "পোস্টার ডাউনলোড করুন")}</button><button class="kn-btn line" type="button" id="psSh">${T3("भेजें", "Share", "পাঠান")}</button><p><button type="button" class="kn-lk" data-edit>${T3("नाम या रंग बदलें", "Change name or colour", "নাম বা রং বদলান")}</button></p></div>
      <p class="kn-n">${T3("8×10 इंच में साफ़ छपता है (2400×3000 px, 300 DPI)।", "Prints sharp at 8×10 inches (2400×3000 px, 300 DPI).", "৮×১০ ইঞ্চিতে পরিষ্কার ছাপা হয় (২৪০০×৩০০০ px, ৩০০ DPI)।")}</p>`;
    const blobOf = () => new Promise((res) => cv.toBlob(res, "image/png"));
    const fn = "janm-aakash-" + (last.o.name || "poster").replace(/[^\w\u0900-\u09FF]+/g, "-").slice(0, 30) + ".png";
    $("#psDl").addEventListener("click", async () => { const b = await blobOf(); const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = fn; document.body.appendChild(a); a.click(); a.remove(); C.track("poster_download", { th: last.th }); });
    $("#psSh").addEventListener("click", async () => {
      const b = await blobOf(), f = new File([b], fn, { type: "image/png" });
      try { if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], title: T3("जन्म के समय का आकाश", "The sky at birth", "জন্মের সময়ের আকাশ"), text: T3("अपना जन्म-आकाश पोस्टर बनाएँ: ", "Make your birth-sky poster: ", "নিজের জন্ম-আকাশ পোস্টার বানান: ") + location.href.split(/[?#]/)[0] }); return; } } catch (er) { if (er && er.name === "AbortError") return; }
      $("#psDl").click();
    });
    out.querySelector("[data-edit]").addEventListener("click", () => { document.body.classList.remove("nk-done"); out.innerHTML = ""; $("#form").scrollIntoView({ block: "start" }); });
    document.body.classList.add("nk-done"); out.scrollIntoView({ block: "start" }); out.querySelector("h2").focus({ preventScroll: true });
    C.track("calc_poster", { th: last.th });
  }
})();
