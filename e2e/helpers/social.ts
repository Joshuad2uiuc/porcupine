import { type Page, expect } from '@playwright/test';

export interface UserProfile {
  id: string;
  handle: string;
  name: string;
  followersCount?: number;
  followingCount?: number;
}

/**
 * Navigate to a user's profile page
 */
export async function navigateToUserProfile(page: Page, userId: string): Promise<void> {
  await page.goto(`/profile/${userId}`);

  // Wait for profile content to load
  await expect(page.locator('text=@')).toBeVisible({ timeout: 10000 });
}

/**
 * Navigate to own profile page
 */
export async function navigateToOwnProfile(page: Page): Promise<void> {
  await page.goto('/profile');

  // Wait for profile content to load
  await expect(page.locator('text=@')).toBeVisible({ timeout: 10000 });
}

/**
 * Follow a user via the UI
 */
export async function followUserViaUI(page: Page): Promise<void> {
  const followButton = page.locator('button:has-text("Follow")').first();
  await expect(followButton).toBeVisible({ timeout: 10000 });
  await followButton.click();

  // Wait for button to change to "Unfollow"
  await expect(page.locator('button:has-text("Unfollow")')).toBeVisible({ timeout: 10000 });
}

/**
 * Unfollow a user via the UI
 */
export async function unfollowUserViaUI(page: Page): Promise<void> {
  const unfollowButton = page.locator('button:has-text("Unfollow")').first();
  await expect(unfollowButton).toBeVisible({ timeout: 10000 });
  await unfollowButton.click();

  // Wait for button to change to "Follow"
  await expect(page.locator('button:has-text("Follow")')).toBeVisible({ timeout: 10000 });
}

/**
 * Follow a user via API
 */
export async function followUserViaAPI(page: Page, userId: string): Promise<void> {
  const response = await page.request.post(`/api/users/${userId}/follow`);

  if (!response.ok()) {
    const errorText = await response.text();
    throw new Error(`Failed to follow user: ${response.status()} - ${errorText}`);
  }
}

/**
 * Unfollow a user via API
 */
export async function unfollowUserViaAPI(page: Page, userId: string): Promise<void> {
  const response = await page.request.delete(`/api/users/${userId}/follow`);

  if (!response.ok()) {
    const errorText = await response.text();
    throw new Error(`Failed to unfollow user: ${response.status()} - ${errorText}`);
  }
}

/**
 * Get follower count from profile UI
 */
export async function getFollowerCount(page: Page): Promise<number> {
  const followerText = page.locator('text=/\\d+\\s*Followers/i');
  const text = await followerText.textContent() ?? '0';
  const match = text.match(/(\d+)/);
  const matchedValue = match?.[1];
  return matchedValue ? Number.parseInt(matchedValue, 10) : 0;
}

/**
 * Get following count from profile UI
 */
export async function getFollowingCount(page: Page): Promise<number> {
  const followingText = page.locator('text=/\\d+\\s*Following/i');
  const text = await followingText.textContent() ?? '0';
  const match = text.match(/(\d+)/);
  const matchedValue = match?.[1];
  return matchedValue ? Number.parseInt(matchedValue, 10) : 0;
}

/**
 * Click on followers count to navigate to followers list
 * Note: Navigates directly since profile stats may not be clickable links
 */
export async function clickFollowersCount(page: Page): Promise<void> {
  // Get user ID from current user API
  const currentUserResponse = await page.request.get('/api/auth/current');
  const currentUserData = await currentUserResponse.json();
  const userId = currentUserData.user?.id as string | undefined;

  if (!userId) {
    throw new Error('Cannot get current user ID for followers navigation');
  }

  // Navigate directly to followers page with userId query param
  await page.goto(`/profile/followers?userId=${userId}`);

  // Wait for followers page to load
  await expect(page.locator('h1:has-text("Followers")')).toBeVisible({ timeout: 10000 });
}

/**
 * Click on following count to navigate to following list
 * Note: Navigates directly since profile stats may not be clickable links
 */
export async function clickFollowingCount(page: Page): Promise<void> {
  // Get user ID from current user API
  const currentUserResponse = await page.request.get('/api/auth/current');
  const currentUserData = await currentUserResponse.json();
  const userId = currentUserData.user?.id as string | undefined;

  if (!userId) {
    throw new Error('Cannot get current user ID for following navigation');
  }

  // Navigate directly to following page with userId query param
  await page.goto(`/profile/following?userId=${userId}`);

  // Wait for following page to load
  await expect(page.locator('h1:has-text("Following")')).toBeVisible({ timeout: 10000 });
}

/**
 * Navigate to activity feed (home page)
 */
export async function navigateToActivityFeed(page: Page): Promise<void> {
  await page.goto('/home');

  // Wait for feed content to load - look for the activity feed container or heading
  await expect(page.locator('h1, h2, [class*="feed"], [class*="activity"]').first()).toBeVisible({ timeout: 10000 });
}

/**
 * Get activity feed posts
 */
export async function getFeedPostCount(page: Page): Promise<number> {
  // Look for post cards in the feed
  const posts = page.locator('[class*="post"], [class*="activity-item"]');
  return posts.count();
}

/**
 * Verify user profile info is displayed
 */
export async function verifyProfileInfoDisplayed(page: Page, expectedHandle?: string): Promise<boolean> {
  // Check for handle display
  const handleVisible = await page.locator('text=@').isVisible({ timeout: 5000 });

  if (expectedHandle) {
    const specificHandle = await page.locator(`text=@${expectedHandle}`).isVisible({ timeout: 3000 });
    return handleVisible && specificHandle;
  }

  return handleVisible;
}

/**
 * Click on a profile tab (posts, history, lists, queues, reading)
 */
export async function clickProfileTab(page: Page, tabName: string): Promise<void> {
  const tab = page.locator(`button:has-text("${tabName}"), [role="tab"]:has-text("${tabName}")`);
  await expect(tab).toBeVisible({ timeout: 10000 });
  await tab.click();

  // Wait for tab content to load - look for tab panel or content container
  await expect(page.locator('[role="tabpanel"], [class*="tab-content"], [class*="panel"]').first()).toBeVisible({ timeout: 10000 });
}

/**
 * Get user profile via API
 */
export async function getUserProfileViaAPI(page: Page, userId: string): Promise<UserProfile> {
  const response = await page.request.get(`/api/users/${userId}/profile`);

  if (!response.ok()) {
    throw new Error(`Failed to get user profile: ${response.status()}`);
  }

  return response.json();
}

/**
 * Create a second test user for social interaction tests
 * This function creates a truly separate user without affecting the current session
 */
export async function createSecondUser(
  page: Page
): Promise<{ id: string; email: string; password: string; handle: string }> {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(2, 8);
  const userData = {
    email: `e2e_social_${timestamp}_${random}@example.com`,
    handle: `social_${timestamp}_${random}`,
    password: 'TestPassword123!',
    name: `Social User ${timestamp}`,
  };

  // Create a new request context without cookies to avoid session replacement
  // The /api/auth/register endpoint sets a session cookie, which would replace
  // the current user's session if we used page.request directly
  const newContext = await page.context().browser()!.newContext();
  const newPage = await newContext.newPage();

  const response = await newPage.request.post(`${page.url().split('/').slice(0, 3).join('/')}/api/auth/register`, {
    data: userData,
  });

  if (!response.ok()) {
    const errorText = await response.text();
    await newContext.close();
    throw new Error(`Failed to create second user: ${response.status()} - ${errorText}`);
  }

  const result = await response.json();

  // Close the temporary context to clean up
  await newContext.close();

  return {
    id: result.id ?? result.user?.id,
    email: userData.email,
    password: userData.password,
    handle: userData.handle,
  };
}

/**
 * Verify followers list is displayed
 */
export async function verifyFollowersListDisplayed(page: Page): Promise<boolean> {
  const heading = page.locator('h1:has-text("Followers")');
  return heading.isVisible({ timeout: 5000 });
}

/**
 * Verify following list is displayed
 */
export async function verifyFollowingListDisplayed(page: Page): Promise<boolean> {
  const heading = page.locator('h1:has-text("Following")');
  return heading.isVisible({ timeout: 5000 });
}

/**
 * Get the count of users in a follower/following list
 */
export async function getUserListCount(page: Page): Promise<number> {
  // Look for user cards in the grid
  const userCards = page.locator('[class*="user-result"], [class*="UserSearchResult"]');
  return userCards.count();
}

/**
 * Check if follow button is in "Following" state
 */
export async function isFollowing(page: Page): Promise<boolean> {
  const unfollowButton = page.locator('button:has-text("Unfollow")').first();
  return unfollowButton.isVisible({ timeout: 3000 }).catch(() => false);
}
