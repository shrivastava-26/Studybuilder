import { siteRepository } from './site.repository';
import { SiteFilter, SiteInput } from './site.types';
import { notFoundError, validationError } from '../../utils/errors';
import { validate, SiteInputSchema } from '../../utils/validate';
import { db } from '../../db';

const assertActiveHasExaminer = (siteId: string, status?: string): void => {
  if (status !== 'Active') return;
  const count = (db.prepare(
    "SELECT COUNT(*) as cnt FROM site_examiners WHERE siteId = ? AND assignmentStatus = 'ACTIVE'"
  ).get(siteId) as { cnt: number }).cnt;
  if (count < 1) throw validationError('Site cannot be Active without at least one assigned examiner');
};

export const siteService = {
  getAll: (filter?: SiteFilter) => siteRepository.findAll(filter),

  getById: (id: string) => {
    const s = siteRepository.findById(id);
    if (!s) throw notFoundError('Site');
    return s;
  },

  create: (input: SiteInput, actorId?: string) => {
    validate(SiteInputSchema, input);
    return siteRepository.create(input, actorId);
  },

  update: (id: string, input: Partial<SiteInput>, actorId?: string) => {
    validate(SiteInputSchema.partial(), input);
    if (input.status === 'Active') assertActiveHasExaminer(id, input.status);
    const s = siteRepository.update(id, input, actorId);
    if (!s) throw notFoundError('Site');
    return s;
  },

  remove: (id: string): boolean => {
    if (!siteRepository.findById(id)) throw notFoundError('Site');
    return siteRepository.remove(id);
  },
};
