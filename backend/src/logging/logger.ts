import winston from 'winston';
import { transports } from './transports';
import { getRequestContext } from './requestContext';

const addContext = winston.format((info) => {
  const ctx = getRequestContext();
  if (ctx) {
    info.requestId     = ctx.requestId;
    info.correlationId = ctx.correlationId;
    if (ctx.actorId)    info.actorId   = ctx.actorId;
    if (ctx.actorRole)  info.actorRole = ctx.actorRole;
    if (ctx.route)      info.route     = ctx.route;
    if (ctx.method)     info.method    = ctx.method;
  }
  return info;
});

export const logger = winston.createLogger({
  levels: { ...winston.config.npm.levels, http: 3 },
  level:  'http',
  format: winston.format.combine(addContext(), winston.format.timestamp(), winston.format.errors({ stack: true })),
  transports: [transports.console, transports.app, transports.err],
});

// Separate http transport so HTTP logs don't flood app.log
export const httpLogger = winston.createLogger({
  level:      'http',
  format:     winston.format.combine(addContext(), winston.format.timestamp()),
  transports: [transports.console, transports.http],
});
