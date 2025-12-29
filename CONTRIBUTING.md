# Contributing to Porcupine Web

Welcome to Porcupine Web! We appreciate your interest in contributing to this reading management platform. Whether you are fixing bugs, adding features, improving documentation, or suggesting enhancements, your contributions help make Porcupine better for everyone.

## Table of Contents

- [Getting Started](#getting-started)
- [Development Workflow](#development-workflow)
- [Code Style](#code-style)
- [Testing Requirements](#testing-requirements)
- [Commit Messages](#commit-messages)
- [Pull Request Process](#pull-request-process)
- [Reporting Issues](#reporting-issues)
- [Questions](#questions)

## Getting Started

### Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** v18 or higher
- **PostgreSQL** (local installation or Docker)
- **pnpm** (preferred) or npm
- **Git**

### Fork and Clone

1. Fork the repository on GitHub
2. Clone your fork locally:

```bash
git clone https://github.com/YOUR_USERNAME/porcupine-web.git
cd porcupine-web
```

3. Add the upstream remote:

```bash
git remote add upstream https://github.com/ORIGINAL_OWNER/porcupine-web.git
```

### Setup

For detailed setup instructions, see the [README.md](./README.md). Quick start:

```bash
# Install dependencies
npm install

# Configure environment
cp .env.example .env
# Edit .env with your DATABASE_URL and SESSION_SECRET

# Setup database and start development server
make all
```

The app will be available at http://localhost:3000

## Development Workflow

### Branch Naming

Create branches with descriptive prefixes:

- `feature/` - New features (e.g., `feature/reading-progress-tracker`)
- `fix/` - Bug fixes (e.g., `fix/login-redirect-loop`)
- `docs/` - Documentation changes (e.g., `docs/api-endpoint-examples`)
- `refactor/` - Code refactoring (e.g., `refactor/content-store-cleanup`)
- `test/` - Test additions or fixes (e.g., `test/library-api-coverage`)
- `chore/` - Maintenance tasks (e.g., `chore/update-dependencies`)

### Keep Branches Focused

- Each branch should address a single concern
- Avoid mixing unrelated changes in the same branch
- Keep pull requests small and reviewable
- If a feature requires multiple changes, consider breaking it into smaller PRs

### Staying Up to Date

Regularly sync your fork with the upstream repository:

```bash
git fetch upstream
git checkout main
git merge upstream/main
git push origin main
```

## Code Style

### TypeScript

- **Strict mode is enabled** - All code must pass strict type checking
- Run `npm run typecheck` to verify types before committing
- Use explicit types for function parameters and return values
- Prefer interfaces over type aliases for object shapes

### Linting and Formatting

Run these commands before committing:

```bash
npm run lint        # Check for issues
npm run lint:fix    # Auto-fix issues
npm run format      # Format with Prettier
npm run validate    # Type check + lint (runs on pre-commit hook)
```

### SolidJS Patterns (NOT React!)

This project uses **SolidJS**, which is fundamentally different from React. Key patterns:

**Signals for State:**
```typescript
const [count, setCount] = createSignal(0);

// In JSX - auto-unwraps
<div>{count()}</div>

// Outside JSX - call as function
const doubled = () => count() * 2;
```

**Control Flow Components:**
```typescript
// Correct - use SolidJS components
<Show when={user()}>
  <UserProfile user={user()!} />
</Show>

<For each={items()}>
  {(item) => <ItemCard item={item} />}
</For>

// Incorrect - loses fine-grained reactivity
{user() && <UserProfile user={user()} />}
{items().map(item => <ItemCard item={item} />)}
```

**Memos for Derived State:**
```typescript
const fullName = createMemo(() => `${firstName()} ${lastName()}`);
```

### State Management (Zustand + Immer)

Use the established store pattern:

```typescript
// Access store with selectors
const content = useContentStore.use.content();
const addToLibrary = useContentStore.use.actions().addToLibrary;
```

See `src/shared/stores/contentStore.ts` for the canonical example.

### Error Handling

- **Do not use try-catch blocks** - This is a project convention
- Handle errors through validation and proper HTTP response codes
- Use Zod's `.safeParse()` for input validation:

```typescript
const result = schema.safeParse(input);
if (!result.success) {
  return new Response(JSON.stringify({ error: 'Validation failed' }), {
    status: 400,
    headers: { 'Content-Type': 'application/json' }
  });
}
```

### Validation with Zod

- Use Zod schemas for all input validation
- Reference constants from `src/shared/constants/validation.ts`
- Auto-generated schemas from Prisma are in `src/shared/validation/generated/`
- Manual schemas are in `src/shared/validation/schemas/`

### Naming Conventions

- **Components**: PascalCase (e.g., `QuickCreatePost.tsx`)
- **Utilities**: camelCase (e.g., `csvImport.ts`)
- **Types/Interfaces**: PascalCase (e.g., `LibraryItem`)
- **API Routes**: kebab-case (e.g., `my-queues.ts`)

## Testing Requirements

All tests must pass before submitting a pull request.

### Running Tests

```bash
# Smoke tests - fast component rendering checks
npm run test:smoke

# Unit tests - pure function and logic tests
npm run test:unit

# Integration tests - API routes with real database
npm run test:integration

# E2E tests - full browser tests with Playwright
npm test
```

### Test Database Setup

Integration tests require a separate test database:

```bash
# Create test database
createdb porcupine_test

# Add to .env
DATABASE_URL_TEST=postgresql://user@localhost:5432/porcupine_test
```

### Test Structure

```
tests/
├── smoke/           # Fast component rendering checks
├── unit/            # Pure function and logic tests
├── integration/     # API routes with real database
│   └── api/         # Per-endpoint integration tests
├── e2e-api/         # Complete user flow tests
└── setup/           # Test utilities and database helpers
```

### Writing Tests

- Place tests in the appropriate directory based on test type
- Use descriptive test names that explain the expected behavior
- Keep tests focused and independent
- Use the test helpers in `tests/setup/` and `tests/helpers/`

## Commit Messages

Follow the conventional commit format:

```
type(scope): description
```

### Types

- `feat` - New feature
- `fix` - Bug fix
- `docs` - Documentation changes
- `style` - Code style changes (formatting, whitespace)
- `refactor` - Code refactoring (no feature or fix)
- `test` - Adding or updating tests
- `chore` - Maintenance tasks (dependencies, build, etc.)

### Examples

```
feat(library): add reading progress percentage display
fix(auth): resolve session expiration redirect loop
docs(api): add examples for content endpoints
refactor(store): simplify content state management
test(queue): add integration tests for queue ordering
chore(deps): update Prisma to v6.13.0
```

### Guidelines

- Keep the first line under 72 characters
- Use the imperative mood ("add" not "added" or "adds")
- Be concise but descriptive
- Reference issue numbers when applicable: `fix(auth): resolve login bug (#123)`

## Pull Request Process

### Before Creating a PR

1. Ensure your branch is up to date with `main`
2. Run the full validation suite:
   ```bash
   npm run validate
   npm run test:smoke
   npm run test:unit
   npm run test:integration
   ```
3. Verify all tests pass

### Creating the PR

1. Push your branch to your fork
2. Create a pull request against the `main` branch
3. Fill out the PR template completely:
   - Summary of changes
   - Related issue numbers
   - Testing performed
   - Screenshots (for UI changes)

### PR Review Process

1. Wait for CI checks to pass
2. Request review from maintainers
3. Address feedback promptly and push updates
4. Once approved, a maintainer will merge your PR

### PR Best Practices

- Keep PRs focused and reasonably sized
- Respond to review comments within a reasonable timeframe
- Be open to feedback and willing to make changes
- If changes are requested, push new commits (do not force-push during review)

## Reporting Issues

### Before Creating an Issue

1. Search existing issues to avoid duplicates
2. Check if the issue is already fixed in `main`

### Bug Reports

When reporting bugs, include:

- **Description**: Clear, concise description of the bug
- **Steps to Reproduce**: Numbered steps to reproduce the issue
- **Expected Behavior**: What you expected to happen
- **Actual Behavior**: What actually happened
- **Environment**: Node.js version, OS, browser (if applicable)
- **Screenshots/Logs**: If applicable

### Feature Requests

When requesting features, include:

- **Problem Statement**: What problem does this solve?
- **Proposed Solution**: How you envision the feature working
- **Alternatives Considered**: Other approaches you have thought about
- **Additional Context**: Mockups, examples, or references

## Questions?

If you have questions about contributing:

1. **Check the documentation**: Review [README.md](./README.md) and [CLAUDE.md](./CLAUDE.md)
2. **Open a discussion**: Use GitHub Discussions for general questions
3. **Open an issue**: For specific problems or suggestions

---

Thank you for contributing to Porcupine Web!
