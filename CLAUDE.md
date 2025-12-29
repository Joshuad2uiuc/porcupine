# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## IMPORTANT RULES AND RESTRICTIONS

1. **DO NOT START SERVERS**: Never start your own server. The user manages their development server. Do not run `npm run dev`, `npm start`, or any server-starting commands unless specifically requested.

2. **NO GIT COMMANDS**: Never run git commands (git add, git commit, git push, etc.) unless explicitly asked by the user.

3. **ASK BEFORE RUNNING**: Ask the user before running commands that might affect system state or require long-running processes.

4. **NO FRONTEND QA**: Do not try to run tests or perform QA for frontend components since you cannot interact with the browser. Focus on code implementation and backend testing only.

## Quick Reference

**For setup, commands, and general project info**: See [README.md](./README.md)

**Project**: Porcupine Web - Reading management platform
**Framework**: SolidStart v1.1.1 with SolidJS v1.9.3
**Database**: PostgreSQL + Prisma ORM v6.13.0
**State**: Zustand + Immer middleware

## Architecture Patterns

### Directory Structure

```
src/
├── features/               # Domain modules (auth, library, content, etc.)
├── routes/                 # File-based routing
│   └── api/               # API endpoints
├── shared/
│   ├── components/        # Reusable UI
│   ├── stores/            # Zustand state (contentStore.ts)
│   ├── validation/        # Zod schemas (manual + auto-generated)
│   ├── styles/            # Tailwind patterns
│   └── utils/             # Helper functions
├── lib/                   # Core utilities (db.ts, auth.ts)
└── middleware.ts          # Global authentication
```

### State Management (Zustand + Immer)

Main store: `src/shared/stores/contentStore.ts`

```typescript
// Creating a store with Immer
const store = create<State>()(
  devtools(
    immer((set) => ({
      items: [],
      actions: {
        addItem: (item) => set((state) => {
          state.items.push(item);  // Immer handles immutability
        })
      }
    }))
  )
);

// Using store in components with SolidJS selectors
export const useContentStore = createStoreSelectors(contentStore);

// In components - granular selectors
const content = useContentStore.use.content();
const addToLibrary = useContentStore.use.actions().addToLibrary;
```

### Authentication Flow

- **Middleware**: `src/middleware.ts` processes all requests
- **Session-based**: HTTP-only cookies with session tokens
- **Route Classification**:
  - Public routes: `/api/auth/*`, `/login`, `/signup`, etc.
  - Protected routes: Everything else
  - SSR routes: `/_server/*` bypass middleware
- **User Context**: Attached to `event.locals.user` in route handlers

### Database (Prisma)

**Schema**: `prisma/schema.prisma`

**Key Models**:
- `User`: User accounts with roles (USER, MAINTAINER, ADMIN)
- `Content`: Articles, books, papers with metadata
- `Library` / `LibraryItem`: User's book library with reading status
- `Queue` / `QueueItem`: Reading queues (to-read lists)
- `List` / `ListItem`: Custom curated lists
- `Post`: User activity (read, queued, bought, etc.)
- `UserContentStatus`: Track reading progress (READING, PAUSED, COMPLETED, etc.)

**Client**: Always use the singleton from `src/lib/db.ts`

### Validation & Type Safety

**Manual Schemas** (`src/shared/validation/schemas/`):
- `auth.schemas.ts`: Login, registration, password reset
- `content.schemas.ts`: Content creation, update, import
- `user.schemas.ts`: User profile and settings

**Auto-Generated** (`src/shared/validation/generated/`):
- Generated from Prisma schema via `zod-prisma-types`
- Regenerates on migrations
- Includes input types, model types, partial types

**Constants** (`src/shared/constants/validation.ts`):
```typescript
MIN_PASSWORD_LENGTH = 8
MAX_PASSWORD_LENGTH = 128
MAX_TITLE_LENGTH = 500
MAX_URL_LENGTH = 2048
MAX_BULK_IMPORT_SIZE = 1000
DEFAULT_PAGE_SIZE = 20
```

**Usage**:
```typescript
import { z } from 'zod';
import { MIN_PASSWORD_LENGTH } from '~/shared/constants/validation';

const loginSchema = z.object({
  email: z.string().email('Invalid email format'),
  password: z.string().min(MIN_PASSWORD_LENGTH, 'Password too short')
});

type LoginData = z.infer<typeof loginSchema>;

const result = loginSchema.safeParse(input);
if (!result.success) {
  // Handle validation errors
}
```

### Tailwind Design System

**Pattern Library**: `src/shared/styles/tailwind-patterns.ts`

Use patterns instead of raw Tailwind classes:
```typescript
import { layouts, cards, typography, buttons } from '~/shared/styles/tailwind-patterns';

// Layouts
<div className={layouts.pageContainer}>
<div className={layouts.grids.cards}>
<div className={layouts.flex.spaceBetween}>
<div className={layouts.containers.reading}>

// Cards
<div className={cards.base}>
<div className={cards.interactive}>
<div className={cards.content}>

// Typography
<h1 className={typography.majorHeading}>
<h2 className={typography.sectionHeading}>
<p className={typography.body}>

// Buttons
<button className={`${buttons.base} ${buttons.primary} ${buttons.md}`}>
```

## Code Patterns

### SolidJS Component Pattern

```typescript
import { createSignal, createMemo, Show, For } from 'solid-js';
import type { Component } from 'solid-js';

interface MyComponentProps {
  title: string;
  items: Array<{ id: string; name: string }>;
  onSelect?: (id: string) => void;
}

const MyComponent: Component<MyComponentProps> = (props) => {
  // Signals for local state
  const [selected, setSelected] = createSignal<string | null>(null);

  // Memos for derived state
  const itemCount = createMemo(() => props.items.length);
  const hasItems = createMemo(() => itemCount() > 0);

  // Event handlers
  const handleClick = (id: string) => {
    setSelected(id);
    props.onSelect?.(id);
  };

  return (
    <div>
      <h2>{props.title}</h2>
      <p>Total: {itemCount()}</p>

      <Show when={hasItems()} fallback={<p>No items</p>}>
        <For each={props.items}>
          {(item) => (
            <button
              onClick={() => handleClick(item.id)}
              classList={{ selected: selected() === item.id }}
            >
              {item.name}
            </button>
          )}
        </For>
      </Show>
    </div>
  );
};

export default MyComponent;
```

### API Route Pattern

```typescript
import { db } from '~/lib/db';
import type { APIEvent } from '@solidjs/start/server';

export async function GET(event: APIEvent) {
  const user = event.locals.user;
  if (!user) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' }
    });
  }

  const items = await db.libraryItem.findMany({
    where: { userId: user.id },
    include: { content: true }
  });

  return new Response(JSON.stringify({ items }), {
    headers: { 'Content-Type': 'application/json' }
  });
}
```

## Naming Conventions

- **Components**: PascalCase (e.g., `QuickCreatePost.tsx`)
- **Utilities**: camelCase (e.g., `csvImport.ts`)
- **Types**: PascalCase interfaces/types (e.g., `LibraryItem`)
- **API Routes**: Kebab-case (e.g., `my-queues.ts`)

## Common Tasks

### Adding a New Feature
1. Create feature directory in `src/features/`
2. Add components, hooks, services as needed
3. Create routes in `src/routes/` if needed
4. Add API endpoints in `src/routes/api/`
5. Update types in `src/shared/types/` if needed
6. Add to state store if managing client state

### Working with Content
- Content is the core entity (books, articles, papers)
- Always check if content exists before creating duplicates
- Metadata extraction happens synchronously during content creation
- Associate content with users via Library, Queue, or List items

### Database Changes
1. Update `prisma/schema.prisma`
2. Create migration: `npx prisma migrate dev --name description`
3. Prisma Client auto-regenerates on migration

## Critical SolidJS Gotchas

### 1. NOT React
SolidJS is NOT React - don't use React patterns, hooks, or lifecycle methods.

### 2. Signal Unwrapping
Signals auto-unwrap in JSX but must be called as functions elsewhere:
```typescript
const [count, setCount] = createSignal(0);

// ✅ Correct - auto-unwraps in JSX
<div>{count()}</div>

// ✅ Correct - call as function outside JSX
const doubled = () => count() * 2;

// ❌ Wrong - doesn't unwrap automatically
console.log(count);  // Logs the signal, not the value
```

### 3. createMemo vs createEffect
```typescript
// ✅ Memo for derived state (returns value)
const fullName = createMemo(() => `${firstName()} ${lastName()}`);

// ✅ Effect for side effects (no return)
createEffect(() => {
  console.log('Count changed:', count());
});

// ❌ Wrong - effect shouldn't return values
const doubled = createEffect(() => count() * 2);
```

### 4. Control Flow Components
Use SolidJS control flow components, not JavaScript operators:
```typescript
// ✅ Correct - SolidJS control flow
<Show when={user()}>
  <div>{user()!.name}</div>
</Show>

<For each={items()}>
  {(item) => <div>{item.name}</div>}
</For>

// ❌ Wrong - loses fine-grained reactivity
{user() && <div>{user().name}</div>}
{items().map(item => <div>{item.name}</div>)}
```

### 5. Store Selectors
Always use `createStoreSelectors` wrapper for Zustand stores:
```typescript
// ✅ Correct - wrapped for SolidJS
const useContentStore = createStoreSelectors(contentStore);
const content = useContentStore.use.content();

// ❌ Wrong - raw Zustand (won't trigger updates)
const content = contentStore(state => state.content);
```

### 6. Reactive Scope
Reactive code only tracks dependencies in initial execution:
```typescript
// ✅ Correct - tracks count() dependency
createEffect(() => {
  if (count() > 5) {
    console.log('Greater than 5');
  }
});

// ❌ Wrong - doesn't track count() in setTimeout
createEffect(() => {
  setTimeout(() => {
    console.log(count());  // Not reactive!
  }, 1000);
});
```

## Other Gotchas

1. **Circular Dependencies**: Be careful with feature imports - use dynamic imports if needed
2. **Server vs Client**: SolidStart has separate contexts - check with `typeof window`
3. **Session Tokens**: HTTP-only cookies - can't access from client JS
4. **Metadata Extraction**: URL scraping and ISBN lookups are synchronous - may take 5-10 seconds
5. **Import Timeouts**: Large CSV imports (100+ items) may take several minutes

## Error Handling

- **Do not use try-catch blocks** - project convention
- Handle errors through validation and proper response codes
- Use Zod's `.safeParse()` for validation errors
- do not use generic wait patterns such as  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(1000);