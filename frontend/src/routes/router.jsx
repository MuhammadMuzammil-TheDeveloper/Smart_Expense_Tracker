import { lazy, Suspense } from 'react';
import { createBrowserRouter } from 'react-router';
import { RequireAuth, RequireGuest } from '../features/auth/components/RouteGuards.jsx';
import AccountPage from '../features/auth/pages/AccountPage.jsx';
import ForgotPasswordPage from '../features/auth/pages/ForgotPasswordPage.jsx';
import LoginPage from '../features/auth/pages/LoginPage.jsx';
import RegisterPage from '../features/auth/pages/RegisterPage.jsx';
import ResetPasswordPage from '../features/auth/pages/ResetPasswordPage.jsx';
import BudgetsPage from '../features/budgets/pages/BudgetsPage.jsx';
import CategoriesPage from '../features/categories/pages/CategoriesPage.jsx';
import GoalsPage from '../features/goals/pages/GoalsPage.jsx';
import ReportsPage from '../features/reports/pages/ReportsPage.jsx';
import TransactionsPage from '../features/transactions/pages/TransactionsPage.jsx';
import AppLayout from '../layouts/AppLayout.jsx';
import AuthLayout from '../layouts/AuthLayout.jsx';
import PublicLayout from '../layouts/PublicLayout.jsx';
import HomePage from '../pages/HomePage.jsx';
import NotFoundPage from '../pages/NotFoundPage.jsx';
import OverviewPage from '../pages/OverviewPage.jsx';

// Loaded only when it is opened, because the chart library is large.
const AnalyticsPage = lazy(() => import('../features/analytics/pages/AnalyticsPage.jsx'));

// Pages listed in "children" are shown inside the element of their parent.
export const router = createBrowserRouter([
  {
    element: <PublicLayout />,
    children: [
      { path: '/', element: <HomePage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
  {
    element: <RequireGuest />,
    children: [
      {
        element: <AuthLayout />,
        children: [
          { path: '/login', element: <LoginPage /> },
          { path: '/register', element: <RegisterPage /> },
        ],
      },
    ],
  },
  {
    element: <AuthLayout />,
    children: [
      { path: '/forgot-password', element: <ForgotPasswordPage /> },
      { path: '/reset-password', element: <ResetPasswordPage /> },
    ],
  },
  {
    element: <RequireAuth />,
    children: [
      {
        // Future private pages (admin, ...) go in here.
        element: <AppLayout />,
        children: [
          { path: '/overview', element: <OverviewPage /> },
          { path: '/transactions', element: <TransactionsPage /> },
          { path: '/budgets', element: <BudgetsPage /> },
          { path: '/goals', element: <GoalsPage /> },
          {
            path: '/analytics',
            element: (
              <Suspense fallback={<p role="status">Loading analytics</p>}>
                <AnalyticsPage />
              </Suspense>
            ),
          },
          { path: '/reports', element: <ReportsPage /> },
          { path: '/categories', element: <CategoriesPage /> },
          { path: '/account', element: <AccountPage /> },
        ],
      },
    ],
  },
]);
