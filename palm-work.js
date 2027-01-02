/* Jyotish Tark — the heavy part of the palm photo runs here, in a background thread, so that the page never stops answering:
   the joints of the hand (MediaPipe Hands), the main lines (palm-lines.js), the small signs (palm-marks.js) and the joining of several photos of one hand (palm-fuse.js). Called by jt-palm-shots.js. */
importScripts("palm-lines.js?v=12", "palm-marks.js?v=6", "palm-fuse.js?v=1");
// the network that names the lines (330 KB): without it the lines are found the old way
try { importScripts("palm-net.js?v=1"); } catch (e) { /* */ }
// hands.js was written for a page. Its own way for a background thread does not load the model, so it is given what it looks for on a page:
// a script tag that loads with importScripts, a canvas that is not on any page, and listeners that never fire
self.window = self;
self.document = (function () {
  var none = function () { return null; }, el = function (t) {
    if (t === "canvas") { var c = new OffscreenCanvas(300, 150); c.style = {}; c.setAttribute = none; return c; }
    var L = {}; return { style: {}, dataset: {}, setAttribute: function (k, v) { this[k] = v; }, addEventListener: function (k, f) { L[k] = f; }, run: function () { var q = this, ok = true; try { importScripts(q.src); } catch (e) { ok = false; } setTimeout(function () { var k = ok ? "load" : "error", f = q["on" + k] || L[k]; if (f) f({ type: k }); }, 0); } };
  }, box = { appendChild: function (s) { if (s.run) s.run(); return s; }, removeChild: none, addEventListener: none };
  return { createElement: el, head: box, body: box, documentElement: box, addEventListener: none, removeEventListener: none, querySelector: none, getElementById: none, title: "" };
})();
var NOGL = (function () { try { var c = new OffscreenCanvas(2, 2); return !(c.getContext("webgl2") || c.getContext("webgl")); } catch (e) { return true; } })();
var JOB = {
  // while the visitor chooses the photo, the hand finder is already being fetched
  warm: function (m) { if (NOGL) throw new Error("nogl"); return JTLines.warm(m.base).then(function () { return 1; }); },
  joints: function (m) { if (NOGL) throw new Error("nogl"); return JTLines.ask(m.pic, m.base); },
  // one more photo of a hand that is already laid in the frame; then all of them together
  add: function (m) { return JTFuse.add(m.key, m.slot, m); },
  drop: function (m) { return JTFuse.drop(m.key, m.slot); },
  join: function (m) { return JTFuse.join(m.key, m); },
  read: function (m) {
    if (m.key) JTFuse.hold(m.key, m.c);
    var r = JTLines.lines(m.a, m.b), main = {}; ["heart", "head", "life", "fate", "sun"].forEach(function (k) { var z = r[k]; main[k] = z.on ? z.pts : null; });
    var f = JTMarks.all(m, main, function (k) { self.postMessage({ id: m.id, step: k }); }); return { lines: r, main: main, found: f, dp: f.dp };
  },
  edge: function (m) { return { found: m.e ? JTMarks.side(m) : JTMarks.marriage(JTMarks.segments(m.c, {}, 0.035)) }; }
};
self.onmessage = function (e) {
  var m = e.data, no = function (x) { self.postMessage({ id: m.id, err: String(x && x.message || x) }); };
  try { Promise.resolve(JOB[m.job](m)).then(function (r) { self.postMessage({ id: m.id, ok: r }, r && r.lines ? [].concat.apply([], r.lines.H).map(function (a) { return a.buffer; }) : []); }).catch(no); } catch (x) { no(x); }
};
