import { db } from '../../db';
import { signToken, comparePassword } from '../../utils/hash';
import { AuthUser } from '../../middleware/auth';
import { DbUser } from '../../modules/user/user.types';
import { Context } from '../index';
import { unauthorizedError, forbiddenError, validationError } from '../../utils/errors';
import { auditService } from '../../audit';

export const requireAuth = (user: AuthUser | null): AuthUser => {
  if (!user) throw unauthorizedError();
  return user;
};

export const requireAdmin = (user: AuthUser | null): AuthUser => {
  const u = requireAuth(user);
  if (u.role !== 'ADMIN') {
    auditService.log({ action: 'PERMISSION_DENIED', outcome: 'DENIED', actorId: u.id, actorEmail: u.email, actorRole: u.role });
    throw forbiddenError('Admin role required');
  }
  return u;
};

export const authResolvers = {
  Query: {
    me(_: unknown, __: unknown, { user }: Context) {
      requireAuth(user);
      return user;
    },
  },
  Mutation: {
    login(_: unknown, { email, password }: { email: string; password: string }, { res }: Context) {
      const user = db.prepare('SELECT * FROM users WHERE email = ? AND isActive = 1').get(email) as DbUser | undefined;
      if (!user || !comparePassword(password, user.passwordHash)) {
        auditService.log({ action: 'LOGIN_FAILURE', outcome: 'FAILURE', actorEmail: email, metadata: { reason: 'Invalid credentials' } });
        throw validationError('Invalid credentials');
      }
      const token = signToken({ id: user.id, email: user.email, role: user.role });
      res.cookie('token', token, { httpOnly: true, sameSite: 'lax', maxAge: 8 * 60 * 60 * 1000 });
      auditService.log({ action: 'LOGIN_SUCCESS', outcome: 'SUCCESS', actorId: user.id, actorEmail: user.email, actorRole: user.role });
      return true;
    },
    logout(_: unknown, __: unknown, { res, user }: Context) {
      res.clearCookie('token');
      if (user) auditService.log({ action: 'LOGOUT', outcome: 'SUCCESS', actorId: user.id, actorEmail: user.email, actorRole: user.role });
      return true;
    },
  },
};
