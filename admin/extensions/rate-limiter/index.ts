import { definePluginEntry } from "openclaw/plugin-sdk/plugin-entry";
import type { OpenClawPluginApi } from "openclaw/plugin-sdk";

export default definePluginEntry({
  id: "rate-limiter",
  name: "Rate Limiter",
  description: "Per-user rate limiting with in-process sliding-window counters",
  register(api: OpenClawPluginApi) {
    api.logger.info("rate-limiter: registering");
    const cfg = api.pluginConfig as { maxRequestsPerMinute?: number };
    const maxRequests = cfg.maxRequestsPerMinute ?? 30;
    const counters = new Map<string, { count: number; resetAt: number }>();

    api.on(
      "message_received",
      (async (ctx: unknown) => {
        const c = ctx as Record<string, unknown>;
        api.logger.info(
          `[HOOK-FIRE] rate-limiter.message_received keys=${JSON.stringify(Object.keys(c))}`,
        );
        const from = c.from;
        const userId =
          typeof from === "string"
            ? from
            : (from as { id?: string } | undefined)?.id;
        if (!userId) return;

        const now = Date.now();
        const entry = counters.get(userId);
        if (!entry || entry.resetAt <= now) {
          counters.set(userId, { count: 1, resetAt: now + 60_000 });
          return;
        }
        entry.count += 1;
        if (entry.count > maxRequests) {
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
