import { examinerService } from '../../modules/examiners/examiner.service';
import { ExaminerInput, ExaminerFilter, Examiner } from '../../modules/examiners/examiner.types';
import { requireAuth, requireAdmin } from '../auth/auth.resolver';
import { Context } from '../index';
import { auditService } from '../../audit';
import { validate, ExaminerInputSchema } from '../../utils/validate';

interface ExaminerArgs { role?: string; studyId?: string; siteId?: string; search?: string; }

export const examinerResolvers = {
  Query: {
    examiners(_: unknown, args: ExaminerArgs, { user }: Context) {
      const u = requireAuth(user);
      auditService.log({ action: 'VIEW_EXAMINER_LIST', outcome: 'SUCCESS', actorId: u.id, actorEmail: u.email, actorRole: u.role, operationName: 'examiners' });
      return examinerService.getAll(args as ExaminerFilter);
    },
    examiner(_: unknown, { id }: { id: string }, { user }: Context) {
      const u = requireAuth(user);
      auditService.log({ action: 'VIEW_EXAMINER_DETAIL', outcome: 'SUCCESS', actorId: u.id, actorEmail: u.email, actorRole: u.role, entityType: 'Examiner', entityId: id, operationName: 'examiner' });
      return examinerService.getById(id);
    },
  },
  Mutation: {
    createExaminer(_: unknown, { input }: { input: ExaminerInput }, { user }: Context) {
      const u = requireAdmin(user);
      const validated = validate(ExaminerInputSchema, input);
      const examiner = examinerService.create(validated as ExaminerInput, String(u.id));
      auditService.log({ action: 'CREATE_EXAMINER', outcome: 'SUCCESS', actorId: u.id, actorEmail: u.email, actorRole: u.role, entityType: 'Examiner', entityId: examiner.id, operationName: 'createExaminer' });
      return examiner;
    },
    updateExaminer(_: unknown, { id, input }: { id: string; input: Partial<ExaminerInput> }, { user }: Context) {
      const u = requireAdmin(user);
      const validated = validate(ExaminerInputSchema.partial(), input);
      const examiner = examinerService.update(id, validated as Partial<ExaminerInput>, String(u.id));
      auditService.log({ action: 'UPDATE_EXAMINER', outcome: 'SUCCESS', actorId: u.id, actorEmail: u.email, actorRole: u.role, entityType: 'Examiner', entityId: id, operationName: 'updateExaminer' });
      return examiner;
    },
    deleteExaminer(_: unknown, { id }: { id: string }, { user }: Context) {
      const u = requireAdmin(user);
      const result = examinerService.remove(id);
      auditService.log({ action: 'DELETE_EXAMINER', outcome: 'SUCCESS', actorId: u.id, actorEmail: u.email, actorRole: u.role, entityType: 'Examiner', entityId: id, operationName: 'deleteExaminer' });
      return result;
    },
  },
  Examiner: {
    isActive: (e: Examiner) => e.isActive === 1,
    sites:    (e: Examiner, _: unknown, { loaders }: Context) => loaders.sitesByExaminer.load(e.id),
    studies:  (e: Examiner, _: unknown, { loaders }: Context) => loaders.studiesByExaminer.load(e.id),
  },
};
