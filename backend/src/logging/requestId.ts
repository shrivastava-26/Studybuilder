import { Request, Response, NextFunction } from 'express';
import { randomUUID } from 'crypto';
import { requestContextStorage } from './requestContext';
import { getUserFromToken } from '../middleware/auth';

export const requestIdMiddleware = (req: Request, res: Response, next: NextFunction): void => {
  const requestId     = (req.headers['x-request-id'] as string) || randomUUID();
  const correlationId = (req.headers['x-correlation-id'] as string) || requestId;

  res.setHeader('x-request-id', requestId);

  const user = getUserFromToken(req);

  requestContextStorage.run(
    {
      requestId,
      correlationId,
      actorId:    user?.id,
      actorRole:  user?.role,
      actorEmail: user?.email,
      ip:         req.ip ?? req.socket.remoteAddress,
      userAgent:  req.headers['user-agent'],
      route:      req.path,
      method:     req.method,
      startTime:  Date.now(),
    },
    next,
  );
};
