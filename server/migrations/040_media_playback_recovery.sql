ALTER TABLE media_interactive_settings
  ADD COLUMN IF NOT EXISTS youtube_fallback BOOLEAN NOT NULL DEFAULT true;

ALTER TABLE media_interactive_item
  ADD COLUMN IF NOT EXISTS original_yandex_id TEXT;

CREATE INDEX IF NOT EXISTS media_interactive_youtube_matches
  ON media_interactive_item (account_id, original_yandex_id, id DESC)
  WHERE provider = 'youtube' AND status IN ('played', 'playing', 'queued');
