/**
 * Test Setup File
 *
 * This file runs before each test file to set up the test environment.
 * It ensures DATABASE_URL is set to the test database before any modules
 * that import the db client are loaded.
 */

// Set DATABASE_URL to test database before ANY imports that use db
if (!process.env.DATABASE_URL_TEST) {
  throw new Error('DATABASE_URL_TEST environment variable is not set');
}

// Override DATABASE_URL with test database
process.env.DATABASE_URL = process.env.DATABASE_URL_TEST;

// Set test environment indicators
process.env.NODE_ENV = 'test';

// CRITICAL: Prevent sending real emails during tests
// This MUST be set before EmailService is instantiated
process.env.EMAIL_DEV_PREVIEW = 'true';
