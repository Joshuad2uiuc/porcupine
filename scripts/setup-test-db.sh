#!/bin/bash

# Setup Test Database Script
# Creates the test database for integration tests

set -e  # Exit on error

echo "🧪 Setting up test database for integration tests..."
echo ""

# Check if PostgreSQL is running
if ! command -v psql &> /dev/null; then
    echo "❌ PostgreSQL client (psql) not found"
    echo "Please install PostgreSQL first"
    echo ""
    echo "macOS: brew install postgresql"
    echo "Ubuntu/Debian: sudo apt-get install postgresql-client"
    exit 1
fi

# Get database credentials from .env or use defaults
if [ -f .env ]; then
    echo "📄 Reading configuration from .env file..."
    export $(grep -v '^#' .env | xargs)
else
    echo "⚠️  .env file not found, using default configuration"
fi

# Parse DATABASE_URL_TEST or use default
if [ -z "$DATABASE_URL_TEST" ]; then
    echo "⚠️  DATABASE_URL_TEST not set in .env, using default"
    DB_USER="postgres"
    DB_PASSWORD="postgres"
    DB_HOST="localhost"
    DB_PORT="5432"
    DB_NAME="porcupine_test"
else
    echo "✓ Using DATABASE_URL_TEST from .env"
    # Parse PostgreSQL URL
    DB_USER=$(echo $DATABASE_URL_TEST | sed -n 's/.*:\/\/\([^:]*\):.*/\1/p')
    DB_PASSWORD=$(echo $DATABASE_URL_TEST | sed -n 's/.*:\/\/[^:]*:\([^@]*\)@.*/\1/p')
    DB_HOST=$(echo $DATABASE_URL_TEST | sed -n 's/.*@\([^:]*\):.*/\1/p')
    DB_PORT=$(echo $DATABASE_URL_TEST | sed -n 's/.*:\([0-9]*\)\/.*/\1/p')
    DB_NAME=$(echo $DATABASE_URL_TEST | sed -n 's/.*\/\(.*\)/\1/p')
fi

echo ""
echo "📊 Database Configuration:"
echo "   Host: $DB_HOST"
echo "   Port: $DB_PORT"
echo "   Database: $DB_NAME"
echo "   User: $DB_USER"
echo ""

# Check if database already exists
DB_EXISTS=$(PGPASSWORD=$DB_PASSWORD psql -h $DB_HOST -p $DB_PORT -U $DB_USER -lqt | cut -d \| -f 1 | grep -w $DB_NAME | wc -l)

if [ $DB_EXISTS -eq 1 ]; then
    echo "⚠️  Database '$DB_NAME' already exists"
    read -p "Do you want to drop and recreate it? (y/N): " -n 1 -r
    echo ""
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        echo "🗑️  Dropping existing database..."
        PGPASSWORD=$DB_PASSWORD psql -h $DB_HOST -p $DB_PORT -U $DB_USER -c "DROP DATABASE IF EXISTS $DB_NAME;"
    else
        echo "✓ Keeping existing database"
        echo ""
        echo "✅ Test database setup complete!"
        echo ""
        echo "Next steps:"
        echo "1. Run migrations: DATABASE_URL=\$DATABASE_URL_TEST npx prisma migrate deploy"
        echo "2. Run tests: npm run test:integration"
        exit 0
    fi
fi

# Create database
echo "📦 Creating database '$DB_NAME'..."
PGPASSWORD=$DB_PASSWORD psql -h $DB_HOST -p $DB_PORT -U $DB_USER -c "CREATE DATABASE $DB_NAME;"

if [ $? -eq 0 ]; then
    echo "✅ Database created successfully!"
else
    echo "❌ Failed to create database"
    exit 1
fi

# Run migrations
echo ""
echo "🔄 Running database migrations..."
DATABASE_URL=$DATABASE_URL_TEST npx prisma migrate deploy

if [ $? -eq 0 ]; then
    echo "✅ Migrations completed successfully!"
else
    echo "❌ Failed to run migrations"
    exit 1
fi

echo ""
echo "✅ Test database setup complete!"
echo ""
echo "Next steps:"
echo "1. Run integration tests: npm run test:integration"
echo "2. Run tests in watch mode: npm run test:integration:watch"
echo ""
echo "Note: The test database will be automatically cleaned between tests."
