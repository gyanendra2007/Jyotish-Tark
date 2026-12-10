# WhatsApp AI bot — setup (one time, ~1 hour)

How it works: customer writes on WhatsApp → Meta sends it to a small **Cloudflare Worker** (free) → the worker asks our
**Apps Script** (the same AI as the website) → the reply goes back on WhatsApp.
Apps Script can't receive Meta's messages directly (its web address always redirects), so the worker sits in between.

The bot stays quiet for 12 hours in a chat where **you** reply yourself from the WhatsApp Business app, and for 6 hours
after a customer writes **CONSULT** (they are told the astrologer will reply). Voice notes / photos get a "please type" reply.

---------------------------------------------------------------------------------------------------------------
## Part A — Cloudflare Worker (15 min)
1. Go to https://dash.cloudflare.com → sign up (free) → **Workers & Pages → Create → Create Worker** → name it `jt-whatsapp` → **Deploy**.
2. **Edit code** → delete everything → paste the whole `worker.js` from this folder → **Deploy**.
   Note the address, e.g. `https://jt-whatsapp.<your-name>.workers.dev` — this is the *Callback URL*.
3. Worker → **Settings → Variables and Secrets → Add**:
   | Name | Type | Value |
   |---|---|---|
   | `APPS_SCRIPT_URL` | Text | the Apps Script `/exec` address (same as in jt-checkout.js) |
   | `APPS_SCRIPT_KEY` | Secret | any long secret word you invent (e.g. 20 random letters) |
   | `WA_VERIFY` | Secret | another word you invent (used once by Meta) |
   (`WA_TOKEN`, `WA_PHONE_ID`, `WA_APP_SECRET` are added in Part B.)
4. Apps Script → **Project Settings → Script properties** → add `WA_SHARED` = the same word as `APPS_SCRIPT_KEY`.
   Paste the latest `Code.gs` and **Deploy → Manage deployments → Edit → New version → Deploy**.

## Part B — Meta (40 min)
1. https://business.facebook.com → create a **Business portfolio** "Jyotish Tark" (if you don't have one).
2. https://developers.facebook.com → **My Apps → Create app** → use case **"Connect with customers through WhatsApp"** → pick the portfolio.
3. App → **WhatsApp → API Setup**. Meta gives a free **test number**. Copy its **Phone number ID** → worker secret `WA_PHONE_ID`.
   Add your own mobile under "To" as a test recipient.
4. App → **App settings → Basic → App secret → Show** → worker secret `WA_APP_SECRET`.
5. Permanent token: **business.facebook.com → Settings → Users → System users → Add** (Admin) →
   **Assign assets**: the app + the WhatsApp account (full control) → **Generate token** → app = yours, expiry **Never**,
   permissions `whatsapp_business_messaging` and `whatsapp_business_management` → copy → worker secret `WA_TOKEN`.
6. App → **WhatsApp → Configuration → Webhook → Edit**: Callback URL = the worker address, Verify token = your `WA_VERIFY` word →
   **Verify and save**. Then under **Webhook fields** subscribe to **messages** (and **smb_message_echoes** if you use your existing number — step 8).
7. **Test**: from your own mobile send "आज का पंचांग?" to the test number. The AI should reply within ~10 seconds.
   Also try "बुक" (booking steps) and, after linking on the website, "बैलेंस".
   Nothing? Worker → **Logs** (live) shows what happened.
8. **Your real number** (WhatsApp → API Setup → **Add phone number**):
   - **Keep using +91 92364 91389 in the WhatsApp Business app (Coexistence):** if Meta offers
     "connect an existing WhatsApp Business app number", enter it and confirm with the code shown in the app.
     The Business app must be updated (2.24.17 or newer) and **opened at least once every 13 days**.
     Your own replies from the app stay free; the bot's replies are Cloud API messages.
   - **If that option doesn't appear for your app** (Meta shows it mainly through partners): use a **new SIM** as the
     "AI number" — a number that is not on any WhatsApp app — and register it in the standard way. Your current number stays
     for consultations as it is.
   After adding, put the new number's **Phone number ID** in `WA_PHONE_ID`.
9. App → top bar **App Mode: Live** (needs Privacy policy URL: `https://jyotishtark.in/privacy-policy.html`).
   Meta may ask to verify the business (PAN/GST/utility bill) to raise limits.

## Cost
- Cloudflare Worker: free plan is enough for this.
- AI (Gemini): free tier, same key as the website.
- WhatsApp: replies to a customer within 24 hours of their message are "service messages" — the first 1,000 a month per number are free,
  then about ₹0.115 each (Meta's India rate since 1 Oct 2026). Marketing broadcasts cost more — the bot never sends those.

## Everyday
- To talk to someone yourself: just reply from the WhatsApp Business app — the bot goes quiet in that chat.
- Every WhatsApp question is also saved in the **AI** tab (Page = WhatsApp), and "CONSULT" requests in **Leads**.
- To pause the bot completely: Worker → Settings → change `APPS_SCRIPT_KEY` to anything else (or remove the webhook in Meta).

## Moving 92364 91389 fully to the bot (chosen Dec 2026)
After this the number has no WhatsApp app: the bot answers, and you read/answer chats at
**jyotishtark.in/wallet-admin.html → 💬 WhatsApp चैट** (within 24 hours of the customer's last message — WhatsApp's rule).
WhatsApp voice/video calls to this number stop; normal phone calls still work. Video consultations: Google Meet link.
1. (Optional) back up chats you need: WhatsApp Business → chat → ⋮ → More → Export chat.
2. WhatsApp Business app → Settings → Account → **Delete my account** (number 9236491389). Wait ~5 minutes.
3. Meta → WhatsApp → API Setup (or WhatsApp Manager → Phone numbers) → **Add phone number** → display name "Jyotish Tark",
   category, description → +91 9236491389 → verify with the SMS/voice code.
4. Production setup → **Register your WhatsApp phone number** (set a 6-digit PIN; keep it safe).
5. Copy the NEW Phone number ID → Cloudflare → WA_PHONE_ID (replace the test one).
6. If the number went into a different WhatsApp account than the test one: Business settings → System users → jt-whatsapp-bot →
   Assign assets → that WhatsApp account (Full control); and Graph API Explorer → POST `<that WABA ID>/subscribed_apps`.
7. WhatsApp Manager → Phone numbers → the number → **Profile**: logo, About, address, email, website (https://jyotishtark.in).
8. Send "आज का पंचांग?" from another phone. Check Cloudflare Observability if there is no reply.
