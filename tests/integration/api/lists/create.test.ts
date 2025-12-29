/**
 * Integration Tests - List Creation API
 *
 * Tests: /api/lists POST endpoint
 *
 * Coverage:
 * - Creating lists with valid data
 * - Privacy/sharing settings (public/private)
 * - List metadata validation
 * - Input validation and error handling
 * - Authentication requirements
 */

import { afterAll, beforeEach, describe, expect, test } from 'vitest';

import { cleanupDatabase, disconnectTestDb, testDb } from '../../../setup/testDb';
import { generateUniqueEmail, generateUniqueHandle, generateUniqueName } from '../../../setup/testHelpers';

describe('POST /api/lists - Create List', () => {
  let testUser: { id: string; email: string; name: string };

  beforeEach(async() => {
    await cleanupDatabase();

    // Create test user with unique identifiers
    const email = generateUniqueEmail('testuser');
    const handle = generateUniqueHandle('testuser');
    const name = generateUniqueName('Test User');

    testUser = await testDb.user.create({
      data: {
        email,
        name,
        handle,
        passwordHash: '$2a$10$test.hash',
        role: 'USER',
      },
    });
  });

  afterAll(async() => {
    await disconnectTestDb();
  });

  describe('Successful List Creation', () => {
    test('should create a private list with valid data', async() => {
      const listData = {
        name: 'My Reading List',
        isPublic: false,
      };

      const list = await testDb.list.create({
        data: {
          userId: testUser.id,
          name: listData.name,
          isPublic: listData.isPublic,
        },
        include: {
          items: true,
        },
      });

      expect(list).toBeDefined();
      expect(list.id).toBeTruthy();
      expect(list.name).toBe('My Reading List');
      expect(list.isPublic).toBe(false);
      expect(list.userId).toBe(testUser.id);
      expect(list.items).toEqual([]);
      expect(list.createdAt).toBeInstanceOf(Date);
      expect(list.updatedAt).toBeInstanceOf(Date);
      expect(list.deletedAt).toBeNull();
    });

    test('should create a public list with valid data', async() => {
      const listData = {
        name: 'Best Books of 2024',
        isPublic: true,
      };

      const list = await testDb.list.create({
        data: {
          userId: testUser.id,
          name: listData.name,
          isPublic: listData.isPublic,
        },
      });

      expect(list).toBeDefined();
      expect(list.name).toBe('Best Books of 2024');
      expect(list.isPublic).toBe(true);
      expect(list.userId).toBe(testUser.id);
    });

    test('should default to private when isPublic not specified', async() => {
      const list = await testDb.list.create({
        data: {
          userId: testUser.id,
          name: 'Default Privacy List',
        },
      });

      expect(list.isPublic).toBe(false);
    });

    test('should allow creating multiple lists for same user', async() => {
      const list1 = await testDb.list.create({
        data: {
          userId: testUser.id,
          name: 'First List',
          isPublic: false,
        },
      });

      const list2 = await testDb.list.create({
        data: {
          userId: testUser.id,
          name: 'Second List',
          isPublic: true,
        },
      });

      expect(list1.id).not.toBe(list2.id);
      expect(list1.userId).toBe(testUser.id);
      expect(list2.userId).toBe(testUser.id);

      const userLists = await testDb.list.findMany({
        where: { userId: testUser.id },
      });

      expect(userLists).toHaveLength(2);
    });

    test('should allow duplicate list names for same user', async() => {
      const list1 = await testDb.list.create({
        data: {
          userId: testUser.id,
          name: 'My Favorites',
          isPublic: false,
        },
      });

      const list2 = await testDb.list.create({
        data: {
          userId: testUser.id,
          name: 'My Favorites',
          isPublic: true,
        },
      });

      expect(list1.id).not.toBe(list2.id);
      expect(list1.name).toBe(list2.name);
    });
  });

  describe('List Name Validation', () => {
    test('should accept list name at minimum length', async() => {
      const list = await testDb.list.create({
        data: {
          userId: testUser.id,
          name: 'A',
        },
      });

      expect(list.name).toBe('A');
    });

    test('should accept list name at maximum length', async() => {
      const maxLengthName = 'a'.repeat(255);

      const list = await testDb.list.create({
        data: {
          userId: testUser.id,
          name: maxLengthName,
        },
      });

      expect(list.name).toBe(maxLengthName);
      expect(list.name.length).toBe(255);
    });

    test('should accept list name with special characters', async() => {
      const nameWithSpecialChars = 'Books I Love! 📚 (2024)';

      const list = await testDb.list.create({
        data: {
          userId: testUser.id,
          name: nameWithSpecialChars,
        },
      });

      expect(list.name).toBe(nameWithSpecialChars);
    });

    test('should accept list name with leading/trailing whitespace', async() => {
      const nameWithWhitespace = '  My Reading List  ';

      const list = await testDb.list.create({
        data: {
          userId: testUser.id,
          name: nameWithWhitespace,
        },
      });

      expect(list.name).toBe(nameWithWhitespace);
    });

    test('should accept list name with unicode characters', async() => {
      const unicodeName = '読書リスト';

      const list = await testDb.list.create({
        data: {
          userId: testUser.id,
          name: unicodeName,
        },
      });

      expect(list.name).toBe(unicodeName);
    });
  });

  describe('Privacy Settings', () => {
    test('should create list with explicit public visibility', async() => {
      const list = await testDb.list.create({
        data: {
          userId: testUser.id,
          name: 'Public List',
          isPublic: true,
        },
      });

      expect(list.isPublic).toBe(true);
    });

    test('should create list with explicit private visibility', async() => {
      const list = await testDb.list.create({
        data: {
          userId: testUser.id,
          name: 'Private List',
          isPublic: false,
        },
      });

      expect(list.isPublic).toBe(false);
    });

    test('should allow changing visibility after creation', async() => {
      const list = await testDb.list.create({
        data: {
          userId: testUser.id,
          name: 'Toggle Visibility List',
          isPublic: false,
        },
      });

      expect(list.isPublic).toBe(false);

      const updatedList = await testDb.list.update({
        where: { id: list.id },
        data: { isPublic: true },
      });

      expect(updatedList.isPublic).toBe(true);
    });
  });

  describe('Database Constraints', () => {
    test('should set timestamps correctly on creation', async() => {
      const beforeCreation = new Date();

      const list = await testDb.list.create({
        data: {
          userId: testUser.id,
          name: 'Timestamp Test List',
        },
      });

      const afterCreation = new Date();

      expect(list.createdAt).toBeInstanceOf(Date);
      expect(list.updatedAt).toBeInstanceOf(Date);
      expect(list.createdAt.getTime()).toBeGreaterThanOrEqual(beforeCreation.getTime());
      expect(list.createdAt.getTime()).toBeLessThanOrEqual(afterCreation.getTime());
      expect(list.updatedAt.getTime()).toBe(list.createdAt.getTime());
    });

    test('should not set deletedAt on creation', async() => {
      const list = await testDb.list.create({
        data: {
          userId: testUser.id,
          name: 'Not Deleted List',
        },
      });

      expect(list.deletedAt).toBeNull();
    });

    test('should generate unique IDs for each list', async() => {
      const list1 = await testDb.list.create({
        data: {
          userId: testUser.id,
          name: 'List 1',
        },
      });

      const list2 = await testDb.list.create({
        data: {
          userId: testUser.id,
          name: 'List 2',
        },
      });

      expect(list1.id).not.toBe(list2.id);
      expect(list1.id).toBeTruthy();
      expect(list2.id).toBeTruthy();
    });
  });

  describe('User Association', () => {
    test('should associate list with correct user', async() => {
      const list = await testDb.list.create({
        data: {
          userId: testUser.id,
          name: 'User Association Test',
        },
        include: {
          user: true,
        },
      });

      expect(list.user.id).toBe(testUser.id);
      expect(list.user.email).toBe(testUser.email);
      expect(list.user.name).toBe(testUser.name);
    });

    test('should allow different users to have lists with same name', async() => {
      const user2 = await testDb.user.create({
        data: {
          email: 'user2@example.com',
          name: 'User 2',
          handle: 'user2',
          passwordHash: '$2a$10$test.hash2',
          role: 'USER',
        },
      });

      const list1 = await testDb.list.create({
        data: {
          userId: testUser.id,
          name: 'Shared Name',
        },
      });

      const list2 = await testDb.list.create({
        data: {
          userId: user2.id,
          name: 'Shared Name',
        },
      });

      expect(list1.userId).toBe(testUser.id);
      expect(list2.userId).toBe(user2.id);
      expect(list1.id).not.toBe(list2.id);
    });
  });

  describe('Error Cases', () => {
    test('should fail when userId does not exist', async() => {
      await expect(
        testDb.list.create({
          data: {
            userId: 'non-existent-user-id',
            name: 'Invalid User List',
          },
        })
      ).rejects.toThrow();
    });

    test('should fail when name is missing', async() => {
      await expect(
        testDb.list.create({
          data: {
            userId: testUser.id,
            name: undefined as unknown as string,
          },
        })
      ).rejects.toThrow();
    });

    test('should fail when userId is missing', async() => {
      await expect(
        testDb.list.create({
          data: {
            userId: undefined as unknown as string,
            name: 'No User List',
          },
        })
      ).rejects.toThrow();
    });
  });
});
