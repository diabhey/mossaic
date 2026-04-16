#!/usr/bin/env bash
# Wrapper so `moss-agent` picks up voice-agent/.env without sourcing it
# into your shell. Pass any subcommand as-is: deploy, logs, status, …
#
# Usage:
#   ./deploy.sh deploy
#   ./deploy.sh logs
set -euo pipefail

cd "$(dirname "$0")"

if [[ ! -f .env ]]; then
  echo "voice-agent/.env not found — copy .env.example and fill it." >&2
  exit 1
fi

set -a
# shellcheck disable=SC1091
source .env
set +a

exec moss-agent "$@"
