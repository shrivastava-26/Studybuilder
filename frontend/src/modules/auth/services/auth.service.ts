import { gql, useMutation, useQuery } from '@apollo/client';

const LOGIN_MUTATION = gql`
  mutation Login($email: String!, $password: String!) {
    login(email: $email, password: $password)
  }
`;

export const ME_QUERY = gql`
  query Me {
    me { id email role }
  }
`;

export const useLoginMutation  = () => useMutation<{ login: boolean }>(LOGIN_MUTATION);
export const useMeQuery        = () => useQuery<{ me: { id: string; email: string; role: string } | null }>(ME_QUERY, { fetchPolicy: 'network-only' });
