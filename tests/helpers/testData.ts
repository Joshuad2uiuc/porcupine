import type { ContentType, UserRole, ReadingStatus, ActionType } from '@prisma/client';

import { testDb } from '../setup/testDb';

import { hashPassword } from '~/lib/auth';

/**
 * Test Data Factories
 *
 * Provides factory functions to create test data with sensible defaults.
 * Each factory returns the created database record.
 *
 * Usage:
 * ```typescript
 * import { createTestUser, createTestContent } from '~/tests/helpers/testData';
 *
 * const user = await createTestUser({ email: 'custom@example.com' });
 * const content = await createTestContent({ title: 'My Article' });
 * ```
 */

// Counter for unique test data
let testCounter = 0;

/**
 * Reset the test counter
 * Useful for ensuring predictable test data in each test
 */
export function resetTestCounter(): void {
  testCounter = 0;
}

/**
 * Get next unique test number
 */
function nextTestNumber(): number {
  return ++testCounter;
}

/**
 * User factory data
 */
export interface TestUserData {
  email?: string;
  name?: string;
  handle?: string;
  password?: string;
  role?: UserRole;
}

/**
 * Create a test user with sensible defaults
 *
 * @param data - Optional user data to override defaults
 * @returns Created user record
 *
 * @example
 * const user = await createTestUser();
 * const admin = await createTestUser({ role: 'ADMIN' });
 * const customUser = await createTestUser({
 *   email: 'john@example.com',
 *   name: 'John Doe'
 * });
 */
export async function createTestUser(data: TestUserData = {}) {
  const num = nextTestNumber();
  const defaultPassword = 'Test1234!';

  const email = data.email ?? `testuser${num}@example.com`;
  const name = data.name ?? `Test User ${num}`;
  const handle = data.handle ?? `testuser${num}`;
  const password = data.password ?? defaultPassword;
  const role = data.role ?? 'USER';

  const passwordHash = await hashPassword(password);

  const user = await testDb.user.create({
    data: {
      email,
      name,
      handle,
      passwordHash,
      role
    }
  });

  // Create queue for test user
  await testDb.queue.create({
    data: {
      userId: user.id
    }
  });

  return user;
}

/**
 * Create multiple test users
 *
 * @param count - Number of users to create
 * @param data - Optional data to apply to all users
 * @returns Array of created user records
 *
 * @example
 * const users = await createTestUsers(5);
 * const admins = await createTestUsers(3, { role: 'ADMIN' });
 */
export async function createTestUsers(count: number, data: TestUserData = {}) {
  const promises = Array.from({ length: count }, () => createTestUser(data));
  return Promise.all(promises);
}

/**
 * Session factory data
 */
export interface TestSessionData {
  userId?: string;
  expiresAt?: Date;
}

/**
 * Create a test session for a user
 *
 * @param data - Session data (userId required or will create new user)
 * @returns Created session record with session token
 *
 * @example
 * const user = await createTestUser();
 * const session = await createTestSession({ userId: user.id });
 * // Use session.id as the session token
 */
export async function createTestSession(data: TestSessionData = {}) {
  let userId = data.userId;

  // Create user if not provided
  if (!userId) {
    const user = await createTestUser();
    userId = user.id;
  }

  // Default to 7 days from now
  const expiresAt = data.expiresAt ?? new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

  return testDb.session.create({
    data: {
      userId,
      expiresAt
    },
    include: {
      user: true
    }
  });
}

/**
 * Content factory data
 */
export interface TestContentData {
  title?: string;
  description?: string;
  type?: ContentType;
  url?: string;
  coverImage?: string;
  readingTime?: number;
  pages?: number;
  publishedDate?: Date;
  authorName?: string;
  domainName?: string;
  firstCatalogedBy?: string;
}

/**
 * Create test content with sensible defaults
 *
 * @param data - Optional content data to override defaults
 * @returns Created content record
 *
 * @example
 * const article = await createTestContent({ type: 'ARTICLE' });
 * const book = await createTestContent({
 *   title: 'Test Book',
 *   type: 'BOOK',
 *   pages: 300
 * });
 */
export async function createTestContent(data: TestContentData = {}) {
  const num = nextTestNumber();

  const title = data.title ?? `Test Content ${num}`;
  const description = data.description ?? `Description for test content ${num}`;
  const type = data.type ?? 'ARTICLE';
  const url = data.url ?? `https://example.com/content/${num}`;

  // Create author if provided
  let authorId: string | undefined;
  if (data.authorName) {
    const author = await testDb.author.findUnique({
      where: { name: data.authorName }
    }) ?? await testDb.author.create({
      data: { name: data.authorName }
    });
    authorId = author.id;
  }

  // Create domain if provided
  let domainId: string | undefined;
  if (data.domainName) {
    const domain = await testDb.domain.findUnique({
      where: { name: data.domainName }
    }) ?? await testDb.domain.create({
      data: { name: data.domainName }
    });
    domainId = domain.id;
  }

  return testDb.content.create({
    data: {
      title,
      description,
      type,
      url,
      coverImage: data.coverImage,
      readingTime: data.readingTime,
      pages: data.pages,
      publishedDate: data.publishedDate,
      authorId,
      domainId,
      firstCatalogedBy: data.firstCatalogedBy
    }
  });
}

/**
 * Create multiple test content items
 *
 * @param count - Number of content items to create
 * @param data - Optional data to apply to all content
 * @returns Array of created content records
 *
 * @example
 * const articles = await createTestContents(10, { type: 'ARTICLE' });
 */
export async function createTestContents(count: number, data: TestContentData = {}) {
  const promises = Array.from({ length: count }, () => createTestContent(data));
  return Promise.all(promises);
}

/**
 * Library item factory data
 */
export interface TestLibraryItemData {
  userId?: string;
  contentId?: string;
  contentData?: TestContentData;
}

/**
 * Create a test library item
 * Creates user and content if not provided
 *
 * @param data - Library item data
 * @returns Created library item with related records
 *
 * @example
 * const item = await createTestLibraryItem();
 * const customItem = await createTestLibraryItem({
 *   userId: user.id,
 *   contentData: { type: 'BOOK', title: 'My Book' }
 * });
 */
export async function createTestLibraryItem(data: TestLibraryItemData = {}) {
  let userId = data.userId;
  let contentId = data.contentId;

  // Create user if not provided
  if (!userId) {
    const user = await createTestUser();
    userId = user.id;
  }

  // Create content if not provided
  if (!contentId) {
    const content = await createTestContent(data.contentData);
    contentId = content.id;
  }

  return testDb.libraryItem.create({
    data: {
      userId,
      contentId
    },
    include: {
      user: true,
      content: true
    }
  });
}

/**
 * Queue factory data
 */
export interface TestQueueData {
  userId?: string;
}

/**
 * Create a test queue
 * NOTE: This function is now deprecated since each user automatically gets one queue.
 * It's kept for backward compatibility with existing tests that might reference it.
 *
 * @param data - Queue data
 * @returns Created queue record
 *
 * @example
 * const queue = await createTestQueue();
 */
export async function createTestQueue(data: TestQueueData = {}) {
  let userId = data.userId;

  if (!userId) {
    const user = await createTestUser();
    userId = user.id;
  }

  return testDb.queue.create({
    data: {
      userId
    }
  });
}

/**
 * Queue item factory data
 */
export interface TestQueueItemData {
  queueId?: string;
  contentId?: string;
  position?: string;
  queueData?: TestQueueData;
  contentData?: TestContentData;
}

/**
 * Create a test queue item
 * Creates queue and content if not provided
 *
 * @param data - Queue item data
 * @returns Created queue item with related records
 *
 * @example
 * const item = await createTestQueueItem();
 */
export async function createTestQueueItem(data: TestQueueItemData = {}) {
  let queueId = data.queueId;
  let contentId = data.contentId;

  if (!queueId) {
    const queue = await createTestQueue(data.queueData);
    queueId = queue.id;
  }

  if (!contentId) {
    const content = await createTestContent(data.contentData);
    contentId = content.id;
  }

  // Generate position if not provided (use fractional indexing format)
  const position = data.position ?? `a${nextTestNumber().toString().padStart(4, '0')}`;

  return testDb.queueItem.create({
    data: {
      queueId,
      contentId,
      position
    },
    include: {
      queue: true,
      content: true
    }
  });
}

/**
 * List factory data
 */
export interface TestListData {
  userId?: string;
  name?: string;
  isPublic?: boolean;
}

/**
 * Create a test list
 * Creates user if not provided
 *
 * @param data - List data
 * @returns Created list record
 *
 * @example
 * const list = await createTestList({ name: 'My Favorites' });
 */
export async function createTestList(data: TestListData = {}) {
  let userId = data.userId;

  if (!userId) {
    const user = await createTestUser();
    userId = user.id;
  }

  const num = nextTestNumber();
  const name = data.name ?? `Test List ${num}`;

  return testDb.list.create({
    data: {
      userId,
      name,
      isPublic: data.isPublic ?? false
    }
  });
}

/**
 * List item factory data
 */
export interface TestListItemData {
  listId?: string;
  contentId?: string;
  position?: string;
  listData?: TestListData;
  contentData?: TestContentData;
}

/**
 * Create a test list item
 * Creates list and content if not provided
 *
 * @param data - List item data
 * @returns Created list item with related records
 *
 * @example
 * const item = await createTestListItem();
 */
export async function createTestListItem(data: TestListItemData = {}) {
  let listId = data.listId;
  let contentId = data.contentId;

  if (!listId) {
    const list = await createTestList(data.listData);
    listId = list.id;
  }

  if (!contentId) {
    const content = await createTestContent(data.contentData);
    contentId = content.id;
  }

  const position = data.position ?? `a${nextTestNumber().toString().padStart(4, '0')}`;

  return testDb.listItem.create({
    data: {
      listId,
      contentId,
      position
    },
    include: {
      list: true,
      content: true
    }
  });
}

/**
 * User content status factory data
 */
export interface TestUserContentStatusData {
  userId?: string;
  contentId?: string;
  status?: ReadingStatus;
  progress?: number;
  startedAt?: Date;
  completedAt?: Date;
}

/**
 * Create a test user content status
 * Creates user and content if not provided
 *
 * @param data - Status data
 * @returns Created status record
 *
 * @example
 * const status = await createTestUserContentStatus({
 *   status: 'READING',
 *   progress: 50
 * });
 */
export async function createTestUserContentStatus(data: TestUserContentStatusData = {}) {
  let userId = data.userId;
  let contentId = data.contentId;

  if (!userId) {
    const user = await createTestUser();
    userId = user.id;
  }

  if (!contentId) {
    const content = await createTestContent();
    contentId = content.id;
  }

  return testDb.userContentStatus.create({
    data: {
      userId,
      contentId,
      status: data.status ?? 'READING',
      progress: data.progress,
      startedAt: data.startedAt,
      completedAt: data.completedAt
    },
    include: {
      user: true,
      content: true
    }
  });
}

/**
 * Post factory data
 */
export interface TestPostData {
  userId?: string;
  contentId?: string;
  actionType?: ActionType;
}

/**
 * Create a test post
 * Creates user and content if not provided
 *
 * @param data - Post data
 * @returns Created post record
 *
 * @example
 * const post = await createTestPost({ actionType: 'READ' });
 */
export async function createTestPost(data: TestPostData = {}) {
  let userId = data.userId;
  let contentId = data.contentId;

  if (!userId) {
    const user = await createTestUser();
    userId = user.id;
  }

  if (!contentId) {
    const content = await createTestContent();
    contentId = content.id;
  }

  return testDb.post.create({
    data: {
      userId,
      contentId,
      actionType: data.actionType ?? 'READ'
    },
    include: {
      user: true,
      content: true
    }
  });
}

/**
 * Author factory data
 */
export interface TestAuthorData {
  name?: string;
}

/**
 * Create a test author
 *
 * @param data - Author data
 * @returns Created author record
 *
 * @example
 * const author = await createTestAuthor({ name: 'Jane Doe' });
 */
export async function createTestAuthor(data: TestAuthorData = {}) {
  const num = nextTestNumber();
  const name = data.name ?? `Test Author ${num}`;

  return testDb.author.create({
    data: { name }
  });
}

/**
 * Domain factory data
 */
export interface TestDomainData {
  name?: string;
  isBlocked?: boolean;
}

/**
 * Create a test domain
 *
 * @param data - Domain data
 * @returns Created domain record
 *
 * @example
 * const domain = await createTestDomain({ name: 'example.com' });
 */
export async function createTestDomain(data: TestDomainData = {}) {
  const num = nextTestNumber();
  const name = data.name ?? `example${num}.com`;

  return testDb.domain.create({
    data: {
      name,
      isBlocked: data.isBlocked ?? false
    }
  });
}

/**
 * Follow factory data
 */
export interface TestFollowData {
  followerId?: string;
  followingId?: string;
}

/**
 * Create a test follow relationship
 * Creates users if not provided
 *
 * @param data - Follow data
 * @returns Created follow record
 *
 * @example
 * const follow = await createTestFollow();
 * const customFollow = await createTestFollow({
 *   followerId: user1.id,
 *   followingId: user2.id
 * });
 */
export async function createTestFollow(data: TestFollowData = {}) {
  let followerId = data.followerId;
  let followingId = data.followingId;

  if (!followerId) {
    const follower = await createTestUser();
    followerId = follower.id;
  }

  if (!followingId) {
    const following = await createTestUser();
    followingId = following.id;
  }

  return testDb.follow.create({
    data: {
      followerId,
      followingId
    },
    include: {
      follower: true,
      following: true
    }
  });
}
