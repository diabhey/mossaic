"use client";

import { useCallback, useState } from "react";

export interface ConnectionDetails {
  token: string;
  wsUrl: string;
  roomName: string;
  participantName: string;
}

export type ConnectionState =
  | "disconnected"
  | "connecting"
  | "connected"
  | "error";

export function useConnection() {
  const [connectionDetails, setConnectionDetails] =
    useState<ConnectionDetails | null>(null);
  const [connectionState, setConnectionState] =
    useState<ConnectionState>("disconnected");
  const [error, setError] = useState<string | null>(null);

  const connect = useCallback(async () => {
    setConnectionState("connecting");
    setError(null);
    try {
      const res = await fetch("/api/connection-details", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });

      if (!res.ok) {
        const payload = await res.json().catch(() => ({}));
        throw new Error(
          payload?.error ?? `Failed to get connection details (${res.status})`
        );
      }

      const details: ConnectionDetails = await res.json();
      setConnectionDetails(details);
      setConnectionState("connected");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Connection failed");
      setConnectionState("error");
    }
  }, []);

  const disconnect = useCallback(() => {
    setConnectionDetails(null);
    setConnectionState("disconnected");
    setError(null);
  }, []);

  return {
    connectionDetails,
    connectionState,
    connect,
    disconnect,
    error,
  };
}
