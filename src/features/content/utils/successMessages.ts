/**
 * Success message generation utilities for QuickCreatePost
 */

/**
 * Generates appropriate success message based on action type
 */
export function getSuccessMessage(actionType: string): string {
  if (actionType === 'catalog') {
    return 'Content cataloged successfully!';
  }

  switch (actionType) {
    case 'queued':
      return 'Added to reading queue!';
    case 'reading':
      return 'Marked as currently reading!';
    case 'read':
      return 'Marked as read!';
    case 'wrote':
      return 'Marked as authored by you!';
    case 'published':
      return 'Content published successfully!';
    case 'bought':
      return 'Marked as purchased!';
    default:
      return 'Post created successfully!';
  }
}
