export type MossKnowledgeConfig = {
  projectId: string;
  projectKey: string;
  indexName: string;
  modelId: string;
  searchMode: "default" | "keyword" | "semantic";
  scoreThreshold: number;
  adaptiveThreshold: boolean;
  alwaysRetrieve: boolean;
  autoIndex: boolean;
  autoLoadIndex: boolean;
  chunkSize: number;
  chunkOverlap: number;
  cachePath: string | undefined;
  refreshIntervalSeconds: number;
};

const ENV_PROJECT_ID = "MOSS_PROJECT_ID";
const ENV_PROJECT_KEY = "MOSS_PROJECT_KEY";
const ENV_INDEX_NAME = "MOSS_INDEX_NAME";
const ENV_MODEL_ID = "MOSS_MODEL";
const ENV_SEARCH_MODE = "MOSS_SEARCH_MODE";
const ENV_SCORE_THRESHOLD = "MOSS_SCORE_THRESHOLD";
const ENV_CHUNK_SIZE = "MOSS_CHUNK_SIZE";
const ENV_CHUNK_OVERLAP = "MOSS_CHUNK_OVERLAP";
const ENV_ALWAYS_RETRIEVE = "MOSS_ALWAYS_RETRIEVE";
const ENV_AUTO_INDEX = "MOSS_AUTO_INDEX";
const ENV_AUTO_LOAD_INDEX = "MOSS_AUTO_LOAD_INDEX";
const ENV_CACHE_PATH = "MOSS_CACHE_PATH";
const ENV_ADAPTIVE_THRESHOLD = "MOSS_ADAPTIVE_THRESHOLD";
const ENV_REFRESH_INTERVAL = "MOSS_REFRESH_INTERVAL";

const DEFAULT_INDEX_NAME = "knowledge";
const DEFAULT_MODEL_ID = "moss-minilm";
const VALID_MODEL_IDS = ["moss-minilm", "moss-mediumlm", "custom"] as const;
const DEFAULT_SEARCH_MODE = "default";
const VALID_SEARCH_MODES = ["default", "keyword", "semantic"] as const;
const DEFAULT_SCORE_THRESHOLD = 0;
const DEFAULT_CHUNK_SIZE = 400;
const DEFAULT_CHUNK_OVERLAP = 0.1;
const DEFAULT_REFRESH_INTERVAL = 600;

function resolveEnvVars(value: string): string {
  return value.replace(/\$\{([^}]+)\}/g, (_, envVar) => {
    const envValue = process.env[envVar];
    if (!envValue) {
      throw new Error(`Environment variable ${envVar} is not set`);
    }
    return envValue;
  });
}

function validateModelId(id: string): string {
  if (!(VALID_MODEL_IDS as readonly string[]).includes(id)) {
    throw new Error(`modelId must be one of: ${VALID_MODEL_IDS.join(", ")} (got "${id}")`);
  }
  return id;
}

function assertAllowedKeys(value: Record<string, unknown>, allowed: string[], label: string) {
  const unknown = Object.keys(value).filter((key) => !allowed.includes(key));
  if (unknown.length > 0) {
    throw new Error(`${label} has unknown keys: ${unknown.join(", ")}`);
  }
}

export const mossConfigSchema = {
  parse(value: unknown): MossKnowledgeConfig {
    if (!value || typeof value !== "object" || Array.isArray(value)) {
      throw new Error("moss-knowledge config required");
    }
    const cfg = value as Record<string, unknown>;
    assertAllowedKeys(
      cfg,
      [
        "projectId",
        "projectKey",
        "indexName",
        "modelId",
        "searchMode",
        "scoreThreshold",
        "adaptiveThreshold",
        "alwaysRetrieve",
        "autoIndex",
        "autoLoadIndex",
        "chunkSize",
        "chunkOverlap",
        "cachePath",
        "refreshIntervalSeconds",
      ],
      "moss-knowledge config",
    );

    if (typeof cfg.projectId !== "string" || !cfg.projectId) {
      throw new Error("projectId is required");
    }
    if (typeof cfg.projectKey !== "string" || !cfg.projectKey) {
      throw new Error("projectKey is required");
    }

    const searchMode =
      typeof cfg.searchMode === "string"
        ? cfg.searchMode
        : process.env[ENV_SEARCH_MODE] ?? DEFAULT_SEARCH_MODE;
    if (!(VALID_SEARCH_MODES as readonly string[]).includes(searchMode)) {
      throw new Error(`searchMode must be one of: ${VALID_SEARCH_MODES.join(", ")} (got "${searchMode}")`);
    }

    const scoreThreshold =
      typeof cfg.scoreThreshold === "number"
        ? cfg.scoreThreshold
        : process.env[ENV_SCORE_THRESHOLD]
          ? parseFloat(process.env[ENV_SCORE_THRESHOLD]!)
          : DEFAULT_SCORE_THRESHOLD;
    if (scoreThreshold < 0 || scoreThreshold > 1) {
      throw new Error("scoreThreshold must be between 0 and 1");
    }

    const chunkSize =
      typeof cfg.chunkSize === "number"
        ? Math.floor(cfg.chunkSize)
        : process.env[ENV_CHUNK_SIZE]
          ? parseInt(process.env[ENV_CHUNK_SIZE]!)
          : DEFAULT_CHUNK_SIZE;
    if (chunkSize < 100 || chunkSize > 2000) {
      throw new Error("chunkSize must be between 100 and 2000");
    }

    const chunkOverlap =
      typeof cfg.chunkOverlap === "number"
        ? cfg.chunkOverlap
        : process.env[ENV_CHUNK_OVERLAP]
          ? parseFloat(process.env[ENV_CHUNK_OVERLAP]!)
          : DEFAULT_CHUNK_OVERLAP;
    if (chunkOverlap < 0 || chunkOverlap > 0.5) {
      throw new Error("chunkOverlap must be between 0 and 0.5");
    }

    const refreshIntervalSeconds =
      typeof cfg.refreshIntervalSeconds === "number"
        ? Math.floor(cfg.refreshIntervalSeconds)
        : process.env[ENV_REFRESH_INTERVAL]
          ? parseInt(process.env[ENV_REFRESH_INTERVAL]!)
          : DEFAULT_REFRESH_INTERVAL;
    if (refreshIntervalSeconds < 10 || refreshIntervalSeconds > 86400) {
      throw new Error("refreshIntervalSeconds must be between 10 and 86400");
    }

    return {
      projectId: resolveEnvVars(cfg.projectId),
      projectKey: resolveEnvVars(cfg.projectKey),
      indexName:
        typeof cfg.indexName === "string" ? cfg.indexName : (process.env[ENV_INDEX_NAME] ?? DEFAULT_INDEX_NAME),
      modelId:
        typeof cfg.modelId === "string" ? validateModelId(cfg.modelId) : validateModelId(process.env[ENV_MODEL_ID] ?? DEFAULT_MODEL_ID),
      searchMode: searchMode as MossKnowledgeConfig["searchMode"],
      scoreThreshold,
      adaptiveThreshold:
        cfg.adaptiveThreshold !== undefined ? cfg.adaptiveThreshold === true : process.env[ENV_ADAPTIVE_THRESHOLD] === "true",
      alwaysRetrieve: cfg.alwaysRetrieve !== undefined ? cfg.alwaysRetrieve !== false : process.env[ENV_ALWAYS_RETRIEVE] !== "false",
      autoIndex: cfg.autoIndex !== undefined ? cfg.autoIndex !== false : process.env[ENV_AUTO_INDEX] !== "false",
      autoLoadIndex: cfg.autoLoadIndex !== undefined ? cfg.autoLoadIndex !== false : process.env[ENV_AUTO_LOAD_INDEX] !== "false",
      chunkSize,
      chunkOverlap,
      cachePath:
        typeof cfg.cachePath === "string" ? cfg.cachePath : (process.env[ENV_CACHE_PATH] || undefined),
      refreshIntervalSeconds,
    };
  },
  uiHints: {
    projectId: {
      label: "Moss Project ID",
      placeholder: "proj_...",
      help: "Your Moss project identifier (or use ${MOSS_PROJECT_ID})",
    },
    projectKey: {
      label: "Moss Project Key",
      sensitive: true,
      placeholder: "key_...",
      help: "Your Moss project API key (or use ${MOSS_PROJECT_KEY})",
    },
    indexName: {
      label: "Index Name",
      placeholder: DEFAULT_INDEX_NAME,
      help: "Name of the Moss index to use for this knowledge base",
    },
    modelId: {
      label: "Embedding Model",
      placeholder: DEFAULT_MODEL_ID,
      help: "Moss embedding model: moss-minilm (fast), moss-mediumlm (accurate), or custom (pre-computed)",
    },
    searchMode: {
      label: "Search Mode",
      placeholder: DEFAULT_SEARCH_MODE,
      help: "Search mode: default (hybrid), keyword (alpha=0), or semantic (alpha=1)",
    },
    scoreThreshold: {
      label: "Score Threshold",
      placeholder: String(DEFAULT_SCORE_THRESHOLD),
      help: "Minimum similarity score (0-1) to return a result. 0 = return all, 0.9 = high confidence only",
      advanced: true,
    },
    adaptiveThreshold: {
      label: "Adaptive Threshold",
      help: "Automatically adjust score threshold based on the 25th percentile of recent top query scores. Filters out weak results over time.",
      advanced: true,
    },
    alwaysRetrieve: {
      label: "Always Retrieve",
      help: "Run Moss search on every message before the LLM, injecting results as context. Makes retrieval deterministic — the LLM never decides whether to search.",
    },
    autoIndex: {
      label: "Auto-Index",
      help: "Automatically index web_fetch and PDF results into Moss",
    },
    autoLoadIndex: {
      label: "Auto-Load Index",
      help: "Load the index into memory on startup for fast local queries",
    },
    chunkSize: {
      label: "Chunk Size (tokens)",
      placeholder: String(DEFAULT_CHUNK_SIZE),
      help: "Target chunk size in tokens for document splitting",
      advanced: true,
    },
    chunkOverlap: {
      label: "Chunk Overlap",
      placeholder: String(DEFAULT_CHUNK_OVERLAP),
      help: "Fraction of overlap between chunks (0-0.5)",
      advanced: true,
    },
    cachePath: {
      label: "Cache Path",
      placeholder: "./moss-cache",
      help: "Disk cache path for loaded indexes. Enables persistent caching across restarts.",
      advanced: true,
    },
    refreshIntervalSeconds: {
      label: "Refresh Interval (seconds)",
      placeholder: String(DEFAULT_REFRESH_INTERVAL),
      help: "Polling interval in seconds for auto-refreshing the loaded index. Lower values = fresher data, higher cost.",
      advanced: true,
    },
  },
};
