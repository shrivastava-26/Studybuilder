import type { ApolloServerPlugin, GraphQLRequestContext } from '@apollo/server';
import { logger } from '../../logging/logger';
import type { Context } from '../index';

const SLOW_THRESHOLD_MS = 500;

export const apolloLoggingPlugin: ApolloServerPlugin<Context> = {
  async requestDidStart(reqCtx: GraphQLRequestContext<Context>) {
    const start = Date.now();
    const op    = reqCtx.request.operationName ?? 'anonymous';

    return {
      async didEncounterErrors({ errors }) {
        errors.forEach((err) => {
          const safeMsg  = String(err.message).replace(/[\r\n\t]/g, ' ').slice(0, 500);
          const safePath = err.path ? JSON.stringify(err.path).replace(/[\r\n]/g, '') : undefined;
          logger.error('GraphQL error', {
            operationName: op,
            message:       safeMsg,
            path:          safePath,
            code:          err.extensions?.code,
          });
        });
      },

      async willSendResponse() {
        const ms = Date.now() - start;
        const level = ms > SLOW_THRESHOLD_MS ? 'warn' : 'debug';
        logger.log(level, 'GraphQL operation', { operationName: op, durationMs: ms });
      },
    };
  },
};
