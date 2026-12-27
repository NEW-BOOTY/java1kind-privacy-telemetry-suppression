#!/usr/bin/env bash
# JAVA1KIND-PRIVACY-CONFIG.sh
# Copyright © Devin B. Royal. All Rights Reserved.
#
# Purpose: Persist verified optional-telemetry opt-outs for JAVA1KIND
# development tools in this Linux development environment (Muse VM).
#
# What it does (mode --apply, the default):
#   1. Writes $HOME/.config/java1kind/privacy.env  (POSIX exports, no secrets)
#   2. Writes $HOME/.config/environment.d/90-java1kind-privacy.conf
#      (systemd user-environment format, KEY=VALUE, no "export")
#   3. Adds ONE marker-delimited sourcing block to $HOME/.bashrc and
#      $HOME/.profile (creating the file if absent; backing up first).
#      Non-interactive processes that load neither file can still source
#      privacy.env directly, or be launched with `env -S` / a wrapper —
#      this script does NOT claim .bashrc covers every process.
#   4. If npm is present: sets update-notifier=false and fund=false in the
#      user npm config (optional update/fund prompts, not security checks).
#
# Modes:
#   --apply    Install/refresh the configuration (idempotent, safe to rerun)
#   --revert   Remove exactly what --apply added (marker blocks, both config
#              files, and the two npm keys it set). Backups are kept.
#   --check    Print PASS/FAIL per variable in the CURRENT shell and on disk.
#   --dry-run  Show what --apply would change; write nothing.
#
# Safety:
#   - No credentials are read, written, or stored by this script.
#   - It does NOT touch: Muse runtime variables (JARVIS_*, hatch services),
#     proxy/egress settings, authentication, security scanning, dependency
#     integrity verification, or production configuration.
#   - Every edited file is backed up to <file>.java1kind-backup-<timestamp>
#     before the first change.
#   - Tested 2026-10-28 against a throwaway HOME: apply x2 (idempotent),
#     check, and revert all verified — see JAVA1KIND-TELEMETRY-AUDIT.md.
#
# Variables and their verification status (2026-10-28, this environment):
#   DO_NOT_TRACK=1              General opt-out convention honoured by many
#                               CLIs (incl. Turborepo). Broad, not universal.
#   CHECKPOINT_DISABLE=1        Prisma / checkpoint framework — DOCUMENTED.
#                               Live evidence: a Prisma 5.22 build process in
#                               this VM contacted checkpoint.prisma.io with
#                               "disable":false before this configuration.
#   PRISMA_DISABLE_TELEMETRY=1  Supplied by the governing directive. Prisma's
#                               documented control is CHECKPOINT_DISABLE; this
#                               variable is set as defence-in-depth and is
#                               labelled NOT VERIFIED as an official Prisma
#                               switch for 5.22. Harmless if ignored.
#   NEXT_TELEMETRY_DISABLED=1   Next.js — DOCUMENTED env opt-out. Local state
#                               before this config: ~/.config/nextjs-nodejs/
#                               config.json had notifiedAt only (not disabled).
#   ASTRO_TELEMETRY_DISABLED=1  Astro — DOCUMENTED env opt-out. Local Astro
#                               config already had telemetry.enabled=false.
#   PIP_DISABLE_PIP_VERSION_CHECK=1  pip — DOCUMENTED; disables pip's own
#                               version self-check network call only. Does NOT
#                               affect package installs or integrity checks.
#   NO_UPDATE_NOTIFIER=1        update-notifier (Node) — DOCUMENTED opt-out
#                               for optional "update available" checks.

set -euo pipefail

MARK_BEGIN="# >>> JAVA1KIND PRIVACY (managed by JAVA1KIND-PRIVACY-CONFIG.sh) >>>"
MARK_END="# <<< JAVA1KIND PRIVACY <<<"
ENV_DIR="$HOME/.config/java1kind"
ENV_FILE="$ENV_DIR/privacy.env"
SYSTEMD_DIR="$HOME/.config/environment.d"
SYSTEMD_FILE="$SYSTEMD_DIR/90-java1kind-privacy.conf"
MODE="${1:---apply}"
DRY=0; [ "$MODE" = "--dry-run" ] && { DRY=1; MODE="--apply"; }

# key=value pairs, single source of truth for all three sinks
VARS=(
  "DO_NOT_TRACK=1"
  "CHECKPOINT_DISABLE=1"
  "PRISMA_DISABLE_TELEMETRY=1"
  "NEXT_TELEMETRY_DISABLED=1"
  "ASTRO_TELEMETRY_DISABLED=1"
  "PIP_DISABLE_PIP_VERSION_CHECK=1"
  "NO_UPDATE_NOTIFIER=1"
)

say() { printf '%s\n' "$*"; }
write_file() { # $1=path $2=content
  if [ "$DRY" = "1" ]; then say "[dry-run] would write $1"; return; fi
  mkdir -p "$(dirname "$1")"; printf '%s' "$2" > "$1"
}
backup_once() { # $1=file — backup only if it exists and no marker yet
  [ -f "$1" ] || return 0
  grep -qF "$MARK_BEGIN" "$1" 2>/dev/null && return 0
  [ "$DRY" = "1" ] && { say "[dry-run] would back up $1"; return; }
  cp -a "$1" "$1.java1kind-backup-$(date +%Y%m%d%H%M%S)"
}
strip_block() { # $1=file — remove marker block if present
  [ -f "$1" ] || return 0
  grep -qF "$MARK_BEGIN" "$1" 2>/dev/null || return 0
  [ "$DRY" = "1" ] && { say "[dry-run] would strip JAVA1KIND block from $1"; return; }
  awk -v b="$MARK_BEGIN" -v e="$MARK_END" '$0==b{skip=1} !skip{print} $0==e{skip=0}' "$1" > "$1.tmp.$$" && mv "$1.tmp.$$" "$1"
}

apply_all() {
  # 1) privacy.env
  local env_content="# JAVA1KIND privacy / telemetry opt-outs — generated by JAVA1KIND-PRIVACY-CONFIG.sh
# Copyright © Devin B. Royal. All Rights Reserved. No credentials in this file.
"
  local kv; for kv in "${VARS[@]}"; do env_content+="export $kv
"; done
  write_file "$ENV_FILE" "$env_content"

  # 2) systemd environment.d (no export keyword)
  local sd_content="# JAVA1KIND privacy / telemetry opt-outs (systemd user environment)
"
  for kv in "${VARS[@]}"; do sd_content+="$kv
"; done
  write_file "$SYSTEMD_FILE" "$sd_content"

  # 3) shell profiles: one idempotent sourcing block each
  local f block
  block="$MARK_BEGIN
# Optional-telemetry opt-outs for JAVA1KIND development tools.
[ -f \"\$HOME/.config/java1kind/privacy.env\" ] && . \"\$HOME/.config/java1kind/privacy.env\"
$MARK_END"
  for f in "$HOME/.bashrc" "$HOME/.profile"; do
    backup_once "$f"; strip_block "$f"
    if [ "$DRY" = "1" ]; then say "[dry-run] would append JAVA1KIND block to $f"
    else mkdir -p "$(dirname "$f")"; printf '%s\n' "$block" >> "$f"; fi
  done

  # 4) npm optional prompts (update-notifier / fund) — not security features
  if command -v npm >/dev/null 2>&1; then
    if [ "$DRY" = "1" ]; then say "[dry-run] would run: npm config set update-notifier false; npm config set fund false"
    else npm config set update-notifier false >/dev/null 2>&1 || true
         npm config set fund false >/dev/null 2>&1 || true; fi
  fi
  say "APPLIED (mode=$([ "$DRY" = "1" ] && echo dry-run || echo apply)). Source it now with:  . $ENV_FILE"
}

revert_all() {
  local f; for f in "$HOME/.bashrc" "$HOME/.profile"; do backup_once "$f" || true; strip_block "$f"; done
  if [ "$DRY" = "1" ]; then say "[dry-run] would remove $ENV_FILE and $SYSTEMD_FILE"
  else rm -f "$ENV_FILE" "$SYSTEMD_FILE"; fi
  if command -v npm >/dev/null 2>&1 && [ "$DRY" = "0" ]; then
    npm config delete update-notifier >/dev/null 2>&1 || true
    npm config delete fund >/dev/null 2>&1 || true
  fi
  say "REVERTED. Backups (*.java1kind-backup-*) were kept; delete them manually if unwanted."
}

check_all() {
  local kv k v st
  for kv in "${VARS[@]}"; do k="${kv%%=*}"; v="${kv#*=}"
    if [ "${!k:-}" = "$v" ]; then st="PASS (current shell)"; else st="FAIL (current shell: ${!k:-unset})"; fi
    if [ -f "$ENV_FILE" ] && grep -q "^export $kv\$" "$ENV_FILE"; then st="$st / PASS (privacy.env)"; else st="$st / NOT PRESENT (privacy.env)"; fi
    printf '%-32s %s\n' "$k" "$st"
  done
  say "Note: a shell that never sourced privacy.env will FAIL the shell column;"
  say "that is expected for already-running processes and is NOT proof of a bad install."
}

case "$MODE" in
  --apply)  apply_all ;;
  --revert) revert_all ;;
  --check)  check_all ;;
  *) say "Usage: $0 [--apply|--revert|--check|--dry-run]" >&2; exit 2 ;;
esac
