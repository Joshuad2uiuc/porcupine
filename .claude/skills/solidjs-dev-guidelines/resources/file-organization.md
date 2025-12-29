# File Organization

## Project Structure Overview

```
src/
├── app.tsx                   # Root application component
├── entry-client.tsx          # Client-side entry point
├── entry-server.tsx          # Server-side entry point
├── middleware.ts             # Global authentication middleware
│
├── features/                 # Feature-based modules
│   ├── admin/
│   ├── auth/
│   ├── content/
│   ├── feed/
│   ├── library/
│   ├── lists/
│   ├── profile/
│   ├── queue/
│   └── search/
│
├── routes/                   # File-based routing (SolidStart)
│   ├── api/                  # API endpoints
│   ├── auth/                 # Auth pages
│   ├── library/
│   ├── lists/
│   └── ...
│
├── shared/                   # Shared code across features
│   ├── components/           # Reusable UI components
│   ├── hooks/                # Custom SolidJS hooks
│   ├── stores/               # Zustand state stores
│   ├── styles/               # Tailwind patterns and utilities
│   ├── types/                # TypeScript type definitions
│   ├── utils/                # Utility functions
│   └── validation/           # Zod validation schemas
│
├── lib/                      # Core libraries and utilities
│   ├── db.ts                 # Prisma database client
│   ├── auth.ts               # Authentication utilities
│   └── ...
│
└── styles/                   # Global styles
    └── app.css               # Tailwind imports and global styles
```

---

## features/ vs shared/

### When to Put Code in `features/`

**Domain-Specific Code** - Belongs to a specific business domain

Examples:
- `features/content/` - Content management (books, articles, papers)
- `features/library/` - User's personal library
- `features/queue/` - Reading queues
- `features/lists/` - Curated lists

**Characteristics:**
- Tied to a specific business concept
- Has its own routes/pages
- Contains domain-specific logic
- May not be reusable across features

### When to Put Code in `shared/`

**Truly Reusable Code** - Used across multiple features

Examples:
- `shared/components/Button.tsx` - Generic button component
- `shared/components/Icon.tsx` - Icon wrapper
- `shared/hooks/useApiCall.ts` - Generic API call hook
- `shared/utils/dateUtils.ts` - Date formatting utilities

**Characteristics:**
- No business domain knowledge
- Generic and reusable
- Used by 2+ features
- Stable API

---

## Feature Directory Structure

### Standard Feature Layout

```
features/
  my-feature/
    components/           # Feature-specific components
      MyFeature.tsx       # Main component
      SubComponent.tsx    # Supporting components
    hooks/                # Custom hooks for this feature
      useMyFeature.ts     # Feature-specific hook
    services/             # Business logic and API calls
      myFeatureService.ts # Service layer
    types/                # TypeScript types
      index.ts            # Type definitions
    utils/                # Feature-specific utilities (optional)
    index.ts              # Public exports
```

### Example: `features/content/`

```
features/
  content/
    components/
      Content.tsx                        # Main content display
      FullContent.tsx                    # Full content view
      BookImport.tsx                     # Book import component
      ContentActionButtons.tsx           # Action buttons
      ContentMetadata.tsx                # Metadata display
      AutocompleteTagInput.tsx           # Tag input
      DomainAutocompleteInput.tsx        # Domain autocomplete
    hooks/
      useContentActions.ts               # Content actions hook
      useContentState.ts                 # Content state hook
      useMetadataExtraction.ts           # Metadata extraction
    services/
      contentService.ts                  # Content business logic
    utils/
      validation.ts                      # Content validation
    types/
      index.ts                           # Content types
    index.ts                             # Export public API
```

---

## Naming Conventions

### Files

```
PascalCase.tsx         # Components
camelCase.ts           # Services, hooks, utils
kebab-case.css         # Styles (if any)
index.ts               # Barrel exports
[id].tsx               # Dynamic routes
```

### Components

```typescript
// PascalCase for component files and names
// components/Button.tsx
export const Button: Component<ButtonProps> = (props) => {
    // ...
};

export default Button;
```

### Hooks

```typescript
// camelCase with 'use' prefix
// hooks/useContentActions.ts
export const useContentActions = () => {
    // ...
};
```

### Services

```typescript
// camelCase with 'Service' suffix
// services/contentService.ts
export const contentService = {
    create: async (data: CreateContentInput) => { /*...*/ },
    update: async (id: number, data: UpdateContentInput) => { /*...*/ },
    delete: async (id: number) => { /*...*/ },
};
```

### Types

```typescript
// PascalCase for interfaces and types
// types/index.ts
export interface Content {
    id: number;
    title: string;
    author: string | null;
}

export type ContentStatus = 'READING' | 'COMPLETED' | 'PAUSED';
```

---

## Route Organization (SolidStart)

### File-Based Routing

```
routes/
  index.tsx                  # Homepage (/)
  about.tsx                  # About page (/about)
  library/
    index.tsx                # Library page (/library)
    [id].tsx                 # Dynamic route (/library/:id)
  lists/
    index.tsx                # Lists index (/lists)
    [listId].tsx             # Single list (/lists/:listId)
  api/
    content/
      index.ts               # GET/POST /api/content
      [id].ts                # GET/PUT/DELETE /api/content/:id
```

### Route File Structure

```typescript
// routes/library/index.tsx
import { Component } from 'solid-js';
import { createAsync } from '@solidjs/router';
import { LibraryView } from '~/features/library/components/LibraryView';

export default function LibraryPage() {
    // Server data loading
    const library = createAsync(() => fetchLibrary());

    return (
        <div>
            <h1>My Library</h1>
            <LibraryView items={library()} />
        </div>
    );
}
```

---

## Shared Code Organization

### `shared/components/`

**Truly reusable UI components**

```
shared/
  components/
    Button.tsx              # Generic button
    Icon.tsx                # Icon wrapper
    Input.tsx               # Form input
    Toast.tsx               # Toast notifications
    ErrorBoundary.tsx       # Error boundary component
    RouteGuard.tsx          # Route authentication guard
    layout/
      PublicLayout.tsx      # Public page layout
    collections/
      CollectionDetail.tsx  # Generic collection detail
      CollectionIndex.tsx   # Generic collection index
```

**Component Guidelines:**
- No business domain knowledge
- Props-driven behavior
- Well-documented props
- Reusable across features

### `shared/hooks/`

**Reusable custom hooks**

```
shared/
  hooks/
    useApiCall.ts           # Generic API call hook
    useAutocomplete.ts      # Autocomplete hook
    useFormSubmission.ts    # Form submission hook
    useValidatedForm.ts     # Form with validation
```

**Hook Guidelines:**
- Generic, not feature-specific
- Composable with other hooks
- Clear return type
- Well-documented

### `shared/stores/`

**Global state management with Zustand**

```
shared/
  stores/
    contentStore.ts         # Central content store
```

**Store Structure:**

```typescript
// contentStore.ts - Unified state for content, library, queues, lists
interface ContentState {
    catalog: Content[];
    libraryItems: LibraryItem[];
    queues: Queue[];
    lists: List[];

    // Actions
    addContent: (content: Content) => void;
    updateContent: (id: number, updates: Partial<Content>) => void;
    deleteContent: (id: number) => void;
    // ... more actions
}
```

### `shared/types/`

**Application-wide TypeScript types**

```
shared/
  types/
    index.ts                # Main types export
    auth.ts                 # Authentication types
    content.ts              # Content types
    library.ts              # Library types
```

**Type Organization:**

```typescript
// types/index.ts
export * from './auth';
export * from './content';
export * from './library';

// Shared utility types
export type Nullable<T> = T | null;
export type AsyncState<T> =
    | { status: 'loading' }
    | { status: 'success'; data: T }
    | { status: 'error'; error: string };
```

### `shared/utils/`

**Utility functions**

```
shared/
  utils/
    contentUtils.ts         # Content-related utilities
    csvImport.ts            # CSV import utilities
    errorHandling.ts        # Error handling utilities
    logger.ts               # Logging utility
    googleBooksApi.ts       # Google Books API wrapper
```

**Utility Guidelines:**
- Pure functions when possible
- Single responsibility
- Well-tested
- Documented with JSDoc

### `shared/validation/`

**Zod validation schemas**

```
shared/
  validation/
    schemas/
      auth.schemas.ts       # Auth validation schemas
      content.schemas.ts    # Content validation schemas
      user.schemas.ts       # User validation schemas
```

---

## Import Organization

### Import Order

```typescript
// 1. External dependencies
import { Component, createSignal } from 'solid-js';
import { A } from '@solidjs/router';

// 2. Internal absolute imports (shared)
import { Button } from '~/shared/components/Button';
import { useStore } from '~/shared/stores/contentStore';
import type { Content } from '~/shared/types';

// 3. Internal relative imports (feature)
import { ContentCard } from '../components/ContentCard';
import { useContentActions } from '../hooks/useContentActions';

// 4. Styles (if any)
import './styles.css';
```

### Barrel Exports

**Feature index.ts:**

```typescript
// features/content/index.ts
export { Content } from './components/Content';
export { FullContent } from './components/FullContent';
export { useContentActions } from './hooks/useContentActions';
export { useContentState } from './hooks/useContentState';
export type { ContentFormData } from './types';
```

**Usage:**

```typescript
// Instead of:
import { Content } from '~/features/content/components/Content';
import { useContentActions } from '~/features/content/hooks/useContentActions';

// You can do:
import { Content, useContentActions } from '~/features/content';
```

---

## File Size Guidelines

### Component Files

- **< 200 lines**: Keep in single file
- **200-400 lines**: Consider splitting into sub-components
- **> 400 lines**: Definitely split

### When to Split Components

```typescript
// ❌ Too large - 500 lines
const UserProfile: Component = (props) => {
    // 100 lines of logic
    // 400 lines of JSX
};

// ✅ Split into sub-components
const UserProfile: Component = (props) => {
    return (
        <div>
            <UserHeader user={props.user} />
            <UserStats stats={props.stats} />
            <UserContent content={props.content} />
        </div>
    );
};
```

---

## Co-location Principles

### Keep Related Files Together

```
features/
  content/
    components/
      ContentCard/
        ContentCard.tsx           # Component
        ContentCard.test.tsx      # Tests next to component
        types.ts                  # Component-specific types
```

### Don't Over-Abstract Too Early

```
// ❌ Too early abstraction
shared/
  utils/
    stringHelpers.ts         # Only used once!

// ✅ Keep it local first
features/
  content/
    utils/
      stringHelpers.ts       # Used only in content feature

// ✅ Move to shared when used by 2+ features
```

---

## Folder Organization Best Practices

1. **Start Simple** - Don't create nested folders until you have 5+ files
2. **Group by Feature** - Not by file type (controllers, models, etc.)
3. **Limit Nesting** - Max 3-4 levels deep
4. **Clear Boundaries** - Features should be independent
5. **Avoid Circular Dependencies** - features/ shouldn't import from each other

---

## Migration Checklist

When reorganizing code:

- [ ] Update all import paths
- [ ] Check for circular dependencies
- [ ] Update barrel exports (index.ts)
- [ ] Run TypeScript check: `npm run typecheck`
- [ ] Run linter: `npm run lint`
- [ ] Test affected features
- [ ] Update documentation

---

## Related Resources

- [Component Patterns](component-patterns.md) - How to structure components
- [TypeScript Standards](typescript-standards.md) - Type organization
- [Complete Examples](complete-examples.md) - See organization in practice
