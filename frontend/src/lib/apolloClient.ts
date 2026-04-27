import { ApolloClient, InMemoryCache, createHttpLink, from } from '@apollo/client';
import { setContext } from '@apollo/client/link/context';
import { onError } from '@apollo/client/link/error';

// Registered by AuthProvider on mount — called when a 401 is detected
let _onUnauthenticated: (() => void) | null = null;
export const registerUnauthHandler = (fn: () => void) => { _onUnauthenticated = fn; };
export const clearUnauthHandler    = ()                => { _onUnauthenticated = null; };

const httpLink = createHttpLink({
  uri:         import.meta.env.VITE_GRAPHQL_URL,
  credentials: 'include',
});

const authLink = setContext((_, { headers }) => ({ headers: { ...headers } }));

const errorLink = onError(({ graphQLErrors, networkError }) => {
  if (graphQLErrors) {
    graphQLErrors.forEach(({ message, extensions }) => {
      console.error('[GraphQL]', message);
      // GraphQL-level UNAUTHENTICATED (thrown by requireAuth)
      if (extensions?.code === 'UNAUTHENTICATED') {
        _onUnauthenticated?.();
      }
    });
  }
  if (networkError) {
    console.error('[Network]', networkError);
    // HTTP 401 from Express authenticate middleware
    const status = (networkError as { statusCode?: number }).statusCode;
    if (status === 401) {
      _onUnauthenticated?.();
    }
  }
});

export const client = new ApolloClient({
  link:  from([errorLink, authLink, httpLink]),
  cache: new InMemoryCache(),
});
