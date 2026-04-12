"use client";

import { useCallback, useState } from "react";

export interface ConnectionDetails {
  token: string;
  wsUrl: string;
  roomName: string;
  participantName: string;
}

export type ConnectionState = "disconnected" | "connecting" | "connected";

export function useConnection() {
  const [connectionDetails, setConnectionDetails] =
    useState<ConnectionDetails | null>(null);
  const [connectionState, setConnectionState] =
    useState<ConnectionState>("disconnected");

  const connect = useCallback(async () => {
    setConnectionState("connecting");
    try {
      const res = await fetch("/api/connection-details", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });

      if (!res.ok) {
        throw new Error(`Failed to get connection details: ${res.status}`);
      }

      const details: ConnectionDetails = await res.json();
      setConnectionDetails(details);
      setConnectionState("connected");
      return details;
    } catch (error) {
      setConnectionState("disconnected");
      throw error;
    }
  }, []);

  const disconnect = useCallback(() => {
    setConnectionDetails(null);
    setConnectionState("disconnected");
  }, []);

  return {
    connectionDetails,
    connectionState,
    connect,
    disconnect,
  };
}
