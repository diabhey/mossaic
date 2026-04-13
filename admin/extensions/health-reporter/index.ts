import Redis from "ioredis";

interface PluginApi {
  pluginConfig: {
    redisUrl: string;
    heartbeatIntervalMs?: number;
  };
  registerHook: (
    hook: string,
    handler: (ctx: Record<string, unknown>) => Promise<void>,
    options?: { priority: number },
  ) => void;
  registerService: (service: {
    id: string;
    start: (ctx: Record<string, unknown>) => Promise<void>;
  }) => void;
  gatewayId: string;
}

export default function register(api: PluginApi) {
  const redis = new Redis(api.pluginConfig.redisUrl);
  const interval = api.pluginConfig.heartbeatIntervalMs ?? 15000;

  api.registerHook(
    "gateway_start",
    async () => {
      await redis.hset(`health:${api.gatewayId}`, {
        startedAt: String(Date.now()),
        status: "healthy",
        version: "0.1.0",
      });
      await redis.expire(`health:${api.gatewayId}`, 30);
    },
    { priority: 50 },
  );

  api.registerService({
    id: "health-heartbeat",
    start: async () => {
      setInterval(async () => {
        try {
          await redis.hset(
            `health:${api.gatewayId}`,
            "lastSeen",
            String(Date.now()),
          );
          await redis.expire(`health:${api.gatewayId}`, 30);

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
}
