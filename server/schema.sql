-- Runs every time the server starts, so each step must be safe to repeat.

-- One chat. Opening the page or pressing "Clear chat" starts a new one.
CREATE TABLE IF NOT EXISTS sessions (
  id uuid PRIMARY KEY,
  visitor_id uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS translations (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  session_id uuid NOT NULL REFERENCES sessions (id) ON DELETE CASCADE,
  source_text text NOT NULL,
  translated_text text NOT NULL,
  language text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Indexes let Postgres find a visitor's rows without reading the whole table
CREATE INDEX IF NOT EXISTS sessions_visitor_id ON sessions (visitor_id);
CREATE INDEX IF NOT EXISTS translations_session_id ON translations (session_id);
