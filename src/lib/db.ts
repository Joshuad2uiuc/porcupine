import { PrismaClient } from '@prisma/client';


const globalForPrisma = globalThis as unknown as { prisma: PrismaClient | undefined };

// Configure Prisma client with performance monitoring
const createPrismaClient = () => {
  // Note: Performance monitoring middleware is not currently implemented.
  // Prisma extensions could be used for query timing and logging if needed
  // in the future. For now, Prisma's built-in event logging is sufficient.

  // Use test database URL if in test environment
  const databaseUrl = process.env.VITEST || process.env.NODE_ENV === 'test' ?
    process.env.DATABASE_URL_TEST ?? process.env.DATABASE_URL :
    process.env.DATABASE_URL;

  return new PrismaClient({
    datasources: {
      db: {
        url: databaseUrl
      }
    },
    log: [
      {
        emit: 'event',
        level: 'query',
      },
      {
        emit: 'event',
        level: 'error',
      },
      {
        emit: 'event',
        level: 'info',
      },
      {
        emit: 'event',
        level: 'warn',
      },
    ],
  });
};


// In test mode, don't cache the client to ensure fresh instance with correct DATABASE_URL
const db: PrismaClient = (process.env.VITEST || process.env.NODE_ENV === 'test') ?
  createPrismaClient() :
  (globalForPrisma.prisma ?? createPrismaClient());

export { db };

// Only cache in non-production, non-test environments
if (process.env.NODE_ENV !== 'production' && process.env.NODE_ENV !== 'test' && !process.env.VITEST) {
  globalForPrisma.prisma = db;
}

