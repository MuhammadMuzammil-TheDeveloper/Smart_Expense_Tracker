import { lazy, Suspense } from 'react';
import { createBrowserRouter } from 'react-router';
import CoinLoader from '../components/CoinLoader.jsx';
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
import ErrorPage from '../pages/ErrorPage.jsx';
import HomePage from '../pages/HomePage.jsx';
import NotFoundPage from '../pages/NotFoundPage.jsx';
import OverviewPage from '../pages/OverviewPage.jsx';

// Loaded only when it is opened, because the chart library is large.
const AnalyticsPage = lazy(() => import('../features/analytics/pages/AnalyticsPage.jsx'));

// Most users never open the admin area, so its code is separate too.
const AdminLayout = lazy(() => import('../features/admin/components/AdminLayout.jsx'));
const StatisticsPage = lazy(() => import('../features/admin/pages/StatisticsPage.jsx'));
const UsersPage = lazy(() => import('../features/admin/pages/UsersPage.jsx'));
const DefaultCategoriesPage = lazy(
  () => import('../features/admin/pages/DefaultCategoriesPage.jsx')
);

// Pages listed in "children" are shown inside the element of their parent.
export const router = createBrowserRouter([
  {
    errorElement: <ErrorPage />,
    children: [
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
            element: <AppLayout />,
            children: [
              { path: '/overview', element: <OverviewPage /> },
              { path: '/transactions', element: <TransactionsPage /> },
              { path: '/budgets', element: <BudgetsPage /> },
              { path: '/goals', element: <GoalsPage /> },
              {
                path: '/analytics',
                element: (
                  <Suspense fallback={<CoinLoader>Loading analytics</CoinLoader>}>
                    <AnalyticsPage />
                  </Suspense>
                ),
              },
              { path: '/reports', element: <ReportsPage /> },
              { path: '/categories', element: <CategoriesPage /> },
              { path: '/account', element: <AccountPage /> },
              {
                path: '/admin',
                element: (
                  <Suspense fallback={<CoinLoader>Loading the admin area</CoinLoader>}>
                    <AdminLayout />
                  </Suspense>
                ),
                children: [
                  { index: true, element: <StatisticsPage /> },
                  { path: 'users', element: <UsersPage /> },
                  { path: 'categories', element: <DefaultCategoriesPage /> },
                ],
              },
            ],
          },
        ],
      },
    ],
  },
]);
