import { GraphQLError } from 'graphql';

export const notFoundError = (entity: string) =>
  new GraphQLError(`${entity} not found`, { extensions: { code: 'NOT_FOUND' } });

export const unauthorizedError = () =>
  new GraphQLError('Unauthorized', { extensions: { code: 'UNAUTHENTICATED' } });

/** 403 — authenticated but lacks the required role/permission. */
export const forbiddenError = (reason = 'Forbidden') =>
  new GraphQLError(reason, { extensions: { code: 'FORBIDDEN' } });

/** 409 — resource already exists (e.g. duplicate protocolId). */
export const conflictError = (message: string) =>
  new GraphQLError(message, { extensions: { code: 'CONFLICT' } });

export const validationError = (message: string) =>
  new GraphQLError(message, { extensions: { code: 'BAD_USER_INPUT' } });
