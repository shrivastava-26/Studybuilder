import { z } from 'zod';
import { GraphQLError } from 'graphql';

export const PaginationSchema = z.object({
  page:     z.number().int().min(1).optional(),
  pageSize: z.number().int().min(1).max(100).optional(),
});

export const SortSchema = z.object({
  field:     z.string().min(1),
  direction: z.enum(['ASC', 'DESC']).optional(),
});

export const StudyInputBaseSchema = z.object({
  studyName:  z.string().min(1).max(200),
  sponsor:    z.string().min(1).max(200),
  phase:      z.enum(['Phase I', 'Phase II', 'Phase III', 'Phase IV']),
  protocolId: z.string().min(1).max(50),
  startDate:  z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'startDate must be YYYY-MM-DD'),
  endDate:    z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'endDate must be YYYY-MM-DD'),
});

export const StudyInputSchema = StudyInputBaseSchema.refine(
  data => !data.startDate || !data.endDate || data.endDate >= data.startDate,
  { message: 'End date cannot be earlier than start date.', path: ['endDate'] },
);

export const StudyUpdateSchema = StudyInputBaseSchema.partial().refine(
  data => !data.startDate || !data.endDate || data.endDate >= data.startDate,
  { message: 'End date cannot be earlier than start date.', path: ['endDate'] },
);

export const SiteInputSchema = z.object({
  siteName: z.string().min(1).max(200),
  city:     z.string().min(1).max(100),
  country:  z.string().min(1).max(100),
  status:   z.enum(['Active', 'Inactive']).optional(),
});

export const ExaminerInputSchema = z.object({
  fullName: z.string().min(1).max(200),
  role:     z.enum(['Principal Investigator', 'Sub-Investigator']),
});

export const GlobalSearchSchema = z.object({
  query: z.string().min(1).max(200),
});

export function validate<T>(schema: z.ZodSchema<T>, input: unknown): T {
  const result = schema.safeParse(input);
  if (!result.success) {
    const msg = result.error.issues.map((e: z.ZodIssue) => `${e.path.join('.')}: ${e.message}`).join('; ');
    throw new GraphQLError(msg, { extensions: { code: 'BAD_USER_INPUT' } });
  }
  return result.data;
}
