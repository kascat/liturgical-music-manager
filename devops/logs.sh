#!/bin/bash

if docker ps | grep -q "liturgical-music-dev"; then
  echo "📋 Logs do ambiente de desenvolvimento..."
  docker compose -f docker-compose.dev.yml logs -f
elif docker ps | grep -q "liturgical-music-app"; then
  echo "📋 Logs do ambiente de produção..."
  docker compose logs -f
else
  echo "⚠️  Nenhum container rodando."
fi
