import Redis from "ioredis";
import Redlock from "redlock";

interface PluginApi {
  pluginConfig: {
    redisUrl: string;
    lockTtlMs?: number;
    sessionTtlDays?: number;
  };
  registerHook: (
    hook: string,
    handler: (ctx: Record<string, unknown>) => Promise<unknown>,
    options?: { priority: number },
  ) => void;
  gatewayId: string;
}

export default function register(api: PluginApi) {
  const redis = new Redis(api.pluginConfig.redisUrl);
  const redlock = new Redlock([redis], { retryCount: 3 });
  const lockTtl = api.pluginConfig.lockTtlMs ?? 30000;
  const sessionTtlDays = api.pluginConfig.sessionTtlDays ?? 7;

  api.registerHook(
    "gateway_start",
    async () => {
      await redis.hset(`health:${api.gatewayId}`, {
        startedAt: String(Date.now()),
        status: "healthy",
        sessions: "0",
      });
      await redis.expire(`health:${api.gatewayId}`, 30);
    },
    { priority: 90 },
  );

  api.registerHook(
    "session_start",
    async (ctx) => {
      const sessionKey = ctx.sessionKey as string;
      const lock = await redlock.lock(
        `lock:session:${sessionKey}`,
        lockTtl,
      );
      ctx._sessionLock = lock;

      const session = await redis.hgetall(`session:${sessionKey}:state`);
      if (session && Object.keys(session).length > 0) {
        return { session: JSON.parse(session.data || "{}") };
      }
      return undefined;
    },
    { priority: 90 },
  );

  api.registerHook(
    "session_end",
    async (ctx) => {
      const sessionKey = ctx.sessionKey as string;
      const session = ctx.session as Record<string, unknown>;

      await redis.hset(`session:${sessionKey}:state`, {
        data: JSON.stringify(session),
        updatedAt: String(Date.now()),
      });
      await redis.expire(
        `session:${sessionKey}:state`,
        sessionTtlDays * 86400,
      );

      const lock = ctx._sessionLock as { unlock: () => Promise<void> };
      if (lock) {
        await lock.unlock();
      }
    },
    { priority: 90 },
  );

  api.registerHook(
    "gateway_stop",
    async () => {
      await redis.hdel(`health:${api.gatewayId}`, "status", "sessions");
      redis.disconnect();
    },
    { priority: 90 },
  );
}
