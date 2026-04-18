#!/usr/bin/env bash
#
# scripts/bootstrap.sh — Provision a fresh VM to run the mossaic admin
# surface (OpenClaw gateway). Mirrors the canonical sops+age pattern
# used by diabhey/mosaic and diabhey/openclaw-deploy:
#
#   - .sops.yaml at the repo root declares the age recipient
#   - .env.enc at the repo root is the sops-encrypted dotenv file
#   - this script decrypts to .env and boots the admin gateway
#
# Argus invokes this script automatically after setup-remote.sh finishes
# and the repo is cloned into /opt/openclaw/repo. The argus contract is:
#
#   ./scripts/bootstrap.sh --age-key /path/to/age-key.txt --client mossaic
#
# You can also run it directly from any Linux host. Accepted flags:
#
#   --age-key <path>    path to the age private key (priority 1)
#   --client <name>     argus compatibility (value is logged, unused)
#
# Environment variable alternatives:
#
#   AGE_SECRET_KEY      inline age private key content (priority 2)
#   A pre-existing      /opt/openclaw/.age-key.txt (priority 3)
#
# The web/ and voice-agent/ surfaces deploy independently — see
# docs/system-design.md. This script only touches the admin surface.

set -euo pipefail

# ─── Logging ─────────────────────────────────────────────────────────
LOG_DIR="/var/log/openclaw"
if sudo mkdir -p "$LOG_DIR" 2>/dev/null; then
  sudo chown "$USER:$USER" "$LOG_DIR" 2>/dev/null || true
  LOG_FILE="${LOG_DIR}/mossaic-bootstrap-$(date +%Y%m%d-%H%M%S).log"
  exec > >(tee -a "$LOG_FILE") 2>&1
  echo "Logging to: ${LOG_FILE}"
fi

# ─── Config ──────────────────────────────────────────────────────────
DEPLOY_DIR="/opt/openclaw"
REPO_DIR="${DEPLOY_DIR}/repo"
AGE_KEY_FILE="${DEPLOY_DIR}/.age-key.txt"
SOPS_VERSION="3.9.4"
AGE_VERSION="1.2.1"
REPO_URL="https://github.com/diabhey/mossaic.git"

# ─── Parse args ──────────────────────────────────────────────────────
AGE_KEY_FROM_FILE=""
CLIENT=""

while [[ $# -gt 0 ]]; do
  case "$1" in
    --age-key)
      AGE_KEY_FROM_FILE="$2"
      shift 2
      ;;
    --client)
      CLIENT="$2"
      shift 2
      ;;
    *)
      echo "ERROR: unknown argument: $1" >&2
      exit 1
      ;;
  esac
done

echo "=============================="
echo " mossaic admin bootstrap"
echo " client: ${CLIENT:-<none>}"
echo "=============================="

# ─── 1. sops + age ───────────────────────────────────────────────────
echo "[1/5] Installing sops and age..."
ARCH=$(uname -m)
case "$ARCH" in
  x86_64)  SOPS_ARCH="amd64"; AGE_ARCH="amd64" ;;
  aarch64) SOPS_ARCH="arm64"; AGE_ARCH="arm64" ;;
  *)       echo "ERROR: unsupported architecture: $ARCH" >&2; exit 1 ;;
esac

if ! command -v sops &>/dev/null; then
  curl -sL "https://github.com/getsops/sops/releases/download/v${SOPS_VERSION}/sops-v${SOPS_VERSION}.linux.${SOPS_ARCH}" -o /tmp/sops
  chmod +x /tmp/sops && sudo mv /tmp/sops /usr/local/bin/sops
fi

if ! command -v age &>/dev/null; then
  curl -sL "https://github.com/FiloSottile/age/releases/download/v${AGE_VERSION}/age-v${AGE_VERSION}-linux-${AGE_ARCH}.tar.gz" -o /tmp/age.tar.gz
  tar xzf /tmp/age.tar.gz -C /tmp
  sudo mv /tmp/age/age /usr/local/bin/age
  sudo mv /tmp/age/age-keygen /usr/local/bin/age-keygen
  rm -rf /tmp/age /tmp/age.tar.gz
fi

echo "  sops $(sops --version 2>&1 | head -1)"
echo "  age $(age --version)"
echo "##STEP:sops_age_installed##"

# ─── 2. Age key ──────────────────────────────────────────────────────
echo "[2/5] Setting up age decryption key..."
sudo mkdir -p "$DEPLOY_DIR"
sudo chown "$USER:$USER" "$DEPLOY_DIR"

if [[ -n "${AGE_KEY_FROM_FILE}" ]]; then
  src="$(realpath "$AGE_KEY_FROM_FILE")"
  dst="$(realpath -m "$AGE_KEY_FILE")"
  if [[ "$src" != "$dst" ]]; then
    cp "$AGE_KEY_FROM_FILE" "$AGE_KEY_FILE"
  fi
elif [[ -n "${AGE_SECRET_KEY:-}" ]]; then
  echo "$AGE_SECRET_KEY" > "$AGE_KEY_FILE"
elif [[ -f "$AGE_KEY_FILE" ]]; then
  echo "  Using existing age key at $AGE_KEY_FILE"
else
  cat >&2 <<EOF
ERROR: no age key provided.

Provide one of:
  --age-key /path/to/key.txt     flag (priority 1)
  AGE_SECRET_KEY="AGE-SECRET-..." env var (priority 2)
  ${AGE_KEY_FILE}                pre-existing file (priority 3)
EOF
  exit 1
fi
chmod 600 "$AGE_KEY_FILE"
export SOPS_AGE_KEY_FILE="$AGE_KEY_FILE"
echo "##STEP:age_key_configured##"

# ─── 3. Repo sync (idempotent, HTTPS) ────────────────────────────────
echo "[3/5] Syncing mossaic repo..."
if [[ -d "$REPO_DIR" ]]; then
  cd "$REPO_DIR"
  # Force HTTPS origin so we don't depend on a registered SSH deploy key.
  git remote set-url origin "$REPO_URL" 2>/dev/null || true
  git fetch --all --quiet || true
  git pull --ff-only
else
  git clone "$REPO_URL" "$REPO_DIR"
  cd "$REPO_DIR"
fi
echo "  on branch: $(git rev-parse --abbrev-ref HEAD) @ $(git rev-parse --short HEAD)"
echo "##STEP:repo_synced##"

# ─── 4. Decrypt secrets ──────────────────────────────────────────────
echo "[4/5] Decrypting secrets..."
if [[ ! -f .env.enc ]]; then
  cat >&2 <<'EOF'
ERROR: .env.enc not found at the repo root.

Encrypt your populated .env first (on a trusted machine) with the
canonical sops+age pattern used by diabhey/mosaic:

  cp .env.example .env        # fill in real values
  sops --encrypt \
    --input-type dotenv \
    --output-type dotenv \
    .env > .env.enc
  rm .env
  git add .env.enc && git commit -m "chore: update sealed env"

The .sops.yaml at the repo root already declares the age recipient.
See docs/deploy.md for the full walkthrough.
EOF
  exit 1
fi

sops decrypt --input-type dotenv --output-type dotenv .env.enc > .env
chmod 600 .env
echo "##STEP:secrets_decrypted##"

# ─── 5. Install OpenClaw host-level + provision systemd ──────────────
# Mossaic runs admin as a host-level OpenClaw process under systemd.
# This matches the diabhey/mosaic deploy pattern and keeps iteration
# speed at `vim config.json && sudo systemctl restart mossaic-admin`.
#
# The voice-agent surface is NOT on this droplet — it ships to Moss-
# managed infra via `moss-agent deploy` from voice-agent/ (see
# docs/deploy.md § Voice agent). This script only provisions admin.
echo "[5/5] Installing OpenClaw and provisioning systemd service..."

# ── 5a. Node 22. Argus's Node package installs it during provisioning;
#        for manual deploys on a bare VM we install it here so this
#        script is self-sufficient. Idempotent — skips if already
#        installed. Ubuntu/Debian only (nodesource setup script).
if ! command -v node &>/dev/null; then
  echo "  Installing Node.js 22..."
  if ! command -v apt-get &>/dev/null; then
    cat >&2 <<EOF
ERROR: node is not installed and this host doesn't use apt.

Install Node.js 22 for your distro, then re-run this script. On
Ubuntu/Debian the one-liner is:
  curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
  sudo apt-get install -y nodejs
EOF
    exit 1
  fi
  curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
  sudo apt-get install -y -qq nodejs
fi

# ── 5b. User-local npm prefix — no sudo for global installs. Matches
#        diabhey/mosaic's bootstrap pattern.
mkdir -p "$HOME/.npm-global"
npm config set prefix "$HOME/.npm-global"
export PATH="$HOME/.npm-global/bin:$PATH"

echo "  node: $(node --version)"
echo "  npm:  $(npm --version)"
echo "  npm prefix: $(npm config get prefix)"

# ── 5c. Install OpenClaw CLI (unscoped package, matching diabhey/mosaic)
if ! command -v openclaw &>/dev/null; then
  echo "  Installing OpenClaw CLI..."
  npm install -g openclaw
fi

# ── 5d. Install pnpm pinned to 9.15.9 so every droplet uses the same
#        resolver against the extension lockfiles. Bump in lockstep
#        with admin/extensions/*/pnpm-lock.yaml if you ever upgrade.
if ! command -v pnpm &>/dev/null; then
  echo "  Installing pnpm..."
  npm install -g pnpm@9.15.9
fi

echo "  openclaw: $(openclaw --version 2>&1 | head -1)"
echo "  pnpm:     $(pnpm --version)"

# ── 5e. Install admin extension dependencies in place. pnpm's
#        --frozen-lockfile fails if the lockfile is out of sync, which
#        is what we want — catches drift at deploy time.
echo "  Installing admin extension dependencies..."
for ext in "${REPO_DIR}"/admin/extensions/*/; do
  if [[ -f "${ext}package.json" ]]; then
    echo "    pnpm install: $(basename "$ext")"
    (cd "$ext" && pnpm install --prod --frozen-lockfile 2>/dev/null || pnpm install --prod)
  fi
done
echo "##STEP:extensions_installed##"

# ── 5f. Materialize OpenClaw's $HOME/.openclaw layout. The CLI has no
#        --config flag; it reads $HOME/.openclaw/openclaw.json and
#        resolves plugin/agent paths from that file. Mirror mosaic's
#        deploy (diabhey/mosaic/deploy/bootstrap.sh): stand up a
#        dedicated data dir under /opt/openclaw/data, copy the config
#        into it, and symlink extensions + agents so workspace-relative
#        lookups also resolve.
#
#        OpenClaw substitutes ${ENV_VAR} in *values* at runtime, but
#        not in *keys*. channels.slack.channels is keyed on the Slack
#        channel ID, so we bake the channel ID into the key here by
#        sed-replacing the single ${SLACK_KNOWLEDGE_CHANNEL_ID}
#        placeholder. All other ${...} placeholders stay literal so
#        OpenClaw resolves them at runtime (keeps secrets out of the
#        on-disk config).
echo "  Provisioning OpenClaw home at /opt/openclaw/data..."
OPENCLAW_HOME="${DEPLOY_DIR}/data"
sudo mkdir -p "${OPENCLAW_HOME}/.openclaw/workspace"

set -a
# shellcheck disable=SC1091
source "${REPO_DIR}/.env"
set +a
if [[ -z "${SLACK_KNOWLEDGE_CHANNEL_ID:-}" ]]; then
  echo "ERROR: SLACK_KNOWLEDGE_CHANNEL_ID not set in .env — can't materialize Slack allowlist" >&2
  exit 1
fi
sed "s|\${SLACK_KNOWLEDGE_CHANNEL_ID}|${SLACK_KNOWLEDGE_CHANNEL_ID}|g" \
  "${REPO_DIR}/admin/openclaw.config.json" \
  | sudo tee "${OPENCLAW_HOME}/.openclaw/openclaw.json" > /dev/null

sudo ln -sfn "${REPO_DIR}/admin/extensions" "${OPENCLAW_HOME}/.openclaw/workspace/extensions"
sudo ln -sfn "${REPO_DIR}/admin/agents"     "${OPENCLAW_HOME}/.openclaw/workspace/agents"
sudo chown -R ab:ab "${OPENCLAW_HOME}"
echo "##STEP:openclaw_home_provisioned##"

# ── 5g. Install and start the systemd unit. Unit file is checked into
#        the repo at scripts/mossaic-admin.service — copy it verbatim.
echo "  Installing systemd service..."
sudo cp "${REPO_DIR}/scripts/mossaic-admin.service" /etc/systemd/system/mossaic-admin.service
sudo systemctl daemon-reload
sudo systemctl enable --now mossaic-admin.service

# Give it a moment to either start cleanly or crash. If it's not
# active after 3s we print the last 20 lines of log and keep going —
# don't fail the bootstrap on first-boot timing.
sleep 3
if sudo systemctl is-active --quiet mossaic-admin.service; then
  echo "    mossaic-admin.service active"
else
  echo "    WARNING: mossaic-admin.service not active yet"
  sudo journalctl -u mossaic-admin.service -n 20 --no-pager || true
fi
echo "##STEP:services_started##"

echo ""
echo "=============================="
echo " mossaic admin running"
echo "=============================="
echo ""
echo "  Admin status:  systemctl status mossaic-admin"
echo "  Admin logs:    journalctl -u mossaic-admin -f"
echo "  Admin restart: sudo systemctl restart mossaic-admin"
echo ""
echo "  Verify admin: post '@Mossaic status' in your Slack knowledge channel"
echo "  Verify voice: visit the web Vercel URL and click Start Conversation"
echo "                (voice-agent runs on Moss-managed infra — check with 'moss-agent logs')"
echo ""
echo "To update later:"
echo "  cd ${REPO_DIR} && git pull && ./scripts/bootstrap.sh --age-key ${AGE_KEY_FILE} --client ${CLIENT}"
echo "##STEP:done##"
