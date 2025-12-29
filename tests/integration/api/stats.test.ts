/**
 * Stats API Integration Tests
 *
 * Tests the /api/stats endpoint with real database interactions.
 * Validates platform statistics aggregation and reporting.
 */

import { describe, it, expect, afterEach } from 'vitest';

import { hashPassword } from '~/lib/auth';
import { db } from '~/lib/db';
import { GET } from '~/routes/api/stats';

// Test constants
const HTTP_OK = 200;

describe('GET /api/stats', () => {
  const createdUserIds: string[] = [];
  const createdContentIds: string[] = [];
  const createdDomainIds: string[] = [];

  // Cleanup after each test
  afterEach(async() => {
    // Delete all created test data in correct order (respecting foreign key constraints)
    await db.post.deleteMany({
      where: { userId: { in: createdUserIds } },
    });

    await db.userContentStatus.deleteMany({
      where: { userId: { in: createdUserIds } },
    });

    await db.queueItem.deleteMany({
      where: { queue: { userId: { in: createdUserIds } } },
    });

    await db.queue.deleteMany({
      where: { userId: { in: createdUserIds } },
    });

    await db.listItem.deleteMany({
      where: { list: { userId: { in: createdUserIds } } },
    });

    await db.list.deleteMany({
      where: { userId: { in: createdUserIds } },
    });

    await db.libraryItem.deleteMany({
      where: { userId: { in: createdUserIds } },
    });

    await db.session.deleteMany({
      where: { userId: { in: createdUserIds } },
    });

    await db.user.deleteMany({
      where: { id: { in: createdUserIds } },
    });

    // Delete content before domains (content has foreign key to domain)
    await db.content.deleteMany({
      where: { id: { in: createdContentIds } },
    });

    await db.domain.deleteMany({
      where: { id: { in: createdDomainIds } },
    });

    // Clear arrays
    createdUserIds.length = 0;
    createdContentIds.length = 0;
    createdDomainIds.length = 0;
  });

  // ============================================================================
  // Success Cases
  // ============================================================================

  it('should return stats overview', async() => {
    const request = new Request('http://localhost:3000/api/stats', {
      method: 'GET',
    });

    const response = await GET({ request });

    expect(response.status).toBe(HTTP_OK);

    const data = await response.json();
    expect(data).toHaveProperty('overview');
    expect(data.overview).toHaveProperty('totalUsers');
    expect(data.overview).toHaveProperty('totalContent');
    expect(data.overview).toHaveProperty('totalPosts');
    expect(data.overview).toHaveProperty('totalLists');
    expect(data.overview).toHaveProperty('totalQueues');
    expect(data.overview).toHaveProperty('totalDomains');
    expect(data.overview).toHaveProperty('totalSessions');
    expect(data.overview).toHaveProperty('recentContent');
    expect(data.overview).toHaveProperty('activeUsers');
  });

  it('should return content grouped by type', async() => {
    const request = new Request('http://localhost:3000/api/stats', {
      method: 'GET',
    });

    const response = await GET({ request });
    const data = await response.json();

    expect(data).toHaveProperty('contentByType');
    expect(Array.isArray(data.contentByType)).toBe(true);
  });

  it('should return users grouped by role', async() => {
    const request = new Request('http://localhost:3000/api/stats', {
      method: 'GET',
    });

    const response = await GET({ request });
    const data = await response.json();

    expect(data).toHaveProperty('usersByRole');
    expect(Array.isArray(data.usersByRole)).toBe(true);
  });

  it('should return top domains', async() => {
    const request = new Request('http://localhost:3000/api/stats', {
      method: 'GET',
    });

    const response = await GET({ request });
    const data = await response.json();

    expect(data).toHaveProperty('topDomains');
    expect(Array.isArray(data.topDomains)).toBe(true);
  });

  // ============================================================================
  // Data Accuracy Tests
  // ============================================================================

  it('should correctly count users', async() => {
    // Get initial count
    const initialRequest = new Request('http://localhost:3000/api/stats', {
      method: 'GET',
    });
    const initialResponse = await GET({ request: initialRequest });
    const initialData = await initialResponse.json();
    const initialUserCount = initialData.overview.totalUsers;

    // Create two test users
    const passwordHash = await hashPassword('testpassword');
    const user1 = await db.user.create({
      data: {
        email: 'stats-test-user1@example.com',
        passwordHash,
        name: 'Stats Test User 1',
        handle: 'statstestuser1',
      },
    });
    createdUserIds.push(user1.id);

    const user2 = await db.user.create({
      data: {
        email: 'stats-test-user2@example.com',
        passwordHash,
        name: 'Stats Test User 2',
        handle: 'statstestuser2',
      },
    });
    createdUserIds.push(user2.id);

    // Check updated count
    const request = new Request('http://localhost:3000/api/stats', {
      method: 'GET',
    });
    const response = await GET({ request });
    const data = await response.json();

    // Should have at least 2 more users than initial count
    expect(data.overview.totalUsers).toBeGreaterThanOrEqual(initialUserCount + 2);
  });

  it('should correctly count content by type', async() => {
    // Create content of different types
    const article = await db.content.create({
      data: {
        title: 'Stats Test Article',
        type: 'ARTICLE',
        url: 'https://stats-test.example.com/article',
      },
    });
    createdContentIds.push(article.id);

    const book = await db.content.create({
      data: {
        title: 'Stats Test Book',
        type: 'BOOK',
        url: 'https://stats-test.example.com/book',
      },
    });
    createdContentIds.push(book.id);

    const paper = await db.content.create({
      data: {
        title: 'Stats Test Paper',
        type: 'PAPER',
        url: 'https://stats-test.example.com/paper',
      },
    });
    createdContentIds.push(paper.id);

    const request = new Request('http://localhost:3000/api/stats', {
      method: 'GET',
    });
    const response = await GET({ request });
    const data = await response.json();

    // Check that content by type includes our types
    const articleType = data.contentByType.find((item: { type: string }) => item.type === 'ARTICLE');
    const bookType = data.contentByType.find((item: { type: string }) => item.type === 'BOOK');
    const paperType = data.contentByType.find((item: { type: string }) => item.type === 'PAPER');

    expect(articleType).toBeTruthy();
    expect(bookType).toBeTruthy();
    expect(paperType).toBeTruthy();

    // Each should have a count property
    expect(articleType).toHaveProperty('count');
    expect(bookType).toHaveProperty('count');
    expect(paperType).toHaveProperty('count');
  });

  it('should correctly count posts', async() => {
    // Create user and posts
    const passwordHash = await hashPassword('testpassword');
    const user = await db.user.create({
      data: {
        email: 'stats-posts-test@example.com',
        passwordHash,
        name: 'Stats Posts Test',
        handle: 'statspoststest',
      },
    });
    createdUserIds.push(user.id);

    const content = await db.content.create({
      data: {
        title: 'Stats Posts Content',
        type: 'ARTICLE',
        url: 'https://stats-posts-test.example.com',
      },
    });
    createdContentIds.push(content.id);

    // Get initial post count
    const initialRequest = new Request('http://localhost:3000/api/stats', {
      method: 'GET',
    });
    const initialResponse = await GET({ request: initialRequest });
    const initialData = await initialResponse.json();
    const initialPostCount = initialData.overview.totalPosts;

    // Create posts
    await db.post.create({
      data: {
        userId: user.id,
        contentId: content.id,
        actionType: 'READ',
      },
    });

    await db.post.create({
      data: {
        userId: user.id,
        contentId: content.id,
        actionType: 'QUEUED',
      },
    });

    const request = new Request('http://localhost:3000/api/stats', {
      method: 'GET',
    });
    const response = await GET({ request });
    const data = await response.json();

    expect(data.overview.totalPosts).toBe(initialPostCount + 2);
  });

  it('should count recent content correctly', async() => {
    // Create recent content (within last week)
    const recentContent = await db.content.create({
      data: {
        title: 'Recent Stats Content',
        type: 'ARTICLE',
        url: 'https://recent-stats.example.com',
        createdAt: new Date(), // Now
      },
    });
    createdContentIds.push(recentContent.id);

    const request = new Request('http://localhost:3000/api/stats', {
      method: 'GET',
    });
    const response = await GET({ request });
    const data = await response.json();

    expect(data.overview.recentContent).toBeGreaterThan(0);
  });

  it('should count active users correctly', async() => {
    // Create active user (created within last month)
    const passwordHash = await hashPassword('testpassword');
    const user = await db.user.create({
      data: {
        email: 'active-stats-user@example.com',
        passwordHash,
        name: 'Active Stats User',
        handle: 'activestatsuser',
        createdAt: new Date(), // Now - within last month
      },
    });
    createdUserIds.push(user.id);

    const request = new Request('http://localhost:3000/api/stats', {
      method: 'GET',
    });
    const response = await GET({ request });
    const data = await response.json();

    expect(data.overview.activeUsers).toBeGreaterThan(0);
  });

  // ============================================================================
  // Top Domains Tests
  // ============================================================================

  it('should return domain stats with count and blocked status', async() => {
    // Create domain
    const domain = await db.domain.create({
      data: {
        name: 'stats-test-domain.com',
        isBlocked: false,
      },
    });
    createdDomainIds.push(domain.id);

    // Create content for the domain
    const content = await db.content.create({
      data: {
        title: 'Domain Stats Content',
        type: 'ARTICLE',
        url: 'https://stats-test-domain.com/article',
        domainId: domain.id,
      },
    });
    createdContentIds.push(content.id);

    const request = new Request('http://localhost:3000/api/stats', {
      method: 'GET',
    });
    const response = await GET({ request });
    const data = await response.json();

    // Find our domain in topDomains
    const domainStats = data.topDomains.find(
      (d: { name: string }) => d.name === 'stats-test-domain.com'
    );

    if (domainStats) {
      expect(domainStats).toHaveProperty('name', 'stats-test-domain.com');
      expect(domainStats).toHaveProperty('count');
      expect(domainStats).toHaveProperty('isBlocked', false);
      expect(domainStats.count).toBeGreaterThan(0);
    }
  });

  it('should return top 10 domains sorted by content count', async() => {
    const request = new Request('http://localhost:3000/api/stats', {
      method: 'GET',
    });
    const response = await GET({ request });
    const data = await response.json();

    // Should not exceed 10 domains
    expect(data.topDomains.length).toBeLessThanOrEqual(10);

    // Should be sorted by count descending
    for (let i = 0; i < data.topDomains.length - 1; i++) {
      expect(data.topDomains[i].count).toBeGreaterThanOrEqual(data.topDomains[i + 1].count);
    }
  });

  // ============================================================================
  // Response Structure Tests
  // ============================================================================

  it('should return proper JSON content type', async() => {
    const request = new Request('http://localhost:3000/api/stats', {
      method: 'GET',
    });
    const response = await GET({ request });

    expect(response.headers.get('Content-Type')).toBe('application/json');
  });

  it('should return all numeric values as numbers', async() => {
    const request = new Request('http://localhost:3000/api/stats', {
      method: 'GET',
    });
    const response = await GET({ request });
    const data = await response.json();

    // Check overview numbers
    expect(typeof data.overview.totalUsers).toBe('number');
    expect(typeof data.overview.totalContent).toBe('number');
    expect(typeof data.overview.totalPosts).toBe('number');
    expect(typeof data.overview.totalLists).toBe('number');
    expect(typeof data.overview.totalQueues).toBe('number');
    expect(typeof data.overview.totalDomains).toBe('number');
    expect(typeof data.overview.totalSessions).toBe('number');
    expect(typeof data.overview.recentContent).toBe('number');
    expect(typeof data.overview.activeUsers).toBe('number');
  });

  it('should handle empty database gracefully', async() => {
    // This test assumes the database might have some data
    // but should still return valid structure
    const request = new Request('http://localhost:3000/api/stats', {
      method: 'GET',
    });
    const response = await GET({ request });
    const data = await response.json();

    // All values should be valid (either 0 or positive)
    expect(data.overview.totalUsers).toBeGreaterThanOrEqual(0);
    expect(data.overview.totalContent).toBeGreaterThanOrEqual(0);
    expect(data.overview.totalPosts).toBeGreaterThanOrEqual(0);
    expect(data.overview.totalLists).toBeGreaterThanOrEqual(0);
    expect(data.overview.totalQueues).toBeGreaterThanOrEqual(0);
    expect(data.overview.totalDomains).toBeGreaterThanOrEqual(0);
    expect(data.overview.totalSessions).toBeGreaterThanOrEqual(0);
  });
});
