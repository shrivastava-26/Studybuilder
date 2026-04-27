import { authTypeDefs }       from './auth/auth.typeDefs';
import { studyTypeDefs }      from './study/study.typeDefs';
import { siteTypeDefs }       from './site/site.typeDefs';
import { examinerTypeDefs }   from './examiner/examiner.typeDefs';
import { dashboardTypeDefs }  from './dashboard/dashboard.typeDefs';
import { searchTypeDefs }     from './search/search.typeDefs';
import { adminAuditTypeDefs } from './admin/adminAudit.typeDefs';
import { assignmentTypeDefs }           from './assignments/assignment.typeDefs';
import { studySiteExaminerTypeDefs }    from './studySiteExaminer/studySiteExaminer.typeDefs';

import { authResolvers }                from './auth/auth.resolver';
import { studyResolvers }              from './study/study.resolver';
import { siteResolvers }               from './site/site.resolver';
import { examinerResolvers }           from './examiner/examiner.resolver';
import { dashboardResolvers }          from './dashboard/dashboard.resolver';
import { searchResolvers }             from './search/search.resolver';
import { adminAuditResolvers }         from './admin/adminAudit.resolver';
import { assignmentResolvers }         from './assignments/assignment.resolver';
import { studySiteExaminerResolvers }  from './studySiteExaminer/studySiteExaminer.resolver';

import { Response } from 'express';
import { AuthUser } from '../middleware/auth';
import { Loaders } from '../loaders';

export interface Context {
  user:      AuthUser | null;
  res:       Response;
  loaders:   Loaders;
  requestId: string;
}

export const typeDefs  = [authTypeDefs, studyTypeDefs, siteTypeDefs, examinerTypeDefs, dashboardTypeDefs, searchTypeDefs, adminAuditTypeDefs, assignmentTypeDefs, studySiteExaminerTypeDefs];
export const resolvers = [authResolvers, studyResolvers, siteResolvers, examinerResolvers, dashboardResolvers, searchResolvers, adminAuditResolvers, assignmentResolvers, studySiteExaminerResolvers];
