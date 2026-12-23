ALTER TABLE chat_roll
  ADD COLUMN IF NOT EXISTS presentation JSONB NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS settings_version INTEGER NOT NULL DEFAULT 0;

CREATE TABLE IF NOT EXISTS chat_roll_preferences (
  account_id BIGINT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  settings JSONB NOT NULL,
  PRIMARY KEY (account_id, user_id)
);

-- Keep the event log immutable. Only attach legacy messages when the channel
-- has a single unambiguous draw. Older history remains in the original log.
CREATE TABLE IF NOT EXISTS chat_roll_message (
  message_id TEXT PRIMARY KEY REFERENCES kick_chat_events(message_id) ON DELETE CASCADE,
  chat_roll_id BIGINT NOT NULL REFERENCES chat_roll(id) ON DELETE CASCADE,
  received_at TIMESTAMPTZ NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_chat_roll_messages ON chat_roll_message(chat_roll_id, received_at DESC, message_id DESC);
INSERT INTO chat_roll_message(message_id,chat_roll_id,received_at)
SELECT e.message_id,r.id,e.received_at
FROM chat_roll r
JOIN account_channels c ON c.account_id=r.account_id AND c.provider='kick' AND c.is_primary
JOIN kick_chat_events e ON e.broadcaster_id=c.channel_id AND e.received_at >= r.created_at
WHERE r.status='live'
AND NOT EXISTS (SELECT 1 FROM chat_roll other WHERE other.account_id=r.account_id AND other.id<>r.id)
ON CONFLICT DO NOTHING;
