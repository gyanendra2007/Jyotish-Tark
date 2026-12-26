// Runs only when no file has exactly the address asked for (files themselves are served without it, free of charge).
// It keeps every address working the way it did on GitHub Pages: "/", "/en/", "/en" and "/rashifal" without .html.
const page = async (env, url, path) => {
  const r = await env.ASSETS.fetch(new Request(new URL(path, url)));
  return r.status === 200 ? new Response(r.body, { status: 200, headers: r.headers }) : null;
};
const MISSING = `<!doctype html><html lang="hi"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>पेज नहीं मिला | Jyotish Tark</title>
<body style="font:18px/1.7 system-ui,sans-serif;max-width:34rem;margin:14vh auto;padding:0 20px;text-align:center"><h1 style="font-size:1.6rem">यह पेज नहीं मिला</h1><p>हो सकता है लिंक बदल गया हो या लिखने में कोई अक्षर छूट गया हो।</p><p><a href="/">होम पेज</a> · <a href="/kundali-form.html">मुफ़्त कुंडली</a> · <a href="/panchang.html">पंचांग</a> · <a href="/en/">English</a></p>`;
export default {
  async fetch(request, env) {
    if (request.method !== 'GET' && request.method !== 'HEAD') return new Response('Method not allowed', { status: 405 });
    const url = new URL(request.url), p = url.pathname;
    if (url.hostname.startsWith('www.')) { url.hostname = url.hostname.slice(4); return Response.redirect(url.href, 301); }
    const range = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get('Range') || '');
    if (/^\/(audio|video)\//.test(p)) {   // iPhones play sound and video only when the server can send a part of the file
      const a = await env.ASSETS.fetch(new Request(url));
      if (a.status === 200) {
        const h = new Headers(a.headers); h.set('Accept-Ranges', 'bytes');
        if (!range || (!range[1] && !range[2])) return new Response(a.body, { headers: h });
        const b = await a.arrayBuffer(), n = b.byteLength;
        const from = range[1] ? +range[1] : Math.max(0, n - +range[2]), to = range[1] && range[2] ? Math.min(+range[2], n - 1) : n - 1;
        if (from > to) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${n}` } });
        h.set('Content-Range', `bytes ${from}-${to}/${n}`); h.delete('Content-Length');
        return new Response(request.method === 'HEAD' ? null : b.slice(from, to + 1), { status: 206, headers: h });
      }
    }
    let r;
    if (p.endsWith('/')) r = await page(env, url, p + 'index.html');
    else if (!/\.[a-z0-9]+$/i.test(p)) {
      r = await page(env, url, p + '.html');
      if (!r && await page(env, url, p + '/index.html')) return new Response(null, { status: 301, headers: { Location: p + '/' + url.search } });
    }
    return r || new Response(MISSING, { status: 404, headers: { 'content-type': 'text/html; charset=utf-8' } });
  }
};
