import { auditRepository } from '../../audit';
import { requireAuth, requireAdmin } from '../auth/auth.resolver';
import { Context } from '../index';
import type { AuditFilter } from '../../audit/audit.types';

export const adminAuditResolvers = {
  Query: {
    auditLogs(_: unknown, args: {
      filter?: AuditFilter;
      page?: number;
      pageSize?: number;
      sortField?: string;
      sortDir?: 'ASC' | 'DESC';
    }, { user }: Context) {
      requireAdmin(user);
      const page     = args.page     ?? 1;
      const pageSize = Math.min(args.pageSize ?? 50, 200);
      const sort     = args.sortField ? { field: args.sortField, direction: args.sortDir } : undefined;
      const { items, total } = auditRepository.findAll(args.filter, sort, page, pageSize);
      return { items, total, page, pageSize, totalPages: Math.ceil(total / pageSize), hasNextPage: page * pageSize < total };
    },

    auditLog(_: unknown, { id }: { id: string }, { user }: Context) {
      requireAdmin(user);
      return auditRepository.findById(id) ?? null;
    },

    auditSummary(_: unknown, __: unknown, { user }: Context) {
      requireAdmin(user);
      const s = auditRepository.summary();
      return {
        totalToday:  s.total,
        denied:      s.denied,
        byAction:    s.byAction,
        byEntity:    s.byEntity,
        byActor:     s.byActor,
        activityDay: s.activityDay,
      };
    },

    entityAuditHistory(_: unknown, args: {
      entityType: string;
      entityId:   string;
      page?:      number;
      pageSize?:  number;
    }, { user }: Context) {
      requireAuth(user);
      const page     = args.page     ?? 1;
      const pageSize = Math.min(args.pageSize ?? 20, 100);
      const { items, total } = auditRepository.findAll(
        { entityType: args.entityType, entityId: args.entityId },
        { field: 'createdAt', direction: 'DESC' },
        page,
        pageSize,
      );
      return { items, total, page, pageSize, totalPages: Math.ceil(total / pageSize), hasNextPage: page * pageSize < total };
    },
  },
};
