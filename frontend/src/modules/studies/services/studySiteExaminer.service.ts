import { gql, useQuery, useMutation } from '@apollo/client';
import type { StudySiteExaminerAssignment } from '../../../graphql/types';

const ASSIGNMENT_FIELDS = gql`
  fragment AssignmentFields on StudySiteExaminerAssignment {
    id studyId siteId examinerId status assignedAt deactivatedAt
    examiner { id fullName role }
  }
`;

export const GET_STUDY_SITE_ASSIGNMENTS = gql`
  ${ASSIGNMENT_FIELDS}
  query GetStudySiteAssignments($studyId: ID!, $siteId: ID!) {
    studySiteExaminerAssignments(studyId: $studyId, siteId: $siteId) {
      ...AssignmentFields
    }
  }
`;

const ASSIGN_EXAMINER_TO_STUDY_SITE = gql`
  ${ASSIGNMENT_FIELDS}
  mutation AssignExaminerToStudySite($studyId: ID!, $siteId: ID!, $examinerId: ID!) {
    assignExaminerToStudySite(studyId: $studyId, siteId: $siteId, examinerId: $examinerId) {
      ...AssignmentFields
    }
  }
`;

const DEACTIVATE_ASSIGNMENT = gql`
  ${ASSIGNMENT_FIELDS}
  mutation DeactivateStudySiteExaminerAssignment($id: ID!) {
    deactivateStudySiteExaminerAssignment(id: $id) {
      ...AssignmentFields
    }
  }
`;

export const useGetStudySiteAssignments = (studyId: string, siteId: string) =>
  useQuery<{ studySiteExaminerAssignments: StudySiteExaminerAssignment[] }>(
    GET_STUDY_SITE_ASSIGNMENTS,
    { variables: { studyId, siteId }, skip: !studyId || !siteId, fetchPolicy: 'cache-and-network' },
  );

export const useAssignExaminerToStudySite = () =>
  useMutation<{ assignExaminerToStudySite: StudySiteExaminerAssignment }>(
    ASSIGN_EXAMINER_TO_STUDY_SITE,
    { refetchQueries: ['GetStudySiteAssignments'] },
  );

export const useDeactivateAssignment = () =>
  useMutation<{ deactivateStudySiteExaminerAssignment: StudySiteExaminerAssignment }>(
    DEACTIVATE_ASSIGNMENT,
    { refetchQueries: ['GetStudySiteAssignments'] },
  );
