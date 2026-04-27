import { gql } from '@apollo/client';

export const STUDY_FRAGMENT = gql`
  fragment StudyFields on Study {
    id protocolId name sponsor phase startDate endDate status activatedAt completedAt siteCount examinerCount
  }
`;

export const SITE_FRAGMENT = gql`
  fragment SiteFields on Site {
    id siteName city country status examinerCount
  }
`;

export const EXAMINER_FRAGMENT = gql`
  fragment ExaminerFields on Examiner {
    id fullName role isActive
  }
`;
