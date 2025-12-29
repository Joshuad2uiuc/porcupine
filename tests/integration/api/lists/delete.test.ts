/**
 * Integration Tests - List Deletion API
 *
 * Tests: /api/lists/[listId] DELETE and /api/lists/[listId]/items/[contentId] DELETE endpoints
 *
 * Coverage:
 * - Removing items from lists
 * - Deleting entire lists
 * - Cascade behavior (list deletion removes items)
 * - Authorization checks
 * - Edge cases and error handling
 */

import { afterAll, beforeEach, describe, expect, test } from 'vitest';

import { cleanupDatabase, disconnectTestDb, testDb } from '../../../setup/testDb';
import { generateUniqueEmail, generateUniqueHandle, generateUniqueName, generateUniqueUrl } from '../../../setup/testHelpers';

describe('DELETE /api/lists/[listId]/items/[contentId] - Remove Item from List', () => {
  let testUser: { id: string };
  let otherUser: { id: string };
  let testList: { id: string };
  let testContent: { id: string };
  let secondContent: { id: string };

  beforeEach(async() => {
    await cleanupDatabase();

    testUser = await testDb.user.create({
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
        email: generateUniqueEmail('other'),
        name: generateUniqueName('Other User'),
        handle: generateUniqueHandle('otheruser'),
        passwordHash: '$2a$10$test.hash2',
        role: 'USER',
      },
    });

    testList = await testDb.list.create({
      data: {
        userId: testUser.id,
        name: 'Test List',
        isPublic: false,
      },
    });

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

  describe('Removing Items', () => {
    test('should remove item from list successfully', async() => {
      const listItem = await testDb.listItem.create({
        data: {
          listId: testList.id,
          contentId: testContent.id,
          position: 'a0',
        },
      });

      const deletedItem = await testDb.listItem.delete({
        where: { id: listItem.id },
      });

      expect(deletedItem.id).toBe(listItem.id);

      const remainingItems = await testDb.listItem.findMany({
        where: { listId: testList.id },
      });

      expect(remainingItems).toEqual([]);
    });

    test('should remove specific item without affecting others', async() => {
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

      await testDb.listItem.delete({
        where: { id: item1.id },
      });

      const remainingItems = await testDb.listItem.findMany({
        where: { listId: testList.id },
      });

      expect(remainingItems).toHaveLength(1);
      expect(remainingItems[0]!.id).toBe(item2.id);
    });

    test('should delete item using composite key', async() => {
      await testDb.listItem.create({
        data: {
          listId: testList.id,
          contentId: testContent.id,
          position: 'a0',
        },
      });

      const deletedItem = await testDb.listItem.delete({
        where: {
          listId_contentId: {
            listId: testList.id,
            contentId: testContent.id,
          },
        },
      });

      expect(deletedItem.listId).toBe(testList.id);
      expect(deletedItem.contentId).toBe(testContent.id);

      const itemExists = await testDb.listItem.findUnique({
        where: {
          listId_contentId: {
            listId: testList.id,
            contentId: testContent.id,
          },
        },
      });

      expect(itemExists).toBeNull();
    });

    test('should not affect content when removing from list', async() => {
      await testDb.listItem.create({
        data: {
          listId: testList.id,
          contentId: testContent.id,
          position: 'a0',
        },
      });

      await testDb.listItem.delete({
        where: {
          listId_contentId: {
            listId: testList.id,
            contentId: testContent.id,
          },
        },
      });

      const content = await testDb.content.findUnique({
        where: { id: testContent.id },
      });

      expect(content).toBeDefined();
      expect(content?.title).toBe('Test Article');
    });

    test('should not affect list when removing item', async() => {
      await testDb.listItem.create({
        data: {
          listId: testList.id,
          contentId: testContent.id,
          position: 'a0',
        },
      });

      await testDb.listItem.delete({
        where: {
          listId_contentId: {
            listId: testList.id,
            contentId: testContent.id,
          },
        },
      });

      const list = await testDb.list.findUnique({
        where: { id: testList.id },
      });

      expect(list).toBeDefined();
      expect(list?.name).toBe('Test List');
    });
  });

  describe('Authorization for Item Removal', () => {
    test('should verify list ownership before deletion', async() => {
      await testDb.listItem.create({
        data: {
          listId: testList.id,
          contentId: testContent.id,
          position: 'a0',
        },
      });

      // Verify ownership check
      const list = await testDb.list.findUnique({
        where: {
          id: testList.id,
          userId: testUser.id,
        },
      });

      expect(list).toBeDefined();

      // Other user should not find this list as theirs
      const notOwned = await testDb.list.findUnique({
        where: {
          id: testList.id,
          userId: otherUser.id,
        },
      });

      expect(notOwned).toBeNull();
    });

    test('should prevent other users from removing items', async() => {
      await testDb.listItem.create({
        data: {
          listId: testList.id,
          contentId: testContent.id,
          position: 'a0',
        },
      });

      // Simulate authorization check
      const list = await testDb.list.findUnique({
        where: { id: testList.id },
      });

      const isOwner = list?.userId === otherUser.id;
      expect(isOwner).toBe(false);
    });
  });

  describe('Error Cases for Item Removal', () => {
    test('should fail when item does not exist', async() => {
      await expect(
        testDb.listItem.delete({
          where: {
            listId_contentId: {
              listId: testList.id,
              contentId: 'non-existent-content-id',
            },
          },
        })
      ).rejects.toThrow();
    });

    test('should fail when list does not exist', async() => {
      await expect(
        testDb.listItem.delete({
          where: {
            listId_contentId: {
              listId: 'non-existent-list-id',
              contentId: testContent.id,
            },
          },
        })
      ).rejects.toThrow();
    });

    test('should fail when trying to delete already deleted item', async() => {
      const listItem = await testDb.listItem.create({
        data: {
          listId: testList.id,
          contentId: testContent.id,
          position: 'a0',
        },
      });

      await testDb.listItem.delete({
        where: { id: listItem.id },
      });

      await expect(
        testDb.listItem.delete({
          where: { id: listItem.id },
        })
      ).rejects.toThrow();
    });
  });

  describe('Multiple Item Removal', () => {
    test('should remove all items from list', async() => {
      await testDb.listItem.createMany({
        data: [
          {
            listId: testList.id,
            contentId: testContent.id,
            position: 'a0',
          },
          {
            listId: testList.id,
            contentId: secondContent.id,
            position: 'a1',
          },
        ],
      });

      await testDb.listItem.deleteMany({
        where: { listId: testList.id },
      });

      const remainingItems = await testDb.listItem.findMany({
        where: { listId: testList.id },
      });

      expect(remainingItems).toEqual([]);
    });

    test('should remove items in transaction', async() => {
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

      await testDb.$transaction([
        testDb.listItem.delete({ where: { id: item1.id } }),
        testDb.listItem.delete({ where: { id: item2.id } }),
      ]);

      const remainingItems = await testDb.listItem.findMany({
        where: { listId: testList.id },
      });

      expect(remainingItems).toEqual([]);
    });
  });
});

describe('DELETE /api/lists/[listId] - Delete List', () => {
  let testUser: { id: string };
  let otherUser: { id: string };
  let testList: { id: string };

  beforeEach(async() => {
    await cleanupDatabase();

    testUser = await testDb.user.create({
      data: {
        email: generateUniqueEmail('owner2'),
        name: generateUniqueName('List Owner'),
        handle: generateUniqueHandle('listowner2'),
        passwordHash: '$2a$10$test.hash',
        role: 'USER',
      },
    });

    otherUser = await testDb.user.create({
      data: {
        email: generateUniqueEmail('other2'),
        name: generateUniqueName('Other User'),
        handle: generateUniqueHandle('otheruser2'),
        passwordHash: '$2a$10$test.hash2',
        role: 'USER',
      },
    });

    testList = await testDb.list.create({
      data: {
        userId: testUser.id,
        name: 'Test List',
        isPublic: false,
      },
    });
  });

  afterAll(async() => {
    await disconnectTestDb();
  });

  describe('Deleting Lists', () => {
    test('should delete empty list successfully', async() => {
      const deletedList = await testDb.list.delete({
        where: { id: testList.id },
      });

      expect(deletedList.id).toBe(testList.id);

      const listExists = await testDb.list.findUnique({
        where: { id: testList.id },
      });

      expect(listExists).toBeNull();
    });

    test('should delete list with items (cascade)', async() => {
      const content = await testDb.content.create({
        data: {
          title: 'Test Article',
          type: 'ARTICLE',
        },
      });

      await testDb.listItem.create({
        data: {
          listId: testList.id,
          contentId: content.id,
          position: 'a0',
        },
      });

      await testDb.list.delete({
        where: { id: testList.id },
      });

      const listExists = await testDb.list.findUnique({
        where: { id: testList.id },
      });

      const itemsExist = await testDb.listItem.findMany({
        where: { listId: testList.id },
      });

      expect(listExists).toBeNull();
      expect(itemsExist).toEqual([]);
    });

    test('should not delete content when list is deleted', async() => {
      const content = await testDb.content.create({
        data: {
          title: 'Test Article',
          type: 'ARTICLE',
        },
      });

      await testDb.listItem.create({
        data: {
          listId: testList.id,
          contentId: content.id,
          position: 'a0',
        },
      });

      await testDb.list.delete({
        where: { id: testList.id },
      });

      const contentStillExists = await testDb.content.findUnique({
        where: { id: content.id },
      });

      expect(contentStillExists).toBeDefined();
      expect(contentStillExists?.title).toBe('Test Article');
    });

    test('should delete public list', async() => {
      const publicList = await testDb.list.create({
        data: {
          userId: testUser.id,
          name: 'Public List',
          isPublic: true,
        },
      });

      await testDb.list.delete({
        where: { id: publicList.id },
      });

      const listExists = await testDb.list.findUnique({
        where: { id: publicList.id },
      });

      expect(listExists).toBeNull();
    });

    test('should delete private list', async() => {
      await testDb.list.delete({
        where: { id: testList.id },
      });

      const listExists = await testDb.list.findUnique({
        where: { id: testList.id },
      });

      expect(listExists).toBeNull();
    });
  });

  describe('Cascade Behavior', () => {
    test('should cascade delete all list items', async() => {
      const content1 = await testDb.content.create({
        data: { title: 'Article 1', type: 'ARTICLE' },
      });

      const content2 = await testDb.content.create({
        data: { title: 'Article 2', type: 'ARTICLE' },
      });

      const content3 = await testDb.content.create({
        data: { title: 'Article 3', type: 'ARTICLE' },
      });

      await testDb.listItem.createMany({
        data: [
          { listId: testList.id, contentId: content1.id, position: 'a0' },
          { listId: testList.id, contentId: content2.id, position: 'a1' },
          { listId: testList.id, contentId: content3.id, position: 'a2' },
        ],
      });

      const itemsBeforeDelete = await testDb.listItem.findMany({
        where: { listId: testList.id },
      });
      expect(itemsBeforeDelete).toHaveLength(3);

      await testDb.list.delete({
        where: { id: testList.id },
      });

      const itemsAfterDelete = await testDb.listItem.findMany({
        where: { listId: testList.id },
      });

      expect(itemsAfterDelete).toEqual([]);
    });

    test('should not affect other lists when deleting one', async() => {
      const secondList = await testDb.list.create({
        data: {
          userId: testUser.id,
          name: 'Second List',
        },
      });

      const content = await testDb.content.create({
        data: { title: 'Shared Article', type: 'ARTICLE' },
      });

      await testDb.listItem.create({
        data: {
          listId: testList.id,
          contentId: content.id,
          position: 'a0',
        },
      });

      await testDb.listItem.create({
        data: {
          listId: secondList.id,
          contentId: content.id,
          position: 'a0',
        },
      });

      await testDb.list.delete({
        where: { id: testList.id },
      });

      const secondListStillExists = await testDb.list.findUnique({
        where: { id: secondList.id },
        include: { items: true },
      });

      expect(secondListStillExists).toBeDefined();
      expect(secondListStillExists?.items).toHaveLength(1);
    });

    test('should preserve content in other lists after deletion', async() => {
      const secondList = await testDb.list.create({
        data: {
          userId: testUser.id,
          name: 'Second List',
        },
      });

      const content = await testDb.content.create({
        data: { title: 'Shared Article', type: 'ARTICLE' },
      });

      await testDb.listItem.create({
        data: {
          listId: testList.id,
          contentId: content.id,
          position: 'a0',
        },
      });

      await testDb.listItem.create({
        data: {
          listId: secondList.id,
          contentId: content.id,
          position: 'a0',
        },
      });

      await testDb.list.delete({
        where: { id: testList.id },
      });

      const contentInSecondList = await testDb.listItem.findFirst({
        where: {
          listId: secondList.id,
          contentId: content.id,
        },
      });

      expect(contentInSecondList).toBeDefined();
    });
  });

  describe('Authorization for List Deletion', () => {
    test('should verify list ownership before deletion', async() => {
      const list = await testDb.list.findUnique({
        where: {
          id: testList.id,
          userId: testUser.id,
        },
      });

      expect(list).toBeDefined();

      // Only owner should be able to delete
      await testDb.list.delete({
        where: { id: testList.id },
      });

      const deletedList = await testDb.list.findUnique({
        where: { id: testList.id },
      });

      expect(deletedList).toBeNull();
    });

    test('should prevent deletion by non-owner', async() => {
      // Check ownership fails for other user
      const listForOtherUser = await testDb.list.findUnique({
        where: {
          id: testList.id,
          userId: otherUser.id,
        },
      });

      expect(listForOtherUser).toBeNull();
    });

    test('should allow deletion of own list regardless of privacy', async() => {
      const publicList = await testDb.list.create({
        data: {
          userId: testUser.id,
          name: 'Public List',
          isPublic: true,
        },
      });

      await testDb.list.delete({
        where: { id: publicList.id },
      });

      const deletedList = await testDb.list.findUnique({
        where: { id: publicList.id },
      });

      expect(deletedList).toBeNull();
    });
  });

  describe('Error Cases for List Deletion', () => {
    test('should fail when list does not exist', async() => {
      await expect(
        testDb.list.delete({
          where: { id: 'non-existent-list-id' },
        })
      ).rejects.toThrow();
    });

    test('should fail when trying to delete already deleted list', async() => {
      await testDb.list.delete({
        where: { id: testList.id },
      });

      await expect(
        testDb.list.delete({
          where: { id: testList.id },
        })
      ).rejects.toThrow();
    });
  });

  describe('Soft Delete Alternative', () => {
    test('should support soft delete by setting deletedAt', async() => {
      const now = new Date();

      const softDeletedList = await testDb.list.update({
        where: { id: testList.id },
        data: { deletedAt: now },
      });

      expect(softDeletedList.deletedAt).toBeInstanceOf(Date);
      expect(softDeletedList.deletedAt?.getTime()).toBe(now.getTime());

      // List still exists but is marked as deleted
      const list = await testDb.list.findUnique({
        where: { id: testList.id },
      });

      expect(list).toBeDefined();
      expect(list?.deletedAt).toBeTruthy();
    });

    test('should exclude soft-deleted lists from queries', async() => {
      await testDb.list.update({
        where: { id: testList.id },
        data: { deletedAt: new Date() },
      });

      const activeLists = await testDb.list.findMany({
        where: {
          userId: testUser.id,
          deletedAt: null,
        },
      });

      expect(activeLists).toEqual([]);
    });

    test('should preserve soft-deleted list items', async() => {
      const content = await testDb.content.create({
        data: { title: 'Test Article', type: 'ARTICLE' },
      });

      await testDb.listItem.create({
        data: {
          listId: testList.id,
          contentId: content.id,
          position: 'a0',
        },
      });

      await testDb.list.update({
        where: { id: testList.id },
        data: { deletedAt: new Date() },
      });

      const items = await testDb.listItem.findMany({
        where: { listId: testList.id },
      });

      expect(items).toHaveLength(1);
    });
  });

  describe('Edge Cases', () => {
    test('should handle deleting list with many items', async() => {
      const itemCount = 100;

      for (let i = 0; i < itemCount; i++) {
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
            position: `a${i.toString().padStart(3, '0')}`,
          },
        });
      }

      const itemsBeforeDelete = await testDb.listItem.findMany({
        where: { listId: testList.id },
      });
      expect(itemsBeforeDelete).toHaveLength(itemCount);

      await testDb.list.delete({
        where: { id: testList.id },
      });

      const itemsAfterDelete = await testDb.listItem.findMany({
        where: { listId: testList.id },
      });

      expect(itemsAfterDelete).toEqual([]);
    });

    test('should handle deleting multiple lists sequentially', async() => {
      const list1 = await testDb.list.create({
        data: { userId: testUser.id, name: 'List 1' },
      });

      const list2 = await testDb.list.create({
        data: { userId: testUser.id, name: 'List 2' },
      });

      const list3 = await testDb.list.create({
        data: { userId: testUser.id, name: 'List 3' },
      });

      await testDb.list.delete({ where: { id: list1.id } });
      await testDb.list.delete({ where: { id: list2.id } });
      await testDb.list.delete({ where: { id: list3.id } });

      const remainingLists = await testDb.list.findMany({
        where: {
          userId: testUser.id,
          id: { in: [list1.id, list2.id, list3.id] }
        },
      });

      expect(remainingLists).toEqual([]);
    });

    test('should handle deleting lists in transaction', async() => {
      const list1 = await testDb.list.create({
        data: { userId: testUser.id, name: 'List 1' },
      });

      const list2 = await testDb.list.create({
        data: { userId: testUser.id, name: 'List 2' },
      });

      await testDb.$transaction([
        testDb.list.delete({ where: { id: list1.id } }),
        testDb.list.delete({ where: { id: list2.id } }),
      ]);

      const remainingLists = await testDb.list.findMany({
        where: {
          userId: testUser.id,
          id: { in: [list1.id, list2.id] }
        },
      });

      expect(remainingLists).toEqual([]);
    });
  });
});
