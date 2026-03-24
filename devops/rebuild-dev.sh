#!/bin/bash
set -e

echo "🔨 Rebuilding ambiente de desenvolvimento..."

# Parar container se estiver rodando
if docker ps | grep -q "liturgical-music-dev"; then
  echo "🛑 Parando container atual..."
  docker compose -f docker-compose.dev.yml down
fi

# Remover imagem antiga para forçar rebuild completo
echo "🗑  Removendo imagem antiga..."
docker rmi $(docker images | grep liturgical-music | awk '{print $3}') 2>/dev/null || true

mkdir -p ./data

echo "🐳 Subindo container com rebuild..."
docker compose -f docker-compose.dev.yml up -d --build

echo "⏳ Aguardando container iniciar..."
sleep 8

echo "🔑 Ajustando permissões do banco..."
sudo chown -R $USER:$USER ./data || true
chmod -R 755 ./data || true

echo "⚙️  Atualizando banco (Prisma)..."
docker compose -f docker-compose.dev.yml exec app ./node_modules/.bin/prisma migrate deploy || true

echo "⚙️  Gerando Prisma Client..."
docker compose -f docker-compose.dev.yml exec app ./node_modules/.bin/prisma generate

echo ""
echo "✅ Rebuild concluído!"
echo "   App:    http://localhost:3000"
echo "   Admin:  http://localhost:3000/admin"
echo ""
echo "📋 Outros comandos úteis:"
echo "   Logs:          bash devops/logs.sh"
echo "   Parar:         bash devops/stop.sh"
echo "   Criar usuário: bash devops/create-user.sh"
