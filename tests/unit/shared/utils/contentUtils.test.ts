/**
 * Content Utilities Test Suite
 *
 * ESLint Disables:
 * - max-lines-per-function: Test suites contain many test cases in describe blocks
 * - no-non-null-assertion: Tests assert expected non-null return values
 */

/**
 * Unit Tests: Content Utils
 *
 * Purpose: Test content utility functions for domain extraction, validation,
 *          ID generation, defaults, and action syncing
 * Testing Level: Unit (isolated function tests)
 * Duration: < 2 seconds
 */

import { describe, test, expect, vi, beforeEach } from 'vitest';

import {
  extractDomain,
  validateUrlAndDomain,
  generatePRCId,
  getDefaultsForContentType,
  syncActionToStatus,
  type SyncActionToStatusParams
} from '../../../../src/shared/utils/contentUtils';

// Test constants
const EXAMPLE_DOMAIN = 'example.com';
const SEQUENCE_LENGTH = 3;
const MAX_SEQUENCE = 1000;

// ============================================================================
// DOMAIN EXTRACTION TESTS
// ============================================================================

describe('extractDomain', () => {
  test('extracts domain from https URL', () => {
    const result = extractDomain('https://example.com/article');
    expect(result).toBe(EXAMPLE_DOMAIN);
  });

  test('extracts domain from http URL', () => {
    const result = extractDomain('http://example.com/page');
    expect(result).toBe(EXAMPLE_DOMAIN);
  });

  test('removes www prefix from domain', () => {
    const result = extractDomain('https://www.example.com/article');
    expect(result).toBe(EXAMPLE_DOMAIN);
  });

  test('handles URL without protocol by adding https', () => {
    const result = extractDomain('example.com/article');
    expect(result).toBe(EXAMPLE_DOMAIN);
  });

  test('handles www prefix without protocol', () => {
    const result = extractDomain('www.example.com/article');
    expect(result).toBe(EXAMPLE_DOMAIN);
  });

  test('extracts domain from complex URL with subdomain', () => {
    const result = extractDomain('https://blog.example.com/post');
    expect(result).toBe('blog.example.com');
  });

  test('extracts domain from URL with query parameters', () => {
    const result = extractDomain('https://example.com/page?id=123&ref=test');
    expect(result).toBe(EXAMPLE_DOMAIN);
  });

  test('extracts domain from URL with hash fragment', () => {
    const result = extractDomain('https://example.com/page#section');
    expect(result).toBe(EXAMPLE_DOMAIN);
  });
});

// ============================================================================
// URL AND DOMAIN VALIDATION TESTS
// ============================================================================

describe('validateUrlAndDomain', () => {
  test('returns invalid for empty URL', async() => {
    const result = await validateUrlAndDomain('');

    expect(result.isValid).toBe(false);
    expect(result.isAllowlisted).toBe(false);
    expect(result.domain).toBe('');
    expect(result.message).toBe('Please enter a URL');
  });

  test('returns invalid for whitespace-only URL', async() => {
    const result = await validateUrlAndDomain('   ');

    expect(result.isValid).toBe(false);
    expect(result.isAllowlisted).toBe(false);
    expect(result.domain).toBe('');
    expect(result.message).toBe('Please enter a URL');
  });

  test('validates allowlisted domain - nytimes.com', async() => {
    const result = await validateUrlAndDomain('https://www.nytimes.com/article');

    expect(result.isValid).toBe(true);
    expect(result.isAllowlisted).toBe(true);
    expect(result.domain).toBe('nytimes.com');
    expect(result.message).toBe('Domain is valid and allowlisted');
  });

  test('validates allowlisted domain - medium.com', async() => {
    const result = await validateUrlAndDomain('https://medium.com/@user/post');

    expect(result.isValid).toBe(true);
    expect(result.isAllowlisted).toBe(true);
    expect(result.domain).toBe('medium.com');
    expect(result.message).toBe('Domain is valid and allowlisted');
  });

  test('validates allowlisted domain - substack.com', async() => {
    const result = await validateUrlAndDomain('https://newsletter.substack.com/p/post');

    expect(result.isValid).toBe(true);
    expect(result.isAllowlisted).toBe(true);
    expect(result.domain).toBe('newsletter.substack.com');
    expect(result.message).toBe('Domain is valid and allowlisted');
  });

  test('validates non-allowlisted domain', async() => {
    const result = await validateUrlAndDomain('https://example.com/article');

    expect(result.isValid).toBe(true);
    expect(result.isAllowlisted).toBe(false);
    expect(result.domain).toBe(EXAMPLE_DOMAIN);
    expect(result.message).toBe('Domain is valid but not in our allowlist.');
  });

  test('handles URL without protocol', async() => {
    const result = await validateUrlAndDomain('nytimes.com/article');

    expect(result.isValid).toBe(true);
    expect(result.isAllowlisted).toBe(true);
    expect(result.domain).toBe('nytimes.com');
  });

  test('validates allowlisted domain with www prefix', async() => {
    const result = await validateUrlAndDomain('https://www.bbc.com/news');

    expect(result.isValid).toBe(true);
    expect(result.isAllowlisted).toBe(true);
    expect(result.domain).toBe('bbc.com');
    expect(result.message).toBe('Domain is valid and allowlisted');
  });

  test('validates subdomain of allowlisted domain', async() => {
    const result = await validateUrlAndDomain('https://blog.medium.com/post');

    expect(result.isValid).toBe(true);
    expect(result.isAllowlisted).toBe(true);
    expect(result.domain).toBe('blog.medium.com');
  });
});

// ============================================================================
// PRC ID GENERATION TESTS
// ============================================================================

describe('generatePRCId', () => {
  // Mock Date to ensure consistent testing
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2025-01-15T12:00:00Z'));
  });

  test('generates PRC ID with correct format', () => {
    const result = generatePRCId(EXAMPLE_DOMAIN);

    expect(result).toMatch(/^prc:example\/202501-\d{3}$/);
  });

  test('includes domain prefix in ID', () => {
    const result = generatePRCId('nytimes.com');

    expect(result).toContain('prc:nytimes/');
  });

  test('includes year and month in ID', () => {
    const result = generatePRCId(EXAMPLE_DOMAIN);

    expect(result).toContain('/202501-');
  });

  test('includes 3-digit sequence number', () => {
    const result = generatePRCId(EXAMPLE_DOMAIN);
    const sequencePart = result.split('-')[1]!;

    expect(sequencePart).toHaveLength(SEQUENCE_LENGTH);
    expect(Number.parseInt(sequencePart, 10)).toBeGreaterThanOrEqual(0);
    expect(Number.parseInt(sequencePart, 10)).toBeLessThan(MAX_SEQUENCE);
  });

  test('handles domain with subdomain', () => {
    const result = generatePRCId('blog.example.com');

    expect(result).toContain('prc:blog/');
  });

  test('generates different IDs for different dates', () => {
    const id1 = generatePRCId(EXAMPLE_DOMAIN);

    vi.setSystemTime(new Date('2025-02-15T12:00:00Z'));
    const id2 = generatePRCId(EXAMPLE_DOMAIN);

    expect(id1).toContain('/202501-');
    expect(id2).toContain('/202502-');
  });

  test('pads month with zero for single-digit months', () => {
    vi.setSystemTime(new Date('2025-05-15T12:00:00Z'));
    const result = generatePRCId(EXAMPLE_DOMAIN);

    expect(result).toContain('/202505-');
  });
});

// ============================================================================
// CONTENT TYPE DEFAULTS TESTS
// ============================================================================

describe('getDefaultsForContentType', () => {
  test('returns paperback format for book type', () => {
    const result = getDefaultsForContentType('book');

    expect(result).toEqual({ format: 'paperback' });
  });

  test('returns empty object for article type', () => {
    const result = getDefaultsForContentType('article');

    expect(result).toEqual({});
  });

  test('returns empty object for essay type', () => {
    const result = getDefaultsForContentType('essay');

    expect(result).toEqual({});
  });

  test('returns empty object for blog type', () => {
    const result = getDefaultsForContentType('blog');

    expect(result).toEqual({});
  });

  test('returns empty object for paper type', () => {
    const result = getDefaultsForContentType('paper');

    expect(result).toEqual({});
  });

  test('returns empty object for magazine type', () => {
    const result = getDefaultsForContentType('magazine');

    expect(result).toEqual({});
  });

  test('returns empty object for newspaper type', () => {
    const result = getDefaultsForContentType('newspaper');

    expect(result).toEqual({});
  });

  test('returns empty object for other type', () => {
    const result = getDefaultsForContentType('other');

    expect(result).toEqual({});
  });
});

// ============================================================================
// SYNC ACTION TO STATUS TESTS
// ============================================================================

describe('syncActionToStatus', () => {
  // Create mock Prisma client
  let mockPrisma: SyncActionToStatusParams['prisma'];

  beforeEach(() => {
    // Reset mocks before each test
    mockPrisma = {
      userContentStatus: {
        upsert: vi.fn().mockResolvedValue({})
      },
      queue: {
        findFirst: vi.fn(),
        create: vi.fn()
      },
      queueItem: {
        findUnique: vi.fn(),
        findFirst: vi.fn(),
        create: vi.fn()
      }
    };
  });

  // ============================================================================
  // READ ACTION TESTS
  // ============================================================================

  test('READ action syncs to COMPLETED status', async() => {
    const result = await syncActionToStatus({
      userId: 'user-1',
      contentId: 'content-1',
      actionType: 'READ',
      prisma: mockPrisma
    });

    expect(result.shouldSync).toBe(true);
    expect(result.statusUpdated).toBe(true);
    expect(result.queueAction).toBe('none');
    expect(mockPrisma.userContentStatus.upsert).toHaveBeenCalledWith({
      where: {
        userId_contentId: {
          userId: 'user-1',
          contentId: 'content-1'
        }
      },
      update: {
        status: 'COMPLETED',
        updatedAt: expect.any(Date)
      },
      create: {
        userId: 'user-1',
        contentId: 'content-1',
        status: 'COMPLETED'
      }
    });
  });

  // ============================================================================
  // READING ACTION TESTS
  // ============================================================================

  test('READING action syncs to READING status', async() => {
    const result = await syncActionToStatus({
      userId: 'user-1',
      contentId: 'content-1',
      actionType: 'READING',
      prisma: mockPrisma
    });

    expect(result.shouldSync).toBe(true);
    expect(result.statusUpdated).toBe(true);
    expect(result.queueAction).toBe('none');
    expect(mockPrisma.userContentStatus.upsert).toHaveBeenCalledWith({
      where: {
        userId_contentId: {
          userId: 'user-1',
          contentId: 'content-1'
        }
      },
      update: {
        status: 'READING',
        updatedAt: expect.any(Date)
      },
      create: {
        userId: 'user-1',
        contentId: 'content-1',
        status: 'READING'
      }
    });
  });

  // ============================================================================
  // QUEUED ACTION TESTS
  // ============================================================================
  // Note: QUEUED action does NOT sync to status according to shouldSyncActionToStatus
  // The queue management code in syncActionToStatus is currently unreachable
  // because QUEUED returns false from shouldSyncActionToStatus

  test('QUEUED action does not sync to status', async() => {
    const result = await syncActionToStatus({
      userId: 'user-1',
      contentId: 'content-1',
      actionType: 'QUEUED',
      prisma: mockPrisma
    });

    expect(result.shouldSync).toBe(false);
    expect(result.statusUpdated).toBe(false);
    expect(result.queueAction).toBe('none');
    expect(mockPrisma.userContentStatus.upsert).not.toHaveBeenCalled();
  });

  // ============================================================================
  // NON-SYNCABLE ACTION TESTS
  // ============================================================================

  test('WROTE action does not sync to status', async() => {
    const result = await syncActionToStatus({
      userId: 'user-1',
      contentId: 'content-1',
      actionType: 'WROTE',
      prisma: mockPrisma
    });

    expect(result.shouldSync).toBe(false);
    expect(result.statusUpdated).toBe(false);
    expect(result.queueAction).toBe('none');
    expect(mockPrisma.userContentStatus.upsert).not.toHaveBeenCalled();
  });

  test('PUBLISHED action does not sync to status', async() => {
    const result = await syncActionToStatus({
      userId: 'user-1',
      contentId: 'content-1',
      actionType: 'PUBLISHED',
      prisma: mockPrisma
    });

    expect(result.shouldSync).toBe(false);
    expect(result.statusUpdated).toBe(false);
    expect(result.queueAction).toBe('none');
    expect(mockPrisma.userContentStatus.upsert).not.toHaveBeenCalled();
  });

  test('BOUGHT action does not sync to status', async() => {
    const result = await syncActionToStatus({
      userId: 'user-1',
      contentId: 'content-1',
      actionType: 'BOUGHT',
      prisma: mockPrisma
    });

    expect(result.shouldSync).toBe(false);
    expect(result.statusUpdated).toBe(false);
    expect(result.queueAction).toBe('none');
    expect(mockPrisma.userContentStatus.upsert).not.toHaveBeenCalled();
  });
});
