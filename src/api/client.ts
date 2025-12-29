// Modern Modular API Client
// Provides domain-specific services with consistent patterns

import type {
  CreateContentInput,
  UpdateUserInput,
  CreatePostInput,
  CreateListInput,
  CreateDomainInput,
  UpdateDomainInput,
} from '../shared/validation/schemas';

import { ApiError, HTTP_STATUS, ERROR_CODES } from './base';
import { AuthService } from './services/auth';
import { ContentService, PostService } from './services/content';
import { DomainService } from './services/domain';
import { LibraryService } from './services/library';
import { ListService } from './services/list';
import { QueueService } from './services/queue';
import { UserService, AdminService, SearchService, StatsService } from './services/user';

// Create service instances
const baseURL = '/api';

export const auth = new AuthService(baseURL);
export const content = new ContentService(baseURL);
export const posts = new PostService(baseURL);
export const queues = new QueueService(baseURL);
export const library = new LibraryService(baseURL);
export const lists = new ListService(baseURL);
export const domains = new DomainService(baseURL);
export const users = new UserService(baseURL);
export const admin = new AdminService(baseURL);
export const search = new SearchService(baseURL);
export const stats = new StatsService(baseURL);

// Export the modular API object
export const api = {
  auth,
  content,
  posts,
  queues,
  library,
  lists,
  domains,
  users,
  admin,
  search,
  stats,
};

// Export ApiError, HTTP status codes, and error codes for reuse
export { ApiError, HTTP_STATUS, ERROR_CODES };

// Legacy support: Export a class-based client for backward compatibility
export class ApiClient {
  // Auth methods
  async register(email: string, password: string, name: string, handle: string) {
    return auth.register(email, password, name, handle);
  }

  async login(email: string, password: string) {
    return auth.login(email, password);
  }

  async logout() {
    return auth.logout();
  }

  async getCurrentUser() {
    return auth.getCurrentUser();
  }

  async sendMagicLink(email: string) {
    return auth.sendMagicLink(email);
  }

  async sendPasswordReset(email: string) {
    return auth.sendPasswordReset(email);
  }

  async validatePasswordResetToken(token: string) {
    return auth.validatePasswordResetToken(token);
  }

  async resetPassword(token: string, password: string) {
    return auth.resetPassword(token, password);
  }

  async changePassword(currentPassword: string, newPassword: string, confirmPassword: string) {
    return auth.changePassword(currentPassword, newPassword, confirmPassword);
  }

  async getInvitationDetails(token: string) {
    return auth.getInvitationDetails(token);
  }

  async acceptInvitation(token: string, userData: { name: string; handle: string; password: string }) {
    return auth.acceptInvitation(token, userData);
  }

  async validateSession() {
    return auth.validateSession();
  }

  // Profile methods
  async getProfile(userId?: string) {
    if (userId) {
      return users.getProfile(userId);
    }
    // For own profile, fetch from /api/profile to get follower/following counts
    const response = await fetch(`${baseURL}/profile`, {
      method: 'GET',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json'
      }
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ error: 'Failed to fetch profile' }));
      return Promise.reject(new ApiError(response.status, errorData.error ?? 'Failed to fetch profile', '/profile', '', 'GET'));
    }

    return response.json();
  }

  async updateProfile(data: UpdateUserInput) {
    return users.updateProfile(data);
  }

  async getProfilePosts(userId: string) {
    return users.getPosts(userId);
  }

  // Feed methods
  async getFeed(feedType: string = 'following', cursor?: string) {
    return posts.getFeed(feedType, cursor);
  }

  // Content methods
  async getContent(contentId: string) {
    return content.get(contentId);
  }

  async createContent(contentData: CreateContentInput) {
    return content.create(contentData);
  }

  async updateContent(contentId: string, contentData: Partial<CreateContentInput>) {
    return content.update(contentId, contentData);
  }

  async deleteContent(contentId: string) {
    return content.delete(contentId);
  }

  async searchContent(query: string, type?: string, limit: number = 20, offset: number = 0) {
    return content.search(query, type, limit, offset);
  }

  async getUserLibraryStats() {
    const libraryData = await library.get();
    return libraryData.stats;
  }

  async checkUrl(url: string) {
    return content.checkUrl(url);
  }

  async extractMetadata(url: string) {
    return content.extractMetadata(url);
  }

  async catalogContent(contentData: CreateContentInput) {
    return content.catalog(contentData);
  }

  // Post methods
  async getPost(postId: string) {
    return posts.get(postId);
  }

  async createPost(postData: CreatePostInput) {
    return posts.create(postData);
  }

  async deletePost(postId: string) {
    return posts.delete(postId);
  }


  // Lists methods
  async getLists() {
    return lists.getAll();
  }

  async getList(listId: string) {
    return lists.get(listId);
  }

  async createList(data: CreateListInput) {
    return lists.create(data);
  }

  async updateList(listId: string, data: Partial<CreateListInput>) {
    return lists.update(listId, data);
  }

  async deleteList(listId: string) {
    return lists.delete(listId);
  }

  async addToList(listId: string, contentId: string) {
    return lists.addItem(listId, contentId);
  }

  async removeFromList(listId: string, contentId: string) {
    return lists.removeItem(listId, contentId);
  }

  async reorderListItem(listId: string, contentId: string, direction: 'up' | 'down') {
    return lists.reorderItem(listId, contentId, direction);
  }

  async reorderListItemByIndex(listId: string, contentId: string, fromIndex: number, toIndex: number) {
    return lists.reorderItemByIndex(listId, contentId, fromIndex, toIndex);
  }

  // Queue methods - simplified for single queue per user
  async getQueueStats() {
    return queues.getStats();
  }

  async getQueue() {
    return queues.get();
  }

  async getUserQueue() {
    return queues.getMyQueue();
  }

  async getUserQueueById(userId: string) {
    return queues.getUserQueue(userId);
  }

  async reorderQueueItem(contentId: string, direction: 'up' | 'down') {
    return queues.reorderItem(contentId, direction);
  }

  async reorderQueueItemByIndex(contentId: string, fromIndex: number, toIndex: number) {
    return queues.reorderItemByIndex(contentId, fromIndex, toIndex);
  }

  async getQueueItems() {
    return queues.getItems();
  }

  async addToQueueById(contentId: string, position?: string) {
    return queues.addItem(contentId, position);
  }

  async removeFromQueueById(contentId: string) {
    return queues.removeItem(contentId);
  }


  // Library methods
  async getLibrary() {
    return library.get();
  }

  async addToLibrary(contentId: string) {
    return library.addItem(contentId);
  }

  async removeFromLibrary(contentId: string) {
    return library.removeItem(contentId);
  }

  async updateReadingStatus(contentId: string, readingStatus: string) {
    return library.updateReadingStatus(contentId, readingStatus);
  }

  // UserContentStatus methods
  async getUserContentStatus(contentId: string) {
    return library.getContentStatus(contentId);
  }

  async updateUserContentStatus(contentId: string, status: string) {
    return library.updateContentStatus(contentId, status);
  }

  async deleteUserContentStatus(contentId: string) {
    return library.deleteContentStatus(contentId);
  }

  async getAllUserContentStatuses(status?: string, limit?: number, offset?: number) {
    return library.getAllContentStatuses(status, limit, offset);
  }

  // User-specific library methods
  async getUserLibrary(userId: string) {
    return users.getLibrary(userId);
  }

  async getUserLibraryItems(userId: string) {
    return users.getLibraryItems(userId);
  }


  // User-specific list methods
  async getUserLists(userId: string) {
    return users.getLists(userId);
  }

  async getUserListItems(userId: string, listId: string) {
    return users.getListItems(userId, listId);
  }


  // Queue convenience methods
  async getUserQueueItems() {
    return queues.getItems();
  }

  async addToQueue(contentId: string) {
    return queues.addItem(contentId);
  }

  async removeFromQueue(contentId: string) {
    return queues.removeItem(contentId);
  }

  // Get all queue items (for checking status)
  async getAllUserQueueItems() {
    return queues.getItems();
  }

  // Get all list items across all user lists (for checking status)
  async getAllUserListItems() {
    const userLists = await lists.getAll();
    const allItems: Awaited<ReturnType<typeof lists.get>>['items'] = [];
    for (const list of userLists) {
      const listData = await lists.get(list.id);
      if (listData.items) {
        allItems.push(...listData.items);
      }
    }
    return allItems;
  }

  // Follow/Unfollow methods
  async followUser(userId: string) {
    return users.follow(userId);
  }

  async unfollowUser(userId: string) {
    return users.unfollow(userId);
  }

  // User profile method
  async getUserProfile(userId: string) {
    return users.getProfile(userId);
  }

  // User posts method
  async getUserPosts(userId: string) {
    return users.getPosts(userId);
  }

  // User reading history method
  async getUserReadingHistory(userId: string, options?: {
    limit?: number;
    offset?: number;
    status?: string;
  }) {
    return users.getReadingHistory(userId, options);
  }

  // User currently reading method
  async getUserCurrentlyReading(userId: string) {
    return users.getCurrentlyReading(userId);
  }

  // Domain management methods
  async getDomains() {
    return domains.getAll();
  }

  async searchDomains(query: string, limit: number = 10) {
    return domains.search(query, limit);
  }

  async createDomain(domain: CreateDomainInput) {
    return domains.create(domain);
  }

  async updateDomain(id: string, updates: UpdateDomainInput) {
    return domains.update(id, updates);
  }

  async deleteDomain(id: string) {
    return domains.delete(id);
  }

  async updateDomainStatus(id: string, status: 'PENDING' | 'APPROVED' | 'DENIED') {
    return domains.updateStatus(id, status);
  }

  async checkDomainType(domain: string) {
    return domains.checkType(domain);
  }

  async checkDomainStatus(domain: string) {
    return domains.checkStatus(domain);
  }

  // Admin user management methods
  async getAdminUsers() {
    return admin.getUsers();
  }

  async createAdminUser(userData: { email: string; name: string; handle: string; role: string }) {
    return admin.createUser(userData);
  }

  async updateAdminUser(userId: string, userData: UpdateUserInput | { role: string }) {
    return admin.updateUser(userId, userData);
  }

  async deleteAdminUser(userId: string) {
    return admin.deleteUser(userId);
  }

  async getAdminUser(userId: string) {
    return admin.getUser(userId);
  }

  // Book import methods
  async importBooksByISBN(isbns: string[]) {
    return content.importBooksByISBN(isbns);
  }

  async importBooksFromCSV(csvContent: string) {
    return content.importBooksFromCSV(csvContent);
  }

  // Batch book import methods (async processing)
  async queueBookImportByISBN(isbns: string[]) {
    return content.queueBookImportByISBN(isbns);
  }

  async queueBookImportFromCSV(csvContent: string) {
    return content.queueBookImportFromCSV(csvContent);
  }

  async getBookImportStatus(batchId: string) {
    return content.getBookImportStatus(batchId);
  }

  // ISBN check and single book import methods (return Result-like objects for safe error handling)
  async checkIsbn(isbn: string) {
    return content.checkIsbn(isbn);
  }

  async importBook(bookData: Parameters<typeof content.importBook>[0]) {
    return content.importBook(bookData);
  }

  async addToLibraryWithList(contentId: string, listName?: string) {
    return content.addToLibraryWithList(contentId, listName);
  }

  // Statistics methods
  async getStats() {
    return stats.get();
  }

  // Import/Export methods
  async importBulkContent(fileContent: string, contentType: string) {
    return library.importBulk(fileContent, contentType);
  }

  async exportLibrary(format: 'json' | 'csv') {
    return library.export(format);
  }

  // Get suggestions for create forms
  async getCreateSuggestions() {
    return content.getSuggestions();
  }

  // Search methods
  async search(query: string, type: string = 'all', filters?: Record<string, string>) {
    return search.search(query, type, filters);
  }
}

// Create and export a singleton instance for backward compatibility
export const apiClient = new ApiClient();

// Default export: the new modular API
export default api;
