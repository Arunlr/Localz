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

export const router = createBrowserRouter([
  {
    path: '/',
    Component: LoginPage,
  },
  {
    path: '/home',
    Component: LandingPageWithMap,
  },
  {
    path: '/request',
    Component: RequestPage,
  },
  {
    path: '/nearby',
    Component: NearbyPlaces,
  },
  {
    path: '/dashboard',
    Component: DashboardPage,
  },
  {
    path: '/rewards',
    Component: RewardsDashboard,
  },
  {
    path: '/rewards-levels',
    Component: RewardsLevelsDashboard,
  },
  {
    path: '/admin',
    Component: AdminDashboard,
  },
  {
    path: '/admin/users',
    Component: AdminUserManagement,
  },
  {
    path: '/admin/ai-moderation',
    Component: AIModerationPanel,
  },
  {
    path: '/admin/rewards',
    Component: AdminRewards,
  },
  {
    path: '/admin/contributors',
    Component: AdminContributors,
  },
  {
    path: '/report/:id',
    Component: ReportPage,
  },
  {
    path: '/add-review',
    Component: AddReviewPage,
  },
  {
    path: '/local/login',
    Component: LocalLoginPage,
  },
  {
    path: '/local/signup',
    Component: SignUpPage,
  },
  {
    path: '/local/tasks',
    Component: LocalTasksPage,
  },
  {
    path: '/local/upload/:taskId',
    Component: LocalUploadPage,
  },
  {
    path: '/account',
    Component: AccountPage,
  },
  {
    path: '/verifier/dashboard',
    Component: VerifierDashboard,
  },
  {
    path: '/verifier/task/:taskId',
    Component: VerifierTaskPage,
  },
  {
    path: '*',
    Component: NotFoundPage,
  },
]);
