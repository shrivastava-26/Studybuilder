# StudyBuilder Frontend — Product Overview

## Purpose
StudyBuilder is a clinical trial management web application for managing studies, sites, and examiners. It provides a structured interface for research operations teams to track study lifecycle, site assignments, and personnel.

## Key Features
- **Dashboard** — KPI overview with charts and summary metrics for active studies/sites
- **Studies** — List and detail views for clinical studies with status/phase tracking
- **Sites** — Site management with status tracking (Active/Inactive)
- **Examiners** — Personnel management with role assignments (PI, Sub-Investigator, Coordinator, etc.)
- **Global Search** — Cross-entity search across studies, sites, and examiners
- **Authentication** — Role-based access (admin/viewer) with session persistence
- **Protected Routes** — All core pages require authentication

## Target Users
- Clinical research coordinators and data managers
- Principal investigators and sub-investigators
- Study administrators managing multi-site trials

## Domain Constants
- Study statuses: `Planned`, `Active`, `Completed`
- Study phases: `Phase I` through `Phase IV`
- Site statuses: `Active`, `Inactive`
- Examiner roles: Principal Investigator, Sub-Investigator, Study Coordinator, Data Manager, Pharmacist

## Routes
| Path | Page |
|------|------|
| `/dashboard` | Dashboard overview |
| `/studies` | Study list |
| `/studies/:id` | Study detail |
| `/sites` | Site list |
| `/sites/:id` | Site detail |
| `/examiners` | Examiner list |
| `/examiners/:id` | Examiner detail |
| `/search` | Global search |
| `/login` | Authentication |
