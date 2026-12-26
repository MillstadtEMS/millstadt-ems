-- Run once with the Lounge migration role. The web role needs SELECT and INSERT only.
CREATE TABLE IF NOT EXISTS lounge_m3935_templates (
  version text PRIMARY KEY,
  digest text NOT NULL,
  template jsonb NOT NULL,
  UNIQUE (version, digest)
);
-- One immutable observation per revision. The unique index serializes concurrent tab saves.
CREATE TABLE IF NOT EXISTS lounge_m3935_history (
  event_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  employee_id text NOT NULL REFERENCES lounge_employees(id),
  employee_name text NOT NULL,
  version text NOT NULL,
  digest text NOT NULL,
  revision integer NOT NULL CHECK (revision > 0),
  action text NOT NULL CHECK (action IN ('draft','submit','start')),
  observations jsonb NOT NULL,
  saved_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (version, digest) REFERENCES lounge_m3935_templates(version, digest),
  UNIQUE (employee_id, version, revision)
);
CREATE INDEX IF NOT EXISTS lounge_m3935_reviews ON lounge_m3935_history(event_id DESC) WHERE action = 'submit';

-- A revision is immutable. Keep binary data out of the public tree and Git.
CREATE TABLE IF NOT EXISTS lounge_m3935_assets (
  bundle text NOT NULL CHECK (bundle ~ '^[0-9a-f]{64}$'),
  resource text NOT NULL,
  digest text NOT NULL CHECK (digest ~ '^[0-9a-f]{64}$'),
  sheet boolean NOT NULL,
  body bytea NOT NULL CHECK (octet_length(body) BETWEEN 1 AND 3145728),
  PRIMARY KEY (bundle, resource)
);
CREATE TABLE IF NOT EXISTS lounge_m3935_live (
  unit text PRIMARY KEY CHECK (unit='M3935'),
  bundle text NOT NULL CHECK (bundle ~ '^[0-9a-f]{64}$'),
  published_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP
);
