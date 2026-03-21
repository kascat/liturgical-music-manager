#!/bin/bash
set -e

echo "🚀 Iniciando ambiente de produção..."

if [ ! -f ".env" ]; then
  echo "⚠️  Arquivo .env não encontrado!"
  echo "   Execute: cp .env.example .env && nano .env"
  exit 1
fi

if grep -q "troque-por-uma-chave-segura" .env; then
  echo "⚠️  JWT_SECRET ainda é o valor padrão! Edite o .env antes de continuar."
  exit 1
fi

mkdir -p ./data

docker compose up -d --build

echo "⏳ Aguardando container iniciar..."
sleep 5

echo "🔑 Ajustando permissões do banco..."
sudo chown -R $USER:$USER ./data
chmod -R 755 ./data

if docker ps | grep -q "liturgical-music-app"; then
  echo ""
  echo "✅ Produção no ar!"
  echo "   App:    http://localhost:3000"
  echo "   Admin:  http://localhost:3000/admin"
  echo ""
  echo "📋 Outros comandos úteis:"
  echo "   Logs:          bash devops/logs.sh"
  echo "   Parar:         bash devops/stop.sh"
  echo "   Deploy:        bash devops/deploy.sh"
  echo "   Criar usuário: bash devops/create-user.sh"
else
  echo "❌ Container não iniciou. Verifique os logs:"
  echo "   bash devops/logs.sh"
fi
