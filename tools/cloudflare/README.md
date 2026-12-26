# Cloudflare hosting

GitHub keeps the code; Cloudflare Workers (static assets) serves the site. Every push to `main` is published by Workers Builds.

- `wrangler.jsonc`: settings. `html_handling: none` keeps every `.html` address as it is, with no redirects.
- `tools/cloudflare/worker.js`: runs only when no file has the exact address: `/`, `/en/`, `/rashifal` without `.html`, www, and the "not found" page.
- `.assetsignore`: what is not published (tools, settings). `_headers`: how long browsers keep images, fonts, audio and PDFs.

Local test: `npx wrangler dev`.

## The switch
1. Cloudflare dashboard: Workers & Pages, Create, import the repository `Jyotish-Tark`; build command empty, deploy command `npx wrangler deploy`.
2. Test the `workers.dev` address: links, kundali PDF, chat, payment window, audio.
3. Add the domain `jyotishtark.in` to Cloudflare, compare all DNS records with the old ones, then change the nameservers at the registrar.
4. The worker already has a route for `jyotishtark.in/*` (`wrangler.jsonc`). When SSL/TLS, Edge Certificates shows an active certificate, set the four A records and the `www` CNAME to Proxied, SSL mode Full.
5. Before GitHub Pages is turned off: Rules, Redirect Rules, template "Redirect from WWW to root" (until then GitHub itself sends www on).
6. Then in `.github/workflows/rashifal.yml` remove the "Publish" step (it starts a GitHub Pages build) and turn GitHub Pages off after a week without trouble.

Going back: set the same records back to "DNS only"; keep the `CNAME` file until then.
