#!/usr/bin/env bash
# Pre-push quality gate: lint -> unit (+ coverage) -> e2e -> mutation (changed lines only).
# Usage: scripts/prepush.sh [base-ref]   (default: merge-base with origin/main)
# Env:   PREPUSH_ONLY=lint|unit|e2e|mutation  re-run a single step after fixing it
#        PREPUSH_DRYRUN=1                     print the plan and mutation scope only
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"

base="${1:-}"
if [ -z "$base" ]; then
  base="$(git merge-base HEAD origin/main 2>/dev/null || git merge-base HEAD main)"
fi
only="${PREPUSH_ONLY:-}"
branch="$(git rev-parse --abbrev-ref HEAD)"

# The Next.js migration branch ships without the mutation step: mutation testing was put out of scope
# for that migration with the user's explicit approval (docs/nextjs-migration-plan.md). Every other
# branch keeps the full gate.
MUTATION_SUSPENDED_BRANCHES="feat/nextjs-migration"

step() { [ -z "$only" ] || [ "$only" = "$1" ]; }
banner() { printf '\n=== [prepush] %s ===\n' "$1"; }

echo "[prepush] base: $base  head: $(git rev-parse --short HEAD)  branch: $branch"
if [ -n "${PREPUSH_DRYRUN:-}" ]; then
  echo "[prepush] steps: lint (eslint --max-warnings 0 + tsc) | unit (vitest + coverage gate) | e2e (playwright: full matrix in Docker, Chromium only without it) | mutation (stryker, changed src lines)"
  npx tsx scripts/mutation-gate.ts "$base" --dry-run
  exit 0
fi

if step lint; then
  banner "lint"
  npx eslint . --max-warnings 0
  npm run typecheck
fi
if step unit; then
  banner "unit"
  npx vitest run --coverage
fi
if step e2e; then
  banner "e2e"
  if command -v docker >/dev/null 2>&1 && docker info >/dev/null 2>&1; then
    # Every engine, the 9 viewports and the visual baselines, as CI runs them.
    scripts/playwright-docker.sh
  else
    echo "[prepush] Docker unavailable: running the Chromium projects only (Firefox/WebKit and visual baselines need Docker)."
    npx playwright test --project=desktop --project=tablet --project=mobile --project='screen-chromium-*' --grep-invert @visual
  fi
fi
if step mutation; then
  banner "mutation"
  if [[ " $MUTATION_SUSPENDED_BRANCHES " == *" $branch "* ]]; then
    echo "[prepush] mutation step suspended on $branch (approved for the Next.js migration)."
  else
    npx tsx scripts/mutation-gate.ts "$base"
  fi
fi

echo; echo "[prepush] gate passed"
