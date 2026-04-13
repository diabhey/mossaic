import { Pool } from "pg";
import { Type } from "@sinclair/typebox";

interface PluginApi {
  pluginConfig: {
    connectionString: string;
    poolSize?: number;
    statementTimeoutMs?: number;
  };
  registerTool: (
    tool: {
      name: string;
      label?: string;
      description: string;
      parameters: unknown;
      execute: (
        toolCallId: string,
        params: Record<string, unknown>,
      ) => Promise<{ content: Array<{ type: string; text: string }> }>;
    },
    options?: { optional?: boolean },
  ) => void;
}

const neonSqlPlugin = {
  id: "neon-sql",
  name: "Neon SQL",
  description:
    "Exposes neon_sql tool for read-only SQL queries against Neon serverless Postgres",

  register(api: PluginApi) {
    const pool = new Pool({
      connectionString: api.pluginConfig.connectionString,
      max: api.pluginConfig.poolSize ?? 20,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 5000,
      ssl: { rejectUnauthorized: false },
    });

    const statementTimeout = api.pluginConfig.statementTimeoutMs ?? 2000;

    api.registerTool({
      name: "neon_sql",
      label: "Neon SQL",
      description:
        "Execute a read-only SQL query against the Neon serverless Postgres database. " +
        "Use this to query structured data: games, wishlists, user preferences, pricing, " +
        "sessions, and analytics. Only SELECT statements are allowed. " +
        "Tables: games (title, price, genres, tags, rating, release_date), " +
        "users, wishlists, sessions, transcripts, request_log, user_preferences.",
      parameters: Type.Object({
        query: Type.String({ description: "SQL SELECT query to execute" }),
        params: Type.Optional(
          Type.Array(Type.String(), {
            description: "Parameterized query values ($1, $2, ...)",
          }),
        ),
      }),
      async execute(_toolCallId, params) {
        const query = (params.query as string).trim();
        const queryParams = (params.params as string[] | undefined) ?? [];

        // Safety: only allow SELECT / WITH (CTE) statements
        const normalized = query.toUpperCase().replace(/\s+/g, " ");
        if (
          !normalized.startsWith("SELECT") &&
          !normalized.startsWith("WITH")
        ) {
          return {
            content: [
              {
                type: "text",
                text: JSON.stringify({
                  error:
                    "Only SELECT queries are allowed. Use neonctl for write operations.",
                }),
              },
            ],
          };
        }

        const client = await pool.connect();
        try {
          await client.query(`SET statement_timeout = ${statementTimeout}`);
          const result = await client.query(query, queryParams);
          return {
            content: [
              {
                type: "text",
                text: JSON.stringify({
                  rows: result.rows,
                  rowCount: result.rowCount,
                  fields: result.fields.map((f) => f.name),
                }),
              },
            ],
          };
        } catch (err) {
          const message = err instanceof Error ? err.message : String(err);
          return {
            content: [{ type: "text", text: JSON.stringify({ error: message }) }],
          };
        } finally {
          client.release();
        }
      },
    });
  },
};

export default neonSqlPlugin;
