# syntax=docker/dockerfile:1
#
# Mossaic voice agent (LiveKit-direct path).
#
# Python 3.13 on Trixie (glibc 2.38) so wheels that require
# manylinux_2_38+ install cleanly. The moss core wheel only ships
# manylinux_2_38_x86_64, so the older bookworm-slim base (glibc 2.36)
# cannot use it.
ARG PYTHON_VERSION=3.13
FROM python:${PYTHON_VERSION}-slim-trixie AS base
COPY --from=ghcr.io/astral-sh/uv:latest /uv /uvx /usr/local/bin/

ENV PYTHONUNBUFFERED=1

# --- Build stage ---
FROM base AS build

RUN apt-get update && apt-get install -y \
    gcc \
    g++ \
    python3-dev \
  && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY pyproject.toml uv.lock* ./
RUN mkdir -p src

# Reproducible install. uv sync --locked fails if the lockfile drifts.
RUN uv sync --locked || uv sync

COPY . .

# Pre-download Silero VAD and the multilingual turn-detector models so
# the container is ready to serve jobs without runtime downloads.
RUN uv run "agent.py" download-files

# --- Production stage ---
FROM base

ARG UID=10001
RUN adduser \
    --disabled-password \
    --gecos "" \
    --home "/app" \
    --shell "/sbin/nologin" \
    --uid "${UID}" \
    appuser

WORKDIR /app

COPY --from=build --chown=appuser:appuser /app /app

USER appuser

CMD ["uv", "run", "agent.py", "start"]
