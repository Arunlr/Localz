import { createElement, type ComponentType } from 'react';
import { createBrowserRouter } from 'react-router';
import { LandingPageWithMap } from './pages/LandingPageWithMap';
import { RequestPage } from './pages/RequestPage';
import { DashboardPage } from './pages/DashboardPage';
import { ReportPage } from './pages/ReportPage';
import { LocalLoginPage } from './pages/LocalLoginPage';
import { SignUpPage } from './pages/SignUpPage';
import { LocalTasksPage } from './pages/LocalTasksPage';
import { LocalUploadPage } from './pages/LocalUploadPage';
import { AddReviewPage } from './pages/AddReviewPage';
import { AccountPage } from './pages/AccountPage';
import NearbyPlaces from './pages/NearbyPlaces';
import { LoginPage } from './pages/LoginPage';
import { RewardsDashboard } from './pages/RewardsDashboard';
import RewardsLevelsDashboard from './pages/RewardsLevelsDashboard';
import { VerifierDashboard } from './pages/VerifierDashboard';
import { VerifierTaskPage } from './pages/VerifierTaskPage';
import { AdminDashboard } from './pages/AdminDashboard';
import { AIModerationPanel } from './pages/AIModerationPanel';
import { AdminUserManagement } from './pages/AdminUserManagement';
import { AdminRewards } from './pages/AdminRewards';
import { AdminContributors } from './pages/AdminContributors';
import { NotFoundPage } from './pages/NotFoundPage';
import { ProtectedRoute, AdminRoute } from './components/ProtectedRoute';

const withAuth = (Component: ComponentType) =>
  createElement(ProtectedRoute, null, createElement(Component));

const withAdmin = (Component: ComponentType) =>
  createElement(AdminRoute, null, createElement(Component));

export const router = createBrowserRouter([
  { path: '/', Component: LoginPage },
  { path: '/home', Component: LandingPageWithMap },
  { path: '/nearby', Component: NearbyPlaces },
  { path: '/rewards', Component: RewardsDashboard },
  { path: '/rewards-levels', Component: RewardsLevelsDashboard },
  { path: '/local/login', Component: LocalLoginPage },
  { path: '/local/signup', Component: SignUpPage },

  // Authenticated User Routes
  { path: '/request', element: withAuth(RequestPage) },
  { path: '/dashboard', element: withAuth(DashboardPage) },
  { path: '/report/:id', element: withAuth(ReportPage) },
  { path: '/add-review', element: withAuth(AddReviewPage) },
  { path: '/local/tasks', element: withAuth(LocalTasksPage) },
  { path: '/local/upload/:taskId', element: withAuth(LocalUploadPage) },
  { path: '/account', element: withAuth(AccountPage) },
  { path: '/verifier/dashboard', element: withAuth(VerifierDashboard) },
  { path: '/verifier/task/:taskId', element: withAuth(VerifierTaskPage) },

  // Administrator Routes
  { path: '/admin', element: withAdmin(AdminDashboard) },
  { path: '/admin/users', element: withAdmin(AdminUserManagement) },
  { path: '/admin/ai-moderation', element: withAdmin(AIModerationPanel) },
  { path: '/admin/rewards', element: withAdmin(AdminRewards) },
  { path: '/admin/contributors', element: withAdmin(AdminContributors) },

  { path: '*', Component: NotFoundPage },
]);
