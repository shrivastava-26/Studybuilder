# StudyBuilder — Product Overview

## Purpose
StudyBuilder is a full-stack clinical study management platform for creating, viewing, and administering clinical research studies. It provides role-based access control, structured data management for studies, sites, examiners, and assignments, along with audit logging and dashboard analytics.

## Key Features
- **JWT Authentication** via HTTP-only cookies with role-based access (admin/viewer roles)
- **Study Management** — create, view, and manage clinical studies with status tracking
- **Site Management** — manage research sites associated with studies
- **Examiner Management** — assign and track examiners across studies and sites
- **Assignment Tracking** — link examiners to sites within studies
- **Dashboard Analytics** — KPI cards and charts summarizing study/site/examiner data
- **Global Search** — cross-entity search across studies, sites, and examiners
- **Admin Audit Log** — full audit trail of data mutations with admin-only access
- **Pagination & Filtering** — server-side pagination, filtering, and debounced search on all list views

## Target Users
- Clinical research administrators managing multi-site studies
- Study coordinators tracking examiner assignments
- Admin users requiring audit visibility into data changes

## Use Cases
1. Log in → view dashboard with study/site/examiner KPIs
2. Browse and manage studies, drill into individual study detail pages
3. Manage sites and examiners, assign examiners to study sites
4. Search across all entities globally
5. Admin users review audit logs for compliance
