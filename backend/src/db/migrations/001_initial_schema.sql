-- 001_initial_schema.sql

CREATE TABLE IF NOT EXISTS users (
  id        INTEGER PRIMARY KEY AUTOINCREMENT,
  email     TEXT UNIQUE NOT NULL,
  password  TEXT NOT NULL,
  role      TEXT NOT NULL DEFAULT 'VIEWER',
  createdAt TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updatedAt TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE TABLE IF NOT EXISTS studies (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  protocolId TEXT UNIQUE NOT NULL,
  name       TEXT NOT NULL,
  sponsor    TEXT NOT NULL,
  phase      TEXT NOT NULL,
  startDate  TEXT NOT NULL,
  endDate    TEXT NOT NULL,
  status     TEXT NOT NULL DEFAULT 'Planned',
  createdAt  TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updatedAt  TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  deletedAt  TEXT
);

CREATE TABLE IF NOT EXISTS sites (
  id        INTEGER PRIMARY KEY AUTOINCREMENT,
  name      TEXT NOT NULL,
  city      TEXT NOT NULL,
  country   TEXT NOT NULL,
  status    TEXT NOT NULL DEFAULT 'Active',
  studyId   INTEGER NOT NULL REFERENCES studies(id) ON DELETE CASCADE,
  createdAt TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updatedAt TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  deletedAt TEXT
);

CREATE TABLE IF NOT EXISTS examiners (
  id        INTEGER PRIMARY KEY AUTOINCREMENT,
  firstName TEXT NOT NULL,
  lastName  TEXT NOT NULL,
  role      TEXT NOT NULL,
  siteId    INTEGER NOT NULL REFERENCES sites(id)   ON DELETE CASCADE,
  studyId   INTEGER NOT NULL REFERENCES studies(id) ON DELETE CASCADE,
  createdAt TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updatedAt TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  deletedAt TEXT
);

CREATE TABLE IF NOT EXISTS study_sites (
  studyId    INTEGER NOT NULL REFERENCES studies(id) ON DELETE CASCADE,
  siteId     INTEGER NOT NULL REFERENCES sites(id)   ON DELETE CASCADE,
  assignedAt TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  PRIMARY KEY (studyId, siteId)
);

CREATE TABLE IF NOT EXISTS site_examiners (
  siteId     INTEGER NOT NULL REFERENCES sites(id)     ON DELETE CASCADE,
  examinerId INTEGER NOT NULL REFERENCES examiners(id) ON DELETE CASCADE,
  assignedAt TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  PRIMARY KEY (siteId, examinerId)
);

CREATE TABLE IF NOT EXISTS audit_logs (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  timestamp     TEXT NOT NULL,
  actorId       INTEGER,
  actorEmail    TEXT,
  actorRole     TEXT,
  action        TEXT NOT NULL,
  entityType    TEXT,
  entityId      TEXT,
  outcome       TEXT NOT NULL DEFAULT 'SUCCESS',
  requestId     TEXT,
  ipAddress     TEXT,
  userAgent     TEXT,
  route         TEXT,
  operationName TEXT,
  metadata      TEXT,
  createdAt     TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE INDEX IF NOT EXISTS idx_studies_status      ON studies(status);
CREATE INDEX IF NOT EXISTS idx_studies_phase       ON studies(phase);
CREATE INDEX IF NOT EXISTS idx_studies_sponsor     ON studies(sponsor);
CREATE INDEX IF NOT EXISTS idx_studies_deletedAt   ON studies(deletedAt);
CREATE INDEX IF NOT EXISTS idx_sites_studyId       ON sites(studyId);
CREATE INDEX IF NOT EXISTS idx_sites_country       ON sites(country);
CREATE INDEX IF NOT EXISTS idx_sites_status        ON sites(status);
CREATE INDEX IF NOT EXISTS idx_sites_deletedAt     ON sites(deletedAt);
CREATE INDEX IF NOT EXISTS idx_examiners_siteId    ON examiners(siteId);
CREATE INDEX IF NOT EXISTS idx_examiners_studyId   ON examiners(studyId);
CREATE INDEX IF NOT EXISTS idx_examiners_role      ON examiners(role);
CREATE INDEX IF NOT EXISTS idx_examiners_deletedAt ON examiners(deletedAt);
CREATE INDEX IF NOT EXISTS idx_study_sites_studyId ON study_sites(studyId);
CREATE INDEX IF NOT EXISTS idx_study_sites_siteId  ON study_sites(siteId);
CREATE INDEX IF NOT EXISTS idx_site_exam_siteId    ON site_examiners(siteId);
CREATE INDEX IF NOT EXISTS idx_site_exam_examId    ON site_examiners(examinerId);
CREATE INDEX IF NOT EXISTS idx_audit_actorId       ON audit_logs(actorId);
CREATE INDEX IF NOT EXISTS idx_audit_action        ON audit_logs(action);
CREATE INDEX IF NOT EXISTS idx_audit_entityType    ON audit_logs(entityType);
CREATE INDEX IF NOT EXISTS idx_audit_timestamp     ON audit_logs(timestamp);
CREATE INDEX IF NOT EXISTS idx_audit_outcome       ON audit_logs(outcome);
