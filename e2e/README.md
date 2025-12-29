# E2E Tests (Playwright)

**Status**: Not yet implemented (Phase 4 of test pyramid)

## Overview

End-to-end tests will be added in Phase 4 of the test pyramid implementation. These tests will use Playwright to test complete user journeys through the application in real browsers.

## Current Phase Status

- ✅ **Phase 1**: Foundation (smoke + unit tests) - **COMPLETE** (367 tests)
- ⏳ **Phase 2**: Backend Integration Tests - Not started
- ⏳ **Phase 3**: Frontend Integration Tests - Not started
- ⏳ **Phase 4**: E2E Expansion - **This phase**
- ⏳ **Phase 5**: CI/CD Automation - Not started

## Planned E2E Tests (Phase 4)

### Critical User Flows (Target: 20 tests)

**Authentication Flow (5 tests)**
- Complete registration → login → logout
- Password reset via email
- Magic link authentication
- Session persistence
- Failed login handling

**Content Management Flow (5 tests)**
- Add content from URL
- Add content from ISBN
- Add content manually
- Search and filter content
- View content details

**Library Management Flow (5 tests)**
- Add to library
- Update reading status
- Add notes and ratings
- Filter by status
- Remove from library

**Queue Management Flow (3 tests)**
- Create queue
- Add items to queue
- Reorder queue items

**List Management Flow (2 tests)**
- Create public list
- Add items to list

## Configuration

See `playwright.config.ts` in the project root for Playwright configuration.

## Running E2E Tests

```bash
# Run all e2e tests (Phase 4+)
npm run test:e2e

# Run in UI mode
npm run test:e2e:ui

# Run in headed mode (see browser)
npm run test:e2e:headed

# Debug tests
npm run test:e2e:debug

# View test report
npm run test:e2e:report
```

## Writing E2E Tests

E2E tests should be named `*.e2e.ts` and placed in this directory or subdirectories.

Example structure:
```
e2e/
├── README.md (this file)
├── auth/
│   ├── login.e2e.ts
│   ├── registration.e2e.ts
│   └── password-reset.e2e.ts
├── content/
│   ├── add-content.e2e.ts
│   └── search.e2e.ts
└── library/
    └── manage-library.e2e.ts
```

## Best Practices

1. **Page Object Model**: Use page objects to encapsulate page interactions
2. **Test Independence**: Each test should be independent and able to run in isolation
3. **Cleanup**: Clean up test data after each test
4. **Stable Selectors**: Use data-testid attributes for stable selectors
5. **Realistic Data**: Use realistic test data that mimics production scenarios

## Related Documentation

- `tests/TEST_PYRAMID_PLAN.md`: Overall test pyramid plan
- `tests/PROGRESS.md`: Current implementation progress
- `tests/PHASE1_COMPLETE.md`: Phase 1 completion details
