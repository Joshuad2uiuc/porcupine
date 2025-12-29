import type { APIEvent } from '@solidjs/start/server';

/**
 * Email Preview Endpoint (Development Only)
 *
 * Serves HTML email previews from the global.emailPreviews map
 * when EMAIL_DEV_PREVIEW=true. Previews expire after 10 minutes.
 *
 * This endpoint is only available in non-production environments
 * for security and testing purposes.
 */

export async function GET(event: APIEvent): Promise<Response> {
  // Only available in non-production environments
  if (process.env.NODE_ENV === 'production') {
    return new Response('Not found', {
      status: 404,
      headers: { 'Content-Type': 'text/plain' }
    });
  }

  const previewId = event.params.id;

  if (!previewId) {
    return new Response('Preview ID required', {
      status: 400,
      headers: { 'Content-Type': 'text/plain' }
    });
  }

  // Get preview from global map
  const preview = global.emailPreviews?.get(previewId);

  if (!preview) {
    return new Response('Preview not found or expired', {
      status: 404,
      headers: { 'Content-Type': 'text/plain' }
    });
  }

  // Check expiration (previews expire after 10 minutes)
  if (preview.expiresAt && preview.expiresAt < new Date()) {
    // Clean up expired preview
    global.emailPreviews?.delete(previewId);

    return new Response('Preview expired', {
      status: 410,
      headers: { 'Content-Type': 'text/plain' }
    });
  }

  // Serve HTML with proper content type
  return new Response(preview.html, {
    status: 200,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-cache, no-store, must-revalidate'
    }
  });
}
