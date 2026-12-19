# Deploy to your own website

This is a template, not a connected hosting account. Start with the local preview. Keep personal data out of the repository.

## Cloudflare example

1. Sign in to your own Cloudflare account and install its Wrangler CLI.
2. Copy wrangler.example.toml to wrangler.toml (ignored by Git). Replace YOUR_DOMAIN, Worker name and database settings with your own. The example serves only /pt and /pt/* and disables workers.dev/preview routes.
3. Create your own D1 database and put its returned ID into the ignored config. Run `wrangler d1 execute YOUR_DATABASE_NAME --remote --file schema.sql`.
4. Privately set APP_CODE and SESSION_SECRET using `wrangler secret put`. Use a random signing secret at least 32 characters long. Never put secrets in chat, source or screenshots. Use your own access code.
5. If you will connect a local AI PT, also set a random PT_PAIRING_CODE secret and privately pair your phone using your own /pt/#pt-connect=... link. Do not publish that link. Setting a pairing secret alone does not create an AI agent or a local scheduled review.
6. Review hosting costs and limits in your own account. Approve and run `wrangler deploy -c wrangler.toml`.
7. Test signed-out asset blocking, login, a confirmed session, cross-device isolation and actual cloud confirmation. Then open Safari and use Share → Add to Home Screen.

For laptop AI reviews, an agent can read the paired owner's D1 records using your own authenticated hosting tools, save confirmed results in your own OneDrive/Google Drive synced folder, and update only that owner's reviewed plan. Implement and test that bridge with your own agent; no original owner's bridge, account IDs or schedule are supplied here. Do not promise laptop-independent reviews when local files are required.

## Other hosting

Ask your AI/developer to adapt worker.mjs and its storage interface to your provider. Static HTML alone does not provide authentication or cloud synchronisation. Never implement a public front-end-only access-code gate for private training data.
