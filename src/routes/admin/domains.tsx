import { Title } from '@solidjs/meta';
import { lazy } from 'solid-js';


// Lazy load the DomainFilterSettings component for better code splitting
const DomainFilterSettings = lazy(() => import('../../features/admin').then(m => ({ default: m.DomainFilterSettings })));

function AdminDomainsContent() {
  return (
    <div class="container mx-auto px-4 py-8 max-w-4xl">
      <Title>Admin - Domain Settings | Porcupine</Title>
      <DomainFilterSettings />
    </div>
  );
}

export default function AdminDomains() {
  return <AdminDomainsContent />;
}