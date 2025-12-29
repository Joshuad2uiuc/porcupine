---
name: testing-guidelines
description: Comprehensive testing guidance for Porcupine Web covering the testing hierarchy (smoke tests, unit tests, integration tests, end-to-end tests), Playwright e2e testing, backend API testing, frontend component testing, test coverage, test organization, testing best practices, vitest, and debugging test failures. Use when writing tests, debugging test failures, improving test coverage, or working with Playwright.
---

# Testing Guidelines for Porcupine Web

## Purpose

Provides comprehensive testing guidance for Porcupine Web, covering the complete testing hierarchy from smoke tests to end-to-end tests, with specific patterns for both backend and frontend testing using Playwright, Vitest, and project conventions.

## Testing Hierarchy

Porcupine Web follows a **bottom-up testing pyramid** approach:

```
        /\
       /  \     E2E Tests (Playwright)
      /____\    - Full user flows
     /      \   - Critical paths
    /        \  - Browser automation
   /__________\
  /            \  Integration Tests
 /              \ - API + DB
/________________\- Service layer
/                  \ Unit Tests
/____________________\ - Pure functions
                       - Utilities
                       - Validators

         Smoke Tests (Minimal, Fast)
         - App starts
         - Key routes accessible
```

### 1. Smoke Tests (Quick Health Checks)

**Purpose:** Verify the application starts and critical infrastructure is working

**Characteristics:**
- ⚡ Very fast (< 5 seconds total)
- 🎯 Minimal coverage, maximum confidence
- 🚀 Run on every commit/PR

**What to Test:**
```typescript
// ✅ Good smoke tests
describe('Smoke Tests', () => {
  test('app starts without errors', async () => {
    // Verify server starts
    expect(response.status).toBe(200);
  });

  test('database connection works', async () => {
    await db.$queryRaw`SELECT 1`;
  });

  test('home page loads', async ({ page }) => {
    await page.goto('/');
    expect(await page.title()).toBeTruthy();
  });

  test('API health endpoint responds', async () => {
    const response = await fetch('/api/health');
    expect(response.ok).toBe(true);
  });
});
```

**When to Use:**
- Pre-deployment checks
- CI/CD pipeline gates
- Quick local verification

### 2. Unit Tests (Pure Logic)

**Purpose:** Test individual functions, utilities, and pure logic in isolation

**Characteristics:**
- 🔬 Isolated (no DB, no network, no browser)
- ⚡ Very fast (milliseconds per test)
- 🎯 High coverage of edge cases
- 🔄 Mock external dependencies

**What to Test:**
```typescript
// ✅ Good unit test candidates
describe('metadataExtractor', () => {
  test('extracts ISBN-13 from various formats', () => {
    expect(extractISBN('978-0-13-110362-7')).toBe('9780131103627');
    expect(extractISBN('ISBN: 978-0-13-110362-7')).toBe('9780131103627');
    expect(extractISBN('invalid')).toBeNull();
  });

  test('handles edge cases', () => {
    expect(extractISBN('')).toBeNull();
    expect(extractISBN(null)).toBeNull();
    expect(extractISBN('978-0-00-000000-0')).toBe('9780000000000');
  });
});

describe('dateUtils', () => {
  test('formats dates correctly', () => {
    const date = new Date('2024-01-15');
    expect(formatDate(date)).toBe('Jan 15, 2024');
  });
});

describe('validation schemas', () => {
  test('loginSchema validates email format', () => {
    const result = loginSchema.safeParse({
      email: 'invalid-email',
      password: 'password123'
    });
    expect(result.success).toBe(false);
  });
});
```

**Location:** `src/**/*.test.ts` (colocated with source files)

**Framework:** Vitest (configured in `vitest.config.ts`)

### 3. Integration Tests (API + Database)

**Purpose:** Test how multiple components work together, especially API routes with database

**Characteristics:**
- 🔗 Tests real integrations (DB, services, API routes)
- 🐢 Slower than unit tests (seconds per test)
- 🗄️ Uses test database
- 🧹 Requires setup/teardown

**What to Test:**
```typescript
// ✅ Good integration test example
describe('Content API Integration', () => {
  let testUser: User;

  beforeEach(async () => {
    // Setup: Create test user
    testUser = await db.user.create({
      data: {
        email: 'test@example.com',
        hashedPassword: await hash('password123')
      }
    });
  });

  afterEach(async () => {
    // Teardown: Clean up test data
    await db.user.delete({ where: { id: testUser.id } });
  });

  test('POST /api/content/create creates content and library item', async () => {
    const response = await request(app)
      .post('/api/content/create')
      .set('Cookie', await createSessionCookie(testUser))
      .send({
        title: 'Test Book',
        author: 'Test Author',
        isbn: '9780131103627'
      });

    expect(response.status).toBe(201);
    expect(response.body.content.title).toBe('Test Book');

    // Verify database state
    const content = await db.content.findUnique({
      where: { id: response.body.content.id }
    });
    expect(content).toBeTruthy();

    const libraryItem = await db.libraryItem.findFirst({
      where: {
        userId: testUser.id,
        contentId: content!.id
      }
    });
    expect(libraryItem).toBeTruthy();
  });

  test('GET /api/library returns user library with content', async () => {
    // Setup: Create content and library item
    const content = await db.content.create({
      data: { title: 'Test Book', type: 'BOOK' }
    });
    await db.libraryItem.create({
      data: {
        userId: testUser.id,
        contentId: content.id,
        status: 'READING'
      }
    });

    const response = await request(app)
      .get('/api/library')
      .set('Cookie', await createSessionCookie(testUser));

    expect(response.status).toBe(200);
    expect(response.body.items).toHaveLength(1);
    expect(response.body.items[0].content.title).toBe('Test Book');
  });
});
```

**Location:** `tests/integration/**/*.test.ts`

**Best Practices:**
- Use separate test database (DATABASE_URL_TEST)
- Clean up test data after each test
- Test both success and failure paths
- Verify database state changes
- Test authentication/authorization

### 4. End-to-End Tests (Playwright)

**Purpose:** Test complete user workflows in real browser environment

**Characteristics:**
- 🌐 Full browser automation
- 🐌 Slowest tests (10-30 seconds per test)
- 🎭 Tests user perspective
- 💪 Highest confidence

**What to Test:**
```typescript
// ✅ Good e2e test example
import { test, expect } from '@playwright/test';

test.describe('User Authentication Flow', () => {
  test('user can sign up, login, and access library', async ({ page }) => {
    // Sign up
    await page.goto('/signup');
    await page.fill('input[name="email"]', 'newuser@example.com');
    await page.fill('input[name="password"]', 'SecurePass123!');
    await page.fill('input[name="confirmPassword"]', 'SecurePass123!');
    await page.click('button[type="submit"]');

    // Verify redirect to home
    await expect(page).toHaveURL('/');
    await expect(page.locator('text=Welcome')).toBeVisible();

    // Navigate to library
    await page.click('a[href="/library"]');
    await expect(page).toHaveURL('/library');
    await expect(page.locator('h1:has-text("My Library")')).toBeVisible();
  });
});

test.describe('Content Creation Flow', () => {
  test.beforeEach(async ({ page }) => {
    // Login as existing user
    await page.goto('/login');
    await page.fill('input[name="email"]', 'test@example.com');
    await page.fill('input[name="password"]', 'password123');
    await page.click('button[type="submit"]');
    await page.waitForURL('/');
  });

  test('user can create content from URL', async ({ page }) => {
    await page.goto('/');

    // Fill quick create form
    await page.fill('input[placeholder*="URL"]', 'https://example.com/article');
    await page.click('button:has-text("Add to Library")');

    // Wait for metadata extraction
    await expect(page.locator('text=Processing')).toBeVisible();
    await expect(page.locator('text=Processing')).not.toBeVisible({ timeout: 15000 });

    // Verify content added
    await page.goto('/library');
    await expect(page.locator('text=Example Article')).toBeVisible();
  });

  test('user can add content to queue', async ({ page }) => {
    await page.goto('/library');

    // Find content card
    const contentCard = page.locator('[data-testid="content-card"]').first();
    await contentCard.hover();

    // Click "Add to Queue" button
    await contentCard.locator('button:has-text("Add to Queue")').click();

    // Select queue from dropdown
    await page.click('text=Currently Reading');

    // Verify added to queue
    await page.goto('/queues/currently-reading');
    await expect(page.locator('[data-testid="queue-item"]')).toHaveCount(1);
  });
});
```

**Location:** `tests/e2e/**/*.spec.ts`

**Playwright Commands:**
```bash
npm test                # Run all tests headless
npm run test:ui         # Run with UI mode (recommended for development)
npm run test:headed     # Run in headed browser
npm run test:debug      # Debug mode with Playwright Inspector
npm run test:report     # View HTML test report
```

**Best Practices:**
- Test critical user journeys (happy paths)
- Test one thing per test
- Use meaningful test names
- Add `data-testid` attributes for reliable selectors
- Handle async operations properly (waitFor, toBeVisible)
- Clean up test data (use API calls in beforeEach/afterEach)

---

## Backend Testing Patterns

### API Route Testing

**Pattern:**
```typescript
// tests/integration/api/auth.test.ts
import { createTestUser, createSessionCookie, cleanupTestData } from '../helpers';

describe('Auth API Routes', () => {
  let testUser: User;

  beforeEach(async () => {
    testUser = await createTestUser({
      email: 'test@example.com',
      password: 'password123'
    });
  });

  afterEach(async () => {
    await cleanupTestData([testUser.id]);
  });

  test('POST /api/auth/login with valid credentials', async () => {
    const response = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'test@example.com',
        password: 'password123'
      });

    expect(response.status).toBe(200);
    expect(response.body.user.email).toBe('test@example.com');
    expect(response.headers['set-cookie']).toBeDefined();
  });

  test('POST /api/auth/login with invalid credentials', async () => {
    const response = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'test@example.com',
        password: 'wrongpassword'
      });

    expect(response.status).toBe(401);
    expect(response.body.error).toBe('Invalid credentials');
  });
});
```

### Database Service Testing

**Pattern:**
```typescript
// src/features/library/services/libraryService.test.ts
import { libraryService } from './libraryService';
import { db } from '~/lib/db';

describe('LibraryService', () => {
  let testUser: User;
  let testContent: Content;

  beforeEach(async () => {
    testUser = await db.user.create({
      data: { email: 'test@example.com', hashedPassword: 'hash' }
    });
    testContent = await db.content.create({
      data: { title: 'Test Book', type: 'BOOK' }
    });
  });

  afterEach(async () => {
    await db.libraryItem.deleteMany({ where: { userId: testUser.id } });
    await db.content.delete({ where: { id: testContent.id } });
    await db.user.delete({ where: { id: testUser.id } });
  });

  test('addToLibrary creates library item with default status', async () => {
    const item = await libraryService.addToLibrary({
      userId: testUser.id,
      contentId: testContent.id
    });

    expect(item.status).toBe('TO_READ');
    expect(item.userId).toBe(testUser.id);
    expect(item.contentId).toBe(testContent.id);
  });

  test('addToLibrary throws error if already exists', async () => {
    await libraryService.addToLibrary({
      userId: testUser.id,
      contentId: testContent.id
    });

    await expect(
      libraryService.addToLibrary({
        userId: testUser.id,
        contentId: testContent.id
      })
    ).rejects.toThrow('Already in library');
  });
});
```

### Validation Schema Testing

**Pattern:**
```typescript
// src/shared/validation/schemas/content.schemas.test.ts
import { createContentSchema } from './content.schemas';

describe('Content Validation Schemas', () => {
  describe('createContentSchema', () => {
    test('accepts valid content data', () => {
      const result = createContentSchema.safeParse({
        title: 'Valid Title',
        type: 'BOOK',
        author: 'John Doe',
        isbn: '9780131103627'
      });

      expect(result.success).toBe(true);
    });

    test('rejects title exceeding max length', () => {
      const result = createContentSchema.safeParse({
        title: 'a'.repeat(501), // MAX_TITLE_LENGTH = 500
        type: 'BOOK'
      });

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toContain('500');
      }
    });

    test('rejects invalid ISBN format', () => {
      const result = createContentSchema.safeParse({
        title: 'Test Book',
        type: 'BOOK',
        isbn: 'invalid-isbn'
      });

      expect(result.success).toBe(false);
    });
  });
});
```

---

## Frontend Testing Patterns

### Component Testing (SolidJS)

**Important:** SolidJS uses **signals and fine-grained reactivity**, not React hooks!

**Pattern:**
```typescript
// src/features/library/components/LibraryCard.test.tsx
import { render, screen, fireEvent } from '@solidjs/testing-library';
import { LibraryCard } from './LibraryCard';

describe('LibraryCard', () => {
  const mockContent = {
    id: '1',
    title: 'Test Book',
    author: 'Test Author',
    type: 'BOOK' as const
  };

  test('renders content information', () => {
    render(() => <LibraryCard content={mockContent} />);

    expect(screen.getByText('Test Book')).toBeInTheDocument();
    expect(screen.getByText('Test Author')).toBeInTheDocument();
  });

  test('calls onAddToQueue when button clicked', async () => {
    const handleAddToQueue = vi.fn();

    render(() => (
      <LibraryCard
        content={mockContent}
        onAddToQueue={handleAddToQueue}
      />
    ));

    const button = screen.getByRole('button', { name: /add to queue/i });
    await fireEvent.click(button);

    expect(handleAddToQueue).toHaveBeenCalledWith('1');
  });

  test('shows loading state during async operation', async () => {
    const slowOperation = () => new Promise(resolve => setTimeout(resolve, 100));

    render(() => <LibraryCard content={mockContent} onAction={slowOperation} />);

    const button = screen.getByRole('button');
    await fireEvent.click(button);

    expect(screen.getByText(/loading/i)).toBeInTheDocument();
  });
});
```

### Store Testing (Zustand)

**Pattern:**
```typescript
// src/shared/stores/contentStore.test.ts
import { contentStore } from './contentStore';

describe('ContentStore', () => {
  beforeEach(() => {
    // Reset store before each test
    contentStore.setState({
      content: {},
      libraryItems: {},
      queues: {},
      lists: {}
    });
  });

  test('addContent adds content to store', () => {
    const newContent = {
      id: '1',
      title: 'Test Book',
      type: 'BOOK' as const
    };

    contentStore.getState().actions.addContent(newContent);

    const state = contentStore.getState();
    expect(state.content['1']).toEqual(newContent);
  });

  test('addToLibrary creates library item', () => {
    const content = {
      id: '1',
      title: 'Test Book',
      type: 'BOOK' as const
    };

    contentStore.getState().actions.addContent(content);
    contentStore.getState().actions.addToLibrary({
      id: 'lib-1',
      userId: 'user-1',
      contentId: '1',
      status: 'READING'
    });

    const state = contentStore.getState();
    expect(state.libraryItems['lib-1']).toBeDefined();
    expect(state.libraryItems['lib-1'].status).toBe('READING');
  });
});
```

---

## Test Organization

### Directory Structure

```
porcupine-web/
├── tests/
│   ├── e2e/                      # End-to-end tests (Playwright)
│   │   ├── auth.spec.ts
│   │   ├── library.spec.ts
│   │   └── content-creation.spec.ts
│   ├── integration/              # Integration tests
│   │   ├── api/
│   │   │   ├── auth.test.ts
│   │   │   ├── content.test.ts
│   │   │   └── library.test.ts
│   │   └── services/
│   │       └── metadataExtractor.test.ts
│   └── helpers/                  # Test utilities
│       ├── db.ts                 # Database helpers
│       ├── auth.ts               # Auth helpers
│       └── fixtures.ts           # Test fixtures
├── src/
│   ├── features/
│   │   └── library/
│   │       ├── components/
│   │       │   ├── LibraryCard.tsx
│   │       │   └── LibraryCard.test.tsx  # Colocated unit tests
│   │       └── services/
│   │           ├── libraryService.ts
│   │           └── libraryService.test.ts
│   └── shared/
│       └── utils/
│           ├── dateUtils.ts
│           └── dateUtils.test.ts
```

### Test Helpers

**Create reusable test utilities:**

```typescript
// tests/helpers/db.ts
export async function createTestUser(data: Partial<User> = {}) {
  return await db.user.create({
    data: {
      email: data.email || `test-${Date.now()}@example.com`,
      hashedPassword: await hash(data.password || 'password123'),
      ...data
    }
  });
}

export async function cleanupTestData(userIds: string[]) {
  await db.libraryItem.deleteMany({ where: { userId: { in: userIds } } });
  await db.user.deleteMany({ where: { id: { in: userIds } } });
}

// tests/helpers/auth.ts
export async function createSessionCookie(user: User) {
  const session = await createSession(user.id);
  return `session=${session.token}; Path=/; HttpOnly`;
}

// tests/helpers/fixtures.ts
export const mockContent = {
  book: {
    id: '1',
    title: 'Test Book',
    author: 'Test Author',
    type: 'BOOK' as const,
    isbn: '9780131103627'
  },
  article: {
    id: '2',
    title: 'Test Article',
    url: 'https://example.com/article',
    type: 'ARTICLE' as const
  }
};
```

---

## Common Testing Scenarios

### Testing Authentication

```typescript
// E2E: Full authentication flow
test('user can login and access protected pages', async ({ page }) => {
  await page.goto('/login');
  await page.fill('input[name="email"]', 'test@example.com');
  await page.fill('input[name="password"]', 'password123');
  await page.click('button[type="submit"]');

  await expect(page).toHaveURL('/');
  await expect(page.locator('text=My Library')).toBeVisible();
});

// Integration: API authentication
test('POST /api/auth/login sets session cookie', async () => {
  const response = await request(app)
    .post('/api/auth/login')
    .send({ email: 'test@example.com', password: 'password123' });

  expect(response.headers['set-cookie']).toBeDefined();
  expect(response.headers['set-cookie'][0]).toContain('session=');
});
```

### Testing Metadata Extraction

```typescript
// Integration: Full metadata extraction
test('extractMetadataFromURL fetches and parses URL', async () => {
  const metadata = await extractMetadataFromURL('https://example.com/article');

  expect(metadata.title).toBeDefined();
  expect(metadata.url).toBe('https://example.com/article');
});

// Unit: ISBN extraction
test('extractISBN handles various formats', () => {
  expect(extractISBN('978-0-13-110362-7')).toBe('9780131103627');
  expect(extractISBN('ISBN: 9780131103627')).toBe('9780131103627');
});
```

### Testing Database Operations

```typescript
// Integration: CRUD operations
test('library service CRUD operations', async () => {
  // Create
  const item = await libraryService.addToLibrary({
    userId: testUser.id,
    contentId: testContent.id
  });
  expect(item).toBeDefined();

  // Read
  const items = await libraryService.getUserLibrary(testUser.id);
  expect(items).toHaveLength(1);

  // Update
  await libraryService.updateStatus(item.id, 'READING');
  const updated = await libraryService.getItem(item.id);
  expect(updated.status).toBe('READING');

  // Delete
  await libraryService.removeFromLibrary(item.id);
  const remaining = await libraryService.getUserLibrary(testUser.id);
  expect(remaining).toHaveLength(0);
});
```

---

## Debugging Test Failures

### Playwright Debugging

```bash
# Run with UI mode (best for debugging)
npm run test:ui

# Run with headed browser
npm run test:headed

# Debug specific test
npm run test:debug -- tests/e2e/auth.spec.ts

# View test report after failure
npm run test:report
```

**Playwright Inspector:**
- Set breakpoints with `await page.pause()`
- Step through actions
- Inspect page state
- View screenshots/videos of failures

### Common Playwright Issues

**Issue:** Element not found
```typescript
// ❌ Bad: Flaky selector
await page.click('button');

// ✅ Good: Specific selector
await page.click('button[type="submit"]');
await page.click('button:has-text("Login")');
await page.click('[data-testid="login-button"]');
```

**Issue:** Timing problems
```typescript
// ❌ Bad: Race condition
await page.click('button');
expect(await page.textContent('.result')).toBe('Success');

// ✅ Good: Wait for element
await page.click('button');
await expect(page.locator('.result')).toHaveText('Success');
```

### Vitest Debugging

```typescript
// Add debug logging
test('some test', () => {
  console.log('Current state:', someValue);
  expect(someValue).toBe(expectedValue);
});

// Use test.only to run single test
test.only('debug this test', () => {
  // ...
});

// Skip other tests
test.skip('skip this test', () => {
  // ...
});
```

---

## Best Practices Summary

### General Testing Principles

✅ **DO:**
- Write tests that match the testing hierarchy
- Test behavior, not implementation details
- Use meaningful test names that describe what's being tested
- Clean up test data in afterEach
- Mock external services (APIs, email, etc.)
- Test both happy paths and error cases
- Use data-testid for reliable selectors
- Keep tests independent (don't rely on test order)

❌ **DON'T:**
- Don't test framework code
- Don't test third-party libraries
- Don't write flaky tests (random failures)
- Don't share state between tests
- Don't use sleep/setTimeout (use waitFor instead)
- Don't test private methods directly
- Don't skip writing tests for "simple" code

### 🚨 CRITICAL: No Generic Wait Patterns

**NEVER use these anti-patterns:**

```typescript
// ❌ BANNED - DO NOT USE
await page.waitForLoadState('networkidle');
await page.waitForTimeout(1000);
await page.waitForTimeout(500); // Even for "hydration"
```

**Why these are bad:**
- ⏱️ **Arbitrary delays** - No guarantee action completed
- 🐌 **Slows tests** - Wastes time on unnecessary waits
- 🎲 **Race conditions** - Tests may pass/fail randomly
- 🐛 **Masks bugs** - Hides real timing issues in the app
- 📝 **Poor diagnostics** - Failures don't show what didn't happen

**Instead, use specific element assertions:**

```typescript
// ✅ CORRECT - Wait for specific UI state
await expect(page.locator('[data-testid="feed"]')).toBeVisible();
await expect(button).toHaveText('Success');
await expect(button).toBeEnabled();
await expect(loading).not.toBeVisible();
await expect(page).toHaveURL('/profile');

// ✅ For state changes after actions
await button.click();
await expect(button).toHaveText('Completed'); // Proves action finished
```

**Real-world example from our codebase:**

```typescript
// ❌ BEFORE - Unreliable
await addToLibraryButton.click();
await page.waitForLoadState('networkidle'); // Too vague!
const inLibrary = await isContentInLibraryViaAPI(page, contentId);
expect(inLibrary).toBe(true); // FAILS - checked too early

// ✅ AFTER - Reliable
await addToLibraryButton.click();
// Wait for button title to change (proves action completed)
const removeButton = page.locator('button[title="Remove from library"]');
await expect(removeButton).toBeVisible({ timeout: 10000 });
const inLibrary = await isContentInLibraryViaAPI(page, contentId);
expect(inLibrary).toBe(true); // PASSES ✅
```

**Exception (Last Resort Only):**

If there's a legitimate SolidJS hydration issue that can't be solved with element assertions:

```typescript
// ⚠️ ONLY if absolutely necessary - with clear justification
// TODO: Fix hydration race in Button component (ticket #123)
await page.waitForFunction(() => {
  const button = document.querySelector('button');
  return button && !button.hasAttribute('disabled');
}, { timeout: 5000 });
```

**This rule is enforced to ensure:**
- ⚡ Faster test execution
- 🎯 More reliable tests
- 🐛 Better error diagnostics
- 📖 Self-documenting test intent

---

### Playwright-Specific

✅ **DO:**
- Use `await expect().toBeVisible()` for async assertions
- Add `data-testid` attributes for test stability
- Use `page.waitForURL()` after navigation
- Wait for specific element state changes, not arbitrary timeouts
- Use `test.describe` to group related tests
- Use `beforeEach` for common setup

❌ **DON'T:**
- **Don't use `waitForLoadState('networkidle')` or `waitForTimeout()`** (see above)
- Don't rely on CSS selectors that might change
- Don't test with real external APIs
- Don't ignore warnings about deprecated methods

### SolidJS-Specific

✅ **DO:**
- Use `@solidjs/testing-library` for component tests
- Test reactive updates with signals
- Clean up effects and listeners
- Test with realistic signal updates

❌ **DON'T:**
- Don't use React testing patterns
- Don't test Solid internals
- Don't forget to clean up subscriptions

---

## Quick Reference

### Running Tests

```bash
# Smoke tests (fast)
npm test -- tests/smoke

# Unit tests
npm test -- src/**/*.test.ts

# Integration tests
npm test -- tests/integration

# E2E tests (Playwright)
npm test                    # Headless
npm run test:ui             # UI mode (recommended)
npm run test:headed         # Headed browser
npm run test:debug          # Debug mode

# Run specific file
npm test -- auth.spec.ts

# Watch mode
npm test -- --watch
```

### Test Coverage

```bash
# Generate coverage report
npm test -- --coverage

# View coverage in browser
open coverage/index.html
```

---

**When to Use This Skill:**
- Writing any type of test
- Debugging test failures
- Improving test coverage
- Setting up test infrastructure
- Understanding testing hierarchy
- Deciding what type of test to write
- Working with Playwright
- Testing SolidJS components

**Related Files:**
- `playwright.config.ts` - Playwright configuration
- `vitest.config.ts` - Vitest configuration
- `tests/` - Test directory structure
- `.github/workflows/` - CI/CD test automation
