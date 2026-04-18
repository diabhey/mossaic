import Redis from "ioredis";
import { definePluginEntry } from "openclaw/plugin-sdk/plugin-entry";
import type { OpenClawPluginApi } from "openclaw/plugin-sdk";

export default definePluginEntry({
  id: "health-reporter",
  name: "Health Reporter",
  description: "Redis heartbeat and health aggregation for gateway monitoring",
  register(api: OpenClawPluginApi) {
    api.logger.info("health-reporter: registering");

    const gatewayId = process.env.HOSTNAME ?? "gateway";
    const cfg = api.pluginConfig as {
      redisUrl: string;
      heartbeatIntervalMs?: number;
    };
    const redis = new Redis(cfg.redisUrl);
    const interval = cfg.heartbeatIntervalMs ?? 15000;

    api.on(
      "gateway_start",
      (async () => {
        api.logger.info("[HOOK-FIRE] health-reporter.gateway_start");
        await redis.hset(`health:${gatewayId}`, {
          startedAt: String(Date.now()),
          status: "healthy",
          version: "0.1.0",
        });
        await redis.expire(`health:${gatewayId}`, 30);
      }) as never,
      { priority: 50 },
    );

    api.registerService({
      id: "health-heartbeat",
      start: async () => {
        setInterval(async () => {
          try {
            api.logger.info("[HEARTBEAT] health-reporter tick");
            await redis.hset(
              `health:${gatewayId}`,
              "lastSeen",
              String(Date.now()),
            );
            await redis.expire(`health:${gatewayId}`, 30);

            // Aggregate health from all gateways
            const keys = await redis.keys("health:*");
            const healthData = [];
            for (const key of keys) {
              const data = await redis.hgetall(key);
              healthData.push({ gateway: key.replace("health:", ""), ...data });
            }

            await redis.set(
              "health:aggregate",
              JSON.stringify({
                gateways: healthData,
                totalHealthy: healthData.filter(
                  (g) => g.status === "healthy",
                ).length,
                updatedAt: Date.now(),
              }),
              "EX",
              30,
            );
          } catch {
            // Heartbeat failure is non-fatal; next interval will retry
          }
        }, interval);
      },
    });
  },
});
