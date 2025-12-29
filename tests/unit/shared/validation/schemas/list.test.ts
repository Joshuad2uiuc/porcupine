
import { describe, test, expect } from 'vitest';

import {
  createListSchema,
  updateListSchema,
  addToListSchema,
  listItemResponseSchema,
  listResponseSchema,
  listIdParamSchema
} from '~/shared/validation/schemas/list.schemas';

// Test constants
const DATETIME_FORMAT = '2024-01-15T10:30:00.000Z';
const LIST_ID = 'cm3abc123def456ghi';
const MAX_NAME_LENGTH = 100;
const MAX_NAME_LENGTH_PLUS_ONE = 101;

describe('ListSchemas', () => {
  describe('createListSchema', () => {
    test('accepts valid data with all fields', () => {
      const result = createListSchema.safeParse({
        name: 'My Reading List',
        isPublic: true
      });
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.name).toBe('My Reading List');
        expect(result.data.isPublic).toBe(true);
      }
    });

    test('accepts valid data with only required fields', () => {
      const result = createListSchema.safeParse({
        name: 'Private List'
      });
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.name).toBe('Private List');
        expect(result.data.isPublic).toBe(false);
      }
    });

    test('rejects empty name', () => {
      const result = createListSchema.safeParse({
        name: '',
        isPublic: false
      });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0]!.message).toBe('List name is required');
      }
    });

    test('rejects name longer than 100 characters', () => {
      const result = createListSchema.safeParse({
        name: 'a'.repeat(MAX_NAME_LENGTH_PLUS_ONE),
        isPublic: false
      });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0]!.message).toBe('List name too long');
      }
    });

    test('rejects missing name', () => {
      const result = createListSchema.safeParse({
        isPublic: true
      });
      expect(result.success).toBe(false);
    });

    test('accepts name at maximum length', () => {
      const result = createListSchema.safeParse({
        name: 'a'.repeat(MAX_NAME_LENGTH),
        isPublic: false
      });
      expect(result.success).toBe(true);
    });
  });

  describe('updateListSchema', () => {
    test('accepts valid data with all fields', () => {
      const result = updateListSchema.safeParse({
        name: 'Updated List Name',
        isPublic: false
      });
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.name).toBe('Updated List Name');
        expect(result.data.isPublic).toBe(false);
      }
    });

    test('accepts only name update', () => {
      const result = updateListSchema.safeParse({
        name: 'New Name'
      });
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.name).toBe('New Name');
        expect(result.data.isPublic).toBeUndefined();
      }
    });

    test('accepts only isPublic update', () => {
      const result = updateListSchema.safeParse({
        isPublic: true
      });
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.name).toBeUndefined();
        expect(result.data.isPublic).toBe(true);
      }
    });

    test('accepts empty object', () => {
      const result = updateListSchema.safeParse({});
      expect(result.success).toBe(true);
    });

    test('rejects empty name when provided', () => {
      const result = updateListSchema.safeParse({
        name: ''
      });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0]!.message).toBe('List name is required');
      }
    });

    test('rejects name longer than 100 characters', () => {
      const result = updateListSchema.safeParse({
        name: 'a'.repeat(MAX_NAME_LENGTH_PLUS_ONE)
      });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0]!.message).toBe('List name too long');
      }
    });
  });

  describe('addToListSchema', () => {
    test('accepts valid data with all fields', () => {
      const result = addToListSchema.safeParse({
        contentId: LIST_ID,
        position: 'aaa'
      });
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.contentId).toBe(LIST_ID);
        expect(result.data.position).toBe('aaa');
      }
    });

    test('accepts valid data without position', () => {
      const result = addToListSchema.safeParse({
        contentId: LIST_ID
      });
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.contentId).toBe(LIST_ID);
        expect(result.data.position).toBeUndefined();
      }
    });

    test('rejects invalid contentId format', () => {
      const result = addToListSchema.safeParse({
        contentId: 'invalid-id'
      });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0]!.message).toBe('Invalid content ID');
      }
    });

    test('rejects missing contentId', () => {
      const result = addToListSchema.safeParse({
        position: 'aaa'
      });
      expect(result.success).toBe(false);
    });

    test('accepts contentId with different CUID prefixes', () => {
      const result = addToListSchema.safeParse({
        contentId: 'cl1abc123def456ghi'
      });
      expect(result.success).toBe(true);
    });
  });

  describe('listItemResponseSchema', () => {
    test('accepts valid response data', () => {
      const result = listItemResponseSchema.safeParse({
        id: 1,
        listId: LIST_ID,
        contentId: 'cm3xyz789abc123def',
        position: 'aaa',
        addedAt: DATETIME_FORMAT
      });
      expect(result.success).toBe(true);
    });

    test('rejects non-integer id', () => {
      const result = listItemResponseSchema.safeParse({
        id: 1.5,
        listId: LIST_ID,
        contentId: 'cm3xyz789abc123def',
        position: 'aaa',
        addedAt: DATETIME_FORMAT
      });
      expect(result.success).toBe(false);
    });

    test('rejects invalid datetime format', () => {
      const result = listItemResponseSchema.safeParse({
        id: 1,
        listId: LIST_ID,
        contentId: 'cm3xyz789abc123def',
        position: 'aaa',
        addedAt: 'not-a-date'
      });
      expect(result.success).toBe(false);
    });

    test('rejects missing required fields', () => {
      const result = listItemResponseSchema.safeParse({
        id: 1,
        listId: LIST_ID
      });
      expect(result.success).toBe(false);
    });
  });

  describe('listResponseSchema', () => {
    test('accepts valid response data', () => {
      const result = listResponseSchema.safeParse({
        id: LIST_ID,
        userId: 'cm3user456def789ghi',
        name: 'My Reading List',
        isPublic: true,
        createdAt: DATETIME_FORMAT,
        itemCount: 5
      });
      expect(result.success).toBe(true);
    });

    test('accepts zero itemCount', () => {
      const result = listResponseSchema.safeParse({
        id: LIST_ID,
        userId: 'cm3user456def789ghi',
        name: 'Empty List',
        isPublic: false,
        createdAt: DATETIME_FORMAT,
        itemCount: 0
      });
      expect(result.success).toBe(true);
    });

    test('accepts negative itemCount', () => {
      const result = listResponseSchema.safeParse({
        id: LIST_ID,
        userId: 'cm3user456def789ghi',
        name: 'List with negative count',
        isPublic: false,
        createdAt: DATETIME_FORMAT,
        itemCount: -1
      });
      expect(result.success).toBe(true);
    });

    test('rejects invalid CUID format', () => {
      const result = listResponseSchema.safeParse({
        id: 'invalid-id',
        userId: 'cm3user456def789ghi',
        name: 'My List',
        isPublic: false,
        createdAt: DATETIME_FORMAT,
        itemCount: 0
      });
      expect(result.success).toBe(false);
    });

    test('rejects missing required fields', () => {
      const result = listResponseSchema.safeParse({
        id: LIST_ID,
        name: 'Incomplete List'
      });
      expect(result.success).toBe(false);
    });
  });

  describe('listIdParamSchema', () => {
    test('accepts valid listId', () => {
      const result = listIdParamSchema.safeParse({
        listId: LIST_ID
      });
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.listId).toBe(LIST_ID);
      }
    });

    test('rejects invalid listId format', () => {
      const result = listIdParamSchema.safeParse({
        listId: 'invalid-id'
      });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0]!.message).toBe('Invalid list ID');
      }
    });

    test('rejects missing listId', () => {
      const result = listIdParamSchema.safeParse({});
      expect(result.success).toBe(false);
    });

    test('accepts listId with different CUID prefixes', () => {
      const result = listIdParamSchema.safeParse({
        listId: 'cl1abc123def456ghi'
      });
      expect(result.success).toBe(true);
    });
  });
});
