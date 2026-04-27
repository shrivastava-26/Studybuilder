-- 005_schema_redesign.sql
-- Full schema redesign to match ER diagram:
--   - Sites & Examiners become independent entities (no direct FK to study)
--   - Junction tables get proper id PKs, lifecycle fields, assigned_by
--   - study_site_examiner_assignments references study_site_id + site_examiner_id
--   - Audit logs get before_state / after_state
--   - All entities get created_by / updated_by
--   - Examiners: firstName+lastName → fullName, deletedAt → isActive

-- ── Step 1: Rebuild USERS ─────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS users_new (
  id          TEXT PRIMARY KEY,
  email       TEXT UNIQUE NOT NULL,
  passwordHash TEXT NOT NULL,
  role        TEXT NOT NULL DEFAULT 'VIEWER',
  isActive    INTEGER NOT NULL DEFAULT 1,
  createdAt   TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updatedAt   TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  createdBy   TEXT,
  updatedBy   TEXT
);

INSERT INTO users_new (id, email, passwordHash, role, isActive, createdAt, updatedAt)
  SELECT CAST(id AS TEXT), email, password, role, 1, createdAt, updatedAt FROM users;

DROP TABLE IF EXISTS users;
ALTER TABLE users_new RENAME TO users;

-- ── Step 2: Rebuild STUDIES ───────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS studies_new (
  id          TEXT PRIMARY KEY,
  studyName   TEXT NOT NULL,
  sponsor     TEXT NOT NULL,
  phase       TEXT NOT NULL,
  protocolId  TEXT UNIQUE NOT NULL,
  startDate   TEXT NOT NULL,
  endDate     TEXT NOT NULL,
  status      TEXT NOT NULL DEFAULT 'Planned',
  createdAt   TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updatedAt   TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  createdBy   TEXT REFERENCES users(id),
  updatedBy   TEXT REFERENCES users(id)
);

INSERT INTO studies_new (id, studyName, sponsor, phase, protocolId, startDate, endDate, status, createdAt, updatedAt)
  SELECT CAST(id AS TEXT), name, sponsor, phase, protocolId, startDate, endDate, status, createdAt, updatedAt
  FROM studies WHERE deletedAt IS NULL;

-- ── Step 3: Rebuild SITES (independent — no studyId) ──────────────────────────
CREATE TABLE IF NOT EXISTS sites_new (
  id          TEXT PRIMARY KEY,
  siteName    TEXT NOT NULL,
  city        TEXT NOT NULL,
  country     TEXT NOT NULL,
  status      TEXT NOT NULL DEFAULT 'Active',
  createdAt   TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updatedAt   TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  createdBy   TEXT REFERENCES users(id),
  updatedBy   TEXT REFERENCES users(id)
);

-- Deduplicate sites by name+city+country (old schema had duplicates per study)
INSERT INTO sites_new (id, siteName, city, country, status, createdAt, updatedAt)
  SELECT CAST(MIN(id) AS TEXT), name, city, country, status, MIN(createdAt), MAX(updatedAt)
  FROM sites WHERE deletedAt IS NULL
  GROUP BY name, city, country;

-- ── Step 4: Rebuild EXAMINERS (independent — no siteId, no studyId) ───────────
CREATE TABLE IF NOT EXISTS examiners_new (
  id          TEXT PRIMARY KEY,
  fullName    TEXT NOT NULL,
  role        TEXT NOT NULL,
  isActive    INTEGER NOT NULL DEFAULT 1,
  createdAt   TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updatedAt   TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  createdBy   TEXT REFERENCES users(id),
  updatedBy   TEXT REFERENCES users(id)
);

-- Deduplicate examiners by full name + role
INSERT INTO examiners_new (id, fullName, role, isActive, createdAt, updatedAt)
  SELECT CAST(MIN(id) AS TEXT), (firstName || ' ' || lastName), role, 1, MIN(createdAt), MAX(updatedAt)
  FROM examiners WHERE deletedAt IS NULL
  GROUP BY (firstName || ' ' || lastName), role;

-- ── Step 5: Rebuild STUDY_SITES (proper junction with lifecycle) ──────────────
CREATE TABLE IF NOT EXISTS study_sites_new (
  id               TEXT PRIMARY KEY,
  studyId          TEXT NOT NULL REFERENCES studies_new(id) ON DELETE CASCADE,
  siteId           TEXT NOT NULL REFERENCES sites_new(id)   ON DELETE CASCADE,
  assignmentStatus TEXT NOT NULL DEFAULT 'ACTIVE' CHECK (assignmentStatus IN ('ACTIVE', 'INACTIVE')),
  activeFrom       TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  activeTo         TEXT,
  assignedBy       TEXT REFERENCES users(id),
  createdAt        TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updatedAt        TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  UNIQUE (studyId, siteId)
);

-- Migrate: for each old site row, create a study_sites_new entry using the deduplicated site id
INSERT OR IGNORE INTO study_sites_new (id, studyId, siteId, assignmentStatus, activeFrom, createdAt, updatedAt)
  SELECT
    CAST(s.studyId AS TEXT) || '-' || (SELECT CAST(MIN(s2.id) AS TEXT) FROM sites s2 WHERE s2.name = s.name AND s2.city = s.city AND s2.country = s.country AND s2.deletedAt IS NULL),
    CAST(s.studyId AS TEXT),
    (SELECT CAST(MIN(s2.id) AS TEXT) FROM sites s2 WHERE s2.name = s.name AND s2.city = s.city AND s2.country = s.country AND s2.deletedAt IS NULL),
    'ACTIVE',
    COALESCE(ss.assignedAt, s.createdAt),
    s.createdAt,
    s.updatedAt
  FROM sites s
  LEFT JOIN study_sites ss ON ss.studyId = s.studyId AND ss.siteId = s.id
  WHERE s.deletedAt IS NULL;

-- ── Step 6: Rebuild SITE_EXAMINERS (proper junction with lifecycle) ───────────
CREATE TABLE IF NOT EXISTS site_examiners_new (
  id               TEXT PRIMARY KEY,
  siteId           TEXT NOT NULL REFERENCES sites_new(id)     ON DELETE CASCADE,
  examinerId       TEXT NOT NULL REFERENCES examiners_new(id) ON DELETE CASCADE,
  assignmentStatus TEXT NOT NULL DEFAULT 'ACTIVE' CHECK (assignmentStatus IN ('ACTIVE', 'INACTIVE')),
  isPrimaryAtSite  INTEGER NOT NULL DEFAULT 0,
  activeFrom       TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  activeTo         TEXT,
  assignedBy       TEXT REFERENCES users(id),
  createdAt        TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updatedAt        TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  UNIQUE (siteId, examinerId)
);

-- Migrate: map old examiner→site to deduplicated IDs
INSERT OR IGNORE INTO site_examiners_new (id, siteId, examinerId, assignmentStatus, isPrimaryAtSite, activeFrom, createdAt, updatedAt)
  SELECT
    (SELECT CAST(MIN(s2.id) AS TEXT) FROM sites s2 WHERE s2.name = s.name AND s2.city = s.city AND s2.country = s.country AND s2.deletedAt IS NULL)
      || '-' ||
    (SELECT CAST(MIN(e2.id) AS TEXT) FROM examiners e2 WHERE (e2.firstName || ' ' || e2.lastName) = (e.firstName || ' ' || e.lastName) AND e2.role = e.role AND e2.deletedAt IS NULL),
    (SELECT CAST(MIN(s2.id) AS TEXT) FROM sites s2 WHERE s2.name = s.name AND s2.city = s.city AND s2.country = s.country AND s2.deletedAt IS NULL),
    (SELECT CAST(MIN(e2.id) AS TEXT) FROM examiners e2 WHERE (e2.firstName || ' ' || e2.lastName) = (e.firstName || ' ' || e.lastName) AND e2.role = e.role AND e2.deletedAt IS NULL),
    'ACTIVE',
    CASE WHEN e.role = 'Principal Investigator' THEN 1 ELSE 0 END,
    e.createdAt,
    e.createdAt,
    e.updatedAt
  FROM examiners e
  JOIN sites s ON s.id = e.siteId AND s.deletedAt IS NULL
  WHERE e.deletedAt IS NULL;

-- ── Step 7: Rebuild STUDY_SITE_EXAMINER_ASSIGNMENTS ───────────────────────────
CREATE TABLE IF NOT EXISTS study_site_examiner_assignments_new (
  id                    TEXT PRIMARY KEY,
  studySiteId           TEXT NOT NULL REFERENCES study_sites_new(id)    ON DELETE CASCADE,
  siteExaminerId        TEXT NOT NULL REFERENCES site_examiners_new(id) ON DELETE CASCADE,
  assignmentStatus      TEXT NOT NULL DEFAULT 'ACTIVE' CHECK (assignmentStatus IN ('ACTIVE', 'INACTIVE')),
  isPrimaryForStudySite INTEGER NOT NULL DEFAULT 0,
  activeFrom            TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  activeTo              TEXT,
  assignedBy            TEXT REFERENCES users(id),
  createdAt             TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updatedAt             TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  UNIQUE (studySiteId, siteExaminerId)
);

-- ── Step 8: Rebuild AUDIT_LOGS ────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS audit_logs_new (
  id          TEXT PRIMARY KEY,
  actorUserId TEXT REFERENCES users(id),
  entityType  TEXT,
  entityId    TEXT,
  action      TEXT NOT NULL,
  beforeState TEXT,
  afterState  TEXT,
  createdAt   TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

INSERT INTO audit_logs_new (id, actorUserId, entityType, entityId, action, beforeState, afterState, createdAt)
  SELECT CAST(id AS TEXT), CAST(actorId AS TEXT), entityType, entityId, action, NULL, metadata, timestamp
  FROM audit_logs;

-- ── Step 9: Drop old tables ───────────────────────────────────────────────────
DROP TABLE IF EXISTS study_site_examiner_assignments;
DROP TABLE IF EXISTS site_examiners;
DROP TABLE IF EXISTS study_sites;
DROP TABLE IF EXISTS examiners;
DROP TABLE IF EXISTS sites;
DROP TABLE IF EXISTS studies;
DROP TABLE IF EXISTS audit_logs;

-- ── Step 10: Rename new tables ────────────────────────────────────────────────
ALTER TABLE studies_new                          RENAME TO studies;
ALTER TABLE sites_new                            RENAME TO sites;
ALTER TABLE examiners_new                        RENAME TO examiners;
ALTER TABLE study_sites_new                      RENAME TO study_sites;
ALTER TABLE site_examiners_new                   RENAME TO site_examiners;
ALTER TABLE study_site_examiner_assignments_new  RENAME TO study_site_examiner_assignments;
ALTER TABLE audit_logs_new                       RENAME TO audit_logs;

-- ── Step 11: Indexes ──────────────────────────────────────────────────────────
CREATE INDEX IF NOT EXISTS idx_studies_status       ON studies(status);
CREATE INDEX IF NOT EXISTS idx_studies_phase        ON studies(phase);
CREATE INDEX IF NOT EXISTS idx_studies_sponsor      ON studies(sponsor);
CREATE INDEX IF NOT EXISTS idx_studies_protocolId   ON studies(protocolId);

CREATE INDEX IF NOT EXISTS idx_sites_country        ON sites(country);
CREATE INDEX IF NOT EXISTS idx_sites_status         ON sites(status);

CREATE INDEX IF NOT EXISTS idx_examiners_role       ON examiners(role);
CREATE INDEX IF NOT EXISTS idx_examiners_isActive   ON examiners(isActive);

CREATE INDEX IF NOT EXISTS idx_ss_studyId           ON study_sites(studyId);
CREATE INDEX IF NOT EXISTS idx_ss_siteId            ON study_sites(siteId);
CREATE INDEX IF NOT EXISTS idx_ss_status            ON study_sites(assignmentStatus);

CREATE INDEX IF NOT EXISTS idx_se_siteId            ON site_examiners(siteId);
CREATE INDEX IF NOT EXISTS idx_se_examinerId        ON site_examiners(examinerId);
CREATE INDEX IF NOT EXISTS idx_se_status            ON site_examiners(assignmentStatus);

CREATE INDEX IF NOT EXISTS idx_ssea_studySiteId     ON study_site_examiner_assignments(studySiteId);
CREATE INDEX IF NOT EXISTS idx_ssea_siteExaminerId  ON study_site_examiner_assignments(siteExaminerId);
CREATE INDEX IF NOT EXISTS idx_ssea_status          ON study_site_examiner_assignments(assignmentStatus);

CREATE INDEX IF NOT EXISTS idx_audit_actorUserId    ON audit_logs(actorUserId);
CREATE INDEX IF NOT EXISTS idx_audit_entityType     ON audit_logs(entityType);
CREATE INDEX IF NOT EXISTS idx_audit_action         ON audit_logs(action);
CREATE INDEX IF NOT EXISTS idx_audit_createdAt      ON audit_logs(createdAt);
