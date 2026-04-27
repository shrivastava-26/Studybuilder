import { studyService } from '../../modules/study/study.service';
import { StudyInput, StudyFilter, Study } from '../../modules/study/study.types';
import { requireAuth, requireAdmin } from '../auth/auth.resolver';
import { Context } from '../index';
import { auditService } from '../../audit';
import { validate, StudyInputSchema, StudyUpdateSchema } from '../../utils/validate';
import { conflictError } from '../../utils/errors';

interface StudyArgs { status?: string; phase?: string; sponsor?: string; search?: string; }

// GraphQL uses `name`; DB column is `studyName` — map at the resolver boundary
const toDbInput = (vals: Record<string, unknown>): Partial<StudyInput> => {
  const { name, ...rest } = vals as { name?: string; [k: string]: unknown };
  return { ...(name !== undefined ? { studyName: name } : {}), ...rest } as Partial<StudyInput>;
};

export const studyResolvers = {
  Query: {
    studies(_: unknown, args: StudyArgs, { user }: Context) {
      const u = requireAuth(user);
      auditService.log({ action: 'VIEW_STUDY_LIST', outcome: 'SUCCESS', actorId: u.id, actorEmail: u.email, actorRole: u.role, operationName: 'studies' });
      return studyService.getAll(args as StudyFilter);
    },
    study(_: unknown, { id }: { id: string }, { user }: Context) {
      const u = requireAuth(user);
      auditService.log({ action: 'VIEW_STUDY_DETAIL', outcome: 'SUCCESS', actorId: u.id, actorEmail: u.email, actorRole: u.role, entityType: 'Study', entityId: id, operationName: 'study' });
      return studyService.getById(id);
    },
  },
  Mutation: {
    createStudy(_: unknown, { input }: { input: Record<string, unknown> }, { user }: Context) {
      const u = requireAdmin(user);
      const mapped = toDbInput(input);
      const validated = validate(StudyInputSchema, mapped) as unknown as StudyInput;
      try {
        const study = studyService.create(validated, u.id);
        auditService.log({ action: 'CREATE_STUDY', outcome: 'SUCCESS', actorId: u.id, actorEmail: u.email, actorRole: u.role, entityType: 'Study', entityId: study.id, operationName: 'createStudy' });
        return study;
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : '';
        if (msg.includes('UNIQUE') || msg.includes('unique')) throw conflictError('A study with this protocol ID already exists');
        throw err;
      }
    },
    updateStudy(_: unknown, { id, input }: { id: string; input: Record<string, unknown> }, { user }: Context) {
      const u = requireAdmin(user);
      const mapped = toDbInput(input);
      const validated = validate(StudyUpdateSchema, mapped) as unknown as Partial<StudyInput>;
      const study = studyService.update(id, validated, u.id);
      auditService.log({ action: 'UPDATE_STUDY', outcome: 'SUCCESS', actorId: u.id, actorEmail: u.email, actorRole: u.role, entityType: 'Study', entityId: id, operationName: 'updateStudy' });
      return study;
    },
    deleteStudy(_: unknown, { id }: { id: string }, { user }: Context) {
      const u = requireAdmin(user);
      auditService.log({ action: 'DELETE_STUDY', outcome: 'SUCCESS', actorId: u.id, actorEmail: u.email, actorRole: u.role, entityType: 'Study', entityId: id, operationName: 'deleteStudy' });
      return studyService.remove(id);
    },
  },
  Study: {
    // Map DB column studyName → GraphQL field name
    name:         (study: Study) => study.studyName,
    siteCount:    (study: Study, _: unknown, { loaders }: Context) =>
      loaders.sitesByStudy.load(study.id).then(s => s.length),
    examinerCount:(study: Study, _: unknown, { loaders }: Context) =>
      loaders.examinersByStudy.load(study.id).then(e => e.length),
    sites:        (study: Study, _: unknown, { loaders }: Context) =>
      loaders.sitesByStudy.load(study.id),
  },
};
