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
      className="mt-4 max-h-64 w-full overflow-y-auto rounded-xl border border-neutral-800 bg-neutral-950/60 p-4"
    >
      <div className="flex flex-col gap-3">
        {entries.map((entry) => (
          <div
            key={entry.id}
            className={`flex flex-col gap-1 ${
              entry.role === "user" ? "items-end" : "items-start"
            }`}
          >
            <span className="text-[10px] uppercase tracking-widest text-neutral-600">
              {entry.role === "user" ? "You" : "Mossaic"}
            </span>
            <div
              className={`max-w-[85%] rounded-2xl px-3.5 py-2 text-sm leading-relaxed ${
                entry.role === "user"
                  ? "rounded-br-sm bg-emerald-500/10 text-emerald-50 ring-1 ring-emerald-500/30"
                  : "rounded-bl-sm bg-neutral-800/70 text-neutral-100 ring-1 ring-neutral-700/50"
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
