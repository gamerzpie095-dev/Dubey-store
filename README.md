# Dubey-storeDUBEY STORE — COMPLETE STARTER PACKAGE

FILES
1) index.html — complete storefront frontend
2) worker.js — secure Telegram notification endpoint
3) supabase-setup.sql — tables and Row Level Security policies

IMPORTANT
- Never paste the Telegram bot token in index.html or GitHub frontend code.
- The frontend has TELEGRAM_NOTIFY_ENDPOINT set to a placeholder. Replace it with your deployed Worker URL:
  https://YOUR-WORKER.workers.dev/api/notify-order
- This frontend expects the Supabase project URL and publishable key already present in index.html.

SUPABASE SETUP
1. Open Supabase Dashboard > SQL Editor.
2. Paste and run supabase-setup.sql.
3. Ensure Email provider is enabled under Authentication > Providers.
4. For quick testing, you may turn email confirmation off in Authentication settings; otherwise users must verify email before signing in.

CLOUDFLARE WORKER SETUP
1. Create a new Worker and paste worker.js.
2. In Worker Settings > Variables and Secrets, add these as secrets:
   TELEGRAM_BOT_TOKEN = your bot token
   TELEGRAM_CHAT_ID = your private chat ID
   SUPABASE_URL = https://iqfvbrplbxrwsapuwmqx.supabase.co
   SUPABASE_ANON_KEY = your Supabase publishable/anon key
3. Deploy the Worker and copy its workers.dev URL.
4. Replace TELEGRAM_NOTIFY_ENDPOINT in index.html with:
   https://YOUR-ACTUAL-WORKER.workers.dev/api/notify-order
5. Deploy the updated index.html to your website.

TELEGRAM
- Start a chat with your bot and press Start.
- Get your chat ID using your bot's supported getUpdates method or the Telegram bot setup flow.
- Keep both bot token and chat ID in Worker Secrets, not in the frontend.
- The Worker verifies the user's Supabase access token before sending an order alert.

ORDER FLOW
- Customer signs in, chooses a recharge plan, pays, enters mobile number and UTR, then submits.
- Order is stored in Supabase.
- Worker sends a Telegram message to the configured chat.
- Telegram notification is an alert only; it does not verify payment or perform the recharge.
- Check UTR/payment manually before fulfilling any order.

BEFORE LIVE USE
- Confirm that recharge prices and benefits are current for each operator/circle.
- Test signup, sign-in, order insert, order history and Telegram notification with a test order.
- This is a starter storefront. Do not collect OTPs, UPI PINs or card details.
