# Claude Code Agents for Porcupine Web

This directory contains specialized agents for complex, multi-step tasks in the Porcupine Web project.

## What Are Agents?

Agents are autonomous Claude instances that handle specific complex tasks. They:
- Run as separate sub-tasks with focused objectives
- Work autonomously with minimal supervision
- Have specialized tool access
- Return comprehensive reports when complete

## Quick Start

To use an agent, simply ask Claude:
```
"Use the [agent-name] agent to [task description]"
```

---

## Available Agents (7)

### Domain Specialists

#### **solidjs-frontend-specialist**
Expert SolidJS frontend development including components, signals, stores, and fine-grained reactivity patterns.

**When to use:**
- Implementing new SolidJS components
- Debugging reactivity issues
- Optimizing component performance
- Working with Zustand + Immer state

**Example:**
```
"Use the solidjs-frontend-specialist agent to create a content filter component"
```

---

#### **prisma-database-specialist**
Expert PostgreSQL and Prisma ORM development including queries, schema design, migrations, and optimization.

**When to use:**
- Writing complex database queries
- Optimizing slow queries (N+1, indexes)
- Designing new tables or relations
- Planning safe migrations

**Example:**
```
"Use the prisma-database-specialist agent to optimize the feed query"
```

---

#### **solidstart-backend-specialist**
Expert SolidStart API route development including authentication, validation, and RESTful patterns.

**When to use:**
- Creating new API endpoints
- Debugging authentication issues (401/403)
- Implementing request validation with Zod
- Adding role-based access control

**Example:**
```
"Use the solidstart-backend-specialist agent to create a bulk import endpoint"
```

---

### Quality & Security

#### **security-specialist**
Expert application security including OWASP Top 10 2025, XSS/CSRF prevention, session security, and secure coding practices.

**When to use:**
- Security reviews of new code
- Implementing authentication features
- Configuring security headers and CSP
- Auditing for vulnerabilities

**Example:**
```
"Use the security-specialist agent to review this authentication flow"
```

---

#### **testing-specialist**
Expert testing engineer for Vitest, Playwright, and @solidjs/testing-library with test pyramid methodology.

**When to use:**
- Writing unit, integration, or E2E tests
- Debugging flaky or failing tests
- Improving test coverage
- Setting up test infrastructure

**Example:**
```
"Use the testing-specialist agent to write tests for the queue feature"
```

---

### Utilities

#### **documentation-architect**
Creates comprehensive documentation for any part of the codebase.

**When to use:**
- Documenting new features
- Creating API documentation
- Writing developer guides

**Example:**
```
"Use the documentation-architect agent to document the queue system"
```

---

#### **web-research-specialist**
Researches technical issues online and finds solutions.

**When to use:**
- Debugging obscure errors
- Researching best practices
- Comparing implementation approaches

**Example:**
```
"Use the web-research-specialist agent to find SolidJS infinite scroll patterns"
```

---

## Agent Quick Reference

| Agent | Purpose | Complexity |
|-------|---------|------------|
| solidjs-frontend-specialist | SolidJS components, reactivity, state | High |
| prisma-database-specialist | Queries, schema, migrations, optimization | High |
| solidstart-backend-specialist | API routes, auth, validation, REST | High |
| security-specialist | Security reviews, OWASP, vulnerability prevention | High |
| testing-specialist | Vitest, Playwright, test patterns | High |
| documentation-architect | Documentation and API docs | Medium |
| web-research-specialist | Research & solutions | Low |

---

## Recommended Workflow

### For New Features
1. **Frontend** → `solidjs-frontend-specialist`
2. **Backend** → `solidstart-backend-specialist`
3. **Database** → `prisma-database-specialist`
4. **Tests** → `testing-specialist`
5. **Security Review** → `security-specialist`
6. **Document** → `documentation-architect`

### For Debugging
1. **Research** → `web-research-specialist`
2. **Frontend** → `solidjs-frontend-specialist`
3. **Backend** → `solidstart-backend-specialist`
4. **Database** → `prisma-database-specialist`
5. **Tests** → `testing-specialist`

---

## Project Context

All agents are optimized for Porcupine Web and understand:
- SolidJS fine-grained reactivity (not React)
- SolidStart file-based routing and SSR
- Session-based authentication (not JWT)
- Zustand + Immer state management
- Prisma + PostgreSQL database patterns
- Feature-based code organization
- Content/Library/Queue/List domain models

---

## Creating New Agents

Agents are markdown files with YAML frontmatter:

```markdown
---
name: my-agent
description: What this agent does
model: opus
---

You are a specialized agent that...

## Responsibilities
1. ...

## Process
1. Step one
2. Step two
```
