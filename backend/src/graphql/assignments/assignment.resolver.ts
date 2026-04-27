import { assignmentRepository } from '../../modules/assignments/assignment.repository';
import { requireAuth, requireAdmin } from '../auth/auth.resolver';
import { Context } from '../index';
import { auditService } from '../../audit';
import { db } from '../../db';
import { StudySite, SiteExaminer } from '../../modules/assignments/studySiteExaminer.types';

export const assignmentResolvers = {
  Query: {
    studySites(_: unknown, { studyId }: { studyId: string }, { user }: Context) {
      requireAuth(user);
      return db.prepare("SELECT * FROM study_sites WHERE studyId = ? AND assignmentStatus = 'ACTIVE'").all(studyId);
    },
    siteExaminers(_: unknown, { siteId }: { siteId: string }, { user }: Context) {
      requireAuth(user);
      return db.prepare("SELECT * FROM site_examiners WHERE siteId = ? AND assignmentStatus = 'ACTIVE'").all(siteId);
    },
  },
  Mutation: {
    assignSiteToStudy(_: unknown, { studyId, siteId }: { studyId: string; siteId: string }, { user }: Context) {
      const u = requireAdmin(user);
      const result = assignmentRepository.assignSiteToStudy(studyId, siteId, String(u.id));
      auditService.log({ action: 'ASSIGN_SITE_TO_STUDY', outcome: 'SUCCESS', actorId: u.id, actorEmail: u.email, actorRole: u.role, entityType: 'StudySite', entityId: result.studySite.id, operationName: 'assignSiteToStudy', metadata: { studyId, siteId, studyActivated: result.studyActivated } });
      return { success: true, studyActivated: result.studyActivated };
    },
    removeSiteFromStudy(_: unknown, { studyId, siteId }: { studyId: string; siteId: string }, { user }: Context) {
      const u = requireAdmin(user);
      const result = assignmentRepository.removeSiteFromStudy(studyId, siteId);
      auditService.log({ action: 'ASSIGN_SITE_TO_STUDY', outcome: 'SUCCESS', actorId: u.id, actorEmail: u.email, actorRole: u.role, entityType: 'StudySite', entityId: `${studyId}-${siteId}`, operationName: 'removeSiteFromStudy', metadata: { studyId, siteId, action: 'remove' } });
      return result;
    },
    assignExaminerToSite(_: unknown, { siteId, examinerId, isPrimary }: { siteId: string; examinerId: string; isPrimary?: boolean }, { user }: Context) {
      const u = requireAdmin(user);
      const result = assignmentRepository.assignExaminerToSite(siteId, examinerId, isPrimary ?? false, String(u.id));
      auditService.log({ action: 'ASSIGN_EXAMINER_TO_SITE', outcome: 'SUCCESS', actorId: u.id, actorEmail: u.email, actorRole: u.role, entityType: 'SiteExaminer', entityId: result.id, operationName: 'assignExaminerToSite', metadata: { siteId, examinerId } });
      return result;
    },
    removeExaminerFromSite(_: unknown, { siteId, examinerId }: { siteId: string; examinerId: string }, { user }: Context) {
      const u = requireAdmin(user);
      const result = assignmentRepository.removeExaminerFromSite(siteId, examinerId);
      auditService.log({ action: 'ASSIGN_EXAMINER_TO_SITE', outcome: 'SUCCESS', actorId: u.id, actorEmail: u.email, actorRole: u.role, entityType: 'SiteExaminer', entityId: `${siteId}-${examinerId}`, operationName: 'removeExaminerFromSite', metadata: { siteId, examinerId, action: 'remove' } });
      return result;
    },
  },
  StudySite: {
    study: (ss: StudySite, _: unknown, { loaders }: Context) => loaders.study.load(ss.studyId),
    site:  (ss: StudySite, _: unknown, { loaders }: Context) => loaders.site.load(ss.siteId),
  },
  SiteExaminer: {
    isPrimaryAtSite: (se: SiteExaminer) => se.isPrimaryAtSite === 1,
    site:     (se: SiteExaminer, _: unknown, { loaders }: Context) => loaders.site.load(se.siteId),
    examiner: (se: SiteExaminer, _: unknown, { loaders }: Context) => loaders.examiner.load(se.examinerId),
  },
};
