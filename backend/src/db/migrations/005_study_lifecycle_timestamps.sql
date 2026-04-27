-- 005_study_lifecycle_timestamps.sql
-- Adds lifecycle timestamp columns for automated Planned → Active → Completed transitions.

ALTER TABLE studies ADD COLUMN activatedAt  TEXT;
ALTER TABLE studies ADD COLUMN completedAt  TEXT;
