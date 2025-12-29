/**
 * Content creation utilities for QuickCreatePost
 */

import type { PostData, ContentData } from '../../../shared/types';

export interface CreateContentResult {
  success: boolean;
  data?: PostData & { content?: ContentData };
  error?: string;
}

/**
 * Creates content via API
 */
export async function createContent(
  url: string,
  actionType: string
): Promise<CreateContentResult> {
  const createResponse = await fetch('/api/content/create', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      url,
      actionType
    })
  });

  if (!createResponse.ok) {
    const error = await createResponse.json();
    return {
      success: false,
      error: error.message ?? 'Failed to create content'
    };
  }

  const result = await createResponse.json();
  return {
    success: true,
    data: result
  };
}
