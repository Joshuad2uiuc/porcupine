.PHONY: help install dev build start clean db-setup db-migrate db-reset db-seed db-studio test test-unit test-smoke test-watch test-coverage test-ui test-e2e lint format bootstrap-admin

# Default target
.DEFAULT_GOAL := help

# Detect OS
UNAME_S := $(shell uname -s)
ifeq ($(UNAME_S),Darwin)
    OS := macos
else ifeq ($(UNAME_S),Linux)
    OS := linux
else
    OS := unknown
endif

# Colors for output
BLUE := \033[0;34m
GREEN := \033[0;32m
YELLOW := \033[0;33m
RED := \033[0;31m
NC := \033[0m # No Color

##@ Help

help: ## Display this help message
	@echo "$(BLUE)Porcupine Web - Development Makefile$(NC)"
	@echo ""
	@echo "$(GREEN)Detected OS: $(OS)$(NC)"
	@echo ""
	@awk 'BEGIN {FS = ":.*##"; printf "\nUsage:\n  make $(YELLOW)<target>$(NC)\n"} /^[a-zA-Z_-]+:.*?##/ { printf "  $(YELLOW)%-20s$(NC) %s\n", $$1, $$2 } /^##@/ { printf "\n$(BLUE)%s$(NC)\n", substr($$0, 5) } ' $(MAKEFILE_LIST)

##@ Setup & Installation

install: ## Install all dependencies
	@echo "$(BLUE)Installing dependencies...$(NC)"
	npm install
	@echo "$(GREEN)✓ Dependencies installed$(NC)"

setup: install ## Complete first-time setup (install + env + db)
	@echo "$(BLUE)Running first-time setup...$(NC)"
	@if [ ! -f .env ]; then \
		echo "$(YELLOW)Creating .env file from .env.example...$(NC)"; \
		cp .env.example .env; \
		echo "$(YELLOW)⚠ Please edit .env and configure your DATABASE_URL$(NC)"; \
	else \
		echo "$(GREEN)✓ .env file already exists$(NC)"; \
	fi
	@echo "$(GREEN)✓ Setup complete! Run 'make db-setup' to initialize the database$(NC)"

check-env: ## Check if .env file exists
	@if [ ! -f .env ]; then \
		echo "$(RED)✗ .env file not found!$(NC)"; \
		echo "$(YELLOW)Run 'make setup' or 'cp .env.example .env' first$(NC)"; \
		exit 1; \
	fi

##@ Development

dev: check-env ## Start development server
	@echo "$(BLUE)Starting development server...$(NC)"
	npm run dev

build: check-env ## Build for production
	@echo "$(BLUE)Building application...$(NC)"
	npm run build
	@echo "$(GREEN)✓ Build complete$(NC)"

start: check-env ## Start production server (requires build first)
	@echo "$(BLUE)Starting production server...$(NC)"
	npm start

watch: dev ## Alias for 'make dev'

##@ Database

db-check: ## Check PostgreSQL connection
	@echo "$(BLUE)Checking PostgreSQL installation...$(NC)"
ifeq ($(OS),macos)
	@if command -v psql >/dev/null 2>&1; then \
		echo "$(GREEN)✓ PostgreSQL is installed$(NC)"; \
		psql --version; \
	else \
		echo "$(RED)✗ PostgreSQL not found$(NC)"; \
		echo "$(YELLOW)Install with: brew install postgresql@17$(NC)"; \
		exit 1; \
	fi
else ifeq ($(OS),linux)
	@if command -v psql >/dev/null 2>&1; then \
		echo "$(GREEN)✓ PostgreSQL is installed$(NC)"; \
		psql --version; \
	else \
		echo "$(RED)✗ PostgreSQL not found$(NC)"; \
		echo "$(YELLOW)Install with: sudo apt install postgresql$(NC)"; \
		exit 1; \
	fi
endif

db-create: db-check ## Create database (if it doesn't exist)
	@echo "$(BLUE)Creating database 'porcupine_db'...$(NC)"
ifeq ($(OS),macos)
	@createdb porcupine_db 2>/dev/null && echo "$(GREEN)✓ Database created$(NC)" || echo "$(YELLOW)⚠ Database may already exist$(NC)"
else ifeq ($(OS),linux)
	@sudo -u postgres createdb porcupine_db 2>/dev/null && echo "$(GREEN)✓ Database created$(NC)" || echo "$(YELLOW)⚠ Database may already exist$(NC)"
endif

db-setup: check-env db-create ## Set up database (create + migrate + generate)
	@echo "$(BLUE)Setting up database schema...$(NC)"
	npx prisma migrate dev
	@echo "$(GREEN)✓ Database setup complete$(NC)"

db-migrate: check-env ## Run database migrations
	@echo "$(BLUE)Running database migrations...$(NC)"
	npx prisma migrate dev
	@echo "$(GREEN)✓ Migrations complete$(NC)"

db-migrate-deploy: check-env ## Deploy migrations (production)
	@echo "$(BLUE)Deploying database migrations...$(NC)"
	npx prisma migrate deploy
	@echo "$(GREEN)✓ Migrations deployed$(NC)"

db-generate: check-env ## Generate Prisma client
	@echo "$(BLUE)Generating Prisma client...$(NC)"
	npx prisma generate
	@echo "$(GREEN)✓ Prisma client generated$(NC)"

db-seed: check-env ## Seed database with sample data
	@echo "$(BLUE)Seeding database...$(NC)"
	npm run db:seed
	@echo "$(GREEN)✓ Database seeded$(NC)"

db-reset: check-env ## Reset database (WARNING: deletes all data)
	@echo "$(RED)⚠ WARNING: This will delete all data!$(NC)"
	@read -p "Are you sure? [y/N] " -n 1 -r; \
	echo; \
	if [[ $$REPLY =~ ^[Yy]$$ ]]; then \
		echo "$(BLUE)Resetting database...$(NC)"; \
		npx prisma migrate reset --force; \
		echo "$(GREEN)✓ Database reset complete$(NC)"; \
	else \
		echo "$(YELLOW)Cancelled$(NC)"; \
	fi

db-studio: check-env ## Open Prisma Studio (database GUI)
	@echo "$(BLUE)Opening Prisma Studio...$(NC)"
	@echo "$(GREEN)Access at: http://localhost:5555$(NC)"
	npm run prisma-studio

db-drop: ## Drop database (WARNING: deletes database)
	@echo "$(RED)⚠ WARNING: This will completely delete the database!$(NC)"
	@read -p "Are you sure? [y/N] " -n 1 -r; \
	echo; \
	if [[ $$REPLY =~ ^[Yy]$$ ]]; then \
		echo "$(BLUE)Dropping database...$(NC)"; \
		dropdb porcupine_db 2>/dev/null && echo "$(GREEN)✓ Database dropped$(NC)" || echo "$(YELLOW)⚠ Database may not exist$(NC)"; \
	else \
		echo "$(YELLOW)Cancelled$(NC)"; \
	fi

db-consolidate: ## Consolidate all migrations into single init (pre-production only!)
	@echo "$(RED)⚠ WARNING: This will delete all migration history!$(NC)"
	@echo "$(YELLOW)Only use this before shipping to production!$(NC)"
	@read -p "Are you sure? [y/N] " -n 1 -r; \
	echo; \
	if [[ $$REPLY =~ ^[Yy]$$ ]]; then \
		echo "$(BLUE)Dropping database...$(NC)"; \
		dropdb porcupine_db 2>/dev/null || true; \
		echo "$(BLUE)Deleting all migrations...$(NC)"; \
		rm -rf prisma/migrations/*; \
		echo "$(BLUE)Creating fresh database...$(NC)"; \
		createdb porcupine_db; \
		echo "$(BLUE)Creating new init migration...$(NC)"; \
		npx prisma migrate dev --name init; \
		echo "$(GREEN)✓ Migrations consolidated into single init$(NC)"; \
	else \
		echo "$(YELLOW)Cancelled$(NC)"; \
	fi

##@ Testing & Quality

test: test-unit ## Run all tests (unit + smoke)

test-unit: check-env ## Run unit and smoke tests (367 tests)
	@echo "$(BLUE)Running unit and smoke tests...$(NC)"
	npm run test:unit
	@echo "$(GREEN)✓ All tests passed$(NC)"

test-smoke: check-env ## Run smoke tests only (39 tests, fast!)
	@echo "$(BLUE)Running smoke tests...$(NC)"
	npm run test:smoke
	@echo "$(GREEN)✓ Smoke tests passed$(NC)"

test-watch: check-env ## Run tests in watch mode
	@echo "$(BLUE)Running tests in watch mode...$(NC)"
	npm run test:watch

test-coverage: check-env ## Run tests with coverage report
	@echo "$(BLUE)Running tests with coverage...$(NC)"
	npm run test:coverage

test-ui: check-env ## Run tests in UI mode (interactive browser)
	@echo "$(BLUE)Opening test UI...$(NC)"
	npm run test:unit:ui

test-e2e: check-env ## Run end-to-end tests (Phase 4 - not yet implemented)
	@echo "$(BLUE)Running end-to-end tests...$(NC)"
	@if [ -d "e2e" ] && [ -n "$$(find e2e -name '*.e2e.ts' 2>/dev/null)" ]; then \
		npm run test:e2e; \
	else \
		echo "$(YELLOW)⚠ No e2e tests found - Phase 4 not yet implemented$(NC)"; \
		echo "$(YELLOW)  Unit tests: 367 tests available via 'make test-unit'$(NC)"; \
	fi

lint: ## Run linter
	@echo "$(BLUE)Linting code...$(NC)"
	npm run lint

lint-fix: ## Fix linting issues
	@echo "$(BLUE)Fixing linting issues...$(NC)"
	npm run lint:fix

format: ## Format code with Prettier
	@echo "$(BLUE)Formatting code...$(NC)"
	npm run format

typecheck: ## Run TypeScript type checking
	@echo "$(BLUE)Type checking...$(NC)"
	npm run typecheck

quality: lint typecheck test-unit ## Run all quality checks (lint + typecheck + test)
	@echo "$(GREEN)✓ All quality checks passed$(NC)"

##@ Utilities

bootstrap-admin: check-env ## Create admin user
	@echo "$(BLUE)Creating admin user...$(NC)"
	npm run bootstrap-admin

clean: ## Clean build artifacts and dependencies
	@echo "$(BLUE)Cleaning build artifacts...$(NC)"
	rm -rf node_modules
	rm -rf .vinxi
	rm -rf .output
	rm -rf dist
	@echo "$(GREEN)✓ Clean complete$(NC)"

clean-all: clean db-drop ## Nuclear option - clean everything including database
	@echo "$(RED)⚠ Everything has been cleaned$(NC)"

logs: ## Show application logs (if running in background)
	@echo "$(BLUE)Showing logs...$(NC)"
	@tail -f logs/*.log 2>/dev/null || echo "$(YELLOW)No log files found$(NC)"

##@ Platform Specific

postgres-start-mac: ## Start PostgreSQL (macOS with Homebrew)
ifeq ($(OS),macos)
	@echo "$(BLUE)Starting PostgreSQL...$(NC)"
	@brew services start postgresql@17 && echo "$(GREEN)✓ PostgreSQL started$(NC)" || echo "$(RED)✗ Failed to start PostgreSQL$(NC)"
else
	@echo "$(YELLOW)This command is for macOS only$(NC)"
endif

postgres-stop-mac: ## Stop PostgreSQL (macOS with Homebrew)
ifeq ($(OS),macos)
	@echo "$(BLUE)Stopping PostgreSQL...$(NC)"
	@brew services stop postgresql@17 && echo "$(GREEN)✓ PostgreSQL stopped$(NC)" || echo "$(RED)✗ Failed to stop PostgreSQL$(NC)"
else
	@echo "$(YELLOW)This command is for macOS only$(NC)"
endif

postgres-restart-mac: ## Restart PostgreSQL (macOS with Homebrew)
ifeq ($(OS),macos)
	@echo "$(BLUE)Restarting PostgreSQL...$(NC)"
	@brew services restart postgresql@17 && echo "$(GREEN)✓ PostgreSQL restarted$(NC)" || echo "$(RED)✗ Failed to restart PostgreSQL$(NC)"
else
	@echo "$(YELLOW)This command is for macOS only$(NC)"
endif

postgres-start-linux: ## Start PostgreSQL (Linux)
ifeq ($(OS),linux)
	@echo "$(BLUE)Starting PostgreSQL...$(NC)"
	@sudo systemctl start postgresql && echo "$(GREEN)✓ PostgreSQL started$(NC)" || echo "$(RED)✗ Failed to start PostgreSQL$(NC)"
else
	@echo "$(YELLOW)This command is for Linux only$(NC)"
endif

postgres-stop-linux: ## Stop PostgreSQL (Linux)
ifeq ($(OS),linux)
	@echo "$(BLUE)Stopping PostgreSQL...$(NC)"
	@sudo systemctl stop postgresql && echo "$(GREEN)✓ PostgreSQL stopped$(NC)" || echo "$(RED)✗ Failed to stop PostgreSQL$(NC)"
else
	@echo "$(YELLOW)This command is for Linux only$(NC)"
endif

postgres-status-linux: ## Check PostgreSQL status (Linux)
ifeq ($(OS),linux)
	@sudo systemctl status postgresql
else
	@echo "$(YELLOW)This command is for Linux only$(NC)"
endif

##@ Quick Actions

all: install db-setup dev ## Complete setup and start dev server

restart: ## Restart development server
	@echo "$(BLUE)Restarting development server...$(NC)"
	@pkill -f "npm run dev" 2>/dev/null || true
	@sleep 1
	@make dev

status: ## Show project status
	@echo "$(BLUE)Project Status$(NC)"
	@echo ""
	@echo "$(GREEN)OS:$(NC) $(OS)"
	@echo ""
	@echo "$(GREEN)Node.js:$(NC)"
	@node --version || echo "$(RED)Not installed$(NC)"
	@echo ""
	@echo "$(GREEN)npm:$(NC)"
	@npm --version || echo "$(RED)Not installed$(NC)"
	@echo ""
	@echo "$(GREEN)PostgreSQL:$(NC)"
	@psql --version 2>/dev/null || echo "$(RED)Not installed$(NC)"
	@echo ""
	@if [ -f .env ]; then \
		echo "$(GREEN)Environment:$(NC) .env file exists ✓"; \
	else \
		echo "$(YELLOW)Environment:$(NC) .env file missing ⚠"; \
	fi
	@echo ""
	@if [ -d node_modules ]; then \
		echo "$(GREEN)Dependencies:$(NC) Installed ✓"; \
	else \
		echo "$(YELLOW)Dependencies:$(NC) Not installed ⚠ (run 'make install')"; \
	fi

##@ Deployment (Production)

deploy-check: ## Check deployment readiness
	@echo "$(BLUE)Checking deployment readiness...$(NC)"
	@echo "$(GREEN)✓ Environment:$(NC)"
	@test -f .env && echo "  .env exists" || (echo "$(RED)  ✗ .env missing$(NC)" && exit 1)
	@echo "$(GREEN)✓ Dependencies:$(NC)"
	@test -d node_modules && echo "  node_modules exists" || (echo "$(RED)  ✗ Run 'make install'$(NC)" && exit 1)
	@echo "$(GREEN)✓ Build:$(NC)"
	@make build
	@echo "$(GREEN)✓ Type check:$(NC)"
	@make typecheck
	@echo "$(GREEN)✓ Ready for deployment$(NC)"

production-setup: install db-migrate-deploy ## Set up production environment
	@echo "$(BLUE)Setting up production environment...$(NC)"
	@NODE_ENV=production npm run build
	@echo "$(GREEN)✓ Production setup complete$(NC)"

production-start: ## Start production server
	@echo "$(BLUE)Starting production server...$(NC)"
	@NODE_ENV=production npm start

##@ Documentation

info: ## Show helpful information
	@echo "$(BLUE)Porcupine Web - Quick Reference$(NC)"
	@echo ""
	@echo "$(GREEN)First time setup:$(NC)"
	@echo "  1. make setup          # Install dependencies and create .env"
	@echo "  2. Edit .env           # Configure your DATABASE_URL"
	@echo "  3. make db-setup       # Create database and run migrations"
	@echo "  4. make dev            # Start development server"
	@echo ""
	@echo "$(GREEN)Daily development:$(NC)"
	@echo "  make dev               # Start dev server"
	@echo "  make db-studio         # Open database GUI"
	@echo "  make test              # Run all tests (367 unit+smoke tests)"
	@echo "  make test-smoke        # Run smoke tests only (fast!)"
	@echo ""
	@echo "$(GREEN)Database commands:$(NC)"
	@echo "  make db-migrate        # Run new migrations"
	@echo "  make db-seed           # Add sample data"
	@echo "  make db-reset          # Reset database (deletes data)"
	@echo ""
	@echo "$(GREEN)For more commands:$(NC)"
	@echo "  make help              # Show all available commands"
	@echo ""
	@echo "$(GREEN)Documentation:$(NC)"
	@echo "  - LOCAL_SETUP.md       # Detailed setup instructions"
	@echo "  - CLAUDE.md            # Project architecture and conventions"
	@echo ""
