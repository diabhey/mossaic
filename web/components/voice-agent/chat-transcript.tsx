"use client";

import { useVoiceAssistant } from "@livekit/components-react";
import { useEffect, useRef } from "react";

interface TranscriptEntry {
  id: string;
  role: "user" | "agent";
  text: string;
  timestamp: number;
}

export function ChatTranscript() {
  const { agentTranscriptions, userTranscriptions } = useVoiceAssistant();
  const scrollRef = useRef<HTMLDivElement>(null);

  const entries: TranscriptEntry[] = [];

  if (userTranscriptions) {
    for (const t of userTranscriptions) {
      entries.push({
        id: `user-${t.id ?? entries.length}`,
        role: "user",
        text: t.text ?? "",
        timestamp: t.firstReceivedTime ?? Date.now(),
      });
    }
  }

  if (agentTranscriptions) {
    for (const t of agentTranscriptions) {
      entries.push({
        id: `agent-${t.id ?? entries.length}`,
        role: "agent",
        text: t.text ?? "",
        timestamp: t.firstReceivedTime ?? Date.now(),
      });
    }
  }

  entries.sort((a, b) => a.timestamp - b.timestamp);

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
      className="mt-4 max-h-64 w-full overflow-y-auto rounded-xl border border-neutral-800 bg-neutral-950 p-4"
    >
      <div className="flex flex-col gap-3">
        {entries.map((entry) => (
          <div
            key={entry.id}
            className={`flex flex-col gap-1 ${
              entry.role === "user" ? "items-end" : "items-start"
            }`}
          >
            <span className="text-xs text-neutral-600">
              {entry.role === "user" ? "You" : "Mossaic"}
            </span>
            <div
              className={`max-w-[80%] rounded-lg px-3 py-2 text-sm ${
                entry.role === "user"
                  ? "bg-emerald-900/50 text-emerald-100"
                  : "bg-neutral-800 text-neutral-200"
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
