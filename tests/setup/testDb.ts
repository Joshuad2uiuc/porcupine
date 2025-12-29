import { PrismaClient } from '@prisma/client';

/**
 * Test Database Client
 *
 * Provides a separate Prisma client instance for integration tests that:
 * - Connects to a separate test database (DATABASE_URL_TEST)
 * - Includes utilities for transaction management
 * - Provides helpers for data cleanup and seeding
 * - Ensures test isolation
 *
 * Usage:
 * ```typescript
 * import { testDb, withTransaction, cleanupDatabase } from '~/tests/setup/testDb';
 *
 * // Use in tests
 * const user = await testDb.user.create({ data: { ... } });
 *
 * // With transaction rollback for isolation
 * await withTransaction(async (tx) => {
 *   const user = await tx.user.create({ data: { ... } });
 *   // Test code here
 *   // Transaction automatically rolls back after test
 * });
 * ```
 */

// Global type for storing test database instance
const globalForTestPrisma = globalThis as unknown as { testDb: PrismaClient | undefined };

/**
 * Creates a new Prisma client configured for test database
 */
const createTestPrismaClient = (): PrismaClient => {
  // Ensure test database URL is configured
  const testDatabaseUrl = process.env.DATABASE_URL_TEST;

  if (!testDatabaseUrl) {
    throw new Error(
      'DATABASE_URL_TEST environment variable is not set. ' +
      'Please set it to your test database connection string.'
    );
  }

  return new PrismaClient({
    datasources: {
      db: {
        url: testDatabaseUrl
      }
    },
    log: process.env.VITEST_DEBUG ? ['query', 'error', 'warn'] : ['error']
  });
};

/**
 * Singleton test database client
 * Uses DATABASE_URL_TEST environment variable
 */
export const testDb: PrismaClient = globalForTestPrisma.testDb ?? createTestPrismaClient();

// Cache the test db instance in development
if (process.env.NODE_ENV !== 'production') {
  globalForTestPrisma.testDb = testDb;
}

/**
 * Cleanup all data from the test database
 * Deletes records in the correct order to respect foreign key constraints
 *
 * @example
 * beforeEach(async () => {
 *   await cleanupDatabase();
 * });
 */
export async function cleanupDatabase(): Promise<void> {
  // Use TRUNCATE with CASCADE to handle all foreign key constraints automatically
  // This is more efficient and handles complex dependency chains
  await testDb.$executeRawUnsafe(`
    TRUNCATE TABLE
      "PasswordResetToken",
      "MagicLinkToken",
      "Session",
      "Post",
      "UserContentStatus",
      "ListItem",
      "List",
      "QueueItem",
      "Queue",
      "LibraryItem",
      "Follow",
      "Content",
      "DomainAlias",
      "Domain",
      "Author",
      "User"
    RESTART IDENTITY CASCADE
  `);
}

/**
 * Cleanup specific tables from the test database
 *
 * @param tableNames - Array of table names to truncate
 *
 * @example
 * await cleanupTables(['user', 'session', 'content']);
 */
export async function cleanupTables(tableNames: string[]): Promise<void> {
  await testDb.$transaction(
    tableNames.map((table) => testDb.$executeRawUnsafe(`TRUNCATE TABLE "${table}" CASCADE`))
  );
}

/**
 * Run a test within a transaction that automatically rolls back
 * This provides complete test isolation without cleanup
 *
 * Note: Use this for read-heavy tests or when you need guaranteed cleanup.
 * For most tests, cleanupDatabase() in beforeEach is more flexible.
 *
 * @param testFn - Test function that receives a transaction client
 *
 * @example
 * test('creates user', async () => {
 *   await withTransaction(async (tx) => {
 *     const user = await tx.user.create({
 *       data: { email: 'test@example.com', ... }
 *     });
 *     expect(user).toBeDefined();
 *     // Automatically rolls back after test
 *   });
 * });
 */
export async function withTransaction<T>(
  testFn: (tx: Parameters<Parameters<PrismaClient['$transaction']>[0]>[0]) => Promise<T>
): Promise<T> {
  return testDb.$transaction(async(tx) => {
    const result = await testFn(tx);
    // Throw error to rollback transaction
    throw new RollbackError(result);
  }).catch((error) => {
    if (error instanceof RollbackError) {
      return error.result as T;
    }
    throw error;
  });
}

/**
 * Custom error class for transaction rollback
 * Used internally by withTransaction
 */
class RollbackError extends Error {
  constructor(public result: unknown) {
    super('Transaction rollback');
    this.name = 'RollbackError';
  }
}

/**
 * Seed the database with minimal required data
 * Currently a no-op, but can be extended with default data needs
 *
 * @example
 * beforeAll(async () => {
 *   await seedDatabase();
 * });
 */
export async function seedDatabase(): Promise<void> {
  // Add any default seed data here if needed
  // For example: default domains, system users, etc.
}

/**
 * Reset the database to a clean state and run migrations
 * Useful for test suite setup
 *
 * @example
 * beforeAll(async () => {
 *   await resetDatabase();
 * });
 */
export async function resetDatabase(): Promise<void> {
  await cleanupDatabase();
  await seedDatabase();
}

/**
 * Disconnect from the test database
 * Should be called after all tests complete
 *
 * @example
 * afterAll(async () => {
 *   await disconnectTestDb();
 * });
 */
export async function disconnectTestDb(): Promise<void> {
  await testDb.$disconnect();
}

/**
 * Execute raw SQL in the test database
 * Useful for complex cleanup or setup scenarios
 *
 * @param sql - Raw SQL query to execute
 * @param values - Optional parameter values for prepared statements
 *
 * @example
 * await executeRawSql('DELETE FROM "user" WHERE email LIKE $1', ['test%']);
 */
export async function executeRawSql(sql: string, values?: unknown[]): Promise<void> {
  if (values) {
    await testDb.$executeRawUnsafe(sql, ...values);
  } else {
    await testDb.$executeRawUnsafe(sql);
  }
}

/**
 * Count records in a table
 * Useful for verifying cleanup or test results
 *
 * @param tableName - Name of the table to count
 * @returns Number of records in the table
 *
 * @example
 * const userCount = await countRecords('user');
 * expect(userCount).toBe(0);
 */
export async function countRecords(tableName: string): Promise<number> {
  const result = await testDb.$queryRawUnsafe<[{ count: bigint }]>(
    `SELECT COUNT(*) as count FROM "${tableName}"`
  );
  return Number(result[0].count);
}
