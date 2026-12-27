# JAVA1KIND™ — Approved Destinations Register

Copyright © Devin B. Royal. All Rights Reserved.
Version 1.0 — 2026-10-28

Evidence levels: **Observed** = seen in this VM on 2026-10-28 (process args,
socket listing, or source scan). **Documented** = the tool's own documented
endpoint/behaviour, not captured live here. **Expected** = required by an
authorized workflow in use; not separately captured.

## Category A — Required development traffic

| Destination | Used by | Evidence |
|---|---|---|
| `registry.npmjs.org` | npm installs across ~25 Node projects | Expected |
| `pypi.org`, `files.pythonhosted.org` | pip installs | Expected |
| `github.com`, `api.github.com` | git / `gh` 2.102.0, GitHub connector work | Expected |
| `checkpoint.prisma.io` is **not** here — it is Category B (below) | — | — |
| Local databases (`127.0.0.1`, SQLite files, project Postgres) | SaaS project dev/test | Observed (loopback sockets) |

## Category B — Optional telemetry (disabled by default once config is adopted)

| Destination | Used by | Evidence | Control |
|---|---|---|---|
| `checkpoint.prisma.io` | Prisma 5.22 checkpoint + update check | **Observed live**: build process args showed the endpoint, `"disable":false`, `"check_if_update_available":true` | `CHECKPOINT_DISABLE=1` |
| Next.js telemetry endpoint | Next.js (6 projects) | Documented; local config shows telemetry never disabled | `NEXT_TELEMETRY_DISABLED=1` (or per-project `next telemetry disable`) |
| Astro telemetry endpoint | Astro (4 projects) | Local config already `enabled:false` | Already disabled; `ASTRO_TELEMETRY_DISABLED=1` as belt-and-braces |
| npm update-notifier / fund lookups | npm 10.9.4 | Local config `update-notifier=true`, `fund=true` | `npm config set update-notifier false`, `fund false`; `NO_UPDATE_NOTIFIER=1` |
| pip version self-check (`pypi.org` version probe) | pip 24.0 | Documented behaviour | `PIP_DISABLE_PIP_VERSION_CHECK=1` |

## Category C — Sensitive transmission (explicit authorization per use)

| Path | Notes |
|---|---|
| Muse model service (this agent) | Authorized service relationship; the channel this work itself runs over. Not suppressible without ending the service, and excluded by the directive ("do not disable Muse's essential control services"). |
| Git pushes / new remotes | Only to repositories Devin has authorized, per existing rules. No global git config existed in this VM at audit time. |
| External AI / indexing services (other than Muse) | None found installed or configured in this VM at audit time. Any future one needs prior authorization + telemetry review. |
| Sentry crash reporting | WaiverDesk only, env-gated by `SENTRY_DSN`; no DSN configured = no transmission. Enabling one is a Category C decision per project. |
| Chromium crash reports | A `Crash Reports` directory exists under the browser profile; browser is Muse-managed infrastructure, contents/settings not altered by this policy. |

## Category D — Production operations (unchanged, per-project authorization)

| Destination | Used by | Evidence |
|---|---|---|
| `api.cloudflare.com` + Cloudflare Pages | Wrangler deploys of java1kind sites | Observed (prior deploy records; `~/.wrangler` present) |
| `static.cloudflareinsights.com` | Web Analytics beacon in 8 website projects | Observed (source scan) |
| `api.resend.com` (Resend) | Transactional email code in ~14 projects (console-default in local dev per project patterns) | Observed (source scan) |
| `api.stripe.com` / `js.stripe.com` | Stripe in prompt-commerce, groomloop/SecondSniff, SaaS projects (test mode unless Devin authorizes live) | Observed (source scan) |
| Vercel Analytics + Google Analytics endpoints | SecondSniff / groomloop-site production sites | Observed (source scan) |
| LinkedIn Insight, `formsubmit.co` | java1kind public sites (already disclosed on the live privacy page, 2026-10-27) | Observed (source scan + prior deploy record) |
| Cloudflare Tunnel (`cloudflared`) | Revenue Sentinel / project tunnels | Observed (running process, loopback plumbing) |

## Infrastructure (not classifiable as project traffic)

| Destination | Notes |
|---|---|
| `hatch-egress-proxy:3128` (198.19.0.1 / IPv6 equivalent) | Mandatory egress for this VM; TLS-intercepting; all categories above transit it. |
| Muse runtime / telemetry sockets (`/run/hatch/...`) | Muse essential control services — explicitly out of scope for suppression per the governing directive. |
