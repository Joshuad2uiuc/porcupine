import { json } from '@solidjs/router';

import { db } from '~/lib/db';
import type { ApiResponseError } from '~/shared/types/api';

// Domain status check response interface
interface DomainStatusResponse {
  domain: string;
  exists: boolean;
  status?: 'PENDING' | 'APPROVED' | 'DENIED';
  isBlocked: boolean;
  type?: string;
  allowed: boolean;
  message?: string;
}

export async function GET({ request }: { request: Request }): Promise<Response> {
  const url = new URL(request.url);
  const domain = url.searchParams.get('domain');

  if (!domain) {
    const errorResponse: ApiResponseError = {
      error: 'Domain parameter is required',
      status: 400,
      timestamp: new Date().toISOString()
    };
    return json(errorResponse, { status: 400 });
  }

  // Remove www. prefix if present and normalize
  const normalizedDomain = domain.toLowerCase().replace(/^www\./, '');

  // Check database for domain (check both name and aliases)
  const domainRecord = await db.domain.findFirst({
    where: {
      OR: [
        { name: normalizedDomain },
        { aliases: { some: { alias: normalizedDomain } } }
      ]
    }
  });

  // Determine if domain is allowed
  let allowed = false;
  let message: string | undefined;

  if (!domainRecord) {
    message = `Domain '${normalizedDomain}' has been submitted for admin review. You'll be able to add content from this domain once it's approved.`;
  } else if (domainRecord.isBlocked) {
    message = `Domain '${normalizedDomain}' is blocked. Please use content from trusted sources.`;
  } else if (domainRecord.status === 'DENIED') {
    message = `Domain '${normalizedDomain}' has been reviewed and denied. Please use content from trusted sources.`;
  } else if (domainRecord.status === 'PENDING') {
    message = `Domain '${normalizedDomain}' has been submitted for admin review. You'll be able to add content from this domain once it's approved.`;
  } else {
    // Status is APPROVED
    allowed = true;
  }

  const response: DomainStatusResponse = {
    domain: normalizedDomain,
    exists: !!domainRecord,
    status: domainRecord?.status as 'PENDING' | 'APPROVED' | 'DENIED' | undefined,
    isBlocked: domainRecord?.isBlocked ?? false,
    type: domainRecord?.type,
    allowed,
    message
  };

  return json(response);
}
