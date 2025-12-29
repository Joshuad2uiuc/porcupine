# Linting Standards for API Routes

## Overview

API routes follow the same linting standards as frontend code, with additional rules specific to backend security and error handling.

---

## Linting Commands

### Basic Linting

```bash
# Check for issues
npm run lint

# Auto-fix issues
npm run lint:fix
```

### Enhanced Linting

```bash
# Run all checks (includes security, a11y, imports)
npm run lint:enhanced

# Auto-fix enhanced issues
npm run lint:enhanced:fix
```

### Specific Checks

```bash
# Security-focused linting
npm run lint:security

# Import organization
npm run lint:imports

# Type checking
npm run typecheck
```

---

## API-Specific Linting Rules

### 1. No Console.log - Use Logger

```typescript
// ❌ WRONG
export async function POST(event: APIEvent) {
    console.log('Creating content:', body);  // Linter error
    const content = await db.content.create({ data: body });
    return json({ data: content });
}

// ✅ CORRECT
import { logger } from '~/shared/utils/logger';

export async function POST(event: APIEvent) {
    logger.info('Creating content', { body });
    const content = await db.content.create({ data: body });
    return json({ data: content });
}
```

**Rule:** `no-console`
**Why:** Console logs are not structured, not searchable, and leak into production

---

### 2. Promise Handling - Critical for API Routes

```typescript
// ❌ WRONG - Floating promise
export async function POST(event: APIEvent) {
    db.activityLog.create({ data: { action: 'create_content' } });  // Linter error!
    const content = await db.content.create({ data: body });
    return json({ data: content });
}

// ✅ CORRECT - Await the promise
export async function POST(event: APIEvent) {
    await db.activityLog.create({ data: { action: 'create_content' } });
    const content = await db.content.create({ data: body });
    return json({ data: content });
}

// ✅ ALSO CORRECT - Use void if fire-and-forget
export async function POST(event: APIEvent) {
    void db.activityLog.create({ data: { action: 'create_content' } });
    const content = await db.content.create({ data: body });
    return json({ data: content });
}

// ✅ BEST - Handle in background with error catching
export async function POST(event: APIEvent) {
    db.activityLog.create({ data: { action: 'create_content' } })
        .catch(err => logger.error('Failed to log activity', { err }));

    const content = await db.content.create({ data: body });
    return json({ data: content });
}
```

**Rule:** `@typescript-eslint/no-floating-promises`
**Why:** Unhandled promise rejections can crash the server or cause silent failures

---

### 3. No Magic Numbers - Use Constants

```typescript
// ❌ WRONG
export async function GET(event: APIEvent) {
    const content = await db.content.findMany({
        take: 20,  // Linter error: magic number
        skip: (page - 1) * 20,  // Linter error: magic number
    });
    return json({ data: content });
}

// ✅ CORRECT
const DEFAULT_PAGE_SIZE = 20;
const MAX_PAGE_SIZE = 100;

export async function GET(event: APIEvent) {
    const content = await db.content.findMany({
        take: DEFAULT_PAGE_SIZE,
        skip: (page - 1) * DEFAULT_PAGE_SIZE,
    });
    return json({ data: content });
}
```

**Rule:** `no-magic-numbers`
**Why:** Named constants make code self-documenting and easier to maintain
**Exceptions:** 0, 1, -1, HTTP status codes (200, 404, etc.)

---

### 4. Explicit Return Types

```typescript
// ❌ WRONG - Implicit return type
export async function GET(event: APIEvent) {  // Linter warning
    const content = await db.content.findMany();
    return json({ data: content });
}

// ✅ CORRECT - Explicit return type
export async function GET(event: APIEvent): Promise<Response> {
    const content = await db.content.findMany();
    return json({ data: content });
}
```

**Rule:** `@typescript-eslint/explicit-function-return-type`
**Why:** Explicit types catch errors early and document API contracts

---

### 5. No `any` Type

```typescript
// ❌ WRONG
export async function POST(event: APIEvent): Promise<Response> {
    const body: any = await event.request.json();  // Linter error
    const content = await db.content.create({ data: body });
    return json({ data: content });
}

// ✅ CORRECT - Use proper types
import type { Prisma } from '@prisma/client';

export async function POST(event: APIEvent): Promise<Response> {
    const body: unknown = await event.request.json();

    // Validate instead of using 'any'
    const validated = createContentSchema.parse(body);

    const content = await db.content.create({
        data: validated as Prisma.ContentCreateInput,
    });
    return json({ data: content });
}
```

**Rule:** `@typescript-eslint/no-explicit-any`
**Why:** `any` defeats type safety, use `unknown` and validate instead

---

### 6. Error Handling Required

```typescript
// ❌ WRONG - No error handling
export async function GET(event: APIEvent): Promise<Response> {
    const user = event.locals.user;
    const content = await db.content.findMany({
        where: { userId: user.id },
    });
    return json({ data: content });
}

// ✅ CORRECT - Proper error handling
export async function GET(event: APIEvent): Promise<Response> {
    try {
        const user = event.locals.user;
        if (!user) {
            return json({ error: 'Unauthorized' }, { status: 401 });
        }

        const content = await db.content.findMany({
            where: { userId: user.id },
        });

        return json({ data: content });
    } catch (error) {
        logger.error('Error fetching content', { error });
        return json({ error: 'Internal server error' }, { status: 500 });
    }
}
```

**Why:** API routes must handle all errors gracefully and return appropriate responses

---

## Security Linting

### Security-Focused Rules

```bash
npm run lint:security
```

**Checks for:**
- SQL injection risks (when building raw queries)
- XSS vulnerabilities
- Insecure randomness
- Hardcoded secrets
- Unsafe regex patterns

### Example: SQL Injection Prevention

```typescript
// ❌ DANGEROUS - SQL injection risk
export async function GET(event: APIEvent): Promise<Response> {
    const searchTerm = new URL(event.request.url).searchParams.get('search');

    // DON'T DO THIS - Even with Prisma, raw queries are risky
    const results = await db.$queryRaw`
        SELECT * FROM content WHERE title LIKE '%${searchTerm}%'
    `;  // Security warning!

    return json({ data: results });
}

// ✅ SAFE - Use Prisma's query builder
export async function GET(event: APIEvent): Promise<Response> {
    const searchTerm = new URL(event.request.url).searchParams.get('search');

    const results = await db.content.findMany({
        where: {
            title: {
                contains: searchTerm || '',
                mode: 'insensitive',
            },
        },
    });

    return json({ data: results });
}
```

### Example: No Hardcoded Secrets

```typescript
// ❌ WRONG - Hardcoded secret
const API_KEY = 'sk_live_abc123def456';  // Linter error!

// ✅ CORRECT - Use environment variables
const API_KEY = process.env.GOOGLE_BOOKS_API_KEY;

if (!API_KEY) {
    throw new Error('GOOGLE_BOOKS_API_KEY environment variable is required');
}
```

---

## Import Organization

### Auto-Fix Import Order

```bash
npm run lint:imports
```

**Import Order:**
1. SolidStart core
2. External dependencies
3. Internal absolute imports
4. Internal relative imports
5. Type imports

**Example:**

```typescript
// ✅ CORRECT - Properly organized
import { json } from '@solidjs/router';
import type { APIEvent } from '@solidjs/start/server';

import { z } from 'zod';

import { db } from '~/lib/db';
import { logger } from '~/shared/utils/logger';
import { createContentSchema } from '~/shared/validation/schemas/content.schemas';

import { contentService } from '../services/contentService';

import type { Content } from '@prisma/client';
```

---

## TypeScript Strict Mode

### Type Safety Rules for APIs

```typescript
// ❌ WRONG - Implicit any in parameters
const processData = (data) => {  // Linter error
    return data.map(item => item.value);  // Linter error
};

// ✅ CORRECT - Explicit types
import type { Content } from '@prisma/client';

const processData = (data: Content[]): string[] => {
    return data.map(item => item.title);
};

// ❌ WRONG - Unsafe type assertion
const body = await event.request.json() as CreateContentInput;  // Risky!

// ✅ CORRECT - Validate instead of asserting
const body = await event.request.json();
const validated = createContentSchema.parse(body);  // Type-safe validation
```

**Rules:**
- `@typescript-eslint/no-explicit-any` - No `any` types
- `@typescript-eslint/explicit-function-return-type` - Explicit return types
- `@typescript-eslint/no-unsafe-*` - Prevent unsafe type operations

---

## API Route Pre-Commit Checklist

Before committing API route code:

```bash
# 1. Fix linting issues
npm run lint:fix

# 2. Type check
npm run typecheck

# 3. Enhanced linting (security + all rules)
npm run lint:enhanced

# 4. Test (if tests exist)
npm test
```

---

## Common Linting Errors in API Routes

### Error: "Promise returned is ignored"

```typescript
// ❌ Problem
db.activityLog.create({ data });  // Floating promise

// ✅ Solutions
await db.activityLog.create({ data });
// OR
void db.activityLog.create({ data });
// OR
db.activityLog.create({ data }).catch(handleError);
```

### Error: "console is not allowed"

```typescript
// ❌ Problem
console.log('Debug info');

// ✅ Solution
logger.debug('Debug info');
```

### Error: "Magic number detected"

```typescript
// ❌ Problem
if (items.length > 100) {

// ✅ Solution
const MAX_ITEMS = 100;
if (items.length > MAX_ITEMS) {
```

### Error: "Missing return type"

```typescript
// ❌ Problem
export async function GET(event: APIEvent) {

// ✅ Solution
export async function GET(event: APIEvent): Promise<Response> {
```

---

## Disabling Rules (Use Sparingly!)

### When Necessary

```typescript
// Disable for single line
// eslint-disable-next-line no-console
console.log('Critical debug info');

// Disable for block
/* eslint-disable @typescript-eslint/no-explicit-any */
function legacyIntegration(data: any) {
    // Third-party API requires any
}
/* eslint-enable @typescript-eslint/no-explicit-any */
```

**Guidelines:**
- ⚠️ Add comment explaining WHY
- ⚠️ Keep scope narrow
- ⚠️ Never disable security rules
- ⚠️ Get team review for file-level disables

---

## ESLint Configuration for API Routes

The project uses:
- **ESLint 9+** - Latest version
- **Flat Config** - Modern `eslint.config.js`
- **TypeScript ESLint** - Type-aware linting
- **Security Plugin** - Security-focused rules

**Location:** `/eslint.config.js`

---

## Benefits of Linting API Routes

1. **Security** - Catches vulnerabilities early
2. **Reliability** - Prevents runtime errors
3. **Consistency** - Uniform code style
4. **Maintainability** - Easier to read and modify
5. **Type Safety** - Leverages TypeScript fully
6. **Error Prevention** - Catches promise handling issues

---

## Related Resources

- [TypeScript API Standards](typescript-api-standards.md) - Type safety best practices
- [Error Handling](error-handling.md) - Error handling patterns
- [Complete Examples](complete-examples.md) - See linting in action
