import type { Domain } from '@prisma/client';
import { createSignal, createEffect, createMemo } from 'solid-js';

import { apiClient } from '../../../api/client';
import { TOAST_DURATION_NORMAL } from '../../../shared/constants/ui';

export function useDomainManagement() {
  const [domains, setDomains] = createSignal<Domain[]>([]);
  const [newDomainName, setNewDomainName] = createSignal('');
  const [newDomainType, setNewDomainType] = createSignal<Domain['type']>('GENERAL');
  const [loading, setLoading] = createSignal(false);
  const [saveMessage, setSaveMessage] = createSignal<{ type: 'success', text: string } | null>(null);

  const loadDomains = async() => {
    setLoading(true);
    const domainsData = await apiClient.getDomains();
    setDomains(domainsData);
    setLoading(false);
  };

  createEffect(() => {
    loadDomains().catch(() => {
      // Error handled by component state
    });
  });

  const showMessage = (text: string) => {
    setSaveMessage({ type: 'success', text });
    setTimeout(() => setSaveMessage(null), TOAST_DURATION_NORMAL);
  };

  const handleAddDomain = async() => {
    const domainName = newDomainName().trim().toLowerCase().replace(/^www\./, '');
    if (!domainName || domains().some(d => d.name === domainName)) {return;}

    setLoading(true);
    await apiClient.createDomain({
      name: domainName,
      type: newDomainType(),
      isBlocked: false
    });

    await loadDomains();
    setNewDomainName('');
    showMessage('Domain added successfully!');
    setLoading(false);
  };

  const handleToggleBlocked = async(domain: Domain) => {
    setLoading(true);
    await apiClient.updateDomain(domain.id, { isBlocked: !domain.isBlocked });
    await loadDomains();
    showMessage(`Domain ${domain.isBlocked ? 'unblocked' : 'blocked'} successfully!`);
    setLoading(false);
  };

  const handleUpdateType = async(domain: Domain, newType: Domain['type']) => {
    setLoading(true);
    await apiClient.updateDomain(domain.id, { type: newType });
    await loadDomains();
    showMessage('Domain type updated successfully!');
    setLoading(false);
  };

  const handleDeleteDomain = async(domain: Domain) => {
    // eslint-disable-next-line no-alert
    if (!window.confirm(`Are you sure you want to delete domain "${domain.name}"? This action cannot be undone.`)) {
      return;
    }

    setLoading(true);
    await apiClient.deleteDomain(domain.id);
    await loadDomains();
    showMessage('Domain deleted successfully!');
    setLoading(false);
  };

  const handleUpdateStatus = async(domain: Domain, newStatus: 'PENDING' | 'APPROVED' | 'DENIED') => {
    setLoading(true);
    await apiClient.updateDomainStatus(domain.id, newStatus);
    await loadDomains();
    showMessage(`Domain ${newStatus.toLowerCase()} successfully!`);
    setLoading(false);
  };

  const allowedDomains = createMemo(() => domains().filter(d => !d.isBlocked && d.status === 'APPROVED'));
  const blockedDomains = createMemo(() => domains().filter(d => d.isBlocked));
  const pendingDomains = createMemo(() => domains().filter(d => d.status === 'PENDING'));
  const deniedDomains = createMemo(() => domains().filter(d => d.status === 'DENIED'));

  return {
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
  };
}
