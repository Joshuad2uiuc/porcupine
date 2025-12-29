/**
 * Content utility functions for Porcupine Web
 * Handles domain validation, metadata extraction, content defaults, and action syncing
 */

import type {
  DomainValidationResult,
  MetadataExtractionResult,
  ContentType,
  BookFormat,
  PrismaActionType,
  ReadingStatus
} from '../types/content';
import { shouldSyncActionToStatus, getStatusFromAction } from '../types/content';

import { ErrorLogger } from './errorHandling';

// Constants for content utilities
const WWW_PREFIX_LENGTH = 4; // Length of "www."
const MIN_RANDOM_READING_TIME = 5;
const MAX_RANDOM_READING_TIME = 35;
const RANDOM_SEQUENCE_PADDING = 3; // Padding for random sequence numbers

// ============================================================================
// DOMAIN VALIDATION AND EXTRACTION
// ============================================================================

// Sample allowlisted domains
const ALLOWED_DOMAINS = [
  'nytimes.com',
  'medium.com',
  'substack.com',
  'wsj.com',
  'bbc.com',
  'amazon.com',
  'goodreads.com'
];

// Extract domain from URL
export function extractDomain(url: string): string {
  let normalizedUrl = url;
  if (!url.match(/^[A-Za-z]+:\/\//)) {
    normalizedUrl = `https://${url}`;
  }

  const domain = new URL(normalizedUrl).hostname;
  return domain.startsWith('www.') ? domain.substring(WWW_PREFIX_LENGTH) : domain;
}

// Validate URL and domain
export async function validateUrlAndDomain(url: string): Promise<DomainValidationResult> {
  if (!url || url.trim() === '') {
    return {
      isValid: false,
      isAllowlisted: false,
      domain: '',
      message: 'Please enter a URL'
    };
  }

  let normalizedUrl = url;
  if (!url.match(/^[A-Za-z]+:\/\//)) {
    normalizedUrl = `https://${url}`;
  }

  new URL(normalizedUrl);
  const domain = extractDomain(normalizedUrl);

  const isAllowlisted = ALLOWED_DOMAINS.some(allowed =>
    domain === allowed || domain.endsWith(`.${allowed}`)
  );

  return {
    isValid: true,
    isAllowlisted,
    domain,
    message: isAllowlisted ?
      'Domain is valid and allowlisted' :
      'Domain is valid but not in our allowlist.'
  };
}

// ============================================================================
// METADATA EXTRACTION
// ============================================================================

/**
 * Mock function to extract metadata from a URL
 * In production, this would call actual metadata extraction services
 */
export async function extractMetadata(url: string, contentType: ContentType): Promise<MetadataExtractionResult> {
  await new Promise(resolve => setTimeout(resolve, 1000));

  const domain = extractDomain(url);

  const baseMetadata: MetadataExtractionResult = {
    title: `Sample ${contentType} from ${domain}`,
    authors: ['Sample Author'],
    publishedDate: new Date().toISOString().split('T')[0],
    readingTime: Math.floor(
      Math.random() * (MAX_RANDOM_READING_TIME - MIN_RANDOM_READING_TIME + 1)
    ) + MIN_RANDOM_READING_TIME
  };

  switch (contentType) {
    case 'book':
      return {
        ...baseMetadata,
        title: `Sample Book: ${domain}`,
        coverImage: `https://picsum.photos/200/300?random=${Math.floor(Math.random() * 1000)}`
      };

    case 'paper':
      return {
        ...baseMetadata,
        title: `Research: ${domain}`,
        coverImage: `https://picsum.photos/200/300?random=${Math.floor(Math.random() * 1000)}`
      };

    default:
      return baseMetadata;
  }
}

// ============================================================================
// CONTENT ID GENERATION
// ============================================================================

/**
 * Generate a PRC (Porcupine Reading Content) ID from a domain
 */
export function generatePRCId(domain: string): string {
  const prefix = domain.split('.')[0];
  const date = new Date();
  const yearMonth = `${date.getFullYear()}${(date.getMonth() + 1).toString().padStart(2, '0')}`;
  const seq = Math.floor(Math.random() * 1000).toString().padStart(RANDOM_SEQUENCE_PADDING, '0');

  return `prc:${prefix}/${yearMonth}-${seq}`;
}

// ============================================================================
// CONTENT TYPE DEFAULTS
// ============================================================================

/**
 * Get default values based on content type
 */
export function getDefaultsForContentType(contentType: ContentType) {
  switch (contentType) {
    case 'book':
      return {
        format: 'paperback' as BookFormat
      };
    case 'paper':
      return {};
    default:
      return {};
  }
}

// ============================================================================
// ACTION SYNCING TO STATUS AND QUEUE
// ============================================================================

/**
 * Parameters for syncing a Post ActionType to UserContentStatus and Queue
 */
export interface SyncActionToStatusParams {
  userId: string;
  contentId: string;
  actionType: PrismaActionType;
  prisma: {
    userContentStatus: {
      upsert: (params: {
        where: { userId_contentId: { userId: string; contentId: string } };
        update: { status: ReadingStatus; updatedAt: Date };
        create: { userId: string; contentId: string; status: ReadingStatus };
      }) => Promise<unknown>;
    };
    queue: {
      findFirst: (params: {
        where: { userId: string; name?: string; isDefault?: boolean };
        select: { id: boolean };
      }) => Promise<{ id: string } | null>;
      create: (params: {
        data: { userId: string; name: string; description?: string; isDefault?: boolean; isPublic?: boolean };
      }) => Promise<{ id: string }>;
    };
    queueItem: {
      findUnique: (params: {
        where: { queueId_contentId: { queueId: string; contentId: string } };
      }) => Promise<{ id: number; queueId: string; contentId: string; position: string; addedAt: Date } | null>;
      findFirst: (params: {
        where: { queueId: string };
        orderBy: { position: 'desc' };
      }) => Promise<{ position: string } | null>;
      create: (params: {
        data: { queueId: string; contentId: string; position: string };
      }) => Promise<unknown>;
    };
  };
}

export interface SyncActionToStatusResult {
  shouldSync: boolean;
  statusUpdated: boolean;
  queueAction?: 'added' | 'already_exists' | 'none';
  queueId?: string;
}

/**
 * Synchronizes a Post ActionType to UserContentStatus and Queue if applicable
 * Only 'READ', 'READING', and 'QUEUED' actions update reading status
 * 'QUEUED' actions also add content to user's reading queue
 * Returns information about what was synced
 */
export async function syncActionToStatus({
  userId,
  contentId,
  actionType,
  prisma
}: SyncActionToStatusParams): Promise<SyncActionToStatusResult> {
  // Check if this action type should sync to status
  if (!shouldSyncActionToStatus(actionType)) {
    return {
      shouldSync: false,
      statusUpdated: false,
      queueAction: 'none'
    };
  }

  const targetStatus = getStatusFromAction(actionType);
  if (!targetStatus) {
    return {
      shouldSync: false,
      statusUpdated: false,
      queueAction: 'none'
    };
  }

  // Upsert the UserContentStatus record
  // This will create if not exists, or update if different status
  await prisma.userContentStatus.upsert({
    where: {
      userId_contentId: {
        userId,
        contentId
      }
    },
    update: {
      status: targetStatus,
      updatedAt: new Date()
    },
    create: {
      userId,
      contentId,
      status: targetStatus
    }
  });

  // Handle queue management for QUEUED actions
  let queueAction: 'added' | 'already_exists' | 'none' = 'none';
  let queueId: string | null = null;

  if (actionType === 'QUEUED') {
    // Find or create user's default reading queue
    let queue = await prisma.queue.findFirst({
      where: {
        userId,
        isDefault: true
      },
      select: { id: true }
    });

    if (!queue) {
      // Create default reading queue for user (matching the pattern from queues API)
      queue = await prisma.queue.create({
        data: {
          userId,
          name: 'Reading Queue',
          isDefault: true,
          isPublic: false
        }
      });
      ErrorLogger.info(`Created default reading queue for user ${userId}`, 'CONTENT_UTILS_SYNC_ACTION');
    }

    queueId = queue.id;

    // Check if content is already in queue
    const existingQueueItem = await prisma.queueItem.findUnique({
      where: {
        queueId_contentId: {
          queueId: queue.id,
          contentId
        }
      }
    });

    if (existingQueueItem) {
      queueAction = 'already_exists';
      ErrorLogger.info(`Content ${contentId} already exists in queue ${queue.id}`, 'CONTENT_UTILS_SYNC_ACTION');
    } else {
      // Add content to queue
      const lastItem = await prisma.queueItem.findFirst({
        where: { queueId: queue.id },
        orderBy: { position: 'desc' }
      });

      const newOrder = (lastItem?.position ? Number.parseInt(lastItem.position, 10) : 0) + 1;

      await prisma.queueItem.create({
        data: {
          queueId: queue.id,
          contentId,
          position: newOrder.toString()
        }
      });

      queueAction = 'added';
      ErrorLogger.info(`Added content ${contentId} to queue ${queue.id} at position ${newOrder}`, 'CONTENT_UTILS_SYNC_ACTION');
    }
  }

  return {
    shouldSync: true,
    statusUpdated: true,
    queueAction,
    ...(queueId && { queueId })
  };
}
