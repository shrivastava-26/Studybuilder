import { ApolloServer } from '@apollo/server';
import { GraphQLFormattedError } from 'graphql';
import { typeDefs, resolvers } from '../graphql';
import { apolloLoggingPlugin } from '../graphql/plugins/apolloLoggingPlugin';
import { env } from '../config';

const formatError = (formatted: GraphQLFormattedError, error: unknown): GraphQLFormattedError => {
  const code = formatted.extensions?.code as string | undefined;
  const safeCodes = new Set(['UNAUTHENTICATED', 'FORBIDDEN', 'NOT_FOUND', 'BAD_USER_INPUT', 'CONFLICT', 'STATE_TRANSITION_ERROR']);
  if (safeCodes.has(code ?? '')) return formatted;

  if (env.nodeEnv === 'production') {
    return {
      message:    'Internal server error',
      locations:  formatted.locations,
      path:       formatted.path,
      extensions: { code: 'INTERNAL_SERVER_ERROR' },
    };
  }
  return formatted;
};

export async function createApolloServer() {
  const server = new ApolloServer({
    typeDefs,
    resolvers,
    plugins:     [apolloLoggingPlugin],
    formatError,
  });
  await server.start();
  return server;
}
