#!/usr/bin/env bash
#
# scripts/bootstrap.sh — Provision a fresh VM to run the mossaic admin
# surface (OpenClaw gateway + Redis). Mirrors the canonical sops+age
# pattern used by diabhey/mosaic and diabhey/openclaw-deploy:
#
#   - .sops.yaml at the repo root declares the age recipient
#   - .env.enc at the repo root is the sops-encrypted dotenv file
#   - this script decrypts to .env and boots the admin containers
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
#   --mode <docker>     reserved for future native mode (docker is default)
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
MODE="docker"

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
    --mode)
      MODE="$2"
      if [[ "$MODE" != "docker" ]]; then
        echo "ERROR: only --mode docker is supported (got '$MODE')" >&2
        exit 1
      fi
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
echo " client: ${CLIENT:-<none>}  mode: ${MODE}"
echo "=============================="

# ─── 1. Docker ───────────────────────────────────────────────────────
# Argus's setup-remote.sh already installs Docker, but this script must
# also work when run directly on a host that only has curl + bash.
if ! command -v docker &>/dev/null; then
  echo "##STEP:installing_docker##"
  echo "[1/6] Installing Docker..."
  curl -fsSL https://get.docker.com | sh
  sudo systemctl enable --now docker
  sudo usermod -aG docker "$USER"
  echo "  Docker installed. You may need to log out/in for group changes."
else
  echo "[1/6] Docker already installed."
fi

if ! docker compose version &>/dev/null; then
  echo "  Installing Docker Compose v2 plugin..."
  sudo apt-get update -qq && sudo apt-get install -y -qq docker-compose-plugin
fi
echo "##STEP:docker_ready##"

# ─── 2. sops + age ───────────────────────────────────────────────────
echo "[2/6] Installing sops and age..."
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

# ─── 3. Age key ──────────────────────────────────────────────────────
echo "[3/6] Setting up age decryption key..."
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

# ─── 4. Repo sync (idempotent, HTTPS) ────────────────────────────────
echo "[4/6] Syncing mossaic repo..."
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

# ─── 5. Decrypt secrets ──────────────────────────────────────────────
echo "[5/6] Decrypting secrets..."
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

# ─── 6. Boot admin + voice-agent + redis ────────────────────────────
# admin       = OpenClaw gateway on Slack Socket Mode.
# voice-agent = Python worker holding a long-lived WebSocket to the
#               Moss voice runtime. `moss-voice-agent-manager@1.0.0b14`
#               ships no `moss-agent` console_script — the deploy path
#               is just "run `python agent.py start` somewhere the
#               process stays up and can reach the Moss platform",
#               which is what the Dockerfile CMD does.
# redis       = session adapter + rate limiter backend for admin.
echo "[6/6] Starting admin + voice-agent services (docker compose)..."

docker compose pull redis || true
docker compose build admin voice-agent
docker compose up -d admin redis voice-agent

echo ""
echo "##STEP:services_started##"
echo "=============================="
echo " mossaic admin + voice-agent running"
echo "=============================="
echo ""
docker compose ps admin redis voice-agent
echo ""
echo "  Admin logs:        docker compose logs -f admin"
echo "  Voice-agent logs:  docker compose logs -f voice-agent"
echo "  Verify admin:      post '@Mossaic status' in your Slack knowledge channel"
echo "  Verify voice:      visit the web Vercel URL and click Start Conversation"
echo ""
echo "To update later:"
echo "  cd ${REPO_DIR} && git pull && ./scripts/bootstrap.sh --age-key ${AGE_KEY_FILE} --client ${CLIENT}"
echo "##STEP:done##"
