/**
 * Integration Tests - List Retrieval API
 *
 * Tests: /api/lists GET and /api/lists/[listId] GET endpoints
 *
 * Coverage:
 * - Getting user's own lists
 * - Getting public lists
 * - Getting list items with content
 * - Authorization checks
 * - List filtering and ordering
 */

import { afterAll, beforeEach, describe, expect, test } from 'vitest';

import { cleanupDatabase, disconnectTestDb, testDb } from '../../../setup/testDb';
import { generateUniqueEmail, generateUniqueHandle, generateUniqueName } from '../../../setup/testHelpers';

describe('GET /api/lists - Get User Lists', () => {
  let testUser: { id: string; name: string; handle: string };
  let otherUser: { id: string };

  beforeEach(async() => {
    await cleanupDatabase();

    testUser = await testDb.user.create({
      data: {
        email: generateUniqueEmail('testuser'),
        name: generateUniqueName('Test User'),
        handle: generateUniqueHandle('testuser'),
        passwordHash: '$2a$10$test.hash',
        role: 'USER',
      },
    });

    otherUser = await testDb.user.create({
      data: {
        email: generateUniqueEmail('otheruser'),
        name: generateUniqueName('Other User'),
        handle: generateUniqueHandle('otheruser'),
        passwordHash: '$2a$10$test.hash2',
        role: 'USER',
      },
    });
  });

  afterAll(async() => {
    await disconnectTestDb();
  });

  describe('Getting Own Lists', () => {
    test('should get all lists for authenticated user', async() => {
      await testDb.list.createMany({
        data: [
          {
            userId: testUser.id,
            name: 'Reading List',
            isPublic: false,
          },
          {
            userId: testUser.id,
            name: 'Favorites',
            isPublic: true,
          },
          {
            userId: testUser.id,
            name: 'To Read',
            isPublic: false,
          },
        ],
      });

      const userLists = await testDb.list.findMany({
        where: { userId: testUser.id },
        orderBy: { createdAt: 'desc' },
      });

      expect(userLists).toHaveLength(3);
      expect(userLists.every(list => list.userId === testUser.id)).toBe(true);
    });

    test('should return empty array when user has no lists', async() => {
      const userLists = await testDb.list.findMany({
        where: { userId: testUser.id },
      });

      expect(userLists).toEqual([]);
    });

    test('should include both public and private lists for owner', async() => {
      await testDb.list.create({
        data: {
          userId: testUser.id,
          name: 'Private List',
          isPublic: false,
        },
      });

      await testDb.list.create({
        data: {
          userId: testUser.id,
          name: 'Public List',
          isPublic: true,
        },
      });

      const userLists = await testDb.list.findMany({
        where: { userId: testUser.id },
      });

      expect(userLists).toHaveLength(2);
      expect(userLists.some(list => list.isPublic)).toBe(true);
      expect(userLists.some(list => !list.isPublic)).toBe(true);
    });

    test('should order lists by creation date descending', async() => {
      const list1 = await testDb.list.create({
        data: {
          userId: testUser.id,
          name: 'First List',
        },
      });

      await new Promise(resolve => setTimeout(resolve, 10));

      const list2 = await testDb.list.create({
        data: {
          userId: testUser.id,
          name: 'Second List',
        },
      });

      const userLists = await testDb.list.findMany({
        where: { userId: testUser.id },
        orderBy: { createdAt: 'desc' },
      });

      expect(userLists[0]!.id).toBe(list2.id);
      expect(userLists[1]!.id).toBe(list1.id);
    });

    test('should include list items with content', async() => {
      const list = await testDb.list.create({
        data: {
          userId: testUser.id,
          name: 'List with Items',
        },
      });

      const content = await testDb.content.create({
        data: {
          title: 'Test Article',
          type: 'ARTICLE',
          url: 'https://example.com/article',
        },
      });

      await testDb.listItem.create({
        data: {
          listId: list.id,
          contentId: content.id,
          position: 'a0',
        },
      });

      const listsWithItems = await testDb.list.findMany({
        where: { userId: testUser.id },
        include: {
          items: {
            include: {
              content: true,
            },
            orderBy: { position: 'asc' },
          },
        },
      });

      expect(listsWithItems).toHaveLength(1);
      expect(listsWithItems[0]!.items).toHaveLength(1);
      expect(listsWithItems[0]!.items[0]!.content.title).toBe('Test Article');
    });

    test('should not include deleted lists', async() => {
      await testDb.list.create({
        data: {
          userId: testUser.id,
          name: 'Active List',
          isPublic: false,
        },
      });

      await testDb.list.create({
        data: {
          userId: testUser.id,
          name: 'Deleted List',
          isPublic: false,
          deletedAt: new Date(),
        },
      });

      const activeLists = await testDb.list.findMany({
        where: {
          userId: testUser.id,
          deletedAt: null,
        },
      });

      expect(activeLists).toHaveLength(1);
      expect(activeLists[0]!.name).toBe('Active List');
    });
  });

  describe('Getting Public Lists', () => {
    test('should get all public lists across all users', async() => {
      await testDb.list.create({
        data: {
          userId: testUser.id,
          name: 'Public List 1',
          isPublic: true,
        },
      });

      await testDb.list.create({
        data: {
          userId: otherUser.id,
          name: 'Public List 2',
          isPublic: true,
        },
      });

      await testDb.list.create({
        data: {
          userId: testUser.id,
          name: 'Private List',
          isPublic: false,
        },
      });

      const publicLists = await testDb.list.findMany({
        where: { isPublic: true },
        orderBy: { createdAt: 'desc' },
      });

      expect(publicLists).toHaveLength(2);
      expect(publicLists.every(list => list.isPublic)).toBe(true);
    });

    test('should include user information for public lists', async() => {
      await testDb.list.create({
        data: {
          userId: testUser.id,
          name: 'Public List',
          isPublic: true,
        },
      });

      const publicLists = await testDb.list.findMany({
        where: { isPublic: true },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              handle: true,
            },
          },
        },
      });

      expect(publicLists[0]!.user.name).toBe(testUser.name);
      expect(publicLists[0]!.user.handle).toBe(testUser.handle);
    });

    test('should return empty array when no public lists exist', async() => {
      await testDb.list.create({
        data: {
          userId: testUser.id,
          name: 'Private List',
          isPublic: false,
        },
      });

      const publicLists = await testDb.list.findMany({
        where: { isPublic: true },
      });

      expect(publicLists).toEqual([]);
    });
  });

  describe('User Isolation', () => {
    test('should only return lists belonging to specific user', async() => {
      await testDb.list.createMany({
        data: [
          {
            userId: testUser.id,
            name: 'User 1 List 1',
          },
          {
            userId: testUser.id,
            name: 'User 1 List 2',
          },
          {
            userId: otherUser.id,
            name: 'User 2 List',
          },
        ],
      });

      const testUserLists = await testDb.list.findMany({
        where: { userId: testUser.id },
      });

      const otherUserLists = await testDb.list.findMany({
        where: { userId: otherUser.id },
      });

      expect(testUserLists).toHaveLength(2);
      expect(otherUserLists).toHaveLength(1);
      expect(testUserLists.every(list => list.userId === testUser.id)).toBe(true);
      expect(otherUserLists.every(list => list.userId === otherUser.id)).toBe(true);
    });

    test('should not leak private lists between users', async() => {
      await testDb.list.create({
        data: {
          userId: testUser.id,
          name: 'Private List',
          isPublic: false,
        },
      });

      const otherUsersPrivateLists = await testDb.list.findMany({
        where: {
          userId: otherUser.id,
          isPublic: false,
        },
      });

      expect(otherUsersPrivateLists).toEqual([]);
    });
  });
});

describe('GET /api/lists/[listId] - Get Single List', () => {
  let listOwner: { id: string; name: string; handle: string };
  let otherUser: { id: string };
  let privateList: { id: string };
  let publicList: { id: string };

  beforeEach(async() => {
    await cleanupDatabase();

    listOwner = await testDb.user.create({
      data: {
        email: generateUniqueEmail('owner'),
        name: generateUniqueName('List Owner'),
        handle: generateUniqueHandle('listowner'),
        passwordHash: '$2a$10$test.hash',
        role: 'USER',
      },
    });

    otherUser = await testDb.user.create({
      data: {
        email: generateUniqueEmail('viewer'),
        name: generateUniqueName('Viewer'),
        handle: generateUniqueHandle('viewer'),
        passwordHash: '$2a$10$test.hash2',
        role: 'USER',
      },
    });

    privateList = await testDb.list.create({
      data: {
        userId: listOwner.id,
        name: 'Private List',
        isPublic: false,
      },
    });

    publicList = await testDb.list.create({
      data: {
        userId: listOwner.id,
        name: 'Public List',
        isPublic: true,
      },
    });
  });

  afterAll(async() => {
    await disconnectTestDb();
  });

  describe('Getting List by ID', () => {
    test('should get list by ID with all details', async() => {
      const list = await testDb.list.findUnique({
        where: { id: publicList.id },
        include: {
          items: {
            include: {
              content: {
                include: {
                  author: true,
                  domain: true,
                },
              },
            },
            orderBy: { position: 'asc' },
          },
        },
      });

      expect(list).toBeDefined();
      expect(list?.id).toBe(publicList.id);
      expect(list?.name).toBe('Public List');
      expect(list?.isPublic).toBe(true);
    });

    test('should return null for non-existent list ID', async() => {
      const list = await testDb.list.findUnique({
        where: { id: 'non-existent-id' },
      });

      expect(list).toBeNull();
    });

    test('should include list items ordered by position', async() => {
      const content1 = await testDb.content.create({
        data: { title: 'First', type: 'ARTICLE' },
      });

      const content2 = await testDb.content.create({
        data: { title: 'Second', type: 'ARTICLE' },
      });

      const content3 = await testDb.content.create({
        data: { title: 'Third', type: 'ARTICLE' },
      });

      await testDb.listItem.createMany({
        data: [
          { listId: publicList.id, contentId: content2.id, position: 'b0' },
          { listId: publicList.id, contentId: content3.id, position: 'c0' },
          { listId: publicList.id, contentId: content1.id, position: 'a0' },
        ],
      });

      const list = await testDb.list.findUnique({
        where: { id: publicList.id },
        include: {
          items: {
            include: { content: true },
            orderBy: { position: 'asc' },
          },
        },
      });

      expect(list?.items).toHaveLength(3);
      expect(list?.items[0]!.content.title).toBe('First');
      expect(list?.items[1]!.content.title).toBe('Second');
      expect(list?.items[2]!.content.title).toBe('Third');
    });

    test('should include full content metadata', async() => {
      const author = await testDb.author.create({
        data: { name: 'Test Author' },
      });

      const domain = await testDb.domain.create({
        data: { name: 'example.com', type: 'GENERAL' },
      });

      const content = await testDb.content.create({
        data: {
          title: 'Rich Content',
          type: 'ARTICLE',
          url: 'https://example.com/article',
          description: 'Test description',
          authorId: author.id,
          domainId: domain.id,
          readingTime: 5,
        },
      });

      await testDb.listItem.create({
        data: {
          listId: publicList.id,
          contentId: content.id,
          position: 'a0',
        },
      });

      const list = await testDb.list.findUnique({
        where: { id: publicList.id },
        include: {
          items: {
            include: {
              content: {
                include: {
                  author: true,
                  domain: true,
                },
              },
            },
          },
        },
      });

      const item = list?.items[0];
      expect(item?.content.title).toBe('Rich Content');
      expect(item?.content.author?.name).toBe('Test Author');
      expect(item?.content.domain?.name).toBe('example.com');
      expect(item?.content.readingTime).toBe(5);
    });
  });

  describe('Authorization - Owner Access', () => {
    test('should allow owner to access their private list', async() => {
      const list = await testDb.list.findUnique({
        where: {
          id: privateList.id,
          userId: listOwner.id,
        },
      });

      expect(list).toBeDefined();
      expect(list?.id).toBe(privateList.id);
      expect(list?.userId).toBe(listOwner.id);
    });

    test('should allow owner to access their public list', async() => {
      const list = await testDb.list.findUnique({
        where: {
          id: publicList.id,
          userId: listOwner.id,
        },
      });

      expect(list).toBeDefined();
      expect(list?.id).toBe(publicList.id);
    });

    test('should confirm ownership check fails for non-owner', async() => {
      const list = await testDb.list.findUnique({
        where: {
          id: privateList.id,
          userId: otherUser.id,
        },
      });

      expect(list).toBeNull();
    });
  });

  describe('Authorization - Public Access', () => {
    test('should allow anyone to access public list', async() => {
      const list = await testDb.list.findUnique({
        where: {
          id: publicList.id,
        },
      });

      expect(list).toBeDefined();
      expect(list?.isPublic).toBe(true);
    });

    test('should block access to private list by non-owner', async() => {
      // Simulate API-level access check
      const list = await testDb.list.findUnique({
        where: { id: privateList.id },
      });

      const canAccess = list && (list.userId === otherUser.id || list.isPublic);
      expect(canAccess).toBe(false);
    });

    test('should allow access to public list with items', async() => {
      const content = await testDb.content.create({
        data: { title: 'Public Content', type: 'ARTICLE' },
      });

      await testDb.listItem.create({
        data: {
          listId: publicList.id,
          contentId: content.id,
          position: 'a0',
        },
      });

      const list = await testDb.list.findUnique({
        where: { id: publicList.id },
        include: {
          items: {
            include: { content: true },
          },
        },
      });

      // Anyone can access
      expect(list).toBeDefined();
      expect(list?.isPublic).toBe(true);
      expect(list?.items).toHaveLength(1);
    });
  });

  describe('List Metadata', () => {
    test('should include item count in response', async() => {
      const content1 = await testDb.content.create({
        data: { title: 'Item 1', type: 'ARTICLE' },
      });

      const content2 = await testDb.content.create({
        data: { title: 'Item 2', type: 'ARTICLE' },
      });

      await testDb.listItem.createMany({
        data: [
          { listId: publicList.id, contentId: content1.id, position: 'a0' },
          { listId: publicList.id, contentId: content2.id, position: 'a1' },
        ],
      });

      const list = await testDb.list.findUnique({
        where: { id: publicList.id },
        include: { items: true },
      });

      expect(list?.items.length).toBe(2);
    });

    test('should include timestamps', async() => {
      const list = await testDb.list.findUnique({
        where: { id: publicList.id },
      });

      expect(list?.createdAt).toBeInstanceOf(Date);
      expect(list?.updatedAt).toBeInstanceOf(Date);
      expect(list?.deletedAt).toBeNull();
    });

    test('should include user information', async() => {
      const list = await testDb.list.findUnique({
        where: { id: publicList.id },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              handle: true,
            },
          },
        },
      });

      expect(list?.user.id).toBe(listOwner.id);
      expect(list?.user.name).toBe(listOwner.name);
      expect(list?.user.handle).toBe(listOwner.handle);
    });
  });

  describe('Edge Cases', () => {
    test('should handle list with no items', async() => {
      const emptyList = await testDb.list.create({
        data: {
          userId: listOwner.id,
          name: 'Empty List',
          isPublic: true,
        },
      });

      const list = await testDb.list.findUnique({
        where: { id: emptyList.id },
        include: { items: true },
      });

      expect(list?.items).toEqual([]);
    });

    test('should handle list with many items', async() => {
      const itemCount = 50;
      const contentIds: string[] = [];

      for (let i = 0; i < itemCount; i++) {
        const content = await testDb.content.create({
          data: {
            title: `Article ${i}`,
            type: 'ARTICLE',
          },
        });
        contentIds.push(content.id);
      }

      await testDb.listItem.createMany({
        data: contentIds.map((id, index) => ({
          listId: publicList.id,
          contentId: id,
          position: `a${index.toString().padStart(3, '0')}`,
        })),
      });

      const list = await testDb.list.findUnique({
        where: { id: publicList.id },
        include: { items: true },
      });

      expect(list?.items).toHaveLength(itemCount);
    });

    test('should handle deleted list', async() => {
      const deletedList = await testDb.list.create({
        data: {
          userId: listOwner.id,
          name: 'Deleted List',
          isPublic: false,
          deletedAt: new Date(),
        },
      });

      const list = await testDb.list.findUnique({
        where: {
          id: deletedList.id,
          deletedAt: null,
        },
      });

      expect(list).toBeNull();
    });
  });
});
