import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { expressMiddleware } from '@apollo/server/express4';
import { corsPolicy } from '../config';
import { authenticate, getUserFromToken } from '../middleware/auth';
import { requestLogger } from '../middleware/logging';
import { morganMiddleware, requestIdMiddleware, getRequestContext } from '../logging';
import { createApolloServer } from './apollo';
import { createLoaders } from '../loaders';

const isPublicOperation = (req: express.Request): boolean => {
  const op = (req.body ?? {}).operationName as string | undefined;
  return op === 'Login' || op === 'Logout';
};

export const createApp = async () => {
  const app = express();
  app.use(cors(corsPolicy));
  app.use(express.json());
  app.use(cookieParser());
  app.use(requestIdMiddleware);   // seeds AsyncLocalStorage + sets x-request-id header
  app.use(morganMiddleware);      // HTTP logs → Winston httpLogger
  app.use(requestLogger);         // existing structured request logger

  app.get('/health', (_req, res) => res.json({ status: 'ok' }));

  const apolloServer = await createApolloServer();
  const graphqlMiddleware = expressMiddleware(apolloServer, {
    context: async ({ req, res }) => ({
      user:      getUserFromToken(req),
      res,
      loaders:   createLoaders(),
      requestId: getRequestContext()?.requestId ?? '',
    }),
  });

  app.use(
    '/graphql',
    (req, res, next) => (isPublicOperation(req) ? next() : authenticate(req, res, next)),
    graphqlMiddleware,
  );

  return app;
};
