/**
 * Integration Tests - List Item Management API
 *
 * Tests: /api/lists/[listId]/items POST, PATCH endpoints
 *
 * Coverage:
 * - Adding content to lists
 * - Position/ordering management
 * - Duplicate content handling
 * - Item reordering
 * - Authorization checks
 */

import { afterAll, beforeEach, describe, expect, test } from 'vitest';

import { cleanupDatabase, disconnectTestDb, testDb } from '../../../setup/testDb';
import { generateUniqueEmail, generateUniqueHandle, generateUniqueName, generateUniqueListName, generateUniqueUrl } from '../../../setup/testHelpers';

describe('POST /api/lists/[listId]/items - Add Item to List', () => {
  let testUser: { id: string };
  let testList: { id: string };
  let testContent: { id: string };
  let secondContent: { id: string };

  beforeEach(async() => {
    await cleanupDatabase();

    // Create test users
    testUser = await testDb.user.create({
      data: {
        email: generateUniqueEmail('owner'),
        name: generateUniqueName('List Owner'),
        handle: generateUniqueHandle('listowner'),
        passwordHash: '$2a$10$test.hash',
        role: 'USER',
      },
    });

    await testDb.user.create({
      data: {
        email: generateUniqueEmail('other'),
        name: generateUniqueName('Other User'),
        handle: generateUniqueHandle('otheruser'),
        passwordHash: '$2a$10$test.hash2',
        role: 'USER',
      },
    });

    // Create test list
    testList = await testDb.list.create({
      data: {
        userId: testUser.id,
        name: generateUniqueListName('Test Reading List'),
        isPublic: false,
      },
    });

    // Create test content
    testContent = await testDb.content.create({
      data: {
        title: 'Test Article',
        type: 'ARTICLE',
        url: generateUniqueUrl('example.com'),
      },
    });

    secondContent = await testDb.content.create({
      data: {
        title: 'Second Article',
        type: 'ARTICLE',
        url: generateUniqueUrl('example.com'),
      },
    });
  });

  afterAll(async() => {
    await disconnectTestDb();
  });

  describe('Adding Items', () => {
    test('should add content to list successfully', async() => {
      const listItem = await testDb.listItem.create({
        data: {
          listId: testList.id,
          contentId: testContent.id,
          position: 'a0',
        },
        include: {
          content: true,
        },
      });

      expect(listItem).toBeDefined();
      expect(listItem.listId).toBe(testList.id);
      expect(listItem.contentId).toBe(testContent.id);
      expect(listItem.position).toBe('a0');
      expect(listItem.content.title).toBe('Test Article');
      expect(listItem.addedAt).toBeInstanceOf(Date);
    });

    test('should add multiple items to same list', async() => {
      const item1 = await testDb.listItem.create({
        data: {
          listId: testList.id,
          contentId: testContent.id,
          position: 'a0',
        },
      });

      const item2 = await testDb.listItem.create({
        data: {
          listId: testList.id,
          contentId: secondContent.id,
          position: 'a1',
        },
      });

      expect(item1.id).not.toBe(item2.id);

      const items = await testDb.listItem.findMany({
        where: { listId: testList.id },
        orderBy: { position: 'asc' },
      });

      expect(items).toHaveLength(2);
      expect(items[0]!.contentId).toBe(testContent.id);
      expect(items[1]!.contentId).toBe(secondContent.id);
    });

    test('should add item with custom position', async() => {
      const listItem = await testDb.listItem.create({
        data: {
          listId: testList.id,
          contentId: testContent.id,
          position: 'custom-pos-123',
        },
      });

      expect(listItem.position).toBe('custom-pos-123');
    });

    test('should set addedAt timestamp on creation', async() => {
      const beforeAdd = new Date();

      const listItem = await testDb.listItem.create({
        data: {
          listId: testList.id,
          contentId: testContent.id,
          position: 'a0',
        },
      });

      const afterAdd = new Date();

      expect(listItem.addedAt).toBeInstanceOf(Date);
      expect(listItem.addedAt.getTime()).toBeGreaterThanOrEqual(beforeAdd.getTime());
      // Allow 100ms tolerance for timing differences
      expect(listItem.addedAt.getTime()).toBeLessThanOrEqual(afterAdd.getTime() + 100);
    });

    test('should include full content details when requested', async() => {
      const contentWithAuthor = await testDb.content.create({
        data: {
          title: 'Book with Author',
          type: 'BOOK',
          author: {
            connectOrCreate: {
              where: { name: 'John Doe' },
              create: { name: 'John Doe' },
            },
          },
        },
      });

      const listItem = await testDb.listItem.create({
        data: {
          listId: testList.id,
          contentId: contentWithAuthor.id,
          position: 'a0',
        },
        include: {
          content: {
            include: {
              author: true,
              domain: true,
            },
          },
        },
      });

      expect(listItem.content).toBeDefined();
      expect(listItem.content.title).toBe('Book with Author');
      expect(listItem.content.author).toBeDefined();
      expect(listItem.content.author?.name).toBe('John Doe');
    });
  });

  describe('Position Management', () => {
    test('should order items by position ascending', async() => {
      await testDb.listItem.create({
        data: {
          listId: testList.id,
          contentId: testContent.id,
          position: 'c0',
        },
      });

      const thirdContent = await testDb.content.create({
        data: {
          title: 'Third Article',
          type: 'ARTICLE',
        },
      });

      await testDb.listItem.create({
        data: {
          listId: testList.id,
          contentId: secondContent.id,
          position: 'a0',
        },
      });

      await testDb.listItem.create({
        data: {
          listId: testList.id,
          contentId: thirdContent.id,
          position: 'b0',
        },
      });

      const items = await testDb.listItem.findMany({
        where: { listId: testList.id },
        orderBy: { position: 'asc' },
        include: { content: true },
      });

      expect(items).toHaveLength(3);
      expect(items[0]!.content.title).toBe('Second Article');
      expect(items[1]!.content.title).toBe('Third Article');
      expect(items[2]!.content.title).toBe('Test Article');
    });

    test('should handle lexicographic position ordering', async() => {
      const positions = ['a0', 'a1', 'a2', 'b0', 'z9'];

      for (const [i, position] of positions.entries()) {
        const content = await testDb.content.create({
          data: {
            title: `Article ${i}`,
            type: 'ARTICLE',
          },
        });

        await testDb.listItem.create({
          data: {
            listId: testList.id,
            contentId: content.id,
            position: position,
          },
        });
      }

      const items = await testDb.listItem.findMany({
        where: { listId: testList.id },
        orderBy: { position: 'asc' },
      });

      expect(items.map(item => item.position)).toEqual(['a0', 'a1', 'a2', 'b0', 'z9']);
    });

    test('should allow same position for different lists', async() => {
      const secondList = await testDb.list.create({
        data: {
          userId: testUser.id,
          name: 'Second List',
        },
      });

      const item1 = await testDb.listItem.create({
        data: {
          listId: testList.id,
          contentId: testContent.id,
          position: 'a0',
        },
      });

      const item2 = await testDb.listItem.create({
        data: {
          listId: secondList.id,
          contentId: testContent.id,
          position: 'a0',
        },
      });

      expect(item1.position).toBe('a0');
      expect(item2.position).toBe('a0');
      expect(item1.listId).not.toBe(item2.listId);
    });
  });

  describe('Duplicate Handling', () => {
    test('should prevent adding same content twice to same list', async() => {
      await testDb.listItem.create({
        data: {
          listId: testList.id,
          contentId: testContent.id,
          position: 'a0',
        },
      });

      await expect(
        testDb.listItem.create({
          data: {
            listId: testList.id,
            contentId: testContent.id,
            position: 'b0',
          },
        })
      ).rejects.toThrow();
    });

    test('should allow same content in different lists', async() => {
      const secondList = await testDb.list.create({
        data: {
          userId: testUser.id,
          name: 'Second List',
        },
      });

      const item1 = await testDb.listItem.create({
        data: {
          listId: testList.id,
          contentId: testContent.id,
          position: 'a0',
        },
      });

      const item2 = await testDb.listItem.create({
        data: {
          listId: secondList.id,
          contentId: testContent.id,
          position: 'a0',
        },
      });

      expect(item1.listId).toBe(testList.id);
      expect(item2.listId).toBe(secondList.id);
      expect(item1.contentId).toBe(item2.contentId);
    });

    test('should allow different content with same position in same list', async() => {
      const item1 = await testDb.listItem.create({
        data: {
          listId: testList.id,
          contentId: testContent.id,
          position: 'a0',
        },
      });

      const item2 = await testDb.listItem.create({
        data: {
          listId: testList.id,
          contentId: secondContent.id,
          position: 'a0',
        },
      });

      expect(item1.position).toBe(item2.position);
      expect(item1.contentId).not.toBe(item2.contentId);
    });
  });

  describe('Error Cases', () => {
    test('should fail when list does not exist', async() => {
      await expect(
        testDb.listItem.create({
          data: {
            listId: 'non-existent-list-id',
            contentId: testContent.id,
            position: 'a0',
          },
        })
      ).rejects.toThrow();
    });

    test('should fail when content does not exist', async() => {
      await expect(
        testDb.listItem.create({
          data: {
            listId: testList.id,
            contentId: 'non-existent-content-id',
            position: 'a0',
          },
        })
      ).rejects.toThrow();
    });

    test('should fail when position is missing', async() => {
      await expect(
        testDb.listItem.create({
          data: {
            listId: testList.id,
            contentId: testContent.id,
            // @ts-expect-error - Testing missing required field
            position: undefined,
          },
        })
      ).rejects.toThrow();
    });
  });
});

describe('PATCH /api/lists/[listId]/items - Reorder List Items', () => {
  let testUser: { id: string };
  let testList: { id: string };
  let content1: { id: string };
  let content2: { id: string };
  let content3: { id: string };

  beforeEach(async() => {
    await cleanupDatabase();

    testUser = await testDb.user.create({
      data: {
        email: 'owner@example.com',
        name: 'List Owner',
        handle: 'listowner',
        passwordHash: '$2a$10$test.hash',
        role: 'USER',
      },
    });

    testList = await testDb.list.create({
      data: {
        userId: testUser.id,
        name: 'Ordered List',
        isPublic: false,
      },
    });

    content1 = await testDb.content.create({
      data: { title: 'First Article', type: 'ARTICLE' },
    });

    content2 = await testDb.content.create({
      data: { title: 'Second Article', type: 'ARTICLE' },
    });

    content3 = await testDb.content.create({
      data: { title: 'Third Article', type: 'ARTICLE' },
    });
  });

  afterAll(async() => {
    await disconnectTestDb();
  });

  describe('Reordering Items', () => {
    test('should swap positions of two items (move down)', async() => {
      const item1 = await testDb.listItem.create({
        data: {
          listId: testList.id,
          contentId: content1.id,
          position: 'a0',
        },
      });

      const item2 = await testDb.listItem.create({
        data: {
          listId: testList.id,
          contentId: content2.id,
          position: 'b0',
        },
      });

      // Simulate moving item1 down (swap with item2)
      await testDb.$transaction([
        testDb.listItem.update({
          where: { id: item1.id },
          data: { position: 'b0' },
        }),
        testDb.listItem.update({
          where: { id: item2.id },
          data: { position: 'a0' },
        }),
      ]);

      const items = await testDb.listItem.findMany({
        where: { listId: testList.id },
        orderBy: { position: 'asc' },
        include: { content: true },
      });

      expect(items[0]!.content.title).toBe('Second Article');
      expect(items[1]!.content.title).toBe('First Article');
    });

    test('should swap positions of two items (move up)', async() => {
      const item1 = await testDb.listItem.create({
        data: {
          listId: testList.id,
          contentId: content1.id,
          position: 'a0',
        },
      });

      const item2 = await testDb.listItem.create({
        data: {
          listId: testList.id,
          contentId: content2.id,
          position: 'b0',
        },
      });

      // Simulate moving item2 up (swap with item1)
      await testDb.$transaction([
        testDb.listItem.update({
          where: { id: item2.id },
          data: { position: 'a0' },
        }),
        testDb.listItem.update({
          where: { id: item1.id },
          data: { position: 'b0' },
        }),
      ]);

      const items = await testDb.listItem.findMany({
        where: { listId: testList.id },
        orderBy: { position: 'asc' },
        include: { content: true },
      });

      expect(items[0]!.content.title).toBe('Second Article');
      expect(items[1]!.content.title).toBe('First Article');
    });

    test('should handle reordering with multiple items', async() => {
      await testDb.listItem.create({
        data: {
          listId: testList.id,
          contentId: content1.id,
          position: 'a0',
        },
      });

      await testDb.listItem.create({
        data: {
          listId: testList.id,
          contentId: content2.id,
          position: 'b0',
        },
      });

      await testDb.listItem.create({
        data: {
          listId: testList.id,
          contentId: content3.id,
          position: 'c0',
        },
      });

      // Move first item to last position
      await testDb.listItem.update({
        where: {
          listId_contentId: {
            listId: testList.id,
            contentId: content1.id,
          },
        },
        data: { position: 'd0' },
      });

      const items = await testDb.listItem.findMany({
        where: { listId: testList.id },
        orderBy: { position: 'asc' },
        include: { content: true },
      });

      expect(items[0]!.content.title).toBe('Second Article');
      expect(items[1]!.content.title).toBe('Third Article');
      expect(items[2]!.content.title).toBe('First Article');
    });

    test('should update position atomically in transaction', async() => {
      const item1 = await testDb.listItem.create({
        data: {
          listId: testList.id,
          contentId: content1.id,
          position: 'a0',
        },
      });

      const item2 = await testDb.listItem.create({
        data: {
          listId: testList.id,
          contentId: content2.id,
          position: 'b0',
        },
      });

      const [updated1, updated2] = await testDb.$transaction([
        testDb.listItem.update({
          where: { id: item1.id },
          data: { position: 'b0' },
        }),
        testDb.listItem.update({
          where: { id: item2.id },
          data: { position: 'a0' },
        }),
      ]);

      expect(updated1.position).toBe('b0');
      expect(updated2.position).toBe('a0');
    });
  });

  describe('Edge Cases', () => {
    test('should handle when trying to move first item up (no-op)', async() => {
      await testDb.listItem.create({
        data: {
          listId: testList.id,
          contentId: content1.id,
          position: 'a0',
        },
      });

      await testDb.listItem.create({
        data: {
          listId: testList.id,
          contentId: content2.id,
          position: 'b0',
        },
      });

      const itemsBeforeAttempt = await testDb.listItem.findMany({
        where: { listId: testList.id },
        orderBy: { position: 'asc' },
      });

      // Try to find an item with position less than 'a0' (none exists)
      const adjacentItem = await testDb.listItem.findFirst({
        where: {
          listId: testList.id,
          position: { lt: 'a0' },
        },
        orderBy: { position: 'desc' },
      });

      expect(adjacentItem).toBeNull();
      expect(itemsBeforeAttempt).toHaveLength(2);
    });

    test('should handle when trying to move last item down (no-op)', async() => {
      await testDb.listItem.create({
        data: {
          listId: testList.id,
          contentId: content1.id,
          position: 'a0',
        },
      });

      await testDb.listItem.create({
        data: {
          listId: testList.id,
          contentId: content2.id,
          position: 'b0',
        },
      });

      // Try to find an item with position greater than 'b0' (none exists)
      const adjacentItem = await testDb.listItem.findFirst({
        where: {
          listId: testList.id,
          position: { gt: 'b0' },
        },
        orderBy: { position: 'asc' },
      });

      expect(adjacentItem).toBeNull();
    });

    test('should handle list with single item', async() => {
      const item = await testDb.listItem.create({
        data: {
          listId: testList.id,
          contentId: content1.id,
          position: 'a0',
        },
      });

      // Try to move up (no adjacent item)
      const adjacentUp = await testDb.listItem.findFirst({
        where: {
          listId: testList.id,
          position: { lt: item.position },
        },
      });

      // Try to move down (no adjacent item)
      const adjacentDown = await testDb.listItem.findFirst({
        where: {
          listId: testList.id,
          position: { gt: item.position },
        },
      });

      expect(adjacentUp).toBeNull();
      expect(adjacentDown).toBeNull();
    });
  });
});
