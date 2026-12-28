CREATE SCHEMA pulse;
CREATE TABLE pulse.messages (
  seq bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  room text NOT NULL CHECK (room ~ '^[a-f0-9]{64}$'),
  id text NOT NULL CHECK (id ~ '^[a-f0-9]{32}$'),
  box text NOT NULL CHECK (length(box) BETWEEN 64 AND 10240),
  UNIQUE (room,id)
);
CREATE INDEX room_messages ON pulse.messages (room,seq DESC);
-- Create a dedicated non-admin pulse_api login with read access to this schema before applying the grants.
GRANT USAGE ON SCHEMA pulse TO pulse_api;
GRANT SELECT, INSERT ON pulse.messages TO pulse_api;
GRANT USAGE ON SEQUENCE pulse.messages_seq_seq TO pulse_api;
