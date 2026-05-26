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

function Orb({
  state = "idle",
  onClick,
  children,
}: {
  state?: "idle" | "connecting" | "listening" | "thinking" | "speaking" | "ready";
  onClick?: () => void;
  children?: React.ReactNode;
}) {
  const interactive = Boolean(onClick);
  const activeScale =
    state === "listening" ? 1.04 : state === "speaking" ? 1.06 : 1;

  return (
    <motion.div
      className="relative flex items-center justify-center"
      animate={{ scale: activeScale }}
      transition={{ duration: 0.6, ease: "easeOut" }}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -inset-10 rounded-full bg-[radial-gradient(circle_at_center,rgba(74,124,44,0.22),rgba(45,80,22,0.08)_40%,transparent_70%)] blur-2xl sm:-inset-12 lg:-inset-14"
      />

      <motion.div
        animate={{
          scale: [1, 1.03, 1],
          opacity: [0.85, 1, 0.85],
        }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute h-[170px] w-[170px] rounded-full bg-[radial-gradient(circle_at_30%_30%,rgba(138,171,110,0.45),rgba(74,124,44,0.35)_50%,rgba(45,80,22,0.15)_80%)] shadow-[0_0_80px_24px_rgba(45,80,22,0.12)] sm:h-[200px] sm:w-[200px] lg:h-[220px] lg:w-[220px]"
      />

      <motion.button
        type="button"
        onClick={onClick}
        disabled={!interactive}
        whileHover={interactive ? { scale: 1.02 } : undefined}
        whileTap={interactive ? { scale: 0.98 } : undefined}
        className={`relative flex h-[140px] w-[140px] flex-col items-center justify-center rounded-full border border-[#2d5016]/25 bg-gradient-to-br from-[#4a7c2c]/20 via-[#2d5016]/10 to-transparent backdrop-blur-sm sm:h-[160px] sm:w-[160px] lg:h-[180px] lg:w-[180px] ${
          interactive ? "cursor-pointer" : "cursor-default"
        }`}
      >
        <div
          aria-hidden
          className="absolute inset-3 rounded-full bg-[radial-gradient(circle_at_35%_30%,rgba(255,255,255,0.5),transparent_55%)]"
        />
        <div className="relative flex flex-col items-center gap-2 px-4 text-center sm:gap-2.5 sm:px-5">
          {children}
        </div>
      </motion.button>
    </motion.div>
  );
}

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
    <div className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.2em] text-[#2d5016]">
      <span className="relative flex h-1.5 w-1.5">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#4a7c2c] opacity-60" />
        <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#2d5016]" />
      </span>
      {label}
    </div>
  );
}

function AgentSession({ onDisconnect }: { onDisconnect: () => void }) {
  const { state, audioTrack } = useVoiceAssistant();

  return (
    <div className="flex w-full flex-col items-center gap-6">
      <Orb state={state as never}>
        <StateLabel state={state} />
        <div className="h-10 w-28">
          <BarVisualizer
            state={state}
            trackRef={audioTrack}
            barCount={7}
            options={{ minHeight: 4 }}
            className="h-full w-full"
          />
        </div>
      </Orb>

      <ChatTranscript />

      <DisconnectButton
        onClick={onDisconnect}
        className="rounded-full border border-neutral-300 bg-white/60 px-4 py-2 text-[11px] font-medium uppercase tracking-[0.2em] text-neutral-600 transition-colors hover:border-[#2d5016]/50 hover:text-[#2d5016]"
      >
        End conversation
      </DisconnectButton>
    </div>
  );
}

function ConnectScreen({ onConnect }: { onConnect: () => void }) {
  return (
    <Orb onClick={onConnect}>
      <p className="text-xs text-neutral-700 sm:text-sm">{APP_CONFIG.startButtonText}</p>
      <svg
        viewBox="0 0 24 24"
        className="h-4 w-4 text-[#2d5016] sm:h-5 sm:w-5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
      >
        <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
        <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
        <line x1="12" x2="12" y1="19" y2="22" />
      </svg>
    </Orb>
  );
}

function ConnectingScreen() {
  return (
    <Orb state="connecting">
      <div className="h-6 w-6 animate-spin rounded-full border-2 border-[#2d5016] border-t-transparent" />
      <span className="text-[10px] font-medium uppercase tracking-[0.2em] text-[#2d5016]">
        Connecting
      </span>
    </Orb>
  );
}

export function VoiceWidget() {
  const { connectionDetails, connectionState, connect, disconnect, error } =
    useConnection();

  return (
    <div className="flex w-full flex-col items-center">
      {(connectionState === "disconnected" ||
        connectionState === "error") && (
        <>
          <ConnectScreen onConnect={connect} />
          {connectionState === "error" && error && (
            <div className="mt-6 w-full max-w-sm rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-center text-xs text-red-700">
              {error}
            </div>
          )}
        </>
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
  );
}
