/* Jyotish Tark — dark theme ("temple at night": deep maroon-brown, ivory text, lamp gold).
   Loaded only when the visitor's device (or their own choice) is dark; the light theme never runs this file.
   The site's colours live in many style sheets, <style> blocks, inline styles and scripts, so nothing is written twice:
   this script reads the loaded styles and adds a dark copy of every colour rule, scoped to html.jtd and to the screen
   (printing and PDFs stay light; report viewers are separate documents and stay light too).
   Add data-nodark to an element whose own colours must not change (QR codes). */
(function () {
  "use strict";
  if (window.JTDark) return;
  var VER = "7", H = document.documentElement;
  // ---------- colours ----------
  var NAMES = { white: [255, 255, 255], black: [0, 0, 0], gold: [255, 215, 0], orange: [255, 165, 0], red: [255, 0, 0], green: [0, 128, 0], gray: [128, 128, 128], grey: [128, 128, 128], ivory: [255, 255, 240] };
  var BG = { "251,246,236": "#171011", "243,233,214": "#1F1517", "255,255,255": "#251A1B", "122,31,31": "#8C2A2A", "90,20,20": "#6A1D1D", "43,24,16": "#100B0B" };
  var TX = { "43,24,16": "#F5EADB", "74,54,40": "#DDCDBB", "107,84,68": "#BBA896", "122,31,31": "#F2BC8A", "90,20,20": "#F5C99E", "194,65,12": "#FF9E66", "184,137,43": "#DDB04F" };
  function hsl(r, g, b) { r /= 255; g /= 255; b /= 255; var x = Math.max(r, g, b), n = Math.min(r, g, b), l = (x + n) / 2, d = x - n, h = 0, s = 0; if (d) { s = d / (1 - Math.abs(2 * l - 1)); h = x === r ? ((g - b) / d + 6) % 6 : x === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; } return [h, s, l]; }
  function out(h, s, l) { return "hsl(" + Math.round(h) + " " + Math.round(s * 100) + "% " + Math.round(l * 1000) / 10 + "%"; }
  function fin(v, a) { if (v.charAt(0) === "#") { if (a == null) return v; var n = parseInt(v.slice(1), 16); return "rgb(" + (n >> 16) + " " + ((n >> 8) & 255) + " " + (n & 255) + " / " + a + ")"; } return v + (a == null ? ")" : " / " + a + ")"); }
  // kind: b = background, t = text, l = line. a = alpha as written (may be a var())
  function map(kind, r, g, b, a) {
    var k = r + "," + g + "," + b, c = hsl(r, g, b), h = c[0], s = c[1], l = c[2], al = a == null ? 1 : parseFloat(a), same = "rgb(" + r + " " + g + " " + b + (a == null ? "" : " / " + a) + ")";
    if (al === 0) return same;
    if (kind === "b") {
      if (al < 0.5) return same;
      if (BG[k]) return fin(BG[k], a);
      if (l < 0.43) return same;
      var t = (l - 0.43) / 0.57; if (s < 0.1 || l > 0.985) { h = 5; s = 0.2; }
      if (h > 22 && h < 62) h = l > 0.85 ? 12 : h - 14;   // cream and gold go to warm brown and amber, not to olive
      return fin(out(h, l > 0.85 ? Math.min(0.3, s * 0.3) : Math.min(0.7, s * 0.8), 0.29 - 0.15 * t), a);
    }
    if (kind === "t") {
      if (TX[k]) return fin(TX[k], a);
      if (l > 0.66) return same;
      if (s < 0.1) { h = 30; s = 0.15; }
      else if ((h < 18 || h > 335) && l < 0.3) { h = 29; s = 0.8; l = 0.3; }   // maroon headings become lamp gold, not pink
      return fin(out(h, Math.min(0.85, s), 0.9 - 0.22 * (l / 0.66)), a);
    }
    if (l > 0.55) return fin(out(s < 0.1 ? 15 : h, Math.min(0.32, s * 0.4), 0.22 + (1 - l) * 0.55), a);
    if (l < 0.4) return fin(out(h, Math.min(0.55, s), al < 0.5 ? 0.6 : 0.5), a);
    return same;
  }
  var RX = /#[0-9a-f]{3,8}\b|rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)\s*(?:[,\/]\s*((?:var\([^()]*(?:\([^()]*\))?[^()]*\)|[^()])+))?\)|\b(?:white|black|gold|orange|red|green|gr[ae]y|ivory)\b(?![-(])|var\(\s*(--[\w-]+)/gi;
  function conv(v, kind) {
    return v.replace(RX, function (m, r, g, b, a, vr, at) {
      if (vr) return "var(" + vr + "--jd" + kind + ",var(" + vr;   // closed again below
      if (r !== undefined) return map(kind, Math.round(r), Math.round(g), Math.round(b), a === undefined ? null : a.trim());
      if (m.charAt(0) === "#") {
        var x = m.slice(1), al = null; if (x.length === 3 || x.length === 4) x = x.replace(/./g, "$&$&"); if (x.length === 8) { al = Math.round(parseInt(x.slice(6), 16) / 2.55) / 100; x = x.slice(0, 6); } if (x.length !== 6) return m;
        var n = parseInt(x, 16); return map(kind, n >> 16, (n >> 8) & 255, n & 255, al);
      }
      var before = v.charAt(at - 1); if (before === "-" || before === '"' || before === "'") return m;
      var q = NAMES[m.toLowerCase()]; return map(kind, q[0], q[1], q[2], null);
    });
  }
  // var(--x[, fallback]) became var(--x--jdb,var(--x[, fallback]) — one bracket short; add it at the end of each var()
  function close(s) {
    var o = "", st = [], i = 0;
    while (i < s.length) {
      var m = /^var\(--[\w-]+--jd[btl],var\(/.exec(s.slice(i, i + 160));
      if (m) { o += m[0]; i += m[0].length; st.push(2); continue; }
      var c = s.charAt(i++); o += c;
      if (c === "(") st.push(1); else if (c === ")") { if (st.pop() === 2) o += ")"; }
    }
    return o;
  }
  function cv(v, kind) { return close(conv(v, kind)); }
  function split(s, ch) { var r = [], d = 0, q = "", p = 0; for (var i = 0; i < s.length; i++) { var c = s.charAt(i); if (q) { if (c === q) q = ""; } else if (c === '"' || c === "'") q = c; else if (c === "(" || c === "[") d++; else if (c === ")" || c === "]") d--; else if (c === ch && !d) { r.push(s.slice(p, i)); p = i + 1; } } r.push(s.slice(p)); return r; }
  var COL = /#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(|var\(|\b(white|black|gold|orange|red|green|gr[ae]y|ivory|transparent|currentcolor|inherit|initial|none)\b/i;
  function decls(css, force) {
    if (!css) return "";
    var o = "", clip = /background-clip:\s*text/i.test(css);
    split(css, ";").forEach(function (d) {
      var i = d.indexOf(":"); if (i < 1) return;
      var p = d.slice(0, i).trim(), v = d.slice(i + 1).trim(), im = ""; if (!v) return;
      if (/!important$/i.test(v)) { im = "!important"; v = v.replace(/\s*!important$/i, ""); }
      if (force) im = "!important";
      if (p.slice(0, 2) === "--") { if (/#[0-9a-f]{3,8}\b|rgba?\(|var\(|^(white|black|gold|orange|red|green)$/i.test(v) && !/url\(/.test(v)) ["b", "t", "l"].forEach(function (k) { o += p + "--jd" + k + ":" + cv(v, k) + ";"; }); return; }
      p = p.toLowerCase();
      if (/^background(-|$)/.test(p)) { if (/url\((?!["']?data:)/.test(v)) return; o += p + ":" + (/^background(-color|-image)?$/.test(p) ? cv(v, clip ? "t" : "b") : v) + im + ";"; return; }
      if (p === "color" || p === "-webkit-text-fill-color" || p === "text-decoration-color" || p === "caret-color") { o += p + ":" + cv(v, "t") + im + ";"; return; }
      if (p === "fill" || p === "stroke") { o += p + ":" + (/^(none|inherit|currentcolor|url)/i.test(v) ? v : cv(v, "t")) + im + ";"; return; }
      var m = /^(border(?:-(?:top|right|bottom|left|inline|block)(?:-(?:start|end))?)?|outline|column-rule)(-color)?$/.exec(p);
      if (m && COL.test(v)) {
        if (m[2]) { o += p + ":" + cv(v, "l") + im + ";"; return; }
        var c = split(v.replace(/\)\s*(?=\S)/g, ") "), " ").filter(function (x) { return /^(#|rgb|hsl|var\(|white$|black$|gold$|orange$|red$|green$|gr[ae]y$|transparent$|currentcolor$)/i.test(x); }).pop();
        if (c) o += m[1] + "-color:" + cv(c, "l") + im + ";";
      }
    });
    return o;
  }
  function sel(t) { return split(t, ",").map(function (s) { s = s.trim(); if (/^html(?![\w-])/i.test(s)) return "html.jtd" + s.slice(4); if (/^:root/.test(s)) return "html.jtd" + s; return "html.jtd " + s; }).join(","); }
  var ASIS = /\.jtx-(orb|dot|fab|head|hb)\b|\.jh-ask \.o\b/;   // the Jyotish Expert button and its bar are dark and gold already
  function asis(css) { return split(css, ";").filter(function (d) { return /^\s*(background|color|border|box-shadow)/.test(d); }).join(";"); }
  function rules(list) {
    var o = "";
    for (var i = 0; i < list.length; i++) {
      var r = list[i];
      if (r.selectorText !== undefined && r.style) { if (r.selectorText.indexOf(".jtd") >= 0) continue; var d = ASIS.test(r.selectorText) ? asis(r.style.cssText) : decls(r.style.cssText); if (d) o += sel(r.selectorText) + "{" + d + "}"; }
      else if (r.media && r.cssRules) { var mt = r.media.mediaText; if (/print|prefers-color-scheme/.test(mt)) continue; var x = rules(r.cssRules); if (x) o += "@media " + mt + "{" + x + "}"; }
      else if (r.conditionText && r.cssRules) { var y = rules(r.cssRules); if (y) o += "@supports " + r.conditionText + "{" + y + "}"; }
    }
    return o;
  }
  // ---------- style sheets ----------
  var done = new WeakSet();
  function add(css) { if (!css) return; var s = document.createElement("style"); s.setAttribute("data-jd", ""); done.add(s); s.textContent = "@media screen{" + css + "}"; document.head.appendChild(s); }
  function cached(href, make) {
    var u = href.replace(/^https?:\/\/[^\/]+/, ""), k = "jtd:" + u.split("?")[0], id = VER + "|" + u + "|"; var c = null;
    try { c = localStorage.getItem(k); } catch (e) { /* */ }
    if (c && c.indexOf(id) === 0) return c.slice(id.length);
    var t = make(); try { if (/\?v=/.test(u) && t.length < 3e5) localStorage.setItem(k, id + t); } catch (e) { /* storage full or off */ }
    return t;
  }
  function sheet(n) {
    if (done.has(n) || !n.sheet) return;
    if (n.tagName === "LINK") { if (!n.href || new URL(n.href).origin !== location.origin) { done.add(n); return; } }
    var L; try { L = n.sheet.cssRules; } catch (e) { return; }
    done.add(n); if (/print/.test(n.media || "")) return;
    add(n.tagName === "LINK" ? cached(n.href, function () { return rules(L); }) : rules(L));
  }
  function sheets(root) { (root.querySelectorAll ? root.querySelectorAll("style,link[rel=stylesheet]") : []).forEach(watch); }
  function watch(n) { if (done.has(n)) return; if (n.sheet) sheet(n); if (n.tagName === "LINK" && !done.has(n)) n.addEventListener("load", function () { sheet(n); }); }
  // ---------- inline styles and SVG attributes: one rule per different value ----------
  var seen = {}, num = 0, live = null, KEEP = "[data-nodark],[data-nodark] *";
  function rule(css) { if (!live) { live = document.createElement("style"); live.setAttribute("data-jd", "live"); done.add(live); live.textContent = "@media screen{}"; document.head.appendChild(live); } try { var g = live.sheet.cssRules[0]; g.insertRule(css, g.cssRules.length); } catch (e) { /* */ } }
  function inline(e) {
    var st = e.getAttribute("style") || "", fl = e.getAttribute("fill") || "", sk = e.getAttribute("stroke") || "", key = "", d = "";
    // a small empty round element with its own colour is a colour sample (lucky colour): it keeps that colour
    if (st && /#[0-9a-f]{3}|rgb|var\(|white|black|--|gold/i.test(st)) { key = st; }
    if ((fl || sk) && e.namespaceURI === "http://www.w3.org/2000/svg") key += "|" + fl + "|" + sk + "|" + e.tagName;
    if (!key || e.matches(KEEP) || (st && !e.firstChild && /(^|[\s-])(rounded-full|dot|swatch|lucky-color)([\s-]|$)|50%/.test(e.className + " " + st))) { if (e.hasAttribute("data-jdi")) e.removeAttribute("data-jdi"); return; }
    if (seen[key] === undefined) {
      if (st) d = decls(st, true);
      if (/^(#|rgb|white|black)/i.test(fl)) d += "fill:" + cv(fl, /^(rect|polygon)$/i.test(e.tagName) ? "b" : "t") + ";";
      if (/^(#|rgb|white|black)/i.test(sk)) d += "stroke:" + cv(sk, "l") + ";";
      seen[key] = d ? String(++num) : "";
      if (d) rule('html.jtd [data-jdi="' + num + '"]{' + d + "}");
    }
    if (seen[key]) { if (e.getAttribute("data-jdi") !== seen[key]) e.setAttribute("data-jdi", seen[key]); } else if (e.hasAttribute("data-jdi")) e.removeAttribute("data-jdi");
  }
  var Q = "[style],svg [fill],svg [stroke],svg[fill],svg[stroke]";
  function tree(n) { if (n.nodeType !== 1) return; if (n.tagName === "STYLE" || n.tagName === "LINK") { watch(n); return; } if (n.matches(Q)) inline(n); if (n.firstElementChild) { sheets(n); n.querySelectorAll(Q).forEach(inline); } }
  // the site's own finishing touches
  add("html.jtd{color-scheme:dark;background:#171011}html.jtd body{background-color:#171011!important}" +
    "html.jtd img:not([data-nodark]){filter:brightness(.9)}html.jtd ::selection{background:#7A4A1E;color:#FFF3DF}html.jtd :is(input,select,textarea)::placeholder{color:#9C8B7C}" +
    "html.jtd [data-nodark]{color-scheme:light}html.jtd svg[data-nodark]{background:#fff;outline:10px solid #fff}");
  function run() { sheets(document); if (document.body) tree(document.body); }
  run();
  new MutationObserver(function (L) {
    if (!H.classList.contains("jtd")) return;
    L.forEach(function (m) {
      if (m.type === "attributes") { inline(m.target); return; }
      if (m.target.tagName === "STYLE" && !m.target.hasAttribute("data-jd")) { done.delete(m.target); watch(m.target); return; }
      m.addedNodes.forEach(tree);
    });
  }).observe(H, { childList: true, subtree: true, attributes: true, attributeFilter: ["style", "fill", "stroke"] });
  window.addEventListener("load", run);
  window.JTDark = { run: run };
})();
