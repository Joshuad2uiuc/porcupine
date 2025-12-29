/**
 * Mock Data Helpers
 *
 * Purpose: Create minimal mock data for testing
 * Usage: Import and use in tests to create test fixtures
 *
 * Provides both simple factory functions and builder patterns for type-safe test data construction.
 */

import type { User, Queue, List, LibraryItem, ReadingStatus } from '@prisma/client';

import type { ContentData } from '../../src/shared/types/content';

// Common test constants
const TEST_DATE = '2024-01-01';
const TEST_USER_ID = 'user-123';

/**
 * Creates a minimal mock user for testing
 * @deprecated Use UserBuilder for better type safety
 */
export const createMockUser = (overrides?: Partial<User>): User => ({
  id: TEST_USER_ID,
  email: 'test@example.com',
  name: 'Test User',
  handle: 'testuser',
  passwordHash: '$2a$10$test',
  role: 'USER',
  createdAt: new Date(TEST_DATE),
  deletedAt: null,
  failedLoginAttempts: 0,
  lastFailedLoginAt: null,
  lockedUntil: null,
  ...overrides,
});

/**
 * Builder pattern for creating User test data
 * Provides type-safe, fluent API for constructing test users
 *
 * @example
 * const user = new UserBuilder()
 *   .withEmail('custom@example.com')
 *   .withRole('ADMIN')
 *   .build();
 */
export class UserBuilder {
  private readonly user: User = {
    id: TEST_USER_ID,
    email: 'test@example.com',
    name: 'Test User',
    handle: 'testuser',
    passwordHash: '$2a$10$test',
    role: 'USER',
    createdAt: new Date(TEST_DATE),
    deletedAt: null,
    failedLoginAttempts: 0,
    lastFailedLoginAt: null,
    lockedUntil: null,
  };

  withId(id: string): this {
    this.user.id = id;
    return this;
  }

  withEmail(email: string): this {
    this.user.email = email;
    return this;
  }

  withName(name: string): this {
    this.user.name = name;
    return this;
  }

  withHandle(handle: string): this {
    this.user.handle = handle;
    return this;
  }

  withRole(role: 'USER' | 'MAINTAINER' | 'ADMIN'): this {
    this.user.role = role;
    return this;
  }

  withCreatedAt(date: Date): this {
    this.user.createdAt = date;
    return this;
  }

  asDeleted(deletedAt: Date = new Date()): this {
    this.user.deletedAt = deletedAt;
    return this;
  }

  withFailedLoginAttempts(attempts: number): this {
    this.user.failedLoginAttempts = attempts;
    return this;
  }


  asLocked(lockedUntil: Date = new Date(Date.now() + (60 * 60 * 1000))): this {
    this.user.lockedUntil = lockedUntil;
    return this;
  }

  build(): User {
    return { ...this.user };
  }
}

/**
 * Creates minimal mock content data for testing
 * @deprecated Use ContentBuilder for better type safety
 */
export const createMockContent = (overrides?: Partial<ContentData>): ContentData => ({
  id: 'content-123',
  title: 'Test Article',
  type: 'article',
  url: 'https://example.com/article',
  inLibrary: false,
  hasRead: false,
  wantToRead: false,
  ...overrides,
});

/**
 * Builder pattern for creating ContentData test data
 * Provides type-safe, fluent API for constructing test content
 *
 * @example
 * const article = new ContentBuilder()
 *   .withTitle('My Article')
 *   .withType('article')
 *   .withAuthor('John Doe')
 *   .inLibrary()
 *   .build();
 */
export class ContentBuilder {
  private readonly content: ContentData = {
    id: 'content-123',
    title: 'Test Article',
    type: 'article',
    url: 'https://example.com/article',
    inLibrary: false,
    hasRead: false,
    wantToRead: false,
  };

  withId(id: string): this {
    this.content.id = id;
    return this;
  }

  withTitle(title: string): this {
    this.content.title = title;
    return this;
  }

  withType(type: 'article' | 'book' | 'paper'): this {
    this.content.type = type;
    return this;
  }

  withUrl(url: string): this {
    this.content.url = url;
    return this;
  }

  withAuthor(name: string): this {
    this.content.author = { name };
    return this;
  }

  withAuthors(authors: string[]): this {
    this.content.authors = authors;
    return this;
  }

  withDescription(description: string): this {
    this.content.description = description;
    return this;
  }

  withCoverImage(url: string): this {
    this.content.coverImage = url;
    return this;
  }

  withReadingTime(minutes: number): this {
    this.content.readingTime = minutes;
    return this;
  }

  withPages(pages: number): this {
    this.content.pages = pages;
    return this;
  }

  withPublishedDate(date: Date): this {
    this.content.publishedDate = date;
    return this;
  }

  inLibrary(): this {
    this.content.inLibrary = true;
    return this;
  }

  asRead(): this {
    this.content.hasRead = true;
    return this;
  }

  asWantToRead(): this {
    this.content.wantToRead = true;
    return this;
  }

  withReadingStatus(status: ReadingStatus | null): this {
    this.content.readingStatus = status;
    return this;
  }

  build(): ContentData {
    return { ...this.content };
  }
}

/**
 * Creates mock content with all optional fields
 */
export const createRichMockContent = (overrides?: Partial<ContentData>): ContentData => ({
  id: 'content-rich-123',
  title: 'Rich Test Article',
  author: { name: 'Test Author' },
  authors: ['Test Author', 'Co-Author'],
  type: 'article',
  description: 'A test description for the article',
  url: 'https://example.com/rich-article',
  coverImage: 'https://example.com/cover.jpg',
  readingTime: 5,
  pages: 10,
  publishedDate: new Date('2024-01-01'),
  inLibrary: false,
  hasRead: false,
  wantToRead: false,
  readingStatus: null,
  ...overrides,
});

/**
 * Creates mock book content
 */
export const createMockBook = (overrides?: Partial<ContentData>): ContentData => ({
  id: 'book-123',
  title: 'Test Book',
  authors: ['Book Author'],
  type: 'book',
  pages: 300,
  inLibrary: false,
  hasRead: false,
  wantToRead: false,
  ...overrides,
});

/**
 * Creates an array of mock content items
 */
export const createMockContentArray = (count: number): ContentData[] => {
  return Array.from({ length: count }, (_, i) =>
    createMockContent({
      id: `content-${i}`,
      title: `Test Article ${i + 1}`,
    })
  );
};

/**
 * Mock queue data
 */
export const createMockQueue = (overrides?: Partial<Queue>): Queue => ({
  id: 'queue-123',
  userId: TEST_USER_ID,
  createdAt: new Date(TEST_DATE),
  updatedAt: new Date(TEST_DATE),
  deletedAt: null,
  ...overrides,
});

/**
 * Mock list data
 */
export const createMockList = (overrides?: Partial<List>): List => ({
  id: 'list-123',
  userId: TEST_USER_ID,
  name: 'Best Books',
  isPublic: true,
  createdAt: new Date(TEST_DATE),
  updatedAt: new Date(TEST_DATE),
  deletedAt: null,
  ...overrides,
});

/**
 * Mock library item data
 */
export const createMockLibraryItem = (overrides?: Partial<LibraryItem>): LibraryItem => ({
  id: 1,
  userId: TEST_USER_ID,
  contentId: 'content-123',
  addedAt: new Date(TEST_DATE),
  updatedAt: new Date(TEST_DATE),
  ...overrides,
});
