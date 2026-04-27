import { siteService } from '../../modules/sites/site.service';
import { Site, SiteInput, SiteFilter } from '../../modules/sites/site.types';
import { requireAuth, requireAdmin } from '../auth/auth.resolver';
import { Context } from '../index';
import { auditService } from '../../audit';
import { validate, SiteInputSchema } from '../../utils/validate';

interface SiteArgs { status?: string; country?: string; city?: string; studyId?: string; search?: string; }

export const siteResolvers = {
  Query: {
    sites(_: unknown, args: SiteArgs, { user }: Context) {
      const u = requireAuth(user);
      auditService.log({ action: 'VIEW_SITE_LIST', outcome: 'SUCCESS', actorId: u.id, actorEmail: u.email, actorRole: u.role, operationName: 'sites' });
      return siteService.getAll(args as SiteFilter);
    },
    site(_: unknown, { id }: { id: string }, { user }: Context) {
      const u = requireAuth(user);
      auditService.log({ action: 'VIEW_SITE_DETAIL', outcome: 'SUCCESS', actorId: u.id, actorEmail: u.email, actorRole: u.role, entityType: 'Site', entityId: id, operationName: 'site' });
      return siteService.getById(id);
    },
  },
  Mutation: {
    createSite(_: unknown, { input }: { input: SiteInput }, { user }: Context) {
      const u = requireAdmin(user);
      const validated = validate(SiteInputSchema, input);
      const site = siteService.create(validated as SiteInput, String(u.id));
      auditService.log({ action: 'CREATE_SITE', outcome: 'SUCCESS', actorId: u.id, actorEmail: u.email, actorRole: u.role, entityType: 'Site', entityId: site.id, operationName: 'createSite' });
      return site;
    },
    updateSite(_: unknown, { id, input }: { id: string; input: Partial<SiteInput> }, { user }: Context) {
      const u = requireAdmin(user);
      const validated = validate(SiteInputSchema.partial(), input);
      const site = siteService.update(id, validated as Partial<SiteInput>, String(u.id));
      auditService.log({ action: 'UPDATE_SITE', outcome: 'SUCCESS', actorId: u.id, actorEmail: u.email, actorRole: u.role, entityType: 'Site', entityId: id, operationName: 'updateSite' });
      return site;
    },
    deleteSite(_: unknown, { id }: { id: string }, { user }: Context) {
      const u = requireAdmin(user);
      const result = siteService.remove(id);
      auditService.log({ action: 'DELETE_SITE', outcome: 'SUCCESS', actorId: u.id, actorEmail: u.email, actorRole: u.role, entityType: 'Site', entityId: id, operationName: 'deleteSite' });
      return result;
    },
  },
  Site: {
    examinerCount: (site: Site, _: unknown, { loaders }: Context) =>
      loaders.examinersBySite.load(site.id).then(e => e.length),
    examiners:     (site: Site, _: unknown, { loaders }: Context) =>
      loaders.examinersBySite.load(site.id),
    studies:       (site: Site, _: unknown, { loaders }: Context) =>
      loaders.studiesBySite.load(site.id),
  },
};
