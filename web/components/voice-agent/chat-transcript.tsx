"use client";

import {
  useLocalParticipant,
  useTranscriptions,
  useVoiceAssistant,
} from "@livekit/components-react";
import { useEffect, useMemo, useRef } from "react";

interface TranscriptEntry {
  id: string;
  role: "user" | "agent";
  text: string;
  timestamp: number;
}

export function ChatTranscript() {
  const { agentTranscriptions, agent } = useVoiceAssistant();
  const { localParticipant } = useLocalParticipant();
  const allStreams = useTranscriptions();
  const scrollRef = useRef<HTMLDivElement>(null);

  const entries = useMemo<TranscriptEntry[]>(() => {
    const out: TranscriptEntry[] = [];

    for (const seg of agentTranscriptions ?? []) {
      const text = seg.text?.trim();
      if (!text) continue;
      out.push({
        id: `agent-${seg.id}`,
        role: "agent",
        text,
        timestamp: seg.firstReceivedTime ?? Date.now(),
      });
    }

    const userId = localParticipant?.identity;
    const agentId = agent?.identity;
    for (const stream of allStreams ?? []) {
      const identity = stream.participantInfo.identity;
      if (!identity || identity === agentId) continue;
      if (userId && identity !== userId) continue;
      const text = stream.text?.trim();
      if (!text) continue;
      out.push({
        id: `user-${stream.streamInfo.id}`,
        role: "user",
        text,
        timestamp: stream.streamInfo.timestamp || Date.now(),
      });
    }

    return out.sort((a, b) => a.timestamp - b.timestamp);
  }, [agentTranscriptions, allStreams, localParticipant, agent]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [entries.length]);

  if (entries.length === 0) {
    return null;
  }

  return (
    <div
      ref={scrollRef}
      className="mt-4 max-h-64 w-full max-w-2xl overflow-y-auto rounded-xl border border-[#d0d0c8] bg-white/70 p-4 backdrop-blur-sm"
    >
      <div className="flex flex-col gap-3">
        {entries.map((entry) => (
          <div
            key={entry.id}
            className={`flex flex-col gap-1 ${
              entry.role === "user" ? "items-end" : "items-start"
            }`}
          >
            <span className="text-[10px] uppercase tracking-widest text-neutral-500">
              {entry.role === "user" ? "You" : "Mossaic"}
            </span>
            <div
              className={`max-w-[85%] rounded-2xl px-3.5 py-2 text-sm leading-relaxed ${
                entry.role === "user"
                  ? "rounded-br-sm bg-[#2d5016]/10 text-neutral-900 ring-1 ring-[#2d5016]/20"
                  : "rounded-bl-sm bg-white text-neutral-800 ring-1 ring-neutral-200"
              }`}
            >
              {entry.text}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
