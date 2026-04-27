-- 004_study_site_examiner_assignments.sql
-- Adds the study-site ↔ examiner assignment junction table (FR-6)
-- Allows a subset of site examiners to be assigned to a specific study at that site.

CREATE TABLE IF NOT EXISTS study_site_examiner_assignments (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  studyId      INTEGER NOT NULL REFERENCES studies(id)   ON DELETE CASCADE,
  siteId       INTEGER NOT NULL REFERENCES sites(id)     ON DELETE CASCADE,
  examinerId   INTEGER NOT NULL REFERENCES examiners(id) ON DELETE CASCADE,
  status       TEXT    NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'INACTIVE')),
  assignedAt   TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  deactivatedAt TEXT,
  createdAt    TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updatedAt    TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  -- One active assignment per examiner per study-site
  UNIQUE (studyId, siteId, examinerId)
);

CREATE INDEX IF NOT EXISTS idx_ssea_studyId    ON study_site_examiner_assignments(studyId);
CREATE INDEX IF NOT EXISTS idx_ssea_siteId     ON study_site_examiner_assignments(siteId);
CREATE INDEX IF NOT EXISTS idx_ssea_examinerId ON study_site_examiner_assignments(examinerId);
CREATE INDEX IF NOT EXISTS idx_ssea_status     ON study_site_examiner_assignments(status);
