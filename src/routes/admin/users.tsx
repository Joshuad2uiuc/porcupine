import { Title } from '@solidjs/meta';
import { lazy } from 'solid-js';


// Lazy load the UserManagement component for better code splitting
const UserManagement = lazy(() => import('../../features/admin').then(m => ({ default: m.UserManagement })));

function AdminUsersContent() {
  return (
    <div class="container mx-auto px-4 py-8 max-w-6xl">
      <Title>Admin - User Management | Porcupine</Title>
      <UserManagement />
    </div>
  );
}

export default function AdminUsers() {
  return <AdminUsersContent />;
}