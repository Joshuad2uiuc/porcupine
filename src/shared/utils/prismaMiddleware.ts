/**
 * Prisma Middleware - Performance monitoring removed
 *
 * This file previously contained performance monitoring middleware for Prisma queries.
 * All performance monitoring code has been removed.
 */

// Export empty stubs to maintain compatibility with existing imports
export const prismaPerformanceMiddleware = {
  middleware: () => (params: unknown, next: (params: unknown) => Promise<unknown>) => next(params)
};

export const usePrismaPerformance = () => ({
  getQueryLogs: () => [],
  getSlowQueries: () => [],
  getStatistics: () => ({
    totalQueries: 0,
    averageDuration: 0,
    slowQueries: 0,
    errorRate: 0,
    byModel: {},
    byAction: {}
  }),
  exportLogs: () => JSON.stringify({ timestamp: new Date().toISOString(), statistics: {}, logs: [] })
});