#!/usr/bin/env bash
# Deploy the Mossaic voice agent (LiveKit-direct path) to LiveKit Cloud
# Agents. The primary path (../voice-agent/) deploys via `moss-agent
# deploy`. This one uses the lk CLI directly.
#
# Prereqs:
#   - lk CLI installed (https://docs.livekit.io/home/cli/cli-setup/)
#   - LIVEKIT_API_KEY / LIVEKIT_API_SECRET / LIVEKIT_URL set, or `lk auth`
#     completed.
#   - This directory contains a Dockerfile (used as the build recipe).

set -euo pipefail
cd "$(dirname "$0")"

if ! command -v lk &>/dev/null; then
  echo "lk CLI not installed. See https://docs.livekit.io/home/cli/cli-setup/" >&2
  exit 1
fi

echo "Deploying Mossaic voice agent (LiveKit-direct path) to LiveKit Cloud..."
lk agent deploy "$@"
