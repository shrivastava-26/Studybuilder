import { CorsOptions } from 'cors';
import { env } from './env';

export const corsPolicy: CorsOptions = {
  origin: env.clientOrigin,
  credentials: true,
};
