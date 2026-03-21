#!/bin/sh
set -e

echo "🎵 Liturgical Music Manager - Starting..."

# Run database migrations
echo "📦 Running database migrations..."
./node_modules/.bin/prisma migrate deploy

# Check if database is empty (first run) and seed
echo "🌱 Checking if seed is needed..."
node -e "
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
prisma.semanasLiturgicas.count().then(count => {
  if (count === 0) {
    console.log('Database is empty, running seed...');
    process.exit(1);
  } else {
    console.log('Database already seeded, skipping...');
    process.exit(0);
  }
}).catch(() => process.exit(1));
" && echo "Seed skipped." || (echo "Running seed..." && ./node_modules/.bin/tsx prisma/seed.ts)

echo "🚀 Starting application..."
exec node .output/server/index.mjs
