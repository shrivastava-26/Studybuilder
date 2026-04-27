import { dashboardService } from '../../modules/dashboard/dashboard.service';
import { requireAuth } from '../auth/auth.resolver';
import { Context } from '../index';
import { auditService } from '../../audit';

export const dashboardResolvers = {
  Query: {
    dashboardStats(_: unknown, __: unknown, { user }: Context) {
      const u = requireAuth(user);
      auditService.log({ action: 'VIEW_DASHBOARD', outcome: 'SUCCESS', actorId: u.id, actorEmail: u.email, actorRole: u.role, operationName: 'dashboardStats' });
      return dashboardService.getSummary();
    },
  },
};
