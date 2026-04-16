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
  pageTitle: "Mossaic — Voice Shopping Assistant",
  pageDescription:
    "Talk to your product catalog. Find, compare, and ask — hands-free.",
  supportsChatInput: true,
  supportsVideoInput: false,
  supportsScreenShare: false,
  logo: "/mossaic-logo.svg",
  accent: "#d946ef",
  logoDark: "/mossaic-logo-dark.svg",
  accentDark: "#e879f9",
  startButtonText: "Tap to speak",
};
