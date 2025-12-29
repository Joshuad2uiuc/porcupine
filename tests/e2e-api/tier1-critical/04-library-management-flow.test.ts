
/**
 * E2E Test: Library Management Flow
 *
 * This test validates the complete library management workflow:
 * 1. User authentication and setup
 * 2. Adding content to library
 * 3. Updating reading status (READING, PAUSED, COMPLETED, etc.)
 * 4. Filtering library by status
 * 5. Removing items from library
 * 6. Verifying cascade deletes work properly
 *
 * Tests against actual test database and covers both success and error paths.
 */

import { describe, it, expect, beforeEach, afterAll } from 'vitest';

import {
  createTestUser,
  createTestContent,
  createTestLibraryItem,
  createTestUserContentStatus,
  createTestAuthor,
  parseJsonResponse,
  createJsonRequest,
} from '../../helpers/integrationHelpers';
import { testDb, cleanupDatabase, disconnectTestDb } from '../../setup/testDb';

import { GET as getLibrary } from '~/routes/api/library';
import { POST as addToLibrary } from '~/routes/api/my/library/items';
import { PATCH as updateStatus, DELETE as removeFromLibrary } from '~/routes/api/my/library/items/[contentId]';

describe('E2E: Library Management Flow', () => {
  beforeEach(async() => {
    await cleanupDatabase();
  });

  afterAll(async() => {
    await disconnectTestDb();
  });

  // ============================================================================
  // Complete Success Flow
  // ============================================================================

  describe('Complete Library Management Flow', () => {
    // eslint-disable-next-line max-statements -- E2E test requires many steps
    it('should handle full library lifecycle: add, update status, filter, remove', async() => {
      // Step 1: Create user and login
      const user = await createTestUser({ email: 'reader@example.com', name: 'Test Reader' });

      // Step 2: Create content
      const author = await createTestAuthor('Jane Doe');
      const content1 = await createTestContent({
        title: 'The Great Novel',
        type: 'BOOK',
        authorId: author.id,
        pages: 350,
        description: 'A fantastic read',
      });
      const content2 = await createTestContent({
        title: 'Tech Article',
        type: 'ARTICLE',
        description: 'Learn about technology',
      });
      const content3 = await createTestContent({
        title: 'Research Paper',
        type: 'PAPER',
        description: 'Academic research',
      });

      // Step 3: Add content to library
      const addRequest1 = createJsonRequest(
        'http://localhost:3000/api/my/library/items',
        'POST',
        { contentId: content1.id }
      );
      const addEvent1 = {
        request: addRequest1,
        locals: { user },
      };
      const addResponse1 = await addToLibrary(addEvent1 as never);
      expect(addResponse1.status).toBe(201);

      const addRequest2 = createJsonRequest(
        'http://localhost:3000/api/my/library/items',
        'POST',
        { contentId: content2.id }
      );
      const addEvent2 = {
        request: addRequest2,
        locals: { user },
      };
      const addResponse2 = await addToLibrary(addEvent2 as never);
      expect(addResponse2.status).toBe(201);

      const addRequest3 = createJsonRequest(
        'http://localhost:3000/api/my/library/items',
        'POST',
        { contentId: content3.id }
      );
      const addEvent3 = {
        request: addRequest3,
        locals: { user },
      };
      const addResponse3 = await addToLibrary(addEvent3 as never);
      expect(addResponse3.status).toBe(201);

      // Verify all items are in library
      const getRequest1 = new Request('http://localhost:3000/api/library');
      const getEvent1 = {
        request: getRequest1,
        locals: { user },
      };
      const getResponse1 = await getLibrary(getEvent1 as never);
      expect(getResponse1.status).toBe(200);
      const libraryData1 = await parseJsonResponse<{ items: unknown[]; pagination: { total: number } }>(
        getResponse1
      );
      expect(libraryData1.items).toHaveLength(3);
      expect(libraryData1.pagination.total).toBe(3);

      // Step 4: Update reading status to READING
      const updateRequest1 = createJsonRequest(
        `http://localhost:3000/api/my/library/items/${content1.id}`,
        'PATCH',
        { status: 'READING' }
      );
      const updateEvent1 = {
        request: updateRequest1,
        params: { contentId: content1.id },
        locals: { user },
      };
      const updateResponse1 = await updateStatus(updateEvent1 as never);
      expect(updateResponse1.status).toBe(200);
      const updateData1 = await parseJsonResponse<{ success: boolean; readingStatus: string }>(updateResponse1);
      expect(updateData1.success).toBe(true);
      expect(updateData1.readingStatus).toBe('READING');

      // Update second item to COMPLETED
      const updateRequest2 = createJsonRequest(
        `http://localhost:3000/api/my/library/items/${content2.id}`,
        'PATCH',
        { status: 'COMPLETED' }
      );
      const updateEvent2 = {
        request: updateRequest2,
        params: { contentId: content2.id },
        locals: { user },
      };
      const updateResponse2 = await updateStatus(updateEvent2 as never);
      expect(updateResponse2.status).toBe(200);

      // Update third item to PAUSED
      const updateRequest3 = createJsonRequest(
        `http://localhost:3000/api/my/library/items/${content3.id}`,
        'PATCH',
        { status: 'PAUSED' }
      );
      const updateEvent3 = {
        request: updateRequest3,
        params: { contentId: content3.id },
        locals: { user },
      };
      const updateResponse3 = await updateStatus(updateEvent3 as never);
      expect(updateResponse3.status).toBe(200);

      // Step 5: Filter by READING status
      const filterReadingRequest = new Request('http://localhost:3000/api/library?status=READING');
      const filterReadingEvent = {
        request: filterReadingRequest,
        locals: { user },
      };
      const filterReadingResponse = await getLibrary(filterReadingEvent as never);
      expect(filterReadingResponse.status).toBe(200);
      const filterReadingData = await parseJsonResponse<{
        items: Array<{ content: { title: string } }>;
      }>(filterReadingResponse);
      expect(filterReadingData.items).toHaveLength(1);
      expect(filterReadingData.items[0]!.content.title).toBe('The Great Novel');

      // Filter by COMPLETED status
      const filterCompletedRequest = new Request('http://localhost:3000/api/library?status=COMPLETED');
      const filterCompletedEvent = {
        request: filterCompletedRequest,
        locals: { user },
      };
      const filterCompletedResponse = await getLibrary(filterCompletedEvent as never);
      expect(filterCompletedResponse.status).toBe(200);
      const filterCompletedData = await parseJsonResponse<{
        items: Array<{ content: { title: string } }>;
      }>(filterCompletedResponse);
      expect(filterCompletedData.items).toHaveLength(1);
      expect(filterCompletedData.items[0]!.content.title).toBe('Tech Article');

      // Filter by PAUSED status
      const filterPausedRequest = new Request('http://localhost:3000/api/library?status=PAUSED');
      const filterPausedEvent = {
        request: filterPausedRequest,
        locals: { user },
      };
      const filterPausedResponse = await getLibrary(filterPausedEvent as never);
      expect(filterPausedResponse.status).toBe(200);
      const filterPausedData = await parseJsonResponse<{
        items: Array<{ content: { title: string } }>;
      }>(filterPausedResponse);
      expect(filterPausedData.items).toHaveLength(1);
      expect(filterPausedData.items[0]!.content.title).toBe('Research Paper');

      // Step 6: Delete item from library
      const deleteRequest = new Request(`http://localhost:3000/api/my/library/items/${content1.id}`, {
        method: 'DELETE',
      });
      const deleteEvent = {
        request: deleteRequest,
        params: { contentId: content1.id },
        locals: { user },
      };
      const deleteResponse = await removeFromLibrary(deleteEvent as never);
      expect(deleteResponse.status).toBe(200);
      const deleteData = await parseJsonResponse<{ success: boolean }>(deleteResponse);
      expect(deleteData.success).toBe(true);

      // Step 7: Verify item removed from library
      const getRequest2 = new Request('http://localhost:3000/api/library');
      const getEvent2 = {
        request: getRequest2,
        locals: { user },
      };
      const getResponse2 = await getLibrary(getEvent2 as never);
      expect(getResponse2.status).toBe(200);
      const libraryData2 = await parseJsonResponse<{
        items: Array<{ content: { title: string } }>;
        pagination: { total: number };
      }>(getResponse2);
      expect(libraryData2.items).toHaveLength(2);
      expect(libraryData2.pagination.total).toBe(2);

      const titles = libraryData2.items.map((item) => item.content.title);
      expect(titles).not.toContain('The Great Novel');
      expect(titles).toContain('Tech Article');
      expect(titles).toContain('Research Paper');

      // Verify database state directly
      const dbLibraryItems = await testDb.libraryItem.findMany({
        where: { userId: user.id },
      });
      expect(dbLibraryItems).toHaveLength(2);

      // Verify content still exists (not cascade deleted)
      const stillExistingContent = await testDb.content.findUnique({
        where: { id: content1.id },
      });
      expect(stillExistingContent).toBeDefined();
      expect(stillExistingContent!.title).toBe('The Great Novel');
    });
  });

  // ============================================================================
  // Reading Status Tests
  // ============================================================================

  describe('Reading Status Management', () => {
    it('should handle all reading status transitions', async() => {
      const user = await createTestUser();
      const content = await createTestContent({ title: 'Status Test Book' });
      await createTestLibraryItem(user.id, content.id);

      const statuses = ['READING', 'PAUSED', 'PARTIALLY_READ', 'COMPLETED', 'NONE'];

      for (const status of statuses) {
        const updateRequest = createJsonRequest(
          `http://localhost:3000/api/my/library/items/${content.id}`,
          'PATCH',
          { status }
        );
        const updateEvent = {
          request: updateRequest,
          params: { contentId: content.id },
          locals: { user },
        };
        const response = await updateStatus(updateEvent as never);
        expect(response.status).toBe(200);

        const data = await parseJsonResponse<{ success: boolean; readingStatus: string }>(response);
        expect(data.success).toBe(true);
        expect(data.readingStatus).toBe(status);

        // Verify in database
        const statusInDb = await testDb.userContentStatus.findUnique({
          where: {
            userId_contentId: {
              userId: user.id,
              contentId: content.id,
            },
          },
        });
        expect(statusInDb).toBeDefined();
        expect(statusInDb!.status).toBe(status);
      }
    });

    it('should create status if it does not exist', async() => {
      const user = await createTestUser();
      const content = await createTestContent({ title: 'New Status Book' });
      await createTestLibraryItem(user.id, content.id);

      // Verify no status exists
      const statusBefore = await testDb.userContentStatus.findUnique({
        where: {
          userId_contentId: {
            userId: user.id,
            contentId: content.id,
          },
        },
      });
      expect(statusBefore).toBeNull();

      // Update status
      const updateRequest = createJsonRequest(
        `http://localhost:3000/api/my/library/items/${content.id}`,
        'PATCH',
        { status: 'READING' }
      );
      const updateEvent = {
        request: updateRequest,
        params: { contentId: content.id },
        locals: { user },
      };
      const response = await updateStatus(updateEvent as never);
      expect(response.status).toBe(200);

      // Verify status created
      const statusAfter = await testDb.userContentStatus.findUnique({
        where: {
          userId_contentId: {
            userId: user.id,
            contentId: content.id,
          },
        },
      });
      expect(statusAfter).toBeDefined();
      expect(statusAfter!.status).toBe('READING');
    });

    it('should update existing status', async() => {
      const user = await createTestUser();
      const content = await createTestContent({ title: 'Update Status Book' });
      await createTestLibraryItem(user.id, content.id);
      await createTestUserContentStatus(user.id, content.id, 'READING');

      // Update to COMPLETED
      const updateRequest = createJsonRequest(
        `http://localhost:3000/api/my/library/items/${content.id}`,
        'PATCH',
        { status: 'COMPLETED' }
      );
      const updateEvent = {
        request: updateRequest,
        params: { contentId: content.id },
        locals: { user },
      };
      const response = await updateStatus(updateEvent as never);
      expect(response.status).toBe(200);

      // Verify status updated (not created new)
      const statusCount = await testDb.userContentStatus.count({
        where: {
          userId: user.id,
          contentId: content.id,
        },
      });
      expect(statusCount).toBe(1);

      const status = await testDb.userContentStatus.findUnique({
        where: {
          userId_contentId: {
            userId: user.id,
            contentId: content.id,
          },
        },
      });
      expect(status!.status).toBe('COMPLETED');
    });
  });

  // ============================================================================
  // Filtering and Pagination Tests
  // ============================================================================

  describe('Library Filtering', () => {
    it('should filter by multiple statuses correctly', async() => {
      const user = await createTestUser();

      for (let i = 0; i < 5; i++) {
        const content = await createTestContent({ title: `Book ${i}` });
        await createTestLibraryItem(user.id, content.id);
        await createTestUserContentStatus(user.id, content.id, 'READING');
      }

      for (let i = 5; i < 8; i++) {
        const content = await createTestContent({ title: `Book ${i}` });
        await createTestLibraryItem(user.id, content.id);
        await createTestUserContentStatus(user.id, content.id, 'COMPLETED');
      }

      for (let i = 8; i < 10; i++) {
        const content = await createTestContent({ title: `Book ${i}` });
        await createTestLibraryItem(user.id, content.id);
        await createTestUserContentStatus(user.id, content.id, 'PAUSED');
      }

      // Filter READING
      const readingRequest = new Request('http://localhost:3000/api/library?status=READING');
      const readingResponse = await getLibrary({
        request: readingRequest,
        locals: { user },
      } as never);
      const readingData = await parseJsonResponse<{ items: unknown[] }>(readingResponse);
      expect(readingData.items).toHaveLength(5);

      // Filter COMPLETED
      const completedRequest = new Request('http://localhost:3000/api/library?status=COMPLETED');
      const completedResponse = await getLibrary({
        request: completedRequest,
        locals: { user },
      } as never);
      const completedData = await parseJsonResponse<{ items: unknown[] }>(completedResponse);
      expect(completedData.items).toHaveLength(3);

      // Filter PAUSED
      const pausedRequest = new Request('http://localhost:3000/api/library?status=PAUSED');
      const pausedResponse = await getLibrary({
        request: pausedRequest,
        locals: { user },
      } as never);
      const pausedData = await parseJsonResponse<{ items: unknown[] }>(pausedResponse);
      expect(pausedData.items).toHaveLength(2);

      // No filter - all items
      const allRequest = new Request('http://localhost:3000/api/library');
      const allResponse = await getLibrary({
        request: allRequest,
        locals: { user },
      } as never);
      const allData = await parseJsonResponse<{ items: unknown[] }>(allResponse);
      expect(allData.items).toHaveLength(10);
    });

    it('should paginate filtered results correctly', async() => {
      const user = await createTestUser();

      for (let i = 0; i < 25; i++) {
        const content = await createTestContent({ title: `Book ${i}` });
        await createTestLibraryItem(user.id, content.id);
        await createTestUserContentStatus(user.id, content.id, 'READING');
        await new Promise((resolve) => setTimeout(resolve, 5));
      }

      // Page 1
      const page1Request = new Request('http://localhost:3000/api/library?status=READING&page=1&limit=10');
      const page1Response = await getLibrary({
        request: page1Request,
        locals: { user },
      } as never);
      const page1Data = await parseJsonResponse<{
        items: unknown[];
        pagination: { page: number; limit: number; total: number; hasNextPage: boolean };
      }>(page1Response);
      expect(page1Data.items).toHaveLength(10);
      expect(page1Data.pagination.page).toBe(1);
      expect(page1Data.pagination.total).toBe(25);
      expect(page1Data.pagination.hasNextPage).toBe(true);

      // Page 2
      const page2Request = new Request('http://localhost:3000/api/library?status=READING&page=2&limit=10');
      const page2Response = await getLibrary({
        request: page2Request,
        locals: { user },
      } as never);
      const page2Data = await parseJsonResponse<{
        items: unknown[];
        pagination: { page: number; hasNextPage: boolean; hasPreviousPage: boolean };
      }>(page2Response);
      expect(page2Data.items).toHaveLength(10);
      expect(page2Data.pagination.page).toBe(2);
      expect(page2Data.pagination.hasNextPage).toBe(true);
      expect(page2Data.pagination.hasPreviousPage).toBe(true);

      // Page 3 (last page)
      const page3Request = new Request('http://localhost:3000/api/library?status=READING&page=3&limit=10');
      const page3Response = await getLibrary({
        request: page3Request,
        locals: { user },
      } as never);
      const page3Data = await parseJsonResponse<{
        items: unknown[];
        pagination: { hasNextPage: boolean };
      }>(page3Response);
      expect(page3Data.items).toHaveLength(5);
      expect(page3Data.pagination.hasNextPage).toBe(false);
    });
  });

  // ============================================================================
  // Cascade Delete Tests
  // ============================================================================

  describe('Cascade Deletes', () => {
    it('should delete library item but not content when removing from library', async() => {
      const user = await createTestUser();
      const content = await createTestContent({ title: 'Test Book' });
      await createTestLibraryItem(user.id, content.id);

      // Delete from library
      const deleteRequest = new Request(`http://localhost:3000/api/my/library/items/${content.id}`, {
        method: 'DELETE',
      });
      const deleteResponse = await removeFromLibrary({
        request: deleteRequest,
        params: { contentId: content.id },
        locals: { user },
      } as never);
      expect(deleteResponse.status).toBe(200);

      // Verify library item deleted
      const libraryItem = await testDb.libraryItem.findFirst({
        where: { userId: user.id, contentId: content.id },
      });
      expect(libraryItem).toBeNull();

      // Verify content still exists
      const stillExistingContent = await testDb.content.findUnique({
        where: { id: content.id },
      });
      expect(stillExistingContent).toBeDefined();
      expect(stillExistingContent!.title).toBe('Test Book');
    });

    it('should cascade delete library items when content is deleted', async() => {
      const user = await createTestUser();
      const content = await createTestContent({ title: 'Test Book' });
      const libraryItem = await createTestLibraryItem(user.id, content.id);

      // Delete content
      await testDb.content.delete({
        where: { id: content.id },
      });

      // Verify library item cascade deleted
      const deletedLibraryItem = await testDb.libraryItem.findUnique({
        where: { id: libraryItem.id },
      });
      expect(deletedLibraryItem).toBeNull();
    });

    it('should cascade delete library items when user is deleted', async() => {
      const user = await createTestUser();
      const content = await createTestContent({ title: 'Test Book' });
      const libraryItem = await createTestLibraryItem(user.id, content.id);

      // Delete user
      await testDb.user.delete({
        where: { id: user.id },
      });

      // Verify library item cascade deleted
      const deletedLibraryItem = await testDb.libraryItem.findUnique({
        where: { id: libraryItem.id },
      });
      expect(deletedLibraryItem).toBeNull();

      // Verify content still exists
      const stillExistingContent = await testDb.content.findUnique({
        where: { id: content.id },
      });
      expect(stillExistingContent).toBeDefined();
    });

    it('should cascade delete user content status when content is deleted', async() => {
      const user = await createTestUser();
      const content = await createTestContent({ title: 'Test Book' });
      await createTestLibraryItem(user.id, content.id);
      const status = await createTestUserContentStatus(user.id, content.id, 'READING');

      // Delete content
      await testDb.content.delete({
        where: { id: content.id },
      });

      // Verify status cascade deleted
      const deletedStatus = await testDb.userContentStatus.findUnique({
        where: { id: status.id },
      });
      expect(deletedStatus).toBeNull();
    });
  });

  // ============================================================================
  // Error Handling Tests
  // ============================================================================

  describe('Error Handling', () => {
    it('should return 401 when user is not authenticated', async() => {
      const request = new Request('http://localhost:3000/api/library');
      const response = await getLibrary({
        request,
        locals: {},
      } as never);

      expect(response.status).toBe(401);
      const data = await parseJsonResponse<{ error: string }>(response);
      expect(data.error).toBe('Unauthorized');
    });

    it('should return validation error when trying to update status with invalid contentId', async() => {
      const user = await createTestUser();
      const invalidId = 'invalid-id-format';

      const updateRequest = createJsonRequest(
        `http://localhost:3000/api/my/library/items/${invalidId}`,
        'PATCH',
        { status: 'READING' }
      );
      const response = await updateStatus({
        request: updateRequest,
        params: { contentId: invalidId },
        locals: { user },
      } as never);

      // Validation should fail for invalid ID format
      expect(response.status).toBe(400);
      const data = await parseJsonResponse<{ error: string }>(response);
      expect(data.error).toBeDefined();
    });

    it('should return 404 when trying to delete non-existent library item', async() => {
      const user = await createTestUser();
      const content = await createTestContent({ title: 'Not In Library' });

      const deleteRequest = new Request(`http://localhost:3000/api/my/library/items/${content.id}`, {
        method: 'DELETE',
      });
      const response = await removeFromLibrary({
        request: deleteRequest,
        params: { contentId: content.id },
        locals: { user },
      } as never);

      expect(response.status).toBe(404);
      const data = await parseJsonResponse<{ error: string }>(response);
      expect(data.error).toBe('Item not found in library');
    });

    it('should return validation error when trying to add with invalid contentId format', async() => {
      const user = await createTestUser();
      const invalidId = '';

      const addRequest = createJsonRequest(
        'http://localhost:3000/api/my/library/items',
        'POST',
        { contentId: invalidId }
      );
      const response = await addToLibrary({
        request: addRequest,
        locals: { user },
      } as never);

      expect(response.status).toBe(400);
      const data = await parseJsonResponse<{ error: string }>(response);
      expect(data.error).toBeDefined();
      expect(data.error.length).toBeGreaterThan(0);
    });

    it('should return 404 when trying to add non-existent content to library', async() => {
      const user = await createTestUser();
      // Use a properly formatted CUID that doesn't exist
      const nonExistentId = 'cltest123456789012345';

      const addRequest = createJsonRequest(
        'http://localhost:3000/api/my/library/items',
        'POST',
        { contentId: nonExistentId }
      );
      const response = await addToLibrary({
        request: addRequest,
        locals: { user },
      } as never);

      expect(response.status).toBe(404);
      const data = await parseJsonResponse<{ error: string }>(response);
      expect(data.error).toBe('Content not found');
    });

    it('should handle adding duplicate content to library gracefully', async() => {
      const user = await createTestUser();
      const content = await createTestContent({ title: 'Duplicate Test' });
      await createTestLibraryItem(user.id, content.id);

      // Try to add again
      const addRequest = createJsonRequest(
        'http://localhost:3000/api/my/library/items',
        'POST',
        { contentId: content.id }
      );
      const response = await addToLibrary({
        request: addRequest,
        locals: { user },
      } as never);

      expect(response.status).toBe(200);

      // Verify only one library item exists
      const libraryItems = await testDb.libraryItem.findMany({
        where: { userId: user.id, contentId: content.id },
      });
      expect(libraryItems).toHaveLength(1);
    });

    it('should not allow user to delete another users library item', async() => {
      const user1 = await createTestUser({ email: 'user1@example.com' });
      const user2 = await createTestUser({ email: 'user2@example.com' });
      const content = await createTestContent({ title: 'User 1 Book' });
      await createTestLibraryItem(user1.id, content.id);

      // User 2 tries to delete User 1's library item
      const deleteRequest = new Request(`http://localhost:3000/api/my/library/items/${content.id}`, {
        method: 'DELETE',
      });
      const response = await removeFromLibrary({
        request: deleteRequest,
        params: { contentId: content.id },
        locals: { user: user2 },
      } as never);

      expect(response.status).toBe(404);

      // Verify User 1's item still exists
      const libraryItem = await testDb.libraryItem.findFirst({
        where: { userId: user1.id, contentId: content.id },
      });
      expect(libraryItem).toBeDefined();
    });

    it('should not allow user to update another users content status', async() => {
      const user1 = await createTestUser({ email: 'user1@example.com' });
      const user2 = await createTestUser({ email: 'user2@example.com' });
      const content = await createTestContent({ title: 'User 1 Book' });
      await createTestLibraryItem(user1.id, content.id);
      await createTestUserContentStatus(user1.id, content.id, 'READING');

      // User 2 tries to update User 1's status
      const updateRequest = createJsonRequest(
        `http://localhost:3000/api/my/library/items/${content.id}`,
        'PATCH',
        { status: 'COMPLETED' }
      );
      const response = await updateStatus({
        request: updateRequest,
        params: { contentId: content.id },
        locals: { user: user2 },
      } as never);

      expect(response.status).toBe(200);

      // Verify User 1's status unchanged
      const status = await testDb.userContentStatus.findUnique({
        where: {
          userId_contentId: {
            userId: user1.id,
            contentId: content.id,
          },
        },
      });
      expect(status!.status).toBe('READING');

      // Verify User 2 created their own status
      const user2Status = await testDb.userContentStatus.findUnique({
        where: {
          userId_contentId: {
            userId: user2.id,
            contentId: content.id,
          },
        },
      });
      expect(user2Status).toBeDefined();
      expect(user2Status!.status).toBe('COMPLETED');
    });
  });

  // ============================================================================
  // Data Integrity Tests
  // ============================================================================

  describe('Data Integrity', () => {
    it('should maintain consistent library item count', async() => {
      const user = await createTestUser();
      const content1 = await createTestContent({ title: 'Book 1' });
      const content2 = await createTestContent({ title: 'Book 2' });

      // Add items
      await createTestLibraryItem(user.id, content1.id);
      await createTestLibraryItem(user.id, content2.id);

      let count = await testDb.libraryItem.count({ where: { userId: user.id } });
      expect(count).toBe(2);

      // Delete one
      await testDb.libraryItem.deleteMany({
        where: { userId: user.id, contentId: content1.id },
      });

      count = await testDb.libraryItem.count({ where: { userId: user.id } });
      expect(count).toBe(1);
    });

    it('should enforce unique constraint on userId and contentId', async() => {
      const user = await createTestUser();
      const content = await createTestContent({ title: 'Unique Test' });

      await createTestLibraryItem(user.id, content.id);

      await expect(async() => {
        await testDb.libraryItem.create({
          data: {
            userId: user.id,
            contentId: content.id,
          },
        });
      }).rejects.toThrow();
    });

    it('should enforce unique constraint on user content status', async() => {
      const user = await createTestUser();
      const content = await createTestContent({ title: 'Status Unique Test' });

      await createTestUserContentStatus(user.id, content.id, 'READING');

      await expect(async() => {
        await testDb.userContentStatus.create({
          data: {
            userId: user.id,
            contentId: content.id,
            status: 'COMPLETED',
          },
        });
      }).rejects.toThrow();
    });

    it('should properly update timestamps on library item changes', async() => {
      const user = await createTestUser();
      const content = await createTestContent({ title: 'Timestamp Test' });
      const libraryItem = await createTestLibraryItem(user.id, content.id);

      const originalUpdatedAt = libraryItem.updatedAt;

      // Wait a bit to ensure timestamp difference
      await new Promise((resolve) => setTimeout(resolve, 100));

      // Verify library item still exists before update
      const existingItem = await testDb.libraryItem.findUnique({
        where: { id: libraryItem.id },
      });
      expect(existingItem).toBeDefined();

      // Update via Prisma (simulating an update operation)
      const updated = await testDb.libraryItem.update({
        where: { id: libraryItem.id },
        data: {
          updatedAt: new Date(),
        },
      });

      expect(updated.updatedAt.getTime()).toBeGreaterThan(originalUpdatedAt.getTime());
      expect(updated.userId).toBe(user.id);
      expect(updated.contentId).toBe(content.id);
    });
  });
});
