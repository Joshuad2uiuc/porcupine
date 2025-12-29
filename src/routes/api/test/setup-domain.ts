/**
 * Test-only API endpoint for setting up domains with specific statuses
 * This endpoint is only meant for E2E testing to set up test fixtures
 *
 * NOTE: In production, this endpoint should be disabled or protected
 */

import { db } from '../../../lib/db';

import type { APIEvent } from '@solidjs/start/server';

export async function POST(event: APIEvent): Promise<Response> {
  // Only allow in development/test environment
  if (process.env.NODE_ENV === 'production') {
    return new Response(JSON.stringify({ error: 'Not available in production' }), {
      status: 403,
      headers: { 'Content-Type': 'application/json' }
    });
  }

  const body = await event.request.json();
  const { domainName, status = 'APPROVED', type = 'GENERAL' } = body;

  if (!domainName) {
    return new Response(JSON.stringify({ error: 'domainName is required' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' }
    });
  }

  // Validate status
  const validStatuses = ['PENDING', 'APPROVED', 'DENIED'];
  if (!validStatuses.includes(status)) {
    return new Response(JSON.stringify({ error: `Invalid status. Must be one of: ${validStatuses.join(', ')}` }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' }
    });
  }

  // Validate type
  const validTypes = ['GENERAL', 'NEWS', 'ACADEMIC', 'BOOK_SELLER', 'SOCIAL_MEDIA'];
  if (!validTypes.includes(type)) {
    return new Response(JSON.stringify({ error: `Invalid type. Must be one of: ${validTypes.join(', ')}` }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' }
    });
  }

  // Upsert the domain with the specified status
  const domain = await db.domain.upsert({
    where: { name: domainName },
    update: {
      status: status as 'PENDING' | 'APPROVED' | 'DENIED',
      type: type as 'GENERAL' | 'BOOK_SELLER' | 'BOOK_PLATFORM' | 'LIBRARY' | 'ACADEMIC',
      isBlocked: status === 'DENIED'
    },
    create: {
      name: domainName,
      status: status as 'PENDING' | 'APPROVED' | 'DENIED',
      type: type as 'GENERAL' | 'BOOK_SELLER' | 'BOOK_PLATFORM' | 'LIBRARY' | 'ACADEMIC',
      isBlocked: status === 'DENIED'
    }
  });

  return new Response(JSON.stringify({
    success: true,
    domain: {
      id: domain.id,
      name: domain.name,
      status: domain.status,
      type: domain.type,
      isBlocked: domain.isBlocked
    }
  }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' }
  });
}
