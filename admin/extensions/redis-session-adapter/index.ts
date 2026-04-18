import Redis from "ioredis";
import Redlock from "redlock";
import { definePluginEntry } from "openclaw/plugin-sdk/plugin-entry";
import type { OpenClawPluginApi } from "openclaw/plugin-sdk";

export default definePluginEntry({
  id: "redis-session-adapter",
  name: "Redis Session Adapter",
  description:
    "Replace file-based sessions with Redis for multi-gateway shared state",
  register(api: OpenClawPluginApi) {
    api.logger.info("redis-session-adapter: registering");

    const gatewayId = process.env.HOSTNAME ?? "gateway";
    const cfg = api.pluginConfig as {
      redisUrl: string;
      lockTtlMs?: number;
      sessionTtlDays?: number;
    };
    const redis = new Redis(cfg.redisUrl);
    const redlock = new Redlock([redis], { retryCount: 3 });
    const lockTtl = cfg.lockTtlMs ?? 30000;
    const sessionTtlDays = cfg.sessionTtlDays ?? 7;

    api.on(
      "gateway_start",
      (async () => {
        api.logger.info("[HOOK-FIRE] redis-session-adapter.gateway_start");
        await redis.hset(`health:${gatewayId}`, {
          startedAt: String(Date.now()),
          status: "healthy",
          sessions: "0",
        });
        await redis.expire(`health:${gatewayId}`, 30);
      }) as never,
      { priority: 90 },
    );

    api.on(
      "session_start",
      (async (ctx: unknown) => {
        const c = ctx as Record<string, unknown>;
        api.logger.info(
          `[HOOK-FIRE] redis-session-adapter.session_start keys=${JSON.stringify(Object.keys(c))}`,
        );
        const sessionKey = c.sessionKey as string;
        const lock = await redlock.lock(
          `lock:session:${sessionKey}`,
          lockTtl,
        );
        c._sessionLock = lock;

        const session = await redis.hgetall(`session:${sessionKey}:state`);
        if (session && Object.keys(session).length > 0) {
          return { session: JSON.parse(session.data || "{}") };
        }
        return undefined;
      }) as never,
      { priority: 90 },
    );

    api.on(
      "session_end",
      (async (ctx: unknown) => {
        const c = ctx as Record<string, unknown>;
        api.logger.info(
          `[HOOK-FIRE] redis-session-adapter.session_end keys=${JSON.stringify(Object.keys(c))}`,
        );
        const sessionKey = c.sessionKey as string;
        const session = c.session as Record<string, unknown>;

        await redis.hset(`session:${sessionKey}:state`, {
          data: JSON.stringify(session),
          updatedAt: String(Date.now()),
        });
        await redis.expire(
          `session:${sessionKey}:state`,
          sessionTtlDays * 86400,
        );

        const lock = c._sessionLock as { unlock: () => Promise<void> };
        if (lock) {
          await lock.unlock();
        }
      }) as never,
      { priority: 90 },
    );

    api.on(
      "gateway_stop",
      (async () => {
        api.logger.info("[HOOK-FIRE] redis-session-adapter.gateway_stop");
        await redis.hdel(`health:${gatewayId}`, "status", "sessions");
        redis.disconnect();
      }) as never,
      { priority: 90 },
    );
  },
});
