import { json } from '@solidjs/router';

import { deleteSession } from '~/lib/auth';
import { extractSessionId } from '~/lib/authHelpers';

// Types

interface LogoutResponse {
  success: boolean;
}

export async function POST({ request }: { request: Request }): Promise<Response> {
  const sessionId = extractSessionId(request);

  if (sessionId) {
    await deleteSession(sessionId);
  }

  // Clear all auth-related cookies
  const responseData: LogoutResponse = { success: true };
  const response = json(responseData);

  // Clear session cookie
  response.headers.append('Set-Cookie', 'session=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0');

  // Clear any other potential auth cookies
  const cookiesToClear = ['auth-token', 'sessionId', 'user-session'];
  cookiesToClear.forEach(cookieName => {
    response.headers.append('Set-Cookie', `${cookieName}=; Path=/; Max-Age=0`);
  });

  return response;
}
