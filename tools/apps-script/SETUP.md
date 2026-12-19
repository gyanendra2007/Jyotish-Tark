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
- **Leads** — consultation enquiries.
- A customer who lost a report: `jyotishtark.in/my-report.html` (order ID + phone).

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

(Dec 2026: amounts are whole rupees now; the SMS marks an order only when exactly one waiting order has that amount.) When the bank SMS arrives,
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

## Straight UPI payments (since 18 Dec 2026 — wallet, top-ups and PayU removed)
- Every report and consultation is paid separately, straight to the UPI ID (`UPI_ID` / `UPI_NAME` Script properties,
  default 8318513814@ptsbi, Gyanendra Singh Tomar). No sign-in, no balance.
- Reports: the buy box makes an order for the exact price (no paise) and shows the QR. The customer taps
  "भुगतान कर दिया — मेरी रिपोर्ट खोलें" → you get an email "UPI check" with a one-tap "Payment received" link; the customer's
  page shows "payment is being checked", re-checks every 10 seconds and opens the report once you confirm. After 10 minutes it shows a WhatsApp button.
- On WhatsApp, a payment screenshot for a waiting order is read automatically: if the amount matches,
  it was paid to your UPI ID, the UTR is new and the date is recent, the order is marked PAID and the customer gets the
  report link at once (you get an email "UPI auto-confirmed" — check your bank). Otherwise you get "UPI check" by email.
  Limit for automatic confirmation: Script property `AUTO_TOPUP_MAX` (default ₹5000).
- Owner page: jyotishtark.in/wallet-admin.html (your `SMS_KEY`) → "UPI भुगतान" list → "✓ पैसे मिल गए", then
  "WhatsApp पर लिंक भेजें". WhatsApp chats and old bookings are on the same page.
- Consultations: the booking box shows the UPI QR for the fee; the customer sends the screenshot on WhatsApp and you
  fix the call time there. The free 5-minute call goes straight to WhatsApp.
- Old wallet balances: the Wallet sheet is kept as a record. If any customer still has paid balance, refund it to them by UPI.
