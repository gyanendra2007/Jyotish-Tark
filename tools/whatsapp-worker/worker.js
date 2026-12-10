/* ==========================================================================
   Jyotish Tark — WhatsApp AI bot (Cloudflare Worker, free plan)
   Meta (WhatsApp Cloud API) → this worker → our Apps Script (same AI as the website) → reply.
   Secrets (Worker → Settings → Variables and Secrets, type "Secret"):
     WA_TOKEN        permanent access token of the Meta system user
     WA_PHONE_ID     phone number ID (WhatsApp → API setup)
     WA_APP_SECRET   Meta app secret (App settings → Basic) — checks that messages really come from Meta
     WA_VERIFY       any word you choose; the same word goes into Meta's webhook "Verify token"
     APPS_SCRIPT_KEY the same word as the Script property WA_SHARED in Apps Script
   Plain variables: APPS_SCRIPT_URL (the /exec address), GRAPH_VERSION (optional, default v23.0)
   ========================================================================== */
export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url);
    // 1) Meta checks the webhook once: echo hub.challenge as plain text
    if (req.method === "GET") {
      if (url.searchParams.get("hub.mode") === "subscribe" && url.searchParams.get("hub.verify_token") === env.WA_VERIFY)
        return new Response(url.searchParams.get("hub.challenge") || "", { status: 200, headers: { "content-type": "text/plain" } });
      return new Response("ok", { status: 200 });
    }
    if (req.method !== "POST") return new Response("method", { status: 405 });
    const raw = await req.text();
    if (!(await signed(raw, req.headers.get("x-hub-signature-256") || "", env.WA_APP_SECRET))) { console.log("STEP 1 FAILED: bad signature — check WA_APP_SECRET (Meta → App settings → Basic → App secret)"); return new Response("bad signature", { status: 401 }); }
    let body; try { body = JSON.parse(raw); } catch (e) { return new Response("bad json", { status: 400 }); }
    ctx.waitUntil(handle(body, env).catch((e) => console.log("handle error", e && e.message)));
    return new Response("EVENT_RECEIVED", { status: 200 }); // answer Meta at once; the reply is sent in the background
  }
};

async function handle(body, env) {
  for (const entry of body.entry || []) for (const ch of entry.changes || []) {
    const v = ch.value || {};
    // you replied yourself from the WhatsApp Business app → bot stays quiet in that chat
    for (const e of v.message_echoes || []) if (e.to) await script(env, { action: "waecho", to: e.to });
    for (const m of v.messages || []) {
      if (!m.from || !m.id || await seen(m.id)) continue;
      const kind = m.type === "text" ? "text" : m.type;
      console.log("STEP 1 OK: message from …" + String(m.from).slice(-4) + " (" + kind + ")");
      const r = await script(env, { action: "waai", from: m.from, text: m.text ? m.text.body : "", kind });
      if (!r) { console.log("STEP 2 FAILED: Apps Script did not answer — check APPS_SCRIPT_URL and that Code.gs is deployed (New version)"); continue; }
      if (!r.ok) { console.log("STEP 2 FAILED: Apps Script said " + JSON.stringify(r).slice(0, 200) + (r.error === "key" ? " — WA_SHARED (Apps Script) must equal APPS_SCRIPT_KEY (Cloudflare)" : r.error === "unknown action" ? " — the old Code.gs is still deployed: Deploy → Manage deployments → Edit → New version" : "")); continue; }
      if (r.quiet) { console.log("STEP 2 OK: bot is quiet in this chat (you replied yourself or they asked for the astrologer)"); continue; }
      console.log("STEP 2 OK: reply ready");
      if (r.reply) await send(env, m.from, r.reply, m.id);
    }
  }
}

async function script(env, data) {
  const res = await fetch(env.APPS_SCRIPT_URL, { method: "POST", redirect: "follow", headers: { "content-type": "text/plain;charset=utf-8" }, body: JSON.stringify(Object.assign({ key: env.APPS_SCRIPT_KEY }, data)) });
  const txt = await res.text().catch(() => "");
  try { return JSON.parse(txt); } catch (e) { console.log("Apps Script HTTP " + res.status + ", not JSON (first 120 chars): " + txt.slice(0, 120)); return null; }
}

async function send(env, to, text, replyTo) {
  const v = env.GRAPH_VERSION || "v23.0";
  const r = await fetch(`https://graph.facebook.com/${v}/${env.WA_PHONE_ID}/messages`, {
    method: "POST", headers: { authorization: "Bearer " + env.WA_TOKEN, "content-type": "application/json" },
    body: JSON.stringify({ messaging_product: "whatsapp", to, type: "text", text: { body: text.slice(0, 4000), preview_url: true }, context: replyTo ? { message_id: replyTo } : undefined })
  });
  if (!r.ok) console.log("STEP 3 FAILED: WhatsApp send " + r.status + " " + (await r.text()).slice(0, 300) + " — check WA_TOKEN, WA_PHONE_ID, and that your number is in the test recipients list");
  else console.log("STEP 3 OK: reply sent");
}

// Meta signs every POST with the app secret (X-Hub-Signature-256: sha256=<hex>)
async function signed(raw, header, secret) {
  if (!secret || !header.startsWith("sha256=")) return false;
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const mac = new Uint8Array(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(raw)));
  const hex = Array.from(mac, (b) => b.toString(16).padStart(2, "0")).join("");
  const got = header.slice(7);
  if (got.length !== hex.length) return false;
  let d = 0; for (let i = 0; i < hex.length; i++) d |= hex.charCodeAt(i) ^ got.charCodeAt(i);
  return d === 0;
}

// Meta may deliver the same message twice; remember message IDs for a day
async function seen(id) {
  const c = caches.default, k = new Request("https://wa-dedupe.local/" + encodeURIComponent(id));
  if (await c.match(k)) return true;
  await c.put(k, new Response("1", { headers: { "cache-control": "max-age=86400" } }));
  return false;
}
