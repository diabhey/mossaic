interface PluginApi {
  pluginConfig: {
    apiKey: string;
    baseUrl?: string;
    projectName?: string;
    workspace?: string;
  };
  registerHook: (
    hook: string,
    handler: (ctx: Record<string, unknown>) => Promise<void>,
    options?: { name: string; priority: number },
  ) => void;
  registerService: (service: {
    id: string;
    start: (ctx: Record<string, unknown>) => Promise<void>;
  }) => void;
  gatewayId: string;
}

interface SpanData {
  id: string;
  trace_id: string;
  parent_span_id?: string;
  name: string;
  type: "general" | "tool" | "llm";
  start_time: string;
  end_time?: string;
  input?: Record<string, unknown>;
  output?: Record<string, unknown>;
  metadata?: Record<string, unknown>;
}

interface TraceData {
  id: string;
  project_name: string;
  name: string;
  start_time: string;
  end_time?: string;
  input?: Record<string, unknown>;
  output?: Record<string, unknown>;
  metadata?: Record<string, unknown>;
  spans: SpanData[];
  /** Parent trace id for subagent traces */
  parent_trace_id?: string;
}

function generateId(): string {
  const chars = "abcdef0123456789";
  let id = "";
  for (let i = 0; i < 32; i++) {
    id += chars[Math.floor(Math.random() * chars.length)];
  }
  return id;
}

function isoNow(): string {
  return new Date().toISOString();
}

export default function register(api: PluginApi) {
  const baseUrl =
    api.pluginConfig.baseUrl ?? "https://www.comet.com/opik/api";
  const projectName = api.pluginConfig.projectName ?? "mosaic";
  const workspace = api.pluginConfig.workspace;
  const apiKey = api.pluginConfig.apiKey;

  const activeTraces = new Map<string, TraceData>();
  /** In-flight tool spans keyed by sessionKey, so we can close them on after_tool_call */
  const pendingToolSpans = new Map<string, SpanData>();

  // ---- Batch flush queue ----
  const traceQueue: TraceData[] = [];
  const spanQueue: SpanData[] = [];

  async function postJson(path: string, body: unknown): Promise<void> {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      Authorization: apiKey,
    };
    if (workspace) {
      headers["Comet-Workspace"] = workspace;
    }
    try {
      await fetch(`${baseUrl}${path}`, {
        method: "POST",
        headers,
        body: JSON.stringify(body),
      });
    } catch {
      // Network errors are non-fatal for observability
    }
  }

  async function flushQueues(): Promise<void> {
    if (traceQueue.length > 0) {
      const batch = traceQueue.splice(0, traceQueue.length);
      await postJson("/v1/private/traces/batch", { traces: batch });
    }
    if (spanQueue.length > 0) {
      const batch = spanQueue.splice(0, spanQueue.length);
      await postJson("/v1/private/spans/batch", { spans: batch });
    }
  }

  function enqueueTrace(trace: TraceData): void {
    const { spans: _spans, parent_trace_id: _parent, ...payload } = trace;
    traceQueue.push(payload as TraceData);
  }

  function enqueueSpan(span: SpanData): void {
    spanQueue.push(span);
  }

  // --- Background flush service (every 5 seconds) ---
  api.registerService({
    id: "opik-flush",
    start: async () => {
      setInterval(async () => {
        try {
          await flushQueues();
        } catch {
          // flush failure is non-fatal
        }
      }, 5000);
    },
  });

  // --- Hooks (all priority 5 — run after business logic) ---

  api.registerHook(
    "message_received",
    async (ctx: Record<string, unknown>) => {
      const sessionKey = ctx.sessionKey as string;
      const traceId = generateId();
      const trace: TraceData = {
        id: traceId,
        project_name: projectName,
        name: `session:${sessionKey}`,
        start_time: isoNow(),
        input: {
          message: ctx.message,
          agentId: ctx.agentId,
        },
        metadata: {
          gatewayId: api.gatewayId,
          sessionKey,
        },
        spans: [],
      };
      activeTraces.set(sessionKey, trace);
      ctx.traceId = traceId;
    },
    { name: "opik:message_received", priority: 5 },
  );

  api.registerHook(
    "before_prompt_build",
    async (ctx) => {
      const sessionKey = ctx.sessionKey as string;
      const trace = activeTraces.get(sessionKey);
      if (!trace) return;

      const span: SpanData = {
        id: generateId(),
        trace_id: trace.id,
        name: "context_injection",
        type: "general",
        start_time: isoNow(),
        end_time: isoNow(),
        input: {
          contextKeys: ctx.contextKeys,
          agentId: ctx.agentId,
        },
        metadata: {
          promptTemplate: ctx.promptTemplate,
        },
      };
      trace.spans.push(span);
      enqueueSpan(span);
    },
    { name: "opik:before_prompt_build", priority: 5 },
  );

  api.registerHook(
    "llm_output",
    async (ctx) => {
      const sessionKey = ctx.sessionKey as string;
      const trace = activeTraces.get(sessionKey);
      if (!trace) return;

      const span: SpanData = {
        id: generateId(),
        trace_id: trace.id,
        name: "llm_call",
        type: "llm",
        start_time: new Date(
          Date.now() - ((ctx.latencyMs as number) || 0),
        ).toISOString(),
        end_time: isoNow(),
        input: { model: ctx.model },
        output: { tokensIn: ctx.tokensIn, tokensOut: ctx.tokensOut },
        metadata: {
          model: ctx.model,
          tokens_in: ctx.tokensIn,
          tokens_out: ctx.tokensOut,
          cost: ctx.cost,
          latency_ms: ctx.latencyMs,
        },
      };
      trace.spans.push(span);
      enqueueSpan(span);
    },
    { name: "opik:llm_output", priority: 5 },
  );

  api.registerHook(
    "before_tool_call",
    async (ctx) => {
      const sessionKey = ctx.sessionKey as string;
      const trace = activeTraces.get(sessionKey);
      if (!trace) return;

      const span: SpanData = {
        id: generateId(),
        trace_id: trace.id,
        name: `tool:${ctx.toolName as string}`,
        type: "tool",
        start_time: isoNow(),
        input: {
          toolName: ctx.toolName,
          toolArgs: ctx.toolArgs,
        },
      };
      trace.spans.push(span);
      pendingToolSpans.set(sessionKey, span);
    },
    { name: "opik:before_tool_call", priority: 5 },
  );

  api.registerHook(
    "after_tool_call",
    async (ctx) => {
      const sessionKey = ctx.sessionKey as string;
      const span = pendingToolSpans.get(sessionKey);
      if (!span) return;

      span.end_time = isoNow();
      span.output = {
        result: ctx.toolResult,
        error: ctx.toolError,
      };
      span.metadata = {
        latency_ms: ctx.latencyMs,
      };
      pendingToolSpans.delete(sessionKey);
      enqueueSpan(span);
    },
    { name: "opik:after_tool_call", priority: 5 },
  );

  api.registerHook(
    "subagent_spawn",
    async (ctx) => {
      const parentSessionKey = ctx.parentSessionKey as string;
      const childSessionKey = ctx.sessionKey as string;
      const parentTrace = activeTraces.get(parentSessionKey);

      const childTraceId = generateId();
      const childTrace: TraceData = {
        id: childTraceId,
        project_name: projectName,
        name: `subagent:${ctx.agentId as string}`,
        start_time: isoNow(),
        input: {
          agentId: ctx.agentId,
          parentSessionKey,
        },
        metadata: {
          gatewayId: api.gatewayId,
          parentTraceId: parentTrace?.id,
        },
        parent_trace_id: parentTrace?.id,
        spans: [],
      };
      activeTraces.set(childSessionKey, childTrace);
      ctx.traceId = childTraceId;
    },
    { name: "opik:subagent_spawn", priority: 5 },
  );

  api.registerHook(
    "subagent_complete",
    async (ctx) => {
      const sessionKey = ctx.sessionKey as string;
      const trace = activeTraces.get(sessionKey);
      if (!trace) return;

      trace.end_time = isoNow();
      trace.output = { result: ctx.result };
      enqueueTrace(trace);
    },
    { name: "opik:subagent_complete", priority: 5 },
  );

  api.registerHook(
    "session_end",
    async (ctx) => {
      const sessionKey = ctx.sessionKey as string;
      const trace = activeTraces.get(sessionKey);
      if (!trace) return;

      trace.end_time = isoNow();
      trace.output = { finalOutput: ctx.finalOutput };
      enqueueTrace(trace);

      // Flush immediately on session end so we don't lose data
      await flushQueues();

      activeTraces.delete(sessionKey);
      pendingToolSpans.delete(sessionKey);
    },
    { name: "opik:session_end", priority: 5 },
  );
}
