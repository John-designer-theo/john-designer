CREATE TABLE IF NOT EXISTS briefs (
  id TEXT PRIMARY KEY, name TEXT NOT NULL, email TEXT, phone TEXT,
  summary TEXT NOT NULL, ip_hash TEXT NOT NULL, created_at INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS briefs_ip_time ON briefs (ip_hash, created_at);
