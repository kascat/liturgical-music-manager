#!/bin/bash
set -e

echo "🛠  Iniciando ambiente de desenvolvimento..."

mkdir -p ./data

echo "🐳 Subindo containers..."
docker compose -f docker-compose.dev.yml up -d

echo "⏳ Aguardando container iniciar..."
sleep 5

echo "🔑 Ajustando permissões do banco..."
sudo chown -R $USER:$USER ./data || true
chmod -R 755 ./data || true

echo "⚙️  Atualizando banco (Prisma)..."
docker compose -f docker-compose.dev.yml exec app npx prisma migrate dev --name auto || true

echo "⏳ Aguardando Prisma estabilizar..."
sleep 2

echo "⚙️  Gerando Prisma Client..."
docker compose -f docker-compose.dev.yml exec app npx prisma generate

echo ""
echo "✅ Ambiente de desenvolvimento pronto!"
echo "   App:    http://localhost:3000"
echo "   Admin:  http://localhost:3000/admin"
echo ""
echo "📋 Outros comandos úteis:"
echo "   Logs:          bash devops/logs.sh"
echo "   Parar:         bash devops/stop.sh"
echo "   Criar usuário: bash devops/create-user.sh"
