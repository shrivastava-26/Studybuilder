import { lazy, Suspense } from 'react';
import { createBrowserRouter, Navigate } from 'react-router-dom';
import { ROUTES } from '../constants';
import ProtectedRoute from './ProtectedRoute';
import { PageFallback } from '../components/ui';
import AppShell from '../components/layout/AppShell';
import ErrorPage    from '../pages/error/ErrorPage';
import NotFoundPage from '../pages/error/NotFoundPage';

const LoginPage        = lazy(() => import('../modules/auth/pages/LoginPage'));
const DashboardPage    = lazy(() => import('../modules/dashboard/pages/DashboardPage'));
const StudyListPage    = lazy(() => import('../modules/studies/pages/StudyListPage'));
const StudyDetailPage  = lazy(() => import('../modules/studies/pages/StudyDetailPage'));
const SiteListPage     = lazy(() => import('../modules/sites/pages/SiteListPage'));
const SiteDetailPage   = lazy(() => import('../modules/sites/pages/SiteDetailPage'));
const ExaminerListPage   = lazy(() => import('../modules/examiners/pages/ExaminerListPage'));
const ExaminerDetailPage = lazy(() => import('../modules/examiners/pages/ExaminerDetailPage'));
const SearchPage       = lazy(() => import('../modules/search/pages/SearchPage'));
const AdminAuditPage   = lazy(() => import('../modules/admin/pages/AdminAuditPage'));

const shell = (element: React.ReactNode) => (
  <ProtectedRoute>
    <AppShell>
      <Suspense fallback={<PageFallback />}>{element}</Suspense>
    </AppShell>
  </ProtectedRoute>
);

/** Admin-only shell — redirects non-admins to dashboard */
const adminShell = (element: React.ReactNode) => (
  <ProtectedRoute adminOnly>
    <AppShell>
      <Suspense fallback={<PageFallback />}>{element}</Suspense>
    </AppShell>
  </ProtectedRoute>
);

export const router = createBrowserRouter([
  {
    path: ROUTES.LOGIN,
    element: <Suspense fallback={<PageFallback />}><LoginPage /></Suspense>,
    errorElement: <ErrorPage />,
  },
  {
    path: ROUTES.DASHBOARD,
    element: shell(<DashboardPage />),
    errorElement: <ErrorPage />,
  },
  {
    path: ROUTES.STUDIES,
    element: shell(<StudyListPage />),
    errorElement: <ErrorPage />,
  },
  {
    path: ROUTES.STUDY_DETAIL,
    element: shell(<StudyDetailPage />),
    errorElement: <ErrorPage />,
  },
  {
    path: ROUTES.SITES,
    element: shell(<SiteListPage />),
    errorElement: <ErrorPage />,
  },
  {
    path: ROUTES.SITE_DETAIL,
    element: shell(<SiteDetailPage />),
    errorElement: <ErrorPage />,
  },
  {
    path: ROUTES.EXAMINERS,
    element: shell(<ExaminerListPage />),
    errorElement: <ErrorPage />,
  },
  {
    path: ROUTES.EXAMINER_DETAIL,
    element: shell(<ExaminerDetailPage />),
    errorElement: <ErrorPage />,
  },
  {
    path: ROUTES.SEARCH,
    element: shell(<SearchPage />),
    errorElement: <ErrorPage />,
  },
  {
    path: ROUTES.ADMIN_AUDIT,
    element: adminShell(<AdminAuditPage />),
    errorElement: <ErrorPage />,
  },
  {
    path: '/',
    element: <Navigate to={ROUTES.DASHBOARD} replace />,
  },
  {
    path: '*',
    element: <NotFoundPage />,
  },
]);
