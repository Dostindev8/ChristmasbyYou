-- Aguinaldo schema (PostgreSQL). JSON file store is the Fase 1 default.
CREATE TABLE IF NOT EXISTS trees (
  id TEXT PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  owner_key_hash TEXT NOT NULL,
  display_name TEXT NOT NULL,
  locale TEXT NOT NULL DEFAULT 'es',
  tz TEXT NOT NULL,
  send_date TEXT NOT NULL,
  year INT NOT NULL,
  reveal_at TIMESTAMPTZ NOT NULL,
  allow_anonymous BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS contacts (
  id TEXT PRIMARY KEY,
  tree_id TEXT NOT NULL REFERENCES trees(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  phone_e164 TEXT NOT NULL,
  phone_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (tree_id, phone_hash)
);

CREATE TABLE IF NOT EXISTS gifts (
  id TEXT PRIMARY KEY,
  tree_id TEXT NOT NULL REFERENCES trees(id) ON DELETE CASCADE,
  contact_id TEXT NOT NULL REFERENCES contacts(id) ON DELETE CASCADE,
  tipo TEXT NOT NULL,
  paper TEXT NOT NULL,
  ribbon TEXT NOT NULL,
  tag TEXT NOT NULL,
  message_enc TEXT NOT NULL,
  signature_enc TEXT NOT NULL,
  is_anonymous BOOLEAN NOT NULL DEFAULT FALSE,
  photo_key TEXT,
  photo_scan TEXT,
  status TEXT NOT NULL,
  moderation TEXT NOT NULL,
  sender_token_hash TEXT NOT NULL,
  open_token_hash TEXT NOT NULL,
  receipt_code TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  edited_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS gifts_open_token ON gifts(open_token_hash);
CREATE INDEX IF NOT EXISTS gifts_tree_status ON gifts(tree_id, status, created_at);

CREATE TABLE IF NOT EXISTS deliveries (
  id TEXT PRIMARY KEY,
  gift_id TEXT NOT NULL REFERENCES gifts(id) ON DELETE CASCADE,
  channel TEXT NOT NULL,
  idempotency_key TEXT UNIQUE NOT NULL,
  status TEXT NOT NULL,
  attempts INT NOT NULL DEFAULT 0,
  href TEXT NOT NULL,
  prefilled TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS opt_outs (
  phone_hash TEXT PRIMARY KEY,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS reports (
  id TEXT PRIMARY KEY,
  gift_id TEXT NOT NULL,
  reason TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS thanks (
  gift_id TEXT PRIMARY KEY,
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- RLS: nobody reads message_enc before reveal_at
ALTER TABLE gifts ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS gifts_sealed ON gifts;
CREATE POLICY gifts_sealed ON gifts
  FOR SELECT
  USING (now() >= (SELECT reveal_at FROM trees t WHERE t.id = tree_id) OR current_setting('aguinaldo.role', true) = 'owner');
