import { db } from '../../db';
import { notFoundError, conflictError, validationError, forbiddenError } from '../../utils/errors';
import { StudySite, SiteExaminer } from './studySiteExaminer.types';
import { studyService } from '../study/study.service';
import { randomUUID } from 'crypto';

const NOW = () => new Date().toISOString();

// ── study_sites ───────────────────────────────────────────────────────────────

const assignSiteToStudy = (studyId: string, siteId: string, actorId?: string): { studySite: StudySite; studyActivated: boolean } => {
  const study = db.prepare('SELECT id, status FROM studies WHERE id = ? AND deletedAt IS NULL').get(studyId) as
    { id: string; status: string } | undefined;
  if (!study) throw notFoundError('Study');
  if (study.status === 'Completed')
    throw forbiddenError('Cannot assign sites to a completed study.');

  const site = db.prepare('SELECT id, status FROM sites WHERE id = ?').get(siteId) as
    { id: string; status: string } | undefined;
  if (!site) throw notFoundError('Site');
  if (site.status === 'Inactive')
    throw validationError('Cannot assign an inactive site to a study');
  if (db.prepare('SELECT 1 FROM study_sites WHERE studyId = ? AND siteId = ?').get(studyId, siteId))
    throw conflictError('Site is already assigned to this study');

  const now = NOW();
  const id  = randomUUID();
  db.prepare(
    'INSERT INTO study_sites (id, studyId, siteId, assignmentStatus, activeFrom, assignedBy, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
  ).run(id, studyId, siteId, 'ACTIVE', now, actorId ?? null, now, now);
  const studySite = db.prepare('SELECT * FROM study_sites WHERE id = ?').get(id) as StudySite;

  // Auto-activate: Planned → Active on first site assignment
  const after = studyService.activateIfPlanned(studyId);
  return { studySite, studyActivated: after?.status === 'Active' && study.status === 'Planned' };
};

const removeSiteFromStudy = (studyId: string, siteId: string): boolean => {
  const ss = db.prepare('SELECT id FROM study_sites WHERE studyId = ? AND siteId = ?').get(studyId, siteId) as
    { id: string } | undefined;
  if (!ss) throw notFoundError('Assignment');
  const now = NOW();
  // Cascade-deactivate all SSE assignments for this study-site
  db.prepare(`
    UPDATE study_site_examiner_assignments
    SET assignmentStatus = 'INACTIVE', activeTo = ?, updatedAt = ?
    WHERE studySiteId = ? AND assignmentStatus = 'ACTIVE'
  `).run(now, now, ss.id);
  db.prepare('DELETE FROM study_sites WHERE id = ?').run(ss.id);
  return true;
};

// ── site_examiners ────────────────────────────────────────────────────────────

const assignExaminerToSite = (siteId: string, examinerId: string, isPrimary = false, actorId?: string): SiteExaminer => {
  if (!db.prepare('SELECT id FROM sites WHERE id = ?').get(siteId))
    throw notFoundError('Site');
  if (!db.prepare('SELECT id FROM examiners WHERE id = ? AND isActive = 1').get(examinerId))
    throw notFoundError('Examiner');
  if (db.prepare('SELECT 1 FROM site_examiners WHERE siteId = ? AND examinerId = ?').get(siteId, examinerId))
    throw conflictError('Examiner is already assigned to this site');

  const now = NOW();
  const id  = randomUUID();
  db.prepare(
    'INSERT INTO site_examiners (id, siteId, examinerId, assignmentStatus, isPrimaryAtSite, activeFrom, assignedBy, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
  ).run(id, siteId, examinerId, 'ACTIVE', isPrimary ? 1 : 0, now, actorId ?? null, now, now);
  return db.prepare('SELECT * FROM site_examiners WHERE id = ?').get(id) as SiteExaminer;
};

const removeExaminerFromSite = (siteId: string, examinerId: string): boolean => {
  const se = db.prepare('SELECT id FROM site_examiners WHERE siteId = ? AND examinerId = ?').get(siteId, examinerId) as
    { id: string } | undefined;
  if (!se) throw notFoundError('Assignment');
  const now = NOW();
  // Cascade-deactivate all SSE assignments referencing this site-examiner
  db.prepare(`
    UPDATE study_site_examiner_assignments
    SET assignmentStatus = 'INACTIVE', activeTo = ?, updatedAt = ?
    WHERE siteExaminerId = ? AND assignmentStatus = 'ACTIVE'
  `).run(now, now, se.id);
  db.prepare('DELETE FROM site_examiners WHERE id = ?').run(se.id);
  return true;
};

export const assignmentRepository = {
  assignSiteToStudy,
  removeSiteFromStudy,
  assignExaminerToSite,
  removeExaminerFromSite,
};
