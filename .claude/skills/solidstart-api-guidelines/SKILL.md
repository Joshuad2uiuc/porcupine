---
name: solidstart-api-guidelines
description: Backend API development guide for SolidStart/TypeScript applications using file-based API routes. Covers route handlers, Prisma database access, Zod validation, error handling, authentication middleware, service layer patterns, TypeScript best practices, and linting standards. Use when creating API routes, handling requests, database operations, validation, middleware, or working with backend code.
---

# SolidStart API Development Guidelines

## Purpose

Establish consistency and best practices for API development in the Porcupine Web project using SolidStart's file-based API routes with TypeScript, Prisma ORM, and Zod validation.

## When to Use This Skill

Automatically activates when working on:
- Creating or modifying API routes/endpoints
- Building service layer business logic
- Implementing authentication/authorization
- Database operations with Prisma
- Input validation with Zod
- Error handling and logging
- Middleware for request processing
- Backend testing and refactoring

---

## Quick Start

### New API Endpoint Checklist

- [ ] **Route File**: Create in `src/routes/api/` directory
- [ ] **HTTP Methods**: Export GET, POST, PUT, DELETE functions
- [ ] **Validation**: Zod schema for request body/params
- [ ] **Service Layer**: Business logic in `src/lib/services/`
- [ ] **Database**: Use Prisma client from `src/lib/db.ts`
- [ ] **Authentication**: Check `event.locals.user` for auth
- [ ] **Error Handling**: Try/catch with proper error responses
- [ ] **Logging**: Use logger utility for errors
- [ ] **Type Safety**: Explicit TypeScript types
- [ ] **Linting**: Run lint before committing

---

## Architecture Overview

### SolidStart API Request Flow

```
HTTP Request
    ↓
Middleware (src/middleware.ts)
    ↓
API Route Handler (src/routes/api/**/*.ts)
    ↓
Validation (Zod)
    ↓
Service Layer (src/lib/services/)
    ↓
Database (Prisma via src/lib/db.ts)
    ↓
Response
```

**Key Principle:** Separate concerns - routes handle HTTP, services handle business logic, Prisma handles data.

---

## Directory Structure

```
src/
├── routes/
│   └── api/
│       ├── auth/
│       │   ├── login.ts          # POST /api/auth/login
│       │   ├── logout.ts         # POST /api/auth/logout
│       │   └── signup.ts         # POST /api/auth/signup
│       ├── content/
│       │   ├── index.ts          # GET /api/content, POST /api/content
│       │   ├── [id].ts           # GET/PUT/DELETE /api/content/:id
│       │   └── import.ts         # POST /api/content/import
│       ├── library/
│       │   └── index.ts          # GET/POST /api/library
│       └── ...
│
├── lib/
│   ├── db.ts                     # Prisma client singleton
│   ├── auth.ts                   # Auth utilities
│   ├── authMiddleware.ts         # Auth middleware helpers
│   ├── responseHelpers.ts        # Response utilities
│   ├── rateLimit.ts              # Rate limiting
│   └── services/
│       └── contentService.ts     # Business logic
│
├── shared/
│   ├── validation/
│   │   └── schemas/
│   │       ├── auth.schemas.ts   # Auth validation
│       │       └── content.schemas.ts  # Content validation
│   └── utils/
│       ├── errorHandling.ts      # Error utilities
│       └── logger.ts             # Logging utility
│
└── middleware.ts                 # Global auth middleware
```

---

## Core Principles

### 1. File-Based API Routes

```typescript
// src/routes/api/content/index.ts

import { json } from '@solidjs/router';
import type { APIEvent } from '@solidjs/start/server';
import { db } from '~/lib/db';
import { contentSchema } from '~/shared/validation/schemas/content.schemas';

// GET /api/content
export async function GET(event: APIEvent) {
    try {
        const user = event.locals.user;
        if (!user) {
            return json({ error: 'Unauthorized' }, { status: 401 });
        }

        const content = await db.content.findMany({
            where: { userId: user.id },
            orderBy: { createdAt: 'desc' },
        });

        return json({ data: content });
    } catch (error) {
        console.error('Error fetching content:', error);
        return json({ error: 'Internal server error' }, { status: 500 });
    }
}

// POST /api/content
export async function POST(event: APIEvent) {
    try {
        const user = event.locals.user;
        if (!user) {
            return json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await event.request.json();
        const validated = contentSchema.parse(body);

        const content = await db.content.create({
            data: {
                ...validated,
                userId: user.id,
            },
        });

        return json({ data: content }, { status: 201 });
    } catch (error) {
        if (error instanceof z.ZodError) {
            return json({ error: 'Validation failed', details: error.errors }, { status: 400 });
        }
        console.error('Error creating content:', error);
        return json({ error: 'Internal server error' }, { status: 500 });
    }
}
```

### 2. Always Validate Input with Zod

```typescript
import { z } from 'zod';

// Define validation schema
const createContentSchema = z.object({
    title: z.string().min(1).max(500),
    url: z.string().url().optional(),
    author: z.string().max(255).optional(),
    contentType: z.enum(['ARTICLE', 'BOOK', 'PAPER', 'VIDEO', 'PODCAST']),
});

// Use in route
export async function POST(event: APIEvent) {
    const body = await event.request.json();

    // Validate
    const result = createContentSchema.safeParse(body);
    if (!result.success) {
        return json({
            error: 'Validation failed',
            details: result.error.errors,
        }, { status: 400 });
    }

    // Use validated data
    const validatedData = result.data;
    // ...
}
```

### 3. Use Prisma Client from Singleton

```typescript
// src/lib/db.ts
import { PrismaClient } from '@prisma/client';

const globalForPrisma = global as unknown as { prisma: PrismaClient };

export const db =
    globalForPrisma.prisma ||
    new PrismaClient({
        log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
    });

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = db;

// Usage in route
import { db } from '~/lib/db';

const users = await db.user.findMany();
```

### 4. Authentication via Middleware

```typescript
// src/middleware.ts - Global middleware
import { createMiddleware } from '@solidjs/start/middleware';
import { getUser } from '~/lib/auth';

export default createMiddleware({
    onRequest: async (event) => {
        // Check if route is protected
        if (event.request.url.startsWith('/api/') && !isPublicRoute(event.request.url)) {
            const user = await getUser(event.request);
            if (!user) {
                return new Response('Unauthorized', { status: 401 });
            }
            event.locals.user = user;
        }
    },
});

// Access user in route
export async function GET(event: APIEvent) {
    const user = event.locals.user;  // Set by middleware
    if (!user) {
        return json({ error: 'Unauthorized' }, { status: 401 });
    }
    // ...
}
```

### 5. Service Layer for Business Logic

```typescript
// src/lib/services/contentService.ts
import { db } from '~/lib/db';
import type { Content, Prisma } from '@prisma/client';

export const contentService = {
    /**
     * Find content by ID
     */
    async findById(id: number): Promise<Content | null> {
        return db.content.findUnique({
            where: { id },
        });
    },

    /**
     * Create new content with metadata extraction
     */
    async create(data: Prisma.ContentCreateInput): Promise<Content> {
        // Business logic here
        const content = await db.content.create({ data });
        return content;
    },

    /**
     * Update content
     */
    async update(id: number, data: Prisma.ContentUpdateInput): Promise<Content> {
        return db.content.update({
            where: { id },
            data,
        });
    },
};

// Usage in route
import { contentService } from '~/lib/services/contentService';

export async function GET(event: APIEvent) {
    const id = parseInt(event.params.id);
    const content = await contentService.findById(id);
    // ...
}
```

### 6. Error Handling and Logging

```typescript
import { logger } from '~/shared/utils/logger';

export async function POST(event: APIEvent) {
    try {
        // Operation
        const result = await riskyOperation();
        return json({ data: result });
    } catch (error) {
        // Log error
        logger.error('Failed to process request', {
            error,
            userId: event.locals.user?.id,
            path: event.request.url,
        });

        // Return appropriate error response
        if (error instanceof ValidationError) {
            return json({ error: error.message }, { status: 400 });
        }

        if (error instanceof NotFoundError) {
            return json({ error: 'Resource not found' }, { status: 404 });
        }

        // Generic error
        return json({ error: 'Internal server error' }, { status: 500 });
    }
}
```

### 7. TypeScript Strict Typing

```typescript
import type { APIEvent } from '@solidjs/start/server';
import type { Content } from '@prisma/client';

// Explicit return types
export async function GET(event: APIEvent): Promise<Response> {
    const content: Content[] = await db.content.findMany();
    return json({ data: content });
}

// Type request params
interface GetContentParams {
    id: string;
}

export async function GET(event: APIEvent): Promise<Response> {
    const params = event.params as GetContentParams;
    const id = parseInt(params.id, 10);
    // ...
}
```

---

## Common Imports

```typescript
// SolidStart
import { json } from '@solidjs/router';
import type { APIEvent } from '@solidjs/start/server';

// Validation
import { z } from 'zod';

// Database
import { db } from '~/lib/db';
import type { Prisma, Content, User } from '@prisma/client';

// Services
import { contentService } from '~/lib/services/contentService';

// Utils
import { logger } from '~/shared/utils/logger';
import { handleApiError } from '~/shared/utils/errorHandling';

// Validation Schemas
import { createContentSchema } from '~/shared/validation/schemas/content.schemas';
```

---

## HTTP Status Codes Quick Reference

| Code | Use Case | Example |
|------|----------|---------|
| 200 | Success | GET request successful |
| 201 | Created | POST created new resource |
| 204 | No Content | DELETE successful |
| 400 | Bad Request | Validation failed |
| 401 | Unauthorized | Not logged in |
| 403 | Forbidden | Logged in but no permission |
| 404 | Not Found | Resource doesn't exist |
| 409 | Conflict | Duplicate resource |
| 500 | Server Error | Unhandled error |

---

## Linting Requirements

### Pre-Commit Checks

```bash
# 1. Run linter
npm run lint:fix

# 2. Type checking
npm run typecheck

# 3. Enhanced linting
npm run lint:enhanced
```

### Key Linting Rules for API Routes

- **No console.log** - Use `logger` utility instead
- **Promise handling** - All promises must be awaited or caught
- **No magic numbers** - Use named constants
- **Explicit types** - No `any` types
- **Error handling** - All try blocks must have catch

**[📖 Complete Guide: resources/linting-standards.md](resources/linting-standards.md)**

---

## Topic Guides

### 🛣️ Route Handlers

**File-based routing patterns:**
- Index routes for resource collections
- Dynamic routes for single resources
- HTTP method handlers (GET, POST, PUT, DELETE)
- Request/response patterns

**[📖 Complete Guide: resources/route-handlers.md](resources/route-handlers.md)**

---

### 🗄️ Database Operations

**Prisma patterns:**
- Query optimization
- Transactions
- Relations and includes
- Error handling
- Performance monitoring

**[📖 Complete Guide: resources/database-operations.md](resources/database-operations.md)**

---

### ✅ Validation

**Zod schema patterns:**
- Request body validation
- Query parameter validation
- Custom validators
- Error formatting

**[📖 Complete Guide: resources/validation-patterns.md](resources/validation-patterns.md)**

---

### 🔐 Authentication & Authorization

**Auth patterns:**
- Middleware-based auth
- Session management
- Role-based access control
- API key authentication

**[📖 Complete Guide: resources/auth-and-security.md](resources/auth-and-security.md)**

---

### 🔧 Service Layer

**Business logic organization:**
- Service pattern
- Transaction management
- Error handling
- Testing services

**[📖 Complete Guide: resources/service-layer.md](resources/service-layer.md)**

---

### ⚠️ Error Handling

**Error patterns:**
- Custom error classes
- Error logging
- Error responses
- Debugging strategies

**[📖 Complete Guide: resources/error-handling.md](resources/error-handling.md)**

---

### 📘 TypeScript Standards

**Type safety:**
- API event types
- Prisma types
- Request/response types
- Generic patterns

**[📖 Complete Guide: resources/typescript-api-standards.md](resources/typescript-api-standards.md)**

---

### 📋 Linting Standards

**Code quality:**
- ESLint rules for API routes
- Security linting
- Promise handling
- Import organization

**[📖 Complete Guide: resources/linting-standards.md](resources/linting-standards.md)**

---

### 🧪 Testing

**Testing strategies:**
- Unit testing services
- Integration testing routes
- Mocking Prisma
- Test data management

**[📖 Complete Guide: resources/testing-guide.md](resources/testing-guide.md)**

---

### 📚 Complete Examples

**Full working examples:**
- CRUD API endpoints
- Authentication flow
- File upload handling
- Pagination and filtering
- Batch operations

**[📖 Complete Guide: resources/complete-examples.md](resources/complete-examples.md)**

---

## Navigation Guide

| Need to... | Read this resource |
|------------|-------------------|
| Create API routes | [route-handlers.md](resources/route-handlers.md) |
| Query database | [database-operations.md](resources/database-operations.md) |
| Validate input | [validation-patterns.md](resources/validation-patterns.md) |
| Handle auth | [auth-and-security.md](resources/auth-and-security.md) |
| Organize business logic | [service-layer.md](resources/service-layer.md) |
| Handle errors | [error-handling.md](resources/error-handling.md) |
| TypeScript types | [typescript-api-standards.md](resources/typescript-api-standards.md) |
| Linting and code quality | [linting-standards.md](resources/linting-standards.md) |
| Write tests | [testing-guide.md](resources/testing-guide.md) |
| See full examples | [complete-examples.md](resources/complete-examples.md) |

---

## API Route Template (Quick Copy)

```typescript
// src/routes/api/my-resource/[id].ts
import { json } from '@solidjs/router';
import type { APIEvent } from '@solidjs/start/server';
import { z } from 'zod';
import { db } from '~/lib/db';
import { logger } from '~/shared/utils/logger';

const updateSchema = z.object({
    title: z.string().min(1),
    description: z.string().optional(),
});

// GET /api/my-resource/:id
export async function GET(event: APIEvent): Promise<Response> {
    try {
        const user = event.locals.user;
        if (!user) {
            return json({ error: 'Unauthorized' }, { status: 401 });
        }

        const id = parseInt(event.params.id, 10);
        const resource = await db.myResource.findUnique({
            where: { id },
        });

        if (!resource) {
            return json({ error: 'Not found' }, { status: 404 });
        }

        return json({ data: resource });
    } catch (error) {
        logger.error('Error fetching resource', { error, id: event.params.id });
        return json({ error: 'Internal server error' }, { status: 500 });
    }
}

// PUT /api/my-resource/:id
export async function PUT(event: APIEvent): Promise<Response> {
    try {
        const user = event.locals.user;
        if (!user) {
            return json({ error: 'Unauthorized' }, { status: 401 });
        }

        const id = parseInt(event.params.id, 10);
        const body = await event.request.json();

        const result = updateSchema.safeParse(body);
        if (!result.success) {
            return json({
                error: 'Validation failed',
                details: result.error.errors,
            }, { status: 400 });
        }

        const updated = await db.myResource.update({
            where: { id },
            data: result.data,
        });

        return json({ data: updated });
    } catch (error) {
        logger.error('Error updating resource', { error, id: event.params.id });
        return json({ error: 'Internal server error' }, { status: 500 });
    }
}

// DELETE /api/my-resource/:id
export async function DELETE(event: APIEvent): Promise<Response> {
    try {
        const user = event.locals.user;
        if (!user) {
            return json({ error: 'Unauthorized' }, { status: 401 });
        }

        const id = parseInt(event.params.id, 10);

        await db.myResource.delete({
            where: { id },
        });

        return new Response(null, { status: 204 });
    } catch (error) {
        logger.error('Error deleting resource', { error, id: event.params.id });
        return json({ error: 'Internal server error' }, { status: 500 });
    }
}
```

---

## Anti-Patterns to Avoid

❌ Business logic in route handlers
❌ Missing input validation
❌ No error handling
❌ Direct `console.log` instead of logger
❌ Using `any` types
❌ Unhandled promises
❌ Missing authentication checks
❌ No TypeScript types on functions

---

## Related Skills

- **solidjs-dev-guidelines**: Frontend patterns that consume these APIs
- **error-tracking**: Error tracking integration (if using Sentry)

---

**Skill Status**: Modular structure with progressive loading for optimal context management
