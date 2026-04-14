# syntax=docker/dockerfile:1.7

FROM node:22-alpine

RUN corepack enable && corepack prepare pnpm@9.15.9 --activate
RUN apk add --no-cache tini

WORKDIR /app

RUN pnpm add -g @openclaw/cli

COPY openclaw.config.json5 ./
COPY agents ./agents
COPY extensions ./extensions

RUN set -eux; \
    for ext in /app/extensions/*/; do \
      if [ -f "$ext/package.json" ]; then \
        (cd "$ext" && pnpm install --prod --frozen-lockfile 2>/dev/null || pnpm install --prod); \
      fi; \
    done

ENV NODE_ENV=production

ENTRYPOINT ["/sbin/tini", "--"]
CMD ["openclaw", "start", "--config", "openclaw.config.json5"]
