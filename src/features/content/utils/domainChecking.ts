/**
 * Domain checking utilities for QuickCreatePost
 */

import { apiClient } from '../../../api/client';

export interface DomainCheckResult {
  allowed: boolean;
  shouldStop: boolean;
  message?: string;
  messageType?: 'error' | 'warning';
}

/**
 * Creates a pending domain for admin review
 */
async function createPendingDomain(domainName: string): Promise<void> {
  await fetch('/api/domains', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: domainName,
      type: 'GENERAL',
      status: 'PENDING'
    })
  });
}

/**
 * Checks domain status and handles creation of pending domains
 */
export async function checkDomainAllowed(domainName: string): Promise<DomainCheckResult> {
  const domainStatus = await apiClient.checkDomainStatus(domainName);

  if (domainStatus.allowed) {
    return { allowed: true, shouldStop: false };
  }

  // Domain doesn't exist - create as pending
  if (!domainStatus.exists) {
    await createPendingDomain(domainName);
    return {
      allowed: false,
      shouldStop: true,
      message: 'Domain submitted for review. You can add content once it\'s approved by an admin.',
      messageType: 'warning'
    };
  }

  // Domain exists but is pending
  if (domainStatus.status === 'PENDING') {
    return {
      allowed: false,
      shouldStop: true,
      message: 'Domain submitted for review. You can add content once it\'s approved by an admin.',
      messageType: 'warning'
    };
  }

  // Domain is denied
  if (domainStatus.status === 'DENIED') {
    return {
      allowed: false,
      shouldStop: true,
      message: 'This domain has been reviewed and denied. Please use content from trusted sources.',
      messageType: 'error'
    };
  }

  // Domain is blocked
  if (domainStatus.isBlocked) {
    return {
      allowed: false,
      shouldStop: true,
      message: 'This domain is blocked. Please use content from trusted sources.',
      messageType: 'error'
    };
  }

  // Default: not allowed
  return {
    allowed: false,
    shouldStop: true,
    message: 'Access to this domain is not allowed.',
    messageType: 'error'
  };
}
