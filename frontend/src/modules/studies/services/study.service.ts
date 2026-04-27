import { gql, useQuery, useMutation } from '@apollo/client';
import { STUDY_FRAGMENT, SITE_FRAGMENT, EXAMINER_FRAGMENT } from '../../../graphql/fragments';
import type { Study, Site } from '../../../graphql/types';

const GET_STUDIES = gql`
  ${STUDY_FRAGMENT}
  query GetStudies($status: String, $phase: String, $sponsor: String, $search: String) {
    studies(status: $status, phase: $phase, sponsor: $sponsor, search: $search) {
      ...StudyFields
    }
  }
`;

export const GET_STUDY = gql`
  ${STUDY_FRAGMENT}
  ${SITE_FRAGMENT}
  query GetStudy($id: ID!) {
    study(id: $id) {
      ...StudyFields
      sites { ...SiteFields }
    }
  }
`;

const CREATE_STUDY = gql`
  ${STUDY_FRAGMENT}
  mutation CreateStudy($input: StudyInput!) {
    createStudy(input: $input) { ...StudyFields }
  }
`;

const UPDATE_STUDY = gql`
  ${STUDY_FRAGMENT}
  mutation UpdateStudy($id: ID!, $input: StudyUpdateInput!) {
    updateStudy(id: $id, input: $input) { ...StudyFields }
  }
`;

const DELETE_STUDY = gql`
  mutation DeleteStudy($id: ID!) {
    deleteStudy(id: $id)
  }
`;

const ASSIGN_SITE_TO_STUDY = gql`
  mutation AssignSiteToStudy($studyId: ID!, $siteId: ID!) {
    assignSiteToStudy(studyId: $studyId, siteId: $siteId) {
      success
      studyActivated
    }
  }
`;

interface StudyFiltersVars { status?: string; phase?: string; sponsor?: string; search?: string }

export const useGetStudies = (vars: StudyFiltersVars = {}) =>
  useQuery<{ studies: Study[] }>(GET_STUDIES, { variables: vars, notifyOnNetworkStatusChange: true });

export const useGetStudy = (id: string) =>
  useQuery<{ study: Study & { sites: Site[] } }>(GET_STUDY, {
    variables: { id },
    skip: !id,
    fetchPolicy: 'cache-and-network',
  });

export const useCreateStudy = () =>
  useMutation<{ createStudy: Study }>(CREATE_STUDY, {
    refetchQueries: ['GetStudies'],
  });

export const useUpdateStudy = () =>
  useMutation<{ updateStudy: Study }>(UPDATE_STUDY, {
    refetchQueries: ['GetStudies', 'GetStudy'],
  });

export const useDeleteStudy = () =>
  useMutation<{ deleteStudy: boolean }>(DELETE_STUDY, {
    refetchQueries: ['GetStudies'],
  });

export const useAssignSiteToStudy = () =>
  useMutation<{ assignSiteToStudy: { success: boolean; studyActivated: boolean } }>(ASSIGN_SITE_TO_STUDY, {
    refetchQueries: ['GetStudies'],
    awaitRefetchQueries: true,
  });
