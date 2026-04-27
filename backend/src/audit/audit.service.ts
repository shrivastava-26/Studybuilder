import { auditRepository } from './audit.repository';
import { CreateAuditInput } from './audit.types';
import { logger } from '../logging/logger';
import { getRequestContext } from '../logging/requestContext';

export const auditService = {
  log(input: Omit<CreateAuditInput, 'requestId' | 'ipAddress' | 'userAgent' | 'route'> & Partial<Pick<CreateAuditInput, 'requestId' | 'ipAddress' | 'userAgent' | 'route'>>): void {
    const ctx = getRequestContext();
    const full: CreateAuditInput = {
      ...input,
      requestId:  input.requestId  ?? ctx?.requestId,
      ipAddress:  input.ipAddress  ?? ctx?.ip,
      userAgent:  input.userAgent  ?? ctx?.userAgent,
      route:      input.route      ?? ctx?.route,
      actorId:    input.actorId    ?? ctx?.actorId,
      actorEmail: input.actorEmail ?? ctx?.actorEmail,
      actorRole:  input.actorRole  ?? ctx?.actorRole,
    };

    try {
      auditRepository.create(full);
    } catch (err) {
      logger.error('Failed to persist audit log', { err, input: full });
    }

    logger.info('AUDIT', {
      action:      full.action,
      outcome:     full.outcome,
      actorId:     full.actorId,
      actorEmail:  full.actorEmail,
      entityType:  full.entityType,
      entityId:    full.entityId,
      requestId:   full.requestId,
      operationName: full.operationName,
    });
  },
};
