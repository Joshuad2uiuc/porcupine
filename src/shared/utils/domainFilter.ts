// Domain filtering utility for content creation
// Now relies purely on database domains - no hardcoded lists

import { db } from '~/lib/db';

export interface DomainFilterResult {
  allowed: boolean;
  reason: 'allowed' | 'blocked' | 'not_registered' | 'domain_blocked' | 'pending_review' | 'denied';
  domain: string;
  domainId?: string;
  messageType?: 'error' | 'warning';
}

/**
 * Extract domain from URL
 */
function extractDomain(url: string): string | null {
  const urlObj = new URL(url);
  const hostname = urlObj.hostname.toLowerCase();
  // Normalize by removing www prefix
  return hostname.replace(/^www\./, '');
}

/**
 * Check if a URL/domain is allowed based on database lookup
 * Automatically creates pending domains for new, unknown domains
 */
export async function isDomainAllowed(url: string, autoCreatePending: boolean = true): Promise<DomainFilterResult> {
  const domain = extractDomain(url);

  if (!domain) {
    return {
      allowed: false,
      reason: 'blocked',
      domain: 'invalid'
    };
  }

  // Check database for domain (check both name and aliases)
  let domainRecord = await db.domain.findFirst({
    where: {
      OR: [
        { name: domain },
        { aliases: { some: { alias: domain } } }
      ]
    }
  });

  // If domain doesn't exist and auto-create is enabled, create it as pending
  if (!domainRecord && autoCreatePending) {
    console.warn(`[domainFilter] Creating new domain: ${domain} with status PENDING`);
    domainRecord = await db.domain.create({
      data: {
        name: domain,
        type: 'GENERAL',
        status: 'PENDING',
        isBlocked: false
      }
    });
    console.warn(`[domainFilter] Domain created: ${domainRecord.name}, status: ${domainRecord.status}`);
  }

  if (!domainRecord) {
    return {
      allowed: false,
      reason: 'not_registered',
      domain
    };
  }

  if (domainRecord.isBlocked) {
    return {
      allowed: false,
      reason: 'domain_blocked',
      domain,
      domainId: domainRecord.id,
      messageType: 'error'
    };
  }

  // Check domain status
  if (domainRecord.status === 'DENIED') {
    return {
      allowed: false,
      reason: 'denied',
      domain,
      domainId: domainRecord.id,
      messageType: 'error'
    };
  }

  if (domainRecord.status === 'PENDING') {
    return {
      allowed: false,
      reason: 'pending_review',
      domain,
      domainId: domainRecord.id,
      messageType: 'warning'
    };
  }

  // If status is APPROVED or any other non-blocking status, allow
  return {
    allowed: true,
    reason: 'allowed',
    domain,
    domainId: domainRecord.id
  };
}

/**
 * Get user-friendly error message for blocked domains
 */
export function getDomainBlockMessage(result: DomainFilterResult): string {
  switch (result.reason) {
    case 'domain_blocked':
      return `The domain "${result.domain}" is blocked. Please use content from trusted sources.`;
    case 'denied':
      return `The domain "${result.domain}" has been reviewed and denied. Please use content from trusted sources.`;
    case 'not_registered':
      return `The domain "${result.domain}" has been submitted for admin review. You'll be able to add content from this domain once it's approved.`;
    case 'pending_review':
      return `The domain "${result.domain}" has been submitted for admin review. You'll be able to add content from this domain once it's approved.`;
    case 'blocked':
      return `Invalid URL or domain "${result.domain}" is not allowed.`;
    default:
      return 'This domain is not allowed.';
  }
}

