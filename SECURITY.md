# Security Policy

## Supported Versions

| Version | Supported          |
| ------- | ------------------ |
| 1.x.x   | :white_check_mark: |

## Reporting a Security Issue

We take security seriously. If you discover a security issue, please report it responsibly.

### How to Report

**Please do not open a public GitHub issue for security concerns.**

Instead, please email the maintainers directly or use GitHub's private vulnerability reporting feature if available.

### What to Include

When reporting, please include:

1. **Description**: A clear description of the issue
2. **Steps to Reproduce**: How to reproduce the behavior
3. **Impact**: What could potentially happen
4. **Affected Versions**: Which versions are affected
5. **Suggested Fix**: If you have ideas on how to fix it (optional)

### Response Timeline

- **Initial Response**: Within 48 hours
- **Status Update**: Within 7 days
- **Resolution Target**: Within 30 days for critical issues

### What to Expect

1. We will acknowledge your report promptly
2. We will investigate and keep you informed of progress
3. We will work on a fix and coordinate disclosure timing with you
4. We will credit you in the release notes (unless you prefer anonymity)

## Security Best Practices for Deployment

When deploying Porcupine Web, follow these security practices:

### Environment Variables

- Use strong, unique values for `SESSION_SECRET`
- Never commit `.env` files to version control
- Use environment-specific configurations for production

### Database

- Use strong database passwords
- Limit database user permissions to only what's needed
- Enable SSL for database connections in production

### Authentication

- Sessions use HTTP-only, secure cookies
- Passwords are hashed with bcrypt
- Session tokens are cryptographically random

### Updates

- Keep dependencies updated regularly
- Monitor security advisories for dependencies
- Run `npm audit` periodically

## Known Security Features

- **Session-based authentication** with HTTP-only cookies
- **Input validation** using Zod schemas
- **Password hashing** with bcrypt
- **Parameterized queries** through Prisma ORM

## Attribution

We appreciate responsible disclosure and will acknowledge security researchers who help us improve.

Thank you for helping keep Porcupine Web secure!
