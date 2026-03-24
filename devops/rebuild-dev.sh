#!/bin/bash
set -e

NO_CACHE=${1:-false}

echo "🔨 Rebuilding ambiente de desenvolvimento..."

# Parar container
if docker ps | grep -q "liturgical-music-dev"; then
  echo "🛑 Parando container atual..."
  docker compose -f docker-compose.dev.yml down
fi

# Remover imagem antiga (opcional, pode manter)
echo "🗑  Removendo imagem antiga..."
docker rmi $(docker images | grep liturgical-music | awk '{print $3}') 2>/dev/null || true

mkdir -p ./data

echo "🐳 Subindo container com rebuild..."

if [ "$NO_CACHE" = "true" ]; then
  echo "⚠️  Build sem cache"
  docker compose -f docker-compose.dev.yml build --no-cache
  docker compose -f docker-compose.dev.yml up -d
else
  docker compose -f docker-compose.dev.yml up -d --build
fi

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
