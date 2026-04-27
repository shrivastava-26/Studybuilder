import { gql, useQuery, useMutation } from '@apollo/client';
import { EXAMINER_FRAGMENT } from '../../../graphql/fragments';
import type { Examiner } from '../../../graphql/types';

const GET_EXAMINERS = gql`
  ${EXAMINER_FRAGMENT}
  query GetExaminers($role: String, $studyId: ID, $siteId: ID, $search: String) {
    examiners(role: $role, studyId: $studyId, siteId: $siteId, search: $search) {
      ...ExaminerFields
    }
  }
`;

export const GET_EXAMINER_QUERY = gql`
  ${EXAMINER_FRAGMENT}
  query GetExaminer($id: ID!) {
    examiner(id: $id) {
      ...ExaminerFields
    }
  }
`;

const GET_EXAMINER = GET_EXAMINER_QUERY;

const CREATE_EXAMINER = gql`
  ${EXAMINER_FRAGMENT}
  mutation CreateExaminer($input: ExaminerInput!) {
    createExaminer(input: $input) { ...ExaminerFields }
  }
`;

const UPDATE_EXAMINER = gql`
  ${EXAMINER_FRAGMENT}
  mutation UpdateExaminer($id: ID!, $input: ExaminerUpdateInput!) {
    updateExaminer(id: $id, input: $input) { ...ExaminerFields }
  }
`;

const DELETE_EXAMINER = gql`
  mutation DeleteExaminer($id: ID!) {
    deleteExaminer(id: $id)
  }
`;

const ASSIGN_EXAMINER_TO_SITE = gql`
  mutation AssignExaminerToSite($siteId: ID!, $examinerId: ID!) {
    assignExaminerToSite(siteId: $siteId, examinerId: $examinerId)
  }
`;

interface ExaminerVars { role?: string; studyId?: string; siteId?: string; search?: string }

export const useGetExaminers = (vars: ExaminerVars = {}) =>
  useQuery<{ examiners: Examiner[] }>(GET_EXAMINERS, { variables: vars, notifyOnNetworkStatusChange: true });

export const useGetExaminer = (id: string) =>
  useQuery<{ examiner: Examiner }>(GET_EXAMINER, { variables: { id }, skip: !id });

export const useCreateExaminer = () =>
  useMutation<{ createExaminer: Examiner }>(CREATE_EXAMINER, {
    refetchQueries: ['GetExaminers'],
  });

export const useUpdateExaminer = () =>
  useMutation<{ updateExaminer: Examiner }>(UPDATE_EXAMINER, {
    refetchQueries: ['GetExaminers'],
  });

export const useDeleteExaminer = () =>
  useMutation<{ deleteExaminer: boolean }>(DELETE_EXAMINER, {
    refetchQueries: ['GetExaminers'],
  });

export const useAssignExaminerToSite = () =>
  useMutation<{ assignExaminerToSite: boolean }>(ASSIGN_EXAMINER_TO_SITE, {
    refetchQueries: ['GetExaminers'],
    awaitRefetchQueries: true,
  });
