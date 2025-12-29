export interface AdminPage {
  title: string;
  description: string;
  icon: string;
  path: string;
  color: string;
  features: string[];
  planned?: boolean;
}

export const adminPages: AdminPage[] = [
  {
    title: 'Domain Management',
    description: 'Manage allowed/blocked domains and content sources',
    icon: 'globe',
    path: '/admin/domains',
    color: 'blue',
    features: ['Add/remove domains', 'Block/unblock sources', 'Categorize domain types']
  },
  {
    title: 'User Management',
    description: 'Manage user accounts and permissions',
    icon: 'user',
    path: '/admin/users',
    color: 'green',
    features: ['View all users', 'Manage roles', 'Create new users']
  },
  {
    title: 'Content Moderation',
    description: 'Review and moderate platform content',
    icon: 'file-text',
    path: '/admin/content',
    color: 'purple',
    features: ['Review flagged content', 'Content statistics', 'Bulk actions'],
    planned: true
  },
  {
    title: 'System Settings',
    description: 'Configure platform-wide settings',
    icon: 'gear',
    path: '/admin/settings',
    color: 'orange',
    features: ['Platform configuration', 'API settings', 'Feature toggles'],
    planned: true
  },
  {
    title: 'Analytics',
    description: 'View platform usage and performance metrics',
    icon: 'grid',
    path: '/admin/analytics',
    color: 'indigo',
    features: ['User activity', 'Content metrics', 'Performance data'],
    planned: true
  },
  {
    title: 'System Health',
    description: 'Monitor system status and performance',
    icon: 'info',
    path: '/admin/health',
    color: 'red',
    features: ['Server status', 'Database metrics', 'Error logs'],
    planned: true
  }
];
