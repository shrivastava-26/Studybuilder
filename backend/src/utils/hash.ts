import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { AuthUser } from '../middleware/auth';

export const hashPassword  = (password: string): string => bcrypt.hashSync(password, 10);
export const comparePassword = (plain: string, hashed: string): boolean => bcrypt.compareSync(plain, hashed);
export const signToken = (user: AuthUser): string =>
  jwt.sign({ id: user.id, email: user.email, role: user.role }, env.jwtSecret, { expiresIn: '8h' });
