import { gql, useQuery } from '@apollo/client';
import type { StudyRow } from '../types/study.types';

const GET_STUDIES = gql`
  query GetStudies {
    studies {
      id protocolId name sponsor phase startDate endDate status
    }
  }
`;

export const useGetStudies = () => useQuery<{ studies: StudyRow[] }>(GET_STUDIES);
