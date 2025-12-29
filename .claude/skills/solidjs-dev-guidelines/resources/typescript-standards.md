# TypeScript Standards

## Strict Mode Configuration

Porcupine Web uses strict TypeScript configuration for maximum type safety.

**tsconfig.json settings:**
```json
{
  "compilerOptions": {
    "strict": true,
    "noImplicitAny": true,
    "strictNullChecks": true,
    "strictFunctionTypes": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noImplicitReturns": true
  }
}
```

---

## No `any` Type Policy

### ❌ Never Use `any`

```typescript
// ❌ WRONG
const processData = (data: any) => {
    return data.map((item: any) => item.value);
};

// ✅ CORRECT - Use proper types
interface DataItem {
    id: number;
    value: string;
}

const processData = (data: DataItem[]) => {
    return data.map((item) => item.value);
};

// ✅ ALSO CORRECT - Use generic if type varies
function processData<T extends { value: string }>(data: T[]) {
    return data.map((item) => item.value);
}
```

### When Type is Truly Unknown

```typescript
// ✅ Use 'unknown' instead of 'any'
const parseJSON = (json: string): unknown => {
    return JSON.parse(json);
};

// Then narrow the type
const data = parseJSON(jsonString);
if (typeof data === 'object' && data !== null && 'id' in data) {
    const id = (data as { id: number }).id;
}
```

---

## Explicit Return Types

### Always Specify Function Return Types

```typescript
// ❌ WRONG - Implicit return type
const fetchUser = async (id: number) => {
    const response = await fetch(`/api/users/${id}`);
    return response.json();
};

// ✅ CORRECT - Explicit return type
import type { User } from '~/shared/types';

const fetchUser = async (id: number): Promise<User> => {
    const response = await fetch(`/api/users/${id}`);
    return response.json();
};
```

### Component Return Types

```typescript
import { Component } from 'solid-js';
import type { JSX } from 'solid-js';

// ✅ Component type already specifies return type
const MyComponent: Component<{ title: string }> = (props) => {
    return <div>{props.title}</div>;
};

// ✅ For non-component functions returning JSX
const renderHeader = (title: string): JSX.Element => {
    return <h1>{title}</h1>;
};
```

---

## Type vs Interface

### When to Use `interface`

```typescript
// ✅ For object shapes and component props
interface UserProps {
    id: number;
    name: string;
    email: string;
}

// ✅ For extending (declaration merging)
interface Window {
    customProperty: string;
}

// ✅ For classes
interface Repository<T> {
    findById(id: number): Promise<T>;
    save(entity: T): Promise<void>;
}
```

### When to Use `type`

```typescript
// ✅ For unions
type Status = 'pending' | 'active' | 'completed';

// ✅ For intersections
type UserWithTimestamps = User & {
    createdAt: Date;
    updatedAt: Date;
};

// ✅ For utility types
type Nullable<T> = T | null;
type ReadOnly<T> = { readonly [K in keyof T]: T[K] };

// ✅ For function types
type EventHandler = (event: Event) => void;
```

---

## Import Types Separately

```typescript
// ✅ CORRECT - Separate type imports
import { createSignal } from 'solid-js';
import type { Component, JSX } from 'solid-js';

import { useStore } from '~/shared/stores/contentStore';
import type { Content, LibraryItem } from '~/shared/types';

// Benefits:
// 1. Clearer what's runtime vs compile-time
// 2. Better tree-shaking
// 3. Faster compilation
```

---

## Null Safety

### Strict Null Checks

```typescript
// ❌ WRONG - Potential null/undefined error
interface User {
    name: string;
    email?: string;  // Optional
}

const getUserEmail = (user: User) => {
    return user.email.toLowerCase();  // Error: might be undefined
};

// ✅ CORRECT - Handle null/undefined
const getUserEmail = (user: User): string => {
    if (!user.email) {
        return '';
    }
    return user.email.toLowerCase();
};

// ✅ ALSO CORRECT - Use optional chaining
const getUserEmail = (user: User): string => {
    return user.email?.toLowerCase() ?? '';
};
```

### Non-null Assertion (Use Sparingly!)

```typescript
// ⚠️ Only when you're CERTAIN value exists
const element = document.getElementById('root')!;

// ✅ Better - Check first
const element = document.getElementById('root');
if (!element) {
    throw new Error('Root element not found');
}
```

---

## Component Prop Types

### Basic Props Interface

```typescript
import type { Component, JSX } from 'solid-js';

interface ButtonProps {
    /** Button label text */
    label: string;

    /** Click event handler */
    onClick?: () => void;

    /** Button variant styling */
    variant?: 'primary' | 'secondary' | 'danger';

    /** Whether button is disabled */
    disabled?: boolean;

    /** Additional CSS classes */
    class?: string;
}

const Button: Component<ButtonProps> = (props) => {
    return (
        <button
            onClick={props.onClick}
            disabled={props.disabled}
            class={`btn-${props.variant || 'primary'} ${props.class || ''}`}
        >
            {props.label}
        </button>
    );
};
```

### Props with Children

```typescript
import type { Component, JSX } from 'solid-js';

interface CardProps {
    title: string;
    children: JSX.Element;
}

const Card: Component<CardProps> = (props) => {
    return (
        <div class="card-base">
            <h2>{props.title}</h2>
            <div>{props.children}</div>
        </div>
    );
};
```

### Event Handler Props

```typescript
import type { Component, JSX } from 'solid-js';

interface FormProps {
    onSubmit: JSX.EventHandler<HTMLFormElement, SubmitEvent>;
    onInput: JSX.EventHandler<HTMLInputElement, InputEvent>;
}

const Form: Component<FormProps> = (props) => {
    return (
        <form onSubmit={props.onSubmit}>
            <input
                type="text"
                onInput={props.onInput}
            />
        </form>
    );
};
```

---

## Typing SolidJS Primitives

### Signals

```typescript
import { createSignal } from 'solid-js';
import type { Accessor, Setter } from 'solid-js';

// Simple signal
const [count, setCount] = createSignal<number>(0);

// Signal with object
interface User {
    id: number;
    name: string;
}

const [user, setUser] = createSignal<User | null>(null);

// Passing signals as props
interface CounterDisplayProps {
    count: Accessor<number>;
    setCount: Setter<number>;
}

const CounterDisplay: Component<CounterDisplayProps> = (props) => {
    return (
        <div>
            <p>{props.count()}</p>
            <button onClick={() => props.setCount(c => c + 1)}>
                Increment
            </button>
        </div>
    );
};
```

### Stores

```typescript
import { createStore } from 'solid-js/store';

interface TodoState {
    todos: Todo[];
    filter: 'all' | 'active' | 'completed';
}

const [state, setState] = createStore<TodoState>({
    todos: [],
    filter: 'all',
});
```

---

## Typing API Responses

### API Service Types

```typescript
// Define response types
interface ApiResponse<T> {
    data: T;
    message?: string;
    error?: string;
}

interface User {
    id: number;
    name: string;
    email: string;
}

interface Content {
    id: number;
    title: string;
    author: string | null;
    publishedDate: string | null;
}

// Type the API functions
const api = {
    getUser: async (id: number): Promise<ApiResponse<User>> => {
        const response = await fetch(`/api/users/${id}`);
        return response.json();
    },

    getContent: async (id: number): Promise<Content> => {
        const response = await fetch(`/api/content/${id}`);
        if (!response.ok) {
            throw new Error(`Failed to fetch content: ${response.statusText}`);
        }
        return response.json();
    },
};
```

---

## Utility Types

### Common Utility Types

```typescript
// Pick specific fields
type UserPreview = Pick<User, 'id' | 'name'>;

// Omit specific fields
type UserWithoutPassword = Omit<User, 'password'>;

// Make all properties optional
type PartialUser = Partial<User>;

// Make all properties required
type RequiredUser = Required<User>;

// Make all properties readonly
type ReadonlyUser = Readonly<User>;

// Record type for key-value maps
type UserMap = Record<number, User>;

// Exclude from union
type Status = 'pending' | 'active' | 'completed' | 'deleted';
type ActiveStatus = Exclude<Status, 'deleted'>;

// Extract from union
type CompletedStatus = Extract<Status, 'completed' | 'deleted'>;
```

### Custom Utility Types

```typescript
// Make specific properties optional
type Optional<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>;

interface User {
    id: number;
    name: string;
    email: string;
}

// Make 'email' optional
type UserInput = Optional<User, 'email'>;
// Result: { id: number; name: string; email?: string }

// Extract function return type
type AsyncReturnType<T extends (...args: any) => Promise<any>> =
    T extends (...args: any) => Promise<infer R> ? R : never;

const fetchUser = async (): Promise<User> => {
    // ...
};

type FetchedUser = AsyncReturnType<typeof fetchUser>;  // User
```

---

## Discriminated Unions

### Type-Safe State Handling

```typescript
// ✅ Discriminated union for API states
type AsyncState<T> =
    | { status: 'idle' }
    | { status: 'loading' }
    | { status: 'success'; data: T }
    | { status: 'error'; error: string };

const UserProfile: Component<{ userId: number }> = (props) => {
    const [state, setState] = createSignal<AsyncState<User>>({ status: 'idle' });

    createEffect(() => {
        setState({ status: 'loading' });
        fetchUser(props.userId)
            .then(data => setState({ status: 'success', data }))
            .catch(error => setState({ status: 'error', error: error.message }));
    });

    return (
        <div>
            {/* TypeScript knows which properties exist */}
            <Switch>
                <Match when={state().status === 'idle'}>
                    <p>Ready</p>
                </Match>
                <Match when={state().status === 'loading'}>
                    <p>Loading...</p>
                </Match>
                <Match when={state().status === 'success'}>
                    <p>User: {(state() as Extract<typeof state, { status: 'success' }>).data.name}</p>
                </Match>
                <Match when={state().status === 'error'}>
                    <p>Error: {(state() as Extract<typeof state, { status: 'error' }>).error}</p>
                </Match>
            </Switch>
        </div>
    );
};
```

---

## Type Guards

### Narrow Types Safely

```typescript
// Type guard function
function isUser(value: unknown): value is User {
    return (
        typeof value === 'object' &&
        value !== null &&
        'id' in value &&
        'name' in value &&
        'email' in value
    );
}

// Usage
const data: unknown = await fetchData();
if (isUser(data)) {
    // TypeScript knows 'data' is User here
    console.log(data.name);
}

// Array type guard
function isUserArray(value: unknown): value is User[] {
    return Array.isArray(value) && value.every(isUser);
}
```

---

## Generics

### Generic Components

```typescript
interface ListProps<T> {
    items: T[];
    renderItem: (item: T) => JSX.Element;
}

function List<T>(props: ListProps<T>): JSX.Element {
    return (
        <For each={props.items}>
            {(item) => props.renderItem(item)}
        </For>
    );
}

// Usage
<List
    items={users}
    renderItem={(user) => <div>{user.name}</div>}
/>
```

---

## Common Type Issues and Solutions

### Issue: "Type 'null' is not assignable"

```typescript
// ❌ Problem
const user: User = null;  // Error

// ✅ Solution
const user: User | null = null;
```

### Issue: "Property does not exist on type"

```typescript
// ❌ Problem
const value = props.optional.toLowerCase();  // Error if optional might be undefined

// ✅ Solution
const value = props.optional?.toLowerCase() ?? '';
```

### Issue: "Argument is not assignable"

```typescript
// ❌ Problem
const id: string = "123";
fetchUser(id);  // Error: expects number

// ✅ Solution
const id = parseInt("123", 10);
fetchUser(id);
```

---

## JSDoc for Better Documentation

```typescript
/**
 * Fetches content item by ID
 * @param id - Content identifier
 * @returns Promise resolving to Content or null if not found
 * @throws {Error} If network request fails
 */
async function fetchContent(id: number): Promise<Content | null> {
    const response = await fetch(`/api/content/${id}`);
    if (!response.ok) {
        if (response.status === 404) {
            return null;
        }
        throw new Error(`Failed to fetch: ${response.statusText}`);
    }
    return response.json();
}
```

---

## Related Resources

- [Component Patterns](component-patterns.md) - Component typing patterns
- [Linting Guide](linting-guide.md) - Type-aware linting rules
- [Complete Examples](complete-examples.md) - See TypeScript in action
