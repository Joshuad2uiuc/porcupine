import { Show } from 'solid-js';

import { utils, buttons, animations, status } from '../../shared/styles/tailwind-patterns';

import { AddDomainForm } from './components/AddDomainForm';
import { DomainInfoCard } from './components/DomainInfoCard';
import { DomainStatistics } from './components/DomainStatistics';
import { DomainTable } from './components/DomainTable';
import { PendingDomainReview } from './components/PendingDomainReview';
import { useDomainManagement } from './hooks/useDomainManagement';

export function DomainFilterSettings() {
  const {
    domains,
    newDomainName,
    setNewDomainName,
    newDomainType,
    setNewDomainType,
    loading,
    saveMessage,
    loadDomains,
    handleAddDomain,
    handleToggleBlocked,
    handleUpdateType,
    handleDeleteDomain,
    handleUpdateStatus,
    allowedDomains,
    blockedDomains,
    pendingDomains,
    deniedDomains
  } = useDomainManagement();

  // Sync wrappers for async handlers to satisfy ESLint
  const handleRefresh = () => { loadDomains().catch(() => {}); };
  const handleAdd = () => { handleAddDomain().catch(() => {}); };
  const handleApprove = (d: Parameters<typeof handleUpdateStatus>[0]) => {
    handleUpdateStatus(d, 'APPROVED').catch(() => {});
  };
  const handleDeny = (d: Parameters<typeof handleUpdateStatus>[0]) => {
    handleUpdateStatus(d, 'DENIED').catch(() => {});
  };
  const handleTypeUpdate = (d: Parameters<typeof handleUpdateType>[0], t: Parameters<typeof handleUpdateType>[1]) => {
    handleUpdateType(d, t).catch(() => {});
  };
  const handleStatusUpdate = (
    d: Parameters<typeof handleUpdateStatus>[0], s: Parameters<typeof handleUpdateStatus>[1]
  ) => { handleUpdateStatus(d, s).catch(() => {}); };
  const handleBlockToggle = (d: Parameters<typeof handleToggleBlocked>[0]) => {
    handleToggleBlocked(d).catch(() => {});
  };
  const handleDelete = (d: Parameters<typeof handleDeleteDomain>[0]) => {
    handleDeleteDomain(d).catch(() => {});
  };

  return (
    <div class="space-y-6">
      <div class="flex items-center justify-between">
        <h2 class={`text-2xl font-bold ${utils.textPrimary}`}>Domain Management</h2>
        <button
          onClick={handleRefresh}
          disabled={loading()}
          class={`px-3 py-1 text-sm ${buttons.primary} rounded disabled:opacity-50 ${animations.colorTransition}`}
        >
          {loading() ? 'Loading...' : 'Refresh'}
        </button>
      </div>

      <Show when={saveMessage()}>
        <div class={`p-3 rounded-md ${status.success}`}>
          {saveMessage()?.text}
        </div>
      </Show>

      <AddDomainForm
        newDomainName={newDomainName}
        setNewDomainName={setNewDomainName}
        newDomainType={newDomainType}
        setNewDomainType={setNewDomainType}
        onAdd={handleAdd}
        loading={loading()}
      />

      <DomainStatistics
        domains={domains()}
        allowedCount={allowedDomains().length}
        pendingCount={pendingDomains().length}
        deniedCount={deniedDomains().length}
        blockedCount={blockedDomains().length}
      />

      <PendingDomainReview
        domains={pendingDomains()}
        loading={loading()}
        onApprove={handleApprove}
        onDeny={handleDeny}
        onUpdateType={handleTypeUpdate}
      />

      <DomainTable
        domains={domains()}
        loading={loading()}
        onUpdateType={handleTypeUpdate}
        onUpdateStatus={handleStatusUpdate}
        onToggleBlocked={handleBlockToggle}
        onDelete={handleDelete}
      />

      <DomainInfoCard />
    </div>
  );
}
