// Translate Devanagari string literals of one inline script (partial: missing ones stay Hindi).
// usage: node tools/en/inline_tr.js DICTNAME IN.js OUT.js   -> prints JSON {missing:[...]} to stdout
const fs = require("fs"), path = require("path");
let acorn; try { acorn = require("acorn"); } catch (e) { acorn = require("/opt/node-tools/node_modules/acorn"); }
const [name, inp, outp] = process.argv.slice(2);
const code = fs.readFileSync(inp, "utf8");
const tp = path.join(__dirname, "sampurna", name + ".json");
const T = fs.existsSync(tp) ? JSON.parse(fs.readFileSync(tp, "utf8")) : {};
const ast = acorn.parse(code, { ecmaVersion: "latest", sourceType: "script" });
const DEV = /[ऀ-ॿ]/, lits = [];
(function walk(n) {
  if (!n || typeof n.type !== "string") return;
  if ((n.type === "Literal" && typeof n.value === "string") || n.type === "TemplateLiteral") {
    const src = code.slice(n.start, n.end);
    if (DEV.test(src)) { lits.push({ s: n.start, e: n.end, src }); return; }
  }
  for (const k in n) { const v = n[k]; if (Array.isArray(v)) v.forEach(walk); else if (v && typeof v.type === "string") walk(v); }
})(ast);
lits.sort((a, b) => b.s - a.s);
const missing = []; let out = code;
for (const L of lits) {
  const tr = T[L.src];
  if (tr == null || tr === "") { missing.push(L.src); continue; }
  const q = L.src[0]; let rep;
  if (q === "`") rep = "`" + tr.replace(/\\n(?= )/g, "\n") + "`";
  else rep = q + tr.replace(/\\/g, "\\\\").replace(new RegExp(q, "g"), "\\" + q).replace(/\n/g, "\\n") + q;
  out = out.slice(0, L.s) + rep + out.slice(L.e);
}
acorn.parse(out, { ecmaVersion: "latest", sourceType: "script" });
fs.writeFileSync(outp, out);
process.stdout.write(JSON.stringify({ missing: missing.reverse() }));
