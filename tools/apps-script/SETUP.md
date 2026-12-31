# Order backend — one-time setup (about 15 minutes)

This makes payments verified (no free reports by typing a link), records every
order in a Google Sheet, runs partner codes and lets customers re-open reports.
Everything is free: Google Sheets + Apps Script. Customers pay straight to the UPI ID.

## 1. Google Sheet + script
1. Open sheets.new (signed in to the Google account you want the orders in).
   Name it **Jyotish Tark Orders**.
2. **Extensions → Apps Script**. Delete everything in `Code.gs` and paste the
   full contents of `tools/apps-script/Code.gs` from the website repo. Save.
3. At the top, choose the function **setup** and press **Run**. Allow the
   permissions Google asks for. The sheet now has the tabs *Dashboard, Orders,
   Partners, Leads*.

## 2. Secret keys (never in the code)
Apps Script → **Project Settings** (gear) → **Script properties**. Add only the keys the sections below ask for
(SMS_KEY, GEMINI_KEY, GOOGLE_CLIENT_ID …). Never paste a secret in chat, email or the website.

## 3. Publish
1. **Deploy → New deployment → Web app**.
2. Execute as: **Me**. Who has access: **Anyone**.
3. Deploy, and copy the **Web app URL** (ends in `/exec`).
4. Send that URL to Claude. It goes into `jt-checkout.js` (`const API = "…"`) and
   from then on all report payments are verified.

## Daily use
- **Orders** — every report order. `Status` becomes PAID only after the UPI
  payment is confirmed. Name, phone, birth details and the code used are all here.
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


## UPI mode (since Nov 2026)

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


## Razorpay (automatic payments) — the normal way to pay since 22 Dec 2026

1. Script properties: `RZP_KEY_ID` (rzp_live_…), `RZP_KEY_SECRET`. The secret stays only there.
2. Paste the new Code.gs → Save → Deploy → Manage deployments → ✏️ Edit → **New version** → Deploy.
3. Choose the function `setupRazorpay` → Run → allow. The log says whether the keys are correct; it also starts a check every
   10 minutes that finds people who paid but closed the page.
4. Script property `PAY_MODE` = `upi` switches everyone back to the UPI QR at once; delete it (or set `razorpay`) to return.
5. If Razorpay refuses an order, the customer is shown the UPI QR and you get an email.
6. Consultations, remedies, meetings and birth-time correction are in offer.json → `catalog` (`svc: true`) and open payment-done.html.
With rzp_test_ keys only the owner's number sees the test checkout.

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
- **Weekly email:** nothing to set up. From Monday 8 am the first visitor or payment check sends it (`weeklyMaybe`); `setupAiWeekly` sends one right away.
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
- Consultations: the booking box shows the UPI QR for the fee; the customer picks a time while paying, or you
  contact them after payment. There is no free call with the astrologer (removed 24 Dec 2026).
- Old wallet balances: the Wallet sheet is kept as a record. If any customer still has paid balance, refund it to them by UPI.


## Call times and monthly auto-pay (Dec 2026)
1. Paste the new `Code.gs`, then **Manage deployments → Edit → New version**.
2. Run `setupBooking` once (allows Calendar) and `setupRazorpay` once (10-minute check + tries to make the auto-pay plan).
3. Open `wallet-admin.html` → **कॉल के खुले समय** and save the hours when you take calls (India time). Until then the website shows no times and works as before (time fixed on WhatsApp).
4. Auto-pay (₹49 a month, `mera-mahina.html`) needs **Subscriptions** switched on by Razorpay. If the log says "Auto-pay is not on yet", ask Razorpay to activate it (with UPI), then run `setupAutopay`. The button appears by itself after that.
- A chosen time is held for 20 minutes (sheet *Bookings*, Status HOLD) and becomes BOOKED when the payment is confirmed; it also goes into Google Calendar. Busy or all-day events in the calendar close those times.
- MISSED = paid after the hold ran out and the time was gone; the customer picks another time on the confirmation page.
- Cancelling a website booking does not return money by itself: refund it in Razorpay → Payments.

## Chat membership: ₹1 for a day, then ₹99 a month (26 Dec 2026)
- Works by itself with Razorpay Subscriptions (the plan is made on first use, script property `RZP_PLAN_MEMBER`). Google sign-in, 30 questions a day, at most 12 months, one ₹1 day per account and phone. 11 questions a day free without login, 11 more for tarot.
- Sheet **AI Members**: one row per member (status, open until, questions today, refund). An email comes when someone joins or stops. "₹1 back" is refunded by itself; if Razorpay refuses, an email asks you to do it by hand.
- Constants at `memStart` in Code.gs: `MEM_DAY`, `MEM_TRIAL_H`; free questions a day: `AI_FREE_DAY` above `aiQuota`. `MEMBER_ON = false` brings the old way back (11 free, then ₹11; the website card would have to be changed too).
- `{"action":"mem","op":"check"}` says whether Razorpay accepts the trial (it makes one and cancels it, nobody pays).
- Older ₹11 questions and friend gifts still work; counts are in **AI Quota** (`tarot:`, `ord:`).
- Script property `AI_FREE_ALL` = `1` turns the limit off for everyone (for a promotion or if something goes wrong).
- **AI Users**: birth details of visitors who ticked "keep my birth details". **AI Events**: life events (month-year) they chose to share — this is the data for checking and improving the engine. Delete a row if a visitor asks.
- After pasting the new Code.gs: Deploy → Manage deployments → Edit → New version (same URL).

## Owner: use everything free (23 Dec 2026)
- **AI chat without limit, only for you:** Apps Script → Project Settings → Script properties → add `OWNER_KEY` = any long secret (e.g. `jt-virat-2026-xyz`). Then open `https://jyotishtark.in/?jtowner=<that secret>` once in each browser/phone you use. That browser never hits the free limit or the per-hour limit. `?jtowner=off` removes it. Don't share the link.
- **AI free for everyone (e.g. a launch week):** script property `AI_FREE_ALL` = `1`; delete it to switch back.
- **Any report free (₹299 Sampurna or any ₹99 report):** open `kundali-form.html?jtadmin=1`, enter the admin passcode, fill the birth details, pick the report in the **रिपोर्ट** box at the bottom, then **रिपोर्ट बनाएँ** → save as PDF.

## Automatic deploy of Code.gs (23 Dec 2026)
After this one-time setup, every change to `tools/apps-script/Code.gs` on main goes live by itself (GitHub Actions → "Deploy Apps Script"); the web-app URL stays the same.
1. Turn on the Apps Script API: https://script.google.com/home/usersettings → **Google Apps Script API: On**.
2. On your computer (needs Node.js): `npm install -g @google/clasp@2.4.2`, then `clasp login` and sign in with the Google account that owns the script.
3. Open the file `.clasprc.json` in your home folder (Windows: `C:\Users\<you>\.clasprc.json`) and copy all of it.
4. GitHub → repo → Settings → Secrets and variables → Actions → **New repository secret**: `CLASPRC_JSON` = what you copied.
5. Apps Script editor → ⚙ Project Settings → copy **Script ID** → new secret `APPS_SCRIPT_ID` = that ID.
6. GitHub → Actions → "Deploy Apps Script" → **Run workflow** once to check it (green tick = live).
Safety: the job checks the syntax first, starts from the live project (so its settings stay), and stops if the live server file is not named `Code`.
AI answer style and the tarot rules are in `ai-prompt.txt` on the website (picked up within 15 minutes), so most AI changes need no deploy at all.
