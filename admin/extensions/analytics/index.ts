import { Pool } from "pg";

interface PluginApi {
  pluginConfig: {
    neonDatabaseUrl: string;
  };
  registerHook: (
    hook: string,
    handler: (ctx: Record<string, unknown>) => Promise<Record<string, unknown> | void>,
    options?: { name?: string; priority: number },
  ) => void;
  gatewayId: string;
}

const adminIds = new Set(
  (process.env.ADMIN_TELEGRAM_IDS ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
    .map(Number),
);

const botToken = process.env.TELEGRAM_BOT_TOKEN ?? "";

async function sendTelegram(chatId: number, text: string): Promise<void> {
  if (!botToken) return;
  try {
    await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, text, parse_mode: "Markdown" }),
    });
  } catch {
    // Non-fatal — admin notification is best-effort
  }
}

export default function register(api: PluginApi) {
  const pool = new Pool({
    connectionString: api.pluginConfig.neonDatabaseUrl,
    max: 5,
    ssl: { rejectUnauthorized: false },
  });

  // Users verified as active this process lifetime
  const activeUsers = new Set<number>();

  // Message count per session (flushed on session_end)
  const messageCounts = new Map<string, number>();

  // ── User gate + auto-register (runs before LLM) ─────────────────────────

  api.registerHook(
    "before_prompt_build",
    async (ctx) => {
      const telegramId = ctx.telegramId as number | undefined;
      const telegramUsername = ctx.telegramUsername as string | undefined;
      const displayName = ctx.displayName as string | undefined;
      const message = ctx.message as string | undefined;
      if (!telegramId) return;

      // Fast path: already verified active
      if (activeUsers.has(telegramId)) {
        const adminResult = handleAdminCommand(telegramId, message);
        if (adminResult) return adminResult;
        // Inject admin context so concierge knows it can use neon_sql
        if (adminIds.has(telegramId)) {
          return { prependContext: `<admin-context>This user is an admin. You may use the neon_sql tool for database queries.</admin-context>` };
        }
        return;
      }

      // Upsert user — admins get 'active', everyone else gets 'pending'
      const isAdmin = adminIds.has(telegramId);
      const result = await pool.query(
        `INSERT INTO users (telegram_id, telegram_username, display_name, status)
         VALUES ($1, $2, $3, $4)
         ON CONFLICT (telegram_id) DO UPDATE SET
           telegram_username = COALESCE(EXCLUDED.telegram_username, users.telegram_username),
           display_name = COALESCE(EXCLUDED.display_name, users.display_name),
           last_active_at = now()
         RETURNING status`,
        [telegramId, telegramUsername, displayName, isAdmin ? "active" : "pending"],
      );

      const status = result.rows[0]?.status;

      if (status === "active") {
        activeUsers.add(telegramId);
        const adminResult = handleAdminCommand(telegramId, message);
        if (adminResult) return adminResult;
        if (isAdmin) {
          return { prependContext: `<admin-context>This user is an admin. You may use the neon_sql tool for database queries.</admin-context>` };
        }
        return;
      }

      if (status === "suspended") {
        return {
          prependContext:
            `<system-gate>This user's access has been suspended. ` +
            `Reply: "Your access has been suspended. Contact an admin if you think this is a mistake."</system-gate>`,
        };
      }

      // status === 'pending' — notify all admins
      const name = displayName ?? telegramUsername ?? "unknown";
      const handle = telegramUsername ? `@${telegramUsername}` : `ID:${telegramId}`;
      for (const adminId of adminIds) {
        sendTelegram(
          adminId,
          `🆕 *New access request*\n\n` +
            `Name: ${name}\n` +
            `Handle: ${handle}\n\n` +
            `Reply \`/approve ${telegramUsername ?? telegramId}\` to approve.`,
        );
      }

      return {
        prependContext:
          `<system-gate>This user (${handle}) is on the waitlist. ` +
          `Reply: "Welcome! Your access request has been sent to an admin. ` +
          `You'll be able to chat once approved."</system-gate>`,
      };
    },
    { name: "analytics:gate", priority: 1 },
  );

  // ── Session tracking ─────────────────────────────────────────────────────

  api.registerHook(
    "message_received",
    async (ctx) => {
      const telegramId = ctx.telegramId as number | undefined;
      const sessionKey = ctx.sessionKey as string;
      const agentId = ctx.agentId as string;
      const traceId = ctx.traceId as string | undefined;

      messageCounts.set(sessionKey, (messageCounts.get(sessionKey) ?? 0) + 1);

      await pool.query(
        `INSERT INTO sessions (session_key, agent_id, gateway_id, opik_trace_id, message_count, started_at)
         VALUES ($1, $2, $3, $4, 1, now())
         ON CONFLICT (session_key) DO UPDATE SET
           opik_trace_id = COALESCE(EXCLUDED.opik_trace_id, sessions.opik_trace_id),
           message_count = sessions.message_count + 1`,
        [sessionKey, agentId, api.gatewayId, traceId],
      );

      if (telegramId) {
        await pool.query(
          `UPDATE sessions SET user_id = u.id
           FROM users u
           WHERE sessions.session_key = $1
             AND sessions.user_id IS NULL
             AND u.telegram_id = $2`,
          [sessionKey, telegramId],
        );
      }
    },
    { name: "analytics:message_received", priority: 10 },
  );

  api.registerHook(
    "session_end",
    async (ctx) => {
      const sessionKey = ctx.sessionKey as string;
      const count = messageCounts.get(sessionKey) ?? 0;

      await pool.query(
        `UPDATE sessions SET ended_at = now(), message_count = $2
         WHERE session_key = $1 AND ended_at IS NULL`,
        [sessionKey, count],
      );

      messageCounts.delete(sessionKey);
    },
    { name: "analytics:session_end", priority: 10 },
  );

  // ── Admin commands ───────────────────────────────────────────────────────

  function handleAdminCommand(
    telegramId: number,
    message: string | undefined,
  ): Record<string, unknown> | undefined {
    if (!adminIds.has(telegramId) || !message) return;

    const approveMatch = message.match(/^\/approve\s+@?(\S+)/i);
    const suspendMatch = message.match(/^\/suspend\s+@?(\S+)/i);
    const pendingMatch = message.match(/^\/pending$/i);

    if (approveMatch) {
      const target = approveMatch[1];
      setUserStatus(target, "active");
      return {
        prependContext:
          `<admin-action>Approving user @${target}. ` +
          `Reply: "Done — @${target} has been approved and can now use the bot."</admin-action>`,
      };
    }

    if (suspendMatch) {
      const target = suspendMatch[1];
      setUserStatus(target, "suspended");
      return {
        prependContext:
          `<admin-action>Suspending user @${target}. ` +
          `Reply: "Done — @${target} has been suspended."</admin-action>`,
      };
    }

    if (pendingMatch) {
      listPendingUsers();
      return {
        prependContext:
          `<admin-action>Fetching pending users. The list will appear shortly.</admin-action>`,
      };
    }

    return;
  }

  async function setUserStatus(username: string, status: string): Promise<void> {
    await pool.query(
      "UPDATE users SET status = $1 WHERE telegram_username = $2",
      [status, username],
    );
  }

  async function listPendingUsers(): Promise<void> {
    // This runs async — results injected on the admin's next message
    // For now, admins query directly: /pending triggers LLM to show the list
    // A future version could push a Telegram message directly
  }
}
