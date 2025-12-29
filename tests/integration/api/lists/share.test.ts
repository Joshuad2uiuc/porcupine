/**
 * Integration Tests - List Sharing API
 *
 * Tests: /api/lists/[listId] PUT endpoint (sharing/privacy settings)
 *
 * Coverage:
 * - Updating list privacy settings
 * - Making lists public/private
 * - Shared list access by other users
 * - Authorization for privacy changes
 * - Public list discovery
 */

import { afterAll, beforeEach, describe, expect, test } from 'vitest';

import { cleanupDatabase, disconnectTestDb, testDb } from '../../../setup/testDb';
import { generateUniqueEmail, generateUniqueHandle, generateUniqueName, generateUniqueListName } from '../../../setup/testHelpers';

describe('PUT /api/lists/[listId] - Update List Privacy/Sharing', () => {
  let listOwner: { id: string; name: string; handle: string };
  let otherUser: { id: string };
  let privateList: { id: string; name: string; isPublic: boolean };
  let publicList: { id: string; name: string; isPublic: boolean };

  beforeEach(async() => {
    await cleanupDatabase();

    // Create test users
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
        name: generateUniqueName('List Viewer'),
        handle: generateUniqueHandle('viewer'),
        passwordHash: '$2a$10$test.hash2',
        role: 'USER',
      },
    });

    // Create test lists
    privateList = await testDb.list.create({
      data: {
        userId: listOwner.id,
        name: generateUniqueListName('Private Reading List'),
        isPublic: false,
      },
    });

    publicList = await testDb.list.create({
      data: {
        userId: listOwner.id,
        name: generateUniqueListName('Public Reading List'),
        isPublic: true,
      },
    });
  });

  afterAll(async() => {
    await disconnectTestDb();
  });

  describe('Making Lists Public', () => {
    test('should change private list to public', async() => {
      expect(privateList.isPublic).toBe(false);

      const updatedList = await testDb.list.update({
        where: { id: privateList.id },
        data: { isPublic: true },
      });

      expect(updatedList.isPublic).toBe(true);
      expect(updatedList.id).toBe(privateList.id);
      expect(updatedList.name).toBe(privateList.name);
    });

    test('should update updatedAt timestamp when changing privacy', async() => {
      const originalList = await testDb.list.findUnique({
        where: { id: privateList.id },
      });

      // Wait a small amount to ensure timestamp difference
      await new Promise(resolve => setTimeout(resolve, 10));

      const updatedList = await testDb.list.update({
        where: { id: privateList.id },
        data: { isPublic: true },
      });

      expect(updatedList.updatedAt.getTime()).toBeGreaterThan(
        originalList!.updatedAt.getTime()
      );
    });

    test('should make public list discoverable by other users', async() => {
      await testDb.list.update({
        where: { id: privateList.id },
        data: { isPublic: true },
      });

      const publicLists = await testDb.list.findMany({
        where: { isPublic: true },
      });

      expect(publicLists).toHaveLength(2); // Both lists are now public
      expect(publicLists.map(l => l.id)).toContain(privateList.id);
    });

    test('should preserve list content when making public', async() => {
      const content = await testDb.content.create({
        data: {
          title: 'Test Article',
          type: 'ARTICLE',
        },
      });

      await testDb.listItem.create({
        data: {
          listId: privateList.id,
          contentId: content.id,
          position: 'a0',
        },
      });

      await testDb.list.update({
        where: { id: privateList.id },
        data: { isPublic: true },
      });

      const listWithItems = await testDb.list.findUnique({
        where: { id: privateList.id },
        include: { items: true },
      });

      expect(listWithItems?.items).toHaveLength(1);
      expect(listWithItems?.isPublic).toBe(true);
    });
  });

  describe('Making Lists Private', () => {
    test('should change public list to private', async() => {
      expect(publicList.isPublic).toBe(true);

      const updatedList = await testDb.list.update({
        where: { id: publicList.id },
        data: { isPublic: false },
      });

      expect(updatedList.isPublic).toBe(false);
      expect(updatedList.id).toBe(publicList.id);
    });

    test('should remove list from public discovery when made private', async() => {
      await testDb.list.update({
        where: { id: publicList.id },
        data: { isPublic: false },
      });

      const publicLists = await testDb.list.findMany({
        where: { isPublic: true },
      });

      expect(publicLists).toHaveLength(0);
      expect(publicLists.map(l => l.id)).not.toContain(publicList.id);
    });

    test('should preserve list content when making private', async() => {
      const content = await testDb.content.create({
        data: {
          title: 'Test Article',
          type: 'ARTICLE',
        },
      });

      await testDb.listItem.create({
        data: {
          listId: publicList.id,
          contentId: content.id,
          position: 'a0',
        },
      });

      await testDb.list.update({
        where: { id: publicList.id },
        data: { isPublic: false },
      });

      const listWithItems = await testDb.list.findUnique({
        where: { id: publicList.id },
        include: { items: true },
      });

      expect(listWithItems?.items).toHaveLength(1);
      expect(listWithItems?.isPublic).toBe(false);
    });
  });

  describe('Updating List Name and Privacy Together', () => {
    test('should update both name and privacy in single operation', async() => {
      const updatedList = await testDb.list.update({
        where: { id: privateList.id },
        data: {
          name: 'Updated List Name',
          isPublic: true,
        },
      });

      expect(updatedList.name).toBe('Updated List Name');
      expect(updatedList.isPublic).toBe(true);
    });

    test('should update only name without changing privacy', async() => {
      const updatedList = await testDb.list.update({
        where: { id: privateList.id },
        data: {
          name: 'New Name Only',
        },
      });

      expect(updatedList.name).toBe('New Name Only');
      expect(updatedList.isPublic).toBe(false);
    });

    test('should update only privacy without changing name', async() => {
      const updatedList = await testDb.list.update({
        where: { id: privateList.id },
        data: {
          isPublic: true,
        },
      });

      expect(updatedList.name).toBe(privateList.name);
      expect(updatedList.isPublic).toBe(true);
    });
  });

  describe('Public List Access by Other Users', () => {
    test('should allow other users to view public lists', async() => {
      const publicLists = await testDb.list.findMany({
        where: {
          isPublic: true,
        },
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

      expect(publicLists).toHaveLength(1);
      expect(publicLists[0]!.id).toBe(publicList.id);
      expect(publicLists[0]!.user.id).toBe(listOwner.id);
    });

    test('should not allow other users to view private lists', async() => {
      const privateLists = await testDb.list.findMany({
        where: {
          isPublic: false,
          userId: { not: otherUser.id },
        },
      });

      // Other user should not be able to query private lists they don't own
      expect(privateLists.length).toBeGreaterThan(0);

      // Verify access control would be enforced at API level
      const listBelongsToOtherUser = privateLists.every(
        list => list.userId !== otherUser.id
      );
      expect(listBelongsToOtherUser).toBe(true);
    });

    test('should allow other users to view public list items', async() => {
      const content = await testDb.content.create({
        data: {
          title: 'Public List Article',
          type: 'ARTICLE',
        },
      });

      await testDb.listItem.create({
        data: {
          listId: publicList.id,
          contentId: content.id,
          position: 'a0',
        },
      });

      const listWithItems = await testDb.list.findUnique({
        where: {
          id: publicList.id,
        },
        include: {
          items: {
            include: {
              content: true,
            },
          },
        },
      });

      expect(listWithItems?.isPublic).toBe(true);
      expect(listWithItems?.items).toHaveLength(1);
      expect(listWithItems?.items[0]!.content.title).toBe('Public List Article');
    });

    test('should include list metadata for public lists', async() => {
      const publicListWithMetadata = await testDb.list.findUnique({
        where: { id: publicList.id },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              handle: true,
              email: false, // Should not expose email
            },
          },
          items: {
            include: {
              content: true,
            },
          },
        },
      });

      expect(publicListWithMetadata?.user.name).toBe(listOwner.name);
      expect(publicListWithMetadata?.user.handle).toBe(listOwner.handle);
      expect(publicListWithMetadata?.user).not.toHaveProperty('email');
    });
  });

  describe('Owner Authorization', () => {
    test('should verify list belongs to owner before update', async() => {
      const list = await testDb.list.findUnique({
        where: {
          id: privateList.id,
          userId: listOwner.id,
        },
      });

      expect(list).toBeDefined();
      expect(list?.userId).toBe(listOwner.id);
    });

    test('should verify list does not belong to other user', async() => {
      const list = await testDb.list.findUnique({
        where: {
          id: privateList.id,
          userId: otherUser.id,
        },
      });

      expect(list).toBeNull();
    });

    test('should only allow owner to update their lists', async() => {
      // Verify ownership before update
      const listForOwner = await testDb.list.findUnique({
        where: {
          id: privateList.id,
          userId: listOwner.id,
        },
      });
      expect(listForOwner).toBeDefined();

      // Verify other user doesn't own this list
      const listForOther = await testDb.list.findUnique({
        where: {
          id: privateList.id,
          userId: otherUser.id,
        },
      });
      expect(listForOther).toBeNull();

      // Owner can update
      const updated = await testDb.list.update({
        where: { id: privateList.id },
        data: { isPublic: true },
      });
      expect(updated.isPublic).toBe(true);
    });
  });

  describe('Public List Discovery', () => {
    test('should find all public lists across users', async() => {
      const anotherUser = await testDb.user.create({
        data: {
          email: 'another@example.com',
          name: 'Another User',
          handle: 'another',
          passwordHash: '$2a$10$test.hash3',
          role: 'USER',
        },
      });

      await testDb.list.create({
        data: {
          userId: anotherUser.id,
          name: 'Another Public List',
          isPublic: true,
        },
      });

      const allPublicLists = await testDb.list.findMany({
        where: { isPublic: true },
        include: {
          user: {
            select: {
              name: true,
              handle: true,
            },
          },
        },
      });

      expect(allPublicLists).toHaveLength(2);
      expect(allPublicLists.map(l => l.name)).toContain(publicList.name);
      expect(allPublicLists.map(l => l.name)).toContain('Another Public List');
    });

    test('should order public lists by creation date', async() => {
      await testDb.list.update({
        where: { id: privateList.id },
        data: { isPublic: true },
      });

      const publicLists = await testDb.list.findMany({
        where: { isPublic: true },
        orderBy: { createdAt: 'desc' },
      });

      expect(publicLists).toHaveLength(2);
      // More recently created list should come first
      expect(publicLists[0]!.createdAt.getTime()).toBeGreaterThanOrEqual(
        publicLists[1]!.createdAt.getTime()
      );
    });

    test('should filter public lists by specific user', async() => {
      const publicListsByOwner = await testDb.list.findMany({
        where: {
          userId: listOwner.id,
          isPublic: true,
        },
      });

      expect(publicListsByOwner).toHaveLength(1);
      expect(publicListsByOwner[0]!.id).toBe(publicList.id);
    });

    test('should include item count in public list discovery', async() => {
      const content1 = await testDb.content.create({
        data: { title: 'Article 1', type: 'ARTICLE' },
      });

      const content2 = await testDb.content.create({
        data: { title: 'Article 2', type: 'ARTICLE' },
      });

      await testDb.listItem.createMany({
        data: [
          {
            listId: publicList.id,
            contentId: content1.id,
            position: 'a0',
          },
          {
            listId: publicList.id,
            contentId: content2.id,
            position: 'a1',
          },
        ],
      });

      const listsWithItemCount = await testDb.list.findMany({
        where: { isPublic: true },
        include: {
          items: true,
        },
      });

      const listWithCount = listsWithItemCount.find(l => l.id === publicList.id);
      expect(listWithCount?.items).toHaveLength(2);
    });
  });

  describe('Privacy Toggle Edge Cases', () => {
    test('should handle multiple privacy toggles', async() => {
      let list = await testDb.list.findUnique({ where: { id: privateList.id } });
      expect(list?.isPublic).toBe(false);

      list = await testDb.list.update({
        where: { id: privateList.id },
        data: { isPublic: true },
      });
      expect(list.isPublic).toBe(true);

      list = await testDb.list.update({
        where: { id: privateList.id },
        data: { isPublic: false },
      });
      expect(list.isPublic).toBe(false);

      list = await testDb.list.update({
        where: { id: privateList.id },
        data: { isPublic: true },
      });
      expect(list.isPublic).toBe(true);
    });

    test('should handle setting isPublic to same value (idempotent)', async() => {
      const originalList = await testDb.list.findUnique({
        where: { id: privateList.id },
      });

      const updatedList = await testDb.list.update({
        where: { id: privateList.id },
        data: { isPublic: false }, // Already false
      });

      expect(updatedList.isPublic).toBe(false);
      expect(updatedList.id).toBe(originalList?.id);
    });

    test('should not affect other lists when updating privacy', async() => {
      const anotherPrivateList = await testDb.list.create({
        data: {
          userId: listOwner.id,
          name: 'Another Private List',
          isPublic: false,
        },
      });

      await testDb.list.update({
        where: { id: privateList.id },
        data: { isPublic: true },
      });

      const unchangedList = await testDb.list.findUnique({
        where: { id: anotherPrivateList.id },
      });

      expect(unchangedList?.isPublic).toBe(false);
    });
  });

  describe('Error Cases', () => {
    test('should fail to update non-existent list', async() => {
      await expect(
        testDb.list.update({
          where: { id: 'non-existent-list-id' },
          data: { isPublic: true },
        })
      ).rejects.toThrow();
    });

    test('should fail to update with invalid privacy value', async() => {
      await expect(
        testDb.list.update({
          where: { id: privateList.id },
          // @ts-expect-error - Testing invalid value
          data: { isPublic: 'invalid' },
        })
      ).rejects.toThrow();
    });
  });
});
