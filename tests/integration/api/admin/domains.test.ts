/**
 * Integration Tests: Admin Domain Management API
 *
 * Purpose: Test domain filtering and management endpoints for authorization,
 *          blocking domains, domain validation, and domain status management
 * Testing Level: Integration (API + Database)
 * Duration: < 5 seconds
 *
 * Test Coverage:
 * - GET /api/domains - List domains (authenticated users)
 * - POST /api/domains - Create domain (authenticated users)
 * - Domain filtering and search
 * - Domain blocking functionality
 * - Domain validation and normalization
 */

import { beforeEach, describe, expect, test } from 'vitest';

import { testDb, cleanupDatabase } from '../../../setup/testDb';

import { GET as checkDomainStatus } from '~/routes/api/domains/check-status';
import { GET as getDomains, POST as createDomain } from '~/routes/api/domains/index';

// Constants for test data
const ADMIN_EMAIL = 'admin@example.com';
const USER_EMAIL = 'user@example.com';

// ============================================================================
// Test Setup & Helpers
// ============================================================================

beforeEach(async() => {
  await cleanupDatabase();
});

/**
 * Helper to create a user for authenticated requests
 */
async function createUserWithAuth(
  email: string,
  role: 'USER' | 'MAINTAINER' | 'ADMIN' = 'USER'
) {
  return testDb.user.create({
    data: {
      email,
      name: `Test ${role}`,
      handle: email.split('@')[0]!,
      passwordHash: '$2a$10$test',
      role,
    },
  });
}

/**
 * Helper to create a domain
 */
async function createDomainRecord(
  name: string,
  options: {
    type?: 'GENERAL' | 'BOOK_SELLER' | 'BOOK_PLATFORM' | 'LIBRARY' | 'ACADEMIC';
    status?: 'PENDING' | 'APPROVED' | 'DENIED';
    isBlocked?: boolean;
    blockedBy?: string;
  } = {}
) {
  return testDb.domain.create({
    data: {
      name,
      type: options.type ?? 'GENERAL',
      status: options.status ?? 'APPROVED',
      isBlocked: options.isBlocked ?? false,
      ...(options.blockedBy && {
        blockedBy: options.blockedBy,
        blockedAt: new Date(),
        blockReason: 'Test block',
      }),
    },
  });
}

// ============================================================================
// GET /api/domains - List Domains
// ============================================================================

describe('GET /api/domains - List Domains', () => {
  test('returns 401 when not authenticated', async() => {
    const request = new Request('http://localhost:3000/api/domains');
    const response = await getDomains({ request, locals: {} } as any);
    expect(response.status).toBe(401);
  });

  test('returns domain list when authenticated', async() => {
    const user = await createUserWithAuth(USER_EMAIL, 'USER');
    await createDomainRecord('example.com');
    await createDomainRecord('test.com');

    const request = new Request('http://localhost:3000/api/domains');
    const response = await getDomains({ request, locals: { user } });

    expect(response.status).toBe(200);
    const data = await response.json();
    expect(Array.isArray(data)).toBe(true);
    expect(data.length).toBe(2);
  });

  test('returns domains ordered by status, blocked, then name', async() => {
    const user = await createUserWithAuth(USER_EMAIL, 'USER');

    await createDomainRecord('blocked.com', { isBlocked: true });
    await createDomainRecord('pending.com', { status: 'PENDING' });
    await createDomainRecord('approved.com', { status: 'APPROVED' });
    await createDomainRecord('denied.com', { status: 'DENIED' });

    const request = new Request('http://localhost:3000/api/domains');
    const response = await getDomains({ request, locals: { user } });

    const data = await response.json();
    expect(data[0].name).toBe('pending.com');
    expect(data[0].status).toBe('PENDING');
  });

  test('filters domains by search query', async() => {
    const user = await createUserWithAuth(USER_EMAIL, 'USER');

    await createDomainRecord('example.com');
    await createDomainRecord('test.com');
    await createDomainRecord('example.org');

    const request = new Request('http://localhost:3000/api/domains?search=example');
    const response = await getDomains({ request, locals: { user } });

    const data = await response.json();
    expect(data.length).toBe(2);
    expect(data.every((d: { name: string }) => d.name.includes('example'))).toBe(true);
  });

  test('search is case-insensitive', async() => {
    const user = await createUserWithAuth(USER_EMAIL, 'USER');

    await createDomainRecord('Example.com');
    await createDomainRecord('TEST.com');

    const request = new Request('http://localhost:3000/api/domains?search=EXAMPLE');
    const response = await getDomains({ request, locals: { user } });

    const data = await response.json();
    expect(data.length).toBe(1);
    expect(data[0].name.toLowerCase()).toContain('example');
  });

  test('respects limit parameter', async() => {
    const user = await createUserWithAuth(USER_EMAIL, 'USER');

    await createDomainRecord('domain1.com');
    await createDomainRecord('domain2.com');
    await createDomainRecord('domain3.com');
    await createDomainRecord('domain4.com');

    const request = new Request('http://localhost:3000/api/domains?limit=2');
    const response = await getDomains({ request, locals: { user } });

    const data = await response.json();
    expect(data.length).toBe(2);
  });

  test('returns all domains when limit is not specified', async() => {
    const user = await createUserWithAuth(USER_EMAIL, 'USER');

    await createDomainRecord('domain1.com');
    await createDomainRecord('domain2.com');
    await createDomainRecord('domain3.com');

    const request = new Request('http://localhost:3000/api/domains');
    const response = await getDomains({ request, locals: { user } });

    const data = await response.json();
    expect(data.length).toBe(3);
  });

  test('returns domains with correct structure', async() => {
    const user = await createUserWithAuth(USER_EMAIL, 'USER');
    await createDomainRecord('example.com', { type: 'ACADEMIC', status: 'APPROVED' });

    const request = new Request('http://localhost:3000/api/domains');
    const response = await getDomains({ request, locals: { user } });

    const data = await response.json();
    const domain = data[0];

    expect(domain).toHaveProperty('id');
    expect(domain).toHaveProperty('name');
    expect(domain).toHaveProperty('type');
    expect(domain).toHaveProperty('status');
    expect(domain).toHaveProperty('isBlocked');
    expect(domain).toHaveProperty('createdAt');
    expect(domain).toHaveProperty('updatedAt');
  });
});

// ============================================================================
// POST /api/domains - Create Domain
// ============================================================================

describe('POST /api/domains - Create Domain', () => {
  test('returns 401 when not authenticated', async() => {
    const request = new Request('http://localhost:3000/api/domains', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'newdomain.com',
        type: 'GENERAL',
      }),
    });

    const response = await createDomain({ request, locals: {} } as any);
    expect(response.status).toBe(401);
  });

  test('creates domain successfully when authenticated', async() => {
    const user = await createUserWithAuth(USER_EMAIL, 'USER');

    const request = new Request('http://localhost:3000/api/domains', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'newdomain.com',
        type: 'GENERAL',
      }),
    });

    const response = await createDomain({ request, locals: { user } });

    expect(response.status).toBe(201);
    const data = await response.json();
    expect(data.name).toBe('newdomain.com');
    expect(data.type).toBe('GENERAL');
  });

  test('normalizes domain name (removes www, lowercase)', async() => {
    const user = await createUserWithAuth(USER_EMAIL, 'USER');

    const request = new Request('http://localhost:3000/api/domains', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'WWW.EXAMPLE.COM',
        type: 'GENERAL',
      }),
    });

    const response = await createDomain({ request, locals: { user } });

    expect(response.status).toBe(201);
    const data = await response.json();
    expect(data.name).toBe('example.com');
  });

  test('trims whitespace from domain name', async() => {
    const user = await createUserWithAuth(USER_EMAIL, 'USER');

    const request = new Request('http://localhost:3000/api/domains', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: '  example.com  ',
        type: 'GENERAL',
      }),
    });

    const response = await createDomain({ request, locals: { user } });

    expect(response.status).toBe(201);
    const data = await response.json();
    expect(data.name).toBe('example.com');
  });

  test('defaults to GENERAL type if not specified', async() => {
    const user = await createUserWithAuth(USER_EMAIL, 'USER');

    const request = new Request('http://localhost:3000/api/domains', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'example.com',
      }),
    });

    const response = await createDomain({ request, locals: { user } });

    expect(response.status).toBe(201);
    const data = await response.json();
    expect(data.type).toBe('GENERAL');
  });

  test('defaults isBlocked to false if not specified', async() => {
    const user = await createUserWithAuth(USER_EMAIL, 'USER');

    const request = new Request('http://localhost:3000/api/domains', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'example.com',
      }),
    });

    const response = await createDomain({ request, locals: { user } });

    expect(response.status).toBe(201);
    const data = await response.json();
    expect(data.isBlocked).toBe(false);
  });

  test('allows creating blocked domain', async() => {
    const admin = await createUserWithAuth(ADMIN_EMAIL, 'ADMIN');

    const request = new Request('http://localhost:3000/api/domains', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'blocked.com',
        type: 'GENERAL',
        isBlocked: true,
      }),
    });

    const response = await createDomain({ request, locals: { user: admin } });

    expect(response.status).toBe(201);
    const data = await response.json();
    expect(data.isBlocked).toBe(true);
  });

  test('allows setting domain status on creation', async() => {
    const admin = await createUserWithAuth(ADMIN_EMAIL, 'ADMIN');

    const request = new Request('http://localhost:3000/api/domains', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'pending.com',
        type: 'GENERAL',
        status: 'PENDING',
      }),
    });

    const response = await createDomain({ request, locals: { user: admin } });

    expect(response.status).toBe(201);
    const data = await response.json();
    expect(data.status).toBe('PENDING');
  });

  test('returns 409 when domain already exists', async() => {
    const user = await createUserWithAuth(USER_EMAIL, 'USER');
    await createDomainRecord('existing.com');

    const request = new Request('http://localhost:3000/api/domains', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'existing.com',
        type: 'GENERAL',
      }),
    });

    const response = await createDomain({ request, locals: { user } });

    expect(response.status).toBe(409);
    const data = await response.json();
    expect(data.error).toBe('Domain already exists');
  });

  test('returns 409 when normalized domain already exists', async() => {
    const user = await createUserWithAuth(USER_EMAIL, 'USER');
    await createDomainRecord('example.com');

    const request = new Request('http://localhost:3000/api/domains', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'WWW.Example.COM',
        type: 'GENERAL',
      }),
    });

    const response = await createDomain({ request, locals: { user } });

    expect(response.status).toBe(409);
  });

  test('returns 400 when domain name is empty', async() => {
    const user = await createUserWithAuth(USER_EMAIL, 'USER');

    const request = new Request('http://localhost:3000/api/domains', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: '',
        type: 'GENERAL',
      }),
    });

    const response = await createDomain({ request, locals: { user } });

    expect(response.status).toBe(400);
  });

  test('returns 400 when domain name becomes empty after normalization', async() => {
    const user = await createUserWithAuth(USER_EMAIL, 'USER');

    const request = new Request('http://localhost:3000/api/domains', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: '   ',
        type: 'GENERAL',
      }),
    });

    const response = await createDomain({ request, locals: { user } });

    expect(response.status).toBe(400);
    const data = await response.json();
    expect(data.error).toBe('Invalid domain name');
  });

  test('accepts all valid domain types', async() => {
    const user = await createUserWithAuth(USER_EMAIL, 'USER');
    const types = ['GENERAL', 'BOOK_SELLER', 'BOOK_PLATFORM', 'LIBRARY', 'ACADEMIC'] as const;

    for (const type of types) {
      const request = new Request('http://localhost:3000/api/domains', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: `${type.toLowerCase()}.com`,
          type,
        }),
      });

      const response = await createDomain({ request, locals: { user } });

      expect(response.status).toBe(201);
      const data = await response.json();
      expect(data.type).toBe(type);
    }
  });
});

// ============================================================================
// GET /api/domains/check-status - Check Domain Status
// ============================================================================

describe('GET /api/domains/check-status - Check Domain Status', () => {
  test('returns 400 when domain parameter is missing', async() => {
    const request = new Request('http://localhost:3000/api/domains/check-status');
    const response = await checkDomainStatus({ request });
    expect(response.status).toBe(400);
    const data = await response.json();
    expect(data.error).toBe('Domain parameter is required');
  });

  test('returns domain not found when domain does not exist', async() => {
    const request = new Request(
      'http://localhost:3000/api/domains/check-status?domain=nonexistent.com'
    );

    const response = await checkDomainStatus({ request });

    expect(response.status).toBe(200);
    const data = await response.json();
    expect(data.exists).toBe(false);
    expect(data.allowed).toBe(false);
    expect(data.message).toContain('submitted for admin review');
  });

  test('returns allowed true for approved domain', async() => {
    await createDomainRecord('approved.com', { status: 'APPROVED' });

    const request = new Request(
      'http://localhost:3000/api/domains/check-status?domain=approved.com'
    );

    const response = await checkDomainStatus({ request });

    const data = await response.json();
    expect(data.exists).toBe(true);
    expect(data.status).toBe('APPROVED');
    expect(data.allowed).toBe(true);
    expect(data.message).toBeUndefined();
  });

  test('returns allowed false for blocked domain', async() => {
    await createDomainRecord('blocked.com', { isBlocked: true });

    const request = new Request(
      'http://localhost:3000/api/domains/check-status?domain=blocked.com'
    );

    const response = await checkDomainStatus({ request });

    const data = await response.json();
    expect(data.exists).toBe(true);
    expect(data.isBlocked).toBe(true);
    expect(data.allowed).toBe(false);
    expect(data.message).toContain('blocked');
  });

  test('returns allowed false for denied domain', async() => {
    await createDomainRecord('denied.com', { status: 'DENIED' });

    const request = new Request(
      'http://localhost:3000/api/domains/check-status?domain=denied.com'
    );

    const response = await checkDomainStatus({ request });

    const data = await response.json();
    expect(data.exists).toBe(true);
    expect(data.status).toBe('DENIED');
    expect(data.allowed).toBe(false);
    expect(data.message).toContain('denied');
  });

  test('returns allowed false for pending domain', async() => {
    await createDomainRecord('pending.com', { status: 'PENDING' });

    const request = new Request(
      'http://localhost:3000/api/domains/check-status?domain=pending.com'
    );

    const response = await checkDomainStatus({ request });

    const data = await response.json();
    expect(data.exists).toBe(true);
    expect(data.status).toBe('PENDING');
    expect(data.allowed).toBe(false);
    expect(data.message).toContain('submitted for admin review');
  });

  test('normalizes domain name before checking', async() => {
    await createDomainRecord('example.com', { status: 'APPROVED' });

    const request = new Request(
      'http://localhost:3000/api/domains/check-status?domain=WWW.EXAMPLE.COM'
    );

    const response = await checkDomainStatus({ request });

    const data = await response.json();
    expect(data.exists).toBe(true);
    expect(data.domain).toBe('example.com');
    expect(data.allowed).toBe(true);
  });

  test('includes domain type in response', async() => {
    await createDomainRecord('academic.edu', { type: 'ACADEMIC', status: 'APPROVED' });

    const request = new Request(
      'http://localhost:3000/api/domains/check-status?domain=academic.edu'
    );

    const response = await checkDomainStatus({ request });

    const data = await response.json();
    expect(data.type).toBe('ACADEMIC');
  });

  test('checks domain aliases', async() => {
    const domain = await createDomainRecord('example.com', { status: 'APPROVED' });
    await testDb.domainAlias.create({
      data: {
        domainId: domain.id,
        alias: 'example.org',
      },
    });

    const request = new Request(
      'http://localhost:3000/api/domains/check-status?domain=example.org'
    );

    const response = await checkDomainStatus({ request });

    const data = await response.json();
    expect(data.exists).toBe(true);
    expect(data.allowed).toBe(true);
  });
});

// ============================================================================
// Domain Blocking Scenarios
// ============================================================================

describe('Domain Blocking Scenarios', () => {
  test('admin can block domain by setting isBlocked to true', async() => {
    const admin = await createUserWithAuth(ADMIN_EMAIL, 'ADMIN');

    const request = new Request('http://localhost:3000/api/domains', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'malicious.com',
        type: 'GENERAL',
        isBlocked: true,
      }),
    });

    const response = await createDomain({ request, locals: { user: admin } });

    expect(response.status).toBe(201);
    const data = await response.json();
    expect(data.isBlocked).toBe(true);

    const domain = await testDb.domain.findFirst({
      where: { name: 'malicious.com' },
    });
    expect(domain?.isBlocked).toBe(true);
  });

  test('blocked domains appear in domain list', async() => {
    const user = await createUserWithAuth(USER_EMAIL, 'USER');
    await createDomainRecord('allowed.com', { isBlocked: false });
    await createDomainRecord('blocked.com', { isBlocked: true });

    const request = new Request('http://localhost:3000/api/domains');
    const response = await getDomains({ request, locals: { user } });

    const data = await response.json();
    expect(data.length).toBe(2);

    const blockedDomain = data.find((d: { name: string }) => d.name === 'blocked.com');
    expect(blockedDomain.isBlocked).toBe(true);
  });

  test('can filter to show only blocked domains', async() => {
    const user = await createUserWithAuth(USER_EMAIL, 'USER');
    await createDomainRecord('allowed.com', { isBlocked: false });
    await createDomainRecord('blocked1.com', { isBlocked: true });
    await createDomainRecord('blocked2.com', { isBlocked: true });

    const request = new Request('http://localhost:3000/api/domains');
    const response = await getDomains({ request, locals: { user } });

    const data = await response.json();
    const blockedDomains = data.filter((d: { isBlocked: boolean }) => d.isBlocked);
    expect(blockedDomains.length).toBe(2);
  });
});

// ============================================================================
// Domain Status Management
// ============================================================================

describe('Domain Status Management', () => {
  test('new domains can be created with PENDING status', async() => {
    const user = await createUserWithAuth(USER_EMAIL, 'USER');

    const request = new Request('http://localhost:3000/api/domains', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'newsite.com',
        type: 'GENERAL',
        status: 'PENDING',
      }),
    });

    const response = await createDomain({ request, locals: { user } });

    expect(response.status).toBe(201);
    const data = await response.json();
    expect(data.status).toBe('PENDING');
  });

  test('pending domains are not allowed for content', async() => {
    await createDomainRecord('pending.com', { status: 'PENDING' });

    const request = new Request(
      'http://localhost:3000/api/domains/check-status?domain=pending.com'
    );

    const response = await checkDomainStatus({ request });

    const data = await response.json();
    expect(data.allowed).toBe(false);
  });

  test('approved domains are allowed for content', async() => {
    await createDomainRecord('approved.com', { status: 'APPROVED' });

    const request = new Request(
      'http://localhost:3000/api/domains/check-status?domain=approved.com'
    );

    const response = await checkDomainStatus({ request });

    const data = await response.json();
    expect(data.allowed).toBe(true);
  });

  test('denied domains are not allowed for content', async() => {
    await createDomainRecord('denied.com', { status: 'DENIED' });

    const request = new Request(
      'http://localhost:3000/api/domains/check-status?domain=denied.com'
    );

    const response = await checkDomainStatus({ request });

    const data = await response.json();
    expect(data.allowed).toBe(false);
  });
});
