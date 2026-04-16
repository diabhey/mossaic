#!/usr/bin/env bash
#
# scripts/seed-neon.sh — Apply the mossaic Neon schema.
#
# Idempotent: re-running is safe, all DDL uses IF NOT EXISTS.
#
# Resolves the connection string in this order:
#   1. positional arg: ./scripts/seed-neon.sh 'postgres://...'
#   2. DATABASE_URL already exported in the shell
#   3. DATABASE_URL from ./.env at the repo root

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "${SCRIPT_DIR}/.." && pwd)"
SQL_FILE="${SCRIPT_DIR}/seed-neon.sql"
ENV_FILE="${REPO_ROOT}/.env"

URL="${1:-${DATABASE_URL:-}}"

if [[ -z "$URL" && -f "$ENV_FILE" ]]; then
  # Extract DATABASE_URL from .env without sourcing the whole file
  # (sourcing would execute arbitrary shell sitting in .env). Strip
  # optional surrounding quotes and inline comments after the value.
  URL="$(
    grep -E '^[[:space:]]*DATABASE_URL[[:space:]]*=' "$ENV_FILE" \
      | tail -n 1 \
      | sed -E 's/^[[:space:]]*DATABASE_URL[[:space:]]*=[[:space:]]*//' \
      | sed -E 's/[[:space:]]+#.*$//' \
      | sed -E 's/^"(.*)"$/\1/; s/^'\''(.*)'\''$/\1/'
  )"
fi

if [[ -z "$URL" ]]; then
  cat >&2 <<EOF
ERROR: no connection string.

Set DATABASE_URL in ${ENV_FILE}, or pass one of:
  DATABASE_URL='postgres://...' ./scripts/seed-neon.sh
  ./scripts/seed-neon.sh 'postgres://...'

The role must have write privileges to create tables.
EOF
  exit 1
fi

if ! command -v psql &>/dev/null; then
  echo "ERROR: psql not found. Install postgresql-client or libpq." >&2
  exit 1
fi

if [[ ! -f "$SQL_FILE" ]]; then
  echo "ERROR: $SQL_FILE not found." >&2
  exit 1
fi

echo "Applying schema from $(basename "$SQL_FILE")..."
psql "$URL" -v ON_ERROR_STOP=1 -f "$SQL_FILE"

echo ""
echo "Verifying..."
psql "$URL" -v ON_ERROR_STOP=1 -c "\dt"

echo ""
echo "Done."
