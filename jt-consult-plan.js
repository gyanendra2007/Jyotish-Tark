/* Consultation page planner (tools/consult/planner.py writes the HTML): pick a topic and a call, see the summary.
   Hindi: the button carries data-jt-bot="plan:<id>" so jt-site.js opens its booking box; the topic goes into the question box.
   English: paid calls open the booking and payment box (JTBook in jt-site.js); the free call opens WhatsApp. */
(function () {
  var R = document.getElementById("plan"); if (!R || !R.classList.contains("cpx")) return;
  var EN = R.getAttribute("data-lang") === "en", go = document.getElementById("cpxGo"), topic = "", plan = R.querySelector(".cpx-p[aria-pressed=true]");
  function money(v) { return v ? "₹" + Number(v).toLocaleString("en-IN") : (EN ? "Free" : "मुफ़्त"); }
  function draw() {
    document.getElementById("cpxT").textContent = topic || "—";
    document.getElementById("cpxP").textContent = plan.getAttribute("data-name");
    document.getElementById("cpxR").textContent = money(+plan.getAttribute("data-price"));
    if (EN) go.textContent = +plan.getAttribute("data-price") ? "Choose a time and pay →" : "Book on WhatsApp →";
    if (!EN) go.setAttribute("data-jt-bot", "plan:" + plan.getAttribute("data-plan"));
  }
  R.addEventListener("click", function (e) {
    var b = e.target.closest(".cpx-o"); if (!b) return;
    var grp = b.parentNode; grp.querySelectorAll(".cpx-o").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
    if (b.hasAttribute("data-topic")) topic = b.querySelector("b").textContent.replace(/^\S+\s/, ""); else plan = b;
    draw();
  });
  go.addEventListener("click", function () {
    try { if (window.gtag) window.gtag("event", "consult_plan", { plan: plan.getAttribute("data-plan"), topic: topic }); } catch (x) { /* */ }
    if (EN) {
      if (window.JTBook && window.JTBook(plan.getAttribute("data-plan"), topic)) return; // paid calls: time + payment on this page
      window.open("https://wa.me/919236491389?text=" + encodeURIComponent("Hello, I would like to book: " + plan.getAttribute("data-name") + " (" + money(+plan.getAttribute("data-price")) + ")" + (topic ? "\nTopic: " + topic : "") + "\nMy name, date, time and place of birth:"), "_blank", "noopener");
      return;
    }
    if (!topic) return; // jt-site.js opens the booking box; nothing to add
    var n = 0; (function fill() { var q = document.querySelector(".jt-bot-form textarea[name=q]"); if (q) { if (!q.value) q.value = topic; return; } if (++n < 30) setTimeout(fill, 100); })();
  });
  // consultation.html#plan-k30 opens with that call already chosen (the price boxes on report pages link here)
  function fromHash() {
    var m = /^#plan-([a-z]+\d*)$/.exec(location.hash), b = m && R.querySelector('.cpx-p[data-plan="' + m[1] + '"]'); if (!b) return;
    R.querySelectorAll(".cpx-p").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); }); plan = b; draw();
    setTimeout(function () { R.scrollIntoView({ block: "start" }); }, 80);
  }
  draw(); fromHash(); window.addEventListener("hashchange", fromHash);
})();
