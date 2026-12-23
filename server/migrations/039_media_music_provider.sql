ALTER TABLE media_interactive_settings
  ADD COLUMN IF NOT EXISTS music_provider TEXT NOT NULL DEFAULT 'youtube'
    CHECK (music_provider IN ('youtube', 'yandex'));

-- Each queued item retains its original player if the channel switches services.
ALTER TABLE media_interactive_item
  ADD COLUMN IF NOT EXISTS provider TEXT NOT NULL DEFAULT 'youtube'
    CHECK (provider IN ('youtube', 'yandex'));
