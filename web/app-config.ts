export interface AppConfig {
  companyName: string;
  pageTitle: string;
  pageDescription: string;
  supportsChatInput: boolean;
  supportsVideoInput: boolean;
  supportsScreenShare: boolean;
  logo: string;
  accent: string;
  logoDark: string;
  accentDark: string;
  startButtonText: string;
}

export const APP_CONFIG: AppConfig = {
  companyName: "Mossaic",
  pageTitle: "Mossaic — Voice-first Semantic Search",
  pageDescription:
    "Talk to your knowledge base. Powered by Moss sub-10ms retrieval and OpenClaw agent orchestration.",
  supportsChatInput: true,
  supportsVideoInput: false,
  supportsScreenShare: false,
  logo: "/mossaic-logo.svg",
  accent: "#10b981",
  logoDark: "/mossaic-logo-dark.svg",
  accentDark: "#34d399",
  startButtonText: "Start Conversation",
};
