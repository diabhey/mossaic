"use client";

import {
  LiveKitRoom,
  RoomAudioRenderer,
  useVoiceAssistant,
  BarVisualizer,
  DisconnectButton,
} from "@livekit/components-react";
import "@livekit/components-styles";
import { APP_CONFIG } from "@/app-config";
import {
  useConnection,
  type ConnectionDetails,
} from "@/hooks/useConnection";
import { ChatTranscript } from "./chat-transcript";

function AgentSession({ onDisconnect }: { onDisconnect: () => void }) {
  const { state, audioTrack } = useVoiceAssistant();

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="text-sm font-medium text-neutral-500">
        {state === "listening"
          ? "Listening..."
          : state === "thinking"
            ? "Thinking..."
            : state === "speaking"
              ? "Speaking..."
              : "Connected"}
      </div>

      <div className="h-20 w-64">
        <BarVisualizer
          state={state}
          trackRef={audioTrack}
          barCount={5}
          options={{ minHeight: 8 }}
        />
      </div>

      <ChatTranscript />

      <DisconnectButton
        onClick={onDisconnect}
        className="mt-4 rounded-full border border-neutral-700 px-4 py-2 text-sm text-neutral-400 transition-colors hover:border-red-500 hover:text-red-400"
      >
        End conversation
      </DisconnectButton>
    </div>
  );
}

function ConnectScreen({ onConnect }: { onConnect: () => void }) {
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="text-sm font-medium text-neutral-500">
        Mossaic Agent &middot; Live
      </div>
      <p className="text-neutral-400">
        Try asking: &quot;What is Moss?&quot;
      </p>
      <button
        onClick={onConnect}
        className="rounded-full px-6 py-3 font-medium text-white transition-colors hover:opacity-90"
        style={{ backgroundColor: APP_CONFIG.accent }}
      >
        {APP_CONFIG.startButtonText}
      </button>
    </div>
  );
}

function ConnectingScreen() {
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="text-sm font-medium text-neutral-500">
        Connecting...
      </div>
      <div
        className="h-8 w-8 animate-spin rounded-full border-2 border-t-transparent"
        style={{ borderColor: `${APP_CONFIG.accent} transparent transparent transparent` }}
      />
    </div>
  );
}

export function VoiceWidget() {
  const { connectionDetails, connectionState, connect, disconnect } =
    useConnection();

  return (
    <div className="w-full max-w-md rounded-2xl border border-neutral-800 bg-neutral-900 p-8">
      {connectionState === "disconnected" && (
        <ConnectScreen onConnect={connect} />
      )}

      {connectionState === "connecting" && <ConnectingScreen />}

      {connectionState === "connected" && connectionDetails && (
        <LiveKitRoom
          token={connectionDetails.token}
          serverUrl={connectionDetails.wsUrl}
          connectOptions={{ autoSubscribe: true }}
          onDisconnected={disconnect}
          className="flex flex-col items-center"
        >
          <AgentSession onDisconnect={disconnect} />
          <RoomAudioRenderer />
        </LiveKitRoom>
      )}
    </div>
  );
}
