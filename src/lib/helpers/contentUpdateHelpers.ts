/**
 * Content Update Helper Functions
 *
 * This module contains helper functions for updating content
 * to reduce complexity in API routes.
 */

import type { ContentType } from '@prisma/client';

/**
 * Validated data from the update content schema
 */
interface ValidatedUpdateData {
  title?: string;
  url?: string;
  description?: string;
  domainName?: string;
  pages?: number;
  publishedDate?: string;
  readingTime?: number;
  authorName?: string;
  type?: string;
}

/**
 * Content update parameters for the service layer
 */
export interface ContentUpdateParams {
  type?: ContentType;
  title?: string;
  url?: string;
  description?: string;
  domainName?: string;
  pages?: number;
  publishedDate?: string;
  readingTime?: number;
  authorName?: string;
}

/**
 * Builds update parameters from validated data
 * Converts type string to ContentType enum
 */
export function buildUpdateParams(validatedData: ValidatedUpdateData): ContentUpdateParams {
  const updateParams: ContentUpdateParams = {};

  // Copy validated fields, converting type string to ContentType if present
  if (validatedData.title != null) {
    updateParams.title = validatedData.title;
  }
  if (validatedData.url != null) {
    updateParams.url = validatedData.url;
  }
  if (validatedData.description != null) {
    updateParams.description = validatedData.description;
  }
  if (validatedData.domainName != null) {
    updateParams.domainName = validatedData.domainName;
  }
  if (validatedData.pages != null) {
    updateParams.pages = validatedData.pages;
  }
  if (validatedData.publishedDate != null) {
    updateParams.publishedDate = validatedData.publishedDate;
  }
  if (validatedData.readingTime != null) {
    updateParams.readingTime = validatedData.readingTime;
  }
  if (validatedData.authorName != null) {
    updateParams.authorName = validatedData.authorName;
  }
  if (validatedData.type != null) {
    updateParams.type = validatedData.type as ContentType;
  }

  return updateParams;
}
