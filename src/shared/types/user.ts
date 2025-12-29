/**
 * User UI/Display Types
 *
 * For database types, import from @prisma/client:
 *   import type { User, UserRole, Domain } from '@prisma/client'
 *
 * This file contains ONLY UI-specific display types that are not database models.
 */

// Custom UI/display types (not from database)
export interface UserData {
  id: string;
  handle: string;
  displayName: string;
  joinDate: string;
  following: number;
  followers: number;
  avatar?: string;
  isFollowing?: boolean;
}

export interface Profile {
  id: string;
  name: string;
  email?: string;
  handle: string;
  bio: string;
  avatar?: string;
  followers: number;
  following: number;
  posts: number;
  lists: number;
  stats: {
    totalReadingTime: number;
    articlesRead: number;
    booksRead: number;
    papersRead: number;
    currentStreak: number;
    longestStreak: number;
  };
}

export interface UserStatsResponse {
  totalUsers: number;
  activeUsers: number;
  newUsersThisMonth: number;
  userGrowthRate: number;
}

export interface ContentStatsResponse {
  totalContent: number;
  contentThisMonth: number;
  contentGrowthRate: number;
  topDomains: Array<{ name: string; count: number }>;
}
