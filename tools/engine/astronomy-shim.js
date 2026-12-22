// Use the Astronomy library the website already loads (astronomy.min.js, same astronomy-engine project).
const A = typeof window !== "undefined" ? window.Astronomy : globalThis.Astronomy;
export const { GeoVector, Ecliptic, Body, MakeTime, SiderealTime, e_tilt, Equator, Observer, SearchRiseSet, AstroTime, EclipticGeoMoon } = A || {};
export default A;
