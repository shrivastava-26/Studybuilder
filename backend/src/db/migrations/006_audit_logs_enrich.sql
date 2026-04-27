-- 006_audit_logs_enrich.sql
-- Restore enrichment columns stripped in 005_schema_redesign

ALTER TABLE audit_logs ADD COLUMN actorEmail    TEXT;
ALTER TABLE audit_logs ADD COLUMN actorRole     TEXT;
ALTER TABLE audit_logs ADD COLUMN outcome       TEXT NOT NULL DEFAULT 'SUCCESS';
ALTER TABLE audit_logs ADD COLUMN requestId     TEXT;
ALTER TABLE audit_logs ADD COLUMN operationName TEXT;

CREATE INDEX IF NOT EXISTS idx_audit_outcome       ON audit_logs(outcome);
CREATE INDEX IF NOT EXISTS idx_audit_operationName ON audit_logs(operationName);
