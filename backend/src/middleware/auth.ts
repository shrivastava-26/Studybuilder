import jwt from 'jsonwebtoken';
import { Request, Response, NextFunction } from 'express';
import { env } from '../config/env';
import { unauthorizedError, forbiddenError } from '../utils/errors';

export interface AuthUser {
  id: string;
  email: string;
  role: string;
}

declare global {
  namespace Express {
    interface Request { user?: AuthUser; }
  }
}

const getToken = (req: Request): string | null => {
  return req.cookies?.token ?? null;
};

export const authenticate = (req: Request, res: Response, next: NextFunction) => {
  const token = getToken(req);

  if (!token) return res.status(401).json({ message: 'Unauthorized' });

  try {
    jwt.verify(token, env.jwtSecret) as AuthUser;
    return next();
  } catch {
    return res.status(401).json({ message: 'Unauthorized' });
  }
};

export const getUserFromToken = (req: Request): AuthUser | null => {
  const token = getToken(req);
  if (!token) return null;
  try {
    return jwt.verify(token, env.jwtSecret) as AuthUser;
  } catch {
    return null;
  }
};

/**
 * Generic role guard — throws a 403 GraphQLError if the user lacks the required role.
 * Use requireAdmin (in auth.resolver.ts) for the common ADMIN check.
 */
export const requireRole = (user: AuthUser | null, role: string): AuthUser => {
  if (!user) throw unauthorizedError();
  if (user.role !== role) throw forbiddenError(`Role '${role}' required`);
  return user;
};
