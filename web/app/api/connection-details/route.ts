import {
  AccessToken,
  AccessTokenOptions,
  VideoGrant,
} from "livekit-server-sdk";
import { NextRequest, NextResponse } from "next/server";

// Mint a LiveKit token and return connection details for the voice agent
export async function POST(req: NextRequest) {
  const { roomName, participantName } = await req.json();

  const apiKey = process.env.LIVEKIT_API_KEY;
  const apiSecret = process.env.LIVEKIT_API_SECRET;
  const livekitUrl = process.env.LIVEKIT_URL;

  if (!apiKey || !apiSecret || !livekitUrl) {
    return NextResponse.json(
      { error: "LiveKit credentials not configured" },
      { status: 500 }
    );
  }

  const room = roomName || `mossaic-${crypto.randomUUID().slice(0, 8)}`;
  const participant = participantName || `user-${crypto.randomUUID().slice(0, 8)}`;

  const tokenOptions: AccessTokenOptions = {
    identity: participant,
    name: participant,
  };

  const grant: VideoGrant = {
    room,
    roomJoin: true,
    canPublish: true,
    canPublishData: true,
    canSubscribe: true,
  };

  const token = new AccessToken(apiKey, apiSecret, tokenOptions);
  token.addGrant(grant);

  return NextResponse.json({
    token: await token.toJwt(),
    wsUrl: livekitUrl,
    roomName: room,
    participantName: participant,
  });
}
