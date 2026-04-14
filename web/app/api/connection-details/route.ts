import { MossVoiceServer } from "@moss-tools/voice-server";
import { type NextRequest, NextResponse } from "next/server";

export const revalidate = 0;

let serverPromise: ReturnType<typeof MossVoiceServer.create> | null = null;

function getServer() {
  if (!serverPromise) {
    const projectId = process.env.MOSS_PROJECT_ID;
    const projectKey = process.env.MOSS_PROJECT_KEY;
    const voiceAgentId = process.env.MOSS_VOICE_AGENT_ID;
    if (!projectId || !projectKey || !voiceAgentId) {
      throw new Error(
        "Moss credentials missing. Set MOSS_PROJECT_ID, MOSS_PROJECT_KEY, MOSS_VOICE_AGENT_ID.",
      );
    }
    serverPromise = MossVoiceServer.create({ projectId, projectKey, voiceAgentId });
  }
  return serverPromise;
}

// Comma-separated list in ALLOWED_ORIGINS. Empty/unset means "accept any same-site
// request" — fine for preview deploys and local dev. Production should set it.
function isOriginAllowed(origin: string | null): boolean {
  const raw = process.env.ALLOWED_ORIGINS?.trim();
  if (!raw) return true;
  if (!origin) return false;
  return raw.split(",").map((s) => s.trim()).includes(origin);
}

export async function POST(req: NextRequest) {
  const origin = req.headers.get("origin");
  if (!isOriginAllowed(origin)) {
    return NextResponse.json(
      { error: "Forbidden: origin not allowed" },
      { status: 403 },
    );
  }

  try {
    const server = await getServer();
    const roomName = `mossaic-${crypto.randomUUID().slice(0, 8)}`;
    const participantName = `visitor-${crypto.randomUUID().slice(0, 8)}`;

    const token = await server.createParticipantToken(
      { identity: participantName, name: participantName },
      roomName,
      server.getAgentName(),
    );

    return NextResponse.json({
      token,
      wsUrl: server.getServerUrl(),
      roomName,
      participantName,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to mint token";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
