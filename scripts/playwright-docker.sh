#!/usr/bin/env bash
# Runs Playwright inside the official image the CI uses, so Firefox/WebKit work without host libraries and
# screenshots match the committed baselines byte for byte (same fonts, same rendering).
#   scripts/playwright-docker.sh [playwright test args...]
set -euo pipefail
cd "$(dirname "$0")/.."
VERSION=$(node -p "require('@playwright/test/package.json').version")
exec docker run --rm --ipc=host --init \
  -u "$(id -u):$(id -g)" -e HOME=/tmp -e CI="${CI:-}" -e E2E_SKIP_BUILD="${E2E_SKIP_BUILD:-}" \
  -e NEXT_TELEMETRY_DISABLED=1 -e PLAYWRIGHT_JSON_OUTPUT_NAME="${PLAYWRIGHT_JSON_OUTPUT_NAME:-}" \
  -v "$PWD":/work -w /work \
  "mcr.microsoft.com/playwright:v${VERSION}-noble" \
  npx playwright test "$@"
