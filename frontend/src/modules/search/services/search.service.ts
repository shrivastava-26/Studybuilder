import { gql, useQuery } from '@apollo/client';
import { STUDY_FRAGMENT, SITE_FRAGMENT, EXAMINER_FRAGMENT } from '../../../graphql/fragments';
import type { SearchResult } from '../../../graphql/types';

const SEARCH_QUERY = gql`
  ${STUDY_FRAGMENT}
  ${SITE_FRAGMENT}
  ${EXAMINER_FRAGMENT}
  query Search($q: String!) {
    search(q: $q) {
      studies   { ...StudyFields }
      sites     { ...SiteFields }
      examiners { ...ExaminerFields }
    }
  }
`;

export const useSearch = (q: string) =>
  useQuery<{ search: SearchResult }>(SEARCH_QUERY, { variables: { q }, skip: !q.trim() });
