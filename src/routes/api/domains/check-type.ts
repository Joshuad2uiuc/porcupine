import { json } from '@solidjs/router';

import { db } from '~/lib/db';
import type { ApiResponseError } from '~/shared/types/api';

// Domain check type response interface
interface DomainCheckResponse {
  domain: string;
  type: string;
  isBookRelated: boolean;
  exists: boolean;
  isAllowed: boolean;
  isBlocked: boolean;
  message?: string | null;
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

  // Remove www. prefix if present
  const normalizedDomain = domain.toLowerCase().replace(/^www\./, '');


  // Check database for domain type
  const domainRecord = await db.domain.findFirst({
    where: {
      name: normalizedDomain
    }
  });

  const isBookRelated = !!(domainRecord && ['BOOK_SELLER', 'BOOK_PLATFORM', 'LIBRARY'].includes(domainRecord.type));
  const isAllowed = !!(domainRecord && !domainRecord.isBlocked);
  const isBlocked = domainRecord?.isBlocked;

  const response: DomainCheckResponse = {
    domain: normalizedDomain,
    type: domainRecord?.type ?? 'UNKNOWN',
    isBookRelated,
    exists: !!domainRecord,
    isAllowed,
    isBlocked: isBlocked ?? false,
    // Add helpful messages for the client
    message: (() => {
      if (!domainRecord) {
        return `Domain '${normalizedDomain}' is not registered in the system. Please contact an administrator to add trusted domains.`;
      }
      if (isBlocked) {
        return `Domain '${normalizedDomain}' is blocked. Please use content from trusted sources.`;
      }
      return null;
    })()
  };


  return json(response);
}