/**
 * Domain management helpers for E2E tests
 * These helpers manage domain approval status for testing different scenarios
 */

import type { Page } from '@playwright/test';

export type DomainStatus = 'PENDING' | 'APPROVED' | 'DENIED';
export type DomainType = 'GENERAL' | 'NEWS' | 'ACADEMIC' | 'BOOK_SELLER' | 'SOCIAL_MEDIA';

/**
 * Setup a domain with a specific status
 * Used to pre-configure domains before tests
 */
export async function setupDomain(
  page: Page,
  domainName: string,
  status: DomainStatus = 'APPROVED',
  type: DomainType = 'GENERAL'
): Promise<{ id: string; name: string; status: string }> {
  const response = await page.request.post('/api/test/setup-domain', {
    data: {
      domainName,
      status,
      type
    }
  });

  if (!response.ok()) {
    const errorText = await response.text();
    throw new Error(`Failed to setup domain ${domainName}: ${response.status()} - ${errorText}`);
  }

  const result = await response.json();
  return result.domain;
}

/**
 * Pre-approve a domain for testing
 * Convenience wrapper for setupDomain with APPROVED status
 */
export async function approveDomain(page: Page, domainName: string): Promise<void> {
  await setupDomain(page, domainName, 'APPROVED');
}

/**
 * Set a domain to pending status for testing
 */
export async function setPendingDomain(page: Page, domainName: string): Promise<void> {
  await setupDomain(page, domainName, 'PENDING');
}

/**
 * Block a domain for testing
 */
export async function blockDomain(page: Page, domainName: string): Promise<void> {
  await setupDomain(page, domainName, 'DENIED');
}

/**
 * Pre-approve common test domains
 * Call this in test setup to ensure domains are ready
 */
export async function approveCommonTestDomains(page: Page): Promise<void> {
  const commonDomains = [
    'example.com',
    'httpbin.org',
    'en.wikipedia.org',
    'github.com'
  ];

  for (const domain of commonDomains) {
    await setupDomain(page, domain, 'APPROVED').catch(() => {
      // Ignore errors - domain might already exist
    });
  }
}
