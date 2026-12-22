// Names are matched by their Devanagari letters (from jt-calc.js); jt-calc-en.js holds the roman ones, which are only shown.
const fs = require("fs"), path = require("path"), calc = fs.readFileSync(path.join(__dirname, "../../../jt-calc.js"), "utf8"), PH = calc.match(/const PADA = (\[\[.*?\]\]);/s)[1];
module.exports = { replace: [
  [/letter = C\.PADA\[m\.nak - 1\]\[m\.pada - 1\], own = ak\(letter\), nk = C\.PADA\[m\.nak - 1\]\.map\(ak\)/, "letter = C.PADA[m.nak - 1][m.pada - 1], hl = PH[m.nak - 1][m.pada - 1], own = ak(hl), nk = PH[m.nak - 1].map(ak)"],
  [/return \{ ch, m, lag, letter,/, "return { ch, m, lag, letter, hl,"], [/\n  function ak\(s\)/, "\n  const PH = " + PH + ";\n  function ak(s)"],
  [/<b style="font-size:17px">\$\{esc\(x\.h\)\}<\/b> <span class="sm">\$\{x\.e\}<\/span>/, '<b style="font-size:17px">${x.e}</b> <span class="sm">${esc(x.h)}</span>'],
  [/<b>\$\{esc\(p\[i\]\.h\)\}<\/b> <span class="sm">\$\{p\[i\]\.e\}<\/span>/, '<b>${p[i].e}</b> <span class="sm">${esc(p[i].h)}</span>'], [/<b>\$\{esc\(n\.h\)\}<\/b> \(\$\{n\.e\}\)/, '<b>${n.e}</b> (${esc(n.h)})']] };
