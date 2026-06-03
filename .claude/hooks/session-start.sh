#!/bin/bash
# Installs JS dependencies so tests, typecheck, and lint work in
# Claude Code on the web sessions. Idempotent and non-interactive.
set -euo pipefail

# Only run in the remote (web) environment.
if [ "${CLAUDE_CODE_REMOTE:-}" != "true" ]; then
  exit 0
fi

cd "${CLAUDE_PROJECT_DIR:-.}"

# Prefer the lockfile-faithful install; fall back to npm install if needed.
npm ci || npm install
