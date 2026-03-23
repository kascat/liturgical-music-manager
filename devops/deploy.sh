#!/bin/bash
set -e

echo "🚀 Iniciando deploy..."

BRANCH=$(git rev-parse --abbrev-ref HEAD)
if [ "$BRANCH" != "main" ]; then
  echo "⚠️  Você não está na branch main (branch atual: $BRANCH)"
  read -p "Continuar mesmo assim? (s/N): " confirm
  if [[ ! "$confirm" =~ ^[sS]$ ]]; then
    echo "Deploy cancelado."
    exit 1
  fi
fi

echo "📥 Atualizando código..."
git pull origin main

echo "🔨 Fazendo build..."
docker compose up -d --build

echo "⏳ Aguardando container ficar pronto..."

# Aguarda container estar rodando
for i in {1..10}; do
  if docker compose ps | grep -q "liturgical-music-app.*Up"; then
    echo "✅ Container está rodando!"
    break
  fi
  sleep 2
done

echo "⚙️  Aplicando migrations (seguro)..."
docker compose exec app npx prisma migrate deploy

echo "⚙️  Gerando Prisma Client..."
docker compose exec app npx prisma generate

echo "🔍 Verificando status do container..."

if docker compose ps | grep -q "liturgical-music-app.*Up"; then
  COMMIT=$(git log --oneline -1)
  echo ""
  echo "✅ Deploy concluído!"
  echo "   Commit: $COMMIT"
  echo "   App:    http://localhost:3000"
  echo ""
else
  echo "❌ Container não está rodando corretamente."
  echo "📋 Logs:"
  echo "   bash devops/logs.sh"
  exit 1
fi