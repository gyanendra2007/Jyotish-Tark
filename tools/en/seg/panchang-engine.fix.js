module.exports = { replace: [
  [/\/महाशिवरात्रि\//, '/Mahashivratri/'],
  [/' \(' \+ R\(c\.mrEnd\) \+ ' after ' \+ (RASHI\[\(c\.moonRashi \+ 1\) % 12\]\.split\(' '\)\[0\]) \+ '\)'/, "' (' + $1 + ' after ' + R(c.mrEnd) + ')'"],
  [/' \(' \+ R\(c\.([tnyk])End\) \+ ' \), then '/g, "' (till ' + R(c.$1End) + '), then '"]
] };
