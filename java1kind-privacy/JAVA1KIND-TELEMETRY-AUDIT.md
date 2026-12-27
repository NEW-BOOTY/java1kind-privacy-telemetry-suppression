# JAVA1KIND™ — Telemetry Audit

Copyright © Devin B. Royal. All Rights Reserved.
Audit date: 2026-10-28 (America/Chicago) · Auditor: Muse · Budget: $0
Method: read-only inspection only. No configuration in the real `$HOME` was
changed during this audit. The prepared config script was tested exclusively
against a throwaway HOME in `/tmp` (since deleted).

## Environment inspected

| Item | Finding | Status |
|---|---|---|
| OS | Ubuntu 24.04.5 LTS, kernel 7.0.0-39, x86_64 — this is the Muse VM, **not** Devin's Mac (macOS/Temurin/NVM per his own records; that machine was not inspected) | PASS (scope noted) |
| Languages | Python 3.12.3, Node 24.22.1, Bun 1.4.4. No Java, Go, Rust, Ruby, PHP, or .NET in this VM | PASS |
| Package managers / build | npm 10.9.4, pip 24.0, git, gh 2.102.0, Vercel CLI (`/opt/hatch/bin`). No yarn/pnpm/deno/docker/podman binaries | PASS |
| Workspaces | ~70 top-level entries in `~/workspace`; source scan (node_modules excluded) covered the project tree | PASS |
| Shell config | **No `.bashrc`, `.profile`, `.bash_profile`, or `.zshrc` exists** in this VM's `$HOME` — there is currently no user shell persistence at all, which is itself why the prepared script creates them rather than editing | NOTED |
| Telemetry env vars at audit time | **None set** (no `DO_NOT_TRACK`, `CHECKPOINT_DISABLE`, `NEXT_TELEMETRY_DISABLED`, etc. in the environment) | FAIL → prepared fix |
| Egress | All outbound via `hatch-egress-proxy:3128` with TLS interception; direct sockets fail (prior verified finding, still in force) | PASS (infrastructure) |

## Telemetry services identified

| # | Source | Finding | Status |
|---|---|---|---|
| 1 | Prisma 5.22 Checkpoint | **Live evidence**: during this audit a `changeledger` Prisma child process was running with endpoint `https://checkpoint.prisma.io`, `"disable":false`, `"check_if_update_available":true`. `~/.cache/checkpoint-nodejs/` holds Prisma checkpoint signatures. Prisma references appear in 6+ current projects (and ~25 project trees incl. dependency copies) | **FAIL — active optional telemetry/update-check** |
| 2 | Next.js telemetry | `~/.config/nextjs-nodejs/config.json` = `{"telemetry":{"notifiedAt":…}}` only — never disabled; 6 projects use Next.js | **FAIL — enabled by default** |
| 3 | Astro telemetry | `~/.config/astro/config.json` has `"enabled": false` — already off. An `anonymousId` hash remains stored locally (stored ≠ transmitted, but noted) | PASS |
| 4 | npm update-notifier / fund | `update-notifier=true`, `fund=true` in user npm config | FAIL (minor, optional prompts) |
| 5 | pip version self-check | pip 24.0 default behaviour; no pip config present | FAIL (minor) → `PIP_DISABLE_PIP_VERSION_CHECK=1` prepared |
| 6 | PostHog / Mixpanel / Segment / Amplitude | **None** in any workspace source (node_modules excluded). Apparent hits were inside Angular's own definition files under an unrelated `ts-spaces` tree | PASS |
| 7 | Sentry | Source-level use only in WaiverDesk (`@sentry/node`, `@sentry/nextjs`, `SENTRY_DSN` env-gated). Other hits were dependency-tree copies inside other projects' `node_modules` / build traces, not those projects' own code | PASS, conditional on Policy rule 7 |
| 8 | Production-site analytics (not dev telemetry) | Vercel Analytics + Google Analytics in SecondSniff/groomloop-site; Cloudflare Web Analytics beacon in 8 site projects; LinkedIn Insight + FormSubmit on the public sites (already disclosed on the live privacy page 2026-10-27); Resend in ~14 projects; Stripe.js where payments exist | NOTED — Category D, unchanged |
| 9 | Muse runtime telemetry (`JARVIS_*`, `/run/hatch/telemetry/…`) | Present by design; Muse essential control services | EXCLUDED per directive — not touched |

## Verification performed

| Check | Result | Status |
|---|---|---|
| Config script dry-run on throwaway HOME | Wrote nothing; listed all planned changes | PASS |
| Config script apply ×2 on throwaway HOME | Idempotent: exactly 1 marker block per file; pre-existing `.bashrc` line preserved; timestamped backups created | PASS |
| Config script `--check` with `privacy.env` sourced | All 7 variables PASS (shell + file) | PASS |
| Config script `--check` in a clean shell | Shell column honestly FAIL (unset), file column PASS — proves the check does not overclaim for non-sourcing processes | PASS |
| Config script `--revert` on throwaway HOME | Marker blocks, `privacy.env`, and systemd conf removed; pre-existing content intact | PASS |
| Representative commands with config sourced | `node --version`, `python3 --version`, `npm --version` all normal; `npm config get update-notifier` → `false`, `fund` → `false` | PASS |
| Socket snapshot (`ss`) of the real VM | Egress only via proxy `198.19.0.1:3128`; rest loopback (uvicorn, cloudflared). No unexpected direct destinations — none are possible except via the proxy | PASS (within visibility limits) |
| Real-`$HOME` adoption | **Not performed** — awaiting Devin's explicit approval naming that scope | BLOCKED (owner approval) |
| Suppression proof for Prisma/Next in *already-running* builds | Running processes cannot adopt env vars retroactively; concurrent builds (changeledger, dropmuse, eventencore, restocksignal) were in flight during the audit and were not interrupted | NOT VERIFIED |
| Full traffic capture (pcap/firewall logs) | Not available inside this VM | NOT VERIFIED — limitation, stated plainly |

## Adoption Addendum — 2026-10-28 (authorized by Devin, in-chat, same day)

Scope applied exactly as authorized: VM `$HOME`, user-level shell/environment
config, the two audited npm settings. Nothing else was changed; running
builds were not interrupted.

**Files modified (complete list):**

| File | Before | After |
|---|---|---|
| `~/.config/java1kind/privacy.env` | absent | created (7 exports) |
| `~/.config/environment.d/90-java1kind-privacy.conf` | absent | created (7 KEY=VALUE lines) |
| `~/.bashrc` | absent | created with the single marker block only |
| `~/.profile` | absent | created with the single marker block only |
| `~/.npmrc` | absent | created by npm with `update-notifier=false`, `fund=false` |

No backups were needed for these five (all were absent beforehand; revert
restores that exact state, proven below). Backups *are* created automatically
for any pre-existing file in future runs and on other machines (Mac script).

**Post-adoption verification:**

| Check | Evidence | Status |
|---|---|---|
| Persistence | All 5 files present with expected content | PASS |
| Idempotency on real `$HOME` | Second `--apply`: exactly 1 marker block in `.bashrc` and `.profile` | PASS |
| Rollback on real `$HOME` | `--revert` removed both config files, stripped markers (count 0), npm `update-notifier` returned to `true`; subsequent `--apply` restored everything | PASS |
| Interactive inheritance | Shell sourcing `.bashrc` shows all variables `=1` | PASS |
| Login-shell inheritance | `bash -l` shows variables set via `.profile` | PASS |
| Non-interactive inheritance | Clean env + sourcing `privacy.env` works; `systemctl --user` bus is **unavailable in this VM**, so `environment.d` runtime pickup by user services is configured-but-**NOT VERIFIED** | PASS (shell paths) / NOT VERIFIED (systemd user services) |
| Prisma suppression (config + code) | Installed Prisma 5.22 code literally returns `{status:"disabled"}` when `CHECKPOINT_DISABLE` is set (`prisma/build/index.js`); new-process `prisma --version` ran correctly, checkpoint cache mtimes unchanged, no checkpoint child process observed | PASS (configuration & installed-code level) |
| Prisma suppression (network) | No packet capture exists in this VM | NOT VERIFIED |
| Next.js opt-out | Installed Next code reads `NEXT_TELEMETRY_DISABLED` from `process.env` (`next/dist/telemetry/storage.js`); new-process `next --version` → v14.2.35 OK | PASS |
| Astro opt-out | Installed `@astrojs/telemetry` reads `ASTRO_TELEMETRY_DISABLED`; Astro config already `enabled:false`; new-process `astro --version` → v4.16.19 OK | PASS |
| npm / pip | `update-notifier=false`, `fund=false`; npm 10.9.4, pip 24.0, Node 24.22.1, Python 3.12.3 all function in new processes | PASS |
| Development functionality | Representative commands above all succeeded; pre-existing dev servers/builds still running after adoption | PASS |
| Production unchanged | No production service, site, DNS, billing, cloud, or Muse runtime setting was touched; the only writes were the 5 files above | PASS |

**Mac version:** `JAVA1KIND-PRIVACY-CONFIG-MAC.sh` + `JAVA1KIND-PRIVACY-MAC.md`
prepared (zsh `.zshenv`/`.zshrc` sinks, `HOMEBREW_NO_ANALYTICS` extra,
JetBrains/VS Code telemetry documented as manual in-app settings). Script
file-logic tested against a simulated Mac home; **not run on the Mac and
NOT VERIFIED on macOS.**

## Development functionality affected

None during the audit (read-only). Expected effect of adoption: none on
builds/tests beyond silencing checkpoint/update checks and telemetry posts;
package installs, integrity verification, auth, and security scanning are
untouched by design. Astro/Next/Prisma CLIs remain fully functional with
their opt-outs — these are the vendors' own documented switches.

## Unresolved privacy risks

1. **Adoption pending** — until Devin approves applying the script to the
   real `$HOME`, Prisma Checkpoint and Next.js telemetry remain active in
   every *new* process too.
2. **Already-running processes** keep their inherited environment until they
   exit; adoption is not retroactive.
3. **Devin's Mac** (his primary workstation per his records: JetBrains,
   Temurin, NVM Node, SDKMAN) is **not covered** by this audit — IDE
   extensions and AI coding tools there were not inspected. A separate
   Mac-side pass (using his paste-safe terminal format) is the follow-up.
4. **AI-model transmission is structural**: work done through Muse sends
   the context Devin provides to the model. Governed by the service
   relationship and his standing instructions (non-confidential summaries
   externally, no proprietary disclosure without authorization) — not by
   telemetry switches.
5. **Install scripts** (`postinstall` etc.) run arbitrary code on every
   dependency install; telemetry opt-outs do not constrain them. Mitigation
   remains process discipline (authorized installs, lockfiles), recorded in
   the egress policy.
6. **Stored identifiers**: Astro's stored `anonymousId` and Prisma's
   checkpoint cache signatures remain on disk (local artefacts, not ongoing
   transmission). Deleting them was out of scope for a read-only audit;
   the prepared script does not delete caches.
7. Production-site analytics (Category D) were inventoried, not judged —
   any change there is a separate, per-site decision for Devin.
