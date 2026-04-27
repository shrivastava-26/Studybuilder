import { studySiteExaminerService } from '../../modules/assignments/studySiteExaminer.service';
import { requireAuth, requireAdmin } from '../auth/auth.resolver';
import { Context } from '../index';
import { auditService } from '../../audit';
import { StudySiteExaminerAssignment } from '../../modules/assignments/studySiteExaminer.types';
import { db } from '../../db';

// Helper to resolve studySiteId → studyId/siteId for the query args
const findStudySiteId = (studyId: string, siteId: string): string | null => {
  const row = db.prepare("SELECT id FROM study_sites WHERE studyId = ? AND siteId = ? AND assignmentStatus = 'ACTIVE'")
    .get(studyId, siteId) as { id: string } | undefined;
  return row?.id ?? null;
};

export const studySiteExaminerResolvers = {
  Query: {
    studySiteExaminerAssignments(
      _: unknown,
      { studyId, siteId }: { studyId: string; siteId: string },
      { user }: Context,
    ) {
      requireAuth(user);
      const ssId = findStudySiteId(studyId, siteId);
      if (!ssId) return [];
      return studySiteExaminerService.getByStudySite(ssId);
    },

    studyExaminerAssignments(
      _: unknown,
      { studyId }: { studyId: string },
      { user }: Context,
    ) {
      requireAuth(user);
      return studySiteExaminerService.getByStudy(studyId);
    },
  },

  Mutation: {
    assignExaminerToStudySite(
      _: unknown,
      { studyId, siteId, examinerId, isPrimary }: { studyId: string; siteId: string; examinerId: string; isPrimary?: boolean },
      { user }: Context,
    ) {
      const u = requireAdmin(user);
      const result = studySiteExaminerService.assign(studyId, siteId, examinerId, isPrimary ?? false, String(u.id));
      auditService.log({
        action:        'ASSIGN_EXAMINER_TO_STUDY_SITE',
        outcome:       'SUCCESS',
        actorId:       u.id,
        actorEmail:    u.email,
        actorRole:     u.role,
        entityType:    'StudySiteExaminerAssignment',
        entityId:      result.id,
        operationName: 'assignExaminerToStudySite',
        metadata:      { studyId, siteId, examinerId },
      });
      return result;
    },

    deactivateStudySiteExaminerAssignment(
      _: unknown,
      { id }: { id: string },
      { user }: Context,
    ) {
      const u = requireAdmin(user);
      const result = studySiteExaminerService.deactivate(id);
      auditService.log({
        action:        'DEACTIVATE_STUDY_SITE_EXAMINER',
        outcome:       'SUCCESS',
        actorId:       u.id,
        actorEmail:    u.email,
        actorRole:     u.role,
        entityType:    'StudySiteExaminerAssignment',
        entityId:      id,
        operationName: 'deactivateStudySiteExaminerAssignment',
        metadata:      { action: 'deactivate' },
      });
      return result;
    },
  },

  StudySiteExaminerAssignment: {
    isPrimaryForStudySite: (a: StudySiteExaminerAssignment) => a.isPrimaryForStudySite === 1,
    examiner: (a: StudySiteExaminerAssignment, _: unknown, { loaders }: Context) => {
      const se = db.prepare('SELECT examinerId FROM site_examiners WHERE id = ?').get(a.siteExaminerId) as { examinerId: string } | undefined;
      return se ? loaders.examiner.load(se.examinerId) : null;
    },
    site: (a: StudySiteExaminerAssignment, _: unknown, { loaders }: Context) => {
      const ss = db.prepare('SELECT siteId FROM study_sites WHERE id = ?').get(a.studySiteId) as { siteId: string } | undefined;
      return ss ? loaders.site.load(ss.siteId) : null;
    },
    study: (a: StudySiteExaminerAssignment, _: unknown, { loaders }: Context) => {
      const ss = db.prepare('SELECT studyId FROM study_sites WHERE id = ?').get(a.studySiteId) as { studyId: string } | undefined;
      return ss ? loaders.study.load(ss.studyId) : null;
    },
  },
};
