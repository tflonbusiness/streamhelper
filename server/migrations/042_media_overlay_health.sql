ALTER TABLE media_interactive_settings
  ADD COLUMN IF NOT EXISTS obs_seen_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS preview_seen_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS playback_failed_at TIMESTAMPTZ;
