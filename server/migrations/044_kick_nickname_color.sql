ALTER TABLE kick_chat_events ADD COLUMN IF NOT EXISTS sender_color text;
ALTER TABLE chat_roll_participant ADD COLUMN IF NOT EXISTS nick_color text;
