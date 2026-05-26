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
  pageTitle: "Mossaic — Ask your research, out loud.",
  pageDescription:
    "Voice recall across user interviews, surveys, persona documents, and customer success notes. Grounded in real user words, cited to source.",
  supportsChatInput: true,
  supportsVideoInput: false,
  supportsScreenShare: false,
  logo: "/mossaic-logo.svg",
  accent: "#d946ef",
  logoDark: "/mossaic-logo-dark.svg",
  accentDark: "#e879f9",
  startButtonText: "Tap to speak",
};
