# JAVA1KIND™ — Telemetry Policy

Copyright © Devin B. Royal. All Rights Reserved.
Version 1.0 — 2026-10-28 · Owner: Devin B. Royal · Budget: $0
Scope of this document: the Muse Linux development VM (Ubuntu 24.04) where
JAVA1KIND workspaces live. Devin's Mac is a separate environment and is
**NOT VERIFIED** by this policy's audit (see JAVA1KIND-TELEMETRY-AUDIT.md).

## 1. Principle

Privacy first / minimum necessary network access. JAVA1KIND source code,
architecture, algorithms, documentation, credentials, and IP are proprietary.
Optional development telemetry is disabled wherever the installed tool
officially supports an opt-out. External transmission of proprietary project
information requires explicit authorization from Devin.

## 2. Rules

1. **Opt-outs must be real.** Only documented controls for the installed tool
   version may be used. Invented flags or config keys are prohibited.
2. **Environment variables are not universal.** `DO_NOT_TRACK`,
   `CHECKPOINT_DISABLE`, `NEXT_TELEMETRY_DISABLED`, etc. each bind only to
   tools that honour them. Setting a variable is never, by itself, a claim
   that "all telemetry is disabled."
3. **Separate transmission paths stay governed separately** (§5 of the
   governing directive): AI model requests, git remotes, cloud builds,
   error-reporting SDKs, dependency install scripts, browser extensions, and
   connected applications each need their own authorization. A telemetry
   opt-out does not cover any of them.
4. **Never disabled by this policy:** required authentication, security
   monitoring, vulnerability scanning, dependency integrity verification,
   backup verification, required operational logging, security patch
   management — and Muse's own essential control services (runtime,
   egress proxy, approval system). Those are infrastructure, not optional
   product telemetry.
5. **No credentials** are ever stored in telemetry/privacy configuration
   files.
6. **New tools/dependencies:** before introduction, review telemetry
   behaviour and privacy documentation, disable optional telemetry, identify
   required external connections, and record residual risk in the audit file.
   Do not silently install tools that require unnecessary transmission of
   proprietary data.
7. **Error reporting is opt-in per project.** Sentry (or similar) may be
   present in a project only env-gated (e.g. active only when a DSN is
   explicitly configured), never silently enabled, and never in a build that
   ships to a customer without Devin's authorization for that project.

## 3. Approved opt-out configuration

Implemented by `JAVA1KIND-PRIVACY-CONFIG.sh` (idempotent, reversible,
tested). Variables, sinks, and verification status are listed in the script
header and the audit. Sinks: `~/.config/java1kind/privacy.env`,
`~/.config/environment.d/90-java1kind-privacy.conf`, and a marker-delimited
sourcing block in `~/.bashrc` / `~/.profile`, plus npm
`update-notifier=false` / `fund=false`.

**Adoption status: ADOPTED 2026-10-28** under Devin's explicit in-chat
authorization naming this scope (VM `$HOME`, `~/workspace`, user-level shell
and environment config, and the two audited npm settings). Applied, verified,
rollback-tested and re-applied the same day — evidence in the audit's
Adoption Addendum. This configuration is now the **default privacy baseline
for future JAVA1KIND projects created inside this VM**. Processes already
running at adoption time kept their inherited environment until restarted,
per Devin's condition 5.

## 4. Known per-tool state at audit time (2026-10-28)

| Tool | State | Status |
|---|---|---|
| Prisma 5.22 (multiple projects) | Checkpoint/update-check **active** — live process observed contacting `checkpoint.prisma.io` with `"disable":false` | FAIL — fix is `CHECKPOINT_DISABLE=1` (prepared) |
| Next.js (6 projects) | Telemetry not disabled; `~/.config/nextjs-nodejs/config.json` shows only `notifiedAt` | FAIL — fix is `NEXT_TELEMETRY_DISABLED=1` (prepared) |
| Astro (4 projects) | `telemetry.enabled=false` already in `~/.config/astro/config.json`; an `anonymousId` value remains stored on disk | PASS (transmission) / note on stored ID |
| npm 10.9.4 | `update-notifier=true`, `fund=true` (optional prompts) | FAIL (minor) — fix prepared in script |
| PostHog / Mixpanel / Segment / Amplitude | **None found** in any workspace source (node_modules excluded) | PASS |
| Sentry | Only WaiverDesk source: `@sentry/node`, `@sentry/nextjs`, env-gated by `SENTRY_DSN` | PASS with rule 7 |
| Vercel Analytics + Google Analytics | Present in SecondSniff / groomloop-site **production websites** — Category D production analytics, not dev telemetry; governed by those sites' own authorization, already partially disclosed | NOTED — not changed by this policy |
| Cloudflare Web Analytics beacon | Present in 8 website projects (production sites) | NOTED — Category D |
| pip 24.0 | No telemetry; version self-check exists | Opt-out prepared (`PIP_DISABLE_PIP_VERSION_CHECK=1`) |
| Bun 1.4.4, git, gh 2.102.0 | No optional telemetry control identified/needed | PASS / NOT VERIFIED for gh update checks |

## 5. Enforcement for future workspaces

Every new JAVA1KIND workspace in this VM should be created with the privacy
environment sourced (once adopted), and its dependencies reviewed against §2.6
before first install. The audit file is the living record; update it when a
new tool, SDK, or destination appears.

## 6. Limitations

This VM's outbound traffic is forced through the Muse egress proxy; there
is no host-firewall or packet-capture access from inside this environment,
so verification is by configuration state, process inspection, and socket
listing (`ss`) — not by full traffic capture. Claims are labelled
accordingly in the audit.
