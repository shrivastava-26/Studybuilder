import { studyRepository } from './study.repository';
import { StudyInput, StudyFilter } from './study.types';
import { notFoundError, conflictError, forbiddenError } from '../../utils/errors';
import { db } from '../../db';
import { logger } from '../../utils/logger';

export const studyService = {
  getAll:  (filter?: StudyFilter) => studyRepository.findAll(filter),

  getById: (id: string) => {
    const s = studyRepository.findById(id);
    if (!s) throw notFoundError('Study');
    return s;
  },

  create: (input: StudyInput, actorId?: string) => {
    const exists = db.prepare('SELECT id FROM studies WHERE protocolId = ?').get(input.protocolId);
    if (exists) throw conflictError(`Protocol ID '${input.protocolId}' already exists`);
    return studyRepository.create(input, actorId);
  },

  update: (id: string, input: Partial<StudyInput>, actorId?: string) => {
    const existing = studyRepository.findById(id);
    if (!existing) throw notFoundError('Study');
    if (existing.status === 'Completed') throw forbiddenError('This study is completed and can no longer be modified.');
    const updated = studyRepository.update(id, input, actorId)!;
    // If endDate was pushed into the past and study is Active, auto-complete immediately
    if (updated.status === 'Active' && updated.endDate <= new Date().toISOString().slice(0, 10)) {
      return studyRepository.completeStudy(id) ?? updated;
    }
    return updated;
  },

  remove: (id: string): boolean => {
    const existing = studyRepository.findById(id);
    if (!existing) throw notFoundError('Study');
    if (existing.status === 'Completed') throw forbiddenError('This study is completed and can no longer be deleted.');
    return studyRepository.remove(id);
  },

  /** Called by assignment layer after a site is successfully assigned. */
  activateIfPlanned: (id: string) => {
    const study = studyRepository.findById(id);
    if (study?.status === 'Planned') return studyRepository.activateStudy(id);
    return study;
  },

  /** Cron: complete all Active studies whose endDate has passed. */
  autoCompleteExpired: (): number => {
    const expired = studyRepository.findActiveStudiesPastEndDate();
    for (const s of expired) {
      studyRepository.completeStudy(String(s.id));
      logger.info('Study auto-completed', { studyId: s.id, endDate: s.endDate });
    }
    return expired.length;
  },
};
