"use client";

import {
  LiveKitRoom,
  RoomAudioRenderer,
  useVoiceAssistant,
  BarVisualizer,
  DisconnectButton,
} from "@livekit/components-react";
import "@livekit/components-styles";
import { motion } from "motion/react";
import { APP_CONFIG } from "@/app-config";
import { useConnection } from "@/hooks/useConnection";
import { ChatTranscript } from "./chat-transcript";

const SUGGESTED = [
  "What is Moss?",
  "Explain hybrid search",
  "How fast is retrieval?",
];

function StateLabel({ state }: { state: string }) {
  const label =
    state === "listening"
      ? "Listening"
      : state === "thinking"
        ? "Thinking"
        : state === "speaking"
          ? "Speaking"
          : state === "connecting"
            ? "Connecting"
            : "Ready";

  return (
    <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-widest text-neutral-500">
      <span className="relative flex h-1.5 w-1.5">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
        <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-500" />
      </span>
      {label}
    </div>
  );
}

function AgentSession({ onDisconnect }: { onDisconnect: () => void }) {
  const { state, audioTrack } = useVoiceAssistant();

  return (
    <div className="flex w-full flex-col items-center gap-5">
      <StateLabel state={state} />

      <div className="h-24 w-full max-w-sm">
        <BarVisualizer
          state={state}
          trackRef={audioTrack}
          barCount={7}
          options={{ minHeight: 6 }}
          className="h-full w-full"
        />
      </div>

      <ChatTranscript />

      <DisconnectButton
        onClick={onDisconnect}
        className="mt-2 rounded-full border border-neutral-800 px-4 py-2 text-xs font-medium text-neutral-400 transition-colors hover:border-red-500/60 hover:text-red-400"
      >
        End conversation
      </DisconnectButton>
    </div>
  );
}

function ConnectScreen({ onConnect }: { onConnect: () => void }) {
  return (
    <div className="flex flex-col items-center gap-6 text-center">
      <div className="flex flex-col items-center gap-1">
        <span className="text-xs font-medium uppercase tracking-widest text-neutral-500">
          Mossaic Agent · Live
        </span>
        <p className="text-neutral-300">
          Tap to start talking. Moss retrieves, Claude answers.
        </p>
      </div>

      <motion.button
        onClick={onConnect}
        whileHover={{ scale: 1.03 }}
        whileTap={{ scale: 0.97 }}
        className="group relative flex items-center gap-3 rounded-full bg-emerald-500 px-7 py-3.5 text-sm font-semibold text-neutral-950 shadow-lg shadow-emerald-500/20 transition-shadow hover:shadow-emerald-500/40"
      >
        <span className="relative flex h-5 w-5 items-center justify-center">
          <span className="absolute inset-0 rounded-full bg-emerald-300/60 opacity-70 blur-sm transition-opacity group-hover:opacity-100" />
          <svg
            viewBox="0 0 24 24"
            className="relative h-4 w-4"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden
          >
            <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
            <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
            <line x1="12" x2="12" y1="19" y2="22" />
          </svg>
        </span>
        {APP_CONFIG.startButtonText}
      </motion.button>

      <div className="flex flex-col items-center gap-1.5">
        <span className="text-[10px] uppercase tracking-widest text-neutral-600">
          Try asking
        </span>
        <div className="flex flex-wrap justify-center gap-1.5">
          {SUGGESTED.map((q) => (
            <span
              key={q}
              className="rounded-full border border-neutral-800 px-3 py-1 text-xs text-neutral-500"
            >
              {q}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

function ConnectingScreen() {
  return (
    <div className="flex flex-col items-center gap-4 py-6">
      <div
        className="h-10 w-10 animate-spin rounded-full border-2 border-t-transparent"
        style={{
          borderColor: `${APP_CONFIG.accent} transparent transparent transparent`,
        }}
      />
      <div className="text-xs font-medium uppercase tracking-widest text-neutral-500">
        Connecting
      </div>
    </div>
  );
}

export function VoiceWidget() {
  const { connectionDetails, connectionState, connect, disconnect, error } =
    useConnection();

  return (
    <div className="relative mx-auto w-full max-w-xl">
      <div
        aria-hidden
        className="absolute -inset-px -z-10 rounded-[1.5rem] bg-gradient-to-br from-emerald-500/30 via-transparent to-sky-500/20 opacity-60 blur-xl"
      />
      <div className="rounded-3xl border border-neutral-800/80 bg-neutral-900/70 p-8 shadow-2xl shadow-emerald-950/20 backdrop-blur-xl sm:p-10">
        {(connectionState === "disconnected" ||
          connectionState === "error") && (
          <div className="flex flex-col items-center gap-4">
            <ConnectScreen onConnect={connect} />
            {connectionState === "error" && error && (
              <div className="w-full rounded-lg border border-red-900/50 bg-red-950/40 px-4 py-2 text-center text-xs text-red-300">
                {error}
              </div>
            )}
          </div>
        )}

        {connectionState === "connecting" && <ConnectingScreen />}

        {connectionState === "connected" && connectionDetails && (
          <LiveKitRoom
            token={connectionDetails.token}
            serverUrl={connectionDetails.wsUrl}
            connectOptions={{ autoSubscribe: true }}
            onDisconnected={disconnect}
            audio={true}
            className="flex flex-col items-center"
          >
            <AgentSession onDisconnect={disconnect} />
            <RoomAudioRenderer />
          </LiveKitRoom>
        )}
      </div>
    </div>
  );
}
