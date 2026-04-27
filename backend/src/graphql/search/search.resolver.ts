import { searchService, SearchFilters } from '../../modules/search/search.service';
import { requireAuth } from '../auth/auth.resolver';
import { Context } from '../index';
import { auditService } from '../../audit';

export const searchResolvers = {
  Query: {
    search(_: unknown, { q, filters }: { q: string; filters?: SearchFilters }, { user }: Context) {
      const u = requireAuth(user);
      if (!q?.trim()) return { studies: [], sites: [], examiners: [], totalStudies: 0, totalSites: 0, totalExaminers: 0 };
      auditService.log({ action: 'GLOBAL_SEARCH', outcome: 'SUCCESS', actorId: u.id, actorEmail: u.email, actorRole: u.role, operationName: 'search', metadata: { query: q, ...filters } });
      return searchService.search(q, filters);
    },
  },
};
