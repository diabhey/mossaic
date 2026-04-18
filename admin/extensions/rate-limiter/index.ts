import Redis from "ioredis";
import { definePluginEntry } from "openclaw/plugin-sdk/plugin-entry";
import type { OpenClawPluginApi } from "openclaw/plugin-sdk";

export default definePluginEntry({
  id: "rate-limiter",
  name: "Rate Limiter",
  description: "Per-user rate limiting via Redis INCR with TTL",
  register(api: OpenClawPluginApi) {
    api.logger.info("rate-limiter: registering");

    const cfg = api.pluginConfig as {
      redisUrl: string;
      maxRequestsPerMinute?: number;
    };
    const redis = new Redis(cfg.redisUrl);
    const maxRequests = cfg.maxRequestsPerMinute ?? 30;

    // Atomic INCR + EXPIRE — avoids race condition where a crash between
    // the two calls leaves a key with no TTL (permanently rate-limited user).
    const INCR_WITH_TTL = `
      local count = redis.call('INCR', KEYS[1])
      if count == 1 then
        redis.call('EXPIRE', KEYS[1], ARGV[1])
      end
      return count
    `;

    api.on(
      "message_received",
      (async (ctx: unknown) => {
        const c = ctx as Record<string, unknown>;
        api.logger.info(
          `[HOOK-FIRE] rate-limiter.message_received keys=${JSON.stringify(Object.keys(c))}`,
        );
        const userId = c.userId as string;
        if (!userId) return;

        const key = `rate:user:${userId}`;
        const count = (await redis.eval(INCR_WITH_TTL, 1, key, 60)) as number;

        if (count > maxRequests) {
          return {
            blocked: true,
            message: "Rate limit exceeded. Please wait a moment.",
          };
        }
      }) as never,
      { priority: 100 },
    );
  },
});
