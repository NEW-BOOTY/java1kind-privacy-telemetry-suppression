# JAVA1KIND™ — Network Egress Policy

Copyright © Devin B. Royal. All Rights Reserved.
Version 1.0 — 2026-10-28 · Owner: Devin B. Royal
Environment: Muse Linux development VM. All outbound traffic from this VM
transits the Muse egress proxy (`hatch-egress-proxy:3128`, TLS-intercepting,
CA at `$SSL_CERT_FILE`); direct sockets fail. That proxy is Muse
infrastructure — this policy classifies destinations, it does not reconfigure
the proxy, and it must not be used to bypass existing approval controls.

## Categories

### A — Required development traffic (allow when needed and permitted)
Package registries (npm, PyPI), authorized source repositories (GitHub),
required authentication services, approved development databases (local /
project-scoped). Each use stays inside the task Devin authorized.

### B — Optional telemetry (disable or deny by default)
Anonymous usage reporting, optional diagnostics, optional product analytics,
non-essential update checks. Concrete instances found in this VM and their
handling are in `JAVA1KIND-TELEMETRY-AUDIT.md` (Prisma Checkpoint, Next.js
telemetry, npm update-notifier/fund prompts, pip version self-check).
Astro telemetry was already disabled.

### C — Sensitive data transmission (explicit authorization required)
Source-code uploads, repository synchronization to new remotes, project-file
indexing by external services, crash reports containing proprietary content,
external AI model submissions beyond the authorized Muse session,
credential transmission. Note explicitly: **working with Muse itself is a
Category C path by design** — prompts and context Devin provides in a Muse
session go to the model. That is the authorized service relationship, not a
leak; anything beyond it (e.g. piping project trees to a *different* external
AI/API) needs its own authorization.

### D — Production operations (existing authorization boundaries unchanged)
Customer email delivery (Resend, present in ~14 projects), production
database connections, live billing (Stripe), customer/production website
analytics (Vercel Analytics, Google Analytics, Cloudflare Web Analytics,
LinkedIn Insight, FormSubmit on the public sites), external deployment
(Cloudflare Pages via Wrangler). This policy changes none of these; each
remains gated by Devin's per-project / per-action approvals, exactly as
before.

## Rules

1. Default posture for anything unclassified: treat as Category B if it is
   optional reporting, Category C if it could carry project content — and
   ask Devin when classification is ambiguous and consequential.
2. Dependency installation scripts (npm `postinstall`, pip build backends)
   execute arbitrary code with network access: installs happen only for
   authorized projects/dependencies; lockfile integrity verification is
   never disabled to "reduce traffic."
3. New destinations discovered during work get recorded in
   `JAVA1KIND-APPROVED-DESTINATIONS.md` with their category and evidence
   level (Observed / Documented / Expected).
4. Security traffic is exempt from suppression: authentication, vulnerability
   scanning (e.g. `pip-audit` caches were observed), dependency integrity,
   security patching, backup verification, required operational logging.
5. No claim of network isolation is made for this VM: authorized Category A/D
   traffic is continuous (dev servers, tunnels, concurrent builds), and full
   packet-level visibility is not available from inside the environment.

## Observed at audit time (2026-10-28, `ss` snapshot)

- Established: VM → egress proxy `198.19.0.1:3128` (several processes,
  including a Prisma checkpoint child process — Category B, see audit).
- Loopback only: Revenue Sentinel `uvicorn 127.0.0.1:8000`, cloudflared
  local tunnel plumbing (`127.0.0.1:7844`) — authorized project operations.
- No unexpected direct-to-internet sockets were observed; by design, none
  are possible except via the proxy.
