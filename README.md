# ALLOQX — Cloudflare Pages edition

A 15-second Quotex OTC signal scanner with Dhaka time (Asia/Dhaka). It calculates EMA 9/21, RSI 14, recent support/resistance and BUY/SELL/WAIT confirmations. It does not place trades. The confirmation score is not a win probability.

## Deploy with Cloudflare Pages + GitHub

1. Create a new **public or private GitHub repository** named `alloqx` and upload the contents of this folder (keep `public/` and `functions/` at the repository root).
2. In Cloudflare Dashboard open **Workers & Pages → Create → Pages → Connect to Git** and select the repository.
3. Set **Build command** to `exit 0` and **Build output directory** to `public`, then deploy.
4. Open the Pages project → **Settings → Variables and Secrets**. Add a secret named `OTCFEED_API_KEY` and paste your OTCFeed API key. Save and redeploy.
5. Open the `*.pages.dev` URL. The API key stays server-side and is not placed in browser code.

## Local preview

Use a Pages-compatible local environment such as `npx wrangler pages dev public` from this folder. Add the secret locally using Wrangler's supported local secrets workflow.

## Notes

The API routes expect OTCFeed endpoints `/v1/brokers/quotex/symbols` and `/v1/candles` and a Bearer API key. If OTCFeed's current API schema or response shape differs, the adapter in `functions/api/` may need adjustment. Signals depend on feed quality and are not financial advice.
