-- scripts/seed-neon.sql
--
-- Schema for the Neon Postgres database used by the voice-agent.
-- Idempotent: safe to re-run.
--
-- Run with: ./scripts/seed-neon.sh  (or psql "$DATABASE_URL" -f this-file)

BEGIN;

-- Written by the voice-agent (voice-agent/agent.py). One row per
-- LiveKit room, with per-turn JSONB entries appended as the user talks.
CREATE TABLE IF NOT EXISTS voice_sessions (
  id          SERIAL PRIMARY KEY,
  room_name   TEXT         NOT NULL UNIQUE,
  started_at  TIMESTAMPTZ  NOT NULL DEFAULT now(),
  ended_at    TIMESTAMPTZ,
  turn_count  INTEGER      NOT NULL DEFAULT 0,
  turns       JSONB        NOT NULL DEFAULT '[]'::jsonb
);

CREATE INDEX IF NOT EXISTS voice_sessions_started_at_idx ON voice_sessions (started_at DESC);

COMMIT;
