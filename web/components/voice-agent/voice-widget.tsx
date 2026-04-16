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
        className="pointer-events-none absolute -inset-24 rounded-full bg-[radial-gradient(circle_at_center,rgba(217,70,239,0.35),rgba(168,85,247,0.15)_40%,transparent_70%)] blur-3xl"
      />

      <motion.div
        animate={{
          scale: [1, 1.03, 1],
          opacity: [0.85, 1, 0.85],
        }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute h-[380px] w-[380px] rounded-full bg-[radial-gradient(circle_at_30%_30%,rgba(244,114,182,0.55),rgba(168,85,247,0.3)_50%,rgba(59,7,100,0.1)_80%)] shadow-[0_0_120px_40px_rgba(217,70,239,0.35)]"
      />

      <motion.button
        type="button"
        onClick={onClick}
        disabled={!interactive}
        whileHover={interactive ? { scale: 1.02 } : undefined}
        whileTap={interactive ? { scale: 0.98 } : undefined}
        className={`relative flex h-[320px] w-[320px] flex-col items-center justify-center rounded-full border border-fuchsia-400/20 bg-gradient-to-br from-fuchsia-500/25 via-violet-600/15 to-transparent backdrop-blur-sm ${
          interactive ? "cursor-pointer" : "cursor-default"
        }`}
      >
        <div
          aria-hidden
          className="absolute inset-4 rounded-full bg-[radial-gradient(circle_at_35%_30%,rgba(255,255,255,0.15),transparent_55%)]"
        />
        <div className="relative flex flex-col items-center gap-4 px-8 text-center">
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
    <div className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.2em] text-fuchsia-200/80">
      <span className="relative flex h-1.5 w-1.5">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-fuchsia-300 opacity-60" />
        <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-fuchsia-400" />
      </span>
      {label}
    </div>
  );
}

function AgentSession({ onDisconnect }: { onDisconnect: () => void }) {
  const { state, audioTrack } = useVoiceAssistant();

  return (
    <div className="flex w-full flex-col items-center gap-8">
      <Orb state={state as never}>
        <StateLabel state={state} />
        <div className="h-16 w-48">
          <BarVisualizer
            state={state}
            trackRef={audioTrack}
            barCount={7}
            options={{ minHeight: 6 }}
            className="h-full w-full"
          />
        </div>
      </Orb>

      <ChatTranscript />

      <DisconnectButton
        onClick={onDisconnect}
        className="rounded-full border border-neutral-800 px-4 py-2 text-[11px] font-medium uppercase tracking-[0.2em] text-neutral-400 transition-colors hover:border-pink-500/60 hover:text-pink-300"
      >
        End conversation
      </DisconnectButton>
    </div>
  );
}

function ConnectScreen({ onConnect }: { onConnect: () => void }) {
  return (
    <Orb onClick={onConnect}>
      <span className="text-[11px] font-medium uppercase tracking-[0.25em] text-fuchsia-200/80">
        Mossaic
      </span>
      <p className="text-lg text-white/90">{APP_CONFIG.startButtonText}</p>
      <svg
        viewBox="0 0 24 24"
        className="h-5 w-5 text-fuchsia-200/80"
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
      <span className="text-[11px] font-medium uppercase tracking-[0.25em] text-fuchsia-200/80">
        Connecting
      </span>
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-fuchsia-400 border-t-transparent" />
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
            <div className="mt-6 w-full max-w-sm rounded-lg border border-red-900/50 bg-red-950/40 px-4 py-2 text-center text-xs text-red-300">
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
