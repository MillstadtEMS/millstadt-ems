-- Set up the staff-reviewed monthly snapshots. No existing call is published.
-- No default editors. The database owner provisions ticker_editor_ids in cad_settings separately.
CREATE TABLE IF NOT EXISTS cad_monthly_releases (
 period text PRIMARY KEY CHECK (period ~ '^20[0-9]{2}-(0[1-9]|1[0-2])$'),
 total integer NOT NULL CHECK (total>=0),
 revision text NOT NULL, version text NOT NULL, released_by text NOT NULL,
 released_at timestamptz NOT NULL DEFAULT now(),
 withdrawn_at timestamptz, withdrawn_by text
 );
 REVOKE ALL ON TABLE cad_monthly_releases FROM PUBLIC;
 ALTER TABLE cad_monthly_releases ENABLE ROW LEVEL SECURITY;
