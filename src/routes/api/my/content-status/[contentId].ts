import { json } from '@solidjs/router';

import { validateSession } from '~/lib/auth';
import { extractSessionId , requireAuth } from '~/lib/authHelpers';
import { db } from '~/lib/db';
import type { RouteHandlerWithParams } from '~/shared/types/api';


// GET - Get user's content status
export const GET = async(event: { request: Request; params: { contentId: string }; }): Promise<Response> => {
  const { params } = event;

  const authResult = requireAuth(event);

  // If auth failed, return the error response
  if (authResult instanceof Response) {
    return authResult;
  }

  const { user } = authResult;

  const userContentStatus = await db.userContentStatus.findUnique({
    where: {
      userId_contentId: {
        userId: user.id,
        contentId: params.contentId
      }
    }
  });

  if (!userContentStatus) {
    // This is normal - many content items won't have user status
    return json({
      status: 'NONE',
      exists: false
    });
  }

  return json({
    status: userContentStatus.status,
    exists: true,
    createdAt: userContentStatus.createdAt.toISOString(),
    updatedAt: userContentStatus.updatedAt.toISOString()
  });
};

// PUT - Create or update user's content status
export const PUT = async(event: { request: Request; params: { contentId: string }; }): Promise<Response> => {
  const { params } = event;

  const authResult = requireAuth(event);

  // If auth failed, return the error response
  if (authResult instanceof Response) {
    return authResult;
  }

  const { user } = authResult;

  const { status } = await event.request.json();

  if (!status || !['NONE', 'READING', 'PAUSED', 'PARTIALLY_READ', 'COMPLETED'].includes(status)) {
    return json({ error: 'Valid status is required' }, { status: 400 });
  }

  // Upsert the user content status
  const userContentStatus = await db.userContentStatus.upsert({
    where: {
      userId_contentId: {
        userId: user.id,
        contentId: params.contentId
      }
    },
    update: {
      status: status
    },
    create: {
      userId: user.id,
      contentId: params.contentId,
      status: status
    }
  });

  return json({
    success: true,
    status: userContentStatus.status,
    createdAt: userContentStatus.createdAt.toISOString(),
    updatedAt: userContentStatus.updatedAt.toISOString()
  });
};

// DELETE - Remove user's content status (sets to NONE)
export const DELETE: RouteHandlerWithParams<{ contentId: string }> = async({ request, params }) => {
  const sessionId = extractSessionId(request);

  if (!sessionId) {
    return json({ error: 'Unauthorized' }, { status: 401 });
  }

  const user = await validateSession(sessionId);

  if (!user) {
    return json({ error: 'Unauthorized' }, { status: 401 });
  }

  // Delete the status record (effectively setting to NONE)
  await db.userContentStatus.delete({
    where: {
      userId_contentId: {
        userId: user.id,
        contentId: params.contentId
      }
    }
  });

  return json({ success: true, status: 'NONE' });
};
