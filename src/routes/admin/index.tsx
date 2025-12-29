import { Title } from '@solidjs/meta';
import { useNavigate } from '@solidjs/router';
import { Show } from 'solid-js';

import { currentUser } from '../../shared/auth';
import { RouteGuard } from '../../shared/components';
import { utils, typography } from '../../shared/styles/tailwind-patterns';

import { AdminHeader } from './components/AdminHeader';
import { AdminHelpSection } from './components/AdminHelpSection';
import { AdminPagesGrid } from './components/AdminPagesGrid';
import { AdminQuickStats } from './components/AdminQuickStats';
import { AdminUserInfo } from './components/AdminUserInfo';
import { adminPages } from './utils/adminPages';

// Admin Dashboard Content
function AdminDashboardContent() {
  const navigate = useNavigate();
  const user = currentUser;

  // Check if user has admin access
  const canAccess = () => {
    const userData = user();
    return userData && (userData.role === 'ADMIN' || userData.role === 'MAINTAINER');
  };

  const handlePageNavigation = (path: string, planned: boolean = false) => {
    if (planned) {
      // TODO: Replace with proper toast notification
      console.warn('This feature is planned for a future release.');
      return;
    }
    navigate(path);
  };

  return (
    <div class="container mx-auto px-4 py-8 max-w-6xl">
      <Title>Admin Dashboard | Porcupine</Title>

      <Show when={canAccess()} fallback={
        <div class="container mx-auto px-4 py-8 max-w-4xl">
          <div class="text-center">
            <h1 class={`${typography.pageTitle} text-semantic-error-600 mb-4`}>Access Denied</h1>
            <p class={`${utils.textSecondary} dark:${utils.textQuaternary}`}>You don't have permission to access the admin dashboard.</p>
          </div>
        </div>
      }>
        <AdminHeader />
        <AdminUserInfo user={user} />
        <AdminPagesGrid pages={adminPages} onNavigate={handlePageNavigation} />
        <AdminQuickStats />
        <AdminHelpSection />
      </Show>
    </div>
  );
}

export default function AdminDashboard() {
  return (
    <RouteGuard requireAuth={true} requiredRole="MAINTAINER">
      <AdminDashboardContent />
    </RouteGuard>
  );
}
