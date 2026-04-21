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
      // Neon ships valid public certs; cert validation stays on.
      ssl: true,
    });

    const statementTimeout = api.pluginConfig.statementTimeoutMs ?? 2000;

    api.registerTool({
      name: "neon_sql",
      label: "Neon SQL",
      description:
        "Execute a read-only SQL query against the Neon serverless Postgres database. " +
        "Only SELECT and WITH (read-only CTE) statements are allowed. A single " +
        "trailing `;` is tolerated; multi-statement queries are rejected.\n\n" +
        "Schema (this is the only table; do not reference any other):\n" +
        "  voice_sessions\n" +
        "    room_name    text         primary key\n" +
        "    started_at   timestamptz\n" +
        "    ended_at     timestamptz  (null while the session is still active)\n" +
        "    turn_count   integer\n" +
        "    turns        jsonb        array of per-turn objects\n\n" +
        "Each element of `turns` has shape: { user: text, moss_ms: number, " +
        "hits: int, top_doc_ids: text[], top_scores: number[], at: timestamptz, " +
        "error?: bool }. Use jsonb operators (->, ->>, jsonb_array_elements) " +
        "to query inside `turns`.",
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

        // Multi-statement queries (`SELECT 1; DELETE ...`) would pass
        // the SELECT/WITH prefix check and run both statements under
        // `pg`. Reject any unquoted `;`, but tolerate one trailing
        // `;` since LLMs often append it and it's harmless. Strip
        // quoted strings first so a literal `;` in a value doesn't
        // false-positive.
        const stripped = query
          .replace(/'(?:[^'\\]|\\.)*'/g, "''")
          .replace(/"(?:[^"\\]|\\.)*"/g, '""')
          .replace(/\s*;\s*$/, "");
        if (stripped.includes(";")) {
          return {
            content: [
              {
                type: "text",
                text: JSON.stringify({
                  error: "Multi-statement queries are not allowed.",
                }),
              },
            ],
          };
        }

        // Prefix check: only SELECT / WITH (CTE). Combined with the
        // no-`;` rule above and the Neon read-only DB role (see
        // DATABASE_URL comment in .env.example), writes are blocked
        // at three layers: app check, SQL parser, role privileges.
        const normalized = stripped.toUpperCase().replace(/\s+/g, " ");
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

        // Writable CTEs: reject any WITH-expression whose body
        // contains a write verb. pg's `WITH x AS (DELETE FROM foo
        // RETURNING *) SELECT * FROM x` executes the DELETE even
        // though the top-level is a SELECT.
        if (
          normalized.startsWith("WITH") &&
          /\b(DELETE|UPDATE|INSERT|DROP|TRUNCATE|ALTER|CREATE)\b/.test(normalized)
        ) {
          return {
            content: [
              {
                type: "text",
                text: JSON.stringify({
                  error:
                    "Writable CTEs are not allowed. Remove DELETE/UPDATE/INSERT/DROP/TRUNCATE/ALTER/CREATE from the query.",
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
