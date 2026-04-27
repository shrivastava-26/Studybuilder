import { db } from '../../db';
import { notFoundError, conflictError, validationError } from '../../utils/errors';
import { StudySiteExaminerAssignment } from './studySiteExaminer.types';
import { randomUUID } from 'crypto';

const NOW = () => new Date().toISOString();

const findByStudySite = (studySiteId: string): StudySiteExaminerAssignment[] =>
  db.prepare(`
    SELECT * FROM study_site_examiner_assignments
    WHERE studySiteId = ? AND assignmentStatus = 'ACTIVE'
  `).all(studySiteId) as StudySiteExaminerAssignment[];

const findByStudy = (studyId: string): StudySiteExaminerAssignment[] =>
  db.prepare(`
    SELECT ssea.* FROM study_site_examiner_assignments ssea
    JOIN study_sites ss ON ss.id = ssea.studySiteId
    WHERE ss.studyId = ? AND ssea.assignmentStatus = 'ACTIVE'
  `).all(studyId) as StudySiteExaminerAssignment[];

const findById = (id: string): StudySiteExaminerAssignment | undefined =>
  db.prepare('SELECT * FROM study_site_examiner_assignments WHERE id = ?')
    .get(id) as StudySiteExaminerAssignment | undefined;

const assign = (studyId: string, siteId: string, examinerId: string, isPrimary = false, actorId?: string): StudySiteExaminerAssignment => {
  // 1. Study must exist and not be Completed
  const study = db.prepare('SELECT id, status FROM studies WHERE id = ?').get(studyId) as
    { id: string; status: string } | undefined;
  if (!study) throw notFoundError('Study');
  if (study.status === 'Completed') throw validationError('Cannot assign examiners to a completed study');

  // 2. Site must exist and not be Inactive
  const site = db.prepare('SELECT id, status FROM sites WHERE id = ?').get(siteId) as
    { id: string; status: string } | undefined;
  if (!site) throw notFoundError('Site');
  if (site.status === 'Inactive') throw validationError('Cannot assign examiners to an inactive site');

  // 3. Study-site link must exist
  const studySite = db.prepare('SELECT id FROM study_sites WHERE studyId = ? AND siteId = ? AND assignmentStatus = ?')
    .get(studyId, siteId, 'ACTIVE') as { id: string } | undefined;
  if (!studySite) throw validationError('Site is not assigned to this study');

  // 4. Examiner must be assigned to this site
  const siteExaminer = db.prepare('SELECT id FROM site_examiners WHERE siteId = ? AND examinerId = ? AND assignmentStatus = ?')
    .get(siteId, examinerId, 'ACTIVE') as { id: string } | undefined;
  if (!siteExaminer) throw validationError('Examiner is not assigned to this site');

  // 5. Check for existing assignment (reactivate if INACTIVE, conflict if ACTIVE)
  const existing = db.prepare(
    'SELECT id, assignmentStatus FROM study_site_examiner_assignments WHERE studySiteId = ? AND siteExaminerId = ?'
  ).get(studySite.id, siteExaminer.id) as { id: string; assignmentStatus: string } | undefined;

  if (existing) {
    if (existing.assignmentStatus === 'ACTIVE') throw conflictError('Examiner is already assigned to this study-site');
    const now = NOW();
    db.prepare(`
      UPDATE study_site_examiner_assignments
      SET assignmentStatus = 'ACTIVE', activeTo = NULL, activeFrom = ?, assignedBy = ?, updatedAt = ?
      WHERE id = ?
    `).run(now, actorId ?? null, now, existing.id);
    return findById(existing.id)!;
  }

  const now = NOW();
  const id  = randomUUID();
  db.prepare(`
    INSERT INTO study_site_examiner_assignments (id, studySiteId, siteExaminerId, assignmentStatus, isPrimaryForStudySite, activeFrom, assignedBy, createdAt, updatedAt)
    VALUES (?, ?, ?, 'ACTIVE', ?, ?, ?, ?, ?)
  `).run(id, studySite.id, siteExaminer.id, isPrimary ? 1 : 0, now, actorId ?? null, now, now);

  return findById(id)!;
};

const deactivate = (id: string): StudySiteExaminerAssignment => {
  const existing = findById(id);
  if (!existing) throw notFoundError('Assignment');
  if (existing.assignmentStatus === 'INACTIVE') throw conflictError('Assignment is already inactive');

  const now = NOW();
  db.prepare(`
    UPDATE study_site_examiner_assignments
    SET assignmentStatus = 'INACTIVE', activeTo = ?, updatedAt = ?
    WHERE id = ?
  `).run(now, now, id);

  return findById(id)!;
};

export const studySiteExaminerRepository = {
  findByStudySite,
  findByStudy,
  findById,
  assign,
  deactivate,
};
