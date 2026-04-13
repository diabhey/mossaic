import Redis from "ioredis";

interface PluginApi {
  pluginConfig: {
    redisUrl: string;
    maxRequestsPerMinute?: number;
  };
  registerHook: (
    hook: string,
    handler: (ctx: Record<string, unknown>) => Promise<unknown>,
    options?: { priority: number },
  ) => void;
}

export default function register(api: PluginApi) {
  const redis = new Redis(api.pluginConfig.redisUrl);
  const maxRequests = api.pluginConfig.maxRequestsPerMinute ?? 30;

  // Atomic INCR + EXPIRE — avoids race condition where a crash between
  // the two calls leaves a key with no TTL (permanently rate-limited user).
  const INCR_WITH_TTL = `
    local count = redis.call('INCR', KEYS[1])
    if count == 1 then
      redis.call('EXPIRE', KEYS[1], ARGV[1])
    end
    return count
  `;

  api.registerHook(
    "message_received",
    async (ctx) => {
      const userId = ctx.userId as string;
      if (!userId) return;

      const key = `rate:user:${userId}`;
      const count = (await redis.eval(INCR_WITH_TTL, 1, key, 60)) as number;

      if (count > maxRequests) {
        return {
          blocked: true,
          message: "Rate limit exceeded. Please wait a moment.",
        };
      }
    },
    { priority: 100 },
  );
}
