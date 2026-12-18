# Order backend — one-time setup (about 15 minutes)

This makes payments verified (no free reports by typing a link), records every
order in a Google Sheet, runs partner codes and lets customers re-open reports.
Everything is free: Google Sheets + Apps Script, and Cashfree's normal API.

## 1. Cashfree API keys
1. Cashfree dashboard → **Developers → API Keys** (Payment Gateway, **Production**).
2. Keep the **App ID** and **Secret Key** open — you will paste them in step 3.
   Do not send the secret to anyone, including on WhatsApp.
3. For USD prices: ask Cashfree support to enable **International payments**
   for your account. Until then visitors abroad can still pay in ₹ with
   international cards.

## 2. Google Sheet + script
1. Open sheets.new (signed in to the Google account you want the orders in).
   Name it **Jyotish Tark Orders**.
2. **Extensions → Apps Script**. Delete everything in `Code.gs` and paste the
   full contents of `tools/apps-script/Code.gs` from the website repo. Save.
3. At the top, choose the function **setup** and press **Run**. Allow the
   permissions Google asks for. The sheet now has the tabs *Dashboard, Orders,
   Partners, Leads*.

## 3. Secret keys (never in the code)
Apps Script → **Project Settings** (gear) → **Script properties** → add:

| Property   | Value                         |
|------------|-------------------------------|
| CF_APP_ID  | your Cashfree App ID          |
| CF_SECRET  | your Cashfree Secret Key      |
| CF_MODE    | production                    |

## 4. Publish
1. **Deploy → New deployment → Web app**.
2. Execute as: **Me**. Who has access: **Anyone**.
3. Deploy, and copy the **Web app URL** (ends in `/exec`).
4. Send that URL to Claude. It goes into `jt-checkout.js` (`const API = "…"`) and
   from then on all report payments are verified.

## 5. Cashfree return domain
Cashfree may ask you to whitelist the domain **jyotishtark.in** for checkout
(Developers → Whitelisting). Add it if a payment page shows a domain error.

## Daily use
- **Orders** — every report order. `Status` becomes PAID only after Cashfree
  confirms. Name, phone, birth details and the code used are all here.
- **Dashboard** — this month's revenue, sales by product, referral codes with
  their number of paid friends (3 = one free report) and partner commission.
- **Partners** — add one row per partner:
  `Code` (e.g. SHARMAJI), `Name`, `Phone`, `Type`, `Commission %` (e.g. 15),
  `Customer discount %` (blank = 10), `PIN` (4–6 digits), `Active` (yes/no).
  Their link: `https://jyotishtark.in/?p=SHARMAJI`; their dashboard:
  `jyotishtark.in/partner.html`.
- **Leads** — rudraksha orders (COD and online) with address and partner code.
- A customer who lost a report: `jyotishtark.in/my-report.html` (order ID + phone).

## Rudraksha with partner codes
Rudraksha orders now go through the same checkout as reports (product `rud`).
- Price comes from the `RUD` table at the top of Code.gs — if you change a price on
  rudraksha.html, change it there too.
- Any active partner code gives the customer **10% off** on rudraksha and the partner
  **15% commission** (`RUD_PARTNER_OFF`, `RUD_PARTNER_COMM`). Promo codes don't apply.
- Online payments appear in **Orders** as PAID automatically.
- Cash-on-delivery orders appear in **Orders** with status **COD**. When the cash is
  received, change `COD` to `PAID` — only then it counts in the partner's commission.

## If you change the script later
Deploy → **Manage deployments** → edit (pencil) → Version: **New version** →
Deploy. The URL stays the same.


## UPI mode (since Nov 2026 — Cashfree closed the account)

`PAY_MODE = "upi"` at the top of Code.gs. Customers pay straight to your UPI ID
(set once at the top of `jt-site.js`: `window.JT_UPI = { id: "...", name: "..." }`).

1. The customer pays (QR / UPI app button) and types the UPI reference number (UTR).
2. You get an email: "UPI check: ₹… — product — name", with the UTR.
3. Check your bank / UPI app. If the money with that UTR has arrived, tap **"Payment received — unlock the report"**.
4. The report unlocks for the customer (their open page opens it by itself). The page after the tap
   has a button to send the customer their report link on WhatsApp.

The Orders sheet shows `UPI_PENDING` (order made, no UTR yet), `UPI_CHECK` (UTR sent — check it) and `PAID`.
You can also type `PAID` in the Status column by hand.

**After updating Code.gs:** Deploy → Manage deployments → ✏️ Edit → Version: *New version* → Deploy.
Google will ask once for permission to send email — allow it. Keep the same deployment so the /exec URL stays the same.


## Razorpay (automatic payments)

1. Razorpay Dashboard → switch to **Test mode** → Account & Settings → **API Keys** → Generate key.
2. Apps Script → ⚙️ Project Settings → **Script properties** → add `RZP_KEY_ID` (rzp_test_…) and `RZP_KEY_SECRET`.
   The secret stays only here — never in the code, the website or a chat.
3. Paste the new Code.gs → Save → Deploy → Manage deployments → ✏️ Edit → **New version** → Deploy.
4. Test on the website with **your own number (9236491389)** — only that number gets the test checkout;
   all other customers keep getting UPI. In the test checkout pay with UPI ID `success@razorpay`.
   The report should open by itself, and the Orders sheet row should say PAID.
5. After Razorpay approves the account: generate **Live** keys and replace both Script properties. No code change.
   From then on every customer gets Razorpay checkout (UPI, cards, net banking) and reports unlock automatically.

## Automatic UPI confirmation with the bank SMS (iPhone Shortcut)

Each UPI order gets its own paise (₹299.07, ₹299.38 …). When the bank SMS "credited by Rs299.07" arrives,
an iPhone Shortcut sends the SMS text to this script, which marks that order PAID; the customer's open page
then opens the report by itself. Every SMS is logged in the "SMS" sheet.

1. Script properties → add `SMS_KEY` = any long secret word you make up (e.g. 20+ letters/numbers).
2. Redeploy (Manage deployments → Edit → New version).
3. iPhone → Shortcuts → Automation → + → **Message** → *Message Contains*: `credited` → **Run Immediately** → Next →
   New Blank Automation → add **Get Contents of URL**:
   - URL: the web app /exec address
   - Method: POST · Request Body: JSON
   - fields: `action` = `sms` · `key` = your SMS_KEY · `text` = Shortcut Input → **Content**
4. The phone must be on, online and receiving the bank SMS. If an SMS is missed, type PAID in the order's Status.

## AI helper (website chat)
1. Open https://aistudio.google.com → sign in → **Get API key** → **Create API key**. Copy it (starts with `AIza…`). It is free; no card needed.
2. Apps Script → **Project Settings → Script properties → Add script property**: name `GEMINI_KEY`, value = the key. Save. (Never paste the key in chat, email or the website.)
3. Paste the latest `Code.gs`, then **Deploy → Manage deployments → Edit (pencil) → Version: New version → Deploy**. The first time, allow the new permission ("connect to an external service").
4. Optional script properties: `GEMINI_MODEL` (to try another model first), `AI_DAILY_MAX` (questions per 6 hours for the whole site, default 1500).
5. Questions and answers are saved in a new **AI** tab of the sheet — read it now and then to see what people ask.
Until the key is added, the chat politely sends people to WhatsApp.

## AI weekly email + WhatsApp
- **Weekly email:** in the Apps Script editor choose the function `setupAiWeekly` → **Run** once (allow the permissions).
  Every Monday ~9 am you get an email: how many questions, the most asked ones, common topics. Forward it to Claude to turn
  repeated questions into new pages.
- **WhatsApp AI:** see `tools/whatsapp-worker/SETUP.md` (needs Script property `WA_SHARED`).

## Accounts ("Continue with Google") — added Dec 2026
- Uses the same `GOOGLE_CLIENT_ID` Script property as review sign-in. Nothing new to add.
- After pasting the new Code.gs: **Deploy → Manage deployments → Edit → New version → Deploy** (same URL).
- A **Users** tab is created by itself on the first sign-in: email, name, photo, sessions (only hashed), saved data (charts, moon sign, linked orders).
- "My reports" lists PAID/FREE orders whose Email column matches the Google email, plus orders the person linked with order number + phone.
- To remove someone by hand, delete their row in Users. People can also delete their own account from account.html.

## Wallet (₹ and $ balance) — added Dec 2026
- Paid reports are bought only from the wallet (sign in + balance). Switch: `WALLET_ONLY` at the top of jt-checkout.js (set false to go back to direct payment later, e.g. when Razorpay is on).
- **Wallet** tab is created by itself: every top-up request, credit, bonus and purchase is one row. Balance = sum of the Amount column for that email and currency (requests don't count).
- To add balance: open **jyotishtark.in/wallet-admin.html** on your phone, type your `SMS_KEY` once, tap "✓ जोड़ें" on a request after the money reaches you. Or search any customer and add any amount (tick "बोनस" for free credit).
- Script property `WALLET_PAY_INFO` (optional): the payment details the WhatsApp AI gives customers (e.g. your bank / international transfer details). Type it yourself in Script properties — never in chat.
- USD prices live in `PRODUCTS` (usd:) in Code.gs and `PRICES` in jt-checkout.js — change both together.

## Consultation booking (website + WhatsApp) — added Dec 2026
- Free times: every day 07:00–23:00 India time, at least 4 hours ahead, up to 7 days ahead, 15 min gap after each call.
  Anything busy in **your Google Calendar** (the account that owns this script) is skipped automatically.
- Paid from the wallet at booking (first 5-minute call free, once per account / number).
- Each booking: an event in your Google Calendar (30-min reminder) + an email to you. A **Bookings** tab is created by itself.
- **Once:** in the Apps Script editor pick `setupBooking` → Run → allow Calendar and Gmail. Then Deploy → Manage deployments → Edit → New version → Deploy.
- Move or cancel: jyotishtark.in/wallet-admin.html → "आने वाली बुकिंग". Cancel gives the money back to the customer's wallet. After moving, tap "ग्राहक को WhatsApp पर बताएँ" to send them the new time.
- Customers: website "परामर्श बुक करें"; WhatsApp "बुक", "मेरी बुकिंग", "रद्द JTB…" (up to 4 hours before, full refund to the wallet).
- To block time (travel, puja, sleep-in), just add an event in your Google Calendar.

## Auto top-up from WhatsApp screenshots — added Dec 2026 (owner's choice: no bank-SMS check)
- When someone taps "बैलेंस जोड़ें", WhatsApp gets a UPI QR (amount + wallet ID filled in) and the payment details.
- When they send the payment screenshot, Gemini reads it. The balance is added at once only if ALL hold:
  successful UPI payment · paid to UPI_ID / UPI_NAME · in ₹ · within 3 days · up to AUTO_TOPUP_MAX (default ₹5,000) · UTR never seen before · not edited.
  Otherwise you get an email "Check by hand" with the reason, and add it yourself on wallet-admin.html.
- Every auto top-up emails you. If the money is not in your bank: wallet-admin.html → recent entries (yellow) → "↩ वापस लें". That UTR can never be used again.
- Optional Script properties: UPI_ID (default 8318513814@ptsbi), UPI_NAME (default Gyanendra Singh Tomar), AUTO_TOPUP_MAX (default 5000).
- $ (abroad) payments are always added by hand.

## PayU (UPI / card / net-banking top-up of the wallet)

1. PayU dashboard → Developers (or Payment Gateway → Key & Salt): copy the **Key** and **Salt** (Salt v1).
   Test mode and live mode have different Key/Salt.
2. Apps Script → Project Settings → Script properties → add
   `PAYU_KEY`, `PAYU_SALT`, `PAYU_MODE` = `test` (later `live`). Never paste the Salt anywhere else.
3. Paste the new Code.gs → Deploy → Manage deployments → Edit → **New version** → Deploy.
4. In the editor choose `payuCheck` → Run → View log: it must say "✓ Key and salt accepted by PayU".
5. Test (PAYU_MODE = test): only the owner's Google account sees "💳 UPI / कार्ड से जोड़ें"
   (account.html → wallet, or any report → buy with low balance). Pay with PayU's test card / test UPI.
   The money comes back to the page and the wallet shows the amount (note "PayU … · TEST"; reverse it in wallet-admin).
6. Live: put the live Key/Salt, set `PAYU_MODE` = `live`, Run payuCheck again. Everyone now gets the PayU button.
7. Optional but recommended: PayU dashboard → Webhooks → Payment success/failure URL = the web app /exec URL
   (same as WEBAPP_URL in Code.gs), so the wallet is credited even if the customer closes the tab.
The PayU tab of the sheet lists every attempt (started / credited / failed / check). "check" means PayU's
verify API did not confirm the amount — look at it in the PayU dashboard; you also get an email.
