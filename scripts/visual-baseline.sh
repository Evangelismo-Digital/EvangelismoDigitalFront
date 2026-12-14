#!/usr/bin/env bash
# Regenerates the visual regression baselines (e2e/__screenshots__) in the CI's Playwright image.
# Review every changed PNG before committing: a new baseline is a design decision.
set -euo pipefail
exec "$(dirname "$0")/playwright-docker.sh" --grep @visual --update-snapshots "$@"
