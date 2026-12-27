# JAVA1KIND™ — Privacy Configuration, macOS Version

Copyright © Devin B. Royal. All Rights Reserved.
Status: **PREPARED 2026-10-28 — NOT RUN on the Mac. NOT VERIFIED on macOS.**
Muse cannot run terminal commands on your Mac (it is not paired for shell
access), so you run the steps below yourself. The script's file logic
(apply ×2 idempotent, backups, preserve-existing-config, revert) was tested
on Linux against a simulated Mac home containing your JAVA1KIND `.zshrc`
block; zsh's own loading behaviour was not testable from here.

## What it does on the Mac

Same baseline as the VM, adapted to zsh:

- Writes `~/.config/java1kind/privacy.env` with the 7 baseline variables
  plus `HOMEBREW_NO_ANALYTICS=1` (Homebrew's documented opt-out; your
  recorded setup uses MacPorts, so this one is inert unless Homebrew exists).
- Adds one marker-delimited sourcing block to `~/.zshenv` (zsh reads it for
  **every** invocation — interactive, non-interactive, and scripts, which is
  stronger persistence than bash offers) and to `~/.zshrc`.
- Sets npm `update-notifier=false`, `fund=false` if npm is present.
- Backs up any file before touching it (`*.java1kind-backup-<timestamp>`).
- Reversible at any time with `--revert`.

## What it deliberately does NOT cover on the Mac

- **JetBrains IDEs / Toolbox**: JetBrains anonymous-usage reporting is an
  in-IDE setting (Settings → Appearance & Behaviour → System Settings →
  Data Sharing), not an environment variable. Turn it off there manually;
  no script in this package changes IDE settings. Status: NOT VERIFIED.
- **VS Code / other editors**: not in your recorded Mac inventory; if used,
  telemetry is an in-app setting (`telemetry.telemetryLevel: off`).
- Java/Temurin, SDKMAN, NVM, PostgreSQL, Podman: no optional telemetry
  opt-out was identified for these; nothing is changed. Status: NOT VERIFIED
  beyond "no control found," which is stated as a limitation, not a proof.
- macOS system telemetry / Apple diagnostics: operating-system scope,
  outside this directive's development-environment scope. Unchanged.

## How to run it (when you choose to)

Instructions are in the final report message in this chat, one complete
command per line, with a stop-and-check step first. Do not run it from a
terminal window you need to keep using for something else mid-setup —
variables set in one window do not carry into another; verification happens
in a **new** window, which is exactly what proves `.zshenv` persistence.
