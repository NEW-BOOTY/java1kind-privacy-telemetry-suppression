# JAVA1KIND Privacy & Telemetry Suppression System

Copyright © 2026 Devin B. Royal. All Rights Reserved.

Live: https://privacy.java1kind.xyz/ (Cloudflare Worker `j1k-privacy` + shared D1 `j1k-ai-bridge` with all tables prefixed `privacy_` (account D1 free limit of 10 reached 2026-12-12, error 7406 on dedicated creation; sharing documented, no D1 deleted))

Select your stack (Node / Next.js / Astro / Prisma / npm / pip), shell, and
profile name. The platform deterministically generates, from the audited
JAVA1KIND telemetry policy (adopted 2026-10-28): `privacy.env`, shell wiring
config, `.npmrc` additions, an egress allowlist plan (categories A–D), and an
audit checklist. Profiles are saved per tenant account and exportable as files.

Honest limits: network-level suppression was NOT verified in the audited
environment; `PRISMA_DISABLE_TELEMETRY` is not verified as an official Prisma
switch (`CHECKPOINT_DISABLE` is the documented control); env vars bind only
tools that honour them. This tool generates files for review — it does not
modify your machine. See AUDIT.md.

## Run locally (no Docker required)
```bash
node tests.mjs          # plain-node tests, no install needed
./start.sh              # npx wrangler dev with local D1 (privacy_-prefixed schema)
```
Docker is optional and never required; no Dockerfile is needed.

## API
GET /health · POST /api/register|login|logout · GET /api/me ·
GET /api/records · POST /api/run {stacks, profile, shell} · GET /api/audit
Auth: PBKDF2, hashed session tokens, HttpOnly Secure SameSite=Lax cookie,
CSRF header on mutations, login throttling, tenant isolation by user_id.

Contact: Java1kind@programmer.net

Copyright © 2026 Devin B. Royal. All Rights Reserved.
