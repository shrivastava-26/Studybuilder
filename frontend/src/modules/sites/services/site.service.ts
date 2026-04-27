import { gql, useQuery, useMutation } from '@apollo/client';
import { SITE_FRAGMENT, EXAMINER_FRAGMENT } from '../../../graphql/fragments';
import type { Site, Examiner } from '../../../graphql/types';

const GET_SITES = gql`
  ${SITE_FRAGMENT}
  query GetSites($status: String, $country: String, $city: String, $studyId: ID, $search: String) {
    sites(status: $status, country: $country, city: $city, studyId: $studyId, search: $search) {
      ...SiteFields
    }
  }
`;

const GET_SITE = gql`
  ${SITE_FRAGMENT}
  ${EXAMINER_FRAGMENT}
  query GetSite($id: ID!) {
    site(id: $id) {
      ...SiteFields
      examiners { ...ExaminerFields }
    }
  }
`;

const CREATE_SITE = gql`
  ${SITE_FRAGMENT}
  mutation CreateSite($input: SiteInput!) {
    createSite(input: $input) { ...SiteFields }
  }
`;

const UPDATE_SITE = gql`
  ${SITE_FRAGMENT}
  mutation UpdateSite($id: ID!, $input: SiteUpdateInput!) {
    updateSite(id: $id, input: $input) { ...SiteFields }
  }
`;

const DELETE_SITE = gql`
  mutation DeleteSite($id: ID!) {
    deleteSite(id: $id)
  }
`;

interface SiteVars { status?: string; country?: string; city?: string; studyId?: string; search?: string }

export const useGetSites = (vars: SiteVars = {}) =>
  useQuery<{ sites: Site[] }>(GET_SITES, { variables: vars, notifyOnNetworkStatusChange: true });

export const useGetSite = (id: string) =>
  useQuery<{ site: Site & { examiners: Examiner[] } }>(GET_SITE, {
    variables: { id },
    skip: !id,
    fetchPolicy: 'cache-and-network',
  });

export const useCreateSite = () =>
  useMutation<{ createSite: Site }>(CREATE_SITE, {
    refetchQueries: ['GetSites'],
  });

export const useUpdateSite = () =>
  useMutation<{ updateSite: Site }>(UPDATE_SITE, {
    refetchQueries: ['GetSites'],
  });

export const useDeleteSite = () =>
  useMutation<{ deleteSite: boolean }>(DELETE_SITE, {
    refetchQueries: ['GetSites'],
  });
