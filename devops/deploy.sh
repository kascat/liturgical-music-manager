#!/bin/bash
set -e

echo "🚀 Iniciando deploy..."

BRANCH=$(git rev-parse --abbrev-ref HEAD)
if [ "$BRANCH" != "main" ]; then
  echo "⚠️  Você não está na branch main (branch atual: $BRANCH)"
  read -p "Continuar mesmo assim? (s/N): " confirm
  if [ "$confirm" != "s" ] && [ "$confirm" != "S" ]; then
    echo "Deploy cancelado."
    exit 1
  fi
fi

echo "📥 Atualizando código..."
git pull origin main

echo "🔨 Fazendo build..."
docker compose up -d --build

echo "⏳ Aguardando container reiniciar..."
sleep 5

if docker ps | grep -q "liturgical-music-app"; then
  COMMIT=$(git log --oneline -1)
  echo ""
  echo "✅ Deploy concluído!"
  echo "   Commit: $COMMIT"
  echo "   App:    http://localhost:3000"
  echo ""
else
  echo "❌ Container não iniciou após o deploy. Verifique os logs:"
  echo "   bash devops/logs.sh"
  exit 1
fi
