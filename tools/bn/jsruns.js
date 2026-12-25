// Hindi text runs a script writes into the page, ${...} shown as {} : node tools/bn/jsruns.js file.js[:from-to] ...  (runs that rt.json already has are left out)
const fs = require("fs"), path = require("path"); let acorn; try { acorn = require("acorn"); } catch (e) { acorn = require("/opt/node-tools/node_modules/acorn"); }
const root = path.join(__dirname, "..", ".."), rt = path.join(__dirname, "rt.json"), T = fs.existsSync(rt) ? JSON.parse(fs.readFileSync(rt, "utf8")) : {}, S = JSON.parse(fs.readFileSync(path.join(__dirname, "dict.json"), "utf8"));
const seen = new Set(), DEV = /[ऀ-ॿ]/;
for (const a of process.argv.slice(2)) {
  const [f, r] = a.split(":"), code = fs.readFileSync(path.join(root, f), "utf8"), L = r ? r.split("-").map(Number) : null;
  const ast = acorn.parse(code, { ecmaVersion: "latest", sourceType: "script", locations: true });
  const put = (s) => s.split(/<[^>]*>|<[^>]*$|^[^<]*(?==?"?>)|\\n|\n/).forEach((x) => { x = x.replace(/^[^<>]*">/, "").replace(/\s+/g, " ").trim(); if (DEV.test(x) && !(x in T) && !(x in S)) seen.add(x); });
  (function walk(n) {
    if (!n || typeof n.type !== "string") return; const inr = !L || (n.loc.start.line >= L[0] && n.loc.end.line <= L[1]);
    if (n.type === "Literal" && typeof n.value === "string" && inr) { if (DEV.test(n.value)) put(n.value); }
    else if (n.type === "TemplateLiteral" && inr) { put(n.quasis.map((q) => q.value.cooked).join("{}")); }
    for (const k in n) { const v = n[k]; if (Array.isArray(v)) v.forEach(walk); else if (v && typeof v.type === "string") walk(v); }
  })(ast);
}
let i = 0; for (const s of seen) console.log(++i + "\t" + s);
