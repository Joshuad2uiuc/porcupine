import { execSync } from 'child_process';

import { config } from 'dotenv';

// Load environment variables from .env file
config();

/**
 * Global Test Setup for Vitest
 *
 * This file runs once before all tests to:
 * - Verify test database is configured
 * - Run database migrations on test database
 * - Prepare the test environment
 *
 * Configuration:
 * - Set DATABASE_URL_TEST environment variable to your test database
 * - Example: postgresql://postgres:postgres@localhost:5432/porcupine_test
 *
 * The test database should be separate from your development database to:
 * - Avoid data corruption during tests
 * - Allow parallel test execution
 * - Enable safe cleanup operations
 */

export default async function globalSetup() {
  console.log('🔧 Setting up test environment...');

  // Verify DATABASE_URL_TEST is configured
  const testDatabaseUrl = process.env.DATABASE_URL_TEST;

  if (!testDatabaseUrl) {
    console.error('❌ DATABASE_URL_TEST environment variable is not set');
    console.error('Please set it in your .env or .env.test file');
    console.error('Example: DATABASE_URL_TEST=postgresql://postgres:postgres@localhost:5432/porcupine_test');
    throw new Error('DATABASE_URL_TEST is required for integration tests');
  }

  // Set DATABASE_URL to test database so route handlers use the test database
  process.env.DATABASE_URL = testDatabaseUrl;

  console.log(`📊 Test database: ${maskDatabaseUrl(testDatabaseUrl)}`);

  // Verify test database name contains 'test' to prevent accidental production/dev db usage
  if (!testDatabaseUrl.includes('test') && !testDatabaseUrl.includes('TEST')) {
    console.warn('⚠️  WARNING: Test database URL does not contain "test" in the name');
    console.warn('⚠️  Please use a dedicated test database to avoid data loss');
  }

  // Run database migrations on test database
  console.log('🔄 Running database migrations on test database...');
  const migrateResult = runMigrations(testDatabaseUrl);

  if (migrateResult.success) {
    console.log('✅ Database migrations completed successfully');
  } else {
    console.error('❌ Database migrations failed:', migrateResult.error);
    throw new Error('Failed to run database migrations');
  }

  console.log('✅ Test environment setup complete\n');
}

/**
 * Run Prisma migrations on the test database
 */
function runMigrations(databaseUrl: string): { success: boolean; error?: string } {
  const startTime = Date.now();

  const command = 'npx prisma migrate deploy';
  const env = {
    ...process.env,
    DATABASE_URL: databaseUrl
  };

  execSync(command, {
    env,
    stdio: 'pipe',
    encoding: 'utf-8'
  });

  const duration = Date.now() - startTime;
  console.log(`✓ Migrations completed in ${duration}ms`);
  return { success: true };
}

/**
 * Mask sensitive parts of database URL for logging
 */
function maskDatabaseUrl(url: string): string {
  const urlPattern = /^(postgresql:\/\/)([^:]+):([^@]+)@(.+)$/;
  const match = url.match(urlPattern);

  if (match) {
    const [, protocol, username, , hostAndDb] = match;
    return `${protocol}${username}:****@${hostAndDb}`;
  }

  return url.replace(/:[^:@]+@/, ':****@');
}
